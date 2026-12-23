/**
 * Soft falls: a miss costs a little health and puts Smudge back on solid footing.
 * Volumes are { x, y, w, h, cost }. Reaching 0 HP is still a real failure.
 *
 * The one rule that matters: he is only ever put back somewhere that is still there, still
 * holds him, and is not itself a danger. If the newest place no longer qualifies, the one
 * before it is used, and so on back to the lantern.
 */
import { aabbOverlap, isPlatformSolid } from "../engine/physics.js";

const MOVING_KINDS = new Set(["moving", "drifting", "collapsing", "disappearing"]);
const REMEMBER = 10;
const BODY = { w: 28, h: 30 };

/** Ground that stays where it is, whatever he does next. */
export function isSteady(p) {
  if (!p || p.hidden || p.noFooting || MOVING_KINDS.has(p.kind)) return false;
  if (p.sink || p.roll || p.rollCycle || p.spring || p.glide || p.rise) return false;
  if (p.tarp || p.blown || p.pair || p.brittle || p.partOf || p.carriedBy || p.tidy || p.feather?.aimed) return false;
  if (p.push && !["placed", "done"].includes(p.push.state)) return false;
  return p.kind !== "branch" || p.state === "lodged";
}

/** Could he be set down here and simply stand? */
export function isSound(spot, level, elapsed = null) {
  if (!spot || !Number.isFinite(spot.x) || !Number.isFinite(spot.y)) return false;
  const body = { x: spot.x, y: spot.y, ...BODY };
  if (body.x < 0 || body.x + body.w > level.width || body.y + body.h > level.height + 4) return false;
  const feet = body.y + body.h;
  const mid = body.x + body.w / 2;
  const under = level.platforms.some((p) => isSteady(p) && isPlatformSolid(p) && Math.abs(p.y - feet) <= 4 && mid > p.x && mid < p.x + p.w);
  if (!under) return false;
  if (level.platforms.some((p) => !p.oneWay && isPlatformSolid(p) && aabbOverlap({ ...body, h: BODY.h - 2 }, p))) return false;
  if ([...(level.softFalls || []), ...(level.updrafts || [])].some((v) => aabbOverlap(body, v))) return false;
  // Nor on somebody's beat: a bat that flies through here will be back.
  if ((level.enemies || []).some((e) => Number.isFinite(e.minX) && aabbOverlap(body, { x: e.minX - 8, y: (e.baseY ?? e.y) - 22, w: e.maxX - e.minX + 16, h: e.h + 40 }))) return false;
  // A timed danger counts as a danger, on or off.
  return !(level.hazards || []).some((h) => aabbOverlap({ x: body.x - 6, y: body.y - 2, w: body.w + 12, h: body.h + 2 }, h));
}

/** Call every step. `memo` is { x, y } plus the places before it. */
export function trackFooting(player, memo, level = null) {
  const p = player.standingPlatform;
  if (!player.onGround || !isSteady(p)) return;
  // Well in from the edge, where there is room.
  const inset = Math.min(14, Math.max(0, (p.w - player.w) / 2));
  const spot = { x: Math.max(p.x + inset, Math.min(p.x + p.w - player.w - inset, player.x)), y: p.y - player.h };
  if (level && !isSound(spot, level)) return;
  memo.landed = true;
  const past = (memo.past ||= []);
  const last = past[past.length - 1];
  if (!last || last.y !== spot.y || Math.abs(last.x - spot.x) > 90) {
    past.push(spot);
    if (past.length > REMEMBER) past.shift();
  } else {
    // Same stretch of ground: keep the newest place on it.
    last.x = spot.x;
  }
  memo.x = spot.x;
  memo.y = spot.y;
}

/** The lantern he would go back to. Everything behind it is forgotten only when nothing else is left. */
export function setHome(memo, spot) {
  memo.home = { x: spot.x, y: spot.y };
}

/** The newest place that is still good. `again` means the last one did not hold him: go one further back. */
export function safeFooting(memo, level, again = false) {
  const past = (memo.past ||= []);
  if (again) past.pop();
  while (past.length) {
    const spot = past[past.length - 1];
    if (isSound(spot, level)) return { x: spot.x, y: spot.y };
    past.pop();
  }
  for (const spot of [memo.home, level.spawn, ...(level.checkpoints || [])]) if (spot && isSound(spot, level)) return { x: spot.x, y: spot.y };
  return { x: memo.x, y: memo.y };
}

/** Sets him down, still, with a moment in which nothing can touch him. */
export function putDown(player, spot) {
  Object.assign(player, {
    x: spot.x,
    y: spot.y,
    prevX: spot.x,
    prevY: spot.y,
    vx: 0,
    vy: 0,
    dashTimer: 0,
    slideTimer: 0,
    jumpBuffer: 0,
    coyoteTimer: 0,
    rideTimer: 0,
    rideVx: 0,
    climbing: false,
    springing: false,
    standingPlatform: null,
    invulnTimer: Math.max(1.2, player.invulnTimer || 0),
  });
}

/** Seconds after a fall in which another one is still the same fall. */
export const SAME_FALL = 2.5;

/** Returns the volume that caught the player, or null. Moves the player and takes HP. */
export function applySoftFall(player, volumes, memo, level = null) {
  const hit = (volumes || []).find((v) => aabbOverlap(player, v));
  if (!hit) return null;
  // Falling again without once having stood is the game's mistake, not his: no charge, and further back.
  const again = memo.landed === false;
  // Straight back in, because he was still holding that way: one mistake, so one heart, however long he holds it.
  const same = memo.grace > 0;
  if (level) memo.grace = SAME_FALL;
  if (!again && !same) player.hp = Math.max(0, player.hp - (hit.cost ?? 1));
  const spot = level ? safeFooting(memo, level, again) : { x: memo.x, y: memo.y };
  memo.x = spot.x;
  memo.y = spot.y;
  memo.landed = false;
  putDown(player, spot);
  return hit;
}
