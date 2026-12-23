/**
 * Soft falls: a miss costs a little health and puts Smudge back on the last solid
 * footing. Volumes are { x, y, w, h, cost }. Reaching 0 HP is still a real failure.
 */
import { aabbOverlap } from "../engine/physics.js";

const MOVING_KINDS = new Set(["moving", "drifting", "collapsing", "disappearing"]);

export function isSteady(p) {
  if (!p || p.hidden || p.sink || p.roll || p.rollCycle || p.spring || p.glide || p.rise || p.noFooting || MOVING_KINDS.has(p.kind)) return false;
  return p.kind !== "branch" || p.state === "lodged";
}

/** Call every step. memo is { x, y }. */
export function trackFooting(player, memo) {
  const p = player.standingPlatform;
  if (!player.onGround || !isSteady(p)) return;
  memo.x = Math.max(p.x + 4, Math.min(p.x + p.w - player.w - 4, player.x));
  memo.y = p.y - player.h;
}

/** Returns the volume that caught the player, or null. Moves the player and takes HP. */
export function applySoftFall(player, volumes, memo) {
  const hit = (volumes || []).find((v) => aabbOverlap(player, v));
  if (!hit) return null;
  player.hp = Math.max(0, player.hp - (hit.cost ?? 1));
  Object.assign(player, {
    x: memo.x,
    y: memo.y,
    prevX: memo.x,
    prevY: memo.y,
    vx: 0,
    vy: 0,
    dashTimer: 0,
    slideTimer: 0,
    jumpBuffer: 0,
    standingPlatform: null,
    invulnTimer: 0.7,
  });
  return hit;
}
