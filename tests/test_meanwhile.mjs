/** The three Meanwhile parts as the game runs them: words, prompts, saving, and the way in and out. */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createMeanwhile, INTERLUDES, MEANWHILE_AFTER, MEANWHILE_IDS, normalizeInterlude, stepMeanwhile } from "../src/interludes/index.js";
import { ASKS, WORDS } from "../src/interludes/words.js";
import { asPad, HANDS, WHOLE } from "../tools/play/hands.js";
import { createSaveManager, DEFAULT_SAVE, STORAGE_KEY } from "../src/ui/storage.js";
import { LEVELS } from "../src/levels/index.js";

const quiet = new Proxy({}, { get: () => () => {} });
function sit(id, saved = null) {
  const m = createMeanwhile(id, saved);
  m.card = 0; // the picture beforehand has a test of its own
  const heard = { said: [], asked: [], kept: 0, tunes: [] };
  const io = { audio: { sfx: quiet, setBgmTheme: (t) => heard.tunes.push(t), setBed() {}, setRain() {} }, rumble() {}, say: (c) => c && heard.said.push(c), ask: (t) => heard.asked.push(t), keep: () => { heard.kept += 1; heard.data = structuredClone(m.def.keep(m.s)); } };
  let done = false;
  const go = (input) => { done ||= stepMeanwhile(m, asPad(id, input), 1 / 60, io); };
  return { m, heard, go, over: () => done };
}
for (const id of MEANWHILE_IDS) test(`${id}: played through with a controller, and it ends`, () => {
  const g = sit(id);
  const d = HANDS[id](g.m.s, g.go);
  WHOLE[id](d);
  for (let i = 0; i < 60 * 40 && !g.over(); i++) d.step(g.m.waiting && i % 60 === 0 ? { act: true } : {});
  assert.ok(g.over());
  assert.ok(g.heard.kept > 2, "written down along the way");
  if (id !== "timbit") assert.ok(g.heard.said.length > 6);
  else assert.equal(g.heard.said.length, 0, "nobody up there talks");
  assert.equal(new Set(g.heard.asked).size, g.heard.asked.length, "nothing is explained twice");
  // What was written down can be picked up again from the text of a save.
  const again = sit(id, JSON.parse(JSON.stringify(g.heard.data)));
  for (let i = 0; i < 120; i++) again.go({ moveX: 0 });
});
test("each has a way past it and a way to begin again", () => {
  for (const id of MEANWHILE_IDS) {
    const g = sit(id);
    for (let i = 0; i < 90; i++) g.go({ moveX: 0 });
    g.m.def.again[1](g.m);
    for (let n = 0; n < 14 && !g.over(); n++) {
      if (g.m.s.phase !== "end") g.m.def.past[1](g.m);
      for (let i = 0; i < 60 * 9 && !g.over(); i++) g.go({ moveX: id === "ember" ? 1 : 0, act: g.m.waiting && i % 50 === 0 });
    }
    assert.ok(g.over(), id);
  }
});
test("pointing up isn't pressing anything, and one push of Down is one push", () => {
  const { input } = INTERLUDES.timbit;
  const m = { lastY: 0 };
  assert.equal(input(m, { moveX: 0, moveY: -1, jumpPressed: true }).jump, false);
  assert.equal(input(m, { moveX: 0, moveY: -0.7, jumpPressed: true, confirmPressed: true }).jump, true);
  const call = INTERLUDES.ember.input;
  assert.deepEqual([1, 1, 0, 1].map((moveY) => call(m, { moveX: 0, moveY }).call), [true, false, false, true]);
});
test("old, damaged and new saves", () => {
  assert.deepEqual(normalizeInterlude(undefined), { now: null, done: [] });
  assert.deepEqual(normalizeInterlude({ now: { id: "smudge" }, done: ["dexter", 4, "dexter", "x"] }), { now: null, done: ["dexter"] });
  assert.deepEqual(normalizeInterlude({ now: { id: "ember", data: [3] }, done: "no" }), { now: { id: "ember", data: null }, done: [] });
  const box = new Map();
  const store = { getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, v) };
  const old = structuredClone(DEFAULT_SAVE);
  delete old.progress.campaign.interlude;
  box.set(STORAGE_KEY, JSON.stringify(old));
  const mgr = createSaveManager(store);
  const save = mgr.loadSave();
  assert.deepEqual(save.progress.campaign.interlude, { now: null, done: [] });
  save.progress.campaign.interlude.now = { id: "dexter", data: { x: 300 } };
  mgr.writeSave(save);
  assert.deepEqual(createSaveManager(store).loadSave().progress.campaign.interlude.now, { id: "dexter", data: { x: 300 } });
});
test("they aren't levels", () => {
  assert.equal(LEVELS.length, 7);
  assert.deepEqual(Object.keys(MEANWHILE_AFTER), ["river", "trees"]);
  for (const l of LEVELS) assert.ok(!/dexter|ember|timbit/i.test(l.name));
});
test("nobody says anything they shouldn't", () => {
  const all = JSON.stringify([WORDS, ASKS]);
  assert.doesNotMatch(all, /\bblind|deaf|\bsee him\b.*Dexter|Wake\b|Stoneridge|hockey/i);
  assert.doesNotMatch(JSON.stringify(WORDS), /timbit|pink/i, "only Smudge knows about him");
  const app = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");
  assert.ok(app.indexOf('goMeanwhile("timbit"') < app.indexOf("function goMeanwhile"));
});

test("a picture of the place comes first, briefly, and any press turns it", () => {
  const pad = { moveX: 0, moveY: 0 };
  const io = { audio: { sfx: quiet, setBgmTheme() {}, setBed() {}, setRain() {} }, rumble() {}, say() {}, ask() {}, keep() {} };
  const m = createMeanwhile("ember");
  let n = 0;
  for (; m.card > 0 && n < 600; n++) stepMeanwhile(m, pad, 1 / 60, io);
  assert.ok(n > 120 && n < 200);
  const quick = createMeanwhile("ember");
  stepMeanwhile(quick, { ...pad, jumpPressed: true }, 1 / 60, io);
  assert.ok(quick.card < 0.4);
  assert.equal(createMeanwhile("ember", { room: 2 }).card, 0, "picked up again: straight in");
});
