/**
 * Smooth side-scrolling camera for 640x360 native pixel-art viewport
 * with integer snapping and reduced-motion-safe screen shake.
 */

export function createCamera(viewW, viewH, worldW, worldH) {
  return {
    x: 0,
    y: 0,
    viewW,
    viewH,
    worldW,
    worldH,
    lookAheadX: 0,
    shakeTime: 0,
    shakeMag: 0,
  };
}

export function triggerShake(camera, mag = 4, duration = 0.16, reducedMotion = false) {
  if (reducedMotion) return;
  camera.shakeMag = Math.max(camera.shakeMag, mag);
  camera.shakeTime = Math.max(camera.shakeTime, duration);
}

export function updateCamera(camera, target, dt) {
  const desiredLook = (target.facing || 1) * 52;
  camera.lookAheadX += (desiredLook - camera.lookAheadX) * Math.min(1, dt * 4.5);

  const desiredX = target.x + target.w * 0.5 + camera.lookAheadX - camera.viewW * 0.42;
  const desiredY = target.y + target.h * 0.5 - camera.viewH * 0.60;

  const maxX = Math.max(0, camera.worldW - camera.viewW);
  const maxY = Math.max(0, camera.worldH - camera.viewH);

  camera.x += (Math.max(0, Math.min(maxX, desiredX)) - camera.x) * Math.min(1, dt * 8.5);
  camera.y += (Math.max(0, Math.min(maxY, desiredY)) - camera.y) * Math.min(1, dt * 6.5);

  if (camera.shakeTime > 0) {
    camera.shakeTime = Math.max(0, camera.shakeTime - dt);
    if (camera.shakeTime === 0) camera.shakeMag = 0;
  }
}

export function getCameraOffset(camera) {
  if (camera.shakeTime <= 0 || camera.shakeMag <= 0) {
    return { x: Math.round(camera.x), y: Math.round(camera.y) };
  }
  const ox = (Math.random() * 2 - 1) * camera.shakeMag;
  const oy = (Math.random() * 2 - 1) * camera.shakeMag;
  return { x: Math.round(camera.x + ox), y: Math.round(camera.y + oy) };
}
