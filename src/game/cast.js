/**
 * The living cast. Smudge comes from his original painted sheet (see smudge_sheet.js); Timbit,
 * Ember, Dexter and the Fairy from their 64px animation sheets. One art pixel per screen pixel. Every sheet gets a thin dark edge
 * when it loads so nobody gets lost against a painting.
 */

import { recolour } from "../engine/tint.js";
import { trueColours } from "../engine/true_colours.js";
import { indoors, twice } from "../engine/finer.js";
import { edgeOf, hourNow, lightNow, shapeOf } from "./light.js";
import { BETWEEN, headShift } from "./smudge_between.js";
import { BLINKS, prepareSmudge, SMUDGE_CLIPS } from "./smudge_sheet.js";

const CAST = ["timbit", "ember", "dexter", "fairy"];
const INK = "#1c1626";
const sheets = {}; // "who" or "smudge:skin" -> canvas
let bare = null; // Smudge before any ink, for the coats he picks up on the way
let painted = null; // and as he was painted, which is how the title film has him
let eyes = null; // only the blue of his eyes, for when it's dark
const info = {};

function inked(img, filter = null) {
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = INK;
  g.fillRect(0, 0, c.width, c.height);
  const out = document.createElement("canvas");
  out.width = img.width;
  out.height = img.height;
  const o = out.getContext("2d");
  // Cell by cell, so nobody's outline leaks into the frame next door.
  for (let cy = 0; cy < img.height; cy += 64) {
    for (let cx = 0; cx < img.width; cx += 64) {
      for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const w = 64 - Math.abs(x);
        const h = 64 - Math.abs(y);
        o.drawImage(c, cx + (x < 0 ? 1 : 0), cy + (y < 0 ? 1 : 0), w, h, cx + (x > 0 ? 1 : 0), cy + (y > 0 ? 1 : 0), w, h);
      }
    }
  }
  o.drawImage(filter ? recolour(img, filter) : img, 0, 0);
  return out;
}

/** Every blue pixel he owns is in his eyes. */
function onlyEyes(pic) {
  const c = document.createElement("canvas");
  c.width = pic.width;
  c.height = pic.height;
  const g = c.getContext("2d");
  g.drawImage(pic, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < d.data.length; i += 4) {
    const [r, , b, a] = d.data.subarray(i, i + 4);
    const eye = a > 200 && b > 120 && b - r > 40;
    d.data.set(eye ? [198, 244, 255, 255] : [0, 0, 0, 0], i);
  }
  g.putImageData(d, 0, 0);
  return c;
}

export function loadCast(images, meta, skins = {}) {
  for (const who of CAST) {
    const img = images[`cast_${who}`];
    if (!img) continue;
    info[who] = meta[`cast_${who}`];
    sheets[who] = inked(img);
  }
  if (!images.westcat_atlas) return;
  const smudge = prepareSmudge(images.westcat_atlas);
  info.smudge = { anchor: [32, 63], clips: SMUDGE_CLIPS };
  painted = smudge;
  bare = trueColours(smudge);
  eyes = onlyEyes(smudge);
  sheets.smudge = inked(bare);
  for (const [id, skin] of Object.entries(skins)) {
    if (skin.filter) sheets[`smudge:${id}`] = inked(smudge, skin.filter);
  }
}

/** Him as he is on the title, where he has to be the same cat as the one in the film: finer, in the light of that room, with a soft dark line and not a hard black one. */
let fine = null;
function finer() {
  if (fine || !painted) return fine;
  const { width: w, height: h } = painted;
  const data = painted.getContext("2d").getImageData(0, 0, w, h).data;
  const make = () => Object.assign(document.createElement("canvas"), { width: w * 2, height: h * 2 });
  const him = make();
  him.getContext("2d").putImageData(new ImageData(indoors(twice(data, w, h)), w * 2, h * 2), 0, 0);
  const line = make();
  const l = line.getContext("2d");
  l.drawImage(him, 0, 0);
  l.globalCompositeOperation = "source-in";
  l.fillStyle = "#2a1a14";
  l.fillRect(0, 0, w * 2, h * 2);
  fine = make();
  const g = fine.getContext("2d");
  g.globalAlpha = 0.75;
  for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.drawImage(line, x, y);
  g.globalAlpha = 1;
  g.drawImage(him, 0, 0);
  return fine;
}

/** Wet, dusty, sticky: made the first time he manages it. */
const COATS = { coat_wet: "brightness(0.66) saturate(1.25)", coat_dusty: "sepia(0.5) saturate(0.35) brightness(1.18)", coat_sticky: "sepia(1) saturate(4) hue-rotate(-14deg) brightness(0.86)" };
const coatFor = (skin) => (sheets[`smudge:${skin}`] ??= bare && COATS[skin] ? inked(bare, COATS[skin]) : null);

export const hasCast = (who) => Boolean(sheets[who]);

/** Which cell of a clip shows after `t` seconds. Non-looping clips hold their last cell. */
export function clipCell(clip, t) {
  const n = Math.floor(Math.max(0, t) * clip.fps);
  return clip.loop ? n % clip.frames : Math.min(clip.frames - 1, n);
}
export const clipSeconds = (clip) => clip.frames / clip.fps;

/**
 * Draws one cell with its anchor (feet, or belly for floaters) at x, y.
 * `cell` picks a cell outright; otherwise time does.
 */
export function drawCast(ctx, who, clipName, t, x, y, o = {}) {
  if (who === "smudge" && COATS[o.skin]) coatFor(o.skin);
  const sheet = sheets[o.skin && sheets[`${who}:${o.skin}`] ? `${who}:${o.skin}` : who];
  const meta = info[who];
  const clip = meta?.clips[clipName] || meta?.clips.idle;
  if (!sheet || !clip) return false;
  let cell = o.cell === undefined ? clipCell(clip, t) : Math.max(0, Math.min(clip.frames - 1, o.cell));
  // He doesn't blink every time round, or it would be a clock.
  if (clip.uneven && (Math.floor((t * clip.fps) / clip.frames) * 37) % 5 < 2) while (cell > 0 && BLINKS.has(clip.cells[cell])) cell -= 1;
  const [ax, ay] = meta.anchor;
  const at = clip.cells?.[cell];
  const sx = (at === undefined ? cell : at % 4) * 64;
  const sy = (at === undefined ? clip.row : Math.floor(at / 4)) * 64;
  // Whole-pixel life: the chest rises one row on a breath, the body hitches while climbing.
  const swell = clip.breath && Math.sin(t * 2.6) > 0.25 ? 1 : 0;
  const hitch = clip.bob && Math.sin(t * 13) > 0 ? clip.bob : 0;
  ctx.save();
  if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  ctx.translate(Math.round(x), Math.round(y));
  if (o.rotation) ctx.rotate(o.rotation);
  ctx.scale((o.flip ? -1 : 1) * (o.scaleX ?? 1), o.scaleY ?? 1);
  const lag = Math.round(o.tail || 0);
  const close = o.fine && who === "smudge" && finer();
  const blit = (from) => {
    if (close) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(close, sx * 2, sy * 2, 128, 128, -ax, -ay - swell - hitch, 64, 64 + swell);
      return;
    }
    if (lag && (TAILED.has(clipName) || (who === "smudge" && TAIL_UP.has(at))) && !hitch) {
      // The tail arrives a little after the rest of him. Whole pixels, column by column.
      ctx.drawImage(from, sx, sy + 46, 64, 18, -ax, 46 - ay, 64, 18);
      ctx.drawImage(from, sx + 20, sy, 44, 46, 20 - ax, -ay, 44, 46);
      for (let c = 0; c < 20; c += 2) ctx.drawImage(from, sx + c, sy, 2, 46, c - ax, -ay + Math.round((lag * (20 - c)) / 18), 2, 46);
    } else ctx.drawImage(from, sx, sy, 64, 64, -ax, -ay - swell - hitch, 64, 64 + swell);
  };
  blit(sheet);
  if (o.alpha === undefined && lightNow()) {
    const full = ctx.globalAlpha;
    // The colour of the hour gets into his coat,
    const now = hourNow();
    if (now) {
      ctx.globalCompositeOperation = "soft-light";
      // Only a little of it on Smudge: the whole picture gets the same colour again later, and his is a coat that shows it.
      ctx.globalAlpha = full * now.much * (who === "smudge" ? 0.25 : 1);
      blit(shapeOf(sheet, now.rgb));
      ctx.globalCompositeOperation = "source-over";
    }
    // and whatever light there is in this place catches the side of him that faces it.
    const edge = edgeOf(sheet, Boolean(o.flip));
    if (edge) {
      ctx.globalAlpha = full * lightNow().much;
      blit(edge);
    }
    if (o.glint && who === "smudge") {
      ctx.globalAlpha = full * o.glint;
      blit(eyes);
    }
  }
  ctx.restore();
  return true;
}

/** Where the top of his head is in each painted cell: across, down, and how far it is tipped. */
export const HEADS_AT = [
  [53, 33], [49, 35, 0.06], [53, 33], [52, 33], [52, 33], [52, 27, -0.05], [51, 38, 0.06], [54, 29], [42, 12], [43, 13], [46, 25, -0.1], [51, 36, 0.12], [49, 45], [36, 16, -0.25], [42, 34], [36, 11],
  [42, 12], [43, 13], [49, 45], [49, 45], [37, 12, -0.36], [48, 15, 0.3], [43, 12], [40, 13], [42, 13], [48, 17, 0.42], [49, 19, 0.42], [40, 12, -0.18], [46, 13, 0.1], [49, 45], [49, 45], [48, 34],
  [56, 34], [50, 47], [49, 31], [55, 31], [52, 48], [51, 48], [51, 48], [40, 14], [36, 12, -0.25], [36, 16, -0.25],
];
for (const step of Object.values(BETWEEN)) {
  const [x, y, turn = 0] = HEADS_AT[step[0]];
  const [dx, dy] = headShift(step);
  HEADS_AT.push([x + Math.round(dx), y + Math.round(dy), turn + ((HEADS_AT[step[1]][2] || 0) - turn) * step[2]]);
}
export function headOf(clipName, t, cell) {
  const clip = info.smudge?.clips[clipName] || info.smudge?.clips.idle;
  if (!clip) return null;
  const at = HEADS_AT[clip.cells[cell === undefined ? clipCell(clip, t) : Math.max(0, Math.min(clip.frames - 1, cell))]] || HEADS_AT[8];
  return { x: at[0] - 32, y: at[1] - 63, turn: at[2] || 0 };
}

const TAILED = new Set(["run", "walk", "dash", "jump", "fall", "push", "wall_jump"]);
const TAIL_UP = new Set([9, 17, 22, 27, 28]); // sitting with it curled up beside him

/** He never waits the same way twice running. Each row: until when, doing what. */
const WAITING = [
  [[1.8, "idle"], [4.2, "idle_groom"], [5.4, "sit"], [7, "idle_stretch"]],
  [[1.6, "sit"], [3.1, "idle_stretch"], [5, "idle"], [7, "stare"]],
  [[2.2, "idle"], [4.1, "stare"], [5.2, "sit"], [7, "idle_groom"]],
];
const HEADS = { up: "look_up", down: "look_down", back: "look_back" };

/** Picks what Smudge's body should be doing. `mood` is the little memory kept in feel. */
export function smudgeClip(p, input, mood) {
  if (mood.show) return { name: mood.show };
  if (p.invulnTimer > 0.75) return { name: "hurt" };
  if (p.dashTimer > 0) return { name: "dash" };
  if (p.pounceTimer > 0) return { name: "pounce", cell: p.vy > 60 ? 4 : 3 };
  if (p.climbing) return { name: "climb", hold: Math.abs(p.vy) < 8 };
  if (p.wallDir !== 0 && !p.onGround) return { name: "wall_cling" };
  if (!p.onGround) {
    if (mood.wallJump > 0) return { name: "wall_jump" };
    // The leap follows the arc, not a clock, so the pose always matches the jump.
    if (p.vy < -40) return { name: "jump", cell: p.vy < -325 ? 0 : p.vy < -170 ? 1 : p.vy < -100 ? 2 : 3 };
    return { name: "fall", cell: p.vy < 30 ? 0 : p.vy < 100 ? 1 : p.vy < 180 ? 2 : 3 };
  }
  if (p.slideTimer > 0) return { name: "slide" };
  const speed = Math.abs(p.vx);
  if (input.crouch) return speed > 18 ? { name: "sneak" } : { name: "crouch", cell: 3 };
  // Digging in first, still pointed the old way; then he's round and off.
  if (mood.skid > 0.1) return { name: "skid" };
  if (mood.skid > 0) return { name: "turn" };
  if (mood.hard > 0 && speed < 60) return { name: "land_hard" };
  if (mood.land > 0 && speed < 60) return { name: "land" };
  if (mood.grab > 0) return { name: "climb" };
  if (mood.start > 0) return { name: "turn" };
  if (speed > 46 && Math.abs(input.moveX) < 0.1) return { name: "skid" };
  if (mood.proud && speed > 105) return { name: "strut" };
  if (speed > 105) return { name: "run" };
  if (speed > 14) return { name: "walk" };
  if (mood.settle > 0 && !mood.windy) return { name: "settle" };
  // Still, but it's blowing: low, ears down, waiting it out.
  if (mood.windy) return { name: "wind_blown" };
  if (mood.shakeOff > 0) return { name: "shake_off" };
  if (mood.tilt) return { name: "teeter" };
  if (mood.wary) return { name: "ears_flat" };
  if (mood.still > 1.2 && mood.friend) return { name: "slow_blink" };
  if (mood.tired && mood.still > 0.5 && mood.still < 7) return { name: mood.still < 1.6 ? "flop" : "loaf" };
  if (mood.still > 20) return { name: "loaf" };
  if (mood.still > 7) return { name: "sleep" };
  if (mood.swat > 0) return { name: "swat" };
  if (mood.still > 0.35 && mood.still < 5.4 && HEADS[mood.look]) return { name: HEADS[mood.look] };
  for (const [until, name] of WAITING[mood.waits % WAITING.length]) if (mood.still < until) return { name: mood.squint && (name === "idle" || name === "sit") ? "squint" : name };
  return { name: mood.squint ? "squint" : "sit" };
}

export const newMood = () => ({ clip: "idle", t: 0, cell: undefined, skid: 0, land: 0, wallJump: 0, still: 0, show: null, wasOnWall: 0, tail: 0, shake: 0, tilt: 0, windy: false, friend: false, lastVy: 0, bonk: false, hard: 0, shakeOff: 0, swat: 0, start: 0, settle: 0, grab: 0, lastSpeed: 0, proud: false, tired: false, look: null, wary: false, waits: 0 });

export function stepMood(mood, p, input, dt) {
  // Rising, it drags below him; falling, it floats above; running, it bobs a beat late.
  // Sitting, it says what he thinks: a slow wave among friends, a hard flick when he's cross, a small one now and then.
  mood.wag = (mood.wag || 0) + dt;
  const w = mood.wag;
  const says = mood.wary ? Math.sign(Math.sin(w * 11)) * 3 : mood.friend ? Math.sin(w * 2.4) * 3.4 : mood.twitch > 0 ? 3 : Math.sin(w * 0.9) > 0.55 ? Math.sin(w * 5) * 1.8 : 0;
  const pull = p.onGround ? (Math.abs(p.vx) > 95 ? Math.sin(mood.t * 22 - 1.1) * 1.6 : mood.still > 0.3 ? says : 0) : Math.max(-4, Math.min(4, -p.vy * 0.013));
  mood.tail += (pull - mood.tail) * Math.min(1, dt * 13);
  // Head met ceiling. He'll be shaking that off when he lands.
  if (!p.onGround && mood.lastVy < -110 && p.vy >= 0 && p.vy < 30) mood.bonk = true;
  if (p.onGround && mood.bonk) {
    mood.bonk = false;
    mood.shake = 0.42;
  }
  mood.lastVy = p.vy;
  mood.shake = Math.max(0, mood.shake - dt);
  // Paws half over nothing: he has second thoughts, briefly.
  const s = p.onGround && Math.abs(p.vx) < 12 ? p.standingPlatform : null;
  const mid = p.x + p.w / 2;
  const over = s ? (mid > s.x + s.w - 3 ? 1 : mid < s.x + 3 ? -1 : 0) : 0;
  mood.edge = over ? (mood.edge || 0) + dt : 0;
  mood.tilt = over && mood.edge < 1.1 ? Math.sin(mood.edge * 19) * 0.09 * (1 - mood.edge / 1.1) : 0;
  // Weight goes back before he goes forward, and comes back under him when he stops.
  const speed = Math.abs(p.vx);
  if (p.onGround && mood.lastSpeed < 14 && speed >= 14 && Math.abs(input.moveX) > 0.3) mood.start = 0.09;
  if (p.onGround && mood.lastSpeed > 14 && speed <= 14 && Math.abs(input.moveX) < 0.1) mood.settle = 0.15;
  mood.lastSpeed = p.onGround ? speed : 99;
  for (const k of ["skid", "land", "wallJump", "hard", "shakeOff", "swat", "start", "settle", "grab", "twitch"]) mood[k] = Math.max(0, (mood[k] || 0) - dt);
  // A leap in rhythm is worth going all the way round for. It is only for show.
  if (mood.roll > 0) mood.roll = p.onGround || p.wallDir || p.climbing || p.dashTimer > 0 ? 0 : Math.max(0, mood.roll - dt / 0.42);
  if (mood.wasOnWall && p.wallDir === 0 && p.vy < -120) mood.wallJump = 0.28;
  mood.wasOnWall = p.onGround ? 0 : p.wallDir;
  const next = smudgeClip(p, input, mood);
  if (next.name !== mood.clip) {
    mood.clip = next.name;
    mood.t = 0;
  } else if (!next.hold) {
    const pace = next.name === "run" ? Math.min(1.35, Math.abs(p.vx) / 175) : 1;
    mood.t += dt * pace;
  }
  mood.cell = next.cell;
}
