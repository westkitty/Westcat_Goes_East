/**
 * The Owl's shadow, as a thing that lies on the world: wide and faint across the hillside behind,
 * dark along the top of every ledge it crosses, and folding down their sides. It grows as the Owl drops.
 */
import { drawSheet, loopCell, picture } from "./sheets.js";

const ID = "ss_owl_from_below";
const CELL_W = 170;
const CELL_H = 86;
const SLICE = 5;

/**
 * `x` is where it is in the world, `y` how high up the picture the faint one lies, `size` 1 is the
 * bird as drawn, `dark` 0 to 1.
 */
export function drawOwlShadow(ctx, level, cam, x, y, t, { size = 1.6, dark = 0.4, flip = false, fps = 7 } = {}) {
  const img = picture(ID);
  if (!img || dark <= 0) return;
  const cell = loopCell(0, 8, fps, t);
  // Lying across a slope, so it is squashed: a bird that shape in the sky would be a bird.
  drawSheet(ctx, ID, cell, x - cam.x, y + (CELL_H * size) / 4, { scale: size, scaleY: 0.5, alpha: dark * 0.7, flip, air: true });
  // On the ledges: one narrow strip at a time, each at the height of whatever is under it.
  const w = CELL_W * size;
  const left = x - w / 2;
  const tops = level.platforms.filter((p) => !p.hidden && !p.glide && p.w > 24 && p.x < left + w && p.x + p.w > left);
  const sx0 = (cell % 4) * CELL_W;
  const sy0 = Math.floor(cell / 4) * CELL_H;
  ctx.save();
  ctx.globalAlpha *= Math.min(1, dark * 1.35);
  for (const p of tops) {
    const from = Math.max(left, p.x);
    const to = Math.min(left + w, p.x + p.w);
    const top = Math.round(p.y - cam.y);
    for (let wx = from; wx < to; wx += SLICE) {
      const step = Math.min(SLICE, to - wx);
      const u = (wx - left) / w;
      const sx = sx0 + (flip ? 1 - u : u) * CELL_W;
      ctx.drawImage(img, Math.max(sx0, Math.min(sx0 + CELL_W - 3, sx)), sy0, 3, CELL_H, Math.round(wx - cam.x), top - 1, Math.ceil(step), Math.round(11 * size));
    }
    // Down the side of a tall one.
    if (p.h > 30) for (const [edge, inside] of [[p.x, 4], [p.x + p.w - 5, -4]]) {
      if (edge < left + w * 0.2 || edge > left + w * 0.8) continue;
      ctx.fillStyle = "#000";
      ctx.globalAlpha = Math.min(1, dark * 0.5);
      ctx.fillRect(Math.round(edge - cam.x), top, 5 + Math.abs(inside), Math.min(p.h, 34 * size));
      ctx.globalAlpha = Math.min(1, dark * 1.35);
    }
  }
  ctx.restore();
}
