/**
 * Unified Keyboard, Radial-Deadzone Gamepad, and >=56px Touch Input Manager.
 * Blur-safe key clearing, haptic vibration support, and edge-triggered actions.
 */

export function applyRadialDeadzone(x, y, deadzone = 0.25) {
  const mag = Math.hypot(x, y);
  if (mag <= deadzone) return { x: 0, y: 0 };
  const scaled = Math.min(1, (mag - deadzone) / (1 - deadzone));
  const nx = (x / mag) * scaled;
  const ny = (y / mag) * scaled;
  return { x: nx, y: ny };
}

export function createInputManager(options = {}) {
  const keys = new Set();
  const touchState = {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    yowl: false,
    dash: false,
  };

  let prevJump = false;
  let prevYowl = false;
  let prevDash = false;
  let prevPause = false;
  let padConnected = false;

  const getSettings = options.getSettings || (() => ({ autoRun: false, vibration: true }));
  const onAnyInput = options.onAnyInput || (() => {});

  function clearAll() {
    keys.clear();
    for (const k of Object.keys(touchState)) {
      touchState[k] = false;
    }
  }

  function onKeyDown(e) {
    const code = e.code;
    if (
      ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code) &&
      document.activeElement === document.body
    ) {
      e.preventDefault();
    }
    keys.add(code);
    onAnyInput();
  }

  function onKeyUp(e) {
    keys.delete(e.code);
  }

  window.addEventListener("keydown", onKeyDown, { passive: false });
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", clearAll);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearAll();
  });

  function bindTouchButton(el, action) {
    if (!el) return;
    const activePointers = new Set();
    const down = (e) => {
      e.preventDefault();
      activePointers.add(e.pointerId);
      touchState[action] = true;
      el.classList.add("is-pressed");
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
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", up);
  }

  function vibrate(ms = 12) {
    const s = getSettings();
    if (s.vibration && typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate(ms);
      } catch {
        // Ignore blocked vibration on desktop/unfocused contexts
      }
    }
  }

  function poll() {
    const s = getSettings();
    let moveX = 0;
    let moveY = 0;

    if (keys.has("ArrowLeft") || keys.has("KeyA") || touchState.left) moveX -= 1;
    if (keys.has("ArrowRight") || keys.has("KeyD") || touchState.right) moveX += 1;
    if (keys.has("ArrowUp") || keys.has("KeyW") || touchState.up) moveY -= 1;
    if (keys.has("ArrowDown") || keys.has("KeyS") || touchState.down) moveY += 1;

    let jumpHeld =
      keys.has("Space") ||
      keys.has("ArrowUp") ||
      keys.has("KeyW") ||
      keys.has("KeyZ") ||
      touchState.jump;
    let yowlHeld = keys.has("KeyX") || keys.has("KeyJ") || keys.has("Enter") || touchState.yowl;
    let dashHeld =
      keys.has("ShiftLeft") || keys.has("ShiftRight") || keys.has("KeyK") || keys.has("KeyC") || touchState.dash;
    let pauseHeld = keys.has("Escape") || keys.has("KeyP");

    padConnected = false;
    const pads = typeof navigator !== "undefined" && navigator.getGamepads ? navigator.getGamepads() : [];
    for (const pad of pads) {
      if (!pad) continue;
      padConnected = true;
      const stick = applyRadialDeadzone(pad.axes[0] || 0, pad.axes[1] || 0, 0.25);
      if (Math.abs(stick.x) > 0.05) moveX = stick.x;
      if (Math.abs(stick.y) > 0.05) moveY = stick.y;
      if (pad.buttons[14]?.pressed) moveX = -1;
      if (pad.buttons[15]?.pressed) moveX = 1;
      if (pad.buttons[12]?.pressed) moveY = -1;
      if (pad.buttons[13]?.pressed) moveY = 1;
      if (pad.buttons[0]?.pressed) jumpHeld = true;
      if (pad.buttons[2]?.pressed || pad.buttons[1]?.pressed) yowlHeld = true;
      if (pad.buttons[5]?.pressed || pad.buttons[7]?.pressed) dashHeld = true;
      if (pad.buttons[9]?.pressed) pauseHeld = true;
      break;
    }

    if (s.autoRun && moveX === 0) {
      moveX = 0.85;
    }

    const state = {
      moveX: Math.max(-1, Math.min(1, moveX)),
      moveY: Math.max(-1, Math.min(1, moveY)),
      crouch: moveY > 0.45,
      jumpHeld,
      jumpPressed: jumpHeld && !prevJump,
      jumpReleased: !jumpHeld && prevJump,
      yowlHeld,
      yowlPressed: yowlHeld && !prevYowl,
      dashPressed: dashHeld && !prevDash,
      pausePressed: pauseHeld && !prevPause,
      padConnected,
    };

    prevJump = jumpHeld;
    prevYowl = yowlHeld;
    prevDash = dashHeld;
    prevPause = pauseHeld;

    return state;
  }

  return {
    poll,
    bindTouchButton,
    vibrate,
    clearAll,
    isPadConnected: () => padConnected,
    destroy() {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearAll);
    },
  };
}
