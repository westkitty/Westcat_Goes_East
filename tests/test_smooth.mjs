import assert from "node:assert/strict";
import test from "node:test";
import { helpAt, paintBetween, remember, softenHelp } from "../src/game/between.js";
import { createCamera, snapCamera, updateCamera } from "../src/game/camera.js";

const DT = 1 / 60;
const world = () => ({ elapsed: 1, camera: { x: 0, y: 0 }, player: { x: 0, y: 0 }, level: { platforms: [] }, enemies: [{ x: 10, y: 5 }], yowls: [], popups: [] });

test("everything that moves is drawn between two steps, and put back afterwards", () => {
  const s = world();
  remember(s);
  s.enemies[0].x = 14;
  s.elapsed = 2;
  paintBetween(s, 0.25, () => {
    assert.equal(s.enemies[0].x, 11);
    assert.equal(s.elapsed, 1.25);
  });
  assert.equal(s.enemies[0].x, 14);
  assert.equal(s.elapsed, 2);
});

test("being put somewhere is not moving there", () => {
  const s = world();
  remember(s);
  s.enemies[0].x = 900;
  paintBetween(s, 0.5, () => assert.equal(s.enemies[0].x, 900));
});

test("while the world holds its breath nothing shivers", () => {
  const s = world();
  remember(s);
  s.enemies[0].x = 14;
  s.camera.x = 9;
  s.player.x = 7;
  remember(s); // the next step starts, and nothing moves in it
  paintBetween(s, 0.3, () => assert.equal(s.enemies[0].x, 14));
  assert.equal(s.camera.prevX, 9);
  assert.equal(s.player.prevX, 7);
});

test("a fault while drawing still puts everything back", () => {
  const s = world();
  remember(s);
  s.enemies[0].x = 14;
  assert.throws(() => paintBetween(s, 0.5, () => { throw new Error("no"); }));
  assert.equal(s.enemies[0].x, 14);
});

test("being helped over a lip moves the picture of him gently, and never him", () => {
  const p = { x: 0, y: 100, prevX: 0, prevY: 108, vx: 0, vy: 0, onGround: true };
  softenHelp(p, DT);
  assert.equal(p.y, 100);
  assert.equal(helpAt(p, 1).y, 8);
  p.prevY = 100;
  for (let i = 0; i < 20; i++) softenHelp(p, DT);
  assert.equal(helpAt(p, 1).y, 0);
  Object.assign(p, { prevY: 106, vy: -360, onGround: false });
  softenHelp(p, DT);
  assert.equal(helpAt(p, 1).y, 0, "an ordinary jump is his own work");
});

test("the camera never starts, stops or turns with a jolt, keeps up, and arrives", () => {
  const cam = createCamera(640, 360, 9000, 800);
  const p = { x: 2000, y: 500, w: 28, h: 30, vx: 0, vy: 0, facing: 1, onGround: true };
  snapCamera(cam, p);
  let speed = 0;
  let worst = 0;
  const go = (vx, sec) => {
    for (let i = 0; i < sec * 60; i++) {
      p.vx = vx;
      if (vx) p.facing = Math.sign(vx);
      p.x += vx * DT;
      const was = cam.x;
      updateCamera(cam, p, DT);
      worst = Math.max(worst, Math.abs(cam.x - was - speed));
      speed = cam.x - was;
    }
  };
  go(240, 2);
  assert.ok(cam.x < p.x && p.x - cam.x < 330, `he stays in the picture: ${p.x - cam.x}`);
  go(0, 1);
  go(-240, 2);
  go(0, 3);
  assert.ok(worst < 0.9, `the biggest change of pace in one step is ${worst} pixels`);
  const goal = cam.x;
  go(0, 1);
  assert.ok(Math.abs(cam.x - goal) < 0.5);
});

test("nothing up the Owl's hillside, or over the rooftops, is left without something under it", async () => {
  const { LEVELS } = await import("../src/levels/index.js");
  const rooms = LEVELS.flatMap((l) => l.sections);
  const climb = rooms.find((r) => r.key === "owl1").platforms.filter((p) => p.oneWay && p.y > 344);
  assert.ok(climb.length >= 11);
  for (const p of climb) assert.equal(p.look, "boardwalk"); // the one with posts
  const roofs = rooms.flatMap((r) => r.platforms).filter((p) => p.look === "roof" && !p.bridge);
  const stairs = rooms.flatMap((r) => r.platforms).filter((p) => p.look === "iron" && p.posts);
  assert.equal(stairs.length, 3);
  assert.ok(roofs.length >= 3);
});
