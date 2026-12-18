import assert from "node:assert/strict";
import test from "node:test";
import { LEVELS } from "../src/levels/index.js";

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

test("all 5 Duncan BC levels have 3 connected sections (15 total) on 16px grid with fair gaps", () => {
  assert.equal(LEVELS.length, 5);
  const expectedRoles = ["Establish", "Transform", "Pay off"];

  for (const lvl of LEVELS) {
    assert.equal(lvl.sections.length, 3, `Level ${lvl.id} must have 3 sections`);
    lvl.sections.forEach((sec, idx) => {
      assert.equal(sec.index, idx + 1, `Level ${lvl.id} section index`);
      assert.equal(sec.role, expectedRoles[idx], `Level ${lvl.id}-${sec.index} role`);
      assert.ok(sec.width >= 1024, `Level ${lvl.id}-${sec.index} width`);
      assert.equal(sec.height, 360, `Level ${lvl.id}-${sec.index} height`);
      assert.ok(sec.platforms.length >= 3, `Level ${lvl.id}-${sec.index} platforms`);
      assert.ok(sec.spawn.x >= 0 && sec.spawn.y < sec.height, `Level ${lvl.id}-${sec.index} spawn`);
      assert.ok(sec.checkpoints.length >= 1, `Level ${lvl.id}-${sec.index} checkpoint`);

      for (const p of sec.platforms) {
        assert.equal(p.x % 16, 0, `Level ${lvl.id}-${sec.index} platform x=${p.x} not 16px aligned`);
        assert.equal(p.y % 16, 0, `Level ${lvl.id}-${sec.index} platform y=${p.y} not 16px aligned`);
        assert.equal(p.w % 16, 0, `Level ${lvl.id}-${sec.index} platform w=${p.w} not 16px aligned`);
      }

      // Verify spawn and checkpoints sit above a solid static platform
      const spawnSupported = sec.platforms.some(
        (p) => !p.requiresReveal && sec.spawn.x >= p.x && sec.spawn.x <= p.x + p.w && p.y >= sec.spawn.y
      );
      assert.ok(spawnSupported, `Level ${lvl.id}-${sec.index} spawn must sit above a solid platform`);

      for (const cp of sec.checkpoints) {
        const cpSupported = sec.platforms.some(
          (p) => !p.requiresReveal && cp.x >= p.x && cp.x + cp.w <= p.x + p.w && p.y >= cp.y
        );
        assert.ok(cpSupported, `Level ${lvl.id}-${sec.index} checkpoint at x=${cp.x} must sit on a solid platform`);
      }

      if (lvl.id === 5 && sec.index === 3) {
        assert.ok(sec.boss && sec.boss.hp >= 15, "Level 5-3 boss");
      } else {
        assert.ok(sec.goal && sec.goal.x > sec.spawn.x, `Level ${lvl.id}-${sec.index} goal`);
      }

      if (lvl.id === 4 && sec.index === 3) {
        assert.ok(sec.resonator, "Level 4-3 Ancient Resonator");
        assert.ok(sec.platforms.some((p) => p.requiresReveal), "Level 4-3 reveal bridges");
      }

      const sorted = [...sec.platforms].sort((a, b) => a.x - b.x);
      let maxReachX = sorted[0].x + sorted[0].w;
      for (let i = 1; i < sorted.length; i++) {
        const p = sorted[i];
        const gap = p.x - maxReachX;
        assert.ok(gap <= 120, `Level ${lvl.id}-${sec.index} gap too wide (${gap}px) before x=${p.x}`);
        maxReachX = Math.max(maxReachX, p.x + p.w);
      }
    });
  }
});

test("privacy, cultural respect (non-interactive totems/memorials), and companion recurrence", () => {
  const counts = { dexter: 0, ember: 0, timbit: 0 };

  for (const lvl of LEVELS) {
    const metaText = JSON.stringify(lvl);
    assert.ok(!/stoneridge/i.test(metaText), `Level ${lvl.id} must not reference private Stoneridge Rd`);
    assert.ok(!/hockey_stick/i.test(metaText), `Level ${lvl.id} must not use removed hockey_stick obstacle`);

    for (const sec of lvl.sections) {
      for (const c of sec.companions || []) {
        if (c.who in counts) counts[c.who] += 1;
      }

      // Enforce strict non-interactive clearance around totems and memorials
      for (const lm of sec.landmarks || []) {
        if (lm.kind !== "totem_marker" && lm.kind !== "cenotaph_silhouette") continue;
        const lmBox = { x: lm.x - 8, y: lm.y, w: 36, h: 64 };

        for (const h of sec.hazards || []) {
          assert.ok(!boxesOverlap(lmBox, h), `Level ${lvl.id}-${sec.index} hazard overlaps ${lm.kind}`);
        }
        for (const e of sec.enemies || []) {
          const patrolBox = { x: e.minX ?? e.x, y: e.y, w: (e.maxX ?? e.x + e.w) - (e.minX ?? e.x), h: e.h };
          assert.ok(!boxesOverlap(lmBox, patrolBox), `Level ${lvl.id}-${sec.index} enemy patrol overlaps ${lm.kind}`);
        }
        for (const col of sec.collectibles || []) {
          assert.ok(!boxesOverlap(lmBox, col), `Level ${lvl.id}-${sec.index} collectible overlaps ${lm.kind}`);
        }
        for (const cp of sec.checkpoints || []) {
          assert.ok(!boxesOverlap(lmBox, cp), `Level ${lvl.id}-${sec.index} checkpoint overlaps ${lm.kind}`);
        }
        if (sec.resonator) {
          assert.ok(!boxesOverlap(lmBox, sec.resonator), `Level ${lvl.id}-${sec.index} resonator overlaps ${lm.kind}`);
        }
      }
    }
  }

  assert.ok(counts.dexter >= 3, `Dexter must recur across campaign (found ${counts.dexter})`);
  assert.ok(counts.ember >= 3, `Ember must recur across campaign (found ${counts.ember})`);
  assert.ok(counts.timbit >= 3, `Timbit must recur across campaign (found ${counts.timbit})`);

  // Exactly 5 unique hidden fairy encounters (1 per themed level) with non-interactive landmark clearance
  const fairyIds = new Set();
  for (const lvl of LEVELS) {
    const levelFairies = lvl.sections.filter((s) => Boolean(s.fairy));
    assert.equal(levelFairies.length, 1, `Level ${lvl.id} must have exactly 1 hidden fairy encounter`);
    const sec = levelFairies[0];
    assert.ok(!fairyIds.has(sec.fairy.id), `Duplicate fairy ID ${sec.fairy.id}`);
    fairyIds.add(sec.fairy.id);
    for (const lm of sec.landmarks || []) {
      if (lm.kind !== "totem_marker" && lm.kind !== "cenotaph_silhouette") continue;
      const lmBox = { x: lm.x - 8, y: lm.y, w: 36, h: 64 };
      assert.ok(!boxesOverlap(lmBox, { x: sec.fairy.x - 12, y: sec.fairy.y - 24, w: 24, h: 24 }));
    }
  }
  assert.equal(fairyIds.size, 5);
});
