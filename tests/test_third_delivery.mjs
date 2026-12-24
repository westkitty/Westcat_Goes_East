/** The third delivery: films that exist and move along, neighbours with ground under them, voices with files. */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { BUSINESS_AFTER, ENTRANCE_FILM, FAMILY_AFTER, FILM_NAMES, STORY_FILMS } from "../src/game/story_films.js";
import { stepNeighbours } from "../src/game/neighbours.js";
import { FILES, SPOKEN, wordsOf } from "../src/engine/recordings.js";
import { MUSIC_TRACKS, SUNRISE_HIT } from "../src/engine/music_loops.js";
import { WHALE } from "../src/game/showstoppers.js";
import { cloneLevel, LEVELS } from "../src/levels/index.js";

const here = (p) => fs.existsSync(new URL(`../${p.replace("./", "")}`, import.meta.url));

test("every story film is there, keeps its own sound, and is never something to come back to", () => {
  for (const f of Object.values(STORY_FILMS)) {
    assert.ok(here(f.src), f.src);
    assert.ok(f.preserveAudio && f.passing && f.keepsake, f.id);
  }
  for (const id of [...Object.values(BUSINESS_AFTER), ...Object.values(ENTRANCE_FILM), ...Object.values(FAMILY_AFTER)]) assert.ok(STORY_FILMS[id], id);
  assert.deepEqual(FILM_NAMES.map(([id]) => id).sort(), Object.keys(STORY_FILMS).sort());
  for (const l of LEVELS) assert.ok(BUSINESS_AFTER[l.levelId], l.levelId);
});

test("nobody about the place is standing on nothing", () => {
  let n = 0;
  for (const l of LEVELS) for (const s of l.sections) {
    const level = cloneLevel(s);
    const state = { level, player: { x: 0, y: 0 }, yowls: [], feel: {} };
    stepNeighbours(state, 1 / 60);
    for (const q of state.neighbours) {
      n += 1;
      assert.ok(level.platforms.some((p) => p.y === q.y && q.x > p.x + 8 && q.x < p.x + p.w - 8), `${s.key} ${q.who}`);
    }
  }
  assert.ok(n > 60, `${n} of them`);
});

test("every recorded sound is there, and spoken lines are looked up by their words", () => {
  for (const f of FILES) assert.ok(here(`assets/sounds/${f}.mp3`), f);
  assert.equal(SPOKEN[wordsOf("Dude, what the fuck?")], "say_dude");
});

test("the whale's song has room before the hit for however late he sets it off", () => {
  assert.ok(SUNRISE_HIT - WHALE.up > MUSIC_TRACKS.pier.loopStart);
  assert.equal(MUSIC_TRACKS.pier.path, MUSIC_TRACKS.sunrise.path);
});
