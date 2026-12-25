/**
 * The ten showstoppers, drawn. Each reads its rules from `level.shows` and never changes them.
 * Nothing flashes. With Less motion, the same things happen with fewer pieces.
 */
import { bend } from "./wind.js";
import { named } from "./lettering.js";
import { rockArt } from "./rock.js";
import { drawBark } from "./bark.js";
import { column } from "./painted.js";
import { box, hash, poly } from "./pieces.js";
import { drawSheet, loopCell, picture } from "./sheets.js";
import { drawMelted, drip, follow, ooze, swell, WAVE } from "./syrup.js";
import { laneAt, TRAIN, WHALE } from "./showstoppers.js";
import { drawOpenWater } from "./pier.js";
import { lanternsInSea } from "./finish.js";

const INK = "#1c1626";
let VW = 640;
let VH = 360;
export const viewShows = (w, h) => ((VW = w), (VH = h));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = (v, m) => ((v % m) + m) % m;
const smooth = (u) => u * u * (3 - 2 * u);
const calmly = (state) => Boolean(state.settings?.reducedMotion);
const show = (state, m) => state.level.shows[m.show];
const tick = (m, t) => { const dt = clamp(t - (m.seen ?? t), 0, 0.05); m.seen = t; return dt; };

/* ---------- Things he stands on ---------- */
export function showPiece(ctx, art, state, p, x, y, t) {
  if (p.look === "cubicle") {
    const s = state.level.shows.find((q) => q.kind === "domino");
    const base = s.floor - p.y + y;
    const nervous = p.fall === undefined && s.lean > 0 && s.front === undefined && p.domino === 0 ? Math.sin(t * 40) * 0.03 : 0;
    const near = p.fall === undefined && s.front !== undefined && p.x - s.front < 60 ? 0.05 : 0;
    const cell = p.fall === undefined ? 0 : p.fall >= 1 ? 5 : 1 + Math.min(3, Math.floor(p.fall * 4));
    drawSheet(ctx, "ss_office_cubicles", cell, x + p.w / 2 + (p.fall || 0) * 16, base + 2, { rotation: nervous + near });
    return true;
  }
  if (p.look === "caboose") {
    const s = state.level.shows.find((q) => q.kind === "caboose");
    const going = p.glide.leg > 0 && p.glide.leg < p.glide.path.length;
    const rattle = going && !calmly(state) ? Math.round(Math.sin(t * 34) * 1.2) : 0;
    const cell = !going ? 0 : s?.braking || Math.sin(t * 2.6) > 0.35 ? 2 : loopCell(0, 2, 7, t);
    drawSheet(ctx, "ss_caboose", cell, x + p.w / 2, y + 104 + rattle, { flip: cell === 2 });
    return true;
  }
  if (p.look === "bark") {
    const s = state.level.shows.find((q) => q.kind === "flood");
    const [dir, rise] = heading(p);
    const on = p.glide.leg > 0 && p.glide.leg < p.glide.path.length;
    // It leans into a turn and comes round, instead of being suddenly the other way about.
    const dt = tick(p, t);
    const turn = follow(p, "turn", dir, dt, 0.32);
    const tilt = follow(p, "tilt", on ? clamp(rise, -0.5, 0.5) : 0, dt, 0.35);
    const lift = follow(p, "lift", on && rise < -0.6 ? 1 : 0, dt, 0.4);
    const wide = Math.sign(turn || 1) * Math.max(0.25, Math.abs(turn));
    if (on) {
      // The wave has him by the back of the board.
      if (lift > 0.02) for (const d of [-40, 0, 40]) drawSheet(ctx, "ss_syrup_flood", 5, x + p.w / 2 + d, y + 92 + Math.sin(t * 6 + d) * 7, { scale: 1.1, alpha: lift });
      if (lift < 0.98) {
        // Cut along the slope it is running down, so it grows out of the stream.
        const wx = x + p.w / 2 - turn * 62;
        const slope = turn * tilt;
        const [a, b, u] = swell(t);
        ctx.save();
        ctx.beginPath();
        // A round back and a round belly, so it is a wave and not a piece cut out of one.
        const low = y + 38;
        const to = (n) => wx + n * Math.sign(turn || 1);
        const fall = slope * Math.sign(turn || 1);
        ctx.moveTo(to(-20), y - 90);
        ctx.lineTo(to(90), y - 90);
        ctx.lineTo(to(90), y + 12 + fall * 60);
        ctx.quadraticCurveTo(to(48), low + 2 + fall * 50, to(14), low + 2 + fall * 20);
        ctx.bezierCurveTo(to(-24), low - fall * 16, to(-46), y + 28 - fall * 28, to(-51), y + 6);
        ctx.bezierCurveTo(to(-53), y - 16, to(-40), y - 34, to(-20), y - 44);
        ctx.closePath();
        ctx.clip();
        drawMelted(ctx, "ss_syrup_flood", a, b, u, wx, y + 58, { scaleX: wide * 1.05, scaleY: 1.05, alpha: (1 - lift) * Math.min(1, Math.abs(turn) * 2.5), reach: WAVE });
        ctx.restore();
      }
    }
    drawSheet(ctx, "ss_syrup_flood", 7, x + p.w / 2, y + 40, { scaleX: wide, rotation: turn * clamp(tilt, -0.4, 0.3) * 0.6 });
    if (s && !on && !s.gone) box(ctx, "#e8890c", x + 20, y + 24, 70, 4);
    return true;
  }
  return false;
}
export function heading(p) {
  // It can be looked at before it has ever been stepped: straight after going back to the lantern beside it.
  const { path, leg: at } = p.glide;
  const leg = at || 0;
  const a = path[Math.max(0, Math.min(path.length - 2, leg - 1))];
  const b = path[Math.max(1, Math.min(path.length - 1, leg))];
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [Math.sign(b[0] - a[0]) || 1, (b[1] - a[1]) / d];
}

/* ---------- 1. The Domino Floor ---------- */
function dominoBack(ctx, m, x, y, t, state) {
  const s = show(state, m);
  // Everybody who worked here, one at a time, deciding to be somewhere else.
  if (s.front === undefined) return;
  const n = calmly(state) ? 4 : 10;
  const dt = tick(m, t);
  m.t = (m.t || 0) + dt;
  for (let i = 0; i < n; i++) {
    const px = s.front - m.x + x - 40 - hash(i) * 260;
    const u = wrap(m.t * (0.5 + hash(i * 3) * 0.4) + hash(i * 7), 1);
    drawSheet(ctx, "ss_office_cubicles", 7, px, y - 40 - u * 120, { alpha: Math.sin(u * Math.PI) * 0.9, rotation: u * 2 + i, air: true, scale: 0.8 });
  }
}

/* ---------- 2. The Runaway Caboose ---------- */
function cabooseBack(ctx, m, x, y, t, state) {
  const s = show(state, m);
  const p = state.level.platforms.find((q) => q.id === s.ride);
  // Rails down the middle of the road. Nobody has ever asked why.
  box(ctx, "#5b4632", x + 60, y - 3, m.w + 60, 5);
  for (let i = 0; i < (m.w + 60) / 26; i++) { const sx = x + 60 + i * 26; if (sx > -30 && sx < VW + 10) box(ctx, "#3f2f22", sx, y - 2, 12, 5); }
  box(ctx, INK, x + 60, y - 6, m.w + 60, 4);
  box(ctx, "#c9d2da", x + 60, y - 6, m.w + 60, 1);
  // Traffic that has thought better of it, and people who have just looked up.
  const far = p.x + p.w - m.x;
  for (let i = 0; i < 9; i++) {
    const at = 560 + i * 268;
    const bx = x + at;
    if (bx < -120 || bx > VW + 120) continue;
    if (i % 2) {
      const passed = far > at - 160;
      const lift = passed && !calmly(state) ? Math.abs(Math.sin(t * 9 + i)) * 3 : 0;
      drawSheet(ctx, "ss_street_traffic", [0, 1, 4, 1, 0][(i >> 1) % 5] * 2 + (passed && far < at + 500 ? 1 : 0), bx, y - 8 - lift, { flip: i % 4 === 1 });
    } else {
      const row = (i >> 1) % 5;
      const d = at - far;
      const cell = d > 420 ? loopCell(0, 3, 5, t + i) : d > -340 ? 4 : 5;
      drawSheet(ctx, "ss_street_people", row * 6 + cell, bx + (d > 420 ? Math.sin(t * 0.5 + i) * 24 : 0), y - 8, { flip: d < 420 });
    }
  }
  // Where the line ends.
  const ex = x + 3000 - (m.x - s.from);
  box(ctx, INK, ex - 4, y - 44, 26, 44);
  box(ctx, "#a33a2c", ex - 2, y - 42, 22, 18);
  box(ctx, "#f4ead2", ex + 4, y - 42, 6, 18);
  box(ctx, "#6b4a30", ex, y - 24, 18, 24);
}
function cabooseFront(ctx, m, x, y, t, state) {
  const s = show(state, m);
  s.signs.forEach((b, i) => {
    const bx = b.x + b.w / 2 - m.x + x;
    if (bx < -60 || bx > VW + 60) return;
    const by = b.y - m.y + y;
    const swing = b.t === undefined ? Math.sin(t * 1.4 + i) * 0.035 - bend(b.x) * 0.07 : Math.sin(b.t * 13) * 1.1 * Math.exp(-b.t * 1.1);
    // On a post, at the edge of the road, like any shop sign.
    column(ctx, "piling", bx - 50, by - 56, 12, y - by + 56);
    box(ctx, INK, bx - 40, by - 46, 66, 5);
    box(ctx, "#8d98a3", bx - 39, by - 45, 64, 2);
    ctx.save();
    ctx.translate(bx, by - 42);
    ctx.rotate(calmly(state) ? 0 : swing);
    box(ctx, INK, -18, 0, 2, 42);
    box(ctx, INK, 16, 0, 2, 42);
    // Every one of them says the same thing, in the colours that mean it.
    box(ctx, INK, -34, 40, 68, b.h + 4);
    box(ctx, "#ffd447", -32, 42, 64, b.h);
    for (let k = 0; k < 6; k++) for (const sy of [42, 42 + b.h - 7]) box(ctx, INK, -32 + k * 11 + (sy > 60 ? 5 : 0), sy, 6, 7);
    ctx.fillStyle = INK;
    ctx.font = named(18);
    ctx.textAlign = "center";
    ctx.fillText("DUCK!", 1, 42 + b.h / 2 + 6);
    ctx.restore();
  });
}

/* ---------- 3. The Salmon Run ---------- */
function salmonBack(ctx, m, x, y, t, state) {
  const s = show(state, m);
  const cam = m.x - x;
  const camY = m.y - y;
  // Behind the lane: everybody else, going the same way.
  const n = calmly(state) ? 9 : 34;
  for (let i = 0; i < n; i++) {
    const every = 1.5 + hash(i) * 0.9;
    const u = wrap(t / every + hash(i * 3), 1) * 1.35;
    if (u >= 1) continue;
    const round = Math.floor(t / every + hash(i * 3));
    const from = s.from + hash(i * 11 + round) * (s.to - s.from - 120);
    const wx = from + u * 110;
    const sx = wx - cam;
    if (sx < -60 || sx > VW + 60) continue;
    const base = laneAt(s, wx) - camY - 6;
    drawSheet(ctx, "ss_salmon_leap", Math.min(7, Math.floor(u * 8)), sx, base - Math.sin(u * Math.PI) * (46 + hash(i * 5) * 70), { alpha: 0.82, scale: 0.72 });
  }
}
function salmonFront(ctx, m, x, y, t, state) {
  const s = show(state, m);
  const cam = m.x - x;
  const camY = m.y - y;
  // The water steps up. Each step is a fall.
  s.steps.forEach(([sx, sy], i) => {
    const px = sx - cam;
    const py = sy - camY;
    const w = (s.steps[i + 1]?.[0] ?? s.to) - sx;
    if (px > VW + 20 || px + w < -20) return;
    const g = ctx.createLinearGradient(0, py, 0, py + 130);
    g.addColorStop(0, "rgba(70, 158, 172, 0.92)");
    g.addColorStop(1, "rgba(22, 74, 100, 0.98)");
    ctx.fillStyle = g;
    // It bends over a lip as it comes to the edge. The bed it runs over is a step down the first stone.
    const lip = i ? 26 : 0;
    ctx.beginPath();
    ctx.moveTo(px + w + 1, py);
    ctx.lineTo(px + lip, py);
    if (lip) {
      ctx.bezierCurveTo(px + 9, py + 1, px - 1, py + 7, px - 3, py + 20);
      ctx.lineTo(px - 9, VH);
    } else ctx.lineTo(px, VH);
    ctx.lineTo(px + w + 1, VH);
    ctx.fill();
    for (let k = 0; k < w; k += 6) {
      const from = Math.max(k, lip);
      if (from < k + 6) box(ctx, "#eafbff", px + from, py + Math.round(Math.sin((k + sx) * 0.07 + t * 3.2)), Math.min(k + 6, w) - from, 3);
    }
    for (let k = 0; k < w / 22; k++) {
      const run = wrap(k * 22 - t * 74 - i * 9, w);
      box(ctx, k % 3 ? "#a9dbe4" : "#eafbff", px + run, py + 5 + (k % 5) * 9, 12 + (k % 3) * 6, 2);
    }
    if (!i) return;
    const drop = s.steps[i - 1][1] - sy;
    // Strands of it coming over, each at its own pace, following the same curve.
    ctx.lineCap = "round";
    for (let k = 0; k < 9; k++) {
      const in_ = 24 - k * 3.1;
      ctx.strokeStyle = ["#ffffff", "#a9dbe4", "#dff5fa"][k % 3];
      ctx.lineWidth = k % 3 ? 2 : 3;
      ctx.setLineDash([9 + (k % 4) * 4, 5 + (k % 3) * 2]);
      ctx.lineDashOffset = -t * (62 + (k % 4) * 9) - k * 11;
      ctx.beginPath();
      ctx.moveTo(px + in_ + 10, py + 1 + k * 0.7);
      ctx.bezierCurveTo(px + in_ * 0.55, py + 2 + k * 0.7, px + in_ * 0.3 - 4, py + 8, px + in_ * 0.42 - 9, py + drop + 5);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    // Where it lands: foam piling up and washing back down the step below.
    for (let k = 0; k < 9; k++) {
      const u = wrap(t * (0.7 + hash(k) * 0.5) + hash(k * 5), 1);
      ctx.fillStyle = k % 2 ? "#ffffff" : "#d3eef4";
      ctx.globalAlpha = 1 - u * u;
      ctx.beginPath();
      ctx.arc(Math.round(px - 2 - u * 46), Math.round(py + drop + 1 - Math.sin(u * Math.PI) * (4 + hash(k * 3) * 8)), 5 - u * 2.6, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  });
  // The one he has just landed on.
  m.backs ??= [];
  if ((s.hops || 0) !== (m.hops || 0)) {
    m.hops = s.hops;
    m.backs.push({ x: state.player.x + 14, y: laneAt(s, state.player.x + 14), t });
    if (m.backs.length > 6) m.backs.shift();
  }
  for (const b of m.backs) {
    const u = (t - b.t) / 0.75;
    if (u < 0 || u > 1) continue;
    const cell = Math.min(7, 2 + Math.floor(u * 6));
    drawSheet(ctx, "ss_salmon_leap", cell, b.x - cam + u * 74, b.y - camY + 12 - Math.sin(Math.min(1, u * 1.2) * Math.PI) * 22, {});
  }
}

/* ---------- 4. The Syrup Flood ---------- */
/** The path as it has been covered so far, as fat ribbons of syrup. It runs, and it drips where it has been. */
function stream(ctx, p, m, x, y, legs, t, state) {
  const { path, leg = 0 } = p.glide;
  const speed = p.glide.speed || 235;
  const k = state.between ?? 1;
  const now = [p.prevX + (p.x - p.prevX) * k || p.x, p.prevY + (p.y - p.prevY) * k || p.y];
  const far = (i) => Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
  let been = 0; // how far the front of it has come
  for (let i = 1; i < path.length && i <= leg; i++) been += i < leg ? far(i) : Math.hypot(now[0] - path[i - 1][0], now[1] - path[i - 1][1]);
  if (leg >= path.length) been += speed * (t - (m.over ??= t));
  for (const i of legs) {
    if (i > leg || i >= path.length) continue;
    const a = path[i - 1];
    const b = i === leg ? now : path[i];
    const at = ([px, py]) => [px + p.w / 2 - m.x + x, py + 26 - m.y + y];
    const [ax, ay] = at(a);
    const [bx, by] = at(b);
    for (const [w, c, d] of [[34, INK, 0], [30, "#a34a08", 0], [24, "#d9780c", -1], [12, "#f5a524", -4], [3, "#ffe29a", -9]]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ax, ay + d);
      ctx.lineTo(bx, by + d);
      ctx.stroke();
    }
    // Light on the top of it, running the way it runs.
    ctx.save();
    ctx.lineWidth = 2;
    for (const [c, d, dash, pace] of [["#ffd27a", -6, [20, 46], 74], ["#ffbe4d", 3, [30, 58], 52]]) {
      ctx.strokeStyle = c;
      ctx.setLineDash(dash);
      ctx.lineDashOffset = -t * (calmly(state) ? 14 : pace);
      ctx.beginPath();
      ctx.moveTo(ax, ay + d);
      ctx.lineTo(bx, by + d);
      ctx.stroke();
    }
    ctx.restore();
    // Each drip has its own place, and starts when the front has gone past it.
    let before = 0;
    for (let j = 1; j < i; j++) before += far(j);
    const [ex, ey] = at(path[i]);
    const n = Math.floor(far(i) / 46);
    for (let q = 0; q < n; q++) {
      const u = (q + 0.5) / n;
      const age = (been - before - far(i) * u) / speed;
      if (age <= 0) continue;
      const long = (14 + hash(q + i * 7) * 26 + Math.sin(t * 1.6 + q) * 3) * ooze(age, 1.6 + hash(q * 3 + i));
      drip(ctx, ax + (ex - ax) * u, ay + (ey - ay) * u + 10, 7, long, INK, "#d9780c", "#ffd27a");
    }
  }
}
const BEHIND = new Set([2, 4]);
const TRUNK = { x: 560, w: 210 };
function trunkOver(ctx, m, x, y, art) {
  drawBark(ctx, art, x + TRUNK.x, TRUNK.w, Math.max(-4, -m.y + y - 60), VH, y - m.y, 0);
}
function floodBack(ctx, m, x, y, t, state, art) {
  const s = show(state, m);
  const p = state.level.platforms.find((q) => q.id === s.ride);
  const cy = y - m.y; // world y 0 on screen
  ctx.save();
  stream(ctx, p, m, x, y, [2, 4], t, state);
  trunkOver(ctx, m, x, y, art);
  stream(ctx, p, m, x, y, [1, 3, 5, 6, 7, 8], t, state);
  ctx.restore();
  // The tap. It has been holding this in for years.
  const u = s.gone ? 2 : s.hit || s.lean ? 1 : 0;
  const shiver = u === 1 && !calmly(state) ? Math.sin(t * 46) * 1.5 : 0;
  drawSheet(ctx, "ss_cedar_tap", u, x + 92 + shiver, cy + 176, { scale: 0.8 });
}
function floodFront(ctx, m, x, y, t, state, art) {
  const s = show(state, m);
  const p = state.level.platforms.find((q) => q.id === s.ride);
  if (!s.gone || !BEHIND.has(p.glide.leg)) return;
  // Round the back: the tree is in front of him for a moment.
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + TRUNK.x - 2, Math.round(p.y - m.y + y - 110), TRUNK.w + 4, 200);
  ctx.clip();
  trunkOver(ctx, m, x, y, art);
  stream(ctx, p, m, x, y, [1, 3], t, state);
  ctx.restore();
}

/* ---------- 5. The Fog Train ---------- */
function fogFront(ctx, m, x, y, t, state) {
  const s = show(state, m);
  if (s.t === undefined || s.gone) return;
  const img = picture("ss_fog_train");
  if (!img) return;
  const near = clamp(1 - (s.x - state.player.x) / TRAIN.start, 0, 1);
  // Everything goes pale and a little further away.
  const veil = s.through ? 0.34 : near * 0.2;
  m.veil = (m.veil || 0) + (veil - (m.veil || 0)) * 0.05;
  ctx.save();
  ctx.fillStyle = `rgba(214, 224, 236, ${m.veil})`;
  ctx.fillRect(0, 0, VW, VH);
  const px = Math.round(s.x - m.x + x);
  const py = Math.round(s.rail - m.y + y - 150);
  const row = Math.floor(t * 4) % 2;
  ctx.globalAlpha = 0.8;
  ctx.drawImage(img, 0, row * 152, 712, 152, px, py, 712, 152);
  // As many loads of logs as it ever had.
  for (let i = 0; i < 4; i++) ctx.drawImage(img, 504, row * 152, 208, 152, px + 712 + i * 206, py, 208, 152);
  // The lamp, a long way ahead of it.
  const g = ctx.createLinearGradient(px, 0, px - 300, 0);
  g.addColorStop(0, "rgba(255, 238, 178, 0.5)");
  g.addColorStop(1, "rgba(255, 238, 178, 0)");
  poly(ctx, g, [px + 6, py + 44], [px - 300, py + 4], [px - 300, py + 116], [px + 6, py + 62]);
  // What it is made of, coming off it.
  const n = calmly(state) ? 8 : 26;
  for (let i = 0; i < n; i++) {
    const u = wrap(t * 0.22 + hash(i), 1);
    ctx.globalAlpha = Math.sin(u * Math.PI) * 0.3;
    ctx.fillStyle = "#eef3f8";
    ctx.beginPath();
    ctx.ellipse(px + hash(i * 3) * 1500 + u * 60, py + 130 - u * 90, 40 + u * 44, 12 + u * 10, 0, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}

/* ---------- 6. The Eclipse ---------- */
let dark = null;
function eclipseBack(ctx, m, x, y, t, state) {
  const s = show(state, m);
  for (const [lx, ly] of s.lights) {
    const px = lx - m.x + x;
    if (px < -50 || px > VW + 50) continue;
    drawSheet(ctx, "ss_owl_props", 4, px, ly - m.y + y + 3, {});
  }
  if (!s.seen) return;
  m.t = (m.t || 0) + tick(m, t);
  // It goes across the sun once, slowly, and then the light goes.
  const u = m.t / 3.2;
  if (u < 1) drawSheet(ctx, "ss_owl_flight", loopCell(0, 8, 7, t), VW * (0.98 - u * 0.95), 142 - Math.sin(u * Math.PI) * 26, { flat: "#0b0a16", air: true, scale: 1.1 });
}
function eclipseFront(ctx, m, x, y, t, state) {
  const s = show(state, m);
  const k = smooth(s.dark || 0);
  if (k <= 0) return;
  const calm = calmly(state);
  dark ??= document.createElement("canvas");
  if (dark.width !== VW || dark.height !== VH) dark.width = VW, dark.height = VH;
  const g = dark.getContext("2d");
  g.globalCompositeOperation = "source-over";
  g.clearRect(0, 0, VW, VH);
  g.fillStyle = `rgba(9, 8, 26, ${(state.settings?.highContrast ? 0.5 : 0.84) * k})`;
  g.fillRect(0, 0, VW, VH);
  g.globalCompositeOperation = "destination-out";
  const hole = (hx, hy, r, a) => {
    const q = g.createRadialGradient(hx, hy, 2, hx, hy, r);
    q.addColorStop(0, `rgba(0, 0, 0, ${a})`);
    q.addColorStop(0.5, `rgba(0, 0, 0, ${a * 0.55})`);
    q.addColorStop(1, "rgba(0, 0, 0, 0)");
    g.fillStyle = q;
    g.fillRect(hx - r, hy - r, r * 2, r * 2);
  };
  const px = state.player.x + 14 - m.x + x;
  const py = state.player.y + 10 - m.y + y;
  hole(px, py, 74, 0.75);
  const lit = [];
  s.lights.forEach(([lx, ly], i) => {
    const cx = lx - m.x + x;
    const cy = ly - 14 - m.y + y;
    if (cx < -130 || cx > VW + 130) return;
    // They know he is there.
    const near = clamp(1 - Math.abs(cx - px) / 260, 0, 1);
    const glow = 0.55 + near * 0.45 + (calm ? 0 : Math.sin(t * 1.7 + i) * 0.06);
    hole(cx, cy, 62 + near * 58, glow);
    lit.push([cx, cy, glow]);
  });
  hole(VW * 0.333, 76, 96, 0.8);
  ctx.drawImage(dark, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const [cx, cy, glow] of lit) {
    const q = ctx.createRadialGradient(cx, cy, 2, cx, cy, 74);
    q.addColorStop(0, `rgba(69, 224, 208, ${0.42 * glow * k})`);
    q.addColorStop(1, "rgba(69, 224, 208, 0)");
    ctx.fillStyle = q;
    ctx.fillRect(cx - 74, cy - 74, 148, 148);
  }
  ctx.restore();
  // Two eyes. They never come any nearer. They never look at anything else.
  m.ex = (m.ex ?? px + 200) + (px + 130 - (m.ex ?? px + 200)) * 0.02;
  const ey = 62 + (calm ? 0 : Math.sin(t * 0.8) * 7);
  const shut = Math.sin(t * 0.9) > 0.985 ? 0.15 : 1;
  ctx.save();
  ctx.globalAlpha = k;
  for (const d of [-21, 21]) {
    const q = ctx.createRadialGradient(m.ex + d, ey, 2, m.ex + d, ey, 34);
    q.addColorStop(0, "rgba(255, 176, 40, 0.5)");
    q.addColorStop(1, "rgba(255, 176, 40, 0)");
    ctx.fillStyle = q;
    ctx.fillRect(m.ex + d - 34, ey - 34, 68, 68);
    ctx.fillStyle = "#ffb020";
    ctx.beginPath();
    ctx.ellipse(m.ex + d, ey, 12, 12 * shut, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#ffe08a";
    ctx.beginPath();
    ctx.ellipse(m.ex + d, ey, 9, 9 * shut, 0, 0, 7);
    ctx.fill();
    const look = clamp((px - m.ex) / 60, -4, 4);
    ctx.fillStyle = "#0b0a16";
    ctx.beginPath();
    ctx.ellipse(m.ex + d + look, ey + 3 * shut, 4.5, 5.5 * shut, 0, 0, 7);
    ctx.fill();
    // A heavy brow, so nobody mistakes it for the moon
    poly(ctx, "#0b0a16", [m.ex + d - 15, ey - 16], [m.ex + d + 15, ey - 16], [m.ex + d + (d < 0 ? 15 : 0), ey - 4], [m.ex + d - (d < 0 ? 0 : 15), ey - 4]);
  }
  ctx.restore();
}

/* ---------- 7. The Dive ---------- */
function diveBack(ctx, m, x, y, t, state) {
  const s = show(state, m);
  const top = s.high - m.y + y;
  // The mountain itself, straight down.
  const at = (dx, dy) => [x + dx, top + dy];
  const g = ctx.createLinearGradient(0, top, 0, y);
  g.addColorStop(0, "#4a5674");
  g.addColorStop(1, "#262c44");
  poly(ctx, INK, at(-186, 4), at(-20, 4), at(1458, 562), [x + 1500, y], [x - 160, y], at(-176, 200));
  poly(ctx, "#2d344c", at(-183, 8), at(-22, 8), at(1450, 566), [x + 1494, y], [x - 157, y], at(-172, 200));
  ctx.save();
  ctx.clip();
  const face = rockArt(260, 210, 77, "storm", "face").canvas;
  const [tw, th] = [480, 340];
  for (let ty = 0; ty < y - top; ty += th) for (let tx = -190 - (ty / th % 2) * 200; tx < 1500; tx += tw) {
    if (x + tx > VW || x + tx + tw < 0 || top + ty > VH || top + ty + th < 0) continue;
    ctx.drawImage(face, 10, 30, 240, 170, Math.round(x + tx), Math.round(top + ty), tw, th);
  }
  ctx.globalAlpha = 0.62;
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VW, VH);
  ctx.restore();
  for (let i = 0; i < 14; i++) {
    const u = hash(i * 3);
    const px = x - 120 + u * 1500;
    const slope = top + 30 + Math.max(0, u * 1500 - 100) * 0.375;
    const py = slope + hash(i) * Math.max(10, y - slope - 24);
    if (px < -60 || px > VW + 60 || py < -20 || py > VH + 20) continue;
    box(ctx, i % 3 ? "#38425e" : "#5d6b8c", px, py, 18 + hash(i * 7) * 40, 4);
    box(ctx, "#1c2136", px + 6, py + 4, 14 + hash(i * 5) * 22, 3);
  }
}
function diveFront(ctx, m, x, y, t, state) {
  const s = show(state, m);
  if (s.front === undefined) return;
  const dt = tick(m, t);
  if (s.over) m.away = (m.away || 0) + dt;
  if (m.away > 2.4) return;
  const up = m.away || 0;
  const line = s.high + Math.max(0, s.front - s.from) * 0.375;
  const ox = s.front - m.x + x + up * 240;
  const oy = line - m.y + y - 6 - up * up * 130;
  const cell = up ? loopCell(0, 8, 11, t) : s.wait > 0 ? 12 : 13 + (Math.floor(t * 6) % 2);
  const o = { flip: true, air: true, scale: 1.5, rotation: up ? -0.2 : 0.24 };
  if (!calmly(state) && !up) for (let i = 1; i < 4; i++) drawSheet(ctx, "ss_owl_flight", cell, ox - i * 34, oy - i * 13, { ...o, alpha: 0.3 - i * 0.08 });
  drawSheet(ctx, "ss_owl_flight", cell, ox, oy, o);
  // The air it is pushing in front of it.
  if (!up && !calmly(state)) for (let i = 0; i < 12; i++) {
    const u = wrap(t * 2.4 + hash(i), 1);
    box(ctx, `rgba(224, 240, 255, ${0.5 * (1 - u)})`, ox + 60 - u * 190, oy - 80 + hash(i * 3) * 100 - u * 60, 34, 2);
  }
}

/* ---------- 9. Lantern Night: { kind: "lanterns", x, w } ---------- */
/** 0 at sunset, 1 with the lanterns lit, and back down towards first light. */
const since = (level) => level.shows?.find((q) => q.kind === "whale")?.t;
export const dawnAt = (level) => smooth(clamp(((since(level) ?? 0) - 0.3) / 3.2, 0, 1)); // the sun comes up for the whale
export const nightAt = (level, m, x) => smooth(clamp((x - m.x - 120) / 760, 0, 1)) * (1 - dawnAt(level));
const eased = (m, k, want) => (m[k] = (m[k] ?? want) + (want - (m[k] ?? want)) * 0.05);

/** The sky, behind everything. Called straight after the scene. */
export function drawBayHours(ctx, state, cam, vw, vh) {
  const m = state.level.marks?.find((q) => q.kind === "lanterns");
  if (!m) return;
  const night = eased(m, "night", nightAt(state.level, m, state.player.x));
  const dawn = eased(m, "dawn", dawnAt(state.level));
  const sky = (id, k, y0, h) => {
    const img = k > 0.01 && picture(id);
    if (!img) return;
    ctx.save();
    ctx.globalAlpha = k;
    ctx.drawImage(img, 0, 0, img.width, img.height * h, 0, y0, vw, vh * h);
    ctx.restore();
  };
  sky("ss_bay_night", night, 0, 1);
  const out = drawOpenWater(ctx, state, cam, vw, vh);
  if (!state.lowQuality && !state.settings?.highContrast) lanternsInSea(ctx, m, state, cam, state.elapsed, out, vw);
  if (dawn > 0.01) {
    if (out < 0.5) sky("ss_sky_1", dawn * 0.72, 0, 0.62);
    ctx.fillStyle = `rgba(255, 226, 214, ${0.2 * dawn})`;
    ctx.fillRect(0, 0, vw, vh);
  }
}
function lanternsFront(ctx, m, x, y, t, state) {
  const { night = 0 } = m;
  const p = state.player;
  const calm = calmly(state);
  if (night > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = night;
    ctx.fillStyle = "#8d94c9";
    ctx.fillRect(0, 0, VW, VH);
    ctx.restore();
    // Lanterns, post to post, lit one at a time as he reaches them.
    for (let i = 0; i < 54; i++) {
      const lx = x + 260 + i * 98;
      if (lx < -60 || lx > VW + 60) continue;
      const on = clamp((p.x + 190 - (lx - x + m.x)) / 120, 0, 1) * night;
      const ly = y - 170 + Math.sin((i % 4) / 3 * Math.PI) * 20 + (calm ? 0 : Math.sin(t * 1.3 + i) * 2);
      ctx.strokeStyle = "rgba(28, 22, 38, 0.8)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(lx, ly - 12);
      ctx.quadraticCurveTo(lx + 49, ly + 6, lx + 98, y - 182 + Math.sin(((i + 1) % 4) / 3 * Math.PI) * 20);
      ctx.stroke();
      box(ctx, INK, lx - 7, ly - 12, 14, 19);
      box(ctx, on > 0.4 ? "#ffcf6a" : "#6d5a55", lx - 5, ly - 9, 10, 13);
      if (on > 0.4) box(ctx, "#fff4cf", lx - 2, ly - 6, 4, 7);
      if (on <= 0.02) continue;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 74);
      g.addColorStop(0, `rgba(255, 178, 74, ${0.55 * on})`);
      g.addColorStop(1, "rgba(255, 178, 74, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(lx - 74, ly - 74, 148, 148);
      ctx.restore();
    }
  }
  // Every step he takes, the water answers. Blue, and in no hurry to go out.
  const dt = tick(m, t);
  m.glow ??= [];
  m.last ??= p.x;
  if (night > 0.3 && Math.abs(p.x - m.last) > 26) {
    m.last = p.x;
    m.steps = (m.steps || 0) + 1;
    m.glow.push({ x: p.x + 14 + (hash(m.steps) - 0.5) * 34, y: 322 + hash(m.steps * 3) * 26, t: 0, big: 0.8 + hash(m.steps * 5) * 0.7 });
    if (m.steps % 5 === 0) m.glow.push({ x: p.x + 70 + hash(m.steps) * 60, y: 336, t: -0.2, what: 4 + (m.steps / 5) % 4, big: 1 });
    if (m.glow.length > 40) m.glow.shift();
  }
  if (p.onGround && !m.on && night > 0.3) for (let i = 0; i < 3; i++) m.glow.push({ x: p.x + 14 + (i - 1) * 40, y: 326 + i * 6, t: -i * 0.08, big: 1.5 });
  m.on = p.onGround;
  ctx.save();
  // In the water, which is under the boards and not on them.
  ctx.beginPath();
  for (const w of state.level.water || []) ctx.rect(w.x - m.x + x, Math.max(y + 13, w.y - m.y + y + 2), w.w, 400);
  ctx.clip();
  ctx.globalCompositeOperation = "lighter";
  for (const g of m.glow) {
    g.t += dt;
    if (g.t < 0) continue;
    const u = g.t / (g.what ? 3.4 : 2.6);
    if (u >= 1) continue;
    const gx = g.x - m.x + x;
    const gy = g.y - m.y + y;
    const cell = g.what ?? Math.min(3, Math.floor(u * 4));
    // A soft light in the water round it, broken up the way water breaks things up.
    ctx.fillStyle = "rgb(48, 150, 255)";
    for (let r = -3; r <= 3; r++) {
      const half = (34 * g.big + u * 22) * Math.sqrt(1 - (r / 3.6) ** 2);
      ctx.globalAlpha = 0.13 * (1 - u) * night * (1 - Math.abs(r) / 4.4);
      ctx.fillRect(Math.round(gx - half + Math.sin(t * 2.1 + r * 1.7) * 3), Math.round(gy + 6 + r * 3), Math.round(half * 2), 2);
    }
    ctx.globalAlpha = 1;
    drawSheet(ctx, "ss_sea_glow", cell, gx + (g.what ? Math.sin(t + g.big) * 6 : 0), gy + 32, { alpha: (1 - u) * night, scale: g.big, scaleY: 0.7, air: true });
  }
  m.glow = m.glow.filter((g) => g.t < 3.5);
  ctx.restore();
}

/* ---------- 10. The Whale ---------- */
const easeOut = (u) => 1 - (1 - u) ** 3;
function whaleBack(ctx, m, x, y, t, state) {
  const s = show(state, m);
  if (s.t === undefined || s.t > WHALE.end) return;
  const cx = x + s.at - m.x + 230;
  const sea = y - 2;
  const u = s.t;
  if (u < WHALE.up + 0.5) {
    // Something lights the water from underneath, and it is as long as the pier is wide, and then it is longer.
    const k = clamp(u / WHALE.up, 0, 1);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const from = cx + 620 * (1 - smooth(k));
    ctx.translate(from, sea - 14);
    ctx.scale(1, 0.2);
    const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 150 + k * 190);
    g.addColorStop(0, `rgba(90, 220, 255, ${0.2 + k * 0.6})`);
    g.addColorStop(1, "rgba(40, 130, 255, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(-360, -360, 720, 720);
    ctx.restore();
    for (let i = 0; i < 3; i++) {
      const r = wrap(u * 0.9 + i / 3, 1);
      drawSheet(ctx, "ss_sea_glow", Math.min(3, Math.floor(r * 4)), from, sea + 30 + r * 10, { scale: 1.5 + r * 2.6 * k, alpha: (1 - r) * k, air: true });
    }
    // Everything small gets out of the way first.
    for (let i = 0; i < 9; i++) {
      const f = clamp((u - 1.2 - i * 0.11) / 0.95, 0, 1);
      if (f > 0 && f < 1) drawSheet(ctx, "ss_salmon_leap", Math.min(7, Math.floor(f * 8)), cx - 250 + i * 62 + f * 40, sea - Math.sin(f * Math.PI) * (70 + hash(i) * 60) + 20, { rotation: (f - 0.5) * 1.6, air: true });
    }
  }
  if (u < WHALE.up) return;
  // Four paintings, each as big as the picture: out of the sea, over the pier, down on its side, and a wave.
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, -400, VW, sea + 400);
  ctx.clip();
  const span = WHALE.down - WHALE.up;
  if (u < WHALE.down) {
    const k = (u - WHALE.up) / span;
    const over = k > 0.42; // off the water altogether
    const rise = over ? Math.sin(clamp((k - 0.42) / 0.58, 0, 1) * Math.PI * 0.86 + 0.44) : easeOut(clamp(k / 0.3, 0, 1));
    const bx = cx + (k - 0.42) * 300;
    const by = over ? sea + 60 - rise * 100 : sea + 26 + (1 - rise) * 330;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(bx, by - 160, 30, bx, by - 160, 380);
    g.addColorStop(0, "rgba(255, 214, 150, 0.45)");
    g.addColorStop(1, "rgba(255, 170, 120, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(bx - 380, by - 540, 760, 760);
    ctx.restore();
    if (over) drawSheet(ctx, "ss_whale_airborne", 0, bx, by, { rotation: -0.16 + (k - 0.42) * 0.62, air: true });
    else drawSheet(ctx, "ss_whale_burst", 0, bx, by, { air: true });
    // Where it left the water, the water is still going up.
    const out = u - WHALE.up;
    if (over && out < 2.4) drawSheet(ctx, "ss_whale_splash", out < 1.6 ? 2 : 1, cx - 60, sea + 14, { alpha: clamp((2.4 - out) * 1.4, 0, 1), air: true });
    // The water it is bringing with it
    for (let i = 0; i < 46; i++) {
      const f = wrap(hash(i) + u * (0.7 + hash(i * 3) * 0.6), 1);
      box(ctx, i % 3 ? "#8fe6ff" : "#ffffff", bx + (hash(i * 7) - 0.5) * 480, by - 210 + f * (sea - by + 230), 3 + (i % 3), 8 + (i % 4) * 4);
    }
  } else if (u < WHALE.down + 1.5) {
    const v = (u - WHALE.down) / 1.5;
    drawSheet(ctx, "ss_whale_crash", 0, cx + 130, sea + 16 + v * v * 250, { air: true });
  } else if (u > WHALE.tail && u < WHALE.end) {
    // And, because it is polite, a wave.
    const v = (u - WHALE.tail) / (WHALE.end - WHALE.tail);
    drawSheet(ctx, "ss_whale_tail", 0, cx + 190, sea + 16 + Math.max(0, 1 - v * 5) * 200 + Math.max(0, v * 4 - 3) * 220, { air: true });
  }
  ctx.restore();
}
/** Everything he ever knocked into the water between here and the office. */
const RETURNED = [
  ["ss_lost_things", 0], ["ss_details_town_office", 21], ["ss_lost_things", 4], ["ss_details_wild", 28], ["ss_details_town_office", 15], ["ss_lost_things", 12], ["ss_secrets_first", 8], ["ss_details_town_office", 5],
  ["ss_details_wild", 24], ["ss_lost_things", 11], ["ss_details_town_office", 6], ["ss_secrets_first", 0], ["ss_details_wild", 29], ["ss_details_town_office", 28], ["ss_lost_things", 6], ["ss_details_town_office", 2],
];
function whaleFront(ctx, m, x, y, t, state) {
  const s = show(state, m);
  if (s.t === undefined || s.t < WHALE.down || s.t > WHALE.end) return;
  const u = s.t - WHALE.down;
  const px = state.player.x + 14 - m.x + x;
  const cx = x + s.at - m.x + 350;
  const calm = calmly(state);
  // The whole bay, stood on end. It opens out from where it landed.
  if (u < 2.6) {
    const f = clamp(u / 2.3, 0, 1);
    const tall = (wx) => {
      const d = Math.abs(wx - cx) / (250 + f * 420);
      const late = clamp((u - Math.abs(wx - cx) * 0.0011) / 2, 0, 1);
      return d >= 1 ? 0 : Math.sin(late * Math.PI) * 330 * (1 - d * d) * (0.86 + Math.sin(wx * 0.045 + u * 7) * 0.08 + Math.sin(wx * 0.11 - u * 9) * 0.05);
    };
    for (const [back, alpha] of [[1.12, 0.45], [0.86, 0.6]]) {
      const g = ctx.createLinearGradient(0, y - 330 * back, 0, y + 20);
      g.addColorStop(0, `rgba(240, 253, 255, ${alpha * (1 - f * 0.8)})`);
      g.addColorStop(0.45, `rgba(130, 214, 246, ${alpha * (1 - f * 0.7)})`);
      g.addColorStop(1, `rgba(52, 140, 206, ${alpha * (1 - f * 0.6)})`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-10, y + 20);
      for (let wx = -10; wx <= VW + 14; wx += 6) ctx.lineTo(wx, y + 6 - tall(wx) * back);
      ctx.lineTo(VW + 14, y + 20);
      ctx.fill();
    }
    for (let i = 0; i < 19; i++) {
      const wx = cx + (i - 9) * (58 + f * 26);
      const h = tall(wx);
      if (h > 24 && i % 2) drawSheet(ctx, "ss_sea_glow", 5, wx, y - h + 70 + hash(i * 3) * 24, { scale: 1.7 + hash(i) * 1.7, alpha: 1 - f * 0.8, air: true, flip: i % 2 === 0 });
    }
    for (const [k, cell, late] of [[0, 2, 0], [-1, 1, 0.12], [1, 1, 0.12], [-2, 4, 0.3], [2, 4, 0.3], [-3, 5, 0.5], [3, 5, 0.5]]) {
      const v = clamp((u - late) / 1.7, 0, 1);
      if (v > 0 && v < 1) drawSheet(ctx, "ss_whale_splash", v > 0.7 ? 5 : cell, cx + k * 190, y + 16 + (1 - Math.sin(Math.min(1, v * 1.6) * Math.PI * 0.5)) * 150 + v * v * 120, { alpha: Math.min(1, (1 - v) * 3), flip: k < 0, air: true });
    }
  }
  // Then rain. All the way along the pier, with one gap in it.
  const n = calm ? 60 : 260;
  const k = clamp((u - 0.2) / 0.35, 0, 1) * clamp((4.4 - u) / 1.8, 0, 1);
  for (let i = 0; i < n * k; i++) {
    const fall = wrap(hash(i * 3) + u * (1.1 + hash(i) * 0.6), 1);
    const dx = hash(i * 7) * (VW + 40) - 20;
    if (Math.abs(dx - px) < 34 && fall > 0.12) continue;
    const dy = -120 + fall * (y + 120);
    box(ctx, i % 4 ? "#a7e4ff" : "#ffffff", dx, dy, 3, 9 + hash(i * 5) * 9);
    if (fall > 0.93) box(ctx, "#eafbff", dx - 4, y - 3, 11, 2);
  }
  // And then everything else. It lands, bounces once, and stays where it lands.
  RETURNED.forEach(([sheet, cell], i) => {
    const v = u - 0.9 - i * 0.16;
    if (v < 0) return;
    let gx = cx - 500 + hash(i * 11 + 2) * 860;
    if (Math.abs(gx - px) < 46 && v < 0.9) gx = px + (gx < px ? -52 : 52);
    const f = Math.min(1, v / 0.75);
    const b = clamp((v - 0.75) / 0.4, 0, 1);
    drawSheet(ctx, sheet, cell, gx + b * 14, y + 1 - (1 - f * f) * (y + 80) - Math.sin(b * Math.PI) * 26, { rotation: b < 1 ? (1 - f) * 7 + b * 6.28 : 0, air: true });
  });
  // Dry. Perfectly dry. He hasn't looked round.
  if (u > 0.5 && u < 4.4) {
    const a = clamp((u - 0.5) * 3, 0, 1) * clamp((4.4 - u) * 2, 0, 1);
    const g = ctx.createLinearGradient(px - 44, 0, px + 44, 0);
    g.addColorStop(0, "rgba(255, 244, 190, 0)");
    g.addColorStop(0.5, `rgba(255, 244, 190, ${0.3 * a})`);
    g.addColorStop(1, "rgba(255, 244, 190, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(px - 44, 0, 88, y);
  }
}

export const showBack = { show_domino: dominoBack, show_caboose: cabooseBack, show_salmon: salmonBack, show_flood: floodBack, show_eclipse: eclipseBack, show_dive: diveBack, show_whale: whaleBack };
export const showFront = { show_caboose: cabooseFront, show_salmon: salmonFront, show_flood: floodFront, show_fogtrain: fogFront, show_eclipse: eclipseFront, show_dive: diveFront, show_whale: whaleFront, lanterns: lanternsFront };

