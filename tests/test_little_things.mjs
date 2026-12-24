/** The small touches that have a rule in them somewhere. */
import test from "node:test";
import assert from "node:assert/strict";
import { hangsOf, stepHangs } from "../src/game/hang.js";
import { overTheEdge } from "../src/game/camera.js";
import { createFeel, feelJump, feelLand, sagOf, stepFeel } from "../src/game/feel.js";
import { bindPad, cleanPadBinds, padFor, PAD_ACTIONS } from "../src/ui/padbinds.js";
import { readingTime } from "../src/ui/reading.js";
import { LEVELS, cloneLevel } from "../src/levels/index.js";
import { TELL } from "../src/game/boss_brains.js";

const DT = 1 / 60;
const river6 = () => cloneLevel(LEVELS[2].sections[5]);
const cat = (o = {}) => ({ x: 0, y: 274, w: 28, h: 30, vx: 0, vy: 0, facing: 1, onGround: true, invulnTimer: 0, ...o });
const boss = (o = {}) => ({ kind: "otter", active: true, x: 740, y: 256, w: 40, h: 48, hp: 6, maxHp: 6, hurtTimer: 0, baseY: 256, ...o });

test("the otter's crates hang clear of the floor and of him, under something solid", () => {
  const level = river6();
  for (const h of hangsOf(level)) {
    assert.ok(level.platforms.some((p) => p.y === h.from && h.x > p.x && h.x < p.x + p.w), `nothing to hang from at ${h.x}`);
    assert.ok(h.y + 26 <= 256, "it hangs into his head");
    assert.ok(h.y + 26 > 304 - 30 - 62, "out of reach of a jump from the ground");
  }
});
test("a yowl brings one down on him and it staggers him, no more than that; missing him does nothing", () => {
  for (const [x, hit] of [[740, true], [400, false]]) {
    const state = { level: river6(), player: cat(), boss: boss({ x }), world: {}, yowls: [{ x: 752, y: 222 }] };
    const events = [];
    for (let i = 0; i < 90; i++) stepHangs(state, DT, events), (state.yowls = []);
    assert.equal(state.boss.stunned > 0 || state.boss.hurtTimer > 0 || Boolean(state.boss.struck), hit);
    assert.ok(!state.boss.passed);
    assert.deepEqual(events.map((e) => e.type), ["hangLoose", "hangHit"]);
  }
});
test("every wind-up still has a length, the odd ones too", () => {
  for (const move of ["hiccup", "taste"]) assert.ok(TELL[move] > 0.5);
});
test("he looks over a drop he can't see the bottom of, and only one with a bottom", () => {
  const floor = { x: 0, y: 304, w: 100, h: 20 };
  const p = cat({ x: 60 });
  assert.ok(overTheEdge(p, [floor, { x: 100, y: 520, w: 400, h: 20 }]).y > 0);
  assert.equal(overTheEdge(p, [floor, { x: 100, y: 330, w: 400, h: 20 }]), null);
  assert.equal(overTheEdge(p, [floor]), null);
});
test("three leaps in rhythm turn him over, and change nothing about the leap", () => {
  const feel = createFeel(LEVELS[0].sections[0]);
  const p = cat({ vx: 180 });
  for (let i = 0; i < 3; i++) {
    feelLand(feel, p, 0.3, null);
    feelJump(feel, p, false);
    assert.equal(p.vx, 180);
  }
  assert.ok(feel.flourish && feel.mood.roll > 0);
});
test("soft things sink under him and come back up", () => {
  const feel = createFeel(LEVELS[0].sections[0]);
  const seat = { look: "chair" };
  const input = { moveX: 0 };
  for (let i = 0; i < 40; i++) stepFeel(feel, cat({ standingPlatform: seat }), input, DT, null);
  assert.equal(sagOf(feel, seat), 4);
  stepFeel(feel, cat({ onGround: false, standingPlatform: null }), input, DT, null);
  assert.equal(sagOf(feel, seat), 0);
});
test("whatever he does with his controller buttons, every action still has one, and no button has two", () => {
  let binds = {};
  for (let i = 0; i < 300; i++) {
    binds = bindPad(binds, PAD_ACTIONS[i % 3].id, [0, 1, 2, 3, 4, 5, 6, 7, 11, 9][(i * 7) % 10]);
    const all = PAD_ACTIONS.map((a) => padFor(binds, a.id));
    for (const [n, list] of all.entries()) assert.ok(list.length, `${PAD_ACTIONS[n].id} has no button`);
    const flat = all.flat();
    assert.equal(new Set(flat).size, flat.length);
    assert.deepEqual(cleanPadBinds(JSON.parse(JSON.stringify(binds))), binds);
  }
  assert.deepEqual(cleanPadBinds({ jump: 9, yowl: "x", dash: 2 }), { dash: 2 });
});
test("words stay up long enough to read twice", () => {
  assert.ok(readingTime("one two three four five six seven eight nine ten eleven twelve") > 7);
  assert.equal(readingTime("Hi.", 4.8), 4.8);
});
test("a knock sends him away from whatever it was", async () => {
  const { awayFrom } = await import("../src/game/entities.js");
  const p = cat({ x: 100, facing: 1 });
  assert.equal(awayFrom(p, { x: 140, w: 28 }), -1);
  assert.equal(awayFrom(p, { x: 60, w: 28 }), 1, "from behind: forwards, not back into it");
  assert.equal(awayFrom(p, { x: 0, w: 400 }), -1, "a whole floor of it: back the way he came");
  assert.equal(awayFrom(p, null), -1);
});
