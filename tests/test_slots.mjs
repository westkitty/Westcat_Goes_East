/** Three journeys. The one that was always there must never be the one that suffers. */
import assert from "node:assert/strict";
import test from "node:test";
import { createSaveManager, slotKey, STORAGE_KEY } from "../src/ui/storage.js";

const store = () => {
  const m = new Map();
  return { m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
};
const started = (mgr, coins) => {
  const s = mgr.loadSave();
  s.progress.unlockedLevel = 3;
  s.progress.resume = { levelIndex: 2, sectionIndex: 1 };
  s.progress.totalCoins = coins;
  assert.ok(mgr.writeSave(s).ok);
  return s;
};

test("the journey from before there were three is the first one, kept and copied", () => {
  const st = store();
  started(createSaveManager(st), 40);
  const before = st.getItem(STORAGE_KEY);
  const mgr = createSaveManager(st);
  assert.equal(mgr.getSlot(), 1);
  assert.ok(mgr.useSlot(2).ok);
  assert.equal(st.getItem(STORAGE_KEY), before, "looking elsewhere leaves it alone");
  assert.equal(st.getItem(`${STORAGE_KEY}_before_slots`), before);
  started(mgr, 7);
  assert.equal(st.getItem(STORAGE_KEY), before, "and so does playing elsewhere");
  assert.ok(st.getItem(slotKey(2)));
});

test("the game comes back to whichever was last used, and shows all three", () => {
  const st = store();
  const a = createSaveManager(st);
  started(a, 40);
  a.useSlot(3);
  started(a, 9);
  const b = createSaveManager(st);
  assert.equal(b.getSlot(), 3);
  const all = b.peekSlots();
  assert.deepEqual(all.map((s) => [s.n, Boolean(s.empty), Boolean(s.here)]), [[1, false, false], [2, true, false], [3, false, true]]);
  assert.equal(all[0].save.progress.resume.levelIndex, 2);
});

test("one that can't be read is shown as that, and nothing writes over it by looking", () => {
  const st = store();
  const mgr = createSaveManager(st);
  started(mgr, 1);
  st.setItem(slotKey(2), "{not a save");
  assert.equal(mgr.peekSlots()[1].corrupt, true);
  assert.equal(st.getItem(slotKey(2)), "{not a save");
  assert.equal(mgr.getSlot(), 1);
});
