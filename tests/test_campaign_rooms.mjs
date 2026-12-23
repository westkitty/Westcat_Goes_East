/** Every room is finished by a scripted player that never lands a hit on a boss. */
import assert from "node:assert/strict";
import test from "node:test";
import { bossBites, hitBoss, stepBossPass } from "../src/game/boss_pass.js";
import { isGoalOpen } from "../src/game/goal.js";
import { abilitiesBefore, LAYOUT, LEVELS, resolveContinueTarget } from "../src/levels/index.js";
import { holdRight, solve, start, step } from "./campaign_player.mjs";

const NONE = { moveX: 0, moveY: 0, crouch: false, jumpPressed: false, jumpHeld: false, jumpReleased: false, dashPressed: false };
LEVELS.forEach((level, li) => level.sections.forEach((section, si) => {
  const abilities = abilitiesBefore(li, si);
  for (const cp of section.checkpoints) test(`${cp.id} reaches the way out`, () => {
    const run = solve(section, { abilities, from: { x: cp.x, y: cp.y } });
    assert.ok(run.done, `${level.levelId}-${section.index} from ${cp.id}`);
  });
}));

test("Assist Mode's softer wind never takes a crossing away", () => {
  LEVELS.forEach((level, li) => level.sections.forEach((section, si) => {
    if (!section.windZones?.length) return;
    for (const cp of section.checkpoints) {
      const run = solve(section, { abilities: abilitiesBefore(li, si), from: { x: cp.x, y: cp.y }, assist: true });
      assert.ok(run.done, `${level.levelId}-${section.index} from ${cp.id}`);
    }
  }));
});

test("holding Right is never enough", () => {
  LEVELS.slice(0, 6).forEach((level, li) => level.sections.forEach((section, si) => {
    if (section.quiet || section.boss?.kind === "otter") return;
    assert.ok(!holdRight(section, abilitiesBefore(li, si)).done, `${level.levelId}-${section.index}`);
  }));
});

const bosses = LEVELS.flatMap((l) => l.sections.filter((s) => s.boss).map((s) => [l.levelId, s]));
test("every boss can also be beaten by hitting it, and either way opens the exit", () => {
  assert.equal(bosses.length, 5);
  for (const [name, s] of bosses) {
    const sim = start(s);
    const { boss, world, level } = sim;
    assert.equal(isGoalOpen(level, boss), false, name);
    let hits = 0;
    boss.baseY = boss.y;
    while (!hitBoss(boss, world) && hits < 50) {
      assert.equal(hitBoss(boss, world), false, "a second hit straight away does not count");
      boss.hurtTimer = 0;
      hits++;
    }
    assert.equal(hits + 1, boss.maxHp, name);
    boss.defeated = true;
    assert.equal(isGoalOpen(level, boss), true, name);
    assert.equal(bossBites(boss, world), false, name);
  }
});

test("a beaten otter leaves logs to cross on, and a beaten squirrel's limbs still open the climb", () => {
  for (const [, s] of bosses.filter(([, x]) => x.boss.kind !== "owl")) {
    const sim = start(s);
    sim.boss.defeated = true;
    const events = [];
    stepBossPass(sim.level, sim.world, sim.boss, sim.player, 1 / 60, events);
    if (s.boss.kind === "otter") assert.ok(sim.level.platforms.filter((p) => p.ferry && !p.hidden).length > 10);
    else assert.ok(events.some((e) => e.type === "limb"));
  }
});

test("the otter and the squirrel can be got past, and can be beaten, by somebody actually playing", () => {
  for (const [, s] of bosses.filter(([, x]) => x.boss.kind !== "owl")) {
    for (const fight of [false, true]) {
      const run = solve(s, { abilities: { doubleJump: true, airDash: true }, budget: 40000, fight });
      assert.ok(run.done, `${s.name} ${fight ? "by hitting" : "by passing"}`);
      assert.equal(run.sim.boss.defeated, fight);
    }
  }
});

test("falling off the raft puts him straight back on it", () => {
  const sim = start(bosses.find(([, x]) => x.boss.kind === "otter")[1]);
  const { player, level } = sim;
  const sail = level.platforms.find((p) => p.id === "sail");
  Object.assign(sim.boss, { round: 3, state: "breath", phase: "act", t: 0, plan: ["breath"], baseY: 256 });
  sail.hidden = false;
  Object.assign(player, { x: sail.x + 40, y: sail.y - 30, onGround: true, standingPlatform: sail });
  for (let i = 0; i < 120; i++) step(sim, NONE);
  assert.ok(sail.glide.leg > 0);
  for (let i = 0; i < 90; i++) step(sim, { ...NONE, moveX: -1, jumpPressed: i === 0, jumpHeld: i < 20 });
  for (let i = 0; i < 60 * 14; i++) step(sim, NONE);
  assert.equal(sim.misses, 0);
  assert.ok(player.x > 4180);
});

test("a beaten squirrel or otter section can still be finished", () => {
  for (const [, s] of bosses.filter(([, x]) => x.boss.kind !== "owl")) {
    const beaten = structuredClone(s);
    beaten.boss.defeated = true;
    assert.ok(solve(beaten, { abilities: { doubleJump: true, airDash: true } }).done, s.name);
  }
});

test("standing still never costs anything outside a boss room", () => {
  LEVELS.forEach((level) => level.sections.forEach((section) => {
    if (section.boss) return;
    const sim = start(section);
    for (let i = 0; i < 60 * 20; i++) step(sim, NONE);
    assert.equal(sim.hits + sim.misses, 0, `${level.levelId}-${section.index}`);
  }));
});

test("old saves open at their named lantern, or at the start of their level", () => {
  const at = (levelId, resume, checkpointId, layout) => resolveContinueTarget({ layout, resume, campaign: { levelId, checkpointId } });
  assert.deepEqual(at("downtown", { levelIndex: 1, sectionIndex: 1 }, "cp_duncan_alley"), { levelIndex: 1, sectionIndex: 5, checkpointId: "cp_duncan_alley" });
  assert.deepEqual(at("river", { levelIndex: 2, sectionIndex: 1 }, null), { levelIndex: 2, sectionIndex: 0, checkpointId: null });
  assert.deepEqual(at("owl_finale", { levelIndex: 5, sectionIndex: 2 }, null), { levelIndex: 5, sectionIndex: 2, checkpointId: null });
  assert.deepEqual(at("river", { levelIndex: 2, sectionIndex: 4 }, null, LAYOUT), { levelIndex: 2, sectionIndex: 4, checkpointId: null });
});

test("no room asks for a move the player was never given", () => {
  assert.deepEqual(abilitiesBefore(0, 0), { airDash: false, doubleJump: false });
  assert.equal(abilitiesBefore(2, 0).airDash, true);
  assert.equal(abilitiesBefore(3, 0).doubleJump, true);
});

test("the tired Owl always lands and the way always opens, however fast he runs past", () => {
  const section = LEVELS[5].sections[2];
  const sim = start(section, { doubleJump: true, airDash: true });
  for (let i = 0; i < 60 * 30 && !sim.done; i++) {
    step(sim, { ...NONE, moveX: 1, jumpPressed: sim.player.onGround && i % 40 === 0, jumpHeld: true, dashPressed: i % 30 === 0 });
  }
  assert.ok(sim.done, `stopped at ${Math.round(sim.player.x)}`);
  assert.equal(sim.boss.landed, true);
});
