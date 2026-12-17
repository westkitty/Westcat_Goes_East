import assert from "node:assert/strict";
import test from "node:test";
import { LEVELS } from "../src/levels/index.js";

test("all 5 Duncan BC levels align to 16px pixel grid with fair gaps, checkpoints, and boss", () => {
  assert.equal(LEVELS.length, 5);
  for (const lvl of LEVELS) {
    assert.ok(lvl.width >= 1536, `Level ${lvl.id} width`);
    assert.equal(lvl.height, 360, `Level ${lvl.id} native height`);
    assert.ok(lvl.platforms.length >= 4, `Level ${lvl.id} platforms`);
    assert.ok(lvl.spawn.x >= 0 && lvl.spawn.y < lvl.height, `Level ${lvl.id} spawn`);
    assert.ok(lvl.checkpoints.length >= 1, `Level ${lvl.id} checkpoint`);
    assert.ok(lvl.collectibles.length >= 5, `Level ${lvl.id} collectibles`);

    for (const p of lvl.platforms) {
      assert.equal(p.x % 16, 0, `Level ${lvl.id} platform x=${p.x} not 16px aligned`);
      assert.equal(p.y % 16, 0, `Level ${lvl.id} platform y=${p.y} not 16px aligned`);
      assert.equal(p.w % 16, 0, `Level ${lvl.id} platform w=${p.w} not 16px aligned`);
    }

    if (lvl.id < 5) {
      assert.ok(lvl.goal && lvl.goal.x > lvl.spawn.x, `Level ${lvl.id} goal`);
    } else {
      assert.ok(lvl.boss && lvl.boss.hp >= 15, "Level 5 boss");
    }

    const sorted = [...lvl.platforms].sort((a, b) => a.x - b.x);
    let maxReachX = sorted[0].x + sorted[0].w;
    for (let i = 1; i < sorted.length; i++) {
      const p = sorted[i];
      const gap = p.x - maxReachX;
      assert.ok(gap <= 120, `Level ${lvl.id} gap too wide (${gap}px) before x=${p.x}`);
      maxReachX = Math.max(maxReachX, p.x + p.w);
    }
  }
});
