import assert from "node:assert/strict";
import test from "node:test";
import { createSaveManager, DEFAULT_SAVE, STORAGE_KEY } from "../src/ui/storage.js";

function makeMemoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem(k) {
      return store.has(k) ? store.get(k) : null;
    },
    setItem(k, v) {
      store.set(k, String(v));
    },
    raw(k) {
      return store.get(k);
    },
  };
}

test("loadSave preserves legacy v1 save fields without _meta", () => {
  const legacy = {
    settings: { highContrast: true, skin: "moonlight" },
    progress: {
      unlockedLevel: 4,
      totalCoins: 42,
      bossDefeated: false,
      resume: { levelIndex: 3, sectionIndex: 1 },
      abilities: { airDash: true, doubleJump: true },
      levels: { 1: { cleared: true, stars: 3, bestScore: 1200 } },
    },
  };
  const storage = makeMemoryStorage({ [STORAGE_KEY]: JSON.stringify(legacy) });
  const mgr = createSaveManager(storage);
  const loaded = mgr.loadSave();

  assert.equal(loaded.settings.highContrast, true);
  assert.equal(loaded.settings.skin, "moonlight");
  assert.equal(loaded.progress.unlockedLevel, 4);
  assert.equal(loaded.progress.totalCoins, 42);
  assert.equal(loaded.progress.abilities.airDash, true);
  assert.equal(loaded.progress.abilities.doubleJump, true);
  assert.deepEqual(loaded.progress.resume, { levelIndex: 3, sectionIndex: 1 });
  // Legacy saves without journal must NOT retroactively fabricate undocumented visits
  assert.deepEqual(loaded.progress.journal, {
    visitedSections: [],
    completedLegs: [],
    lastLandmark: "",
  });
  assert.equal(mgr.getStorageStatus().ok, true);
});

test("journal updates persist via save manager and never bypass conflict protection", () => {
  const storage = makeMemoryStorage();
  const tabA = createSaveManager(storage);
  const tabB = createSaveManager(storage);

  const saveA = tabA.loadSave();
  saveA.progress.journal.visitedSections.push("1-1");
  saveA.progress.journal.lastLandmark = "Charles Hoey Park & E&N Station";
  assert.equal(tabA.writeSave(saveA).ok, true);

  const saveB = tabB.loadSave();
  assert.deepEqual(saveB.progress.journal.visitedSections, ["1-1"]);
  saveB.progress.journal.completedLegs.push(1);
  assert.equal(tabB.writeSave(saveB).ok, true);

  // Stale Tab A cannot overwrite Tab B's journal progress
  saveA.progress.journal.visitedSections.push("1-2");
  const conflictRes = tabA.writeSave(saveA);
  assert.equal(conflictRes.ok, false);
  assert.equal(conflictRes.reason, "conflict");
  assert.deepEqual(JSON.parse(storage.raw(STORAGE_KEY)).progress.journal.completedLegs, [1]);
});

test("corrupt storage bytes are preserved untouched and subsequent writeSave refuses to overwrite", () => {
  const corruptBytes = "{bad-json: westcat_corrupt_sentinel";
  const storage = makeMemoryStorage({ [STORAGE_KEY]: corruptBytes });
  const mgr = createSaveManager(storage);

  const loaded = mgr.loadSave();
  assert.equal(loaded.progress.unlockedLevel, DEFAULT_SAVE.progress.unlockedLevel);
  assert.equal(mgr.getStorageStatus().reason, "corrupt");

  loaded.progress.totalCoins = 99;
  const writeRes = mgr.writeSave(loaded);
  assert.equal(writeRes.ok, false);
  assert.equal(writeRes.reason, "corrupt");
  assert.equal(storage.raw(STORAGE_KEY), corruptBytes);
});

test("stale tab refuses to overwrite newer save written by a second tab", () => {
  const storage = makeMemoryStorage();
  const tabA = createSaveManager(storage);
  const tabB = createSaveManager(storage);

  const saveA = tabA.loadSave();
  assert.equal(tabA.writeSave(saveA).ok, true);

  const saveB = tabB.loadSave();
  saveB.progress.unlockedLevel = 4;
  saveB.progress.totalCoins = 77;
  assert.equal(tabB.writeSave(saveB).ok, true);
  const tabBBytes = storage.raw(STORAGE_KEY);

  // Tab A still has older rev and tries to write
  saveA.progress.totalCoins = 5;
  const conflictRes = tabA.writeSave(saveA);
  assert.equal(conflictRes.ok, false);
  assert.equal(conflictRes.reason, "conflict");
  assert.equal(storage.raw(STORAGE_KEY), tabBBytes);
});

test("quota/write exception returns truthful failure without throwing", () => {
  const failingStorage = {
    getItem() {
      return null;
    },
    setItem() {
      const err = new Error("QuotaExceededError");
      err.name = "QuotaExceededError";
      throw err;
    },
  };
  const mgr = createSaveManager(failingStorage);
  const save = mgr.loadSave();
  save.progress.totalCoins = 10;
  const res = mgr.writeSave(save);
  assert.equal(res.ok, false);
  assert.equal(res.reason, "quota");
  assert.match(res.message, /Save failed/i);
});
