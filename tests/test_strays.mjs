import assert from "node:assert/strict";
import test from "node:test";
import { CUTAWAY_EVENTS } from "../src/game/cutaways.js";
import { createStingerState, stepStingerState, STRANDED_FINAL_LINE } from "../src/game/epilogue.js";
import { LEVEL_STILLS, LOOKOUT_STILL, toldBy } from "../src/game/level_stills.js";
import { attachStory, storyFor } from "../src/game/story.js";
import { attachStrays, BELONGINGS, BOARDS, previously, remark, stepStrays } from "../src/game/strays.js";
import { LEVELS } from "../src/levels/index.js";

const sections = LEVELS.flatMap((l) => l.sections.map((s) => ({ ...structuredClone(s), levelId: l.levelId })));

test("each of the four coworkers loses one thing, four times over, in order, all the way east", () => {
  const cells = sections.flatMap((s) => (BELONGINGS[s.key] || []).map((b) => b[2]));
  assert.equal(cells.length, 16);
  for (const row of [0, 4, 8, 12]) assert.deepEqual(cells.filter((c) => c >= row && c < row + 4), [0, 1, 2, 3].map((i) => row + i));
});

test("everything left lying about has a floor under it, and stands clear of signs and lanterns", () => {
  for (const s of sections) {
    const lv = attachStrays(attachStory(structuredClone(s)), {});
    assert.equal(lv.lost.length, (BELONGINGS[s.key] || []).length, s.key);
    assert.equal(lv.boards.length, (BOARDS[s.key] || []).length, s.key);
    if (s.fairy) assert.ok(lv.camp, `${s.key}: the Fairy has nowhere to put his things`);
    for (const it of [...lv.lost, ...lv.boards]) {
      assert.ok(lv.platforms.some((p) => p.y === it.y && it.x > p.x && it.x < p.x + p.w), s.key);
      assert.ok(!s.signs.some((q) => Math.abs(q.x - it.x) < 40), `${s.key} sign`);
    }
  }
});

test("the four of them are seen in every place, always behind and always worse off", () => {
  for (const l of LEVELS) assert.ok(l.sections.some((s) => storyFor(s.key).sightings.length), l.levelId);
});

test("people only mention what he really did, and only once", () => {
  const nobody = { left: {} };
  const state = { level: { levelId: "trestle" }, antics: { hat: null } };
  assert.equal(remark("dexter", nobody, state), null);
  assert.equal(remark("ember", nobody, state), null);
  const busy = { left: { otter: "passed", "mess:office1": 14, "fish:river1": 33 }, deeds: { fell: 6 } };
  const heard = new Set();
  for (let i = 0; i < 20; i++) {
    const r = remark("dexter", busy, state);
    if (!r) break;
    assert.ok(!heard.has(r.id));
    heard.add(r.id);
    busy.left[r.id] = "yes";
  }
  assert.equal(heard.size, 3);
});

test("walking past somebody's briefcase says so once, and never talks over anybody", () => {
  const level = attachStrays(structuredClone(sections.find((s) => s.key === "duncan2")), {});
  const it = level.lost[0];
  const said = [];
  const state = { level, player: { x: it.x - 14, y: it.y - 30, w: 28, h: 30 }, companionCueTimer: 1, feel: { still: 0 } };
  const go = () => stepStrays(state, 1 / 60, (c) => said.push(c), { sfx: {}, campaign: null, keep() {} });
  go();
  assert.equal(said.length, 0);
  state.companionCueTimer = 0;
  go();
  state.companionCueTimer = 0;
  go();
  assert.equal(said.length, 1);
});

test("Previously, on Smudge: only after most of a day away", () => {
  assert.equal(previously("river", {}, 5000), null);
  assert.equal(previously("river", { "last:visit": 5000 }, 5000 + 60), null);
  assert.match(previously("river", { "last:visit": 5000 }, 5000 + 24 * 60), /river/);
});

test("the pictures between places know what he did", () => {
  assert.equal(toldBy(LEVEL_STILLS.office, {}), LEVEL_STILLS.office);
  assert.match(toldBy(LEVEL_STILLS.office, { "mess:office1": 12 }).captions[0].text, /12 things/);
});

test("Ember and Dexter: dusk, night, snow, then their line, and it waits to be turned", () => {
  assert.equal(CUTAWAY_EVENTS.still_lookout, LOOKOUT_STILL);
  const s = createStingerState();
  const phases = [];
  for (let i = 0; i < 60 * 20 && !s.finished; i++) {
    stepStingerState(s, 1 / 60);
    if (phases.at(-1) !== s.phase) phases.push(s.phase);
    if (s.t > 12) s.turned = true;
  }
  assert.deepEqual(phases, ["waterfront_quiet", "fade", "night", "tzouhalem", "done"]);
  assert.equal(STRANDED_FINAL_LINE, "Dude, what the fuck?");
});
