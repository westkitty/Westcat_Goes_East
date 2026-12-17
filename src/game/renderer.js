/**
 * DPR-aware Canvas2D World, Parallax, Tile, Sprite & VFX Renderer.
 */

import { SKINS } from "../engine/assets.js";
import { isPlatformSolid } from "../engine/physics.js";
import { getCameraOffset } from "./camera.js";
import { resolvePlayerAnimation } from "./entities.js";

const TILE_INDEX = {
  grass: 0,
  bamboo: 1,
  obsidian: 2,
  oneway: 3,
  collapsing: 4,
  astral: 5,
  spikes: 6,
  lava: 7,
  fish: 8,
  checkpoint: 9,
  heart: 10,
  zoomies: 11,
  shield: 12,
  relic: 13,
  goal: 14,
  sign: 15,
};

function drawTiledPlatform(ctx, bundle, p, camX, camY, elapsed) {
  if (!isPlatformSolid(p)) return;
  const x = Math.round(p.x - camX);
  const y = Math.round(p.y - camY);
  const shakeX = p.kind === "collapsing" && p.state === "shaking" ? Math.sin(elapsed * 55) * 3 : 0;

  let tileId = TILE_INDEX[p.theme || "grass"] ?? 0;
  if (p.oneWay) tileId = TILE_INDEX.oneway;
  if (p.kind === "collapsing") tileId = TILE_INDEX.collapsing;
  if (p.kind === "disappearing") tileId = TILE_INDEX.astral;

  const alpha = p.kind === "disappearing" && p.warningNow ? (Math.sin(elapsed * 28) > 0 ? 0.95 : 0.35) : 1;

  ctx.save();
  ctx.globalAlpha = alpha;
  const img = bundle.images.world_tiles;
  const sx = (tileId % 8) * 64;
  const sy = Math.floor(tileId / 8) * 64;

  // Tile horizontally across platform width
  const segW = Math.min(64, p.w);
  for (let ox = 0; ox < p.w; ox += segW) {
    const drawW = Math.min(segW, p.w - ox);
    const drawH = p.oneWay || p.kind === "collapsing" || p.kind === "disappearing" ? p.h : Math.min(64, p.h);
    ctx.drawImage(img, sx, sy, 64, 64, x + ox + shakeX, y, drawW, drawH);
    if (!p.oneWay && p.h > 64) {
      ctx.fillStyle = p.theme === "obsidian" ? "#262836" : "#61432d";
      ctx.fillRect(x + ox + shakeX, y + 56, drawW, p.h - 56);
    }
  }
  ctx.restore();
}

export function renderGame(ctx, bundle, state, alpha) {
  const { level, player, input, camera, enemies, boss, yowls, bossProjectiles, particles, popups, elapsed, settings } = state;
  const vw = camera.viewW;
  const vh = camera.viewH;
  const cam = getCameraOffset(camera);

  // 1. Sky & Parallax Layers
  const pal = level.palette;
  const skyGrad = ctx.createLinearGradient(0, 0, 0, vh);
  skyGrad.addColorStop(0, settings.highContrast ? "#0b0f19" : pal.skyTop);
  skyGrad.addColorStop(1, settings.highContrast ? "#162238" : pal.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, vw, vh);

  if (!settings.highContrast) {
    // Sun / Moon disc
    ctx.save();
    ctx.fillStyle = pal.sunColor;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(vw * 0.78 - cam.x * 0.04, 110, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Distant mountains (0.15x parallax)
    ctx.fillStyle = pal.farHill;
    ctx.beginPath();
    ctx.moveTo(0, vh);
    for (let sx = -120; sx <= vw + 160; sx += 140) {
      const worldOffset = (cam.x * 0.15) % 280;
      const px = sx - worldOffset;
      const peak = vh - 190 - Math.sin((sx + 80) * 0.015) * 48;
      ctx.lineTo(px, peak);
    }
    ctx.lineTo(vw, vh);
    ctx.closePath();
    ctx.fill();

    // Midground hills / silhouettes (0.35x parallax)
    ctx.fillStyle = pal.nearHill;
    ctx.beginPath();
    ctx.moveTo(0, vh);
    for (let sx = -100; sx <= vw + 140; sx += 100) {
      const worldOffset = (cam.x * 0.35) % 200;
      const px = sx - worldOffset;
      const peak = vh - 115 - Math.cos(sx * 0.022) * 30;
      ctx.lineTo(px, peak);
    }
    ctx.lineTo(vw, vh);
    ctx.closePath();
    ctx.fill();
  }

  // 2. Ladders
  for (const lad of level.ladders || []) {
    const lx = Math.round(lad.x - cam.x);
    const ly = Math.round(lad.y - cam.y);
    ctx.fillStyle = "#8c5b32";
    ctx.fillRect(lx + 4, ly, 6, lad.h);
    ctx.fillRect(lx + lad.w - 10, ly, 6, lad.h);
    ctx.fillStyle = "#c98b51";
    for (let ry = ly + 12; ry < ly + lad.h; ry += 22) {
      ctx.fillRect(lx + 4, ry, lad.w - 8, 5);
    }
  }

  // 3. Platforms
  for (const p of level.platforms) {
    drawTiledPlatform(ctx, bundle, p, cam.x, cam.y, elapsed);
  }

  // 4. Hazards (Spikes, Lava, Lasers, Falling Acorns)
  for (const h of level.hazards || []) {
    const hx = Math.round(h.x - cam.x);
    const hy = Math.round(h.y - cam.y);
    if (h.kind === "spikes") {
      for (let ox = 0; ox < h.w; ox += 32) {
        bundle.drawAtlasFrame(ctx, "world_tiles", TILE_INDEX.spikes, hx + ox, hy, Math.min(32, h.w - ox), h.h);
      }
    } else if (h.kind === "lava") {
      for (let ox = 0; ox < h.w; ox += 48) {
        bundle.drawAtlasFrame(ctx, "world_tiles", TILE_INDEX.lava, hx + ox, hy, Math.min(48, h.w - ox), h.h);
      }
    } else if (h.kind === "laser") {
      const period = h.period || 3.0;
      const t = ((elapsed + (h.phase || 0)) % period) / period;
      const active = t < 0.45;
      const warn = t >= 0.82;
      ctx.fillStyle = "#2b2d3c";
      ctx.fillRect(hx - 4, hy - 8, h.w + 8, 10);
      if (active) {
        ctx.fillStyle = "rgba(255, 59, 92, 0.88)";
        ctx.fillRect(hx + 2, hy, h.w - 4, h.h);
        ctx.fillStyle = "#ffd6de";
        ctx.fillRect(hx + h.w * 0.35, hy, h.w * 0.3, h.h);
      } else if (warn) {
        ctx.fillStyle = "rgba(255, 190, 60, 0.45)";
        ctx.fillRect(hx + h.w * 0.4, hy, h.w * 0.2, h.h);
      }
    } else if (h.kind === "falling_rock") {
      ctx.fillStyle = "#5c4a38";
      ctx.beginPath();
      ctx.arc(hx + h.w * 0.5, hy + h.h * 0.5, h.w * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#1e1b18";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  // 5. Tutorial Signs
  for (const s of level.signs || []) {
    const sx = Math.round(s.x - cam.x);
    const sy = Math.round(s.y - cam.y);
    bundle.drawAtlasFrame(ctx, "world_tiles", TILE_INDEX.sign, sx, sy, 44, 44);
    if (Math.abs(player.x - s.x) < 110) {
      ctx.save();
      ctx.font = "600 13px system-ui, sans-serif";
      const tw = ctx.measureText(s.text).width + 20;
      ctx.fillStyle = "rgba(18, 24, 38, 0.9)";
      ctx.beginPath();
      ctx.roundRect(sx + 22 - tw * 0.5, sy - 40, tw, 30, 8);
      ctx.fill();
      ctx.strokeStyle = "#45e0d0";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = "#f4f7fb";
      ctx.textAlign = "center";
      ctx.fillText(s.text, sx + 22, sy - 20);
      ctx.restore();
    }
  }

  // 6. Checkpoints & Goal Shrine
  for (const cp of level.checkpoints || []) {
    const cx = Math.round(cp.x - cam.x);
    const cy = Math.round(cp.y - cam.y);
    bundle.drawAtlasFrame(ctx, "world_tiles", TILE_INDEX.checkpoint, cx, cy, 48, 48, {
      filter: cp.activated ? "drop-shadow(0 0 8px #45e0d0)" : "grayscale(0.6) brightness(0.8)",
    });
  }

  if (level.goal) {
    const gx = Math.round(level.goal.x - cam.x);
    const gy = Math.round(level.goal.y - cam.y);
    bundle.drawAtlasFrame(ctx, "world_tiles", TILE_INDEX.goal, gx, gy, 72, 72);
  }

  // 7. Collectibles & Power-ups
  for (const c of level.collectibles || []) {
    if (c.collected) continue;
    const bob = Math.sin(elapsed * 4 + c.x * 0.05) * 4;
    const cx = Math.round(c.x - cam.x);
    const cy = Math.round(c.y - cam.y + bob);
    const tile = TILE_INDEX[c.kind] ?? TILE_INDEX.fish;
    bundle.drawAtlasFrame(ctx, "world_tiles", tile, cx, cy, c.w || 34, c.h || 34);
  }

  // 8. Enemies
  for (const e of enemies) {
    if (!e.alive) continue;
    const ex = Math.round(e.x - cam.x);
    const ey = Math.round(e.y - cam.y);
    let frame = 0;
    if (e.kind === "snail") frame = Math.floor((e.animTime || 0) * 6) % 4;
    else if (e.kind === "bat") frame = 4 + (Math.floor((e.animTime || 0) * 10) % 4);
    else if (e.kind === "frog") frame = 8 + (e.onGround ? 0 : 2);

    bundle.drawAtlasFrame(ctx, "enemies_atlas", frame, ex - 8, ey - 10, e.w + 16, e.h + 14, {
      flipX: e.facing > 0, // Enemy sheet faces left by default
      filter: e.hurtTimer > 0 ? "brightness(2)" : "none",
    });
  }

  // 9. Crystalline Owl Boss
  if (boss && boss.active && !boss.defeated) {
    const bx = Math.round(boss.x - cam.x);
    const by = Math.round(boss.y - cam.y);
    const poseMap = { idle: 0, swoop: 1, volley: 2, stunned: 3 };
    const frame = poseMap[boss.pose] ?? 0;

    if (boss.state === "telegraph") {
      ctx.save();
      ctx.strokeStyle = "#45e0d0";
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.45 + Math.sin(elapsed * 24) * 0.35;
      ctx.beginPath();
      ctx.arc(bx + boss.w * 0.5, by + boss.h * 0.5, boss.w * 0.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    bundle.drawAtlasFrame(ctx, "boss_owl", frame, bx - 16, by - 16, boss.w + 32, boss.h + 32, {
      flipX: boss.facing > 0,
      filter: boss.hurtTimer > 0 ? "brightness(1.9)" : "none",
    });
  }

  // 10. Boss Projectiles & Player Yowl-Wave Projectiles
  for (const bp of bossProjectiles) {
    const px = Math.round(bp.x - cam.x);
    const py = Math.round(bp.y - cam.y);
    ctx.save();
    ctx.fillStyle = "#45e0d0";
    ctx.strokeStyle = "#0f2c3a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px + 10, py);
    ctx.lineTo(px + 20, py + 10);
    ctx.lineTo(px + 10, py + 20);
    ctx.lineTo(px, py + 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  for (const yw of yowls) {
    const px = Math.round(yw.x - cam.x);
    const py = Math.round(yw.y - cam.y);
    ctx.save();
    ctx.strokeStyle = "#45e0d0";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(px + yw.w * 0.5, py + yw.h * 0.5, yw.w * 0.5, yw.vx > 0 ? -0.9 : Math.PI - 0.9, yw.vx > 0 ? 0.9 : Math.PI + 0.9);
    ctx.stroke();
    ctx.strokeStyle = "#d9fff9";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px + yw.w * 0.5, py + yw.h * 0.5, yw.w * 0.3, yw.vx > 0 ? -0.8 : Math.PI - 0.8, yw.vx > 0 ? 0.8 : Math.PI + 0.8);
    ctx.stroke();
    ctx.restore();
  }

  // 11. Player (Interpolated West Cat)
  const ix = player.prevX + (player.x - player.prevX) * alpha;
  const iy = player.prevY + (player.y - player.prevY) * alpha;
  const px = Math.round(ix - cam.x);
  const py = Math.round(iy - cam.y);

  const blinkHide = player.invulnTimer > 0 && Math.floor(elapsed * 20) % 2 === 0;
  if (!blinkHide) {
    const { frame } = resolvePlayerAnimation(player, input);
    const skin = SKINS[settings.skin] || SKINS.classic;
    const drawW = 74;
    const drawH = 74;
    const drawX = px + player.w * 0.5 - drawW * 0.5;
    const drawY = py + player.h - drawH + 4;

    if (player.shieldTimer > 0) {
      ctx.save();
      ctx.strokeStyle = "#45e0d0";
      ctx.fillStyle = "rgba(69, 224, 208, 0.16)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(px + player.w * 0.5, py + player.h * 0.5, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    bundle.drawAtlasFrame(ctx, "westcat_atlas", frame, drawX, drawY, drawW, drawH, {
      flipX: player.facing < 0,
      filter: skin.filter,
    });
  }

  // 12. Particles & Floating Popups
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
    ctx.font = "700 15px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#111622";
    ctx.fillText(pop.text, Math.round(pop.x - cam.x) + 1, Math.round(pop.y - cam.y) + 1);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, Math.round(pop.x - cam.x), Math.round(pop.y - cam.y));
    ctx.restore();
  }
}
