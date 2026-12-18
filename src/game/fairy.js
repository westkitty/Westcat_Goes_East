
import { aabbOverlap } from "../engine/physics.js";

const MARKS = Object.freeze({
  1: { section: 1, x: 290, y: 231 },
  2: { section: 2, x: 602, y: 150 },
  3: { section: 1, x: 458, y: 181 },
  4: { section: 1, x: 446, y: 100 },
  5: { section: 2, x: 708, y: 181 },
});

export function normalizeFairy(raw) {
  const found = Array.from(new Set((Array.isArray(raw?.found) ? raw.found : [])
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= 5)));
  return { found, charge: raw?.charge === true && found.length > 0 };
}

export function fairyMark(level, fairy) {
  const p = MARKS[level.id];
  if (!p || level.sectionIndex !== p.section || fairy.found.includes(level.id)) return null;
  return { x: p.x, y: p.y, w: 22, h: 24 };
}

export function discoverFairy(level, player, fairy) {
  const mark = fairyMark(level, fairy);
  if (!mark || fairy.charge || !aabbOverlap(player, mark)) return false;
  fairy.found.push(level.id);
  fairy.charge = true;
  return true;
}

// The one-shot entitlement is consumed before state is restored and can be
// used across sections and levels. Atlas art is presentation, not authority.
export function consumeFairy(fairy) {
  if (!fairy.charge) return false;
  fairy.charge = false;
  return true;
}

export function respawnPlayer(state, rescued, assistMode) {
  const { player, level } = state;
  if (!rescued) {
    state.lives -= 1;
    if (state.lives <= 0) {
      state.lives = assistMode ? 5 : 3;
      state.respawn = { ...level.spawn };
    }
  }
  const { x, y } = state.respawn;
  Object.assign(player, {
    x, y, prevX: x, prevY: y,
    vx: 0, vy: 0, hp: player.maxHp, invulnTimer: 1.4,
    climbing: false, onGround: false, standingPlatform: null, dashTimer: 0,
    coyoteTimer: 0, jumpBuffer: 0, slideTimer: 0, wallDir: 0, shieldTimer: 0,
  });
  return rescued;
}
