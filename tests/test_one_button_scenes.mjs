/** The scenes between the ordinary rooms, with one button. */
import test from "node:test";
import assert from "node:assert/strict";
import { climbByOne, createThrow, stepThrow } from "../src/lab/throw_sim.js";
import { INTERLUDES } from "../src/interludes/index.js";

const climb = (every) => {
  const s = createThrow();
  let t = 0;
  for (let i = 0; i < 60 * 150 && s.phase !== "top"; i++, t += 1 / 60) stepThrow(s, { moveX: 0, moveY: 0, jumpPressed: false, jumpHeld: false, jumpReleased: i % every === 3, ...climbByOne(s, i % every === every - 1) }, 1 / 60);
  return { s, t };
};
test("he climbs the crown and is thrown, however slowly or quickly it is pressed", () => {
  for (let every = 5; every <= 150; every++) {
    const { s, t } = climb(every);
    assert.equal(s.phase, "top", `pressing every ${every}: ${s.phase} at ${Math.round(s.player.x)},${Math.round(s.player.y)}`);
    assert.ok(t < 90, `${every}: ${t.toFixed(0)} s`);
  }
});
test("without a press he waits", () => {
  const s = createThrow();
  for (let i = 0; i < 600; i++) stepThrow(s, { moveX: 0, moveY: 0, jumpPressed: false, jumpHeld: false, ...climbByOne(s, false) }, 1 / 60);
  assert.equal(s.phase, "climb");
  assert.ok(s.player.y > 940, "still at the bottom");
});
test("a press at a time carries each Meanwhile part to its end", () => {
  for (const id of ["dexter", "ember", "timbit"]) {
    const def = INTERLUDES[id];
    const m = { s: def.make(null) };
    let n = 0;
    const none = def.input({ ...m, id, tap: null, lastY: 1 }, { moveX: 0, moveY: 0 });
    for (; !["view", "end"].includes(m.s.phase) && n < 15; n++) {
      for (let i = 0; i < 90; i++) def.step(m.s, none, 1 / 60);
      def.past[1](m);
      def.step(m.s, none, 1 / 60);
    }
    for (let i = 0; i < 60 * 9; i++) def.step(m.s, none, 1 / 60);
    assert.equal(m.s.phase, "end", id);
  }
});
