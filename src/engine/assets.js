/**
 * Manifest-driven asset loader, offscreen skin tint baker,
 * and integer-snapped sprite atlas renderer.
 */

import { loadCast } from "../game/cast.js";

export const SKINS = {
  classic: { id: "classic", name: "Classic Seal-Point", unlock: "Starter", filter: null },
  moonlight: {
    id: "moonlight",
    name: "Moonlight Mist",
    unlock: "Clear Level 1",
    filter: "hue-rotate(185deg) saturate(1.1) brightness(1.05)",
  },
  sunset: {
    id: "sunset",
    name: "Amber Dawn",
    unlock: "Collect 30 Fish Treats",
    filter: "sepia(0.32) saturate(1.4) hue-rotate(-14deg)",
  },
  astral: {
    id: "astral",
    name: "Astral Guardian",
    unlock: "Defeat Crystalline Owl",
    filter: "hue-rotate(250deg) saturate(1.3) contrast(1.06)",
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

function bakeSkinCanvas(baseImg, filterStr) {
  const c = document.createElement("canvas");
  c.width = baseImg.width;
  c.height = baseImg.height;
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  // A thin dark edge keeps Smudge readable on any painting.
  const ink = document.createElement("canvas");
  ink.width = c.width;
  ink.height = c.height;
  const ig = ink.getContext("2d");
  ig.drawImage(baseImg, 0, 0);
  ig.globalCompositeOperation = "source-in";
  ig.fillStyle = "#1c1626";
  ig.fillRect(0, 0, c.width, c.height);
  for (const [ox, oy] of [[-1.4, 0], [1.4, 0], [0, -1.4], [0, 1.4]]) g.drawImage(ink, ox, oy);
  if (filterStr) g.filter = filterStr;
  g.drawImage(baseImg, 0, 0);
  return c;
}

export async function loadAssetBundle(manifestUrl = "./assets/manifest.json") {
  const res = await fetch(manifestUrl);
  if (!res.ok) throw new Error(`Failed to load manifest: ${res.status}`);
  const manifest = await res.json();
  const images = {};
  const meta = {};

  const IMAGE_KINDS = new Set(["spritesheet", "tileset", "background", "ui", "still"]);
  await Promise.all(
    Object.entries(manifest.assets)
      .filter(([, entry]) => IMAGE_KINDS.has(entry.kind))
      .map(async ([id, entry]) => {
        images[id] = await loadImage(`./${entry.path}`);
        meta[id] = entry.data || entry;
      })
  );

  const skinSheets = { classic: bakeSkinCanvas(images.westcat_atlas, null) };
  for (const [id, skin] of Object.entries(SKINS)) {
    if (id !== "classic" && skin.filter) {
      skinSheets[id] = bakeSkinCanvas(images.westcat_atlas, skin.filter);
    }
  }

  loadCast(images, meta, SKINS);

  return {
    manifest,
    images,
    meta,
    skinSheets,
    drawAtlasFrame(ctx, atlasId, frameIdx, dx, dy, dw, dh, options = {}) {
      const img =
        atlasId === "westcat_atlas" && options.skinId && skinSheets[options.skinId]
          ? skinSheets[options.skinId]
          : images[atlasId];
      const info = meta[atlasId];
      if (!img || !info) return;
      const cw = info.cellWidth;
      const ch = info.cellHeight;
      const cols = info.columns;
      const sx = (frameIdx % cols) * cw;
      const sy = Math.floor(frameIdx / cols) * ch;

      ctx.save();
      if (options.alpha !== undefined) ctx.globalAlpha = options.alpha;
      const scaleX = (options.flipX ? -1 : 1) * (options.scaleX ?? 1);
      const scaleY = options.scaleY ?? 1;
      const cx = Math.round(dx + dw * 0.5);
      // Squash and stretch from the feet, not the belly.
      const cy = Math.round(dy + dh * 0.5 + (1 - scaleY) * dh * 0.42);
      ctx.translate(cx, cy);
      ctx.scale(scaleX, scaleY);
      if (options.rotation) ctx.rotate(options.rotation);
      ctx.drawImage(img, sx, sy, cw, ch, Math.round(-dw * 0.5), Math.round(-dh * 0.5), Math.round(dw), Math.round(dh));

      if (options.flash) {
        ctx.globalCompositeOperation = "source-atop";
        ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
        ctx.fillRect(Math.round(-dw * 0.5), Math.round(-dh * 0.5), Math.round(dw), Math.round(dh));
      }
      ctx.restore();
    },
  };
}
