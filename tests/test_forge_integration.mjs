
import test from "node:test";
import assert from "node:assert/strict";
import { LEVELS } from "../src/levels/index.js";
import { consumeFairy, discoverFairy, fairyMark, normalizeFairy, respawnPlayer } from "../src/game/fairy.js";
import { OFFICE_LINE, OFFICE_LENGTH, POSTCARDS, officeBeat, owlTell, resonatorPhase } from "../src/game/forge-scenes.js";
import { createPlayer, updateBoss } from "../src/game/entities.js";
import { STEP } from "../src/engine/loop.js";
import { aabbOverlap } from "../src/engine/physics.js";

const key = (id, section) => ({ id, sectionIndex: section });

test("exactly one hidden fairy placement per each of five themed levels", () => {
  for (const l of LEVELS) {
    const result = l.sections.map((s) => fairyMark(key(l.id, s.index), normalizeFairy())).filter(Boolean);
    assert.equal(result.length, 1);
    const s = l.sections.find((q) => fairyMark(key(l.id, q.index), normalizeFairy()));
    const mark = result[0];
    assert(mark.x > s.spawn.x + 100, "not given at spawn");
    assert(s.platforms.some((p) => p.x <= mark.x && p.x + p.w >= mark.x + mark.w
      && p.y >= mark.y + mark.h && p.y <= mark.y + mark.h + 7));
    assert(!s.hazards.some((hazard) => aabbOverlap(hazard, mark)));
  }
});
test("single banked rescue survives reload but found markers cannot rearm", () => {
  const saved = normalizeFairy({ found: [0, 1, 1, 6, "2"], charge: true });
  assert.deepEqual(saved, { found: [1], charge: true });
  const l2 = key(2, 2);
  const p2 = fairyMark(l2, saved);
  assert.equal(discoverFairy(l2, p2, saved), false);
  assert.equal(consumeFairy(saved), true);
  assert.equal(consumeFairy(saved), false);
  assert.equal(discoverFairy(l2, p2, saved), true);
  const reloaded = normalizeFairy(JSON.parse(JSON.stringify(saved)));
  assert.equal(reloaded.charge, true);
  assert.equal(consumeFairy(reloaded), true);
  assert.equal(discoverFairy(l2, p2, reloaded), false);
  assert.deepEqual(reloaded.found, [1, 2]);
});
test("fairy immediately restores checkpoint without spending ordinary life; second loss is normal", () => {
  const player = createPlayer({ x: 0, y: 480 }, {});
  player.hp = 0;
  player.vx = 300;
  player.dashTimer = 1;
  const state = { player, lives: 3, level: { spawn: { x: 48, y: 260 } }, respawn: { x: 150, y: 240 } };
  assert.equal(respawnPlayer(state, true, false), true);
  assert.deepEqual({ x: player.x, y: player.y, hp: player.hp, dash: player.dashTimer, lives: state.lives },
    { x: 150, y: 240, hp: 4, dash: 0, lives: 3 });
  assert.equal(respawnPlayer(state, false, false), false);
  assert.equal(state.lives, 2);
});
test("business beat delivers exact human line while Smudge is already walking", () => {
  assert.equal(officeBeat(1.75, false).cue, "Smudge looks bored.");
  assert.equal(officeBeat(3, false).cue, "Smudge walks out.");
  assert.equal(officeBeat(3.90, false).cue, OFFICE_LINE);
  assert.equal(officeBeat(0, true).cue, OFFICE_LINE);
  assert(officeBeat(OFFICE_LENGTH - 0.2, false).x > 640);
  assert.equal(POSTCARDS.length, 5);
});
test("resonator prop follows actual charge and fade times", () => {
  const prop = { activated: false };
  assert.equal(resonatorPhase(prop, 0), "dormant");
  prop.activated = true;
  prop.activatedAt = 3;
  assert.equal(resonatorPhase(prop, 3.14), "charging");
  assert.equal(resonatorPhase(prop, 3.34), "resonating");
  assert.equal(resonatorPhase(prop, 4.46), "spent");
});
test("live owl tracks distinct attack tell and preserves the warned target", () => {
  const b = { ...LEVELS[4].sections[2].boss, active: true };
  const p = createPlayer({ x: 264, y: 250 });
  const arrows = [];
  b.stateTimer = 0;
  updateBoss(b, p, arrows, STEP, 0);
  assert.equal(owlTell(b).shape, "arrow");
  const warnX = b.tellTargetX;
  p.x = 700;
  for (let i = 0; b.state === "telegraph" && i < 100; i++) updateBoss(b,p,arrows,STEP,i*STEP);
  assert.equal(b.state, "swoop");
  assert.equal(b.swoopTargetX, warnX);
  b.hp = 8;
  const lanes = [];
  updateBoss(b,p,arrows,STEP,0);
  assert.equal(owlTell(b).shape, "diamonds");
  const targetX = b.tellTargetX;
  p.x -= 150;
  for (let i = 0; b.state === "telegraph" && i < 100; i++) {
    updateBoss(b,p,arrows,STEP,i*STEP,{ onSpawnLance: x => lanes.push(x) });
  }
  assert.equal(b.state, "volley");
  assert.equal(arrows.length, 3);
  assert.deepEqual(lanes, [targetX]);
  b.cycle = 0; b.hp = 3;
  updateBoss(b,p,arrows,STEP,0);
  assert.equal(owlTell(b).shape, "stripe");
});
