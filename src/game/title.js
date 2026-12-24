/**
 * Bespoke Modern Pixel-Art Title Screen (640x360):
 * - Low boardroom composition matching Flow2/start.mp4 frame 1:
 *   warm mahogany table, cool blue-grey window with city silhouettes,
 *   BUSINESS BUSINESS INC. chart board, 4 waiting employees,
 *   cream seal-point Smudge in center chair, SMUDGE nameplate, 4 upright water glasses.
 * - Custom chunky stepped pixel wordmark "WEST CAT GOES EAST" against the window,
 *   with the crossbar of EAST extended into an eastbound arrow.
 * - Subtle idle life: hovering pen, lifting page edge, creeping glass reflection,
 *   Smudge glancing at the upright glass (never tipping on idle).
 * - Start/Continue focus triggers a single glass ripple and paw cursor.
 * - Activation clears lettering and aligns to frame 1 in ~180ms (instant in reducedMotion).
 */

import { renderSparkTitleLayers } from "./spark_layers.js";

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
  titleState.transitionDuration = 0.5;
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

function drawSteppedWordmark(ctx, vw, alpha) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  // Stepped pixel backdrop banner behind window lettering
  const bx = 136;
  const by = 22;
  const bw = 368;
  const bh = 48;
  ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
  ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(bx, by, bw, 3);
  ctx.fillRect(bx, by + bh - 3, bw, 3);

  // Chunky pixel-stepped title text
  ctx.fillStyle = "#fef08a";
  ctx.font = "900 22px 'Courier New', monospace";
  ctx.textAlign = "center";
  ctx.fillText("WEST CAT GOES EAST", vw * 0.5 - 6, by + 31);

  // Extended eastbound arrow from the crossbar of EAST
  const ax = vw * 0.5 + 128;
  const ay = by + 23;
  ctx.fillStyle = "#fef08a";
  ctx.fillRect(ax, ay, 24, 4);
  ctx.fillRect(ax + 18, ay - 4, 4, 12);
  ctx.fillRect(ax + 22, ay - 2, 4, 8);
  ctx.fillRect(ax + 26, ay, 4, 4);

  ctx.restore();
}

export function renderTitleScreen(ctx, titleState, reducedMotion = false, vw = 640, vh = 360, bundle = null, highContrast = false) {
  if (renderSparkTitleLayers(ctx, bundle, titleState, reducedMotion, highContrast, vw, vh)) {
    return;
  }
  // The painting is not here yet. An empty room, and the name of the thing.
  ctx.fillStyle = "#1c1626";
  ctx.fillRect(0, 0, vw, vh);
  const trans = titleState?.transitioning ? Math.min(1, titleState.transitionT / titleState.transitionDuration) : 0;
  drawSteppedWordmark(ctx, vw, 1 - trans);
}
