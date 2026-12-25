/**
 * One wind. Grass, creepers, boughs, flags, bunting and washing all ask here, so a gust goes over the
 * place once and everything bends as it passes. Where the wind can push him it is that same wind;
 * everywhere else it is a light breeze off the sea, the way the rain and the leaves already go.
 * Looks only: nothing here pushes anybody.
 */
import { windAt } from "./gimmicks.js";
import { sceneIdFor } from "./scenery.js";

/** How much of the breeze gets in. Nothing at all indoors. */
const OPEN = {
  office: 0, office_break: 0, office_hall: 0, downtown: 0.65, station: 0.7, river: 0.75, marsh: 0.8, trees: 0.75, canopy: 0.8,
  trestle: 0.85, bluff: 1, spire: 0.9, tzouhalem: 1, prevost: 0.8, estuary: 0.8, bay: 0.9,
};
const SEA = -1; // which way it goes
const PACE = 210; // how fast a gust crosses the ground
const FULL = 85; // a push of this much is as far as things bend

let now = null;
const asked = new Map();
/** Told once a picture where the wind is blowing. Nothing stirs until it has been, or when he has asked for less motion. */
export function setWind(state, camX = 0) {
  asked.clear();
  now = state && !state.settings?.reducedMotion ? { level: state.level, t: state.elapsed, camX, open: OPEN[sceneIdFor(state.level, Boolean(state.revealed))] ?? 0.6 } : null;
}

/** The breeze: gusts a few seconds apart, walking across the world one after another. */
export function breeze(x, t) {
  const u = t - (SEA * x) / PACE;
  const front = Math.max(0, Math.sin(u * 0.9) * 0.6 + Math.sin(u * 0.37 + 1.3) * 0.55);
  return SEA * (0.16 + 0.7 * front * front);
}
/** The wind that pushes, as something bending would feel it: it takes a third of a second to lean, and to let go. */
export function pushing(level, x, t) {
  if (!level.windZones?.some((z) => x >= z.from && x < z.to)) return null;
  let sum = 0;
  for (let i = 0; i < 4; i++) sum += windAt(level, { x, y: -Infinity }, Math.max(0, t - i * 0.09)).force;
  return Math.max(-1.3, Math.min(1.3, sum / 4 / FULL));
}

/** How hard it blows at a place in the world: minus is to the left, 1 is a gale. */
export function gustAt(x) {
  if (!now) return 0;
  const key = Math.round(x / 8);
  let g = asked.get(key);
  if (g === undefined) {
    const at = key * 8;
    // Between two blows there is still the breeze, but only a breath of it: the lull has to look like one.
    const push = pushing(now.level, at, now.t);
    const air = breeze(at, now.t) * now.open;
    g = push === null ? air : Math.abs(push) > 0.02 ? push : air * 0.25;
    asked.set(key, g);
  }
  return g;
}
/** The lean of something loose: the gust, and a flutter that grows with it. `seed` keeps neighbours out of step. */
export function bend(x, seed = x * 0.037) {
  const g = gustAt(x);
  return g && g + Math.sin(now.t * 3.1 + seed) * 0.14 * Math.abs(g) + Math.sin(now.t * 11 + seed * 2.3) * 0.12 * Math.abs(g);
}
/** The same, for whoever only knows where they are in the picture. */
export const bendOn = (screenX, seed) => (now ? bend(screenX + now.camX, seed) : 0);
