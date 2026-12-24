/** How the crossing looks and sounds. The rules are in crossing.js. */
import * as C from "./crossing.js";
import { contactShadow } from "../game/companions.js";
import { box, burst, clamp, curtain, drawBits, drawCast, drawEarth, drawLantern, drawLog, drawSheet, drawTitle, ease, glow, hash, INK, plate, stepBits, thought, VH, VW } from "./stage.js";

const { GROUND, CELL } = C;
const WATER = GROUND + 60;
const LIGHT = "brightness(0.74) saturate(0.9) hue-rotate(8deg)";
const SPLASH = ["#dff5ee", "#9fd8c4", "#5fa68c"];

export function createView() {
  return { t: 0, cam: { x: 0, y: 0 }, shown: {}, bits: [], step: 0, aimT: 0, tip: 0, raft: 0, emT: 0, shake: 0, run: 0, jam: 0 };
}

function wantedX(s) {
  // The whole of a crossing, whenever he is anywhere near one.
  const g = [1, 2, 3].find((n) => s.x > C.at(n, 0) - 190 && s.x < C.at(n, C.GAPS[n].cells) + 120);
  const own = s.x - VW / 2 + s.face * 50;
  if (!g) return own;
  const mid = C.at(g, C.GAPS[g].cells / 2) - VW / 2;
  return clamp(mid, s.x - VW + 90, s.x - 90);
}

export function stepView(v, s, dt, io) {
  v.t += dt;
  v.aimT += dt;
  const { sfx } = io.audio;
  const to = clamp(wantedX(s), 0, C.WIDTH - VW);
  v.cam.x += (to - v.cam.x) * Math.min(1, dt * (v.t < 0.1 ? 60 : 2.8));
  v.shake = Math.max(0, v.shake - dt * 3);
  // Things glide to where they've been put rather than blinking there.
  for (const id of Object.keys(C.PIECES)) {
    const b = target(s, id);
    const p = (v.shown[id] ??= { ...b });
    const k = Math.min(1, dt * (s.hold === id ? 22 : 12));
    p.x += (b.x - p.x) * k;
    p.y += (b.y - p.y) * k;
    p.sag = (p.sag || 0) + ((b.sag || 0) - (p.sag || 0)) * Math.min(1, dt * 7);
  }
  if (s.vx) {
    v.step += dt * Math.abs(s.vx) * 0.055;
    const n = Math.floor(v.step);
    if (n !== v.lastStep) sfx.step(n, C.bankAt(s.x) >= 0 ? "moss" : "dock");
    v.lastStep = n;
  }
  for (const e of s.events) {
    const gx = e.o ? C.at(e.o.g, e.o.c ?? (e.o.a + e.o.b) / 2) : s.x;
    if (e.type === "lift") sfx.creak(0.2);
    else if (e.type === "place") {
      sfx.thud(C.PIECES[e.id].len ? 0.5 : 0.8);
      burst(v.bits, gx, GROUND + 24, 10, ["#8a6a48", "#d9c49a"], { speed: 60 });
      if (e.o.c !== undefined) {
        sfx.splash(0.7);
        burst(v.bits, gx, WATER, 22, SPLASH, { speed: 150, flat: 1.2 });
      }
      io.rumble("thud");
    } else if (e.type === "weak") sfx.creak(0.9);
    else if (e.type === "short" || e.type === "wash") {
      sfx.splash(0.9);
      burst(v.bits, e.o.c !== undefined ? gx : C.at(e.o.g, e.o.dir > 0 ? e.o.b : e.o.a), WATER, 26, SPLASH, { speed: 170, flat: 1.3 });
      const p = v.shown[e.id];
      if (p) Object.assign(p, { x: gx, y: WATER });
    } else if (e.type === "down") sfx.thud(0.3);
    else if (e.type === "undo") sfx.uiBack();
    else if (e.type === "aim") {
      sfx.uiMove();
      v.aimT = 0;
    } else if (e.type === "no") sfx.sigh();
    else if (e.type === "whole") {
      sfx.checkpoint();
      for (let i = 0; i < 6; i++) burst(v.bits, C.at(e.g, 0) + i * 50, GROUND - 4, 5, ["#ffe08a", "#fff6d8"], { speed: 46, g: -20, life: 1 });
    } else if (e.type === "over") sfx.flourish("river");
    if (e.type === "emberover" && e.bank === 2) v.run = 0.001; // the salmon have been waiting for a bridge to jump
  }
  if (v.run) {
    const was = v.run;
    v.run += dt;
    for (let i = 0; i < SALMON; i++) {
      const up = i * 0.21 + 0.3;
      for (const [at, k] of [[up, 0], [up + LEAP, 1]]) if (was < at && v.run >= at) {
        const f = fish(i);
        burst(v.bits, k ? f.to : f.from, WATER, 16, SPLASH, { speed: 170, flat: 1.2 });
        if (i % 2 === k) sfx.splash(0.5);
      }
    }
    if (v.run > SALMON * 0.21 + LEAP + 1) v.run = 0;
  }
  if (s.phase === "end") {
    // What it was built for. Everything the river has been saving up, all at once, underneath.
    const was = v.jam;
    v.jam += dt;
    const past = (at) => was < at && v.jam >= at;
    if (past(0.5)) sfx.rumble?.(1), sfx.creak(0.8), io.rumble("swell");
    if (past(1.5)) sfx.gust(), sfx.boom?.(), io.rumble("enormous");
    for (const at of [1.8, 2.2, 2.7, 3.1, 3.6]) if (past(at)) sfx.thud(1), sfx.splash(1);
    if (past(5)) sfx.creak(0.2);
    const k = jamAt(v);
    v.shake = Math.max(v.shake, k * 1.2);
    if (k > 0.3) burst(v.bits, C.at(3, 0) + Math.random() * C.GAPS[3].cells * CELL, WATER - 30, 5, SPLASH, { speed: 230, flat: 0.8 });
    const before = v.raft;
    if (v.jam > 4.6) v.raft = Math.min(1, v.raft + dt / 2.8);
    if (before < 1 && v.raft >= 1) {
      sfx.thud(0.5);
      burst(v.bits, C.BANKS[3].x - 6, WATER, 12, SPLASH, { speed: 90 });
    }
  }
  if (Math.floor(v.t * 6) !== Math.floor((v.t - dt) * 6)) {
    // Where the water hits the heavy stone and the rocks.
    const { B } = s.where;
    if (B?.g === 2) burst(v.bits, C.at(2, B.c) - 26, WATER - 4, 2, SPLASH, { speed: 50, vy: -30 });
  }
  stepBits(v.bits, dt);
}

const SALMON = 17;
const LEAP = 1.15;
/** Not only for the big run: all day long, somebody is always on the way up past them. Behind everything, and a bit pale. */
function alwaysSalmon(ctx, cam, t, calm) {
  if (calm) return;
  for (let i = 0; i < 12; i++) {
    const g = 1 + (i % 3);
    const w = C.GAPS[g].cells * CELL;
    const u = ((t * 0.3 + hash(i * 11)) % 1) * 3.2;
    if (u > 1) continue;
    const from = C.at(g, 0) + 16 + hash(i * 5) * (w - 90);
    const x = from + u * 56 - cam.x;
    if (x < -50 || x > VW + 50) continue;
    ctx.globalAlpha = 0.82;
    drawSheet(ctx, "ss_salmon_leap", Math.min(6, Math.floor(u * 7)), x, WATER + 16 - Math.sin(u * Math.PI) * (70 + hash(i * 7) * 62), { scale: 0.8 });
    ctx.globalAlpha = 1;
  }
}
/** Everybody who lives along here, up the far side: [sheet, cells, how fast, x, how far up, flip]. They look at a different thing every few seconds. */
const LOCALS = [
  ["ss_forest_animals", [0, 0, 1, 2, 2], 0.5, 210, true], ["ss_bigfoot_plain_1", [0, 0, 1, 0, 29, 30, 29, 30], 1.6, 316, true], ["ss_forest_animals", [18, 19, 18, 20], 1.1, 440, false],
  ["ss_forest_animals", [12, 13, 14, 14, 14], 0.5, 850, true], ["ss_forest_animals", [24, 25, 24, 26], 1, 1000, false],
  ["ss_bigfoot_plain_2", [0, 0, 1, 0, 29, 30, 29, 30], 1.6, 1640, false], ["ss_forest_animals", [6, 7, 8, 8], 0.6, 1750, true],
  ["ss_forest_animals", [18, 20, 18, 19], 1.2, 2230, true], ["ss_forest_animals", [0, 2, 2, 1], 0.5, 2400, true],
];
function locals(ctx, cam, t) {
  LOCALS.forEach(([id, cells, rate, wx, flip], i) => {
    const x = wx - cam.x;
    if (x < -70 || x > VW + 70) return;
    contactShadow(ctx, x, GROUND, 40);
    drawSheet(ctx, id, cells[Math.floor(t * rate + i * 1.7) % cells.length], x, GROUND + 1, { flip });
  });
}
/** Up one side of the bridge and down the other, each a bit different. */
const fish = (i) => {
  const w = C.GAPS[2].cells * CELL;
  const from = C.at(2, 0) + 40 + hash(i * 3) * (w - 150);
  return { from, to: from + 60 + hash(i * 5) * 50, high: 120 + hash(i * 7) * 90 };
};
const jamAt = (v) => clamp((v.jam - 1.2) / 0.5) * clamp((4.6 - v.jam) / 1.1);

function salmon(ctx, v, cam) {
  if (!v.run) return;
  for (let i = 0; i < SALMON; i++) {
    const u = (v.run - i * 0.21 - 0.3) / LEAP;
    if (u < 0 || u > 1) continue;
    const f = fish(i);
    drawSheet(ctx, "ss_salmon_leap", Math.min(6, Math.floor(u * 7)), f.from + (f.to - f.from) * u - cam.x, WATER + 24 - Math.sin(u * Math.PI) * f.high, { scale: 1.1 });
  }
}
function logJam(ctx, v, cam, front) {
  const k = jamAt(v);
  if (!k) return;
  const x0 = C.at(3, 0) - cam.x;
  const w = C.GAPS[3].cells * CELL;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, front ? GROUND + 20 : 0, w, VH);
  ctx.clip();
  const top = WATER - 34 * k;
  ctx.fillStyle = front ? "rgba(46, 116, 94, 0.62)" : "#3c8468";
  ctx.beginPath();
  ctx.moveTo(x0, VH);
  for (let i = 0; i <= w; i += 8) ctx.lineTo(x0 + i, top + (front ? 12 : 0) + Math.sin(i * 0.05 - v.jam * 9) * 6 + Math.sin(i * 0.13 - v.jam * 14) * 3);
  ctx.lineTo(x0 + w, VH);
  ctx.fill();
  for (let i = front ? 0 : 1; i < 16; i += 2) {
    const at = ((hash(i * 3) * (w + 200) + v.jam * (330 + hash(i) * 150)) % (w + 200)) - 130;
    drawLog(ctx, i % 3, x0 + at, top + (front ? 22 : 2) + hash(i * 7) * 22 + Math.sin(v.jam * 8 + i) * 5, 70 + hash(i * 5) * 50, { turn: Math.sin(v.jam * 6 + i * 2) * 0.24 });
  }
  ctx.restore();
}

/** Where a piece is drawn: left end and top for logs, middle and foot for the rest. */
function target(s, id) {
  const p = s.where[id];
  const log = Boolean(C.PIECES[id].len);
  const w = C.wide(id);
  if (!p) return log ? { x: s.x - w / 2, y: GROUND - 66 } : { x: s.x, y: GROUND - 40 };
  if (p.on !== undefined) return log ? { x: p.x - w / 2, y: GROUND - 22 } : { x: p.x, y: GROUND + 1 };
  if (p.a !== undefined) {
    const good = C.sound(s, { ...p, id });
    const spare = (C.PIECES[id].len - (p.b - p.a)) * CELL;
    return { x: C.at(p.g, p.a) - (p.a === 0 ? spare : p.b === C.GAPS[p.g].cells ? 0 : spare / 2), y: GROUND - 1, sag: good ? 0 : 1, len: w };
  }
  const x = C.at(p.g, p.c);
  if (id === "W") return { x, y: GROUND + (C.ROCKS[1][p.c] === "low" ? 58 : 38) };
  return { x, y: id === "F" ? GROUND + 92 : GROUND + 96 };
}

const SUPPORT = { F: 8, B: 7, W: 3 };
function drawPiece(ctx, id, x, y, sag, o = {}) {
  const { len, look } = C.PIECES[id];
  if (!len) {
    drawSheet(ctx, "ss_mw_supports", SUPPORT[id], x, y, { alpha: o.alpha, scaleY: id === "W" ? 0.62 : 1, scaleX: id === "W" ? 0.9 : 1 });
    return;
  }
  const w = len * CELL;
  if (sag < 0.05) return drawLog(ctx, look, x, y, w, o);
  // Both halves tip in towards the middle, where it's giving.
  const turn = sag * 0.09;
  drawLog(ctx, look, x, y, w / 2 + 3, { ...o, turn });
  ctx.save();
  ctx.translate(Math.round(x + w), Math.round(y));
  ctx.rotate(-turn);
  drawLog(ctx, look, -w / 2 - 3, 0, w / 2 + 3, o);
  ctx.restore();
}

function water(ctx, s, g, cam, t, front, calm) {
  const x0 = C.at(g, 0) - cam.x;
  const w = C.GAPS[g].cells * CELL;
  if (x0 > VW || x0 + w < 0) return;
  const fast = g === 2 ? 2.6 : 1;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, WATER - 6, w, VH);
  ctx.clip();
  const c = ctx.createLinearGradient(0, WATER, 0, VH);
  c.addColorStop(0, front ? "rgba(34, 98, 78, 0.55)" : "#2a6f56");
  c.addColorStop(1, front ? "rgba(12, 44, 44, 0.9)" : "#123c3a");
  ctx.fillStyle = c;
  ctx.fillRect(x0, WATER, w, VH - WATER);
  const n = front ? 26 : 34;
  for (let i = 0; i < n; i++) {
    const row = hash(i * 5 + g);
    const speed = (38 + row * 40) * fast * (calm ? 0.35 : 1);
    const at = (hash(i + g * 9) * w + t * speed) % w;
    const cell = at / CELL;
    const quiet = g === 2 && C.calmAt(s, cell);
    const long = quiet ? 5 : (10 + hash(i * 3) * 18) * (g === 2 ? 1.7 : 1);
    ctx.globalAlpha = quiet ? 0.22 : 0.35 + row * 0.4;
    box(ctx, g === 2 && !quiet ? "#eafcf4" : "#8fcdb2", x0 + at, WATER + 2 + row * 38 + (quiet ? 0 : Math.sin(t * 4 + i) * 1.2), long, 1 + (row > 0.6));
  }
  ctx.globalAlpha = 1;
  // A line of foam along each bank.
  for (let i = 0; i < w; i += 9) if (hash(i + g) > 0.35) box(ctx, "rgba(230, 250, 242, 0.6)", x0 + i, WATER + Math.sin(t * 3 + i) * 1.5, 6, 1);
  ctx.restore();
}

function drawGhost(ctx, s, v, cam) {
  const o = C.ghost(s);
  if (!o || s.vx) return;
  const good = o.how === "solid";
  const bob = Math.sin(v.t * 5) * 0.12;
  const colour = good ? "#fff6d8" : "#ff9a7a";
  ctx.save();
  if (o.c !== undefined) {
    const x = C.at(o.g, o.c) - cam.x;
    drawPiece(ctx, o.id, x, o.id === "W" ? GROUND + (C.ROCKS[1][o.c] === "low" ? 58 : 38) : GROUND + 94, 0, { alpha: 0.5 + bob });
    outline(ctx, x - C.wide(o.id) / 2 - 2, GROUND + (o.id === "W" ? 4 : 26), C.wide(o.id) + 4, o.id === "W" ? 40 : 66, colour, good, v.t);
  } else {
    const len = C.PIECES[o.id].len * CELL;
    const x = (o.dir > 0 ? C.at(o.g, o.a) : C.at(o.g, o.b) - len) - cam.x;
    const fit = (o.b - o.a) * CELL;
    if (good) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(C.at(o.g, o.a) - cam.x - 2, 0, fit + 4, VH);
      ctx.clip();
      drawPiece(ctx, o.id, x, GROUND - 1, 0, { alpha: 0.52 + bob });
      ctx.restore();
      outline(ctx, C.at(o.g, o.a) - cam.x, GROUND - 5, fit, 29, colour, true, v.t);
    } else {
      // It says so with its shape: drooping, and the line round it in pieces.
      ctx.translate(o.dir > 0 ? x : x + len, GROUND - 1);
      ctx.rotate((o.dir > 0 ? 1 : -1) * (o.how === "short" ? 0.16 : 0.07));
      drawPiece(ctx, o.id, o.dir > 0 ? 0 : -len, 0, 0.6, { alpha: 0.45 + bob });
      outline(ctx, o.dir > 0 ? 0 : -len, -4, len, 29, colour, false, v.t);
    }
  }
  ctx.restore();
}
function outline(ctx, x, y, w, h, colour, whole, t) {
  ctx.save();
  ctx.lineWidth = 4;
  ctx.setLineDash(whole ? [] : [7, 7]);
  ctx.lineDashOffset = whole ? 0 : -t * 14;
  ctx.strokeStyle = INK;
  ctx.strokeRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  ctx.lineWidth = 2;
  ctx.strokeStyle = colour;
  ctx.strokeRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  ctx.restore();
}

/** One catfish, picked clean: whiskers, a grin, and every rib. */
const CATFISH = [
  "....................#.........",
  "#......#..#..#..#..###........",
  "##.....#..#..#..#.#####....##.",
  ".##....#..#..#..#.##.###.##...",
  "..##########################..",
  ".##....#..#..#..#.#######.....",
  "##.....#..#..#..#.##.#.#..##..",
  "#......#..#..#..#..###......##",
];
function catfish(ctx, x, y, turn, flip) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(turn);
  ctx.scale(flip ? -1 : 1, 1);
  for (const [dx, dy, color] of [[-1, 0, INK], [1, 0, INK], [0, -1, INK], [0, 1, INK], [0, 0, "#f3ecd8"]]) {
    ctx.fillStyle = color;
    CATFISH.forEach((row, r) => [...row].forEach((c, i) => c === "#" && ctx.fillRect(-15 + i + dx, r - 8 + dy, 1, 1)));
  }
  ctx.restore();
}
function bones(ctx, x, y) {
  contactShadow(ctx, x, y, 92);
  for (const [dx, up, turn, flip] of [[-30, 1, 0.05, 0], [28, 1, -0.06, 1], [-4, 1, 0, 0], [-18, 8, -0.16, 1], [16, 8, 0.2, 0], [0, 15, -0.08, 0]]) catfish(ctx, x + dx, y - up, turn, flip);
  // and one paw print, right in front of it, so nobody has to wonder
  for (const [dx, dy, w, h] of [[62, 0, 8, 3], [59, -3, 3, 2], [64, -4, 3, 2], [69, -3, 3, 2]]) box(ctx, "rgba(30, 20, 16, 0.75)", x + dx, y + 3 + dy, w, h);
}

/** Life going on behind the bridge building, all of it further off and quieter than the logs. */
function alongTheRiver(ctx, s, cam, t, calm) {
  // Somebody going home, high up and a long way back
  for (let i = 0; i < 3; i++) {
    const x = ((t * 17 + i * 34 + 200) % 900) - 120;
    drawSheet(ctx, "ss_crow", 28 + (Math.floor(t * 6 + i) % 4), x, 74 + i * 9 + Math.sin(t * 0.8 + i) * 4, { scale: 0.5, alpha: 0.55 });
  }
  // Leaves coming down off the far trees
  if (!calm) for (let i = 0; i < 9; i++) {
    const u = (t * (0.07 + hash(i) * 0.05) + hash(i * 3)) % 1;
    const x = ((hash(i * 7) * 800 - cam.x * 0.4 + Math.sin(t + i) * 16) % 700 + 700) % 700 - 30;
    ctx.globalAlpha = Math.sin(u * Math.PI) * 0.7;
    box(ctx, i % 2 ? "#d99a4a" : "#a9b45a", x, 60 + u * 190, 3, 2);
    ctx.globalAlpha = 1;
  }
  // Two ducks who live here, a long way from the fast water
  for (const [g, off, i] of [[1, 0, 0], [1, 0, 1], [3, 1, 2]]) {
    const w = C.GAPS[g].cells * CELL - 90;
    const go = (t * 9 + i * 34 + off * 60) % (w * 2);
    const x = C.at(g, 0) + 45 + (go < w ? go : w * 2 - go) - cam.x;
    if (x < -40 || x > VW + 40) continue;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, VW, WATER + 1);
    ctx.clip(); // paddling, so no feet
    drawSheet(ctx, "ss_shore_animals", [12, 13, 12, 15][Math.floor(t * 0.8 + i) % 4], x, WATER + 9 + Math.sin(t * 2 + i) * 1.5, { flip: go >= w });
    ctx.restore();
  }
  // The reeds along the edge of every bank lean about
  for (const b of C.BANKS) for (const [dx, cell] of [[b.w - 16, 8], [9, 13]]) {
    const x = b.x + dx - cam.x;
    if (x > -40 && x < VW + 40) drawSheet(ctx, "ss_details_wild", cell, x, GROUND + 1, { rotation: calm ? 0 : Math.sin(t * 1.3 + b.x + dx) * 0.05 });
  }
  // and the heron, who has seen all this before
  const hx = C.BANKS[1].x + 330 - cam.x;
  if (hx > -40 && hx < VW + 40) {
    contactShadow(ctx, hx, GROUND, 20);
    drawSheet(ctx, "ss_heron", Math.abs(s.x - C.BANKS[1].x - 330) < 70 ? 5 : [0, 0, 1, 3][Math.floor(t * 0.7) % 4], hx, GROUND, { flip: true });
  }
}

export function drawView(ctx, bundle, v, s, o) {
  const jolt = o.calm ? 0 : v.shake;
  const cam = { x: Math.round(v.cam.x + Math.sin(v.t * 61) * jolt * 2), y: 0 };
  const t = o.calm ? v.t * 0.35 : v.t;
  plate(ctx, "ss_mw_bank", cam.x * 0.22 + 40, { bark: bundle.images.spark_cedar_bark, shade: 0.5 });
  const haze = ctx.createLinearGradient(0, 120, 0, GROUND);
  haze.addColorStop(0, "rgba(214, 226, 206, 0)");
  haze.addColorStop(1, "rgba(150, 186, 168, 0.34)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, 120, VW, 240);

  alwaysSalmon(ctx, cam, t, o.calm);
  for (const g of [1, 2, 3]) {
    water(ctx, s, g, cam, t, false, o.calm);
    for (const [c, kind] of Object.entries(C.ROCKS[g])) {
      const cell = { low: 0, flat: 1, round: 2 }[kind];
      const x = C.at(g, Number(c)) - cam.x;
      const solid = kind === "flat";
      drawSheet(ctx, "ss_mw_supports", cell, x, GROUND + (kind === "low" ? 96 : kind === "round" ? 94 : 92), {});
      if (solid) box(ctx, "rgba(255, 255, 240, 0.35)", x - 22, GROUND + 24, 44, 1);
    }
  }
  const strips = bundle.images.terrain_strips;
  for (const b of C.BANKS) drawEarth(ctx, strips, b.x, b.x + b.w, cam, () => GROUND, LIGHT);
  alongTheRiver(ctx, s, cam, t, o.calm);
  locals(ctx, cam, t);
  logJam(ctx, v, cam, false);
  for (const id of ["B", "F", "W"]) {
    const p = v.shown[id];
    if (p && s.hold !== id) drawPiece(ctx, id, p.x - cam.x, p.y, 0);
  }
  for (const id of ["S1", "L1", "L2", "M1", "M2", "M3"]) {
    const p = v.shown[id];
    if (p && s.hold !== id) drawPiece(ctx, id, p.x - cam.x, p.y, p.sag || 0);
  }
  for (const g of [1, 2, 3]) water(ctx, s, g, cam, t + 7, true, o.calm);
  logJam(ctx, v, cam, true);
  for (let i = 0; i < 4; i++) drawLantern(ctx, C.BANKS[i].x + (i ? 24 : 16) - cam.x, GROUND, s.ember.bank >= i, v.t);

  // The far side: what he left there.
  const far = C.BANKS[3].x - cam.x;
  bones(ctx, far + 262, GROUND);
  for (let i = 0; i < 6; i++) box(ctx, "rgba(30, 20, 16, 0.6)", far + 148 + i * 34 - (i > 2 ? 30 : 0) + (i > 2 ? 110 : 0), GROUND + 1 + (i % 2) * 2, 5, 2);
  if (v.raft > 0) {
    const rx = far - 210 + ease(v.raft) * 150 + (v.raft >= 1 ? Math.sin(v.t * 2) * 2 : 0);
    const ry = WATER + 2 + Math.sin(v.t * 2.2) * 2;
    for (let i = 0; i < 2; i++) drawLog(ctx, 2, rx - 4 + i * 6, ry - 10 + i * 7, 82, {});
    box(ctx, INK, rx + 36, ry - 58, 5, 50);
    box(ctx, "#8a5a3a", rx + 37, ry - 57, 3, 49);
    drawSheet(ctx, "ss_mw_leftovers", 1, rx + 48, ry - 34 + Math.sin(v.t * 3) * 1, {});
  }

  // What he could pick up, and what he's carrying.
  if (!s.hold && s.phase === "play") {
    const list = C.liftable(s);
    if (list.length && !s.vx) {
      const { id } = list[s.pick % list.length];
      const p = v.shown[id];
      const log = C.PIECES[id].len;
      outline(ctx, (log ? p.x : p.x - C.wide(id) / 2) - cam.x - 3, log ? p.y - 5 : p.y - 62, C.wide(id) + 6, log ? 30 : 64, "#fff6d8", true, v.t);
    }
  }
  const e = s.ember;
  const eBob = e.to !== null && C.bankAt(e.x) < 0 && !o.calm ? 1 : 0;
  contactShadow(ctx, e.x - cam.x, GROUND, 28);
  const sitting = !e.moving && s.phase !== "end";
  drawCast(ctx, "ember", e.moving ? "run" : sitting && Math.floor(v.t / 7) % 3 === 1 ? "idle_groom" : "idle", e.moving ? v.t : v.t % 7, e.x - cam.x, GROUND + eBob, { flip: e.face < 0 });
  contactShadow(ctx, s.x - cam.x, GROUND, 34);
  if (s.hold) drawPiece(ctx, s.hold, v.shown[s.hold].x - cam.x, v.shown[s.hold].y + (s.vx ? Math.abs(Math.sin(v.step * 3.1)) * 2 : 0), 0);
  drawCast(ctx, "dexter", s.vx ? (s.hold ? "walk" : "run") : s.phase === "end" ? "idle" : "idle", s.vx ? v.step * 0.62 : v.t, s.x - cam.x, GROUND, { flip: s.face < 0 });
  salmon(ctx, v, cam);
  drawGhost(ctx, s, v, cam);
  drawBits(ctx, v.bits, cam);

  if (s.phase === "play" && s.idle > 7 && !s.hold && !s.vx) thought(ctx, s.x - cam.x, GROUND - 56, (x, y) => drawLog(ctx, 0, x - 16, y - 4, 32));
  // Evening light from up the valley.
  glow(ctx, VW * 0.55, 60, 260, "rgba(255, 226, 170, 0.16)");
  drawTitle(ctx, v.t, "Meanwhile", "back at the river");
  curtain(ctx, Math.max(1 - v.t / 0.7, o.closing || 0));
}
/** Where on the crossing a finger came down. */
export const worldPoint = (v, x, y) => ({ x: x + v.cam.x, y });
