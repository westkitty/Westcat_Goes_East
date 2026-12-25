/** Andrew, 2026-12-25: fell off the reports chair, and it left half the reports standing in his way. */
import assert from "node:assert/strict";
import test from "node:test";
import { abilitiesBefore, LEVELS } from "../src/levels/index.js";
import { start, step } from "./campaign_player.mjs";

const NONE = { moveX: 0, moveY: 0, crouch: false, jumpPressed: false, jumpHeld: false, jumpReleased: false, dashPressed: false };
const office = LEVELS[0].sections[2];
const upTo = (sim, when, most = 900) => {
  for (let i = 0; i < most; i++) if (when()) return true; else step(sim, NONE);
  return when();
};
for (const after of [0.02, 0.2, 0.5, 1, 1.6, 2.2]) test(`falling off the reports chair ${after} s in still leaves the way open`, () => {
  const sim = start(office, abilitiesBefore(0, 2));
  const { level, player } = sim;
  const chair = level.platforms.find((p) => p.id === "chair4");
  const piles = level.platforms.filter((p) => p.brittle === "chair4");
  Object.assign(player, { x: chair.x + 16, y: chair.y - player.h, vx: 0, vy: 0 });
  assert.ok(upTo(sim, () => chair.glide.leg > 0), "it sets off with him on it");
  for (let i = 0; i < after * 60; i++) step(sim, NONE);
  Object.assign(player, { x: chair.x - 40, y: 784 - player.h, vx: 0, vy: 0, standingPlatform: null }); // off the back of it
  upTo(sim, () => piles.every((p) => p.hidden), 600);
  assert.deepEqual(piles.map((p) => Boolean(p.hidden)), piles.map(() => true), "every pile went");
  // And he can simply walk out.
  const far = piles.at(-1).x + 200;
  for (let i = 0; i < 1200 && player.x < far; i++) step(sim, { ...NONE, moveX: 1 });
  assert.ok(player.x >= far, `walked on, got to ${Math.round(player.x)}`);
});
