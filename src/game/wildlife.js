/**
 * Big animals a long way off, minding their own business: a heron fishing, an elk listening, a
 * bear sitting down. About one visit in five something goes by that nobody explains.
 */
import { hash } from "./pieces.js";
import { drawSheet, loopCell, picture } from "./sheets.js";

const HERON = 0, ELK = 4, BEAR = 8, EAGLE = 12, ORCA = 16, DEER = 20;
/**
 * [who, how far along the background, how high it flies, how near]. They sit in the distance, so x is in
 * distance too. Up among the trees there is no far-off ground to stand on, so there they stand on ours.
 */
const WHERE = {
  duncan6: [[DEER, 520]], river1: [[ELK, 620], [HERON, 1010]], river2: [[HERON, 760], [DEER, 1500], [EAGLE, 1100, 120]], river3: [[ELK, 640], [EAGLE, 900, 96]], river4: [[HERON, 520], [BEAR, 3140], [DEER, 4200], [EAGLE, 4600, 90]], river5: [[BEAR, 700]],
  river6: [[HERON, 2520]], trees1: [[DEER, 1080, 0, 1]], trees2: [[DEER, 2560, 0, 1], [BEAR, 3390, 0, 1]], trees4: [[BEAR, 3800, 0, 1]], trestle1: [[EAGLE, 700, 70], [EAGLE, 1700, 100]], trestle3: [[EAGLE, 1200, 84]], trestle5: [[ELK, 560], [EAGLE, 300, 80]],
  owl1: [[DEER, 330], [ELK, 520], [EAGLE, 700, 90]], owl3: [[HERON, 520], [ELK, 940], [DEER, 1400]], bay: [[ORCA, 900], [HERON, 1560], [ORCA, 2300]],
};
const DEPTH = 0.5;
const FLIES = new Set([EAGLE, ORCA]);

const firm = (p) => !p.oneWay && !p.kind && !p.push && !p.glide && !p.hidden && !p.brittle && !p.wall && !p.requiresReveal && p.w > 150;
/** The real ground under somebody standing in our own part of the picture, or the nearest there is. */
export function footing(level, x) {
  const floors = level.platforms.filter((p) => firm(p) && p.y >= level.ground - 4);
  if (!floors.length) return null;
  const off = (p) => Math.max(p.x + 70 - x, x - (p.x + p.w - 70), 0);
  const p = floors.reduce((a, b) => (off(b) < off(a) ? b : a));
  return { x: Math.max(p.x + 70, Math.min(p.x + p.w - 70, x)), y: p.y };
}

export function createWild(level, chance = Math.random()) {
  return {
    list: (WHERE[level.key] || []).map(([kind, x, high, depth = DEPTH], i) => {
      const a = { kind, x, high, depth, seed: i * 3.7 + x * 0.01, away: 0, dir: i % 2 ? -1 : 1 };
      // Nobody stands on nothing. Close by they use our ground; far away they bring a bank of their own.
      if (depth === 1 && !FLIES.has(kind)) Object.assign(a, footing(level, x));
      else if (!FLIES.has(kind)) a.bank = x;
      return a;
    }),
    rare: chance < 0.2 && RARE[level.levelId] ? { t: -4 - chance * 60 } : null,
  };
}

export function stepWild(state, dt) {
  const w = (state.wild ??= createWild(state.level));
  const loud = state.yowls.length > 0;
  for (const a of w.list) {
    const near = Math.abs(a.x - state.camera.x * a.depth - 320) < 300;
    // It heard that. It would rather not know.
    if (loud && near && !a.away && a.kind !== ORCA) a.away = 0.001;
    if (a.away) {
      a.away += dt;
      a.x += a.dir * (a.kind === EAGLE ? 120 : a.kind === BEAR ? 40 : a.kind === HERON ? 24 : 70) * dt;
    } else if (a.kind === EAGLE) a.x += Math.cos(state.elapsed * 0.35 + a.seed) * 26 * dt;
  }
  if (w.rare) stepRare(state, w.rare, dt);
}

/** They only set off where there is something to walk along the whole way, and they get to the end of it. */
const RARE_FAR = 1000;
const RARE_PACE = 52;
function stepRare(state, r, dt) {
  const { level, camera } = state;
  if (r.t < 0) return void (r.t = Math.min(0, r.t + dt));
  if (r.x === undefined) {
    const x = camera.x + 730;
    const sky = level.levelId === "trestle";
    const wet = level.levelId === "river" || level.levelId === "epilogue";
    const on = sky ? { y: level.ground } : wet ? (level.water || []).map((q) => ({ x: q.x, w: q.w, y: q.y + 4 })).find((q) => q.x <= x - RARE_FAR + 500 && q.x + q.w >= x) : level.platforms.find((p) => firm(p) && p.y === level.ground && p.x <= x - RARE_FAR && p.x + p.w >= x + 40);
    if (!on) return;
    Object.assign(r, { x, y: on.y, end: Math.max(x - RARE_FAR, (on.x ?? 0) + 40) });
  }
  r.t += dt;
  r.x -= RARE_PACE * dt;
}

/** One close by, with its feet in the shallows. When he comes near it catches a fish, so he can see how it's done. */
export function drawHeron(ctx, x, y, t, near = false, west = false) {
  const u = near ? (t * 0.9) % 4 : (t * 0.35 + x * 0.001) % 4;
  const cell = near ? (u < 1 ? 0 : u < 1.8 ? 2 : u < 3.4 ? 3 : 0) : u < 2.6 ? 0 : u < 3.4 ? 2 : 0;
  drawSheet(ctx, "ss_wild_far", HERON + cell, x, y, { flip: west, scale: 1.25 });
}

/** Which picture, given what it is up to. Everybody has a routine. */
function routine(a, t) {
  const u = (t + a.seed * 3) % 16;
  if (a.kind === EAGLE) return EAGLE + (Math.sin(t * 0.7 + a.seed) > 0.2 ? 0 : Math.floor(t * 6) % 4);
  if (a.away) return a.kind === DEER ? DEER + 2 + (Math.floor(t * 6) % 2) : a.kind === HERON ? HERON + 1 : a.kind + (a.kind === BEAR ? (Math.floor(t * 5) % 2 ? 0 : 3) : 2 + (Math.floor(t * 6) % 2));
  if (a.kind === HERON) return HERON + (u < 6 ? 0 : u < 7 ? 1 : u < 11 ? 2 : u < 13 ? 3 : 0);
  if (a.kind === ELK) return ELK + (u < 9 ? 0 : u < 13 ? 1 : 0);
  if (a.kind === BEAR) return BEAR + (u < 5 ? 3 : u < 10 ? 1 : u < 14 ? 2 : 1);
  return DEER + (u < 10 ? 0 : 1);
}

export function drawWild(ctx, state, cam, t, vw, haze) {
  const w = state.wild;
  if (!w) return;
  const { level } = state;
  const calm = state.settings.reducedMotion;
  const base = Math.min(level.ground, level.key === "owl1" ? 1024 : level.ground) - cam.y;
  for (const a of w.list) {
    const x = a.x - cam.x * a.depth;
    if (x < -90 || x > vw + 90 || a.away > 1.3) continue;
    let y = a.high ? base - a.high : a.depth === 1 && a.y ? a.y - cam.y + 1 : base + 1;
    if (a.bank !== undefined) {
      y -= RISE; // clear of the river, where there is one
      drawBank(ctx, a.bank - cam.x * a.depth, base - RISE, a.seed, haze);
    }
    let cell = routine(a, calm ? 0 : t);
    if (a.kind === ORCA) {
      // Up, over and gone, every so often.
      const u = ((t + a.seed * 5) % 11) / 2.4;
      if (u > 1) continue;
      cell = ORCA + Math.min(3, Math.floor(u * 4));
      y = 262 - cam.y - Math.sin(u * Math.PI) * 16;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, vw, 262 - cam.y);
      ctx.clip();
      drawSheet(ctx, "ss_wild_far", cell, x + u * 40, y + 12, { alpha: 0.9 });
      ctx.restore();
      continue;
    }
    drawSheet(ctx, "ss_wild_far", cell, x, y, { flip: a.dir < 0, alpha: a.away ? Math.max(0, 1.3 - a.away) / 1.3 : 0.94, flat: undefined });
    if (haze && !a.away) drawSheet(ctx, "ss_wild_far", cell, x, y, { flip: a.dir < 0, flat: haze, alpha: 0.26 });
  }
  const r = w.rare;
  if (r?.x !== undefined && r.x > r.end) {
    const x = r.x - cam.x;
    ctx.save();
    ctx.globalAlpha *= Math.min(1, (r.x - r.end) / 50); // gone behind something, not off the end of it
    if (x > -110 && x < vw + 110) RARE[level.levelId](ctx, x, r.y - cam.y, t, calm);
    ctx.restore();
  }
}

/* ---------- Something to stand on ---------- */
let bank = null;
const RISE = 12;
const BANK = { w: 300, h: 150, top: 14 };
/** Real turf and real stones, cut to a rise with sloping sides. Made once. */
function bankArt() {
  if (bank) return bank;
  const strips = picture("terrain_strips");
  if (!strips) return null;
  const c = Object.assign(document.createElement("canvas"), { width: BANK.w, height: BANK.h });
  const g = c.getContext("2d");
  const half = BANK.w / 2;
  for (let x = 0; x < BANK.w; x += 2) {
    const d = Math.abs(x - half) / half;
    const y = BANK.top + Math.round((d < 0.5 ? 0 : ((d - 0.5) * 2) ** 2 * 74) / 2) * 2;
    for (let k = y + 18; k < BANK.h; k += 31) g.drawImage(strips, x % 244 + 6, 33, 2, 31, x, k, 2, 31);
    g.drawImage(strips, x % 244 + 6, 0, 2, 32, x, y - 8, 2, 32);
  }
  // It goes down into the haze, not to an edge.
  g.globalCompositeOperation = "destination-in";
  const fade = g.createLinearGradient(0, 60, 0, BANK.h);
  fade.addColorStop(0, "#000");
  fade.addColorStop(1, "rgba(0, 0, 0, 0)");
  g.fillStyle = fade;
  g.fillRect(0, 0, BANK.w, BANK.h);
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = "rgba(20, 24, 40, 0.18)";
  g.fillRect(0, 0, BANK.w, BANK.h);
  return (bank = c);
}
function drawBank(ctx, x, y, seed, haze) {
  const art = bankArt();
  if (!art) return;
  const left = Math.round(x - BANK.w / 2);
  const top = Math.round(y - BANK.top);
  ctx.drawImage(art, left, top);
  for (const [i, [dx, cell]] of [[-62, 9], [-40, 6], [58, 17], [80, 1]].entries()) drawSheet(ctx, "ss_details_wild", (cell + (Math.floor(seed) % 2) * (i === 1 ? 6 : 0)), x + dx, y + (Math.abs(dx) > 75 ? 4 : 2), {});
  if (!haze) return;
  ctx.save();
  ctx.globalAlpha *= 0.26;
  ctx.drawImage(hazed(art, haze), left, top);
  ctx.restore();
}
let misty = null;
function hazed(art, colour) {
  if (misty) return misty;
  misty = Object.assign(document.createElement("canvas"), { width: art.width, height: art.height });
  const g = misty.getContext("2d");
  g.drawImage(art, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = colour;
  g.fillRect(0, 0, art.width, art.height);
  return misty;
}

const bump = (t, calm) => (calm ? 0 : Math.abs(Math.sin(t * 6)) * 2);
/** Never explained. */
const RARE = {
  // A cactus, on a box, on its way to a meeting.
  office: (ctx, x, y, t, calm) => { drawSheet(ctx, "ss_secrets_first", 4, x, y - bump(t, calm), { flip: true }); drawSheet(ctx, "ss_details_town_office", 9, x, y - 24 - bump(t, calm), {}); },
  downtown: (ctx, x, y, t, calm) => { drawSheet(ctx, "ss_street_traffic", 8, x, y - bump(t, calm), { flip: true }); drawSheet(ctx, "ss_wild_far", BEAR + 2, x + 4, y - 43 - bump(t, calm), { flip: true }); },
  river: (ctx, x, y, t) => { drawSheet(ctx, "ss_wild_far", ORCA, x, y + 6, { flip: true }); drawSheet(ctx, "ss_wild_far", HERON, x + 6, y - 14 + Math.sin(t * 2), { flip: true }); },
  trees: (ctx, x, y, t) => { drawSheet(ctx, "ss_wild_far", DEER + 1, x, y, { flip: true }); drawSheet(ctx, "ss_hats", 2, x - 13, y - 36, { flip: true }); },
  trestle: (ctx, x, y, t) => { const h = y - 190 + Math.sin(t) * 6; drawSheet(ctx, "ss_wild_far", loopCell(EAGLE, 4, 7, t), x, h, { flip: true }); drawSheet(ctx, "ss_details_town_office", 15, x + 2, h + 22, {}); },
  owl_finale: (ctx, x, y) => { drawSheet(ctx, "ss_wild_far", ELK, x, y, { flip: true }); drawSheet(ctx, "ss_hats", 23, x - 18, y - 38, { flip: true, rotation: -0.1 }); },
  epilogue: (ctx, x, y, t, calm) => { const d = calm ? 0 : Math.sin(t * 1.6) * 2; drawSheet(ctx, "ss_secrets_first", 8, x, y - 26 + d, { flip: true, scale: 2 }); drawSheet(ctx, "ss_wild_far", BEAR + 1, x + 6, y - 62 + d, { flip: true }); },
};
export const RARE_PLACES = Object.keys(RARE);

/* ---------- Small things lying about ---------- */
const TOWN = "ss_details_town_office";
const WILD = "ss_details_wild";
const LITTER = {
  office: [TOWN, [0, 1, 2, 3, 4, 5, 7, 8, 9, 11, 12, 13, 14, 15]], downtown: [TOWN, [16, 17, 18, 19, 20, 22, 23, 5]], trestle: [TOWN, [24, 25, 26, 27, 29, 30, 31]],
  river: [WILD, [8, 9, 10, 11, 12, 13, 14, 15, 1]], trees: [WILD, [0, 1, 2, 3, 4, 5, 6, 7]], owl_finale: [WILD, [16, 18, 19, 21, 22, 23, 14]], epilogue: [WILD, [24, 25, 26, 27, 28, 29, 30, 31]],
};
/** Where each one lies: same place every visit, never on anything that moves or in front of a sign. */
export function litterOf(level) {
  const kit = LITTER[level.levelId];
  if (!kit) return [];
  const taken = [...(level.signs || []), ...(level.checkpoints || []), ...(level.companions || []), ...(level.loose || []), ...(level.props || []), level.goal].filter((o) => Number.isFinite(o?.x));
  const out = [];
  for (const p of level.platforms) {
    if (p.oneWay || p.kind || p.push || p.glide || p.brittle || p.wall || p.hidden || p.h < 40 || p.w < 150 || ["bed", "rock", "wall"].includes(p.look)) continue;
    for (let x = p.x + 40; x < p.x + p.w - 36; x += 92 + hash(x) * 150) {
      const n = hash(x * 1.7 + p.y);
      if (taken.some((o) => Math.abs(o.x - x) < 42) || level.platforms.some((q) => q !== p && !q.oneWay && x > q.x - 18 && x < q.x + q.w + 18 && q.y < p.y && q.y + q.h >= p.y - 6)) continue;
      out.push({ x: Math.round(x), y: p.y, sheet: kit[0], cell: kit[1][Math.floor(n * kit[1].length)], flip: n > 0.5 });
    }
  }
  return out;
}
export function drawLitter(ctx, state, cam, vw) {
  for (const l of (state.litter ??= litterOf(state.level))) {
    const x = l.x - cam.x;
    if (x < -24 || x > vw + 24) continue;
    // Whatever is springy leans out of his way.
    const d = l.sheet === WILD && [0, 1, 6, 8, 12, 13, 16, 19].includes(l.cell) ? state.player.x + 14 - l.x : 99;
    const lean = Math.abs(d) < 26 && Math.abs(state.player.y + state.player.h - l.y) < 20 ? -Math.sign(d || 1) * (1 - Math.abs(d) / 26) * 0.34 : 0;
    drawSheet(ctx, l.sheet, l.cell, x, l.y - cam.y + 2, { flip: l.flip, rotation: state.settings.reducedMotion ? 0 : lean });
  }
}

/* ---------- Windows with somebody in them ---------- */
export function windowsOf(level) {
  if (level.levelId !== "downtown") return [];
  const out = [];
  for (const p of level.platforms) {
    if ((p.look !== "brick" && (p.look !== "roof" || p.bridge)) || p.w < 88 || p.h < 90 || p.brittle) continue;
    const across = Math.max(1, Math.floor(p.w / 92));
    for (let row = 0; row < Math.min(3, Math.floor((p.h - 30) / 84)); row++) for (let i = 0; i < across; i++) {
      const y = p.y + 72 + row * 84;
      if (y > level.height - 60) continue;
      out.push({ x: Math.round(p.x + (p.w * (i + 0.5)) / across), y, cell: (out.length * 5 + level.sectionIndex * 3 + 2) % 15, shut: 0 });
    }
  }
  return out;
}
export function drawWindows(ctx, state, cam, vw, vh) {
  for (const w of (state.windows ??= windowsOf(state.level))) {
    const x = w.x - cam.x;
    const y = w.y - cam.y;
    if (x < -40 || x > vw + 40 || y < 0 || y > vh + 50) continue;
    // Somebody yowled. The curtains have an opinion.
    drawSheet(ctx, "ss_windows", w.shut > state.elapsed ? 15 : w.cell, x, y);
  }
}
