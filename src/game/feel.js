/**
 * Everything that makes the world answer Smudge: dust, skids, footfalls, fish that fly
 * to the counter, grass that bows, naps, title cards and the round "iris" curtain.
 * Shared by the campaign and the test rooms. Draws nothing the rules depend on.
 */
import { named, spoken } from "./lettering.js";
import { newMood, stepMood } from "./cast.js";
import { drawCurtain } from "./curtains.js";
import { headFor } from "./gaze.js";
import { sceneIdFor } from "./scenery.js";

const DUST = {
  office: "#e6d8c2", office_break: "#e6d8c2", office_hall: "#e6d8c2", downtown: "#d9d6cd", station: "#d9d6cd", river: "#cfe6e4", trees: "#c9b68c",
  trestle: "#cdb896", spire: "#cdb896", tzouhalem: "#dcc98c", prevost: "#aeb6c4", estuary: "#dcc090", bay: "#e4d6b8",
};
const MAX_PUFFS = 90;
export const IRIS_SECONDS = 0.62;
export const NAP_AFTER = 7;

export function createFeel(level, { reducedMotion = false } = {}) {
  return {
    scene: sceneIdFor(level),
    curtain: level.levelId,
    dust: DUST[sceneIdFor(level)] || "#dfd2be",
    reducedMotion,
    puffs: [],
    prints: [],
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

function puff(feel, x, y, vx, vy, size, life, color) {
  if (feel.puffs.length < MAX_PUFFS) feel.puffs.push({ x, y, vx, vy, size, life, max: life, color });
}

const RHYTHM = 0.13;
export function feelJump(feel, p, isDouble) {
  // Off the ground again the moment he touches it, three times running, and he goes right round. Looks only.
  const { mood } = feel;
  if (!isDouble) {
    const quick = (feel.sinceLand ?? 9) < RHYTHM && Math.abs(p.vx) > 100;
    feel.rhythm = quick ? (feel.rhythm || 1) + 1 : 1;
    if (feel.rhythm >= 3 && !feel.reducedMotion) {
      feel.rhythm = 0;
      feel.flourish = true;
      mood.roll = 1;
      mood.rollDir = p.facing;
    }
  }
  const x = p.x + p.w * 0.5;
  const y = p.y + p.h;
  if (isDouble) for (let i = -2; i <= 2; i++) puff(feel, x + i * 5, y, i * 34, 46 - Math.abs(i) * 10, 4, 0.26);
  else for (const s of [-1, 1]) for (let i = 0; i < 2; i++) puff(feel, x + s * 6, y - 2, s * (34 + i * 26), -8 - i * 14, 5 - i, 0.3);
}

export function feelLand(feel, p, force, audio) {
  const x = p.x + p.w * 0.5;
  const n = 1 + Math.round(force * 4);
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) puff(feel, x + s * (6 + i * 3), p.y + p.h - 2, s * (40 + i * 34) * (0.5 + force), -10 - i * 7, 3 + force * 5, 0.24 + force * 0.24);
  feel.sinceLand = 0;
  if (p.standingPlatform) feel.dips.set(p.standingPlatform, { t: 0, force });
  feel.landed = { x, y: p.y + p.h, t: 0, force };
  feel.mood.land = force > 0.25 ? 0.21 : 0.12;
  if (force > 0.62) feel.mood.hard = 0.36;
  audio?.sfx.land(force);
}

/** Runs once per step, after movement. */
const HARD = { desk: "wood", table: "wood", counter: "wood", drawer: "wood", crate: "wood", bench: "wood", boardwalk: "dock", timber: "wood", deck: "wood", wood: "wood", board: "wood", iron: "metal", vent: "metal", cabinet: "metal", lift: "metal", bus: "metal", rock: "stone", limb: "wood", file: "metal", feather: "metal", awning: "carpet", yarnbed: "carpet", chair: "carpet", syrup: "syrup" };
const UNDERFOOT = { office: "carpet", office_break: "wood", office_hall: "carpet", downtown: "brick", station: "brick", river: "moss", marsh: "moss", trees: "moss", canopy: "wood", trestle: "wood", bluff: "moss", tzouhalem: "stone", prevost: "stone", estuary: "sand", bay: "dock" };
export const underfoot = (feel, platform) => (platform?.log ? "wood" : HARD[platform?.look] || UNDERFOOT[feel.scene] || "stone");

/** `around` is what the place is doing to him: { wet, windy, friend }. */
export function stepFeel(feel, p, input, dt, audio, around = {}) {
  const feet = p.y + p.h;
  const running = p.onGround && Math.abs(p.vx) > 95;
  feel.nose = p.x + p.w / 2;
  feel.stillClock = (feel.stillClock || 0) + dt;
  feel.sinceLand = p.onGround ? (feel.sinceLand ?? 9) + dt : 9;
  sink(feel, p, dt);

  if (running) {
    feel.stepTimer -= dt;
    if (feel.stepTimer <= 0) {
      feel.stepTimer = 0.145;
      const wet = around.wet > 0 || (around.soaked && !p.standingPlatform?.look);
      const heel = p.x + p.w * 0.5 - Math.sign(p.vx) * 12;
      if (wet) {
        // Drops off his paws, not dust, and a mark where each one was.
        for (let i = 0; i < 2; i++) puff(feel, heel, feet - 2, -p.vx * (0.1 + i * 0.16), -46 - i * 26, 2, 0.26, "#cdeeff");
        if (feel.prints.length > 15) feel.prints.shift();
        feel.prints.push({ x: heel, y: feet, t: 0, ring: Boolean(around.soaked), on: p.standingPlatform });
      } else puff(feel, heel, feet - 2, -p.vx * 0.12, -16, 3, 0.24);
      audio?.sfx.step(feel.stepCount++, wet ? "wet" : underfoot(feel, p.standingPlatform));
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
      feel.purrTimer = around.beat ? Math.max(1.1, around.beat) : 1.5; // in time with whatever is playing
      audio?.sfx.purr();
      feel.purred = true;
    }
  } else feel.purrTimer = 0.8;
  if (feel.still > 5.2 && feel.still - dt <= 5.2) audio?.sfx.sigh();
  if (feel.landed && (feel.landed.t += dt) > 0.7) feel.landed = null;
  feel.mood.windy = Boolean(around.windy);
  feel.mood.friend = Boolean(around.friend);
  feel.mood.squint = Boolean(around.squint);
  if (idle && feel.still <= dt) feel.mood.waits += 1;
  look(feel, p, dt, around.seen, idle, audio);
  // Out of the water and stopped at last: the whole cat goes, nose to tail.
  if (around.wet > 0.4 && idle && !feel.mood.windy && feel.still > 0.22 && !feel.shookOff) {
    feel.shookOff = true;
    feel.mood.shakeOff = 0.62;
    audio?.sfx.shakeOff?.();
  }
  if (!(around.wet > 0)) feel.shookOff = false;
  if (feel.mood.shakeOff > 0 && !feel.reducedMotion) for (let i = 0; i < 2; i++) {
    const a = Math.random() * Math.PI;
    puff(feel, p.x + p.w / 2 + Math.cos(a) * 14, p.y + 8, Math.cos(a) * 150, -60 - Math.sin(a) * 90, 2, 0.4, "#bfeaff");
  }
  if (around.wet > 0 && idle && !(feel.mood.shakeOff > 0)) {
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
  for (const m of feel.prints) m.t += dt;
  // Not on anything that moves: a mark left hanging in the air is worse than none.
  feel.prints = feel.prints.filter((m) => m.t < PRINT && !m.on?.kind && !m.on?.glide);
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
  stepCurtain(feel, dt);
  if (feel.card && (feel.card.t += dt) > feel.card.seconds) feel.card = null;
}
/** The curtain and nothing else, for when he is being carried in and the rest is waiting. */
export function stepCurtain(feel, dt) {
  // A new place hands its biggest pictures over in the first few frames, and that can catch. The curtain waits for them.
  const { iris } = feel;
  iris.waited = (iris.waited || 0) + dt;
  if (!(iris.dir > 0 && iris.drawn < 8 && iris.waited < 0.4)) iris.t = Math.min(1, iris.t + dt / IRIS_SECONDS);
}

/** Where his head goes. It waits a beat before moving, the way heads do. */
function look(feel, p, dt, seen, idle, audio) {
  const { mood } = feel;
  const want = idle ? headFor(seen, p.facing) : null;
  feel.lookFor = want === feel.lookWant ? (feel.lookFor || 0) + dt : 0;
  // His whiskers know before he does.
  if (idle && seen && want !== feel.lookWant && want) mood.twitch = 0.32;
  feel.lookWant = want;
  if (feel.lookFor > 0.18 || !idle) mood.look = want;
  mood.wary = Boolean(idle && seen?.kind === "threat" && (seen.d < 74 || (seen.d < 420 && seen.score < seen.d - 100)));
  // A fish just out of reach is a matter of honour.
  feel.swatRest = Math.max(0, (feel.swatRest || 0) - dt);
  if (idle && seen?.kind === "fish" && seen.d < 62 && seen.dx * p.facing > 0 && feel.still > 0.9 && !feel.swatRest) {
    feel.swatRest = 3.4;
    mood.swat = 1.2;
    audio?.sfx.whoosh(0.3);
  }
  if (!idle) mood.swat = 0;
}

/** Soft things take his weight while he is on them, and him with it. Nobody's feet leave the ground. */
const SOFT = { chair: 4, sofa: 5, cushion: 5, bed: 5, limb: 3, awning: 3, branch: 3, board: 2, gangplank: 2, vine: 2 };
function sink(feel, p, dt) {
  const on = p.onGround && !feel.reducedMotion ? p.standingPlatform : null;
  const want = on ? (on.soft ?? SOFT[on.look] ?? 0) * Math.max(0.5, 1 - Math.abs(p.vx) / 370) : 0;
  const s = (feel.sag ??= { p: null, y: 0 });
  if (on && on !== s.p) (s.p = on), (s.y = 0);
  s.y += (want - s.y) * Math.min(1, dt * 12);
  if (!on) s.y = 0;
}
export const sagOf = (feel, platform) => (feel?.sag?.p === platform ? Math.round(feel.sag.y) : 0);

export const isNapping = (feel) => feel.still > NAP_AFTER;

/** How far a platform is pushed down by a fresh landing. Looks only; feet stay put. */
export function platformDip(feel, platform) {
  const dip = feel?.dips.get(platform);
  if (!dip || feel.reducedMotion) return 0;
  // Down, back up a little too far, and still. Boards give more than stone does.
  const u = Math.min(1, dip.t / 0.4);
  const give = platform.look === "board" || platform.kind === "collapsing" || platform.look === "limb" ? 1.8 : 1;
  return Math.round(Math.sin(u * Math.PI * 1.6) * (1 - u) * (2 + dip.force * 5) * give);
}

/** Grass leans away from Smudge as he brushes past. */
export function grassLean(worldX, worldY, p, feel) {
  const dx = worldX - (p.x + p.w * 0.5);
  const hit = feel?.landed;
  if (hit && Math.abs(worldY - hit.y) < 10 && Math.abs(worldX - hit.x) < 90) {
    // Flattened outwards by a landing, a moment later the further away it is.
    const late = hit.t - Math.abs(worldX - hit.x) / 420;
    if (late > 0 && late < 0.45) return Math.round(Math.sign(worldX - hit.x || 1) * Math.sin((late / 0.45) * Math.PI) * (2 + hit.force * 7) * (1 - Math.abs(worldX - hit.x) / 110));
  }
  if (Math.abs(dx) > 26 || Math.abs(worldY - (p.y + p.h)) > 10) return 0;
  return Math.round(Math.sign(dx || 1) * (1 - Math.abs(dx) / 26) * (2 + Math.min(4, Math.abs(p.vx) / 40)));
}

/** Small things on the same floor jump when he lands hard. How high, in pixels. */
export function hop(feel, worldX, worldY) {
  const hit = feel?.landed;
  if (!hit || feel.reducedMotion || hit.force < 0.35 || Math.abs(worldY - hit.y) > 14) return 0;
  const d = Math.abs(worldX - hit.x);
  const late = hit.t - d / 420;
  if (d > 120 || late < 0 || late > 0.26) return 0;
  return Math.round(Math.sin((late / 0.26) * Math.PI) * hit.force * 9 * (1 - d / 140));
}

export function collectFish(feel, screenX, screenY) {
  feel.flyers.push({ x: screenX, y: screenY, t: 0 });
}

export function openIris(feel) {
  feel.iris = { dir: 1, t: 0, drawn: 0 };
}
export function closeIris(feel) {
  feel.iris = { dir: -1, t: 0 };
}
export const irisDone = (feel) => feel.iris.t >= 1;

export function showCard(feel, number, title, place, note = "", why = "") {
  feel.card = { number, title, place, note, why, t: 0, seconds: why ? 4.8 : note ? 3.8 : 3 };
}

export function drawPuffs(ctx, feel, cam) {
  for (const f of feel.puffs) {
    ctx.fillStyle = f.color || feel.dust;
    const left = f.life / f.max;
    const size = Math.max(1, Math.round(f.size * (0.4 + left * 0.6)));
    ctx.globalAlpha = Math.min(1, left * 1.6);
    ctx.fillRect(Math.round(f.x - cam.x - size / 2), Math.round(f.y - cam.y - size / 2), size, size);
  }
  ctx.globalAlpha = 1;
}

/** Wet paws on the floor, drying. On a road that is already wet they are rings instead. */
const PRINT = 2.6;
export function drawPrints(ctx, feel, cam) {
  for (const m of feel.prints) {
    const x = Math.round(m.x - cam.x);
    const y = Math.round(m.y - cam.y);
    if (m.ring) {
      if (m.t > 0.5 || feel.reducedMotion) continue;
      const r = 3 + Math.round(m.t * 26);
      ctx.fillStyle = `rgba(232, 246, 255, ${(0.7 * (1 - m.t / 0.5)).toFixed(2)})`;
      for (const s of [-1, 1]) ctx.fillRect(x + s * r - 1, y + 2, 3, 1);
      continue;
    }
    const left = 1 - m.t / PRINT;
    ctx.fillStyle = `rgba(24, 30, 52, ${(0.5 * left).toFixed(2)})`;
    ctx.fillRect(x - 3, y + 1, 5, 2);
    ctx.fillStyle = `rgba(214, 240, 255, ${(0.5 * left).toFixed(2)})`;
    ctx.fillRect(x - 2, y + 1, 2, 1);
  }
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
  const y = 128; // clear of the hearts and of anybody talking, on a phone too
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
  // A soft dark band behind it, so it reads over anything.
  const rows = 50 + (card.why ? 24 : 0) + (card.note ? 22 : 0);
  const band = ctx.createLinearGradient(0, 0, 500, 0);
  band.addColorStop(0, "rgba(20, 16, 34, 0.62)");
  band.addColorStop(0.62, "rgba(20, 16, 34, 0.4)");
  band.addColorStop(1, "rgba(20, 16, 34, 0)");
  ctx.fillStyle = band;
  ctx.fillRect(0, y - 40, 500, rows + 40);
  text(named(36), card.title, x, y, "#fff3cf");
  ctx.fillStyle = "#1a1730";
  ctx.fillRect(x - 2, y + 10, Math.round(182 * inT) + 4, 7);
  ctx.fillStyle = "#ffd447";
  ctx.fillRect(x, y + 12, Math.round(182 * inT), 3);
  text(named(18), card.place, x, y + 38, "#fff3cf");
  if (card.why) text(spoken(17), card.why, x, y + 61, "#bff4ea");
  if (card.note) text(spoken(15), card.note, x, y + (card.why ? 83 : 58), "#ffd447");
  ctx.restore();
}

/** A caught fish on its way to the counter: the same fish, small and swimming left. */
const FLYER = ["....kkkk......", "..kkoookkk.kk.", ".kohhhoooookok", "kowkhooooooook", "kookoooooooook", ".koooossookook", "..kkssskkk.kk.", "....kkkk......"];
const FLYER_INK = { k: "#4a2c22", o: "#d98a52", h: "#f3bd84", s: "#a85f3a", w: "#fff6e4" };

/** Screen-space layer: title card, flying fish, then the curtain over everything. */
export function drawFeelOverlay(ctx, feel, center, vw, vh, counter = { x: 96, y: 14 }) {
  for (const f of feel.flyers) {
    const e = f.t * f.t;
    const x = Math.round(f.x + (counter.x - f.x) * e);
    const y = Math.round(f.y + (counter.y - f.y) * e - Math.sin(f.t * Math.PI) * 26);
    FLYER.forEach((row, j) => [...row].forEach((c, i) => {
      if (c === ".") return;
      ctx.fillStyle = FLYER_INK[c];
      ctx.fillRect(x - 7 + i, y - 5 + j, 1, 1);
    }));
  }
  if (feel.card) drawCard(ctx, feel.card, vh, feel.reducedMotion);

  if (feel.iris.drawn !== undefined) feel.iris.drawn++;
  const { dir, t } = feel.iris;
  if (dir > 0 && t >= 1) return;
  const open = dir > 0 ? ease(t) : 1 - ease(t);
  if (feel.reducedMotion) {
    ctx.fillStyle = `rgba(16, 14, 28, ${(1 - open).toFixed(2)})`;
    ctx.fillRect(0, 0, vw, vh);
    return;
  }
  drawCurtain(ctx, feel.curtain, open, center, vw, vh, dir < 0, t * IRIS_SECONDS);
}
