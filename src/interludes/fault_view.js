/** The dock, the four of them, and a cat who was here the whole time. */
import { drawCast } from "../game/cast.js";
import { named, spoken } from "../game/lettering.js";
import { drawSheet, picture } from "../game/sheets.js";
import { drawCrew } from "../game/crew.js";
import { box, clamp, INK } from "./stage.js";
import { SPOTS, THINGS, WHALE_DOWN, WHALE_UP } from "./fault.js";

const FLOOR = 278;
const ROW = Object.fromEntries(THINGS.map((t, i) => [t.id, i]));
const BRANCH = 122; // how far up the high things hang
const CAT = 596;

export const createView = () => ({ t: 0, bits: [], shake: 0, seen: 0, stamped: 0 });
export const worldPoint = (v, x, y) => ({ x, y });

export function stepView(v, s, dt, io) {
  v.t += dt;
  v.shake = Math.max(0, v.shake - dt);
  const sfx = io.audio.sfx;
  const burst = (x, y, colors, n, up = 110) => {
    for (let i = 0; i < n; i++) v.bits.push({ x, y, vx: (Math.random() - 0.5) * 150, vy: -Math.random() * up - 30, c: colors[i % colors.length], t: 0, w: 2 + (i % 2) });
  };
  for (const e of s.events) {
    if (e.type === "move") sfx.uiMove(s.spot);
    if (e.type === "put") sfx.thud(0.4), burst(e.x, FLOOR, ["#d8c8a0"], 5, 40);
    if (e.type === "back") sfx.uiBack();
    if (e.type === "ready") sfx.uiPick();
    if (e.type === "coming") sfx.gasp?.(1);
    if (e.type === "got") {
      v.shake = 0.25;
      io.rumble("thud");
      const said = { 0: ["say_ohno1", "say_sorry1"], 3: ["say_ohno4", "say_sorry4"] }[e.who]?.[(v.oops = (v.oops || 0) + 1) % 2]; // two of them have something to say
      if (said) io.audio.real?.(said, { loud: 0.9 });
      else sfx.voice("somebody", 0.8);
      if (e.thing === "banana") sfx.skid(), sfx.squelch();
      if (e.thing === "plank") sfx.creak(1), sfx.thud(1);
      if (e.thing === "bucket") sfx.splash(0.9), burst(e.x, FLOOR - 62, ["#8fd4f0", "#dff6ff", "#4aa3cf"], 26, 90);
      if (e.thing === "leaves") sfx.spring(0.9), sfx.thud(0.8), burst(e.x, FLOOR - 20, ["#e2762e", "#f2b13c", "#c9452c"], 18, 150);
      if (e.thing === "string") sfx.spring(0.3), sfx.thud(0.8), burst(e.x, FLOOR - 20, ["#4f9a4a", "#7cc36a"], 10);
      if (e.thing === "hive") sfx.smash(), sfx.coin(990), burst(e.x, FLOOR - 74, ["#ff5d6c", "#ffd447", "#45c8d8", "#7ad06a", "#c58bff"], 44, 130);
    }
    if (e.type === "all") {
      v.shake = 0.6;
      io.rumble("crash");
      sfx.smash(), sfx.thud(1), sfx.spring(0.9), sfx.voice("somebody", 1);
      for (const x of SPOTS) burst(x, FLOOR - 50, ["#ff5d6c", "#ffd447", "#45c8d8", "#e2762e", "#7ad06a"], 26, 190);
    }
    if (e.type === "whale") sfx.gust(), sfx.splash(1), v.shake = 0.4, io.rumble("swell");
    if (e.type === "soaked") {
      v.shake = 0.9;
      sfx.boom?.(), sfx.splash(1), io.rumble("enormous");
      for (let x = 60; x < 640; x += 60) burst(x, FLOOR - 140, ["#8fd4f0", "#dff6ff", "#4aa3cf"], 18, 160);
    }
    if (e.type === "after") sfx.purr();
  }
  for (const b of v.bits) {
    b.t += dt;
    b.vy += 260 * dt;
    b.x += b.vx * dt;
    b.y = Math.min(FLOOR, b.y + b.vy * dt);
    if (b.y >= FLOOR) b.vx *= 0.8;
  }
  v.bits = v.bits.filter((b) => b.t < 2.4).slice(-320);
}

/** One of the things, before, during and after. The pictures with somebody else's leg in them stay in the drawer. */
function drawThing(ctx, thing, x, sprung, o = {}) {
  const row = ROW[thing] * 4;
  const y = THINGS[ROW[thing]].high ? FLOOR - BRANCH + 58 : FLOOR + 1;
  const put = (cell, more = {}) => drawSheet(ctx, "ss_mw_traps", row + cell, x + (more.dx || 0), y + (more.dy || 0), { alpha: o.alpha, scale: o.scale, ...more });
  if (THINGS[ROW[thing]].high && !o.scale) {
    // The branch has to belong to something: a bit of old mast at the back of the dock.
    ctx.globalAlpha = o.alpha ?? 1;
    box(ctx, INK, x - 27, y - 60, 7, FLOOR - y + 60);
    box(ctx, "#7a5a3a", x - 26, y - 59, 5, FLOOR - y + 59);
    box(ctx, "#9c7850", x - 26, y - 59, 1, FLOOR - y + 59);
    ctx.globalAlpha = 1;
  }
  if (!sprung) return put(0);
  const u = sprung;
  if (thing === "banana") return u < 0.5 ? put(2, { dx: u * 90, dy: -60 * Math.sin((u / 0.5) * Math.PI) }) : put(3, { dx: 45 });
  if (thing === "plank") {
    const up = u < 0.16 ? u / 0.16 : u < 0.5 ? 1 : Math.max(0, 1 - (u - 0.5) * 5);
    return up > 0 ? put(0, { dx: 14 * up, dy: -14 * up, rotation: -1.25 * up }) : put(3);
  }
  if (thing === "bucket") return put(u < 0.12 ? 1 : u < 0.8 ? 2 : 3);
  if (thing === "leaves") return put(u < 0.7 ? 2 : 3);
  if (thing === "string") return put(1);
  return put(u < 0.7 ? 2 : 3);
}

const WHO = ["presenter", "junior", "elder", "colleague"];
/** What each thing does to them, as [how it starts, how it carries on, how it ends]. */
const HIT = {
  banana: ["fall", "trip", "trip"], string: ["trip", "trip", "trip"], plank: ["gasp", "despair", "despair"],
  bucket: ["gasp", "wet", "wet"], leaves: ["up", "fall", "sticky"], hive: ["gasp", "despair", "despair"],
};
function drawStaff(ctx, v, p, calm) {
  if (p.x < -60 || p.x > 700) return;
  const thing = p.got === null ? null : THINGS[p.got].id;
  let dx = 0;
  let up = 0;
  let pose = p.looking ? "talk" : p.state === "walk" ? "walk" : "stand";
  let once = false;
  let time = p.state === "walk" ? p.x / 34 : v.t;
  if (p.state === "got") {
    const u = p.t;
    const kind = HIT[thing] || ["gasp", "despair", "despair"];
    pose = kind[u < 0.34 ? 0 : u < 1.1 ? 1 : 2];
    if (pose === "trip") [once, time] = [true, u * 1.15];
    else time = u;
    if (thing === "banana") up = Math.sin(clamp(u / 0.34) * Math.PI) * 26;
    if (thing === "leaves") up = Math.sin(clamp((u - 0.08) / 0.62) * Math.PI) * 58;
    if (thing === "bucket" && u > 0.5 && !calm) dx = Math.round(Math.sin(u * 50)) * 1.5;
  } else if (p.wet && p.state === "walk") pose = "squelch";
  if (p.x > -30 && p.x < 670) box(ctx, "rgba(8, 12, 24, 0.35)", p.x + dx - 15, FLOOR - 1, 30, 3);
  drawCrew(ctx, { id: WHO[p.who], x: p.x + dx, y: FLOOR + 1 - up, face: 1, pose, once }, calm && !once ? 0 : time);
  const t = v.t * 3 + p.who;
  // What they'll be explaining at the office.
  if (thing === "bucket" && p.t > 0.2) for (let i = 0; i < 4; i++) box(ctx, "#8fd4f0", p.x - 12 + i * 8, FLOOR - 50 + ((t * 14 + i * 17) % 48), 2, 4);
  if (thing === "plank" && !calm) for (let i = 0; i < 3; i++) {
    const a = t * 1.6 + i * 2.1;
    box(ctx, INK, p.x + Math.cos(a) * 17 - 2, FLOOR - 70 + Math.sin(a) * 5 - 2, 6, 6);
    box(ctx, "#ffd447", p.x + Math.cos(a) * 17 - 1, FLOOR - 70 + Math.sin(a) * 5 - 1, 4, 4);
  }
}

function words(ctx, text, x, y, font, color, align = "center") {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.fillStyle = INK;
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 2]]) ctx.fillText(text, x + dx, y + dy);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function drawView(ctx, bundle, v, s, { calm, closing = 0 }) {
  const jolt = v.shake && !calm ? Math.round(Math.sin(v.t * 70) * 3 * (v.shake / 0.25)) : 0;
  const bg = bundle.images?.bg_bay || picture("bg_bay");
  ctx.save();
  ctx.translate(0, jolt);
  if (bg) ctx.drawImage(bg, 0, 0, 640, 360);
  else box(ctx, "#7fb2d8", 0, 0, 640, 360);
  if (s.phase === "all" && s.phaseT > WHALE_UP) {
    const u = s.phaseT - WHALE_UP;
    const len = WHALE_DOWN - WHALE_UP;
    const cell = u < len ? Math.min(5, Math.floor((u / len) * 6)) : 6;
    const up = u < len ? Math.sin((u / len) * Math.PI) * 60 : 0;
    drawSheet(ctx, "ss_whale_breach", cell, 300 + u * 22, FLOOR - 14 - up, { scale: 1.5, alpha: clamp((len + 1.3 - u) * 2) });
  }
  const setting = s.phase === "set";
  for (const [i, x] of SPOTS.entries()) {
    const n = s.laid[i];
    if (setting && n === null) {
      box(ctx, "rgba(28, 22, 38, 0.55)", x - 20, FLOOR + 2, 40, 4);
      if (i === s.spot) drawThing(ctx, THINGS[s.pick].id, x, 0, { alpha: calm ? 0.65 : 0.55 + 0.2 * Math.sin(v.t * 5) });
    } else if (n !== null) drawThing(ctx, THINGS[n].id, x, s.sprung[i]);
    if (setting && i === s.spot) {
      const y = FLOOR + 12 + (calm ? 0 : Math.round(Math.sin(v.t * 5) * 2));
      for (let k = 0; k < 6; k++) box(ctx, INK, x - k - 2, y + k - 1, k * 2 + 4, 3);
      for (let k = 0; k < 6; k++) box(ctx, "#ffd447", x - k, y + k, k * 2 + 1, 1);
    }
  }
  for (const p of [...s.people].reverse()) drawStaff(ctx, v, p, calm);
  // He was here the whole time. So was somebody else, if you know where to look.
  const busy = s.people.some((p) => p.state === "got");
  drawCast(ctx, "timbit", "idle", calm ? 0 : v.t, CAT + 26, FLOOR - 34 + (calm ? 0 : Math.sin(v.t * 2) * 4), { flip: true, scale: 0.8, alpha: 0.92 });
  drawCast(ctx, "smudge", busy ? "idle" : "sit", calm ? 1 : v.t, CAT, FLOOR + 1, { flip: !busy });
  for (const b of v.bits) box(ctx, b.c, b.x, b.y, b.w, b.w);
  ctx.restore();

  if (setting) {
    const all = s.laid.every((n) => n !== null);
    const n = s.laid[s.spot] ?? s.pick;
    words(ctx, all ? "Here they come" : THINGS[n].name, 320, 92, named(24), all ? "#ffd447" : "#fff3cf");
    if (!all) words(ctx, `${s.laid.filter((q) => q !== null).length} of 4 left lying about`, 320, 110, spoken(12), "#dfe8ee");
  }
  if (s.phase === "after") {
    const u = calm ? 1 : clamp(s.phaseT / 0.25);
    box(ctx, `rgba(20, 16, 34, ${0.55 * u})`, 0, 64, 640, 92);
    ctx.save();
    ctx.translate(320, 104);
    ctx.scale(2 - u, 2 - u);
    ctx.globalAlpha = u;
    words(ctx, "Not my fault", 0, 0, named(36), "#ffd447");
    ctx.restore();
    if (u >= 1) words(ctx, `Smudge was asleep. ${v.seen} of 24 things he never saw.`, 320, 132, spoken(13), "#fff3cf");
  }
  if (closing) box(ctx, `rgba(8, 8, 16, ${closing})`, 0, 0, 640, 360);
}
