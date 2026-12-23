/** The mail cart, the bookshop keeper, sap beetles, polite frogs, resting gulls, the tunes and the black card. */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { MUSIC_TRACKS, resolveTrackForTheme } from "../src/engine/music_loops.js";
import { touchEnemy, updateEnemies } from "../src/game/entities.js";
import { gullAt, stepGulls } from "../src/game/gulls.js";
import { LEVELS } from "../src/levels/index.js";
import { start, step } from "./campaign_player.mjs";

const none = { moveX: 0, moveY: 0, crouch: false, jumpPressed: false, jumpHeld: false, jumpReleased: false, dashPressed: false };
const sectionOf = (key) => LEVELS.flatMap((l) => l.sections).find((s) => s.key === key || s.rooms.some((r) => r.name === key));
const run = (sim, seconds, input = {}) => {
  const seen = [];
  for (let i = 0; i < seconds * 60; i++) seen.push(...step(sim, { ...none, ...input }));
  return seen;
};
const at = (section, x, y) => start(section, {}, { x, y });
const room = (section, name) => section.rooms.find((r) => r.name === name);

test("the mail cart goes round for ever and carries whoever is on it", () => {
  const s = sectionOf("The mail round");
  const r = room(s, "The mail round");
  const cart = s.platforms.find((p) => p.mail);
  const sim = at(s, cart.x + 20, cart.y - 30);
  const seen = run(sim, 20);
  assert.ok(seen.filter((e) => e.type === "mailstop").length >= 2);
  const mine = sim.level.platforms.find((p) => p.mail);
  assert.equal(sim.player.standingPlatform, mine, "still aboard");
  assert.ok(mine.x >= mine.mail.from && mine.x <= mine.mail.to);
  assert.ok(mine.mail.to + mine.w + 28 < r.x + 560, "room for a cat between the cart and the cupboard");
});

test("standing in the cart's way costs nothing", () => {
  const s = sectionOf("The mail round");
  const cart = s.platforms.find((p) => p.mail);
  const sim = at(s, cart.x + 200, s.ground - 30);
  const hp = sim.player.hp;
  const seen = run(sim, 8);
  assert.ok(seen.some((e) => e.type === "bumped"));
  assert.equal(sim.player.hp, hp);
  assert.equal(sim.misses, 0);
});

test("knock enough books off and the shopkeeper gives up; dawdle and he keeps up", () => {
  const s = sectionOf("The bookshop");
  const knock = (n) => {
    const sim = at(s, room(s, "The bookshop").x + 20, s.ground - 30);
    sim.level.loose.filter((it) => it.kind === "book").slice(0, n).forEach((it) => Object.assign(it, { state: "fly", homeX: it.x, homeY: it.y, vx: 0, vy: 0, spin: 0, angle: 0, life: 0.2 }));
    return sim;
  };
  const few = knock(4);
  assert.ok(run(few, 12).filter((e) => e.type === "tidied").length === 4);
  assert.ok(few.level.loose.filter((it) => it.kind === "book").every((it) => !it.state), "every book is back");
  assert.ok(few.level.pickups.find((k) => k.shop).hidden);
  const many = knock(s.shop.need);
  assert.ok(run(many, 1).some((e) => e.type === "open"));
  assert.equal(many.level.pickups.find((k) => k.shop).hidden, false);
  assert.ok(s.shop.need < s.loose.filter((it) => it.kind === "book").length, "never needs every last one");
});

test("a book is never put down on a cat", () => {
  const s = sectionOf("The bookshop");
  const book = s.loose.find((it) => it.kind === "book");
  const sim = at(s, book.x - 6, book.y - 30);
  run(sim, 0.5);
  Object.assign(sim.level.loose.find((it) => it.kind === "book"), { state: "gone", homeX: book.x, homeY: book.y });
  assert.ok(!run(sim, 5).some((e) => e.type === "tidied"));
});

test("a beetle throws him every time, never hurts, and stays put", () => {
  const e = { kind: "beetle", x: 100, y: 100, w: 28, h: 16, minX: 80, maxX: 160, alive: true };
  const above = { vy: 200, prevY: 68, h: 30 };
  assert.equal(touchEnemy({ vy: 0, prevY: 90, h: 30 }, e), null, "walking into him is nothing");
  assert.equal(touchEnemy(above, e), "spring");
  assert.equal(touchEnemy(above, e), null, "ducked");
  for (let i = 0; i < 120; i++) updateEnemies([e], { platforms: [] }, 1 / 60, i / 60);
  assert.equal(touchEnemy(above, e), "spring", "up again");
  for (let i = 0; i < 6000; i++) updateEnemies([e], { platforms: [] }, 1 / 60, i / 60);
  assert.ok(e.x >= 80 && e.x + e.w <= 160);
  assert.ok(LEVELS[3].sections.flatMap((s) => s.enemies).filter((b) => b.kind === "beetle").length >= 3);
});

test("every beetle walks on something", () => {
  for (const s of LEVELS.flatMap((l) => l.sections)) for (const e of s.enemies.filter((b) => b.kind === "beetle")) {
    assert.ok(s.platforms.some((p) => Math.abs(p.y - e.y - e.h) < 1 && p.x <= e.minX && p.x + p.w >= e.maxX), `${s.name} ${e.x}`);
  }
});

test("frogs live in most of the river, and gentle ones never hurt", () => {
  const river = LEVELS[2].sections;
  assert.ok(river.filter((s) => s.enemies.some((e) => e.kind === "frog")).length >= 5);
  for (const s of river) for (const e of s.enemies.filter((f) => f.rides)) for (const id of e.rides) assert.ok(s.platforms.some((p) => p.id === id), id);
  assert.equal(touchEnemy({ vy: 0, prevY: 100, h: 30 }, { kind: "frog", y: 100, gentle: true }), null);
  assert.equal(touchEnemy({ vy: 0, prevY: 100, h: 30 }, { kind: "frog", y: 100 }), "hurt");
});

test("gulls settle by a sleeping cat at the Bay, and go when he moves", () => {
  const bay = LEVELS[6];
  const state = { level: { ...bay.sections[0], levelId: "epilogue" }, player: { x: 1200, y: bay.sections[0].ground - 30, w: 28, h: 30 }, feel: { still: 99 } };
  for (let i = 0; i < 60 * 9; i++) stepGulls(state, 1 / 60);
  assert.equal(state.gulls.length, 4);
  assert.ok(state.gulls.every((g) => gullAt(g).standing));
  state.feel.still = 0;
  for (let i = 0; i < 60 * 2; i++) stepGulls(state, 1 / 60);
  assert.equal(state.gulls.length, 0);
  state.level.levelId = "river";
  state.feel.still = 99;
  for (let i = 0; i < 600; i++) stepGulls(state, 1 / 60);
  assert.equal(state.gulls.length, 0, "only at the Bay");
});

test("every level has its own recording, and the title does not borrow Level 1's", () => {
  const files = LEVELS.map((l) => MUSIC_TRACKS[l.bgm].path);
  assert.equal(new Set(files).size, LEVELS.length);
  assert.notEqual(resolveTrackForTheme("title").path, files[0]);
  assert.ok(!files.includes(MUSIC_TRACKS.boss.path));
  for (const l of LEVELS) for (const s of l.sections) assert.ok(!s.bgm || s.bgm === l.bgm);
});

test("Start shows the card, and only leaving the card begins the run", () => {
  const app = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.match(html, /In Duncan, BC, the legendary S'mores Cat/);
  assert.match(app, /showOpeningCard\(\(\) => startNewCampaignRun\(journey\)\)/);
  assert.equal(app.match(/startNewCampaignRun\(journey\)/g).length, 1, "nothing else starts a run directly");
});

test("what anybody says is at the top, never along the floor", () => {
  const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const css = fs.readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  const words = html.slice(html.indexOf('class="top-words"'), html.indexOf('id="hud"'));
  assert.match(words, /id="companion-cue"/);
  assert.match(words, /id="stage-banner"/);
  assert.match(css, /\.top-words \{\s*position: absolute;\s*top: 52px;/);
  assert.match(css, /\.cutaway-screen \{[^}]*justify-content: flex-start;/);
});
