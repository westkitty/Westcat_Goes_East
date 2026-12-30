/**
 * Manifest-driven asset loader, offscreen skin tint baker,
 * and integer-snapped sprite atlas renderer.
 */

import { recolour } from "./tint.js";
import { trueColours, trueDexter, trueFaces, trueReunion } from "./true_colours.js";
import { loadCast } from "../game/cast.js";
import { loadSheets } from "../game/sheets.js";
import { groupOf, LAST_GROUP, NOT_DRAWN } from "./asset_groups.js";

export const SKINS = {
  classic: { id: "classic", name: "Classic Smudge", unlock: "Starter", filter: null },
  moonlight: {
    id: "moonlight",
    name: "Moonlight Mist",
    unlock: "Get out of the office",
    filter: "hue-rotate(185deg) saturate(1.1) brightness(1.05)",
  },
  sunset: {
    id: "sunset",
    name: "Amber Dawn",
    unlock: "Collect 30 fish",
    filter: "sepia(0.32) saturate(1.4) hue-rotate(-14deg)",
  },
  astral: {
    id: "astral",
    name: "Astral Guardian",
    unlock: "Get past the Owl",
    filter: "hue-rotate(250deg) saturate(1.3) contrast(1.06)",
  },
  smores: {
    id: "smores",
    name: "The Legendary S'mores Cat",
    unlock: "Find all 21 secrets",
    filter: "sepia(0.55) saturate(1.6) hue-rotate(-18deg) brightness(0.86)",
  },
};

/** A wedged request must release its queue slot and eventually let the retry screen appear. */
export function loadImage(src, { tries = 2, timeoutMs = 20000, signal } = {}) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    let finished = false;
    let timer;
    function finish(error) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      img.onload = img.onerror = null;
      signal?.removeEventListener("abort", cancel);
      if (!error) return resolve(img);
      img.removeAttribute("src");
      if (tries > 1 && !signal?.aborted) {
        loadImage(src, { tries: tries - 1, timeoutMs, signal }).then(resolve, reject);
      } else reject(error);
    }
    function cancel() { finish(new Error(`Image cancelled: ${src}`)); }
    if (signal?.aborted) return cancel();
    signal?.addEventListener("abort", cancel, { once: true });
    img.onload = () => finish();
    img.onerror = () => finish(new Error(`Failed to load image: ${src}`));
    timer = setTimeout(() => finish(new Error(`Timed out loading image: ${src}`)), timeoutMs);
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
  g.drawImage(filterStr ? recolour(baseImg, filterStr) : baseImg, 0, 0);
  return c;
}

/** Nice to have. The game says something else, or nothing, where one of these would have been. */
const DECORATION = /^(ss_(postcard|view|mw_card|lookout|left)_|spark_biz_|still_)/;
/** Sheets that were painted a little wrong, put right as they arrive. */
const PUT_RIGHT = { ss_smudge_bed: trueColours, ss_smudge_carried: (img) => Object.assign(bakeSkinCanvas(trueColours(img), null), { painted: img }), // his other coats are dyed from how he was painted
  ss_smudge_faces: trueColours, cast_dexter: (img) => trueDexter(img), ss_dexter_work: (img) => trueDexter(img, 74, 54), ss_family_faces: trueFaces, ss_reunion: trueReunion };
const IMAGE_KINDS = new Set(["spritesheet", "tileset", "background", "ui", "still"]);

/** Bound simultaneous image requests and decode work on constrained phones.
 * Preserve every asset and the existing group/retry contract. */
export function createLoadQueue(limit = Infinity) {
  if (!Number.isFinite(limit)) return (work) => Promise.resolve().then(work);
  const max = Math.max(1, Math.floor(limit));
  const pending = [];
  let running = 0;
  function drain() {
    while (running < max && pending.length) {
      const { work, resolve, reject } = pending.shift();
      running++;
      Promise.resolve().then(work).then(resolve, reject).finally(() => {
        running--;
        drain();
      });
    }
  }
  return (work) => new Promise((resolve, reject) => {
    pending.push({ work, resolve, reject });
    drain();
  });
}

/** Loads group by group. `need(level)` resolves once that level can be drawn; a failed group can be asked for again. */
function createGroupLoader(manifest, images, meta, maxImageLoads, onProgress) {
  const enqueueImage = createLoadQueue(maxImageLoads);
  const loading = new Map();
  const loaded = new Set();
  const entries = Object.entries(manifest.assets).filter(([id, e]) => IMAGE_KINDS.has(e.kind) && !NOT_DRAWN.has(id));
  const group = (n) => {
    if (!loading.has(n)) {
      const wanted = entries.filter(([id]) => groupOf(id) === n && !images[id]);
      const controller = new AbortController();
      let completed = 0;
      const report = () => onProgress?.({ group: n, completed, total: wanted.length });
      report();
      const job = Promise.all(wanted.map(([id, entry]) => enqueueImage(async () => {
        if (controller.signal.aborted) return;
        try {
          const img = await loadImage(`./${entry.path}`, { signal: controller.signal });
          if (controller.signal.aborted) return;
          images[id] = PUT_RIGHT[id] ? PUT_RIGHT[id](img) : img;
          meta[id] = entry.data || entry;
        } catch (err) {
          if (!controller.signal.aborted && !DECORATION.test(id)) {
            controller.abort(); // free remaining slots immediately; retry only the missing entries
            throw err;
          }
        } finally {
          if (!controller.signal.aborted) {
            completed++;
            report();
          }
        }
      }))).then(() => loaded.add(n));
      job.catch(() => loading.delete(n));
      loading.set(n, job);
    }
    return loading.get(n);
  };
  const upTo = (level) => Array.from({ length: Math.min(LAST_GROUP, level) }, (_, i) => i + 1);
  return {
    ready: (level) => upTo(level).every((n) => loaded.has(n)),
    need: (level) => Promise.all(upTo(level).map(group)),
    /** The rest, in the order they will be played, without crowding each other out. */
    async rest() {
      for (const n of upTo(LAST_GROUP)) await group(n);
    },
  };
}

/** `first` is the level that has to be ready before this resolves. */
export async function loadAssetBundle(manifestUrl = "./assets/manifest.json", first = LAST_GROUP, { maxImageLoads = Infinity, onProgress } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  let manifest;
  try {
    const res = await fetch(manifestUrl, { signal: controller.signal });
    if (!res.ok) throw new Error(`Failed to load manifest: ${res.status}`);
    manifest = await res.json();
  } finally { clearTimeout(timer); }
  const images = {};
  const meta = {};
  const groups = createGroupLoader(manifest, images, meta, maxImageLoads, onProgress);
  await groups.need(first);

  const skinSheets = { classic: bakeSkinCanvas(trueColours(images.westcat_atlas), null) };
  for (const [id, skin] of Object.entries(SKINS)) {
    if (id !== "classic" && skin.filter) {
      skinSheets[id] = bakeSkinCanvas(images.westcat_atlas, skin.filter);
    }
  }

  loadCast(images, meta, SKINS);
  loadSheets(images, meta, (img, skin) => SKINS[skin]?.filter && bakeSkinCanvas(img, SKINS[skin].filter));

  return {
    manifest,
    ...groups,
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
