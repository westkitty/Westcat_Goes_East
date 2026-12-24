/** Which controller button does what. Pure data and small sums, like the keys. Menus always use the usual ones. */
export const PAD_ACTIONS = [
  { id: "jump", name: "Jump", usual: [0] },
  { id: "yowl", name: "Yowl", usual: [2, 1] },
  { id: "dash", name: "Dash", usual: [3, 5, 4] },
  { id: "run", name: "Run (hold)", usual: [7, 6] },
];
/** The four on the face, the four on the shoulders, and the right stick pressed in. */
const FACES = {
  playstation: { 0: "cross", 1: "circle", 2: "square", 3: "triangle", 4: "L1", 5: "R1", 6: "L2", 7: "R2", 11: "R3" },
  xbox: { 0: "A", 1: "B", 2: "X", 3: "Y", 4: "LB", 5: "RB", 6: "LT", 7: "RT", 11: "RS" },
};
export const padFace = (h, button) => FACES[h]?.[button] || "";
export const canBindPad = (b) => Number.isInteger(b) && b in FACES.xbox;

export function cleanPadBinds(raw) {
  const out = {};
  const used = new Set();
  for (const a of PAD_ACTIONS) {
    const b = raw && typeof raw === "object" ? raw[a.id] : undefined;
    if (!canBindPad(b) || used.has(b)) continue;
    out[a.id] = b;
    used.add(b);
  }
  return out;
}
/** His button if he chose one. Otherwise the usual ones, less any he has given away. */
export function padFor(binds, id) {
  if (binds?.[id] !== undefined) return [binds[id]];
  const taken = new Set(Object.values(binds || {}));
  return PAD_ACTIONS.find((a) => a.id === id).usual.filter((b) => !taken.has(b));
}
/** Gives a button to an action. If that leaves another with nothing, the two swap. */
export function bindPad(binds, id, button) {
  if (!canBindPad(button) || !PAD_ACTIONS.some((a) => a.id === id)) return binds;
  const had = padFor(binds, id)[0];
  const next = Object.fromEntries(Object.entries(binds || {}).filter(([k, b]) => k !== id && b !== button));
  next[id] = button;
  for (const a of PAD_ACTIONS) if (!padFor(next, a.id).length) next[a.id] = had;
  return next;
}
