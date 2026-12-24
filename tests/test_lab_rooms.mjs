import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { stepPlayerPhysics } from "../src/engine/physics.js";
import { createPlayer } from "../src/game/entities.js";
import { getRoom, ROOMS } from "../src/lab/rooms.js";
import { createRoomState, readTrace, stepRoom } from "../src/lab/sim.js";
import { CAST, FLASH_CAMERA, FLASH_SECONDS, flashAt, flashVariant } from "../src/lab/flash.js";
import { BOUGH, createThrow, stepThrow } from "../src/lab/throw_sim.js";
import { BOTS, play } from "./lab_bots.mjs";

const DT = 1 / 60;
const holdRight = () => ({ x: 1 });

for (const { id } of ROOMS) {
  test(`${id}: can be finished, without running out of health`, () => {
    const s = play(id, BOTS[id]);
    assert.ok(s.done, `stopped at ${Math.round(s.player.x)}`);
    assert.equal(s.restarts, 0);
  });
  test(`${id}: holding Right does not finish it`, () => {
    assert.equal(play(id, holdRight, { maxSeconds: 40 }).done, false);
  });
}

test("push and bait cannot be mashed through", () => {
  for (const id of ["push", "bait"]) {
    for (const period of [12, 20, 30, 38, 46, 60, 75]) {
      let i = 0;
      const s = play(id, () => ({ x: 1, jump: i++ % period < period * 0.6 }), { maxSeconds: 60 });
      assert.equal(s.done, false, `${id} fell to a ${period}-frame mash`);
    }
  }
});

test("push: one pencil sets off the whole chain", () => {
  const seen = new Set();
  const s = play("push", BOTS.push, { onStep: (st) => st.events.forEach((e) => seen.add(e.type)) });
  assert.ok(seen.has("knock"));
  assert.equal(s.level.platforms.find((p) => p.id === "plant").push.state, "placed");
});

test("break: every combination of broken limbs can still be finished", () => {
  const ids = ["first", "bridge", "high", "low"];
  for (let combo = 0; combo < 16; combo++) {
    for (const choice of ["high", "low"]) {
      const s = play("break", BOTS.break, {
        setup(st) {
          st.choice = choice;
          ids.forEach((id, k) => {
            const limb = st.level.platforms.find((p) => p.id === id);
            if ((combo >> k) & 1) Object.assign(limb, limb.lodge, { state: "lodged" });
          });
        },
      });
      assert.ok(s.done, `combo ${combo} via ${choice}`);
    }
  }
});

test("wind: the headwind gap beats every double jump; the tailwind gap forgives most", () => {
  const crossings = (from, to, force) => {
    let ok = 0;
    let tries = 0;
    for (let take = from - 30; take <= from - 2; take += 4) {
      for (let second = 6; second <= 50; second += 4) {
        tries++;
        const level = { width: 3000, height: 400, ladders: [], platforms: [{ x: from - 300, y: 200, w: 300, h: 18 }, { x: to, y: 200, w: 300, h: 18 }] };
        const p = createPlayer({ x: from - 200, y: 170 }, { doubleJump: true });
        let air = 0;
        for (let i = 0; i < 260; i++) {
          const jump = p.onGround ? p.x >= take && p.x < from : air === second;
          air = p.onGround ? 0 : air + 1;
          stepPlayerPhysics(p, { moveX: 1, moveY: 0, crouch: false, jumpPressed: jump, jumpReleased: false }, level, DT, { airWind: force });
          if (p.onGround && p.x + p.w > to) { ok++; break; }
          if (p.y > 260) break;
        }
      }
    }
    return ok / tries;
  };
  assert.equal(crossings(820, 1018, -60), 0);
  assert.ok(crossings(280, 440, 60) > 0.8);
  assert.ok(crossings(1240, 1430, 60) > 0.6);
});

test("wind: the sheltered floor has no wind", () => {
  const s = createRoomState(getRoom("wind"));
  Object.assign(s.player, { x: 700, y: 290 });
  stepRoom(s, { moveX: 0, moveY: 0 }, DT);
  assert.equal(s.wind.sheltered, true);
});

test("bait: being hit never breaks the wall; dodging does", () => {
  const statue = play("bait", (s) => ({ x: s.player.x < 440 ? 1 : 0 }), { maxSeconds: 12 });
  assert.ok(statue.player.hp < 9);
  assert.equal(statue.level.platforms.some((w) => w.wall === "tree" && !w.hidden), true);
  const dodger = play("bait", BOTS.bait);
  assert.equal(dodger.level.platforms.some((w) => w.wall === "ridge" && !w.hidden), false);
  assert.equal(dodger.owl.state, "beaten");
});

test("a miss costs one health and returns to solid ground", () => {
  const s = createRoomState(getRoom("ride"));
  Object.assign(s.player, { x: 700, y: 258 });
  for (let i = 0; i < 20; i++) stepRoom(s, { moveX: 0, moveY: 0 }, DT);
  Object.assign(s.player, { x: 780, y: 320, onGround: false });
  stepRoom(s, { moveX: 0, moveY: 0 }, DT);
  assert.equal(s.player.hp, 8);
  assert.ok(s.player.x >= 640 && s.player.x + s.player.w <= 760);
});

test("the coworker flash reads what the player really left", () => {
  for (const choice of ["high", "low"]) {
    const s = play("break", BOTS.break, { setup: (st) => (st.choice = choice) });
    assert.equal(flashVariant(readTrace(s)), choice);
  }
});

test("the coworker flash: under four seconds, always these four, someone on screen throughout", () => {
  assert.ok(FLASH_SECONDS < 4);
  const room = getRoom("break");
  for (const trace of [{ high: true }, { low: true }, { high: true, low: true }, {}]) {
    const start = flashAt(0, trace);
    for (const id of ["high", "low"]) {
      const limb = room.platforms.find((p) => p.id === id);
      const want = trace[id] ? limb.lodge : limb;
      assert.equal(start.limbs[id].x, want.x);
      assert.equal(start.limbs[id].y, want.y);
    }
    for (let t = 0; t <= FLASH_SECONDS; t += DT) {
      const { actors } = flashAt(t, trace);
      assert.deepEqual(actors.map((a) => a.id), CAST);
      const seen = actors.filter((a) => a.x > FLASH_CAMERA.x && a.x < FLASH_CAMERA.x + 640 && a.y > FLASH_CAMERA.y && a.y < FLASH_CAMERA.y + 360);
      assert.ok(seen.length >= 1, `${JSON.stringify(trace)} empty at ${t}`);
    }
  }
});

const REST = { moveX: 0, moveY: 0, jumpPressed: false, jumpHeld: false, jumpReleased: false };

/** Put Smudge on the crown, then run a pad function until the top or the time limit. */
function throwFrom(pad, seconds = 60) {
  const s = createThrow();
  s.player.x = 262;
  s.player.y = BOUGH.y - s.player.h;
  for (let t = 0; t < seconds && s.phase !== "top"; t += DT) {
    stepThrow(s, { ...REST, ...pad(s) }, DT);
    assert.ok(Number.isFinite(s.player.x) && Number.isFinite(s.player.y), "position stays a number");
  }
  return s;
}

test("The Throw: jumping at the tip, or simply waiting there, both reach the top", () => {
  const right = (s) => ({ moveX: s.phase === "climb" || s.phase === "bough" ? 1 : 0 });
  assert.equal(throwFrom(right).phase, "top");
  const jumped = throwFrom((s) => ({ ...right(s), jumpPressed: s.phase === "bough" && s.player.x > 640 }));
  assert.equal(jumped.phase, "top");
});

test("The Throw cannot be failed: steering hard either way still lands on the branch", () => {
  const land = [-1, 1].map((dir) => {
    const s = throwFrom((st) => ({ moveX: st.phase === "fly" ? dir : 1 }));
    assert.equal(s.phase, "top");
    return Math.round(s.player.x - s.flight.x);
  });
  assert.equal(land[0], land[1]);
});

test("The Throw: turning back on the bough returns to the climb", () => {
  let turned = false;
  const s = throwFrom((st) => {
    if (st.phase === "bough" && st.player.x > 420) turned = true;
    return { moveX: turned ? -1 : 1 };
  }, 8);
  assert.ok(turned);
  assert.equal(s.phase, "climb");
});

test("The Throw: the whole tree can be climbed with ordinary jumps", () => {
  const s = createThrow();
  const limbs = s.level.platforms.filter((p) => p.limb);
  let held = 0;
  for (let t = 0; t < 90 && s.phase !== "bough"; t += DT) {
    const p = s.player;
    const mid = p.x + p.w / 2;
    const at = p.onGround ? limbs.indexOf(p.standingPlatform) : s.at ?? -1;
    if (p.onGround) s.at = at;
    const next = limbs[at + 1];
    const goal = next ? next.x + next.w / 2 : 900;
    const near = next ? Math.abs(mid - goal) < next.w / 2 + 60 : false;
    const jump = p.onGround && near && !p.standingPlatform?.spring;
    held = jump ? 0.4 : Math.max(0, held - DT);
    stepThrow(s, { ...REST, moveX: Math.abs(goal - mid) > 6 ? Math.sign(goal - mid) : 0, jumpPressed: jump, jumpHeld: held > 0 }, DT);
    const bounced = s.events.find((e) => e.type === "spring");
    if (bounced) s.at = limbs.indexOf(bounced.platform);
  }
  assert.equal(s.phase, "bough", `stuck at x ${s.player.x.toFixed()} y ${s.player.y.toFixed()}`);
});

test("test rooms stay out of the public game", () => {
  const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  assert.doesNotMatch(read("../index.html") + read("../app.js"), /lab\.html|src\/lab/);
  assert.doesNotMatch(read("../src/lab/lab.js"), /ui\/storage/);
});

test("the coworker flash is drawn on screen, not just simulated", async () => {
  const { drawFlash } = await import("../src/lab/draw.js");
  const drawn = [];
  const ctx = new Proxy({}, {
    get: (o, k) => (k === "drawImage" ? (img) => drawn.push(img) : k in o ? o[k] : () => ({ width: 0 })),
    set: (o, k, v) => ((o[k] = v), true),
  });
  const { loadSheets } = await import("../src/game/sheets.js");
  const { assets } = JSON.parse(readFileSync(new URL("../assets/manifest.json", import.meta.url), "utf8"));
  const ids = Object.keys(assets).filter((id) => /^ss_coworker_\d/.test(id));
  const images = Object.fromEntries(ids.map((id) => [id, id]));
  loadSheets(images, assets);
  drawFlash(ctx, { images }, getRoom("break"), flashAt(1, { high: true }));
  assert.deepEqual([...new Set(drawn.filter((d) => typeof d === "string").map((d) => d.slice(0, 13)))].sort(), ["ss_coworker_1", "ss_coworker_2", "ss_coworker_3", "ss_coworker_4"]);
});
