import assert from "node:assert/strict";
import test from "node:test";
import { LEVELS } from "../src/levels/index.js";

test("all 4 levels have valid bounds, spawns, collectibles, and exits or boss", () => {
  assert.equal(LEVELS.length, 4);
  for (const lvl of LEVELS) {
    assert.ok(lvl.width >= 2400, `Level ${lvl.id} width`);
    assert.ok(lvl.platforms.length >= 4, `Level ${lvl.id} platforms`);
    assert.ok(lvl.spawn.x >= 0 && lvl.spawn.y < lvl.height, `Level ${lvl.id} spawn`);
    assert.ok(lvl.checkpoints.length >= 1, `Level ${lvl.id} checkpoint`);
    assert.ok(lvl.collectibles.length >= 5, `Level ${lvl.id} collectibles`);
    if (lvl.id < 4) {
      assert.ok(lvl.goal && lvl.goal.x > lvl.spawn.x, `Level ${lvl.id} goal`);
    } else {
      assert.ok(lvl.boss && lvl.boss.hp >= 10, "Level 4 boss");
    }

    // Verify no impossible horizontal gap (> 220px) between sequential platforms
    const sorted = [...lvl.platforms].sort((a, b) => a.x - b.x);
    let maxReachX = sorted[0].x + sorted[0].w;
    for (let i = 1; i < sorted.length; i++) {
      const p = sorted[i];
      const gap = p.x - maxReachX;
      assert.ok(gap <= 210, `Level ${lvl.id} gap too wide (${gap}px) before x=${p.x}`);
      maxReachX = Math.max(maxReachX, p.x + p.w);
    }
  }
});
