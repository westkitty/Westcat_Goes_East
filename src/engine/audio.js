/**
 * Audio Engine (v6):
 * - Plays the 8 approved Round II MP3s via WebAudio AudioBufferSourceNode with exact loopStart/loopEnd
 *   (and graceful HTMLAudioElement fallback if decodeAudioData is unavailable).
 * - Noises come from foley.js; a few musical ones are still plain notes made here.
 * - Tracks melt into each other, and the music can step back or open up with the play.
 * - Independent musicVolume, sfxVolume, dialogueVolume, and master muted.
 * - Single active music instance guarantee, boss offset save/restore, dialogue ducking, and blur pause.
 */

import { startBed } from "./ambience.js";
import { createFoley, mumble, NOISES, VOICES } from "./foley.js";
import { createRecordings, LOCALS, LOOPS, RECORDED, SPOKEN, wordsOf } from "./recordings.js";
import { isBossTune, MUSIC_TRACKS, resolveTrackForTheme } from "./music_loops.js";

/** The ones that mean something is about to happen, or just did. Everything else steps back for them. */
const FIRST = new Set(["warn", "hurt", "entrance", "bigHit", "heartbeat"]);
/** Tunes. These come out the same every time, because they are in tune with something. */
const TUNED = new Set(["coin", "flourish", "bigHit", "drum", "shaker", "entrance", "warn", "bellRing", "uiMove", "uiPick", "uiBack", "chord", "purr"]);
/** Notes that agree with every song in the game, counted up from the song's own key. */
const LADDER = [0, 3, 5, 7, 10];

export function createAudioEngine(getSettings) {
  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  let voiceGain = null;
  let musicTone = null;
  let foley = null;
  let real = null; // the recorded ones
  let roomName = null;
  let nextCall = 12;
  let speaking = null;
  let guard = null;
  let makeup = null;
  let hold = null;
  let quietly = 0;
  let openness = 1;
  let lift = 1;

  let currentTrackId = "none";
  let currentSource = null;
  let currentFade = null;
  let playingId = null; // may still be the last tune while the next one loads
  let wind = 1;
  let currentStartTime = 0;
  let currentStartOffset = 0;
  let fallbackAudio = null;
  let ducked = false;
  let filming = false;
  let hushes = 0;
  let softness = 1;
  let bedGain = null;
  let bedName = null;
  let rainGain = null;
  let rainAmount = 0;
  let stopBed = null;
  let paused = false;
  let requestSeq = 0;

  const decodedBuffers = new Map();
  const pendingDecodes = new Map();
  const savedOffsets = new Map(); // trackId -> offsetSeconds

  function ensureContext() {
    if (typeof window === "undefined") return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      masterGain = ctx.createGain();
      musicGain = ctx.createGain();
      sfxGain = ctx.createGain();
      musicTone = ctx.createBiquadFilter();
      musicTone.type = "lowpass";
      musicTone.frequency.value = 20000;
      hold = ctx.createGain();
      musicGain.connect(musicTone).connect(hold).connect(masterGain);
      voiceGain = ctx.createGain();
      voiceGain.connect(masterGain);
      sfxGain.connect(masterGain);
      bedGain = ctx.createGain();
      bedGain.gain.value = 0;
      bedGain.connect(masterGain);
      // Holds the very loudest moments down, so three crashes at once don't crackle.
      guard = ctx.createDynamicsCompressor();
      makeup = ctx.createGain();
      guard.threshold.value = -9;
      guard.ratio.value = 6;
      guard.attack.value = 0.004;
      guard.release.value = 0.18;
      masterGain.connect(guard).connect(makeup).connect(ctx.destination);

      foley = createFoley(ctx, sfxGain);
      real = createRecordings(ctx);
      real.load();
      // Now and then, whoever lives here says something, a long way off.
      const calls = setInterval(() => {
        if (paused || filming || hushes || getSettings()?.muted || (nextCall -= 1) > 0) return;
        nextCall = 14 + Math.random() * 20;
        const who = real.pick(LOCALS[roomName]);
        if (who) real.play(who, bedGain, { loud: 0.5, wander: 0.05, pan: Math.random() * 1.4 - 0.7 });
      }, 1000);
      calls?.unref?.();
      syncVolume();
    }
    if (ctx.state === "suspended" && !paused) {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function syncVolume() {
    if (!ctx || !masterGain || !musicGain || !sfxGain) return;
    const s = getSettings() || {};
    const master = s.muted ? 0 : Math.max(0, Math.min(1, s.volume ?? 0.65));
    const mVol = Math.max(0, Math.min(1, s.musicVolume ?? 0.75)) * (filming ? 0 : ducked ? 0.28 : 1.0) * (hushes ? 0.1 : softness * lift);
    const sVol = Math.max(0, Math.min(1, s.sfxVolume ?? 0.85));
    const now = ctx.currentTime;
    // Late at night: the loud parts come down, the quiet parts come up.
    const night = Boolean(s.lateNight);
    guard.threshold.setTargetAtTime(night ? -32 : -9, now, 0.05);
    guard.ratio.setTargetAtTime(night ? 12 : 6, now, 0.05);
    makeup.gain.setTargetAtTime(night ? 1.9 : 1, now, 0.05);
    masterGain.gain.setTargetAtTime(master, now, 0.03);
    musicGain.gain.setTargetAtTime(mVol, now, 0.06);
    sfxGain.gain.setTargetAtTime(sVol, now, 0.02);
    voiceGain.gain.setTargetAtTime(Math.max(0, Math.min(1, s.dialogueVolume ?? 1)), now, 0.02);
    musicTone.frequency.setTargetAtTime(500 * 40 ** openness, now, 0.5);
    bedGain.gain.setTargetAtTime(sVol * wind * (filming ? 0 : hushes ? 0.04 : ducked ? 0.6 : 1), now, 0.12);
    musicGain.gain.setTargetAtTime(mVol, now, !filming && (hushes || softness < 1 || lift !== 1) ? 0.25 : 0.06);
    if (fallbackAudio) {
      fallbackAudio.volume = master * mVol;
      fallbackAudio.muted = Boolean(s.muted);
    }
  }

  function getCurrentPlaybackOffset(track = MUSIC_TRACKS[currentTrackId]) {
    if (!track) return 0;
    if (ctx && currentSource) {
      const elapsed = Math.max(0, ctx.currentTime - currentStartTime);
      const span = Math.max(1, track.loopEnd - track.loopStart);
      const raw = currentStartOffset + elapsed;
      if (raw >= track.loopEnd) {
        return track.loopStart + ((raw - track.loopStart) % span);
      }
      return raw;
    }
    if (fallbackAudio && Number.isFinite(fallbackAudio.currentTime)) {
      return fallbackAudio.currentTime;
    }
    return savedOffsets.get(currentTrackId) || track.loopStart;
  }

  /** `melt` is how long the old tune takes to leave, in seconds. */
  /**
   * How long to wait so the next song's bar lands on this one's. `offset` is where the next one comes in.
   * Bosses can't wait for a bar, so they take the next beat.
   */
  function untilTogether(track, offset, quick) {
    const old = MUSIC_TRACKS[playingId];
    if (!old || !currentSource || !old.bpm || !track.bpm) return 0;
    const many = quick ? 1 : 4;
    const bar = (many * 60) / old.bpm;
    const gone = (getCurrentPlaybackOffset(old) - (old.first || 0)) % bar;
    const left = (bar - gone) % bar;
    const own = (many * 60) / track.bpm;
    const pickup = (((track.first || 0) - offset) % own + own) % own; // the new one's own way to its first beat
    let wait = left - pickup;
    while (wait < 0) wait += bar;
    return wait;
  }

  function stopCurrentMusic(saveOffset = false, melt = 0.4, from = 0) {
    if (saveOffset && currentTrackId !== "none") {
      savedOffsets.set(currentTrackId, getCurrentPlaybackOffset());
    }
    if (currentSource) {
      try {
        currentSource.onended = null;
        const [src, fade] = [currentSource, currentFade];
        const then = Math.max(ctx.currentTime, from);
        fade.gain.cancelScheduledValues(ctx.currentTime);
        fade.gain.setTargetAtTime(0, then, melt / 5);
        src.stop(then + melt);
      } catch {
        // Already stopped
      }
      currentSource = null;
    }
    if (fallbackAudio) {
      try {
        fallbackAudio.pause();
        fallbackAudio.src = "";
      } catch {
        // Ignore
      }
      fallbackAudio = null;
    }
  }

  async function loadTrackBuffer(track) {
    if (decodedBuffers.has(track.path)) return decodedBuffers.get(track.path);
    if (pendingDecodes.has(track.path)) return pendingDecodes.get(track.path);

    const c = ensureContext();
    if (!c || typeof fetch !== "function") return null;

    const promise = (async () => {
      try {
        const res = await fetch(track.path);
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        const buf = await c.decodeAudioData(arr);
        decodedBuffers.set(track.path, buf);
        return buf;
      } catch {
        return null;
      } finally {
        pendingDecodes.delete(track.path);
      }
    })();

    pendingDecodes.set(track.path, promise);
    return promise;
  }

  function startBufferPlayback(track, buffer, offset, melt, exactly = false) {
    const c = ensureContext();
    if (!c || !musicGain) return;
    const joining = Boolean(currentSource);
    const wait = joining && !exactly ? untilTogether(track, offset, melt < 1) : 0;
    const then = c.currentTime + wait;
    stopCurrentMusic(false, melt, then);

    const src = c.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    // Some browsers leave the MP3's silent lead-in on. A song that loops to the sample has to step over it.
    const lead = track.exact && buffer.duration > track.duration + 0.01 ? Math.min(0.0251, buffer.duration - track.duration) : 0;
    src.loopStart = Math.max(0, Math.min(track.loopStart + lead, buffer.duration - 0.5));
    src.loopEnd = Math.min(buffer.duration, track.loopEnd + lead);
    const safeOffset = exactly ? offset : Math.max(src.loopStart, Math.min(offset, src.loopEnd - 0.1));

    const fade = c.createGain();
    fade.gain.setValueAtTime(0.0001, then);
    fade.gain.linearRampToValueAtTime(track.gain ?? 1, then + (joining ? melt * 0.7 : 0.25));
    src.connect(fade);
    fade.connect(musicGain);
    currentFade = fade;
    src.start(then, safeOffset);
    currentSource = src;
    playingId = track.id;
    currentStartTime = then;
    currentStartOffset = safeOffset;
    syncVolume();
  }

  function startFallbackPlayback(track, offset) {
    if (typeof Audio === "undefined") return;
    stopCurrentMusic(false);
    const el = new Audio(track.path);
    el.loop = true;
    el.currentTime = Math.max(0, offset);
    const s = getSettings() || {};
    el.muted = Boolean(s.muted);
    el.volume = (s.muted ? 0 : s.volume ?? 0.65) * (s.musicVolume ?? 0.75) * (track.gain ?? 1);
    el.play().catch(() => {});
    fallbackAudio = el;
  }

  async function setBgmTheme(themeName, options = {}) {
    const track = resolveTrackForTheme(themeName);
    const nextId = track ? track.id : "none";
    if (currentTrackId === nextId && !options.forceRestart) return;

    const seq = ++requestSeq;
    const savePrev = options.saveOffset !== undefined ? options.saveOffset : !isBossTune(currentTrackId) && isBossTune(nextId);
    if (savePrev && playingId === currentTrackId) savedOffsets.set(currentTrackId, getCurrentPlaybackOffset());
    currentTrackId = nextId;

    if (!track) {
      stopCurrentMusic(false, options.melt ?? 0.9);
      return;
    }
    // The old tune keeps going until the new one is ready, then the two cross over.
    const melt = options.melt ?? (isBossTune(nextId) ? 0.9 : 2.4);

    // `from`: exactly there, at once, however far into the last bar the old tune is.
    const startOffset = options.from !== undefined ? options.from :
      options.resumeOffset && savedOffsets.has(track.id)
        ? savedOffsets.get(track.id)
        : track.loopStart;

    if (typeof window === "undefined") return;
    const buffer = await loadTrackBuffer(track);
    if (seq !== requestSeq || currentTrackId !== track.id) return;

    if (buffer) {
      startBufferPlayback(track, buffer, startOffset, melt, options.from !== undefined);
    } else {
      startFallbackPlayback(track, startOffset);
    }
  }

  function playTone(freq, duration, type = "square", gainVal = 0.1, slideTo = null) {
    const c = ensureContext();
    if (!c || !sfxGain || freq <= 0) return;
    if (getSettings()?.muted) return;

    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  let saying = 0;
  function blip(voice, semitones, seconds) {
    const now = ctx.currentTime;
    const f = voice.hz * 2 ** (semitones / 12);
    const osc = ctx.createOscillator();
    const mouth = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = voice.type;
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.linearRampToValueAtTime(f * 0.93, now + seconds);
    mouth.type = "bandpass";
    mouth.Q.value = 1.6;
    mouth.frequency.setValueAtTime(voice.mouth * 0.7, now);
    mouth.frequency.linearRampToValueAtTime(voice.mouth * 1.25, now + seconds * 0.4);
    mouth.frequency.linearRampToValueAtTime(voice.mouth * 0.7, now + seconds);
    g.gain.value = 0.0001; // or the first sample gets through at full
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(voice.loud * 2.4, now + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    osc.connect(mouth).connect(g).connect(voiceGain);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
    if (voice.sparkle) playTone(f * 3, seconds * 0.7, "sine", 0.006);
  }

  /** Every noise in foley.js, ready to call. Silent when muted or when there is no sound at all. */
  let where = null;
  const last = new Map();
  const noises = Object.fromEntries(Object.entries(NOISES).map(([name, make]) => [name, (...args) => {
    if (!ensureContext() || getSettings()?.muted) return;
    // The same noise twice in the same breath is only a louder noise. Six different ones is a mess.
    const now = ctx.currentTime;
    const first = FIRST.has(name);
    if (!TUNED.has(name) && now - (last.get(name) ?? -1) < 0.035) return;
    if (!first && name !== "drum" && name !== "shaker") {
      const recent = [...last.values()].filter((t) => now - t < 0.05).length;
      if (recent > 5) return;
    }
    last.set(name, now);
    if (first && now > quietly) {
      // The music makes room too, for a moment.
      quietly = now + 0.5;
      softly(0.6, 0.45);
    }
    const [files, loud, wander] = RECORDED[name] || [];
    const take = files && real.pick(files(...args));
    if (take) return void real.play(take, sfxGain, { loud: loud * (1 - 0.72 * Math.min(1, where?.far || 0)), wander, pan: where?.pan || 0 });
    foley.from({ ...(where || {}), loose: !TUNED.has(name), first }, () => make(foley, ...args));
  }]));

  /** Turns the music down by itself for a moment, without touching anybody's settings. */
  function softly(to, seconds) {
    if (!currentFade) return;
    const track = MUSIC_TRACKS[playingId];
    const full = track?.gain ?? 1;
    const now = ctx.currentTime;
    if (now - currentStartTime < 3) return; // still coming in
    currentFade.gain.cancelScheduledValues(now);
    currentFade.gain.setTargetAtTime(full * to, now, 0.04);
    currentFade.gain.setTargetAtTime(full, now + seconds, 0.25);
  }

  /** Seconds until beat number `n` of the song, by the sound card's own clock. */
  function untilBeat(ahead = 1) {
    const track = MUSIC_TRACKS[playingId];
    if (!track || !currentSource || track.id !== currentTrackId) return 0;
    const b = ((getCurrentPlaybackOffset() - (track.first || 0)) * track.bpm) / 60;
    return ((Math.floor(b) + ahead - b) * 60) / track.bpm;
  }
  function rung(step = 0, octave = 1) {
    const n = Math.max(0, Math.round(step));
    return rootNow() * octave * 2 ** (LADDER[n % 5] / 12 + Math.floor(n / 5));
  }
  let drumming = 0;
  let drummed = -1;
  const rootNow = () => (MUSIC_TRACKS[currentTrackId]?.key === "D" ? 146.83 : 164.81);

  return {
    unlock() {
      paused = false;
      ensureContext();
      syncVolume();
    },
    pauseAll() {
      paused = true;
      if (ctx && ctx.state === "running") {
        ctx.suspend().catch(() => {});
      }
      if (fallbackAudio && !fallbackAudio.paused) {
        fallbackAudio.pause();
      }
    },
    resumeAll() {
      paused = false;
      if (ctx && ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      if (fallbackAudio && fallbackAudio.paused && currentTrackId !== "none") {
        fallbackAudio.play().catch(() => {});
      }
    },
    duckForDialogue(active) {
      ducked = Boolean(active);
      syncVolume();
    },
    /** A film is on: its own sound and nothing else. No music, no weather, no room, until it is over. */
    film(on) {
      filming = Boolean(on);
      syncVolume();
    },
    /** Everything rests for a moment. Overlapping rests end with the last one. */
    hush(seconds = 0.75) {
      hushes += 1;
      syncVolume();
      setTimeout(() => {
        hushes -= 1;
        syncVolume();
      }, seconds * 1000);
    },
    /** One beat of nothing: straight down, straight back. */
    silence(seconds = 0.5) {
      if (!ctx || !hold) return;
      const now = ctx.currentTime;
      hold.gain.cancelScheduledValues(now);
      hold.gain.setTargetAtTime(0.0001, now, 0.025);
      hold.gain.setTargetAtTime(1, now + seconds, 0.02);
    },
    /** The music steps back for a big view, and returns afterwards. */
    soften(amount = 1) {
      const next = Math.round(amount * 20) / 20;
      if (next === softness) return;
      softness = next;
      syncVolume();
    },
    /** Quiet rooms close the music down to a hum through a wall; a big moment throws it open. */
    colour({ open = 1, loud = 1 } = {}) {
      if (Math.abs(open - openness) < 0.04 && Math.abs(loud - lift) < 0.04) return;
      openness = open;
      lift = loud;
      syncVolume();
    },
    /** Rain on everything, as hard as it is coming down. */
    setRain(amount = 0) {
      const next = Math.round(Math.max(0, Math.min(1, amount)) * 20) / 20;
      if (next === rainAmount || !ensureContext()) return;
      rainAmount = next;
      if (!rainGain) {
        rainGain = ctx.createGain();
        rainGain.gain.value = 0;
        rainGain.connect(bedGain);
        if (!real.play(LOOPS.rain, rainGain, { loud: 1.2, loop: true })) startBed(ctx, "rain", rainGain);
      }
      rainGain.gain.setTargetAtTime(next, ctx.currentTime, 0.6);
    },
    /** What the noises echo off. */
    setRoom(name) {
      roomName = name;
      if (ensureContext()) foley.room(name);
    },
    /** Somebody talks: a short mumble in their own voice, under the words on the screen. */
    say(who, words) {
      const c = ensureContext();
      const s = getSettings() || {};
      if (!c || s.muted || !(s.dialogueVolume ?? 1)) return;
      const voice = VOICES[who] || VOICES.somebody;
      const id = ++saying;
      speaking?.stop();
      speaking = null;
      const said = SPOKEN[wordsOf(words)];
      if (said && real.has(said)) {
        speaking = real.play(said, voiceGain, { loud: 1 });
        softly(0.4, real.buffer(said).duration + 0.2);
        return;
      }
      if (who === "dexter") real.play("bark_1", voiceGain, { loud: 0.5, wander: 0.06 });
      for (const [when, n, long] of mumble(words, voice)) setTimeout(() => id === saying && !paused && blip(voice, n, long), when * 1000);
    },
    quiet() {
      saying += 1;
      speaking?.stop();
      speaking = null;
    },
    /** One recorded noise by name, if it is there: a crowd, a whale's breath, a howl. True if it played. */
    real(name, o = {}) {
      if (!ensureContext() || getSettings()?.muted) return false;
      const take = real.pick([name, ...[2, 3].map((n) => name.replace(/_1$/, `_${n}`))]);
      return Boolean(take && real.play(take, name.startsWith("say_") ? voiceGain : sfxGain, o));
    },
    /** The place gets louder as it blows harder. */
    setWind(amount = 1) {
      const next = Math.round(amount * 10) / 10;
      if (next === wind) return;
      wind = next;
      syncVolume();
    },
    /** What the place itself sounds like. Null for nothing. */
    setBed(name) {
      if (name === bedName) return;
      if (name && !ensureContext()) return;
      stopBed?.();
      bedName = name;
      const loop = LOOPS[name];
      if (loop && real.has(loop)) {
        const bed = real.play(loop, bedGain, { loud: 1, loop: true });
        stopBed = () => bed.stop(1.2);
      } else stopBed = name ? startBed(ctx, name, bedGain) : null;
    },
    syncVolume,
    setBgmTheme,
    /** Gets tunes ready before they are wanted, and lets go of the ones that are done with. */
    preload(names) {
      const keep = new Set([MUSIC_TRACKS[currentTrackId]?.path]);
      for (const name of names) {
        const track = resolveTrackForTheme(name);
        if (!track) continue;
        keep.add(track.path);
        loadTrackBuffer(track);
      }
      for (const id of decodedBuffers.keys()) if (!keep.has(id)) decodedBuffers.delete(id);
    },
    /** Which beat of the bar, and how far through it. Counts in the head when nothing is playing. */
    beat() {
      const track = MUSIC_TRACKS[currentTrackId];
      const bpm = track?.bpm || 100;
      const at = track && currentSource ? getCurrentPlaybackOffset() - (track.first || 0) : (typeof performance === "undefined" ? 0 : performance.now() / 1000);
      const b = Math.max(0, (at * bpm) / 60);
      return { n: Math.floor(b), u: b - Math.floor(b), bpm };
    },
    /** Where the next noises come from, until told otherwise. Nothing for right here. */
    place(pan = 0, far = 0) {
      where = pan || far ? { pan, far } : null;
    },
    untilBeat,
    /** A note `step` rungs up a ladder that never clashes with the song. */
    rung,
    /** 0 to 1: how much drummer to have. Call every step; it books the beats a little ahead. */
    drums(amount = 0) {
      drumming += (amount - drumming) * 0.04;
      if (drumming < 0.05 || !ctx || paused || getSettings()?.muted) return;
      const track = MUSIC_TRACKS[playingId];
      if (!track?.bpm || !currentSource || track.id !== currentTrackId) return;
      const wait = untilBeat();
      if (wait > 0.09) return;
      const n = Math.floor(((getCurrentPlaybackOffset() - (track.first || 0)) * track.bpm) / 60) + 1;
      if (n === drummed) return;
      drummed = n;
      const m = (getSettings()?.musicVolume ?? 0.75) * drumming;
      noises.drum(n, wait, m);
      for (let i = 0; i < 2; i++) noises.shaker(wait + (i * 30) / track.bpm, m);
    },
    getActiveTrackId() {
      return currentTrackId;
    },
    getSavedOffset(trackId) {
      return savedOffsets.get(trackId) || 0;
    },
    sfx: {
      ...noises,
      /** Lands on the next beat, in the song's key. */
      bigHit(level) {
        const wait = untilBeat();
        noises.bigHit(level, rootNow(), wait > 0.45 ? 0 : wait);
      },
      /** Notes that climb as he picks up a line of fish. */
      coin(combo = 0) {
        noises.coin(rung(Math.min(10, combo) + 5, 2));
      },
      checkpoint() {
        playTone(523.25, 0.09, "triangle", 0.1);
        setTimeout(() => playTone(659.25, 0.09, "triangle", 0.1), 75);
        setTimeout(() => playTone(783.99, 0.15, "triangle", 0.1), 150);
      },
      /** Found a Fairy: a small shiver of bells going up, on the notes of whatever is playing. */
      fairy() {
        for (let i = 0; i < 9; i++) setTimeout(() => {
          const f = rung(i + 7, 1);
          playTone(f, 0.42, "sine", 0.06 - i * 0.003);
          playTone(f * 2.76, 0.2, "sine", 0.018);
        }, i * 52);
        setTimeout(() => playTone(rung(17, 1), 1.1, "sine", 0.04), 520);
      },
      powerup() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          setTimeout(() => playTone(f, 0.1, "square", 0.08), idx * 60);
        });
      },
      bossPhase() {
        playTone(180, 0.32, "sawtooth", 0.13, 440);
      },
      victory() {
        [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, idx) => {
          setTimeout(() => playTone(f, 0.17, "triangle", 0.11), idx * 90);
        });
      },
      resonator() {
        [261.63, 392.0, 523.25, 659.25, 783.99].forEach((f, idx) => {
          setTimeout(() => playTone(f, 0.55, "triangle", 0.11), idx * 70);
        });
      },
      /** The Number 7. Two notes, the second one lower, further off when it is further off. */
      horn(away = 0) {
        const v = 0.075 * (1 - Math.min(1, away) * 0.6);
        for (const [f, at] of [[392, 0], [311.13, 260]]) setTimeout(() => {
          playTone(f, 0.24, "sawtooth", v);
          playTone(f * 1.26, 0.24, "triangle", v);
        }, at);
      },
      /** A 1912 station clock with one good bell in it. */
      bell() {
        for (const [f, d, v] of [[587.33, 1.8, 0.075], [1181, 1.2, 0.035], [1760, 0.7, 0.022], [2790, 0.35, 0.012]]) playTone(f, d, "sine", v);
      },
      /** Five long notes, one for each ring in the sky. */
      swell() {
        [130.81, 196, 261.63, 392, 523.25].forEach((f, i) => setTimeout(() => {
          playTone(f, 2.6, "triangle", 0.075);
          playTone(f * 2.003, 2.2, "sine", 0.035);
        }, 180 + i * 340));
      },
    },
    destroy() {
      stopCurrentMusic(false);
      if (ctx) ctx.close().catch(() => {});
    },
  };
}
