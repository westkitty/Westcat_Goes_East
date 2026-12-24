/** Timbit in the clouds, flown with ordinary button presses. */
import test from "node:test";
import assert from "node:assert/strict";
import { createClouds, FACE, faceTimes, keepClouds, LANTERN_COUNT, LOW_Y, MOUTH, NOSE, SKY, stepClouds, STORM_START, TOP_Y, WIND_NAMES } from "../src/interludes/clouds.js";
import { cloudsHands as driver, skyPart, facePart, stormPart } from "../tools/play/hands.js";

const DT = 1 / 60;
const NONE = { moveX: 0, moveY: 0, dash: false, act: false, jump: false, jumpHeld: false };

test("the whole flight, by flying", () => {
  const d = driver(createClouds());
  d.until(() => d.s.phase === "play");
  skyPart(d); facePart(d); stormPart(d);
  assert.ok(d.s.done);
  assert.equal(d.heard.filter((e) => e.type === "tickle").length, 3);
  assert.ok(d.s.p.x > d.s.cat.x + 100 && d.s.p.y < d.s.cat.y - 60, "he ends up where the film begins");
});

test("the winds need what they need", () => {
  const d = driver(createClouds());
  d.until(() => d.s.phase === "play");
  d.fly(600, 420); // round the doughnut
  for (let i = 0; i < 600; i++) d.step({ moveX: 1, moveY: 0.3 });
  assert.ok(d.s.p.x < 890, "nobody flies straight into that");
  const e = driver(createClouds({ lantern: 1, said: [] }));
  e.fly(1150, 330);
  for (let i = 0; i < 300; i++) e.step({ moveY: -1, moveX: 0 });
  assert.ok(e.s.p.y > 150, "the heavy air keeps him down");
});

test("the face says what is coming before it comes, always in the same order", () => {
  const d = driver(createClouds({ lantern: 7, said: [] }));
  for (let i = 0; i < 60 * 16; i++) d.step(d.to(SKY + 60, 60));
  const order = d.heard.filter((e) => e.type === "face").map((e) => e.state);
  assert.deepEqual(order.slice(0, 5), ["in", "hold", "blow", "rest", "in"]);
  assert.ok(faceTimes.in + faceTimes.hold > 3, "three seconds of warning");
  assert.equal(d.s.face.n, 0);
});

test("a whirl turns a puff into a doughnut", () => {
  const d = driver(createClouds({ lantern: 7, tickles: 2, said: [] }));
  const { s } = d;
  d.until(() => s.face.puffs.some((q) => q.x < SKY + 260), () => d.to(SKY + 150, 200));
  d.until(() => s.face.puffs.some((q) => q.ring), () => {
    const q = s.face.puffs.find((n) => !n.ring && n.x > s.p.x - 10);
    return q ? { ...d.to(q.x, q.y), dash: Math.hypot(q.x - s.p.x, q.y - s.p.y) < 60 } : {};
  }, 12);
});

test("a missed catch is another go, a few seconds back", () => {
  const d = driver(createClouds({ lantern: LANTERN_COUNT - 1, said: [] }));
  const { s } = d;
  d.until(() => s.cat.tries > 0, () => ({ moveX: -1, moveY: s.p.y > 60 ? -1 : 0 }), 20, "a miss");
  assert.ok(s.p.x > s.cat.x);
  d.until(() => s.done, () => d.to(s.cat.x + 60, s.cat.y - 40), 30);
});

test("every lantern can be come back to", () => {
  for (let n = 0; n < LANTERN_COUNT; n++) {
    const s = createClouds(JSON.parse(JSON.stringify({ lantern: n, tickles: 1, said: ["face"] })));
    assert.equal(s.lantern, n);
    assert.deepEqual(keepClouds(s).said, ["face"]);
  }
  for (const bad of [{}, { lantern: 99 }, { lantern: "x", said: 4 }]) assert.equal(createClouds(bad).lantern, 0);
});

test("nothing he presses can lose him", () => {
  let seed = 5;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < LANTERN_COUNT; n++) {
    const s = createClouds({ lantern: n, said: [] });
    let [mx, my] = [0, 0];
    for (let i = 0; i < 60 * 40; i++) {
      if (r() < 0.05) [mx, my] = [r() * 2 - 1, r() * 2 - 1];
      stepClouds(s, { ...NONE, moveX: mx, moveY: my, dash: r() < 0.03, act: r() < 0.03, jump: r() < 0.02 }, DT);
      assert.ok(Number.isFinite(s.p.x + s.p.y));
      assert.ok((s.part === 4 || (s.p.y >= TOP_Y && s.p.y <= LOW_Y + 40)) && s.p.x > 0 && s.p.x < (s.part === 4 ? 6000 : Math.max(SKY + 700, STORM_START)), `${s.p.x},${s.p.y}`);
    }
  }
  assert.ok(FACE.x > MOUTH.x);
});
test("the big one carries him to the face whatever he does, and the doughnuts are extra", () => {
  for (const moveY of [0, 1, -1]) {
    const s = createClouds({ lantern: 6, said: [] });
    let i = 0;
    for (; i < 60 * 40 && s.part === 4; i++) stepClouds(s, { ...NONE, moveY }, DT);
    assert.equal(s.part, 2);
    assert.ok(i < 60 * 32, `${i / 60}`);
  }
});
