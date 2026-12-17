/**
 * Native 640x360 AAA Studio Pixel-Art Renderer:
 * - Seamless 256x32 terrain strips (Meadow, Rock Strata, Bamboo, Obsidian, Wood, Collapsing, Astral, Lava)
 * - Hanging vines beneath floating ledges & grounded contact shadows
 * - Pre-baked offscreen glow sprites (zero per-frame gradient allocations)
 * - 64x64 West Cat with squash-and-stretch + afterimages + 48x48 enemies + 128x128 Boss Owl
 */

import { isPlatformSolid } from "../engine/physics.js";
import { renderBiomeBackground } from "./backgrounds.js";
import { getCameraOffset } from "./camera.js";
import { resolvePlayerAnimation } from "./entities.js";

const TILE = {
  SPIKES: 7,
  FISH: 9,
  HEART: 10,
  ZOOMIES: 11,
  SHIELD: 12,
  RELIC: 13,
  LANTERN: 14,
  TORII: 15,
};

const STRIP = {
  GRASS: 0,
  ROCK: 1,
  BAMBOO: 2,
  OBSIDIAN: 3,
  WOOD: 4,
  COLLAPSE: 5,
  ASTRAL: 6,
  LAVA: 7,
};

// Pre-baked 64x64 offscreen radial glow sprites (zero per-frame createRadialGradient)
const GLOW_CACHE = {};
function getGlowSprite(key, innerColor) {
  if (GLOW_CACHE[key]) return GLOW_CACHE[key];
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 1, 32, 32, 32);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  GLOW_CACHE[key] = c;
  return c;
}

function drawGlow(ctx, cx, cy, r, key, color) {
  const sprite = getGlowSprite(key, color);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.drawImage(sprite, Math.round(cx - r), Math.round(cy - r), Math.round(r * 2), Math.round(r * 2));
  ctx.restore();
}

function drawTile(ctx, bundle, tileId, dx, dy, dw = 32, dh = 32, alpha = 1, filter = null) {
  const img = bundle.images.world_tiles;
  const sx = (tileId % 4) * 32;
  const sy = Math.floor(tileId / 4) * 32;
  ctx.save();
  if (alpha !== 1) ctx.globalAlpha = alpha;
  if (filter) ctx.filter = filter;
  ctx.drawImage(img, sx, sy, 32, 32, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
  ctx.restore();
}

function drawStripSpan(ctx, bundle, stripRow, dx, dy, width, height = 32, alpha = 1) {
  const img = bundle.images.terrain_strips;
  if (!img) return;
  const sy = stripRow * 32;
  ctx.save();
  if (alpha !== 1) ctx.globalAlpha = alpha;
  for (let ox = 0; ox < width; ox += 256) {
    const segW = Math.min(256, width - ox);
    ctx.drawImage(img, 0, sy, segW, 32, Math.round(dx + ox), Math.round(dy), segW, height);
  }
  ctx.restore();
}

function drawTiledPlatform(ctx, bundle, p, camX, camY, elapsed) {
  if (!isPlatformSolid(p)) return;
  const shakeX = p.kind === "collapsing" && p.state === "shaking" ? Math.round(Math.sin(elapsed * 55) * 2) : 0;
  const px = Math.round(p.x - camX) + shakeX;
  const py = Math.round(p.y - camY);

  if (p.oneWay || p.kind === "collapsing" || p.kind === "disappearing") {
    const stripId =
      p.kind === "collapsing" ? STRIP.COLLAPSE : p.kind === "disappearing" ? STRIP.ASTRAL : STRIP.WOOD;
    const alpha = p.kind === "disappearing" && p.warningNow ? (Math.sin(elapsed * 28) > 0 ? 0.95 : 0.3) : 1;

    // Subtle shadow under floating platform
    ctx.fillStyle = "rgba(8, 12, 24, 0.35)";
    ctx.fillRect(px + 2, py + p.h, p.w - 4, 3);
    drawStripSpan(ctx, bundle, stripId, px, py - 4, p.w, 24, alpha);

    // Decorative hanging vines on floating one-way ledges
    if (p.oneWay && p.w >= 80) {
      ctx.fillStyle = "#2d5e36";
      const v1 = px + 18;
      const v2 = px + p.w - 22;
      const sway = Math.round(Math.sin(elapsed * 2.2 + p.x * 0.05));
      ctx.fillRect(v1, py + p.h, 2, 10);
      ctx.fillRect(v1 + sway, py + p.h + 10, 2, 6);
      ctx.fillRect(v2, py + p.h, 2, 12);
    }

    if (p.kind === "disappearing") {
      drawGlow(ctx, px + p.w * 0.5, py + 8, Math.min(54, p.w * 0.55), "teal", "rgba(69, 224, 208, 0.25)");
    }
    return;
  }

  const theme = p.theme || "grass";
  const topStrip = theme === "bamboo" ? STRIP.BAMBOO : theme === "obsidian" ? STRIP.OBSIDIAN : STRIP.GRASS;
  const fillStrip = theme === "obsidian" ? STRIP.OBSIDIAN : theme === "bamboo" ? STRIP.ROCK : STRIP.ROCK;

  // Solid deep strata fill
  ctx.fillStyle = theme === "obsidian" ? "#1c1e2e" : "#3a281d";
  ctx.fillRect(px, py + 6, p.w, p.h - 6);

  for (let ry = 32; ry < p.h; ry += 32) {
    drawStripSpan(ctx, bundle, fillStrip, px, py + ry, p.w, Math.min(32, p.h - ry));
  }
  // Seamless grass/bamboo/obsidian top edge (with 6px grass overhang above collision surface)
  drawStripSpan(ctx, bundle, topStrip, px, py - 6, p.w, 38);

  // Crisp 2px dark beveled cliff edges
  ctx.fillStyle = "rgba(12, 14, 22, 0.65)";
  ctx.fillRect(px, py, 2, p.h);
  ctx.fillRect(px + p.w - 2, py, 2, p.h);
}

export function renderGame(ctx, bundle, state, alpha) {
  const {
    level,
    player,
    input,
    camera,
    enemies,
    boss,
    yowls,
    bossProjectiles,
    particles,
    rings,
    afterimages,
    popups,
    elapsed,
    settings,
  } = state;

  const vw = camera.viewW;
  const vh = camera.viewH;
  const cam = getCameraOffset(camera);

  // 1. 3-Plane Studio Pixel-Art Panorama + Horizon Mist + Weather
  renderBiomeBackground(ctx, bundle, level, cam.x, elapsed, vw, vh, settings.highContrast);

  // 2. Ladders
  for (const lad of level.ladders || []) {
    const lx = Math.round(lad.x - cam.x);
    const ly = Math.round(lad.y - cam.y);
    ctx.fillStyle = "#4a2e1b";
    ctx.fillRect(lx + 2, ly, 3, lad.h);
    ctx.fillRect(lx + lad.w - 5, ly, 3, lad.h);
    ctx.fillStyle = "#b57c4a";
    for (let ry = ly + 6; ry < ly + lad.h; ry += 12) {
      ctx.fillRect(lx + 2, ry, lad.w - 4, 3);
    }
  }

  // 3. Seamless Terrain Strips & Hanging Vines
  for (const p of level.platforms) {
    drawTiledPlatform(ctx, bundle, p, cam.x, cam.y, elapsed);
  }

  // 4. Hazards
  for (const h of level.hazards || []) {
    const hx = Math.round(h.x - cam.x);
    const hy = Math.round(h.y - cam.y);
    if (h.kind === "spikes") {
      for (let ox = 0; ox < h.w; ox += 24) {
        drawTile(ctx, bundle, TILE.SPIKES, hx + ox, hy - 6, Math.min(24, h.w - ox), 24);
      }
    } else if (h.kind === "lava") {
      const wave = Math.round(Math.sin(elapsed * 4) * 1.5);
      drawStripSpan(ctx, bundle, STRIP.LAVA, hx, hy + wave, h.w, 32);
      drawGlow(ctx, hx + h.w * 0.5, hy + 8, Math.min(110, h.w * 0.55), "lava", "rgba(255, 110, 30, 0.38)");
    } else if (h.kind === "laser") {
      const period = h.period || 3.0;
      const t = ((elapsed + (h.phase || 0)) % period) / period;
      const active = t < 0.45;
      const warn = t >= 0.8;
      ctx.fillStyle = "#222536";
      ctx.fillRect(hx - 2, hy - 5, h.w + 4, 6);
      if (active) {
        ctx.fillStyle = "#ff3b5c";
        ctx.fillRect(hx + 1, hy, h.w - 2, h.h);
        ctx.fillStyle = "#ffd6de";
        ctx.fillRect(hx + Math.floor(h.w * 0.35), hy, Math.max(2, Math.floor(h.w * 0.3)), h.h);
      } else if (warn) {
        ctx.fillStyle = "rgba(255, 200, 60, 0.55)";
        ctx.fillRect(hx + Math.floor(h.w * 0.4), hy, Math.max(2, Math.floor(h.w * 0.2)), h.h);
      }
    } else if (h.kind === "falling_rock") {
      drawStripSpan(ctx, bundle, STRIP.ROCK, hx, hy, h.w, h.h);
    }
  }

  // 5. Tutorial Signposts
  for (const s of level.signs || []) {
    const sx = Math.round(s.x - cam.x);
    const sy = Math.round(s.y - cam.y);
    ctx.fillStyle = "#5c3b24";
    ctx.fillRect(sx + 7, sy + 6, 2, 10);
    ctx.fillStyle = "#c98b51";
    ctx.fillRect(sx + 1, sy, 14, 9);
    ctx.fillStyle = "#17141d";
    ctx.fillRect(sx + 3, sy + 3, 10, 1);
    ctx.fillRect(sx + 3, sy + 6, 8, 1);
  }

  // 6. Checkpoints & Torii Goal Shrine
  for (const cp of level.checkpoints || []) {
    const cx = Math.round(cp.x - cam.x);
    const cy = Math.round(cp.y - cam.y);
    drawTile(
      ctx,
      bundle,
      TILE.LANTERN,
      cx - 6,
      cy - 14,
      28,
      30,
      1,
      cp.activated ? null : "grayscale(0.75) brightness(0.75)"
    );
    if (cp.activated) {
      drawGlow(ctx, cx + 8, cy, 26, "teal", "rgba(69, 224, 208, 0.45)");
    }
  }

  if (level.goal) {
    const gx = Math.round(level.goal.x - cam.x);
    const gy = Math.round(level.goal.y - cam.y);
    drawTile(ctx, bundle, TILE.TORII, gx - 8, gy - 16, 48, 48);
    drawGlow(ctx, gx + 16, gy + 8, 32, "amber", "rgba(255, 210, 90, 0.25)");
  }

  // 7. Collectibles & Power-ups
  for (const c of level.collectibles || []) {
    if (c.collected) continue;
    const bob = Math.round(Math.sin(elapsed * 4.5 + c.x * 0.08) * 2);
    const cx = Math.round(c.x - cam.x);
    const cy = Math.round(c.y - cam.y + bob);
    let tid = TILE.FISH;
    if (c.kind === "heart") tid = TILE.HEART;
    else if (c.kind === "zoomies") tid = TILE.ZOOMIES;
    else if (c.kind === "shield") tid = TILE.SHIELD;
    else if (c.kind === "relic") tid = TILE.RELIC;
    drawTile(ctx, bundle, tid, cx - 2, cy - 2, 20, 20);
    if (c.kind === "relic" || c.kind === "zoomies" || c.kind === "shield") {
      drawGlow(
        ctx,
        cx + 8,
        cy + 8,
        22,
        c.kind === "relic" ? "purple" : "amber",
        c.kind === "relic" ? "rgba(192, 132, 252, 0.4)" : "rgba(253, 224, 71, 0.35)"
      );
    }
  }

  // 8. Enemies (48x48 studio pixel cells)
  for (const e of enemies) {
    if (!e.alive) continue;
    const ex = Math.round(e.x - cam.x);
    const ey = Math.round(e.y - cam.y);
    let frame = 0;
    if (e.kind === "snail") frame = Math.floor((e.animTime || 0) * 6) % 4;
    else if (e.kind === "bat") frame = 4 + (Math.floor((e.animTime || 0) * 10) % 4);
    else if (e.kind === "frog") frame = 8 + (e.onGround ? Math.floor((e.animTime || 0) * 2) % 2 : 2);

    if (e.kind !== "bat") {
      ctx.fillStyle = "rgba(8, 12, 24, 0.38)";
      ctx.fillRect(ex + 2, ey + e.h - 2, e.w - 4, 3);
    }

    bundle.drawAtlasFrame(ctx, "enemies_atlas", frame, ex - 8, ey - 16, 40, 40, {
      flipX: e.facing > 0,
      flash: e.hurtTimer > 0,
    });
  }

  // 9. Crystalline Owl Boss (128x128 studio pixel cells)
  if (boss && boss.active && !boss.defeated) {
    const bx = Math.round(boss.x - cam.x);
    const by = Math.round(boss.y - cam.y);
    const poseMap = { idle: 0, swoop: 1, volley: 2, stunned: 3 };
    const frame = poseMap[boss.pose] ?? 0;

    drawGlow(ctx, bx + boss.w * 0.5, by + boss.h * 0.5, 68, "teal", "rgba(69, 224, 208, 0.28)");

    if (boss.state === "telegraph") {
      ctx.save();
      ctx.strokeStyle = "#45e0d0";
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.5 + Math.sin(elapsed * 24) * 0.4;
      ctx.strokeRect(bx - 3, by - 3, boss.w + 6, boss.h + 6);
      ctx.restore();
    }

    bundle.drawAtlasFrame(ctx, "boss_owl", frame, bx - 10, by - 10, boss.w + 20, boss.h + 20, {
      flipX: boss.facing > 0,
      flash: boss.hurtTimer > 0,
    });
  }

  // 10. Boss Crystal Projectiles & Player Yowl-Wave + Sonic Rings
  for (const bp of bossProjectiles) {
    const px = Math.round(bp.x - cam.x);
    const py = Math.round(bp.y - cam.y);
    drawGlow(ctx, px + 5, py + 5, 14, "teal", "rgba(69, 224, 208, 0.45)");
    ctx.fillStyle = "#17141d";
    ctx.fillRect(px, py, 10, 10);
    ctx.fillStyle = "#45e0d0";
    ctx.fillRect(px + 1, py + 1, 8, 8);
    ctx.fillStyle = "#d9fff9";
    ctx.fillRect(px + 3, py + 3, 4, 4);
  }

  for (const yw of yowls) {
    const px = Math.round(yw.x - cam.x);
    const py = Math.round(yw.y - cam.y);
    drawGlow(ctx, px + 8, py + 8, 16, "teal", "rgba(69, 224, 208, 0.4)");
    ctx.save();
    ctx.strokeStyle = "#45e0d0";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(px + 8, py + 8, 8, yw.vx > 0 ? -0.9 : Math.PI - 0.9, yw.vx > 0 ? 0.9 : Math.PI + 0.9);
    ctx.stroke();
    ctx.strokeStyle = "#d9fff9";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(px + 8, py + 8, 5, yw.vx > 0 ? -0.8 : Math.PI - 0.8, yw.vx > 0 ? 0.8 : Math.PI + 0.8);
    ctx.stroke();
    ctx.restore();
  }

  for (const rg of rings || []) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, rg.life / rg.maxLife);
    ctx.strokeStyle = rg.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(Math.round(rg.x - cam.x), Math.round(rg.y - cam.y), Math.round(rg.r), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 11. Dash / Zoomies Afterimages + Interpolated West Cat
  for (const ghost of afterimages || []) {
    bundle.drawAtlasFrame(ctx, "westcat_atlas", ghost.frame, ghost.x - cam.x, ghost.y - cam.y, 48, 48, {
      flipX: ghost.flipX,
      alpha: (ghost.life / ghost.maxLife) * 0.45,
      skinId: "astral",
    });
  }

  const ix = player.prevX + (player.x - player.prevX) * alpha;
  const iy = player.prevY + (player.y - player.prevY) * alpha;
  const px = Math.round(ix - cam.x);
  const py = Math.round(iy - cam.y);

  if (player.onGround) {
    ctx.fillStyle = "rgba(8, 12, 24, 0.4)";
    ctx.fillRect(px + 3, py + player.h - 2, player.w - 6, 3);
  }

  const blinkHide = player.invulnTimer > 0 && Math.floor(elapsed * 20) % 2 === 0;
  if (!blinkHide) {
    const { frame } = resolvePlayerAnimation(player, input);
    const drawX = Math.round(px + player.w * 0.5 - 24);
    const drawY = Math.round(py + player.h - 46);

    if (player.shieldTimer > 0) {
      drawGlow(ctx, px + 14, py + 15, 28, "teal", "rgba(69, 224, 208, 0.35)");
      ctx.save();
      ctx.strokeStyle = "#45e0d0";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(px + 14, py + 15, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    bundle.drawAtlasFrame(ctx, "westcat_atlas", frame, drawX, drawY, 48, 48, {
      flipX: player.facing < 0,
      skinId: settings.skin || "classic",
      scaleX: player.scaleX,
      scaleY: player.scaleY,
    });
  }

  // 12. Crisp Square Pixel Particles & Floating Popups
  for (const pt of particles) {
    const t = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = t;
    ctx.fillStyle = pt.color;
    ctx.fillRect(Math.round(pt.x - cam.x), Math.round(pt.y - cam.y), pt.size, pt.size);
    ctx.restore();
  }

  for (const pop of popups) {
    const t = Math.max(0, pop.life / pop.maxLife);
    ctx.save();
    ctx.globalAlpha = t;
    ctx.font = "bold 10px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#17141d";
    ctx.fillText(pop.text, Math.round(pop.x - cam.x) + 1, Math.round(pop.y - cam.y) + 1);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, Math.round(pop.x - cam.x), Math.round(pop.y - cam.y));
    ctx.restore();
  }

  // 13. Tutorial Sign Tooltips (above player & foreground)
  for (const s of level.signs || []) {
    if (Math.abs(player.x - s.x) >= 75) continue;
    const sx = Math.round(s.x - cam.x);
    const sy = Math.round(s.y - cam.y);
    ctx.save();
    ctx.font = "bold 9px monospace";
    const tw = ctx.measureText(s.text).width + 12;
    const bx = Math.max(4, Math.min(vw - tw - 4, Math.round(sx + 8 - tw * 0.5)));
    const by = Math.max(28, sy - 54);
    ctx.fillStyle = "rgba(12, 18, 34, 0.94)";
    ctx.fillRect(bx, by, Math.round(tw), 16);
    ctx.strokeStyle = "#45e0d0";
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, by + 0.5, Math.round(tw) - 1, 15);
    ctx.fillStyle = "#f8fafc";
    ctx.textAlign = "left";
    ctx.fillText(s.text, bx + 6, by + 11);
    ctx.restore();
  }

  // 14. Subtle Stage Fade-In Curtain (first 0.4s) & Edge Vignette
  if (elapsed < 0.4) {
    ctx.fillStyle = `rgba(8, 12, 24, ${(1 - elapsed / 0.4).toFixed(2)})`;
    ctx.fillRect(0, 0, vw, vh);
  }
}
