/**
 * Side-scrolling camera for the 640x360 pixel view.
 * - Looks further ahead the faster you go, and doesn't lurch on a quick turn
 * - Holds its height through ordinary jumps; settles when you land
 * - Interpolated between steps so motion stays smooth on fast displays
 * - Smooth, decaying shake (off with reduced motion)
 */

export function createCamera(viewW, viewH, worldW, worldH) {
  return {
    x: 0,
    y: 0,
    prevX: 0,
    prevY: 0,
    viewW,
    viewH,
    worldW,
    worldH,
    lookAheadX: 0,
    turnTimer: 0,
    anchorY: null,
    shakeTime: 0,
    shakeLength: 0,
    shakeMag: 0,
    clock: 0,
    settling: 0,
  };
}

export function triggerShake(camera, mag = 4, duration = 0.16, reducedMotion = false) {
  if (reducedMotion) return;
  camera.shakeMag = Math.max(camera.shakeMag, mag);
  if (duration > camera.shakeTime) camera.shakeTime = camera.shakeLength = duration;
}

/**
 * Follows the way a hand on a tripod does: it gathers speed and gives it up again, and never starts or stops dead.
 * `lag` is how far behind it sits, in seconds. Following something at a steady speed looks the same as before.
 */
function follow(camera, axis, goal, lag, dt) {
  const w = 2 / lag;
  const k = 1 / (1 + w * dt + 0.48 * (w * dt) ** 2 + 0.235 * (w * dt) ** 3);
  const speed = `v${axis}`;
  const gap = camera[axis] - goal;
  const push = ((camera[speed] || 0) + w * gap) * dt;
  camera[speed] = ((camera[speed] || 0) - w * push) * k;
  camera[axis] = goal + (gap + push) * k;
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function goalFor(camera, target) {
  const midY = target.y + target.h * 0.5;
  if (camera.anchorY === null || target.onGround || target.climbing) camera.anchorY = midY;
  // In the air the height holds until Smudge nears the edge of the picture.
  const above = camera.viewH * 0.3;
  const below = camera.viewH * 0.14;
  if (midY < camera.anchorY - above) camera.anchorY = midY + above;
  if (midY > camera.anchorY + below) camera.anchorY = midY - below;
  return {
    x: clamp(target.x + target.w * 0.5 + camera.lookAheadX + (camera.hintX || 0) - camera.viewW * 0.42, 0, Math.max(0, camera.worldW - camera.viewW)),
    y: clamp(camera.anchorY + (camera.hintY || 0) - camera.viewH * 0.6, 0, Math.min(camera.maxY ?? Infinity, Math.max(0, camera.worldH - camera.viewH))),
  };
}

/** `hint` is something worth a glance, as an offset: the picture drifts that way and comes back. */
export function updateCamera(camera, target, dt, hint = null) {
  const ease = Math.min(1, dt * (hint ? 1.6 : 4));
  camera.hintX = (camera.hintX || 0) + ((hint?.x || 0) - (camera.hintX || 0)) * ease;
  camera.hintY = (camera.hintY || 0) + ((hint?.y || 0) - (camera.hintY || 0)) * ease;
  camera.prevX = camera.x;
  camera.prevY = camera.y;
  camera.clock += dt;

  const want = Math.sign(target.facing || 1);
  const has = Math.sign(camera.lookAheadX) || want;
  camera.turnTimer = want === has ? 0 : camera.turnTimer + dt;
  if (want === has || camera.turnTimer > 0.18) {
    const look = want * 34 + clamp((target.vx || 0) * 0.2, -70, 70);
    follow(camera, "lookAheadX", look, 0.3, dt);
  } else camera.vlookAheadX = 0;

  const goal = goalFor(camera, target);
  if (camera.settling > 0) {
    // The moment he sets off, or gets near the side, the picture is his again.
    const on = target.x + (target.w || 0) / 2 - camera.x;
    const busy = Math.abs(target.vx || 0) > 40 || target.onGround === false;
    camera.settling = on < 64 || on > camera.viewW - 120 ? 0 : Math.max(0, camera.settling - dt * (busy ? 4 : 0.75));
  }
  follow(camera, "x", goal.x, 0.12 + 0.6 * (camera.settling || 0), dt);
  const falling = !target.onGround && (target.vy || 0) > 260;
  follow(camera, "y", goal.y, falling ? 0.09 : 0.18, dt);

  if (camera.shakeTime > 0) {
    camera.shakeTime = Math.max(0, camera.shakeTime - dt);
    if (camera.shakeTime === 0) camera.shakeMag = 0;
  }
}

/**
 * Backing away and coming in again, with a start and a stop to it. `state.view` is 1 for the ordinary picture.
 */
export function easeView(state, wide, dt) {
  const v = (state.viewing ??= { x: state.view || 1, vx: 0 });
  follow(v, "x", wide, 0.62, dt);
  if (wide === 1 && Math.abs(v.x - 1) < 0.004 && Math.abs(v.vx) < 0.05) v.x = 1, (v.vx = 0);
  state.view = Math.max(1, v.x);
}

/**
 * Places where the camera backs away: { from, full, hold, to, most, below }. It widens
 * between `from` and `full`, stays, and comes back between `hold` and `to`.
 */
export const SWELL = 4.4;
export function wantedView(level, player) {
  // The Resonator: one slow breath out and back in.
  if (level.swellT < SWELL) return 1 + 0.55 * Math.sin((level.swellT / SWELL) * Math.PI);
  for (const v of level.pullBacks || []) {
    if (player.x < v.from || player.x > v.to || (v.above && player.y > v.above)) continue;
    const u = Math.min(1, (player.x - v.from) / (v.full - v.from), (v.to - player.x) / Math.max(1, v.to - v.hold));
    const s = u * u * (3 - 2 * u);
    return 1 + (v.most - 1) * s;
  }
  return 1;
}

export const looksUp = (level) => level.swellT < SWELL + 2 || Boolean(level.pullBacks?.some((v) => v.up));

/** The wide picture's corner: he stays where he was on screen, unless that shows past the edge of the world. */
export function wideCorner(cam, player, level, z, viewW = 640, viewH = 360) {
  const px = player.x + player.w / 2;
  const py = player.y + player.h;
  const x = clamp(px - (px - cam.x) * z, 0, Math.max(0, level.width - viewW * z));
  // On flat land there is nothing to see under the ground: all of it goes to the sky.
  if (looksUp(level)) return { x: Math.round(x), y: Math.round(cam.y + viewH * (1 - z)) };
  const deep = level.pullBacks?.some((v) => v.deep);
  const top = py - (py - cam.y) * (deep ? 1 + (z - 1) * 0.45 : z);
  return { x: Math.round(x), y: Math.round(deep ? top : clamp(top, 0, Math.max(0, level.height - viewH * z))) };
}

/** Start a room already framed, instead of swooping in from the corner. */
export function snapCamera(camera, target) {
  camera.lookAheadX = (target.facing || 1) * 34;
  camera.anchorY = null;
  camera.vx = camera.vy = camera.vlookAheadX = 0;
  const goal = goalFor(camera, target);
  camera.x = camera.prevX = goal.x;
  camera.y = camera.prevY = goal.y;
  camera.settling = 0;
}

/** The same, a little further on, and drifting back to him: what is coming, and then where he is. */
export function driftIn(camera, target, far = 58) {
  snapCamera(camera, target);
  const room = target.x + (target.w || 0) / 2 - camera.x - 84; // he is never out at the edge of it
  const x = clamp(camera.x + (target.facing || 1) * Math.min(far, Math.max(0, room)), 0, Math.max(0, camera.worldW - camera.viewW));
  if (Math.abs(x - camera.x) < 6) return;
  camera.x = camera.prevX = x;
  camera.settling = 1;
}

export function getCameraOffset(camera, alpha = 1) {
  let x = camera.prevX + (camera.x - camera.prevX) * alpha;
  let y = camera.prevY + (camera.y - camera.prevY) * alpha;
  if (camera.shakeTime > 0 && camera.shakeMag > 0) {
    const left = camera.shakeTime / (camera.shakeLength || camera.shakeTime);
    const size = camera.shakeMag * left * left * (camera.steady ?? 1);
    x += Math.sin(camera.clock * 71) * size;
    y += Math.cos(camera.clock * 89) * size;
  }
  // `fx` is where it really is between two pixels: he is placed by that, so he doesn't jiggle against the picture.
  return { x: Math.round(x), y: Math.round(y), fx: x, fy: y };
}
/** Just short of a drop he can't see the bottom of, a look over the edge. */
export function overTheEdge(player, platforms, viewDown = 120) {
  if (!player.onGround || Math.abs(player.vx) > 130) return null;
  const feet = player.y + player.h;
  const mid = player.x + player.w / 2;
  const under = (x) => platforms.reduce((best, p) => (!p.hidden && x > p.x && x < p.x + p.w && p.y >= feet - 6 && p.y < best ? p.y : best), Infinity);
  const down = under(mid + player.facing * 44) - feet;
  return down > viewDown && down < 460 ? { x: player.facing * 26, y: Math.min(76, down - viewDown + 30) } : null;
}
