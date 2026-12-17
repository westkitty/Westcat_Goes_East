import assert from "node:assert/strict";
import test from "node:test";
import { applyRadialDeadzone } from "../src/engine/input.js";
import { aabbOverlap, PHYSICS, stepPlayerPhysics, updatePlatformStates } from "../src/engine/physics.js";
import { createPlayer } from "../src/game/entities.js";

test("applyRadialDeadzone zeroes small inputs and scales edge smoothly", () => {
  assert.deepEqual(applyRadialDeadzone(0.1, 0.1, 0.25), { x: 0, y: 0 });
  const edge = applyRadialDeadzone(1, 0, 0.25);
  assert.ok(Math.abs(edge.x - 1) < 1e-6);
  assert.ok(Math.abs(edge.y) < 1e-6);
});

test("player lands on static platform and jumps with coyote time", () => {
  const world = {
    width: 800,
    height: 720,
    platforms: [{ x: 0, y: 400, w: 800, h: 100 }],
    ladders: [],
  };
  const player = createPlayer({ x: 100, y: 340 });
  const idleInput = { moveX: 0, moveY: 0, crouch: false, jumpPressed: false, jumpReleased: false };

  for (let i = 0; i < 20; i++) {
    stepPlayerPhysics(player, idleInput, world, 1 / 60);
  }
  assert.equal(player.onGround, true);
  assert.equal(player.y + player.h, 400);

  // Jump
  stepPlayerPhysics(player, { ...idleInput, jumpPressed: true }, world, 1 / 60);
  assert.equal(player.onGround, false);
  assert.ok(player.vy < 0);
});

test("collapsing platform shakes then falls and respawns", () => {
  const plats = [{ kind: "collapsing", x: 100, y: 300, w: 120, h: 24, collapseDelay: 0.2, respawnTime: 0.5, state: "solid" }];
  const world = { width: 800, height: 720, platforms: plats, ladders: [] };
  const player = createPlayer({ x: 120, y: 266 });
  const idleInput = { moveX: 0, moveY: 0, crouch: false, jumpPressed: false, jumpReleased: false };

  // Step onto platform
  for (let i = 0; i < 5; i++) {
    updatePlatformStates(plats, 1 / 60, i / 60);
    stepPlayerPhysics(player, idleInput, world, 1 / 60);
  }
  assert.equal(plats[0].state, "shaking");

  // Advance past collapseDelay
  for (let i = 0; i < 20; i++) {
    updatePlatformStates(plats, 1 / 60, (5 + i) / 60);
  }
  assert.equal(plats[0].state, "fallen");

  // Advance past respawnTime
  for (let i = 0; i < 35; i++) {
    updatePlatformStates(plats, 1 / 60, (25 + i) / 60);
  }
  assert.equal(plats[0].state, "solid");
});

test("aabbOverlap detects intersection accurately", () => {
  assert.equal(aabbOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 9, y: 9, w: 10, h: 10 }), true);
  assert.equal(aabbOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 10, h: 10 }), false);
});

test("wall-slide caps fall speed and wall-jump kicks away from wall", () => {
  const world = {
    width: 800,
    height: 360,
    platforms: [{ x: 200, y: 100, w: 48, h: 260 }],
    ladders: [],
  };
  const player = createPlayer({ x: 172, y: 150 });
  player.vy = 260;
  // Hold right into wall for 3 frames
  for (let i = 0; i < 3; i++) {
    stepPlayerPhysics(player, { moveX: 1, moveY: 0, crouch: false, jumpPressed: false, jumpReleased: false }, world, 1 / 60);
  }
  assert.equal(player.wallDir, 1);
  assert.ok(player.vy <= PHYSICS.WALL_SLIDE_SPEED);

  // Wall-jump kicks left
  stepPlayerPhysics(player, { moveX: 1, moveY: 0, crouch: false, jumpPressed: true, jumpReleased: false }, world, 1 / 60);
  assert.ok(player.vx < 0);
  assert.ok(player.vy < 0);
});
