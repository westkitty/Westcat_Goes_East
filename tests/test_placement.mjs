import assert from "node:assert/strict";
import test from "node:test";
import { BAY_PRINCIPALS } from "../src/game/epilogue.js";
import { EDGE, FLOAT, footY, placeCast, standX } from "../src/game/placement.js";
import { cloneLevel, LEVELS } from "../src/levels/index.js";
import { createWild } from "../src/game/wildlife.js";

const sections = LEVELS.flatMap((l) => l.sections.map((s) => [`${l.levelId}-${s.index}`, placeCast(cloneLevel(s))]));

test("Dexter and Ember have their feet on a floor, away from its edge", () => {
  let seen = 0;
  for (const [name, s] of sections) for (const c of s.companions) {
    if (!["dexter", "ember", "owl_npc"].includes(c.who)) continue;
    seen++;
    assert.ok(c.floor, `${name} ${c.who} has nothing under it`);
    assert.equal(footY(c), c.floor.y, `${name} ${c.who}`);
    if (c.who === "owl_npc") continue; // he perches; that is the point of him
    const x = standX(c);
    assert.ok(x - c.floor.x >= EDGE && c.floor.x + c.floor.w - x >= EDGE, `${name} ${c.who} stands ${x - c.floor.x} / ${c.floor.x + c.floor.w - x} from the edges`);
  }
  assert.ok(seen >= 8);
});

test("Timbit floats clear of the floor, never on it", () => {
  for (const [name, s] of sections) for (const c of s.companions) {
    if (c.who !== "timbit" || c.stand !== "float") continue;
    assert.ok(c.floor, `${name} timbit`);
    assert.equal(c.floor.y - footY(c), FLOAT);
  }
});

test("nobody stands on top of anybody, inside a wall, or in front of the way out", () => {
  for (const [name, s] of sections) {
    const cs = s.companions;
    for (const a of cs) {
      for (const b of cs) if (a !== b) assert.ok(Math.abs(a.x - b.x) >= 60 || Math.abs(footY(a) - footY(b)) > 60, `${name} ${a.who}/${b.who} overlap`);
      const f = footY(a);
      const inside = s.platforms.find((p) => !p.oneWay && !p.hidden && p !== a.floor && a.x > p.x && a.x < p.x + p.w && f > p.y + 2 && f - 30 < p.y + p.h);
      assert.ok(!inside, `${name} ${a.who} is inside something`);
    }
  }
});

test("everything standing on the ground really is, including the people at the Bay", () => {
  for (const [name, s] of sections) {
    for (const p of s.props) {
      if (p.stand === "air") {
        assert.ok(p.post, `${name} ${p.img} needs a post under it`);
        continue;
      }
      const base = p.y ?? s.ground;
      const under = s.platforms.some((q) => !q.hidden && p.x >= q.x - 8 && p.x <= q.x + q.w + 8 && Math.abs(q.y - base) <= 12);
      const wet = s.water.some((w) => p.x >= w.x - 8 && p.x <= w.x + w.w + 8);
      assert.ok(under || wet, `${name} ${p.img} at ${p.x},${base} stands on nothing`);
    }
    for (const c of s.checkpoints) assert.ok(s.platforms.some((q) => c.x + 8 >= q.x && c.x + 8 <= q.x + q.w && q.y === c.y + 30), `${name} ${c.id}`);
    assert.ok(s.platforms.some((q) => s.goal.x + 8 >= q.x && s.goal.x + 8 <= q.x + q.w && Math.abs(q.y - s.goal.y - s.goal.h) <= 1), `${name} exit stands on nothing`);
  }
  const bay = LEVELS[6].sections[0];
  BAY_PRINCIPALS.forEach((n, i) => {
    assert.equal(n.y + 44, bay.ground);
    assert.ok(n.x > 100 && n.x < bay.goal.x - 60);
    if (i) assert.ok(n.x - BAY_PRINCIPALS[i - 1].x >= 160, "room to talk to each of them");
  });
});

test("no animal stands on nothing", () => {
  const under = (s, x, y) => s.platforms.some((p) => !p.hidden && x >= p.x - 2 && x <= p.x + p.w + 2 && Math.abs(p.y - y) <= 3);
  for (const l of LEVELS) for (const s of l.sections) {
    for (const m of s.marks || []) if (["heron", "pigeons"].includes(m.kind)) assert.ok(under(s, m.x, m.y), `${s.key} ${m.kind} at ${m.x},${m.y}`);
    for (const a of createWild({ ...s, levelId: l.levelId }, 1).list) {
      if (a.high || a.kind === 16) continue; // eagles fly, and the orca has the sea
      if (a.depth === 1) assert.ok(under(s, a.x, a.y), `${s.key} animal at ${a.x}`);
      else assert.equal(a.bank, a.x, `${s.key} brings its own bank`);
    }
  }
});
