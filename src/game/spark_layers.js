/**
 * Spark v7 Asset Integration Layer:
 * Renders verified Spark derivatives across Title, Biomes, Props, Bosses,
 * Companions, Fairies, Credits, and Pause Trail Map with safe fallbacks.
 */

import { inked } from "./ink.js";

function drawImg(ctx, img, dx, dy, dw, dh, alpha = 1) {
  if (!img) return false;
  ctx.save();
  if (alpha !== 1) ctx.globalAlpha = alpha;
  ctx.drawImage(img, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
  ctx.restore();
  return true;
}

export function renderSparkOverlayHudProps(ctx, bundle, state, camX, camY) {
  const imgs = bundle?.images;
  if (!imgs) return;
  for (const cp of state.level.checkpoints || []) {
    const cx = Math.round(cp.x - camX - 10);
    const cy = Math.round(cp.y - camY - 12);
    drawImg(ctx, imgs.spark_checkpoint_paw, cx, cy, 24, 16, cp.activated ? 0.95 : 0.45);
  }
  for (const c of state.level.coins || []) {
    if (c.collected) continue;
    const x = c.x - camX;
    if (x < -30 || x > 1960) continue;
    // Each one bobs a little after the one beside it, so a row of them runs like a wave.
    const bob = state.settings?.reducedMotion ? 0 : Math.round(Math.sin((state.elapsed || 0) * 3.2 - c.x * 0.02) * 1.5);
    if (!imgs.spark_treat_sheet) continue;
    const pic = inked(imgs.spark_treat_sheet, 16, 4, 28, 20, 22, 16);
    // They rock in the draught when he goes past.
    const { player } = state;
    const d = Math.hypot(player.x + 14 - c.x - 8, player.y + 15 - c.y - 8);
    if (d < 74 && Math.abs(player.vx) + Math.abs(player.vy) > 90) c.rock = Math.max(c.rock || 0, 1 - d / 90);
    if (!state.settings?.reducedMotion && c.rock > 0.05) {
      c.rock *= 0.965;
      ctx.save();
      ctx.translate(Math.round(x) - 4 + pic.width / 2, Math.round(c.y - camY) - 1 + bob + pic.height / 2);
      ctx.rotate(Math.sin((state.elapsed || 0) * 15) * 0.42 * c.rock);
      ctx.drawImage(pic, -pic.width / 2, -pic.height / 2);
      ctx.restore();
    } else ctx.drawImage(pic, Math.round(x) - 4, Math.round(c.y - camY) - 1 + bob);
  }
}

export function renderSparkOwlProjectiles(ctx, bundle, bossProjectiles, bossLances, camX, camY) {
  const imgs = bundle?.images;
  if (!imgs) return;
  for (const bp of bossProjectiles || []) {
    drawImg(ctx, imgs.spark_owl_feather, bp.x - camX - 8, bp.y - camY - 8, 28, 28, 0.85);
  }
  for (const l of bossLances || []) {
    if (l.phase === "warn") {
      drawImg(ctx, imgs.spark_owl_warn, l.x - camX - 6, 284 - camY, 36, 28, 0.85);
    }
  }
}

export function renderSparkFairyOverlays(ctx, bundle, state, camX, camY) {
  const imgs = bundle?.images;
  if (!imgs) return;
  if (state.rescueAnim?.active) {
    const px = Math.round(state.player.x + state.player.w * 0.5 - camX);
    const py = Math.round(state.player.y - camY);
    drawImg(ctx, imgs.spark_fairy_fx, px - 24, py - 18, 48, 36, 0.82);
    drawImg(ctx, imgs.spark_protection_ind, px - 16, py - 44, 32, 32, 0.72);
  }
}

export function renderSparkCreditsBackdrop(ctx, bundle, reducedMotion = false, vw = 640, vh = 360) {
  const imgs = bundle?.images;
  if (!imgs) return;
  const d = reducedMotion && imgs.spark_credits_dist_alt ? imgs.spark_credits_dist_alt : imgs.spark_credits_dist;
  const m = reducedMotion && imgs.spark_credits_mid_alt ? imgs.spark_credits_mid_alt : imgs.spark_credits_mid;
  const f = reducedMotion && imgs.spark_credits_fg_alt ? imgs.spark_credits_fg_alt : imgs.spark_credits_fg;
  drawImg(ctx, d, 0, 0, vw, vh);
  drawImg(ctx, m, 0, 0, vw, vh, 0.92);
  drawImg(ctx, f, 0, 0, vw, vh, 0.96);
}

export const SPARK_SEARCH_SHORT_STILLS = [
  "spark_biz_081",
  "spark_biz_082",
  "spark_biz_083",
  "spark_biz_084",
  "spark_biz_085",
  "spark_biz_086",
  "spark_biz_087",
  "spark_biz_088",
  "spark_biz_089",
  "spark_biz_090",
];
