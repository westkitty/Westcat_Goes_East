/**
 * Everything in a place that moves by its own rules, in one step order.
 * No drawing and no DOM: the campaign and the scripted players run exactly this.
 */
import { stepShows } from "./showstoppers.js";
import { aabbOverlap, updatePlatformStates } from "../engine/physics.js";
import { createOwl, stepLogs, stepOwl, stepPushables, windAt } from "./gimmicks.js";
import { stepRoomsAfter, stepRoomsBefore, tellNeighbours } from "./room_rules.js";
import { stepWonders, stepWondersAfter } from "./wonders.js";
import { applySoftFall, trackFooting } from "./soft_fall.js";

const byId = (level, id) => level.platforms.find((p) => p.id === id);
const overX = (player, p) => player.x + player.w > p.x + 2 && player.x < p.x + p.w - 2;

export function createWorld(level) {
  return {
    footing: { ...level.spawn, home: { ...level.spawn } },
    pushing: null,
    wind: { force: 0, next: 0, sheltered: false, steady: true },
    lifted: false,
    owl: level.owlZones ? Object.assign(createOwl(), { tricky: Boolean(level.boss?.tricky) }) : null,
    feather: 0,
    featherTimer: 0,
    flying: [],
  };
}

/* ---------- Gliders: chairs, rafts, slabs. They set off when ridden. ---------- */
// platform.glide = { path: [[x, y], ...], speed, wait, when }

function stepGliders(level, player, dt, events) {
  for (const p of level.platforms) {
    const g = p.glide;
    if (!g) continue;
    // Two lanes set off together, whichever one he is on.
    const twin = g.with ? byId(level, g.with) : null;
    const ridden = (player.standingPlatform === p || (twin && player.standingPlatform === twin)) && player.onGround;
    g.leg ??= 0;
    g.rest ??= 0;
    const key = g.when && byId(level, g.when);
    if (key && (key.stood || (key.state && key.state !== "cracked") || key.push?.state === "placed")) g.freed = true;
    if (g.when && !g.freed && g.leg === 0) continue;
    if (g.leg === 0) {
      g.rest = ridden ? g.rest + dt : 0;
      if (g.rest > (g.wait ?? 0.25)) {
        g.leg = 1;
        events.push({ type: "depart", x: p.x + p.w / 2, y: p.y, p });
      }
      continue;
    }
    if (g.pause > 0) {
      g.pause -= dt;
      continue;
    }
    if (g.leg < g.path.length) {
      const [tx, ty] = g.path[g.leg];
      if (g.leg === 1 && g.gather) g.pace = Math.min(g.speed, (g.pace || 20) + g.gather * dt);
      const dx = tx - p.x;
      const dy = ty - p.y;
      const dist = Math.hypot(dx, dy);
      // Weight at the front, faster. Weight at the back, slower.
      const lean = g.lean && ridden ? 1 + g.lean * Math.max(-1, Math.min(1, (player.x + player.w / 2 - p.x - p.w / 2) / (p.w * 0.4))) : 1;
      const step = (g.pace || g.speed) * lean * dt;
      if (dist <= step) {
        p.dx = dx;
        p.dy = dy;
        p.x = tx;
        p.y = ty;
        g.leg += 1;
        if (g.leg === g.path.length) events.push({ type: "arrive", x: p.x + p.w / 2, y: p.y, p, ridden });
        if (g.stop) g.pause = g.stop;
        if (g.loop && g.leg === g.path.length) g.leg = 1; // the way back ends where it began
      } else {
        p.dx = (dx / dist) * step;
        p.dy = (dy / dist) * step;
        p.x += p.dx;
        p.y += p.dy;
      }
    }
    if (g.loop) continue; // this one comes back by itself
    // What it has to knock down is his way out, so it finishes that whether he is on it or not.
    g.clears ??= level.platforms.some((q) => q.brittle && (q.brittle === p.id || byId(level, q.brittle)?.carriedBy === p.id));
    if (g.clears && g.leg < g.path.length) continue;
    // Left behind: go home for the next try, but never while he could still be on it.
    const missed = !ridden && player.onGround && player.x + player.w < p.x + p.w - 30 && player.standingPlatform !== p;
    g.lost = missed ? (g.lost || 0) + dt : 0;
    if (g.lost > 0.9 && player.x < g.path[g.path.length - 1][0] - 40) {
      [p.x, p.y] = g.path[0];
      p.prevX = p.x;
      p.prevY = p.y;
      p.recycled = true;
      g.leg = 0;
      g.rest = 0;
      g.lost = 0;
      g.pace = 0;
      if (g.when) g.freed = false;
    }
  }
}

/* ---------- Risers: paper piles, lifts. They push the cat up, never through him. ---------- */
// platform.rise = { by, toY, speed, ride }

function stepRisers(level, player, dt, events) {
  for (const p of level.platforms) {
    const r = p.rise;
    if (!r) continue;
    if (!r.on) {
      const cause = r.by && byId(level, r.by);
      const ridden = r.ride && player.standingPlatform === p && player.onGround;
      r.wait = ridden ? (r.wait || 0) + dt : 0;
      if (cause?.push?.state === "placed" || r.wait > 0.5) {
        r.on = true;
        p.hidden = false;
        events.push({ type: "rise", x: p.x + p.w / 2, y: p.y, p });
      }
      continue;
    }
    if (p.y === r.toY) continue;
    const before = p.y;
    const dir = Math.sign(r.toY - p.y);
    p.y += dir * r.speed * dt;
    if ((r.toY - p.y) * dir <= 0) {
      p.y = r.toY;
      events.push({ type: "arrive", x: p.x + p.w / 2, y: p.y, p });
    }
    p.dy = p.y - before;
    const feet = player.y + player.h;
    const riding = player.standingPlatform === p && player.onGround;
    if (dir < 0 && !riding && overX(player, p) && player.vy >= 0 && feet >= p.y && feet <= before + 14) {
      player.y = p.y - player.h;
      player.vy = 0;
      player.onGround = true;
      player.standingPlatform = p;
      p.dy = 0;
    }
  }
}

/* ---------- Things that open once something else has been stood on ---------- */

function stepNeeds(level, player, events) {
  const on = player.onGround ? player.standingPlatform : null;
  if (on?.id && !on.stood) on.stood = true;
  for (const p of level.platforms) {
    if (!p.needs || p.opened) continue;
    p.hidden = true;
    const key = byId(level, p.needs);
    if (key?.stood || key?.push?.state === "placed") {
      p.hidden = false;
      p.opened = true;
      events.push({ type: "open", x: p.x + p.w / 2, y: p.y, p });
    }
  }
}

/* ---------- Loose things: mugs, cups, papers. Purely for the pleasure of it. ---------- */

function stepLoose(level, player, dt, events) {
  for (const it of level.loose || []) {
    if (it.state === "gone") continue;
    if (!it.state) {
      if (Math.abs(player.vx) > 20 && aabbOverlap(player, { x: it.x, y: it.y - it.h, w: it.w, h: it.h })) {
        const dir = Math.sign(player.vx);
        Object.assign(it, { state: "fly", homeX: it.x, homeY: it.y, vx: dir * (70 + Math.abs(player.vx) * 0.5), vy: -130 - ((it.x * 7) % 60), spin: dir * (5 + (it.x % 5)), angle: 0, life: 2.4 });
        events.push({ type: "loose", x: it.x, y: it.y, kind: it.kind });
      }
      continue;
    }
    tellNeighbours(level.loose, it, dt, events);
    it.vy += 760 * dt;
    it.x += it.vx * dt;
    it.y += it.vy * dt;
    it.angle += it.spin * dt;
    it.life -= dt;
    const floor = level.platforms.find((p) => !p.oneWay && !p.hidden && it.x > p.x && it.x < p.x + p.w && it.y >= p.y && it.y - it.vy * dt <= p.y + 6);
    if (floor && it.vy > 0) {
      it.y = floor.y;
      if (it.vy > 160) events.push({ type: "clink", x: it.x, y: it.y, kind: it.kind });
      it.vy *= -0.32;
      it.vx *= 0.55;
      it.spin *= 0.4;
    }
    if (it.life <= 0) it.state = "gone";
  }
}

/* ---------- Crystal feathers: they miss, stick in the cliff and become steps ---------- */
// platform.feather = { from, order }; they arrive one at a time while the cat is past `from`.

function stepFeathers(level, world, player, dt, events) {
  const waiting = level.platforms.filter((p) => p.feather && !p.feather.aimed && !p.feather.stuck && player.x > p.feather.from);
  for (const p of level.platforms) if (p.feather && !p.feather.stuck) p.hidden = true;
  if (!waiting.length) return;
  world.featherTimer -= dt;
  const next = waiting.sort((a, b) => a.feather.order - b.feather.order)[0];
  if (next.feather.t === undefined) {
    if (world.featherTimer > 0) return;
    next.feather.t = 0;
    events.push({ type: "featherWarn", x: next.x, y: next.y });
  }
  next.feather.t += dt;
  if (next.feather.t >= 1) {
    next.feather.stuck = true;
    next.hidden = false;
    world.featherTimer = 0.25;
    events.push({ type: "feather", x: next.x + next.w / 2, y: next.y });
  }
}

/** Runs before the cat moves. Returns the wind that pushes him in the air. */
/** Assist Mode halves a wind in the face, never one at his back: some gaps are built on it. */
export const assistWind = (wind) => (wind < 0 ? wind * 0.55 : wind);

export function stepWorldBefore(world, level, player, input, dt, elapsed, events) {
  updatePlatformStates(level.platforms, dt, elapsed);
  stepLogs(level, player, dt, elapsed);
  stepNeeds(level, player, events);
  stepGliders(level, player, dt, events);
  stepRoomsBefore(level, world, player, dt, elapsed, events);
  stepShows(level, world, player, input, dt, events);
  stepWonders(level, world, player, input, dt, events);
  stepRisers(level, player, dt, events);
  world.pushing = stepPushables(level, player, input, dt, events);
  world.wind = windAt(level, player, elapsed);

  world.lifted = false;
  for (const u of level.updrafts || []) {
    if (!aabbOverlap(player, u)) continue;
    world.lifted = true;
    player.vy = Math.max(-u.cap, player.vy - u.force * dt);
    player.springing = true;
  }
  const { force, sheltered } = world.wind;
  if (!force || sheltered) return 0;
  const zone = level.windZones.find((z) => player.x >= z.from && player.x < z.to);
  if (zone?.shove && player.onGround && !(level.shelters || []).some((s) => player.x + player.w > s.x && player.x < s.x + s.w)) {
    const dx = Math.sign(force) * zone.shove * dt;
    // It can push him along. It can't push him off: sitting still is never how he falls.
    const mid = player.x + player.w / 2 + dx;
    const feet = player.y + player.h;
    if (!input.moveX && !level.platforms.some((p) => !p.hidden && Math.abs(p.y - feet) < 6 && mid > p.x + 6 && mid < p.x + p.w - 6)) return force;
    const blocked = level.platforms.some((p) => !p.oneWay && !p.hidden && aabbOverlap({ ...player, x: player.x + dx, y: player.y - 2 }, p));
    if (!blocked) player.x += dx;
  }
  return force;
}

/** Runs after the cat has moved. */
export function stepWorldAfter(world, level, player, dt, elapsed, events) {
  if (world.owl) stepOwl(level, world.owl, player, dt, events);
  for (const e of events) {
    if (e.type !== "smash") continue;
    for (const p of level.platforms) if (p.brokenBy === e.wall.wall && p.state === "cracked") Object.assign(p, { state: "cracking", timer: 0.05 });
  }
  stepWondersAfter(level, world, player, dt, events);
  stepFeathers(level, world, player, dt, events);
  stepRoomsAfter(level, world, player, dt, events);
  stepLoose(level, player, dt, events);
  trackFooting(player, world.footing, level);
  if (world.footing.grace > 0) world.footing.grace -= dt;
  const fell = { x: player.x + player.w / 2, y: player.y + player.h - 14 };
  const hit = applySoftFall(player, level.softFalls, world.footing, level);
  if (hit) events.push({ type: "splash", dry: hit.dry, cost: hit.cost ?? 1, ...fell });
}

/** Low branches go over a cat who is lying flat. */
export function hazardHits(h, player, elapsed) {
  if (!hazardPhase(h, elapsed).active) return false;
  return aabbOverlap(h.duck && player.low ? { x: player.x, y: player.y + 15, w: player.w, h: player.h - 15 } : player, h);
}

/** Timed dangers: { cycle: { on, off, phase } }. `soon` is the fair warning. */
export function hazardPhase(h, elapsed) {
  if (!h.cycle) return { active: true, soon: false, t: 0 };
  const { on, off, phase = 0 } = h.cycle;
  const t = (elapsed + phase) % (on + off);
  return { active: t >= off, soon: t < off && off - t < 0.8, t: t >= off ? (t - off) / on : t / off };
}
