/**
 * The big moments, drawn. Each is a mark in a room, watching the room and remembering a
 * little. Nothing flashes: light swells and fades. With Less motion, the picture is calmer
 * but says the same thing.
 */
import { drawCoworker } from "../lab/draw.js";
import { limbState } from "./left_behind.js";
import { box, drawBus, hash, poly } from "./pieces.js";

const INK = "#1c1626";
const PAPER = "#fbf3df";
const CREW = ["presenter", "junior", "elder", "colleague"];
let VW = 640;
let VH = 360;
export const viewWonders = (w, h) => ((VW = w), (VH = h));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = (v, m) => ((v % m) + m) % m;
const calmly = (state) => Boolean(state.settings?.reducedMotion);
/** Seconds since this mark last drew. Each keeps its own clock, so a pause costs nothing. */
function tick(m, t) {
  const dt = clamp(t - (m.seen ?? t), 0, 0.05);
  m.seen = t;
  return dt;
}
const crewman = (ctx, art, i, x, y, pose, face, t, scale = 1) => {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(scale, scale);
  drawCoworker(ctx, { images: art }, { id: CREW[i], face, pose, x: 0, y: 0 }, t + i * 0.31);
  ctx.restore();
};
const sheet = (ctx, x, y, r, w = 9, h = 7) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(r);
  box(ctx, INK, -w / 2 - 1, -h / 2 - 1, w + 2, h + 2);
  box(ctx, PAPER, -w / 2, -h / 2, w, h);
  box(ctx, "#a59c8c", -w / 2 + 2, -1, w - 4, 1);
  ctx.restore();
};
const BINDERS = ["#c4553d", "#3d5a8c", "#e2a83a", "#4c8a5a", "#7b4b8c"];

/** A tower of quarterly reports. Nobody has read any of them. */
export function reportsTower(ctx, p, x, y) {
  for (let i = 0; i * 12 < p.h; i++) {
    const o = Math.round(Math.sin(i * 2.1 + p.x) * 4);
    const h = Math.min(12, p.h - i * 12);
    box(ctx, INK, x + o - 1, y + i * 12 - 1, p.w + 2, h + 1);
    box(ctx, BINDERS[(i + Math.floor(p.x / 40)) % 5], x + o, y + i * 12, p.w, h - 1);
    box(ctx, "rgba(255, 255, 255, 0.35)", x + o, y + i * 12, p.w, 1);
    box(ctx, PAPER, x + o + p.w - 13, y + i * 12 + 2, 10, h - 5);
    box(ctx, INK, x + o + 4, y + i * 12 + 4, 14, 2);
  }
}

/* ---------- 1. The quarterly reports ---------- */
function avalancheBack(ctx, m, x, y, t, state, art) {
  const chair = state.level.platforms.find((p) => p.id === m.by);
  const at = chair.x - m.x;
  // Morning, coming in from the far door.
  for (let i = 0; i < 4; i++) {
    const g = ctx.createLinearGradient(0, y - 300, 0, y);
    g.addColorStop(0, "rgba(255, 224, 140, 0.42)");
    g.addColorStop(1, "rgba(255, 224, 140, 0.06)");
    const sx = x + 560 + i * 250;
    poly(ctx, g, [sx + 150, y - 300], [sx + 220, y - 300], [sx + 60, y], [sx - 60, y]);
  }
  // The accounts department: a long window with a counter, and four people behind it.
  box(ctx, INK, x + 120, y - 176, 720, 100);
  box(ctx, "#f1dcae", x + 124, y - 172, 712, 92);
  for (let i = 0; i < 9; i++) box(ctx, "#e3c78f", x + 124 + i * 80, y - 172, 40, 92);
  [220, 380, 560, 720].forEach((dx, i) => {
    const gone = at > dx - 130 && chair.glide.leg > 0;
    m.duck ??= [0, 0, 0, 0];
    if (gone) m.duck[i] = Math.min(1, m.duck[i] + 0.09);
    const peek = m.duck[i] >= 1 && at > dx + 220 ? 12 + Math.sin(t * 2 + i) * 3 : 0;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 124, y - 172, 712, 80);
    ctx.clip();
    crewman(ctx, art, i, x + dx, y - 84 + m.duck[i] * 52 - peek, gone ? "stand" : "stand", at < dx ? -1 : 1, t);
    ctx.restore();
    if (gone && m.duck[i] < 1) {
      box(ctx, "#ffd447", x + dx - 2, y - 168, 4, 9);
      box(ctx, "#ffd447", x + dx - 2, y - 157, 4, 3);
    }
  });
  box(ctx, INK, x + 116, y - 92, 728, 16);
  box(ctx, "#8a5a34", x + 118, y - 90, 724, 11);
  box(ctx, "#c98f5a", x + 118, y - 90, 724, 2);
  for (const d of [118, 300, 480, 660, 838]) box(ctx, INK, x + d, y - 176, 4, 100);
}
function avalancheFront(ctx, m, x, y, t, state) {
  const dt = tick(m, t);
  m.bits ??= [];
  for (const p of state.level.platforms) {
    if (p.look !== "reports" || !p.hidden || p.scattered) continue;
    p.scattered = true;
    m.snow = 5;
    const n = Math.floor(p.h / 12);
    for (let i = 0; i < n; i++) m.bits.push({ x: p.x + p.w / 2, y: p.y + i * 12, vx: 60 + hash(i + p.x) * 230, vy: -150 - hash(i * 3 + p.x) * 210, r: 0, vr: 3 + hash(i) * 8, c: BINDERS[i % 5], life: 1.7 });
  }
  const cam = m.x - x;
  for (const b of m.bits) {
    b.life -= dt;
    b.vy += 620 * dt;
    b.x += b.vx * dt;
    b.y = Math.min(m.y - 5, b.y + b.vy * dt);
    if (b.y >= m.y - 5) b.vx *= 0.9;
    else b.r += b.vr * dt;
    if (b.life <= 0) continue;
    ctx.save();
    ctx.globalAlpha *= Math.min(1, b.life * 3);
    ctx.translate(Math.round(b.x - cam), Math.round(b.y - m.y + y));
    ctx.rotate(b.r);
    box(ctx, INK, -11, -6, 22, 12);
    box(ctx, b.c, -10, -5, 20, 10);
    box(ctx, PAPER, -10, 3, 20, 2);
    ctx.restore();
  }
  m.bits = m.bits.filter((b) => b.life > 0);
  // Then it snows. Pages, all the way down the hall and out into the sunshine.
  if (!(m.snow > 0)) return;
  m.fall = (m.fall || 0) + dt;
  const flung = state.level.platforms.find((p) => p.id === m.by).glide.leg > 1;
  if (!flung || m.fall > 14) m.snow = m.fall > 14 ? m.snow - dt : m.snow;
  const n = calmly(state) ? 14 : Math.round(54 * Math.min(1, m.fall * 0.7) * Math.min(1, m.snow / 2));
  for (let i = 0; i < n; i++) {
    const px = wrap(hash(i) * 760 - cam * (0.8 + hash(i * 5) * 0.5) + m.fall * 26, VW + 40) - 20;
    const py = wrap(hash(i * 7) * 420 + m.fall * (38 + hash(i * 3) * 44), VH + 30) - 15;
    sheet(ctx, px + Math.sin(t * 2 + i) * 9, py, Math.sin(t * 2.4 + i * 2) * 0.9);
  }
}

/* ---------- 2. Every awning on the street ---------- */
/** One long row of shops, painted once. The awnings belong to them. */
function shopRow(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  const names = ["BOOKS", "TEA", "HATS", "RECORDS", "BREAD", "YARN", "BIKES", "FLOWERS"];
  for (let i = 0; i * 186 < w; i++) {
    const x = i * 186;
    const top = [0, 22, 10, 30, 6, 18][i % 6];
    const [wall, dark, light] = [["#8a4a3f", "#6f382f", "#a5604f"], ["#5d7a8c", "#486273", "#7894a4"], ["#b58a52", "#93703f", "#cda56c"], ["#7d8f6a", "#637353", "#98aa84"]][i % 4];
    box(g, INK, x, top, 186, h);
    box(g, wall, x + 2, top + 2, 182, h);
    for (let r = 0; r * 8 < h - top; r++) for (let k = 0; k < 12; k++) if (hash(i * 99 + r * 31 + k) > 0.55) box(g, hash(r * 7 + k) > 0.5 ? dark : light, x + 3 + k * 15 + (r % 2) * 7, top + 14 + r * 8, 13, 6);
    box(g, INK, x, top, 186, 13);
    box(g, light, x + 2, top + 2, 182, 8);
    for (const d of [22, 78, 134]) {
      box(g, INK, x + d - 2, top + 26, 34, 46);
      box(g, "#33475a", x + d, top + 28, 30, 42);
      box(g, "#ffd98a", x + d, top + 28, 30, hash(i * 5 + d) > 0.45 ? 42 : 0);
      box(g, INK, x + d + 14, top + 28, 2, 42);
      box(g, INK, x + d, top + 48, 30, 2);
      box(g, light, x + d - 4, top + 72, 38, 4);
    }
    // Shop window, sign and door, all lit
    const y = h - 118;
    box(g, INK, x + 8, y, 170, 22);
    box(g, ["#2f6f73", "#a3423c", "#3d5a8c", "#5b4a7c"][i % 4], x + 10, y + 2, 166, 18);
    g.fillStyle = "#fff3cf";
    g.font = "900 14px ui-monospace, Menlo, monospace";
    g.textAlign = "center";
    g.fillText(names[i % names.length], x + 93, y + 16);
    box(g, INK, x + 10, y + 26, 120, 72);
    box(g, "#ffe2a0", x + 13, y + 29, 114, 66);
    box(g, "#ffd07a", x + 13, y + 64, 114, 31);
    for (let k = 0; k < 6; k++) box(g, ["#7b4b57", "#3d5a8c", "#4c8a5a"][k % 3], x + 20 + k * 18, y + 74 - hash(k + i) * 18, 11, 21 + hash(k + i) * 18);
    box(g, INK, x + 68, y + 29, 3, 66);
    box(g, INK, x + 138, y + 26, 38, 92);
    box(g, dark, x + 141, y + 29, 32, 89);
    box(g, "#ffe2a0", x + 146, y + 35, 22, 40);
    box(g, dark, x + 8, y + 98, 128, 20);
  }
  return c;
}
function symphonyBack(ctx, m, x, y, t, state, art) {
  const dt = tick(m, t);
  const p = state.player;
  const inRoom = p.x > m.x - 40;
  m.crew ??= [0, 1, 2, 3].map((i) => ({ x: -160 - i * 44, wet: 0 }));
  m.bus ??= -520;
  if (inRoom) {
    const lead = clamp(p.x - m.x, 0, m.w);
    // The bus keeps up. The four of them very nearly do.
    m.bus += clamp((lead - 150 - m.bus) * 1.4, -20, 260) * dt;
    m.crew.forEach((c, i) => {
      c.wet = Math.max(0, c.wet - dt);
      const want = Math.min(m.w - 210 - i * 34, lead - 96 - i * 42);
      const v = c.wet > 2.2 ? 0 : clamp((want - c.x) * 2.2, 0, 215);
      c.moving = v > 14;
      c.x += v * dt;
    });
  }
  for (const a of state.level.platforms) {
    if (a.look !== "wetawning" || a.x < m.x || !a.dumped || a.poured) continue;
    a.poured = true;
    m.pour = { x: a.x + a.w / 2 - m.x, t: 0 };
    for (const c of m.crew) if (Math.abs(c.x - m.pour.x) < 150) c.wet = 3;
  }
  m.row ??= shopRow(m.w + 372, 290);
  ctx.drawImage(m.row, Math.round(x - 186), Math.round(y - 302));
  // Down on the street, behind the awnings
  box(ctx, "#4b5360", x - 186, y - 12, m.w + 372, 12);
  for (let i = 0; i < m.w / 70; i++) box(ctx, "#e7ddb8", x + i * 70, y - 7, 32, 2);
  drawBus(ctx, { w: 176, h: 60 }, x + m.bus, y - 70 + Math.sin(t * 13) * 0.8, 1, t);
  poly(ctx, "rgba(255, 244, 178, 0.32)", [x + m.bus + 176, y - 30], [x + m.bus + 300, y - 44], [x + m.bus + 300, y - 2], [x + m.bus + 176, y - 18]);
  if (m.pour) {
    // Water running off the roof of the bus after each one
    const u = m.pour.t;
    if (u < 1.2 && Math.abs(m.bus + 88 - m.pour.x) < 190) for (let i = 0; i < 22; i++) box(ctx, i % 3 ? "#7cc8e6" : "#eafaff", x + m.bus + hash(i) * 176, y - 70 + ((u * 130 + hash(i * 3) * 60) % 62), 3, 8);
  }
  m.crew.forEach((c, i) => {
    crewman(ctx, art, i, x + c.x, y - 2, c.wet > 2.2 ? "squash" : c.moving ? "walk" : "stand", 1, t);
    if (c.wet > 0) for (let k = 0; k < 7; k++) {
      const u = (t * 1.9 + k / 7 + i * 0.2) % 1;
      box(ctx, "#a7e4ff", x + c.x - 15 + hash(k + i * 9) * 30, y - 48 + u * 44, 2, 5);
    }
  });
}
function symphonyFront(ctx, m, x, y, t, state) {
  if (!m.pour) return;
  m.pour.t += clamp(t - (m.seen2 ?? t), 0, 0.05);
  m.seen2 = t;
  const u = m.pour.t;
  if (u > 1.5) return;
  // Two great arcs of last night's rain
  const n = calmly(state) ? 26 : 88;
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1;
    const late = hash(i * 5) * 0.34;
    const v = u - late;
    if (v < 0) continue;
    const px = m.pour.x + side * (40 + v * (70 + hash(i) * 150));
    const py = -100 - v * (120 + hash(i * 3) * 70) + v * v * 420;
    if (py < 0) box(ctx, i % 3 ? "#7cc8e6" : "#eafaff", x + px, y + py, 4, 10);
    else if (py < 60) box(ctx, "#eafaff", x + px, y - 4 - hash(i) * 8, 5, 2);
  }
  // and, being water in sunlight, a rainbow
  const a = Math.sin(Math.min(1, u / 1.5) * Math.PI) * 0.5;
  ["#ff7a8a", "#ffb35c", "#ffe66b", "#8fe08a", "#7cc8f0", "#b79af0"].forEach((c, i) => {
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = c;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + m.pour.x, y - 20, 128 - i * 3, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.restore();
  });
}

/* ---------- 3. The jam goes, and the sail ---------- */
function surge(ctx, m, x, y, t, state) {
  const dt = tick(m, t);
  const key = state.level.platforms.find((p) => p.id === "key");
  const going = key && key.state !== "cracked";
  if (going) m.t = (m.t || 0) + dt;
  if (!m.t) {
    // Holding, just about: everything behind it leaning on everything in front.
    for (let i = 0; i < 9; i++) {
      const lx = x + 160 + (i % 3) * 58 + i * 18;
      const ly = y - 6 - Math.floor(i / 3) * 13 + Math.sin(t * 1.3 + i) * 1.2;
      log(ctx, lx, ly, 74, -0.12 + hash(i) * 0.3);
    }
    return;
  }
  const front = m.t * 330;
  for (let i = 0; i < 26; i++) {
    const lx = front - i * 74 - hash(i) * 50;
    if (lx < -60 || lx > m.w) continue;
    const ly = -4 - Math.abs(Math.sin(m.t * 6 + i * 1.7)) * (12 + hash(i * 3) * 16);
    log(ctx, x + lx, y + ly, 62 + hash(i) * 40, Math.sin(m.t * 5 + i) * 0.4);
  }
  const wash = Math.min(1, m.t * 2) * clamp((9 - m.t) / 3, 0, 1);
  for (let i = 0; i < 60 * wash; i++) {
    const px = wrap(hash(i) * m.w + m.t * 360, m.w);
    if (px < front + 40) box(ctx, i % 3 ? "#e9fbff" : "#a9dbdb", x + px, y - 2 - Math.abs(Math.sin(m.t * 7 + i)) * 22 * hash(i * 7), 9, 4);
  }
}
function log(ctx, x, y, w, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(r);
  box(ctx, INK, -w / 2 - 1, -8, w + 2, 16);
  box(ctx, "#8f6844", -w / 2, -7, w, 14);
  box(ctx, "#c79a69", -w / 2, -7, w, 3);
  box(ctx, "#f4d9a8", w / 2 - 9, -6, 8, 12);
  box(ctx, "#8f6844", w / 2 - 7, -2, 4, 4);
  ctx.restore();
}
function sailRun(ctx, m, x, y, t, state, art) {
  const sail = state.level.platforms.find((p) => p.id === "sail");
  if (!sail?.glide.freed || !(sail.glide.leg > 0)) return;
  const dt = tick(m, t);
  m.t = (m.t || 0) + dt;
  const sx = sail.x - m.x + x;
  const sy = sail.y - m.y + y;
  // His whole breath, all the way across: ribbons that curl round the sail.
  const fade = clamp((4.6 - m.t) / 1.2, 0, 1);
  ctx.save();
  ctx.globalAlpha *= fade;
  for (let i = 0; i < (calmly(state) ? 4 : 9); i++) {
    ctx.strokeStyle = i % 3 ? "rgba(236, 251, 255, 0.85)" : "rgba(140, 226, 230, 0.85)";
    ctx.lineWidth = i % 3 ? 2 : 4;
    ctx.beginPath();
    for (let k = 0; k <= 22; k++) {
      const u = k / 22;
      const px = sx + 40 - 420 * (1 - u) + Math.sin(t * 3 + i) * 8;
      const py = sy - 58 + (i - 4) * 9 * (0.5 + (1 - u)) + Math.sin(u * 9 - t * 12 + i) * 7;
      if (k) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
    }
    ctx.stroke();
  }
  const fx = art.spark_otter_wind_fx;
  if (fx) for (let i = 0; i < 3; i++) ctx.drawImage(fx, Math.round(sx - 130 - i * 90 + Math.sin(t * 8 + i) * 8), Math.round(sy - 74 + (i % 2) * 22), 110, 80);
  ctx.restore();
  // Bow wave
  for (let i = 0; i < 14; i++) {
    const u = (t * 2.4 + i / 14) % 1;
    box(ctx, i % 2 ? "#e9fbff" : "#a9dbdb", sx + (i % 2 ? sail.w : 0) + (i % 2 ? 1 : -1) * u * 34, sy + 8 - Math.sin(u * Math.PI) * 24, 5, 4);
  }
}

/* ---------- 4. Where a limb came down, the light comes in ---------- */
function sunshafts(ctx, m, x, y, t, state) {
  const { level } = state;
  m.k ??= {};
  const above = state.saveRef?.progress?.campaign?.left;
  const holes = level.platforms.filter((p) => p.kind === "branch" && p.id && p.state !== "cracked").map((p) => ({ id: p.id, x: (p.fromX ?? p.x) + p.w / 2 }));
  // Limbs he broke lower down leave their light here too, on the way back up.
  if (level.key === "trees3") for (const [i, id] of ["high", "low", "choice"].entries()) if (limbState(above, "trees2", id) !== "up") holes.push({ id: `was_${id}`, x: 200 + i * 460,  });
  for (const h of holes) {
    m.k[h.id] = Math.min(1, (m.k[h.id] || 0) + 0.012);
    const k = m.k[h.id] * (0.8 + Math.sin(t * 0.7 + h.x) * 0.2);
    const cx = h.x - m.x + x;
    if (cx < -260 || cx > VW + 200) continue;
    const top = -20;
    const g = ctx.createLinearGradient(0, top, 0, VH);
    g.addColorStop(0, `rgba(255, 224, 130, ${0.46 * k})`);
    g.addColorStop(0.7, `rgba(255, 214, 120, ${0.2 * k})`);
    g.addColorStop(1, "rgba(255, 214, 120, 0)");
    for (const [a, b] of [[-26, 40], [22, 18]]) poly(ctx, g, [cx + a + 60, top], [cx + a + 60 + b, top], [cx + a - 50 + b * 2.4, VH], [cx + a - 60, VH]);
    for (let i = 0; i < 12; i++) {
      const u = wrap(t * 0.05 + hash(i + h.x), 1);
      box(ctx, `rgba(255, 246, 200, ${0.8 * k * Math.sin(u * Math.PI)})`, cx + 40 - u * 80 + Math.sin(t + i * 2) * 16, VH * u, 2, 2);
    }
  }
}

/* ---------- 5. The bridge: four tiny people, their paperwork, and the sound ---------- */
function bridgeCrew(ctx, m, x, y, t, state, art) {
  const dt = tick(m, t);
  const p = state.player;
  m.lead = Math.max(m.lead ?? -200, Math.min(m.w - 260, p.x - m.x - 130));
  m.at = (m.at ?? -160) + clamp((m.lead - (m.at ?? -160)) * 1.6, 0, 178) * dt;
  for (let i = 0; i < 4; i++) {
    const blown = Math.sin(t * 1.2 + i * 1.4);
    crewman(ctx, art, i, x + m.at - i * 40 - Math.max(0, blown) * 10, y, blown > 0.6 ? "fall" : "walk", 1, t, 0.9);
  }
  for (let i = 0; i < 12; i++) {
    const u = (t * 0.32 + hash(i * 11)) % 1;
    sheet(ctx, x + m.at + u * 460, y - 38 - u * 120 + Math.sin(t * 4 + i) * 14, t * 3 + i, 10, 8);
  }
}
function memoSurf(ctx, m, x, y, t, state) {
  const calm = calmly(state);
  for (const u of state.level.updrafts) {
    const ux = u.x - m.x + x;
    if (ux > VW + 40 || ux + u.w < -40) continue;
    const n = Math.round(u.w / (calm ? 24 : 9));
    for (let i = 0; i < n; i++) {
      const k = (t * (0.5 + hash(i) * 0.4) + hash(i * 3)) % 1;
      const w = Math.sin(k * 7 + i + t) * 16;
      ctx.save();
      ctx.globalAlpha *= Math.sin(k * Math.PI);
      sheet(ctx, ux + hash(i * 7) * u.w + w, u.y - m.y + y + u.h - k * (u.h + 60), t * 4 + i);
      ctx.restore();
    }
  }
  // While he is being lifted, a raft of memos holds him up. It's their finest work.
  if (!state.world?.lifted) return void (m.up = Math.max(0, (m.up || 0) - 0.08));
  m.up = Math.min(1, (m.up || 0) + 0.12);
  const px = state.player.x + 14 - m.x + x;
  const py = state.player.y + 33 - m.y + y;
  for (let i = 0; i < 9; i++) sheet(ctx, px - 32 + i * 8, py + Math.sin(t * 9 + i) * 3 + Math.abs(i - 4) * -1.5, Math.sin(t * 6 + i) * 0.25, 13, 9);
}
function swell(ctx, m, x, y, t, state) {
  const r = state.level.resonator;
  if (!r?.activated || state.level.swellT === undefined) return;
  const s = state.level.swellT;
  if (s > 6) return;
  const cx = r.x + 16 - m.x + x;
  const cy = r.y + 12 - m.y + y;
  const far = Math.hypot(VW, VH) + 80;
  ctx.save();
  // One long breath of gold over the whole valley, then five rings, one for each note.
  const glow = Math.sin(clamp(s / 5, 0, 1) * Math.PI) * 0.3;
  const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, far * 0.8);
  g.addColorStop(0, `rgba(255, 226, 140, ${glow})`);
  g.addColorStop(0.5, `rgba(120, 236, 226, ${glow * 0.7})`);
  g.addColorStop(1, "rgba(69, 224, 208, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VW, VH);
  for (let i = 0; i < 5; i++) {
    const u = (s - i * 0.34) / 3.1;
    if (u <= 0 || u >= 1) continue;
    const rad = (1 - (1 - u) ** 1.7) * far;
    for (const [w, c, a] of [[16, "#45e0d0", 0.18], [6, i % 2 ? "#ffd86b" : "#7df3e6", 0.75], [2, "#ffffff", 0.8]]) {
      ctx.globalAlpha = a * (1 - u) ** 0.8;
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
  }
  // The bridge arrives a plank at a time, in time with it.
  ctx.globalAlpha = 1;
  for (const p of state.level.platforms) if (p.requiresReveal) for (let i = 0; i * 16 < p.w; i++) {
    const u = clamp((s - 0.3 - i * 0.17) * 3, 0, 1);
    if (u > 0 && u < 1) box(ctx, `rgba(255, 244, 190, ${1 - u})`, p.x - m.x + x + i * 16, p.y - m.y + y - 26 * (1 - u), 15, 16);
  }
  ctx.restore();
}

/* ---------- 6. The Owl's shadow, and afterwards ---------- */
function owlShadow(ctx, m, x, y, t, state) {
  if (state.boss?.passed || calmly(state)) return;
  const u = (t % 7) / 3.4;
  if (u > 1) return;
  const cx = VW + 220 - u * (VW + 440);
  const cy = 70 + u * 210;
  const a = Math.sin(u * Math.PI) * 0.34;
  const flap = Math.sin(t * 5) * 16;
  poly(ctx, `rgba(14, 12, 30, ${a})`, [cx - 170, cy - 30 - flap], [cx - 60, cy - 26], [cx - 18, cy - 46], [cx + 18, cy - 46], [cx + 60, cy - 26], [cx + 170, cy - 30 - flap], [cx + 110, cy + 16], [cx + 34, cy + 22], [cx + 22, cy + 62], [cx - 22, cy + 62], [cx - 34, cy + 22], [cx - 110, cy + 16]);
}
function tidelight(ctx, m, x, y, t, state, art) {
  const slow = calmly(state) ? 0 : t;
  for (let i = 0; i < 34; i++) {
    const px = wrap(hash(i) * 900 - (m.x - x) * 0.25 + slow * 3, VW + 60) - 30;
    const py = y - 56 + hash(i * 3) * 44;
    const a = 0.25 + Math.sin(slow * 0.9 + i * 1.7) * 0.25;
    box(ctx, `rgba(255, 226, 158, ${a})`, px, py, 10 + hash(i * 5) * 34, 2);
  }
  const gull = art.spark_bay_seagull;
  [820, 1900, 2790].forEach((d, i) => heronBird(ctx, m, i, x + d, y, t, state, m.x + d));
  if (gull) for (let i = 0; i < 4; i++) ctx.drawImage(gull, 60, 8, 56, 32, Math.round(wrap(i * 260 + slow * (9 + i * 3) - (m.x - x) * 0.2, VW + 120) - 60), Math.round(58 + i * 19 + Math.sin(slow * 0.8 + i) * 6), 30, 17);
}

/** Stands there until he is nearly close enough, then leaves without hurrying. */
export function heronBird(ctx, m, i, x, y, t, state, at) {
  m.off ??= [];
  if (Math.abs(state.player.x - at) < 120 && m.off[i] === undefined) m.off[i] = t;
  const u = m.off[i] === undefined ? 0 : t - m.off[i];
  if (u > 5) return;
  const hx = x + u * u * 34;
  const hy = y - 4 - u * 46;
  const flap = u ? Math.sin(t * 9) * 13 : 0;
  if (!u) {
    box(ctx, INK, hx - 3, hy - 26, 2, 28);
    box(ctx, INK, hx + 3, hy - 26, 2, 28);
  } else poly(ctx, INK, [hx - 34, hy - 30], [hx - 10, hy - 34], [hx - 10, hy - 31]);
  poly(ctx, INK, [hx - 19, hy - 30], [hx - 8, hy - 43], [hx + 9, hy - 41], [hx + 13, hy - 32], [hx, hy - 25]);
  poly(ctx, "#7d93ab", [hx - 16, hy - 31], [hx - 7, hy - 41], [hx + 7, hy - 39], [hx + 11, hy - 32], [hx, hy - 27]);
  if (u) poly(ctx, "#5f748c", [hx - 12, hy - 36], [hx - 22, hy - 58 - flap], [hx + 8, hy - 38]);
  const dip = u ? 0 : Math.max(0, Math.sin(t * 0.5 + i * 2)) * 4;
  box(ctx, INK, hx + 8, hy - 62 + dip, 5, 26);
  box(ctx, "#dfe8ee", hx + 9, hy - 61 + dip, 3, 24);
  box(ctx, INK, hx + 7, hy - 68 + dip, 11, 8);
  box(ctx, "#dfe8ee", hx + 8, hy - 67 + dip, 8, 6);
  box(ctx, INK, hx + 2, hy - 67 + dip, 8, 2);
  box(ctx, "#e2a83a", hx + 17, hy - 65 + dip, 12, 3);
  box(ctx, INK, hx + 13, hy - 66 + dip, 2, 2);
}

/* ---------- 7. The Bay: everybody came down to the water ---------- */
const BUNTING = ["#e25b3a", "#fbf3df", "#3d8a8c", "#e3b23c", "#f27aa8"];
function parade(ctx, m, x, y, t, state) {
  const calm = calmly(state);
  // Flags from post to post along the front
  for (let i = 0; i < Math.floor(m.w / 160); i++) {
    const x0 = x + i * 160;
    if (x0 > VW + 20 || x0 < -180) continue;
    box(ctx, INK, x0 - 2, y - 150, 5, 150);
    box(ctx, "#b99a72", x0 - 1, y - 149, 3, 149);
    for (let k = 1; k < 12; k++) {
      const u = k / 12;
      const fx = x0 + u * 160;
      const fy = y - 146 + Math.sin(u * Math.PI) * 24;
      const f = calm ? 0 : Math.sin(t * 5 + fx * 0.05) * 3;
      poly(ctx, INK, [fx - 6, fy - 1], [fx + 6, fy - 1], [fx + f, fy + 13]);
      poly(ctx, BUNTING[(k + i) % 5], [fx - 4, fy], [fx + 4, fy], [fx + f, fy + 10]);
    }
  }
}
function flotilla(ctx, m, x, y, t, state, art) {
  // Small boats keeping him company, with the people from them waving.
  const calm = calmly(state);
  const p = state.player;
  if (p.x < m.x - 320 || p.x > m.x + m.w + 320) return;
  const boat = art.spark_bay_boat;
  for (let i = 0; i < 4; i++) {
    const bx = x + 90 + i * (m.w / 4) + clamp(p.x - m.x, 0, m.w) * 0.16 + Math.sin(t * 0.5 + i) * 6;
    const by = y - 6 + Math.sin(t * 1.3 + i * 2) * 2 - (i % 2) * 8;
    if (bx < -80 || bx > VW + 80) continue;
    if (boat) ctx.drawImage(boat, Math.round(bx - 40), Math.round(by - 62), 80, 80);
    const up = calm ? 6 : Math.abs(Math.sin(t * 5 + i * 1.7)) * 10;
    for (const [d, c] of [[-14, BUNTING[i]], [8, BUNTING[(i + 2) % 5]]]) {
      box(ctx, INK, bx + d - 1, by - 27, 10, 19);
      box(ctx, c, bx + d, by - 19, 8, 10);
      box(ctx, ["#e9b48e", "#8a563a", "#d79a6b", "#6f4630"][(i + (d > 0 ? 1 : 0)) % 4], bx + d + 1, by - 26, 6, 6);
      box(ctx, INK, bx + d + 7, by - 26 - up, 4, 11 + up * 0.4);
      box(ctx, c, bx + d + 8, by - 25 - up, 2, 9 + up * 0.4);
    }
    // Confetti, thrown by hand, not fired
    if (!calm) for (let k = 0; k < 9; k++) {
      const u = (t * 0.45 + hash(k + i * 13)) % 1;
      box(ctx, BUNTING[k % 5], bx + (hash(k * 3 + i) - 0.5) * 120 * u, by - 34 - Math.sin(u * Math.PI) * 54 + u * 26, 3, 3);
    }
  }
}

export const wonderBack = { avalanche: avalancheBack, symphony: symphonyBack, bridgecrew: bridgeCrew, tidelight, parade, flotilla, surge };
export const wonderFront = { avalanche: avalancheFront, symphony: symphonyFront, sailrun: sailRun, sunshafts, memosurf: memoSurf, swell, owlshadow: owlShadow };

/** Crystals in the air, with the line each one is about to take. */
export function drawCrystals(ctx, state, cam, t) {
  const w = state.world?.crystals;
  if (!w) return;
  const { owl } = state.world;
  if (w.aim > 0) {
    const k = 1 - w.aim / 0.75;
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + t * 3;
      box(ctx, "#d9fff9", owl.x - 20 - cam.x + Math.cos(a) * 26 * (1 - k), owl.y + 8 - cam.y + Math.sin(a) * 26 * (1 - k), 4, 4);
    }
  }
  for (const c of w.list) {
    const x = c.x - cam.x;
    const y = c.y - cam.y;
    const a = Math.atan2(c.vy, c.vx);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    for (let i = 1; i < 5; i++) box(ctx, c.back ? `rgba(255, 216, 107, ${0.7 - i * 0.14})` : `rgba(140, 240, 232, ${0.6 - i * 0.12})`, -14 - i * 9, -2, 8, 4);
    poly(ctx, INK, [-14, 0], [-2, -9], [15, 0], [-2, 9]);
    poly(ctx, c.back ? "#ffd86b" : "#45e0d0", [-11, 0], [-2, -6], [11, 0], [-2, 6]);
    poly(ctx, "#ffffff", [-8, 0], [-2, -4], [6, 0], [-2, -1]);
    ctx.restore();
  }
}
