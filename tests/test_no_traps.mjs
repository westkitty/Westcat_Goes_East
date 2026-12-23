/**
 * Nothing in the campaign may trap him or hurt him over and over.
 * Repeated misses everywhere, every lantern, every Fairy rescue, and the space behind every box.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { aabbOverlap } from "../src/engine/physics.js";
import { attemptFairyRescue, stepRescueAnimation } from "../src/game/fairies.js";
import { applySoftFall, isSound, isSteady, safeFooting, trackFooting } from "../src/game/soft_fall.js";
import { LEVELS, abilitiesBefore } from "../src/levels/index.js";
import { solve, start, step } from "./campaign_player.mjs";

const NONE = { moveX: 0, moveY: 0, crouch: false, jumpPressed: false, jumpHeld: false, jumpReleased: false, dashPressed: false };
const SECTIONS = LEVELS.flatMap((l, i) => l.sections.map((sec, j) => ({ sec, i, j, name: `${l.id}-${j + 1} ${sec.name}` })));
const idle = (sim, seconds) => {
  for (let i = 0; i < seconds * 60; i++) step(sim, NONE);
};

/** Everything he could stand on, one spot every so often. */
function* spots(sec, gap = 150) {
  for (const p of sec.platforms) {
    if (p.hidden || p.brittle || p.feather) continue;
    for (let x = p.x + 2; x <= p.x + Math.max(3, p.w - 30); x += gap) {
      const body = { x, y: p.y - 31, w: 28, h: 30 };
      if (x < 0 || x + 28 > sec.width || sec.platforms.some((q) => q !== p && !q.oneWay && !q.hidden && aabbOverlap(body, q))) continue;
      yield { x, y: p.y - 30 };
    }
  }
}

test("four misses in a row, from anywhere, always end standing on sound ground with no charge for a fall that was not his", () => {
  let tried = 0;
  for (const { sec, i, j, name } of SECTIONS) {
    for (const from of spots(sec)) {
      const sim = start(sec, abilitiesBefore(i, j), from);
      sim.world.footing.home = { ...sec.spawn }; // as in the game: the lantern, not wherever this started
      sim.boss = null; // a boss taking its turn is a fair danger, not a trap
      idle(sim, 0.4);
      sim.player.hp = 9;
      let owed = 0;
      for (let n = 0; n < 4; n++) {
        const v = sec.softFalls[(n * 5 + tried) % sec.softFalls.length];
        if (sim.world.footing.landed !== false) owed += 1; // only a fall from somewhere he had stood may cost him
        Object.assign(sim.player, { x: Math.max(0, Math.min(sec.width - 28, v.x + v.w * 0.4)), y: v.y + 4, vy: 300, onGround: false });
        step(sim, NONE);
      }
      const where = `${name} at ${Math.round(from.x)},${Math.round(from.y + 30)}`;
      assert.ok(sim.player.hp >= 9 - owed, `${where}: ${owed} at most, not ${9 - sim.player.hp}`);
      assert.ok(isSound(sim.world.footing, sim.level), `${where}: put back on sound ground`);
      const hp = sim.player.hp;
      idle(sim, 0.5);
      assert.ok(sim.player.onGround, `${where}: he is standing`);
      idle(sim, 2);
      assert.equal(sim.player.hp, hp, `${where}: nothing more happens to him while he sits there`);
      tried += 1;
    }
  }
  assert.ok(tried > 800, `${tried} places tried`);
});

test("every lantern is a safe place to come back to, five times over", () => {
  for (const { sec, i, j, name } of SECTIONS) {
    for (const cp of [sec.spawn, ...sec.checkpoints]) {
      assert.ok(isSound(cp, sec), `${name} ${cp.id || "spawn"}: solid, clear and dry`);
      for (let n = 0; n < 5; n++) {
        const sim = start(sec, abilitiesBefore(i, j), cp);
        idle(sim, 4);
        assert.equal(sim.player.hp, sim.player.maxHp, `${name} ${cp.id || "spawn"}: nothing hurts him there`);
        assert.equal(sim.misses, 0);
        if (n === 0 && !sec.enemies.length && !sec.hazards.length) break; // the same every time
      }
    }
  }
});

test("moving, sinking, breaking and pushed things are never remembered as safe", () => {
  const base = { x: 0, y: 100, w: 200, h: 20 };
  for (const odd of [{ kind: "moving" }, { kind: "drifting" }, { kind: "collapsing" }, { kind: "disappearing" }, { sink: {} }, { rollCycle: {} }, { glide: {} }, { rise: {} }, { spring: 400 }, { tarp: {} }, { blown: {} }, { pair: {} }, { brittle: "x" }, { push: { state: "rest" } }, { carriedBy: "cart" }, { tidy: {} }, { feather: { aimed: true } }, { kind: "branch", state: "cracked" }, { noFooting: true }, { hidden: true }]) {
    assert.equal(isSteady({ ...base, ...odd }), false, JSON.stringify(odd));
  }
  assert.equal(isSteady(base), true);
});

test("when the last place is gone he goes to the one before, and then to the lantern", () => {
  const a = { x: 0, y: 300, w: 200, h: 60 };
  const b = { x: 400, y: 300, w: 200, h: 60 };
  const level = { width: 1000, height: 360, spawn: { x: 20, y: 270 }, platforms: [a, b], softFalls: [{ x: 200, y: 340, w: 200, h: 90 }], hazards: [] };
  const memo = { x: 20, y: 270, home: { x: 20, y: 270 } };
  const cat = (x) => ({ x, y: 270, w: 28, h: 30, hp: 9, onGround: true, standingPlatform: x < 300 ? a : b });
  trackFooting(cat(120), memo, level);
  trackFooting(cat(560), memo, level);
  assert.equal(memo.x, 558, "well in from the edge");
  b.hidden = true;
  assert.equal(safeFooting(memo, level).x, 120);
  a.y = 500;
  b.hidden = false;
  memo.past = [];
  assert.deepEqual(safeFooting({ ...memo, home: { x: 450, y: 270 } }, level), { x: 450, y: 270 });
  b.hidden = false;
  const faller = { ...cat(250), y: 345 };
  memo.landed = false;
  applySoftFall(faller, level.softFalls, memo, level);
  assert.equal(faller.hp, 9, "a second fall without ever landing is not charged");
});

test("holding the wrong way into the same gap costs one heart, not all nine", () => {
  const a = { x: 0, y: 300, w: 200, h: 60 };
  const level = { width: 1000, height: 360, spawn: { x: 20, y: 270 }, platforms: [a], softFalls: [{ x: 200, y: 340, w: 200, h: 90 }], hazards: [] };
  const memo = { x: 20, y: 270, home: { x: 20, y: 270 } };
  const cat = { x: 120, y: 270, w: 28, h: 30, hp: 9, onGround: true, standingPlatform: a };
  for (let n = 0; n < 8; n++) {
    Object.assign(cat, { x: 120, y: 270, onGround: true, standingPlatform: a });
    trackFooting(cat, memo, level);
    Object.assign(cat, { x: 250, y: 345, onGround: false });
    assert.ok(applySoftFall(cat, level.softFalls, memo, level));
    memo.grace -= 0.6;
  }
  assert.equal(cat.hp, 8);
  Object.assign(cat, { x: 120, y: 270, onGround: true, standingPlatform: a });
  trackFooting(cat, memo, level);
  memo.grace = 0;
  Object.assign(cat, { x: 250, y: 345, onGround: false });
  applySoftFall(cat, level.softFalls, memo, level);
  assert.equal(cat.hp, 7, "a new mistake later is a new heart");
});

test("a Fairy sets him down on the same sound ground, wherever he fell", () => {
  for (const { sec, i, j, name } of SECTIONS) {
    for (const from of spots(sec, 900)) {
      const sim = start(sec, abilitiesBefore(i, j), from);
      idle(sim, 0.4);
      const save = { progress: { fairies: { foundIds: [], banked: 2, spentCount: 0 } } };
      const state = { level: sim.level, player: sim.player, world: sim.world, respawn: { ...sec.spawn }, lastSafePos: null, bossProjectiles: [], bossLances: [], boss: null };
      sim.player.hp = 0;
      sim.player.y = sec.height + 40;
      assert.ok(attemptFairyRescue(state, save));
      for (let n = 0; n < 70; n++) stepRescueAnimation(state, 1 / 60);
      assert.ok(isSound({ x: sim.player.x, y: sim.player.y }, sim.level), `${name}: rescued to sound ground`);
      idle(sim, 1.5);
      assert.equal(sim.player.hp, 9, `${name}: and left alone there`);
      assert.equal(save.progress.fairies.banked, 1, "one rescue spent, once");
    }
  }
});

test("random play never leaves him anywhere the exit cannot be reached from", () => {
  for (const { sec, i, j, name } of SECTIONS.filter((s) => s.i < 6)) {
    let r = 4099 + i * 31 + j;
    const rnd = () => (r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    const sim = start(sec, abilitiesBefore(i, j));
    let move = null;
    let left = 0;
    let held = false;
    for (let n = 0; n < 60 * 14 && !sim.done; n++) {
      if (--left < 0) {
        left = 8 + rnd() * 40;
        const a = rnd();
        move = { x: a < 0.6 ? 1 : a < 0.82 ? -1 : 0, y: rnd() < 0.15 ? -1 : 0, jump: rnd() < 0.5, dash: rnd() < 0.2 };
      }
      const jump = move.jump && left > 4;
      step(sim, { ...NONE, moveX: move.x, moveY: move.y, jumpHeld: jump, jumpPressed: jump && !held, jumpReleased: held && !jump, dashPressed: move.dash && left < 5 });
      held = jump;
      sim.player.hp = 9;
      if (sim.dead) break;
    }
    if (sim.done || sim.dead) continue;
    idle(sim, 2.5);
    if (sim.done || sim.dead) continue;
    sim.player.hp = 9;
    const run = solve(sec, { abilities: abilitiesBefore(i, j), sim, budget: 30000 });
    assert.ok(run.done, `${name}: stuck at ${Math.round(sim.player.x)},${Math.round(sim.player.y + 30)}; best ${JSON.stringify(run.best)}`);
  }
});
