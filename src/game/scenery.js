/**
 * One clean painted scene per place: a solid sky plate, a cut-out middle distance,
 * and dark plants in front of the camera. Every layer is opaque; depth comes from haze
 * baked into each layer, never from stacking see-through paintings.
 */
import { bendOn } from "./wind.js";

const SCENES = {
  office: { sky: "bg_office", haze: "#e9dcc4", skyHaze: 0.1, floor: "#5a4030", motes: "dust" },
  // The same building, other rooms: a warmer kitchen corner, and the way out with its plants.
  office_break: { sky: "spark_title_bg", haze: "#f3e2bf", skyHaze: 0.34, floor: "#5a4030", motes: "dust" },
  office_hall: { sky: "bg_office", haze: "#cfd8dc", skyHaze: 0.3, floor: "#3d4650", motes: "dust" },
  downtown: {
    sky: "spark_duncan_bg_dist", haze: "#d5dcde", skyHaze: 0, floor: "#1d202b", motes: "leaf",
    mids: [{ img: "spark_duncan_sky_mid", bottom: 306, speed: 0.34, haze: 0.34 }],
    front: "spark_duncan_bg_fg",
  },
  station: {
    sky: "spark_duncan_bg_dist", haze: "#d5dcde", skyHaze: 0, floor: "#1d202b", motes: "leaf",
    mids: [{ img: "spark_duncan_bg_mid", bottom: 330, street: 304, speed: 0.34, haze: 0.3 }],
    front: "spark_duncan_bg_fg",
  },
  river: {
    sky: "spark_river_bg_dist", haze: "#b9d3cf", skyHaze: 0.08, floor: "#2b5e63", motes: "pollen",
    mids: [{ img: "spark_river_mid", bottom: 312, speed: 0.34, haze: 0.34 }],
    front: "spark_river_bg_fg",
  },
  trees: {
    sky: "spark_cedar_bg_dist", haze: "#b5cfb4", skyHaze: 0.12, floor: "#21392e", motes: "pollen",
    mids: [{ img: "spark_cedar_bg_mid", bottom: 360, speed: 0.36, haze: 0.4, scale: 1.5 }],
    front: "spark_cedar_bg_fg", shafts: "spark_cedar_sunshafts",
  },
  trestle: {
    sky: "spark_trestle_bg_dist", haze: "#b7c6cb", skyHaze: 0.14, floor: "#2a3c36", motes: "none",
    mids: [{ img: "spark_trestle_mid", bottom: 350, speed: 0.3, haze: 0.42, scale: 1.25 }],
    front: "spark_kinsol_fg",
  },
  marsh: { sky: "bg_river", haze: "#cfe4e6", skyHaze: 0.14, floor: "#2b5e63", motes: "pollen", front: "spark_river_near" },
  canopy: { sky: "bg_trees", haze: "#a9cdb0", skyHaze: 0.2, floor: "#21392e", motes: "pollen", front: "spark_cedar_bg_fg", shafts: "spark_cedar_sunshafts" },
  bluff: {
    sky: "spark_trestle_dist", haze: "#b7c6cb", skyHaze: 0.1, floor: "#2a3c36", motes: "none",
    mids: [{ img: "spark_kinsol_mid_v2", bottom: 352, speed: 0.3, haze: 0.3 }],
    front: "spark_kinsol_fg",
  },
  spire: { sky: "bg_spire", haze: "#b7c6cb", skyHaze: 0, floor: "#2a3c36", motes: "none" },
  tzouhalem: {
    sky: "spark_tz_bg_dist", haze: "#dfe3c6", skyHaze: 0.06, floor: "#6a5a2c", motes: "pollen",
    mids: [{ img: "spark_tz_bg_mid", bottom: 314, speed: 0.34, haze: 0.3 }],
    front: "spark_tz_bg_fg",
  },
  prevost: {
    sky: "spark_pr_clouds_dist", haze: "#77859b", skyHaze: 0, floor: "#1c2129", motes: "none", // the rain is in weather.js
    clouds: "spark_pr_clouds_fast",
    mids: [{ img: "spark_pr_bg_mid", bottom: 330, speed: 0.34, haze: 0.3 }],
    front: "spark_pr_bg_fg",
  },
  estuary: {
    sky: "spark_es_bg_dist", haze: "#f0c78f", skyHaze: 0, floor: "#5d5a34", motes: "pollen",
    mids: [{ img: "spark_es_bg_mid", bottom: 322, speed: 0.34, haze: 0.24 }],
    front: "spark_es_bg_fg",
  },
  bay: {
    sky: "spark_bay_harbour", haze: "#e8a860", skyHaze: 0.04, floor: "#6b4a3c", motes: "pollen",
    mids: [{ img: "spark_bay_bg_mid_alt", bottom: 326, speed: 0.34, haze: 0.3 }],
    front: null,
  },
};

/** The further off it is, the paler. One rule for every place, by how slowly the hills go past. */
const hazeFor = (speed) => Math.min(0.44, 0.7 - speed * 1.1);

const BY_LEVEL = { 1: "office", 2: "downtown", 3: "river", 4: "trees", 5: "trestle", 7: "bay" };
const FINALE = { 1: "tzouhalem", 2: "prevost", 3: "estuary" };

export function sceneIdFor(level, revealed = false) {
  if (level.id === 5 && revealed) return "spire";
  if (SCENES[level.scene]) return level.scene;
  if (level.id === 6) return FINALE[level.finaleRound || 1] || "tzouhalem";
  if (level.id === 2 && level.sectionIndex === 2) return "station";
  if (level.id === 3 && level.sectionIndex === 1) return "marsh";
  if (level.id === 4 && level.sectionIndex === 2) return "canopy";
  if (level.id === 5 && level.sectionIndex === 2) return "bluff";
  return BY_LEVEL[level.id] || "downtown";
}

const baked = new Map();

/** The most painted layers kept ready at once. A place uses five or six. */
export const KEEP = 24;
export const bakedCount = () => baked.size;
/**
 * Scale once, tint once, and reuse. `scale` must never be something that changes from frame to frame:
 * the slow pull-back at the end of Duncan once left four hundred skies behind, over a gigabyte of them,
 * and the Mac shut the page to get its memory back. The oldest layers are let go now, whatever happens.
 */
function bake(images, id, haze, amount, scale, feather = 0) {
  const key = `${id}|${haze}|${amount}|${scale}|${feather}`;
  const ready = baked.get(key);
  if (ready) {
    baked.delete(key); // to the back of the queue
    baked.set(key, ready);
    return ready;
  }
  const img = images[id];
  if (!img) return null;
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * scale);
  c.height = Math.round(img.height * scale);
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = scale !== 1;
  g.imageSmoothingQuality = "high";
  g.drawImage(img, 0, 0, c.width, c.height);
  if (amount > 0) {
    g.globalCompositeOperation = "source-atop";
    g.globalAlpha = amount;
    g.fillStyle = haze;
    g.fillRect(0, 0, c.width, c.height);
  }
  if (feather) {
    // Melt the top edge away, for places tall enough to see over it.
    g.globalAlpha = 1;
    g.globalCompositeOperation = "destination-in";
    const fade = g.createLinearGradient(0, 0, 0, feather);
    fade.addColorStop(0, "rgba(0, 0, 0, 0)");
    fade.addColorStop(1, "#000");
    g.fillStyle = fade;
    g.fillRect(0, 0, c.width, c.height);
  }
  baked.set(key, c);
  if (baked.size > KEEP) {
    const [oldest, gone] = baked.entries().next().value;
    baked.delete(oldest);
    gone.width = gone.height = 0; // WebKit holds on to the pixels until it is told
  }
  return c;
}

/** Repeat a layer sideways, flipping every other copy so the joins match. */
function tile(ctx, layer, shift, y, vw, k = 1) {
  const w = layer.width * k;
  const h = layer.height * k;
  const first = Math.floor(shift / w);
  for (let n = first; n * w - shift < vw; n++) {
    const x = Math.round(n * w - shift);
    if (n % 2 === 0) ctx.drawImage(layer, x, y, Math.ceil(w), h);
    else {
      ctx.save();
      ctx.translate(x + w, y);
      ctx.scale(-1, 1);
      ctx.drawImage(layer, 0, 0, Math.ceil(w), h);
      ctx.restore();
    }
  }
}

function drawMotes(ctx, kind, camX, t, vw, vh, lowQuality) {
  const wrap = (v, m) => ((v % m) + m) % m;
  const colors = { dust: "rgba(255, 246, 208, 0.7)", pollen: "rgba(255, 248, 205, 0.75)", leaf: "rgba(196, 104, 58, 0.9)" };
  if (!colors[kind]) return;
  ctx.fillStyle = colors[kind];
  const leaf = kind === "leaf";
  const stir = bendOn(vw / 2, 0) * 14;
  for (let i = 0; i < (lowQuality ? 6 : 16); i++) {
    const near = i % 3 === 0;
    const x = wrap(i * 67 + t * (leaf ? -26 : 7) + Math.sin(t * 1.3 + i) * 10 - camX * (near ? 0.6 : 0.4), vw) + (leaf ? stir : 0);
    const y = wrap(i * 43 + t * (leaf ? 22 : -5) + Math.sin(t * 0.9 + i * 2) * 6, vh - 60);
    if (leaf) {
      // Over and over as it comes down.
      const turn = Math.floor(t * 5 + i * 1.7) % 4;
      ctx.fillRect(Math.round(x), Math.round(y), [3, 2, 1, 2][turn], [1, 2, 3, 2][turn]);
      continue;
    }
    // It catches the sun and loses it again. Lit all the time, it was white dots on the sky.
    ctx.globalAlpha = Math.max(0, Math.sin(t * 0.8 + i * 2.4)) * Math.min(1, y / 130);
    ctx.fillRect(Math.round(x), Math.round(y), near ? 2 : 1, near ? 2 : 1);
  }
  ctx.globalAlpha = 1;
}

/** Indoors, dust only shows where the sun comes through the window. */
function drawSunbeams(ctx, camX, t, vw, vh) {
  const every = 310;
  const shift = camX * 0.4;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let n = Math.floor(shift / every) - 1; n * every - shift < vw; n++) {
    const x = n * every - shift + 60;
    ctx.fillStyle = "rgba(255, 228, 160, 0.09)";
    for (const [at, w] of [[0, 46], [58, 24]]) {
      ctx.beginPath();
      ctx.moveTo(x + at, 0);
      ctx.lineTo(x + at + w, 0);
      ctx.lineTo(x + at + w + 120, vh - 56);
      ctx.lineTo(x + at + 120 - w * 0.4, vh - 56);
      ctx.fill();
    }
    for (let i = 0; i < 9; i++) {
      const v = (((i * 0.137 + n * 0.21 - t * 0.011 * (1 + (i % 3) * 0.4)) % 1) + 1) % 1;
      const y = 14 + v * (vh - 90);
      const across = 6 + ((i * 29 + n * 13) % 60) + Math.sin(t * 0.6 + i * 2 + n) * 5;
      ctx.fillStyle = `rgba(255, 244, 205, ${(0.3 + 0.4 * Math.abs(Math.sin(t * 0.7 + i))).toFixed(2)})`;
      ctx.fillRect(Math.round(x + across + (y / (vh - 56)) * 120), Math.round(y), i % 3 ? 1 : 2, i % 3 ? 1 : 2);
    }
  }
  ctx.restore();
}

export function drawScene(ctx, images, sceneId, cam, t, vw, vh, { lowQuality = false, reducedMotion = false, highContrast = false, lift = 0, ground = 0, between = null } = {}) {
  const s = SCENES[sceneId];
  // Tall places: the far hills belong to the bottom of the climb and sink away as he rises.
  cam = { x: cam.x, y: cam.y - lift };
  ctx.fillStyle = s.floor;
  ctx.fillRect(0, 0, vw, vh);
  const plate = images[s.sky];
  if (plate) {
    // Painted once at its usual size, and stretched to fit when he is seen from further back.
    const sky = bake(images, s.sky, s.haze, s.skyHaze, 360 / plate.height);
    tile(ctx, sky, cam.x * 0.12, 0, vw, vh / 360);
  }
  if (s.clouds && images[s.clouds]) {
    tile(ctx, bake(images, s.clouds, s.haze, 0.25, 1), cam.x * 0.2 + (reducedMotion ? 0 : t * 26), -34, vw);
  }
  between?.();
  for (const m of s.mids || []) {
    const layer = bake(images, m.img, s.haze, Math.max(m.haze, hazeFor(m.speed)), m.scale || 1, lift ? 120 : 0);
    if (!layer) continue;
    const own = Math.round(m.bottom - layer.height - cam.y * m.speed * 0.5);
    // Seen from further back or higher up, it still reaches down to the ground.
    const short = Math.max(0, Math.min(vh, ground) - (m.street ? Math.min(m.street - cam.y, own + layer.height) : own + layer.height));
    const y = own + Math.round(short);
    tile(ctx, layer, cam.x * m.speed, y, vw);
    ctx.fillStyle = s.floor;
    const foot = m.street ? m.street - cam.y + Math.round(short) : y + layer.height;
    ctx.fillRect(0, foot, vw, vh);
    if (!m.street && !lowQuality && foot < vh) {
      // No hard line where the painting stops: its foot goes under in bands.
      for (let i = 0; i < 6; i++) {
        ctx.globalAlpha = 0.14 + i * 0.13;
        ctx.fillRect(0, foot - 12 + i * 2, vw, 2);
      }
      ctx.globalAlpha = 1;
    }
  }
  if (s.shafts && images[s.shafts]) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = 0.34 + (reducedMotion ? 0 : Math.sin(t * 0.5) * 0.06);
    ctx.drawImage(images[s.shafts], 0, 0, vw, vh);
    ctx.restore();
  }
  if (s.motes === "dust" && !lowQuality) drawSunbeams(ctx, cam.x, reducedMotion ? 0 : t, vw, vh);
  else if (!reducedMotion) drawMotes(ctx, s.motes, cam.x, t, vw, vh, lowQuality);
  if (highContrast) {
    ctx.fillStyle = "rgba(8, 12, 24, 0.42)";
    ctx.fillRect(0, 0, vw, vh);
  }
}

const SHOW = 32;
/**
 * The bottom of the front painting, cut to the shape of what grows: clumps with gaps between them and ragged tips.
 * Cut straight across, as it was, it was a dark bar along the bottom of the picture.
 */
function undergrowth(images, id) {
  const key = `front|${id}`;
  const ready = baked.get(key);
  if (ready) {
    baked.delete(key);
    baked.set(key, ready);
    return ready;
  }
  const whole = bake(images, id, "#0a1016", 0.55, 1);
  if (!whole) return null;
  const c = document.createElement("canvas");
  c.width = whole.width;
  c.height = SHOW + 14;
  const g = c.getContext("2d");
  g.drawImage(whole, 0, c.height - whole.height);
  const jag = (n) => {
    const s = Math.sin(n * 91.17) * 43758.55;
    return s - Math.floor(s);
  };
  for (let x = 0; x < c.width; x += 2) {
    const clump = Math.abs(Math.sin(x * 0.021 + 0.7)) * 0.62 + Math.abs(Math.sin(x * 0.0083 + 2)) * 0.38;
    const tall = 9 + clump * 24 - jag(x) * 5 - (jag(Math.floor(x / 6)) > 0.72 ? 5 : 0);
    g.clearRect(x, 0, 2, Math.max(0, Math.round(SHOW - tall)));
  }
  baked.set(key, c);
  return c;
}

/** Dark plants between the camera and the play. Only the bottom edge, never over the action. */
export function drawSceneFront(ctx, images, sceneId, cam, vw, vh) {
  const s = SCENES[sceneId];
  if (!s.front || !images[s.front]) return;
  const layer = undergrowth(images, s.front);
  if (!layer) return;
  const show = SHOW;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, vh - show, vw, show);
  ctx.clip();
  const shift = cam.x * 1.25;
  if (!blown(ctx, layer, shift, vw, vh, show)) tile(ctx, layer, shift, vh - layer.height + 14, vw);
  ctx.restore();
}

let strip = null;
/** The same strip with a gust going through it: rooted along the bottom, and the tips lead. False when nothing is stirring. */
function blown(ctx, layer, shift, vw, vh, show) {
  const over = 16;
  const step = 16;
  const wide = Math.ceil(vw) + over * 2;
  const lean = [];
  let most = 0;
  for (let x = 0; x <= wide; x += step) {
    const b = bendOn(x - over) * 7;
    lean.push(b);
    most = Math.max(most, Math.abs(b));
  }
  if (most < 0.4) return false;
  strip ??= document.createElement("canvas");
  if (strip.width !== wide || strip.height !== show) (strip.width = wide), (strip.height = show);
  const g = strip.getContext("2d");
  g.clearRect(0, 0, wide, show);
  tile(g, layer, shift - over, show - layer.height + 14, wide);
  const rows = 6;
  for (let r = 0; r < rows; r++) {
    const y = (r * show) / rows;
    const up = 1 - r / (rows - 1);
    // Each piece shares its edges with the next, so it bends and never tears.
    for (let i = 0; i + 1 < lean.length; i++) {
      const a = i * step + Math.round(lean[i] * up);
      const b = (i + 1) * step + Math.round(lean[i + 1] * up);
      if (b > a) ctx.drawImage(strip, i * step, y, step, show / rows, a - over, vh - show + y, b - a, show / rows);
    }
  }
  return true;
}
