/** One picture after every level, whatever was skipped, turned down or failed to load. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { groupOf, NOT_DRAWN } from "../src/engine/asset_groups.js";
import { createCutawayState, CUTAWAY_EVENTS, getActiveCaption, getActiveStillId, skipCutaway, stepCutawayState } from "../src/game/cutaways.js";
import { LEVEL_STILLS, STILL_HOLD, stillEventFor } from "../src/game/level_stills.js";
import { LEVELS } from "../src/levels/index.js";

const manifest = JSON.parse(readFileSync(new URL("../assets/manifest.json", import.meta.url))).assets;
const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");

test("every level has its own picture, and it has arrived by the time that level ends", () => {
  const used = new Set();
  for (const level of LEVELS) {
    const event = CUTAWAY_EVENTS[stillEventFor(level.levelId)];
    assert.ok(event, `${level.levelId} has a picture`);
    assert.ok(event.captions[0].text.length > 10 && event.captions[0].speaker);
    if (event.polaroid) continue;
    const { imgId } = event.stills[0];
    assert.ok(manifest[imgId], `${imgId} is a real file`);
    assert.ok(!NOT_DRAWN.has(imgId) && groupOf(imgId) <= level.id, `${imgId} comes with level ${level.id}`);
    assert.ok(!used.has(imgId), "no picture twice");
    used.add(imgId);
  }
  assert.equal(Object.keys(LEVEL_STILLS).length, LEVELS.length);
});

test("Skip cannot remove it before it has been seen, and it looks the same with Less motion", () => {
  for (const level of LEVELS) {
    for (const options of [{}, { reducedMotion: true }, { forceFallback: true }, { practiceOnly: true }]) {
      const cs = createCutawayState(stillEventFor(level.levelId), options);
      assert.equal(cs.fallbackMode, true, "a picture never waits for a film");
      assert.equal(skipCutaway(cs), false, "not in the first moment");
      let t = 0;
      while (!skipCutaway(cs)) {
        assert.equal(stepCutawayState(cs, 1 / 60), false);
        t += 1 / 60;
        assert.ok(t < STILL_HOLD + 0.1);
      }
      assert.ok(t >= STILL_HOLD - 0.05);
      assert.ok(getActiveCaption(cs.def, 0.5));
      if (!cs.def.polaroid) assert.equal(getActiveStillId(cs.def, 0.5), LEVEL_STILLS[level.levelId].stills[0].imgId);
    }
  }
});

test("the one way out of a level always goes through its picture, in play and in practice", () => {
  const stage = app.slice(app.indexOf("function completeStage()"), app.indexOf("function triggerStrandedStinger()"));
  assert.match(stage, /if \(practiceMode\) \{\s*picture\(/);
  assert.match(stage, /const onward = \(\) => picture\(/);
  assert.match(stage, /startLimbFlash\(onward\)/);
  assert.match(stage, /onComplete: onward/);
  assert.match(app, /playCutaway\(stillEventFor\("epilogue"\), \{ onComplete: triggerStrandedStinger \}\)/);
});

test("a film that stops arriving turns into its pictures instead of hanging there", () => {
  const cs = createCutawayState("ev_l3_business");
  const video = { paused: false, currentTime: 1.2, ended: false };
  for (let i = 0; i < 60 * 9 && !cs.waiting; i++) stepCutawayState(cs, 1 / 60, video);
  assert.equal(cs.videoFailed, true);
  assert.equal(cs.waiting, true); // and then waits for him, like any other scene
});
