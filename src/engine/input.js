/**
 * Unified Keyboard, PlayStation Bluetooth (DualSense / DualShock 4) Gamepad,
 * and Auto-Hiding Touch Input Manager.
 * Blur-safe key/touch clearing, dual-rumble haptics, and edge-triggered actions.
 */

import { keysFor } from "../ui/keybinds.js";
import { padFor } from "../ui/padbinds.js";

export function applyRadialDeadzone(x, y, deadzone = 0.25) {
  const mag = Math.hypot(x, y);
  if (mag <= deadzone) return { x: 0, y: 0 };
  const scaled = Math.min(1, (mag - deadzone) / (1 - deadzone));
  const nx = (x / mag) * scaled;
  const ny = (y / mag) * scaled;
  return { x: nx, y: ny };
}

/** "playstation" or "xbox": which pictures belong on the buttons. Anything unfamiliar is laid out like an Xbox pad. */
export function isPlayStationController(pad) {
  const id = String(pad?.id || "").toLowerCase();
  return (
    id.includes("dualsense") ||
    id.includes("dualshock") ||
    id.includes("playstation") ||
    id.includes("wireless controller") ||
    id.includes("054c")
  );
}

/** What each thing feels like in the hands: [wait ms, how long ms, light motor, heavy motor]. */
export const RUMBLES = {
  tap: [[0, 40, 0.35, 0.1]],
  purr: Array.from({ length: 9 }, (_, i) => [i * 120, 70, 0.22, 0.05]),
  heart: [[0, 90, 0.1, 0.6], [190, 110, 0.05, 0.4]],
  thud: [[0, 110, 0.3, 0.7]],
  crash: [[0, 160, 0.7, 1], [170, 260, 0.4, 0.5]],
  roll: Array.from({ length: 10 }, (_, i) => [i * 150, 130, 0.12, 0.3 + (i % 2) * 0.16]),
  swell: [[0, 160, 0.1, 0.15], [160, 160, 0.2, 0.35], [320, 260, 0.45, 0.75]],
  slap: [[0, 90, 1, 1], [100, 420, 0.3, 0.28]],
  spring: [[0, 60, 0.5, 0.1], [70, 60, 0.2, 0]],
  sticky: [[0, 60, 0.3, 0.2], [130, 50, 0.2, 0.15], [240, 40, 0.15, 0.1]],
  enormous: [[0, 500, 1, 1], [500, 500, 0.5, 0.7], [1000, 400, 0.2, 0.35]],
};

export function createInputManager(options = {}) {
  const keys = new Set();
  const tapped = new Set();
  const touchButtons = [];
  const touchState = {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    yowl: false,
    dash: false,
    run: false,
  };

  let prevJump = false;
  let prevYowl = false;
  let prevDash = false;
  let prevPause = false;
  let prevConfirm = false;
  let prevCancel = false;
  let prevHold = false;
  let prevPhoto = false;
  let prevEnter = false;
  let padDown = new Set();
  let sony = false;
  let padConnected = false;
  let activePad = null;
  let touchpad = false; // browsers leave the DualShock 4's big button out; the Mac app passes it on

  const coarseInitial =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(pointer: coarse)").matches;
  let inputMode = coarseInitial ? "touch" : "keyboard";

  const getSettings = options.getSettings || (() => ({ autoRun: false, vibration: true }));
  const onAnyInput = options.onAnyInput || (() => {});
  const onInputModeChange = options.onInputModeChange || (() => {});
  const onPadLost = options.onPadLost || (() => {});

  function setInputMode(next) {
    if (inputMode !== next) {
      inputMode = next;
      onInputModeChange(next);
    }
  }

  function clearAll() {
    keys.clear();
    tapped.clear();
    touchpad = false;
    for (const k of Object.keys(touchState)) {
      touchState[k] = false;
    }
    for (const tb of touchButtons) {
      tb.activePointers.clear();
      tb.el.classList.remove("is-pressed");
      if (tb.el.hasAttribute?.("aria-pressed")) tb.el.setAttribute("aria-pressed", "false");
    }
    // Whatever is still held down has to be let go before it counts again.
    prevJump = prevYowl = prevDash = prevPause = prevConfirm = prevCancel = prevHold = prevPhoto = prevEnter = true;
  }

  function onKeyDown(e) {
    const code = e.code;
    const tag = document.activeElement?.tagName;
    if (
      ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code) &&
      tag !== "INPUT" &&
      tag !== "TEXTAREA"
    ) {
      e.preventDefault();
    }
    keys.add(code);
    tapped.add(code);
    setInputMode("keyboard");
    onAnyInput();
  }

  function onKeyUp(e) {
    keys.delete(e.code);
  }

  function onPointerDownGlobal(e) {
    if (e.pointerType === "touch") {
      setInputMode("touch");
    }
    onAnyInput(); // sound may start from a click as well as a key
  }

  function onGamepadConnected(e) {
    padConnected = true;
    activePad = e.gamepad || null;
    setInputMode("gamepad");
    onAnyInput();
  }

  function onGamepadDisconnected() {
    const pads = typeof navigator !== "undefined" && navigator.getGamepads ? navigator.getGamepads() : [];
    const stillConnected = Array.from(pads || []).some(Boolean);
    padConnected = stillConnected;
    if (!stillConnected) activePad = null;
    // A flat battery or a dropped Bluetooth link in the middle of a jump.
    if (!stillConnected && inputMode === "gamepad") onPadLost();
  }

  function onTouchpad(e) {
    touchpad = Boolean(e.detail);
    if (touchpad) setInputMode("gamepad");
  }

  /** The pointer hides while he plays with a controller; moving the mouse brings it back. */
  function onPointerMove(e) {
    if (e.pointerType === "mouse" && inputMode === "gamepad" && Math.abs(e.movementX) + Math.abs(e.movementY) > 3) setInputMode("keyboard");
  }

  function onVisibilityChange() {
    if (document.hidden) clearAll();
  }

  window.addEventListener("keydown", onKeyDown, { passive: false });
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", clearAll);
  window.addEventListener("pointerdown", onPointerDownGlobal, { passive: true });
  window.addEventListener("click", onAnyInput); // on a phone only the finished tap counts
  window.addEventListener("gamepadconnected", onGamepadConnected);
  window.addEventListener("gamepaddisconnected", onGamepadDisconnected);
  window.addEventListener("westcat-touchpad", onTouchpad);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  document.addEventListener("visibilitychange", onVisibilityChange);

  function bindTouchButton(el, action) {
    if (!el) return;
    const activePointers = new Set();
    touchButtons.push({ el, activePointers });
    const down = (e) => {
      e.preventDefault();
      activePointers.add(e.pointerId);
      touchState[action] = true;
      el.classList.add("is-pressed");
      setInputMode("touch");
      onAnyInput();
      vibrate(8);
    };
    const up = (e) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size === 0) {
        touchState[action] = false;
        el.classList.remove("is-pressed");
      }
    };
    if (action === "run") return bindTouchRun(el, activePointers);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", up);
  }

  /** A thumb can't hold Run and jump as well, so a tap keeps him running till the next one. Holding it works too. */
  function bindTouchRun(el, activePointers) {
    let since = 0;
    let was = false;
    const show = () => {
      el.classList.toggle("is-pressed", touchState.run);
      el.setAttribute("aria-pressed", String(touchState.run));
    };
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      activePointers.add(e.pointerId);
      was = touchState.run;
      since = e.timeStamp;
      touchState.run = true;
      show();
      setInputMode("touch");
      onAnyInput();
      vibrate(8);
    });
    const up = (e) => {
      if (!activePointers.delete(e.pointerId) || activePointers.size) return;
      if (was || e.timeStamp - since > 350) touchState.run = false;
      show();
    };
    for (const kind of ["pointerup", "pointercancel", "pointerleave"]) el.addEventListener(kind, up);
  }

  function vibrate(ms = 12) {
    const s = getSettings();
    if (!s.vibration) return;
    // PlayStation DualSense / DualShock Bluetooth dual-rumble support
    if (activePad?.vibrationActuator && typeof activePad.vibrationActuator.playEffect === "function") {
      try {
        activePad.vibrationActuator.playEffect("dual-rumble", {
          startDelay: 0,
          duration: Math.max(25, Math.min(250, ms * 2)),
          weakMagnitude: 0.35,
          strongMagnitude: ms >= 30 ? 0.55 : 0.2,
        });
      } catch {
        // Ignore unsupported rumble actuator errors
      }
    }
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function" && navigator.userActivation?.hasBeenActive !== false) {
      try {
        navigator.vibrate(ms);
      } catch {
        // Ignore blocked vibration on desktop/unfocused contexts
      }
    }
  }

  /** Something with a shape to it: a list of [wait, how long, light motor, heavy motor]. A phone only knows on and off. */
  let feeling = 0;
  function rumble(name) {
    const s = getSettings();
    const shape = RUMBLES[name];
    if (!s.vibration || !shape) return;
    const mine = ++feeling;
    const motor = activePad?.vibrationActuator;
    if (typeof motor?.playEffect === "function") {
      for (const [wait, long, weak, strong] of shape) setTimeout(() => {
        if (mine !== feeling) return;
        try {
          motor.playEffect("dual-rumble", { startDelay: 0, duration: long, weakMagnitude: weak, strongMagnitude: strong });
        } catch {
          // No motors after all
        }
      }, wait);
    } else if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function" && navigator.userActivation?.hasBeenActive !== false) {
      const list = [];
      shape.forEach(([wait, long, , strong], i) => {
        if (i) list.push(Math.max(1, wait - shape[i - 1][0] - shape[i - 1][1]));
        list.push(Math.max(8, Math.round(long * (0.3 + strong * 0.7))));
      });
      try {
        navigator.vibrate(list);
      } catch {
        // Not here, or not yet
      }
    }
  }

  function poll() {
    const s = getSettings();
    let moveX = 0;
    let moveY = 0;

    const keyDown = (code) => keys.has(code) || tapped.has(code);
    const held = (action) => keysFor(s.keybinds, action).some((code) => keyDown(code));
    if (held("left") || touchState.left) moveX -= 1;
    if (held("right") || touchState.right) moveX += 1;
    if (held("up") || touchState.up) moveY -= 1;
    if (held("down") || touchState.down) moveY += 1;

    let jumpHeld = held("jump") || touchState.jump;
    let yowlHeld = held("yowl") || touchState.yowl;
    let dashHeld = held("dash") || touchState.dash;
    let runHeld = held("run") || touchState.run;
    let pauseHeld = keyDown("Escape") || held("pause") || touchpad;
    let dashDir = 0;
    let stroke = 0; // the right stick, for rubbing a sitting cat
    let confirmHeld = false;
    let cancelHeld = false;
    let holdHeld = false;
    let photoHeld = keyDown("KeyF") && !Object.values(s.keybinds || {}).includes("KeyF");

    let padNew = null;
    padConnected = false;
    activePad = null;
    const pads = typeof navigator !== "undefined" && navigator.getGamepads ? navigator.getGamepads() : [];
    for (const pad of pads || []) {
      if (!pad || pad.connected === false) continue;
      padConnected = true;
      activePad = pad;
      sony = isPlayStationController(pad);

      const stick = applyRadialDeadzone(pad.axes[0] || 0, pad.axes[1] || 0, 0.25);
      const b = pad.buttons || [];
      const pressed = (idx) => Boolean(b[idx]?.pressed || (b[idx]?.value || 0) > 0.35);

      let padActive = Math.abs(stick.x) > 0.05 || Math.abs(stick.y) > 0.05;
      if (Math.abs(stick.x) > 0.05) moveX = Math.max(-1, Math.min(1, stick.x / 0.85)); // a thumb rarely pushes dead level
      if (Math.abs(stick.y) > 0.05) moveY = stick.y;

      // Standard PlayStation Bluetooth mapping (DualSense / DualShock 4):
      // D-Pad: 12=Up, 13=Down, 14=Left, 15=Right
      // Face: 0=Cross(Jump/Confirm), 1=Circle(Yowl/Back), 2=Square(Yowl), 3=Triangle(Dash)
      // Shoulders/Triggers: 4=L1, 5=R1, 5=R1 (Dash), 6=L2, 7=R2 (hold to run)
      // System: 8=Create/Share(Pause and map), 9=Options(Pause), 17=Touchpad click(Pause)
      // Right stick: flick left or right to dash that way
      const flick = pad.axes[2] || 0;
      if (Math.abs(flick) > 0.6 && Math.abs(flick) > Math.abs(pad.axes[3] || 0)) {
        dashHeld = true;
        dashDir = Math.sign(flick);
        padActive = true;
      }
      stroke = Math.abs(pad.axes[2] || 0) + Math.abs(pad.axes[3] || 0) > 0.45 ? (pad.axes[2] || 0) + (pad.axes[3] || 0) : 0;
      if (pressed(14)) { moveX = -1; padActive = true; }
      if (pressed(15)) { moveX = 1; padActive = true; }
      if (pressed(12)) { moveY = -1; padActive = true; }
      if (pressed(13)) { moveY = 1; padActive = true; }
      const now = new Set(b.map((_, i) => i).filter(pressed));
      padNew = [...now].find((i) => !padDown.has(i)) ?? null;
      padDown = now;
      const does = (id) => padFor(s.padbinds, id).some(pressed);
      if (does("jump")) { jumpHeld = true; padActive = true; }
      if (does("yowl")) { yowlHeld = true; padActive = true; }
      if (does("dash")) { dashHeld = true; padActive = true; }
      if (does("run")) { runHeld = true; padActive = true; }
      // In a menu the bottom button always chooses and the right one always goes back.
      if (pressed(0)) { confirmHeld = true; padActive = true; }
      if (pressed(1)) { cancelHeld = true; padActive = true; }
      if (pressed(10)) { photoHeld = true; padActive = true; }
      if (pressed(8)) { holdHeld = true; pauseHeld = true; padActive = true; }
      if (pressed(9) || pressed(17)) { pauseHeld = true; padActive = true; }

      if (padActive) {
        setInputMode("gamepad");
        onAnyInput();
      }
      break;
    }

    const steered = moveX; // running by himself is not somebody leaning on the stick: a menu must not take it for one
    if (s.autoRun && moveX === 0) {
      moveX = 0.85;
    }

    const state = {
      moveX: Math.max(-1, Math.min(1, moveX)),
      moveY: Math.max(-1, Math.min(1, moveY)),
      crouch: moveY > 0.45 && moveY > Math.abs(moveX) * 0.7, // running with the stick a little low is still running
      jumpHeld,
      jumpPressed: jumpHeld && !prevJump,
      jumpReleased: !jumpHeld && prevJump,
      yowlHeld,
      yowlPressed: yowlHeld && !prevYowl,
      dashPressed: dashHeld && !prevDash,
      dashDir,
      runHeld,
      stroke,
      pausePressed: pauseHeld && !prevPause,
      confirmPressed: confirmHeld && !prevConfirm,
      cancelPressed: cancelHeld && !prevCancel,
      holdPressed: holdHeld && !prevHold,
      photoPressed: photoHeld && !prevPhoto,
      enterPressed: keyDown("Enter") && !prevEnter, // whatever else he has Enter doing
      confirm: confirmHeld,
      pause: pauseHeld,
      cancel: cancelHeld,
      padConnected,
      padNew,
      isPlayStation: isPlayStationController(activePad),
      inputMode,
      // In a menu the arrows are always arrows, whatever he has done to the keys for playing.
      navX: steered || (keyDown("ArrowRight") ? 1 : 0) - (keyDown("ArrowLeft") ? 1 : 0),
      navY: moveY || (keyDown("ArrowDown") ? 1 : 0) - (keyDown("ArrowUp") ? 1 : 0),
    };

    prevJump = jumpHeld;
    prevYowl = yowlHeld;
    prevDash = dashHeld;
    prevPause = pauseHeld;
    prevConfirm = confirmHeld;
    prevCancel = cancelHeld;
    prevHold = holdHeld;
    prevPhoto = photoHeld;
    prevEnter = keyDown("Enter");
    tapped.clear();

    return state;
  }

  return {
    poll,
    bindTouchButton,
    vibrate,
    rumble,
    clearAll,
    getInputMode: () => inputMode,
    isPlayStation: () => sony,
    isPadConnected: () => padConnected,
    destroy() {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearAll);
      window.removeEventListener("pointerdown", onPointerDownGlobal);
      window.removeEventListener("click", onAnyInput);
      window.removeEventListener("gamepadconnected", onGamepadConnected);
      window.removeEventListener("gamepaddisconnected", onGamepadDisconnected);
      window.removeEventListener("westcat-touchpad", onTouchpad);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    },
  };
}
