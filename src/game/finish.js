/**
 * The last of the light: haze lying between the hills and the play, sun coming through leaves on to bark
 * and boughs, furniture throwing its shade on an office wall, and lamps in the water and on a wet road.
 * Everything here is made once and kept, and drawn a few times a picture. Looks only.
 */
import { LIGHTS } from "./light.js";
import { drawCast } from "./cast.js";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 11.3) * 43758.5453;
  return s - Math.floor(s);
};
const wrap = (v, m) => ((v % m) + m) % m;
const canvas = (w, h) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
};

/* ---------- Haze between the hills and the play ---------- */

/** [how much, how tall]. Nothing indoors. It is what tells the eye that the hills are a long way off. */
const HAZE = {
  downtown: [0.34, 96], station: [0.24, 84], river: [0.42, 104], marsh: [0.3, 80], trees: [0.42, 150], canopy: [0.36, 150], trestle: [0.5, 130],
  bluff: [0.4, 130], tzouhalem: [0.36, 104], prevost: [0.46, 150], estuary: [0.38, 96], bay: [0.26, 90],
};
let banks = null;
/** Two rows of low cloud, thick at the foot and torn along the top. White: the hour gives it its colour. */
function bankOf() {
  if (banks) return banks;
  const [c, g] = canvas(512, 160);
  const pic = g.createImageData(512, 160);
  for (let x = 0; x < 512; x += 2) {
    const u = (x / 512) * Math.PI * 2; // goes round, so the ends meet
    const crest = 64 + Math.sin(u * 2 + 1) * 20 + Math.sin(u * 5 + 2.2) * 11 + Math.sin(u * 11) * 5;
    for (let y = 0; y < 160; y += 2) {
      const v = clamp((y - crest) / (160 - crest));
      // Eight steps, not a smear: the rest of the picture is made of dots.
      const a = Math.round(v ** 0.8 * 8) / 8;
      for (const i of [y * 512 + x, y * 512 + x + 1, (y + 1) * 512 + x, (y + 1) * 512 + x + 1]) pic.data.set([255, 255, 255, a * 255], i * 4);
    }
  }
  g.putImageData(pic, 0, 0);
  return (banks = c);
}
let dyed = { rgb: "", pic: null };
export function drawHaze(ctx, scene, rgb, cam, ground, t, vw, calm) {
  const h = HAZE[scene];
  if (!h || !rgb) return;
  // The hour, most of the way to white.
  const tint = rgb.split(", ").map((v) => Math.round((Number(v) * 0.5 + 236 * 0.5) / 8) * 8).join(",");
  if (dyed.rgb !== tint) {
    const [c, g] = dyed.pic ? [dyed.pic, dyed.pic.getContext("2d")] : canvas(512, 160);
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, 512, 160);
    g.drawImage(bankOf(), 0, 0);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = `rgb(${tint})`;
    g.fillRect(0, 0, 512, 160);
    dyed = { rgb: tint, pic: c };
  }
  const [much, tall] = h;
  ctx.save();
  for (const [speed, drift, a, up] of [[0.4, 3, 0.6, 1], [0.62, 7, 0.55, 0.62]]) {
    ctx.globalAlpha = much * a;
    const y = Math.round(ground - tall * up);
    const shift = wrap(cam.x * speed + (calm ? 0 : t * drift), 512);
    for (let x = -shift; x < vw; x += 512) ctx.drawImage(dyed.pic, Math.round(x), y, 512, Math.round(tall * up));
    // Where there is no ground it goes on down.
    ctx.fillStyle = `rgb(${tint})`;
    ctx.fillRect(0, y + Math.round(tall * up), vw, 200);
  }
  ctx.restore();
}

/* ---------- Sun through leaves ---------- */

const LEAFY = { trees: 0.46, canopy: 0.5, river: 0.2 };
const patches = new Map();
/** Loose patches of light with ragged edges, the size leaves make them. */
function patchesOf(colour) {
  if (patches.has(colour)) return patches.get(colour);
  const [c, g] = canvas(384, 288);
  g.fillStyle = colour;
  for (let i = 0; i < 46; i++) {
    const cx = hash(i) * 384;
    const cy = hash(i + 50) * 288;
    const big = 5 + hash(i + 100) * 15;
    for (let k = 0; k < 5; k++) {
      const r = Math.max(2, big * (0.35 + hash(i * 7 + k) * 0.5));
      const ox = (hash(i * 11 + k) - 0.5) * big * 1.7;
      const oy = (hash(i * 13 + k) - 0.5) * big * 1.1;
      g.globalAlpha = 0.34;
      for (let y = -Math.round(r); y < r; y += 2) {
        const half = Math.round(Math.sqrt(Math.max(0, r * r - y * y)));
        // Drawn again on the far side, so the edges of the sheet never show.
        for (const dx of [0, 384, -384]) for (const dy of [0, 288, -288]) g.fillRect(Math.round(cx + ox - half) + dx, Math.round(cy + oy + y) + dy, half * 2, 2);
      }
    }
  }
  patches.set(colour, c);
  return c;
}
/** Laid on the sheet of solid things, which is then cut to their shape. The leaves move, so it does. */
export function dapple(g, scene, cam, t, vw, vh, calm) {
  const much = LEAFY[scene];
  if (!much) return;
  const pic = patchesOf(LIGHTS[scene].near);
  g.save();
  g.globalCompositeOperation = "soft-light";
  for (const [dx, dy, a] of [[calm ? 0 : Math.sin(t * 0.7) * 3, 0, 1], [150 + (calm ? 0 : Math.sin(t * 0.9 + 2) * 4), 97, 0.8]]) {
    g.globalAlpha = Math.min(1, much * a * 1.7);
    const sx = wrap(cam.x + dx, 384);
    const sy = wrap(cam.y + dy, 288);
    for (let x = -sx; x < vw; x += 384) for (let y = -sy; y < vh; y += 288) g.drawImage(pic, Math.round(x), Math.round(y));
  }
  g.restore();
}

/* ---------- Shade on the wall behind ---------- */

let wall = null;
/** Indoors there is a wall just behind everything, and everything throws its shade on it, away from the window. */
export function shadeOnWall(ctx, solid, scene) {
  if (!scene.startsWith("office")) return;
  const { width, height } = solid;
  wall ??= canvas(160, 90);
  const [c, g] = wall;
  g.globalCompositeOperation = "source-over";
  g.clearRect(0, 0, 160, 90);
  g.imageSmoothingEnabled = true;
  g.drawImage(solid, 0, 0, 160, 90);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = "rgb(58, 34, 40)";
  g.fillRect(0, 0, 160, 90);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.globalAlpha = 0.24;
  ctx.drawImage(c, -LIGHTS[scene].side * width * 0.0145, height * 0.017, width, height);
  ctx.restore();
}

/* ---------- Lights in the water ---------- */

/** A light, drawn down into water: short bars that slide about, wider and fainter the further they are from it. */
function ladder(ctx, x, y, deep, wide, rgb, much, t, seed, thick = 1) {
  ctx.fillStyle = `rgb(${rgb})`;
  for (let r = 0, i = 0; r < deep; r += 3, i++) {
    const u = r / deep;
    const w = wide * (0.45 + u * 0.9) * (0.55 + 0.45 * Math.sin(t * 2.3 + i * 1.9 + seed));
    if (w < 2) continue;
    ctx.globalAlpha = clamp(much * (1 - u) ** 1.2);
    ctx.fillRect(Math.round(x - w / 2 + Math.sin(t * 1.4 + i * 0.8 + seed) * (1 + u * 4)), Math.round(y + r), Math.round(w), i % 3 ? thick : thick + 1);
  }
}
/** Where the sun lies on the water, by place: how far across the picture, and how much of it there is. */
const SUN = { marsh: [0.24, 0.8], river: [0.74, 0.5], bay: [0.3, 0.9], tzouhalem: [0.7, 0.5] };
export function lightsInWater(ctx, state, scene, cam, t, x0, x1, y, h, lamps) {
  if (h < 8 || x1 - x0 < 24) return;
  const calm = state.settings?.reducedMotion;
  const at = calm ? 0 : t;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, y + 3, x1 - x0, h);
  ctx.clip();
  // It gets darker the further down you look.
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = "rgba(6, 18, 40, 0.09)";
    ctx.fillRect(x0, y + 8 + i * 9, x1 - x0, h);
  }
  ctx.globalCompositeOperation = "lighter";
  const night = state.level.marks?.find((m) => m.kind === "lanterns")?.night || 0;
  const s = SUN[scene];
  if (s && night < 0.5) {
    const mid = s[0] * 640;
    ctx.fillStyle = LIGHTS[scene].edge;
    for (let i = 0; i < 34; i++) {
      const off = (hash(i) + hash(i + 40) - 1) * 170;
      const x = mid + off;
      const on = Math.sin(at * (1.6 + hash(i + 9) * 2.4) + i * 2.1);
      if (on < 0.15) continue;
      ctx.globalAlpha = s[1] * on * (1 - Math.abs(off) / 180) * (1 - night * 2);
      const w = 2 + Math.round(on * 5 * hash(i + 3));
      ctx.fillRect(Math.round(x), y + 5 + Math.round(hash(i + 70) * Math.min(30, h - 8)), w, 1);
    }
  }
  for (const [lx, ly, r, rgb, on] of lamps) {
    if (r === 110 || ly > y + cam.y + 8 || y + cam.y - ly > 190) continue;
    const x = lx - cam.x;
    if (x < x0 - 30 || x > x1 + 30) continue;
    ladder(ctx, x, y + 4, Math.min(h, 46), 24, rgb, 0.6 * on, at, lx * 0.13);
  }
  ctx.restore();
}

/** The string of lanterns, in the open sea behind the pier. `out` is how much open sea there is. */
export function lanternsInSea(ctx, m, state, cam, t, out, vw) {
  const night = m.night || 0;
  if (night < 0.05 || out < 0.05) return;
  const at = state.settings?.reducedMotion ? 0 : t;
  const floor = m.y - cam.y;
  ctx.save();
  // The painting has the sun on the water. Once it is dark there is no sun, and only the lanterns are in it.
  ctx.globalCompositeOperation = "multiply";
  ctx.globalAlpha = night * out;
  const dusk = ctx.createLinearGradient(0, floor - 190, 0, floor - 60);
  for (const [u, c] of [[0, "#c9c6ea"], [0.5, "#8f93cf"], [1, "#6d78b8"]]) dusk.addColorStop(u, c);
  ctx.fillStyle = dusk;
  ctx.fillRect(0, 0, vw, floor + 80);
  ctx.globalCompositeOperation = "source-over";
  for (let i = 0; i < 54; i++) {
    const lx = m.x + 260 + i * 98 - cam.x;
    if (lx < -40 || lx > vw + 40) continue;
    const on = clamp((state.player.x + 190 - lx - cam.x) / 120) * night;
    if (on > 0.02) ladder(ctx, lx, floor - 104, 100, 24, "255, 190, 104", 0.8 * on * out, at, i * 1.7, 2);
  }
  ctx.restore();
}

/* ---------- Rain on the road ---------- */

/** The road when it is wet: the sky along the kerb, and every lamp standing on its head in it. */
export function wetRoad(ctx, state, cam, t, vw, rgb, lamps) {
  const { level, weather: w, settings } = state;
  if (!w || w.rain < 0.1 || !rgb || !level.key?.startsWith("duncan")) return;
  const wet = Math.min(1, w.rain * 1.5);
  const at = settings?.reducedMotion ? 0 : t;
  ctx.save();
  for (const p of level.platforms) {
    if (p.hidden || p.kind || p.look || p.oneWay || p.w < 120 || p.h < 30 || p.x - cam.x > vw || p.x + p.w < cam.x) continue;
    const x0 = Math.max(0, Math.round(p.x - cam.x));
    const x1 = Math.min(vw, Math.round(p.x + p.w - cam.x));
    const y = Math.round(p.y - cam.y);
    ctx.beginPath();
    ctx.rect(x0, y, x1 - x0, 14);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = `rgba(${rgb}, ${0.3 * wet})`;
    ctx.fillRect(x0, y + 1, x1 - x0, 3);
    ctx.fillStyle = `rgba(20, 26, 48, ${0.24 * wet})`;
    ctx.fillRect(x0, y + 4, x1 - x0, 10);
    ctx.globalCompositeOperation = "lighter";
    for (const [lx, ly, r, c, on] of lamps) if (r === 170 && Math.abs(ly + 100 - p.y) < 8) ladder(ctx, lx - cam.x, y + 1, 14, 46, c, 0.75 * on * wet, at, lx);
    ctx.restore();
  }
  ctx.restore();
}
/** And him in it, just his feet and a little more. */
export function catOnWetRoad(ctx, state, floor) {
  const { weather: w, player, level, catHow: how } = state;
  if (!how || !w || w.rain < 0.2 || !player.onGround || player.standingPlatform?.look || !level.key?.startsWith("duncan")) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(how[2] - 44, floor + 1, 88, 12);
  ctx.clip();
  ctx.globalAlpha = 0.3 * Math.min(1, w.rain * 1.4);
  ctx.translate(0, floor * 2 + 1);
  ctx.scale(1, -1);
  drawCast(ctx, "smudge", ...how);
  ctx.restore();
}
