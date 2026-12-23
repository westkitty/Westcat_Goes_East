/** Level 1: nobody is ever shut in behind a box. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { aabbOverlap } from "../src/engine/physics.js";
import { LEVELS, abilitiesBefore } from "../src/levels/index.js";
import { perform, solve, start, step } from "./campaign_player.mjs";

const NONE = { moveX: 0, moveY: 0, crouch: false, jumpPressed: false, jumpHeld: false, jumpReleased: false, dashPressed: false };
const OFFICE = LEVELS[0].sections.map((sec, j) => ({ sec, i: 0, j, name: sec.name }));

/** Every push box as it might be found: untouched, or already over the edge. */
function tip(level) {
  for (const p of level.platforms) {
    if (p.push && !p.tidy && !p.carriedBy) {
      if (p.push.to) Object.assign(p, { x: p.push.to.x, y: p.push.to.y, hidden: false });
      else p.hidden = true;
      p.push.state = p.push.to ? "placed" : "done";
    }
    if (p.rise) Object.assign(p, { y: p.rise.toY, hidden: false }), (p.rise.on = true);
  }
}

test("Level 1: from beside, behind and between every box, before and after it is pushed, he reaches the way out", () => {
  let tried = 0;
  for (const { sec, i, j, name } of OFFICE) {
    for (const change of [null, tip]) {
      const level = structuredClone({ platforms: sec.platforms });
      change?.(level);
      const seen = new Set();
      for (const box of level.platforms.filter((p) => p.push && !p.hidden)) {
        const floors = level.platforms.filter((p) => !p.hidden && !p.push && !p.oneWay && !p.partOf && p.y >= box.y && p.x < box.x + box.w + 160 && p.x + p.w > box.x - 160);
        for (const floor of floors) {
          for (const x of [box.x - 60, box.x + box.w + 4, box.x + box.w + 50]) {
            const y = floor.y - 30;
            if (x < Math.max(0, floor.x - 20) || x > floor.x + floor.w - 8 || level.platforms.some((q) => !q.oneWay && !q.hidden && aabbOverlap({ x, y: y - 1, w: 28, h: 30 }, q))) continue;
            if (seen.has(`${Math.round(x / 30)},${y}`)) continue;
            seen.add(`${Math.round(x / 30)},${y}`);
            const run = solve(sec, { abilities: abilitiesBefore(i, j), from: { x, y }, change, budget: 30000 });
            assert.ok(run.done, `${name}: ${box.id} ${change ? "tipped" : "untouched"}, from ${Math.round(x)},${floor.y}: ${JSON.stringify(run.best)}`);
            tried += 1;
          }
        }
      }
    }
  }
  assert.ok(tried >= 40, `${tried} places behind boxes tried`);
});

test("the pocket between the two cabinets has a way up", () => {
  const sec = LEVELS[0].sections[0];
  const room = sec.rooms.find((r) => r.name === "This one or that one");
  for (const change of [null, tip]) {
    const sim = start(sec, {}, { x: room.x + 514, y: 274 });
    change?.(sim.level);
    for (let i = 0; i < 20; i++) step(sim, NONE);
    for (let i = 0; i < 3; i++) perform(sim, { x: 0, jump: 30 });
    assert.ok(sim.player.y + 30 <= 220, "three plain jumps and he is level with the box");
    perform(sim, { x: -1, jump: 30 });
    assert.ok(sim.player.x < room.x + 496, "and out over the top of it");
  }
});

