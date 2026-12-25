/**
 * Native 640x360 AAA Commercial Pixel-Art Renderer:
 * - Zero-seam mirrored 244px terrain strip tiling (crops 6px edge margins + mirrors odd spans)
 * - Deterministic environmental props (swaying grass, mini-lanterns, crystal clusters) & hanging vines
 * - Height-responsive raycasted ground shadow beneath West Cat + subtle run-lean tilt
 * - Pre-baked offscreen glow sprites & twinkle sparkles on collectibles
 * - 4th-plane foreground silhouette framing (1.22x parallax)
 */

import { drawButton, pieces } from "../ui/hands.js";
import { LOOK, inkedWords, named, plate } from "./lettering.js";
import { drawShop } from "./toys.js";
import { drawPeek, drawPosters, drawStrays } from "./strays.js";
import { drawYarn } from "./yarn.js";
import { bedPose, drawBed, drawBedFront } from "./yarn_bed.js";
import { drawKeepsakes } from "./last_call.js";
import { drawVended } from "./weaselvends.js";
import { drawPostcard } from "./postcard.js";
import { drawLitter, drawWild, drawWindows } from "./wildlife.js";
import { drawExtras, drawRiverParty } from "./extras.js";
import { airAt, drawAir, drawCloudShadows, drawSkies, drawStreetLamps } from "./day.js";
import { drawPassers, drawStreet, drawTraffic } from "./street_life.js";
import { drawDuck, drawFlow, drawHead, drawUnder, drawWorn, entryShift, giveOf } from "./antics.js";
import { drawBayHours } from "./showstopper_art.js";
import { drawCrystals } from "./wonder_art.js";
import { inked } from "./ink.js";
import { drawBeetle, drawGulls } from "./small_animals.js";
import { drawMemos, drawSightings } from "./story.js";
import { isGoalOpen } from "./goal.js";
import { isPlatformSolid } from "../engine/physics.js";
import { renderBiomeBackground, renderBiomeFront } from "./backgrounds.js";
import { helpAt, sincePicture } from "./between.js";
import { drawEffects } from "./effects.js";
import { softness } from "./director.js";
import { drawFog } from "./fog.js";
import { recolour } from "../engine/tint.js";
import { closeScenery, litLamps, drawBeams, drawMood, inBeam, longShadow, openScenery, rememberSky, setHour } from "./stage_light.js";
import { pulse, sway as nod } from "./sway.js";
import { bend, setWind } from "./wind.js";
import { drawFeelOverlay, drawNap, drawPrints, drawPuffs, grassLean, isNapping, platformDip, sagOf } from "./feel.js";
import { drawCrew } from "./crew.js";
import { drawGround, drawLedge, isGreen } from "./ground.js";
import { drawHome, drawLocalBoss, drawOwl, drawScars } from "./boss_draw.js";
import { drawStruck } from "./struck.js";
import { drawSheet } from "./sheets.js";
import { getCameraOffset, wideCorner, looksUp } from "./camera.js";
import { drawCast, hasCast, headOf } from "./cast.js";
import { footY, standX } from "./placement.js";
import { roomAt } from "./score.js";
import { contactShadow, drawCompanions } from "./companions.js";
import { LIGHTS, besideLamp, darkAt, drawBreath, drawLamps, drawQuiet, drawWash, setLight, forgetLight } from "./light.js";
import { drawHangs } from "./hang.js";
import { drawSecret } from "./secrets.js";
import { drawNear } from "./near.js";
import { drawGloom, drawPuddles, drawRain } from "./weather.js";
import { drawBelow, drawCatInWater, drawFlags, drawHazards, drawLoose, drawMarks, drawPaper, drawProps, drawWater, drawWind, lookInWater, owlTarget, viewDressing } from "./dressing.js";
import { drawGiants, drawHarbour, viewPieces } from "./set_pieces.js";
import { catOnWetRoad, drawHaze, wetRoad } from "./finish.js";
import { drawExit, drawLadder, drawPickup, drawPiece, standArt } from "./pieces.js";
import { prepareRocks } from "./rock.js";
import { sceneIdFor } from "./scenery.js";
import { resolvePlayerAnimation } from "./entities.js";
import { BAY_PRINCIPALS } from "./epilogue.js";
import { drawFeather } from "./feather.js";
import { drawCrash } from "./owl_crash.js";
import { drawSetDown } from "./set_down.js";
import { drawNeighbours, drawVistas } from "./neighbours.js";
import { drawRainbow } from "./rainbow.js";
import { drawCompany, drawFireworks, drawLove, drawPier, joined } from "./pier.js";
import { drawTownsperson } from "./townsfolk.js";
import { drawFairyEncounters, drawFairySprite } from "./fairies.js";
import {
  renderSparkFairyOverlays,
  renderSparkOverlayHudProps,
  renderSparkOwlProjectiles,
} from "./spark_layers.js";

const TILE = {
  SPIKES: 7,
  FISH: 9,
  HEART: 10,
  ZOOMIES: 11,
  SHIELD: 12,
  RELIC: 13,
  LANTERN: 14,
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

function drawTile(ctx, bundle, tileId, dx, dy, dw = 32, dh = 32, alpha = 1) {
  const img = bundle.images.world_tiles;
  const sx = (tileId % 4) * 32;
  const sy = Math.floor(tileId / 4) * 32;
  ctx.save();
  if (alpha !== 1) ctx.globalAlpha = alpha;
  ctx.drawImage(img, sx, sy, 32, 32, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
  ctx.restore();
}

let unlit = null;
/** The lantern before he gets there. Made once: the Mac app ignores canvas filters, so there it used to look lit already. */
function unlitLantern(img) {
  if (unlit) return unlit;
  const c = Object.assign(document.createElement("canvas"), { width: 32, height: 32 });
  c.getContext("2d").drawImage(img, (TILE.LANTERN % 4) * 32, Math.floor(TILE.LANTERN / 4) * 32, 32, 32, 0, 0, 32, 32);
  return (unlit = recolour(c, "saturate(0.2) brightness(0.62)"));
}
/** It catches: a hop, the colour coming up, and a warm breath of light that settles. */
function drawLantern(ctx, bundle, cp, cx, cy, calm) {
  cp.lit = cp.activated ? (cp.lit ?? 9) + sincePicture() : 0;
  const u = calm ? Number(cp.activated) : Math.min(1, cp.lit / 0.45);
  const hop = u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0;
  const w = Math.round(28 - hop * 4);
  const h = Math.round(30 + hop * 7);
  const at = [cx + 8 - Math.round(w / 2), cy + 31 - h, w, h];
  if (u < 1) ctx.drawImage(unlitLantern(bundle.images.world_tiles), 0, 0, 32, 32, ...at);
  if (!u) return;
  drawTile(ctx, bundle, TILE.LANTERN, ...at, u);
  drawGlow(ctx, cx + 8, cy + 14, (25 + pulse() * 4) * u + hop * 26, "teal", "rgba(69, 224, 208, 0.45)");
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

function drawPlatformProps(ctx, p, px, py, elapsed, player, feel) {
  const theme = p.theme || "grass";
  const sway = nod(p.x * 0.006) * 1.2;

  for (let ox = 24; ox < p.w - 24; ox += 48) {
    const hash = (Math.round(p.x) + ox * 7) % 13;
    const x = px + ox;
    const lean = (player ? grassLean(p.x + ox, p.y, player, feel) : 0) + Math.round(sway + bend(p.x + ox) * 3.4);
    if (theme === "grass" && hash < 7) {
      // Swaying pixel grass blades + occasional wildflower
      ctx.fillStyle = "#3a8f47";
      ctx.fillRect(x + (lean >> 1), py - 4, 2, 4);
      ctx.fillRect(x + 4 + (lean >> 1), py - 5, 2, 5);
      ctx.fillStyle = "#7fe06c";
      ctx.fillRect(x + lean, py - 6 + Math.min(3, Math.abs(lean)), 2, 2);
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

/** How much world the picture shows right now. */
let seenW = 640;
let seenH = 360;

/** What somebody standing here makes of him just now. */
function feltBy({ player, feel }, x) {
  const d = Math.abs(player.x + player.w / 2 - x);
  if (d < 110 && (player.dashTimer > 0 || (feel?.landed && feel.landed.t < 0.7 && feel.landed.force > 0.3))) return "gasp";
  return d < 120 && feel?.still > 0.6 ? "aww" : "";
}

let aside = null;
/** Everything solid is painted once where nobody can see, while the screen is still closed. Then nothing has to be made as he runs up to it. */
function warmUp(bundle, state) {
  if (!aside) {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    aside = c.getContext("2d");
  }
  for (const p of state.level.platforms) if (!p.oneWay) drawTiledPlatform(aside, bundle, { ...p, prevX: undefined, prevY: undefined }, p.x, p.y - 200, 1, state, null);
  for (const p of state.level.props || []) if (p.img && p.h && !p.kind && !p.draw) standArt(aside, bundle.images[p.img], 0, 0, p.h, { w: p.w });
}

function drawTiledPlatform(ctx, bundle, p, camX, camY, alpha, state, target) {
  const { elapsed, player, feel, level } = state;
  const revealed = Boolean(state.revealed);
  const between = (now, before) => (before === undefined ? now : before + (now - before) * alpha);
  const px = Math.round((p.recycled ? p.x : between(p.x, p.prevX)) - camX) + giveOf(state, p);
  let py = Math.round(between(p.y, p.recycled ? undefined : p.prevY) - camY) + sagOf(feel, p);
  if (px > seenW + 80 || px + p.w < -80 || py > seenH + 60) return;
  if (p.requiresReveal && !p.revealed) {
    // Faint dormant astral outline until the Resonator is awakened
    ctx.save();
    ctx.strokeStyle = "rgba(69, 224, 208, 0.28)";
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(px + 1, py + 1, p.w - 2, p.h - 2);
    ctx.restore();
    return;
  }
  // The stone's bridge arrives a step at a time, the nearest first.
  if (p.requiresReveal && !state.settings?.reducedMotion && level.swellT < 3) {
    const u = Math.max(0, Math.min(1, (level.swellT - 0.35 - Math.abs(p.x + p.w / 2 - level.resonator.x) / 520) / 0.45));
    if (!u) return;
    if (u < 1) {
      const big = 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
      ctx.save();
      ctx.globalAlpha *= Math.min(1, u * 1.6);
      ctx.translate(px + p.w / 2, py + (1 - u) * 26);
      ctx.scale(big, big);
      ctx.translate(-px - p.w / 2, -py);
      drawPiece(ctx, bundle.images, state, p, px, py, elapsed, seenH, false);
      ctx.restore();
      return;
    }
  }
  if (drawPiece(ctx, bundle.images, state, p, px, py, elapsed, seenH, p === target)) return;
  if (!isPlatformSolid(p)) return;
  if (p.oneWay) py += platformDip(feel, p);
  const shakeX = p.kind === "collapsing" && p.state === "shaking" ? Math.round(Math.sin(elapsed * 55) * 2) : 0;
  const sx = px + shakeX;

  if (p.oneWay && drawLedge(ctx, level, revealed, p, sx, py)) return;
  if (p.oneWay || p.kind === "collapsing" || p.kind === "disappearing") {
    const stripId =
      p.kind === "collapsing" ? STRIP.COLLAPSE : p.kind === "disappearing" ? STRIP.ASTRAL : STRIP.WOOD;
    const alpha = p.kind === "disappearing" && p.warningNow ? (Math.sin(elapsed * 28) > 0 ? 0.95 : 0.3) : 1;

    // Subtle shadow under floating platform
    ctx.fillStyle = "rgba(8, 12, 24, 0.35)";
    ctx.fillRect(sx + 2, py + p.h, p.w - 4, 3);
    drawStripSpan(ctx, bundle, stripId, sx, py - 4, p.w, 24, alpha);

    if (p.oneWay && p.w >= 80 && isGreen(level, revealed)) {
      ctx.fillStyle = "#2d5e36";
      const v1 = sx + 18;
      const v2 = sx + p.w - 22;
      const sway = Math.round(nod(p.x * 0.008) * 1.4 + bend(p.x) * 3);
      ctx.fillRect(v1, py + p.h, 2, 10);
      ctx.fillRect(v1 + sway, py + p.h + 10, 2, 6);
      ctx.fillRect(v2, py + p.h, 2, 12);
    }

    if (p.kind === "disappearing" || p.requiresReveal) {
      drawGlow(ctx, sx + p.w * 0.5, py + 8, Math.min(54, p.w * 0.55), "teal", "rgba(69, 224, 208, 0.25)");
    }
    return;
  }

  if (drawGround(ctx, level, revealed, p, sx, py)) return;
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

  drawPlatformProps(ctx, p, sx, py, elapsed, player, feel);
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

let preparedFor = null;

/** Same picture, more of it, when the camera has backed away. */
export function renderGame(ctx, bundle, state, alpha) {
  const z = state.view || 1;
  seenW = 640 * z;
  seenH = 360 * z;
  if (z < 1.004) return paintGame(ctx, bundle, state, alpha, 1);
  const { imageSmoothingEnabled } = ctx;
  viewDressing(640 * z, 360 * z);
  viewPieces(640 * z, 360 * z);
  ctx.save();
  ctx.scale(1 / z, 1 / z);
  ctx.imageSmoothingEnabled = true;
  try {
    paintGame(ctx, bundle, state, alpha, z);
  } finally {
    ctx.restore();
    ctx.imageSmoothingEnabled = imageSmoothingEnabled;
    viewDressing(640, 360);
    seenW = 640;
    seenH = 360;
    viewPieces(640, 360);
  }
}

/** The nearest lit lamp, which side of him it's on, and how near. */
function lampBy({ lamps, player }, { x, y, w, h }) {
  let best = null;
  for (const l of lamps || []) {
    const near = (1 - Math.hypot(l.x - x - w / 2, (l.y - 50 - y) * 0.6) / 130) * l.on;
    if (near > (best?.near || 0.05) && player) best = { near, side: l.x < x + w / 2 ? -1 : 1 };
  }
  return best;
}
/** In a sunbeam he lights up the way he does beside a lamp. */
function sunOn({ level, player }, scene, cam) {
  const near = inBeam(level, scene, player.x + player.w / 2, player.y + player.h / 2, cam);
  return near > 0.05 ? { near: near * 0.8, side: LIGHTS[scene].side, edge: LIGHTS[scene].edge } : null;
}
/** Where the thing he is standing on starts and stops, so his shadow does too. */
const standsOn = (p, cam, ratio) => (p.onGround && p.standingPlatform ? [p.standingPlatform.x - cam.x, p.standingPlatform.x + p.standingPlatform.w - cam.x] : ratio < 1 ? [0, 0] : null);
const faceAt = ([clip, t, x, y, o]) => {
  const at = headOf(clip, t, o.cell);
  return at && { x: x + (o.flip ? -1 : 1) * at.x, y: y + at.y };
};
/** Three hairs, quivering, for a third of a second. */
function drawWhiskers(ctx, how, facing, left) {
  const f = faceAt(how);
  if (!f) return;
  const shiver = Math.floor(left * 40) % 2;
  ctx.fillStyle = "#fffaf0";
  for (const [dy, tip] of [[12, -1], [14, 0], [16, 1]]) {
    ctx.fillRect(Math.round(f.x + facing * 9) - (facing < 0 ? 4 : 0), Math.round(f.y + dy), 5, 1);
    ctx.fillRect(Math.round(f.x + facing * 14) - (facing < 0 ? 3 : 0), Math.round(f.y + dy + tip + (shiver ? 1 : 0)), 4, 1);
  }
}
function breathOf(ctx, level, how, facing, t) {
  const f = faceAt(how);
  if (f) drawBreath(ctx, level, f.x + facing * 10, f.y + 14, facing, t, 0);
}

const TAKEN = 0.34;
/** One that was hidden grows into place, and one he takes jumps up out of his way instead of blinking out. */
function drawPrize(ctx, art, pk, x, y, t, tile, calm) {
  if (pk.came !== undefined) pk.came += sincePicture();
  if (pk.collected) pk.taken += sincePicture();
  const inn = calm || pk.came === undefined ? 1 : Math.min(1, pk.came / 0.4);
  const out = pk.collected ? Math.min(1, pk.taken / TAKEN) : 0;
  if (inn === 1 && !out) return drawPickup(ctx, art, pk, x, y, t, tile);
  if (calm) return;
  const u = inn - 1;
  const size = (1 + 2.7 * u ** 3 + 1.7 * u ** 2) * (1 + out * 0.5); // a little too big, then right
  ctx.save();
  ctx.globalAlpha = Math.min(1, inn * 2) * (1 - out * out);
  ctx.translate(x + 10, y + 8 - Math.round((1 - (1 - out) ** 2) * 26));
  ctx.scale(Math.max(0.01, size), Math.max(0.01, size));
  ctx.translate(-x - 10, -y - 8);
  drawPickup(ctx, art, pk, x, y, t, tile);
  ctx.restore();
}

/** After a boss: three soft gold arrows along the floor, towards the way out. */
function drawWayOut(ctx, { player, level, wayOut, settings }, cam, t) {
  const dir = level.goal.x > player.x ? 1 : -1;
  if (Math.abs(level.goal.x - player.x) < 120) return;
  const y = player.y + player.h - cam.y - 16;
  for (let i = 0; i < 3; i++) {
    const k = settings.reducedMotion ? 0.6 : 0.5 + 0.5 * Math.sin(t * 5 - i * 0.9);
    ctx.globalAlpha = Math.min(1, wayOut) * (0.35 + 0.6 * k);
    const x = Math.round(player.x + 14 - cam.x + dir * (44 + i * 20));
    for (const [c, o] of [["#1c1626", 1], ["#ffd447", 0]]) {
      ctx.fillStyle = c;
      for (let j = -5; j <= 5; j++) ctx.fillRect(x + dir * (5 - Math.abs(j)) - 2 - o, Math.round(y + j) - o, 5 + o * 2, 1 + o * 2);
    }
  }
  ctx.globalAlpha = 1;
}

let hazy = null;
/** Far things a little out of focus: the picture so far, drawn small and stretched back over itself. */
function soften(ctx, much, vw, vh) {
  if (much < 0.05) return;
  hazy ||= Object.assign(document.createElement("canvas"), { width: 128, height: 72 });
  const g = hazy.getContext("2d");
  g.imageSmoothingEnabled = true;
  g.drawImage(ctx.canvas, 0, 0, 128, 72);
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.globalAlpha = Math.min(0.9, much);
  ctx.drawImage(hazy, 0, 0, vw, vh);
  ctx.restore();
}

function paintGame(ctx, bundle, state, alpha, z) {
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
    particles,
    rings,
    afterimages,
    popups,
    elapsed,
    settings,
    lowQuality,
  } = state;

  const vw = camera.viewW * z;
  const vh = camera.viewH * z;
  const { feel } = state;
  const near = getCameraOffset(camera, alpha);
  state.between = alpha; // how far this picture is between two steps
  const cam = z > 1 ? wideCorner(near, player, level, z) : near;
  setWind(state, cam.x);

  // 1. The painted scene
  // Backing away over flat land, the far hills stay the size they were: far hills do.
  const whole = z > 1 && looksUp(level);
  if (whole) {
    ctx.save();
    ctx.scale(z, z);
  }
  renderBiomeBackground(ctx, bundle, level, whole ? { x: cam.x, y: camera.y } : cam, elapsed, whole ? 640 : vw, whole ? 360 : vh, {
    lift: level.lift ?? Math.max(0, level.height - (whole ? 360 : vh)),
    ground: whole ? 0 : level.height - 56 - cam.y,
    highContrast: settings.highContrast,
    reducedMotion: settings.reducedMotion,
    lowQuality,
    revealed: Boolean(state.revealed),
    between: settings.highContrast ? null : () => drawSkies(ctx, level, sceneIdFor(level, Boolean(state.revealed)), whole ? { x: cam.x, y: camera.y } : cam, elapsed, whole ? 640 : vw, whole ? 360 : vh, Boolean(settings.reducedMotion)),
  });
  drawPosters(ctx, state, cam, whole ? 640 : vw, whole ? 360 : vh);
  if (whole) ctx.restore();
  drawRainbow(ctx, state, vw, vh);
  if (!settings.highContrast) drawVistas(ctx, state, cam, elapsed, vw, vh);
  drawBayHours(ctx, state, cam, vw, vh);
  drawHome(ctx, level, cam, vw, vh);
  if (!settings.highContrast) {
    drawAir(ctx, level, cam, vw, vh);
    drawWild(ctx, state, cam, elapsed, vw, "#9db4bc");
    drawTraffic(ctx, state, cam, elapsed, vw);
    drawPassers(ctx, state, cam, elapsed, vw);
  }
  const air = airAt(level.key, Math.max(0, Math.min(1, (cam.x + 320) / level.width)));
  if (!settings.highContrast) drawQuiet(ctx, level, air?.rgb, vw, vh);
  if (!settings.highContrast && !lowQuality) drawHaze(ctx, sceneIdFor(level, Boolean(state.revealed)), air?.rgb, cam, (level.ground ?? level.height - 56) + 6 - cam.y, elapsed, vw, Boolean(settings.reducedMotion));
  soften(ctx, softness(state), vw, vh);

  const art = bundle.images;
  const scene = sceneIdFor(level, Boolean(state.revealed));
  const plainly = lowQuality || settings.highContrast;
  setLight(plainly ? null : scene, air);
  setHour(plainly ? null : scene);
  if (!plainly) rememberSky(ctx);
  drawGloom(ctx, state.weather, vw, vh, Boolean(settings.reducedMotion), elapsed);
  if (scene === "trestle") drawGiants(ctx, art, cam, 192);
  if (scene === "bay") drawHarbour(ctx, art, cam, elapsed, Boolean(settings.reducedMotion));
  if (preparedFor !== level) {
    preparedFor = level;
    forgetLight();
    prepareRocks(level);
    warmUp(bundle, state);
  }
  const tile = (kind, x, y, size) => drawTile(ctx, bundle, { heart: TILE.HEART, zoomies: TILE.ZOOMIES, shield: TILE.SHIELD }[kind] ?? TILE.HEART, x, y, size, size);
  // 2. The room itself: what is behind, then what stands on the floor
  drawSightings(ctx, bundle, level, cam, elapsed, vw, Boolean(settings.reducedMotion));
  // The trunks stand with the boughs, so they are lit with them.
  drawMarks(ctx, art, state, cam, elapsed, "back", (m) => m.kind !== "trunk");
  const solid = openScenery(ctx);
  drawMarks(solid, art, state, cam, elapsed, "back", (m) => m.kind === "trunk");
  drawProps(solid, art, state, cam, elapsed, false);
  drawSecret(solid, state, cam, vw, false);
  const target = owlTarget(state);
  if (!settings.highContrast) drawBelow(solid, state, cam, vw, vh);
  // Logs coming down the river go in under the banks, not over them.
  const adrift = (p) => Boolean(p.log && p.kind === "drifting");
  for (const first of [true, false]) for (const p of level.platforms) if (adrift(p) === first) drawTiledPlatform(solid, bundle, p, cam.x, cam.y, alpha, state, target);
  for (const lad of level.ladders || []) {
    const lx = Math.round(lad.x - cam.x);
    if (lx > -40 && lx < vw + 40) drawLadder(solid, lad, lx, Math.round(lad.y - cam.y), elapsed);
  }
  closeScenery(ctx, solid, { scene, air, state, cam, vw, vh, lit: !plainly });
  if (!plainly) wetRoad(ctx, state, cam, elapsed, vw, air?.rgb, litLamps(state));
  if (state.feel) drawPrints(ctx, state.feel, cam);
  if (!settings.highContrast) drawPuddles(ctx, state.weather, level, cam, elapsed, vw, air?.rgb, Boolean(settings.reducedMotion));
  drawWindows(ctx, state, cam, vw, vh);
  if (!settings.highContrast) drawLitter(ctx, state, cam, vw);
  drawRiverParty(ctx, state, cam, elapsed, vw);
  drawExtras(ctx, state, cam, elapsed, vw, vh);
  drawStreetLamps(ctx, state, cam, vw);
  drawMarks(ctx, art, state, cam, elapsed, "ground");
  drawBed(ctx, state, cam, elapsed);
  drawKeepsakes(ctx, state, cam, vw);
  drawVended(ctx, state, cam);
  drawYarn(ctx, state, cam);
  drawFlags(ctx, state, cam, elapsed);
  drawLoose(ctx, level, cam, feel);
  drawEffects(ctx, state, cam, true);
  drawScars(ctx, state, cam);

  // 4. Hazards
  drawHazards(ctx, art, state, cam, elapsed);

  // 5. Tutorial Signposts
  for (const s of level.signs || []) {
    const sx = Math.round(s.x - cam.x);
    const sy = Math.round(s.y - cam.y);
    if (s.bare) continue; // the thing itself is the sign
    ctx.fillStyle = "#5c3b24";
    ctx.fillRect(sx + 7, sy + 6, 2, 10);
    ctx.fillStyle = "#c98b51";
    ctx.fillRect(sx + 1, sy, 14, 9);
    ctx.fillStyle = "#17141d";
    ctx.fillRect(sx + 3, sy + 3, 10, 1);
    ctx.fillRect(sx + 3, sy + 6, 8, 1);
    // Three dots over the post he's reading. Drawn with the post, so they go behind him.
    if (state.entrance || state.photo || Math.abs(player.x - s.x) >= 75) continue;
    ctx.fillStyle = LOOK.ink;
    ctx.fillRect(sx + 1, sy - 12, 15, 7);
    ctx.fillStyle = LOOK.line;
    for (let i = 0; i < 3; i++) ctx.fillRect(sx + 3 + i * 4, sy - 10, 3, 3);
  }

  drawHangs(ctx, state, cam, elapsed);
  if (state.wayOut > 0 && level.goal) drawWayOut(ctx, state, cam, elapsed);
  drawStrays(ctx, state, cam, elapsed, vw);
  drawShop(ctx, state, cam, vw, elapsed);
  drawMemos(ctx, level, cam, elapsed, Boolean(settings.reducedMotion));

  // 6. Checkpoints & Torii Goal Shrine
  for (const cp of level.checkpoints || []) {
    const cx = Math.round(cp.x - cam.x);
    const cy = Math.round(cp.y - cam.y);
    drawLantern(ctx, bundle, cp, cx, cy, settings.reducedMotion);
  }

  if (level.resonator && art.spark_resonator) {
    const rx = Math.round(level.resonator.x + 16 - cam.x);
    const ry = Math.round(level.resonator.y + level.resonator.h - cam.y);
    const active = Boolean(level.resonator.activated);
    // The Owl's own stone. It wakes up when its feather goes by.
    const near = Math.abs(state.player.x - level.resonator.x) < 130;
    // There is a gap in it exactly the shape of a feather, till he comes near with one.
    const cell = active ? (level.swellT < 0.5 ? 7 : 6) : near ? 5 : 4;
    if (!drawSheet(ctx, "ss_owl_stone", cell, rx, ry, {})) ctx.drawImage(art.spark_resonator, 0, active ? 64 : 0, 64, 64, rx - 32, ry - 63, 64, 64);
    drawGlow(ctx, rx, ry - 30, active ? 46 : 26, "teal", "rgba(69, 224, 208, 0.3)");
  }

  if (level.goal) drawExit(ctx, art, level.goal, isGoalOpen(level, state.boss), Math.round(level.goal.x - cam.x), Math.round(level.goal.y - cam.y), elapsed);

  // 7. Things to pick up
  for (const pk of level.pickups || []) {
    if (pk.hidden) {
      pk.came = 0;
      continue;
    }
    if (pk.collected && !(pk.taken < TAKEN)) continue;
    drawPrize(ctx, art, pk, Math.round(pk.x - cam.x), Math.round(pk.y - cam.y), elapsed, tile, settings.reducedMotion);
  }

  // 8. Enemies (48x48 studio pixel cells)
  for (const e of enemies) {
    // Beaten, it is seen to go: flat under his paws, or head over heels from a yowl.
    const out = e.alive ? null : e.beaten;
    if (out) out.t += sincePicture();
    if (!e.alive && (!out || settings.reducedMotion || out.t > 0.42)) continue;
    const ex = Math.round(e.x - cam.x);
    const ey = Math.round(e.y - cam.y);
    if (e.kind === "beetle") {
      drawBeetle(ctx, e, ex, ey, elapsed);
      continue;
    }
    let frame = 0;
    if (e.kind === "snail") frame = Math.floor((e.animTime || 0) * 6) % 4;
    else if (e.kind === "bat") frame = 4 + (Math.floor((e.animTime || 0) * 10) % 4);
    else if (e.kind === "frog") frame = 8 + (e.onGround ? Math.floor((e.animTime || 0) * 2) % 2 : 2);

    if (e.paper) {
      // A page of somebody's agenda, held on to for dear life.
      ctx.fillStyle = "#1c1626";
      ctx.fillRect(ex + 6, ey + 18, 18, 14);
      ctx.fillStyle = "#fbf3df";
      ctx.fillRect(ex + 7, ey + 19, 16, 12);
      ctx.fillStyle = "#8b867b";
      for (const d of [22, 25, 28]) ctx.fillRect(ex + 9, ey + d, 11, 1);
    }
    if (!out && e.kind !== "bat" && (!e.rides || e.onGround)) contactShadow(ctx, ex + e.w / 2, ey + e.h, e.w + 2);

    ctx.save();
    if (out) {
      const u = out.t / 0.42;
      const flat = out.by === "stomp";
      ctx.globalAlpha = Math.min(1, (1 - u) * 2.5);
      ctx.translate(ex + e.w / 2 + (flat ? 0 : out.way * 46 * u), ey + e.h + (flat ? 60 * Math.max(0, u - 0.35) ** 2 : 150 * u * u - 70 * u));
      if (flat) ctx.scale(1 + 0.35 * Math.min(1, u * 6), 1 - 0.62 * Math.min(1, u * 6));
      else {
        ctx.translate(0, -e.h / 2);
        ctx.rotate(out.way * u * 4);
        ctx.translate(0, e.h / 2);
      }
      ctx.translate(-ex - e.w / 2, -ey - e.h);
    }
    ctx.translate(ex + 12, 0);
    if (e.facing > 0) ctx.scale(-1, 1);
    ctx.drawImage(inked(art.enemies_atlas, (frame % 4) * 48, Math.floor(frame / 4) * 48, 48, 48, 40, 40, false), -21, ey - 17);
    ctx.restore();
  }

  // 9. Bosses. They stay in the picture after they have been got past, and after they give up.
  if (boss && boss.active) {
    if (state.world?.owl) drawOwl(ctx, state, cam, elapsed);
    else drawLocalBoss(ctx, state, cam, elapsed);
  }

  // Someone large has been watching from the next treetop
  if (level.owlAbove) {
    const o = level.owlAbove;
    drawSheet(ctx, "ss_owl_ground", Math.sin(elapsed * 0.9) > 0.9 ? 5 : 4, o.x - cam.x, o.y - cam.y, { flip: player.x + 14 < o.x });
  }

  // L7 Cowichan Bay Principal Cast
  if (level.levelId === "epilogue") {
    const seen = new Set(state.saveRef?.progress?.campaign?.bayPrincipalsSeen || []);
    drawPier(ctx, state, cam, elapsed, vw, art);
    drawFireworks(ctx, state, cam, vw);
    drawCompany(ctx, state, cam, elapsed);
    for (const npc of BAY_PRINCIPALS) {
      if (joined(state, npc.id)) continue; // coming along behind
      const nx = Math.round(npc.x - cam.x);
      const ny = Math.round(npc.y - cam.y);
      if (nx < -64 || nx > vw + 64) continue;
      if (!npc.isFairy) contactShadow(ctx, nx, ny + 44, 26);
      if (npc.isFairy) {
        drawFairySprite(ctx, nx, ny + 22, "hover", elapsed);
      } else if (npc.spriteFrame === 0) {
        // All four of them, at last, in the same place as him.
        [["elder", -84, "clap"], ["colleague", -46, "talk"], ["junior", 44, "shrug"], ["presenter", 0, "talk"]].forEach(([id, dx, pose]) => drawCrew(ctx, { id, x: nx + dx, y: ny + 45, face: player.x + player.w / 2 < npc.x ? -1 : 1, pose }, elapsed));
      } else {
        if (npc.spriteFrame !== undefined) drawTownsperson(ctx, npc.id, nx, ny + 44, elapsed, player.x + player.w / 2 < npc.x, feltBy(state, npc.x));
        if (npc.hasBoxAndTimbit) {
          ctx.drawImage(bundle.images.spark_donut_closed, nx + 22, ny + 18, 36, 26);
          if (!state.company) drawCast(ctx, "timbit", "idle", elapsed, nx + 78, ny + 6 + Math.sin(elapsed * 2.6) * 4);
        }
      }
      // Somebody with something to say, till they have said it.
      if (seen.has(npc.id)) continue;
      const up = ny - 26 + Math.round(Math.sin(elapsed * 3) * 2);
      ctx.fillStyle = "#1c1626";
      ctx.fillRect(nx - 4, up - 1, 8, 6);
      ctx.fillRect(nx - 2, up + 5, 4, 2);
      ctx.fillStyle = "#fde047";
      ctx.fillRect(nx - 3, up, 6, 4);
      ctx.fillRect(nx - 1, up + 4, 2, 2);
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

  drawCrystals(ctx, state, cam, elapsed);
  renderSparkOwlProjectiles(ctx, bundle, bossProjectiles, bossLances, cam.x, cam.y);
  renderSparkOverlayHudProps(ctx, bundle, state, cam.x, cam.y);

  drawUnder(ctx, state, cam, elapsed);
  drawStreet(ctx, state, cam, elapsed);
  drawFlow(ctx, state, cam);
  // 11. Height-Responsive Ground Shadow + Afterimages + West Cat
  const animated = Boolean(feel) && hasCast("smudge");
  for (const ghost of afterimages || []) {
    if (animated) {
      drawCast(ctx, "smudge", "dash", 0, ghost.x + 24 - cam.x, ghost.y + 47 - cam.y, {
        cell: 2,
        flip: ghost.flipX,
        alpha: (ghost.life / ghost.maxLife) * 0.45,
        skin: "astral",
      });
      continue;
    }
    bundle.drawAtlasFrame(ctx, "westcat_atlas", ghost.frame, ghost.x - cam.x, ghost.y - cam.y, 48, 48, {
      flipX: ghost.flipX,
      alpha: (ghost.life / ghost.maxLife) * 0.45,
      skinId: "astral",
    });
  }

  const help = settings.reducedMotion ? { x: 0, y: 0 } : helpAt(player, alpha);
  const ix = player.prevX + (player.x - player.prevX) * alpha + help.x;
  const iy = player.prevY + (player.y - player.prevY) * alpha + help.y;
  const px = Math.round(ix - (z > 1 ? cam.x : cam.fx)) + entryShift(state);
  const sag = player.onGround ? sagOf(feel, player.standingPlatform) : 0;
  const py = Math.round(iy) - cam.y + sag;

  const groundY = findGroundYBelow(player, level.platforms);
  if (groundY !== null) {
    const dist = Math.max(0, groundY - (iy + player.h));
    const ratio = Math.max(0, 1 - dist / 140);
    if (ratio > 0.08) contactShadow(ctx, px + player.w * 0.5, Math.round(groundY - cam.y) + sag, Math.round((player.w + 2) * (0.45 + 0.55 * ratio)), ratio, standsOn(player, cam, ratio));
  }

  const past = state.ghostNow;
  if (past && hasCast("smudge") && !state.leaving) drawCast(ctx, "smudge", past.clip, elapsed, past.x - cam.x, past.y - cam.y, { flip: past.flip, alpha: 0.38, skin: "moonlight" });

  state.reflect = !lowQuality && z === 1;
  state.catHow = null;
  lookInWater(ctx, state, cam);
  const blinkHide = state.hideCat || player.invulnTimer > 0 && Math.floor(elapsed * 20) % 2 === 0;
  if (!blinkHide) {
    const napping = Boolean(feel && isNapping(feel));
    const frame = napping ? 12 : resolvePlayerAnimation(player, input).frame;
    const breath = napping ? Math.sin(elapsed * 2.2) * 0.035 : 0;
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
    const shove = state.world?.pushing && player.onGround;
    if (animated) {
      const puffed = feel.mood.wary && !settings.reducedMotion ? 1.1 : 1; // twice the cat, he hopes
      const how = [shove ? "push" : feel.mood.clip, shove ? elapsed : feel.mood.t, px + player.w * 0.5 + (feel.mood.shake > 0 ? (Math.floor(feel.mood.shake * 24) % 2 ? 1 : -1) : 0), py + player.h, {
        tail: settings.reducedMotion ? 0 : feel.mood.tail,
        cell: shove ? undefined : feel.mood.cell,
        flip: (player.facing < 0) !== (feel.mood.clip === "skid" && player.vx * player.facing < 0),
        skin: settings.skin,
        scaleX: player.scaleX * puffed,
        scaleY: player.scaleY * puffed,
        rotation: shove ? player.facing * 0.14 : lean + (feel.mood.tilt || 0) + (state.antics?.petT > 0 ? Math.sin(elapsed * 5) * 0.05 : 0),
      }];
      const { mood } = feel;
      how[4].glint = darkAt(level, roomAt(level, player.x), state.weather);
      if (mood.roll > 0) {
        // Round about his middle, not his feet.
        const a = (1 - mood.roll) ** 0.8 * Math.PI * 2 * (mood.rollDir || 1);
        how[4].rotation = a;
        how[2] -= Math.sin(a) * 20;
        how[3] -= (1 - Math.cos(a)) * 20;
      }
      state.catHow = how;
      const pose = bedPose(state);
      if (pose !== null && drawSheet(ctx, "ss_smudge_bed", pose, how[2], how[3], { flip: player.facing < 0 })) state.catHow = null;
      else {
        besideLamp(lampBy(state, player) || sunOn(state, scene, cam), () => drawCast(ctx, "smudge", ...how));
        drawWorn(ctx, state, ...how);
      }
      if (!plainly && z === 1) catOnWetRoad(ctx, state, py + player.h);
      drawFeather(ctx, state, cam, how[2], how[3], elapsed, drawGlow);
      if (mood.twitch > 0) drawWhiskers(ctx, how, player.facing, mood.twitch);
      if (!settings.reducedMotion && !mood.roll) breathOf(ctx, level, how, player.facing, elapsed);
    } else {
      bundle.drawAtlasFrame(ctx, "westcat_atlas", frame, drawX, drawY, 48, 48, {
        flipX: player.facing < 0,
        skinId: settings.skin || "classic",
        scaleX: player.scaleX,
        scaleY: player.scaleY + breath,
        rotation: lean,
      });
    }
    drawBedFront(ctx, state, cam);
    if (feel) drawNap(ctx, feel, px + player.w * 0.5, py);
  }
  if (state.crash) drawCrash(ctx, state, cam, elapsed);
  if (state.setDown) drawSetDown(ctx, state, cam, elapsed);
  drawLove(ctx, state, vw);
  if (state.featherHome !== undefined && blinkHide) drawFeather(ctx, state, cam, 0, 0, elapsed, drawGlow);
  drawDuck(ctx, state, cam, elapsed);
  if (state.struck) drawStruck(ctx, state, px + player.w * 0.5, py + player.h, elapsed);
  drawGulls(ctx, state, cam, art, elapsed);

  if (feel) drawPuffs(ctx, feel, cam);
  if (!lowQuality && !settings.highContrast) {
    drawWash(ctx, scene, z);
    drawLamps(ctx, level, cam);
    drawBeams(ctx, level, scene, cam, elapsed, vw, Boolean(settings.reducedMotion));
  }

  // Water and weather go over his paws, not under them
  state.mirror = (g) => {
    renderBiomeBackground(g, bundle, level, cam, elapsed, vw, vh, { lift: level.lift ?? Math.max(0, level.height - vh), reducedMotion: true, lowQuality: true, revealed: Boolean(state.revealed) });
  };
  drawWater(ctx, state, cam, elapsed, art);
  drawSecret(ctx, state, cam, vw, true);
  drawFog(ctx, state, cam, elapsed, vw);
  drawProps(ctx, art, state, cam, elapsed, true);

  // 12. Crisp Square Pixel Particles & Floating Popups
  drawEffects(ctx, state, cam);
  for (const pt of particles) {
    const t = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = t;
    ctx.fillStyle = pt.color;
    ctx.fillRect(Math.round(pt.x - cam.x), Math.round(pt.y - cam.y), pt.size, pt.size);
    ctx.restore();
  }

  for (const pop of state.photo ? [] : popups) {
    // Up quickly, still for a moment to be read, then away.
    const t = Math.max(0, pop.life / pop.maxLife);
    const inn = settings.reducedMotion ? 1 : Math.min(1, (1 - t) / 0.12);
    ctx.save();
    ctx.globalAlpha = Math.min(1, t / 0.35);
    ctx.translate(0, Math.round((1 - inn) * 7));
    ctx.font = named(12);
    ctx.textAlign = "center";
    // Never up under the hearts, or off the top.
    const least = pop.y > cam.y - 40 ? (state.wordsEnd?.() || 0) + 14 : -Infinity;
    inkedWords(ctx, pop.text, Math.round(pop.x - cam.x), Math.round(Math.max(least, pop.y - cam.y)), pop.color);
    ctx.restore();
  }

  drawNeighbours(ctx, state, cam, vw);
  drawCompanions(ctx, state, cam.x, cam.y, bundle?.images);
  if (!settings.reducedMotion) for (const c of level.companions || []) {
    const dir = player.x < standX(c) ? -1 : 1;
    if (c.who !== "timbit") drawBreath(ctx, level, standX(c) - cam.x + dir * 20, footY(c) - cam.y - 22, dir, elapsed, c.who.length);
  }
  drawFairyEncounters(ctx, state, state.saveRef, cam.x, cam.y);
  renderSparkFairyOverlays(ctx, bundle, state, cam.x, cam.y);

  drawMarks(ctx, art, state, cam, elapsed, "front");
  drawCatInWater(ctx, state, cam, elapsed);
  drawWind(ctx, state, cam, elapsed, Boolean(settings.reducedMotion));
  drawPaper(ctx, state, cam, elapsed, Boolean(settings.reducedMotion));

  setLight(null);
  if (!settings.highContrast && !lowQuality) drawCloudShadows(ctx, level, scene, cam, elapsed, vw, vh, Boolean(settings.reducedMotion));
  drawRain(ctx, state.weather, level, cam, elapsed, vw, vh, { calm: Boolean(settings.reducedMotion), low: lowQuality });
  // 13. Dark plants between the camera and the play
  if (!settings.highContrast) renderBiomeFront(ctx, bundle, level, cam, vw, vh, Boolean(state.revealed));
  if (!settings.highContrast && !lowQuality) drawNear(ctx, state, scene, cam, elapsed, vw);

  if (!plainly) drawMood(ctx, level, cam.x + vw / 2, vw, vh);

  if (!state.entrance) drawHead(ctx, state, px + player.w * 0.5, py + player.h - (feel?.mood.clip === "sleep" || feel?.mood.clip === "loaf" ? 20 : 52), elapsed);
  // One-button play: he has stopped, and it's your turn.
  if (settings.oneButton && state.pilot?.stopped && !state.pilot.plan && !state.leaving && !state.photo) {
    const lift = settings.reducedMotion ? 0 : Math.abs(Math.round(Math.sin(elapsed * 4) * 3));
    drawButton(ctx, "jump", Math.round(px + 2), py - 44 - lift);
  }
  // 14. What the sign beside him says
  const reads = (s) => Math.abs(player.x + player.w / 2 - s.x) < (s.reach || 75) && s.y - cam.y <= vh - 24 && s.y - cam.y >= -10 && (!s.bare || Math.abs(s.y + 16 - player.y - player.h) < 100);
  // One at a time, or they would be on top of each other: the closest.
  const closest = (level.signs || []).filter(reads).sort((a, b) => Math.abs(player.x - a.x) - Math.abs(player.x - b.x))[0];
  for (const s of state.entrance || state.photo || state.antics?.dream ? [] : level.signs || []) {
    const by = !state.feel?.card && s === closest;
    if (s.turns?.length > 1) {
      s.t = by ? (s.t || 0) + sincePicture() : 0;
      if (by) s.text = s.turns[Math.floor(s.t / 3.4) % s.turns.length];
    }
    s.up = settings.reducedMotion ? Number(by) : Math.max(0, Math.min(1, (s.up || 0) + (by ? 7.2 : -9.6) * sincePicture()));
    if (!s.up) continue;
    const sx = Math.round(s.x - cam.x);
    const sy = Math.round(s.y - cam.y);
    ctx.save();
    const said = pieces(s.text);
    // The size of the rest of the words along the top. On a phone that is bigger beside the picture, unless it is a very long one.
    ctx.font = named(18);
    const big = ctx.canvas.clientWidth < 800 && said.reduce((n, q) => n + (q.action ? 40 : ctx.measureText(q.text).width), 12) < vw - 40;
    const face = named(big ? 18 : 12);
    const tall = big ? 26 : 17;
    ctx.font = face;
    const wide = (q) => (q.action ? 0 : ctx.measureText(q.text).width);
    let tw = 12;
    ctx.globalAlpha = 0; // once to see how wide it is
    for (const q of said) tw += q.action ? drawButton(ctx, q.action, 0, 0) + 4 : wide(q);
    ctx.globalAlpha = s.up;
    // Words go along the top with all the others, in a box of their own size.
    const bx = Math.round((vw - tw) * 0.5);
    const top = Math.round(Math.max(32, (state.wordsEnd?.() || 0) + 4) - (1 - s.up) * 6);
    plate(ctx, bx - 2, top, tw + 4, tall, settings.highContrast ? LOOK.box : LOOK.said);
    let at = bx + 6;
    for (const q of said) {
      if (q.action) at += drawButton(ctx, q.action, at, top + tall / 2 - 7) + 4;
      else {
        ctx.fillStyle = LOOK.words;
        ctx.textAlign = "left";
        ctx.font = face;
        ctx.fillText(q.text, Math.round(at), top + (big ? 19 : 12));
        at += wide(q);
      }
    }
    ctx.restore();
  }

  // 15. Title card, flying fish and the curtain
  if (feel && !state.photo) drawFeelOverlay(ctx, feel, { x: px + player.w * 0.5, y: py + player.h * 0.5 }, vw, vh);
  if (!settings.reducedMotion && !state.photo) drawPeek(ctx, state, vw, elapsed);
  drawPostcard(ctx, state, vw, vh);
}

/** One quiet look at a real place with nobody playing: used by the last scene. */
export function renderPlace(ctx, bundle, level, camX, t, cast) {
  const cam = { x: camX, y: 0 };
  const state = { level, elapsed: t, player: { x: -999, y: 0, w: 28, h: 30, vx: 0 }, settings: {}, revealed: false };
  setWind(null);
  renderBiomeBackground(ctx, bundle, level, cam, t, 640, 360, {});
  drawProps(ctx, bundle.images, state, cam, t, false);
  for (const p of level.platforms) drawTiledPlatform(ctx, bundle, { ...p, prevX: undefined, prevY: undefined }, camX, 0, 1, state, null);
  for (const lad of level.ladders || []) drawLadder(ctx, lad, Math.round(lad.x - camX), lad.y, t);
  cast(cam);
  renderBiomeFront(ctx, bundle, level, cam, 640, 360);
}
