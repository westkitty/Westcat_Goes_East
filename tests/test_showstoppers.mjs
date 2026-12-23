import test from "node:test";
import assert from "node:assert/strict";
import { LEVELS, abilitiesBefore } from "../src/levels/index.js";
import { none, start, step } from "./campaign_player.mjs";

const all = [];
LEVELS.forEach((L, l) => L.sections.forEach((s, i) => (s.shows || []).forEach((w) => all.push({ s, w, own: abilitiesBefore(l, i) }))));
const at = (s, w) => s.checkpoints.filter((c) => c.x < w.to && c.x >= w.from - 60).sort((a, b) => a.x - b.x)[0];
const LAZY = {
  "stands still": () => none,
  "holds right": () => ({ ...none, moveX: 1 }),
  "hops all the way": (i) => ({ ...none, moveX: 1, jumpPressed: i % 44 === 0, jumpHeld: i % 44 < 26 }),
  "dithers": (i) => ({ ...none, moveX: i % 90 < 60 ? 1 : -1, jumpPressed: i % 70 === 0, jumpHeld: i % 70 < 20 }),
};

test("all the showstoppers are there", () => {
  assert.deepEqual([...new Set(all.map((a) => a.w.kind))].sort(), ["caboose", "dive", "domino", "eclipse", "flood", "fogtrain", "salmon", "whale"]);
});

for (const { s, w, own } of all) for (const [how, pad] of Object.entries(LAZY)) {
  test(`${w.kind}: he ${how}, and it costs him nothing`, () => {
    const c = at(s, w);
    const sim = start(s, own, c ? { x: c.x, y: c.y } : { x: w.from + 20, y: s.height - 90 });
    for (let i = 0; i < 60 * 22 && !sim.done && sim.player.x < w.to; i++) {
      step(sim, pad(i));
      assert.ok(!sim.dead, "out of hearts");
    }
    assert.equal(sim.hits, 0);
  });
}

test("the caboose always gets him to the end of the line, however many signs he meets", () => {
  const { s, w, own } = all.find((a) => a.w.kind === "caboose");
  const c = at(s, w);
  const sim = start(s, own, { x: c.x, y: c.y });
  for (let i = 0; i < 60 * 60 && !sim.done; i++) step(sim, { ...none, moveX: 1, jumpPressed: i % 40 === 0, jumpHeld: i % 40 < 24 });
  assert.ok(sim.done);
});
