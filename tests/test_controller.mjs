import test from "node:test";
import assert from "node:assert/strict";
import { createInputManager } from "../src/engine/input.js";

/** A DualShock 4 as the Mac app's window really reports it: 17 buttons, 4 axes, standard order. */
function withPad(run, options = {}) {
  const kept = ["window", "document", "navigator"].map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]);
  const heard = {};
  const pad = { id: "DUALSHOCK 4 Wireless Controller Extended Gamepad", mapping: "standard", connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
  let pads = [pad];
  const put = (k, value) => Object.defineProperty(globalThis, k, { configurable: true, writable: true, value });
  put("window", { matchMedia: () => ({ matches: false }), addEventListener: (n, f) => { heard[n] = f; }, removeEventListener() {} });
  put("document", { activeElement: null, addEventListener() {}, removeEventListener() {} });
  put("navigator", { getGamepads: () => pads });
  let lost = 0;
  const input = createInputManager({ onPadLost: () => lost++, ...options });
  const press = (i, on = true) => { pad.buttons[i] = { pressed: on, value: on ? 1 : 0 }; };
  try {
    run({ input, pad, press, heard, unplug: () => { pads = []; heard.gamepaddisconnected(); }, lost: () => lost });
  } finally {
    for (const [k, d] of kept) d ? Object.defineProperty(globalThis, k, d) : delete globalThis[k];
  }
}

test("Options, Share and the touchpad each pause once", () => withPad(({ input, press, heard }) => {
  for (const i of [9, 8]) {
    press(i);
    assert.equal(input.poll().pausePressed, true);
    assert.equal(input.poll().pausePressed, false);
    press(i, false);
    input.poll();
  }
  heard["westcat-touchpad"]({ detail: true });
  assert.equal(input.poll().pausePressed, true);
  assert.equal(input.poll().pausePressed, false);
  heard["westcat-touchpad"]({ detail: false });
  assert.equal(input.poll().pause, false);
}));

test("flicking the right stick dashes once, that way, and never walks him", () => withPad(({ input, pad }) => {
  pad.axes = [0, 0, -0.9, 0.1];
  const s = input.poll();
  assert.deepEqual([s.dashPressed, s.dashDir, s.moveX], [true, -1, 0]);
  assert.equal(input.poll().dashPressed, false);
  pad.axes = [0, 0, 0.2, 0.95];
  assert.equal(input.poll().dashDir, 0);
}));

test("a stick pushed a little low runs; pulled down it crouches", () => withPad(({ input, pad }) => {
  pad.axes = [0.86, 0.5, 0, 0];
  assert.equal(input.poll().crouch, false);
  pad.axes = [0.65, 0.72, 0, 0];
  assert.equal(input.poll().crouch, true);
  pad.axes = [0.93, 0.05, 0, 0];
  assert.equal(input.poll().moveX, 1);
}));

test("losing the controller while playing with it is reported; losing one lying on the desk is not", () => {
  withPad(({ input, press, unplug, lost }) => { press(0); input.poll(); unplug(); assert.equal(lost(), 1); });
  withPad(({ input, unplug, lost }) => { input.poll(); unplug(); assert.equal(lost(), 0); });
});

test("with Auto-run on he runs by himself, and the menus stay where they are", () => withPad(({ input, press }) => {
  let s = input.poll();
  assert.equal(s.moveX, 0.85);
  assert.equal(s.navX, 0);
  press(14);
  s = input.poll();
  assert.deepEqual([s.moveX, s.navX], [-1, -1]);
}, { getSettings: () => ({ autoRun: true }) }));
