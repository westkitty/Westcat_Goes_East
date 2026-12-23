/**
 * Everything that makes the world answer Smudge: dust, skids, footfalls, fish that fly
 * to the counter, grass that bows, naps, title cards and the round "iris" curtain.
 * Shared by the campaign and the test rooms. Draws nothing the rules depend on.
 */
import { newMood, stepMood } from "./cast.js";
import { sceneIdFor } from "./scenery.js";

const DUST = {
  office: "#e6d8c2", office_break: "#e6d8c2", office_hall: "#e6d8c2", downtown: "#d9d6cd", station: "#d9d6cd", river: "#cfe6e4", trees: "#c9b68c",
  trestle: "#cdb896", spire: "#cdb896", tzouhalem: "#dcc98c", prevost: "#aeb6c4", estuary: "#dcc090", bay: "#e4d6b8",
};
const MAX_PUFFS = 90;
export const IRIS_SECONDS = 0.5;
export const NAP_AFTER = 7;

export function createFeel(level, { reducedMotion = false } = {}) {
  return {
    scene: sceneIdFor(level),
    dust: DUST[sceneIdFor(level)] || "#dfd2be",
    reducedMotion,
    puffs: [],
    flyers: [],
    counterPop: 0,
    stepTimer: 0,
    stepCount: 0,
    still: 0,
    purrTimer: 0,
    lastFacing: 1,
    mood: newMood(),
    dips: new Map(),
    iris: { dir: 1, t: 0 }, // dir 1 opens, -1 closes
    card: null,
  };
}

function puff(feel, x, y, vx, vy, size, life) {
  if (feel.puffs.length < MAX_PUFFS) feel.puffs.push({ x, y, vx, vy, size, life, max: life });
}

export function feelJump(feel, p, isDouble) {
  const x = p.x + p.w * 0.5;
  const y = p.y + p.h;
  if (isDouble) for (let i = -2; i <= 2; i++) puff(feel, x + i * 5, y, i * 34, 46 - Math.abs(i) * 10, 4, 0.26);
  else for (const s of [-1, 1]) for (let i = 0; i < 2; i++) puff(feel, x + s * 6, y - 2, s * (34 + i * 26), -8 - i * 14, 5 - i, 0.3);
}

export function feelLand(feel, p, force, audio) {
  const x = p.x + p.w * 0.5;
  const n = 1 + Math.round(force * 4);
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) puff(feel, x + s * (6 + i * 3), p.y + p.h - 2, s * (40 + i * 34) * (0.5 + force), -10 - i * 7, 3 + force * 5, 0.24 + force * 0.24);
  if (p.standingPlatform) feel.dips.set(p.standingPlatform, { t: 0, force });
  feel.mood.land = force > 0.25 ? 0.21 : 0.12;
  audio?.sfx.land(force);
}

/** Runs once per step, after movement. */
const HARD = { desk: "wood", table: "wood", counter: "wood", drawer: "wood", crate: "wood", bench: "wood", boardwalk: "wood", timber: "wood", deck: "wood", wood: "wood", iron: "metal", vent: "metal", cabinet: "metal", lift: "metal", bus: "metal" };
const UNDERFOOT = { office: "wood", office_break: "wood", office_hall: "wood", downtown: "wet", station: "wet", river: "soft", trees: "soft", canopy: "soft", trestle: "wood", bluff: "wood", tzouhalem: "soft", estuary: "soft", bay: "wood" };
export const underfoot = (feel, platform) => (platform?.log ? "wood" : HARD[platform?.look] || UNDERFOOT[feel.scene] || "stone");

/** `around` is what the place is doing to him: { wet, windy, friend }. */
export function stepFeel(feel, p, input, dt, audio, around = {}) {
  const feet = p.y + p.h;
  const running = p.onGround && Math.abs(p.vx) > 95;

  if (running) {
    feel.stepTimer -= dt;
    if (feel.stepTimer <= 0) {
      feel.stepTimer = 0.145;
      puff(feel, p.x + p.w * 0.5 - Math.sign(p.vx) * 12, feet - 2, -p.vx * 0.12, -16, 3, 0.24);
      audio?.sfx.step(feel.stepCount++, underfoot(feel, p.standingPlatform));
    }
  } else feel.stepTimer = 0;

  if (p.onGround && p.facing !== feel.lastFacing && p.vx * p.facing < -70) {
    for (let i = 0; i < 4; i++) puff(feel, p.x + p.w * 0.5 - p.facing * 10, feet - 2, p.vx * (0.3 + i * 0.14), -12 - i * 9, 4, 0.3);
    feel.mood.skid = 0.2;
    p.scaleX = 0.9;
    p.scaleY = 1.06;
    audio?.sfx.skid();
  }
  feel.lastFacing = p.facing;
  if (p.dropTimer > 0 && !feel.dropping) {
    for (const d of [-1, 1]) puff(feel, p.x + p.w / 2 + d * 10, feet, d * 46, -14, 4, 0.3);
    audio?.sfx.whoosh(0.35);
  }
  feel.dropping = p.dropTimer > 0;

  if (p.wallDir !== 0 && p.vy > 40 && Math.random() < dt * 22) puff(feel, p.x + (p.wallDir > 0 ? p.w : 0), p.y + 8, -p.wallDir * 18, -20, 3, 0.26);

  const idle = p.onGround && Math.abs(p.vx) < 4 && !input.crouch && Math.abs(input.moveX) < 0.1 && p.invulnTimer <= 0;
  feel.still = idle ? feel.still + dt : 0;
  if (isNapping(feel)) {
    feel.purrTimer -= dt;
    if (feel.purrTimer <= 0) {
      feel.purrTimer = 1.5;
      audio?.sfx.purr();
    }
  } else feel.purrTimer = 0.8;
  if (feel.still > 5.2 && feel.still - dt <= 5.2) audio?.sfx.sigh();
  feel.mood.windy = Boolean(around.windy);
  feel.mood.friend = Boolean(around.friend);
  if (around.wet > 0 && idle) {
    // First one paw, then the other, then the principle of the thing.
    feel.flick = (feel.flick || 0) + dt;
    if (feel.flick > 0.5) {
      feel.flick = 0;
      feel.mood.shake = 0.24;
      for (let i = 0; i < 3; i++) puff(feel, p.x + p.w / 2 + p.facing * 12, feet - 8, p.facing * (40 + i * 26), -50 - i * 18, 2, 0.32);
    }
  }
  feel.mood.still = feel.still;
  stepMood(feel.mood, p, input, dt);

  for (const f of feel.puffs) {
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.vx *= 1 - 5 * dt;
    f.vy *= 1 - 3 * dt;
    f.life -= dt;
  }
  feel.puffs = feel.puffs.filter((f) => f.life > 0);
  for (const f of feel.flyers) {
    f.t += dt / 0.5;
    if (f.t >= 1) feel.counterPop = 1;
  }
  feel.flyers = feel.flyers.filter((f) => f.t < 1);
  feel.counterPop = Math.max(0, feel.counterPop - dt * 5);
  for (const [platform, dip] of feel.dips) {
    dip.t += dt;
    if (dip.t > 0.4) feel.dips.delete(platform);
  }
  feel.iris.t = Math.min(1, feel.iris.t + dt / IRIS_SECONDS);
  if (feel.card && (feel.card.t += dt) > feel.card.seconds) feel.card = null;
}

export const isNapping = (feel) => feel.still > NAP_AFTER;

/** How far a platform is pushed down by a fresh landing. Looks only; feet stay put. */
export function platformDip(feel, platform) {
  const dip = feel?.dips.get(platform);
  if (!dip || feel.reducedMotion) return 0;
  return Math.round(Math.sin(Math.min(1, dip.t / 0.3) * Math.PI) * (1 + dip.force * 3));
}

/** Grass leans away from Smudge as he brushes past. */
export function grassLean(worldX, worldY, p) {
  const dx = worldX - (p.x + p.w * 0.5);
  if (Math.abs(dx) > 26 || Math.abs(worldY - (p.y + p.h)) > 10) return 0;
  return Math.round(Math.sign(dx || 1) * (1 - Math.abs(dx) / 26) * (2 + Math.min(4, Math.abs(p.vx) / 40)));
}

export function collectFish(feel, screenX, screenY) {
  feel.flyers.push({ x: screenX, y: screenY, t: 0 });
}

export function openIris(feel) {
  feel.iris = { dir: 1, t: 0 };
}
export function closeIris(feel) {
  feel.iris = { dir: -1, t: 0 };
}
export const irisDone = (feel) => feel.iris.t >= 1;

export function showCard(feel, number, title, place, note = "", why = "") {
  feel.card = { number, title, place, note, why, t: 0, seconds: why ? 4.8 : note ? 3.8 : 3 };
}

export function drawPuffs(ctx, feel, cam) {
  ctx.fillStyle = feel.dust;
  for (const f of feel.puffs) {
    const left = f.life / f.max;
    const size = Math.max(1, Math.round(f.size * (0.4 + left * 0.6)));
    ctx.globalAlpha = Math.min(1, left * 1.6);
    ctx.fillRect(Math.round(f.x - cam.x - size / 2), Math.round(f.y - cam.y - size / 2), size, size);
  }
  ctx.globalAlpha = 1;
}

export function drawNap(ctx, feel, x, y) {
  if (!isNapping(feel)) return;
  ctx.fillStyle = "#fbf6e9";
  for (let i = 0; i < 2; i++) {
    const t = (feel.still * 0.5 + i * 0.5) % 1;
    const s = 1 + Math.round(t);
    const zx = Math.round(x + 10 + t * 12);
    const zy = Math.round(y - 8 - t * 18);
    ctx.globalAlpha = 1 - t;
    ctx.fillRect(zx, zy, 4 * s, s);
    ctx.fillRect(zx + 2 * s, zy + s, s, s);
    ctx.fillRect(zx + s, zy + 2 * s, s, s);
    ctx.fillRect(zx, zy + 3 * s, 4 * s, s);
  }
  ctx.globalAlpha = 1;
}

const ease = (t) => 1 - (1 - t) ** 3;

function drawCard(ctx, card, vh, reducedMotion) {
  const inT = reducedMotion ? 1 : ease(Math.min(1, card.t / 0.45));
  const out = Math.min(1, Math.max(0, (card.t - card.seconds + 0.4) / 0.4));
  const x = Math.round(28 - (1 - inT) * 60);
  const y = 102; // clear of the hearts, on a phone too
  ctx.save();
  ctx.globalAlpha = inT * (1 - out);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  const text = (font, value, tx, ty, color) => {
    ctx.font = font;
    ctx.fillStyle = "#1a1730";
    for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 3], [3, 3]]) ctx.fillText(value, tx + ox, ty + oy);
    ctx.fillStyle = color;
    ctx.fillText(value, tx, ty);
  };
  text("900 28px ui-monospace, Menlo, Consolas, monospace", card.title, x, y, "#fff3cf");
  ctx.fillStyle = "#1a1730";
  ctx.fillRect(x - 2, y + 10, Math.round(182 * inT) + 4, 7);
  ctx.fillStyle = "#ffd447";
  ctx.fillRect(x, y + 12, Math.round(182 * inT), 3);
  text("bold 13px ui-monospace, Menlo, Consolas, monospace", card.place, x, y + 34, "#fff3cf");
  if (card.why) text("bold 13px ui-monospace, Menlo, Consolas, monospace", card.why, x, y + 58, "#bff4ea");
  if (card.note) text("bold 11px ui-monospace, Menlo, Consolas, monospace", card.note, x, y + (card.why ? 78 : 54), "#ffd447");
  ctx.restore();
}

/** Screen-space layer: title card, flying fish, then the curtain over everything. */
export function drawFeelOverlay(ctx, feel, center, vw, vh, counter = { x: 96, y: 14 }) {
  ctx.fillStyle = "#ffb44f";
  for (const f of feel.flyers) {
    const e = f.t * f.t;
    const x = Math.round(f.x + (counter.x - f.x) * e);
    const y = Math.round(f.y + (counter.y - f.y) * e - Math.sin(f.t * Math.PI) * 26);
    ctx.fillRect(x - 5, y - 3, 8, 6);
    ctx.fillRect(x + 3, y - 4, 3, 8);
  }
  if (feel.card) drawCard(ctx, feel.card, vh, feel.reducedMotion);

  const { dir, t } = feel.iris;
  if (dir > 0 && t >= 1) return;
  const open = dir > 0 ? ease(t) : 1 - ease(t);
  if (feel.reducedMotion) {
    ctx.fillStyle = `rgba(16, 14, 28, ${(1 - open).toFixed(2)})`;
    ctx.fillRect(0, 0, vw, vh);
    return;
  }
  ctx.fillStyle = "#100e1c";
  ctx.beginPath();
  ctx.rect(0, 0, vw, vh);
  if (open > 0) ctx.arc(center.x, center.y, open * Math.hypot(vw, vh), 0, Math.PI * 2, true);
  ctx.fill();
}
