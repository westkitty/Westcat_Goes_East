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

function drawEmployee(ctx, x, y, suit, hair, skin, glasses, watchCheck, crossedArms) {
  // Chair back
  ctx.fillStyle = "#3f2e24";
  ctx.fillRect(x - 24, y - 42, 48, 56);
  // Torso
  ctx.fillStyle = suit;
  ctx.fillRect(x - 22, y - 16, 44, 44);
  ctx.fillStyle = "#f1f5f9";
  ctx.fillRect(x - 7, y - 16, 14, 24);
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(x - 2, y - 14, 4, 20);
  // Head
  ctx.fillStyle = skin;
  ctx.fillRect(x - 13, y - 50, 26, 30);
  ctx.fillStyle = hair;
  ctx.fillRect(x - 14, y - 54, 28, 10);
  if (glasses) {
    ctx.fillStyle = "#111827";
    ctx.fillRect(x - 10, y - 40, 8, 6);
    ctx.fillRect(x + 2, y - 40, 8, 6);
    ctx.fillRect(x - 2, y - 38, 4, 2);
    ctx.fillStyle = hair;
    ctx.fillRect(x - 10, y - 28, 20, 8); // Beard
  } else {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(x - 7, y - 39, 3, 3);
    ctx.fillRect(x + 4, y - 39, 3, 3);
  }
  if (watchCheck) {
    ctx.fillStyle = suit;
    ctx.fillRect(x + 12, y - 4, 22, 9);
    ctx.fillStyle = skin;
    ctx.fillRect(x + 32, y - 6, 8, 7);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(x + 30, y - 6, 3, 7);
  } else if (crossedArms) {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(x - 20, y - 2, 40, 12);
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
  const t = reducedMotion ? 0 : titleState?.t || 0;
  const trans = titleState?.transitioning ? Math.min(1, titleState.transitionT / titleState.transitionDuration) : 0;

  // 1. Warm beige boardroom walls
  ctx.fillStyle = "#cbb08c";
  ctx.fillRect(0, 0, vw, vh);
  ctx.fillStyle = "#b59670";
  ctx.fillRect(0, 0, 120, vh);
  ctx.fillRect(520, 0, 120, vh);

  // 2. BUSINESS BUSINESS INC. chart board on left wall
  ctx.fillStyle = "#6b4c35";
  ctx.fillRect(14, 42, 92, 96);
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(19, 47, 82, 86);
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 7px monospace";
  ctx.textAlign = "left";
  ctx.fillText("BUSINESS BUSINESS", 23, 58);
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(26, 86, 8, 22);
  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(38, 76, 8, 32);
  ctx.fillStyle = "#22c55e";
  ctx.fillRect(50, 82, 8, 26);
  ctx.fillStyle = "#3b82f6";
  ctx.fillRect(72, 82, 18, 18);

  // 3. Cool blue-grey window with soft cityscape silhouettes
  ctx.fillStyle = "#4b382a";
  ctx.fillRect(128, 16, 384, 174);
  ctx.fillStyle = "#9dc0cf";
  ctx.fillRect(134, 22, 372, 162);
  // City silhouettes
  ctx.fillStyle = "#7a9aab";
  const bldgs = [
    [146, 92, 34, 92],
    [186, 68, 42, 116],
    [234, 102, 30, 82],
    [272, 78, 38, 106],
    [340, 88, 34, 96],
    [382, 62, 46, 122],
    [436, 94, 38, 90],
  ];
  for (const [bx, by, bw, bh] of bldgs) {
    ctx.fillRect(bx, by, bw, bh);
  }
  // Window mullions
  ctx.fillStyle = "#5c4636";
  ctx.fillRect(254, 22, 4, 162);
  ctx.fillRect(382, 22, 4, 162);

  // 4. Waiting employees (matching start.mp4 frame 1)
  drawEmployee(ctx, 84, 188, "#9c8364", "#cbd5e1", "#eab676", false, false, false);  // Elder tan suit
  drawEmployee(ctx, 184, 168, "#262a34", "#4a2e1b", "#eab676", true, true, false);    // Bearded glasses watching wrist
  drawEmployee(ctx, 456, 168, "#262a34", "#1e293b", "#7c4a2d", false, false, false); // Blazer woman
  drawEmployee(ctx, 556, 188, "#3b4252", "#1e293b", "#eab676", false, false, true);  // Vest crossed arms

  // 5. Center chair & Smudge (cream seal-point cat, glancing at glass, never tipping)
  ctx.fillStyle = "#543828";
  ctx.fillRect(280, 104, 80, 90);
  ctx.fillStyle = "#3c261a";
  ctx.fillRect(286, 110, 68, 78);

  // Smudge body & head
  ctx.fillStyle = "#e8d6bc";
  ctx.fillRect(302, 152, 36, 40);
  ctx.fillStyle = "#3c2920";
  ctx.fillRect(300, 120, 10, 14); // Left ear
  ctx.fillRect(330, 120, 10, 14); // Right ear
  ctx.fillStyle = "#e8d6bc";
  ctx.fillRect(298, 130, 44, 30);
  ctx.fillStyle = "#3c2920";
  ctx.fillRect(306, 136, 28, 18); // Dark seal-point mask

  // Smudge glances toward the glass on idle
  const glance = !reducedMotion && Math.sin(t * 1.4) > 0.65 ? 2 : 0;
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(310, 140, 7, 7);
  ctx.fillRect(324, 140, 7, 7);
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(312 + glance, 142, 3, 4);
  ctx.fillRect(326 + glance, 142, 3, 4);

  // 6. Warm mahogany boardroom table
  ctx.fillStyle = "#8a562d";
  ctx.beginPath();
  ctx.moveTo(96, 188);
  ctx.lineTo(544, 188);
  ctx.lineTo(620, 316);
  ctx.lineTo(20, 316);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#5c361a";
  ctx.fillRect(20, 316, 600, 44);

  // SMUDGE nameplate
  ctx.fillStyle = "#472c1b";
  ctx.fillRect(288, 194, 64, 20);
  ctx.fillStyle = "#fef3c7";
  ctx.fillRect(291, 197, 58, 14);
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 9px monospace";
  ctx.textAlign = "center";
  ctx.fillText("SMUDGE", 320, 207);

  // Agenda papers + subtle lifting page edge + hovering pen
  const pageLift = reducedMotion ? 0 : Math.max(0, Math.round(Math.sin(t * 2.2) * 2));
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(154, 218, 52, 22);
  ctx.fillRect(428, 216 - pageLift, 54, 24);
  // Hovering pen
  const penY = reducedMotion ? 0 : Math.round(Math.sin(t * 3.1) * 1.5);
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(218, 224 + penY, 22, 3);

  // 4 Upright water glasses (creeping reflection + ripple on Start focus)
  const glasses = [
    [264, 206],
    [364, 206],
    [224, 256],
    [406, 252],
  ];
  const reflShift = reducedMotion ? 0 : Math.round((Math.sin(t * 1.8) + 1) * 3);
  const ripple = titleState?.rippleTimer > 0 && !reducedMotion;
  for (let i = 0; i < glasses.length; i++) {
    const [gx, gy] = glasses[i];
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(gx, gy, 14, 20);
    ctx.fillStyle = "#7dd3fc";
    ctx.fillRect(gx + 2, gy + 7, 10, 11);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(gx + 3 + (i === 1 ? reflShift : 0), gy + 9, 2, 7);
    if (ripple && i === 1) {
      const rW = Math.round((1 - titleState.rippleTimer / 0.65) * 16);
      ctx.strokeStyle = "#e0f2fe";
      ctx.strokeRect(gx - rW * 0.5 + 7, gy + 5, 14 + rW, 4);
    }
  }

  // 7. Wordmark against the window (fades out over 180ms on Start activation)
  drawSteppedWordmark(ctx, vw, 1 - trans);
}
