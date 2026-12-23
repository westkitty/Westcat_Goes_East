import assert from "node:assert/strict";
import test from "node:test";
import { createAntics, HAT_NAMES, HATS, hatSpot, stepAntics } from "../src/game/antics.js";
import { HEADS_AT } from "../src/game/cast.js";
import { createEffects } from "../src/game/effects.js";
import { createFeel } from "../src/game/feel.js";
import { POSES } from "../src/game/smudge_poses.js";
import { createStreet } from "../src/game/street_life.js";
import { LEVELS } from "../src/levels/index.js";

const sections = LEVELS.flatMap((l) => l.sections.map((s) => ({ ...s, id: l.id, levelId: l.levelId })));
const mute = new Proxy({}, { get: () => () => {} });
const audio = { sfx: mute };
const still = { moveX: 0, jumpPressed: false, crouch: false, dashPressed: false, yowlPressed: false };

function stage(key, extra = {}) {
  const level = structuredClone(sections.find((s) => s.key === key));
  const player = { x: 400, y: 250, w: 28, h: 40, vx: 0, vy: 0, onGround: true, facing: 1, invulnTimer: 0, dashTimer: 0, wallDir: 0, hp: 9, standingPlatform: null, ...extra };
  return {
    level, player, feel: createFeel(level), antics: createAntics(level), settings: { reducedMotion: false, skin: "classic" }, camera: { x: 0, y: 0 }, popups: [], enemies: [], bossClouds: [], yowls: [], particles: [],
    effects: createEffects(), coins: 0, world: {}, wet: 0,
  };
}
const run = (s, n, input = still, stroke = 0, each) => { for (let i = 0; i < n; i++) { each?.(i); stepAntics(s, input, 1 / 60, [], { audio, rumble() {}, stroke: typeof stroke === "function" ? stroke(i) : stroke }); } };

test("every painted pose knows where his head is, so a hat never floats", () => {
  const cells = 16 + Object.keys(POSES).length;
  assert.equal(HEADS_AT.length, cells);
  for (const [x, y] of HEADS_AT) assert.ok(x > 20 && x < 64 && y > 4 && y < 60);
});

test("one hat to a place, each one different, and never the one we don't use", () => {
  const list = Object.entries(HATS);
  assert.equal(new Set(list.map(([, i]) => i)).size, list.length);
  for (const [key, i] of list) {
    const level = sections.find((s) => s.key === key);
    assert.ok(level, key);
    assert.notEqual(i, 14);
    assert.ok(HAT_NAMES[i], `hat ${i} has no name`);
    const at = hatSpot(level);
    assert.ok(at.x > 20 && at.x < level.width - 20 && at.y > 0, key);
    assert.ok(level.coins.some((c) => Math.hypot(c.x - at.x, c.y - at.y) < 20), `${key}: not beside a fish`);
  }
});

test("a hat goes on, falls off when he is hurt, and can be had back", () => {
  const s = stage("office1");
  Object.assign(s.player, { x: s.antics.spot.x - 14, y: s.antics.spot.y - 8 });
  run(s, 1);
  assert.equal(s.antics.hat, HATS.office1);
  assert.equal(s.antics.spot, null);
  Object.assign(s.player, { x: 200, y: 270, invulnTimer: 1.2 });
  run(s, 1);
  assert.equal(s.antics.hat, null);
  assert.ok(s.antics.loose);
  s.player.invulnTimer = 0;
  run(s, 240, still, 0, () => { if (s.antics.loose) s.player.x = s.antics.loose.x - 14, s.player.y = s.antics.loose.y - 40; });
  assert.equal(s.antics.hat, HATS.office1);
});

test("none of it moves him, hurts him or changes a rule", () => {
  for (const key of ["office1", "river1", "duncan3", "bay"]) {
    const s = stage(key);
    const before = structuredClone(s.player);
    run(s, 900);
    assert.deepEqual(s.player, before, key);
  }
});

test("stroking him works, up to a point", () => {
  const s = stage("trees1");
  s.feel.still = 3;
  let bitten = false;
  run(s, 400, still, (i) => (Math.floor(i / 10) % 2 ? 1 : -1), () => { bitten ||= s.antics.bite > 0; });
  assert.ok(bitten);
});

test("the duckling belongs to the river, follows him, and is seen once more at the end", () => {
  for (const l of sections) {
    const { duck } = createAntics(l);
    if (l.key === "bay") assert.ok(duck.bay);
    else assert.equal(Boolean(duck), l.levelId === "river", l.key);
  }
  const s = stage("river2");
  run(s, 200, still, 0, () => { s.player.x += 3; s.player.vx = 180; });
  assert.ok(s.antics.duck.met);
  const behind = s.player.x - s.antics.duck.x;
  assert.ok(behind > 40 && behind < 260, `${behind} behind`);
});

test("everybody in the street stands on something", () => {
  let people = 0;
  for (const l of sections) for (const q of createStreet(l).people) {
    people += 1;
    assert.ok(l.platforms.some((p) => p.y === q.y && q.x > p.x && q.x < p.x + p.w), `${l.key} ${q.x}`);
  }
  assert.ok(people >= 8, `${people} people`);
});
