/**
 * Native 640x360 Pixel-Art Canvas2D Renderer:
 * - Integer-snapped coordinates + imageSmoothingEnabled = false
 * - 9-slice auto-tiling for Meadow, Bamboo, and Obsidian terrain
 * - Animated Lava (3f), Spinning Fish Treats (4f), Wildflowers, Grass Tufts, Crystals, Torii Shrine
 * - Squash-and-stretch West Cat with indexed-palette skins + Dash/Zoomies afterimages
 */

import { isPlatformSolid } from "../engine/physics.js";
import { renderBiomeBackground } from "./backgrounds.js";
import { getCameraOffset } from "./camera.js";
import { resolvePlayerAnimation } from "./entities.js";

const TILE = {
  GRASS_L: 0,
  GRASS_M: 1,
  GRASS_R: 2,
  DIRT: 3,
  BAMBOO_L: 4,
  BAMBOO_M: 5,
  BAMBOO_R: 6,
  BAMBOO_FILL: 7,
  OBS_L: 8,
  OBS_M: 9,
  OBS_R: 10,
  OBS_FILL: 11,
  ONEWAY: 12,
  COLLAPSE: 13,
  ASTRAL: 14,
  LADDER: 15,
  SPIKES: 16,
  LAVA_0: 17,
  FISH_0: 20,
  HEART: 24,
  ZOOMIES: 26,
  SHIELD: 27,
  RELIC: 28,
  CP_OFF: 29,
  CP_ON: 30,
  SIGN: 31,
  FLOWER: 32,
  TUFT: 33,
  CRYSTAL: 34,
  TORII_TL: 35,
  TORII_TR: 36,
  TORII_BL: 37,
  TORII_BR: 38,
};

function drawTile(ctx, bundle, tileId, dx, dy, alpha = 1) {
  const img = bundle.images.world_tiles;
  const sx = (tileId % 16) * 16;
  const sy = Math.floor(tileId / 16) * 16;
  ctx.save();
  if (alpha !== 1) ctx.globalAlpha = alpha;
  ctx.drawImage(img, sx, sy, 16, 16, Math.round(dx), Math.round(dy), 16, 16);
  ctx.restore();
}

function drawTiledPlatform(ctx, bundle, p, camX, camY, elapsed) {
  if (!isPlatformSolid(p)) return;
  const shakeX = p.kind === "collapsing" && p.state === "shaking" ? Math.round(Math.sin(elapsed * 55) * 2) : 0;
  const px = Math.round(p.x - camX) + shakeX;
  const py = Math.round(p.y - camY);

  if (p.oneWay || p.kind === "collapsing" || p.kind === "disappearing") {
    const tileId =
      p.kind === "collapsing" ? TILE.COLLAPSE : p.kind === "disappearing" ? TILE.ASTRAL : TILE.ONEWAY;
    const alpha = p.kind === "disappearing" && p.warningNow ? (Math.sin(elapsed * 28) > 0 ? 0.95 : 0.3) : 1;
    for (let ox = 0; ox < p.w; ox += 16) {
      drawTile(ctx, bundle, tileId, px + ox, py, alpha);
    }
    return;
  }

  const theme = p.theme || "grass";
  const topL = theme === "bamboo" ? TILE.BAMBOO_L : theme === "obsidian" ? TILE.OBS_L : TILE.GRASS_L;
  const topM = theme === "bamboo" ? TILE.BAMBOO_M : theme === "obsidian" ? TILE.OBS_M : TILE.GRASS_M;
  const topR = theme === "bamboo" ? TILE.BAMBOO_R : theme === "obsidian" ? TILE.OBS_R : TILE.GRASS_R;
  const fill = theme === "bamboo" ? TILE.BAMBOO_FILL : theme === "obsidian" ? TILE.OBS_FILL : TILE.DIRT;

  const cols = Math.ceil(p.w / 16);
  const rows = Math.ceil(p.h / 16);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tx = px + c * 16;
      const ty = py + r * 16;
      if (r === 0) {
        const tid = c === 0 ? topL : c === cols - 1 ? topR : topM;
        drawTile(ctx, bundle, tid, tx, ty);
        // Scatter wildflowers & grass tufts on meadow tops, crystals on obsidian
        if (theme === "grass" && c > 0 && c < cols - 1) {
          const hash = (Math.round(p.x / 16) + c * 7) % 11;
          if (hash === 2) drawTile(ctx, bundle, TILE.FLOWER, tx, ty - 16);
          else if (hash === 5 || hash === 9) drawTile(ctx, bundle, TILE.TUFT, tx, ty - 16);
        } else if (theme === "obsidian" && c > 0 && c < cols - 1) {
          if ((Math.round(p.x / 16) + c * 5) % 13 === 3) drawTile(ctx, bundle, TILE.CRYSTAL, tx, ty - 16);
        }
      } else {
        drawTile(ctx, bundle, fill, tx, ty);
      }
    }
  }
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

  // 1. 5-Layer Biome Parallax Background
  renderBiomeBackground(ctx, level, cam.x, elapsed, vw, vh, settings.highContrast);

  // 2. Ladders
  for (const lad of level.ladders || []) {
    const lx = Math.round(lad.x - cam.x);
    const ly = Math.round(lad.y - cam.y);
    for (let oy = 0; oy < lad.h; oy += 16) {
      drawTile(ctx, bundle, TILE.LADDER, lx, ly + oy);
    }
  }

  // 3. 9-Slice Auto-Tiled Platforms & Props
  for (const p of level.platforms) {
    drawTiledPlatform(ctx, bundle, p, cam.x, cam.y, elapsed);
  }

  // 4. Hazards
  for (const h of level.hazards || []) {
    const hx = Math.round(h.x - cam.x);
    const hy = Math.round(h.y - cam.y);
    if (h.kind === "spikes") {
      for (let ox = 0; ox < h.w; ox += 16) {
        drawTile(ctx, bundle, TILE.SPIKES, hx + ox, hy);
      }
    } else if (h.kind === "lava") {
      const lavaFrame = TILE.LAVA_0 + (Math.floor(elapsed * 5) % 3);
      for (let ox = 0; ox < h.w; ox += 16) {
        for (let oy = 0; oy < h.h; oy += 16) {
          drawTile(ctx, bundle, oy === 0 ? lavaFrame : TILE.LAVA_0, hx + ox, hy + oy);
        }
      }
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
      ctx.fillStyle = "#17141d";
      ctx.fillRect(hx, hy, h.w, h.h);
      ctx.fillStyle = "#6e5642";
      ctx.fillRect(hx + 1, hy + 1, h.w - 2, h.h - 2);
      ctx.fillStyle = "#9c7c5e";
      ctx.fillRect(hx + 2, hy + 2, Math.floor(h.w * 0.5), Math.floor(h.h * 0.4));
    }
  }

  // 5. Tutorial Signs
  for (const s of level.signs || []) {
    const sx = Math.round(s.x - cam.x);
    const sy = Math.round(s.y - cam.y);
    drawTile(ctx, bundle, TILE.SIGN, sx, sy);
    if (Math.abs(player.x - s.x) < 75) {
      ctx.save();
      ctx.font = "bold 9px monospace";
      const tw = ctx.measureText(s.text).width + 12;
      const bx = Math.max(4, Math.min(vw - tw - 4, Math.round(sx + 8 - tw * 0.5)));
      const by = Math.max(26, sy - 22);
      ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
      ctx.fillRect(bx, by, Math.round(tw), 16);
      ctx.strokeStyle = "#45e0d0";
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 0.5, by + 0.5, Math.round(tw) - 1, 15);
      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = "left";
      ctx.fillText(s.text, bx + 6, by + 11);
      ctx.restore();
    }
  }

  // 6. Checkpoints & Torii Goal Shrine
  for (const cp of level.checkpoints || []) {
    const cx = Math.round(cp.x - cam.x);
    const cy = Math.round(cp.y - cam.y);
    drawTile(ctx, bundle, cp.activated ? TILE.CP_ON : TILE.CP_OFF, cx, cy);
    if (cp.activated) {
      ctx.fillStyle = "rgba(69, 224, 208, 0.22)";
      ctx.fillRect(cx - 2, cy - 2, 20, 20);
    }
  }

  if (level.goal) {
    const gx = Math.round(level.goal.x - cam.x);
    const gy = Math.round(level.goal.y - cam.y);
    drawTile(ctx, bundle, TILE.TORII_TL, gx, gy);
    drawTile(ctx, bundle, TILE.TORII_TR, gx + 16, gy);
    drawTile(ctx, bundle, TILE.TORII_BL, gx, gy + 16);
    drawTile(ctx, bundle, TILE.TORII_BR, gx + 16, gy + 16);
  }

  // 7. Collectibles & Power-ups
  for (const c of level.collectibles || []) {
    if (c.collected) continue;
    const bob = Math.round(Math.sin(elapsed * 4.5 + c.x * 0.08) * 2);
    const cx = Math.round(c.x - cam.x);
    const cy = Math.round(c.y - cam.y + bob);
    let tid = TILE.FISH_0 + (Math.floor(elapsed * 7 + c.x * 0.05) % 4);
    if (c.kind === "heart") tid = TILE.HEART;
    else if (c.kind === "zoomies") tid = TILE.ZOOMIES;
    else if (c.kind === "shield") tid = TILE.SHIELD;
    else if (c.kind === "relic") tid = TILE.RELIC;
    drawTile(ctx, bundle, tid, cx, cy);
  }

  // 8. Enemies (32x32 pixel-art cells)
  for (const e of enemies) {
    if (!e.alive) continue;
    const ex = Math.round(e.x - cam.x);
    const ey = Math.round(e.y - cam.y);
    let frame = 0;
    if (e.kind === "snail") frame = Math.floor((e.animTime || 0) * 6) % 4;
    else if (e.kind === "bat") frame = 4 + (Math.floor((e.animTime || 0) * 10) % 4);
    else if (e.kind === "frog") frame = 8 + (e.onGround ? Math.floor((e.animTime || 0) * 2) % 2 : 2);

    bundle.drawAtlasFrame(ctx, "enemies_atlas", frame, ex - 4, ey - 6, 32, 32, {
      flipX: e.facing > 0,
      flash: e.hurtTimer > 0,
    });
  }

  // 9. Crystalline Owl Boss (96x96 pixel-art cells)
  if (boss && boss.active && !boss.defeated) {
    const bx = Math.round(boss.x - cam.x);
    const by = Math.round(boss.y - cam.y);
    const poseMap = { idle: 0, swoop: 1, volley: 2, stunned: 3 };
    const frame = poseMap[boss.pose] ?? 0;

    if (boss.state === "telegraph") {
      ctx.save();
      ctx.strokeStyle = "#45e0d0";
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.5 + Math.sin(elapsed * 24) * 0.4;
      ctx.strokeRect(bx - 4, by - 4, boss.w + 8, boss.h + 8);
      ctx.restore();
    }

    bundle.drawAtlasFrame(ctx, "boss_owl", frame, bx, by, 96, 96, {
      flipX: boss.facing > 0,
      flash: boss.hurtTimer > 0,
    });
  }

  // 10. Boss Crystal Projectiles & Player Yowl-Wave + Sonic Rings
  for (const bp of bossProjectiles) {
    const px = Math.round(bp.x - cam.x);
    const py = Math.round(bp.y - cam.y);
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

  // 11. Dash / Zoomies Afterimages + Interpolated West Cat (48x48 pixel-art)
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

  const blinkHide = player.invulnTimer > 0 && Math.floor(elapsed * 20) % 2 === 0;
  if (!blinkHide) {
    const { frame } = resolvePlayerAnimation(player, input);
    const drawX = Math.round(px + player.w * 0.5 - 24);
    const drawY = Math.round(py + player.h - 46);

    if (player.shieldTimer > 0) {
      ctx.save();
      ctx.strokeStyle = "#45e0d0";
      ctx.fillStyle = "rgba(69, 224, 208, 0.18)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(px + 14, py + 15, 22, 0, Math.PI * 2);
      ctx.fill();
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
}
