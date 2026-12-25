/** What Andrew found playing on the Dock, 25 December. */
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { LEVELS } from "../src/levels/index.js";
import { updateCompanions } from "../src/game/companions.js";
import { stepBossPass } from "../src/game/boss_pass.js";
import { HANGING, stepFlight, createFlight } from "../src/game/flight.js";
import { isGoalOpen } from "../src/game/goal.js";
import { stepNeighbours } from "../src/game/neighbours.js";
import { distance } from "../src/game/rehearse.js";

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const section = (key) => structuredClone(LEVELS.flatMap((l) => l.sections).find((s) => s.key === key));

test("whatever is chosen in a menu shows without :focus-visible, which the Dock game's engine never gives a controller", () => {
  const css = read("styles.css");
  assert.equal((css.match(/:focus-visible/g) || []).length, (css.match(/:is\(:focus-visible, \.is-lit\)/g) || []).length);
  assert.match(read("src/ui/menu_feel.js"), /matches\(":focus-visible, \.is-lit"\)/);
});

test("the platter and the balloons up the cedar are there to be had, not painted on", () => {
  const s = section("trees3");
  for (const kind of ["feast", "balloons"]) assert.equal(s.pickups.filter((p) => p.kind === kind).length, 1, kind);
  assert.ok(!s.marks.some((m) => m.kind === "treetopcake"));
  assert.match(read("app.js"), /PARTY_SIZE = \{ feast: .*balloons: /);
});

/** The Owl down on its perch, and him set down at each of these places in turn, a second and a half in each. */
function estuary(places) {
  const level = section("owl3");
  const world = { owl: { x: level.owlRest.x, y: level.owlRest.y, dives: 9, state: "away" } };
  const player = { x: 0, y: 276, w: 28, h: 28, onGround: true };
  const said = [];
  const state = { level, player, boss: level.boss, elapsed: 0, companionFlags: {} };
  for (const x of places) for (let i = 0; i < 90; i++) {
    player.x = x;
    stepBossPass(level, world, level.boss, player, 1 / 60, []);
    updateCompanions(state, 1 / 60, (cue) => cue && said.push(cue.line));
  }
  return { level, said, open: isGoalOpen(level, level.boss) };
}
const timbit = () => section("owl3").companions.find((c) => c.who === "timbit");

test("run past the Owl without giving the feather back and the way out stays shut, and Timbit says why", () => {
  const got = estuary([1200, 1800, timbit().x - 30]);
  assert.equal(got.open, false);
  assert.deepEqual(got.said, [timbit().before]);
});

test("go back, give it back, and then he nods and it is open", () => {
  const at = timbit().x - 30;
  const got = estuary([1200, 1800, at, 1500, 1800, at]);
  assert.equal(got.open, true);
  assert.deepEqual(got.said, [timbit().before, timbit().line]);
});

test("Timbit sits right by the way out with the box, and the box stays shut", () => {
  const s = section("owl3");
  const box = s.marks.find((m) => m.kind === "box");
  assert.ok(timbit().sits && box.x > timbit().x && box.x < s.goal.x && s.goal.x - timbit().x < 160);
  const drawn = read("src/game/dressing.js");
  assert.ok(!drawn.includes("spark_donut_open"));
});

test("he is not at all concerned about being carried off: no kicking, no drooping, no yelling", () => {
  assert.ok(HANGING.every((cell) => [0, 2, 4].includes(cell)));
  const heard = new Set();
  const audio = { sfx: new Proxy({}, { get: (_, name) => () => heard.add(name) }) };
  const f = createFlight();
  for (let i = 0; i < 60 * 25; i++) {
    if (f.waiting) f.turned = true;
    stepFlight(f, 1 / 60, audio);
  }
  assert.ok(heard.has("purr") && !heard.has("yowl"));
});

test("everything he can do in mid-air he gets from a s'more, in Duncan and on the river", () => {
  for (const [key, kind] of [["duncan3", "airDash"], ["river3", "doubleJump"]]) assert.equal(section(key).pickups.filter((p) => p.kind === kind && /s'more/i.test(p.label ?? p.text ?? p.name ?? JSON.stringify(p))).length, 1, key);
  const drawn = read("src/game/pieces.js");
  assert.match(drawn, /drawSheet\(ctx, "ss_secrets_first", 27, cx, cy \+ 20\)/);
  assert.doesNotMatch(drawn, /relic_set/);
});

test("the applause is heard once in the whole game: when he comes down in the tree after it throws him", () => {
  const all = (dir) => readdirSync(new URL(`../${dir}`, import.meta.url), { recursive: true }).filter((f) => f.endsWith(".js")).map((f) => `${dir}/${f}`);
  const heard = ["app.js", ...all("src")].flatMap((f) => (read(f).match(/real\?\.\("clap/g) || []).map(() => f));
  assert.deepEqual(heard, ["src/game/throw_scene.js"]);
  const scene = read("src/game/throw_scene.js");
  assert.ok(scene.indexOf('"clap_1"') > scene.indexOf('event.type === "top"'));
});

test("with one button, a cat who has run past the Owl turns round and takes its feather back", () => {
  const s = section("owl3");
  const from = (x, met) => distance({ player: { x, y: 274 }, level: s, boss: { ...s.boss, met }, leg: 0 }, [[s.goal.x, s.goal.y]]);
  assert.ok(from(1700, false) < from(1900, false));
  assert.ok(from(1900, true) < from(1700, true));
});

test("nobody is stood in front of a s'more, or anything else he can pick up", () => {
  for (const level of LEVELS.flatMap((l) => l.sections)) {
    const state = { level, player: { x: 0 } };
    stepNeighbours(state, 0.01);
    for (const n of state.neighbours) for (const k of level.pickups || []) assert.ok(Math.abs(k.x + 10 - n.x) >= 72 || k.y < n.y - 90 || k.y > n.y, `${level.key}: ${n.who} in front of ${k.kind}`);
  }
});
