/**
 * Meanwhile, Ember: the way through. Rules only; nothing here draws.
 *
 * She is quick and goes over things. Dexter is steady and goes along the road. One button tells
 * him Stop or Go, and he does it at once. He can't be hurt and he can't be lost. On the hill,
 * the logs only roll while he is walking.
 *
 * The first thing anybody does here is that button. He strolls up and down until she has stopped him
 * once and sent him on once, or until she has let the first log down without him.
 */
export const RUN = 215;
export const JUMP = 400; // about 74 high and 159 far
const GRAVITY = 1080;
const DASH = 390;
const DASH_FOR = 0.16;
const HALF = 11; // half her width
const TALL = 26;
const STEP_UP = 14;
const LOW = 600;
const TOP = 450; // the road after the lift
export const WIDTH = 6320;

/** The ground: from, to, height at each end. What isn't here is a hole. */
export const FLOOR = [
  [0, 360, LOW, LOW], [520, 1900, LOW, LOW], [2120, 2620, LOW, LOW], [2620, 2950, TOP, TOP], [3130, 3950, TOP, TOP],
  [3950, 4300, TOP, 390], [4300, 4480, 294, 264], [4780, 5480, 264, 200], [5700, WIDTH, 200, 200],
];
/** Dexter's own road goes round the back of the hill, where nothing rolls. */
const ROAD = [[0, LOW], [2619, LOW], [2620, TOP], [3950, TOP], [4780, 264], [5480, 200], [WIDTH, 200]];
export function floorAt(x) {
  const f = FLOOR.find((q) => x >= q[0] && x < q[1]);
  return f ? f[2] + ((x - f[0]) / (f[1] - f[0])) * (f[3] - f[2]) : Infinity;
}
export function roadAt(x) {
  const i = ROAD.findIndex((p) => p[0] > x);
  if (i <= 0) return ROAD.at(-1)[1];
  const [a, b] = [ROAD[i - 1], ROAD[i]];
  return a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]);
}

/** Where each room starts. Each has a lantern, and a miss is never further back than that. */
export const ROOMS = [
  { x: 40, name: "The gully", part: 1 }, { x: 640, name: "A gate", part: 1 }, { x: 1210, name: "Up and down", part: 1 },
  { x: 1770, name: "One branch", part: 2 }, { x: 2210, name: "Two baskets", part: 2 }, { x: 2700, name: "The crow", part: 2 }, { x: 3180, name: "Two ways", part: 2 },
  { x: 3890, name: "The hill", part: 3 }, { x: 4406, name: "The chute", part: 3 }, { x: 4830, name: "All of it", part: 3 }, { x: 5740, name: "The view", part: 3 },
];
const LEDGES = [
  [236, 540, 74], [312, 482, 90],
  [1548, 450, 70],
  [2128, 462, 62], [2190, 408, 40],
  [2340, 538, 60], [2262, 480, 62], [2350, 420, 80],
  [2990, 392, 50],
  [3290, 384, 66], [3376, 322, 74], [3610, 300, 74], [3726, 356, 60],
];
/** Things she can swat: where, and what has to be true first. */
export const SWATS = {
  log1: { x: 404, y: 462, room: 0 }, wedge: { x: 958, y: LOW - 12, room: 1 }, latch3: { x: 1602, y: 426, room: 2 },
  branchA: { x: 1884, y: LOW - 30, room: 3 }, branchB: { x: 2136, y: LOW - 30, room: 3 }, latch4: { x: 2216, y: 384, room: 3 },
  stone: { x: 2424, y: 392, room: 4 }, pile1: { x: 3430, y: TOP - 24, room: 6 }, pile2: { x: 3660, y: TOP - 24, room: 6 },
  drop1: { x: 3436, y: 296, room: 6 }, drop2: { x: 3668, y: 274, room: 6 }, latch9: { x: 4812, y: 214, room: 8 },
};
export const SAW = { x: 1450, y: LOW - 62, half: 92, tip: 48 };
const CROW = { far: [3015, 372], near: [2896, 338] };
const LOG_R = 17;

const BLOCKS = [
  { x: 336, need: "log", open: (s) => s.on.log1 },
  { x: 782, need: "gate", lean: true, open: (s) => s.on.wedge },
  { x: 1508, need: "latch", pace: [1384, 1508], open: (s) => s.on.latch3 },
  { x: 1876, need: "branch", open: (s) => s.branch < 0.05 && s.branchTo === 0 },
  { x: 2204, need: "latch", open: (s) => s.on.latch4 },
  { x: 2590, need: "basket", basket: true, open: (s) => s.on.lifted },
  { x: 2926, need: "rope", open: (s) => s.on.crow },
  { x: 3388, need: "pile", open: (s) => s.pile1 <= 0 },
  { x: 3618, need: "pile", open: (s) => s.pile2 <= 0 },
  { x: 4440, need: "latch", pace: [4352, 4440], open: (s) => s.on.latch9 },
  { x: 4900, need: "her", pace: [4840, 4900], open: (s) => s.e.x > 4850 },
  { x: 5450, need: "cedar", open: (s) => s.cedar >= 1 },
  { x: 6040, need: "her", open: () => false },
];

/** Up and down, up and down, until somebody says something. */
const LESSON = { x: 300, need: "her", pace: [150, 300] };

export function createWay(saved = null) {
  const s = {
    lesson: saved ? 2 : 0, crows: 0,
    t: 0, room: 0, events: [], said: [], phase: "start", phaseT: 0, done: false,
    on: {}, pile1: 3, pile2: 3, gate: 0, saw: 1, branch: 0, branchTo: 0, lift: 0, logFall: 0, crow: { at: "far", t: 0, fly: 0, x: CROW.far[0], y: CROW.far[1] },
    hill: 0, shuttle: 0, wall: null, cedar: 0, mover: 0, rolling: [],
    e: { x: 60, y: LOW, vx: 0, vy: 0, face: 1, ground: true, coyote: 0, buffer: 0, dash: 0, canDash: true, stun: 0, wall: 0, lastWall: 0, stand: null, swat: 0, lost: 0, safe: { x: 60, y: LOW } },
    d: { x: 110, y: LOW, face: 1, go: true, walking: false, need: null, out: 1, bark: 0, leaning: false },
  };
  const room = saved && Number.isInteger(saved.room) && ROOMS[saved.room] ? saved.room : 0;
  if (saved && Array.isArray(saved.said)) s.said = saved.said.filter((k) => typeof k === "string");
  if (room) toRoom(s, room);
  s.phase = saved ? "play" : "start";
  roll(s);
  return s;
}
export const keepWay = (s) => ({ room: s.room, said: [...s.said] });

/** Everything before this room as it has to be, and the two of them at its lantern. */
export function toRoom(s, room) {
  s.room = room;
  const done = { 1: ["log1"], 2: ["wedge"], 3: ["latch3"], 4: ["latch4"], 5: ["stone", "lifted"], 6: ["crow"], 9: ["latch9"] };
  s.on = {};
  for (const [n, keys] of Object.entries(done)) if (room >= Number(n)) for (const k of keys) s.on[k] = true;
  s.logFall = s.on.log1 ? 1 : 0;
  s.gate = s.on.wedge ? 1 : 0;
  s.branch = s.branchTo = s.on.latch4 ? 1 : 0;
  s.lift = s.on.lifted ? 1 : 0;
  s.pile1 = s.pile2 = room > 6 ? 0 : 3;
  s.crow = { at: s.on.crow ? "gone" : "far", t: 0, fly: 0, x: CROW.far[0], y: CROW.far[1] };
  s.cedar = room > 9 ? 1 : 0;
  s.wall = null;
  const { x } = ROOMS[room];
  Object.assign(s.e, { x, y: floorAt(x), vx: 0, vy: 0, ground: true, stun: 0, dash: 0, lost: 0, stand: null, safe: { x, y: floorAt(x) } });
  const shut = BLOCKS.find((b) => b.x > x && !b.open(s));
  const his = Math.min(x + 46, shut ? shut.x - 2 : Infinity); // never past something that's still shut
  Object.assign(s.d, { x: his, y: roadAt(his), go: true, walking: false, bark: 0 });
}

const tell = (s, type, more = {}) => s.events.push({ type, ...more });
function once(s, key, more = {}) {
  if (s.said.includes(key)) return;
  s.said.push(key);
  tell(s, "say", { key, ...more });
}

/** Everything she can stand on that isn't the ground, as lines: x, y, to x, to y. */
export function lines(s) {
  const out = LEDGES.map(([x, y, w], i) => ({ id: `l${i}`, x0: x, y0: y, x1: x + w, y1: y, vx: 0 }));
  if (s.logFall >= 1) out.push({ id: "log1", x0: 350, y0: LOW, x1: 530, y1: LOW, vx: 0 });
  const tip = s.saw * SAW.tip; // above nothing: his end down, hers up
  out.push({ id: "saw", x0: SAW.x - SAW.half, y0: SAW.y + tip, x1: SAW.x + SAW.half, y1: SAW.y - tip, vx: 0 });
  const by = LOW - 62 * s.branch;
  const [ba, bb] = [1890 + 42 * s.branch, 2130 - 24 * s.branch];
  out.push({ id: "branch", x0: ba, y0: by, x1: bb, y1: by, vx: 0 });
  out.push({ id: "basketB", x0: 2438, y0: TOP + 150 * s.lift, x1: 2504, y1: TOP + 150 * s.lift, vx: 0 });
  out.push({ id: "basketA", x0: 2558, y0: LOW - 150 * s.lift, x1: 2624, y1: LOW - 150 * s.lift, vx: 0 });
  if (s.on.crow) out.push({ id: "draw", x0: 2940, y0: TOP, x1: 3140, y1: TOP, vx: 0 });
  const m = 3490 + 46 + Math.sin(s.mover) * 46;
  out.push({ id: "mover", x0: m - 30, y0: 312, x1: m + 30, y1: 312, vx: Math.cos(s.mover) * 46 * 1.1 });
  const sh = shuttleX(s);
  out.push({ id: "shuttle", x0: sh, y0: 262, x1: sh + 74, y1: 262, vx: 0 });
  for (const l of s.rolling) if (l.live) out.push({ id: `r${l.i}`, x0: l.x - 14, y0: l.y - LOG_R * 2, x1: l.x + 14, y1: l.y - LOG_R * 2, vx: 0, log: true });
  if (s.cedar < 1) out.push({ id: "cedar", x0: 5478, y0: 200 - 62 + s.cedar * 50, x1: 5548, y1: 200 - 70 + s.cedar * 60, vx: 0 });
  else out.push({ id: "cedar", x0: 5462, y0: 200, x1: 5712, y1: 200, vx: 0 });
  return out;
}
/** Things with sides: the gate and the rock over it. */
export function boxes(s) {
  const up = s.gate * 74;
  return [{ id: "gate", x: 880, y: LOW - 80 - up, w: 30, h: 80 }, { id: "rock", x: 866, y: 120, w: 58, h: LOW - 80 - 120 }];
}
const lineY = (l, x) => l.y0 + ((x - l.x0) / (l.x1 - l.x0)) * (l.y1 - l.y0);
export const shuttleX = (s) => {
  const span = 210;
  const p = ((s.shuttle % (span * 2)) + span * 2) % (span * 2);
  return 4488 + (p < span ? p : span * 2 - p);
};
function roll(s) {
  // Three logs, always the same distance apart, coming down the run.
  for (let i = 0; i < 3; i++) {
    const x = 4394 - ((s.hill + i * 146) % 438);
    const was = s.rolling[i] || { x, y: floorAt(x) };
    const ground = floorAt(Math.max(3950, x));
    const fresh = Math.abs(x - was.x) > 60;
    s.rolling[i] = { i, x, y: fresh ? ground : was.y < ground ? Math.min(ground, was.y + 5.5) : ground, turn: -x / LOG_R, live: x > 3962 && x < 4386 && s.room >= 7 };
  }
}

function moveEmber(s, input, dt) {
  const { e } = s;
  if (e.lost > 0) {
    e.lost -= dt;
    if (e.lost <= 0) {
      Object.assign(e, { x: e.safe.x, y: e.safe.y, vx: 0, vy: 0, ground: true, stand: null, dash: 0, canDash: true });
      tell(s, "back");
    }
    return;
  }
  e.stun = Math.max(0, e.stun - dt);
  e.swat = Math.max(0, e.swat - dt);
  const mx = e.stun > 0 ? 0 : input.moveX;
  if (mx) e.face = Math.sign(mx);
  e.buffer = input.jump ? 0.12 : Math.max(0, e.buffer - dt);
  e.coyote = e.ground ? 0.1 : Math.max(0, e.coyote - dt);
  if (input.dash && e.dash <= 0 && e.canDash && e.stun <= 0) {
    e.dash = DASH_FOR;
    if (!e.ground) e.canDash = false;
    tell(s, "dash");
  }
  if (e.dash > 0) {
    e.dash -= dt;
    e.vx = e.face * DASH;
    e.vy = 0;
  } else {
    const want = mx * RUN;
    const by = (e.ground ? 1900 : 1300) * dt;
    if (e.stun <= 0) e.vx += Math.max(-by, Math.min(by, want - e.vx));
    e.vy = Math.min(490, e.vy + GRAVITY * dt);
  }
  if (e.buffer > 0 && e.stun <= 0) {
    if (e.coyote > 0) {
      e.vy = -JUMP;
      e.ground = false;
      e.stand = null;
      e.coyote = e.buffer = 0;
      e.dash = 0;
      tell(s, "jump");
    } else if (e.wall && e.wall !== e.lastWall) {
      e.vy = -JUMP * 0.95;
      e.vx = -e.wall * 235;
      e.face = -e.wall;
      e.lastWall = e.wall;
      e.buffer = 0;
      tell(s, "wall");
    }
  }
  if (!input.jumpHeld && e.vy < -190 && e.dash <= 0) e.vy = -190;

  // Across: the ground's own steps, then things with sides.
  let nx = Math.max(14, Math.min(WIDTH - 14, e.x + e.vx * dt));
  const dir = Math.sign(nx - e.x);
  e.wall = 0;
  if (dir) {
    const edge = floorAt(nx + dir * HALF);
    if (edge < e.y - STEP_UP && !(e.stand && edge > e.y - STEP_UP * 2)) {
      nx = e.x;
      e.vx = 0;
      e.wall = dir;
    }
    for (const b of boxes(s)) {
      if (nx + HALF <= b.x || nx - HALF >= b.x + b.w || e.y <= b.y || e.y - TALL >= b.y + b.h) continue;
      nx = dir > 0 ? b.x - HALF : b.x + b.w + HALF;
      e.vx = 0;
      e.wall = dir;
    }
  }
  if (e.wall && e.vy > 90 && Math.sign(mx) === e.wall) e.vy = 90;
  e.x = nx;

  // Down: whichever solid thing she crosses first.
  const was = e.y;
  let ny = e.y + e.vy * dt;
  const all = lines(s);
  let landed = null;
  const riding = e.stand && all.find((l) => l.id === e.stand);
  if (riding && e.vy >= 0 && e.x >= riding.x0 - 6 && e.x <= riding.x1 + 6) {
    landed = riding;
    ny = lineY(riding, Math.max(riding.x0, Math.min(riding.x1, e.x)));
  } else if (e.vy >= 0) {
    for (const l of all) {
      if (e.x < l.x0 - 6 || e.x > l.x1 + 6) continue;
      const y = lineY(l, Math.max(l.x0, Math.min(l.x1, e.x)));
      if (was <= y + (e.ground ? STEP_UP + 1 : 5) && ny >= y - 0.01 && (!landed || y < ny)) {
        landed = l;
        ny = y;
      }
    }
  }
  const under = Math.min(floorAt(e.x - 7), floorAt(e.x + 7), floorAt(e.x));
  const floor = under < e.y - STEP_UP - 2 ? floorAt(e.x) : under;
  let ground = Boolean(landed);
  if (e.vy >= 0 && ny >= floor - (e.ground && !e.stand ? 6 : 0) && (!landed || floor <= ny + 0.5)) {
    ny = floor;
    ground = true;
    landed = null;
  }
  for (const b of boxes(s)) if (e.vy < 0 && e.x + HALF > b.x && e.x - HALF < b.x + b.w && ny - TALL < b.y + b.h && was - TALL >= b.y + b.h - 2) {
    ny = b.y + b.h + TALL;
    e.vy = 0;
  }
  if (ground && !e.ground) tell(s, "land", { force: Math.min(1, e.vy / 490) });
  e.stand = landed ? landed.id : null;
  e.y = ny;
  if (ground) {
    e.vy = 0;
    e.canDash = true;
    e.lastWall = 0;
    if (!landed && Number.isFinite(floorAt(e.x - 26)) && Number.isFinite(floorAt(e.x + 26))) e.safe = { x: e.x, y: e.y };
  }
  e.ground = ground;
  const deep = Math.max(...FLOOR.filter((f) => Math.abs((f[0] + f[1]) / 2 - e.x) < (f[1] - f[0]) / 2 + 260).map((f) => Math.max(f[2], f[3])));
  if (e.y > deep + 90) {
    e.lost = 0.55;
    tell(s, "fall");
  }
}

/** What moved under her takes her along. */
function carry(s, before) {
  const { e } = s;
  if (!e.stand || e.lost > 0) return;
  const old = before.find((l) => l.id === e.stand);
  const now = lines(s).find((l) => l.id === e.stand);
  if (!old || !now || Math.abs(now.x0 - old.x0) > 30) return;
  e.x += ((now.x0 - old.x0) + (now.x1 - old.x1)) / 2 * (e.stand === "branch" ? 0 : 1);
  if (e.stand === "branch") e.x = Math.max(now.x0 + 4, Math.min(now.x1 - 4, e.x));
  if (e.x >= now.x0 - 6 && e.x <= now.x1 + 6) e.y = lineY(now, Math.max(now.x0, Math.min(now.x1, e.x)));
}

export const canSwat = (s, id) => {
  if (id === "pile1") return s.pile1 > 0;
  if (id === "pile2") return s.pile2 > 0;
  if (id === "drop1") return s.pile1 > 0;
  if (id === "drop2") return s.pile2 > 0;
  if (id === "branchA" || id === "branchB") return !s.on.latch4 || s.branchTo === 1;
  return !s.on[id];
};
/** The nearest thing a paw would reach. */
export function inReach(s) {
  const { e } = s;
  let best = null;
  for (const [id, p] of Object.entries(SWATS)) {
    if (!canSwat(s, id)) continue;
    const d = Math.hypot(p.x - (e.x + e.face * 12), (p.y - (e.y - 14)) * 0.9);
    if (d < 46 && (!best || d < best.d)) best = { id, d };
  }
  return best?.id || null;
}
function swat(s) {
  const { e } = s;
  if (e.swat > 0.12 || e.lost > 0) return;
  e.swat = 0.26;
  const id = inReach(s);
  tell(s, "swat", { id });
  if (!id) return;
  if (id.startsWith("pile") || id.startsWith("drop")) {
    const pile = `pile${id.at(-1)}`;
    s[pile] = id.startsWith("drop") ? 0 : s[pile] - 1;
    tell(s, s[pile] <= 0 ? "smash" : "chip", { id: pile, fromAbove: id.startsWith("drop") });
    if (s[pile] <= 0) once(s, id.startsWith("drop") ? "high" : "low");
    return;
  }
  if (id.startsWith("branch")) {
    s.branchTo = s.branchTo ? 0 : 1;
    tell(s, "turn");
    if (s.branchTo && s.d.x < 1890 && s.d.need === "branch") once(s, "branch_wrong");
    return;
  }
  s.on[id] = true;
  tell(s, "open", { id });
  once(s, id);
}

const toward = (v, to, by) => (v < to ? Math.min(to, v + by) : Math.max(to, v - by));

function moveDexter(s, dt) {
  const { d, e } = s;
  const block = s.lesson < 2 ? LESSON : BLOCKS.find((b) => b.x >= d.x - 1 && !b.open(s));
  d.need = null;
  d.leaning = false;
  d.bark = Math.max(0, d.bark - dt);
  const rush = s.wall !== null || s.cedar >= 1;
  const speed = rush ? 192 : e.x - d.x > 420 ? 150 : e.x - d.x > 240 ? 118 : 88;
  let vx = 0;
  if (block && d.x >= (block.pace ? block.pace[0] : block.x) - 1) {
    d.need = block.need;
    if (d.go) {
      if (block.pace) {
        // He doesn't stand about. He goes up and down and looks at it.
        if (d.x >= block.pace[1]) d.out = -1;
        else if (d.x <= block.pace[0]) d.out = 1;
        vx = d.out * 62;
      } else if (block.x - d.x > 0.5) vx = Math.min(speed, (block.x - d.x) / dt);
      else {
        d.leaning = Boolean(block.lean);
        d.inBasket = Boolean(block.basket);
      }
    }
  } else if (d.go) {
    vx = speed;
    d.out = 1;
    if (block) vx = Math.min(vx, (block.x - d.x) / dt);
  }
  if (!block?.basket) d.inBasket = false;
  // The lift: he goes up when enough is on the other side.
  if (block?.basket && d.inBasket) vx = 0;
  d.walking = Math.abs(vx) > 1;
  if (d.walking) {
    d.face = Math.sign(vx);
    d.x += vx * dt;
  } else if (!d.leaning) d.face = e.x >= d.x ? 1 : -1;
  if (d.leaning) d.face = 1;
  d.y = roadAt(d.x);
  if (d.x > SAW.x - SAW.half && d.x < SAW.x + SAW.half) d.y = lineY(lines(s).find((l) => l.id === "saw"), d.x);
  if (d.inBasket) d.y = LOW - 150 * s.lift;
  if (d.need && d.need !== "her" && block !== LESSON) once(s, `need:${ROOMS_NEED[BLOCKS.indexOf(block)] || d.need}`);
}
const ROOMS_NEED = ["log", "gate", "saw", "branch", "latch4", "basket", "rope", "pile", "pile", "chute", "her", "cedar"];

function machines(s, dt) {
  const { d, e } = s;
  if (s.on.log1) s.logFall = Math.min(1, s.logFall + dt * 2.6);
  const was = s.gate;
  s.gate = toward(s.gate, s.on.wedge || d.leaning ? 1 : 0, dt * (s.on.wedge || d.leaning ? 1.3 : 2.4));
  // It never comes down on anybody.
  if (s.gate < was && e.x > 862 && e.x < 928) s.gate = was;
  // It goes the way of whoever is heavier, and stays there when they get off.
  const him = Math.abs(d.x - SAW.x) < SAW.half ? d.x : e.stand === "saw" ? e.x : null;
  if (him !== null) s.saw = toward(s.saw, Math.max(-1, Math.min(1, ((SAW.x - him) / SAW.half) * 1.9)), dt * 3.2);
  s.branch = toward(s.branch, s.branchTo, dt * 2.4);
  if (s.on.stone && d.inBasket && e.stand === "basketB" && !s.on.lifted) s.lift = Math.min(1, s.lift + dt * 0.62);
  else if (!s.on.lifted) s.lift = Math.max(0, s.lift - dt * 0.8);
  if (s.lift >= 1 && !s.on.lifted) {
    s.on.lifted = true;
    d.x = 2626;
    tell(s, "lifted");
    once(s, "lifted");
  }
  if (!s.on.stone && e.stand === "basketB" && d.inBasket) once(s, "weigh");
  s.mover += dt * 1.1;
  stepCrow(s, dt);
  // The hill. It moves when he does.
  if (d.walking && s.room >= 7 && d.x > 3900 && d.x < 4800) {
    s.hill += 118 * dt;
    s.shuttle += 78 * dt;
  }
  roll(s);
  for (const l of s.rolling) {
    if (!l.live || !d.walking || e.stun > 0 || e.lost > 0 || e.stand === `r${l.i}`) continue;
    if (Math.abs(l.x - e.x) < LOG_R + 6 && e.y > l.y - LOG_R * 2 + 9 && e.y - TALL < l.y) {
      Object.assign(e, { vx: -190, vy: -170, stun: 0.4, ground: false, stand: null, dash: 0 });
      tell(s, "bump");
    }
  }
}

function stepCrow(s, dt) {
  const { crow, d, e } = s;
  if (crow.at === "gone") return;
  crow.t += dt;
  const to = CROW[crow.at];
  crow.x = toward(crow.x, to[0], 230 * dt);
  crow.y = toward(crow.y, to[1] - (Math.abs(crow.x - to[0]) > 20 ? 34 : 0), 160 * dt);
  crow.fly = Math.abs(crow.x - to[0]) > 2 || Math.abs(crow.y - to[1]) > 2 ? 1 : 0;
  if (crow.fly) {
    crow.t = 0;
    return;
  }
  if (crow.at === "far" && Math.hypot(e.x - crow.x, e.y - 14 - crow.y) < 64) {
    crow.at = "near";
    tell(s, "crowfly");
    once(s, "crow");
  } else if (crow.at === "near") {
    if (Math.abs(d.x - crow.x) < 60 && !d.walking) {
      crow.at = "gone";
      d.bark = 0.8;
      s.on.crow = true;
      s.crows = 0.001; // it had friends
      tell(s, "bark");
      tell(s, "open", { id: "draw" });
      once(s, "bark");
    } else if (crow.t > 3.2) crow.at = "far";
  }
}

function rush(s, dt) {
  const { d, e } = s;
  if (s.room === 9 && s.wall === null && s.cedar < 1 && e.x > 4900 && d.x > 4895) {
    s.wall = 4760;
    tell(s, "rush");
    once(s, "rush");
  }
  if (s.wall !== null) {
    // Close behind, never over them.
    const back = Math.min(e.x, d.x);
    if (s.cedar >= 1 && back > 5716) {
      s.wall += 260 * dt;
      if (s.wall > 5560) {
        s.wall = null;
        tell(s, "gone");
        once(s, "gone");
      }
    } else s.wall = Math.max(s.wall, Math.min(s.wall + 168 * dt, back - 120));
  }
  if (s.cedar < 1 && (s.cedar > 0 || (e.stand === "cedar" && d.x > 5444))) {
    if (s.cedar === 0) {
      tell(s, "cedar");
      once(s, "cedar");
    }
    s.cedar = Math.min(1, s.cedar + dt / 0.8);
    if (s.cedar >= 1) tell(s, "crash");
  }
}

/** input: { moveX, jump, jumpHeld, dash, act, call } */
export function stepWay(s, input, dt) {
  s.events.length = 0;
  s.t += dt;
  s.phaseT += dt;
  if (s.phase === "start") {
    if (s.phaseT > 0.4) {
      s.phase = "play";
      tell(s, "begin");
    }
    return;
  }
  const { d, e } = s;
  if (s.phase === "view" || s.phase === "end") {
    // They sit down for exactly one second. Then they run.
    if (s.phase === "view" && s.phaseT > 6.2) {
      s.phase = "end";
      s.phaseT = 0;
      tell(s, "off");
    }
    if (s.phase === "view" && s.phaseT < 0.8) {
      // Room for two at the front.
      const step = Math.max(0, d.x + 52 - e.x) * Math.min(1, dt * 7);
      e.x += step;
      e.vx = step / dt;
    } else if (s.phase === "view") e.vx = 0;
    if (s.phase === "end") {
      e.x += RUN * dt;
      d.x += 185 * dt;
      e.vx = RUN;
      d.walking = true;
      e.face = d.face = 1;
    }
    return;
  }
  if (input.call) {
    d.go = !d.go;
    if (s.lesson < 2) {
      s.lesson = d.go ? 2 : 1;
      tell(s, "lesson", { step: s.lesson });
    }
    tell(s, d.go ? "go" : "stop");
    if (!d.go) once(s, "stopped");
  }
  const before = lines(s);
  if (input.act) swat(s);
  moveEmber(s, input, dt);
  if (s.lesson < 2 && s.on.log1) {
    // She didn't need telling. He'll have to do something, though.
    s.lesson = 2;
    d.go = true;
  }
  const mid = lines(s);
  moveDexter(s, dt);
  machines(s, dt);
  if (s.crows > 0) s.crows += dt;
  rush(s, dt);
  carry(s, before.length ? mid : before);
  // The next lantern lights when both of them are past it.
  const next = ROOMS[s.room + 1];
  if (next && e.x > next.x && (d.x > next.x - 40 || s.room + 1 > 10) && e.ground) {
    s.room++;
    tell(s, "lantern", { room: s.room });
  }
  if (s.room === 10 && e.x > 5990 && e.ground) {
    e.vx = 0;
    if (d.x > 5960) {
      s.phase = "view";
      s.phaseT = 0;
      e.face = d.face = 1;
      tell(s, "view");
    }
  }
}
export function goPastRoom(s) {
  if (s.phase !== "play") return;
  if (s.room === 10) {
    // Nothing left to get past but the walk to the view.
    s.e.x = 6000;
    s.d.x = 5970;
    return;
  }
  s.lesson = 2;
  toRoom(s, s.room + 1);
  tell(s, "lantern", { room: s.room });
}
