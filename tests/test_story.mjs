/** The story is where he walks, it is short, and it never gets in the way. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { attachStory, stepStory, storyFor, WHY } from "../src/game/story.js";
import { LEVELS } from "../src/levels/index.js";

const all = LEVELS.flatMap((level) => level.sections.map((sec) => ({ level, sec })));

test("every line that is written has found its place in the level", () => {
  let words = 0;
  for (const { sec } of all) {
    const wrote = storyFor(sec.key);
    const lv = attachStory(structuredClone(sec));
    assert.equal(lv.memos.length, wrote.memos.length, `${sec.key} memos`);
    assert.equal(lv.sightings.length, wrote.sightings.length, `${sec.key} sightings`);
    assert.equal(lv.voices.length, wrote.voices.length, `${sec.key} voices`);
    for (const it of [...lv.memos, ...lv.sightings, ...lv.voices]) {
      const text = it.text || it.line;
      assert.ok(text.length <= 112, `short enough to read on the move: ${text}`);
      assert.ok(!/stoneridge|the wake|quorum|hockey/i.test(text));
      assert.ok(it.x > 0 && it.x < sec.width);
      words += 1;
    }
    for (const m of lv.memos) assert.ok(!sec.totems.some((o) => Math.abs(o.x + o.w / 2 - m.x) < 60), "never pinned beside a memorial");
  }
  assert.ok(words >= 28, `${words} pieces`);
});

test("each numbered level says why he is there, has a memo, and shows who is after him or who is in his way", () => {
  for (const level of LEVELS) {
    assert.ok(WHY[level.levelId]);
    if (level.isEpilogue) continue;
    const got = level.sections.map((s) => storyFor(s.key));
    assert.ok(got.some((g) => g.memos.length), `${level.levelId} memo`);
    assert.ok(got.some((g) => g.sightings.length || g.voices.length), `${level.levelId} people`);
  }
  assert.deepEqual(["duncan", "river", "trees", "trestle", "owl"].filter((k) => !all.some(({ sec }) => sec.key.startsWith(k) && storyFor(sec.key).sightings.length)), []);
});

test("one voice at a time, each once, and nobody is interrupted", () => {
  const sec = LEVELS[0].sections[0];
  const level = attachStory(structuredClone(sec));
  const said = [];
  const state = { level, player: { x: 0, y: 274, w: 28, h: 30 }, companionCueTimer: 0 };
  for (let i = 0; i < 60 * 40; i++) {
    state.player.x += 2;
    state.companionCueTimer = Math.max(0, state.companionCueTimer - 1 / 60);
    const before = state.companionCueTimer;
    stepStory(state, 1 / 60, (cue) => {
      assert.equal(before, 0);
      said.push(cue.line);
    });
  }
  assert.equal(new Set(said).size, said.length);
  assert.ok(said.length >= 2);
});
