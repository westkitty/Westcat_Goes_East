/**
 * The sound of each place: one quiet bed per level, made here rather than recorded. Every bed
 * sits well under the music. Nothing in the game depends on hearing it.
 */
const BEDS = {
  // layers: [filter, hertz, q, loudness, swing (0..1), swings per second]; tones: [hertz, loudness]
  office: { level: 1.88, layers: [["lowpass", 260, 0.4, 0.05, 0.1, 0.07]], tones: [[60, 0.012], [120, 0.007]] },
  street: { level: 1.88, layers: [["bandpass", 3400, 0.4, 0.035, 0.25, 0.11], ["lowpass", 180, 0.5, 0.05, 0.6, 0.05]] },
  river: { level: 2.11, layers: [["bandpass", 620, 0.5, 0.05, 0.3, 0.23], ["bandpass", 1900, 0.8, 0.022, 0.5, 0.41]] },
  forest: { level: 3.98, layers: [["bandpass", 420, 0.4, 0.034, 0.6, 0.06]], birds: true },
  wind: { level: 3.98, layers: [["bandpass", 330, 1.1, 0.075, 0.7, 0.09], ["bandpass", 900, 2.2, 0.024, 0.9, 0.17]] },
  storm: { level: 2.51, layers: [["lowpass", 300, 0.6, 0.075, 0.6, 0.08], ["highpass", 2600, 0.4, 0.012, 0.4, 0.19]] },
  rain: { level: 2.4, layers: [["highpass", 3800, 0.3, 0.012, 0.15, 0.13], ["bandpass", 1300, 0.4, 0.024, 0.2, 0.09], ["lowpass", 240, 0.5, 0.03, 0.4, 0.07]] },
  harbour: { level: 5.62, layers: [["lowpass", 420, 0.5, 0.06, 0.85, 0.12], ["bandpass", 2400, 0.7, 0.01, 0.9, 0.12]] },
};
export const BED_NAMES = Object.keys(BEDS);

const BY_SCENE = {
  office: "office", office_break: "office", office_hall: "office", downtown: "street", station: "street", river: "river", marsh: "river",
  trees: "forest", canopy: "forest", trestle: "wind", bluff: "wind", tzouhalem: "wind", prevost: "storm", estuary: "harbour", bay: "harbour",
};
export const bedFor = (scene) => BY_SCENE[scene] || null;

/** Four seconds of noise whose end runs into its beginning, so the loop can't be heard. */
function noise(ctx) {
  const n = ctx.sampleRate * 4;
  const fade = Math.floor(ctx.sampleRate * 0.25);
  const buffer = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buffer.getChannelData(0);
  const raw = new Float32Array(n + fade);
  for (let i = 0; i < raw.length; i++) raw[i] = Math.random() * 2 - 1;
  for (let i = 0; i < n; i++) {
    const u = i < fade ? i / fade : 1;
    d[i] = raw[i] * Math.sqrt(u) + (i < fade ? raw[n + i] * Math.sqrt(1 - u) : 0);
  }
  return buffer;
}

const cache = new WeakMap();

/** Starts a bed playing into `out` and returns the way to stop it. */
export function startBed(ctx, name, out) {
  const bed = BEDS[name];
  if (!bed) return () => {};
  if (!cache.has(ctx)) cache.set(ctx, noise(ctx));
  const main = ctx.createGain();
  const now = ctx.currentTime;
  main.gain.setValueAtTime(0.0001, now);
  main.gain.linearRampToValueAtTime(bed.level, now + 1.6);
  main.connect(out);
  const running = [];
  for (const [type, hertz, q, loud, swing, rate] of bed.layers) {
    const src = ctx.createBufferSource();
    src.buffer = cache.get(ctx);
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = hertz;
    filter.Q.value = q;
    const gain = ctx.createGain();
    gain.gain.value = loud * (1 - swing / 2);
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = rate;
    depth.gain.value = (loud * swing) / 2;
    lfo.connect(depth).connect(gain.gain);
    src.connect(filter).connect(gain).connect(main);
    src.start(now);
    lfo.start(now);
    running.push(src, lfo);
  }
  for (const [hertz, loud] of bed.tones || []) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = hertz;
    gain.gain.value = loud;
    osc.connect(gain).connect(main);
    osc.start(now);
    running.push(osc);
  }
  if (bed.birds) {
    // Two notes, now and then, from somewhere up there.
    for (let i = 0; i < 40; i++) {
      const at = now + 2 + i * 6.5 + ((i * 37) % 11) / 3;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const f = 2300 + ((i * 53) % 7) * 130;
      osc.frequency.setValueAtTime(f, at);
      osc.frequency.linearRampToValueAtTime(f * 1.12, at + 0.09);
      osc.frequency.setValueAtTime(f * 0.9, at + 0.16);
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(0.004, at + 0.02);
      gain.gain.linearRampToValueAtTime(0, at + 0.28);
      osc.connect(gain).connect(main);
      osc.start(at);
      osc.stop(at + 0.3);
      running.push(osc);
    }
  }
  return () => {
    const t = ctx.currentTime;
    main.gain.cancelScheduledValues(t);
    main.gain.setTargetAtTime(0, t, 0.35);
    for (const node of running) try { node.stop(t + 1.8); } catch { /* already over */ }
    setTimeout(() => main.disconnect(), 2200);
  };
}
