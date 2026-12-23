/**
 * Where everybody stands. Heights always come from the floor under them, so moving a
 * platform can never leave someone hanging in the air.
 *   ground: feet on the surface      float: feet FLOAT above it
 *   hang:   from something above     air:   wherever the level says
 */
export const FLOAT = 36;
export const EDGE = 24;
export const STANDS = { dexter: "ground", ember: "ground", timbit: "float", owl_npc: "ground", fairy: "float" };

const steady = (p) => !p.hidden && !p.needs && !p.requiresReveal && !p.push && !p.spring && !p.feather && !p.rise;

/** The surface nearest below a point, or null. */
export function surfaceUnder(level, x, y) {
  let best = null;
  for (const p of level.platforms) {
    if (!steady(p) || x < p.x || x > p.x + p.w || p.y < y - 8) continue;
    if (!best || p.y < best.y) best = p;
  }
  return best;
}

export function placeCast(level) {
  for (const c of level.companions || []) {
    c.stand ??= STANDS[c.who] || "ground";
    c.floor = c.on ? level.platforms.find((p) => p.id === c.on) : surfaceUnder(level, c.x, c.y);
    if (c.on && c.floor) c.x = c.floor.x + (c.seat ?? c.floor.w / 2);
    c.offsetX = c.floor ? c.x - c.floor.x : 0;
  }
  // A clock in the air needs a post to be on.
  for (const p of level.props || []) if (p.stand === "air") p.post = surfaceUnder(level, p.x, p.y)?.y;
  return level;
}

export function footY(c) {
  if (c.stand === "air" || c.stand === "hang" || !c.floor) return c.y;
  return c.floor.y - (c.hop || 0) - (c.stand === "float" ? FLOAT : 0);
}

/** Follows a floor that drives, drifts or sinks away underneath. */
export const standX = (c) => (c.floor && c.stand === "ground" ? c.floor.x + c.offsetX : c.x);
