import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ooze, swell, WAVE } from "../src/game/syrup.js";
import { createSaveManager, DEFAULT_SAVE, STORAGE_KEY } from "../src/ui/storage.js";

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

test("a slow pull-back paints each background once, not once a frame", async () => {
  const made = [];
  const pen = () => new Proxy({}, { get: (o, k) => o[k] ?? (k === "createLinearGradient" ? () => ({ addColorStop() {} }) : () => {}), set: (o, k, v) => ((o[k] = v), true) });
  globalThis.document = { createElement: () => { const c = { width: 0, height: 0, getContext: pen }; made.push(c); return c; } };
  try {
    const { bakedCount, drawScene, KEEP } = await import("../src/game/scenery.js");
    const images = new Proxy({}, { get: () => ({ width: 960, height: 360 }) });
    const draw = (scene, k) => drawScene(pen(), images, scene, { x: 40, y: 0 }, 1, Math.round(640 * k), Math.round(360 * k));
    draw("downtown", 1);
    const first = made.length;
    assert.ok(first > 0);
    for (let i = 0; i < 400; i++) draw("downtown", 1 + (0.6 * i) / 400);
    assert.equal(made.length, first, "a new copy was made on the way back");
    for (const scene of ["downtown", "station", "river", "trees", "canopy", "trestle", "bluff", "tzouhalem", "prevost", "bay"]) draw(scene, 1);
    assert.ok(bakedCount() <= KEEP);
  } finally {
    delete globalThis.document;
  }
});

test("his best run stays away until it is asked for, in old saves too", () => {
  assert.equal(DEFAULT_SAVE.settings.pastRun, false);
  assert.doesNotMatch(read("index.html"), /id="opt-ghost"[^>]*checked/);
  const kept = new Map();
  const storage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, String(v)), removeItem: (k) => kept.delete(k) };
  const old = structuredClone(DEFAULT_SAVE);
  delete old.settings.pastRun;
  old.settings.ghost = true;
  kept.set(STORAGE_KEY, JSON.stringify(old));
  const save = createSaveManager(storage).loadSave();
  assert.equal(save.settings.pastRun, false);
  assert.equal("ghost" in save.settings, false);
  // Turned on by hand, it stays on.
  old.settings.pastRun = true;
  kept.set(STORAGE_KEY, JSON.stringify(old));
  assert.equal(createSaveManager(storage).loadSave().settings.pastRun, true);
});

test("the wave never jumps, and thick things only ever slow down", () => {
  const tall = (t) => { const [a, b, u] = swell(t); return WAVE[a] + (WAVE[b] - WAVE[a]) * u; };
  for (let t = 0; t < 6; t += 1 / 60) assert.ok(Math.abs(tall(t + 1 / 60) - tall(t)) < 2, `jumped at ${t}`);
  let last = Infinity;
  for (let a = 0; a < 3; a += 0.05) { const step = ooze(a + 0.05, 1) - ooze(a, 1); assert.ok(step > 0 && step < last); last = step; }
});

test("if the Mac shuts the page, the app goes back to the lantern once, not round for ever", () => {
  assert.match(read("tools/mac_app/main.swift"), /again \? "" : "\?back"/);
  assert.match(read("app.js"), /has\("back"\)/);
});

test("the bark board can be drawn before it has ever been stepped", async () => {
  const { heading } = await import("../src/game/showstopper_art.js");
  assert.deepEqual(heading({ glide: { path: [[860, 330], [340, 480]] } }).map((v) => Math.round(v * 100)), [-100, 28]);
});

test("one bad picture is reported once and doesn't stop the game", async () => {
  const { createGameLoop } = await import("../src/engine/loop.js");
  let raf;
  let steps = 0;
  let faults = 0;
  const reported = [];
  const before = globalThis.reportError;
  globalThis.reportError = (e) => reported.push(e);
  globalThis.window = { requestAnimationFrame: (f) => ((raf = f), 1), cancelAnimationFrame() {} };
  globalThis.document = { hidden: false, addEventListener() {}, removeEventListener() {} };
  const bad = new Error("a bad picture");
  createGameLoop({ onUpdate: () => steps++, onRender: () => { throw bad; }, onFault: () => faults++ }).start();
  for (let i = 0; i < 20; i++) raf(1000 + i * 17);
  assert.ok(steps > 10);
  assert.equal(reported.length, 1);
  globalThis.reportError = before;
});
