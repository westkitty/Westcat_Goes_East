/** Andrew's play-through of 24 December 2026, note by note: what can be checked without looking. */
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import test from "node:test";
import { CUTAWAY_EVENTS } from "../src/game/cutaways.js";
import { FILES } from "../src/engine/recordings.js";
import { stepPlayerPhysics } from "../src/engine/physics.js";
import { ADORING, EXTRAS, nextLine } from "../src/game/extras.js";
import { createPlayer } from "../src/game/entities.js";
import { SET_DOWN, startSetDown, stepSetDown } from "../src/game/set_down.js";
import { createBed, stepBed } from "../src/game/yarn_bed.js";
import { createYarn, YARN, yarnsIn } from "../src/game/yarn.js";
import { attachKeepsakes, KEEPSAKES, SCENERY } from "../src/game/last_call.js";
import { stepVend } from "../src/game/weaselvends.js";
import { speechOf } from "../src/game/staging.js";
import { LEVELS } from "../src/levels/index.js";
import { boop, BOOPS } from "../src/ui/secret_menu.js";
import { BETWEEN, WALK } from "../src/ui/walkthrough.js";

const TALKING = {
  "start.mp4": "5104474cbe5bd6cf",
  "light/start.mp4": "699d2e5f4d5b9792",
  "after_L1.mp4": "50e081618cf1cf6e",
  "light/after_L1.mp4": "d3c0db62be43ac2b",
  "business/10_boardwalk_4s.mp4": "ae85c23bf7ec4387",
  "light/business/10_boardwalk_4s.mp4": "9bc59ad09f49d306",
};
const all = LEVELS.flatMap((l) => l.sections);
const app = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");

test("nobody has a recorded voice outside the business people's own clips", () => {
  assert.ok(!FILES.some((f) => f.startsWith("say_")));
  assert.ok(!fs.readdirSync(new URL("../assets/sounds/", import.meta.url)).some((f) => f.startsWith("say_")));
});

test("everything that throws him throws him somewhere, wet or dry", () => {
  for (const s of all) for (const p of s.platforms.filter((q) => q.spring && !q.kind && !q.glide)) for (const wet of [true, false]) {
    const q = structuredClone(p);
    if (!wet) q.dumped = true;
    const player = createPlayer({ x: q.x + q.w / 2 - 14, y: q.y - 40 }, { airDash: true, doubleJump: true });
    for (let i = 0; i < 60; i++) stepPlayerPhysics(player, { moveX: 0, moveY: 0 }, { ...s, platforms: [q] }, 1 / 60);
    assert.ok(Number.isFinite(player.y) && Number.isFinite(player.vy), `${s.key} ${p.look} ${p.x}`);
  }
});

test("the rainbow is only for the last street", () => {
  const with_ = all.filter((s) => s.platforms.some((p) => p.opensSky)).map((s) => s.key);
  assert.deepEqual(with_, ["duncan5"]);
});

test("Andrew, Bryan and the Bigfoots are only where they are wanted", () => {
  const who = (re) => Object.entries(EXTRAS).filter(([, list]) => list.some(([id]) => re.test(id))).map(([key]) => key);
  assert.ok(!who(/bigfoot/).some((k) => k.startsWith("office")));
  assert.ok(!who(/andrew|bryan/).some((k) => /^(trees|owl)/.test(k)));
});

test("they never run out of nice things to say, and don't repeat themselves", () => {
  assert.ok(new Set(ADORING).size >= 20);
  const recent = [];
  const left = {};
  for (let i = 0; i < 10; i++) {
    const line = nextLine(left, recent, () => 0.3);
    assert.ok(line);
    recent.push(line);
  }
  assert.equal(new Set(recent).size, recent.length);
});

test("five presses on his nose, and not five in an afternoon", () => {
  const quick = {};
  const got = Array.from({ length: BOOPS }, (_, i) => boop(quick, i * 0.3));
  assert.deepEqual(got, [false, false, false, false, true]);
  const slow = {};
  assert.ok(!Array.from({ length: 12 }, (_, i) => boop(slow, i * 5)).some(Boolean));
});

test("the walkthrough has every part of every level in it, and the three in between", () => {
  assert.deepEqual(Object.keys(WALK).sort(), all.map((s) => s.key).sort());
  assert.deepEqual(BETWEEN.map(([id]) => id), ["dexter", "ember", "timbit"]);
});

test("the estuary begins with him being put down, and waits for the Owl to finish", () => {
  const state = { player: { x: 64, w: 28 }, world: { owl: {} }, settings: {} };
  const said = [];
  startSetDown(state);
  assert.equal(state.hideCat, true);
  let n = 0;
  while (stepSetDown(state, 1 / 60, false, (cue) => said.push(cue)) && n < 60 * 60) n += 1;
  assert.equal(state.hideCat, false);
  assert.match(said[0].line, /very tired/);
  assert.equal(said.at(-1), null);
  assert.ok(n / 60 > SET_DOWN.talk + SET_DOWN.off + 3.5 && n / 60 < 20, `${n / 60}`);
  assert.equal(state.setDown, null);
});

test("the credits are only on the menu now", () => {
  assert.ok(!/showLastCredits/.test(app));
});

test("every vine ends at a branch, and holding Up puts him on top of it", () => {
  const trees = all.find((s) => s.key === "trees3");
  const tied = trees.ladders.filter((l) => l.look === "vine");
  assert.equal(tied.length, 4);
  for (const l of tied) {
    assert.ok(l.tied && trees.platforms.some((p) => p.y === l.y && p.x < l.x && p.x + p.w > l.x + l.w), `${l.x}`);
    const player = createPlayer({ x: l.x - 4, y: l.y + 300 }, {});
    for (let i = 0; i < 60 * 8; i++) stepPlayerPhysics(player, { moveX: 0, moveY: -1 }, trees, 1 / 60);
    assert.ok(Math.abs(player.y + player.h - l.y) < 2 && player.onGround, `${l.x}: ${player.y + player.h} ${l.y}`);
  }
});

test("every boss with an entrance has something to say in it", () => {
  for (const boss of [{ kind: "otter" }, { kind: "squirrel" }, { kind: "owl", round: 1 }, { kind: "owl", round: 2 }]) assert.ok(speechOf(boss)?.line, boss.kind);
});

test("seven balls of yarn make the heated bed, and fewer leave a sign saying how many", () => {
  const bay = () => structuredClone(LEVELS.flatMap((l) => l.sections || [l]).find((s) => s.key === "bay"));
  const mute = new Proxy({}, { get: () => () => {} });
  const level = bay();
  const state = { level, bed: createBed(level, 6), player: { x: 0, y: 0, w: 28, h: 30, hp: 3, maxHp: 9, onGround: true }, feel: { still: 0 }, popups: [], effects: { fx: [], pieces: [], n: 0 }, companionCueTimer: 0 };
  const said = [];
  const step = (yarns) => stepBed(state, 1 / 60, { sfx: mute, rumble() {}, say: (c) => said.push(c.line), yarns });
  assert.ok(level.signs.some((s) => /6 of 7/.test(s.text)));
  step(6);
  assert.equal(state.bed.seat, undefined);
  step(7);
  assert.ok(level.platforms.includes(state.bed.seat));
  assert.ok(!level.signs.some((s) => /HEATED YARN BED/.test(s.text)));
  state.player.standingPlatform = state.bed.seat;
  for (let i = 0; i < 60 * 4; i++) state.feel.still += 1 / 60, step(7);
  assert.equal(state.player.hp, 9);
  assert.match(said[0], /HEATED/);
  assert.equal(yarnsIn({ "yarn:river": "yes", "yarn:bay": "yes", "said:yarn": "yes" }), 2);
});

test("every keepsake has a room, a picture, words that fit, and nobody else's sign on top of it", () => {
  const cut = JSON.parse(fs.readFileSync(new URL("../assets/manifest.json", import.meta.url))).assets;
  for (const key of new Set([...Object.keys(KEEPSAKES), ...Object.keys(SCENERY)])) {
    const level = structuredClone(all.find((s) => s.key === key));
    for (const [room] of [...(KEEPSAKES[key] || []), ...(SCENERY[key] || [])]) assert.ok(level.rooms.some((r) => r.name === room), `${key}: ${room}`);
    attachKeepsakes(level);
    for (const k of level.keepsakes) for (const [id] of k.art) assert.ok(cut[id], id);
    for (const s of level.signs.filter((q) => q.bare)) {
      for (const line of s.turns) assert.ok(line.length <= 78, line);
      assert.ok(!level.signs.some((o) => o !== s && !o.bare && Math.abs(o.x - s.x) < 60 && Math.abs(o.y - s.y) < 100), `${key}: ${s.text}`);
    }
  }
});

test("WeaselVends gives one thing at a time, for a yowl, and never touches his score or hearts", () => {
  const level = structuredClone(all.find((s) => s.key === "duncan6"));
  attachKeepsakes(level);
  const mute = new Proxy({}, { get: () => () => {} });
  const player = { x: 0, y: level.ground - 30, w: 28, h: 30, vx: 0, onGround: true, hp: 3, maxHp: 9 };
  const state = { level, player, feel: { still: 0 }, popups: [], effects: { fx: [], pieces: [], n: 0 }, run: { score: 0 } };
  const step = (input = {}, n = 1) => { for (let i = 0; i < n; i++) stepVend(state, i ? {} : input, 1 / 60, { sfx: mute, rumble() {} }); };
  step({ yowlPressed: true });
  assert.equal(state.vend.t, null, "too far away to buy anything");
  player.x = state.vend.sign.x - 14;
  const got = [];
  for (let i = 0; i < 4; i++) {
    step({ yowlPressed: true });
    got.push(state.vend.what);
    step({ yowlPressed: true }, 60);
    assert.ok(state.vend.t > 0.9, "a second yowl does not start it again");
    step({}, 60 * 16);
    assert.equal(state.vend.t, null);
  }
  assert.deepEqual(got, [0, 1, 2, 3]);
  step({ moveY: 1 });
  assert.equal(state.vend.pick, 1);
  assert.equal(player.hp, 3);
  assert.equal(state.run.score, 0);
});

test("going back to a lantern keeps the yarn he has already batted, and never puts it ahead of him", () => {
  for (const key of Object.keys(YARN)) {
    const level = structuredClone(all.find((s) => s.key === key));
    const start = createYarn(level).x;
    const lantern = { x: start + 500, y: level.ground - 30 };
    const been = (x, more) => createYarn(level, false, { was: { x, y: level.ground, mark: 1, told: true, done: 0, ...more }, lantern });
    assert.equal(been(start + 300).x, start + 300, `${key}: it was behind the lantern, and stays there`);
    assert.equal(been(start + 900).x, lantern.x + 48, `${key}: it had gone on ahead, so it waits beside the lantern`);
    assert.equal(been(start + 300).mark, 1);
    assert.equal(been(start - 50).x, start);
    assert.equal(been(start + 300).start, start);
  }
});

test("WeaselVends keeps what he has chosen when the last prize goes", () => {
  const level = structuredClone(all.find((s) => s.key === "duncan6"));
  attachKeepsakes(level);
  const player = { x: 0, y: level.ground - 30, w: 28, h: 30, vx: 0, onGround: true };
  const state = { level, player, feel: { still: 0 }, popups: [], effects: { fx: [], pieces: [], n: 0 } };
  const step = (input, n = 1) => { for (let i = 0; i < n; i++) stepVend(state, i ? {} : input, 1 / 60, { sfx: {}, rumble() {} }); };
  step({});
  player.x = state.vend.sign.x - 14;
  step({ yowlPressed: true }, 60 * 5);
  for (const _ of [1, 2, 3]) step({ moveY: 1 }, 5);
  assert.equal(state.vend.pick, 3);
  step({}, 60 * 6);
  assert.equal(state.vend.t, null);
  assert.equal(state.vend.pick, 3);
});

test("nothing is left on the picture, or playing, once he has gone somewhere else", () => {
  const body = (from, to) => app.slice(app.indexOf(from), app.indexOf(to, app.indexOf(from)));
  for (const [from, to] of [["function startLevel(", "\n}\n"], ["function endVisit()", "\n}\n"], ['getElementById("btn-quit-title")', "\n  });"]]) {
    assert.match(body(from, to), /showPress\(null\)/, from);
    assert.match(body(from, to), /hideStageBanner\(\)/, from);
  }
  assert.match(body("function goVisit(", "\n}\n"), /extras\.leave\(\)/);
  assert.match(app, /"screen-shelf"\) extras\.leave\(\)/);
});

test("the business people really talk in their three clips, so nobody mumbles over them", () => {
  for (const id of ["ev_start_film", "ev_after_l1", "ev_bay_boardwalk"]) {
    const { captions, preserveAudio, src } = CUTAWAY_EVENTS[id];
    assert.ok(preserveAudio && captions.some((c) => c.speaker), id);
    assert.ok(!captions.some((c) => c.say), id);
    // The talking is on the small copy as well as the big one: byte for byte what it was before it was taken out. (start.mp4 was cut at ten seconds on 2026-12-25, after the talking; the voice itself is untouched.)
    for (const [file, sum] of Object.entries(TALKING).filter(([name]) => src.endsWith(name.replace("light/", "")))) assert.equal(crypto.createHash("sha256").update(fs.readFileSync(new URL(`../assets/media/${file}`, import.meta.url))).digest("hex").slice(0, 16), sum, file);
  }
});
