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
import { isBossTune, MUSIC_TRACKS, resolveTrackForTheme } from "./music_loops.js";

export function createAudioEngine(getSettings) {
  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  let voiceGain = null;
  let musicTone = null;
  let foley = null;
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
      musicGain.connect(musicTone).connect(masterGain);
      voiceGain = ctx.createGain();
      voiceGain.connect(masterGain);
      sfxGain.connect(masterGain);
      bedGain = ctx.createGain();
      bedGain.gain.value = 0;
      bedGain.connect(masterGain);
      // Holds the very loudest moments down, so three crashes at once don't crackle.
      const guard = ctx.createDynamicsCompressor();
      guard.threshold.value = -9;
      guard.ratio.value = 6;
      guard.attack.value = 0.004;
      guard.release.value = 0.18;
      masterGain.connect(guard).connect(ctx.destination);

      foley = createFoley(ctx, sfxGain);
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
    const mVol = Math.max(0, Math.min(1, s.musicVolume ?? 0.75)) * (ducked ? 0.28 : 1.0) * (hushes ? 0.1 : softness * lift);
    const sVol = Math.max(0, Math.min(1, s.sfxVolume ?? 0.85));
    const now = ctx.currentTime;
    masterGain.gain.setTargetAtTime(master, now, 0.03);
    musicGain.gain.setTargetAtTime(mVol, now, 0.06);
    sfxGain.gain.setTargetAtTime(sVol, now, 0.02);
    voiceGain.gain.setTargetAtTime(Math.max(0, Math.min(1, s.dialogueVolume ?? 1)), now, 0.02);
    musicTone.frequency.setTargetAtTime(500 * 40 ** openness, now, 0.5);
    bedGain.gain.setTargetAtTime(sVol * wind * (hushes ? 0.04 : ducked ? 0.6 : 1), now, 0.12);
    musicGain.gain.setTargetAtTime(mVol, now, hushes || softness < 1 || lift !== 1 ? 0.25 : 0.06);
    if (fallbackAudio) {
      fallbackAudio.volume = master * mVol;
      fallbackAudio.muted = Boolean(s.muted);
    }
  }

  function getCurrentPlaybackOffset() {
    const track = MUSIC_TRACKS[currentTrackId];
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
  function stopCurrentMusic(saveOffset = false, melt = 0.4) {
    if (saveOffset && currentTrackId !== "none") {
      savedOffsets.set(currentTrackId, getCurrentPlaybackOffset());
    }
    if (currentSource) {
      try {
        currentSource.onended = null;
        const [src, fade] = [currentSource, currentFade];
        fade.gain.cancelScheduledValues(ctx.currentTime);
        fade.gain.setTargetAtTime(0, ctx.currentTime, melt / 5);
        src.stop(ctx.currentTime + melt);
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
    if (decodedBuffers.has(track.id)) return decodedBuffers.get(track.id);
    if (pendingDecodes.has(track.id)) return pendingDecodes.get(track.id);

    const c = ensureContext();
    if (!c || typeof fetch !== "function") return null;

    const promise = (async () => {
      try {
        const res = await fetch(track.path);
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        const buf = await c.decodeAudioData(arr);
        decodedBuffers.set(track.id, buf);
        return buf;
      } catch {
        return null;
      } finally {
        pendingDecodes.delete(track.id);
      }
    })();

    pendingDecodes.set(track.id, promise);
    return promise;
  }

  function startBufferPlayback(track, buffer, offset, melt) {
    const c = ensureContext();
    if (!c || !musicGain) return;
    const joining = Boolean(currentSource);
    stopCurrentMusic(false, melt);

    const src = c.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    // Some browsers leave the MP3's silent lead-in on. A song that loops to the sample has to step over it.
    const lead = track.exact && buffer.duration > track.duration + 0.01 ? Math.min(0.0251, buffer.duration - track.duration) : 0;
    src.loopStart = Math.max(0, Math.min(track.loopStart + lead, buffer.duration - 0.5));
    src.loopEnd = Math.min(buffer.duration, track.loopEnd + lead);
    const safeOffset = Math.max(src.loopStart, Math.min(offset, src.loopEnd - 0.1));

    const fade = c.createGain();
    fade.gain.setValueAtTime(0.0001, c.currentTime);
    fade.gain.linearRampToValueAtTime(track.gain ?? 1, c.currentTime + (joining ? melt * 0.7 : 0.25));
    src.connect(fade);
    fade.connect(musicGain);
    currentFade = fade;
    src.start(0, safeOffset);
    currentSource = src;
    playingId = track.id;
    currentStartTime = c.currentTime;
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

    const startOffset =
      options.resumeOffset && savedOffsets.has(track.id)
        ? savedOffsets.get(track.id)
        : track.loopStart;

    if (typeof window === "undefined") return;
    const buffer = await loadTrackBuffer(track);
    if (seq !== requestSeq || currentTrackId !== track.id) return;

    if (buffer) {
      startBufferPlayback(track, buffer, startOffset, melt);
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
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(voice.loud * 2.4, now + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    osc.connect(mouth).connect(g).connect(voiceGain);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
    if (voice.sparkle) playTone(f * 3, seconds * 0.7, "sine", 0.006);
  }

  /** Every noise in foley.js, ready to call. Silent when muted or when there is no sound at all. */
  const noises = Object.fromEntries(Object.entries(NOISES).map(([name, make]) => [name, (...args) => {
    if (!ensureContext() || getSettings()?.muted) return;
    make(foley, ...args);
  }]));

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
    /** Everything rests for a moment. Overlapping rests end with the last one. */
    hush(seconds = 0.75) {
      hushes += 1;
      syncVolume();
      setTimeout(() => {
        hushes -= 1;
        syncVolume();
      }, seconds * 1000);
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
        startBed(ctx, "rain", rainGain);
      }
      rainGain.gain.setTargetAtTime(next, ctx.currentTime, 0.6);
    },
    /** What the noises echo off. */
    setRoom(name) {
      if (ensureContext()) foley.room(name);
    },
    /** Somebody talks: a short mumble in their own voice, under the words on the screen. */
    say(who, words) {
      const c = ensureContext();
      const s = getSettings() || {};
      if (!c || s.muted || !(s.dialogueVolume ?? 1)) return;
      const voice = VOICES[who] || VOICES.somebody;
      const id = ++saying;
      for (const [when, n, long] of mumble(words, voice)) setTimeout(() => id === saying && !paused && blip(voice, n, long), when * 1000);
    },
    quiet() {
      saying += 1;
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
      stopBed = name ? startBed(ctx, name, bedGain) : null;
    },
    syncVolume,
    setBgmTheme,
    /** Gets tunes ready before they are wanted, and lets go of the ones that are done with. */
    preload(names) {
      const keep = new Set([currentTrackId]);
      for (const name of names) {
        const track = resolveTrackForTheme(name);
        if (!track) continue;
        keep.add(track.id);
        loadTrackBuffer(track);
      }
      for (const id of decodedBuffers.keys()) if (!keep.has(id)) decodedBuffers.delete(id);
    },
    /** Which beat of the bar, and how far through it. Counts in the head when nothing is playing. */
    beat() {
      const track = MUSIC_TRACKS[currentTrackId];
      const bpm = track?.bpm || 100;
      const at = track && currentSource ? getCurrentPlaybackOffset() : (typeof performance === "undefined" ? 0 : performance.now() / 1000);
      const b = (at * bpm) / 60;
      return { n: Math.floor(b), u: b - Math.floor(b), bpm };
    },
    getActiveTrackId() {
      return currentTrackId;
    },
    getSavedOffset(trackId) {
      return savedOffsets.get(trackId) || 0;
    },
    sfx: {
      ...noises,
      checkpoint() {
        playTone(523.25, 0.09, "triangle", 0.1);
        setTimeout(() => playTone(659.25, 0.09, "triangle", 0.1), 75);
        setTimeout(() => playTone(783.99, 0.15, "triangle", 0.1), 150);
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
