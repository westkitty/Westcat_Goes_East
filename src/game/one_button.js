/**
 * One button for everything. He walks the right way by himself, stops wherever walking stops
 * being a good idea, and waits. The button leaps: whichever leap gets furthest from there, tried
 * out ahead of time with the real rules. Pressing is the player's; where to land is his.
 * If the same few steps go wrong six times running he is carried to the next lantern.
 */
import { CLIMBS, distance, EXTRA, KEEP, key, LOW, MOVES, none, perform, step } from "./rehearse.js";

const WALKS = [{ x: 1, frames: 12 }, { x: -1, frames: 12 }];
const PUSHES = [{ x: 1, frames: 40 }, { x: -1, frames: 40 }, { x: 0, frames: 50 }];
export const GIVE_UP = 6;
const PATIENCE = 14; // seconds without getting any further

export function createPilot(section) {
  return { route: [...(section.route || []), [section.goal.x + 16, section.goal.y + 58]], leg: 0, plan: null, t: 0, think: 0, stopped: false, best: Infinity, tries: 0, been: new Map(), shy: new Set(), stale: 0, giveUp: false };
}

/** A copy of just what the rules need. */
function copy(state, pilot) {
  const level = {};
  for (const k of KEEP) if (state.level[k] !== undefined && k !== "pickups") level[k] = state.level[k];
  const { player, world, boss } = state;
  const sim = structuredClone({ level, player, world, boss: boss || null, shots: state.shots || [] });
  sim.level.enemies ||= [];
  return Object.assign(sim, { elapsed: state.elapsed, misses: 0, hits: 0, done: false, dead: false, leg: pilot.leg, assist: true });
}

const spot = (p) => `${Math.round(p.x / 28)},${Math.round(p.y / 28)}`;
/** Smaller is better: how far is left, what it cost, and whether he has only just been there. */
function worth(sim, pilot) {
  if (sim.dead) return Infinity;
  if (sim.done) return -9999;
  return distance(sim, pilot.route) + sim.misses * 700 + sim.hits * 260 + (pilot.been.get(spot(sim.player)) || 0) * 90;
}
function rehearse(from, pilot, move) {
  perform(from, move);
  return { move, sim: from, worth: worth(from, pilot) };
}
/** Looks a few leaps ahead, a little each step, so nothing ever stops to think. */
const PER_STEP = 5;
const ENOUGH = 190;
function* plot(state, pilot, here) {
  const root = { sim: copy(state, pilot), moves: [], worth: here };
  const open = [root];
  const seen = new Set([key(root.sim)]);
  let best = null;
  for (let n = 0; n < ENOUGH && open.length; ) {
    let k = 0;
    for (let i = 1; i < open.length; i++) if (open[i].worth + open[i].moves.length * 40 < open[k].worth + open[k].moves.length * 40) k = i;
    const node = open.splice(k, 1)[0];
    for (const move of leaps(node.sim)) {
      const r = rehearse(structuredClone(node.sim), pilot, move);
      n += 1;
      if (n % PER_STEP === 0) yield null;
      const id = key(r.sim);
      if (r.sim.dead || seen.has(id)) continue;
      seen.add(id);
      const found = { sim: r.sim, moves: [...node.moves, move], worth: r.worth };
      if (!best || found.worth < best.worth) best = found;
      if (r.sim.done || (r.worth < here - 60 && !r.sim.misses && !r.sim.hits && r.sim.player.onGround && n > 12)) return best;
      if (found.moves.length < 5) open.push(found);
    }
  }
  return best;
}
const leaps = (state) => {
  const { player: p, level } = state;
  const own = p.abilities;
  const ladder = (level.ladders || []).some((l) => p.x + 14 >= l.x - 110 && p.x + 14 <= l.x + l.w + 110 && p.y + 30 >= l.y - 2 && p.y - 70 <= l.y + l.h);
  return [...MOVES.filter((m) => m.jump), ...PUSHES, ...(own.doubleJump ? EXTRA.doubleJump : []), ...(own.airDash ? EXTRA.airDash : []), ...(ladder ? CLIMBS : []), ...(level.hazards?.some((h) => h.duck) ? LOW : [])];
};

/** Which buttons are down this step, for a move that began `i` steps ago. The same shapes `perform` tries out. */
function buttons(plan, p) {
  const { move } = plan;
  const i = plan.i++;
  const input = { ...none, moveX: move.x || 0, moveY: move.y || 0, crouch: Boolean(move.crouch) };
  if (move.jump) {
    input.jumpPressed = i === 0;
    input.jumpHeld = i < move.jump;
    input.jumpReleased = i === move.jump;
    if (!plan.second && ((move.double && i > 8) || (move.dash && i > 6)) && p.vy > -60) {
      plan.second = true;
      if (move.double) input.jumpPressed = input.jumpHeld = true;
      else input.dashPressed = true;
    }
    if (move.back && i > 26) input.moveX = -move.x;
    if (move.stop && i > move.stop) input.moveX = 0;
  }
  const settled = p.onGround || p.climbing;
  const flung = i > 12 && p.vy < -200 && plan.vy > 0; // came down on something springy
  plan.vy = p.vy;
  plan.over = flung || i > 150 || (move.jump ? i > 4 && settled : i >= (move.frames || 14) - 1 && (settled || i > 104));
  return input;
}

/** `pressed` is the button going down. Returns what the ordinary controls would have been. */
export function steer(pilot, state, pressed, dt) {
  const { player: p } = state;
  pilot.t += dt;
  pilot.stale = (pilot.stale || 0) + dt;
  // A fall is a try too, and where he walked off is somewhere to stop next time.
  if (state.fell) {
    pilot.tries += 1;
    pilot.plan = pilot.next = pilot.plotting = null;
    if (pilot.walkedFrom) pilot.shy.add(pilot.walkedFrom);
    pilot.think = 0;
  }
  if (pilot.stale > PATIENCE || pilot.tries > GIVE_UP) {
    pilot.giveUp = true;
    return none;
  }
  if (pilot.plan && !pilot.plan.over) return buttons(pilot.plan, p);
  pilot.plan = null;
  if (pressed) pilot.wants = 0.5; // a little early is fine
  else pilot.wants = Math.max(0, (pilot.wants || 0) - dt);
  if (!p.onGround && !p.climbing) {
    // Thrown up by something springy: pick a way to lean, once a bounce.
    pilot.air = (pilot.air || 0) + dt;
    if (pilot.air < 0.12) return none;
    pilot.air = 0;
    let best = null;
    for (const x of [1, -1, 0]) for (const extra of [{}, { stop: 14 }]) {
      const move = { x, frames: 20, ...extra };
      const r = rehearse(copy(state, pilot), pilot, move);
      if (!r.sim.dead && (!best || r.worth < best.worth)) best = { ...r, move };
    }
    if (best) pilot.plan = { move: best.move, i: 0 };
    return best ? buttons(pilot.plan, p) : none;
  }
  pilot.air = 0;

  // Has it got him anywhere?
  const here = distance(Object.assign(pilot.eye ||= {}, { player: p, level: state.level, boss: state.boss, leg: pilot.leg }), pilot.route);
  pilot.leg = pilot.eye.leg;
  if (here < pilot.best - 24) Object.assign(pilot, { best: here, tries: 0, stale: 0 });

  const go = (move) => {
    pilot.plan = { move, i: 0 };
    pilot.stopped = false;
    pilot.think = 0;
    return buttons(pilot.plan, p);
  };
  if (pilot.plotting) {
    const { value, done } = pilot.plotting.next();
    if (!done) return none;
    pilot.plotting = null;
    if (value) {
      pilot.next = value.moves.slice(1);
      return go(value.moves[0]);
    }
    return none;
  }
  if (pilot.wants > 0) {
    pilot.wants = 0;
    // The leap he already had in mind, if it still works.
    const had = pilot.next?.shift();
    if (had) {
      const r = rehearse(copy(state, pilot), pilot, had);
      if (!r.sim.dead && !r.sim.misses && !r.sim.hits) return go(had);
      pilot.next = null;
    }
    pilot.tries += 1;
    pilot.been.set(spot(p), (pilot.been.get(spot(p)) || 0) + 1);
    pilot.plotting = plot(state, pilot, here);
    return none;
  }
  if (pilot.next?.length) return (pilot.stopped = true), none;
  pilot.think -= dt;
  if (pilot.think > 0) return pilot.stopped ? none : { ...none, moveX: pilot.way || 0 };
  // Walking is free, as long as it is getting somewhere and nothing bad is at the end of it.
  pilot.think = 0.1;
  const now = { ...none };
  let way = 0;
  let least = here - 6;
  for (const walk of WALKS) {
    const r = rehearse(copy(state, pilot), pilot, walk);
    const left = r.sim.done ? -1 : distance(r.sim, pilot.route);
    if (r.sim.misses || r.sim.hits || r.sim.dead || (!r.sim.player.onGround && !r.sim.done) || left >= least) continue;
    least = left;
    way = walk.x;
  }
  if (way && pilot.shy.has(spot(p))) way = 0;
  if (way) pilot.walkedFrom = spot(p);
  pilot.way = way;
  pilot.stopped = !way || pilot.stale > 5;
  now.moveX = way;
  return now;
}

/** The computer playing with one finger. `slow` is how long after he stops before it presses. */
export function playWithOneButton(sim, section, { seconds = 240, slow = 0.35, carry = null } = {}) {
  const pilot = createPilot(section);
  const carried = [];
  let waited = 0;
  let presses = 0;
  while (!sim.done && !sim.dead && sim.elapsed < seconds) {
    waited = pilot.stopped && !pilot.plan ? waited + 1 / 60 : 0;
    const press = waited > slow;
    if (press) (waited = 0), (presses += 1);
    const before = sim.misses;
    step(sim, steer(pilot, sim, press, 1 / 60));
    sim.fell = sim.misses > before;
    if (pilot.giveUp) {
      carried.push(Math.round(sim.player.x));
      if (!carry?.(sim, pilot)) break;
    }
  }
  return { done: sim.done, seconds: Math.round(sim.elapsed), presses, carried, x: Math.round(sim.player.x), misses: sim.misses, hits: sim.hits };
}
