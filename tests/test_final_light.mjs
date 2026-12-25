import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createFeel, stepFeel, drawPrints } from "../src/game/feel.js";
import { stickingOut } from "../src/game/painted_pieces.js";
import { lanternsInSea, lightsInWater, wetRoad } from "../src/game/finish.js";

/** A picture that only remembers what was asked of it. */
const paper = () => {
  const drawn = [];
  const g = { drawn, fillStyle: "", globalAlpha: 1, globalCompositeOperation: "source-over", fillRect: (...a) => drawn.push(a), createLinearGradient: () => ({ addColorStop() {} }) };
  for (const k of ["save", "restore", "beginPath", "rect", "clip", "drawImage"]) g[k] = () => {};
  return g;
};
const cat = (o = {}) => ({ x: 100, y: 69, w: 28, h: 31, vx: 200, vy: 0, facing: 1, onGround: true, wallDir: 0, dropTimer: 0, invulnTimer: 0, scaleX: 1, scaleY: 1, standingPlatform: { x: 0, y: 100, w: 900, h: 60 }, ...o });
const walk = (around, p = cat(), s = 1) => {
  const feel = createFeel({ key: "duncan3", levelId: 2 });
  const heard = [];
  for (let i = 0; i < 60 * s; i++) stepFeel(feel, p, { moveX: 1 }, 1 / 60, { sfx: new Proxy({}, { get: (_, k) => (...a) => heard.push([k, ...a]) }) }, around);
  return { feel, heard };
};

test("dry paws leave dust and wet ones leave prints", () => {
  assert.equal(walk({}).feel.prints.length, 0);
  const wet = walk({ wet: 1 });
  assert.ok(wet.feel.prints.length > 3);
  assert.ok(wet.heard.some(([k, , on]) => k === "step" && on === "wet"));
});

test("prints dry up, there are never many, and none are left hanging where a floor was", () => {
  const { feel } = walk({ wet: 9 }, cat(), 6);
  assert.ok(feel.prints.length <= 16);
  const p = cat({ vx: 0 });
  for (let i = 0; i < 180; i++) stepFeel(feel, p, { moveX: 0 }, 1 / 60, null, {});
  assert.equal(feel.prints.length, 0);
  assert.equal(walk({ wet: 1 }, cat({ standingPlatform: { x: 0, y: 100, w: 90, h: 9, kind: "moving" } })).feel.prints.length, 0);
});

test("in calm mode the rings on a wet road stay still, so there are none", () => {
  const { feel } = walk({ soaked: true });
  const g = paper();
  drawPrints(g, feel, { x: 0, y: 0 });
  assert.ok(g.drawn.length > 0);
  feel.reducedMotion = true;
  const still = paper();
  drawPrints(still, feel, { x: 0, y: 0 });
  assert.equal(still.drawn.length, 0);
});

test("under a roof the rain doesn't wet the floor", () => {
  assert.equal(walk({ soaked: true }, cat({ standingPlatform: { x: 0, y: 100, w: 900, h: 60, look: "counter" } })).feel.prints.length, 0);
});

test("lanterns are in the sea at night, and only behind him", () => {
  const m = { x: 0, y: 300, night: 1 };
  const state = { player: { x: 600 }, settings: {} };
  const at = (night, out) => { const g = paper(); lanternsInSea(g, { ...m, night }, state, { x: 200, y: 0 }, 3, out, 640); return g.drawn; };
  assert.equal(at(0, 1).length, 0);
  assert.equal(at(1, 0).length, 0);
  const bars = at(1, 1).slice(1);
  assert.ok(bars.length > 20);
  for (const [x] of bars) assert.ok(x + 200 < state.player.x + 230, "one he hasn't reached is lit");
});

test("light in the water starts at the water, and a puddle too small for it has none", () => {
  const state = { level: { marks: [] }, settings: { reducedMotion: true } };
  const g = paper();
  lightsInWater(g, state, "bay", { x: 0, y: 0 }, 1, 0, 640, 300, 50, [[300, 210, 170, "255, 214, 150", 1]]);
  assert.ok(g.drawn.length > 10);
  for (const [, y] of g.drawn) assert.ok(y >= 300);
  const small = paper();
  lightsInWater(small, state, "bay", { x: 0, y: 0 }, 1, 0, 20, 300, 50, []);
  assert.equal(small.drawn.length, 0);
});

test("the road only shines when it is raining in town", () => {
  const level = { key: "duncan3", platforms: [{ x: 0, y: 300, w: 640, h: 60 }] };
  const lit = (key, rain) => { const g = paper(); wetRoad(g, { level: { ...level, key }, weather: { rain }, settings: {} }, { x: 0, y: 0 }, 1, 640, "120, 140, 160", []); return g.drawn.length; };
  assert.ok(lit("duncan3", 0.8) > 0);
  assert.equal(lit("duncan3", 0), 0);
  assert.equal(lit("river1", 0.8), 0);
});

test("thumb buttons light at once and only the letting go is slow, and not in calm mode", () => {
  const css = fs.readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  assert.match(css, /\.tc-btn\.is-pressed \{\s*transition-duration: 0s/);
  assert.match(css, /body\.calm \.tc-btn \{ transition: none/);
});

test("no branch comes out of the far side of its own trunk, either way round", () => {
  const level = { marks: [{ kind: "trunk", x: 200, w: 60 }], platforms: [] };
  assert.equal(stickingOut({ x: 60, w: 205 }, level, -1, 0), 15);
  assert.equal(stickingOut({ x: 195, w: 205 }, level, 1, 0), 15);
  assert.equal(stickingOut({ x: 60, w: 160 }, level, -1, 0), 0);
  assert.equal(stickingOut({ x: 900, w: 160 }, level, -1, 0), 0);
});
