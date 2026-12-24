import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("WGE-BUG-013: startNewCampaignRun resets journal and bossDefeated", () => {
  const appSource = fs.readFileSync(path.join(ROOT, "app.js"), "utf8");
  const fnMatch = appSource.match(/function startNewCampaignRun\([\s\S]*?\n\}/);
  assert.ok(fnMatch, "startNewCampaignRun should exist in app.js");
  const body = fnMatch[0];
  assert.match(body, /save\.progress\.journal\s*=\s*createEmptyJournal\(\)/, "journal must be reset on new campaign run");
  assert.match(body, /save\.progress\.bossDefeated\s*=\s*false/, "bossDefeated must be reset on new campaign run");
});

test("WGE-BUG-014: fast key-tap (keydown + keyup before poll) is latched for one poll", async () => {
  const winListeners = new Map();
  const docListeners = new Map();
  const prevWin = globalThis.window;
  const prevDoc = globalThis.document;
  globalThis.window = {
    addEventListener: (t, fn) => {
      const list = winListeners.get(t) || [];
      list.push(fn);
      winListeners.set(t, list);
    },
    removeEventListener: (t, fn) => {
      const list = winListeners.get(t) || [];
      winListeners.set(t, list.filter((f) => f !== fn));
    },
  };
  globalThis.document = {
    hidden: false,
    activeElement: null,
    addEventListener: (t, fn) => {
      const list = docListeners.get(t) || [];
      list.push(fn);
      docListeners.set(t, list);
    },
    removeEventListener: (t, fn) => {
      const list = docListeners.get(t) || [];
      docListeners.set(t, list.filter((f) => f !== fn));
    },
  };

  try {
    const { createInputManager } = await import("../src/engine/input.js");
    const mgr = createInputManager(() => ({ keybinds: {}, padbinds: {}, vibration: false }));
    const fire = (type, code) => {
      for (const fn of winListeners.get(type) || []) {
        fn({ code, preventDefault() {} });
      }
    };

    // Fast Space tap between two polls
    fire("keydown", "Space");
    fire("keyup", "Space");
    const p1 = mgr.poll();
    assert.equal(p1.jumpPressed, true, "fast Space tap should register jumpPressed on next poll");
    const p2 = mgr.poll();
    assert.equal(p2.jumpPressed, false, "fast Space tap should not stick past one poll");
    assert.equal(p2.jumpHeld, false, "fast Space tap should not stay held");

    // Fast Escape tap between two polls
    fire("keydown", "Escape");
    fire("keyup", "Escape");
    const p3 = mgr.poll();
    assert.equal(p3.pausePressed, true, "fast Escape tap should register pausePressed on next poll");

    // clearAll clears any pending unpolled taps
    fire("keydown", "Space");
    fire("keyup", "Space");
    mgr.clearAll();
    const p4 = mgr.poll();
    assert.equal(p4.jumpPressed, false, "clearAll must drop pending taps");

    mgr.destroy();
  } finally {
    globalThis.window = prevWin;
    globalThis.document = prevDoc;
  }
});

test("WGE-BUG-015: NOISES.entrance avoids raw sawtooth discontinuity", async () => {
  const foleySource = fs.readFileSync(path.join(ROOT, "src/engine/foley.js"), "utf8");
  const line = foleySource.split("\n").find((l) => l.includes("entrance:"));
  assert.ok(line, "entrance noise should exist in foley.js");
  assert.doesNotMatch(line, /type:\s*"sawtooth"/, "entrance should not use raw sawtooth wave");
});
