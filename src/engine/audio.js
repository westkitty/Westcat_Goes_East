/**
 * SNES / Genesis-inspired WebAudio Synthesizer
 * 124 BPM bright melodic BGM + Boss theme + full SFX suite.
 * Zero external audio files required; unlocks cleanly on first user gesture.
 */

const MELODY_MAIN = [
  523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
  523.25, 587.33, 659.25, 783.99, 659.25, 0, 587.33, 0,
  698.46, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33, 523.25,
  587.33, 659.25, 783.99, 880.0, 783.99, 0, 659.25, 0,
];

const BASS_MAIN = [
  130.81, 0, 196.0, 0, 146.83, 0, 196.0, 0,
  164.81, 0, 196.0, 0, 146.83, 164.81, 196.0, 0,
  174.61, 0, 220.0, 0, 164.81, 0, 196.0, 0,
  146.83, 0, 196.0, 0, 130.81, 0, 196.0, 0,
];

const MELODY_BOSS = [
  329.63, 392.0, 493.88, 392.0, 523.25, 493.88, 440.0, 392.0,
  349.23, 440.0, 523.25, 440.0, 587.33, 523.25, 493.88, 440.0,
  329.63, 493.88, 659.25, 587.33, 523.25, 493.88, 440.0, 392.0,
  349.23, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 0,
];

export function createAudioEngine(getSettings) {
  let ctx = null;
  let masterGain = null;
  let bgmTimer = 0;
  let stepIndex = 0;
  let currentTheme = "none"; // "none" | "level" | "boss"

  function ensureContext() {
    if (typeof window === "undefined") return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.connect(ctx.destination);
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

  function playTone(freq, duration, type = "square", gainVal = 0.12, slideTo = null) {
    const c = ensureContext();
    if (!c || !masterGain || freq <= 0) return;
    const s = getSettings();
    if (s.muted) return;

    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function tickBgm() {
    if (currentTheme === "none") return;
    const s = getSettings();
    if (s.muted || !ctx || ctx.state !== "running") return;

    const melody = currentTheme === "boss" ? MELODY_BOSS : MELODY_MAIN;
    const bass = BASS_MAIN;
    const i = stepIndex % melody.length;

    const mFreq = melody[i];
    const bFreq = bass[i % bass.length];
    if (mFreq > 0) {
      playTone(mFreq, 0.14, currentTheme === "boss" ? "sawtooth" : "square", 0.055);
    }
    if (bFreq > 0) {
      playTone(bFreq, 0.18, "triangle", 0.08);
    }
    stepIndex = (stepIndex + 1) % melody.length;
  }

  function setBgmTheme(theme) {
    if (currentTheme === theme) return;
    currentTheme = theme;
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = 0;
    }
    if (theme !== "none") {
      // 124 BPM eighth-notes (~242ms)
      const intervalMs = theme === "boss" ? 190 : 242;
      bgmTimer = window.setInterval(tickBgm, intervalMs);
    }
  }

  return {
    unlock() {
      ensureContext();
      syncVolume();
    },
    syncVolume,
    setBgmTheme,
    sfx: {
      jump(isDouble = false) {
        playTone(isDouble ? 420 : 320, 0.14, "square", 0.1, isDouble ? 780 : 620);
      },
      dash() {
        playTone(540, 0.12, "sawtooth", 0.11, 190);
      },
      yowl() {
        playTone(680, 0.16, "triangle", 0.12, 980);
      },
      coin() {
        playTone(987.77, 0.07, "square", 0.09);
        setTimeout(() => playTone(1318.51, 0.12, "square", 0.09), 55);
      },
      stomp() {
        playTone(260, 0.1, "sawtooth", 0.12, 110);
      },
      hurt() {
        playTone(210, 0.22, "sawtooth", 0.14, 75);
      },
      checkpoint() {
        playTone(523.25, 0.1, "triangle", 0.11);
        setTimeout(() => playTone(659.25, 0.1, "triangle", 0.11), 80);
        setTimeout(() => playTone(783.99, 0.16, "triangle", 0.11), 160);
      },
      powerup() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          setTimeout(() => playTone(f, 0.11, "square", 0.09), idx * 65);
        });
      },
      bossPhase() {
        playTone(180, 0.35, "sawtooth", 0.14, 420);
      },
      victory() {
        [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, idx) => {
          setTimeout(() => playTone(f, 0.18, "triangle", 0.12), idx * 95);
        });
      },
    },
    destroy() {
      if (bgmTimer) clearInterval(bgmTimer);
      if (ctx) ctx.close().catch(() => {});
    },
  };
}
