/** Dexter's crossing, played with ordinary button presses. */
import test from "node:test";
import assert from "node:assert/strict";
import { at, BANKS, createCrossing, crossingNow, footing, ghost, goPast, keepCrossing, liftable, options, startAgain, stepCrossing, whole, GAPS } from "../src/interludes/crossing.js";
import { crossingHands as driver, crossOne, crossTwo, edge } from "../tools/play/hands.js";

const DT = 1 / 60;
const NONE = { moveX: 0, act: false, undo: false, up: false, down: false, tap: null };

test("both of them get over, by walking and pressing", () => {
  const d = driver(createCrossing());
  d.wait(1);
  crossOne(d);
  assert.equal(d.s.ember.bank, 1);
  d.walk(BANKS[1].x + 60);
  crossTwo(d);
  assert.equal(d.s.ember.bank, 2);
  d.walk(BANKS[2].x + 60);
  // Back out to the frame: the first log, then the second.
  d.walk(at(2, 10)); d.s.face = -1; d.lift("L2"); d.walk(edge(3)); d.place({ g: 3, a: 0, b: 7 });
  d.fetch("M2", BANKS[2].x + 10); d.walk(at(3, 7)); d.place({ g: 3, a: 7, b: 13 });
  d.fetch("M3", 1650); d.walk(at(3, 13)); d.place({ g: 3, a: 13, b: 20 });
  assert.ok(whole(d.s, 3));
  d.wait(4);
  assert.equal(d.s.ember.bank, 3);
  d.walk(BANKS[3].x + 58);
  for (let i = 0; i < 30 && d.s.phase !== "end"; i++) d.step({ moveX: 1 });
  assert.equal(d.s.phase, "end");
  assert.ok(d.heard.some((e) => e.type === "over"));
});

test("he can get over alone with one log, and it doesn't count", () => {
  const d = driver(createCrossing());
  d.wait(1); crossOne(d); d.walk(BANKS[1].x + 60); crossTwo(d); d.walk(BANKS[2].x + 60);
  d.fetch("M3"); d.walk(edge(3)); d.place({ a: 0, b: 7 });
  d.walk(at(3, 7)); d.s.face = -1; d.lift("M3"); d.s.face = 1; d.place({ a: 7, b: 13 });
  d.walk(at(3, 13)); d.s.face = -1; d.lift("M3"); d.s.face = 1; d.place({ a: 13, b: 20 });
  d.walk(BANKS[3].x + 90); d.wait(1);
  assert.equal(d.s.phase, "play");
  assert.equal(d.heard.filter((e) => e.type === "alone").length, 1);
  assert.equal(d.s.ember.bank, 2);
  d.walk(at(3, 13)); // and he can go back for them
  assert.equal(d.s.phase, "play");
});

test("wrong ones look wrong, nobody can walk on them, and they come back", () => {
  const d = driver(createCrossing());
  d.wait(1);
  d.fetch("S1"); d.walk(edge(1)); d.place({ a: 0, b: 4 });
  assert.ok(d.heard.some((e) => e.type === "weak"));
  assert.ok(footing(d.s)[1] <= BANKS[0].w + 1, "the log on the low rock carries nobody");
  d.lift("S1");
  d.step({ undo: true });
  assert.equal(d.s.hold, null);
  assert.equal(d.s.where.S1.g, 1);
  for (let i = 0; i < 20; i++) d.step({ undo: true });
  assert.deepEqual(d.s.where, createCrossing().where);
  // On the round one with the flat stones it holds.
  d.fetch("W"); d.walk(edge(1)); d.place({ c: 10 });
  d.fetch("L1"); d.walk(edge(1)); d.place({ a: 0, b: 10 });
  d.fetch("S1"); d.walk(at(1, 10)); d.place({ a: 10, b: 15 });
  assert.ok(whole(d.s, 1));
});

test("fast water takes the frame unless the stone is in front of it", () => {
  const d = driver(createCrossing());
  d.wait(1); crossOne(d); d.walk(BANKS[1].x + 60);
  d.fetch("F"); d.walk(edge(2)); d.place({ c: 10 });
  assert.equal(d.s.hold, "F", "the river gives it back");
  assert.ok(d.heard.some((e) => e.type === "wash"));
});

test("a tap does the obvious thing", () => {
  const d = driver(createCrossing());
  d.wait(1);
  d.step({ tap: { x: 370, y: 250 } }); d.wait(4);
  assert.equal(d.s.hold, "L1");
  d.step({ tap: { x: at(1, 4), y: 280 } }); d.wait(4);
  assert.ok(ghost(d.s));
  d.step({ tap: { x: at(1, 3), y: 262 } });
  assert.equal(d.s.hold, null);
  assert.equal(d.s.where.L1.g, 1);
});

test("start again, saving, damaged saves, and going past", () => {
  const d = driver(createCrossing());
  d.wait(1); crossOne(d); d.walk(BANKS[1].x + 60); d.fetch("F");
  const kept = JSON.parse(JSON.stringify(keepCrossing(d.s)));
  const back = createCrossing(kept);
  assert.equal(back.hold, "F"); assert.equal(back.ember.bank, 1); assert.deepEqual(back.where, d.s.where);
  startAgain(d.s);
  assert.equal(d.s.hold, null); assert.equal(crossingNow(d.s), 2); assert.ok(whole(d.s, 1));
  for (const bad of [{}, { x: "a" }, { ...kept, where: { ...kept.where, L1: { g: 9 } } }, { ...kept, hold: "zebra" }, 7]) assert.equal(createCrossing(bad).ember.bank, 0);
  goPast(d.s);
  assert.equal(d.s.phase, "end");
});

test("nothing he presses can break it", () => {
  let seed = 7;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 12; n++) {
    const s = createCrossing();
    let move = 0;
    for (let i = 0; i < 9000; i++) {
      if (r() < 0.03) move = [-1, 0, 1, 1][Math.floor(r() * 4)];
      stepCrossing(s, { moveX: move, act: r() < 0.03, undo: r() < 0.004, up: r() < 0.02, down: r() < 0.01, tap: r() < 0.004 ? { x: r() * 2500, y: 200 + r() * 100 } : null }, DT);
      assert.ok(footing(s), `standing on nothing at ${s.x}`);
      for (const g of [1, 2, 3]) for (const [id, p] of Object.entries(s.where)) if (p?.g === g && p.a !== undefined) assert.ok(p.b <= GAPS[g].cells && p.a >= 0, id);
      assert.ok(footing(s, s.ember.x), `Ember on nothing at ${s.ember.x}`);
      if (s.phase === "end") break;
    }
    assert.ok(createCrossing(JSON.parse(JSON.stringify(keepCrossing(s)))));
  }
});
