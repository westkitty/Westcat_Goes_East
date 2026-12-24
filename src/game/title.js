/**
 * The title's state: how long it has been up, the glass trembling, and the moment after Start.
 * What it looks like is in title_scene.js.
 */

import { renderTitleScene } from "./title_scene.js";

export function createTitleState() {
  return {
    t: 0,
    rippleTimer: 0,
    lastFocusedId: "",
    transitioning: false,
    transitionT: 0,
    transitionDuration: 0.18,
    onTransitionDone: null,
  };
}

export function triggerGlassRipple(titleState) {
  if (!titleState) return;
  titleState.rippleTimer = 0.65;
}

export function startTitleTransition(titleState, reducedMotion, onDone) {
  if (!titleState || titleState.transitioning) return;
  if (reducedMotion) {
    titleState.transitioning = false;
    if (typeof onDone === "function") onDone();
    return;
  }
  titleState.transitioning = true;
  titleState.transitionT = 0;
  titleState.transitionDuration = 0.85;
  titleState.onTransitionDone = onDone;
}

export function stepTitleState(titleState, dt) {
  if (!titleState) return;
  titleState.t += dt;
  if (titleState.rippleTimer > 0) {
    titleState.rippleTimer = Math.max(0, titleState.rippleTimer - dt);
  }
  if (titleState.transitioning) {
    titleState.transitionT += dt;
    if (titleState.transitionT >= titleState.transitionDuration) {
      titleState.transitioning = false;
      const cb = titleState.onTransitionDone;
      titleState.onTransitionDone = null;
      if (typeof cb === "function") cb();
    }
  }
}

export function renderTitleScreen(ctx, titleState, reducedMotion = false, vw = 640, vh = 360, bundle = null, highContrast = false) {
  if (renderTitleScene(ctx, bundle, titleState, reducedMotion, highContrast, vw, vh)) return;
  // The painting is not here yet.
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, vw, vh);
}
