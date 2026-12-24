/** The playthrough corrections of December 24, each held in place by something that fails if it goes back. */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { PHYSICS, stepPlayerPhysics as stepPlayer } from "../src/engine/physics.js";
import { createPlayer } from "../src/game/entities.js";
import { ENDINGS } from "../src/game/endings.js";
import { CRASH, crashAt } from "../src/game/owl_crash.js";
import { hasFeather } from "../src/game/feather.js";
import { stepOwl, createOwl } from "../src/game/gimmicks.js";
import { HOLD, stepRainbow } from "../src/game/rainbow.js";
import { isLiving } from "../src/game/sheets.js";
import { storyFor } from "../src/game/story.js";
import { ENTRANCE_FILM, LEAVING_FILM, WHALE_FILM } from "../src/game/story_films.js";
import { createClouds, HARK } from "../src/interludes/clouds.js";
import { LEVELS } from "../src/levels/index.js";
import { WORDS, ASKS } from "../src/interludes/words.js";

const app = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");
const all = LEVELS.flatMap((l) => l.sections.map((s) => ({ ...s, levelId: l.levelId })));
const flat = { platforms: [{ x: -4000, y: 300, w: 20000, h: 60 }], ladders: [], hazards: [], enemies: [], width: 20000, height: 360 };
const go = (p, input, n) => { for (let i = 0; i < n; i++) stepPlayer(p, { moveX: 0, moveY: 0, ...input }, flat, 1 / 60); };

test("holding Run is about 1.3 times as fast, letting go is ordinary again, and the jump is the same height", () => {
  const p = createPlayer({ x: 0, y: 269 });
  go(p, { moveX: 1 }, 90);
  const walk = p.vx;
  go(p, { moveX: 1, runHeld: true }, 90);
  assert.ok(Math.abs(p.vx / walk - 1.3) < 0.03, `${p.vx / walk}`);
  go(p, { moveX: 1 }, 90);
  assert.ok(Math.abs(p.vx / walk - 1) < 0.03);
  const height = (runHeld) => {
    const q = createPlayer({ x: 0, y: 269 });
    go(q, {}, 10);
    let top = q.y;
    const from = q.y;
    for (let i = 0; i < 50; i++) { go(q, { jumpPressed: i === 0, jumpHeld: true, runHeld }, 1); top = Math.min(top, q.y); }
    return from - top;
  };
  assert.ok(height(false) > 20);
  assert.equal(height(false), height(true));
  assert.equal(PHYSICS.RUN_MULT, 1.3);
});

test("no level ends on an empty bench: there is a scene there, and it is one we drew", () => {
  const scenes = all.flatMap((s) => (s.marks || []).filter((m) => m.kind === "ending").map((m) => [s.levelId, m.scene]));
  for (const [, scene] of scenes) assert.equal(typeof ENDINGS[scene], "function", scene);
  for (const id of ["office", "downtown", "river", "trees", "trestle"]) assert.ok(scenes.some(([l]) => l === id), id);
});

test("people say they know him all the way east, never twice in the same breath, and he never answers aloud", () => {
  const known = all.flatMap((s) => storyFor(s.key).voices.filter(([, , who, , line]) => who === "local" && /smudge/i.test(line)));
  assert.ok(known.length >= 8);
  for (const s of all) for (const [, , who, speaker, line] of storyFor(s.key).voices) if (who === "smudge") {
    assert.match(speaker, /thinking/);
    assert.match(line, /^\(.*\)$/);
  }
  const bay = storyFor("bay").voices.map((v) => v[4]);
  assert.equal(bay.length, 5);
  assert.match(bay.join(" "), /Smudge is here!.*actually made it!.*waiting to meet you!.*That's Smudge!.*He made it!/s);
});

test("each way-in film plays on the way in, once, and each way-out film on the way out, once", () => {
  assert.deepEqual(Object.keys(ENTRANCE_FILM).sort(), ["otter", "squirrel"]);
  assert.deepEqual(LEAVING_FILM, { trestle4: "film_feather" });
  assert.match(app, /if \(!carry\?\.kept\) filmOnTheWayIn\(level\)/);
  assert.match(app, /if \(film && !gameState\.filmOut|gameState\.filmOut/);
  assert.equal(WHALE_FILM, "film_timbit");
});

test("the feather is on his back from the East Bluff on, after the film about whose it is", () => {
  assert.equal(Boolean(hasFeather({ level: { key: "trestle4" } })), false);
  assert.equal(Boolean(hasFeather({ level: { key: "trestle5" } })), true);
});

test("at the end of the first round they both fall down, and the Owl is up and walking while he still isn't", () => {
  const c = { from: { x: 500, y: 200 }, to: 460, ground: 304, cat: { x: 300, y: 304, to: 266 } };
  const at = (t) => crashAt({ ...c, t });
  assert.ok(at(CRASH.land + 0.1).owl.down && at(CRASH.land + 0.1).cat.down);
  assert.ok(!at(CRASH.up + 0.1).owl.down && at(CRASH.up + 0.1).cat.down);
  assert.ok(at(CRASH.reach).owl.x < at(CRASH.walk).owl.x);
  assert.ok(Math.abs(at(CRASH.reach).owl.x - at(CRASH.reach).cat.x) < 50);
  assert.ok(at(CRASH.lift).cat.held && at(CRASH.lift).owl.flying);
  for (const t of [CRASH.up, CRASH.walk, CRASH.reach]) assert.equal(at(t).owl.y, 304); // on its feet, not over them
});

test("the Owl stands on the ground to throw, or flies: it never stands on nothing", () => {
  const level = { ground: 304, platforms: [], crystals: { from: 0, to: 900 } };
  const owl = createOwl();
  const player = { x: 100, y: 273, w: 28, h: 31, onGround: true };
  for (let i = 0; i < 400; i++) stepOwl(level, owl, player, 1 / 60);
  assert.equal(owl.stands, true);
  assert.ok(Math.abs(owl.y + 57 - 304) < 2);
  player.x += 200;
  stepOwl(level, owl, player, 1 / 60);
  assert.equal(owl.stands, false);
});

test("the rainbow opens once, holds the street for a moment, and does not touch how he was moving", () => {
  const level = { platforms: [{ x: 100, y: 200, w: 90, holds: 3, dumped: true, opensSky: true }] };
  const state = { level, player: { vx: 222, vy: -91, x: 40 } };
  let opened = 0;
  let held = 0;
  for (let i = 0; i < 600; i++) if (stepRainbow(state, 1 / 60, () => { opened += 1; })) held += 1;
  assert.equal(opened, 1);
  assert.ok(Math.abs(held / 60 - HOLD) < 0.04);
  assert.deepEqual(state.player, { vx: 222, vy: -91, x: 40 });
});

test("a branch grows out of something", () => {
  for (const s of all.filter((q) => q.levelId === "trees")) {
    for (const p of s.platforms.filter((q) => ["limb", "flex", "amber", "deadfall"].includes(q.look) && !q.pair && !q.glide && q.w < 260)) assert.notEqual(p.grows, undefined, `${s.key} ${p.x}`);
  }
});

test("after the whale: his film, everything stops, a meow, and then he hurries", () => {
  assert.ok(HARK.meow > 0 && HARK.go > HARK.meow + 0.8 && HARK.end > HARK.go);
  assert.equal(createClouds().hark, undefined);
});

test("Ember and Dexter are told what it is for before they are told what to press", () => {
  assert.match(JSON.stringify(ASKS.ember.together), /work together/i);
  assert.match(JSON.stringify(ASKS.ember.together), /Smudge/);
  assert.match(JSON.stringify(WORDS.ember), /There's Smudge!/);
});

test("anybody alive stands in the light of the room, and things do not", () => {
  for (const id of ["ss_owl_ground", "ss_otter_moves", "ss_coworker_3", "ss_street_people", "ss_forest_animals"]) assert.ok(isLiving(id), id);
  for (const id of ["ss_owl_props", "ss_street_traffic", "ss_signals", "ss_platforms_town"]) assert.ok(!isLiving(id), id);
});

test("trying things out in practice leaves the journey exactly as it was", () => {
  assert.match(app, /journeyKept = structuredClone\(save\.progress\)/);
  assert.match(app, /save\.progress = \{ \.\.\.journeyKept, collection/);
  for (const m of app.matchAll(/practiceMode = true/g)) assert.match(app.slice(m.index - 160, m.index), /function startPractice/);
});

test("the squirrel's tree has a third branch, and the way past is above all three", () => {
  const crown = LEVELS[3].sections[4];
  assert.equal(crown.boss.tiers.length, 3);
  assert.ok(crown.boss.passY < Math.min(...crown.boss.tiers.map((q) => q.y)));
});

test("the deer gets to finish: the otter is done talking well before the way out, even at a run", () => {
  const river = LEVELS[2].sections[5];
  const deer = storyFor("river6").voices.find((v) => v[2] === "local");
  const bank = river.rooms.find((r) => r.name === deer[0]);
  const otterDone = river.boss.passX + PHYSICS.MAX_RUN_SPEED * PHYSICS.RUN_MULT * 3;
  assert.ok(river.goal.x - Math.max(otterDone, bank.x + deer[1]) > 300);
});

test("the words to Bryan are exactly the ones Andrew wrote", async () => {
  const { readFileSync } = await import("node:fs");
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const card = html.slice(html.indexOf('id="dedication"'), html.indexOf("</section>", html.indexOf('id="dedication"')));
  for (const words of ["for bryan - my brother", "thank you for being there for me in my afterlife. i'm so glad i get to share it with you.", '<s>"rusty"</s><span>andrew</span>']) assert.ok(card.includes(words), words);
  assert.match(html, /Stinky Weasel Entertainment, a division of Stinky Weasel Productions/);
});

test("Run is on a sign in the first room, with its button, whatever he is holding", async () => {
  const { OFFICE_SECTIONS } = await import("../src/levels/office_long.js");
  const { faceOf, pieces } = await import("../src/ui/hands.js");
  const sign = OFFICE_SECTIONS[0].signs.find((s) => /Run/.test(s.text));
  assert.ok(sign && pieces(sign.text).some((p) => p.action === "run"));
  for (const h of ["keys", "touch", "playstation", "xbox"]) assert.ok(faceOf("run", h), h);
});

test("nobody in the credits is home while it is still snowing on them", async () => {
  const { readFileSync } = await import("node:fs");
  const roll = readFileSync(new URL("../src/game/credits_roll.js", import.meta.url), "utf8");
  assert.ok(!/Home by dark|Was never worried/.test(roll));
  assert.match(roll, /Is still on the mountain[\s\S]*Home by spring/);
});

test("the ending goes roll, dedication, sign-off, title, and the opening stamp is still the first one", async () => {
  const { readFileSync } = await import("node:fs");
  const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");
  const body = (name) => app.slice(app.indexOf(`function ${name}(`), app.indexOf("\n}", app.indexOf(`function ${name}(`)));
  assert.match(app, /startRoll\(showDedication\)/);
  assert.match(app.slice(app.indexOf('if (mode === "dedication")')).slice(0, 200), /showSignoff\(\)/);
  assert.match(body("leaveSignoff"), /backToTitle\(\)/);
  assert.match(body("showSignoff"), /setBgmTheme\("silence"/);
  assert.match(body("playStamp"), /media\/stamp\.mp4/);
});
