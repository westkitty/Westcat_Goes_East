import assert from "node:assert/strict";
import test from "node:test";
import { createPace } from "../src/engine/pace.js";
import { LEVELS, cloneLevel } from "../src/levels/index.js";
import { CURTAIN_NAMES, CURTAIN_NOISE } from "../src/game/curtains.js";
import { NOISES } from "../src/engine/foley.js";
import { CLIPS, ghostAt, loadRecords, newRun, openTrail, packTrail, settleRun, traceRun, writeRecords } from "../src/game/records.js";
import { createResults, stepResults } from "../src/game/results.js";
import { ALL_SECRETS, secretHint, secretMissed, SECRETS, stepSecret } from "../src/game/secrets.js";
import { ENTRANCE, readyForEntrance, startEntrance, stepEntrance } from "../src/game/staging.js";
import { BORED_AFTER, boredNoise, boredom, HOME } from "../src/game/title_life.js";
import { trailPoint } from "../src/game/trail_map.js";
import { summarize } from "../src/ui/playtest.js";

const quiet = { sfx: { stamp() {}, uiTick() {}, paper() {} } };
const box = () => {
  const kept = new Map();
  return { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) };
};

test("every level has its own way of closing, and a noise for it that exists", () => {
  for (const l of LEVELS) {
    assert.ok(CURTAIN_NAMES.includes(l.levelId), l.levelId);
    assert.equal(typeof NOISES[CURTAIN_NOISE[l.levelId][0]], "function", l.levelId);
  }
});

test("there are three secrets per place, each on something he can stand on or shout at", () => {
  assert.deepEqual(Object.keys(SECRETS).sort(), LEVELS.map((l) => l.levelId).sort());
  assert.equal(new Set(ALL_SECRETS.map((s) => s.id)).size, 21);
  for (const s of ALL_SECRETS) {
    const sec = LEVELS.find((l) => l.levelId === s.levelId).sections.find((x) => x.key === s.key);
    assert.ok(sec, s.key);
    assert.equal(typeof NOISES[s.sound], "function", `${s.id} ${s.sound}`);
    assert.ok(s.clue.length <= 50, `${s.id} clue is too long for the card`);
    if (["duck", "hole"].includes(s.id)) continue; // one floats, one is in a wall
    assert.ok(sec.platforms.some((p) => p.y === s.y && s.x >= p.x && s.x <= p.x + p.w), `${s.id} has nothing under it`);
  }
});

test("a secret wants him still, or loud, and is found once a visit", () => {
  const level = { ...cloneLevel(LEVELS[0].sections[0]), levelId: "office" };
  const s = SECRETS.office[0];
  const player = { x: s.x - 14, y: s.y - 30, w: 28, h: 30, vx: 0, onGround: true };
  const state = { level, player };
  let found = 0;
  for (let i = 0; i < 200; i++) if (stepSecret(state, {}, 1 / 60)) found += 1;
  assert.equal(found, 1);
  const running = { level, player: { ...player, vx: 100 } };
  for (let i = 0; i < 200; i++) assert.equal(stepSecret(running, {}, 1 / 60), null);
  // One he already has still works, but nothing points at it any more.
  const again = { level, player, saveRef: { progress: { collection: { secrets: [s.id] } } } };
  assert.equal(secretHint(again), null);
  assert.equal(secretMissed("office", { secrets: ["laptop", "copier"] }).id, "cooler");
  assert.equal(secretMissed("office", { secrets: ["laptop", "copier", "cooler"] }), null);
});

test("a run can be written down, packed, and played back", () => {
  const run = newRun("office", true);
  for (let i = 0; i < 600; i++) traceRun(run, "office1", 1 / 60, { x: 100 + i * 2, y: 300 - (i % 40), facing: i % 90 < 45 ? 1 : -1, clip: "run" });
  const trail = run.trails.office1;
  assert.ok(Math.abs(trail.length - 100) <= 1);
  assert.deepEqual(openTrail(packTrail(trail)), trail);
  const at = ghostAt(trail, 5);
  assert.ok(Math.abs(at.x - 700) < 15);
  assert.equal(at.clip, "run");
  assert.equal(ghostAt(trail, 99), null);
  assert.ok(CLIPS.length <= 16);
});

test("only a whole run sets a time, and a slower one never replaces it", () => {
  const run = newRun("river", true);
  run.fish = { river1: 9 };
  const first = settleRun(run, { time: 100, par: 90, fishThere: 10 });
  assert.deepEqual(first.stamps, ["WELL FED"]);
  assert.equal(first.record.time, 100);
  assert.equal(settleRun(newRun("river", true), { time: 120, par: 90, fishThere: 10 }, first.record).record.time, 100);
  assert.equal(settleRun(newRun("river", false), { time: 5, par: 90, fishThere: 10 }, first.record).record.time, 100);
  const all = newRun("river", true);
  all.fish = { a: 10 };
  all.secret = true;
  const best = settleRun(all, { time: 80, par: 90, fishThere: 10 }, first.record);
  assert.ok(best.faster && best.stamps.includes("LEGENDARY"));
});

test("records survive a round trip and shrug off rubbish", () => {
  const b = box();
  writeRecords({ office: { time: 60, fish: 4, secret: true, stamps: ["NOSY"], ghost: { office1: "1,2,3" } } }, b);
  assert.equal(loadRecords(b).office.time, 60);
  for (const junk of ["{", "[]", '{"office":4}', "null"]) {
    const j = { getItem: () => junk };
    assert.deepEqual(loadRecords(j), {});
  }
});

test("the card finishes counting on one press and leaves on the next", () => {
  const sum = settleRun(newRun("office", true), { time: 60, par: 90, fishThere: 10 });
  const r = createResults("office", "Business Business", sum);
  for (let i = 0; i < 40; i++) assert.equal(stepResults(r, 1 / 60, false, quiet), false);
  assert.equal(stepResults(r, 1 / 60, true, quiet), false);
  stepResults(r, 1 / 60, false, quiet);
  let left = false;
  for (let i = 0; i < 60 && !left; i++) left = stepResults(r, 1 / 60, i === 0, quiet);
  assert.ok(left);
  assert.equal(r.landed, r.stamps.length);
});

const arena = () => {
  const level = cloneLevel(LEVELS[2].sections[5]);
  return { level, boss: { ...level.boss, active: true }, player: { x: 420, y: 274, w: 28, h: 30, onGround: true }, elapsed: 2, owlTune: null, camera: { x: 100, y: 0, prevX: 100, prevY: 0 } };
};
test("a boss is introduced once, and the camera goes back exactly where it was", () => {
  const s = arena();
  assert.ok(readyForEntrance(s));
  startEntrance(s, false);
  let steps = 0;
  while (stepEntrance(s, 1 / 60, true)) steps += 1;
  assert.ok(steps / 60 > ENTRANCE - 0.1, "the first time can't be skipped");
  assert.deepEqual([s.camera.x, s.camera.y], [100, 0]);
  assert.equal(readyForEntrance(s), false);
  const again = arena();
  startEntrance(again, true);
  steps = 0;
  while (stepEntrance(again, 1 / 60, true)) steps += 1;
  assert.ok(steps / 60 < 1, "after that a press moves it along");
});

test("the title waits before it gets bored, and he ends up back where he sits", () => {
  assert.equal(boredom(BORED_AFTER - 0.1), null);
  assert.equal(boredom(BORED_AFTER + 11.9).act.x, HOME);
  assert.equal(boredom(BORED_AFTER + 12).plate, null, "the nameplate is on the floor");
  assert.ok(boredom(BORED_AFTER + 30).plate, "and then it isn't");
  let noises = 0;
  for (let t = 0; t < BORED_AFTER + 43; t += 1 / 60) if (boredNoise(t, t + 1 / 60)) noises += 1;
  assert.equal(noises, 3);
});

test("the trail on the map goes through every place", () => {
  assert.deepEqual(trailPoint(0), [68, 172]);
  assert.deepEqual(trailPoint(6), [575, 195]);
});

test("the pictures get plainer only when they are slow for a while, and only once", () => {
  const p = createPace();
  let now = 1000;
  const run = (gap, n) => { for (let i = 0; i < n; i++) p.sample((now += gap), true); return p.isLight(); };
  assert.equal(run(16.7, 900), false);
  assert.equal(run(30, 160), false, "one bad patch is forgiven");
  assert.equal(run(16.7, 400), false);
  assert.equal(run(30, 700), true);
  assert.equal(run(16.7, 900), true);
  let at = 0;
  const q = createPace();
  for (let i = 0; i < 200; i++) q.sample((at += i === 50 ? 80 : 16.7), true, "The bend");
  q.sample((at += 5000), true, "The bend"); // the laptop was shut
  assert.deepEqual(q.report(), [{ room: "The bend", rate: 59, late: 0.5, worst: 80 }]);
});

test("playtest notes say where people fell, not who they were", () => {
  const notes = [[1, "fall", "river4", 2010, "fall"], [2, "fall", "river4", 2030, "fall"], [3, "left", "river4", "", "1:10"]];
  assert.deepEqual(summarize(notes), [["Fell most", ["river4 near 2000: 2"]], ["Time per part", ["river4: 1:10"]]]);
});
