import assert from "node:assert/strict";
import test from "node:test";
import { createCamera, driftIn, easeView, snapCamera, updateCamera } from "../src/game/camera.js";
import { windAt } from "../src/game/gimmicks.js";
import { closeness, stepArrival } from "../src/game/staging.js";
import { bend, gustAt, setWind } from "../src/game/wind.js";
import { LEVELS } from "../src/levels/index.js";

const DT = 1 / 60;
const rooms = LEVELS.flatMap((l) => l.sections.map((s) => ({ ...s, id: s.id ?? l.id })));

test("what bends agrees with the wind that pushes, in every windy room", () => {
  let looked = 0;
  for (const level of rooms) for (const z of level.windZones || []) {
    const x = (z.from + z.to) / 2;
    for (let t = 1; t < 12; t += 0.1) {
      const { force } = windAt(level, { x, y: -Infinity }, t);
      // Once it has been blowing one way for long enough to lean.
      if (!force || windAt(level, { x, y: -Infinity }, t - 0.3).force !== force) continue;
      setWind({ level, elapsed: t, settings: {} });
      assert.equal(Math.sign(gustAt(x)), Math.sign(force), `${level.key} at ${x}, ${t}s`);
      assert.equal(Math.sign(bend(x)), Math.sign(force));
      looked++;
    }
  }
  assert.ok(looked > 200);
});

test("a gust crosses the ground, so things bend one after another", () => {
  const level = { ...rooms.find((r) => r.key === "bay" || r.key?.startsWith("trees")), windZones: [] };
  const peak = (x) => {
    let best = [0, 0];
    for (let t = 20; t < 27; t += 0.02) {
      setWind({ level, elapsed: t, settings: {} });
      const g = Math.abs(gustAt(x));
      if (g > best[0]) best = [g, t];
    }
    return best[1];
  };
  const [right, left] = [peak(1000), peak(800)];
  assert.ok(left > right + 0.5, `${right} then ${left}`);
});

test("no wind indoors, and none at all with less motion", () => {
  const office = rooms.find((r) => r.key === "office1");
  setWind({ level: office, elapsed: 9, settings: {} });
  for (let x = 0; x < 2000; x += 97) assert.equal(Math.abs(bend(x)), 0);
  const windy = rooms.find((r) => r.windZones?.length);
  setWind({ level: windy, elapsed: 9, settings: { reducedMotion: true } });
  assert.equal(bend(windy.windZones[0].from + 20), 0);
  setWind(null);
});

test("coming into a room the picture drifts back to him, inside the room, and is his the moment he moves", () => {
  for (const level of rooms) {
    const w = 28;
    for (const x of [40, 400, level.width / 2, level.width - 120]) {
      const p = { x, y: 260, w, h: 31, vx: 0, vy: 0, facing: 1, onGround: true };
      const cam = createCamera(640, 360, level.width, level.height || 360);
      driftIn(cam, p);
      const still = createCamera(640, 360, level.width, level.height || 360);
      snapCamera(still, p);
      for (let i = 0; i < 150; i++) {
        assert.ok(cam.x >= 0 && cam.x <= Math.max(0, level.width - 640), `${level.key} ${x}`);
        const on = p.x + w / 2 - cam.x;
        assert.ok(on >= Math.min(60, p.x) && on < 640);
        updateCamera(cam, p, DT);
      }
      assert.ok(Math.abs(cam.x - still.x) < 1.5, `${level.key}: it settles where it always was`);
    }
  }
  // Running straight off, it is as quick as ever within a third of a second.
  const go = (start) => {
    const p = { x: 400, y: 260, w: 28, h: 31, vx: 240, vy: 0, facing: 1, onGround: true };
    const cam = createCamera(640, 360, 4000, 360);
    start(cam, p);
    for (let i = 0; i < 40; i++) p.x += 4, updateCamera(cam, p, DT);
    return p.x - cam.x;
  };
  assert.ok(Math.abs(go(driftIn) - go(snapCamera)) < 24);
});

test("backing away starts and stops softly, and ends exactly where it should", () => {
  const s = { view: 1 };
  let last = 1;
  let pace = 0;
  let worst = 0;
  for (let i = 0; i < 400; i++) {
    easeView(s, i < 200 ? 1.5 : 1, DT);
    worst = Math.max(worst, Math.abs(s.view - last - pace));
    pace = s.view - last;
    last = s.view;
    assert.ok(s.view >= 1);
    if (i === 199) assert.ok(Math.abs(s.view - 1.5) < 0.01);
  }
  assert.equal(s.view, 1);
  assert.ok(worst < 0.006, `${worst}`);
});

test("leaving leans towards the way out, and not with less motion", () => {
  const state = { leaving: true, level: { goal: { x: 900, y: 180, w: 32, h: 60 } }, player: { x: 880, y: 200, h: 31 }, settings: {} };
  for (let i = 0; i < 40; i++) stepArrival(state, DT);
  const c = closeness(state);
  assert.ok(c.x > 900 && c.zoom > 1.05 && c.zoom < 1.12);
  const calm = { ...state, wayOut: 0, settings: { reducedMotion: true } };
  for (let i = 0; i < 40; i++) stepArrival(calm, DT);
  assert.equal(closeness(calm), null);
});
