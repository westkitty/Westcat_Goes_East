import assert from "node:assert/strict";
import test from "node:test";
import { airAt, lampsOf } from "../src/game/day.js";
import { postcardOf, startPostcard, stepPostcard } from "../src/game/postcard.js";
import { VIEWS } from "../src/game/views.js";
import { createWild, litterOf, RARE_PLACES, windowsOf } from "../src/game/wildlife.js";
import { createYarn, stepYarn, YARN } from "../src/game/yarn.js";
import { NOT_DRAWN } from "../src/engine/asset_groups.js";
import { LEVELS } from "../src/levels/index.js";

const sections = LEVELS.flatMap((l) => l.sections.map((s, sectionIndex) => ({ ...s, id: l.id, levelId: l.levelId, sectionIndex })));
const mute = new Proxy({}, { get: () => () => {} });

test("one long day: no light changes with a jump from one section to the next", () => {
  for (const l of LEVELS.slice(0, 6)) for (const s of l.sections) for (const u of [0, 1]) assert.ok(airAt(s.key, u), s.key);
  for (let i = 1; i < sections.length - 1; i++) {
    if (sections[i].levelId !== sections[i - 1].levelId) continue;
    const a = airAt(sections[i - 1].key, 1);
    const b = airAt(sections[i].key, 0);
    assert.ok(Math.abs(a.much - b.much) <= 0.16, `${sections[i].key}: ${a.much} then ${b.much}`);
  }
});

test("every place has one view, with a quiet room in front of it that has nothing in it to be hurt by", () => {
  for (const l of LEVELS) {
    const rooms = l.sections.flatMap((s) => (s.quietRooms || []).map((r) => [s, r]));
    assert.ok(rooms.length >= 1, l.levelId);
    for (const [s, r] of rooms) {
      assert.ok(s.homes.some((h) => h.img === VIEWS[l.levelId] && h.from <= r.from && h.to >= r.to), s.key);
      const inside = (o) => o.x + (o.w || 0) > r.from && o.x < r.to;
      assert.deepEqual([...s.hazards, ...s.enemies.filter((e) => Number.isFinite(e.x) && !e.rides), ...s.softFalls.filter((v) => v.y < s.height)].filter(inside), [], s.key);
    }
  }
});

test("every postcard is a picture we have, and the white owl on the mountain is never one of them", () => {
  for (const l of LEVELS) assert.ok(postcardOf(l.levelId) && !NOT_DRAWN.has(postcardOf(l.levelId)), l.levelId);
  assert.ok(NOT_DRAWN.has("ss_postcard_6"));
  assert.notEqual(postcardOf("owl_finale"), "ss_postcard_6");
});

test("a postcard ends by itself, ends sooner when pressed, and leaves the camera where it was", () => {
  for (const press of [false, true]) {
    const state = { camera: { x: 40, y: 0 }, level: { levelId: "trees", width: 4000 }, settings: {}, postcard: { t: 0, home: { x: 40, y: 0 }, far: 900 } };
    let n = 0;
    while (stepPostcard(state, 1 / 60, press && n % 20 === 0) && n < 900) n += 1;
    assert.ok(press ? n < 90 : n < 400, `${n}`);
    assert.equal(state.camera.x, 40);
    assert.equal(state.postcard, null);
  }
  assert.doesNotThrow(() => startPostcard({ camera: {}, level: { levelId: "nowhere" }, settings: {} }));
});

test("small things lie on solid ground, and never where he has to read or stand", () => {
  let total = 0;
  for (const l of sections) for (const it of litterOf(l)) {
    total += 1;
    assert.ok(l.platforms.some((p) => p.y === it.y && it.x > p.x && it.x < p.x + p.w), l.key);
    assert.ok(!l.signs.some((s) => Math.abs(s.x - it.x) < 40), l.key);
  }
  assert.ok(total > 300, `${total}`);
});

test("lamps stand on something, and only Duncan has people in its windows", () => {
  for (const l of sections) {
    for (const lamp of lampsOf(l)) assert.ok(l.platforms.some((p) => p.y === lamp.y && lamp.x > p.x && lamp.x < p.x + p.w), l.key);
    if (l.levelId !== "downtown") assert.equal(windowsOf(l).length, 0);
  }
  assert.ok(sections.reduce((n, l) => n + windowsOf(l).length, 0) >= 8);
});

test("a rare sight about one visit in five, in every place", () => {
  assert.deepEqual([...RARE_PLACES].sort(), LEVELS.map((l) => l.levelId).sort());
  assert.ok(createWild(sections[0], 0.1).rare);
  assert.equal(createWild(sections[0], 0.5).rare, null);
});

test("the yarn can be batted all the way to the way out, in every place", () => {
  assert.deepEqual(Object.keys(YARN).map((k) => sections.find((s) => s.key === k).levelId).sort(), LEVELS.map((l) => l.levelId).sort());
  for (const key of Object.keys(YARN)) {
    const level = structuredClone(sections.find((s) => s.key === key));
    const player = { x: 0, y: 0, vx: 185, facing: 1, dashTimer: 0, onGround: true };
    let won = 0;
    const state = { level, player, yarn: createYarn(level), feel: { mood: {} }, yowls: [], popups: [], effects: { fx: [], pieces: [], n: 0 }, coins: 0, settings: {}, world: { footing: player }, onYarn: () => (won += 1) };
    for (let i = 0; i < 60 * 150 && !won; i++) {
      // Somebody who always finds his way round behind it and runs at it.
      player.x = state.yarn.x - 30;
      player.y = state.yarn.y - 28;
      stepYarn(state, 1 / 60, { sfx: mute, rumble() {} });
    }
    assert.equal(won, 1, `${key}: stuck at ${Math.round(state.yarn.x)} of ${level.goal.x}`);
  }
});
