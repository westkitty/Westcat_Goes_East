import assert from "node:assert/strict";
import test from "node:test";
import { findLadder, PHYSICS, stepPlayerPhysics, updatePlatformStates } from "../src/engine/physics.js";
import { createPlayer } from "../src/game/entities.js";
import { isGoalOpen } from "../src/game/goal.js";
import { cloneLevel, LEVELS } from "../src/levels/index.js";

const DT = 1 / 60;
const pad = (o = {}) => ({ moveX: 0, moveY: 0, crouch: false, jumpPressed: false, jumpReleased: false, dashPressed: false, ...o });

function run(level, player, frames, input = () => pad(), events = {}) {
  for (let i = 0; i < frames; i++) {
    updatePlatformStates(level.platforms, DT, i * DT);
    stepPlayerPhysics(player, input(i), level, DT, events);
  }
  return player;
}
const world = (platforms, extra = {}) => ({ width: 2000, height: 600, platforms, ladders: [], ...extra });
const feet = (p) => p.y + p.h;

test("air wind moves an airborne cat and never a standing one", () => {
  const air = run(world([]), createPlayer({ x: 400, y: 0 }), 30, undefined, { airWind: 60 });
  assert.ok(air.x - 400 > 24, `drifted ${air.x - 400}`);
  const ground = run(world([{ x: 0, y: 330, w: 2000, h: 20 }]), createPlayer({ x: 400, y: 300 }), 60, undefined, { airWind: 60 });
  assert.ok(Math.abs(ground.x - 400) < 1);
});

test("Kinsol: every hatch works downward and back up through the real deck", () => {
  let n = 0;
  for (const section of LEVELS[4].sections) for (const lad of section.ladders) {
    const deck = section.platforms.find((q) => q.y === lad.y && q.x < lad.x && q.x + q.w > lad.x + lad.w);
    if (!deck) continue;
    n++;
    const lvl = cloneLevel(section);
    lvl.windZones = [];
    const p = run(lvl, createPlayer({ x: lad.x - 4, y: lad.y - 30 }), 150, () => pad({ moveY: 1, crouch: true }));
    assert.ok(feet(p) > lad.y + 60, `${section.name} hatch at ${lad.x}`);
    run(lvl, p, 150, (i) => pad({ moveY: -1, jumpPressed: i === 0 }));
    assert.equal(feet(p), lad.y);
    assert.equal(p.onGround, true);
  }
  assert.ok(n >= 4, `${n} hatches`);
});

test("a climber cannot step sideways into the deck", () => {
  const lvl = world([{ x: 0, y: 200, w: 400, h: 40 }, { x: 0, y: 360, w: 400, h: 20 }], { ladders: [{ x: 200, y: 200, w: 20, h: 160 }] });
  const p = createPlayer({ x: 196, y: 330 });
  for (let i = 0; i < 200; i++) {
    stepPlayerPhysics(p, pad({ moveY: -1, moveX: 1 }), lvl, DT);
    if (!p.climbing) assert.ok(feet(p) <= 200 || p.y >= 240, `inside the deck at ${p.y}`);
  }
});

test("Down + Jump drops through a one-way platform, but not a solid one", () => {
  const tap = (i) => pad({ moveY: 1, crouch: true, jumpPressed: i === 10 });
  assert.equal(feet(run(world([{ x: 0, y: 300, w: 900, h: 20 }, { x: 100, y: 240, w: 200, h: 16, oneWay: true }]), createPlayer({ x: 150, y: 210 }), 60, tap)), 300);
  assert.equal(feet(run(world([{ x: 0, y: 300, w: 900, h: 20 }]), createPlayer({ x: 150, y: 270 }), 90, tap)), 300);
});

test("a cracked branch carries its rider down and stays where it lodges", () => {
  const limb = { kind: "branch", state: "cracked", oneWay: true, x: 100, y: 200, w: 110, h: 14, crackDelay: 0.4, lodge: { x: 190, y: 280 } };
  const p = run(world([limb]), createPlayer({ x: 140, y: 170 }), 120);
  assert.equal(limb.state, "lodged");
  assert.equal(feet(p), 280);
  assert.ok(p.x - 140 > 85, "rode it sideways");
  run(world([limb]), p, 300);
  assert.equal(limb.state, "lodged");
});

test("a drifting log carries its rider and recycles without dragging them", () => {
  const log = { kind: "drifting", oneWay: true, x: 100, y: 300, w: 96, h: 16, vx: 50, minX: 100, maxX: 300 };
  const p = createPlayer({ x: 130, y: 270 });
  run(world([log]), p, 60);
  assert.ok(Math.abs(p.x - 180) < 3, `carried to ${p.x}`);
  const before = p.x;
  run(world([log]), p, 200);
  assert.ok(p.x >= before, "never thrown backward");
});

test("being carried into a wall never puts the cat inside or on top of it", () => {
  const log = { kind: "drifting", oneWay: true, x: 100, y: 300, w: 200, h: 16, vx: 60, minX: 0, maxX: 900 };
  const wall = { x: 320, y: 200, w: 60, h: 200 };
  const p = run(world([log, wall]), createPlayer({ x: 250, y: 270 }), 90);
  assert.ok(p.x + p.w <= 320.01);
  assert.ok(feet(p) > 250);
});

test("springs launch at full strength even if Jump is released", () => {
  const lvl = world([{ x: 0, y: 400, w: 200, h: 14, oneWay: true, spring: 520 }]);
  const p = createPlayer({ x: 60, y: 340 });
  let top = Infinity;
  run(lvl, p, 80, (i) => {
    top = Math.min(top, feet(p));
    return pad({ jumpReleased: i === 25 });
  });
  assert.ok(400 - top > 115, `rose ${400 - top}`);
});

test("slick walls give no wall-slide; ordinary walls still do", () => {
  for (const slick of [true, false]) {
    const p = createPlayer({ x: 172, y: 100 });
    run(world([{ x: 200, y: 0, w: 48, h: 500, slick }]), p, 20, () => pad({ moveX: 1 }));
    assert.equal(p.wallDir, slick ? 0 : 1);
    assert.equal(p.vy > PHYSICS.WALL_SLIDE_SPEED, slick);
  }
});

test("the exit has one open/closed answer", () => {
  const level = { goal: { requiresBoss: true } };
  assert.equal(isGoalOpen(level, null), false);
  assert.equal(isGoalOpen(level, { defeated: true }), true);
  assert.equal(isGoalOpen({ goal: {} }), true);
  assert.equal(isGoalOpen({}), false);
});

test("findLadder needs the cat's middle on the rungs", () => {
  const lad = { x: 100, y: 100, w: 20, h: 100 };
  assert.equal(findLadder({ x: 96, y: 120, w: 28, h: 30 }, [lad]), lad);
  assert.equal(findLadder({ x: 60, y: 120, w: 28, h: 30 }, [lad]), null);
});

