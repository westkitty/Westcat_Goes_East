import assert from "node:assert/strict";
import test from "node:test";
import { BAY_PRINCIPALS } from "../src/game/epilogue.js";
import { LEVELS } from "../src/levels/index.js";

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

test("all 6 numbered levels + Cowichan Bay epilogue are aligned on 16px grid with fair gaps", () => {
  assert.equal(LEVELS.length, 7);
  const expectedIds = ["office", "downtown", "river", "trees", "trestle", "owl_finale", "epilogue"];
  assert.deepEqual(LEVELS.map((l) => l.levelId), expectedIds);

  for (const lvl of LEVELS) {
    assert.ok(lvl.sections.length >= 1, `Level ${lvl.levelId} must have at least 1 section`);
    lvl.sections.forEach((sec, idx) => {
      assert.equal(sec.index, idx + 1, `Level ${lvl.id} section index`);
      assert.ok(sec.width >= 960, `Level ${lvl.id}-${sec.index} width`);
      assert.equal(sec.height, 360, `Level ${lvl.id}-${sec.index} height`);
      assert.ok(sec.platforms.length >= 1, `Level ${lvl.id}-${sec.index} platforms`);
      assert.ok(sec.spawn.x >= 0 && sec.spawn.y < sec.height, `Level ${lvl.id}-${sec.index} spawn`);
      assert.ok(sec.checkpoints.length >= 1, `Level ${lvl.id}-${sec.index} checkpoint`);

      for (const p of sec.platforms) {
        assert.equal(p.x % 16, 0, `Level ${lvl.id}-${sec.index} platform x=${p.x} not 16px aligned`);
        assert.equal(p.y % 16, 0, `Level ${lvl.id}-${sec.index} platform y=${p.y} not 16px aligned`);
        assert.equal(p.w % 16, 0, `Level ${lvl.id}-${sec.index} platform w=${p.w} not 16px aligned`);
      }

      const spawnSupported = sec.platforms.some(
        (p) => !p.requiresReveal && sec.spawn.x >= p.x && sec.spawn.x <= p.x + p.w && p.y >= sec.spawn.y
      );
      assert.ok(spawnSupported, `Level ${lvl.id}-${sec.index} spawn must sit above a solid platform`);

      assert.ok(sec.goal && sec.goal.x > sec.spawn.x, `Level ${lvl.id}-${sec.index} goal`);
    });
  }

  // Verify L3 Otter, L4 Squirrel, L5 Resonator, L6 3-round Owl, L7 safe Bay
  assert.equal(LEVELS[2].sections[1].boss.kind, "otter");
  assert.equal(LEVELS[3].sections[1].boss.kind, "squirrel");
  assert.ok(LEVELS[4].sections[1].resonator, "L5 East Bluff Ancient Resonator");
  assert.equal(LEVELS[5].sections.length, 3, "L6 Owl Finale must have 3 rounds");
  assert.equal(LEVELS[6].sections[0].enemies.length, 0, "Bay Epilogue must have 0 enemies");
  assert.equal(LEVELS[6].sections[0].hazards.length, 0, "Bay Epilogue must have 0 hazards");
  assert.ok(BAY_PRINCIPALS.length >= 8, "Bay Epilogue must have all principal callbacks");
});

test("privacy, cultural respect (non-interactive totems/memorials), and 6-Fairy uniqueness", () => {
  const counts = { dexter: 0, ember: 0, timbit: 0 };

  for (const lvl of LEVELS) {
    const metaText = JSON.stringify(lvl);
    assert.ok(!/stoneridge/i.test(metaText), `Level ${lvl.id} must not reference private Stoneridge Rd`);
    assert.ok(!/hockey_stick/i.test(metaText), `Level ${lvl.id} must not use removed hockey_stick obstacle`);

    for (const sec of lvl.sections) {
      for (const c of sec.companions || []) {
        if (c.who in counts) counts[c.who] += 1;
      }
      for (const t of sec.totems || []) {
        for (const h of sec.hazards || []) {
          assert.ok(!boxesOverlap(t, h), `Level ${lvl.id}-${sec.index} hazard overlaps totem/memorial`);
        }
        for (const cp of sec.checkpoints || []) {
          assert.ok(!boxesOverlap(t, { x: cp.x, y: cp.y - 16, w: 24, h: 48 }), `Level ${lvl.id}-${sec.index} checkpoint overlaps totem/memorial`);
        }
      }
    }
  }

  assert.ok(counts.dexter >= 3, `Dexter must recur across campaign (found ${counts.dexter})`);
  assert.ok(counts.ember >= 2, `Ember must recur across campaign (found ${counts.ember})`);
  assert.ok(counts.timbit >= 3, `Timbit must recur across campaign (found ${counts.timbit})`);

  // Exactly 6 unique hidden fairy encounters (1 per numbered level 1..6; 0 in Epilogue)
  const fairyIds = new Set();
  for (const lvl of LEVELS) {
    const levelFairies = lvl.sections.filter((s) => Boolean(s.fairy));
    if (lvl.isEpilogue) {
      assert.equal(levelFairies.length, 0, "Epilogue must not grant an extra Fairy charge");
    } else {
      assert.equal(levelFairies.length, 1, `Level ${lvl.id} must have exactly 1 hidden fairy encounter`);
      fairyIds.add(levelFairies[0].fairy.id);
    }
  }
  assert.equal(fairyIds.size, 6);
});
