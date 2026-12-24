/**
 * Every small noise in the game, made here from scratch: struck wood and metal, water,
 * breath, and one cat. Nothing is recorded and nothing is downloaded. Each noise is
 * `f(play)`, where `play` offers a few plain building blocks.
 */

/** Two and a half seconds of hiss to cut noises out of. */
function hiss(ctx) {
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 2.5), ctx.sampleRate);
  const d = buffer.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buffer;
}

/** The echo of a room: hiss that dies away, duller as it goes. */
function roomEcho(ctx, seconds) {
  const n = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buffer.getChannelData(c);
    let last = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const dull = 0.25 + u * 0.6;
      last = last * dull + (Math.random() * 2 - 1) * (1 - dull);
      d[i] = last * (1 - u) ** 3;
    }
  }
  return buffer;
}

/** How much of the place you can hear in every noise: [seconds, amount]. */
const ROOMS = {
  office: [0.5, 0.1], office_break: [0.4, 0.09], office_hall: [0.9, 0.16], downtown: [0.8, 0.1], station: [0.9, 0.12], river: [1.1, 0.09],
  marsh: [1, 0.06], trees: [0.9, 0.12], hollow: [1.7, 0.34], canopy: [0.9, 0.1], trestle: [1.6, 0.17], bluff: [1.3, 0.1], tzouhalem: [1.8, 0.16],
  prevost: [2, 0.2], estuary: [1.4, 0.08], bay: [0.9, 0.1], fog: [0.35, 0.03], shop: [0.3, 0.05], under: [1.3, 0.24],
};
/** How much of the top end a place swallows. Everything not named here lets it all through. */
const DULL = { fog: 900, shop: 7000, hollow: 5200, office_break: 9000 };

/** Struck things ring at several notes at once: [times the main note, loudness, seconds]. */
const STRUCK = {
  wood: [[1, 1, 0.09], [2.57, 0.5, 0.05], [4.9, 0.22, 0.028]],
  hollow: [[1, 1, 0.19], [1.98, 0.45, 0.11], [3.6, 0.16, 0.05]],
  metal: [[1, 1, 0.5], [2.76, 0.6, 0.34], [5.4, 0.34, 0.2], [8.9, 0.16, 0.11]],
  glass: [[1, 1, 0.42], [2.32, 0.5, 0.26], [4.25, 0.3, 0.15], [6.6, 0.12, 0.08]],
  stone: [[1, 1, 0.045], [3.1, 0.6, 0.022]],
  card: [[1, 1, 0.05], [1.7, 0.4, 0.03]],
};

export function createFoley(ctx, out) {
  const noise = hiss(ctx);
  const wet = ctx.createGain();
  const echo = ctx.createConvolver();
  const air = ctx.createBiquadFilter();
  air.type = "lowpass";
  air.frequency.value = 20000;
  air.connect(out);
  wet.gain.value = 0.1;
  echo.connect(wet);
  wet.connect(out);
  const bus = (into) => {
    const g = ctx.createGain();
    g.connect(into);
    g.connect(echo);
    return g;
  };
  /** Ordinary noises, and the few that must always be heard. The first steps back for the second. */
  const crowd = bus(air);
  const front = bus(out);
  let dry = crowd;
  /** A little different every time: pitch and loudness for the noise being made now. */
  let bend = 1;
  let force = 1;
  const echoes = new Map();
  let room = null;

  const at = (when = 0) => ctx.currentTime + when;
  const envelope = (t, loud, rise, fall) => {
    const g = ctx.createGain();
    g.gain.value = 0.0001; // or the first sample gets through at full
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(loud, t + rise);
    g.gain.exponentialRampToValueAtTime(0.0001, t + rise + fall);
    return g;
  };

  const play = {
    /** A note that bends from `f` to `to`. */
    tone(f, seconds, { type = "sine", loud = 0.1, to = f, when = 0, rise = 0.004 } = {}) {
      f *= bend;
      to *= bend;
      const t = at(when);
      const osc = ctx.createOscillator();
      const g = envelope(t, loud * force, rise, seconds);
      osc.type = type;
      osc.frequency.setValueAtTime(f, t);
      if (to !== f) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + seconds);
      osc.connect(g).connect(dry);
      osc.start(t);
      osc.stop(t + rise + seconds + 0.02);
    },
    /** Hiss through a filter that moves from `f` to `to`: air, cloth, spray, gravel. */
    air(f, seconds, { type = "bandpass", q = 0.8, loud = 0.05, to = f, when = 0, rise = 0.004 } = {}) {
      f *= bend;
      to *= bend;
      loud *= force;
      const t = at(when);
      const src = ctx.createBufferSource();
      src.buffer = noise;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.Q.value = q;
      filter.frequency.setValueAtTime(f, t);
      if (to !== f) filter.frequency.exponentialRampToValueAtTime(Math.max(40, to), t + rise + seconds);
      // A narrow slice of hiss is a quiet one. Evened out, so `loud` means the same for all of them.
      const slice = type === "highpass" ? 24000 : type === "lowpass" ? f : f / q;
      const even = Math.max(1, Math.min(6.5, 0.55 * Math.sqrt(24000 / slice)));
      src.connect(filter).connect(envelope(t, loud * even, rise, seconds)).connect(dry);
      src.start(t, Math.random() * 2);
      src.stop(t + rise + seconds + 0.02);
    },
    /** Something solid being hit. */
    hit(kind, f, loud = 0.1, when = 0) {
      const off = 0.98 + Math.random() * 0.04; // never the same knock twice
      for (const [times, much, seconds] of STRUCK[kind]) play.tone(f * times * off, seconds, { loud: loud * much, when, rise: 0.0015 });
      play.air(kind === "metal" || kind === "glass" ? 5200 : 1700, 0.012, { loud: loud * 0.45, when, rise: 0.001 });
    },
    /** One bubble: a small note that hurries upward. */
    bubble(f, loud = 0.04, when = 0) {
      play.tone(f, 0.055 + 30 / f, { loud, to: f * 1.9, when, rise: 0.006 });
    },
    /** A cat's throat: a buzz, shaped by a mouth that opens and closes. `notes` are [time, hertz]. */
    cat(notes, loud, { mouth = [700, 1150, 2600], open = 1.45, breath = 0.12, when = 0 } = {}) {
      const t = at(when);
      const long = notes.at(-1)[0];
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(notes[0][1], t);
      for (const [s, f] of notes.slice(1)) osc.frequency.linearRampToValueAtTime(f, t + s);
      const shiver = ctx.createOscillator();
      const depth = ctx.createGain();
      shiver.frequency.value = 27;
      depth.gain.value = notes[0][1] * 0.018;
      shiver.connect(depth).connect(osc.frequency);
      const g = ctx.createGain();
      g.gain.value = 0.0001; // or the first sample gets through at full
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(loud, t + Math.min(0.05, long * 0.25));
      g.gain.setValueAtTime(loud, t + long * 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, t + long);
      mouth.forEach((f, i) => {
        const shape = ctx.createBiquadFilter();
        const much = ctx.createGain();
        shape.type = "bandpass";
        shape.Q.value = 5 + i * 2;
        shape.frequency.setValueAtTime(f, t);
        shape.frequency.linearRampToValueAtTime(f * open, t + long * 0.4);
        shape.frequency.linearRampToValueAtTime(f * 0.8, t + long);
        much.gain.value = [1, 0.75, 0.3][i];
        osc.connect(shape).connect(much).connect(g);
      });
      g.connect(dry);
      osc.start(t);
      shiver.start(t);
      osc.stop(t + long + 0.02);
      shiver.stop(t + long + 0.02);
      if (breath) play.air(mouth[2], long * 0.8, { loud: loud * breath, q: 1.2, when, rise: 0.03 });
    },
    note: (semitones, base = 392) => base * 2 ** (semitones / 12),
    /** What every noise echoes off. */
    room(name) {
      if (name === room) return;
      room = name;
      const [seconds, much] = ROOMS[name] || [0.8, 0.08];
      if (!echoes.has(seconds)) echoes.set(seconds, roomEcho(ctx, seconds));
      echo.buffer = echoes.get(seconds);
      wet.gain.setTargetAtTime(much * 1.6, ctx.currentTime, 0.1);
      air.frequency.setTargetAtTime(DULL[name] || 20000, ctx.currentTime, 0.4);
    },
    /**
     * Makes one noise somewhere: `pan` -1 left to 1 right, `far` 0 beside him to 1 at the edge of hearing.
     * `loose` lets it come out slightly different each time; tunes stay in tune. `first` puts it in front of the rest.
     */
    from({ pan = 0, far = 0, loose = true, first = false }, make) {
      const before = dry;
      const home = first ? front : crowd;
      dry = home;
      if ((Math.abs(pan) > 0.06 || far > 0.05) && ctx.createStereoPanner) {
        const side = ctx.createStereoPanner();
        const dim = ctx.createGain();
        const haze = ctx.createBiquadFilter();
        side.pan.value = Math.max(-0.85, Math.min(0.85, pan));
        dim.gain.value = 1 - 0.72 * Math.min(1, far);
        haze.type = "lowpass";
        haze.frequency.value = 18000 * 0.09 ** Math.min(1, far);
        haze.connect(dim).connect(side).connect(home);
        dry = haze;
        setTimeout(() => side.disconnect(), 6000);
      }
      bend = loose ? 0.955 + Math.random() * 0.09 : 1;
      force = loose ? 0.88 + Math.random() * 0.2 : 1;
      if (first) {
        const now = ctx.currentTime;
        crowd.gain.cancelScheduledValues(now);
        crowd.gain.setTargetAtTime(0.42, now, 0.015);
        crowd.gain.setTargetAtTime(1, now + 0.38, 0.12);
      }
      try {
        make();
      } finally {
        dry = before;
        bend = force = 1;
      }
    },
  };
  play.room("downtown");
  return play;
}

/** Five notes that belong to the legendary S'mores Cat. Every level plays them on its own instrument. */
export const CAT_TUNE = [[0, 0], [0.17, 5], [0.34, 9], [0.51, 7], [0.76, 12]];
const INSTRUMENT = {
  office: (p, f, when, last) => { p.hit("card", 900, 0.05, when); p.tone(f, last ? 0.9 : 0.24, { type: "triangle", loud: 0.09, when }); if (last) p.hit("metal", 2093, 0.07, when + 0.2); },
  downtown: (p, f, when, last) => { p.tone(f, last ? 1.1 : 0.4, { loud: 0.1, when }); p.tone(f * 4, 0.12, { loud: 0.03, when }); p.tone(f * 1.5, last ? 0.9 : 0.2, { type: "triangle", loud: 0.03, when }); },
  river: (p, f, when, last) => { p.hit("hollow", f, 0.11, when); p.bubble(f * 1.5, 0.05, when + 0.04); if (last) for (let i = 0; i < 5; i++) p.bubble(500 + i * 140, 0.03, when + 0.16 + i * 0.07); },
  trees: (p, f, when, last) => { p.hit("wood", f, 0.14, when); p.hit("hollow", f / 2, 0.08, when); if (last) p.air(900, 0.9, { loud: 0.02, to: 300, when, rise: 0.2 }); },
  trestle: (p, f, when, last) => { p.hit("metal", f, 0.055, when); p.tone(f / 2, last ? 1.2 : 0.3, { type: "sawtooth", loud: 0.022, when, rise: 0.03 }); },
  owl_finale: (p, f, when, last) => { p.hit("glass", f * 2, 0.08, when); p.tone(f, last ? 1.6 : 0.5, { loud: 0.06, when }); },
  epilogue: (p, f, when, last) => { p.tone(f, last ? 1.6 : 0.4, { type: "triangle", loud: 0.09, when, rise: 0.02 }); p.tone(f * 1.26, last ? 1.6 : 0.4, { type: "triangle", loud: 0.05, when, rise: 0.02 }); },
};

/** Who sounds like what when they talk. Mumbling only: nobody says a real word. */
export const VOICES = {
  timbit: { type: "sine", hz: 760, spread: 9, pace: 0.085, mouth: 1900, loud: 0.05, sparkle: true },
  ember: { type: "sawtooth", hz: 330, spread: 6, pace: 0.075, mouth: 1500, loud: 0.075 },
  dexter: { type: "sawtooth", hz: 118, spread: 3, pace: 0.125, mouth: 560, loud: 0.13 },
  fairy: { type: "triangle", hz: 540, spread: 7, pace: 0.08, mouth: 1700, loud: 0.06, sparkle: true },
  smudge: { type: "sawtooth", hz: 420, spread: 5, pace: 0.11, mouth: 1200, loud: 0.07 },
  owl_npc: { type: "triangle", hz: 210, spread: 2, pace: 0.16, mouth: 700, loud: 0.1 },
  otter: { type: "square", hz: 175, spread: 5, pace: 0.09, mouth: 800, loud: 0.06 },
  squirrel: { type: "square", hz: 620, spread: 8, pace: 0.055, mouth: 2100, loud: 0.045 },
  somebody: { type: "sawtooth", hz: 190, spread: 5, pace: 0.095, mouth: 900, loud: 0.08 },
};

/** The rise and fall of a mumbled sentence: one [seconds in, semitones, length] per beat. */
export function mumble(words, voice) {
  const text = String(words || "");
  const beats = Math.max(2, Math.min(14, Math.round(text.replace(/[^aeiouy]/gi, "").length * 0.6)));
  const asks = text.trim().endsWith("?");
  const shouts = text.trim().endsWith("!");
  const out = [];
  let when = 0;
  for (let i = 0; i < beats; i++) {
    const letter = text.charCodeAt((i * 7) % Math.max(1, text.length)) || 97;
    const swing = ((letter % 7) / 6 - 0.5) * voice.spread;
    const drop = asks && i > beats - 3 ? 4 : shouts && i === 0 ? 3 : (-2.5 * i) / beats;
    out.push([when, swing + drop, voice.pace * (letter % 3 ? 0.8 : 1.15)]);
    when += voice.pace * (letter % 5 === 0 ? 1.9 : 1.05);
  }
  return out;
}

/** Four paws on whatever is down there. */
const SOFT_FEET = new Set(["carpet", "moss", "snow", "sand"]);
const STEPS = {
  wood: (p, v) => p.hit("wood", 165 * v, 0.036),
  dock: (p, v) => { p.hit("hollow", 118 * v, 0.034); p.hit("wood", 210 * v, 0.018, 0.006); },
  metal: (p, v) => p.hit("metal", 540 * v, 0.011),
  wet: (p, v) => { p.air(1400 * v, 0.06, { loud: 0.04, to: 600 }); p.bubble(900 * v, 0.014, 0.01); },
  carpet: (p, v) => { p.air(380 * v, 0.055, { loud: 0.05, to: 190, q: 0.5 }); p.tone(92 * v, 0.04, { loud: 0.02, to: 60 }); },
  moss: (p, v) => { p.air(620 * v, 0.07, { loud: 0.036, to: 260, q: 0.5 }); p.air(2600 * v, 0.03, { loud: 0.006, q: 1.8, when: 0.012 }); },
  brick: (p, v) => { p.hit("stone", 410 * v, 0.024); p.air(1900 * v, 0.02, { loud: 0.01, q: 1.2 }); },
  stone: (p, v) => p.hit("stone", 330 * v, 0.022),
  sand: (p, v) => p.air(1500 * v, 0.08, { loud: 0.022, to: 700, q: 0.4 }),
  snow: (p, v) => { p.air(900 * v, 0.08, { loud: 0.03, to: 420, q: 0.7 }); p.air(3600 * v, 0.05, { loud: 0.008, when: 0.02 }); },
  paper: (p, v) => p.air(3400 * v, 0.06, { loud: 0.024, to: 1800, q: 1.4 }),
  syrup: (p, v) => { p.bubble(230 * v, 0.03); p.air(500 * v, 0.09, { loud: 0.024, to: 210, when: 0.02 }); },
};

export const NOISES = {
  jump: (p, isDouble) => {
    p.air(isDouble ? 900 : 520, 0.11, { loud: 0.045, to: isDouble ? 2400 : 1300, q: 0.6 });
    p.tone(isDouble ? 400 : 300, 0.12, { type: "triangle", loud: 0.085, to: isDouble ? 800 : 610 });
    if (!isDouble) p.hit("stone", 190, 0.035);
  },
  land: (p, force = 0.4) => {
    p.tone(150 - force * 60, 0.06 + force * 0.1, { loud: 0.06 + force * 0.14, to: 46 });
    p.air(700, 0.04 + force * 0.09, { loud: 0.02 + force * 0.05, to: 240 });
    if (force > 0.6) p.cat([[0, 300], [0.07, 250], [0.12, 210]], 0.05, { breath: 0.5, when: 0.03 });
  },
  step: (p, n = 0, under = "stone") => {
    const v = (0.94 + ((n * 7) % 5) * 0.03) * (n % 2 ? 1.12 : 1);
    (STEPS[under] || STEPS.stone)(p, v, n);
    if (n % 4 === 1 && !SOFT_FEET.has(under)) p.tone(2900 * v, 0.012, { loud: 0.004 }); // claws
  },
  sigh: (p) => p.air(1250, 0.55, { loud: 0.03, to: 420, rise: 0.12, q: 1.1 }),
  skid: (p) => { p.air(2300, 0.2, { loud: 0.04, to: 900, q: 1.4 }); for (let i = 0; i < 4; i++) p.tone(2500 - i * 240, 0.012, { loud: 0.008, when: i * 0.032 }); },
  shakeOff: (p) => { for (let i = 0; i < 9; i++) p.air(i % 2 ? 2100 : 1300, 0.045, { loud: 0.035, when: i * 0.062, q: 0.7 }); for (let i = 0; i < 6; i++) p.bubble(1100 + ((i * 397) % 900), 0.012, 0.1 + i * 0.09); },
  creak: (p, amount = 0.5) => { for (let i = 0; i < 7; i++) p.hit("wood", (115 + amount * 90) * (1 + i * 0.045), 0.02 + amount * 0.026, i * (0.045 - i * 0.003)); },
  whoosh: (p, force = 1) => p.air(420, 0.2 + force * 0.22, { loud: 0.07 * force + 0.015, to: 1900, rise: 0.06, q: 0.9 }),
  spring: (p, power = 0.5) => { p.tone(140 + power * 60, 0.3, { type: "triangle", loud: 0.13, to: 620 + power * 260 }); p.air(480, 0.12, { loud: 0.05, to: 1500 }); for (let i = 0; i < 3; i++) p.tone(300 + power * 80, 0.05, { loud: 0.03 - i * 0.008, when: 0.12 + i * 0.05 }); },
  /** `size` 0 is a paw, 1 is the whole cat from a height. */
  splash: (p, size = 0.6) => {
    p.tone(210 - size * 90, 0.12 + size * 0.16, { loud: 0.06 + size * 0.1, to: 52 });
    p.air(2600, 0.22 + size * 0.5, { type: "lowpass", loud: 0.06 + size * 0.09, to: 420, rise: 0.012 });
    p.air(4200, 0.16 + size * 0.34, { type: "highpass", loud: 0.012 + size * 0.022, when: 0.06, rise: 0.05 });
    for (let i = 0; i < 3 + size * 8; i++) p.bubble(420 + ((i * 263) % 900), 0.016 + size * 0.014, 0.12 + i * 0.055);
  },
  paddle: (p) => { p.air(1500, 0.16, { type: "lowpass", loud: 0.035, to: 500, rise: 0.03 }); p.bubble(620, 0.014, 0.05); p.bubble(840, 0.01, 0.11); },
  clink: (p, n = 0) => p.hit("glass", 1500 + (n % 5) * 160, 0.055),
  thud: (p, force = 0.6) => { p.tone(105, 0.16 + force * 0.12, { loud: 0.12 + force * 0.12, to: 38 }); p.hit("hollow", 130, 0.04 + force * 0.06); p.air(500, 0.1, { loud: 0.03 + force * 0.05, to: 180 }); },
  smash: (p) => { p.tone(120, 0.4, { loud: 0.17, to: 34 }); p.air(3000, 0.45, { type: "lowpass", loud: 0.12, to: 300 }); for (let i = 0; i < 7; i++) p.hit("wood", 180 + ((i * 131) % 340), 0.06 - i * 0.005, i * 0.043); },
  warn: (p) => { for (const when of [0, 0.12]) { p.tone(740, 0.08, { type: "triangle", loud: 0.09, when }); p.tone(1480, 0.05, { loud: 0.03, when }); } },
  gust: (p) => { p.air(260, 1.1, { loud: 0.09, to: 900, rise: 0.35, q: 1.6 }); p.air(1500, 0.8, { loud: 0.02, to: 600, rise: 0.3, q: 2 }); },
  purr: (p) => { for (let i = 0; i < 26; i++) { const swell = Math.sin((i / 25) * Math.PI); p.tone(52, 0.034, { type: "triangle", loud: 0.015 + 0.06 * swell, when: i * 0.041 }); p.air(260, 0.03, { loud: 0.012 * swell, when: i * 0.041 }); } },
  dash: (p) => { p.air(700, 0.24, { loud: 0.085, to: 3200, rise: 0.02, q: 1.1 }); p.tone(420, 0.14, { type: "triangle", loud: 0.07, to: 150 }); },
  /** Each coat has its own voice. `k` is how high. */
  yowl: (p, k = 1) => { p.cat([[0, 460 * k], [0.07, 720 * k], [0.2, 690 * k], [0.36, 430 * k]], 0.3); p.tone(1380 * k, 0.2, { loud: 0.018, to: 900 * k }); },
  coin: (p, f = 880) => { p.hit("glass", f, 0.04); p.tone(f, 0.07, { type: "triangle", loud: 0.08 }); p.tone(f * 1.5, 0.16, { type: "triangle", loud: 0.075, when: 0.055 }); },
  stomp: (p, combo = 1) => { p.tone(240 + Math.min(5, combo) * 35, 0.12, { type: "triangle", loud: 0.14, to: 90 }); p.air(900, 0.07, { loud: 0.06, to: 300 }); },
  hurt: (p) => { p.cat([[0, 640], [0.05, 820], [0.16, 420], [0.22, 300]], 0.26, { mouth: [900, 1500, 3000], breath: 0.4 }); p.tone(180, 0.16, { loud: 0.09, to: 70 }); },
  spray: (p) => p.air(6200, 0.42, { loud: 0.05, type: "highpass", rise: 0.02 }),
  shutter: (p) => { p.hit("card", 1100, 0.08); p.hit("metal", 760, 0.02, 0.07); },
  parry: (p) => { p.hit("metal", 1174, 0.075); p.tone(1174, 0.1, { type: "triangle", loud: 0.08, to: 1760 }); },
  // The menus: a paw on a shelf, a paw putting something down, a paw changing its mind.
  uiMove: (p, n = 0) => p.hit("wood", 330 + (n % 3) * 24, 0.034),
  uiPick: (p) => { p.hit("wood", 262, 0.075); p.hit("glass", 1568, 0.02, 0.05); },
  uiBack: (p) => { p.hit("wood", 294, 0.05); p.hit("wood", 220, 0.045, 0.07); },
  uiTick: (p, u = 0.5) => p.hit("card", 500 + u * 700, 0.035),
  paper: (p) => { for (let i = 0; i < 4; i++) p.air(3200 + ((i * 911) % 1900), 0.07, { loud: 0.022, when: i * 0.05, q: 1.6, rise: 0.012 }); },
  stamp: (p) => { p.hit("hollow", 150, 0.16); p.tone(90, 0.14, { loud: 0.14, to: 44 }); p.air(800, 0.05, { loud: 0.04 }); },
  thunder: (p, near = 0.5, when = 0) => { p.air(190, 2.6, { type: "lowpass", loud: 0.07 + near * 0.08, to: 50, when, rise: 0.05 + (1 - near) * 0.5 }); p.air(120, 2.2, { type: "lowpass", loud: 0.05, to: 45, when: when + 0.7, rise: 0.4 }); if (near > 0.8) p.air(1800, 0.2, { loud: 0.02, to: 400, when }); },
  bellRing: (p) => p.hit("metal", 1244, 0.05),
  flourish: (p, level = "office") => { const play = INSTRUMENT[level] || INSTRUMENT.office; CAT_TUNE.forEach(([when, n], i) => play(p, p.note(n), when, i === CAT_TUNE.length - 1)); },
  /**
   * The start of something enormous, in the place's own instrument and the song's own notes: a low
   * floor, a chord going up, and a crash on top. `when` lands it on the beat.
   */
  bigHit: (p, level = "office", root = 146.83, when = 0) => {
    const play = INSTRUMENT[level] || INSTRUMENT.office;
    p.tone(root / 2, 1.5, { type: "triangle", loud: 0.16, to: root / 4, when });
    p.tone(56, 0.5, { loud: 0.2, to: 34, when });
    p.hit("hollow", root, 0.16, when);
    [0, 7, 12, 15, 19].forEach((n, i) => play(p, root * 2 ** (n / 12) * 2, when + i * 0.045, i === 4));
    p.air(5200, 1.1, { type: "highpass", loud: 0.03, when, rise: 0.01 });
  },
  /** The band's drummer, who only turns up for the big rooms. `n` is which beat of the bar. */
  drum: (p, n = 0, when = 0, much = 1) => {
    if (n % 2 === 0) { p.tone(118, 0.16, { loud: 0.12 * much, to: 42, when }); p.hit("hollow", 92, 0.03 * much, when); }
    else { p.air(1900, 0.09, { loud: 0.035 * much, to: 1100, when, q: 0.6 }); p.hit("card", 420, 0.05 * much, when); }
  },
  shaker: (p, when = 0, much = 1) => p.air(7600, 0.035, { type: "highpass", loud: 0.012 * much, when, rise: 0.006 }),
  heartbeat: (p) => { p.tone(58, 0.13, { loud: 0.17, to: 38 }); p.tone(52, 0.16, { loud: 0.12, to: 34, when: 0.19 }); },
  squelch: (p) => { p.bubble(180, 0.06); p.air(700, 0.18, { loud: 0.05, to: 210, rise: 0.02 }); p.bubble(260, 0.04, 0.08); },
  near: (p) => p.air(900, 0.16, { loud: 0.05, to: 3600, rise: 0.05, q: 1.3 }),
  /** Each boss in his own voice: a huff, a chitter, one awful screech. */
  voice: (p, who = "otter", big = 1) => {
    if (who === "otter") {
      p.air(420, 0.3 * big, { loud: 0.09, to: 180, q: 1.8, rise: 0.05 });
      p.tone(150, 0.2 * big, { type: "square", loud: 0.045, to: 104 });
      p.tone(210, 0.12, { type: "square", loud: 0.03, to: 130, when: 0.16 * big });
    } else if (who === "squirrel") {
      for (let i = 0; i < 9 * big; i++) p.tone(980 + ((i * 373) % 520), 0.028, { type: "square", loud: 0.032, to: 620 + ((i * 211) % 300), when: i * 0.048 });
    } else {
      p.cat([[0, 900], [0.12, 1750], [0.5 * big, 1500], [0.9 * big, 560]], 0.17, { mouth: [1400, 2700, 4200], breath: 0.7 });
      p.air(3100, 0.9 * big, { loud: 0.05, to: 1300, q: 3, rise: 0.05 });
      p.tone(61, 0.8, { type: "sawtooth", loud: 0.05, to: 38 });
    }
  },
  /** What the world says back when he yowls. */
  alarm: (p) => { for (let i = 0; i < 6; i++) p.tone(i % 2 ? 880 : 1170, 0.17, { type: "square", loud: 0.016, when: 0.15 + i * 0.4, rise: 0.01 }); },
  hum: (p, k = 1) => { p.tone(1318 * k, 1.1, { loud: 0.03, when: 0.1, rise: 0.12 }); p.tone(1976 * k, 0.8, { loud: 0.016, when: 0.16, rise: 0.12 }); },
  clang: (p) => { p.hit("metal", 392, 0.05, 0.08); p.hit("metal", 587, 0.03, 0.11); p.tone(196, 0.7, { loud: 0.03, when: 0.09, rise: 0.01 }); },
  boom: (p) => { p.hit("hollow", 92, 0.13, 0.1); p.tone(70, 0.5, { loud: 0.07, when: 0.1, rise: 0.02 }); },
  echo: (p, k = 1) => { for (const [i, loud] of [[1, 0.03], [2, 0.014], [3, 0.006]]) { p.tone(690 * k, 0.24, { type: "triangle", loud, to: 440 * k, when: i * 0.46, rise: 0.05 }); } },
  /** The smallest voice in the game. */
  peep: (p, n = 1) => { for (let i = 0; i < n * 2; i++) p.tone(2300 + (i % 3) * 180, 0.055, { type: "triangle", loud: 0.026, to: 3100, when: i * 0.13, rise: 0.008 }); },
  gasp: (p, n = 0) => p.air(900 + n * 160, 0.16, { loud: 0.05, to: 2200, rise: 0.03, q: 2 }),
  scrabble: (p) => { for (let i = 0; i < 6; i++) p.hit("wood", 420 + (i % 3) * 90, 0.02, i * 0.032); p.air(2400, 0.2, { loud: 0.02, to: 900 }); },
  /** A long way off, and lower than a train should be. */
  farTrain: (p) => { for (const [f, when] of [[311, 0], [370, 0.02], [466, 0.04]]) p.tone(f, 2.6, { type: "triangle", loud: 0.026, to: f * 0.985, rise: 0.5, when }); p.air(300, 2.8, { loud: 0.03, to: 500, rise: 0.8, q: 0.8 }); },
  /** Nothing solid is making this noise. */
  fogTrain: (p) => { p.air(170, 6, { type: "lowpass", loud: 0.13, to: 240, rise: 1.6 }); p.air(900, 5.4, { loud: 0.025, to: 500, rise: 1.8, q: 0.6 }); for (let i = 0; i < 14; i++) p.tone(46, 0.16, { loud: 0.05 * Math.sin(((i + 1) / 15) * Math.PI), to: 38, when: 0.4 + i * 0.38 }); },
  whale: (p) => { p.tone(92, 2.2, { type: "sine", loud: 0.12, to: 212, rise: 0.7 }); p.tone(184, 1.9, { type: "triangle", loud: 0.04, to: 420, rise: 0.8, when: 0.2 }); },
  rails: (p) => { for (const when of [0, 0.09, 0.42, 0.51]) p.hit("metal", 210, 0.05, when); p.air(240, 0.6, { type: "lowpass", loud: 0.09, to: 120 }); },
  whistle: (p) => { for (const f of [587, 740, 880]) for (const [w, d] of [[0, 0.28], [0.36, 0.8]]) p.tone(f, d, { type: "square", loud: 0.018, when: w, rise: 0.03 }); },
  /** Breathing in, for exactly as long as the warning lasts. */
  inhale: (p, seconds = 0.6) => { p.air(300, seconds, { loud: 0.06, to: 1900, rise: seconds * 0.85, q: 2.2 }); p.tone(120, seconds, { type: "triangle", loud: 0.025, to: 260, rise: seconds * 0.8 }); },
  /** A boss arriving: one low note under two that don't agree with it. */
  entrance: (p, who = "otter") => { const low = { otter: 82, squirrel: 110, owl: 65 }[who] || 82; p.tone(low, 1.5, { type: "triangle", loud: 0.05, rise: 0.03 }); p.tone(low * 1.5, 1.4, { type: "triangle", loud: 0.09, when: 0.12 }); p.tone(low * 2.12, 1.2, { type: "triangle", loud: 0.07, when: 0.24 }); p.hit("hollow", low * 2, 0.2); },
};
