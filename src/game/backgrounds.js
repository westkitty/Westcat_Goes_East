/**
 * Studio 32-Bit Pixel-Art 3-Plane Parallax + Pre-Baked Horizon Mist + Adaptive Weather (640x360).
 * Zero per-frame gradient allocations.
 */

const BIOME_BG = {
  1: "bg_office",
  2: "bg_duncan",
  3: "bg_river",
  4: "bg_trees",
  5: "bg_trestle",
  6: "bg_tzouhalem",
  7: "bg_bay",
  office: "bg_office",
  downtown: "bg_duncan",
  river: "bg_river",
  trees: "bg_trees",
  trestle: "bg_trestle",
  owl_finale: "bg_tzouhalem",
  epilogue: "bg_bay",
};

const MIST_COLORS = {
  1: "rgba(235, 215, 185, 0.14)",
  2: "rgba(180, 225, 235, 0.18)",
  3: "rgba(145, 215, 200, 0.22)",
  4: "rgba(110, 175, 140, 0.22)",
  5: "rgba(175, 210, 235, 0.22)",
  6: "rgba(24, 52, 86, 0.24)",
  7: "rgba(210, 238, 255, 0.18)",
};

const MID_SILHOUETTE = {
  1: "rgba(62, 42, 28, 0.20)",
  2: "rgba(38, 72, 66, 0.30)",
  3: "rgba(22, 62, 54, 0.38)",
  4: "rgba(18, 52, 40, 0.42)",
  5: "rgba(28, 46, 68, 0.40)",
  6: "rgba(14, 24, 46, 0.46)",
  7: "rgba(34, 74, 98, 0.24)",
};

const MIST_CACHE = {};

function getMistOverlay(levelId, vw, vh, highContrast) {
  const key = `${levelId}_${highContrast ? 1 : 0}`;
  if (MIST_CACHE[key]) return MIST_CACHE[key];

  const c = document.createElement("canvas");
  c.width = vw;
  c.height = vh;
  const g = c.getContext("2d");

  const mistGrad = g.createLinearGradient(0, vh * 0.42, 0, vh);
  mistGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
  mistGrad.addColorStop(0.55, MIST_COLORS[levelId] || MIST_COLORS[1]);
  mistGrad.addColorStop(1, highContrast ? "rgba(8, 12, 24, 0.65)" : "rgba(10, 16, 28, 0.34)");
  g.fillStyle = mistGrad;
  g.fillRect(0, 0, vw, vh);

  // Subtle edge vignette for commercial framing
  const vig = g.createRadialGradient(vw * 0.5, vh * 0.5, vw * 0.32, vw * 0.5, vh * 0.5, vw * 0.68);
  vig.addColorStop(0, "rgba(0, 0, 0, 0)");
  vig.addColorStop(1, highContrast ? "rgba(4, 8, 18, 0.45)" : "rgba(6, 10, 20, 0.26)");
  g.fillStyle = vig;
  g.fillRect(0, 0, vw, vh);

  MIST_CACHE[key] = c;
  return c;
}

export function renderBiomeBackground(ctx, bundle, level, camX, elapsed, vw, vh, highContrast, lowQuality = false, sectionTint = null, revealed = false) {
  let bgId = BIOME_BG[level.levelId || level.id] || "bg_duncan";
  if (level.bgOverride && bundle?.images?.[level.bgOverride]) {
    bgId = level.bgOverride;
  } else if (revealed && (level.id === 5 || level.levelId === "trestle")) {
    bgId = "bg_spire";
  }
  const img = bundle?.images?.[bgId];

  if (img) {
    // Far Plane: Seamless mirrored horizontal parallax scroll (0.20x camera speed)
    const span = vw * 2;
    const rawShift = Math.round(camX * 0.2) % span;
    const x1 = -rawShift;

    for (let k = -1; k <= 2; k++) {
      const drawX = x1 + k * vw;
      if (drawX + vw < 0 || drawX > vw) continue;
      const mirror = Math.abs(k) % 2 === 1;
      ctx.save();
      if (mirror) {
        ctx.translate(drawX + vw, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(img, 0, 0, vw, vh);
      } else {
        ctx.drawImage(img, drawX, 0, vw, vh);
      }
      ctx.restore();
    }
  }

  // Pre-baked Horizon Mist + Vignette (zero per-frame gradient allocation)
  ctx.drawImage(getMistOverlay(level.id, vw, vh, highContrast), 0, 0);

  // Midground Atmospheric Silhouettes (0.42x parallax)
  const stepW = 96;
  const midOff = Math.round(camX * 0.42) % (stepW * 2);
  ctx.fillStyle = MID_SILHOUETTE[level.id] || MID_SILHOUETTE[1];
  ctx.beginPath();
  ctx.moveTo(0, vh);
  for (let x = -stepW * 2; x <= vw + stepW * 2; x += stepW) {
    const px = x - midOff;
    const peak = vh - 58 - ((Math.abs(Math.round((x + midOff) / stepW)) * 23) % 28);
    ctx.lineTo(px, peak);
  }
  ctx.lineTo(vw, vh);
  ctx.closePath();
  ctx.fill();

  if (sectionTint) {
    ctx.fillStyle = sectionTint;
    ctx.fillRect(0, 0, vw, vh);
  }

  if (highContrast) {
    ctx.fillStyle = "rgba(8, 12, 24, 0.36)";
    ctx.fillRect(0, 0, vw, vh);
  }

  // Adaptive Biome Weather Motes
  const count = lowQuality ? 8 : 18;
  ctx.save();
  if (level.id === 1) {
    ctx.fillStyle = "rgba(255, 245, 180, 0.78)";
    for (let i = 0; i < count; i++) {
      const px = Math.round(((i * 67 + elapsed * 18 - camX * 0.35) % vw + vw) % vw);
      const py = Math.round(((i * 43 + elapsed * 9 + Math.sin(elapsed * 2 + i) * 6) % vh + vh) % vh);
      ctx.fillRect(px, py, 2, 2);
    }
  } else if (level.id === 2) {
    ctx.fillStyle = "rgba(167, 243, 208, 0.65)";
    for (let i = 0; i < count; i++) {
      const px = Math.round(((i * 59 - elapsed * 22 - camX * 0.3) % vw + vw) % vw);
      const py = Math.round(((i * 37 + elapsed * 14 + Math.cos(elapsed * 2.5 + i) * 5) % vh + vh) % vh);
      ctx.fillRect(px, py, 3, 2);
    }
  } else if (level.id === 3) {
    for (let i = 0; i < count; i++) {
      const px = Math.round(((i * 53 + Math.sin(elapsed * 2 + i) * 8 - camX * 0.25) % vw + vw) % vw);
      const py = Math.round(vh - ((elapsed * 32 + i * 29) % vh));
      ctx.fillStyle = i % 2 === 0 ? "rgba(255, 165, 60, 0.85)" : "rgba(255, 90, 40, 0.75)";
      ctx.fillRect(px, py, 2, 2);
    }
  } else {
    for (let i = 0; i < count; i++) {
      const px = Math.round(((i * 61 + elapsed * 8 - camX * 0.2) % vw + vw) % vw);
      const py = Math.round(((i * 41 + Math.sin(elapsed * 1.8 + i) * 10) % vh + vh) % vh);
      const alpha = 0.4 + 0.5 * Math.sin(elapsed * 4 + i);
      ctx.fillStyle = `rgba(110, 247, 235, ${alpha.toFixed(2)})`;
      ctx.fillRect(px, py, 2, 2);
    }
  }
  ctx.restore();
}
