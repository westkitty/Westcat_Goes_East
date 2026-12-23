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

test("a beaten otter still leaves the raft free, and a beaten squirrel's limbs still open the climb", () => {
  const find = (l, id) => l.platforms.find((p) => p.id === id);
  for (const [, s] of bosses.filter(([, x]) => x.boss.kind !== "owl")) {
    const sim = start(s);
    sim.boss.defeated = true;
    const events = [];
    if (s.boss.kind === "otter") {
      const sail = find(sim.level, s.boss.sail);
      Object.assign(sim.player, { x: sail.x + 30, y: sail.y - 30, onGround: true, standingPlatform: sail });
    }
    stepBossPass(sim.level, sim.world, sim.boss, sim.player, [], 1 / 60, events);
    assert.ok(events.some((e) => e.type === "sail" || e.type === "limb"));
  }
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
