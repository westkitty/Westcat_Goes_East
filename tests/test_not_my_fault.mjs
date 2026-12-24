/** The bonus: four things, four people, nobody hurt, no losing, and all twenty-four can be seen. */
import test from "node:test";
import assert from "node:assert/strict";
import { createFault, SPOTS, stepFault, THINGS } from "../src/interludes/fault.js";
import { BONUS, INTERLUDES } from "../src/interludes/index.js";
import { MEANWHILE_IDS } from "../src/interludes/saved.js";
import { stepJourney } from "../src/game/trail_map.js";

const DT = 1 / 60;
function run(order) {
  const s = createFault();
  for (const want of order) {
    for (let i = 0; i < 9 && s.pick !== want; i++) stepFault(s, { other: 1 }, DT);
    assert.equal(s.pick, want);
    stepFault(s, { act: true }, DT);
  }
  assert.ok(s.laid.every((n) => n !== null));
  stepFault(s, { act: true }, DT);
  for (let i = 0; i < 60 * 60 && ["walk", "all"].includes(s.phase); i++) stepFault(s, {}, DT);
  return s;
}
test("everybody gets exactly one thing, gets up, and walks off", () => {
  for (const order of [[0, 1, 2, 3], [5, 4, 3, 2], [2, 0, 5, 1]]) {
    const s = run(order);
    assert.equal(s.phase, "after");
    assert.ok(s.t < 40, `${s.t}`);
    assert.equal(new Set(s.people.map((p) => p.got)).size, 4);
    assert.deepEqual(s.people.map((p) => p.got), order, "the front one meets the first thing");
  }
});
test("all twenty-four can be seen in six goes, and it goes round again", () => {
  const seen = new Set();
  for (let i = 0; i < THINGS.length; i++) for (const g of run([0, 1, 2, 3].map((n) => (n + i) % THINGS.length)).got) seen.add(g);
  assert.equal(seen.size, 24);
  const s = run([0, 1, 2, 3]);
  for (let i = 0; i < 90; i++) stepFault(s, {}, DT);
  stepFault(s, { act: true }, DT);
  assert.equal(s.phase, "set");
  assert.ok(s.laid.every((n) => n === null));
});
test("things can be taken back, touched into place, and never laid twice", () => {
  const s = createFault();
  stepFault(s, { act: true }, DT);
  stepFault(s, { undo: true }, DT);
  assert.ok(s.laid.every((n) => n === null));
  for (let i = 0; i < 8; i++) stepFault(s, { tap: { x: SPOTS[s.laid.indexOf(null)], y: 270 } }, DT);
  assert.equal(new Set(s.laid.filter((n) => n !== null)).size, 4);
});
test("the story doesn't know about it", () => {
  assert.ok(!(BONUS.id in INTERLUDES));
  assert.ok(!MEANWHILE_IDS.includes(BONUS.id));
});
test("the wait between places can be played with, and never has to be", () => {
  const j = { from: 0, to: 1, t: 0 };
  for (let i = 0; i < 60 * 30; i++) (j.t += DT), stepJourney(j, i % 45 === 0, DT);
  assert.ok(j.caught > 0);
  const idle = { from: 0, to: 1, t: 0 };
  for (let i = 0; i < 600; i++) (idle.t += DT), stepJourney(idle, false, DT);
  assert.equal(idle.caught, 0);
  assert.equal(idle.up, 0);
});
