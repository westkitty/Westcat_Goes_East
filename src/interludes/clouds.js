/**
 * Meanwhile, nobody: Timbit in the clouds. Rules only; nothing here draws.
 *
 * He flies: soft to start, soft to stop, and he hangs there if he's let go. Clouds become things
 * when he goes through them, and each thing does something. Then a cloud with a face. Then the
 * storm, which is that cloud's sneeze, the other way, after somebody small. In between, a whale. No hearts, no clock: rising air is always underneath.
 */
const PUSH = 760;
const DRAG = 3.6; // so about 210 at full tilt
export const TOP_Y = 34;
export const LOW_Y = 540;
export const SKY = 3400; // where the first part ends and the face begins
export const FACE = { x: SKY + 470, y: 250 }; // his middle
export const NOSE = { x: SKY + 352, y: 262 };
export const MOUTH = { x: SKY + 372, y: 306 };

/** The biggest cloud of all, in between. She has her own stretch of sky, measured from nought. */
export const RIDE = 4700;
export const RINGS = Array.from({ length: 11 }, (_, i) => ({ x: 860 + i * 360, y: 322 + Math.round(Math.sin(i * 1.15) * 112) }));
export const FORM = 2.6;
export const DIVE = 1.3;
export const LEAP = 2.8;
const SEAT = 122; // how far above the middle of her he sits
const newWhale = () => ({ state: "form", t: 0, x: 320, y: 640, vy: 0, fast: 0, through: [] });

/** What each cloud turns into. Same list in the sky and in the storm. */
export const SKY_THINGS = [
  { id: "d1", kind: "doughnut", x: 540, y: 250 }, { id: "c1", kind: "cat", x: 940, y: 330 },
  { id: "t1", kind: "teapot", x: 1090, y: 470 }, { id: "c2", kind: "cat", x: 1420, y: 210 },
  { id: "h1", kind: "chair", x: 1580, y: 360 }, { id: "c3", kind: "cat", x: 2040, y: 210 },
  { id: "f1", kind: "fish", x: 2180, y: 290 }, { id: "c4", kind: "cat", x: 2830, y: 290 },
  { id: "k1", kind: "donkey", x: 2990, y: 290 }, { id: "k2", kind: "donkey", x: 3160, y: 260 }, { id: "c5", kind: "cat", x: 3330, y: 270 },
  // Only for the pleasure of it
  { id: "d2", kind: "doughnut", x: 1300, y: 120 }, { id: "f2", kind: "fish", x: 240, y: 140 }, { id: "h2", kind: "chair", x: 760, y: 150 },
];
export const STORM_THINGS = [
  { id: "s1", kind: "cat", x: 3040, y: 220 }, { id: "sd", kind: "doughnut", x: 2700, y: 250 }, { id: "s2", kind: "cat", x: 2240, y: 290 },
  { id: "st", kind: "teapot", x: 2010, y: 470 }, { id: "s3", kind: "cat", x: 1680, y: 200 },
  { id: "sk", kind: "donkey", x: 1440, y: 280 }, { id: "sk2", kind: "donkey", x: 1270, y: 250 }, { id: "s4", kind: "cat", x: 1080, y: 270 },
];
/** Wind: from, to, how hard, and whether it comes and goes. Down-air keeps him low unless something lifts him. */
export const SKY_WINDS = [
  { x0: 620, x1: 880, vx: -300 }, { x0: 1000, x1: 1190, down: 340, y0: 150 }, { x0: 1660, x1: 1940, vx: -300 },
  { x0: 2250, x1: 2760, vx: -300 }, { x0: 2900, x1: 3300, vx: -330, on: 1.5, off: 1.7 },
];
export const STORM_WINDS = [
  { x0: 2340, x1: 2620, vx: 300 }, { x0: 1880, x1: 2090, down: 340, y0: 150 }, { x0: 1130, x1: 1540, vx: 330, on: 1.5, off: 1.7 },
];
/** Thick cloud, soft to bump into: middle and half-widths. */
export const SKY_WALLS = [{ x: 1220, y: 420, rx: 44, ry: 250 }, { x: 1800, y: 420, rx: 34, ry: 230 }];
export const STORM_WALLS = [{ x: 1850, y: 430, rx: 44, ry: 250 }];
export const STORM_START = 3080;
const CATCH_X = 420;

const LANTERNS = [
  { part: 1, x: 90, y: 250 }, { part: 1, x: 940, y: 330 }, { part: 1, x: 1420, y: 210 }, { part: 1, x: 2040, y: 210 }, { part: 1, x: 2830, y: 290 }, { part: 1, x: 3330, y: 270 },
  { part: 4, x: 320, y: 250 },
  { part: 2, x: SKY + 110, y: 250 },
  { part: 3, x: STORM_START, y: 220 }, { part: 3, x: 2240, y: 290 }, { part: 3, x: 1680, y: 200 }, { part: 3, x: 1080, y: 270 },
];
export const LANTERN_COUNT = LANTERNS.length;

const GEESE = [{ x: 380, y: 190, n: 3 }, { x: 2300, y: 130, n: 3 }];
const LEAF_LIFE = [{ x: 2900, y: 180 }, { x: 2480, y: 330 }, { x: 2120, y: 210 }, { x: 1600, y: 330 }, { x: 960, y: 200 }, { x: 760, y: 330 }];

export function createClouds(saved = null) {
  const s = {
    t: 0, part: 1, lantern: 0, phase: "start", phaseT: 0, events: [], said: [], done: false,
    p: { x: 90, y: 250, vx: 0, vy: 0, face: 1, dash: 0, rest: 0, boost: 0, bx: 0, by: 0, spin: 0, ride: null, hook: null, safe: 0 },
    shaped: {}, geese: GEESE.map((g) => ({ ...g })), branches: LEAF_LIFE.map((b, i) => ({ ...b, i, home: b.x, turn: i })),
    face: { state: "asleep", t: 0, n: 0, wind: 0, puffs: [], out: 0 },
    cat: { x: 0, y: 0, seen: 0, turn: 0, tries: 0 },
    whale: newWhale(),
  };
  if (saved) {
    s.said = Array.isArray(saved.said) ? saved.said.filter((k) => typeof k === "string") : [];
    const n = Number.isInteger(saved.lantern) && LANTERNS[saved.lantern] ? saved.lantern : 0;
    s.phase = "play";
    toLantern(s, n);
    if (s.part === 2 && Number.isInteger(saved.tickles)) s.face.n = s.face.wind = Math.max(0, Math.min(2, saved.tickles));
  }
  return s;
}
export const keepClouds = (s) => ({ lantern: s.lantern, tickles: s.face.n, said: [...s.said] });
export function toLantern(s, n) {
  s.hark = undefined;
  const l = LANTERNS[n];
  s.lantern = n;
  s.part = l.part;
  Object.assign(s.p, { x: l.x, y: l.y, vx: 0, vy: 0, boost: 0, spin: 0, ride: null, hook: null, dash: 0, face: l.part === 3 ? -1 : 1 });
  if (l.part === 2) Object.assign(s.face, { state: "wake", t: 0, puffs: [] });
  if (l.part === 4) s.whale = newWhale();
}
export function goPastPart(s) {
  if (s.part === 1) return toLantern(s, 6);
  if (s.part === 4) return toLantern(s, 7);
  if (s.part === 2) return sneezed(s);
  s.phase = "end";
  s.phaseT = 0;
}
export const things = (s) => (s.part === 3 ? STORM_THINGS : s.part === 1 ? SKY_THINGS : []);
export const winds = (s) => (s.part === 3 ? STORM_WINDS : s.part === 1 ? SKY_WINDS : []);
export const walls = (s) => (s.part === 3 ? STORM_WALLS : s.part === 1 ? SKY_WALLS : []);
export const blowing = (w, t) => !w.on || t % (w.on + w.off) < w.on;
const lane = (s) => (s.part === 2 ? 220 : 250);
const way = (s) => (s.part === 3 ? -1 : 1);

const tell = (s, type, more = {}) => s.events.push({ type, ...more });
function once(s, key) {
  if (s.said.includes(key)) return;
  s.said.push(key);
  tell(s, "say", { key });
}
function push(s, x, y, seconds) {
  Object.assign(s.p, { boost: seconds, bx: x, by: y });
}
function bump(s, vx, vy) {
  const { p } = s;
  if (p.spin > 0) return;
  Object.assign(p, { spin: 0.55, boost: 0, vx, vy: vy + 60, ride: null, hook: null });
  tell(s, "bump");
}

/** The air as it is just here: how fast it is going, and whether it can be flown against. */
function air(s, x, y) {
  let vx = 0;
  let vy = 0;
  for (const w of winds(s)) {
    if (x < w.x0 || x > w.x1) continue;
    if (w.down && y > w.y0) vy += w.down;
    if (w.vx && blowing(w, s.t) && !sheltered(s, x, y, w)) vx += w.vx;
  }
  for (const c of things(s)) if (c.kind === "teapot" && s.shaped[c.id] && Math.abs(x - c.x) < 40 && y < c.y + 70 && y > 60) {
    vy = -330;
    vx = 0;
  }
  if (y > LOW_Y - 30) vy = -260; // there is always air underneath
  return { vx, vy };
}
/** Out of the wind, behind somebody who won't be moved. */
function sheltered(s, x, y, w) {
  return things(s).some((c) => c.kind === "donkey" && s.shaped[c.id] && Math.abs(y - c.y) < 56 && (w.vx < 0 ? x < c.x + 4 && x > c.x - 112 : x > c.x - 4 && x < c.x + 112));
}

function ride(s, input, dt) {
  const { p } = s;
  const r = p.ride;
  r.t += dt;
  const off = input.act || input.jump || input.dash;
  if (r.kind === "chair") {
    p.x = r.x;
    p.y = r.y - 14;
    p.vx = p.vy = 0;
    if ((off && r.t > 0.25) || r.t > 3.2) {
      const m = Math.hypot(input.moveX, input.moveY);
      const [dx, dy] = m > 0.3 ? [input.moveX / m, input.moveY / m] : [way(s), 0];
      p.ride = null;
      p.safe = 0.7;
      push(s, dx * 470, dy * 470, 1.3);
      if (dx) p.face = Math.sign(dx);
      tell(s, "throw");
    }
  } else {
    r.far += 172 * dt;
    p.x = r.x + way(s) * r.far;
    p.y = r.y - 20 + Math.sin(r.far / 62) * 42;
    p.face = way(s);
    p.vx = way(s) * 172;
    p.vy = 0;
    if ((off && r.t > 0.25) || r.far > 640) {
      p.ride = null;
      p.safe = 1;
      if (r.far < 640) s.shaped[r.id] = false; // it swims back
      tell(s, "off");
    }
  }
}

function touchThings(s) {
  const { p } = s;
  for (const c of things(s)) {
    const d = Math.hypot(p.x - c.x, p.y - c.y);
    if (d < 58 && !s.shaped[c.id]) {
      s.shaped[c.id] = s.t || 0.001;
      tell(s, "shape", { kind: c.kind, id: c.id });
      once(s, `thing:${c.kind}`);
    }
    if (!s.shaped[c.id]) continue;
    if (c.kind === "doughnut" && d < 34 && p.boost <= 0.3) {
      push(s, way(s) * 400, 0, 1.0);
      p.y += (c.y - p.y) * 0.4;
      p.face = way(s);
      tell(s, "whoosh");
    } else if ((c.kind === "chair" || c.kind === "fish") && d < 34 && !p.ride && !p.hook && p.safe <= 0) {
      p.ride = { kind: c.kind, id: c.id, x: c.x, y: c.y, t: 0, far: 0 };
      p.boost = 0;
      tell(s, "sit", { kind: c.kind });
    } else if (c.kind === "donkey" && d < 30) {
      const n = d || 1;
      p.x = c.x + ((p.x - c.x) / n) * 30;
      p.y = c.y + ((p.y - c.y) / n) * 30;
      if (s.t - (s.nudged || -9) > 1) {
        s.nudged = s.t;
        tell(s, "nudge");
      }
    } else if (c.kind === "cat" && d < 46) {
      const n = LANTERNS.findIndex((l) => l.part === s.part && l.x === c.x);
      if (n > s.lantern) {
        s.lantern = n;
        tell(s, "lantern", { id: c.id });
      }
    }
  }
}

function hooks(s, input, dt) {
  const { p } = s;
  for (const g of s.geese) {
    g.x += 150 * dt;
    if (g.x > SKY + 60) g.x = -120;
  }
  for (const b of s.branches) {
    b.x += 105 * dt;
    b.turn += dt * 3;
    if (b.x > b.home + 340) b.x = b.home - 340;
  }
  if (s.part !== 1) return;
  if (p.hook) {
    const g = p.hook;
    p.x = g.x - 26;
    p.y = g.y + 30;
    p.vx = 150;
    p.vy = 0;
    if (input.act || input.jump || input.dash || p.x > SKY - 60) {
      p.hook = null;
      p.safe = 0.4;
      tell(s, "off");
    }
  } else if (input.act) {
    const g = s.geese.find((q) => Math.hypot(q.x - 18 - p.x, q.y + 20 - p.y) < 64);
    if (g) {
      p.hook = g;
      p.ride = null;
      p.boost = 0;
      once(s, "goose");
      tell(s, "hook");
    }
  }
}

/* ---------- The biggest one ---------- */
/** She comes up underneath him and off they go. Up and Down steer; the doughnuts are only for going faster. */
function whaleRide(s, input, dt) {
  const { whale: w, p } = s;
  w.t += dt;
  const go = (state) => Object.assign(w, { state, t: 0 }) && tell(s, "whale", { state });
  if (w.state === "form") {
    if (w.t <= dt) once(s, "whale");
    const k = Math.min(1, w.t / FORM);
    w.y = 640 - (640 - 330) * k * k * (3 - 2 * k);
    p.x = w.x;
    p.y = Math.min(250 + Math.sin(s.t * 2) * 4, w.y - SEAT);
    if (w.t >= FORM) go("ride");
    return;
  }
  w.fast = Math.max(0, w.fast - dt);
  if (w.state === "ride") {
    const next = RINGS.find((r) => r.x > w.x);
    const steer = Math.abs(input.moveY) > 0.2 ? input.moveY * 210 : next ? Math.max(-1, Math.min(1, (next.y - w.y) / 90)) * 62 : 0;
    w.vy += (steer - w.vy) * Math.min(1, dt * 3.4);
    w.y = Math.max(190, Math.min(460, w.y + w.vy * dt));
    w.x += (w.fast > 0 ? 330 : 235) * dt;
    RINGS.forEach((r, i) => {
      if (w.through.includes(i) || Math.abs(w.x + 40 - r.x) > 30 || Math.abs(w.y - r.y) > 78) return;
      w.through.push(i);
      w.fast = 0.9;
      tell(s, "ring", { i, x: r.x, y: r.y });
    });
    if (w.x > RIDE) go("dive");
  } else if (w.state === "dive") {
    w.x += 260 * dt;
    w.vy += 620 * dt;
    w.y += w.vy * dt;
    if (w.t > DIVE) {
      go("leap");
      w.y = 700;
    }
  } else {
    // Up out of the top of the clouds, all of her.
    const k = w.t / LEAP;
    w.x += 170 * dt;
    w.y = 700 - Math.sin(Math.min(1, k * 1.25) * Math.PI * 0.5) * 640;
    if (k >= 1) {
      tell(s, "lantern", { id: "face" });
      toLantern(s, 7);
      s.hark = 0;
      tell(s, "ridden"); // the film of the two of them goes here
      return;
    }
  }
  p.x = w.x - 14;
  p.y = w.y - SEAT;
  p.vx = p.vy = 0;
  p.face = 1;
}
/* ---------- What he hears next ---------- */
/** Everything stops. Somebody small, a long way off, says one thing. Then Timbit goes, as fast as he can. */
export const HARK = { meow: 0.45, go: 1.7, end: 2.9 };
function hark(s, dt) {
  const { p } = s;
  const was = s.hark;
  s.hark += dt;
  if (was < HARK.meow && s.hark >= HARK.meow) {
    tell(s, "meow");
    once(s, "meow");
  }
  if (s.hark < HARK.go) {
    Object.assign(p, { x: SKY + 60, y: 250, vx: 0, vy: 0, boost: 0, dash: 0, face: 1 });
    return;
  }
  if (was < HARK.go) tell(s, "rush");
  const u = Math.min(1, (s.hark - HARK.go) / (HARK.end - HARK.go));
  const x = SKY + 60 + 190 * (1 - (1 - u) ** 2);
  p.vx = (x - p.x) / dt;
  p.x = x;
  p.boost = 0.3; // his going-fast picture
  p.face = 1;
  if (s.hark >= HARK.end) {
    Object.assign(p, { vx: 120, boost: 0 });
    s.hark = undefined;
  }
}
/* ---------- The one with a face ---------- */
const TIMES = { wake: 2.2, in: 2.4, hold: 0.75, blow: 2.3, rest: 1.3, tickled: 1.7, sneeze: 2.6 };
export const WIND_NAMES = ["straight", "curl", "puffs"];
export const faceTimes = TIMES;
function face(s, dt) {
  const { face: f, p } = s;
  f.t += dt;
  const go = (state) => {
    f.state = state;
    f.t = 0;
    tell(s, "face", { state, wind: WIND_NAMES[f.wind] });
  };
  if (f.state === "asleep") {
    go("wake");
    once(s, "face");
  } else if (f.t > TIMES[f.state]) {
    if (f.state === "wake" || f.state === "rest" || f.state === "tickled") go("in");
    else if (f.state === "in") go("hold");
    else if (f.state === "hold") {
      go("blow");
      f.out = 0;
    } else if (f.state === "blow") go("rest");
    else if (f.state === "sneeze") return sneezed(s);
  }
  // Puffs, one after another, high and low by turns.
  if (f.state === "blow" && WIND_NAMES[f.wind] === "puffs") {
    const due = Math.floor(f.t / 0.42);
    while (f.out <= due && f.out < 5) {
      f.puffs.push({ x: MOUTH.x - 20, y: MOUTH.y - 20, to: 130 + ((f.out * 137) % 250), ring: false });
      f.out++;
    }
  }
  for (const q of f.puffs) {
    q.x -= 215 * dt;
    q.y += Math.sign(q.to - q.y) * Math.min(Math.abs(q.to - q.y), 150 * dt);
    if (Math.hypot(q.x - p.x, q.y - p.y) > 32) continue;
    if (p.dash > 0 && !q.ring) {
      q.ring = true;
      tell(s, "shape", { kind: "doughnut" });
      push(s, 400, 0, 0.8);
      once(s, "ring");
    } else if (!q.ring && p.safe <= 0) {
      bump(s, -190, 0);
      p.safe = 0.8;
    }
  }
  f.puffs = f.puffs.filter((q) => q.x > SKY - 60);
  p.x = Math.max(SKY + 24, Math.min(MOUTH.x - 4, p.x));

  if (f.state !== "sneeze" && f.state !== "tickled" && f.state !== "wake" && Math.hypot(p.x - NOSE.x, p.y - NOSE.y) < 40) {
    f.n++;
    p.dash = 0;
    f.puffs = [];
    tell(s, "tickle", { n: f.n });
    if (f.n >= 3) {
      go("sneeze");
      once(s, "sneeze");
    } else {
      f.wind = f.n;
      go("tickled");
      push(s, -330, -30, 0.7);
    }
  }
}
/** What the face is doing to the air where he is. */
export function faceAir(s, x, y) {
  const { face: f } = s;
  const near = Math.max(0, 1 - Math.hypot(x - NOSE.x, y - NOSE.y) / 230);
  if (f.state === "in") {
    // The breath in takes him along, up to the nose if he lets it.
    const k = Math.min(1, f.t / 0.5);
    return { vx: 175 * k, vy: Math.max(-90, Math.min(90, (NOSE.y - y) * 0.9)) * k };
  }
  if (f.state === "sneeze") return f.t > 1.35 ? { vx: -900, vy: -40 } : { vx: 120, vy: 0 };
  if (f.state === "tickled" || f.state === "wake") return { vx: -90, vy: 0 };
  if (f.state === "blow") {
    const kind = WIND_NAMES[f.wind];
    const reach = MOUTH.x - f.t * 620; // how far it has got
    if (x > reach) {
      if (kind === "straight" && Math.abs(y - MOUTH.y) < 62) return { vx: -430, vy: 0 };
      if (kind === "curl" && y < 236) return { vx: -430, vy: 0 };
    }
  }
  // Up close he is always breathing out a little.
  return { vx: -330 * near, vy: 0 };
}
function sneezed(s) {
  tell(s, "sneezed");
  s.part = 3;
  s.face.state = "gone";
  toLantern(s, 8);
  s.p.x = STORM_START + 220;
  push(s, -300, 0, 0.9);
  s.shaped = Object.fromEntries(Object.entries(s.shaped).filter(([k]) => !k.startsWith("s")));
  once(s, "storm");
}

/* ---------- Somebody small, falling ---------- */
function falling(s, dt) {
  const { cat, p } = s;
  // Ahead of him by less and less, in and out of the cloud, until he isn't ahead at all.
  const along = Math.max(0, Math.min(1, (STORM_START - p.x) / (STORM_START - CATCH_X - 260)));
  const lead = 430 - 170 * along;
  const near = p.x < CATCH_X + 330;
  if (!near) {
    cat.x = Math.max(CATCH_X, p.x - lead);
    cat.y = 270 + Math.sin(s.t * 0.8) * 46;
  } else {
    cat.x += (CATCH_X - cat.x) * Math.min(1, dt * 1.4);
    cat.y += (300 + Math.sin(s.t * 0.9) * 22 - cat.y) * Math.min(1, dt * 1.4);
  }
  cat.turn += dt * 1.7;
  const want = near ? 1 : Math.sin(s.t * 1.05) * 0.8 + along * 0.6;
  cat.seen += (Math.max(0, Math.min(1, want)) - cat.seen) * Math.min(1, dt * 3);
  if (near) {
    once(s, "near");
    // Past him, or under him: the air picks them both up for another go.
    if (p.x < cat.x - 120) {
      cat.tries++;
      Object.assign(p, { x: CATCH_X + 380, y: 170, vx: 0, vy: 0, boost: 0, spin: 0 });
      tell(s, "again");
    } else if (Math.hypot(p.x - cat.x, p.y - cat.y) < 118 + cat.tries * 24) {
      s.phase = "end";
      s.phaseT = 0;
      s.end = { x: p.x, y: p.y };
      tell(s, "catch");
    }
  }
  for (const b of s.branches) if (Math.hypot(b.x - p.x, b.y - p.y) < 26 && p.safe <= 0 && !near) {
    bump(s, 120, 40);
    p.safe = 1.2;
  }
}

/** input: { moveX, moveY, dash, act, jump } */
export function stepClouds(s, input, dt) {
  s.events.length = 0;
  s.t += dt;
  s.phaseT += dt;
  const { p } = s;
  if (s.phase === "start") {
    if (s.phaseT > 0.4) {
      s.phase = "play";
      tell(s, "begin");
    }
    return;
  }
  if (s.phase === "end") {
    // Upper right of him, coming in: the first picture of the film.
    s.cat.seen = 1;
    s.cat.turn += dt * 1.2;
    const k = Math.min(1, dt * 3.2);
    p.x += (s.cat.x + 150 - p.x) * k;
    p.y += (s.cat.y - 96 - p.y) * k;
    p.face = -1;
    if (s.phaseT > 1.15) s.done = true;
    return;
  }
  if (s.part === 4) return whaleRide(s, input, dt);
  if (s.hark !== undefined) return hark(s, dt);
  for (const k of ["spin", "boost", "safe", "rest", "dash"]) p[k] = Math.max(0, p[k] - dt);
  const free = p.spin <= 0;
  hooks(s, input, dt);
  if (p.ride) ride(s, input, dt);
  else if (!p.hook) {
    const wind = s.part === 2 ? faceAir(s, p.x, p.y) : air(s, p.x, p.y);
    if (input.dash && p.rest <= 0 && free) {
      p.dash = 0.32;
      p.rest = 0.75;
      const m = Math.hypot(input.moveX, input.moveY);
      push(s, m > 0.3 ? (input.moveX / m) * 330 : p.face * 330, m > 0.3 ? (input.moveY / m) * 330 : 0, 0.2);
      tell(s, "whirl");
    }
    const mx = free ? input.moveX : 0;
    const my = free ? (input.jumpHeld ? Math.min(input.moveY, -0.9) : input.moveY) : 0;
    if (Math.abs(mx) > 0.2) p.face = Math.sign(mx);
    if (p.boost > 0) {
      p.vx = p.bx;
      p.vy = p.by + my * 90;
    } else {
      p.vx += (mx * PUSH - p.vx * DRAG) * dt;
      p.vy += (my * PUSH - p.vy * DRAG) * dt;
      // Nobody steering: he drifts back towards the middle of the way on.
      if (!my) p.vy += Math.max(-1, Math.min(1, (lane(s) - p.y) / 120)) * 60 * dt;
    }
    const share = p.boost > 0 ? 0 : 1;
    const strong = s.part === 2 && s.face.state === "sneeze" && s.face.t > 1.35 ? 1 : share;
    p.x += (p.vx + wind.vx * strong) * dt;
    p.y += (p.vy + wind.vy * strong) * dt;
    for (const w of walls(s)) {
      const nx = (p.x - w.x) / (w.rx + 16);
      const ny = (p.y - w.y) / (w.ry + 16);
      const d = Math.hypot(nx, ny);
      if (d >= 1) continue;
      // Soft. It gives, and puts him back where he came from.
      p.x = w.x + (nx / d) * (w.rx + 16);
      p.y = w.y + (ny / d) * (w.ry + 16);
      if (p.boost > 0 && ny > -0.85) {
        p.boost = 0;
        p.vx = Math.sign(nx) * 120;
        tell(s, "soft");
      }
    }
  }
  p.y = Math.max(TOP_Y, Math.min(LOW_Y, p.y));
  if (s.part === 1) p.x = Math.max(24, p.x);
  if (s.part === 3) p.x = Math.min(STORM_START + 260, p.x);
  touchThings(s);
  if (s.part === 1 && p.x > SKY + 90) {
    p.hook = p.ride = null;
    toLantern(s, 6);
    tell(s, "lantern", { id: "face" });
  }
  if (s.part === 2) face(s, dt);
  else if (s.part === 3) falling(s, dt);
}
