import assert from "node:assert/strict";
import test from "node:test";
import { LEVELS } from "../src/levels/index.js";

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
