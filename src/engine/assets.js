/**
 * Manifest-driven asset loader and sprite atlas renderer with skin palette filters.
 */

export const SKINS = {
  classic: { id: "classic", name: "Classic Seal-Point", filter: "none", unlock: "Starter" },
  moonlight: {
    id: "moonlight",
    name: "Moonlight Mist",
    filter: "hue-rotate(185deg) saturate(1.15) brightness(1.04)",
    unlock: "Clear Level 1",
  },
  sunset: {
    id: "sunset",
    name: "Amber Dawn",
    filter: "sepia(0.35) saturate(1.45) hue-rotate(-14deg)",
    unlock: "Collect 30 Fish Treats",
  },
  astral: {
    id: "astral",
    name: "Astral Guardian",
    filter: "hue-rotate(255deg) saturate(1.35) contrast(1.06)",
    unlock: "Defeat Crystalline Owl",
  },
};

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

export async function loadAssetBundle(manifestUrl = "./assets/manifest.json") {
  const res = await fetch(manifestUrl);
  if (!res.ok) throw new Error(`Failed to load manifest: ${res.status}`);
  const manifest = await res.json();
  const images = {};
  const meta = {};

  await Promise.all(
    Object.entries(manifest.assets).map(async ([id, entry]) => {
      images[id] = await loadImage(`./${entry.path}`);
      meta[id] = entry.data || entry;
    })
  );

  return {
    manifest,
    images,
    meta,
    drawAtlasFrame(ctx, atlasId, frameIdx, dx, dy, dw, dh, options = {}) {
      const img = images[atlasId];
      const info = meta[atlasId];
      if (!img || !info) return;
      const cw = info.cellWidth;
      const ch = info.cellHeight;
      const cols = info.columns;
      const sx = (frameIdx % cols) * cw;
      const sy = Math.floor(frameIdx / cols) * ch;

      ctx.save();
      if (options.filter && options.filter !== "none") {
        ctx.filter = options.filter;
      }
      if (options.alpha !== undefined) {
        ctx.globalAlpha = options.alpha;
      }
      const cx = dx + dw * 0.5;
      const cy = dy + dh * 0.5;
      ctx.translate(cx, cy);
      if (options.flipX) ctx.scale(-1, 1);
      if (options.rotation) ctx.rotate(options.rotation);
      ctx.drawImage(img, sx, sy, cw, ch, -dw * 0.5, -dh * 0.5, dw, dh);
      ctx.restore();
    },
  };
}
