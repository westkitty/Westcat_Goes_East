/** Beetles and gulls. Drawn here, in the same pixels as everybody else. */
import { gullAt } from "./gulls.js";
import { INK, inked } from "./ink.js";
import { box } from "./pieces.js";

/** Amber on his back, six legs in the syrup. Landed on, he goes flat and waits. */
export function drawBeetle(ctx, e, x, y, t) {
  const flat = e.tucked > 0;
  const squash = flat ? Math.min(1, (1.6 - e.tucked) / 0.08) * Math.min(1, e.tucked / 0.25) : 0;
  const h = Math.round(13 - squash * 6);
  const feet = y + e.h;
  const step = flat ? 0 : Math.floor(t * 5) % 2;
  ctx.save();
  if (e.facing < 0) {
    ctx.translate(2 * x + e.w, 0);
    ctx.scale(-1, 1);
  }
  box(ctx, "rgba(232, 137, 12, 0.75)", x + 1, feet - 2, 26, 3);
  if (!flat) for (const [i, d] of [5, 12, 19].entries()) box(ctx, INK, x + d + ((i + step) % 2 ? 1 : -1), feet - 4, 2, 4);
  if (!flat) {
    box(ctx, INK, x + 21, feet - h + 1, 8, 9);
    box(ctx, "#5a3423", x + 22, feet - h + 2, 6, 7);
    box(ctx, "#fff3cf", x + 25, feet - h + 4, 2, 2);
    box(ctx, INK, x + 27, feet - h - 3 + step, 1, 5);
    box(ctx, INK, x + 24, feet - h - 4 + step, 1, 5);
  }
  box(ctx, INK, x + 2, feet - h - 1, 20, h - 1);
  box(ctx, INK, x + 5, feet - h - 3, 14, 3);
  box(ctx, "#b8610f", x + 3, feet - h, 18, h - 3);
  box(ctx, "#e8921e", x + 5, feet - h - 2, 14, Math.max(3, h - 6));
  box(ctx, "#ffd06a", x + 6, feet - h - 1, 5, 2);
  box(ctx, "#6b3510", x + 12, feet - h - 2, 1, h - 2);
  ctx.restore();
}

function standingGull(ctx, x, y, facing, t, seed) {
  const look = Math.sin(t * 0.8 + seed * 2.1) > 0.75 ? 1 : 0; // now and then, a glance the other way
  const bob = Math.sin(t * 2.1 + seed) > 0.9 ? 1 : 0;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (facing < 0) ctx.scale(-1, 1);
  box(ctx, "#e0912e", -2, -5, 2, 5);
  box(ctx, "#e0912e", 2, -5, 2, 5);
  box(ctx, INK, -13, -14, 23, 10);
  box(ctx, INK, -10, -16, 18, 13);
  box(ctx, "#f6f3ea", -9, -14, 17, 9);
  box(ctx, "#8b97ad", -12, -13, 16, 5);
  box(ctx, "#b4bfd1", -9, -13, 12, 2);
  box(ctx, INK, -15, -12, 5, 3);
  const hy = -22 + bob;
  box(ctx, INK, 3, hy - 1, 10, 11);
  box(ctx, "#ffffff", 4, hy, 8, 10);
  const s = look ? -1 : 1;
  box(ctx, INK, look ? 5 : 9, hy + 2, 2, 2);
  box(ctx, INK, look ? -2 : 12, hy + 3, 6, 4);
  box(ctx, "#f2ae3d", look ? -1 : 12, hy + 4, 5, 2);
  box(ctx, "#d5452f", look ? 0 : 14, hy + 5, 1 * Math.abs(s), 1);
  ctx.restore();
}

export function drawGulls(ctx, state, cam, art, t) {
  const img = art.spark_bay_seagull;
  for (const g of state.gulls || []) {
    const at = gullAt(g);
    const x = at.x - cam.x;
    const y = at.y - cam.y;
    if (at.standing) {
      standingGull(ctx, x, y, at.facing, t, g.i);
      continue;
    }
    if (!img) continue;
    const flap = 1 - Math.abs(Math.sin(t * 9 + g.i)) * 0.45;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y - 12));
    ctx.scale(at.facing < 0 ? -1 : 1, flap);
    ctx.drawImage(inked(img, 60, 8, 56, 32, 46, 26), -24, -14);
    ctx.restore();
  }
}
