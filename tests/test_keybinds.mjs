import assert from "node:assert/strict";
import test from "node:test";
import { ACTIONS, bindKey, canBind, cleanBinds, keysFor } from "../src/ui/keybinds.js";
import { createSaveManager } from "../src/ui/storage.js";

const box = (raw) => {
  const m = new Map(raw === undefined ? [] : [["seed", raw]]);
  return { m, getItem: (k) => m.get(k) ?? m.get("seed") ?? null, setItem: (k, v) => (m.delete("seed"), m.set(k, v)), removeItem: (k) => (m.delete("seed"), m.delete(k)) };
};

test("with nothing chosen, every key is the one it always was", () => {
  for (const a of ACTIONS) assert.deepEqual(keysFor({}, a.id), a.usual);
});

test("a chosen key does one thing, and nothing is ever left without a key", () => {
  const b = bindKey({}, "jump", "KeyK");
  assert.deepEqual(keysFor(b, "jump"), ["KeyK"]);
  assert.ok(!keysFor(b, "dash").includes("KeyK"), "the same key doesn't also dash");
  const c = bindKey(b, "yowl", "KeyK");
  assert.deepEqual(keysFor(c, "jump"), ACTIONS.find((a) => a.id === "jump").usual.filter((k) => k !== "KeyK"), "taking a key back gives jump its usual ones");
  // Pause has a single usual key. Giving it away would leave pause with none, so it is refused.
  assert.equal(bindKey({}, "jump", "KeyP").jump, undefined);
  let all = {};
  for (const [i, a] of ACTIONS.entries()) all = bindKey(all, a.id, `Digit${i}`);
  for (const a of ACTIONS) assert.equal(keysFor(all, a.id).length, 1);
  assert.equal(canBind("Escape"), false);
});

test("a damaged list of keys is tidied, not trusted", () => {
  assert.deepEqual(cleanBinds({ jump: "KeyK", dash: "KeyK", fly: "KeyF", left: 7, right: "<b>", up: "Escape" }), { jump: "KeyK" });
  assert.deepEqual(cleanBinds(["KeyA"]), {});
  assert.deepEqual(cleanBinds(null), {});
});

test("a save that can't be read is only replaced when asked, and is kept", () => {
  const store = box("{ not json");
  const saves = createSaveManager(store);
  const fresh = saves.loadSave();
  assert.equal(saves.getStorageStatus().reason, "corrupt");
  assert.equal(saves.writeSave(fresh).ok, false, "never written over by itself");
  assert.equal(saves.resetCorrupt().ok, true);
  assert.ok([...store.m.values()].includes("{ not json"), "the old bytes are still there");
  assert.equal(saves.writeSave(fresh).ok, true);
  assert.equal(createSaveManager(store).loadSave().settings.touchControls, "auto");
});
