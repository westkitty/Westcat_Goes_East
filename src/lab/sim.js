/** Runs one test room. Pure: input in, state out. The browser and the tests share it. */
import { aabbOverlap, stepPlayerPhysics, updatePlatformStates } from "../engine/physics.js";
import { createPlayer } from "../game/entities.js";
import { createOwl, stepLogs, stepOwl, stepPushables, windAt } from "../game/gimmicks.js";
import { isGoalOpen } from "../game/goal.js";
import { applySoftFall, trackFooting } from "../game/soft_fall.js";

const NO_INPUT = {
  moveX: 0,
  moveY: 0,
  crouch: false,
  jumpPressed: false,
  jumpReleased: false,
  dashPressed: false,
};

export function createRoomState(room) {
  const level = structuredClone(room);
  return {
    level,
    player: createPlayer(level.spawn, level.abilities),
    footing: { ...level.spawn },
    respawn: { ...level.spawn },
    owl: level.owlZones ? createOwl() : null,
    wind: { force: 0, next: 0, sheltered: false, steady: true },
    pushing: null,
    elapsed: 0,
    settle: 0,
    coins: 0,
    misses: 0,
    restarts: 0,
    done: false,
    events: [],
  };
}

export function stepRoom(state, rawInput, dt) {
  state.events = [];
  if (state.done) return state;
  const { level, player, events } = state;
  state.elapsed += dt;
  player.animTime += dt;
  state.settle = Math.max(0, state.settle - dt);
  const input = state.settle > 0 ? NO_INPUT : rawInput;
  state.input = input;

  updatePlatformStates(level.platforms, dt, state.elapsed);
  stepLogs(level, player, dt, state.elapsed);
  state.pushing = stepPushables(level, player, input, dt, events);
  state.wind = windAt(level, player, state.elapsed);

  stepPlayerPhysics(player, input, level, dt, {
    airWind: state.wind.sheltered ? 0 : state.wind.force,
    onJump: (isDouble) => events.push({ type: isDouble ? "doubleJump" : "jump" }),
    onLand: (force) => events.push({ type: "land", force }),
    onSpring: () => events.push({ type: "spring" }),
  });
  if (state.owl) stepOwl(level, state.owl, player, dt, events);

  trackFooting(player, state.footing);
  if (applySoftFall(player, level.softFalls, state.footing)) {
    state.misses += 1;
    state.settle = 0.3;
    events.push({ type: "splash" });
  }
  if (player.hp <= 0) {
    player.hp = player.maxHp;
    Object.assign(player, state.respawn, { vx: 0, vy: 0, invulnTimer: 1 });
    state.restarts += 1;
    state.settle = 0.3;
    events.push({ type: "restart" });
  }

  for (const c of level.coins) {
    if (!c.collected && aabbOverlap(player, { x: c.x, y: c.y, w: 16, h: 16 })) {
      c.collected = true;
      state.coins += 1;
      events.push({ type: "coin" });
    }
  }
  for (const cp of level.checkpoints) {
    if (!cp.activated && aabbOverlap(player, { x: cp.x, y: cp.y - 16, w: 24, h: 48 })) {
      cp.activated = true;
      state.respawn = { x: cp.x, y: cp.y };
      events.push({ type: "checkpoint" });
    }
  }
  if (isGoalOpen(level) && aabbOverlap(player, level.goal)) {
    state.done = true;
    events.push({ type: "done" });
  }
  return state;
}

/** What the coworkers will inherit: how the player left the last two limbs. */
export function readTrace(state) {
  const lodged = (id) => state.level.platforms.find((p) => p.id === id)?.state === "lodged";
  return { high: lodged("high"), low: lodged("low") };
}
