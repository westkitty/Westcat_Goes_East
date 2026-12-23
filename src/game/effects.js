/**
 * Drawn smoke, splashes, sparks and broken pieces. Looks only: nothing here can be stood on,
 * bumped into or missed. Every list has a limit, so a busy moment costs no more than a big one.
 */
import { cellSize, drawSheet } from "./sheets.js";

const DUST = "ss_fx_dust_smoke", GLOW = "ss_fx_glow", HIT = "ss_fx_impacts", WATER = "ss_fx_water";
/** sheet, row, pictures a second, and whether it sits on the ground or hangs about its middle. */
const KIND = {
  puff: [DUST, 0, 15], roll: [DUST, 1, 14], steam: [DUST, 2, 8], smoke: [DUST, 3, 9, true],
  sonic: [GLOW, 0, 16, true], crystal: [GLOW, 1, 15, true], flower: [GLOW, 2, 13, true], syrup: [GLOW, 3, 11],
  star: [HIT, 0, 20, true], sparks: [HIT, 1, 18, true], chips: [HIT, 2, 15, true], leaves: [HIT, 3, 10, true],
  plip: [WATER, 0, 15], splash: [WATER, 1, 13], drip: [WATER, 3, 11],
};
/** What things come apart into: cells of the breakables sheet. */
export const PIECES = {
  crate: [0, 1, 2, 3, 4, 5], office: [6, 7, 8, 9, 10, 11], branch: [12, 13, 14, 16, 17], rock: [18, 19, 20], crystal: [21, 22, 23], wall: [1, 3, 7, 10],
};
const MOST_FX = 48;
const MOST_PIECES = 46;
const wobble = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

export const createEffects = () => ({ fx: [], pieces: [], n: 0 });
const pool = (state) => (state.effects ??= createEffects());

export function addFx(state, kind, x, y, o = {}) {
  const { fx } = pool(state);
  if (!KIND[kind]) return;
  if (fx.length >= MOST_FX) fx.shift();
  fx.push({ kind, x, y, t: -(o.wait || 0), vx: o.vx || 0, vy: o.vy || 0, scale: o.scale || 1, flip: Boolean(o.flip), alpha: o.alpha ?? 1, turn: o.turn || 0, back: Boolean(o.back) });
}

/** Loose pieces thrown from a point. They bounce, roll and lie where they stop. */
export function breakUp(state, look, x, y, count = 6, o = {}) {
  const e = pool(state);
  const cells = PIECES[look] || PIECES.crate;
  const many = state.settings?.reducedMotion || state.lowQuality ? Math.ceil(count / 2) : count;
  for (let i = 0; i < many; i++) {
    if (e.pieces.length >= MOST_PIECES) e.pieces.shift();
    const r = wobble(++e.n);
    const q = wobble(e.n + 0.5);
    e.pieces.push({
      cell: cells[i % cells.length], x: x + (r - 0.5) * (o.wide || 30), y: y - q * (o.tall || 24), vx: (o.vx || 0) + (r - 0.5) * (o.force || 260),
      vy: -(90 + q * (o.up || 190)), angle: r * 6, spin: (r - 0.5) * 16, life: o.life || 16, still: 0, scale: 0.7 + q * 0.4,
    });
  }
}

export function stepEffects(state, dt) {
  const e = pool(state);
  for (const f of e.fx) {
    f.t += dt;
    if (f.t < 0) continue;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
  }
  e.fx = e.fx.filter((f) => f.t * KIND[f.kind][2] < 6);
  const { platforms } = state.level;
  for (const p of e.pieces) {
    p.life -= dt;
    if (p.still > 0.4) continue;
    p.vy += 820 * dt;
    const was = p.y;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.angle += p.spin * dt;
    if (p.vy <= 0) continue;
    const floor = platforms.find((q) => !q.hidden && !q.log && p.x > q.x && p.x < q.x + q.w && p.y >= q.y && was <= q.y + 5);
    if (!floor) continue;
    p.y = floor.y;
    p.vy *= -0.34;
    p.vx *= 0.6;
    p.spin = p.vx * 0.07;
    if (Math.abs(p.vy) < 46) {
      p.vy = 0;
      p.still += dt * 8;
      p.angle = Math.round(p.angle / Math.PI) * Math.PI + (p.scale - 0.9) * 0.6; // lies flat, more or less
    }
  }
  e.pieces = e.pieces.filter((p) => p.life > 0 && p.y < state.level.height + 80);
}

export function drawEffects(ctx, state, cam, back = false) {
  const e = state.effects;
  if (!e) return;
  if (back) for (const p of e.pieces) {
    drawSheet(ctx, "ss_breakables", p.cell, p.x - cam.x, p.y - cam.y + 3, { rotation: p.angle, air: true, scale: p.scale, alpha: Math.min(1, p.life) });
  }
  for (const f of e.fx) {
    if (f.t < 0 || f.back !== back) continue;
    const [id, row, fps, middle] = KIND[f.kind];
    const half = middle ? (cellSize(id).h * f.scale) / 2 : 0;
    drawSheet(ctx, id, row * 6 + Math.min(5, Math.floor(f.t * fps)), f.x - cam.x, f.y - cam.y + half, { flip: f.flip, scale: f.scale, rotation: f.turn, air: true, alpha: f.alpha });
  }
}

/** White water where a current meets something that won't move. */
export function drawFoam(ctx, x, y, t, scale = 0.6) {
  drawSheet(ctx, WATER, 12 + (Math.floor(t * 8) % 6), x, y, { scale });
}
/** A drop falls, and leaves its rings. `u` runs from 0 to 1. */
export function drawDrip(ctx, x, y, u) {
  if (u < 0 || u >= 1) return;
  const cell = Math.floor(u * 6);
  drawSheet(ctx, WATER, 18 + cell, x, y, { scale: 0.6, alpha: 0.8 });
}
