/**
 * The rules behind the big moments: a chair that throws him, crystals that can be sent back,
 * and what a yowl does to ordinary things. No drawing and no DOM, so the scripted players
 * meet exactly what he does. None of these can be failed: each one is over flat ground or
 * puts him back a step.
 */
import { aabbOverlap } from "../engine/physics.js";

/* ---------- Chain reaction: whatever stands on a desk goes as the chair goes by ---------- */
function stepChain(level, events) {
  for (const it of level.loose || []) {
    if (!it.chain || it.state) continue;
    const by = level.platforms.find((p) => p.id === it.chain);
    if (!by?.glide?.leg || by.x + by.w + 30 < it.x) continue;
    Object.assign(it, { state: "fly", homeX: it.x, homeY: it.y, vx: 90 + (it.x % 70), vy: -170 - ((it.x * 7) % 90), spin: 5 + (it.x % 6), angle: 0, life: 2.2 });
    events.push({ type: "loose", x: it.x, y: it.y, kind: it.kind });
  }
}

/* ---------- Catapult: { by, vx, vy, to } ---------- */
function stepCatapult(level, world, player, input, events) {
  const c = level.catapult;
  if (!c) return;
  if (events.some((e) => e.type === "arrive" && e.p?.id === c.by && e.ridden)) {
    world.flung = { vx: c.vx };
    Object.assign(player, { vy: c.vy, vx: c.vx, onGround: false, standingPlatform: null, springing: true, facing: 1 });
    events.push({ type: "fling", x: player.x + 14, y: player.y + 30 });
    return;
  }
  if (!world.flung) return;
  // He may steer back if he'd rather. Otherwise he goes where the chair sent him.
  if (player.x > c.to || input.moveX < -0.3 || (player.onGround && world.flung.air)) world.flung = null;
  else {
    world.flung.air = !player.onGround;
    player.vx = Math.max(player.vx, world.flung.vx);
  }
}

/* ---------- Crystals the Owl throws at eye level: { from, to } ---------- */
export const CRYSTAL = { size: 14, speed: 190, back: 430, aim: 0.75, rest: 1.9 };
const inside = (level, player) => level.crystals && player.x > level.crystals.from && player.x < level.crystals.to;

function stepCrystals(level, world, player, dt, events) {
  if (!level.crystals) return;
  const w = (world.crystals ??= { list: [], rest: 0.9, aim: 0 });
  const owl = world.owl;
  const busy = !owl || ["beaten", "landing", "landed"].includes(owl.state);
  if (inside(level, player) && !busy && !w.list.length) {
    if (w.aim > 0) {
      w.aim -= dt;
      if (w.aim <= 0) {
        const at = { x: owl.x - 20, y: owl.y + 8 };
        const dx = player.x + 14 - at.x;
        const dy = player.y + 14 - at.y;
        const d = Math.hypot(dx, dy) || 1;
        w.list.push({ x: at.x, y: at.y, vx: (dx / d) * CRYSTAL.speed, vy: (dy / d) * CRYSTAL.speed, life: 2.6 });
        w.rest = CRYSTAL.rest;
        events.push({ type: "crystalThrow", ...at });
      }
    } else if ((w.rest -= dt) <= 0) {
      w.aim = CRYSTAL.aim;
      events.push({ type: "featherWarn", x: owl.x, y: owl.y });
    }
  } else if (!w.list.length) w.aim = 0;
  for (const c of w.list) {
    c.life -= dt;
    if (c.back && owl) {
      const dx = owl.x - c.x;
      const dy = owl.y - c.y;
      const d = Math.hypot(dx, dy);
      c.vx = (dx / d) * CRYSTAL.back;
      c.vy = (dy / d) * CRYSTAL.back;
      if (d < 26) {
        c.life = 0;
        events.push({ type: "crystalHome", x: owl.x, y: owl.y });
      }
    }
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    if (!c.back && c.y > level.ground - 4) {
      c.life = 0;
      events.push({ type: "crystalBreak", x: c.x, y: level.ground });
    }
    if (!c.back && c.life > 0 && player.invulnTimer <= 0 && aabbOverlap(player, { x: c.x - 6, y: c.y - 6, w: 12, h: 12 })) {
      c.life = 0;
      player.hp = Math.max(0, player.hp - 1);
      player.invulnTimer = 1.1;
      events.push({ type: "hurt", x: player.x, y: player.y });
    }
  }
  w.list = w.list.filter((c) => c.life > 0);
}

export function stepWonders(level, world, player, input, dt, events) {
  stepChain(level, events);
  stepCatapult(level, world, player, input, events);
}
export const stepWondersAfter = stepCrystals;

/* ---------- Yowl: what a good yowl does to a room ---------- */
/** One wave, one step. Returns true when something stopped it. */
export function yowlMeets(level, world, yw, events, enemies = []) {
  const near = { x: yw.x - 12, y: yw.y - 14, w: yw.w + 24, h: yw.h + 28 };
  for (const c of world.crystals?.list || []) {
    if (c.back || !aabbOverlap(near, { x: c.x - 10, y: c.y - 10, w: 20, h: 20 })) continue;
    c.back = true;
    c.life = 2;
    events.push({ type: "parry", x: c.x, y: c.y });
    return true;
  }
  // Light things only. A crate has never cared what a cat thinks.
  for (const it of level.loose || []) {
    if (it.state || !aabbOverlap(near, { x: it.x, y: it.y - it.h, w: it.w, h: it.h })) continue;
    Object.assign(it, { state: "fly", homeX: it.x, homeY: it.y, vx: yw.vx * 0.4, vy: -120 - ((it.x * 7) % 50), spin: Math.sign(yw.vx) * 6, angle: 0, life: 2.4 });
    events.push({ type: "loose", x: it.x, y: it.y, kind: it.kind });
  }
  // Anybody small nearby thinks better of it for a moment.
  for (const e of enemies) {
    if (!e.alive || e.startled > 0 || Math.abs(e.x + e.w / 2 - yw.x) > 90 || Math.abs(e.y - yw.y) > 70) continue;
    e.startled = 1.4;
    e.dir = Math.sign(yw.vx);
    events.push({ type: "startle", x: e.x + e.w / 2, y: e.y });
  }
  for (const p of level.platforms) {
    // Loose paper has no opinion of its own.
    if (p.look === "papers" && p.brittle && !p.hidden && aabbOverlap(near, p)) {
      p.hidden = true;
      events.push({ type: "burst", x: p.x + p.w / 2, y: p.y + p.h / 2, look: p.look });
    }
    // One good note is as good as a paw, for the one log that holds up all the others.
    if (p.look === "keylog" && p.state === "cracked" && aabbOverlap(near, { x: p.x, y: p.y - 6, w: p.w, h: 40 })) {
      Object.assign(p, { state: "cracking", timer: 0.15 });
      events.push({ type: "crack", x: p.x + p.w / 2, y: p.y });
      return true;
    }
  }
  for (const c of level.props || []) {
    if (c.img !== "spark_duncan_clock" || c.ring > 0 || Math.abs(yw.x - c.x) > 26 || Math.abs(yw.y - (c.y ?? 0)) > 190) continue;
    events.push({ type: "bell", x: c.x, y: c.y, clock: c });
  }
  // Water shivers where it goes over.
  const over = (level.water || []).find((w) => yw.x > w.x && yw.x < w.x + w.w && Math.abs(yw.y - w.y) < 90);
  if (over && Math.floor(yw.life * 14) !== Math.floor((yw.life + 1 / 60) * 14)) events.push({ type: "ripple", x: yw.x, y: over.y + 3 });
  return false;
}
