/**
 * The light that falls on the place itself. Everything solid is painted on a sheet of its own first,
 * lit there all at once, and then laid over the scene: a bright edge on the side the light comes from,
 * the colour of the hour, and a pool round every lamp. Also the sunbeams he walks through, the sky in
 * the water, long shadows late in the day, and one colour mood from room to room. Looks only.
 */
import { dapple, shadeOnWall } from "./finish.js";
import { LIGHTS } from "./light.js";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (u) => u * u * (3 - 2 * u);
const sheets = {};
function sheet(name, w, h, smoothing = false) {
  const c = (sheets[name] ??= document.createElement("canvas"));
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
  }
  const g = c.getContext("2d");
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = "source-over";
  g.clearRect(0, 0, w, h);
  g.imageSmoothingEnabled = smoothing;
  return g;
}

/* ---------- Everything solid, lit together ---------- */

/** How strongly each place's light shows on what stands in it: the bright edge, and the colour over it. */
const ON = {
  office: [0.3, 0.2], office_break: [0.26, 0.18], office_hall: [0.24, 0.2], downtown: [0.22, 0.2], station: [0.4, 0.26], river: [0.36, 0.3], marsh: [0.42, 0.24],
  trees: [0.4, 0.34], canopy: [0.5, 0.4], trestle: [0.3, 0.28], bluff: [0.34, 0.26], spire: [0.36, 0.28], tzouhalem: [0.46, 0.34], prevost: [0.34, 0.4], estuary: [0.66, 0.5], bay: [0.66, 0.5],
};

const toned = new Map();
/**
 * A colour as a push either side of mid grey, so laying it over with "overlay" moves the hue and the
 * brightness and leaves the darks dark. Straight colour lifts every shadow in the picture to fog.
 */
function tone(color, lift = 0, k = 1.1) {
  const key = `${color}|${lift}|${k}`;
  if (toned.has(key)) return toned.get(key);
  const c = color[0] === "#" ? [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)) : color.match(/[\d.]+/g).slice(0, 3).map(Number);
  const mean = (c[0] + c[1] + c[2]) / 3;
  const out = `rgb(${c.map((v) => Math.round(clamp(128 + lift + (v - mean) * k, 0, 255))).join(",")})`;
  if (toned.size > 400) toned.clear();
  toned.set(key, out);
  return out;
}

/** A sheet to paint the solid things on, lined up with the picture. */
export function openScenery(ctx) {
  const { width, height } = ctx.canvas;
  const g = sheet("solid", width, height, ctx.imageSmoothingEnabled);
  g.setTransform(ctx.getTransform());
  return g;
}

const round = new Map();
/** A soft round light, made once. */
function pool(rgb) {
  if (round.has(rgb)) return round.get(rgb);
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const f = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [at, a] of [[0, 1], [0.3, 0.62], [0.65, 0.2], [1, 0]]) f.addColorStop(at, `rgba(${rgb}, ${a})`);
  g.fillStyle = f;
  g.fillRect(0, 0, 128, 128);
  round.set(rgb, c);
  return c;
}

/** Every lamp that is lit just now: where, how far it reaches, its colour, how much. */
export function litLamps(state) {
  const out = [];
  for (const l of state.lamps || []) {
    if (!(l.on > 0)) continue;
    if (l.sort === "lantern") out.push([l.x + 12, l.y - 30, 120, "255, 150, 84", smooth(l.on)]);
    else out.push([l.x, l.y - 100, 170, "255, 206, 120", smooth(l.on)], [l.x, l.y - 4, 110, "255, 196, 110", 0.6 * smooth(l.on)]);
  }
  // The string along the Bay, lit one at a time as he comes: each has a pool on the boards under it.
  const m = state.level.marks?.find((q) => q.kind === "lanterns" && q.night > 0.02);
  if (m) for (let i = 0; i < 54; i++) {
    const x = m.x + 260 + i * 98;
    const on = clamp((state.player.x + 190 - x) / 120) * m.night;
    if (on > 0) out.push([x, m.y - 4, 84, "255, 192, 108", 0.75 * on]);
  }
  for (const c of state.level.checkpoints || []) if (c.activated) out.push([c.x + 8, c.y + 14, 96, "110, 238, 222", 0.7 * Math.min(1, (c.lit ?? 9) / 0.45)]);
  return out;
}
function pools(g, lamps, cam, how, much, vw, vh) {
  g.globalCompositeOperation = how;
  for (const [x, y, r, rgb, on] of lamps) {
    const [px, py] = [x - cam.x, y - cam.y];
    if (px < -r || px > vw + r || py < -r || py > vh + r) continue;
    g.globalAlpha = clamp(on * much);
    g.drawImage(pool(rgb), Math.round(px - r), Math.round(py - r), r * 2, r * 2);
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = "source-over";
}

/** Lights the sheet and lays it over the scene. */
export function closeScenery(ctx, g, { scene, air, state, cam, vw, vh, lit }) {
  const { width, height } = ctx.canvas;
  const flat = (from) => {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(from.canvas, 0, 0);
    ctx.restore();
  };
  const l = LIGHTS[scene];
  if (!lit || !l) return flat(g);
  const [edge, tint] = ON[scene] || [0.3, 0.2];
  // Only a low sun is strong enough to turn grey wood gold.
  const rich = scene === "bay" || scene === "estuary" ? 0.85 : 0.42;
  const lamps = litLamps(state);
  // On the wall behind first, then on whatever stands in front of it.
  ctx.save();
  pools(ctx, lamps, cam, "soft-light", 0.85, vw, vh);
  ctx.restore();

  shadeOnWall(ctx, g.canvas, scene);
  // Tinted as it stands over the scene, so whatever is half see-through takes the scene's colour and not a grey one.
  flat(g);
  const t = sheet("lit", width, height);
  t.drawImage(ctx.canvas, 0, 0);
  t.globalCompositeOperation = "overlay";
  const across = t.createLinearGradient(l.side < 0 ? 0 : width, 0, l.side < 0 ? width : 0, height);
  across.addColorStop(0, tone(l.near, 30, rich));
  across.addColorStop(0.45, tone(l.near, 6, rich));
  across.addColorStop(1, tone(l.far, -28, rich));
  t.globalAlpha = Math.min(1, tint * 1.9);
  t.fillStyle = across;
  t.fillRect(0, 0, width, height);
  if (air) {
    t.globalAlpha = clamp(air.much * 1.4);
    t.fillStyle = tone(`rgb(${air.rgb})`, -4, rich);
    t.fillRect(0, 0, width, height);
  }
  t.setTransform(ctx.getTransform());
  dapple(t, scene, cam, state.elapsed, vw, vh, Boolean(state.settings?.reducedMotion));
  pools(t, lamps, cam, "overlay", 0.8, vw, vh);
  pools(t, lamps, cam, "lighter", 0.2, vw, vh);
  t.setTransform(1, 0, 0, 1, 0, 0);
  // Only where there is something for it to fall on.
  t.globalAlpha = 1;
  t.globalCompositeOperation = "destination-in";
  t.drawImage(g.canvas, 0, 0);
  flat(t);

  // The side away from it is in shade: wide and soft on something thick, so a trunk is round and not a plank.
  const dark = sheet("shade", width, height);
  dark.drawImage(g.canvas, 0, 0);
  dark.globalCompositeOperation = "destination-out";
  for (const [reach, a] of [[9, 1], [4, 0.5]]) {
    dark.globalAlpha = a;
    dark.drawImage(g.canvas, l.side * reach, -Math.round(reach * 0.5));
  }
  dark.globalAlpha = 1;
  dark.globalCompositeOperation = "source-in";
  dark.fillStyle = "#1a1636";
  dark.fillRect(0, 0, width, height);
  dark.clearRect(0, height - 9, width, 9);
  dark.clearRect(l.side < 0 ? width - 9 : 0, 0, 9, height);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 0.3;
  ctx.drawImage(dark.canvas, 0, 0);
  ctx.restore();

  if (edge <= 0) return;
  // The edge that faces the light, just inside the dark outline.
  const band = (name, reach) => {
    const b = sheet(name, width, height);
    b.drawImage(g.canvas, 0, 0);
    b.globalCompositeOperation = "destination-out";
    b.drawImage(g.canvas, -l.side * reach, reach);
    return b;
  };
  const out = band("edge", 3);
  out.globalCompositeOperation = "source-over";
  out.drawImage(band("thin", 1).canvas, 0, 0);
  out.globalCompositeOperation = "source-in";
  const c = [1, 3, 5].map((i) => parseInt(l.edge.slice(i, i + 2), 16));
  out.fillStyle = `rgb(${c.map((v) => Math.round(v * Math.min(0.62, edge * 0.95))).join(",")})`;
  out.fillRect(0, 0, width, height);
  // Shadows and soft ends have no edge to catch it.
  out.globalCompositeOperation = "destination-in";
  for (let i = 0; i < 3; i++) out.drawImage(g.canvas, 0, 0);
  // The picture stops at its frame; the light doesn't.
  out.globalCompositeOperation = "source-over";
  out.clearRect(0, 0, width, 4);
  out.clearRect(l.side < 0 ? 0 : width - 4, 0, 4, height);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // It brightens whatever is there: pale wood shines, and a dark outline stays a dark outline.
  ctx.globalCompositeOperation = "color-dodge";
  ctx.drawImage(out.canvas, 0, 0);
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = 0.16;
  ctx.drawImage(out.canvas, 0, 0);
  ctx.restore();
}

/* ---------- Sunbeams he walks through ---------- */

/** [how far apart, how wide, how bright, colour, from, to]. They stand still in the world, so he goes in and out of them. */
const BEAMS = {
  office1: [620, 92, 0.2, "255, 232, 176"], office2: [700, 110, 0.17, "255, 236, 190"], office3: [760, 96, 0.16, "255, 222, 160"],
  duncan1: [980, 130, 0.12, "255, 244, 204", 0, 3100], river1: [780, 120, 0.13, "255, 248, 206"], river2: [860, 120, 0.12, "246, 250, 206"], river3: [820, 110, 0.13, "240, 252, 210"],
  trees1: [430, 84, 0.24, "240, 255, 190"], trees2: [560, 96, 0.24, "244, 252, 184"], trees4: [560, 104, 0.24, "255, 216, 130"], trees5: [430, 96, 0.2, "255, 190, 110"],
  trestle5: [640, 120, 0.14, "255, 226, 190"], owl1: [760, 128, 0.15, "255, 240, 190", 0, 3000], owl3: [820, 140, 0.17, "255, 206, 130"],
};
const TALL = 420;
const made = new Map();
function beam(wide, rgb, side) {
  const key = `${wide}|${rgb}|${side}`;
  if (made.has(key)) return made.get(key);
  const lean = Math.round(TALL * 0.42);
  const c = document.createElement("canvas");
  c.width = wide + lean;
  c.height = TALL;
  const g = c.getContext("2d");
  for (let y = 0; y < TALL; y += 2) {
    const at = side > 0 ? lean * (1 - y / TALL) : lean * (y / TALL);
    const f = g.createLinearGradient(at, 0, at + wide, 0);
    const a = Math.min(1, y / 40) * (1 - 0.55 * (y / TALL));
    f.addColorStop(0, `rgba(${rgb}, 0)`);
    f.addColorStop(0.3, `rgba(${rgb}, ${a})`);
    f.addColorStop(0.62, `rgba(${rgb}, ${a * 0.8})`);
    f.addColorStop(1, `rgba(${rgb}, 0)`);
    g.fillStyle = f;
    g.fillRect(at, y, wide, 2);
  }
  made.set(key, c);
  return c;
}
const spread = (n) => {
  const s = Math.sin(n * 91.7) * 4375.85;
  return s - Math.floor(s);
};
/** Where one beam meets the floor of the room, in the world. */
function each(level, side, from, to, fn) {
  const b = BEAMS[level.key];
  if (!b) return;
  const [every, wide, much, rgb, first = 0, last = Infinity] = b;
  for (let n = Math.floor(from / every) - 1; n * every < to + every; n++) {
    const x = n * every + spread(n + 3) * every * 0.45;
    if (x < first || x > last) continue;
    fn(x, wide, much * (0.7 + 0.5 * spread(n + 11)), rgb, n);
  }
}
/** 0 to 1: how much of a beam is on somebody standing here. */
export function inBeam(level, scene, x, y, cam) {
  const l = LIGHTS[scene];
  let best = 0;
  if (l) each(level, l.side, x - 500, x + 500, (bx, wide) => {
    // It leans, so where it is depends on how high up he is.
    const mid = bx + wide / 2 + l.side * 0.42 * (cam.y + 304 - y);
    best = Math.max(best, 1 - Math.abs(x - mid) / (wide * 0.5));
  });
  return smooth(clamp(best * 1.5));
}
export function drawBeams(ctx, level, scene, cam, t, vw, calm) {
  const l = LIGHTS[scene];
  if (!l) return;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  each(level, l.side, cam.x - 260, cam.x + vw + 260, (bx, wide, much, rgb, n) => {
    const pic = beam(wide, rgb, l.side);
    const lean = pic.width - wide;
    // Its foot is on the walking line; its top is 0.42 along for every one up.
    const foot = bx - cam.x;
    const x = l.side > 0 ? foot - lean * (1 - 304 / TALL) : foot - lean * (304 / TALL);
    ctx.globalAlpha = much * (calm ? 1 : 0.86 + 0.14 * Math.sin(t * 0.5 + n * 1.9));
    ctx.drawImage(pic, Math.round(x), 0);
    // Dust, only where there is light to see it by.
    ctx.fillStyle = `rgb(${rgb})`;
    for (let i = 0; i < 8; i++) {
      const v = (((spread(i + n * 5) - (calm ? 0 : t * 0.014 * (1 + (i % 3) * 0.5))) % 1) + 1) % 1;
      const y = 30 + v * 262;
      const at = foot + l.side * 0.42 * (304 - y) + wide * (0.22 + 0.5 * spread(i * 3 + n)) + (calm ? 0 : Math.sin(t * 0.7 + i * 2) * 5);
      ctx.globalAlpha = much * 2.6 * Math.abs(Math.sin(t * 0.6 + i));
      ctx.fillRect(Math.round(at), Math.round(y), i % 3 ? 1 : 2, i % 3 ? 1 : 2);
    }
  });
  ctx.restore();
}

/* ---------- The sky, in the water ---------- */

let sky = null;
/** The far half of the picture, before anybody is in it, very small. */
export function rememberSky(ctx) {
  const { width, height } = ctx.canvas;
  const g = sheet("sky", 40, 12, true);
  g.drawImage(ctx.canvas, 0, 0, width, height * 0.72, 0, 0, 40, 12);
  sky = g.canvas;
}
/** Laid over a stretch of water upside down: whatever colour the sky is, the water has some of it. */
export function skyOnWater(ctx, x, y, w, h, much = 0.42) {
  if (!sky || w <= 0 || h <= 0) return;
  const vw = ctx.canvas.width / (ctx.getTransform().a || 1);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.imageSmoothingEnabled = true;
  ctx.globalAlpha *= much;
  ctx.translate(0, y + h);
  ctx.scale(1, -1);
  ctx.drawImage(sky, 0, 0, 40, 12, 0, 0, vw, h * 1.4);
  ctx.restore();
}

/* ---------- Shadows by the hour ---------- */

/** [how long, how dark]. Short at noon, long when the sun is low, a smudge in fog. */
const CAST = {
  office: [10, 0.16], office_break: [8, 0.14], office_hall: [12, 0.16], downtown: [5, 0.1], station: [9, 0.2], river: [9, 0.16], marsh: [12, 0.18], trees: [12, 0.18], canopy: [18, 0.2],
  trestle: [6, 0.1], bluff: [10, 0.14], spire: [10, 0.14], tzouhalem: [16, 0.2], prevost: [4, 0.1], estuary: [34, 0.22], bay: [30, 0.22],
};
let hour = null;
export const setHour = (scene) => (scene || (sky = null), hour = scene && LIGHTS[scene] ? { side: LIGHTS[scene].side, long: CAST[scene]?.[0] || 0, dark: CAST[scene]?.[1] || 0 } : null);
/** Away from the light, along the floor, thinning out. `edges` keeps it on whatever he is standing on. */
export function longShadow(ctx, x, y, w, much, edges = null) {
  if (!hour?.long || much < 0.2) return;
  const n = 5;
  for (let i = 0; i < n; i++) {
    const reach = (hour.long * (i + 1)) / n;
    let a = x - w / 2 + 2 - (hour.side > 0 ? reach : 0);
    let b = x + w / 2 - 2 + (hour.side < 0 ? reach : 0);
    if (edges) [a, b] = [Math.max(a, edges[0]), Math.min(b, edges[1])];
    if (b <= a) continue;
    ctx.fillStyle = `rgba(16, 12, 34, ${((hour.dark * much) / 2.4).toFixed(3)})`;
    ctx.fillRect(Math.round(a), Math.round(y), Math.round(b - a), i < 2 ? 4 : 3);
  }
}

/* ---------- One mood into the next ---------- */

/** The rooms in order. Each leaves in the colours the next one opens in: [the shade, the light]. */
const ROOMS = ["office1", "office2", "office3", "duncan1", "duncan2", "duncan3", "duncan4", "duncan5", "duncan6", "river1", "river2", "river3", "river4", "river5", "river6", "trees1", "trees2", "trees3", "trees4", "trees5", "trestle1", "trestle2", "trestle3", "trestle4", "trestle5", "owl1", "owl2", "owl3", "bay"];
const MOODS = [
  ["#4a4168", "#ffe9c0"], ["#4c4266", "#ffe6b4"], ["#54405c", "#ffdca0"], ["#3d5078", "#fff2c8"],
  ["#40527a", "#f2ecd8"], ["#3c4a70", "#dfe4ee"], ["#384468", "#cfd8ea"], ["#343c66", "#c4cce8"], ["#30365e", "#cfd4d8"], ["#2f5560", "#f6f2cc"],
  ["#2c5458", "#eef4c8"], ["#2a5056", "#def0d0"], ["#284c58", "#cfe8dc"], ["#264656", "#bfe0e0"], ["#28405a", "#cfdcd4"], ["#24443c", "#eef4b8"],
  ["#28463a", "#f0f0b0"], ["#34402e", "#f6e6a0"], ["#40361e", "#ffdc90"], ["#4a2c24", "#ffc87c"], ["#38405c", "#f0ddc8"],
  ["#36425e", "#d8e4f0"], ["#363c60", "#d0d8f0"], ["#38365e", "#d0ccec"], ["#40345a", "#dcc8e4"], ["#4a3e50", "#ffe0b8"],
  ["#46405a", "#ffe6a8"], ["#2a2a5c", "#c0c8f4"], ["#54344e", "#ffcf8c"], ["#28285a", "#d8c8f4"],
];
const hexed = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const blend = (a, b, u) => {
  const [p, q] = [hexed(a), hexed(b)];
  return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * u)).join(",")})`;
};
export function moodAt(key, u) {
  const i = ROOMS.indexOf(key);
  if (i < 0) return null;
  return [0, 1].map((n) => blend(MOODS[i][n], MOODS[i + 1][n], clamp(u)));
}
let rim = null;
function corners() {
  if (rim) return rim;
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 360;
  const g = c.getContext("2d");
  const f = g.createRadialGradient(320, 176, 250, 320, 180, 420);
  f.addColorStop(0, "rgba(18, 14, 40, 0)");
  f.addColorStop(1, "rgba(18, 14, 40, 0.2)");
  g.fillStyle = f;
  g.fillRect(0, 0, 640, 360);
  return (rim = c);
}
/** The last thing over the picture, under the words. */
export function drawMood(ctx, level, x, vw, vh) {
  const m = moodAt(level.key, x / Math.max(1, level.width));
  if (!m) return;
  ctx.save();
  ctx.globalCompositeOperation = "overlay";
  const f = ctx.createLinearGradient(0, 0, 0, vh);
  f.addColorStop(0, tone(m[1], 2, 0.3)); // a blue sky pushed towards gold goes green
  f.addColorStop(0.5, tone(m[1], 6, 0.9));
  f.addColorStop(1, tone(m[0], -14, 0.9));
  ctx.globalAlpha = 0.42;
  ctx.fillStyle = f;
  ctx.fillRect(0, 0, vw, vh);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.drawImage(corners(), 0, 0, vw, vh);
  ctx.restore();
}
