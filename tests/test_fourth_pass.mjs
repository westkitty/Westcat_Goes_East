import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createPlayer, spawnFloatingText } from "../src/game/entities.js";
import { stepPlayerPhysics } from "../src/engine/physics.js";

test("words that pop up never sit on top of each other", () => {
  const pops = [];
  for (const [t, x, y] of [["+100", 100, 200], ["+150", 104, 202], ["CHECKPOINT!", 96, 199], ["TRY AGAIN", 100, 195], ["TRY AGAIN", 101, 196]]) spawnFloatingText(pops, x, y, t);
  assert.equal(pops.filter((p) => p.text === "TRY AGAIN").length, 1);
  const ys = pops.map((p) => p.y).sort((a, b) => a - b);
  for (let i = 1; i < ys.length; i++) assert.ok(ys[i] - ys[i - 1] >= 12.9, ys.join());
});

test("a dash that clips the end of a plank lands on it, and a dash well below goes by", () => {
  const go = (under) => {
    const plank = { x: 200, y: 100, w: 120, h: 12, oneWay: true };
    const p = createPlayer({ x: 160, y: 60 }, { dash: true });
    Object.assign(p, { x: 160, y: 100 + under - p.h, vx: 375, vy: 0, onGround: false, dashTimer: 0.18, facing: 1 });
    const input = { moveX: 1, moveY: 0 };
    let on = false;
    for (let i = 0; i < 12; i++) { stepPlayerPhysics(p, input, { width: 900, height: 900, platforms: [plank], ladders: [] }, 1 / 60, {}); on ||= p.standingPlatform === plank && p.onGround; }
    return on;
  };
  assert.equal(go(11), true);
  assert.equal(go(24), false);
});

test("nothing close to the camera is drawn out of plain shapes any more", () => {
  const near = fs.readFileSync(new URL("../src/game/near.js", import.meta.url), "utf8");
  assert.doesNotMatch(near, /ellipse|chunky/);
});
