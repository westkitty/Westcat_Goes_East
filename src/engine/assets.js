/**
 * Manifest-driven asset loader, indexed-palette pixel-art skin baker,
 * and integer-snapped sprite atlas renderer.
 */

export const SKINS = {
  classic: { id: "classic", name: "Classic Seal-Point", unlock: "Starter" },
  moonlight: {
    id: "moonlight",
    name: "Moonlight Mist",
    unlock: "Clear Level 1",
    remap: {
      "246,239,226": [224, 242, 254],
      "223,210,190": [186, 214, 238],
      "191,176,154": [138, 173, 206],
      "124,104,92": [86, 108, 148],
      "87,70,62": [58, 76, 112],
      "57,44,39": [35, 48, 78],
      "155,231,255": [167, 243, 208],
    },
  },
  sunset: {
    id: "sunset",
    name: "Amber Dawn",
    unlock: "Collect 30 Fish Treats",
    remap: {
      "246,239,226": [255, 237, 213],
      "223,210,190": [248, 198, 145],
      "191,176,154": [224, 152, 92],
      "124,104,92": [173, 86, 48],
      "87,70,62": [130, 56, 32],
      "57,44,39": [84, 32, 22],
      "155,231,255": [253, 224, 71],
    },
  },
  astral: {
    id: "astral",
    name: "Astral Guardian",
    unlock: "Defeat Crystalline Owl",
    remap: {
      "246,239,226": [237, 233, 254],
      "223,210,190": [196, 181, 253],
      "191,176,154": [148, 126, 224],
      "124,104,92": [91, 63, 166],
      "87,70,62": [64, 39, 128],
      "57,44,39": [42, 22, 92],
      "155,231,255": [69, 224, 208],
    },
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

function bakeSkinCanvas(baseImg, remap) {
  const c = document.createElement("canvas");
  c.width = baseImg.width;
  c.height = baseImg.height;
  const g = c.getContext("2d");
  g.drawImage(baseImg, 0, 0);
  if (!remap) return c;

  const imgData = g.getImageData(0, 0, c.width, c.height);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const key = `${d[i]},${d[i + 1]},${d[i + 2]}`;
    const rep = remap[key];
    if (rep) {
      d[i] = rep[0];
      d[i + 1] = rep[1];
      d[i + 2] = rep[2];
    }
  }
  g.putImageData(imgData, 0, 0);
  return c;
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

  // Pre-bake indexed-palette skin sheets for West Cat
  const skinSheets = { classic: images.westcat_atlas };
  for (const [id, skin] of Object.entries(SKINS)) {
    if (id !== "classic" && skin.remap) {
      skinSheets[id] = bakeSkinCanvas(images.westcat_atlas, skin.remap);
    }
  }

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
      const cy = Math.round(dy + dh * 0.5);
      ctx.translate(cx, cy);
      ctx.scale(scaleX, scaleY);
      if (options.rotation) ctx.rotate(options.rotation);
      ctx.drawImage(img, sx, sy, cw, ch, Math.round(-dw * 0.5), Math.round(-dh * 0.5), Math.round(dw), Math.round(dh));

      if (options.flash) {
        ctx.globalCompositeOperation = "source-atop";
        ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
        ctx.fillRect(Math.round(-dw * 0.5), Math.round(-dh * 0.5), Math.round(dw), Math.round(dh));
      }
      ctx.restore();
    },
  };
}
