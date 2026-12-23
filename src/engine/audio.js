/**
 * Audio Engine (v6):
 * - Plays the 8 approved Round II MP3s via WebAudio AudioBufferSourceNode with exact loopStart/loopEnd
 *   (and graceful HTMLAudioElement fallback if decodeAudioData is unavailable).
 * - Preserves 16-bit WebAudio SFX synthesizers.
 * - Independent musicVolume, sfxVolume, dialogueVolume, and master muted.
 * - Single active music instance guarantee, boss offset save/restore, dialogue ducking, and blur pause.
 */

import { startBed } from "./ambience.js";
import { MUSIC_TRACKS, resolveTrackForTheme } from "./music_loops.js";

export function createAudioEngine(getSettings) {
  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  let noiseBuffer = null;

  let currentTrackId = "none";
  let currentSource = null;
  let currentFade = null;
  let wind = 1;
  let currentStartTime = 0;
  let currentStartOffset = 0;
  let fallbackAudio = null;
  let ducked = false;
  let hushes = 0;
  let softness = 1;
  let bedGain = null;
  let bedName = null;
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
      musicGain.connect(masterGain);
      sfxGain.connect(masterGain);
      bedGain = ctx.createGain();
      bedGain.gain.value = 0;
      bedGain.connect(masterGain);
      masterGain.connect(ctx.destination);

      noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
      const ch = noiseBuffer.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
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
    const mVol = Math.max(0, Math.min(1, s.musicVolume ?? 0.75)) * (ducked ? 0.28 : 1.0) * (hushes ? 0.1 : softness);
    const sVol = Math.max(0, Math.min(1, s.sfxVolume ?? 0.85));
    const now = ctx.currentTime;
    masterGain.gain.setTargetAtTime(master, now, 0.03);
    musicGain.gain.setTargetAtTime(mVol, now, 0.06);
    sfxGain.gain.setTargetAtTime(sVol, now, 0.02);
    bedGain.gain.setTargetAtTime(sVol * wind * (hushes ? 0.04 : ducked ? 0.6 : 1), now, 0.12);
    musicGain.gain.setTargetAtTime(mVol, now, hushes || softness < 1 ? 0.25 : 0.06);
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

  function stopCurrentMusic(saveOffset = false) {
    if (saveOffset && currentTrackId !== "none") {
      savedOffsets.set(currentTrackId, getCurrentPlaybackOffset());
    }
    if (currentSource) {
      try {
        currentSource.onended = null;
        // Out over a quarter of a second, under whatever comes in.
        const [src, fade] = [currentSource, currentFade];
        fade.gain.cancelScheduledValues(ctx.currentTime);
        fade.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
        src.stop(ctx.currentTime + 0.4);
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

  function startBufferPlayback(track, buffer, offset) {
    const c = ensureContext();
    if (!c || !musicGain) return;
    stopCurrentMusic(false);

    const src = c.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.loopStart = Math.max(0, Math.min(track.loopStart, buffer.duration - 0.5));
    src.loopEnd = Math.min(buffer.duration, track.loopEnd);
    const safeOffset = Math.max(src.loopStart, Math.min(offset, src.loopEnd - 0.1));

    const fade = c.createGain();
    fade.gain.setValueAtTime(0.0001, c.currentTime);
    fade.gain.linearRampToValueAtTime(1, c.currentTime + 0.25);
    src.connect(fade);
    fade.connect(musicGain);
    currentFade = fade;
    src.start(0, safeOffset);
    currentSource = src;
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
    el.volume = (s.muted ? 0 : s.volume ?? 0.65) * (s.musicVolume ?? 0.75);
    el.play().catch(() => {});
    fallbackAudio = el;
  }

  async function setBgmTheme(themeName, options = {}) {
    const track = resolveTrackForTheme(themeName);
    const nextId = track ? track.id : "none";
    if (currentTrackId === nextId && !options.forceRestart) return;

    const seq = ++requestSeq;
    const savePrev = options.saveOffset !== undefined ? options.saveOffset : currentTrackId !== "boss" && nextId === "boss";
    stopCurrentMusic(savePrev);
    currentTrackId = nextId;

    if (!track) return;

    const startOffset =
      options.resumeOffset && savedOffsets.has(track.id)
        ? savedOffsets.get(track.id)
        : track.loopStart;

    if (typeof window === "undefined") return;
    const buffer = await loadTrackBuffer(track);
    if (seq !== requestSeq || currentTrackId !== track.id) return;

    if (buffer) {
      startBufferPlayback(track, buffer, startOffset);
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

  function playNoise(duration, gainVal = 0.04, highpass = 1200) {
    const c = ensureContext();
    if (!c || !sfxGain || !noiseBuffer || getSettings()?.muted) return;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = c.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = highpass;
    const gain = c.createGain();
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(sfxGain);
    src.start(now);
    src.stop(now + duration);
  }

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
    getActiveTrackId() {
      return currentTrackId;
    },
    getSavedOffset(trackId) {
      return savedOffsets.get(trackId) || 0;
    },
    sfx: {
      jump(isDouble = false) {
        playTone(isDouble ? 440 : 330, 0.13, "square", 0.09, isDouble ? 820 : 640);
      },
      land(force = 0.4) {
        playTone(150 - force * 60, 0.05 + force * 0.09, "sine", 0.05 + force * 0.12, 48);
        playNoise(0.03 + force * 0.05, 0.012 + force * 0.03, 500);
      },
      step(n = 0, under = "stone") {
        const vary = 0.94 + ((n * 7) % 5) * 0.03;
        if (under === "wood") {
          playTone(128 * vary * (n % 2 ? 1.12 : 1), 0.045, "sine", 0.045, 80);
          playNoise(0.016, 0.007, 1500);
        } else if (under === "metal") {
          playTone(620 * vary * (n % 2 ? 1.1 : 1), 0.05, "triangle", 0.014, 480);
          playNoise(0.014, 0.008, 3000);
        } else if (under === "wet") playNoise(0.05, 0.013, 900 * vary);
        else if (under === "soft") playNoise(0.035, 0.007, 700 * vary);
        else playNoise(0.025, 0.012, (n % 2 ? 2600 : 2000) * vary);
      },
      sigh() {
        playNoise(0.1, 0.02, 700);
      },
      skid() {
        playNoise(0.09, 0.025, 1500);
      },
      creak(amount = 0.5) {
        playTone(95 + amount * 70, 0.2, "sawtooth", 0.035 + amount * 0.03, 70 + amount * 90);
      },
      whoosh(force = 1) {
        playNoise(0.1, 0.07 * force, 400);
        playTone(160, 0.55, "triangle", 0.12 * force, 900);
      },
      spring(power = 0.5) {
        playTone(150 + power * 60, 0.24, "triangle", 0.14, 620 + power * 260);
        playNoise(0.05, 0.03, 700);
      },
      splash() {
        playNoise(0.28, 0.09, 900);
        playTone(300, 0.22, "sine", 0.08, 90);
      },
      clink(n = 0) {
        playTone(1650 + (n % 5) * 170, 0.05, "triangle", 0.045);
        playTone(2300 + (n % 3) * 210, 0.09, "sine", 0.03);
      },
      thud(force = 0.6) {
        playTone(110, 0.16 + force * 0.1, "sine", 0.1 + force * 0.1, 38);
        playNoise(0.07, 0.03 + force * 0.04, 420);
      },
      smash() {
        playTone(140, 0.38, "sawtooth", 0.14, 34);
        playNoise(0.34, 0.12, 700);
        playNoise(0.12, 0.06, 2600);
      },
      warn() {
        playTone(740, 0.07, "square", 0.06);
        setTimeout(() => playTone(740, 0.07, "square", 0.06), 110);
      },
      gust() {
        playNoise(0.7, 0.045, 600);
        playTone(120, 0.7, "sine", 0.05, 210);
      },
      purr() {
        for (let i = 0; i < 5; i++) setTimeout(() => playTone(48, 0.05, "triangle", 0.06), i * 62);
      },
      dash() {
        playTone(580, 0.11, "sawtooth", 0.1, 180);
        playNoise(0.08, 0.04, 1500);
      },
      yowl() {
        playTone(680, 0.14, "triangle", 0.11, 1020);
        playTone(960, 0.12, "sine", 0.07, 1320);
      },
      coin(combo = 0) {
        const mult = 1 + Math.min(6, combo) * 0.05;
        playTone(987.77 * mult, 0.06, "square", 0.08);
        setTimeout(() => playTone(1318.51 * mult, 0.11, "square", 0.08), 50);
      },
      stomp(combo = 1) {
        const pitch = 240 + Math.min(5, combo) * 35;
        playTone(pitch, 0.1, "sawtooth", 0.11, 95);
      },
      hurt() {
        playTone(220, 0.2, "sawtooth", 0.13, 70);
        playNoise(0.12, 0.05, 800);
      },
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
      spray() {
        playNoise(0.42, 0.05, 5200);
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
      shutter() {
        playNoise(0.03, 0.09, 2400);
        setTimeout(() => playNoise(0.05, 0.06, 1500), 70);
      },
      parry() {
        playTone(1174.66, 0.08, "square", 0.09, 1760);
        playTone(2349, 0.4, "sine", 0.04);
      },
    },
    destroy() {
      stopCurrentMusic(false);
      if (ctx) ctx.close().catch(() => {});
    },
  };
}
