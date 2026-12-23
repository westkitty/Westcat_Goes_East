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
  };
}

export function triggerShake(camera, mag = 4, duration = 0.16, reducedMotion = false) {
  if (reducedMotion) return;
  camera.shakeMag = Math.max(camera.shakeMag, mag);
  if (duration > camera.shakeTime) camera.shakeTime = camera.shakeLength = duration;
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
    x: clamp(target.x + target.w * 0.5 + camera.lookAheadX - camera.viewW * 0.42, 0, Math.max(0, camera.worldW - camera.viewW)),
    y: clamp(camera.anchorY - camera.viewH * 0.6, 0, Math.max(0, camera.worldH - camera.viewH)),
  };
}

export function updateCamera(camera, target, dt) {
  camera.prevX = camera.x;
  camera.prevY = camera.y;
  camera.clock += dt;

  const want = Math.sign(target.facing || 1);
  const has = Math.sign(camera.lookAheadX) || want;
  camera.turnTimer = want === has ? 0 : camera.turnTimer + dt;
  if (want === has || camera.turnTimer > 0.18) {
    const look = want * 34 + clamp((target.vx || 0) * 0.2, -70, 70);
    camera.lookAheadX += (look - camera.lookAheadX) * Math.min(1, dt * 3.2);
  }

  const goal = goalFor(camera, target);
  camera.x += (goal.x - camera.x) * Math.min(1, dt * 8.5);
  const falling = !target.onGround && (target.vy || 0) > 260;
  camera.y += (goal.y - camera.y) * Math.min(1, dt * (falling ? 11 : 5.5));

  if (camera.shakeTime > 0) {
    camera.shakeTime = Math.max(0, camera.shakeTime - dt);
    if (camera.shakeTime === 0) camera.shakeMag = 0;
  }
}

/** Start a room already framed, instead of swooping in from the corner. */
export function snapCamera(camera, target) {
  camera.lookAheadX = (target.facing || 1) * 34;
  camera.anchorY = null;
  const goal = goalFor(camera, target);
  camera.x = camera.prevX = goal.x;
  camera.y = camera.prevY = goal.y;
}

export function getCameraOffset(camera, alpha = 1) {
  let x = camera.prevX + (camera.x - camera.prevX) * alpha;
  let y = camera.prevY + (camera.y - camera.prevY) * alpha;
  if (camera.shakeTime > 0 && camera.shakeMag > 0) {
    const left = camera.shakeTime / (camera.shakeLength || camera.shakeTime);
    const size = camera.shakeMag * left * left;
    x += Math.sin(camera.clock * 71) * size;
    y += Math.cos(camera.clock * 89) * size;
  }
  return { x: Math.round(x), y: Math.round(y) };
}
