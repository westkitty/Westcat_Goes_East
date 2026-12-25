/**
 * The rules without the pictures: the same physics and the same world, run ahead of time.
 * The computer's own playthroughs use it, and so does one-button play, to see where a leap would land.
 */
import { aabbOverlap, PHYSICS, stepPlayerPhysics } from "../engine/physics.js";
import { shotHits, stepBrain, stepGoo } from "./boss_brains.js";
import { bossBites, hitBoss, stepBossPass, stompWorth } from "./boss_pass.js";
import { awayFrom, createPlayer, touchEnemy, updateEnemies } from "./entities.js";
import { atGoal, isGoalOpen } from "./goal.js";
import { assistWind, createWorld, hazardHits, stepWorldAfter, stepWorldBefore } from "./world.js";

const DT = 1 / 60;
export const KEEP = ["width", "height", "resonator", "spawn", "goal", "platforms", "ladders", "hazards", "enemies", "softFalls", "windZones", "shelterBelowY", "shelters", "updrafts", "owlZones", "owlRest", "pickups", "rain", "aimFeathers", "catapult", "crystals", "ground", "shop", "loose", "shows"];

export function start(section, abilities = {}, from = null, assist = false) {
  const level = {};
  for (const k of KEEP) if (section[k] !== undefined) level[k] = section[k];
  const sim = structuredClone({ level, boss: section.boss || null, shots: [] });
  sim.level.enemies = (sim.level.enemies || []).map((e) => ({ ...e, alive: true, hurtTimer: 0 }));
  sim.player = createPlayer(from || section.spawn, abilities);
  sim.world = createWorld(sim.level);
  Object.assign(sim, { elapsed: 0, misses: 0, hits: 0, assist, done: false, dead: false });
  if (from) sim.world.footing = { ...from, home: { ...from } };
  return sim;
}

export function step(sim, input) {
  const { level, player, world, boss } = sim;
  sim.elapsed += DT;
  const events = [];
  stepGoo(level, player, events);
  const airWind = stepWorldBefore(world, level, player, input, DT, sim.elapsed, events);
  stepPlayerPhysics(player, input, level, DT, { airWind: sim.assist ? assistWind(airWind) : airWind });
  const hurt = (by) => {
    if (player.invulnTimer > 0) return;
    player.hp -= 1;
    player.invulnTimer = 1.15;
    player.vy = -220;
    player.vx = awayFrom(player, by) * 120;
    sim.hits += 1;
  };
  stepWorldAfter(world, level, player, DT, sim.elapsed, events);
  stepBossPass(level, world, boss, player, DT, events);
  const stone = level.resonator;
  if (stone && !stone.activated && aabbOverlap(player, stone)) {
    stone.activated = true;
    for (const q of level.platforms) if (q.requiresReveal) q.revealed = true;
  }
  for (const k of level.pickups || []) if (k.kind in player.abilities && aabbOverlap(player, { x: k.x, y: k.y, w: 20, h: 20 })) player.abilities[k.kind] = true;
  updateEnemies(level.enemies, level, DT, sim.elapsed);
  for (const e of level.enemies) if (e.alive && aabbOverlap(player, e)) {
    const how = touchEnemy(player, e);
    if (how === "stomp") e.alive = false;
    if (how === "stomp" || how === "spring") player.vy = -320;
    if (how === "hurt") hurt(e);
  }
  // Same order as the game: enemies, then the boss, then what the boss has thrown, then the street.
  if (boss?.active && !boss.passed) {
    stepBrain(boss, level, player, sim.shots, DT, sim.elapsed, events);
    const stomp = player.vy > 0 && player.prevY + player.h <= boss.y + 24;
    if (!boss.landed && aabbOverlap(player, boss)) {
      if (stomp) {
        player.vy = PHYSICS.BOUNCE_VEL;
        if (!sim.fight) sim.dead = true; // unless asked to fight, these runs never touch one
        else hitBoss(boss, world, stompWorth(boss));
      } else if (bossBites(boss, world)) hurt(boss);
    }
    if (player.standingPlatform?.id !== boss.sail && shotHits(player, sim.shots)) hurt();
  }
  for (const h of level.hazards || []) if (hazardHits(h, player, sim.elapsed)) hurt(h);
  sim.misses += events.filter((e) => e.type === "splash").length;
  if (player.hp <= 0 || player.y > level.height + 32) sim.dead = true;
  if (isGoalOpen(level, boss) && atGoal(level, player)) sim.done = true;
  sim.events = events;
  return events;
}

export const none = { moveX: 0, moveY: 0, crouch: false, jumpPressed: false, jumpHeld: false, jumpReleased: false, dashPressed: false };

/** A move is a direction plus what to do with Jump and Dash; it ends on the ground. */
export function perform(sim, move, trace) {
  const p = sim.player;
  const n = move.frames || 14;
  let second = false;
  for (let i = 0; i < 150; i++) {
    const input = { ...none, moveX: move.x || 0, moveY: move.y || 0, crouch: Boolean(move.crouch) };
    if (move.jump) {
      input.jumpPressed = i === 0;
      input.jumpHeld = i < move.jump;
      input.jumpReleased = i === move.jump;
      if (move.double && !second && i > 8 && p.vy > -60) {
        input.jumpPressed = true;
        input.jumpHeld = true;
        second = true;
      }
      if (move.dash && i > 6 && p.vy > -60 && !second) {
        input.dashPressed = true;
        second = true;
      }
      if (move.back && i > 26) input.moveX = -move.x;
      if (move.stop && i > move.stop) input.moveX = 0;
    }
    step(sim, input);
    trace?.(sim, input);
    if (sim.done || sim.dead) return;
    if (move.jump ? i > 4 && (p.onGround || p.climbing) : i >= n && (p.onGround || p.climbing || i > n + 90)) return;
  }
}

export const MOVES = [
  { x: 1 }, { x: 1, frames: 5 }, { x: 0, frames: 30 }, { x: -1 },
  { x: 1, jump: 30 }, { x: 1, jump: 8 }, { x: 0, jump: 30 }, { x: -1, jump: 30 }, { x: 1, jump: 30, stop: 14 }, { x: 1, jump: 30, stop: 24 }, { x: -1, jump: 30, stop: 14 },
];
export const CLIMBS = [{ y: -1, frames: 30 }, { y: 1, frames: 30 }, { x: 1, jump: 30, y: -1 }, { x: -1, jump: 30, y: -1 }];
export const LOW = [{ x: 0, crouch: true, frames: 24 }, { x: 1, crouch: true, frames: 40 }];
export const EXTRA = {
  doubleJump: [{ x: 1, jump: 30, double: true }, { x: 0, jump: 30, double: true }, { x: -1, jump: 30, double: true }],
  airDash: [{ x: 1, jump: 30, dash: true }],
};

export function key(sim) {
  const p = sim.player;
  const things = sim.level.platforms.map((q) => (q.push && q.push.state !== "rest" ? q.push.state.slice(0, 2) + Math.round(q.x / 24) : "") || (q.stood ? "s" : "") || (q.revealed ? "r" : "") || (q.rise?.on ? `r${Math.round(q.y / 40)}` : "") || (q.glide?.leg ? "g" : "") || (q.feather?.aimed && q.feather.stuck ? `f${Math.round(q.x / 30)}.${Math.round(q.y / 30)}` : "") || (q.brittle && q.hidden ? "b" : "") || (q.blown ? `w${Math.round(q.x / 160)}` : "") || (q.feather?.aimed && q.feather.t !== undefined ? `t${Math.floor(q.feather.t * 3)}` : "") || (q.state || "")[0] || "").join("");
  const on = p.standingPlatform;
  const moving = on && (on.glide || on.vx || on.sink || on.blown || on.mail || on.tarp || on.pair) ? `${Math.round(on.x / 60)}` : "";
  return `${p.abilities.airDash ? 1 : 0}${p.abilities.doubleJump ? 1 : 0},${Math.round(p.x / 14)},${Math.round(p.y / 14)},${things},${moving},${sim.boss?.tier ?? ""},${sim.boss?.state?.slice(0, 2) ?? ""}${sim.boss?.plan?.length ?? ""}.${sim.boss?.round ?? ""},${sim.world.owl ? sim.world.owl.state + sim.level.platforms.filter((w) => w.wall && !w.hidden).map((w) => w.hits).join("") : ""},${Math.floor(sim.elapsed / 2.5) % 3}${(sim.level.shows || []).map((w) => (w.kind === "whale" && w.t ? `w${Math.floor(w.t)}` : "")).join("")}`;
}

/** Waypoints for places where "further east" is not the way. Default: the exit. */
export function distance(sim, route) {
  const p = sim.player;
  const at = [p.x + 14, p.y + 30];
  const gap = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) * 1.4;
  while (sim.leg < route.length - 1 && gap(at, route[sim.leg]) < 70) sim.leg += 1;
  let total = gap(at, route[sim.leg]);
  for (let i = sim.leg; i < route.length - 1; i++) total += gap(route[i], route[i + 1]) + 60;
  for (const q of sim.level.platforms) if (q.push && !q.push.stuck && ["rest", undefined].includes(q.push.state) && q.x > p.x - 900) total += 60;
  for (const w of sim.level.platforms) if (w.wall && !w.hidden) total += 90 * w.hits;
  // The Owl first, wherever he has got to, and then the way out: it stays shut until it has its feather back.
  const { owlRest: rest } = sim.level;
  if (rest && sim.boss && !sim.boss.met && !sim.boss.passed) total = gap(at, [rest.x, sim.level.ground ?? at[1]]) + gap([rest.x, 0], [route.at(-1)[0], 0]) + 400;
  // Being carried is getting somewhere, whichever way it goes first.
  for (const w of sim.level.shows || []) if (w.kind === "flood") { const g = sim.level.platforms.find((q) => q.id === w.ride).glide; total += 700 * (g.path.length - (g.leg || 0)); if (g.leg > 0 && g.leg < g.path.length) return total; }
  // So is watching the whale: nobody leaves the pier until it has finished.
  for (const w of sim.level.shows || []) if (w.kind === "whale") total += 60 * Math.max(0, 11 - (w.t || 0));
  // Waiting for him to run out of breath is getting somewhere.
  if (sim.boss?.sail && !sim.boss.passed) total += 700 * (3 - Math.min(3, sim.boss.round || 0)) + 90 * (sim.boss.plan?.length || 0);
  if (sim.boss?.tiers && !sim.boss.passed) total += 260 * (sim.boss.tiers.length - (sim.boss.tier || 0));
  return total;
}

