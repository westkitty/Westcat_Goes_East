import assert from "node:assert/strict";
import test from "node:test";
import { SMUDGE_CLIPS } from "../src/game/smudge_sheet.js";
import { POSES } from "../src/game/smudge_poses.js";
import { newMood, smudgeClip } from "../src/game/cast.js";

test("every pose Smudge can be asked for exists on his original sheet", () => {
  const base = { invulnTimer: 0, dashTimer: 0, pounceTimer: 0, climbing: false, wallDir: 0, onGround: true, slideTimer: 0, vx: 0, vy: 0 };
  const states = [
    [{ invulnTimer: 1 }], [{ dashTimer: 1 }], [{ pounceTimer: 1 }], [{ pounceTimer: 1, vy: 100 }], [{ climbing: true }],
    [{ onGround: false, wallDir: 1 }], ...[-400, -200, -60, 0, 100, 250, 480].map((vy) => [{ onGround: false, vy }]),
    [{ onGround: false }, { wallJump: 1 }], [{ slideTimer: 1 }], [{ crouch: true }], [{ crouch: true, vx: 40 }], [{}, { skid: 1 }], [{}, { land: 1 }],
    [{ vx: 60 }], [{ vx: 180 }], ...[1, 3, 5, 6, 9].map((still) => [{}, { still }]),
  ];
  for (const [p, m] of states) {
    const { name, cell = 0 } = smudgeClip({ ...base, ...p }, { crouch: p.crouch }, { ...newMood(), ...m });
    const clip = SMUDGE_CLIPS[name];
    assert.ok(clip, `no clip for ${name}`);
    assert.ok(cell < clip.frames, `${name} has no cell ${cell}`);
  }
  for (const name of ["paw_bat", "idle_groom", "rescued", "push", "sleep", "victory"]) assert.ok(SMUDGE_CLIPS[name]);
  for (const clip of Object.values(SMUDGE_CLIPS)) assert.ok(clip.cells.every((c) => c >= 0 && c < 16 + POSES.length));
});
