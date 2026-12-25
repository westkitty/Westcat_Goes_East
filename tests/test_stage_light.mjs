import test from "node:test";
import assert from "node:assert/strict";
import { inBeam, litLamps, moodAt } from "../src/game/stage_light.js";

const ORDER = ["office1", "office2", "office3", "duncan1", "duncan6", "river1", "river6", "trees1", "trees5", "trestle1", "trestle5", "owl1", "owl3", "bay"];

test("each room leaves in the colours the next one opens in", () => {
  for (const [a, b] of [["office3", "duncan1"], ["duncan6", "river1"], ["river6", "trees1"], ["trees5", "trestle1"], ["trestle5", "owl1"], ["owl3", "bay"]]) assert.deepEqual(moodAt(a, 1), moodAt(b, 0), `${a} to ${b}`);
});

test("every room has a mood of its own, and a place that isn't a room has none", () => {
  for (const key of ORDER) for (const c of moodAt(key, 0.5)) assert.match(c, /^rgb\(\d+,\d+,\d+\)$/);
  assert.equal(new Set(ORDER.map((k) => moodAt(k, 0).join())).size, ORDER.length);
  assert.equal(moodAt("somewhere", 0), null);
});

test("only lamps that are lit throw any light", () => {
  const level = { checkpoints: [{ x: 10, y: 20 }, { x: 90, y: 20, activated: true }] };
  assert.equal(litLamps({ level, lamps: [{ x: 5, y: 5, sort: "post", on: 0 }] }).length, 1);
  assert.equal(litLamps({ level, lamps: [{ x: 5, y: 5, sort: "post", on: 1 }] }).length, 3);
});

test("a sunbeam falls on him in some places and not in others, and never where there are none", () => {
  const seen = [];
  for (let x = 0; x < 3000; x += 20) seen.push(inBeam({ key: "trees1" }, "trees", x, 288, { y: 0 }));
  assert.ok(Math.max(...seen) > 0.9 && Math.min(...seen) === 0);
  assert.equal(inBeam({ key: "owl2" }, "prevost", 400, 288, { y: 0 }), 0);
});
