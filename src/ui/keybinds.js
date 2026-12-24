/** Which keys do what, and how to say so out loud. Pure data and small sums; no DOM. */

export const ACTIONS = [
  { id: "left", name: "Left", usual: ["ArrowLeft", "KeyA"] },
  { id: "right", name: "Right", usual: ["ArrowRight", "KeyD"] },
  { id: "up", name: "Climb, look up", usual: ["ArrowUp", "KeyW"] },
  { id: "down", name: "Crouch, climb down", usual: ["ArrowDown", "KeyS"] },
  { id: "jump", name: "Jump", usual: ["Space", "ArrowUp", "KeyW", "KeyZ"] },
  { id: "yowl", name: "Yowl", usual: ["KeyX", "KeyJ", "Enter"] },
  { id: "dash", name: "Dash", usual: ["ShiftLeft", "ShiftRight", "KeyK", "KeyC"] },
  { id: "run", name: "Run (hold)", usual: ["KeyV", "KeyL"] },
  { id: "pause", name: "Pause", usual: ["KeyP"] },
];
const IDS = new Set(ACTIONS.map((a) => a.id));
/** These always mean what they mean, so nobody can lock themselves out of the menu. */
const RESERVED = new Set(["Escape", "Tab", "MetaLeft", "MetaRight", "F5", "F11", "F12"]);
export const canBind = (code) => typeof code === "string" && /^[A-Za-z0-9]{1,24}$/.test(code) && !RESERVED.has(code);

/** Whatever an old or damaged save says, only real keys for real actions, each key once. */
export function cleanBinds(raw) {
  const out = {};
  const used = new Set();
  for (const [id, code] of Object.entries(raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {})) {
    if (!IDS.has(id) || !canBind(code) || used.has(code)) continue;
    out[id] = code;
    used.add(code);
  }
  return out;
}

/** His key if he chose one. Otherwise the usual ones, less any he has given to something else. */
export function keysFor(binds, id) {
  if (binds?.[id]) return [binds[id]];
  const taken = new Set(Object.values(binds || {}));
  return ACTIONS.find((a) => a.id === id).usual.filter((c) => !taken.has(c));
}

/** Gives a key to an action. Anything else that had been given that key goes back to its usual ones. */
export function bindKey(binds, id, code) {
  if (!IDS.has(id) || !canBind(code)) return binds;
  const next = Object.fromEntries(Object.entries(binds || {}).filter(([k, c]) => k !== id && c !== code));
  next[id] = code;
  // Never leave anything with no key at all.
  for (const a of ACTIONS) if (!keysFor(next, a.id).length) return binds;
  return next;
}

const NAMES = { ArrowLeft: "←", ArrowRight: "→", ArrowUp: "↑", ArrowDown: "↓", ShiftLeft: "Shift", ShiftRight: "Right Shift", ControlLeft: "Ctrl", ControlRight: "Right Ctrl", AltLeft: "Alt", AltRight: "Right Alt" };
export const keyName = (code) => NAMES[code] || code.replace(/^Key|^Digit/, "").replace(/^Numpad/, "Pad ");
