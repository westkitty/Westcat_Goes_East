/**
 * The Throw: climb the crown, walk out along a bough until it bows under you, let go.
 * Pure rules, no drawing: the browser and the tests share it. Nothing here can be failed.
 */
import { stepPlayerPhysics, updatePlatformStates } from "../engine/physics.js";
import { createPlayer } from "../game/entities.js";

export const BOUGH = { x: 300, y: 282, length: 400 };
export const RELEASE_FROM = 0.6; // past here, Jump lets go of the bough
export const LETS_GO_AFTER = 1.7; // wait at the tip and it throws you anyway
const RISE = 1700;
const RISE_TIME = 2.6;
const G = (2 * RISE) / RISE_TIME ** 2;
const V = G * RISE_TIME;
const DROP = 380;
export const FLIGHT = RISE_TIME + Math.sqrt((2 * DROP) / G);
const TRAVEL = 1500;
const STEER = 78;

const limb = (x, y, w, extra = {}) => ({ x, y, w, h: 14, oneWay: true, limb: true, ...extra });

export const TREE = {
  id: "throw",
  name: "The Throw",
  width: 900,
  height: 1080,
  spawn: { x: 90, y: 970 },
  platforms: [
    { x: 0, y: 1000, w: 900, h: 80 },
    limb(150, 944, 150),
    limb(350, 890, 150),
    limb(160, 836, 140),
    limb(360, 782, 140, { spring: 570 }),
    limb(170, 660, 140),
    limb(350, 606, 140),
    limb(150, 552, 140, { spring: 650 }),
    limb(345, 390, 150),
    limb(185, 336, 125),
    limb(228, 282, 84, { crown: true }),
  ],
  ladders: [],
};

const FISH = Array.from({ length: 16 }, (_, i) => ({
  at: 0.18 + i * 0.205,
  side: Math.round(Math.sin(i * 0.78) * 60),
  got: false,
}));

export function createThrow() {
  const level = structuredClone(TREE);
  return {
    level,
    phase: "climb", // climb | bough | wind | fly | top
    player: createPlayer(level.spawn),
    elapsed: 0,
    clock: 0, // seconds in this phase
    bend: 0,
    bendV: 0,
    hop: 0,
    hopV: 0,
    held: 0,
    creak: 0,
    flight: null,
    fish: structuredClone(FISH),
    coins: 0,
    topDip: 0,
    topDipV: 0,
    events: [],
  };
}

export const boughU = (x) => Math.max(0, Math.min(1, (x - BOUGH.x) / BOUGH.length));
/** Height of the bough's top at a point along it. It grows upward, then sags under load. */
export const boughY = (u, bend) => BOUGH.y - 24 * u + bend * u ** 1.8;

/** World seconds per real second. The top of the arc is where everything hangs. */
export function timeScale(t) {
  const d = Math.min(1, Math.abs(t - RISE_TIME) / 0.62);
  return 0.17 + 0.83 * d * d * (3 - 2 * d);
}
export const isHanging = (state) => state.phase === "fly" && Math.abs(state.flight.t - RISE_TIME) < 0.4;

export function flightPoint(flight, t) {
  const settle = Math.min(1, Math.max(0, (FLIGHT - t) / 0.7));
  return {
    x: flight.x + TRAVEL * (t / FLIGHT) + flight.steer * settle,
    y: flight.y - V * t + 0.5 * G * t * t,
    vy: -V + G * t,
  };
}
export const landingSpot = (from) => ({ x: from.x + TRAVEL, y: from.y - RISE + DROP });

function go(state, phase) {
  state.phase = phase;
  state.clock = 0;
}

function letGo(state) {
  const p = state.player;
  go(state, "wind");
  state.from = { x: p.x + p.w / 2 };
  state.events.push({ type: "loose" });
}

function stepClimb(state, input, dt) {
  const p = state.player;
  updatePlatformStates(state.level.platforms, dt, state.elapsed);
  stepPlayerPhysics(p, input, state.level, dt, {
    onJump: () => state.events.push({ type: "jump" }),
    onLand: (force) => state.events.push({ type: "land", force }),
    onSpring: (platform) => state.events.push({ type: "spring", platform }),
  });
  const mid = p.x + p.w / 2;
  const onCrown = p.onGround && p.standingPlatform?.crown;
  if (onCrown && mid > BOUGH.x + 4 && input.moveX > 0) {
    go(state, "bough");
    state.hop = state.hopV = 0;
    state.events.push({ type: "bough" });
  }
}

function stepBough(state, input, dt) {
  const p = state.player;
  const u = boughU(p.x + p.w / 2);
  const top = 118 - 62 * u; // careful feet near the end
  const want = input.moveX * top;
  p.vx += Math.max(-900 * dt, Math.min(900 * dt, want - p.vx));
  if (Math.abs(input.moveX) > 0.1) p.facing = Math.sign(input.moveX);
  const tip = BOUGH.x + BOUGH.length - 6 - p.w / 2;
  p.x += p.vx * dt;
  if (p.x >= tip) {
    p.x = tip;
    p.vx = 0; // nowhere left to walk, even if right is still held
  }

  if (input.jumpPressed) {
    if (u > RELEASE_FROM) return letGo(state);
    if (state.hop === 0) {
      state.hopV = 230;
      state.events.push({ type: "jump" });
    }
  }
  if (state.hop > 0 || state.hopV > 0) {
    state.hopV -= 900 * dt;
    state.hop = Math.max(0, state.hop + state.hopV * dt);
    if (state.hop === 0) {
      state.bendV += 120 * u;
      state.hopV = 0;
      state.events.push({ type: "land", force: 0.4 });
    }
  }

  const load = state.hop > 0 ? 0 : 158 * u ** 1.5;
  state.bendV += ((load - state.bend) * 52 - state.bendV * 5.2) * dt;
  state.bend += state.bendV * dt;

  state.creak -= dt;
  if (u > 0.35 && state.creak <= 0 && (Math.abs(p.vx) > 12 || state.held > 0)) {
    state.creak = 0.62 - u * 0.3;
    state.events.push({ type: "creak", amount: u });
  }
  state.held = u > 0.9 && Math.abs(p.vx) < 14 ? state.held + dt : 0;
  if (state.held > LETS_GO_AFTER) return letGo(state);

  p.y = boughY(u, state.bend) - p.h - state.hop;
  p.vy = -state.hopV;
  p.onGround = state.hop === 0;
  if (p.x + p.w / 2 < BOUGH.x) {
    p.y = BOUGH.y - p.h;
    p.vy = 0;
    p.standingPlatform = state.level.platforms.find((q) => q.crown);
    go(state, "climb");
  }
  return undefined;
}

/** One-button play: he finds the way up and along by himself, waiting at each edge for the press that jumps. */
export function climbByOne(state, pressed) {
  // The finger's own signals stay out of it: letting go of a real button would cut the leap short.
  return { moveY: 0, crouch: false, jumpHeld: false, jumpPressed: false, jumpReleased: false, dashPressed: false, dashDir: 0, yowlPressed: false, ...finger(state, pressed) };
}
function finger(state, pressed) {
  const p = state.player;
  const mid = p.x + p.w / 2;
  if (state.phase === "bough") return { moveX: 1, jumpPressed: pressed, jumpHeld: pressed };
  if (state.phase === "fly") {
    const fish = state.fish.find((c) => !c.got && c.at > state.flight.t);
    return { moveX: fish ? Math.max(-1, Math.min(1, (fish.side - state.flight.steer) / 20)) : 0 };
  }
  if (state.phase !== "climb") return { moveX: 0 };
  const limbs = state.level.platforms;
  const feet = p.y + p.h;
  if (p.onGround) state.stood = Math.max(0, limbs.findIndex((l) => Math.abs(l.y - feet) < 4 && mid > l.x - 14 && mid < l.x + l.w + 14));
  // A springy limb throws him before he has stood on it.
  else if (p.vy < -450) {
    const sprung = limbs.findIndex((l) => l.spring && Math.abs(l.y - feet) < 60 && mid > l.x - 14 && mid < l.x + l.w + 14);
    if (sprung > 0) state.stood = sprung;
  }
  const from = limbs[state.stood || 0];
  const to = limbs[(state.stood || 0) + 1] || from;
  if (from.crown) return { moveX: 1 };
  const goal = to.x + to.w / 2;
  const toward = Math.sign(goal - mid);
  if (!p.onGround) {
    // Up past the edge of it first, then over it.
    return { moveX: Math.abs(goal - mid) < 10 ? 0 : toward, jumpHeld: true };
  }
  const edge = from === limbs[0] ? to.x - 14 : toward > 0 ? from.x + from.w - 8 : from.x + 8;
  const left = edge - mid;
  // A press before he is in place is remembered, so no rhythm can keep him hopping on the spot.
  state.meant ||= pressed;
  const under = from !== limbs[0] && mid > to.x + 12 && mid < to.x + to.w - 12; // straight up from here
  const ready = under || Math.abs(left) < 6;
  const leap = ready && state.meant;
  if (leap) state.meant = false;
  return { moveX: ready ? 0 : Math.max(-1, Math.min(1, left / 24)), jumpPressed: leap, jumpHeld: leap };
}

const WIND_UP = 0.42;
function stepWind(state, dt) {
  const p = state.player;
  // One last deep dip: the crouch before the leap, done by the whole tree.
  state.bend += (196 - state.bend) * Math.min(1, dt * 10);
  p.vx = 0;
  p.y = boughY(boughU(p.x + p.w / 2), state.bend) - p.h;
  if (state.clock < WIND_UP) return;
  go(state, "fly");
  state.flight = { t: 0, x: p.x + p.w / 2, y: p.y + p.h, steer: 0, steerV: 0 };
  state.bendV = -2600;
  p.onGround = false;
  p.facing = 1;
  state.events.push({ type: "throw" });
}

function springBack(state, dt) {
  state.bendV += (-state.bend * 210 - state.bendV * 3.4) * dt;
  state.bend += state.bendV * dt;
}

function stepFly(state, input, dt) {
  const f = state.flight;
  const p = state.player;
  springBack(state, dt);
  const before = f.t;
  f.t = Math.min(FLIGHT, f.t + dt * timeScale(f.t));
  if (before < RISE_TIME - 0.4 && f.t >= RISE_TIME - 0.4) state.events.push({ type: "hang" });
  f.steerV += (input.moveX * 190 - f.steerV) * Math.min(1, dt * 5);
  f.steer = Math.max(-STEER, Math.min(STEER, f.steer + f.steerV * dt));
  const at = flightPoint(f, f.t);
  p.x = at.x - p.w / 2;
  p.y = at.y - p.h;
  p.vy = at.vy;
  p.vx = TRAVEL / FLIGHT;
  for (const c of state.fish) {
    if (c.got || Math.abs(c.at - f.t) > 0.05 || Math.abs(c.side - f.steer) > 34) continue;
    c.got = true;
    state.coins += 1;
    state.events.push({ type: "coin" });
  }
  if (f.t < FLIGHT) return;
  go(state, "top");
  const spot = landingSpot(f);
  p.x = spot.x - p.w / 2;
  p.y = spot.y - p.h;
  p.vx = p.vy = 0;
  p.onGround = true;
  state.topDipV = 210;
  state.events.push({ type: "top" });
}

function stepTop(state, dt) {
  state.topDipV += (-state.topDip * 95 - state.topDipV * 6) * dt;
  state.topDip += state.topDipV * dt;
  const p = state.player;
  p.y = landingSpot(state.flight).y - p.h + state.topDip;
}

export function stepThrow(state, input, dt) {
  state.events = [];
  state.elapsed += dt;
  state.clock += dt;
  const p = state.player;
  p.animTime += dt;
  p.prevX = p.x;
  p.prevY = p.y;
  if (state.phase === "climb") stepClimb(state, input, dt);
  else if (state.phase === "bough") stepBough(state, input, dt);
  else if (state.phase === "wind") stepWind(state, dt);
  else if (state.phase === "fly") stepFly(state, input, dt);
  else {
    springBack(state, dt);
    stepTop(state, dt);
  }
  return state;
}
