/**
 * The big pictures behind the rooms: Kinsol's giant timbers, the nest, the iron stairs,
 * someone else's meeting. Built from finished art where there is any. All looks, no rules.
 */
import { drawBark } from "./bark.js";
import { box, hash, poly } from "./pieces.js";

const INK = "#1c1626";
/** How much world the picture shows. Bigger only while the camera has backed away. */
let VW = 640;
let VH = 360;
export const viewPieces = (w, h) => ((VW = w), (VH = h));
const wrap = (v, m) => ((v % m) + m) % m;

/* ---------- Kinsol ---------- */

/** Pieces inside the painted trestle kit. */
const KIT = {
  tower: [18, 24, 112, 184], // the braced lattice, repeats every 184
  slim: [162, 40, 40, 168],
  beam: [180, 0, 184, 21],
  foot: [220, 86, 58, 41],
};
const hazed = new Map();
function kitPiece(img, name, haze) {
  const key = `${name}|${haze}`;
  if (hazed.has(key)) return hazed.get(key);
  const [sx, sy, w, h] = KIT[name];
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  g.drawImage(img, sx, sy, w, h, 0, 0, w, h);
  g.globalCompositeOperation = "source-atop";
  g.globalAlpha = haze;
  g.fillStyle = "#b7c6cb";
  g.fillRect(0, 0, w, h);
  hazed.set(key, c);
  return c;
}

/** One tower, from the deck to as far down as anyone can see. */
function tower(ctx, img, x, y0, y1, size, haze) {
  const t = kitPiece(img, "tower", haze);
  const h = Math.round(t.height * size);
  const w = Math.round(t.width * size);
  for (let y = y0; y < y1; y += h) ctx.drawImage(t, Math.round(x), Math.round(y), w, h);
}
function beamRow(ctx, img, x0, x1, y, size, haze) {
  const b = kitPiece(img, "beam", haze);
  const w = Math.round(b.width * size);
  for (let x = x0; x < x1; x += w) ctx.drawImage(b, Math.round(x), Math.round(y), Math.min(w, x1 - x), Math.round(b.height * size));
}

/** The legs behind every deck: huge, pale and far apart, so the bridge has a size. */
export function drawGiants(ctx, art, cam, deckY) {
  const img = art.spark_trestle_struct;
  if (!img) return;
  const y = deckY - cam.y + 14;
  // Backed away, the near legs stand exactly under the deck and go all the way down.
  for (const [speed, gap, size, haze] of [[VW > 700 ? 0.8 : 0.42, 300, 1.35, 0.66], [VW > 700 ? 1 : 0.72, 420, 2.1, VW > 700 ? 0.12 : 0.4]]) {
    const shift = cam.x * speed;
    const first = Math.floor(shift / gap) - 1;
    for (let n = first; n * gap - shift < VW + 40; n++) tower(ctx, img, n * gap - shift + 60, y, VH, size, haze);
    beamRow(ctx, img, -wrap(shift, 184 * size), VW, y - 6, size, haze);
  }
}

export const backPieces = {
  /** Three screens of frame, close enough to touch. */
  timbers(ctx, m, x, y, t, state, art) {
    const img = art.spark_trestle_struct;
    box(ctx, "#26343a", x, Math.max(0, y + 322), m.w, VH);
    if (!img) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y + 322, m.w, m.h - 322);
    ctx.clip();
    for (const dx of [-20, 150, 330]) tower(ctx, img, x + dx, y + 322, y + m.h, 1.7, 0.36);
    for (let d = 420; d < m.h; d += 220) beamRow(ctx, img, x, x + m.w, y + d, 1.2, 0.3);
    ctx.restore();
  },
  updraft(ctx, m, x, y, t) {
    if (y > VH || y + m.h < 0) return;
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < Math.ceil(m.h / 22); i++) {
      const d = wrap(i * 53 - t * 260, m.h);
      const px = x + 5 + hash(i * 7) * (m.w - 12) + Math.sin(t * 3 + i) * 4;
      box(ctx, i % 3 ? "#eef6f4" : "#c9dbe0", px, y + d, 2, 12 + (i % 3) * 7);
      if (i % 6 === 0) box(ctx, "#c98b51", px + 5, y + wrap(d + 40, m.h), 4, 3);
    }
    ctx.globalAlpha = 1;
  },
  /** Where the two winds meet: a seam of dust that leans one way, then the other. */
  split(ctx, m, x, y, t, state) {
    const zones = state.level.windZones.filter((z) => z.from === m.x || z.to === m.x);
    const c = zones[0]?.cycle;
    const on = c && state.elapsed % (c.blow + c.calm) < c.blow;
    ctx.globalAlpha = on ? 0.6 : 0.2;
    for (let i = 0; i < 16; i++) box(ctx, "#eef6f4", x + Math.sin(t * 4 + i * 1.7) * (on ? 14 : 5), y + 30 + wrap(i * 47 + t * 90, 270), 3, 6);
    ctx.globalAlpha = 1;
  },

  /* ---------- Office ---------- */
  othermeeting(ctx, m, x, y, t) {
    if (y > VH || y + m.h < 0) return;
    box(ctx, "#6f7f8c", x, y, m.w, m.h);
    box(ctx, "#8497a5", x, y, m.w, m.h - 40);
    for (let i = 0; i < 4; i++) {
      const wx = x + 40 + i * 142;
      box(ctx, INK, wx - 2, y + 14, 96, 54);
      box(ctx, "#c9dde6", wx, y + 16, 92, 50);
      for (let k = 0; k < 7; k++) box(ctx, "#a9c2ce", wx, y + 19 + k * 7, 92, 2);
    }
    // Everyone is looking at the chart. Nobody looks at the cat.
    box(ctx, INK, x + 508, y + 10, 72, 66);
    box(ctx, "#fbf3df", x + 510, y + 12, 68, 62);
    [18, 26, 22, 34, 30, 46].forEach((h, i) => box(ctx, "#d9785f", x + 516 + i * 10, y + 68 - h, 7, h));
    for (let i = 0; i < 6; i++) {
      const px = x + 104 + i * 68;
      const nod = Math.sin(t * 1.4 + i * 1.1) > 0.8 ? 1 : 0;
      box(ctx, "#33404c", px, y + 58, 26, 46);
      box(ctx, "#33404c", px + 5, y + 38 + nod, 16, 17);
      box(ctx, "#465664", px + 2, y + 60, 4, 40);
    }
  },
  cranks(ctx, m, x, y, t, state) {
    for (const p of state.level.platforms) {
      if (!p.crank) continue;
      const px = p.x - m.x + x;
      const cy = p.y - m.y + y + 52;
      box(ctx, INK, px + 3, cy - 40, 3, 44);
      const a = p.open * 14;
      ctx.save();
      ctx.translate(px + 5, cy + 4);
      ctx.rotate(a);
      box(ctx, INK, -2, -2, 13, 5);
      box(ctx, "#ffd447", 8, -4, 5, 8);
      ctx.restore();
    }
  },
  ironstairs(ctx, m, x, y) {
    const rail = (a, b, c, d) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(a, b);
      ctx.lineTo(c, d);
      ctx.stroke();
      ctx.strokeStyle = "#5e6b74";
      ctx.lineWidth = 2;
      ctx.stroke();
    };
    for (let i = 0; i * 110 < m.h - 20; i++) {
      const y0 = y + i * 110;
      if (y0 > VH || y0 + 110 < 0) continue;
      const left = i % 2 === 0;
      rail(x + (left ? 100 : 80), y0 + 4, x + (left ? 160 : 20), y0 + 112);
      for (let k = 1; k < 8; k++) {
        const u = k / 8;
        const sx = x + (left ? 100 + 60 * u : 80 - 60 * u);
        box(ctx, "#3a444c", sx - 9, y0 + 110 * u, 18, 3);
      }
    }
    for (const dx of [2, m.w - 4]) box(ctx, INK, x + dx, Math.max(0, y), 4, Math.min(VH, y + m.h) - Math.max(0, y));
  },

  /* ---------- Cedar ---------- */
  nest(ctx, m, x, y, t) {
    // Twigs the size of fence posts.
    for (let i = 0; i < 46; i++) {
      const a = hash(i * 13);
      const u = i / 46;
      const px = x - 130 + u * 250;
      ctx.save();
      ctx.translate(px, y - 6 - a * 22 - Math.abs(u - 0.5) * 34);
      ctx.rotate((a - 0.5) * 1.1 + (u - 0.5) * 0.7);
      box(ctx, INK, -26, -4, 54, 9);
      box(ctx, ["#7a5638", "#97704a", "#5d4430"][i % 3], -25, -3, 52, 6);
      box(ctx, "#c09c6f", -25, -3, 52, 1);
      ctx.restore();
    }
    for (let i = 0; i < 14; i++) box(ctx, i % 2 ? "#e9dcc4" : "#cdbb93", x - 70 + i * 10, y - 9 + (i % 3) * 2, 13, 4);
    // One feather, taller than he is, and nothing else of its kind anywhere.
    ctx.save();
    ctx.translate(x + 74, y - 34);
    ctx.rotate(0.42 + Math.sin(t * 1.1) * 0.05);
    poly(ctx, INK, [0, 34], [-13, 4], [-9, -30], [2, -44], [13, -26], [12, 6]);
    poly(ctx, "#4fb8d8", [0, 30], [-10, 4], [-7, -28], [2, -40], [10, -25], [9, 6]);
    poly(ctx, "#a9ecf6", [1, 28], [-7, 2], [-5, -26], [2, -38]);
    box(ctx, "#e6fbff", 0, -36, 2, 74);
    ctx.restore();
  },
  /** Four dots at the bottom of the tree, arguing about the ladder. */
  arguing(ctx, m, x, y, t) {
    ["#46546b", "#8a5a34", "#5a6b52", "#7b4b57"].forEach((c, i) => {
      const hop = Math.sin(t * 5 + i * 2) > 0.7 ? 2 : 0;
      const px = x + i * 15 + (i > 1 ? 6 : 0);
      box(ctx, INK, px - 1, y - 9 - hop, 7, 11);
      box(ctx, "#eec39a", px, y - 8 - hop, 5, 4);
      box(ctx, c, px, y - 4 - hop, 5, 5);
      if ((Math.floor(t * 1.5) + i) % 4 === 0) box(ctx, "#fbf3df", px + 1, y - 18, 4, 5), box(ctx, "#fbf3df", px + 2, y - 12, 2, 2);
    });
  },
  lowtree(ctx, m, x, y, t, state, art) {
    // The underside of somebody else's tree: our bark, our creepers.
    if (art.spark_cedar_bark) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - 40, 0, m.w + 80, Math.max(0, y + 22));
      ctx.clip();
      ctx.translate(x - 40, y + 22);
      ctx.rotate(-Math.PI / 2);
      drawBark(ctx, art, 0, 44, 0, m.w + 80, 0);
      ctx.restore();
    } else box(ctx, INK, x - 40, 0, m.w + 80, Math.max(0, y + 22));
    const vine = art.spark_cedar_vine;
    if (vine) for (let i = 0; i < Math.ceil(m.w / 34) + 1; i++) {
      const sway = Math.sin(t * 0.9 + i) * 2;
      const h = 54 + hash(i * 3) * 46;
      ctx.drawImage(vine, 8, 8, 32, 112, Math.round(x - 34 + i * 34 + sway), Math.round(y + 12), 32, Math.round(h));
    }
  },
};

export const frontPieces = {
  /** The birds stop. Something very large goes over. The birds start again. */
  overhead(ctx, m, x, y, t, state) {
    const p = state.player;
    if (m.t === undefined) {
      if (p.x < m.x - 260 || !p.onGround) return birds(ctx, m, x, y, t, 1);
      m.t = 0;
      m.at = t;
      state.hushFor?.(4.4);
    }
    m.t = t - m.at;
    const quiet = Math.min(1, m.t * 2) * (m.t < 4.2 ? 1 : Math.max(0, 1 - (m.t - 4.2)));
    birds(ctx, m, x, y, t, 1 - quiet);
    if (m.t > 4.6) return;
    const u = (m.t - 0.7) / 3;
    if (u < 0 || u > 1) return;
    const sx = 900 - u * 1250;
    ctx.save();
    ctx.globalAlpha = 0.42;
    const flap = Math.sin(m.t * 3.4) * 26;
    poly(ctx, "#0b1020", [sx - 260, 120 + flap], [sx - 90, 40], [sx, 74], [sx + 90, 40], [sx + 260, 120 + flap], [sx + 120, 160], [sx + 40, 250], [sx, 300], [sx - 40, 250], [sx - 120, 160]);
    ctx.restore();
  },
};

function birds(ctx, m, x, y, t, amount) {
  if (amount <= 0.05) return;
  ctx.globalAlpha = amount;
  for (let i = 0; i < 5; i++) {
    const bx = wrap(i * 143 + t * (26 + i * 5), 760) - 60;
    const by = 46 + i * 15 + Math.sin(t * 2 + i) * 6;
    const f = Math.sin(t * 11 + i * 2) * 4;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx - 7, by - f);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx + 7, by - f);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** A branch or beam at head height. Bright underside, so the gap below it reads. */
export function drawLowBar(ctx, h, x, y, t, art = {}) {
  if (h.kind === "beam" || h.h < 40) {
    box(ctx, INK, x - 2, y - 2, h.w + 4, h.h + 4);
    box(ctx, h.kind === "beam" ? "#7d5d42" : "#97704a", x, y, h.w, h.h);
    box(ctx, "#d9b483", x, y, h.w, 2);
    if (h.kind !== "beam") for (let i = 0; i < 3; i++) poly(ctx, "#4f7a3a", [x + i * 11 - 4, y - 1], [x + i * 11 + 8, y - 1], [x + i * 11 + 2, y - 12]);
  } else {
    drawBark(ctx, art, x + 6, h.w - 12, Math.min(0, y), y + h.h - 2, y);
    const vine = art.spark_cedar_vine;
    if (vine) for (let by = y + h.h - 104; by > -100; by -= 78) for (const side of [-1, 1]) {
      ctx.drawImage(vine, 8, 8, 32, 112, Math.round(x + h.w / 2 - 16 + side * 9 + Math.sin(t * 1.2 + by) * 2), Math.round(by), 32, 104);
    }
  }
  if (h.duck) box(ctx, "#ffd447", x - 2, y + h.h - 2, h.w + 4, 2);
}

/* ---------- The Bay at the end of the day ---------- */

export function drawHarbour(ctx, art, cam, t, calm) {
  const boat = art.spark_bay_boat;
  const gull = art.spark_bay_seagull;
  const float = calm ? 0 : t;
  if (boat) for (let i = 0; i < 3; i++) {
    const x = wrap(i * 470 + 240 - cam.x * 0.45 - float * (3 + i), 1400) - 160;
    ctx.drawImage(boat, Math.round(x), Math.round(224 + i * 9 - cam.y + Math.sin(float * 0.9 + i) * 2), 84, 84);
  }
  if (gull) for (let i = 0; i < 5; i++) {
    const x = wrap(i * 213 + float * (24 + i * 7) - cam.x * 0.3, 860) - 90;
    const y = 40 + i * 21 + Math.sin(float * 1.1 + i * 2) * 9;
    const s = 26 + (i % 3) * 7;
    ctx.drawImage(gull, 60, 8, 56, 32, Math.round(x), Math.round(y), s * 1.6, s);
  }
}

/** Warm light on everything standing in it. Drawn over the cast, under the words. */
const TINT = {
  office: ["#ffd9a0", 0.07], office_break: ["#ffe6b8", 0.06], office_hall: ["#a9c8e0", 0.1], downtown: ["#ffe0b0", 0.05], station: ["#ffe0b0", 0.06],
  river: ["#a9dcd8", 0.08], marsh: ["#cfeadf", 0.07], trees: ["#9fcf94", 0.1], canopy: ["#c9e6a0", 0.09], trestle: ["#c3d3dc", 0.09],
  bluff: ["#d3dcd8", 0.07], tzouhalem: ["#ffe6a0", 0.08], prevost: ["#7f93b8", 0.16], estuary: ["#ffb868", 0.13], bay: ["#ffb060", 0.13],
};
export function drawSceneLight(ctx, scene) {
  const tint = TINT[scene];
  if (!tint) return;
  ctx.save();
  ctx.globalCompositeOperation = "soft-light";
  ctx.globalAlpha = Math.min(1, tint[1] * 3.2);
  ctx.fillStyle = tint[0];
  ctx.fillRect(0, 0, VW, VH);
  ctx.restore();
}
