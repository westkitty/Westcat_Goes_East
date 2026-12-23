/**
 * Plays any campaign section by searching: tries short moves from each spot it reaches and
 * keeps the most promising. Same physics and world rules as the game.
 */
import { aabbOverlap, PHYSICS, stepPlayerPhysics } from "../src/engine/physics.js";
import { shotHits, stepBrain, stepGoo } from "../src/game/boss_brains.js";
import { bossBites, hitBoss, stepBossPass, stompWorth } from "../src/game/boss_pass.js";
import { createPlayer, touchEnemy, updateEnemies } from "../src/game/entities.js";
import { atGoal, isGoalOpen } from "../src/game/goal.js";
import { assistWind, createWorld, hazardHits, stepWorldAfter, stepWorldBefore } from "../src/game/world.js";

const DT = 1 / 60;
const KEEP = ["width", "height", "spawn", "goal", "platforms", "ladders", "hazards", "enemies", "softFalls", "windZones", "shelterBelowY", "shelters", "updrafts", "owlZones", "owlRest", "pickups", "rain", "aimFeathers", "catapult", "crystals", "ground", "shop", "loose", "shows"];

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
  const hurt = () => {
    if (player.invulnTimer > 0) return;
    player.hp -= 1;
    player.invulnTimer = 1.15;
    player.vy = -220;
    player.vx = -player.facing * 120;
    sim.hits += 1;
  };
  stepWorldAfter(world, level, player, DT, sim.elapsed, events);
  stepBossPass(level, world, boss, player, DT, events);
  for (const k of level.pickups || []) if (k.kind in player.abilities && aabbOverlap(player, { x: k.x, y: k.y, w: 20, h: 20 })) player.abilities[k.kind] = true;
  updateEnemies(level.enemies, level, DT, sim.elapsed);
  for (const e of level.enemies) if (e.alive && aabbOverlap(player, e)) {
    const how = touchEnemy(player, e);
    if (how === "stomp") e.alive = false;
    if (how === "stomp" || how === "spring") player.vy = -320;
    if (how === "hurt") hurt();
  }
  // Same order as the game: enemies, then the boss, then what the boss has thrown, then the street.
  if (boss?.active && !boss.defeated && !boss.passed) {
    stepBrain(boss, level, player, sim.shots, DT, sim.elapsed, events);
    const stomp = player.vy > 0 && player.prevY + player.h <= boss.y + 24;
    if (!boss.landed && aabbOverlap(player, boss)) {
      if (stomp) {
        player.vy = PHYSICS.BOUNCE_VEL;
        if (!sim.fight) sim.dead = true; // unless asked to fight, these runs never touch one
        else if (hitBoss(boss, world, stompWorth(boss))) boss.defeated = true;
      } else if (bossBites(boss, world)) hurt();
    }
    if (player.standingPlatform?.id !== boss.sail && shotHits(player, sim.shots)) hurt();
  }
  for (const h of level.hazards || []) if (hazardHits(h, player, sim.elapsed)) hurt();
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

const MOVES = [
  { x: 1 }, { x: 1, frames: 5 }, { x: 0, frames: 30 }, { x: -1 },
  { x: 1, jump: 30 }, { x: 1, jump: 8 }, { x: 0, jump: 30 }, { x: -1, jump: 30 }, { x: 1, jump: 30, stop: 14 }, { x: 1, jump: 30, stop: 24 }, { x: -1, jump: 30, stop: 14 },
];
const CLIMBS = [{ y: -1, frames: 30 }, { y: 1, frames: 30 }, { x: 1, jump: 30, y: -1 }, { x: -1, jump: 30, y: -1 }];
const LOW = [{ x: 0, crouch: true, frames: 24 }, { x: 1, crouch: true, frames: 40 }];
const EXTRA = {
  doubleJump: [{ x: 1, jump: 30, double: true }, { x: 0, jump: 30, double: true }, { x: -1, jump: 30, double: true }],
  airDash: [{ x: 1, jump: 30, dash: true }],
};

function key(sim) {
  const p = sim.player;
  const things = sim.level.platforms.map((q) => (q.push && q.push.state !== "rest" ? q.push.state.slice(0, 2) + Math.round(q.x / 24) : "") || (q.stood ? "s" : "") || (q.rise?.on ? `r${Math.round(q.y / 40)}` : "") || (q.glide?.leg ? "g" : "") || (q.feather?.aimed && q.feather.stuck ? `f${Math.round(q.x / 30)}.${Math.round(q.y / 30)}` : "") || (q.brittle && q.hidden ? "b" : "") || (q.blown ? `w${Math.round(q.x / 160)}` : "") || (q.feather?.aimed && q.feather.t !== undefined ? `t${Math.floor(q.feather.t * 3)}` : "") || (q.state || "")[0] || "").join("");
  const on = p.standingPlatform;
  const moving = on && (on.glide || on.vx || on.sink || on.blown || on.mail || on.tarp || on.pair) ? `${Math.round(on.x / 60)}` : "";
  return `${p.abilities.airDash ? 1 : 0}${p.abilities.doubleJump ? 1 : 0},${Math.round(p.x / 14)},${Math.round(p.y / 14)},${things},${moving},${sim.boss?.tier ?? ""},${sim.boss?.state?.slice(0, 2) ?? ""}${sim.boss?.plan?.length ?? ""}.${sim.boss?.round ?? ""}.${sim.boss?.hp ?? ""},${sim.world.owl ? sim.world.owl.state + sim.level.platforms.filter((w) => w.wall && !w.hidden).map((w) => w.hits).join("") : ""},${Math.floor(sim.elapsed / 2.5) % 3}`;
}

/** Waypoints for places where "further east" is not the way. Default: the exit. */
function distance(sim, route) {
  const p = sim.player;
  const at = [p.x + 14, p.y + 30];
  const gap = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) * 1.4;
  while (sim.leg < route.length - 1 && gap(at, route[sim.leg]) < 70) sim.leg += 1;
  let total = gap(at, route[sim.leg]);
  for (let i = sim.leg; i < route.length - 1; i++) total += gap(route[i], route[i + 1]) + 60;
  for (const q of sim.level.platforms) if (q.push && !q.push.stuck && ["rest", undefined].includes(q.push.state) && q.x > p.x - 900) total += 60;
  for (const w of sim.level.platforms) if (w.wall && !w.hidden) total += 90 * w.hits;
  if (sim.fight && sim.boss && !sim.boss.defeated) return 9000 + sim.boss.hp * 400 + Math.abs(sim.boss.x - p.x) * (sim.boss.state === "winded" ? 1 : 0.3);
  // Being carried is getting somewhere, whichever way it goes first.
  for (const w of sim.level.shows || []) if (w.kind === "flood") { const g = sim.level.platforms.find((q) => q.id === w.ride).glide; total += 700 * (g.path.length - (g.leg || 0)); if (g.leg > 0 && g.leg < g.path.length) return total; }
  // Waiting for him to run out of breath is getting somewhere.
  if (sim.boss?.sail && !sim.boss.passed && !sim.boss.defeated) total += 700 * (3 - Math.min(3, sim.boss.round || 0)) + 90 * (sim.boss.plan?.length || 0);
  if (sim.boss?.tiers && !sim.boss.passed) total += 260 * (sim.boss.tiers.length - (sim.boss.tier || 0));
  return total;
}

/** Returns { done, seconds, misses, hits, best } for a section. */
export function solve(section, { abilities = {}, from = null, budget = 14000, wantPath = false, fight = false, assist = false, late = 0, change = null, sim = null } = {}) {
  // `late`: he stands there that many frames before every move. `change`: things already done to the level.
  const goal = [section.goal.x + 16, section.goal.y + 58];
  const route = [...(section.route || []), goal];
  const first = sim ? structuredClone(sim) : start(section, abilities, from, assist);
  first.fight = fight;
  change?.(first.level);
  // From a lantern halfway along, start with the nearest waypoint, not the first.
  first.leg = 0;
  if (sim) from = { x: sim.player.x, y: sim.player.y };
  if (from) for (let i = 1; i < route.length; i++) {
    const far = (w) => Math.abs(w[0] - from.x - 14) + Math.abs(w[1] - from.y - 30) * 1.4;
    if (far(route[i]) < far(route[first.leg])) first.leg = i;
    if (i === route.length - 1 && far(route[first.leg]) > 700) first.leg = i;
  }
  for (let i = 0; i < 20; i++) step(first, none);
  if (first.done) return { done: true, seconds: first.elapsed, misses: first.misses, hits: first.hits, tries: 0, sim: first, path: null };
  first.cost = distance(first, route);
  const open = [{ sim: first, score: first.cost, path: null }];
  const seen = new Set([key(first)]);
  let best = first;
  
  for (let tries = 0; tries < budget && open.length; ) {
    let k = 0;
    for (let i = 1; i < open.length; i++) if (open[i].score < open[k].score) k = i;
    const node = open.splice(k, 1)[0];
    const p = node.sim.player;
    const ladder = (node.sim.level.ladders || []).some((l) => p.x + 14 >= l.x - 110 && p.x + 14 <= l.x + l.w + 110 && p.y + 30 >= l.y - 2 && p.y - 70 <= l.y + l.h);
    const own = node.sim.player.abilities;
    const moves = [...MOVES, ...(own.doubleJump ? EXTRA.doubleJump : []), ...(own.airDash ? EXTRA.airDash : []), ...(node.sim.level.hazards?.some((h) => h.duck) ? LOW : [])];
    for (const move of ladder ? [...moves, ...CLIMBS] : moves) {
      tries++;
      const sim = structuredClone(node.sim);
      for (let i = 0; i < late && !sim.done && !sim.dead && sim.player.onGround; i++) step(sim, none);
      if (sim.done || sim.dead) continue;
      perform(sim, move);
      if (sim.dead) continue;
      const path = wantPath ? { move, prev: node.path } : null;
      if (sim.done) return { done: true, seconds: sim.elapsed, misses: sim.misses, hits: sim.hits, tries, sim, path };
      const id = key(sim);
      if (seen.has(id)) continue;
      seen.add(id);
      const d = distance(sim, route);
      if (d < distance(best, route)) best = sim;
      open.push({ sim, score: d + sim.elapsed * 9 + sim.misses * 160 + sim.hits * 70, path });
    }
  }
  return { done: false, best: [Math.round(best.player.x), Math.round(best.player.y + 30), best.leg], seconds: best.elapsed, boss: best.boss && { tier: best.boss.tier, state: best.boss.state, passed: best.boss.passed } };
}

/** Holds Right (and optionally hops) and nothing else. */
export function holdRight(section, abilities = {}, hop = false, seconds = 60) {
  const sim = start(section, abilities);
  for (let i = 0; i < seconds * 60 && !sim.done && !sim.dead; i++) {
    const jump = hop && sim.player.onGround && i % 50 === 0;
    step(sim, { ...none, moveX: 1, jumpPressed: jump, jumpHeld: hop });
  }
  return { done: sim.done, x: Math.round(sim.player.x), seconds: sim.elapsed };
}

/** Every button, frame by frame, for a list of moves: to be replayed in the real game. */
export function record(section, abilities, moves) {
  const sim = start(section, abilities);
  const keys = [];
  const spots = [];
  const note = (s, i) => {
    keys.push((i.moveX < 0 ? 1 : 0) | (i.moveX > 0 ? 2 : 0) | (i.moveY < 0 ? 4 : 0) | (i.moveY > 0 ? 8 : 0) | (i.jumpHeld || i.jumpPressed ? 16 : 0) | (i.jumpPressed ? 32 : 0) | (i.dashPressed ? 64 : 0) | (i.crouch ? 128 : 0));
    spots.push(Math.round(s.player.x), Math.round(s.player.y));
  };
  for (let i = 0; i < 20; i++) {
    step(sim, none);
    note(sim, none);
  }
  for (const move of moves) perform(sim, move, note);
  return { keys, spots, done: sim.done };
}
