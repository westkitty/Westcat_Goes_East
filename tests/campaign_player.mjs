/**
 * Plays any campaign section by searching: tries short moves from each spot it reaches and
 * keeps the most promising. Same physics and world rules as the game.
 */
import { CLIMBS, distance, EXTRA, key, LOW, MOVES, none, perform, start, step } from "../src/game/rehearse.js";
export { none, perform, start, step };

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
