/**
 * What makes a room that room: water, weather, props, rooms you can see into, and small
 * things that react. All looks, no rules.
 */
import { litLamps, skyOnWater } from "./stage_light.js";
import { lightsInWater } from "./finish.js";
import { sceneIdFor } from "./scenery.js";
import { sincePicture } from "./between.js";
import { showBack, showFront, viewShows } from "./showstopper_art.js";
import { drawBark } from "./bark.js";
import { drawCast } from "./cast.js";
import { wallInReach } from "./gimmicks.js";
import { drawDrip, drawFoam } from "./effects.js";
import { hop } from "./feel.js";
import { inked } from "./ink.js";
import { drawHeron } from "./wildlife.js";
import { drawBird } from "./small_birds.js";
import { drawSheet, picture } from "./sheets.js";
import { CREW, drawCrew } from "./crew.js";
import { column } from "./painted.js";
import { box, hash, poly, standArt } from "./pieces.js";
import { backPieces, drawLowBar, frontPieces } from "./set_pieces.js";
import { drawLooseRoom, roomBack, roomFront, viewRooms } from "./room_art.js";
import { viewWonders, wonderBack, wonderFront } from "./wonder_art.js";
import { hazardPhase } from "./world.js";
import { bossBack } from "./boss_marks.js";
import { bend } from "./wind.js";
import { drawEnding } from "./endings.js";

const INK = "#1c1626";
const PAPER = "#fbf3df";
/** How much world the picture shows. Bigger only while the camera has backed away. */
let VW = 640;
let VH = 360;
export const viewDressing = (w, h) => ((VW = w), (VH = h), viewRooms(w, h), viewWonders(w, h), viewShows(w, h));
const wrap = (v, m) => ((v % m) + m) % m;
const line = (ctx, color, width, ...pts) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
};

/* ---------- Props: painted objects that stand on the floor they are given ---------- */

export function propBase(level, prop) {
  return prop.y ?? level.ground ?? 304;
}

export function drawProps(ctx, art, state, cam, t, front) {
  const { level } = state;
  for (const p of level.props || []) {
    if (Boolean(p.front) !== front || p.kind) continue;
    const x = p.x - cam.x;
    if (x < -140 || x > VW + 140) continue;
    const base = propBase(level, p) - cam.y;
    if (p.draw === "perch" && column(ctx, "snag", x - 11, base - p.h, 22, p.h)) continue;
    if (p.draw === "perch") {
      box(ctx, INK, x - 5, base - p.h, 10, p.h);
      box(ctx, "#8d8378", x - 3, base - p.h, 6, p.h);
      box(ctx, INK, x - 15, base - p.h - 6, 30, 9);
      box(ctx, "#b8ada0", x - 13, base - p.h - 5, 26, 4);
      for (const d of [-9, -2, 5]) box(ctx, "#4d463f", x + d, base - p.h - 5, 2, 4); // worn by claws
      continue;
    }
    if (p.draw === "driftwood") {
      const img = art.spark_es_driftwood;
      if (img) ctx.drawImage(inked(img, 0, 0, 220, 68, 120, 37), Math.round(x - 61), Math.round(base - 35));
      continue;
    }
    if (p.id === "signal") {
      drawSignal(ctx, level, state, p, x, base, art);
      continue;
    }
    if (p.post) {
      box(ctx, INK, x - 4, base - 6, 8, p.post - cam.y - base + 6);
      box(ctx, "#5e7480", x - 2, base - 6, 3, p.post - cam.y - base + 6);
      box(ctx, INK, x - 10, p.post - cam.y - 5, 20, 5);
    }
    // The four from the meeting, in person.
    const one = /^spark_emp(\d)/.exec(p.img || "");
    if (one && drawCrew(ctx, { id: CREW[one[1] - 1], x, y: base, face: 1, pose: state.feel?.landed?.t < 0.6 && Math.abs(state.player.x - p.x) < 200 ? "gasp" : p.breathe % 2 ? "shrug" : "stand" }, t + p.breathe)) continue;
    const breathe = p.breathe === undefined ? 1 : 1 + Math.sin(t * 2.4 + p.breathe * 1.7) * 0.012;
    if (p.id === "copier") {
      const busy = level.platforms.some((q) => q.rise?.on);
      const shake = busy ? Math.sin(t * 60) * 2 : 0;
      standArt(ctx, art[p.img], x + shake, base, p.h);
      if (busy) for (let i = 0; i < 6; i++) {
        const u = (t * 1.4 + i / 6) % 1;
        ctx.save();
        ctx.translate(x - 20 - u * 120, base - 50 - Math.sin(u * Math.PI) * 60);
        ctx.rotate(u * 9 + i);
        box(ctx, PAPER, -6, -4, 12, 9);
        ctx.restore();
      }
      continue;
    }
    // Somebody's cat has just landed on the table. They do notice.
    const start = p.breathe !== undefined && state.feel?.landed?.t < 0.35 && Math.abs(state.player.x - p.x) < 200 ? Math.round(Math.sin((state.feel.landed.t / 0.35) * Math.PI) * 4) : 0;
    standArt(ctx, art[p.img], x, base + (p.flat ? 4 : 0) - start, p.h, { w: p.w, flip: p.flip, scaleY: breathe });
  }
}

function drawSignal(ctx, level, state, p, x, base, art) {
  const lane = level.hazards.find((h) => h.kind === "traffic" && h.x > p.x && h.x < p.x + 80);
  const { active, soon } = lane ? hazardPhase(lane, state.elapsed) : {};
  const red = active || (soon && Math.floor(state.elapsed * 5) % 2);
  if (drawSheet(ctx, "ss_signals", !lane ? 6 : red ? 4 : soon ? 6 : 5, x, base, { scale: 1.2 })) return;
  standArt(ctx, art[p.img], x, base, p.h);
  if (!lane) return;
  const y = base - p.h + 9;
  if (active || (soon && Math.floor(state.elapsed * 5) % 2)) {
    box(ctx, "#ff5a48", x - 6, y + 2, 12, 11);
    box(ctx, "#ffd1c8", x - 4, y + 4, 8, 3);
  } else if (!soon) {
    for (const [a, b] of [[-3, 0], [1, 0], [-5, 3], [3, 3]]) box(ctx, "#d9ffe6", x + a, y + b + 1, 3, 3);
    box(ctx, "#d9ffe6", x - 3, y + 7, 7, 5);
  }
}

/* ---------- Traffic and gutters ---------- */

/** One of the cars from the street. It turns in from the far side, crosses over, and turns off again. */
function crossing(ctx, row, x, base, w, u, calm) {
  const near = Math.min(1, u / 0.16, (1 - u) / 0.16);
  const cell = row * 2 + (Math.floor(u * 24) % 2);
  const jolt = calm || near < 1 ? 0 : Math.round(Math.abs(Math.sin(u * 60)));
  drawSheet(ctx, "ss_street_traffic", cell, x + w * (0.86 - u * 0.72), base + 3 - (1 - near) * 16 - jolt, { flip: true, scale: 0.9 + near * 0.45 });
}

/** The painted drainpipe. Dry it is only the pipe and the grate; the water eases on and off over the top of them. */
function paintedGutter(ctx, img, h, cx, y, base, active, soon, t, calm) {
  const k = 1.15;
  const [ox, oy] = [Math.round(cx - 61 * k), Math.round(base + 4 - 108 * k)];
  h.flow = calm ? Number(active) : Math.max(0, Math.min(1, (h.flow ?? 0) + (active ? 1 : -1) * sincePicture() * 7));
  const part = (sx, sy, sw, sh) => ctx.drawImage(img, sx, sy, sw, sh, ox + sx * k, oy + sy * k, sw * k, sh * k);
  part(0, 0, 128, 37);
  part(0, 37, 52, 43);
  part(0, 80, 44, 13);
  part(0, 93, 128, 35);
  box(ctx, "#10151d", ox + 40 * k, oy + 94 * k, 42 * k, 15 * k);
  for (let i = 0; i < 5; i++) box(ctx, "#3b4654", ox + (43 + i * 8) * k, oy + 95 * k, 3, 14 * k);
  if (soon && !active) for (let i = 0; i < 4; i++) box(ctx, "#bfe9f5", cx - 7 + i * 5, oy + 42 * k + ((t * 130 + i * 19) % (58 * k)), 2, 6);
  if (!h.flow) return;
  ctx.save();
  ctx.globalAlpha *= h.flow;
  ctx.drawImage(img, ox, oy, 128 * k, 128 * k);
  if (!calm) for (let i = 0; i < 6; i++) box(ctx, i % 2 ? "#e6fbff" : "#9bdcf0", cx - 9 + i * 4, oy + 44 * k + ((t * 380 + i * 31) % (52 * k)), 2, 12);
  for (let i = 0; i < 6; i++) box(ctx, "#e6fbff", cx + Math.sin(i * 2.4 + t * 9) * 22, base - 3 - Math.abs(Math.sin(t * 8 + i)) * 11, 3, 3);
  ctx.restore();
}

export function drawHazards(ctx, art, state, cam, t) {
  const { level } = state;
  for (const h of level.hazards || []) {
    const x = Math.round(h.x - cam.x);
    const y = Math.round(h.y - cam.y);
    if (x > VW + 60 || x + h.w < -60) continue;
    const { active, soon, t: u } = hazardPhase(h, state.elapsed);
    const base = y + h.h;
    if (h.duck || h.kind === "branch") drawLowBar(ctx, h, x, y, t, art);
    else if (h.kind === "traffic") {
      for (let i = 0; i < 5; i++) box(ctx, "#f4f1e6", x + 6 + i * 25, base + 1, 15, 9);
      if (soon) {
        // Headlights up the street before anything arrives.
        ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 14);
        for (const d of [0.27, 0.73]) for (const e of [-9, 5]) box(ctx, "#fff2a8", x + h.w * d + e, base - 26, 5, 5);
        ctx.globalAlpha = 1;
      }
      if (active) {
        crossing(ctx, Math.floor(h.x / 300) % 2 ? 3 : 0, x, base, h.w, u, state.settings?.reducedMotion);
      }
    } else if (h.kind === "gutter") {
      const cx = x + h.w / 2;
      const spout = art.spark_duncan_gutter;
      if (spout) {
        paintedGutter(ctx, spout, h, cx, y, base, active, soon, t, state.settings?.reducedMotion);
        continue;
      }
      box(ctx, INK, cx - 13, y - 22, 26, 24);
      box(ctx, "#8fa2ab", cx - 11, y - 20, 22, 20);
      box(ctx, "#d3dde0", cx - 11, y - 20, 5, 20);
      if (soon) for (let i = 0; i < 4; i++) box(ctx, "#bfe9f5", cx - 8 + i * 5, y + ((t * 150 + i * 19) % h.h), 3, 7);
      if (active) {
        box(ctx, "rgba(110, 190, 225, 0.85)", x + 3, y, h.w - 6, h.h);
        for (let i = 0; i < 6; i++) box(ctx, i % 2 ? "#e6fbff" : "#9bdcf0", x + 5 + i * 4, y + ((t * 420 + i * 31) % (h.h - 22)), 3, 22);
        for (let i = 0; i < 8; i++) box(ctx, "#e6fbff", cx + Math.sin(i * 2.4 + t * 21) * 24, base - 3 - Math.abs(Math.sin(t * 17 + i)) * 12, 4, 4);
      }
      box(ctx, "#2a2f36", x - 4, base, h.w + 8, 4);
    }
  }
}

/* ---------- Loose things on tables ---------- */

export function drawLoose(ctx, level, cam, feel) {
  for (const it of level.loose || []) {
    if (it.state === "gone") continue;
    const x = it.x - cam.x;
    if (x < -30 || x > VW + 30) continue;
    ctx.save();
    ctx.translate(Math.round(x + 6), Math.round(it.y - cam.y) - (it.state ? 0 : hop(feel, it.x, it.y)));
    if (it.angle) {
      ctx.translate(0, -6);
      ctx.rotate(it.angle);
      ctx.translate(0, 6);
    }
    if (it.life < 0.5) ctx.globalAlpha = Math.max(0, it.life * 2);
    // Not touched yet, and he is right there looking at it: it rocks a little.
    if (it.kind === "mug" && !it.state && !feel?.reducedMotion && feel?.nose && Math.abs(feel.nose - it.x) < 120) ctx.rotate(Math.sin(feel.stillClock * 9) * 0.07 * Math.max(0, Math.sin(feel.stillClock * 1.7)));
    if (drawLooseRoom(ctx, it)) {
      ctx.restore();
      continue;
    }
    if (it.kind === "mug" && drawSheet(ctx, "ss_food", 19, 0, 0, {})) {
      ctx.restore();
      continue;
    }
    if (it.kind === "mug") {
      const c = ["#d9785f", "#4f8fa8", "#efe3bd", "#6c9c48"][Math.floor(it.x / 7) % 4];
      box(ctx, INK, -6, -13, 13, 13);
      box(ctx, c, -5, -12, 11, 11);
      box(ctx, "#ffffff", -4, -12, 2, 10);
      box(ctx, INK, 7, -10, 3, 7);
    } else if (it.kind === "plate") {
      box(ctx, INK, -8, -5, 17, 5);
      box(ctx, PAPER, -7, -4, 15, 3);
      box(ctx, "#c98b51", -4, -9, 9, 5);
      box(ctx, "#ffb7ce", -4, -9, 9, 2);
    } else if (it.kind === "laptop") {
      box(ctx, INK, -9, -14, 17, 11);
      box(ctx, "#8cc6de", -7, -12, 13, 7);
      box(ctx, INK, -11, -4, 21, 4);
      box(ctx, "#b8c5c8", -10, -3, 19, 2);
    } else if (it.kind === "case") {
      box(ctx, INK, -9, -15, 19, 15);
      box(ctx, "#8a5a34", -8, -12, 17, 11);
      box(ctx, "#ffd447", -1, -9, 3, 4);
    } else {
      box(ctx, INK, -8, -4, 17, 4);
      box(ctx, PAPER, -7, -3, 15, 2);
    }
    ctx.restore();
  }
}

/* ---------- Water ---------- */

const WATER = {
  river: ["#1c5870", "#2f7f96", "#8fd2da", 26], rapids: ["#1a5570", "#3b93a8", "#e9fbff", 150], shallows: ["#357f86", "#62b0ae", "#d3f3ea", 18],
  still: ["#245f70", "#3f8593", "#a9dbdb", 7], mirror: ["#3b7680", "#5f9da3", "#d4f0ea", 0], trench: ["#241f26", "#3b333a", "#6d5f5c", 0],
  spill: ["#4aa3cf", "#7cc8e6", "#eafaff", 6],
};

/** One of the six painted waters, laid end to end from x and drifting. Only the part in the picture is drawn. */
const SEA = { from: 12, wide: 672, top: 14, high: 44 };
function sheetWater(ctx, row, x, y, wide, h, drift, alpha) {
  const img = picture("ss_water");
  if (!img) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  for (let at = -(drift % SEA.wide); at < wide; at += SEA.wide) {
    const sx = Math.round(x + at);
    if (sx > 960 || sx + SEA.wide < 0) continue;
    ctx.drawImage(img, SEA.from, row * 60 + SEA.top, SEA.wide, SEA.high, sx, y, SEA.wide, Math.max(SEA.high, h));
  }
  ctx.restore();
}

/** The painted river, tinted to each water's own colour and pulled along at its own speed. */
const CURRENT = { river: 0.5, rapids: 0.75, shallows: 0.32, still: 0.22 };
/** Laid piece by piece. A repeating pattern looks the same and costs twenty times as much. */
function paintedWater(ctx, art, look, x0, y, width, h, camX, t, speed) {
  const img = art?.spark_river_current;
  if (!img || !CURRENT[look]) return;
  const { width: w, height: tall } = img;
  const shift = -Math.round(camX - t * speed * 0.6) % w;
  ctx.save();
  ctx.globalAlpha = CURRENT[look];
  for (let ty = 0; ty < h; ty += tall) {
    const down = Math.min(tall, h - ty);
    for (let x = x0; x < x0 + width;) {
      const from = (((x - shift) % w) + w) % w;
      const n = Math.min(w - from, x0 + width - x);
      ctx.drawImage(img, from, 0, n, down, x, y + 3 + ty, n, down);
      x += n;
    }
  }
  ctx.restore();
}

let glass = null;
let taken = { age: 9 };
/**
 * What stands over the waterline, at half size. One look up does for every pool at that height,
 * and for the next three pictures too, slid along with the camera. Moving water only needs the
 * trees, the sky and the cat, painted straight in: copying the finished picture is by far the
 * dearest thing a river can ask for, so only the still Estuary does that.
 */
function lookUp(ctx, y, tall, h, camX, paint, had = false) {
  if (had && taken.y === y && taken.camX === camX) return taken;
  taken.age += 1;
  if (taken.age < 4 && taken.y === y && Math.abs(camX - taken.camX) < 40) return taken;
  glass ||= Object.assign(document.createElement("canvas"), { width: VW / 2, height: 64 });
  const g = glass.getContext("2d");
  g.imageSmoothingEnabled = false;
  const small = Math.min(64, Math.ceil(h / 2));
  if (paint) {
    g.save();
    g.scale(0.5, small / tall);
    g.translate(0, tall - y);
    paint(g);
    g.restore();
  } else g.drawImage(ctx.canvas, 0, y - tall, VW, tall, 0, 0, VW / 2, small);
  return (taken = { y, h: small, camX, age: 0 });
}

/** Still water is looked into before he is painted, or he'd be in it twice. */
export function lookInWater(ctx, state, cam) {
  if (state.reflect === false) return;
  for (const w of state.level.water || []) {
    if (w.look !== "mirror" && w.look !== "still") continue;
    const y = Math.round(w.y - cam.y);
    const h = Math.min(VH - y, w.h + 20);
    if (w.x - cam.x > VW || w.x + w.w < cam.x || h <= 4) continue;
    lookUp(ctx, y, Math.min(y, h * 3), h, cam.x, null);
    return;
  }
}

/** Him, upside down, as far under the waterline as he is above it. Broken into slivers where the water moves. */
const SHINE = { mirror: 0.8, still: 0.66, shallows: 0.6, river: 0.58, rapids: 0.34 };
function reflectCat(ctx, state, w, x0, x1, y, t) {
  const how = state.catHow;
  const much = SHINE[w.look];
  if (!how || !much) return;
  const above = y - how[3];
  const over = Math.round(above * 0.2); // sooner than real water would, or the picture ends before he is in it
  if (above < -14 || over > VH - y + 4 || how[2] < x0 - 20 || how[2] > x1 + 20) return;
  const still = w.look === "mirror" || state.settings?.reducedMotion;
  const depth = Math.min(VH - y, over + 56);
  for (let r = 0; r < depth; r += still ? depth : 3) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y + 2 + r, x1 - x0, still ? depth : 3);
    ctx.clip();
    ctx.globalAlpha = much * (1 - r / (depth * 1.5));
    ctx.translate(still ? 0 : Math.round(Math.sin(t * 3 + r * 0.45) * (1 + r / 22)), y + over + how[3]);
    ctx.scale(1, -1);
    drawCast(ctx, "smudge", ...how);
    ctx.restore();
  }
}

/** Over the reeds, the way Timbit's is. */
export function drawCatInWater(ctx, state, cam, t) {
  if (state.reflect === false) return;
  for (const w of state.level.water || []) {
    const x0 = Math.max(0, Math.round(w.x - cam.x));
    const x1 = Math.min(VW, Math.round(w.x - cam.x + w.w));
    const y = Math.round(w.y - cam.y);
    if (x1 > x0 && y < VH) reflectCat(ctx, state, w, x0, x1, y, t);
  }
}

/** What is down a gap in the pavement: brick going into the dark. And rock under the mountain's floor, for when the view pulls back past it. */
export function drawBelow(ctx, state, cam, vw, vh) {
  const { level } = state;
  const street = level.key?.startsWith("duncan");
  if (!street && !level.key?.startsWith("owl")) return;
  const floors = (level.floors ??= level.platforms.filter((p) => p.y + p.h >= level.height - 4 && p.h >= 40 && !p.oneWay && (!p.kind || p.kind === "static")).sort((a, b) => a.x - b.x));
  const dark = (x, y, w, h, from, step) => { for (let i = 0; i * 10 < h; i++) box(ctx, `rgba(14, 11, 20, ${Math.min(0.92, from + i * step)})`, x, y + i * 10, w, 10); };
  for (const [i, f] of floors.entries()) {
    const next = floors[i + 1];
    const x = Math.round(f.x + f.w - cam.x);
    const y = Math.round(f.y - cam.y);
    if (street && next && next.y === f.y) {
      const w = Math.round(next.x - f.x - f.w);
      if (w < 8 || w > 400 || x > vw || x + w < 0 || y > vh) continue;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y + 4, w, vh - y);
      ctx.clip();
      column(ctx, "brick", x - 6, y - 20, w + 12, vh - y + 40, vh + 40);
      dark(x, y + 4, w, vh - y, 0.42, 0.1);
      ctx.restore();
    }
    if (!street) {
      const at = Math.round(f.x - cam.x);
      const under = y + f.h - 2;
      if (under >= vh || at > vw || at + f.w < 0) continue;
      ctx.save();
      ctx.beginPath();
      ctx.rect(at, under, f.w, vh - under);
      ctx.clip();
      column(ctx, "stone", at, under - 40, f.w, vh - under + 60, vh + 40);
      dark(at, under, f.w, vh - under, 0.3, 0.12);
      ctx.restore();
    }
  }
}

export function drawWater(ctx, state, cam, t, art) {
  const { level, reflect = true } = state;
  const scene = sceneIdFor(level, Boolean(state.revealed));
  let lamps = null;
  let seen = null;
  for (const w of level.water || []) {
    const x0 = Math.max(0, Math.round(w.x - cam.x));
    const x1 = Math.min(VW, Math.round(w.x - cam.x + w.w));
    const y = Math.round(w.y - cam.y);
    if (x1 <= x0 || y > VH) continue;
    const [deep, mid, foam, speed] = WATER[w.look] || WATER.river;
    const width = x1 - x0;
    const h = Math.min(VH - y, w.h + 20);
    if (w.look === "trench") {
      box(ctx, deep, x0, y - 2, width, h + 2);
      box(ctx, mid, x0, y + 20, width, h);
      // The brick goes on down, into the dark, with rainwater lying at the bottom.
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, y - 2, width, h + 2);
      ctx.clip();
      column(ctx, "brick", Math.round(w.x - cam.x) - 6, y - 30, w.w + 12, h + 60);
      for (let i = 0; i < 6; i++) box(ctx, `rgba(14, 11, 20, ${0.5 + i * 0.07})`, x0, y - 2 + i * 10, width, i === 5 ? h : 10);
      sheetWater(ctx, 0, w.x - cam.x, y + 34, w.w, 26, t * 3, 0.55);
      ctx.restore();
      continue;
    }
    const glassy = w.look === "mirror" || w.look === "still";
    // Moving water keeps a broken, darker copy of what stands over it. One look a picture is shared by every pool at that height.
    const broken = !glassy && !w.shallow && width > 60 && (w.look === "river" || w.look === "shallows");
    if (reflect && (glassy || broken) && h > 4) {
      const tall = Math.min(y, h * 3);
      if (seen?.y !== y) seen = lookUp(ctx, y, tall, h, cam.x, broken ? state.mirror : null, glassy);
      // The picture above the waterline, upside down.
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, y, width, h);
      ctx.clip();
      ctx.translate(0, y * 2);
      ctx.scale(1, -1);
      ctx.drawImage(glass, 0, 0, VW / 2, seen.h, Math.round(seen.camX - cam.x), y - h, VW, h);
      ctx.restore();
      ctx.globalAlpha = glassy ? 0.36 : 0.66;
    } else ctx.globalAlpha = w.shallow ? 0.6 : 0.86;
    box(ctx, mid, x0, y, width, h);
    ctx.globalAlpha *= 0.8;
    box(ctx, deep, x0, y + 13, width, h);
    ctx.globalAlpha = 1;
    if (w.look !== "spill") skyOnWater(ctx, x0, y, width, h, glassy ? 0.24 : w.look === "rapids" ? 0.26 : 0.4);
    if (w.look === "spill") {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, y, width, h);
      ctx.clip();
      sheetWater(ctx, 0, w.x - cam.x, y, w.w, h, t * speed, 0.9);
      ctx.restore();
    }
    paintedWater(ctx, art, w.look, x0, y, width, h, cam.x, t, speed);
    const wave = (px) => Math.round(Math.sin(px * 0.045 + t * (speed ? 2.6 : 1)) * (speed > 100 ? 2 : 1));
    for (let px = x0 - (x0 % 8); px < x1; px += 8) {
      const l = Math.max(px, x0);
      box(ctx, foam, l, y + wave(px + cam.x), Math.min(px + 8, x1) - l, 2);
    }
    if (!state.lowQuality && !state.settings?.highContrast) lightsInWater(ctx, state, scene, cam, t, x0, x1, y, h, (lamps ??= litLamps(state)));
    const n = Math.ceil(w.w / (speed > 100 ? 26 : 52));
    for (let i = 0; i < n; i++) {
      const wx = w.x + wrap(i * (speed > 100 ? 26 : 52) + t * speed, w.w) - cam.x;
      const lw = 10 + (i % 4) * (speed > 100 ? 9 : 5);
      if (wx < x0 || wx + lw > x1) continue;
      ctx.globalAlpha = 0.75;
      box(ctx, foam, wx, y + 6 + ((i * 7) % Math.max(8, h - 8)), lw, i % 3 ? 1 : 2);
    }
    ctx.globalAlpha = 1;
    drawWakes(ctx, level, w, cam, t, foam);
    drawStones(ctx, level, w, cam, t, foam, speed);
    // Rain, and trees that haven't finished with the rain, leave rings.
    const drops = state.lowQuality || w.shallow || h < 14 ? 0 : (state.weather?.rain || 0) > 0.1 ? 5 : glassy ? 2 : 0;
    for (let i = 0; i < drops; i++) {
      const beat = t * 0.55 + i * 0.41;
      const at = w.x + hash(Math.floor(beat) * 7 + i * 13) * w.w;
      if (at - cam.x > 0 && at - cam.x < VW) drawDrip(ctx, at - cam.x, y + 13, (beat % 1) * 1.4);
    }
  }
}

/** Fast water splits round anything that won't move, and small rocks show which way it is going. */
function drawStones(ctx, level, w, cam, t, foam, speed) {
  if (!(speed > 10)) return;
  const water = Math.round(w.y - cam.y);
  for (const p of level.platforms) {
    if (p.look !== "rock" || p.hidden || p.x > w.x + w.w || p.x + p.w < w.x || p.y > w.y + 20 || p.y + p.h < w.y) continue;
    const x = p.x - cam.x;
    if (x > VW + 40 || x + p.w < -40) continue;
    for (let i = 0; i < 5; i++) {
      const u = (t * (speed / 40) + i * 0.2) % 1;
      ctx.globalAlpha = 1 - u;
      box(ctx, foam, x + p.w + u * 46, water + 2 + (i % 2) * (2 + u * 9), 13 - u * 6, 2); // the long tail downstream
    }
    ctx.globalAlpha = 0.9;
    const up = 2 + Math.round(Math.abs(Math.sin(t * 5)) * 3);
    box(ctx, "#ffffff", x - 5, water - up, 6, up + 3); // piling up on the near side
    box(ctx, foam, x - 11, water, 12, 3);
    ctx.globalAlpha = 1;
  }
  if (w.shallow || w.w < 700 || VH - water < 40) return;
  for (let i = 0; i < Math.floor(w.w / 560); i++) {
    const x = w.x + 300 + i * 560 + hash(i * 3 + w.x) * 180 - cam.x;
    if (x > -50 && x < VW + 50) drawFoam(ctx, x, water + 38, t + i, 0.55);
  }
}

/** Every log leaves a mark on the water: a V behind if it is moving, a slow ring if it is only sitting there. */
function drawWakes(ctx, level, w, cam, t, foam) {
  for (const p of level.platforms) {
    if (!p.log || p.hidden || p.x > w.x + w.w || p.x + p.w < w.x || Math.abs(p.y - w.y) > 26) continue;
    const x = p.x - cam.x;
    if (x > VW + 90 || x + p.w < -90) continue;
    const speed = p.prevX === undefined ? p.vx || 0 : (p.x - p.prevX) * 60;
    const water = w.y - cam.y + 1;
    const dir = Math.sign(speed);
    ctx.fillStyle = foam;
    if (Math.abs(speed) < 8) {
      const u = (t * 0.45 + p.x * 0.003) % 1;
      ctx.globalAlpha = (1 - u) * 0.4;
      for (const side of [-1, 1]) box(ctx, foam, side < 0 ? x - 4 - u * 16 : x + p.w - 4 + u * 16, water + 3, 8, 1);
      continue;
    }
    const strong = Math.min(1, Math.abs(speed) / 120);
    const stern = dir > 0 ? x : x + p.w;
    const bow = dir > 0 ? x + p.w : x;
    // A curl at the front, and three lengths of V opening out behind.
    ctx.globalAlpha = 0.55 + strong * 0.35;
    box(ctx, foam, bow + (dir > 0 ? 0 : -6), water - 2 - (Math.floor(t * 8) % 2), 6, 3);
    box(ctx, "#ffffff", bow + (dir > 0 ? 1 : -4), water - 3, 3, 1);
    for (let i = 0; i < 4; i++) {
      const drift = (t * Math.abs(speed) * 0.4 + i * 17) % 68;
      const at = stern - dir * drift;
      const far = drift / 68;
      ctx.globalAlpha = (1 - far) * (0.4 + strong * 0.45);
      const len = 14 + far * 16;
      for (const s of [0, 1]) box(ctx, foam, at - len / 2, water + 3 + s * (3 + far * 8), len, 1);
    }
  }
  ctx.globalAlpha = 1;
}

/* ---------- Wind you can see ---------- */

const flagForce = (state, fx) => {
  const zone = (state.level.windZones || []).find((z) => fx >= z.from && fx < z.to);
  if (!zone) return [0, 0];
  if (!zone.cycle) return [zone.force, zone.force];
  const { blow, calm } = zone.cycle;
  const span = blow + calm;
  const c = state.elapsed % (zone.oneWay ? span : span * 2);
  const f = c % span < blow ? (c < span ? zone.force : -zone.force) : 0;
  const next = f || (zone.oneWay || c > span ? zone.force : -zone.force);
  // The last moment before it blows, the flag lifts.
  return [f, next, span - (c % span) < 0.6 && !f];
};

const zoned = (level, x) => (level.windZones || []).some((z) => x >= z.from && x < z.to);
export function drawFlags(ctx, state, cam, t) {
  const { level } = state;
  for (const fx of level.flags || []) {
    const x = fx - cam.x;
    if (x < -50 || x > VW + 50) continue;
    const [f, next, lifting] = flagForce(state, fx);
    const floor = level.platforms.reduce((best, p) => (!p.hidden && !p.push && fx >= p.x && fx <= p.x + p.w && p.y > 60 && p.y < best ? p.y : best), level.ground ?? 304);
    const top = floor - cam.y - 66;
    box(ctx, INK, x - 1, top - 2, 5, 68);
    box(ctx, "#d8dbd8", x, top - 1, 2, 66);
    // Where there is no wind that pushes, it stirs in the breeze, and never as much as the lift that means "now".
    const air = zoned(level, fx) ? 0 : bend(fx);
    const d = Math.sign(f || (lifting ? next : 0) || air) || 1;
    const lift = f ? 1 : lifting ? 0.45 : 0.08 + Math.min(0.24, Math.abs(air) * 0.3);
    const flap = Math.sin(t * (f ? 17 : 5) + fx) * 3 * lift;
    const len = 12 + 26 * lift;
    const drop = 20 * (1 - lift);
    const color = f || !lifting || Math.floor(t * 8) % 2 ? "#e85d2c" : "#ffd447";
    poly(ctx, INK, [x, top - 2], [x + d * (len + 3), top + 4 + drop + flap], [x, top + 20 + drop * 0.4]);
    poly(ctx, color, [x + d * 2, top + 1], [x + d * len, top + 5 + drop + flap], [x + d * 2, top + 16 + drop * 0.4]);
  }
}

export function drawWind(ctx, state, cam, t, calm) {
  const { world, level } = state;
  if (!world) return;
  const force = world.wind.force;
  const paper = level.marks?.some((m) => m.kind === "paper");
  const unmarked = level.windZones?.some((z) => z.unmarked && state.player.x >= z.from && state.player.x < z.to);
  if (force && !unmarked) {
    const d = Math.sign(force);
    const n = calm ? 7 : 20;
    const under = (level.shelterBelowY ?? 400) - cam.y;
    ctx.globalAlpha = 0.6;
    for (let i = 0; i < n; i++) {
      const x = wrap(i * 97 + d * t * (260 + (i % 5) * 50) - cam.x * 0.6, VW + 80) - 40;
      const y = 20 + ((i * 43) % 190) + Math.sin(t * 2 + i) * 5;
      if (y > under) continue;
      box(ctx, "#f4fbff", x, y, 18 + (i % 4) * 9, 1 + (i % 3 === 0));
    }
    ctx.globalAlpha = 1;
    if (!paper) for (let i = 0; i < (calm ? 2 : 7); i++) {
      const x = wrap(i * 137 + d * t * 210 - cam.x, VW + 40) - 20;
      const y = 50 + ((i * 61) % 170) + Math.sin(t * 5 + i * 2) * 12;
      if (y < under) box(ctx, ["#c98b51", "#8fb05a", "#e2b04a"][i % 3], x, y, 5, 3);
    }
  }
  for (const u of level.updrafts || []) {
    const x = u.x - cam.x;
    if (x > VW || x + u.w < 0) continue;
    for (let i = 0; i < 16; i++) {
      const y = u.y + u.h - wrap(i * 41 + t * 230, u.h) - cam.y;
      ctx.globalAlpha = 0.55;
      box(ctx, "#f4fbff", x + ((i * 53) % u.w), y, 2, 16 + (i % 3) * 7);
    }
    ctx.globalAlpha = 1;
  }
}

/** Hundreds of pages, going the way the wind goes. */
export function drawPaper(ctx, state, cam, t, calm) {
  const m = state.level.marks?.find((k) => k.kind === "paper");
  if (!m) return;
  const lifts = state.level.updrafts || [];
  const n = calm ? 24 : 130;
  for (let i = 0; i < n; i++) {
    const far = i % 3 === 0;
    const sp = 170 + hash(i) * 150;
    const x = wrap(hash(i * 3) * 900 + t * sp - cam.x * (far ? 0.7 : 1), VW + 120) - 60;
    let y = 24 + hash(i * 7) * 190 + Math.sin(t * 2.4 + i) * 16;
    const lift = lifts.find((u) => x + cam.x > u.x && x + cam.x < u.x + u.w);
    if (lift) y -= Math.sin(((x + cam.x - lift.x) / lift.w) * Math.PI) * 90;
    const turn = t * (3 + hash(i) * 4) + i;
    const w = (far ? 6 : 11) * Math.abs(Math.cos(turn)) + 2;
    const h = far ? 8 : 13;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y - cam.y * 0.2));
    ctx.rotate(Math.sin(turn * 0.6) * 0.7);
    if (far) ctx.globalAlpha = 0.65;
    else box(ctx, "rgba(28, 22, 38, 0.55)", -w / 2 - 1, -h / 2 - 1, w + 2, h + 2);
    box(ctx, Math.cos(turn) > 0 ? "#ffffff" : "#ddd5c2", -w / 2, -h / 2, w, h);
    if (!far && w > 8) for (const d of [-3, 0, 3]) box(ctx, "#a7a59c", -w / 2 + 2, d, w - 4, 1);
    ctx.restore();
  }
}

/* ---------- The Owl ---------- */

export const owlTarget = (state) => (state.world?.owl?.target ? wallInReach(state.level, state.world.owl.target) : null);

/* ---------- Rooms, views and small things ---------- */

const behind = {
  ...bossBack,
  ending: drawEnding,
  footprints(ctx, m, x, y) {
    for (let i = 0; i < m.n; i++) {
      const fx = x + i * 52;
      if (fx < -20 || fx > VW + 20) continue;
      const fy = y + (i % 2 ? 6 : 1);
      box(ctx, "#ffd447", fx, fy, 10, 4);
      box(ctx, "#ffd447", fx + 12, fy, 4, 4);
      box(ctx, "#c79a1e", fx, fy + 4, 16, 1);
    }
  },
  cafe(ctx, m, x, y, t, state, art) {
    box(ctx, INK, x - 6, y - 6, m.w + 12, m.h + 6);
    if (art.spark_duncan_cafe) ctx.drawImage(art.spark_duncan_cafe, 0, 40, 640, 246, x, y, m.w, m.h);
    for (const d of [0, m.w - 7]) box(ctx, "#5e3219", x + d, y, 7, m.h);
    box(ctx, "#5e3219", x - 6, y - 10, m.w + 12, 10);
    box(ctx, "#e0a05c", x - 6, y - 10, m.w + 12, 2);
    for (let i = 0; i < 5; i++) {
      ctx.globalAlpha = 0.18 + 0.05 * Math.sin(t * 2 + i);
      ctx.fillStyle = "#ffd98a";
      ctx.beginPath();
      ctx.arc(x + 60 + i * 108, y + 36, 46, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
  alley(ctx, m, x, y, t, state, art) {
    box(ctx, INK, x - 5, y - 5, m.w + 10, m.h + 5);
    if (art.spark_duncan_alley_wall) ctx.drawImage(art.spark_duncan_alley_wall, 0, 8, 640, 355, x, y, m.w, m.h);
  },
  graffiti(ctx, m, x, y, t, state, art) {
    if (!state.saveRef?.progress?.campaign?.graffitiTagged) return;
    const c = state.level.companions.find((k) => k.triggersGraffiti);
    const since = c?.metAt === undefined ? 9 : t - c.metAt;
    const u = Math.min(1, Math.max(0, (since - 1.2) / 2.2));
    const img = art.spark_duncan_get_smudged;
    if (!img || u <= 0) return;
    // The wall lights up as it goes on, and stays a little lit.
    const calm = Boolean(state.settings?.reducedMotion);
    const lit = u < 1 ? u : 0.62 + (calm ? 0 : Math.sin(t * 1.6) * 0.1) + Math.max(0, 1 - (since - 3.4) / 1.4) * 0.38;
    const glow = ctx.createRadialGradient(x + 125 * u, y + 32, 10, x + 125 * u, y + 32, 190);
    glow.addColorStop(0, `rgba(255, 79, 160, ${0.5 * lit})`);
    glow.addColorStop(1, "rgba(255, 79, 160, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 80, y - 160, 420, 390);
    // and it finds the wet ground
    for (let i = 0; i < 9; i++) box(ctx, `rgba(255, 110, 180, ${0.34 * lit})`, x + 8 + i * 27 * u, y + 156 + (i % 3) * 3, 20, 2);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y - 40, 250 * u, 140);
    ctx.clip();
    ctx.drawImage(img, Math.round(x), Math.round(y - 30));
    ctx.restore();
    if (u < 1) for (let i = 0; i < 9; i++) box(ctx, i % 2 ? "#ff4fa0" : "#ffb0d4", x + 250 * u + Math.sin(i * 5 + t * 30) * 16, y + 24 + Math.cos(i * 3 + t * 24) * 32, 4, 4);
    // Too much paint. It runs.
    for (let i = 0; i < 11; i++) {
      const at = 14 + i * 21 + hash(i) * 9;
      const run = Math.min(1, Math.max(0, (since - 1.6 - (at / 250) * 2.2) / 2.6)) * (12 + hash(i * 7) * 34);
      if (run < 1) continue;
      box(ctx, "#ff4fa0", x + at, y + 64, 3, run);
      box(ctx, "#ffb0d4", x + at, y + 62 + run, 3, 4);
    }
  },
  windows(ctx, m, x, y, t) {
    const floor = y + m.h;
    if (!m.face) {
      // The shop front, laid brick by brick once.
      m.face = document.createElement("canvas");
      m.face.width = m.w;
      m.face.height = m.h;
      const g = m.face.getContext("2d");
      box(g, INK, 0, 0, m.w, m.h);
      for (let r = 0; r * 7 < m.h; r++) for (let i = -1; i < m.w / 15; i++) {
        box(g, ["#7d4038", "#8a4a3f", "#733830", "#96564a"][Math.floor(hash(r * 31 + i * 7) * 4)], i * 15 + (r % 2) * 7, r * 7 + 1, 14, 6);
      }
      box(g, "#3a2b2b", 0, m.h - 22, m.w, 22);
      box(g, "#54403c", 0, m.h - 22, m.w, 2);
    }
    ctx.drawImage(m.face, Math.round(x), Math.round(y));
    box(ctx, INK, x - 5, y - 10, m.w + 10, 13);
    box(ctx, "#8d9da3", x - 4, y - 9, m.w + 8, 8);
    box(ctx, "#cfd9db", x - 4, y - 9, m.w + 8, 2);
    for (let i = 0; i < 4; i++) {
      const wx = x + 38 + i * 96;
      box(ctx, INK, wx - 5, y + 47, 74, 96);
      box(ctx, "#c9b48c", wx - 3, y + 49, 70, 92);
      box(ctx, "#33485a", wx, y + 52, 64, 86);
      poly(ctx, "#4d687d", [wx, y + 112], [wx + 44, y + 52], [wx + 60, y + 52], [wx, y + 132]);
      box(ctx, INK, wx + 31, y + 52, 2, 86);
      // Everything he has just done, still swinging, in the glass.
      const swing = Math.sin(t * 3 + i) * 3;
      const c = ["#d9415d", "#2f8f86", "#e0912f", "#5b7fc7"][i];
      line(ctx, "#cfd9db", 1, [wx + 16, y + 52], [wx + 16 + swing, y + 74]);
      box(ctx, c, wx + 8 + swing, y + 74, 17, 9);
      box(ctx, "#fff3cf", wx + 11 + swing, y + 77, 11, 2);
      box(ctx, INK, wx - 7, y + 140, 78, 6);
      box(ctx, "#a9b2b5", wx - 6, y + 141, 76, 3);
    }
    box(ctx, INK, x - 2, floor - 1, m.w + 4, 2);
  },
  /** He gets up. Two seconds later the whole desk has gone over behind him. */
  topple(ctx, m, x, y, t, state) {
    if (m.went === undefined && state.player.x > m.x + 34) m.went = t;
    const u = m.went === undefined ? -1 : t - m.went;
    const calm = state.settings.reducedMotion;
    const cell = u < 0.3 ? 0 : u < 2 ? Math.min(11, 1 + Math.floor((u - 0.3) * 6.5)) : 11;
    drawSheet(ctx, "ss_mw_first_desk", calm && u > 0.3 ? 11 : cell, x, y + 1);
    if (cell === 7 && !m.crashed) {
      m.crashed = true;
      (state.crashes ??= []).push({ x: m.x });
    }
  },
  view(ctx, m, x, y, t) {
    for (let i = 0; i < 3; i++) box(ctx, "#ffd98a", x - 60 + i * 50, y - 4, 4, 4);
    box(ctx, INK, x + 44, y - 40, 3, 40);
    box(ctx, INK, x + 28, y - 40, 34, 3);
    box(ctx, INK, x + 32, y - 33, 26, 2);
    line(ctx, INK, 1, [x - 220, y - 46], [x + 45, y - 39], [x + 160, y - 50]);
    for (let i = 0; i < 4; i++) box(ctx, INK, x - 150 + i * 34, y - 50 + i * 1.6 + (Math.sin(t * 2 + i * 9) > 0.9 ? -2 : 0), 6, 5);
  },
  pigeons(ctx, m, x, y, t, state) {
    // Him, a yowl, or an awning going off underneath: any of those will do it.
    const near = Math.abs(state.player.x - m.x) < (m.brave ?? 110) || (state.yowls || []).some((w) => Math.abs(w.x - m.x) < 60) || [...(state.bounces || [])].some(([p, at]) => state.elapsed - at < 0.4 && Math.abs(p.x + p.w / 2 - m.x) < 130);
    m.flown = near ? (m.flown ?? t) : m.flown;
    const u = m.flown === undefined ? 0 : t - m.flown;
    if (u > 4) return;
    for (let i = 0; i < 5; i++) {
      // One goes, and then the rest notice.
      const v = Math.max(0, u - [0.24, 0, 0.12, 0.36, 0.5][i]);
      let px = x + i * 19 - 38 + v * (60 + i * 22);
      let py = y - v * (90 + i * 24) + (v ? Math.sin(v * 3 + i) * 6 : 0);
      if (m.to) {
        // These ones have somewhere to be, and take the long way so he can see where.
        const k = Math.min(1, v / 2.6);
        px = x + i * 19 - 38 + (m.to.x - m.x) * k;
        py = y + (m.to.y - m.y) * k - Math.sin(k * Math.PI) * (26 + i * 5);
      }
      drawBird(ctx, px, py, { flying: v ? 1 : 0, facing: v || i % 2 ? 1 : -1, t, seed: i + 2, scale: 0.9 });
    }
  },
  heron(ctx, m, x, y, t, state) {
    // It looks at him if he comes close. It does not think much of him.
    drawHeron(ctx, x, y + 2, t, Math.abs(state.player.x - m.x) < 110, state.player.x < m.x);
  },
  falls(ctx, m, x, y, t) {
    for (let i = 0; i < 9; i++) {
      box(ctx, i % 2 ? "#cdeff5" : "#6fbccc", x + i * 5, y + i * 3, 5, m.h + 6);
      box(ctx, "#ffffff", x + i * 5, y + i * 3 + ((t * 170 + i * 17) % m.h), 3, 12);
    }
    for (let i = 0; i < 16; i++) box(ctx, "#ffffff", x + 8 + i * 5 + Math.sin(t * 13 + i) * 6, y + m.h - 2 - Math.abs(Math.sin(t * 9 + i * 2)) * 14, 6, 6);
  },
  agenda(ctx, m, x, y, t) {
    ctx.save();
    ctx.translate(x + Math.sin(t * 0.5) * 60, y);
    ctx.rotate(Math.sin(t * 0.9) * 0.12);
    box(ctx, INK, -14, -7, 28, 9);
    box(ctx, PAPER, -13, -6, 26, 7);
    for (const d of [-4, -1]) box(ctx, "#8b867b", -9, d, 16, 1);
    ctx.restore();
  },
  logbridge(ctx, m, x, y) {
    box(ctx, INK, x - 120, y - 15, 170, 17);
    box(ctx, "#a97d52", x - 119, y - 14, 168, 14);
    box(ctx, "#e3bd8b", x - 119, y - 14, 168, 3);
    box(ctx, "#ecc692", x + 42, y - 12, 7, 11);
  },
  trunk(ctx, m, x, y, t, state, art) {
    drawBark(ctx, art, x, m.w, 0, VH, y, 0.28);
  },
  inside(ctx, m, x, y, t, state, art) {
    // The far side of the hollow: the same bark, a long way from any light.
    drawBark(ctx, art, x, m.w, 0, VH, y, 0.66);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 7; i++) {
      const ly = i * 160 + 40 + y;
      if (ly < -160 || ly > VH) continue;
      const left = i % 2;
      const a = 0.16 + 0.05 * Math.sin(t + i);
      poly(ctx, `rgba(255, 224, 138, ${a})`, [left ? x : x + m.w, ly], [left ? x : x + m.w, ly + 16], [left ? x + 260 : x + m.w - 260, ly + 150], [left ? x + 200 : x + m.w - 200, ly + 150]);
    }
    ctx.restore();
  },
  claws(ctx, m, x, y) {
    for (let i = 0; i < 3; i++) line(ctx, "#1b120d", 6, [x + i * 16, y - 36], [x + 8 + i * 16, y + 4], [x + 4 + i * 16, y + 34]);
    for (let i = 0; i < 3; i++) line(ctx, "#d7a877", 2, [x + 3 + i * 16, y - 34], [x + 11 + i * 16, y + 4], [x + 7 + i * 16, y + 30]);
  },
  gauge(ctx, m, x, y, t, state) {
    const near = state.player.x > m.x - 150;
    m.gone = near ? (m.gone ?? t + 1.4) : m.gone;
    const u = m.gone === undefined ? 0 : Math.max(0, t - m.gone);
    box(ctx, INK, x - 2, y - 52, 5, 52);
    if (u > 2.5) return;
    ctx.save();
    ctx.translate(x + u * 260, y - 54 - u * 110);
    ctx.rotate(t * (near ? 22 : 4));
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      box(ctx, INK, 0, -1, 15, 3);
      box(ctx, "#e85d2c", 12, -4, 8, 8);
    }
    ctx.restore();
  },
  birds(ctx, m, x, y, t, state) {
    const f = state.world?.wind.force;
    m.u ??= 0;
    const soon = flagForce(state, m.x)[2];
    m.u += ((f || soon ? 1 : 0) - m.u) * 0.07;
    for (let i = 0; i < 6; i++) {
      const up = m.u * (50 + i * 16);
      const px = x + i * 20 - 50 + ((i * 7) % 5) + m.u * Math.sin(t * 1.4 + i * 2) * 40;
      drawBird(ctx, px, y - 26 - up, { flying: m.u, facing: m.u > 0.1 ? Math.sign(Math.cos(t * 1.4 + i * 2)) || 1 : i % 3 ? 1 : -1, t, seed: i });
    }
  },
  leaf(ctx, m, x, y, t) {
    const lx = x + Math.sin(t * 0.7) * 60;
    ctx.save();
    ctx.translate(lx, y + Math.sin(t * 1.4) * 22);
    ctx.rotate(Math.sin(t * 1.6) * 0.9);
    poly(ctx, INK, [-9, 0], [0, -6], [10, 0], [0, 6]);
    poly(ctx, "#e2913a", [-7, 0], [0, -4], [8, 0], [0, 4]);
    ctx.restore();
  },
  bigprint(ctx, m, x, y) {
    ctx.fillStyle = "rgba(28, 22, 38, 0.5)";
    for (const d of [-0.5, 0, 0.5]) {
      ctx.beginPath();
      ctx.ellipse(x + d * 58, y + 3, 17, 4, d * 0.2, 0, 7);
      ctx.fill();
    }
  },
  pinecone(ctx, m, x, y, t, state) {
    const flat = state.player.x > m.x - 130;
    m.flat = flat ? (m.flat ?? t) : m.flat;
    const u = m.flat === undefined ? 0 : t - m.flat;
    if (u > 0 && u < 0.5) {
      ctx.fillStyle = "rgba(20, 14, 34, 0.55)";
      ctx.beginPath();
      ctx.ellipse(x - 200 + u * 800, y + 2, 90, 9, 0, 0, 7);
      ctx.fill();
    }
    const done = u > 0.26;
    box(ctx, INK, x - (done ? 12 : 6), y - (done ? 4 : 17), done ? 24 : 13, done ? 4 : 17);
    box(ctx, "#9b6a3f", x - (done ? 11 : 5), y - (done ? 3 : 16), done ? 22 : 11, done ? 2 : 15);
  },
  shaft(ctx, m, x, y, t) {
    box(ctx, "#241a1c", x, 0, m.w, VH);
    for (const d of [6, m.w - 10]) box(ctx, "#6d5a4e", x + d, 0, 4, VH);
    for (let i = 0; i < 12; i++) box(ctx, "#3b2c2a", x, wrap(i * 60 + y, 720) - 40, m.w, 6);
  },
  ...backPieces,
  ...roomBack,
  ...wonderBack,
  ...showBack,
  meeting(ctx, m, x, y) {
    box(ctx, INK, x - 4, y - 4, 188, 92);
    box(ctx, "#f3dfb4", x, y, 180, 84);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, 180, 56);
    ctx.clip();
    for (let i = 0; i < 4; i++) drawSheet(ctx, "ss_mw_crowd_a", [13, 9, 1, 5][i], x + 36 + i * 36, y + 76, {});
    ctx.restore();
    box(ctx, "#7a4322", x + 26, y + 54, 128, 8);
    for (const d of [60, 120]) box(ctx, INK, x + d, y, 3, 84);
  },
};

const inFront = {
  ...frontPieces,
  ...roomFront,
  ...wonderFront,
  ...showFront,
  reflection(ctx, m, x, y, t, state) {
    // Only in the water. He shows the prettiest way across.
    const p = state.player;
    if (p.x < m.x - 60 || p.x > m.x + m.w + 60) return;
    m.x2 = (m.x2 ?? p.x) + (Math.min(m.x + m.w - 30, p.x + 66) - (m.x2 ?? p.x)) * 0.06;
    const px = m.x2 - (m.x - x);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, y, VW, VH - y);
    ctx.clip();
    ctx.translate(px, y + 6);
    ctx.scale(1, -1);
    drawCast(ctx, "timbit", Math.abs(p.vx) > 30 ? "walk" : "idle", t, 0, -22, { alpha: 0.8 });
    ctx.restore();
  },
  box(ctx, m, x, y, t, state, art) {
    const open = Boolean(state.boss?.passed) && Math.abs(state.player.x - m.x) < 220;
    standArt(ctx, open ? art.spark_donut_open : art.spark_donut_closed, x, y, open ? 44 : 30);
  },
};

const ON_FLOOR = new Set(["ending", "footprints", "bigprint", "pinecone", "pigeons", "gauge", "graffiti", "claws", "riverview", "pigeonhome", "mudprints", "foamgarden", "mine"]);

/** layer: "back" behind the floor, "ground" lying on it, "front" over everyone */
export function drawMarks(ctx, art, state, cam, t, layer, only = null) {
  const set = layer === "front" ? inFront : behind;
  for (const m of state.level.marks || []) {
    const draw = set[m.kind];
    if (!draw || (only && !only(m)) || (layer !== "front" && ON_FLOOR.has(m.kind) !== (layer === "ground"))) continue;
    const x = m.x - cam.x;
    if (x > VW + 260 || x + (m.w || (m.n ? m.n * 52 : 260)) < -60) continue;
    draw(ctx, m, x, m.y - cam.y, t, state, art);
  }
}
