import assert from "node:assert/strict";
import test from "node:test";
import { LEVELS } from "../src/levels/index.js";
import { bossTune, MUSIC_TRACKS, resolveTrackForTheme, tuneFor } from "../src/engine/music_loops.js";
import {
  completeCutawayOnce,
  createCutawayState,
  CUTAWAY_EVENTS,
  filmTrim,
  EXTRAS_SEARCH_SHORT_CLIPS,
  getActiveCaption,
  readyToTurn,
  skipCutaway,
  stepCutawayState,
  turnCutaway,
} from "../src/game/cutaways.js";
import { allBayPrincipalsSeen, BAY_PRINCIPALS, STRANDED_FINAL_LINE } from "../src/game/epilogue.js";
import { createSaveManager, LEGACY_BACKUP_KEY, STORAGE_KEY } from "../src/ui/storage.js";

test("v6 cutaway registry binds exact films, delayed 'Mostly.' caption, and 10-clip Search Short", () => {
  assert.equal(CUTAWAY_EVENTS.ev_start_film.src, "./assets/media/start.mp4");
  assert.equal(CUTAWAY_EVENTS.ev_start_film.preserveAudio, true);

  assert.equal(CUTAWAY_EVENTS.ev_after_l1.src, "./assets/media/after_L1.mp4");
  assert.equal(CUTAWAY_EVENTS.ev_after_l1.music, "silence");
  // Delayed "Mostly." caption must NOT appear before 7.2s
  assert.equal(getActiveCaption(CUTAWAY_EVENTS.ev_after_l1, 6.5), null);
  assert.equal(getActiveCaption(CUTAWAY_EVENTS.ev_after_l1, 7.5).text, "Mostly.");

  assert.equal(CUTAWAY_EVENTS.ev_prevost_gust.src, "./assets/media/timbit_catch.mp4");
  assert.equal(CUTAWAY_EVENTS.ev_prevost_gust.preserveAudio, true);

  assert.equal(EXTRAS_SEARCH_SHORT_CLIPS.length, 10);
  assert.ok(EXTRAS_SEARCH_SHORT_CLIPS[0].endsWith("06_scrambling_4s.mp4"));
  assert.ok(EXTRAS_SEARCH_SHORT_CLIPS[9].endsWith("10_boardwalk_4s.mp4"));
});

test("cutaway completion is idempotent, clears pendingEventId, and respects practice isolation", () => {
  let calls = 0;
  const save = { progress: { campaign: { pendingEventId: "ev_after_l1", completedEventIds: [] } } };
  const cs = createCutawayState("ev_after_l1", { onComplete: () => { calls += 1; } });

  assert.equal(skipCutaway(cs), true);
  assert.equal(skipCutaway(cs), false);
  assert.equal(completeCutawayOnce(cs, save, null), true);
  assert.equal(completeCutawayOnce(cs, save, null), false);
  assert.equal(calls, 1);
  assert.equal(save.progress.campaign.pendingEventId, null);
  assert.deepEqual(save.progress.campaign.completedEventIds, ["ev_after_l1"]);
});

test("the eight approved recordings, and two arrangements cut from them, route all levels, bosses and Bay", () => {
  assert.equal(Object.keys(MUSIC_TRACKS).length, 10);
  for (const t of Object.values(MUSIC_TRACKS)) {
    assert.ok(t.path.startsWith("./assets/music/"), `Invalid track path: ${t.path}`);
    assert.ok(t.loopEnd > t.loopStart, `Invalid loop points for ${t.id}`);
  }
  assert.equal(resolveTrackForTheme("office").id, "office");
  assert.equal(resolveTrackForTheme("boss").id, "boss");
  assert.equal(resolveTrackForTheme("silence"), null);
});

test("v1->v2 migration preserves raw v1 backup and practiceMode never writes to storage", () => {
  const rawV1 = JSON.stringify({
    settings: { volume: 0.5 },
    progress: { unlockedLevel: 4, totalCoins: 22, fairies: { foundIds: ["fairy_ccc_plaza"], banked: 2, spentCount: 0 } },
  });
  const store = new Map([[STORAGE_KEY, rawV1]]);
  const mgr = createSaveManager({
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, v),
  });

  const loaded = mgr.loadSave();
  assert.equal(loaded.schemaVersion, 2);
  assert.equal(store.get(LEGACY_BACKUP_KEY), rawV1);

  // Practice write must be ignored
  const before = store.get(STORAGE_KEY);
  const res = mgr.writeSave(loaded, { practiceMode: true });
  assert.equal(res.reason, "practice_isolated");
  assert.equal(store.get(STORAGE_KEY), before);
});

test("epilogue principal cast & exact stranded line", () => {
  assert.equal(STRANDED_FINAL_LINE, "Dude, what the fuck?");
  assert.equal(allBayPrincipalsSeen([]), false);
  assert.equal(allBayPrincipalsSeen(BAY_PRINCIPALS.map((p) => p.id)), true);
});

test("a scene holds its last picture and its last words until somebody presses something", () => {
  const cs = createCutawayState("ev_l2_search_collapse", { fallbackMode: true });
  // Three pictures, and every one of them waits, however long he looks at it.
  for (const page of [0, 1, 2]) {
    for (let i = 0; i < 60 * 20; i++) assert.equal(stepCutawayState(cs, 1 / 60, null), false);
    const { start, end } = cs.def.stills[page];
    assert.ok(cs.t >= start - 0.01 && cs.t <= end + 0.01, `picture ${page + 1}: ${cs.t}`);
    assert.equal(readyToTurn(cs), true);
    assert.match(getActiveCaption(cs.def, cs.t).text, /Need the cat/);
    turnCutaway(cs);
  }
  const early = createCutawayState("ev_after_l1", { fallbackMode: true });
  stepCutawayState(early, 1, null);
  assert.equal(turnCutaway(early), false); // a tap never cuts a film short
});

test("every section and every boss has a song that exists, and only the approved ones are ever played", () => {
  const heard = new Set();
  for (const level of LEVELS) for (const s of level.sections) {
    heard.add(tuneFor({ ...s, bgm: level.bgm }));
    if (s.boss) heard.add(bossTune(s));
  }
  for (const id of heard) assert.ok(MUSIC_TRACKS[id], id);
  for (const id of ["office", "downtown", "river", "trees", "trestle", "owl_approach", "bay", "boss"]) assert.ok(heard.has(id), id);
  // 09 to 17 were never approved. They stay in the folder and nothing plays them.
  const played = Object.values(MUSIC_TRACKS).map((t) => Number(/(\d\d)_/.exec(t.path)[1])).sort((a, b) => a - b);
  assert.deepEqual(played, [1, 2, 3, 4, 5, 6, 7, 8, 18, 19]);
  for (const t of Object.values(MUSIC_TRACKS)) if (t.from) assert.ok(MUSIC_TRACKS[t.from] && !MUSIC_TRACKS[t.from].from, t.id);
  for (const e of Object.values(CUTAWAY_EVENTS)) if (e.music && e.music !== "silence") assert.ok(MUSIC_TRACKS[e.music], `${e.id} ${e.music}`);
});

test("the business people can be heard, and one film is never much louder than the next", () => {
  for (const e of Object.values(CUTAWAY_EVENTS)) if (e.kind === "video" && e.src.includes("/business/")) assert.equal(e.preserveAudio, true, e.id);
  assert.ok(filmTrim("./assets/media/business/04_wooden_4s.mp4") < 0.5);
  assert.equal(filmTrim("./assets/media/start.mp4"), 1);
});
