/**
 * Native 640x360 AAA Commercial Pixel-Art Renderer:
 * - Zero-seam mirrored 244px terrain strip tiling (crops 6px edge margins + mirrors odd spans)
 * - Deterministic environmental props (swaying grass, mini-lanterns, crystal clusters) & hanging vines
 * - Height-responsive raycasted ground shadow beneath West Cat + subtle run-lean tilt
 * - Pre-baked offscreen glow sprites & twinkle sparkles on collectibles
 * - 4th-plane foreground silhouette framing (1.22x parallax)
 */

import { isPlatformSolid } from "../engine/physics.js";
import { renderBiomeBackground } from "./backgrounds.js";
import { drawLocalBoss } from "./bosses.js";
import { getCameraOffset } from "./camera.js";
import { drawCompanions } from "./companions.js";
import { resolvePlayerAnimation } from "./entities.js";
import { BAY_PRINCIPALS } from "./epilogue.js";
import { drawFairyEncounters, drawFairySprite } from "./fairies.js";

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

// Zero-seam horizontal strip tiling: crops 6px outer margins and mirrors odd chunks
function drawStripSpan(ctx, bundle, stripRow, dx, dy, width, height = 32, alpha = 1) {
  const img = bundle.images.terrain_strips;
  if (!img) return;
  const sy = stripRow * 32;
  const usableW = 244;
  ctx.save();
  if (alpha !== 1) ctx.globalAlpha = alpha;
  let idx = 0;
  for (let ox = 0; ox < width; ox += usableW) {
    const segW = Math.min(usableW, width - ox);
    const drawX = Math.round(dx + ox);
    const drawY = Math.round(dy);
    if (idx % 2 === 1) {
      ctx.save();
      ctx.translate(drawX + segW, drawY);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 6, sy, segW, 32, 0, 0, segW, height);
      ctx.restore();
    } else {
      ctx.drawImage(img, 6, sy, segW, 32, drawX, drawY, segW, height);
    }
    idx += 1;
  }
  ctx.restore();
}

function drawPlatformProps(ctx, p, px, py, elapsed) {
  const theme = p.theme || "grass";
  const sway = Math.round(Math.sin(elapsed * 2.6 + p.x * 0.04));

  for (let ox = 24; ox < p.w - 24; ox += 48) {
    const hash = (Math.round(p.x) + ox * 7) % 13;
    const x = px + ox;
    if (theme === "grass" && hash < 7) {
      // Swaying pixel grass blades + occasional wildflower
      ctx.fillStyle = "#3a8f47";
      ctx.fillRect(x, py - 4, 2, 4);
      ctx.fillRect(x + 4, py - 5, 2, 5);
      ctx.fillStyle = "#7fe06c";
      ctx.fillRect(x + sway, py - 6, 2, 2);
      if (hash === 2) {
        ctx.fillStyle = "#ffe047";
        ctx.fillRect(x + 3, py - 7, 3, 3);
      }
    } else if (theme === "bamboo" && hash === 4) {
      // Warm bamboo bridge post lantern
      ctx.fillStyle = "#4a2e1b";
      ctx.fillRect(x, py - 10, 2, 10);
      ctx.fillStyle = "#ffbe4f";
      ctx.fillRect(x - 2, py - 14, 6, 5);
      drawGlow(ctx, x + 1, py - 12, 14, "amber", "rgba(255, 195, 80, 0.25)");
    } else if (theme === "obsidian" && hash === 3) {
      // Glowing cyan crystal spire cluster
      ctx.fillStyle = "#167580";
      ctx.fillRect(x, py - 6, 4, 6);
      ctx.fillStyle = "#45e0d0";
      ctx.fillRect(x + 1, py - 9, 2, 7);
      ctx.fillStyle = "#d9fff9";
      ctx.fillRect(x + 1, py - 9, 1, 3);
    }
  }
}

function drawTiledPlatform(ctx, bundle, p, camX, camY, elapsed) {
  const px = Math.round(p.x - camX);
  const py = Math.round(p.y - camY);
  if (p.requiresReveal && !p.revealed) {
    // Faint dormant astral outline until the Resonator is awakened
    ctx.save();
    ctx.strokeStyle = "rgba(69, 224, 208, 0.28)";
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(px + 1, py + 1, p.w - 2, p.h - 2);
    ctx.restore();
    return;
  }
  if (!isPlatformSolid(p)) return;
  const shakeX = p.kind === "collapsing" && p.state === "shaking" ? Math.round(Math.sin(elapsed * 55) * 2) : 0;
  const sx = px + shakeX;

  if (p.oneWay || p.kind === "collapsing" || p.kind === "disappearing") {
    const stripId =
      p.kind === "collapsing" ? STRIP.COLLAPSE : p.kind === "disappearing" ? STRIP.ASTRAL : STRIP.WOOD;
    const alpha = p.kind === "disappearing" && p.warningNow ? (Math.sin(elapsed * 28) > 0 ? 0.95 : 0.3) : 1;

    // Subtle shadow under floating platform
    ctx.fillStyle = "rgba(8, 12, 24, 0.35)";
    ctx.fillRect(sx + 2, py + p.h, p.w - 4, 3);
    drawStripSpan(ctx, bundle, stripId, sx, py - 4, p.w, 24, alpha);

    if (p.oneWay && p.w >= 80) {
      ctx.fillStyle = "#2d5e36";
      const v1 = sx + 18;
      const v2 = sx + p.w - 22;
      const sway = Math.round(Math.sin(elapsed * 2.2 + p.x * 0.05));
      ctx.fillRect(v1, py + p.h, 2, 10);
      ctx.fillRect(v1 + sway, py + p.h + 10, 2, 6);
      ctx.fillRect(v2, py + p.h, 2, 12);
    }

    if (p.kind === "disappearing" || p.requiresReveal) {
      drawGlow(ctx, sx + p.w * 0.5, py + 8, Math.min(54, p.w * 0.55), "teal", "rgba(69, 224, 208, 0.25)");
    }
    return;
  }

  const theme = p.theme || "grass";
  const topStrip = theme === "bamboo" ? STRIP.BAMBOO : theme === "obsidian" ? STRIP.OBSIDIAN : STRIP.GRASS;
  const fillStrip = theme === "obsidian" ? STRIP.OBSIDIAN : STRIP.ROCK;

  ctx.fillStyle = theme === "obsidian" ? "#1c1e2e" : "#3a281d";
  ctx.fillRect(sx, py + 6, p.w, p.h - 6);

  for (let ry = 32; ry < p.h; ry += 32) {
    drawStripSpan(ctx, bundle, fillStrip, sx, py + ry, p.w, Math.min(32, p.h - ry));
  }
  drawStripSpan(ctx, bundle, topStrip, sx, py - 6, p.w, 38);

  // Crisp 2px dark beveled cliff edges
  ctx.fillStyle = "rgba(12, 14, 22, 0.65)";
  ctx.fillRect(sx, py, 2, p.h);
  ctx.fillRect(sx + p.w - 2, py, 2, p.h);

  drawPlatformProps(ctx, p, sx, py, elapsed);
}

function findGroundYBelow(player, platforms) {
  const cx = player.x + player.w * 0.5;
  const feet = player.y + player.h;
  let best = null;
  for (const p of platforms) {
    if (!isPlatformSolid(p)) continue;
    if (cx >= p.x && cx <= p.x + p.w && p.y >= feet - 4) {
      if (best === null || p.y < best) best = p.y;
    }
  }
  return best;
}

function drawDuncanLandmarks(ctx, landmarks, camX, camY) {
  for (const lm of landmarks || []) {
    const lx = Math.round(lm.x - camX);
    const ly = Math.round(lm.y - camY);
    if (lx + 160 < 0 || lx > 720) continue;

    if (lm.kind === "footprints") {
      continue; // Drawn on top of sidewalks after platforms
    } else if (lm.kind === "ccc_plaza") {
      // Cowichan Community Centre (2687 James St) + dated 1986-2024 historic plaque (stick removed Aug 2024)
      ctx.fillStyle = "#2b3648";
      ctx.fillRect(lx, ly, 84, 52);
      ctx.fillStyle = "#475569";
      ctx.fillRect(lx + 4, ly + 4, 76, 44);
      ctx.fillStyle = "#93c5fd";
      ctx.fillRect(lx + 10, ly + 10, 26, 16);
      ctx.fillRect(lx + 48, ly + 10, 26, 16);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(lx + 26, ly + 32, 32, 16);
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(lx + 6, ly + 36, 14, 12); // Historic 1986-2024 plaque
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(lx + 8, ly + 39, 10, 2);
    } else if (lm.kind === "caboose") {
      // Restored 1917 E&N Rail Caboose at Charles Hoey VC Memorial Park
      ctx.fillStyle = "#7f1d1d";
      ctx.fillRect(lx, ly + 10, 56, 26);
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(lx + 2, ly + 12, 52, 20);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(lx - 2, ly + 6, 60, 5);
      ctx.fillRect(lx + 16, ly, 24, 7); // Cupola
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(lx + 10, ly + 16, 8, 8);
      ctx.fillRect(lx + 38, ly + 16, 8, 8);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(lx + 8, ly + 36, 8, 6);
      ctx.fillRect(lx + 40, ly + 36, 8, 6);
    } else if (lm.kind === "cenotaph_silhouette") {
      // Non-interactive civic Remembrance Day Cenotaph silhouette
      ctx.fillStyle = "#475569";
      ctx.fillRect(lx + 6, ly + 38, 20, 10);
      ctx.fillStyle = "#64748b";
      ctx.fillRect(lx + 10, ly + 10, 12, 28);
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(lx + 13, ly + 2, 6, 8);
    } else if (lm.kind === "trestle_bents") {
      // Kinsol Trestle Douglas-fir timber support bents (background depth)
      ctx.fillStyle = "#3f2818";
      ctx.fillRect(lx + 4, ly, 6, 88);
      ctx.fillRect(lx + 28, ly, 6, 88);
      ctx.fillStyle = "#5c3b24";
      ctx.fillRect(lx + 2, ly + 24, 34, 4);
      ctx.fillRect(lx + 2, ly + 56, 34, 4);
    } else if (lm.kind === "marsh_sign" || lm.kind === "trailhead_board") {
      // Trailhead / interpretive kiosk board
      ctx.fillStyle = "#4a2e1b";
      ctx.fillRect(lx + 4, ly + 14, 3, 22);
      ctx.fillRect(lx + 25, ly + 14, 3, 22);
      ctx.fillStyle = "#d6b88d";
      ctx.fillRect(lx, ly, 32, 18);
      ctx.fillStyle = "#2d5e36";
      ctx.fillRect(lx + 3, ly + 3, 26, 4);
      ctx.fillStyle = "#334155";
      ctx.fillRect(lx + 3, ly + 9, 20, 2);
      ctx.fillRect(lx + 3, ly + 13, 14, 2);
    } else if (lm.kind === "city_square") {
      // Non-interactive Kenneth St / Duncan City Square clock-arch silhouette
      ctx.fillStyle = "#334155";
      ctx.fillRect(lx, ly + 12, 48, 52);
      ctx.fillStyle = "#475569";
      ctx.fillRect(lx + 6, ly + 18, 36, 46);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(lx + 14, ly + 34, 20, 30);
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(lx + 18, ly + 20, 12, 10);
    } else if (lm.kind === "totem_marker") {
      // Strictly non-interactive cultural orientation silhouette (never an obstacle/target)
      ctx.fillStyle = "#3e2d23";
      ctx.fillRect(lx + 4, ly, 12, 64);
      ctx.fillStyle = "#6e4e3a";
      ctx.fillRect(lx + 6, ly + 4, 8, 56);
      ctx.fillStyle = "#c96f4a";
      ctx.fillRect(lx, ly + 14, 20, 4);
      ctx.fillStyle = "#45a09a";
      ctx.fillRect(lx + 7, ly + 28, 6, 4);
    } else if (lm.kind === "station_clock") {
      // E&N Train Station / Cowichan Valley Museum
      ctx.fillStyle = "#5c3329";
      ctx.fillRect(lx, ly + 18, 52, 46);
      ctx.fillStyle = "#8a4b38";
      ctx.fillRect(lx + 4, ly + 22, 44, 38);
      ctx.fillStyle = "#2c3345";
      ctx.fillRect(lx + 14, ly, 24, 22);
      ctx.fillStyle = "#fff3c4";
      ctx.fillRect(lx + 21, ly + 6, 10, 10);
      ctx.fillStyle = "#17141d";
      ctx.fillRect(lx + 25, ly + 8, 2, 4);
      ctx.fillRect(lx + 25, ly + 11, 4, 1);
    } else if (lm.kind === "garage_cafe") {
      // Duncan Garage Cafe & Bakery awning
      ctx.fillStyle = "#3a4554";
      ctx.fillRect(lx, ly, 68, 44);
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#e05a47" : "#f6efe2";
        ctx.fillRect(lx - 2 + i * 12, ly + 10, 12, 8);
      }
      ctx.fillStyle = "#ffe8a3";
      ctx.fillRect(lx + 8, ly + 24, 20, 14);
      ctx.fillRect(lx + 38, ly + 24, 20, 14);
    } else if (lm.kind === "east_gate") {
      ctx.fillStyle = "#262c3d";
      ctx.fillRect(lx, ly, 8, 48);
      ctx.fillRect(lx + 40, ly, 8, 48);
      ctx.fillStyle = "#45e0d0";
      ctx.fillRect(lx - 2, ly - 6, 52, 6);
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
    bossLances,
    windState,
    particles,
    rings,
    afterimages,
    popups,
    elapsed,
    settings,
    lowQuality,
  } = state;

  const vw = camera.viewW;
  const vh = camera.viewH;
  const cam = getCameraOffset(camera);

  // 1. 3-Plane Studio Pixel-Art Panorama + Cached Mist + Adaptive Weather
  renderBiomeBackground(
    ctx,
    bundle,
    level,
    cam.x,
    elapsed,
    vw,
    vh,
    settings.highContrast,
    lowQuality,
    level.tint || null,
    Boolean(state.revealed)
  );

  // 2. Duncan BC Real-World Landmarks & Ladders
  drawDuncanLandmarks(ctx, level.landmarks, cam.x, cam.y);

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

  // 3. Zero-Seam Terrain Strips & Environmental Props + Sidewalk Yellow Footprints
  for (const p of level.platforms) {
    drawTiledPlatform(ctx, bundle, p, cam.x, cam.y, elapsed);
  }
  for (const lm of level.landmarks || []) {
    if (lm.kind !== "footprints") continue;
    const lx = Math.round(lm.x - cam.x);
    const ly = Math.round(lm.y - cam.y);
    ctx.fillStyle = "#ffd447";
    for (let i = 0; i < (lm.count || 6); i++) {
      ctx.fillRect(lx + i * 16, ly - 2, 6, 3);
      ctx.fillRect(lx + i * 16 + 8, ly + 1, 6, 3);
    }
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
    } else if (h.kind === "river_water") {
      const wave = Math.round(Math.sin(elapsed * 3.5) * 1.5);
      ctx.fillStyle = "#0e4d6e";
      ctx.fillRect(hx, hy + wave, h.w, h.h);
      ctx.fillStyle = "#2288b5";
      ctx.fillRect(hx, hy + wave, h.w, 6);
      ctx.fillStyle = "#7dd3fc";
      for (let rx = 6; rx < h.w - 10; rx += 20) {
        ctx.fillRect(hx + rx, hy + wave + 2, 8, 2);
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
      drawStripSpan(ctx, bundle, STRIP.ROCK, hx, hy, h.w, h.h);
      if (!h.triggered && Math.abs(state.player.x - h.x) < 115) {
        // Muted-audio falling shale telegraph pips
        ctx.fillStyle = "rgba(255, 224, 71, 0.75)";
        const pipY = hy + h.h + 4 + (Math.floor(elapsed * 8) % 6);
        ctx.fillRect(hx + 6, pipY, 3, 3);
      }
    } else if (h.kind === "bus") {
      // Muted-audio curb approach warning when bus enters from the left
      if (h.x < h.minX + 75) {
        ctx.fillStyle = Math.sin(elapsed * 16) > 0 ? "#fde047" : "#f97316";
        ctx.fillRect(Math.round(h.maxX - cam.x) - 18, hy + 10, 10, 4);
      }
      // Cowichan Valley Transit Bus (Downtown Duncan lane hazard)
      ctx.fillStyle = "#17141d";
      ctx.fillRect(hx, hy, h.w, h.h - 4);
      ctx.fillStyle = "#2d7dd2";
      ctx.fillRect(hx + 2, hy + 2, h.w - 4, h.h - 10);
      ctx.fillStyle = "#e8f6ff";
      ctx.fillRect(hx + 2, hy + 10, h.w - 4, 4);
      // Windows
      ctx.fillStyle = "#9be7ff";
      for (let wx = 6; wx < h.w - 14; wx += 14) {
        ctx.fillRect(hx + wx, hy + 4, 10, 5);
      }
      // Headlight glow
      const headX = (h.vx || 1) >= 0 ? hx + h.w : hx;
      drawGlow(ctx, headX, hy + h.h - 10, 16, "amber", "rgba(255, 224, 100, 0.5)");
      // Wheels
      ctx.fillStyle = "#11131a";
      ctx.fillRect(hx + 10, hy + h.h - 6, 8, 6);
      ctx.fillRect(hx + h.w - 18, hy + h.h - 6, 8, 6);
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

  if (level.resonator) {
    const rx = Math.round(level.resonator.x - cam.x);
    const ry = Math.round(level.resonator.y - cam.y);
    const active = Boolean(level.resonator.activated);
    ctx.fillStyle = "#1c2233";
    ctx.fillRect(rx + 4, ry + 8, 24, 40);
    ctx.fillStyle = active ? "#45e0d0" : "#5a738e";
    ctx.fillRect(rx + 10, ry, 12, 24);
    ctx.fillStyle = active ? "#d9fff9" : "#9fb8cc";
    ctx.fillRect(rx + 14, ry + 4, 4, 14);
    if (active) {
      drawGlow(ctx, rx + 16, ry + 14, 42, "teal", "rgba(69, 224, 208, 0.55)");
    } else {
      drawGlow(ctx, rx + 16, ry + 14, 22, "teal", "rgba(69, 224, 208, 0.22)");
    }
  }

  if (level.goal) {
    const gx = Math.round(level.goal.x - cam.x);
    const gy = Math.round(level.goal.y - cam.y);
    drawTile(ctx, bundle, TILE.TORII, gx - 8, gy - 16, 48, 48);
    drawGlow(ctx, gx + 16, gy + 8, 32, "amber", "rgba(255, 210, 90, 0.25)");
  }

  // 7. Collectibles & Twinkling Sparkle Glints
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

    // Periodic crisp pixel `+` glint
    if (Math.sin(elapsed * 6 + c.x * 0.13) > 0.72) {
      const gx = cx + 14;
      const gy = cy + 1;
      ctx.fillStyle = "#fffbe0";
      ctx.fillRect(gx - 1, gy, 3, 1);
      ctx.fillRect(gx, gy - 1, 1, 3);
    }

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

  // 9. Bosses (Crystalline Owl or Local Otter / Squirrel)
  if (boss && boss.active && !boss.defeated) {
    if (boss.kind === "otter" || boss.kind === "squirrel") {
      drawLocalBoss(ctx, bundle, boss, state.bossClouds || [], state.syrupDrips || [], cam.x, cam.y, elapsed);
    } else {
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
  }

  // L1 Office Props (spilled glass, empty chair, employees) & L2 GET SMUDGED wall decal
  for (const prop of level.props || []) {
    const px = Math.round(prop.x - cam.x);
    const py = Math.round(prop.y - cam.y);
    if (prop.kind === "spilled_glass") {
      ctx.fillStyle = "#7dd3fc";
      ctx.fillRect(px - 10, py + 8, 28, 4); // Spilled water puddle
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(px, py + 2, 12, 7); // Tipped glass
    } else if (prop.kind === "empty_chair") {
      ctx.fillStyle = "#3f2c1f";
      ctx.fillRect(px, py - 14, 30, 32);
    } else if (prop.kind === "office_employees" && bundle?.images?.cast_atlas) {
      for (let i = 0; i < 4; i++) {
        bundle.drawAtlasFrame(ctx, "cast_atlas", i, px - 40 + i * 34, py - 42, 44, 44, {});
      }
    }
  }

  if (level.levelId === "downtown" && state.saveRef?.progress?.campaign?.graffitiTagged) {
    const gx = Math.round(1220 - cam.x);
    const gy = Math.round(216 - cam.y);
    if (gx > -140 && gx < vw + 40) {
      ctx.fillStyle = "rgba(30, 41, 59, 0.85)";
      ctx.fillRect(gx, gy, 118, 36);
      ctx.fillStyle = "#f472b6";
      ctx.font = "bold 11px monospace";
      ctx.textAlign = "center";
      ctx.fillText("GET SMUDGED", gx + 59, gy + 22);
    }
  }

  // L4 Distant Owl perched only AFTER Squirrel is defeated
  if (level.revealDistantOwlOnClear && boss?.defeated) {
    const ox = Math.round(840 - cam.x);
    const oy = Math.round(74 - cam.y);
    bundle.drawAtlasFrame(ctx, "boss_owl", 0, ox, oy, 48, 48, { alpha: 0.72 });
  }

  // L7 Cowichan Bay Principal Cast
  if (level.levelId === "epilogue") {
    const seen = new Set(state.saveRef?.progress?.campaign?.bayPrincipalsSeen || []);
    for (const npc of BAY_PRINCIPALS) {
      const nx = Math.round(npc.x - cam.x);
      const ny = Math.round(npc.y - cam.y);
      if (nx < -64 || nx > vw + 64) continue;
      if (npc.isFairy) {
        drawFairySprite(ctx, nx, ny + 44, "hover", elapsed);
      } else if (bundle?.images?.cast_atlas) {
        bundle.drawAtlasFrame(ctx, "cast_atlas", npc.spriteFrame ?? 5, nx - 24, ny - 4, 48, 48, {});
        if (npc.hasBoxAndTimbit) {
          bundle.drawAtlasFrame(ctx, "cast_atlas", 6, nx + 24, ny + 12, 36, 36, {});
          bundle.drawAtlasFrame(ctx, "cast_atlas", 4, nx + 56, ny + 2, 42, 42, { alpha: 0.68 });
        }
      }
      ctx.fillStyle = seen.has(npc.id) ? "#4ade80" : "#fde047";
      ctx.fillRect(nx - 3, ny - 14, 6, 4);
    }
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

  // Boss Feather Lance Ground Strikes (telegraph beam -> strike)
  for (const lance of bossLances || []) {
    const lx = Math.round(lance.x - cam.x);
    if (lance.phase === "warn") {
      ctx.fillStyle = `rgba(69, 224, 208, ${(0.25 + Math.sin(elapsed * 26) * 0.15).toFixed(2)})`;
      ctx.fillRect(lx, 0, lance.w, 304);
      ctx.fillStyle = "#45e0d0";
      ctx.fillRect(lx + Math.floor(lance.w * 0.5) - 1, 0, 2, 304);
    } else {
      ctx.fillStyle = "#d9fff9";
      ctx.fillRect(lx + 2, 0, lance.w - 4, 304);
      drawGlow(ctx, lx + lance.w * 0.5, 290, 24, "teal", "rgba(69, 224, 208, 0.55)");
    }
  }

  // Valley Crosswind Gust Streaks (Kinsol Trestle)
  if (windState && windState.active) {
    ctx.fillStyle = "rgba(220, 248, 255, 0.45)";
    for (let i = 0; i < 10; i++) {
      const wx = Math.round(((i * 79 + elapsed * 260 * windState.dir) % vw + vw) % vw);
      const wy = 48 + ((i * 31) % 230);
      ctx.fillRect(wx, wy, 22, 2);
    }
  }

  // 11. Height-Responsive Ground Shadow + Afterimages + West Cat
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

  const groundY = findGroundYBelow(player, level.platforms);
  if (groundY !== null) {
    const dist = Math.max(0, groundY - (iy + player.h));
    const ratio = Math.max(0, 1 - dist / 140);
    if (ratio > 0.08) {
      ctx.save();
      ctx.fillStyle = `rgba(8, 12, 24, ${(0.42 * ratio).toFixed(2)})`;
      const sw = Math.round((player.w - 4) * (0.45 + 0.55 * ratio));
      ctx.fillRect(Math.round(px + player.w * 0.5 - sw * 0.5), Math.round(groundY - cam.y - 2), sw, 3);
      ctx.restore();
    }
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

    const lean = player.onGround ? player.vx * 0.0004 : 0;
    bundle.drawAtlasFrame(ctx, "westcat_atlas", frame, drawX, drawY, 48, 48, {
      flipX: player.facing < 0,
      skinId: settings.skin || "classic",
      scaleX: player.scaleX,
      scaleY: player.scaleY,
      rotation: lean,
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

  drawCompanions(ctx, state, cam.x, cam.y);
  drawFairyEncounters(ctx, state, state.saveRef, cam.x, cam.y);

  // 13. 4th-Plane Foreground Silhouette Tufts (1.22x parallax)
  ctx.fillStyle = "rgba(8, 12, 20, 0.55)";
  const fgOff = Math.round(cam.x * 1.22) % 180;
  for (let x = -180; x < vw + 180; x += 180) {
    const fx = x - fgOff;
    ctx.fillRect(fx, vh - 8, 18, 8);
    ctx.fillRect(fx + 4, vh - 13, 6, 5);
  }

  // 14. Tutorial Sign Tooltips (above player & foreground)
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

  // Visual Wind-Gust Gauge (accessible equivalent for crosswind audio/timing)
  if (level.windGusts) {
    const wg = level.windGusts;
    const cycle = elapsed % wg.period;
    const activeStart = wg.period * wg.activeRatio;
    const warning = !windState?.active && wg.period - cycle <= 1.0;
    ctx.save();
    ctx.fillStyle = "rgba(11, 16, 32, 0.86)";
    ctx.fillRect(vw * 0.5 - 62, 36, 124, 16);
    ctx.strokeStyle = windState?.active ? "#45e0d0" : warning ? "#fde047" : "#64748b";
    ctx.strokeRect(vw * 0.5 - 61.5, 36.5, 123, 15);
    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = windState?.active ? "#7ef5e8" : warning ? "#fde047" : "#cbd5e1";
    const nextDir = Math.floor(elapsed / wg.period + (warning ? 1 : 0)) % 2 === 0 ? "EAST >>>" : "<<< WEST";
    const curDir = windState?.dir > 0 ? "EAST >>>" : "<<< WEST";
    const label = windState?.active ? `GUST ${curDir}` : warning ? `SOON ${nextDir}` : "WIND CALM";
    ctx.fillText(label, vw * 0.5, 47);
    ctx.restore();
  }

  // 15. Subtle Stage Fade-In Curtain (first 0.4s)
  if (elapsed < 0.4) {
    ctx.fillStyle = `rgba(8, 12, 24, ${(1 - elapsed / 0.4).toFixed(2)})`;
    ctx.fillRect(0, 0, vw, vh);
  }
}
