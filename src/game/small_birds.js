/** Crows, from the same painted sheet as Ember's: sitting on something, or on their way. */
import { cellSize, picture } from "./sheets.js";

const SHEET = "ss_mw_obstacles";
/** Which part of which cell is only the bird, and where its feet are in that. */
const SIT = { cell: 8, x: 20, y: 14, w: 26, h: 30 };
const FLY = { cell: 11, x: 19, y: 4, w: 45, h: 40 };

/** Feet at y. `flying` is 0 to 1; `seed` keeps a flock from flapping in step. */
export function drawBird(ctx, x, y, { flying = 0, facing = 1, t = 0, seed = 0, scale = 1 } = {}) {
  const img = picture(SHEET);
  if (!img) return;
  const { w, h } = cellSize(SHEET);
  const up = flying > 0.1;
  const c = up ? FLY : SIT;
  const beat = up ? 0.62 + Math.sin(t * (13 + (seed % 3)) + seed * 1.7) * 0.38 : 1;
  const hop = up ? 0 : Math.max(0, Math.sin(t * 1.7 + seed * 3.1) - 0.93) * 40;
  const look = !up && Math.sin(t * 0.9 + seed * 2.4) > 0.6 ? -1 : 1; // now and then, a glance the other way
  const k = 0.7 * scale;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y - hop - (up ? 8 : 0)));
  ctx.scale(facing * look * k, k * beat);
  ctx.drawImage(img, (c.cell % 4) * w + c.x, Math.floor(c.cell / 4) * h + c.y, c.w, c.h, -c.w / 2, -c.h, c.w, c.h);
  ctx.restore();
}
