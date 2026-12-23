import test from "node:test";
import assert from "node:assert/strict";
import { createGameLoop } from "../src/engine/loop.js";

function rig(shouldResume) {
  let onVis;
  let raf;
  globalThis.window = { requestAnimationFrame: (f) => ((raf = f), 1), cancelAnimationFrame() {} };
  globalThis.document = { hidden: false, addEventListener: (_, f) => (onVis = f), removeEventListener() {} };
  let steps = 0;
  const loop = createGameLoop({ onUpdate: () => steps++, onRender() {}, shouldResume });
  loop.start();
  const hide = (h) => ((document.hidden = h), onVis());
  return { loop, hide, frames: (n, t0) => { for (let i = 0; i < n; i++) raf(t0 + i * 17); }, steps: () => steps };
}

test("leaving the tab and coming back carries on, so Start still starts", () => {
  const r = rig(() => true);
  r.hide(true);
  assert.equal(r.loop.isPaused(), true);
  r.hide(false);
  assert.equal(r.loop.isPaused(), false);
  r.frames(10, 1000);
  assert.ok(r.steps() > 5);
});

test("coming back to play waits at the pause menu, and a pause the player chose stays", () => {
  const waiting = rig(() => false);
  waiting.hide(true);
  waiting.hide(false);
  assert.equal(waiting.loop.isPaused(), true);
  const chosen = rig(() => true);
  chosen.loop.setPaused(true);
  chosen.hide(true);
  chosen.hide(false);
  assert.equal(chosen.loop.isPaused(), true);
});
