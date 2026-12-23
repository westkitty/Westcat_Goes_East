import assert from "node:assert/strict";
import test from "node:test";
import {
  attemptFairyRescue,
  collectFairyEncounter,
  createEmptyFairies,
  FAIRY_IDS,
  stepRescueAnimation,
} from "../src/game/fairies.js";
import { CUTAWAY_EVENTS } from "../src/game/cutaways.js";
import { createSaveManager, STORAGE_KEY } from "../src/ui/storage.js";

test("the opening film carries the human's words exactly", () => {
  const film = Object.values(CUTAWAY_EVENTS).find((c) => (c.captions || []).some((l) => l.text.startsWith("Smudge, this isn't")));
  const spoken = film.captions.filter((l) => l.speaker === "Human").map((l) => l.text).join(" ");
  assert.equal(spoken, "Smudge, this isn't really appropriate. We have the shareholders' meeting. This isn't really the time to go on an adventure, even if you're bored.");
});

test("fairy encounters bank all 6 numbered-level encounters without cap, never farm on revisit, and preserve legacy credits", () => {
  let f = createEmptyFairies();
  for (const id of FAIRY_IDS) {
    const first = collectFairyEncounter(f, id);
    assert.equal(first.collected, true);
    f = first.fairies;

    const revisit = collectFairyEncounter(f, id);
    assert.equal(revisit.collected, false);
  }
  assert.equal(f.banked, 6);
  assert.equal(f.foundIds.length, 6);

  const legacyStore = new Map([
    [
      STORAGE_KEY,
      JSON.stringify({
        settings: {},
        progress: {
          unlockedLevel: 3,
          totalCoins: 15,
          fairies: {
            foundIds: ["fairy_duncan_station", "fairy_ccc_plaza"],
            banked: 6,
            spentCount: 1,
          },
        },
      }),
    ],
  ]);
  const mgr = createSaveManager({
    getItem: (k) => (legacyStore.has(k) ? legacyStore.get(k) : null),
    setItem: (k, v) => legacyStore.set(k, v),
  });
  const loaded = mgr.loadSave();
  assert.deepEqual(loaded.progress.fairies, {
    foundIds: ["fairy_duncan_station"],
    legacyIds: ["fairy_ccc_plaza"],
    banked: 6,
    spentCount: 1,
  });
  assert.equal(loaded.progress.unlockedLevel, 3);
});

test("automatic fairy rescue spends once on simultaneous fails, restores 9 HP and safe pos, and skips scripted transitions", () => {
  const save = {
    progress: {
      fairies: { foundIds: ["fairy_duncan_station"], legacyIds: [], banked: 1, spentCount: 0 },
    },
  };
  const state = {
    level: { width: 1152, height: 360, spawn: { x: 48, y: 260 }, platforms: [{ x: 0, y: 298, w: 600, h: 62 }] },
    respawn: { x: 48, y: 260 },
    lastSafePos: { x: 300, y: 268 },
    player: { x: 510, y: 396, w: 28, h: 30, hp: 0, maxHp: 9, vx: 120, vy: 300, invulnTimer: 0 },
    boss: { active: true, defeated: false, state: "swoop", stateTimer: 0.2 },
    bossProjectiles: [{ x: 100, y: 100 }],
    bossLances: [{ x: 200, phase: "strike" }],
    rescueAnim: null,
    scriptedTransition: false,
  };

  // Scripted transition (e.g. Prevost gust) must NEVER spend Fairy
  state.scriptedTransition = true;
  assert.equal(attemptFairyRescue(state, save, null, null), false);
  assert.equal(save.progress.fairies.banked, 1);
  state.scriptedTransition = false;

  // First genuine fail intercepts, spends 1 rescue, and restores full 9 HP
  assert.equal(attemptFairyRescue(state, save, null, null), true);
  assert.equal(save.progress.fairies.banked, 0);
  assert.equal(save.progress.fairies.spentCount, 1);
  assert.equal(state.player.hp, 9);
  assert.equal(state.boss.state, "hover");
  assert.equal(state.boss.defeated, false);
  assert.equal(state.bossProjectiles.length, 0);
  assert.equal(state.bossLances.length, 0);

  // Simultaneous second fail in same tick/animation must not spend twice
  assert.equal(attemptFairyRescue(state, save, null, null), true);
  assert.equal(save.progress.fairies.banked, 0);
  assert.equal(save.progress.fairies.spentCount, 1);

  stepRescueAnimation(state, 1.2);
  assert.equal(state.rescueAnim.active, false);
  assert.equal(state.player.x, 300);
  assert.equal(state.player.y, 268);

  // Zero banked rescues returns false so ordinary checkpoint retry runs
  assert.equal(attemptFairyRescue(state, save, null, null), false);
});
