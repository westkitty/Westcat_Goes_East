/**
 * Multi-Channel 16-Bit SNES / Genesis WebAudio Synthesizer:
 * - Lead Pulse + Harmony Arpeggio + Triangle Bass + Noise Percussion (Kick/Snare/Hi-Hat)
 * - 5 Distinct Themes: title, level1 (Meadow), level2 (Bamboo), level3 (Obsidian), boss
 * - Combo-pitched SFX & zero external audio dependencies
 */

const THEMES = {
  title: {
    bpmMs: 260,
    wave: "triangle",
    melody: [523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 523.25, 440.0, 0, 523.25, 659.25, 587.33, 0, 392.0, 0],
    bass: [130.81, 0, 196.0, 0, 146.83, 0, 196.0, 0, 110.0, 0, 164.81, 0, 146.83, 0, 196.0, 0],
  },
  level1: {
    bpmMs: 225,
    wave: "square",
    melody: [
      523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
      523.25, 587.33, 659.25, 783.99, 659.25, 0, 587.33, 0,
      698.46, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33, 523.25,
      587.33, 659.25, 783.99, 880.0, 783.99, 0, 659.25, 0,
    ],
    bass: [
      130.81, 0, 196.0, 0, 146.83, 0, 196.0, 0,
      164.81, 0, 196.0, 0, 146.83, 164.81, 196.0, 0,
      174.61, 0, 220.0, 0, 164.81, 0, 196.0, 0,
      146.83, 0, 196.0, 0, 130.81, 0, 196.0, 0,
    ],
  },
  level2: {
    bpmMs: 235,
    wave: "triangle",
    // Pentatonic bamboo groove
    melody: [
      587.33, 659.25, 880.0, 659.25, 1046.5, 880.0, 659.25, 587.33,
      440.0, 587.33, 659.25, 880.0, 659.25, 0, 587.33, 0,
    ],
    bass: [146.83, 0, 220.0, 0, 164.81, 0, 220.0, 0, 110.0, 0, 164.81, 0, 146.83, 0, 220.0, 0],
  },
  level3: {
    bpmMs: 210,
    wave: "sawtooth",
    melody: [
      329.63, 0, 392.0, 440.0, 493.88, 440.0, 392.0, 329.63,
      293.66, 329.63, 392.0, 493.88, 440.0, 0, 392.0, 0,
    ],
    bass: [110.0, 110.0, 164.81, 0, 123.47, 123.47, 164.81, 0, 98.0, 98.0, 146.83, 0, 110.0, 0, 164.81, 0],
  },
  boss: {
    bpmMs: 185,
    wave: "sawtooth",
    melody: [
      329.63, 392.0, 493.88, 392.0, 523.25, 493.88, 440.0, 392.0,
      349.23, 440.0, 523.25, 440.0, 587.33, 523.25, 493.88, 440.0,
      329.63, 493.88, 659.25, 587.33, 523.25, 493.88, 440.0, 392.0,
      349.23, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 0,
    ],
    bass: [
      110.0, 164.81, 110.0, 164.81, 130.81, 196.0, 130.81, 196.0,
      116.54, 174.61, 116.54, 174.61, 146.83, 220.0, 146.83, 220.0,
    ],
  },
};

export function createAudioEngine(getSettings) {
  let ctx = null;
  let masterGain = null;
  let noiseBuffer = null;
  let bgmTimer = 0;
  let stepIndex = 0;
  let currentTheme = "none";
  let hushUntil = 0;

  function ensureContext() {
    if (typeof window === "undefined") return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.connect(ctx.destination);
      // Pre-build short noise buffer for 16-bit snare / hi-hat
      noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
      const ch = noiseBuffer.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
      syncVolume();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function syncVolume() {
    if (!masterGain || !ctx) return;
    const s = getSettings();
    const vol = s.muted ? 0 : Math.max(0, Math.min(1, s.volume ?? 0.65));
    masterGain.gain.setTargetAtTime(vol, ctx.currentTime, 0.02);
  }

  function playTone(freq, duration, type = "square", gainVal = 0.1, slideTo = null) {
    const c = ensureContext();
    if (!c || !masterGain || freq <= 0) return;
    if (getSettings().muted) return;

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
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoise(duration, gainVal = 0.04, highpass = 1200) {
    const c = ensureContext();
    if (!c || !masterGain || !noiseBuffer || getSettings().muted) return;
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
    gain.connect(masterGain);
    src.start(now);
    src.stop(now + duration);
  }

  function tickBgm() {
    const theme = THEMES[currentTheme];
    if (!theme || getSettings().muted || !ctx || ctx.state !== "running") return;
    if (performance.now() < hushUntil) return;

    const i = stepIndex;
    const mFreq = theme.melody[i % theme.melody.length];
    const bFreq = theme.bass[i % theme.bass.length];

    if (mFreq > 0) {
      playTone(mFreq, 0.13, theme.wave, 0.045);
    }
    if (bFreq > 0) {
      playTone(bFreq, 0.16, "triangle", 0.075);
    }
    // 16-bit percussion groove
    if (i % 4 === 0) playTone(110, 0.07, "sine", 0.09, 42); // Kick
    else if (i % 4 === 2) playNoise(0.06, 0.035, 1800); // Snare
    else if (i % 2 === 1) playNoise(0.025, 0.018, 4500); // Hi-hat

    stepIndex += 1;
  }

  function setBgmTheme(themeName) {
    if (currentTheme === themeName) return;
    currentTheme = themeName;
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = 0;
    }
    const theme = THEMES[themeName];
    if (theme) {
      stepIndex = 0;
      bgmTimer = window.setInterval(tickBgm, theme.bpmMs);
    }
  }

  return {
    unlock() {
      ensureContext();
      syncVolume();
    },
    hush(seconds = 0.75) {
      hushUntil = performance.now() + seconds * 1000;
    },
    syncVolume,
    setBgmTheme,
    sfx: {
      jump(isDouble = false) {
        playTone(isDouble ? 440 : 330, 0.13, "square", 0.09, isDouble ? 820 : 640);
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
      parry() {
        playTone(1174.66, 0.08, "square", 0.09, 1760);
      },
    },
    destroy() {
      if (bgmTimer) clearInterval(bgmTimer);
      if (ctx) ctx.close().catch(() => {});
    },
  };
}
