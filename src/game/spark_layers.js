/**
 * Spark v7 Asset Integration Layer:
 * Renders verified Spark derivatives across Title, Biomes, Props, Bosses,
 * Companions, Fairies, Credits, and Pause Trail Map with safe fallbacks.
 */

import { inked } from "./ink.js";
import { drawCast, hasCast } from "./cast.js";
import { boredom, COVER_FOR, drawCover, drawMuralOutside, drawOutNote, drawSouvenirs, drawTitleSky, drawTitleWindow, HOME, PANES } from "./title_life.js";

function drawImg(ctx, img, dx, dy, dw, dh, alpha = 1) {
  if (!img) return false;
  ctx.save();
  if (alpha !== 1) ctx.globalAlpha = alpha;
  ctx.drawImage(img, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
  ctx.restore();
  return true;
}

// What Smudge does on the table while nobody has pressed anything: [clip, seconds].
const TITLE_ACT = [["idle", 2.6], ["idle_groom", 1.25], ["sit", 3.4], ["paw_bat", 0.42], ["paw_bat", 0.42], ["idle", 2.2], ["idle_stretch", 1.25], ["sit", 3.6]];
const TITLE_LOOP = TITLE_ACT.reduce((sum, [, s]) => sum + s, 0);
const TABLE_Y = 243;

function titlePose(t) {
  let left = t % TITLE_LOOP;
  for (const [clip, seconds] of TITLE_ACT) {
    if (left < seconds) return { clip, t: left };
    left -= seconds;
  }
  return { clip: "idle", t: 0 };
}

export function renderSparkTitleLayers(ctx, bundle, titleState, reducedMotion, highContrast, vw = 640, vh = 360) {
  const imgs = bundle?.images;
  if (!imgs?.spark_title_bg || !hasCast("smudge")) return false;
  const t = reducedMotion ? 0 : titleState?.t || 0;
  const go = titleState?.transitioning ? Math.min(1, titleState.transitionT / titleState.transitionDuration) : 0;

  const wordmark = highContrast || reducedMotion ? imgs.spark_wordmark_alt : imgs.spark_wordmark_primary;
  const cover = titleState?.cover;
  if (cover !== undefined && cover < COVER_FOR - 0.5 && drawCover(ctx, wordmark, cover, reducedMotion, vw, vh)) return true;

  // The boardroom, waiting.
  drawImg(ctx, imgs.spark_title_bg, 0, 0, vw, vh);

  const far = titleState?.far || 1;
  if (!highContrast && !drawTitleWindow(ctx, titleState?.place, far, t, reducedMotion)) drawTitleSky(ctx, far);
  if (titleState?.have?.mural) drawMuralOutside(ctx, titleState.have.gold);

  // Something pink drifts past the window now and then. Nobody at the table would notice.
  const pass = (t % 23) - 9;
  if (!reducedMotion && pass > 0 && pass < 9) {
    ctx.save();
    ctx.beginPath();
    for (const pane of PANES) ctx.rect(...pane);
    ctx.clip();
    drawCast(ctx, "timbit", pass > 3 && pass < 5 ? "victory" : "run", pass > 3 && pass < 5 ? pass - 3 : t, 90 + (pass < 3 ? pass * 62 : pass < 5 ? 186 : 186 + (pass - 5) * 72), 176 + Math.sin(t * 2) * 7, { scaleX: 1, scaleY: 1 });
    ctx.restore();
  }

  if (!highContrast) {
    ctx.save();
    ctx.globalCompositeOperation = "soft-light";
    drawImg(ctx, imgs.spark_title_sun, 0, 0, vw, vh, 0.85);
    ctx.restore();
    ctx.fillStyle = "#fff1c9";
    for (let i = 0; i < 16; i++) {
      const drift = t * (3 + (i % 4));
      const x = (i * 83 + Math.sin(t * 0.5 + i) * 14 + drift) % vw;
      const y = 60 + ((i * 47 + t * (4 + (i % 3))) % 200);
      ctx.globalAlpha = 0.35 + 0.3 * Math.sin(t * 1.3 + i * 2);
      ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  const bit = reducedMotion || go > 0 || titleState?.rippleTimer > 0 ? null : boredom(t - (titleState?.t0 || 0));
  const plate = bit ? bit.plate : { dx: 0, dy: 0, turn: 0 };
  if (far >= 8) drawOutNote(ctx, 271, 236);
  else if (plate) {
    ctx.save();
    ctx.translate(271 + Math.round(plate.dx), 236 + Math.round(plate.dy));
    ctx.rotate(plate.turn);
    ctx.drawImage(imgs.spark_title_nameplate, -39, -14, 78, 28);
    ctx.restore();
  }
  if (!highContrast) drawSouvenirs(ctx, titleState?.have, t);

  // The name arrives once, with a bump, and points the way he is going.
  if (wordmark && go < 1) {
    const u = reducedMotion ? 1 : Math.min(1, (titleState?.t || 0) / 0.55);
    const over = 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
    const w = 366;
    const h = Math.round((wordmark.height / wordmark.width) * w);
    drawImg(ctx, wordmark, 26 + go * go * 500, 22 + (128 - h) / 2 - (1 - over) * 190, w, h);
  }

  // The glass. He has not knocked it over yet.
  const ripple = titleState?.rippleTimer > 0 && !reducedMotion;
  const act = go > 0 ? { clip: "pounce", t: go * 0.5 } : ripple ? { clip: "paw_bat", t: 0.65 - titleState.rippleTimer } : reducedMotion ? { clip: "sit", t: 9 } : bit?.act || titlePose(t);
  const batting = act.clip === "paw_bat";
  const nudge = batting ? Math.sin(Math.min(1, act.t / 0.4) * Math.PI) * 4 : 0;
  ctx.fillStyle = "rgba(43, 18, 10, 0.4)";
  ctx.fillRect(Math.round(367 - nudge), TABLE_Y - 8, 24, 3);
  const glass = () => drawImg(ctx, ripple ? imgs.spark_title_glass_ripple : imgs.spark_title_glass_idle, 366 - nudge, TABLE_Y - 58, 32, 64);
  const strolling = Boolean(bit?.act);
  if (!strolling) glass();

  // Smudge, three times life size, and on Start he leaves by the right-hand side.
  const sx = (bit?.act?.x ?? HOME) + go * go * 260;
  const sy = TABLE_Y + 2 - Math.sin(go * Math.PI * 0.8) * 86;
  if (go === 0) {
    ctx.fillStyle = "rgba(43, 18, 10, 0.42)";
    ctx.fillRect(Math.round(sx) - 48, TABLE_Y - 3, 100, 5);
  }
  drawCast(ctx, "smudge", act.clip, act.t, sx, sy, { scaleX: 3, scaleY: 3, flip: batting || Boolean(bit?.act?.flip) });
  if (strolling) glass(); // he goes round the back of it. This time.

  // The box opens on to the boardroom.
  if (cover !== undefined && cover < COVER_FOR) {
    ctx.save();
    ctx.globalAlpha = (COVER_FOR - cover) / 0.5;
    drawCover(ctx, wordmark, cover, reducedMotion, vw, vh);
    ctx.restore();
  }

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
