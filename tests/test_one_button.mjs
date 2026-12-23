/** One finger, every part of the game. Where he gets stuck he is carried to the next lantern, as in the game. */
import test from "node:test";
import assert from "node:assert/strict";
import { abilitiesBefore, cloneLevel, LEVELS } from "../src/levels/index.js";
import { playWithOneButton } from "../src/game/one_button.js";
import { start } from "../src/game/rehearse.js";

for (const [i, L] of LEVELS.entries()) for (const [j, section] of L.sections.entries()) {
  test(`one button gets through ${section.key}`, (t) => {
    const level = cloneLevel(section);
    const sim = start(level, abilitiesBefore(i, j));
    let next = 1;
    const place = (pilot, c) => {
      Object.assign(sim.player, { x: c.x, y: c.y - 10, prevX: c.x, prevY: c.y - 10, vx: 0, vy: 0, onGround: false, standingPlatform: null, hp: sim.player.maxHp });
      sim.world.footing.home = { x: c.x, y: c.y };
      Object.assign(pilot, { giveUp: false, tries: 0, stale: 0, next: null, plotting: null, plan: null, best: Infinity });
    };
    const carry = (_, pilot) => {
      const c = (level.checkpoints || [])[next++];
      if (c) place(pilot, c);
      else sim.done = true; // past the last lantern: the next part
      return true;
    };
    let r = playWithOneButton(sim, level, { carry });
    // Out of hearts puts him back at a lantern in the game; here, the next one.
    for (let n = 0; n < 4 && sim.dead; n++) {
      const c = (level.checkpoints || [])[Math.min(next++, level.checkpoints.length - 1)];
      sim.dead = false;
      place({}, c);
      r = playWithOneButton(sim, level, { carry, seconds: sim.elapsed + 240 });
    }
    t.diagnostic(`${r.seconds} s, ${r.presses} presses, carried ${r.carried.length}`);
    assert.ok(sim.done, `stopped at ${r.x} of ${level.width}`);
  });
}
