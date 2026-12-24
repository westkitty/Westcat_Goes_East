/**
 * Meanwhile, Dexter: the crossing. Rules only; nothing here draws.
 *
 * Three gaps in a river and whatever is lying about. A log needs something solid under both ends
 * and has to be long enough. Wood in fast water washes away; stone doesn't. No clock, nothing to
 * lose, everything can be taken back. The same bridge always gives the same answer.
 */
export const CELL = 16;
export const GROUND = 262; // what everybody stands on
export const BANKS = [{ x: 0, w: 520 }, { x: 760, w: 460 }, { x: 1508, w: 300 }, { x: 2128, w: 392 }];
export const GAPS = [null, { x: 520, cells: 15 }, { x: 1220, cells: 18 }, { x: 1808, cells: 20 }];
export const WIDTH = 2520;
/** What was already standing in the river. Low and round ones need the flat stones on top. */
export const ROCKS = [null, { 4: "low", 7: "flat", 10: "round" }, {}, { 7: "flat", 13: "flat" }];
export const STONE_AT = [3, 6, 9];
const FRAME_AT = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
const CALM = 4; // how far behind the heavy stone the water is quiet
export const PIECES = {
  L1: { kind: "log", len: 10, look: 0 }, M1: { kind: "log", len: 8, look: 1 }, S1: { kind: "log", len: 5, look: 2 },
  W: { kind: "stones", w: 44 },
  L2: { kind: "log", len: 10, look: 0 }, M2: { kind: "log", len: 8, look: 1 },
  F: { kind: "frame", w: 58 }, B: { kind: "stone", w: 58 },
  M3: { kind: "log", len: 8, look: 1 },
};
export const wide = (id) => (PIECES[id].len ? PIECES[id].len * CELL : PIECES[id].w);
export const at = (g, c) => GAPS[g].x + c * CELL;
const REACH = 30;
const FAR = 3;

const START = {
  M1: { on: 0, x: 210 }, L1: { on: 0, x: 370 }, S1: { on: 0, x: 100 }, W: { on: 0, x: 470 },
  M2: { on: 1, x: 850 }, L2: { on: 1, x: 1010 }, F: { on: 1, x: 1125 }, B: { on: 1, x: 1184 },
  M3: { on: 2, x: 1650 },
};

export function createCrossing(saved = null) {
  const s = {
    t: 0, x: 40, face: 1, vx: 0, hold: null, where: structuredClone(START),
    ember: { x: 74, bank: 0, to: null, face: 1 },
    aim: 0, pick: 0, goal: null, past: [], marks: { 1: null }, said: [], idle: 0, hints: 0, best: 0,
    phase: "start", phaseT: 0, events: [], done: false, moves: 0,
  };
  if (saved) restore(s, saved);
  if (!s.marks[1]) s.marks[1] = snap(s);
  return s;
}

const snap = (s) => ({ x: Math.round(s.x), hold: s.hold, where: structuredClone(s.where), bank: s.ember.bank });
function put(s, was) {
  s.x = was.x;
  s.hold = was.hold;
  s.where = structuredClone(was.where);
  s.ember = { x: restX(was.bank, was.x), bank: was.bank, to: null, face: 1 };
  s.goal = null;
  s.aim = s.pick = 0;
}

/** Small and plain, for the save. */
export const keepCrossing = (s) => ({ ...snap(s), marks: s.marks, said: [...s.said], phase: s.phase === "end" ? "end" : "play" });
/** Anything odd in it and he starts from the beginning, which is better than half a river. */
function restore(s, saved) {
  const good = (w) => w && typeof w === "object" && Number.isFinite(w.x) && BANKS[w.bank] && (w.hold === null || PIECES[w.hold]) &&
    w.where && Object.keys(PIECES).every((id) => validPlace(w.where[id], id, w.hold));
  if (!good(saved)) return;
  put(s, saved);
  s.phase = saved.phase === "end" ? "end" : "play";
  s.said = Array.isArray(saved.said) ? saved.said.filter((k) => typeof k === "string") : [];
  for (const g of [1, 2, 3]) if (good(saved.marks?.[g])) s.marks[g] = saved.marks[g];
  if (!footing(s)) s.x = BANKS[s.ember.bank].x + 40;
}
function validPlace(p, id, hold) {
  if (hold === id) return p === null;
  if (!p || typeof p !== "object") return false;
  if (p.on !== undefined) return Boolean(BANKS[p.on]) && Number.isFinite(p.x);
  if (!GAPS[p.g]) return false;
  return PIECES[id].len ? Number.isFinite(p.a) && Number.isFinite(p.b) && p.a < p.b && p.b - p.a <= PIECES[id].len : Number.isFinite(p.c);
}

/** What holds a log up in this gap, solid or not: cell -> "solid" | "low" | "round". */
export function supports(s, g) {
  const out = { 0: "solid", [GAPS[g].cells]: "solid" };
  for (const [c, kind] of Object.entries(ROCKS[g])) out[c] = kind === "flat" ? "solid" : kind;
  const { W, F } = s.where;
  if (g === 1 && W?.g === 1) out[W.c] = "solid";
  if (g === 2 && F?.g === 2) out[F.c] = "solid";
  return out;
}
export const calmAt = (s, c) => Boolean(s.where.B?.g === 2 && c > s.where.B.c && c <= s.where.B.c + CALM);
export const spansIn = (s, g) => Object.entries(s.where).filter(([, p]) => p?.g === g && p.a !== undefined).map(([id, p]) => ({ id, ...p }));
export function sound(s, span) {
  const under = supports(s, span.g);
  return under[span.a] === "solid" && under[span.b] === "solid";
}
/** Can somebody walk the whole way over? */
export function whole(s, g) {
  let c = 0;
  const list = spansIn(s, g).filter((q) => sound(s, q));
  while (c < GAPS[g].cells) {
    const next = list.find((q) => q.a === c);
    if (!next) return false;
    c = next.b;
  }
  return true;
}

/** The stretch of solid footing he is on, from one end to the other. */
export function footing(s, x = s.x) {
  const list = BANKS.map((b) => [b.x, b.x + b.w]);
  for (const g of [1, 2, 3]) {
    for (const q of spansIn(s, g)) if (sound(s, q)) list.push([at(g, q.a), at(g, q.b)]);
    for (const [c, how] of Object.entries(supports(s, g))) if (how === "solid" && Number(c) > 0 && Number(c) < GAPS[g].cells) list.push([at(g, Number(c)) - 9, at(g, Number(c)) + 9]);
  }
  list.sort((a, b) => a[0] - b[0]);
  const joined = [];
  for (const [a, b] of list) {
    const last = joined.at(-1);
    if (last && a <= last[1] + 1) last[1] = Math.max(last[1], b);
    else joined.push([a, b]);
  }
  return joined.find(([a, b]) => x >= a - 0.5 && x <= b + 0.5) || null;
}
export const bankAt = (x) => BANKS.findIndex((b) => x >= b.x && x <= b.x + b.w);

/** Ends he can reach from here: { g, c, dir }. */
function anchors(s, x = s.x) {
  const out = [];
  const bank = bankAt(x);
  if (bank >= 0) {
    const b = BANKS[bank];
    if (bank < FAR && b.x + b.w - x <= REACH) out.push({ g: bank + 1, c: 0, dir: 1, bank, stand: b.x + b.w - 10 });
    if (bank > 0 && x - b.x <= REACH) out.push({ g: bank, c: GAPS[bank].cells, dir: -1, bank, stand: b.x + 10 });
    return out;
  }
  for (const g of [1, 2, 3]) for (const [c, how] of Object.entries(supports(s, g))) {
    const n = Number(c);
    if (how !== "solid" || n === 0 || n === GAPS[g].cells || Math.abs(at(g, n) - x) > 20) continue;
    const dirs = s.face > 0 ? [1, -1] : [-1, 1];
    for (const dir of dirs) out.push({ g, c: n, dir, stand: at(g, n) });
  }
  return out;
}

/** Everything he could lift from where he stands, best first. */
export function liftable(s) {
  if (s.hold) return [];
  const out = [];
  for (const e of anchors(s)) {
    for (const q of spansIn(s, e.g)) {
      if ((e.dir > 0 ? q.a : q.b) !== e.c) continue;
      if (s.ember.to !== null && Math.abs(gapOf(s.ember) - q.g) < 0.5) continue; // she is on it
      out.push({ id: q.id, stand: e.stand, d: e.dir === s.face ? 0 : 6 });
    }
    if (e.bank === undefined) continue;
    for (const id of ["W", "F", "B"]) {
      const p = s.where[id];
      if (p?.g !== e.g || p.c === undefined) continue;
      if (id === "B" && s.where.F?.g === 2) continue;
      if (id !== "B" && spansIn(s, p.g).some((q) => q.a === p.c || q.b === p.c)) continue;
      out.push({ id, stand: e.stand, d: 9 });
    }
  }
  const bank = bankAt(s.x);
  for (const [id, p] of Object.entries(s.where)) {
    if (p?.on !== bank || bank < 0) continue;
    const d = Math.max(0, Math.abs(p.x - s.x) - wide(id) / 2);
    if (d < 14) out.push({ id, stand: s.x, d: d + Math.abs(p.x - s.x) * 0.04 + 1 });
  }
  return out.sort((a, b) => a.d - b.d);
}
const gapOf = (e) => (e.to === null ? 0 : Math.max(e.bank, e.to));

/** Everywhere the thing he is carrying could go from here. `how`: solid, weak, short or wash. */
export function options(s, x = s.x) {
  const id = s.hold;
  if (!id) return [];
  const out = [];
  for (const e of anchors(s, x)) {
    const under = supports(s, e.g);
    if (PIECES[id].len) {
      if (spansIn(s, e.g).some((q) => (e.dir > 0 ? q.a <= e.c && q.b > e.c : q.b >= e.c && q.a < e.c))) continue;
      const mine = [];
      const cells = Object.keys(under).map(Number).filter((c) => (c - e.c) * e.dir > 0).sort((a, b) => (a - b) * e.dir);
      for (const c of cells) {
        const far = Math.abs(c - e.c);
        const [a, b] = e.dir > 0 ? [e.c, c] : [c, e.c];
        if (spansIn(s, e.g).some((q) => q.a < b && q.b > a) || far > PIECES[id].len) break;
        mine.push({ id, g: e.g, a, b, dir: e.dir, from: e.c, how: under[c] === "solid" ? "solid" : "weak", under: under[c], stand: e.stand });
      }
      if (!mine.length) mine.push({ id, g: e.g, a: e.dir > 0 ? e.c : e.c - PIECES[id].len, b: e.dir > 0 ? e.c + PIECES[id].len : e.c, dir: e.dir, from: e.c, how: "short", stand: e.stand });
      out.push(...mine);
    } else if (e.bank !== undefined) {
      const cells = id === "W" && e.g === 1 ? [4, 10] : id === "B" && e.g === 2 ? STONE_AT : id === "F" && e.g === 2 ? FRAME_AT : [];
      for (const c of e.dir > 0 ? cells : [...cells].reverse()) out.push({ id, g: e.g, c, dir: e.dir, from: e.c, how: id === "F" && !calmAt(s, c) ? "wash" : "solid", stand: e.stand });
    }
  }
  return out;
}
/** The one he means unless he says otherwise: the farthest good one. */
function usual(list) {
  if (!list.length) return 0;
  const first = list.filter((o) => o.dir === list[0].dir);
  const good = first.map((o, i) => [o, i]).filter(([o]) => o.how === "solid");
  if (!good.length) return 0;
  return first[0].c !== undefined ? good[Math.floor(good.length / 2)][1] : good.at(-1)[1];
}
export function ghost(s) {
  const list = options(s);
  return list.length ? list[Math.max(0, Math.min(list.length - 1, s.aim))] : null;
}

const tell = (s, type, more = {}) => s.events.push({ type, ...more });
function once(s, key, type, more) {
  if (s.said.includes(key)) return;
  s.said.push(key);
  tell(s, type, { key, ...more });
}

function lift(s, target) {
  s.past.push(snap(s));
  if (s.past.length > 200) s.past.shift();
  s.x = target.stand;
  s.hold = target.id;
  s.where[target.id] = null;
  s.pick = 0;
  s.aim = usual(options(s));
  s.moves++;
  tell(s, "lift", { id: target.id });
}
function place(s, o) {
  if (o.how === "short" || o.how === "wash") {
    // It goes in, and the river brings it back. Nothing is lost but dignity.
    tell(s, o.how, { id: o.id, o });
    once(s, `bad:${o.how}`, "remark", {});
    return;
  }
  s.past.push(snap(s));
  s.where[o.id] = o.c !== undefined ? { g: o.g, c: o.c } : { g: o.g, a: o.a, b: o.b };
  s.hold = null;
  s.x = o.stand;
  s.aim = 0;
  s.moves++;
  tell(s, o.how === "weak" ? "weak" : "place", { id: o.id, o });
  if (o.how === "weak") once(s, `bad:${o.under}`, "remark", {});
  if (whole(s, o.g)) tell(s, "whole", { g: o.g });
}
function putDown(s) {
  const bank = bankAt(s.x);
  if (bank < 0) return tell(s, "no");
  s.past.push(snap(s));
  const b = BANKS[bank];
  const half = wide(s.hold) / 2;
  s.where[s.hold] = { on: bank, x: Math.round(Math.max(b.x + half + 4, Math.min(b.x + b.w - half - 4, s.x + s.face * 12))) };
  tell(s, "down", { id: s.hold });
  s.hold = null;
  s.moves++;
}
function act(s) {
  if (!s.hold) {
    const list = liftable(s);
    if (!list.length) return tell(s, "no");
    return lift(s, list[s.pick % list.length]);
  }
  const o = ghost(s);
  if (o) place(s, o);
  else putDown(s);
}
export function undo(s) {
  const was = s.past.pop();
  if (!was) return tell(s, "no");
  const { bank } = s.ember;
  put(s, was);
  if (bank !== was.bank) s.ember.bank = was.bank;
  s.aim = usual(options(s));
  tell(s, "undo");
}
/** From the moment this crossing was first reached. */
export function startAgain(s) {
  const g = crossingNow(s);
  const mark = s.marks[g] || s.marks[1];
  s.past.push(snap(s));
  put(s, mark);
  s.idle = 0;
  tell(s, "undo");
}
export const crossingNow = (s) => Math.min(3, s.ember.bank + 1);
/** Not today, then. Everybody is standing on the far side. */
export function goPast(s) {
  s.x = BANKS[FAR].x + 130;
  // They did build it. It just took them a while.
  Object.assign(s.where, { L2: { g: 3, a: 0, b: 7 }, M2: { g: 3, a: 7, b: 13 }, M3: { g: 3, a: 13, b: 20 } });
  s.ember = { x: s.x - 46, bank: FAR, to: null, face: 1 };
  s.hold = null;
  s.phase = "end";
  s.phaseT = 0;
}

const restX = (bank, near) => {
  const b = BANKS[bank];
  return Math.max(b.x + 30, Math.min(b.x + b.w - 30, near - 46));
};

function stepEmber(s, dt) {
  const e = s.ember;
  if (e.to === null) {
    if (e.bank < FAR && whole(s, e.bank + 1)) e.to = e.bank + 1;
    else if (bankAt(s.x) >= 0 && bankAt(s.x) < e.bank && whole(s, e.bank) && s.phase === "play" && !whole(s, Math.min(3, e.bank + 1))) { /* she isn't going back */ }
    if (e.to !== null) tell(s, "embergo", { g: e.to });
  }
  let want;
  let speed = 165;
  if (e.to !== null) {
    if (!whole(s, e.to)) e.to = null; // taken back before she had set off
    else want = BANKS[e.to].x + (bankAt(s.x) === e.to && s.x < BANKS[e.to].x + 90 ? Math.max(44, s.x - BANKS[e.to].x + 54) : 44); // never on top of him
  }
  if (e.to === null) {
    const b = BANKS[e.bank];
    want = s.phase === "end" ? s.x + 56 : bankAt(s.x) === e.bank ? restX(e.bank, s.x) : s.x > b.x ? b.x + b.w - 40 : b.x + 40;
    if (Math.abs(want - e.x) < 34 && !e.moving) want = e.x;
    speed = 150;
  }
  const d = want - e.x;
  e.moving = Math.abs(d) > 3;
  if (e.moving) {
    e.face = Math.sign(d);
    e.x += Math.sign(d) * Math.min(Math.abs(d), speed * dt);
  } else if (e.to !== null) {
    e.bank = e.to;
    e.to = null;
    tell(s, "emberover", { bank: e.bank });
    if (e.bank < FAR && !s.marks[e.bank + 1]) s.marks[e.bank + 1] = { ...snap(s), hold: null, where: s.hold ? { ...structuredClone(s.where), [s.hold]: { on: e.bank, x: BANKS[e.bank].x + 110 } } : structuredClone(s.where), x: BANKS[e.bank].x + 90, bank: e.bank };
    s.idle = s.hints = 0;
  } else if (!s.vx) e.face = s.x > e.x ? 1 : -1;
}

/** A finger or a click: walk there, and do the obvious thing. */
function tapped(s, tap) {
  const road = footing(s);
  const can = (x) => road && x >= road[0] - 1 && x <= road[1] + 1;
  s.goal = null;
  if (!s.hold) {
    let best = null;
    for (const [id, p] of Object.entries(s.where)) {
      const box = boxOf(s, id);
      if (tap.x < box.x - 10 || tap.x > box.x + box.w + 10 || tap.y < box.y - 18 || tap.y > box.y + box.h + 18) continue;
      const stands = p.on !== undefined ? [p.x] : p.a !== undefined ? [p.a === 0 ? at(p.g, 0) - 10 : at(p.g, p.a), p.b === GAPS[p.g].cells ? at(p.g, p.b) + 10 : at(p.g, p.b)] : [at(p.g, 0) - 10, at(p.g, GAPS[p.g].cells) + 10];
      const x = stands.filter(can).sort((a, b) => Math.abs(a - s.x) - Math.abs(b - s.x))[0];
      const d = Math.abs(box.x + box.w / 2 - tap.x) / box.w;
      if (x !== undefined && (!best || d < best.d)) best = { x, id, d };
    }
    if (best) s.goal = { x: best.x, id: best.id };
    else if (can(tap.x)) s.goal = { x: tap.x };
    else tell(s, "no");
    return;
  }
  const here = ghost(s);
  if (here) {
    const [a, b] = here.c !== undefined ? [at(here.g, here.c) - 24, at(here.g, here.c) + 24] : [at(here.g, here.a), at(here.g, here.b)];
    if (tap.x >= a - 6 && tap.x <= b + 6) return place(s, here);
  }
  const g = [1, 2, 3].find((n) => tap.x > at(n, 0) && tap.x < at(n, GAPS[n].cells));
  if (g) {
    const spots = [at(g, 0) - 10, at(g, GAPS[g].cells) + 10, ...Object.keys(supports(s, g)).map((c) => at(g, Number(c)))].filter(can);
    let best = null;
    for (const x of spots) options(s, x).forEach((o, i) => {
      if (o.g !== g) return;
      const mid = o.c !== undefined ? at(g, o.c) : (at(g, o.a) + at(g, o.b)) / 2;
      const d = Math.abs(mid - tap.x) + (o.how === "solid" ? 0 : 20);
      if (!best || d < best.d) best = { x, aim: i, d };
    });
    if (best) s.goal = { x: best.x, aim: best.aim };
    else tell(s, "no");
  } else if (can(tap.x)) s.goal = { x: tap.x, down: true };
  else tell(s, "no");
}

export function boxOf(s, id) {
  const p = s.where[id];
  const w = wide(id);
  if (!p) return { x: s.x - w / 2, y: GROUND - 84, w, h: 26 };
  if (p.on !== undefined) return { x: p.x - w / 2, y: GROUND - 40, w, h: 40 };
  if (p.a !== undefined) return { x: at(p.g, p.a), y: GROUND - 6, w: (p.b - p.a) * CELL, h: 26 };
  return { x: at(p.g, p.c) - w / 2, y: GROUND + (id === "W" ? 4 : 10), w, h: 60 };
}

/**
 * input: { moveX, act, undo, up, down, tap } — the last four only on the step they happen.
 */
export function stepCrossing(s, input, dt) {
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
  if (s.phase === "end") {
    s.vx = 0;
    stepEmber(s, dt);
    return;
  }
  if (input.undo) undo(s);
  if (input.tap) tapped(s, input.tap);
  let move = Math.abs(input.moveX) > 0.25 ? Math.sign(input.moveX) : 0;
  if (move || input.act) s.goal = null;
  if (s.goal) {
    const d = s.goal.x - s.x;
    if (Math.abs(d) > 4) move = Math.sign(d);
    else {
      const { id, aim, down } = s.goal;
      s.goal = null;
      if (id) {
        const target = liftable(s).find((l) => l.id === id);
        if (target) lift(s, target);
        else tell(s, "no");
      } else if (aim !== undefined) {
        s.face = options(s)[aim]?.dir || s.face;
        const list = options(s);
        s.aim = Math.max(0, Math.min(list.length - 1, aim));
      } else if (down) putDown(s);
    }
  }
  // Walking, then at an edge the same push slides the outline along.
  const road = footing(s);
  if (move && !(s.edgeT > 0 && s.edgeDir === move)) s.face = move;
  const list = options(s);
  const speed = s.hold === "B" ? 95 : s.hold ? 130 : 160;
  const before = s.x;
  const onEdge = list.length > 0 && move !== 0 && list[0].dir === move;
  if (move && road) s.x = Math.max(road[0] + 8, Math.min(road[1] - 8, s.x + move * speed * dt));
  if (road && road[1] - road[0] < 20) s.x = (road[0] + road[1]) / 2;
  s.vx = Math.abs(s.x - before) > 0.05 ? move * speed : 0;
  s.aimWait = Math.max(0, (s.aimWait || 0) - dt);
  if (s.vx || !s.hold) {
    if (s.vx) s.aim = usual(options(s));
    s.pushed = 0;
  } else if (onEdge) {
    s.pushed = (s.pushed || 0) + dt;
    if (s.pushed > 0.28 && s.aimWait <= 0) {
      turn(s, 1);
      s.aimWait = 0.26;
    }
  } else s.pushed = 0;
  if (input.up) s.hold ? turn(s, 1) : (s.pick += 1);
  if (input.down) s.hold ? turn(s, -1) : (s.pick += Math.max(1, liftable(s).length) - 1);
  if (s.vx) s.pick = 0;
  if (input.act) act(s);
  stepEmber(s, dt);

  // How it's going, and whether somebody ought to say something.
  const score = [1, 2, 3].reduce((n, g) => n + (whole(s, g) ? 10 : spansIn(s, g).filter((q) => sound(s, q)).length), 0) + s.ember.bank * 100;
  s.idle = score > s.best ? 0 : s.idle + dt;
  s.best = Math.max(s.best, score);
  if (s.idle > [38, 40, 45][s.hints]) {
    s.idle = 0;
    tell(s, "hint", { g: crossingNow(s), n: s.hints });
    s.hints++;
  }
  if (bankAt(s.x) === FAR && s.ember.bank < FAR && s.ember.to === null && !whole(s, 3)) once(s, "alone", "alone");
  if (bankAt(s.x) === FAR && s.ember.bank === FAR && s.x > BANKS[FAR].x + 130 && !s.hold) {
    s.phase = "end";
    s.phaseT = 0;
    s.goal = null;
    tell(s, "over");
  }
}
function turn(s, by) {
  const n = options(s).length;
  if (n < 2) return;
  s.aim = (s.aim + by + n) % n;
  tell(s, "aim");
}
