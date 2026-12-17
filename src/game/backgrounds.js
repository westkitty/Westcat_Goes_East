/**
 * Studio 32-Bit Pixel-Art Panorama Parallax + Dynamic Atmospheric Weather (640x360).
 */

const BIOME_BG = {
  1: "bg_meadow",
  2: "bg_bamboo",
  3: "bg_obsidian",
  4: "bg_spire",
};

export function renderBiomeBackground(ctx, bundle, level, camX, elapsed, vw, vh, highContrast) {
  const bgId = BIOME_BG[level.id] || "bg_meadow";
  const img = bundle.images[bgId];

  if (img) {
    // Seamless mirrored horizontal parallax scroll (0.22x camera speed)
    const span = vw * 2;
    const rawShift = Math.round(camX * 0.22) % span;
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

  // Atmospheric depth veil (stronger in High Contrast mode, still preserving panorama)
  ctx.fillStyle = highContrast
    ? "rgba(8, 12, 24, 0.48)"
    : level.id === 4
      ? "rgba(8, 14, 28, 0.22)"
      : "rgba(10, 16, 28, 0.14)";
  ctx.fillRect(0, 0, vw, vh);

  // Real-time biome weather & lighting motes
  ctx.save();
  if (level.id === 1) {
    // Golden dandelion petals & warm sunbeams
    ctx.fillStyle = "rgba(255, 245, 180, 0.78)";
    for (let i = 0; i < 16; i++) {
      const px = Math.round(((i * 67 + elapsed * 18 - camX * 0.35) % vw + vw) % vw);
      const py = Math.round(((i * 43 + elapsed * 9 + Math.sin(elapsed * 2 + i) * 6) % vh + vh) % vh);
      ctx.fillRect(px, py, 2, 2);
    }
  } else if (level.id === 2) {
    // Drifting bamboo leaves & soft mist
    ctx.fillStyle = "rgba(167, 243, 208, 0.65)";
    for (let i = 0; i < 18; i++) {
      const px = Math.round(((i * 59 - elapsed * 22 - camX * 0.3) % vw + vw) % vw);
      const py = Math.round(((i * 37 + elapsed * 14 + Math.cos(elapsed * 2.5 + i) * 5) % vh + vh) % vh);
      ctx.fillRect(px, py, 3, 2);
    }
  } else if (level.id === 3) {
    // Rising glowing volcanic embers
    for (let i = 0; i < 24; i++) {
      const px = Math.round(((i * 53 + Math.sin(elapsed * 2 + i) * 8 - camX * 0.25) % vw + vw) % vw);
      const py = Math.round(vh - ((elapsed * 32 + i * 29) % vh));
      ctx.fillStyle = i % 2 === 0 ? "rgba(255, 165, 60, 0.85)" : "rgba(255, 90, 40, 0.75)";
      ctx.fillRect(px, py, 2, 2);
    }
  } else {
    // Twinkling astral crystal motes
    for (let i = 0; i < 22; i++) {
      const px = Math.round(((i * 61 + elapsed * 8 - camX * 0.2) % vw + vw) % vw);
      const py = Math.round(((i * 41 + Math.sin(elapsed * 1.8 + i) * 10) % vh + vh) % vh);
      const alpha = 0.4 + 0.5 * Math.sin(elapsed * 4 + i);
      ctx.fillStyle = `rgba(110, 247, 235, ${alpha.toFixed(2)})`;
      ctx.fillRect(px, py, 2, 2);
    }
  }
  ctx.restore();
}
