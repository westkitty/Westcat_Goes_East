import assert from "node:assert/strict";
import test from "node:test";
import { SMUDGE_CLIPS } from "../src/game/smudge_sheet.js";
import { POSES } from "../src/game/smudge_poses.js";
import { between } from "../src/game/smudge_between.js";
import { HEADS_AT, newMood, smudgeClip } from "../src/game/cast.js";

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

test("his run and walk have a picture in between every painted one, and his feet keep the same time", () => {
  const { run, walk } = SMUDGE_CLIPS;
  assert.deepEqual(run.cells.filter((c) => c < 16), [0, 1, 2, 3, 4, 5, 6, 7]);
  for (const clip of [run, walk]) clip.cells.forEach((c, i) => assert.ok(c < 16 !== clip.cells[(i + 1) % clip.frames] < 16, "painted, made, painted, made"));
  assert.ok(Math.abs(run.frames / run.fps - 8 / 14) < 1e-9);
  assert.ok(Math.abs(walk.frames / walk.fps - 4 / 7) < 1e-9);
});

test("a leap goes through every picture once, in order, from push to reach", () => {
  const p = { invulnTimer: 0, dashTimer: 0, pounceTimer: 0, climbing: false, wallDir: 0, onGround: false, slideTimer: 0, vx: 0 };
  const seen = [];
  for (let vy = -380; vy < 500; vy += 5) {
    const { name, cell } = smudgeClip({ ...p, vy }, {}, newMood());
    const at = SMUDGE_CLIPS[name].cells[cell];
    if (seen.at(-1) !== at) seen.push(at);
  }
  assert.equal(seen.length, 8);
  assert.equal(new Set(seen).size, 8);
});

test("every pose knows where his head is, so a hat is never left behind", () => {
  assert.equal(HEADS_AT.length, 16 + POSES.length);
  for (const [x, y] of HEADS_AT) assert.ok(x > 30 && x < 62 && y > 6 && y < 54);
});

test("a bent picture is one piece, stands on the same line and invents no colours", () => {
  // A stand-in cat: a body on four legs, two colours.
  const d = new Uint8ClampedArray(64 * 64 * 4);
  const box = (x0, y0, x1, y1, c) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) d.set(c, (y * 64 + x) * 4); };
  box(16, 38, 60, 54, [240, 224, 196, 255]);
  for (const x of [12, 27, 45, 54]) box(x, 50, x + 6, 63, [90, 60, 50, 255]);
  const out = between(d, 0, 1, 0.5);
  const colours = new Set();
  let low = 0;
  for (let i = 0; i < out.length; i += 4) if (out[i + 3]) colours.add(out.slice(i, i + 4).join()), low = Math.floor(i / 256);
  assert.ok(colours.size <= 2);
  assert.ok(low >= 60 && low <= 63);
});
