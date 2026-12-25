/**
 * How the moving parts of a place look: awnings, logs, limbs, crates, cliffs, doors.
 * Finished art is used where there is any; the rest is drawn here in the same pixels.
 * Nothing in this file changes the rules.
 */
import { drawRoller } from "./logs.js";
import { drawLog } from "../interludes/stage.js";
import { showPiece } from "./showstopper_art.js";
import { drawSheet, picture } from "./sheets.js";
import { column, hasStrip, strip } from "./painted.js";
import { drawParcelThing, drawRoomPiece } from "./room_art.js";
import { drawPainted, drawShoved } from "./painted_pieces.js";
import { drawVine, drawBark, drawBranch, growth } from "./bark.js";
import { drawRock, rockArt, rockTone } from "./rock.js";
import { platformDip } from "./feel.js";
import { inked } from "./ink.js";
import { named } from "./lettering.js";
import { drawBench, drawCabinet, drawCounter, drawCrate, drawDesk, drawPost, drawTable } from "./furniture.js";
import { edgeOf, lightNow } from "./light.js";
import { bend } from "./wind.js";

const INK = "#1c1626";
const PAPER = "#fbf3df";
export const box = (ctx, color, x, y, w, h) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
export const poly = (ctx, color, ...pts) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
};
const line = (ctx, color, width, ...pts) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
};
export const hash = (n) => ((Math.imul(Math.round(n), 2654435761) >>> 0) % 997) / 997;
const slab = (ctx, x, y, w, h, [dark, mid, light]) => {
  box(ctx, INK, x, y, w, h);
  box(ctx, mid, x + 1, y + 1, w - 2, h - 2);
  box(ctx, light, x + 1, y + 1, w - 2, 2);
  box(ctx, dark, x + 1, y + h - 3, w - 2, 2);
};

/* ---------- Art, trimmed to its painted edge so nothing ever hovers ---------- */

const trimmed = new Map();
export function trim(img) {
  if (!img) return null;
  if (trimmed.has(img)) return trimmed.get(img);
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const { data } = g.getImageData(0, 0, c.width, c.height);
  let [l, t, r, b] = [c.width, c.height, -1, -1];
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    if (data[(y * c.width + x) * 4 + 3] < 40) continue;
    l = Math.min(l, x);
    r = Math.max(r, x);
    t = Math.min(t, y);
    b = Math.max(b, y);
  }
  const out = r < 0 ? { x: 0, y: 0, w: c.width, h: c.height } : { x: l, y: t, w: r - l + 1, h: b - t + 1 };
  trimmed.set(img, out);
  return out;
}

/** Draws a picture standing on `base`, centred on x. */
export function standArt(ctx, img, x, base, h, { w, flip = false, alpha = 1, scaleY = 1 } = {}) {
  if (!img) return false;
  const t = trim(img);
  const dh = h || t.h;
  const dw = w || (t.w / t.h) * dh;
  ctx.save();
  ctx.globalAlpha *= alpha;
  const pic = inked(img, t.x, t.y, t.w, t.h, Math.round(dw), Math.round(dh));
  ctx.translate(Math.round(x), Math.round(base));
  ctx.scale(flip ? -1 : 1, scaleY);
  ctx.drawImage(pic, Math.round(-dw / 2) - 1, -Math.round(dh) - 1);
  if (alpha === 1) {
    const edge = edgeOf(pic, flip);
    if (edge) {
      ctx.globalAlpha *= lightNow().much * 0.8;
      ctx.drawImage(edge, Math.round(-dw / 2) - 1, -Math.round(dh) - 1);
    }
  }
  ctx.restore();
  return true;
}

/* ---------- Office ---------- */

const WOOD = ["#5e3219", "#a35c2b", "#e0a05c"];

function drawer(ctx, p, x, y) {
  box(ctx, INK, x, y, p.w, 16);
  box(ctx, "#8d9da3", x + 1, y + 1, p.w - 2, 14);
  box(ctx, "#cfd9db", x + 1, y + 1, p.w - 2, 2);
  box(ctx, PAPER, x + 8, y + 5, 18, 6);
  box(ctx, "#2f383d", x + p.w - 24, y + 8, 14, 3);
  for (let i = 0; i < 4; i++) box(ctx, ["#e9c46a", "#d9785f", PAPER, "#7fb2a8"][i], x + 6 + i * 12, y - 4, 9, 4);
}

function paperPile(ctx, p, x, y) {
  for (let i = 0; i * 5 < p.h && y + i * 5 < 372; i++) {
    const shift = Math.round((hash(p.x + i * 31) - 0.5) * 8);
    box(ctx, "#b9b1a0", x + shift, y + i * 5, p.w, 5);
    box(ctx, i % 4 === 2 ? "#e6dcc6" : PAPER, x + shift, y + i * 5, p.w, 4);
    if (i % 3 === 0) box(ctx, "#a7a59c", x + shift + 8, y + i * 5 + 1, p.w * 0.4, 1);
  }
}

function chair(ctx, p, x, y, art, t) {
  const roll = p.glide?.leg ? Math.sin(t * 30) : 0;
  if (!standArt(ctx, art.spark_office_chair, x + p.w / 2, y + 22 + roll * 0.6, 62)) slab(ctx, x, y, p.w, 12, WOOD);
  slab(ctx, x + 4, y - 1, p.w - 8, 8, ["#20242c", "#3d4452", "#6d7788"]);
}

function lift(ctx, p, x, y) {
  box(ctx, "rgba(255, 226, 160, 0.22)", x + 4, y - 92, p.w - 8, 92);
  for (const lx of [x, x + p.w - 5]) {
    box(ctx, INK, lx, y - 96, 5, 96);
    box(ctx, "#b98a4e", lx + 1, y - 96, 3, 96);
  }
  slab(ctx, x, y - 104, p.w, 10, ["#6d4a26", "#c2914f", "#ffe0a0"]);
  slab(ctx, x, y, p.w, 14, ["#6d4a26", "#c2914f", "#ffe0a0"]);
  box(ctx, INK, x + p.w / 2 - 1, y - 700, 2, 596);
}

function looseThing(ctx, p, x, y, t, level) {
  const { push } = p;
  const waiting = push.state === undefined || push.state === "rest";
  const wobble = waiting && push.near && !push.stuck ? Math.sin(t * 16) * 0.05 : 0;
  const { w, h } = p;
  ctx.save();
  ctx.translate(Math.round(x + w / 2), Math.round(y + h));
  if (push.state === "rolling" && p.look !== "pencil") ctx.rotate(Math.sin(t * 14) * 0.35);
  if (push.state === "falling") ctx.rotate((push.fallTime || 0) * 5);
  ctx.rotate(wobble);
  ctx.translate(-w / 2, -h);
  const b = (c, ...r) => box(ctx, c, ...r);
  if (p.look === "pencil") {
    b(INK, 0, 0, 20, 8);
    b("#ffd447", 3, 1, 14, 6);
    b("#fff0a8", 3, 2, 14, 1);
    b("#e88f8f", 0, 1, 3, 6);
    poly(ctx, "#f0cf9a", [18, 0], [25, 4], [18, 8]);
    b(INK, 23, 3, 3, 2);
  } else if (p.look === "mug") {
    b(INK, -1, -1, 17, 24);
    b("#d9785f", 0, 0, 15, 22);
    b("#f2a48e", 1, 0, 3, 22);
    b("#4a2c1e", 1, 1, 13, 3);
    b(INK, 15, 5, 5, 11);
    b("#d9785f", 15, 7, 3, 7);
  } else if (p.look === "jug") {
    b(INK, 9, -2, 14, 14);
    b(INK, 0, 9, w, h - 9);
    b("#bfe3f0", 11, 0, 10, 12);
    b("#8cc6de", 2, 11, w - 4, h - 13);
    b("#4f9fc4", 2, 22, w - 4, h - 24);
    b("#eefaff", 5, 14, 3, 22);
  } else if (p.look === "plant") {
    b(INK, 5, 22, 30, 26);
    b("#c46a3c", 7, 24, 26, 22);
    b("#e08d5a", 7, 24, 26, 4);
    for (const [a, c, s] of [[2, 2, "#2f6d3c"], [12, -10, "#4c9650"], [26, -8, "#3c8045"], [38, 4, "#2f6d3c"], [20, -16, "#69b25f"]]) poly(ctx, s, [17, 25], [a - 5, c + 9], [a, c], [23, 25]);
  } else if (p.look === "stop") {
    poly(ctx, INK, [-1, 13], [w + 1, 13], [w + 1, 9], [2, -1]);
    poly(ctx, "#d9785f", [1, 12], [w, 12], [w, 9], [3, 1]);
  } else if (p.look === "boulder") {
    ctx.drawImage(rockArt(44, 48, 3, rockTone(level), "boulder").canvas, -5, 0);
  } else {
    b(INK, 0, 0, w, h);
    b("#4f7f9b", 2, 2, w - 4, h - 4);
    b("#86b4ca", 2, 2, w - 4, 3);
    b(PAPER, 9, 10, w - 18, 14);
    b("#8d3626", 12, 14, w - 24, 2);
    b("#8d3626", 12, 18, w - 28, 2);
    b("#2b4c60", 14, 32, w - 28, 5);
  }
  ctx.restore();
  if (waiting && push.near && !push.stuck) {
    const k = Math.floor(t * 3) % 2;
    for (let i = 0; i < 2; i++) poly(ctx, "#fff3cf", [x + w / 2 - 6 + i * 8 + k, y - 16], [x + w / 2 + i * 8 + k, y - 12], [x + w / 2 - 6 + i * 8 + k, y - 8]);
  }
}

/* ---------- Downtown ---------- */

const CLOTHS = [["#d9415d", "#ff7d8c", "#982741"], ["#2f8f86", "#62c4b4", "#1c5f5c"], ["#e0912f", "#ffc266", "#9c5b16"]];

/** Our own office wallpaper over our own panelling. */
function plaster(ctx, art, p, x, y) {
  const paper = art?.spark_office_wall;
  const panel = art?.spark_office_tiles;
  if (!paper || !panel) return false;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, p.w, p.h);
  ctx.clip();
  for (let dy = Math.max(0, Math.floor(-y / 32) * 32); dy < p.h && y + dy < 1120; dy += 32) for (let dx = Math.max(0, Math.floor(-x / 32) * 32); dx < p.w && x + dx < 700; dx += 32) {
    ctx.drawImage(p.h - dy <= 64 ? panel : paper, x + dx, y + dy);
  }
  ctx.fillStyle = "rgba(52, 40, 58, 0.5)";
  ctx.fillRect(x, y, p.w, p.h);
  ctx.restore();
  box(ctx, INK, x, y, p.w, 2);
  box(ctx, INK, x, y + p.h - 3, p.w, 3);
  box(ctx, INK, x, y, 2, p.h);
  box(ctx, INK, x + p.w - 2, y, 2, p.h);
  return true;
}

function awning(ctx, p, x, y, bounce, level) {
  if (p.crank && p.open < 0.98) {
    // Wound in: a roll of cloth on a bar, and plainly not something to land on.
    const roll = 1 - p.open;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, Math.max(0.34, p.open));
    awning(ctx, { ...p, crank: null }, 0, 0, 0, level);
    ctx.restore();
    if (roll > 0.35) {
      box(ctx, INK, x, y, p.w, 10);
      box(ctx, "#aab7bc", x + 2, y + 2, p.w - 4, 6);
    }
    return;
  }
  const strain = Math.sin(Math.min(1, bounce) * Math.PI);
  const sag = strain * 10;
  const [base, light, dark] = CLOTHS[Math.floor(hash(p.x + 5) * 3)];
  const ground = level.ground ?? 304;
  for (const sx of [x + 3, x + p.w - 6]) {
    box(ctx, INK, sx - 1, y + 16, 5, Math.max(0, ground - p.y - 16));
    box(ctx, "#7f8d95", sx, y + 16, 2, Math.max(0, ground - p.y - 16));
  }
  const n = Math.round(p.w / 14);
  const w = p.w / n;
  for (let i = 0; i < n; i++) {
    const dip = Math.round(sag * Math.sin(((i + 0.5) / n) * Math.PI));
    const sx = Math.round(x + i * w);
    const sw = Math.round(x + (i + 1) * w) - sx;
    const on = i % 2 === 0;
    box(ctx, INK, sx - (i ? 0 : 1), y + dip - 1, sw + (i ? 0 : 1) + (i === n - 1 ? 1 : 0), 24);
    box(ctx, on ? base : PAPER, sx, y + dip, sw, 18);
    box(ctx, on ? light : "#ffffff", sx, y + dip, sw, 3);
    box(ctx, on ? dark : "#d8cdb4", sx, y + dip + 14, sw, 3);
    box(ctx, on ? base : PAPER, sx + 1, y + dip + 18, sw - 2, 6);
  }
  // Bold bands say how strong: one, two or three.
  for (let i = 0; i < p.stripes; i++) {
    box(ctx, INK, x + p.w / 2 - 12, y + sag + 27 + i * 5, 24, 3);
    box(ctx, "#ffd447", x + p.w / 2 - 11, y + sag + 27 + i * 5, 22, 2);
  }
}

function juniper(ctx, p, x, y, bounce) {
  const sag = Math.sin(Math.min(1, bounce) * Math.PI) * 9;
  box(ctx, "#4a3a30", x + p.w / 2 - 5, y + 14, 10, 340 - y);
  for (let i = 0; i < 15; i++) {
    const a = i / 14;
    const bx = x + a * p.w;
    const by = y + 8 + sag - Math.sin(a * Math.PI) * 5;
    const r = 9 + hash(p.x + i) * 5;
    ctx.fillStyle = INK;
    ctx.fillRect(bx - r, by - r * 0.6 - 1, r * 2, r * 1.5 + 2);
    ctx.fillStyle = ["#40624e", "#527a5d", "#6a9470"][i % 3];
    ctx.fillRect(bx - r + 1, by - r * 0.6, r * 2 - 2, r * 1.5);
  }
  for (let i = 0; i < 12; i++) box(ctx, i % 3 ? "#8fb98d" : "#7e9fd0", x + hash(i + p.x) * (p.w - 6), y - 1 + sag + hash(i * 3) * 14, 4, 3);
}

/** A steel canopy on two thin posts, so it is plainly standing on something. */
function canopy(ctx, p, x, y, level) {
  p.footing ??= [12, p.w - 14].map((k) => level.platforms.reduce((best, q) => (q !== p && !q.oneWay && !q.hidden && q.y > p.y && p.x + k > q.x && p.x + k < q.x + q.w ? Math.min(best, q.y) : best), 346));
  p.footing.forEach((foot, i) => {
    const k = x + [12, p.w - 14][i];
    box(ctx, INK, k - 1, y + 9, 5, foot - p.y - 9);
    box(ctx, "#66757f", k, y + 9, 2, foot - p.y - 9);
    box(ctx, INK, k - 4, y + foot - p.y - 4, 11, 4);
    line(ctx, INK, 3, [k + 1, y + 30], [k + (i ? -15 : 17), y + 10]);
  });
  slab(ctx, x, y, p.w, 10, ["#46545e", "#8496a0", "#cbd8dc"]);
  for (let i = 10; i < p.w - 6; i += 22) box(ctx, "#5d6d77", x + i, y + 4, 2, 2);
}

function planter(ctx, p, x, y) {
  box(ctx, INK, x, y + 6, p.w, p.h - 6);
  box(ctx, "#a2583f", x + 1, y + 7, p.w - 2, p.h - 8);
  box(ctx, "#cc7d5c", x + 1, y + 7, p.w - 2, 4);
  for (let i = 0; i < p.w / 5; i++) {
    const gx = x + 3 + i * 5;
    const gh = 7 + hash(p.x + i) * 7;
    box(ctx, i % 2 ? "#4c8f4a" : "#357040", gx, y + 7 - gh, 4, gh);
    if (i % 3 === 0) box(ctx, ["#ffd447", "#ff8fb0", "#ffffff"][i % 9 / 3], gx, y + 4 - gh, 4, 4);
  }
}

function laundry(ctx, p, x, y, t) {
  line(ctx, INK, 2, [x - 30, y + 2], [x + p.w + 30, y + 2]);
  const cols = ["#e8b9a0", "#9cc3cf", "#efe3bd"];
  for (let i = 0; i < 3; i++) {
    const w = p.w / 3 - 2;
    const s = Math.round(Math.sin(t * 2 + i + p.x) * 1.4 + bend(p.x + i * 30) * 5);
    box(ctx, INK, x + i * (w + 3), y, w + 2, 26 + (i % 2) * 6);
    box(ctx, cols[(i + Math.round(p.y / 48)) % 3], x + i * (w + 3) + 1 + (s >> 1), y + 1, w, 24 + (i % 2) * 6);
  }
  box(ctx, "#fff7e4", x, y, p.w, 3);
}

function brick(ctx, p, x, y, vh) {
  const top = Math.max(-16, y);
  const bottom = Math.min(vh + 8, y + p.h);
  box(ctx, INK, x, top, p.w, bottom - top);
  const from = Math.max(0, Math.floor((top - y) / 8));
  for (let r = from; y + r * 8 < bottom; r++) for (let i = -1; i < p.w / 16; i++) {
    const bx = i * 16 + (r % 2) * 8;
    const l = Math.max(2, bx);
    const e = Math.min(p.w - 2, bx + 15);
    if (e > l) box(ctx, ["#83493f", "#935648", "#744038", "#9c6050"][Math.floor(hash(p.x + i * 13 + r * 71) * 4)], x + l, y + r * 8, e - l, 7);
  }
  slab(ctx, x - 3, y, p.w + 6, 8, ["#6c757b", "#a9b2b5", "#e2e7e5"]);
}

function roof(ctx, p, x, y, vh) {
  if (!p.bridge) {
    brick(ctx, p, x, y, vh);
    for (let wy = y + 34; wy < Math.min(vh, y + p.h - 40); wy += 62) for (let wx = 22; wx < p.w - 40; wx += 54) {
      box(ctx, INK, x + wx - 2, wy - 2, 30, 40);
      box(ctx, hash(p.x + wx + p.y) > 0.4 ? "#ffd98a" : "#4b6176", x + wx, wy, 26, 36);
      box(ctx, INK, x + wx + 12, wy, 2, 36);
      box(ctx, INK, x + wx, wy + 16, 26, 2);
    }
  } else {
    box(ctx, INK, x, y, p.w, 46);
    box(ctx, "#935648", x + 2, y + 2, p.w - 4, 42);
    for (const l of [x + 8, x + p.w - 22]) brick(ctx, { x: l, w: 14, h: 192 }, l, y + 46, vh);
  }
  slab(ctx, x - 4, y, p.w + 8, 11, ["#4a5560", "#7b8993", "#c3ced3"]);
}

function vent(ctx, p, x, y) {
  slab(ctx, x + 4, y + 8, p.w - 8, p.h - 8, ["#5a666d", "#97a5ab", "#d3dde0"]);
  slab(ctx, x, y, p.w, 9, ["#5a666d", "#aab7bc", "#eaf0f0"]);
  for (let i = 0; i < 3; i++) box(ctx, "#4c585f", x + 9, y + 14 + i * 5, p.w - 18, 2);
}

export function drawBus(ctx, p, x, y, bounce, t) {
  const sag = Math.sin(Math.min(1, bounce) * Math.PI) * 6;
  const by = y + sag;
  const cell = 4 + (Math.floor(t * 5) % 2);
  const wheels = y + p.h + 7 + sag * 0.4;
  if (picture("ss_street_traffic")) {
    // The tall ones are double-deckers: the same bus twice, the top one without its wheels.
    if (p.y < 230) {
      drawSheet(ctx, "ss_street_traffic", cell, x + p.w / 2, wheels + 32, { scale: p.w / 113 });
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - 20, y - 30, p.w + 40, 30 + p.h - 16);
      ctx.clip();
      drawSheet(ctx, "ss_street_traffic", cell, x + p.w / 2, wheels, { scale: p.w / 113 });
      ctx.restore();
    } else drawSheet(ctx, "ss_street_traffic", cell, x + p.w / 2, wheels, { scale: p.w / 113 });
    return;
  }
  const h = p.h - 6 - sag;
  box(ctx, INK, x, by, p.w, h + 2);
  box(ctx, "#f4f1e6", x + 2, by + 2, p.w - 4, h - 2);
  box(ctx, "#ffffff", x + 2, by + 2, p.w - 4, 3);
  box(ctx, "#2277b8", x + 2, by + 34, p.w - 4, h - 36);
  box(ctx, "#4cb072", x + 2, by + 31, p.w - 4, 4);
  for (let i = 0; i < 6; i++) {
    box(ctx, INK, x + 10 + i * 24, by + 10, 21, 18);
    box(ctx, "#a7d9e8", x + 11 + i * 24, by + 11, 19, 16);
    box(ctx, "#e2f5fa", x + 12 + i * 24, by + 12, 6, 6);
  }
  box(ctx, INK, x + p.w - 22, by + 9, 21, 26);
  box(ctx, "#c4ebf5", x + p.w - 20, by + 11, 18, 22);
  box(ctx, INK, x + 58, by - 2, 62, 12);
  ctx.fillStyle = "#ffc94a";
  ctx.font = named(12);
  ctx.textAlign = "center";
  ctx.fillText("7 EAST", x + 89, by + 8);
  box(ctx, "#fff2b0", x + p.w - 5, by + 40, 5, 6);
  for (const wx of [28, p.w - 42]) {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(x + wx, y + p.h - 1, 10, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#9aa4aa";
    ctx.beginPath();
    ctx.arc(x + wx, y + p.h - 1, 4, 0, 7);
    ctx.fill();
    line(ctx, INK, 2, [x + wx - Math.cos(t * 12) * 4, y + p.h - 1 - Math.sin(t * 12) * 4], [x + wx + Math.cos(t * 12) * 4, y + p.h - 1 + Math.sin(t * 12) * 4]);
  }
}

/* ---------- Logs ---------- */

const BARK = {
  rider: ["#8a6238", "#cf9f66", "#f4d9a8"], sinker: ["#241a1a", "#4a3630", "#6e564a"],
  roller: ["#7c4d28", "#b97c45", "#e3ad72"], jam: ["#5b3f2a", "#8f6844", "#c79a69"], keylog: ["#94501f", "#e08a3a", "#ffd08a"],
};

function log(ctx, p, x, y, t) {
  const kind = p.log || p.look;
  const shiver = p.sink && p.sinkTimer > p.sink.delay * 0.45 ? Math.sin(t * 50) * 1.5 : 0;
  const bob = p.glide || p.kind || p.sinkTimer ? 0 : Math.sin(t * 1.8 + p.x) * 1;
  const lx = Math.round(x + shiver);
  const ly = Math.round(y + bob);
  const c = BARK[kind] || BARK.rider;
  const h = Math.min(p.h, 20);
  box(ctx, INK, lx - 1, ly, p.w + 2, h);
  box(ctx, INK, lx + 2, ly - 1, p.w - 4, h + 2);
  box(ctx, c[1], lx, ly + 1, p.w, h - 2);
  box(ctx, c[2], lx + 2, ly, p.w - 4, 4);
  box(ctx, c[0], lx + 1, ly + h - 5, p.w - 2, 4);
  if (kind === "roller") {
    drawRoller(ctx, lx, ly, p.w, h, p.spin || 0, (p.grain ??= Math.round(p.x)));
    const dir = Math.sign(p.roll || 0) || Math.sign(p.nextRoll || 0);
    if (dir && (p.roll || Math.floor(t * 8) % 2)) for (const k of [-14, 0, 14]) {
      const mx = lx + p.w / 2 + k;
      poly(ctx, INK, [mx - 6 * dir, ly - 17], [mx + 6 * dir, ly - 11], [mx - 6 * dir, ly - 5]);
      poly(ctx, "#ffd447", [mx - 4 * dir, ly - 14], [mx + 3 * dir, ly - 11], [mx - 4 * dir, ly - 8]);
    }
  } else for (let i = 0; i < p.w / 18 - 1; i++) box(ctx, c[0], lx + 10 + i * 18, ly + 6 + (i % 3) * 3, 10, 2);
  if (kind !== "roller") for (const ex of [lx, lx + p.w - 7]) {
    box(ctx, INK, ex - 1, ly, 9, h);
    box(ctx, "#ecc692", ex, ly + 2, 7, h - 4);
    box(ctx, "#b98852", ex + 2, ly + 5, 3, h - 10);
  }
  if (kind === "sinker") for (let i = 0; i < p.w / 24; i++) box(ctx, i % 2 ? "#a9dbe2" : "#e6fbff", lx + 9 + i * 22 + Math.sin(t * 3 + i) * 3, ly + 5 + (i % 2) * 5, 13, 2);
}

function jam(ctx, p, x, y) {
  // Painted ones, each sawn off square, lying on one another any old how.
  for (let row = 2; row >= 0; row--) for (let i = 0; i < 3; i++) {
    const w = Math.round(p.w / 3 + 18);
    const lx = Math.max(-4, Math.round(i * (p.w / 3) - 9 + (row % 2) * 12));
    drawLog(ctx, (i * 2 + row) % 3, Math.round(x) + lx, Math.round(y) + row * 14, Math.min(p.w + 5, lx + w) - lx);
  }
}

/** A raft of river roots with one enormous maple leaf for a sail. It bellies out when it is moving. */
function sail(ctx, p, x, y, t) {
  // The raft from the otter's own sheet: the sail fills as he goes.
  if (drawSheet(ctx, "ss_otter_props", p.glide?.leg > 0 ? 6 + (Math.floor(t * 5) % 2) : p.glide?.freed ? 5 : 4, x + p.w / 2, y + 19, { scale: 1.6 })) return;
  const puff = p.glide?.freed || (p.blown && p.dx > 0) ? 10 : 4 + Math.sin(t * 2) * 2;
  const mid = x + p.w / 2 - 8;
  box(ctx, INK, mid - 3, y - 92, 8, 94);
  box(ctx, "#6e4b36", mid - 1, y - 91, 4, 92);
  // Half the leaf, bellying to the right: tip, three lobes, stem.
  const leaf = (k, dy, color) => poly(ctx, color,
    [mid, y - 90 + dy], [mid + 16 * k, y - 80 + dy], [mid + 24 * k, y - 90 + dy], [mid + 30 * k + puff, y - 72 + dy],
    [mid + 48 * k + puff, y - 70 + dy], [mid + 36 * k + puff, y - 54 + dy], [mid + 44 * k + puff, y - 38 + dy], [mid + 24 * k + puff, y - 36 + dy],
    [mid + 18 * k, y - 24 + dy], [mid, y - 28 + dy]);
  leaf(1.1, 1, INK);
  leaf(1, 0, "#d97b3a");
  leaf(0.62, 0, "#eda14a");
  ctx.strokeStyle = "#a34e2c";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (const [dx, dy] of [[26, -86], [44, -68], [38, -42]]) {
    ctx.moveTo(mid + 3, y - 56);
    ctx.lineTo(mid + dx + puff * 0.8, y + dy);
  }
  ctx.stroke();
  // The raft: three roots lashed together.
  box(ctx, INK, x - 3, y - 1, p.w + 6, 17);
  box(ctx, "#8a5a34", x - 1, y + 1, p.w + 2, 13);
  box(ctx, "#cf9f66", x - 1, y + 1, p.w + 2, 3);
  box(ctx, "#5c3b24", x - 1, y + 8, p.w + 2, 2);
  for (const dx of [14, p.w - 20]) box(ctx, "#edcf9c", x + dx, y, 6, 15);
}

/* ---------- Trees ---------- */

function limb(ctx, p, x, y, t, green = true) {
  const cracked = p.kind === "branch";
  const loose = cracked && p.state !== "lodged" && p.look !== "amber";
  const shake = p.state === "cracking" ? Math.round(Math.sin(t * 60) * 2) : 0;
  const ly = y + shake;
  const [d, m, l] = loose ? ["#7d5836", "#b98c5c", "#edcf9c"] : p.look === "flex" ? ["#3b4f2a", "#6f8f45", "#a9cd6b"] : ["#33241b", "#6a4a34", "#94694a"];
  const h = p.look === "bough" ? 16 : 14;
  poly(ctx, INK, [x - 2, ly - 1], [x + p.w + 2, ly - 1], [x + p.w + 2, ly + h - 3], [x + p.w - 14, ly + h + 1], [x + 14, ly + h + 1], [x - 2, ly + h - 3]);
  box(ctx, m, x, ly, p.w, h - 4);
  box(ctx, d, x + 8, ly + h - 5, p.w - 16, 4);
  box(ctx, l, x, ly, p.w, 3);
  for (let i = 0; i < p.w / 26 - 1; i++) box(ctx, d, x + 12 + i * 26, ly + 5 + (i % 2) * 3, 13, 2);
  if (loose) {
    const gx = x + p.w * 0.42;
    poly(ctx, "#fff0cb", [gx - 4, ly], [gx + 18, ly], [gx + 11, ly + h], [gx + 1, ly + h]);
    line(ctx, INK, 2, [gx + 9, ly - 1], [gx + 4, ly + 5], [gx + 11, ly + 9], [gx + 6, ly + h]);
    if (p.state === "cracking") for (let i = 0; i < 4; i++) box(ctx, "#fff0cb", gx + Math.sin(t * 40 + i * 2) * 12, ly + h + ((t * 90 + i * 9) % 22), 3, 3);
  } else if (cracked && p.look !== "amber") {
    for (const s of [-1, 1]) {
      const ex = s < 0 ? x : x + p.w;
      poly(ctx, "#fff0cb", [ex, ly], [ex + 7 * s, ly + 3], [ex + 2 * s, ly + 6], [ex + 8 * s, ly + 10], [ex, ly + h - 2]);
    }
  }
  if (p.look === "amber") {
    const k = 0.5 + 0.5 * Math.sin(t * 2 + p.x);
    box(ctx, "#8a4305", x + 8, ly, p.w - 16, 8);
    box(ctx, "#e8890c", x + 9, ly - 1, p.w - 18, 6);
    box(ctx, "#ffd06a", x + 14, ly, p.w - 34, 2);
    for (let i = 0; i < p.w / 22 - 1; i++) {
      const dh = 8 + hash(p.x + i) * 11 + k * 2;
      box(ctx, "#b05f07", x + 14 + i * 22, ly + 6, 6, dh);
      box(ctx, "#ffb63d", x + 15 + i * 22, ly + 6, 3, dh - 2);
    }
  } else if (green && !loose) {
    for (let i = 0; i <= p.w / 15; i++) {
      const mx = x + i * 15 - 3;
      const mh = 3 + hash(p.x + i * 7) * 4;
      box(ctx, i % 2 ? "#4f7a3a" : "#6c9c48", mx, ly - 2, 13, mh);
      if (i % 3 === 1) box(ctx, "#3a5f2e", mx + 4, ly + h - 2, 3, 6 + hash(p.x + i) * 10);
    }
  }
  if (p.spring) for (let i = 0; i < 2; i++) {
    const ax = x + p.w / 2;
    line(ctx, "#fff3cf", 3, [ax - 8, ly - 7 - i * 6], [ax, ly - 12 - i * 6], [ax + 8, ly - 7 - i * 6]);
  }
}

function trunk(ctx, art, p, x, y, vh, level) {
  // One he can get past underneath still goes down to the ground: the rest of it is further back, in the shade.
  if (p.foot === undefined) p.foot = Math.min(level.height, ...level.platforms.filter((q) => q !== p && q.x < p.x + p.w && q.x + q.w > p.x && q.y >= p.y + p.h - 2).map((q) => q.y));
  const from = y + p.h;
  const to = Math.min(vh + 8, y + p.foot - p.y);
  if (to > from + 4 && from < vh) {
    drawBark(ctx, art, x + 4, p.w - 8, Math.max(-8, from - 6), to, y);
    ctx.fillStyle = "rgba(38, 34, 30, 0.5)";
    ctx.fillRect(x + 3, Math.max(-8, from - 6), p.w - 6, to - Math.max(-8, from - 6));
    // The front of the tree throws its shade on the part further back, so it is not one trunk cut in two.
    const shade = ctx.createLinearGradient(0, from, 0, from + 34);
    shade.addColorStop(0, "rgba(12, 8, 18, 0.75)");
    shade.addColorStop(1, "rgba(12, 8, 18, 0)");
    ctx.fillStyle = shade;
    ctx.fillRect(x + 3, from, p.w - 6, Math.min(34, to - from));
    // A low way through has a rounded top and sides of bark, like something a tree would grow.
    const floor = y + p.foot - p.y;
    if (floor - from < 130 && p.w >= 60) {
      const arch = () => {
        const r = p.w / 2 - 8;
        ctx.moveTo(x + 8, floor);
        ctx.lineTo(x + 8, from + 34);
        ctx.ellipse(x + p.w / 2, from + 34, r, 28, 0, Math.PI, 0);
        ctx.lineTo(x + p.w - 8, floor);
      };
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - 2, from - 2, p.w + 4, floor - from + 2);
      arch();
      ctx.closePath();
      ctx.clip("evenodd");
      drawBark(ctx, art, x, p.w, Math.max(-8, from - 2), to, y);
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      arch();
      ctx.stroke();
    }
  }
  drawBark(ctx, art, x, p.w, Math.max(-8, y), Math.min(vh + 8, y + p.h), y);
  if (y > -20 && !strip(ctx, "mountain2", x, y, p.w, { over: 3, seed: p.x, end: 34 })) {
    box(ctx, INK, x - 3, y - 1, p.w + 6, 9);
    box(ctx, "#6c9c48", x - 2, y, p.w + 4, 6);
    box(ctx, "#9cca67", x - 2, y, p.w + 4, 2);
  }
}

/** One of our painted planks, laid end to end. */
function planks(ctx, art, p, x, y) {
  const img = art?.spark_trestle_kit;
  if (!img || p.h > 24) return false;
  box(ctx, INK, x - 1, y - 1, p.w + 2, p.h + 2);
  for (let i = 0; i < p.w; i += 65) ctx.drawImage(img, 0, 1, Math.min(65, p.w - i), 13, x + i, y, Math.min(65, p.w - i), p.h);
  box(ctx, "#e2c79a", x, y, p.w, 2);
  return true;
}

function wood(ctx, p, x, y, art) {
  if (planks(ctx, art, p, x, y)) return;
  if (p.h > 40) {
    // A fallen log you can walk on: bark down the side, moss along the top.
    drawBark(ctx, art, x, p.w, y + 6, Math.min(380, y + p.h), y);
    if (strip(ctx, "mountain2", x, y, p.w, { over: 3, seed: p.x, end: 34 })) return;
    box(ctx, INK, x - 2, y - 1, p.w + 4, 10);
    box(ctx, "#5f8f3a", x, y, p.w, 7);
    box(ctx, "#a7d05a", x, y, p.w, 2);
    for (let i = 0; i * 14 < p.w - 8; i++) box(ctx, "#5f8f3a", x + 3 + i * 14 + (hash(p.x + i) * 6), y + 7, 5, 2 + hash(p.x + i * 3) * 6);
    return;
  }
  slab(ctx, x, y, p.w, Math.min(p.h, 400), ["#4b3225", "#9a6c47", "#d6a873"]);
  for (let i = 0; i * 34 < p.w - 20; i++) box(ctx, "#6e4b36", x + 10 + i * 34, y + 6 + (i % 2) * 4, 18, 2);
}

/* ---------- Kinsol ---------- */

const TIMBER = ["#3c2a20", "#7d5d42", "#c09c6f"];

function deck(ctx, p, x, y, level) {
  const ground = (level.ground ?? 304) - p.y;
  for (let i = Math.floor(p.w / 96); i >= 0; i--) {
    const bx = x + 14 + i * 96;
    if (bx > x + p.w - 12 || bx < -110 || bx > 750) continue;
    line(ctx, "#3a2b24", 7, [bx, y + 18], [bx - 10, y + ground]);
    line(ctx, "#5a4434", 4, [bx, y + 18], [bx - 10, y + ground]);
    if (bx + 96 < x + p.w) {
      line(ctx, "#3a2b24", 5, [bx, y + 22], [bx + 86, y + ground - 4]);
      line(ctx, "#4d3a2d", 3, [bx, y + 22], [bx + 86, y + ground - 4]);
    }
  }
  box(ctx, INK, x, y, p.w, 19);
  for (let i = 0; i * 16 < p.w; i++) {
    const w = Math.min(15, p.w - i * 16 - 1);
    const c = ["#8b6a4c", "#7d5d42", "#96744f"][Math.floor(hash(p.x + i * 5) * 3)];
    box(ctx, c, x + 1 + i * 16, y + 1, w, 9);
    box(ctx, "#cfab7c", x + 1 + i * 16, y + 1, w, 2);
    box(ctx, INK, x + 7 + i * 16, y + 4, 2, 2);
  }
  box(ctx, "#5d4430", x + 1, y + 11, p.w - 2, 6);
  box(ctx, "#8b6a4c", x + 1, y + 11, p.w - 2, 1);
  // The rail is behind him and stops where the deck does.
  for (let i = 0; i * 48 < p.w - 8; i++) {
    box(ctx, "#3a2b24", x + 4 + i * 48, y - 28, 5, 28);
    box(ctx, "#6d523c", x + 5 + i * 48, y - 28, 2, 28);
  }
  box(ctx, "#3a2b24", x + 3, y - 30, p.w - 6, 5);
  box(ctx, "#7a5d44", x + 3, y - 30, p.w - 6, 2);
}

function pier(ctx, p, x, y, vh) {
  box(ctx, INK, x, y, p.w, p.h);
  for (let r = 0; r * 24 < p.h && y + r * 24 < vh; r++) for (let i = -1; i < p.w / 44; i++) {
    const bx = i * 44 + (r % 2) * 22;
    const l = Math.max(2, bx);
    const e = Math.min(p.w - 2, bx + 42);
    if (e <= l) continue;
    box(ctx, ["#77787c", "#86878a", "#6a6b70"][Math.floor(hash(p.x + i * 3 + r * 11) * 3)], x + l, y + 2 + r * 24, e - l, 22);
    box(ctx, "#a2a3a3", x + l, y + 2 + r * 24, e - l, 2);
  }
  slab(ctx, x - 2, y, p.w + 4, 12, ["#5b5c60", "#a5a6a5", "#dcdcd6"]);
}

/* ---------- The mountain ---------- */

function rock(ctx, p, x, y, level) {
  // Out over a drop, the rock goes all the way down.
  p.root ??= level.platforms.some((q) => q !== p && !q.oneWay && !q.push && q.y >= p.y + p.h - 4 && q.x < p.x + p.w && q.x + q.w > p.x) || level.water?.some((w) => p.x < w.x + w.w && p.x + p.w > w.x) ? p.h + 8 : 344 - p.y;
  const { canvas, pad } = rockArt(p.w, Math.round(p.root), p.x | 0, rockTone(level), "boulder");
  ctx.drawImage(canvas, Math.round(x) - pad, Math.round(y));
}

function wall(ctx, p, x, y, targeted, t, level, art, vh = 360) {
  if (p.look === "ridge") drawRock(ctx, p, x, y, level);
  else if (p.look === "crystal" && hasStrip("mountain7")) {
    // The same crystal as its bridges, standing on end.
    ctx.save();
    ctx.translate(Math.round(x + p.w / 2), Math.round(y + p.h));
    ctx.rotate(-Math.PI / 2);
    ctx.scale(1, Math.max(1, p.w / 34));
    strip(ctx, "mountain7", 0, -17, p.h, { over: 4, end: Math.min(60, p.h / 3) });
    ctx.restore();
  } else if (picture("ss_walls")) column(ctx, p.look === "brush" ? "stone" : "snag", x - 2, y, p.w + 4, p.h, vh);
  else if (p.look === "crystal") {
    box(ctx, INK, x, y, p.w, p.h);
    for (let i = 0; i < p.h / 18; i++) {
      const cy = y + i * 18;
      poly(ctx, i % 2 ? "#7fd4e8" : "#a9e9f2", [x + 2, cy + 2], [x + p.w - 2, cy + 7], [x + p.w - 6, cy + 20], [x + 4, cy + 16]);
      poly(ctx, "#ecffff", [x + 6, cy + 4], [x + 20, cy + 6], [x + 12, cy + 11]);
    }
  } else if (p.look === "brush") {
    box(ctx, "#33472c", x - 4, y + 4, p.w + 8, p.h - 4);
    for (let i = 0; i < 40; i++) {
      const bx = x - 8 + hash(p.x + i) * (p.w + 8);
      const by = y - 4 + hash(p.x + i * 13) * (p.h - 4);
      box(ctx, ["#4f6e3a", "#6c8f49", "#3a5230", "#8a6a45"][i % 4], bx, by, 12, 5);
    }
  } else {
    // Dead trees and snags: bare silver wood, broken off at the top.
    const lean = p.look === "snag" ? 5 : 0;
    poly(ctx, INK, [x - 6, y + p.h], [x + 1, y + 24], [x + 3 + lean, y + 6], [x + p.w * 0.35, y + 16], [x + p.w * 0.5, y - 2], [x + p.w * 0.7, y + 14], [x + p.w - 2, y + 2], [x + p.w + 1, y + 30], [x + p.w + 7, y + p.h]);
    const grey = [[x - 3, y + p.h], [x + 4, y + 25], [x + 6 + lean, y + 12], [x + p.w * 0.35, y + 20], [x + p.w * 0.5, y + 4], [x + p.w * 0.7, y + 19], [x + p.w - 4, y + 8], [x + p.w - 2, y + 30], [x + p.w + 4, y + p.h]];
    poly(ctx, "#8d8378", ...grey);
    // Real bark, gone silver.
    ctx.save();
    ctx.beginPath();
    grey.forEach(([gx, gy], i) => ctx[i ? "lineTo" : "moveTo"](gx, gy));
    ctx.clip();
    drawBark(ctx, art, x - 4, p.w + 10, Math.max(-8, y), Math.min(vh + 8, y + p.h), y);
    ctx.fillStyle = "rgba(178, 170, 160, 0.5)";
    ctx.fillRect(x - 4, y, p.w + 10, p.h);
    ctx.restore();

    for (const [s, h] of [[-1, 0.34], [1, 0.52], [-1, 0.68]]) {
      const bx = s < 0 ? x + 4 : x + p.w - 4;
      line(ctx, INK, 7, [bx, y + p.h * h], [bx + s * 26, y + p.h * h - 16]);
      line(ctx, "#8d8378", 4, [bx, y + p.h * h], [bx + s * 25, y + p.h * h - 15]);
    }
  }
  const cy = y + p.h * 0.72;
  line(ctx, INK, 4, [x + 4, cy], [x + p.w * 0.4, cy - 16], [x + p.w * 0.55, cy - 4], [x + p.w - 5, cy - 24]);
  line(ctx, PAPER, 2, [x + 4, cy], [x + p.w * 0.4, cy - 16], [x + p.w * 0.55, cy - 4], [x + p.w - 5, cy - 24]);
  if (targeted) {
    ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 18);
    ctx.strokeStyle = "#ffd447";
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 5, y - 5, p.w + 10, p.h + 8);
    ctx.globalAlpha = 1;
  }
}

function feather(ctx, p, x, y, t, art) {
  const f = p.feather;
  const u = f.stuck ? 1 : Math.min(1, f.t / 1);
  if (!f.stuck && u < 0.55) {
    // Where it will land, before it does.
    ctx.globalAlpha = 0.4 + 0.3 * Math.sin(t * 20);
    line(ctx, "#51c7e8", 2, [x + p.w / 2 - 190, y - 170], [x + p.w / 2, y + 5]);
    ctx.globalAlpha = 1;
    return;
  }
  const k = f.stuck ? 0 : 1 - (u - 0.55) / 0.45;
  ctx.save();
  ctx.translate(x + p.w / 2 - k * 190, y + 5 - k * 170);
  ctx.rotate(k * 0.7);
  poly(ctx, INK, [-32, 1], [-12, -8], [24, -7], [33, 0], [22, 8], [-12, 8]);
  poly(ctx, "#6fc3ea", [-28, 1], [-11, -6], [23, -5], [30, 0], [21, 6], [-11, 6]);
  poly(ctx, "#c9f1ff", [-22, 0], [-10, -5], [22, -4], [26, -1]);
  box(ctx, "#f4ffff", -26, 0, 54, 1);
  ctx.restore();
  if (f.stuck && Math.sin(t * 3 + p.x) > 0.9) box(ctx, "#ffffff", x + 12, y - 2, 3, 3);
}

function slabRide(ctx, p, x, y, t, level) {
  const j = p.glide?.leg ? Math.sin(t * 44) * 1.2 : 0;
  poly(ctx, INK, [x - 3, y + j], [x + p.w + 6, y + j], [x + p.w - 8, y + 24 + j], [x + 14, y + 26 + j]);
  ctx.save();
  ctx.beginPath();
  for (const [a, b] of [[-1, 1], [p.w + 4, 1], [p.w - 9, 22], [15, 24]]) ctx.lineTo(x + a, y + b + j);
  ctx.clip();
  ctx.drawImage(rockArt(p.w + 8, 26, 5, rockTone(level), "face").canvas, Math.round(x) - 8, Math.round(y + j));
  ctx.restore();
  if (p.glide?.leg) for (let i = 0; i < 8; i++) box(ctx, i % 2 ? "#8d95a3" : "#c3c9d2", x - ((t * 130 + i * 23) % 60), y + 14 + hash(i) * 14, 4, 4);
}

const STONE = ["#59645f", "#8d9a93", "#c6d0c4"];

/** Returns true when it has drawn p. Everything else falls through to the plain ground. */
function iron(ctx, p, x, y) {
  box(ctx, INK, x, y - 1, p.w, 10);
  box(ctx, "#5e6b74", x + 1, y, p.w - 2, 7);
  box(ctx, "#a9b8bf", x + 1, y, p.w - 2, 2);
  for (let i = 6; i < p.w - 4; i += 9) box(ctx, "#33404a", x + i, y + 3, 5, 3);
  for (const k of [0, p.w - 3]) box(ctx, INK, x + k, y - 24, 3, 24);
  box(ctx, INK, x, y - 26, p.w, 3);
}
function beamPost(ctx, p, x, y, vh) {
  const top = Math.max(-20, y);
  const bottom = Math.min(vh + 20, y + p.h);
  if (bottom <= top) return;
  box(ctx, INK, x, top, p.w, bottom - top);
  box(ctx, "#6d5038", x + 2, top, p.w - 4, bottom - top);
  box(ctx, "#96744f", x + 2, top, 4, bottom - top);
  box(ctx, "#4c3627", x + p.w - 7, top, 4, bottom - top);
  for (let d = Math.ceil((top - y) / 80) * 80; d < bottom - y; d += 80) {
    box(ctx, "#2f2520", x, y + d, p.w, 7);
    box(ctx, "#8c8f92", x + 5, y + d + 2, 3, 3);
    box(ctx, "#8c8f92", x + p.w - 9, y + d + 2, 3, 3);
  }
}

export function drawPiece(ctx, art, state, p, x, y, t, vh, targeted) {
  const { level, feel } = state;
  if (p.push && (drawParcelThing(ctx, p, x, y) || drawShoved(ctx, p, x, y))) return true;
  if (p.push) return looseThing(ctx, p, x, y, t, level), true;
  if (p.feather) return p.feather.stuck || p.feather.t !== undefined ? (feather(ctx, p, x, y, t, art), true) : true;
  if (p.wall) return p.hidden || wall(ctx, p, x, y, targeted, t, level, art, vh), true;
  if (p.hidden || p.look === "yarnbed") return true; // yarn_bed.js paints that one
  const last = state.bounces?.get(p);
  const bounce = last === undefined ? 1 : (state.elapsed - last) / 0.3;
  if (drawPainted(ctx, state, p, x, y + (p.oneWay && !p.glide ? platformDip(feel, p) : 0), t, vh, bounce)) return true;
  if (drawRoomPiece(ctx, art, state, p, x, y + (p.oneWay && !p.glide ? platformDip(feel, p) : 0), t)) return true;
  if (["cubicle", "caboose", "bark"].includes(p.look)) return showPiece(ctx, art, state, p, x, y, t);
  if (p.look === "juniper") return juniper(ctx, p, x, y, bounce), true;
  if (p.look === "bus") return drawBus(ctx, p, x, y, bounce, t), true;
  if (p.look === "awning") return awning(ctx, p, x, y, bounce, level), true;
  if (p.look === "sail") return sail(ctx, p, x, y, t), true;
  if (p.look === "jam") return jam(ctx, p, x, y, t), true;
  if (p.log || p.look === "rider" || p.look === "keylog") return log(ctx, p, x, y, t), true;
  y += p.oneWay ? platformDip(feel, p) : 0;
  switch (p.look) {
    case "wall": return plaster(ctx, art, p, x, y) || (box(ctx, INK, x, y, p.w, p.h), box(ctx, "#5e6f7d", x + 2, y + 2, p.w - 4, p.h - 4), box(ctx, "#8497a5", x + 2, y + 2, p.w - 4, 3), box(ctx, "#4a5966", x + 2, y + p.h - 8, p.w - 4, 6)), true;
    case "iron": return iron(ctx, p, x, y), true;
    case "timber": return p.h > 40 ? beamPost(ctx, p, x, y, vh) : planks(ctx, art, p, x, y) || (slab(ctx, x, y, p.w, p.h, TIMBER), box(ctx, "#2f2520", x + 6, y + 6, 4, 4), box(ctx, "#2f2520", x + p.w - 10, y + 6, 4, 4)), true;
    case "desk": return drawDesk(ctx, p, x, y), true;
    case "cabinet": return drawCabinet(ctx, p, x, y), true;
    case "table": return drawTable(ctx, p, x, y, level), true;
    case "counter": return drawCounter(ctx, p, x, y, level), true;
    case "drawer": return drawer(ctx, p, x, y), true;
    case "paper": return paperPile(ctx, p, x, y), true;
    case "chair": return chair(ctx, p, x, y, art, t), true;
    case "lift": return lift(ctx, p, x, y), true;
    case "bench": return drawBench(ctx, p, x, y), true;
    case "planter": return planter(ctx, p, x, y), true;
    case "crate": return drawCrate(ctx, p, x, y), true;
    case "laundry": return laundry(ctx, p, x, y, t), true;
    case "brick": return brick(ctx, p, x, y, vh), true;
    case "roof": return roof(ctx, p, x, y, vh), true;
    case "vent": return vent(ctx, p, x, y), true;
    case "boardwalk": return slab(ctx, x, y, p.w, 12, ["#62442f", "#b78a5c", "#e9c998"]), [8, p.w - 16].forEach((k) => box(ctx, "#4e3727", x + k, y + 12, 7, Math.max(0, (level.ground ?? 304) + 14 - p.y - 12))), true;
    case "stone": return drawRock(ctx, p, x, y, level), true;
    case "canopy": return canopy(ctx, p, x, y, level), true;
    case "limb": case "flex": case "amber": case "bough": case "deadfall": return (p.kind !== "branch" && ["limb", "bough"].includes(p.look) ? drawBranch(ctx, art, p, x, y, t, growth(p, level)) : limb(ctx, p, x, y, t)), true;
    case "trunk": return trunk(ctx, art, p, x, y, vh, level), true;
    case "wood": return p.kind === "branch" ? limb(ctx, p, x, y, t, false) : wood(ctx, p, x, y, art), true;
    case "deck": return deck(ctx, p, x, y, level), true;
    case "pier": return pier(ctx, p, x, y, vh), true;
    case "post": return drawPost(ctx, p, x, y), true;
    case "board": {
      if (p.state === "fallen") return true;
      const r = p.state === "shaking" ? Math.round(Math.sin(t * 55) * 2) : Math.round(Math.sin(t * 7 + p.x) * 0.6);
      slab(ctx, x + r, y, p.w, 11, ["#59422f", "#a07a54", "#d9b483"]);
      box(ctx, INK, x + r + 4, y + 4, 3, 3);
      box(ctx, INK, x + r + p.w - 7, y + 4, 3, 3);
      return true;
    }
    case "stump": return slab(ctx, x, y, p.w, p.h, ["#4a3a30", "#7f6a58", "#d6c2a4"]), box(ctx, "#b99f7f", x + 5, y + 3, p.w - 10, 3), true;
    case "bank": return drawRock(ctx, p, x, y, level), true; // the same stone as everything else on the river
    case "cliff": case "ledge": return drawRock(ctx, p, x, y, level), true;
    case "rock": return rock(ctx, p, x, y, level), true;
    case "slab": return slabRide(ctx, p, x, y, t, level), true;
    case "buoy": return slab(ctx, x, y, p.w, 16, ["#9c2f2a", "#e0564a", "#ff9a85"]), box(ctx, PAPER, x + 14, y + 1, 20, 14), box(ctx, "#4e3727", x + p.w / 2 - 3, y + 16, 6, 32), true;
    case "bed": return box(ctx, "#4b5a50", x, y, p.w, p.h), box(ctx, "#7c8b74", x, y, p.w, 3), true;
    default: return false;
  }
}

export function drawLadder(ctx, lad, x, y, t) {
  if (lad.look === "vine") {
    // Tied to a branch, or going on up out of the picture. Either way it is hanging from something.
    if (drawVine(ctx, x + lad.w / 2, lad.tied ? y + 4 : Math.min(y, -20), y + lad.h, t, lad.x)) return;
    const sway = (d) => Math.sin(t * 1.6 + lad.x + d * 0.02) * 3 * (d / lad.h);
    for (const off of [5, 13]) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      const path = () => {
        ctx.beginPath();
        for (let d = -30; d <= lad.h; d += 10) ctx[d === -30 ? "moveTo" : "lineTo"](x + off + sway(Math.max(0, d)) + Math.sin(d * 0.09 + off) * 3, y + d);
        ctx.stroke();
      };
      path();
      ctx.strokeStyle = off === 5 ? "#4f7a3a" : "#6c9c48";
      ctx.lineWidth = 3;
      path();
    }
    for (let d = 6; d < lad.h; d += 15) {
      const s = (d / 15) % 2 ? 1 : -1;
      box(ctx, "#8fc05c", x + 9 + s * 9 + sway(d), y + d, 7, 5);
    }
    return;
  }
  if (lad.look === "bark") {
    for (let d = 2; d < lad.h; d += 14) {
      box(ctx, INK, x - 1, y + d, lad.w + 2, 7);
      box(ctx, "#a77a55", x, y + d + 1, lad.w, 3);
      box(ctx, "#d2a57a", x, y + d + 1, lad.w, 1);
    }
    return;
  }
  box(ctx, "#231a1a", x - 2, y, lad.w + 4, Math.min(18, lad.h));
  for (const lx of [x, x + lad.w - 5]) {
    box(ctx, INK, lx - 1, y - 24, 6, lad.h + 24);
    box(ctx, "#c98b51", lx, y - 23, 3, lad.h + 22);
  }
  for (let d = 4; d < lad.h; d += 12) {
    box(ctx, INK, x, y + d - 1, lad.w, 5);
    box(ctx, "#f0bd78", x + 1, y + d, lad.w - 2, 3);
  }
}

/* ---------- The way on. Fits the place, and says whether it is open. ---------- */

const DOORS = {
  corridor: ["#5e3219", "#c98b51", "#fff2c4"], daylight: ["#5e3219", "#c98b51", "#fffbe2"], street: ["#33434d", "#8fa2ab", "#ffe6a6"],
  trail: ["#4a2e1b", "#b57c4a", "#fff0bd"], hollow: ["#33241b", "#7a5638", "#ffe9ae"], crown: ["#33241b", "#7a5638", "#fff7cf"],
  ridge: ["#4d5361", "#8d95a3", "#fff0bd"], storm: ["#3a4150", "#7e8696", "#d8ecff"], shore: ["#4e3727", "#b78a5c", "#ffe3a6"],
};

/** [shut, open, how high the arrow hangs] */
const WAYS = { corridor: [0, 1, 100], daylight: [0, 1, 100], street: [2, 3, 88], trail: [5, 5, 106], hollow: [5, 5, 106], crown: [5, 5, 106], ridge: [13, 13, 96], storm: [10, 11, 92], shore: [14, 14, 106] };
function drawWay(ctx, cx, top, open, beat) {
  // A plain arrow, east.
  const sx = cx - 19;
  const sy = top + (open ? Math.round(beat * 2) : 0);
  poly(ctx, INK, [sx - 2, sy - 2], [sx + 29, sy - 2], [sx + 41, sy + 9], [sx + 29, sy + 20], [sx - 2, sy + 20]);
  poly(ctx, open ? "#ffd447" : "#6b6872", [sx, sy], [sx + 28, sy], [sx + 38, sy + 9], [sx + 28, sy + 18], [sx, sy + 18]);
  const c = open ? INK : "#3d3a44";
  box(ctx, c, sx + 9, sy + 8, 9, 6);
  for (const [dx, dy] of [[6, 5], [11, 3], [16, 5]]) box(ctx, c, sx + dx, sy + dy, 4, 3);
}

export function drawExit(ctx, art, goal, open, x, y, t) {
  const look = DOORS[goal.look] ? goal.look : "trail";
  const [dark, mid, glow] = DOORS[look];
  const base = y + goal.h;
  const beat = 0.5 + 0.5 * Math.sin(t * 3);
  if (open) {
    // Warm light, widest at the ground, with no edge anywhere.
    const cx = x + goal.w / 2;
    ctx.save();
    ctx.translate(cx, base);
    ctx.scale(1, 1.25);
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 84);
    g.addColorStop(0, `rgba(255, 238, 178, ${0.5 + beat * 0.12})`);
    g.addColorStop(1, "rgba(255, 238, 178, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(-84, -84, 168, 84);
    ctx.restore();
  }
  const [shut, wide, up] = WAYS[look];
  if (drawSheet(ctx, "ss_doors_signs", open ? wide : shut, x + goal.w / 2, base + 2, {})) {
    drawWay(ctx, x + goal.w / 2, base - up, open, beat);
    return;
  }
  if (look === "corridor" || look === "daylight" || look === "hollow" || look === "crown") {
    const round = look === "hollow" || look === "crown";
    const w = goal.w + 14;
    const l = x - 7;
    const top = base - 72;
    ctx.fillStyle = INK;
    ctx.beginPath();
    if (round) ctx.ellipse(x + goal.w / 2, base - 32, w / 2 + 5, 42, 0, 0, 7);
    else ctx.rect(l - 5, top - 5, w + 10, 77);
    ctx.fill();
    ctx.fillStyle = mid;
    ctx.beginPath();
    if (round) ctx.ellipse(x + goal.w / 2, base - 32, w / 2 + 3, 39, 0, 0, 7);
    else ctx.rect(l - 3, top - 3, w + 6, 75);
    ctx.fill();
    ctx.fillStyle = open ? glow : dark;
    ctx.beginPath();
    if (round) ctx.ellipse(x + goal.w / 2, base - 31, w / 2 - 3, 32, 0, 0, 7);
    else ctx.rect(l + 2, top + 2, w - 4, 70);
    ctx.fill();
    if (!open && !round) {
      box(ctx, mid, l + 6, top + 8, w - 12, 24);
      box(ctx, "#ffd447", l + w - 10, base - 34, 4, 5);
    }
    if (open && look === "daylight") poly(ctx, "rgba(255, 246, 196, 0.42)", [l, base], [l, top], [l - 110, base]);
  } else {
    const px = x + goal.w / 2;
    box(ctx, INK, px - 4, base - 58, 8, 58);
    box(ctx, mid, px - 2, base - 57, 3, 57);
  }
  drawWay(ctx, x + goal.w / 2, base - (look === "corridor" || look === "daylight" ? 100 : look === "hollow" || look === "crown" ? 96 : 62), open, beat);
}

/* ---------- Pickups ---------- */

export function drawPickup(ctx, art, pk, x, y, t, tile) {
  const bob = Math.round(Math.sin(t * 3.4 + pk.x) * 3);
  const big = pk.kind === "airDash" || pk.kind === "doubleJump";
  const party = { feast: [20, 39, 2], balloons: [12, 26, 9] }[pk.kind];
  const cx = x + (party ? party[0] : 10);
  const cy = y + 8 + (pk.kind === "feast" ? 0 : bob);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = 0.5 + 0.2 * Math.sin(t * 4);
  const r = big ? 34 : 20;
  const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
  g.addColorStop(0, big ? "#7a5cff" : "#ffb44f");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
  if (party) return void drawSheet(ctx, "ss_party", party[2], cx, y + party[1] + (pk.kind === "feast" ? 0 : Math.round(bob / 2)));
  if (!big) return tile(pk.kind, cx - 12, cy - 12, 24);
  if (pk.kind === "airDash" && drawSheet(ctx, "ss_secrets_first", 27, cx, cy + 20)) return; // a s'more, already glowing
  standArt(ctx, art.spark_relic_set, cx, cy + 15, 30);
  const wing = Math.round(Math.sin(t * 6) * 2);
  if (pk.kind === "doubleJump") for (const d of [0, 7]) line(ctx, "#ffffff", 3, [cx - 7, cy - 18 - d + wing], [cx, cy - 24 - d + wing], [cx + 7, cy - 18 - d + wing]);
  else for (const d of [0, 8]) line(ctx, "#ffffff", 3, [cx - 7 + d + wing, cy - 27], [cx + d + wing, cy - 21], [cx - 7 + d + wing, cy - 15]);
}
