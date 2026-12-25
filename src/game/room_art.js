/**
 * How the rooms that have their own rule look. Finished art where there is any,
 * plain drawn shapes where there is not. No rules here.
 */
import { drawSheet, picture } from "./sheets.js";
import { hasStrip, melted, strip } from "./painted.js";
import { named } from "./lettering.js";
import { drawCollar, growth } from "./bark.js";
import { reportsTower } from "./wonder_art.js";
import { drawCast } from "./cast.js";
import { inked } from "./ink.js";
import { box, hash, poly, standArt } from "./pieces.js";
import { breathSoon, SHELVE, TIDY } from "./room_rules.js";

const INK = "#1c1626";
const PAPER = "#fbf3df";
let VW = 640;
let VH = 360;
export const viewRooms = (w, h) => ((VW = w), (VH = h));
const wrap = (v, m) => ((v % m) + m) % m;
const line = (ctx, color, width, ...pts) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
};
const find = (state, id) => state.level.platforms.find((p) => p.id === id);
const SPINES = ["#a8453c", "#3f6f72", "#d8a03c", "#54597f", "#6c8a4a", "#8a4a6a", "#efe3bd"];

/* ---------- Things that are pushed ---------- */

export function drawParcelThing(ctx, p, x, y) {
  if (p.look === "parcel") {
    box(ctx, INK, x - 1, y - 1, p.w + 2, p.h + 2);
    box(ctx, "#c08a55", x + 1, y + 1, p.w - 2, p.h - 2);
    box(ctx, "#ddb07a", x + 1, y + 1, p.w - 2, 4);
    box(ctx, "#e9d8b0", x + p.w / 2 - 4, y + 1, 8, p.h - 2);
    box(ctx, PAPER, x + 4, y + 26, 13, 10);
    box(ctx, "#a8453c", x + 6, y + 29, 9, 2);
    return true;
  }
  if (p.look === "cup") {
    box(ctx, INK, x, y - 1, 15, p.h + 1);
    box(ctx, "#4f8fa8", x + 1, y, 13, p.h - 1);
    box(ctx, "#d9f0f6", x + 2, y, 2, p.h - 2);
    box(ctx, INK, x + 15, y + 3, 4, 7);
    return true;
  }
  if (p.look === "bookcase") {
    box(ctx, INK, x - 1, y - 1, p.w + 2, p.h + 2);
    box(ctx, "#7a4322", x + 1, y + 1, p.w - 2, p.h - 2);
    box(ctx, "#c98b51", x + 1, y + 1, p.w - 2, 3);
    for (let r = 0; r < 3; r++) {
      box(ctx, "#3b2116", x + 4, y + 6 + r * 22, p.w - 8, 18);
      for (let i = 0; i < 8; i++) box(ctx, SPINES[(i * 3 + r) % 7], x + 5 + i * 6, y + 8 + r * 22 + (hash(i + r * 9) * 4), 5, 16 - hash(i + r * 9) * 4);
    }
    return true;
  }
  return false;
}

/* ---------- Things to stand on ---------- */

function wetAwning(ctx, art, p, x, y, t, state) {
  const img = art.spark_duncan_awnings;
  const last = state.bounces?.get(p);
  const since = last === undefined ? 9 : state.elapsed - last;
  const sag = p.dumped ? Math.max(0, Math.sin(Math.min(1, since / 0.3) * Math.PI)) * 9 : 12 + Math.sin(t * 2) * 1.5;
  const ground = (state.level.ground ?? 304) - p.y;
  for (const d of [4, p.w - 8]) {
    box(ctx, INK, x + d - 1, y + 14, 6, ground - 14);
    box(ctx, "#7f8d95", x + d, y + 14, 3, ground - 14);
  }
  if (img) {
    // Cut in slices so the middle can hang.
    for (let i = 0; i < 16; i++) {
      const u = (i + 0.5) / 16;
      ctx.drawImage(img, 14 + i * 10, 2, 10, 52, Math.round(x - 6 + i * ((p.w + 12) / 16)), Math.round(y - 6 + Math.sin(u * Math.PI) * sag), Math.ceil((p.w + 12) / 16), 40);
    }
  } else box(ctx, "#3f8a7c", x, y, p.w, 14);
  if (!p.dumped) {
    // A whole night of rain, sitting in the middle.
    const s = Math.sin(t * 3) * 1.5;
    poly(ctx, "#2f7f96", [x + 24, y + 3 + s], [x + p.w - 24, y + 3 - s], [x + p.w - 42, y + sag + 6], [x + 42, y + sag + 6]);
    box(ctx, "#d3f3ea", x + 26, y + 2 + s, p.w - 52, 2);
    for (let i = 0; i < 3; i++) box(ctx, "#9bdcf0", x + 40 + i * 24, y + 40 + ((t * 120 + i * 37) % 56), 2, 6);
  } else if (since < 1.1) {
    for (let i = 0; i < 46; i++) {
      const side = i % 2 ? 1 : -1;
      const u = since * 1.3 - hash(i) * 0.3;
      if (u < 0) continue;
      const px = x + p.w / 2 + side * (p.w / 2 - 8 + u * 46 * hash(i * 3));
      const py = y + 10 + u * u * 190;
      if (py < y + ground) box(ctx, i % 3 ? "#7cc8e6" : "#eafaff", px, py, 4, 11);
    }
  }
}

function amberClock(ctx, p, x, y, t, level) {
  const held = p.solidNow !== false;
  // It sags as it goes soft and springs back as it sets, instead of being one and then the other.
  const c0 = wrap(t + p.phase, p.period);
  const turned = held ? c0 : c0 - p.period * (p.duty || 0.58);
  const k = Math.min(1, Math.max(0, turned) / 0.24) - 1;
  const e = 1 + 2.7 * k ** 3 + 1.7 * k ** 2;
  const soft = held ? 1 - e : e;
  const drop = 15 * soft + (held && p.warningNow ? Math.sin(t * 40) * 1.5 : 0);
  if (hasStrip("cedar3")) {
    // It grows out of its tree, so it bends from there: the bare wood first, and the syrup coming and going over it.
    const dir = growth(p, level) || 1;
    const long = p.w + (p.reach || 0);
    const rootX = dir > 0 ? x + p.w - long : x + long;
    const coat = Math.max(0, Math.min(1, 1 - soft));
    ctx.save();
    ctx.translate(rootX, y);
    ctx.rotate(0.13 * soft * dir);
    const limb = (name, root) => strip(ctx, name, dir > 0 ? 0 : -long, held && p.warningNow ? Math.sin(t * 40) * 0.8 : 0, long, { flip: dir < 0, over: 4, end: 44, seed: p.x, root });
    ctx.globalAlpha = 0.8 + 0.2 * coat;
    if (coat < 1) limb("cedar0", 52);
    ctx.globalAlpha = coat;
    if (coat) limb("cedar3", 18);
    ctx.restore();
    drawCollar(ctx, rootX, y, dir);
    ctx.save();
    ctx.globalAlpha *= coat;
    for (let i = 0; i < 3; i++) box(ctx, "#ffb63d", x + 16 + i * 28, y + 16, 3, (5 + hash(p.x + i) * 8) * coat);
    ctx.restore();
  }
  const tone = held ? ["#8a4305", "#e8890c", "#ffd06a"] : ["#33241b", "#5b4232", "#7d5f47"];
  if (!hasStrip("cedar3")) {
  ctx.save();
  ctx.translate(x, y + drop * 0.4);
  if (!held) ctx.rotate(0.13);
  ctx.globalAlpha = held ? 1 : 0.7;
  box(ctx, INK, -1, -1, p.w + 2, 14);
  box(ctx, tone[1], 0, 0, p.w, 11);
  box(ctx, tone[0], 0, 8, p.w, 3);
  box(ctx, tone[2], 0, 0, p.w, 3);
  if (held) for (let i = 0; i < 4; i++) box(ctx, "#ffb63d", 10 + i * 22, 10, 4, 6 + hash(p.x + i) * 9);
  ctx.restore();
  }
  // The next drip, on its way down. It lands exactly when the limb sets.
  const c = wrap(t + p.phase, p.period) / p.period;
  const u = (c - p.duty) / (1 - p.duty);
  line(ctx, "rgba(255, 182, 61, 0.5)", 2, [x + p.w / 2, y - 150], [x + p.w / 2, y - 128]);
  if (u > 0) {
    const dy = y - 128 + 126 * u * u;
    const tap = picture("ss_cedar_tap"); // the drop from under the tap, longer the faster it falls
    if (tap) ctx.drawImage(tap, 142, 129, 10, 20, Math.round(x + p.w / 2 - 5), Math.round(dy - 14 - u * 5), 10, Math.round(20 + u * 5));
  }
}

function tarp(ctx, p, x, y, t) {
  const belly = (p.full ? 13 : 5) + Math.sin(t * (p.full ? 12 : 3)) * 1.5;
  const lean = (p.sailing || 0) * 0.06;
  poly(ctx, INK, [x - 3, y - 2], [x + p.w + 3, y - 2], [x + p.w + lean, y + 12], [x + p.w / 2 + lean, y + 14 + belly], [x + lean, y + 12]);
  poly(ctx, "#2f6fb0", [x, y], [x + p.w, y], [x + p.w - 3 + lean, y + 10], [x + p.w / 2 + lean, y + 11 + belly], [x + 3 + lean, y + 10]);
  box(ctx, "#7db4e6", x, y, p.w, 3);
  for (let i = 1; i < 5; i++) line(ctx, "#23558a", 1, [x + (i * p.w) / 5, y + 3], [x + (i * p.w) / 5 + lean, y + 9 + belly * 0.7]);
  for (const d of [3, p.w - 7]) box(ctx, "#ffd447", x + d, y + 1, 4, 4);
}

function paperBoat(ctx, p, x, y, t) {
  const bob = Math.sin(t * 1.6) * 1.5;
  const mid = x + p.w / 2;
  if (drawSheet(ctx, "ss_boats", 8, mid, y + 26 + bob, { scale: Math.max(1, p.w / 88) })) return;
  const yy = y + bob;
  poly(ctx, INK, [mid - 28, yy + 2], [mid, yy - 40], [mid + 28, yy + 2]);
  poly(ctx, "#efe6cf", [mid - 25, yy + 1], [mid, yy - 36], [mid, yy + 1]);
  poly(ctx, "#ffffff", [mid, yy - 36], [mid + 25, yy + 1], [mid, yy + 1]);
  poly(ctx, INK, [x - 12, yy - 6], [x + p.w + 12, yy - 6], [x + p.w - 12, yy + 20], [x + 12, yy + 20]);
  poly(ctx, "#fffaf0", [x - 7, yy - 3], [x + p.w + 7, yy - 3], [x + p.w - 14, yy + 17], [x + 14, yy + 17]);
  poly(ctx, "#ddd3ba", [x + 14, yy + 17], [mid, yy - 3], [x + p.w - 14, yy + 17]);
  // It still says AGENDA, more or less.
  for (const [d, w] of [[0, 30], [4, 22], [8, 26]]) box(ctx, "#a7a08e", mid - 36, yy + 1 + d, w, 1);
  box(ctx, "#a8453c", mid + 14, yy + 2, 18, 3);
}

function fishBoat(ctx, art, p, x, y, t, state) {
  const img = art.spark_bay_boat;
  const bob = Math.sin(t * 1.1) * 1;
  const back = p.glide.leg === 2;
  if (img) {
    ctx.save();
    ctx.translate(Math.round(x + p.w / 2), 0);
    if (back) ctx.scale(-1, 1);
    ctx.drawImage(img, -72, Math.round(y - 93 + bob), 144, 144);
    ctx.restore();
  }
  box(ctx, "#fbf6e9", x + 2, y + bob, p.w - 4, 3);
  if (p.dx && !state.settings?.reducedMotion) for (let i = 0; i < 7; i++) box(ctx, "#e6fbff", x + (back ? p.w - 8 : -4) - (back ? -1 : 1) * i * 11, y + 21 + Math.sin(t * 6 + i) * 2, 8, 2);
}

function shelf(ctx, p, x, y, level) {
  const down = Math.max(0, (level.ground ?? 304) - p.y);
  for (const d of [3, p.w - 9]) {
    box(ctx, INK, x + d - 1, y + 9, 8, Math.min(down, 48));
    box(ctx, "#6d3a1e", x + d, y + 9, 5, Math.min(down, 48));
  }
  box(ctx, INK, x - 2, y - 1, p.w + 4, 12);
  box(ctx, "#a8612f", x, y, p.w, 9);
  box(ctx, "#dd9a57", x, y, p.w, 3);
}

/** Pigeonholes underneath, a tray on top, one squeaky wheel. */
function mailCart(ctx, p, x, y, t) {
  const going = Math.abs(p.vx || 0) > 1;
  const j = going ? Math.round(Math.sin(t * 22)) * 0.5 : 0;
  const back = (p.mail.dir ?? 1) > 0 ? x - 1 : x + p.w - 4;
  const lean = (p.mail.dir ?? 1) > 0 ? -9 : 9;
  line(ctx, INK, 6, [back + 2, y + 8], [back + 2 + lean, y - 22]);
  line(ctx, "#8fa2ab", 3, [back + 2, y + 8], [back + 2 + lean, y - 22]);
  box(ctx, INK, x, y + j, p.w, 33);
  box(ctx, "#3f6f72", x + 2, y + 2 + j, p.w - 4, 29);
  box(ctx, "#74a5a4", x + 2, y + 2 + j, p.w - 4, 4);
  for (let i = 0; i < 4; i++) {
    const hx = x + 5 + i * 16;
    box(ctx, "#1f3c40", hx, y + 10 + j, 14, 18);
    for (let k = 0; k < 3; k++) if ((i * 3 + k) % 5) box(ctx, k % 2 ? "#e9d8b0" : PAPER, hx + 1 + k * 4, y + 13 + ((i + k) % 3) * 2 + j, 3, 15 - ((i + k) % 3) * 2);
  }
  // Two parcels strapped low at the end, out of the way of paws.
  box(ctx, "#a8453c", x + 6, y + 6 + j, 10, 2);
  for (const d of [12, p.w - 12]) {
    ctx.save();
    ctx.translate(x + d, y + 34);
    ctx.rotate(p.x * 0.16);
    box(ctx, INK, -6, -6, 12, 12);
    box(ctx, "#aab7bc", -4, -1, 8, 2);
    box(ctx, "#aab7bc", -1, -4, 2, 8);
    ctx.restore();
  }
}

/** Returns true when it has drawn p. */
export function drawRoomPiece(ctx, art, state, p, x, y, t) {
  switch (p.look) {
    case "cart":
      box(ctx, INK, x - 2, y - 1, p.w + 4, 12);
      box(ctx, "#8fa2ab", x, y, p.w, 9);
      box(ctx, "#d3dde0", x, y, p.w, 3);
      line(ctx, INK, 6, [x + 3, y], [x - 8, y - 40], [x - 14, y - 40]);
      line(ctx, "#8fa2ab", 3, [x + 3, y], [x - 8, y - 40], [x - 14, y - 40]);
      for (const d of [14, p.w - 14]) {
        ctx.save();
        ctx.translate(x + d, y + 28);
        ctx.rotate(p.x * 0.09);
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(0, 0, 13, 0, 7);
        ctx.fill();
        box(ctx, "#aab7bc", -2, -9, 4, 18);
        box(ctx, "#aab7bc", -9, -2, 18, 4);
        ctx.restore();
        box(ctx, INK, x + d - 3, y + 10, 6, 10);
      }
      return true;
    case "mailcart": return mailCart(ctx, p, x, y, t), true;
    case "reports": return reportsTower(ctx, p, x, y), true;
    case "papers":
      for (let i = 0; i < p.h / 6; i++) {
        const o = Math.round(Math.sin(i * 2.3 + p.x) * 3);
        box(ctx, INK, x + o - 1, y + i * 6 - 1, p.w + 2, 7);
        box(ctx, i % 4 === 1 ? "#d8cdb4" : PAPER, x + o, y + i * 6, p.w, 5);
      }
      return true;
    case "shelf": return shelf(ctx, p, x, y, state.level), true;
    case "wetawning": return wetAwning(ctx, art, p, x, y, t, state), true;
    case "roofdeck":
      box(ctx, INK, x - 3, y - 2, p.w + 6, p.h + 4);
      box(ctx, "#54403c", x, y, p.w, p.h);
      box(ctx, "#cfd9db", x - 2, y - 1, p.w + 4, 5);
      for (const d of [18, p.w - 26]) box(ctx, INK, x + d, y + p.h, 7, 200), box(ctx, "#5e6b74", x + d + 2, y + p.h, 3, 200);
      return true;
    case "sunk":
      ctx.globalAlpha = 0.75;
      poly(ctx, "#24444a", [x + 4, y], [x + p.w - 6, y - 1], [x + p.w + 4, y + 12], [x + p.w - 4, y + 40], [x - 2, y + 40], [x - 6, y + 10]);
      box(ctx, "#6f9a90", x + 6, y, p.w - 14, 2);
      ctx.globalAlpha = 1;
      return true;
    case "amberclock": return amberClock(ctx, p, x, y, state.elapsed, state.level), true;
    case "biglimb":
      poly(ctx, INK, [x - 8, y - 2], [x + p.w + 10, y - 2], [x + p.w + 3, y + 25], [x + 10, y + 27], [x - 10, y + 18]);
      poly(ctx, "#6a4a34", [x - 5, y], [x + p.w + 6, y], [x + p.w, y + 22], [x + 10, y + 24], [x - 7, y + 16]);
      box(ctx, "#a37a55", x - 4, y, p.w + 9, 4);
      for (let i = 0; i < 6; i++) box(ctx, "#442f22", x + 8 + i * 28, y + 8 + (i % 3) * 4, 18, 2);
      for (let i = 0; i < 12; i++) box(ctx, i % 2 ? "#4f7a3a" : "#7ba552", x - 4 + i * 16, y - 3, 14, 4 + hash(i) * 3);
      return true;
    case "tarp": return tarp(ctx, p, x, y, t), true;
    case "paperboat": return paperBoat(ctx, p, x, y, t), true;
    case "fishboat": return fishBoat(ctx, art, p, x, y, t, state), true;
    default: return false;
  }
}

/* ---------- Loose things ---------- */

export function drawLooseRoom(ctx, it) {
  if (it.kind === "book") {
    const h = 13 + (it.x % 4);
    box(ctx, INK, -6, -h - 1, 12, h + 1);
    box(ctx, SPINES[Math.floor(it.x / 5) % 7], -5, -h, 10, h);
    box(ctx, "#ffe9b8", -5, -h + 3, 10, 2);
    return true;
  }
  if (it.kind === "jar") {
    box(ctx, INK, -6, -15, 12, 15);
    box(ctx, "#e8890c", -5, -11, 10, 10);
    box(ctx, "#ffd06a", -5, -11, 3, 10);
    box(ctx, PAPER, -3, -8, 6, 4);
    box(ctx, "#a8453c", -5, -14, 10, 3);
    return true;
  }
  return false;
}

/* ---------- Rooms you can see into, and what is in them ---------- */

const FOAM = [[17, 163, 136, 32], [172, 163, 120, 32], [313, 163, 134, 32]];

/** Down from off-screen: a sleeve, a cuff and four tidy fingers. */
function arm(ctx, hx, hy, grip, [dark, light, skin] = ["#33405e", "#4a5a80", "#e8b88f"]) {
  if (hy < 6) return;
  box(ctx, INK, hx - 13, -10, 27, hy - 14 + 10);
  box(ctx, dark, hx - 11, -10, 23, hy - 16 + 10);
  box(ctx, light, hx - 11, -10, 5, hy - 16 + 10);
  box(ctx, PAPER, hx - 12, hy - 22, 25, 7);
  box(ctx, INK, hx - 11, hy - 15, 23, 15);
  box(ctx, skin, hx - 9, hy - 14, 19, 12);
  for (let i = 0; i < 4; i++) box(ctx, INK, hx - 11 + i * 6, hy - 3, 5, grip ? 11 : 7), box(ctx, skin, hx - 10 + i * 6, hy - 4, 3, grip ? 10 : 6);
}
const CARDIGAN = ["#5d4a2c", "#836a40", "#a9744f"];

export const roomBack = {
  bookshop(ctx, m, x, y, t) {
    if (!m.pic) {
      m.pic = document.createElement("canvas");
      m.pic.width = m.w;
      m.pic.height = m.h;
      const g = m.pic.getContext("2d");
      box(g, "#5a3423", 0, 0, m.w, m.h);
      for (let c = 0; c < 5; c++) {
        const bx = 8 + c * 111;
        box(g, "#2f1a12", bx, 10, 102, m.h - 34);
        for (let r = 0; r < 5; r++) {
          const by = 12 + r * 41;
          box(g, "#8a5330", bx, by + 35, 102, 5);
          box(g, "#b87843", bx, by + 35, 102, 1);
          for (let i = 0; i < 15; i++) {
            const n = c * 97 + r * 31 + i;
            if (hash(n) > 0.9) continue;
            const h = 20 + hash(n * 3) * 12;
            box(g, SPINES[Math.floor(hash(n * 7) * 7)], bx + 3 + i * 6.5, by + 35 - h, 5, h);
            box(g, "rgba(20, 10, 20, 0.35)", bx + 7 + i * 6.5, by + 35 - h, 1, h);
          }
        }
      }
      box(g, "rgba(40, 18, 16, 0.42)", 0, 0, m.w, m.h);
      box(g, "#3b2116", 0, m.h - 22, m.w, 22);
      // One armchair, one reading lamp, nobody.
      const cy = m.h - 74;
      box(g, INK, 404, cy + 58, 7, 8);
      box(g, INK, 463, cy + 58, 7, 8);
      box(g, INK, 408, cy, 58, 46);
      box(g, INK, 412, cy - 3, 50, 4);
      box(g, "#8a4452", 410, cy, 54, 44);
      box(g, "#a85a66", 412, cy - 1, 50, 5);
      box(g, "#743642", 414, cy + 34, 46, 6);
      for (const [bx, by] of [[422, 12], [437, 12], [452, 12], [429, 23], [444, 23]]) box(g, "#5f2b37", bx, cy + by, 2, 2);
      for (const ax of [398, 460]) {
        box(g, INK, ax, cy + 24, 16, 36);
        box(g, INK, ax + 2, cy + 22, 12, 3);
        box(g, "#8a4452", ax + 2, cy + 25, 12, 33);
        box(g, "#b96b76", ax + 2, cy + 24, 12, 5);
        box(g, "#743642", ax + 2, cy + 53, 12, 5);
      }
      box(g, INK, 413, cy + 38, 48, 20);
      box(g, "#a85a66", 414, cy + 39, 46, 9);
      box(g, "#c67b84", 414, cy + 39, 46, 2);
      box(g, "#7f3f4c", 414, cy + 49, 46, 8);
      box(g, INK, 488, m.h - 104, 4, 94);
      poly(g, "#ffd98a", [474, m.h - 100], [506, m.h - 100], [498, m.h - 122], [482, m.h - 122]);
    }
    box(ctx, INK, x - 6, y - 6, m.w + 12, m.h + 6);
    ctx.drawImage(m.pic, Math.round(x), Math.round(y));
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const [lx, ly, r] of [[490, m.h - 108, 92], [130, 40, 80], [330, 40, 80]]) {
      const g = ctx.createRadialGradient(x + lx, y + ly, 4, x + lx, y + ly, r);
      g.addColorStop(0, `rgba(255, 206, 120, ${0.5 + Math.sin(t * 1.7 + lx) * 0.03})`);
      g.addColorStop(1, "rgba(255, 180, 90, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(x + lx - r, y + ly - r, r * 2, r * 2);
    }
    ctx.restore();
  },
  swingrope(ctx, m, x, y, t, state) {
    const [a, b] = [find(state, m.a), find(state, m.b)];
    const off = x - m.x;
    const down = y - m.y;
    const ax = a.x + a.w / 2 + off;
    const bx = b.x + b.w / 2 + off;
    if (!strip(ctx, "cedar5", ax - 60, y - 18, bx - ax + 120, { over: 8, seed: 3, end: 50 })) box(ctx, INK, ax - 60, y - 18, bx - ax + 120, 20),
      box(ctx, "#6a4a34", ax - 58, y - 16, bx - ax + 116, 16),
      box(ctx, "#94694a", ax - 58, y - 16, bx - ax + 116, 3);
    for (const [px, p] of [[ax, a], [bx, b]]) {
      line(ctx, INK, 5, [px, y - 4], [px, p.y + down - 26], [px - 40, p.y + down], [px, p.y + down - 26], [px + 40, p.y + down]);
      line(ctx, "#d9b483", 2, [px, y - 4], [px, p.y + down - 26], [px - 40, p.y + down], [px, p.y + down - 26], [px + 40, p.y + down]);
      box(ctx, "#d9b483", px - 6, y - 19, 12, 22);
    }
    line(ctx, "#d9b483", 3, [ax, y - 18], [bx, y - 18]);
  },
  mine(ctx, m, x, y, t, state, art) {
    box(ctx, INK, x - 42, y - 34, 84, 32);
    box(ctx, "#b98c5c", x - 40, y - 32, 80, 28);
    box(ctx, "#edcf9c", x - 40, y - 32, 80, 3);
    ctx.fillStyle = INK;
    ctx.font = named(12);
    ctx.textAlign = "center";
    ctx.fillText("MINE", x, y - 11);
    ctx.textAlign = "left";
    const syrup = art.spark_syrup_kit;
    if (syrup) for (const d of [-250, 190]) ctx.drawImage(syrup, 20, 0, 84, 62, x + d, y - 44, 84, 62);
  },
  valley(ctx, m, x, y, t, state, art) {
    // The river, a long way down. There all along.
    const img = art.spark_trestle_river;
    if (img) ctx.drawImage(melted("valley", 820, 192, 130, (g) => g.drawImage(img, 0, 60, 640, 150, 0, 0, 820, 192)), Math.round(x * 0.5 - 60), 200);
  },
  tarprope(ctx, m, x, y, t, state) {
    const p = state.level.platforms.find((q) => q.tarp);
    box(ctx, INK, x - 6, y - 20, 9, 100);
    box(ctx, INK, x + m.w - 3, y - 20, 9, 100);
    const px = p.x + (x - m.x) + p.w / 2;
    line(ctx, INK, 5, [x, y - 14], [px, y - 4], [x + m.w, y - 14]);
    line(ctx, "#d9b483", 2, [x, y - 14], [px, y - 4], [x + m.w, y - 14]);
    for (const d of [-p.w / 2 + 5, p.w / 2 - 5]) line(ctx, "#d9b483", 2, [px, y - 4], [px + d, p.y - m.y + y + 2]);
  },
  pigeonhome(ctx, m, x, y, t) {
    // So this is where they go.
    box(ctx, INK, x - 34, y - 34, 68, 34);
    box(ctx, "#a86e3c", x - 32, y - 32, 64, 32);
    poly(ctx, INK, [x - 42, y - 32], [x, y - 52], [x + 42, y - 32]);
    poly(ctx, "#8a3f36", [x - 37, y - 33], [x, y - 49], [x + 37, y - 33]);
    for (let i = 0; i < 3; i++) box(ctx, INK, x - 26 + i * 20, y - 24, 12, 14);
    for (let i = 0; i < 7; i++) {
      const px = x - 92 + i * 27 + (i > 2 ? 12 : 0);
      const peck = Math.sin(t * 2.4 + i * 2.1) > 0.7 ? 3 : 0;
      box(ctx, INK, px - 1, y - 9, 12, 9);
      box(ctx, i % 2 ? "#9aa7b4" : "#c4ccd2", px, y - 8, 10, 6);
      box(ctx, INK, px + (i % 2 ? -3 : 8), y - 13 + peck, 6, 6);
      box(ctx, "#6fae9a", px + (i % 2 ? -2 : 9), y - 12 + peck, 4, 4);
    }
  },
  mudprints(ctx, m, x, y, t, state) {
    const p = state.player;
    if (p.onGround && p.x + 14 > m.x) m.done = Math.max(m.done || 0, Math.min(m.w, p.x + 14 - m.x));
    // A wide flat of wet mud, seen a little from above so both sets show.
    if (hasStrip("shore1")) ctx.drawImage(melted(`mud${m.w}`, m.w + 60, 120, 150, (g) => strip(g, "shore1", 30, 40, m.w, { over: 30, end: 150, seed: 5 })), Math.round(x - 30), Math.round(y - 40));
    ctx.strokeStyle = "rgba(70, 48, 30, 0.8)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 7; i++) {
      const px = x + 40 + i * 92;
      const py = y + 13;
      for (const d of [-6, 0, 6]) {
        ctx.moveTo(px - 12, py);
        ctx.lineTo(px + 24, py + d);
      }
      ctx.moveTo(px - 12, py);
      ctx.lineTo(px - 26, py);
    }
    ctx.stroke();
    // His own appear as he walks. The big ones were already here.
    for (let i = 0; i * 18 < (m.done || 0) - 8; i++) {
      const px = x + i * 18 + 6;
      const py = y + (i % 2 ? 6 : 3);
      box(ctx, "#33211a", px, py, 6, 3);
      for (const d of [0, 1]) box(ctx, "#33211a", px + 7, py + d * 2, 2, 1);
    }
  },
  quiet(ctx, m, x, y, t, state) {
    if (m.said || Math.abs(state.player.x - m.x) > 60) return;
    m.said = true;
    state.hushFor?.(m.hush);
  },
};

export const roomFront = {
  /** The keeper of the bookshop. One arm, one book at a time, no hard feelings. */
  bookshop(ctx, m, x, y, t, state) {
    const { shop } = state.level;
    if (!shop) return;
    const dx = x - m.x;
    const dy = y - m.y;
    if (shop.hand) {
      const { it } = shop.hand;
      const u = Math.min(1, shop.hand.t / SHELVE.each);
      const hx = it.homeX + 6 + dx;
      const hy = it.homeY + dy - 22 - (1 - u) ** 2 * 240;
      ctx.save();
      ctx.translate(Math.round(hx), Math.round(hy + 22));
      drawLooseRoom(ctx, { ...it, x: it.homeX });
      ctx.restore();
      arm(ctx, hx, hy, true, CARDIGAN);
      Object.assign(m, { lastX: it.homeX + 6, lastY: it.homeY, off: undefined });
      return;
    }
    if (shop.won) {
      // Fine. Have it, then.
      const treat = state.level.pickups.find((k) => k.shop);
      m.gave ??= t;
      const u = t - m.gave;
      if (u < 2.2) arm(ctx, treat.x + 10 + dx + (u > 0.5 && u < 1.6 ? Math.sin(u * 14) * 5 : 0), treat.y + dy - 14 - Math.max(0, 0.5 - u) * 480 - Math.max(0, u - 1.6) * 480, false, CARDIGAN);
      return;
    }
    if (m.lastX === undefined) return;
    m.off ??= t;
    const u = (t - m.off) / 0.5;
    if (u < 1) arm(ctx, m.lastX + dx, m.lastY + dy - 22 - u * u * 260, false, CARDIGAN);
  },
  foamgarden(ctx, m, x, y, t, state, art) {
    // Somebody is walking about under there. Where he treads, there is something to tread on.
    const p = state.player;
    const img = art.spark_river_foam;
    const next = m.stones.findIndex((s) => s > p.x + 40);
    m.stones.forEach((s, i) => {
      const sx = s - m.x + x;
      const here = i === next;
      // A steady pale rim on every stone, and slow rings spreading from the next one.
      ctx.globalAlpha = here ? 0.95 : 0.6;
      for (let k = 0; k < 7; k++) box(ctx, "#eafcf6", sx - 32 + k * 9 + Math.sin(t * 1.3 + k * 2 + i) * 2, y - 2 + (k % 2) * 2, 7, 2);
      for (const u of here ? [wrap(t * 0.45, 1), wrap(t * 0.45 + 0.5, 1)] : [wrap(t * 0.2 + i * 0.3, 1)]) {
        const [cx, cy, w, h] = FOAM[i % 3];
        const k = 0.45 + u * 0.5;
        ctx.globalAlpha = Math.sin(u * Math.PI) * (here ? 1 : 0.6);
        if (img) ctx.drawImage(img, cx, cy, w, h, Math.round(sx - (w * k) / 2), Math.round(y - 5), w * k, h * k);
      }
    });
    ctx.globalAlpha = 1;
  },
  tidyhand(ctx, m, x, y, t, state) {
    const dx = x - m.x;
    const dy = y - m.y;
    const cup = state.level.platforms.find((p) => p.tidy);
    const hand = (hx, hy, grip) => arm(ctx, hx, hy, grip);
    if (cup?.push.state === "placed") {
      const u = ((cup.tidy.t || 0) - TIDY.wait) / TIDY.carry;
      const reach = Math.min(1, (cup.tidy.t || 0) / TIDY.wait);
      hand(cup.x + dx + 8, u < 0 ? cup.y + dy - (1 - reach) * 220 : cup.y + dy, u >= 0);
    } else if (cup?.tidy.times && !cup.tidy.gone) {
      cup.tidy.left ??= t;
      const u = (t - cup.tidy.left) / 0.7;
      if (u < 1) hand(cup.x + dx + 8, cup.y + dy - u * 260, false);
    }
    if (cup?.push.state === "placed") cup.tidy.left = undefined;
    // The bookcase is more than it signed up for. It pats it, and goes.
    const big = find(state, "bookcase");
    if (big?.push.state === "placed") {
      m.t0 ??= t;
      const u = t - m.t0 - 0.9;
      if (u > 0 && u < 3.2) hand(big.x + dx + 28, big.y + dy - Math.max(0, 1 - u * 2) * 240 - Math.max(0, u - 2.5) * 380 - (u < 2 ? Math.abs(Math.sin(u * 7)) * 9 : 0), false);
    }
  },
  farbreath(ctx, m, x, y, t, state, art) {
    const raft = state.level.platforms.find((p) => p.blown);
    const u = raft ? breathSoon(raft.blown, state.elapsed) : 0;
    if (!u) return;
    const img = art.spark_otter_wind_fx;
    const back = raft.x - m.x + x;
    for (let i = 0; i < 4; i++) {
      const px = u === 2 ? back - 60 - i * 46 + Math.sin(t * 9 + i) * 6 : x - 190 + u * 120 - i * 34;
      const s = 0.7 + i * 0.12;
      ctx.globalAlpha = (u === 2 ? 0.8 : u * 0.8) * (1 - i * 0.16);
      if (img) ctx.drawImage(img, Math.round(px), Math.round(y - 26 + (i % 2) * 16), 75 * s, 55 * s);
    }
    ctx.globalAlpha = 1;
  },
  downpour(ctx, m, x, y, t, state) {
    const w = state.world?.rain;
    m.k = (m.k || 0) + ((w?.heavy ? 1 : 0.16) - (m.k || 0)) * 0.08;
    const n = Math.round(130 * m.k);
    ctx.strokeStyle = `rgba(214, 236, 248, ${0.3 + m.k * 0.35})`;
    ctx.lineWidth = m.k > 0.5 ? 2 : 1;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const rx = wrap(hash(i) * m.w - t * 60, m.w);
      const ry = wrap(hash(i * 7) * 400 + t * (560 + (i % 5) * 50), 330);
      if (rx > 52 && rx < 188 && ry > 190) continue; // dry in here
      ctx.moveTo(x + rx, ry);
      ctx.lineTo(x + rx - 3, ry + 14);
    }
    ctx.stroke();
    if (m.k > 0.5) for (let i = 0; i < 16; i++) box(ctx, "#d6ecf8", x + 196 + hash(i + Math.floor(t * 9)) * 620, 300 - hash(i * 3 + Math.floor(t * 9)) * 5, 5, 2);
  },
  leafwind(ctx, m, x, y, t, state) {
    const f = state.world?.wind.force || 0;
    m.shift = (m.shift || 0) + ((f ? Math.sign(f) * 230 : 6) * Math.min(0.05, Math.max(0, t - (m.clock ?? t))));
    m.clock = t;
    for (let i = 0; i < 26; i++) {
      const lx = wrap(hash(i) * 900 + m.shift * (0.8 + hash(i * 3) * 0.5), m.w + 60) - 30;
      const ly = 34 + hash(i * 7) * 138 + Math.sin(t * 3 + i) * (f ? 9 : 3) + (f ? 0 : 8);
      const flat = Math.abs(Math.cos(t * (f ? 9 : 1.5) + i));
      box(ctx, INK, x + lx - 1, ly - 1, 10, 3 + flat * 4);
      box(ctx, ["#d9773a", "#e2b04a", "#a9502f", "#8fb05a"][i % 4], x + lx, ly, 8, 1 + flat * 4);
    }
  },
  gullfollow(ctx, m, x, y, t, state, art) {
    const b = find(state, m.by);
    if (!b?.glide.leg || state.player.standingPlatform !== b) return;
    const img = art.spark_bay_seagull;
    if (img) for (let i = 0; i < 3; i++) {
      ctx.drawImage(inked(img, 60, 8, 56, 32, 38, 22), Math.round(b.x - m.x + x - 50 - i * 34 + Math.sin(t * 0.9 + i) * 12), Math.round(b.y - m.y + y - 92 + i * 13 + Math.sin(t * 1.6 + i * 2) * 6));
    }
  },
  /** Slow sheet lightning. It swells and fades over two seconds; nothing ever flickers. */
  dark(ctx, m, x, y, t, state) {
    const { player, settings = {} } = state;
    const inside = Math.min(1, Math.max(0, (player.x - m.x + 60) / 160), Math.max(0, (m.x + m.w + 40 - player.x) / 160));
    if (inside <= 0) return;
    const c = wrap(state.elapsed, 4.4);
    const glow = c < 2.4 ? Math.sin((c / 2.4) * Math.PI) ** 2 : 0;
    // With Less motion or high contrast on, one steady lantern-lit dusk instead.
    const steady = settings.reducedMotion || settings.highContrast;
    const night = inside * (steady ? 0.42 : 0.9 - glow * 0.72);
    const px = player.x + 14 - m.x + x;
    const py = player.y + 12 - m.y + y;
    const g = ctx.createRadialGradient(px, py, 34, px, py, 120);
    g.addColorStop(0, `rgba(12, 14, 34, ${night * 0.12})`);
    g.addColorStop(1, `rgba(12, 14, 34, ${night})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VW, VH);
    if (!steady && glow > 0.05) {
      const sky = ctx.createLinearGradient(0, 0, 0, 250);
      sky.addColorStop(0, `rgba(196, 214, 255, ${glow * 0.18 * inside})`);
      sky.addColorStop(1, "rgba(196, 214, 255, 0)");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, VW, 250);
    }
  },
};
