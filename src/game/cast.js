/**
 * The living cast. Smudge comes from his original painted sheet (see smudge_sheet.js); Timbit,
 * Ember, Dexter and the Fairy from their 64px animation sheets. One art pixel per screen pixel. Every sheet gets a thin dark edge
 * when it loads so nobody gets lost against a painting.
 */

import { edgeOf, lightNow } from "./light.js";
import { prepareSmudge, SMUDGE_CLIPS } from "./smudge_sheet.js";

const CAST = ["timbit", "ember", "dexter", "fairy"];
const INK = "#1c1626";
const sheets = {}; // "who" or "smudge:skin" -> canvas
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
  if (filter) o.filter = filter;
  o.drawImage(img, 0, 0);
  return out;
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
  sheets.smudge = inked(smudge);
  for (const [id, skin] of Object.entries(skins)) {
    if (skin.filter) sheets[`smudge:${id}`] = inked(smudge, skin.filter);
  }
}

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
  const sheet = sheets[o.skin && sheets[`${who}:${o.skin}`] ? `${who}:${o.skin}` : who];
  const meta = info[who];
  const clip = meta?.clips[clipName] || meta?.clips.idle;
  if (!sheet || !clip) return false;
  const cell = o.cell === undefined ? clipCell(clip, t) : Math.max(0, Math.min(clip.frames - 1, o.cell));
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
  const blit = (from) => {
    if (lag && TAILED.has(clipName) && !hitch) {
      // The tail arrives a little after the rest of him. Whole pixels, column by column.
      ctx.drawImage(from, sx, sy + 46, 64, 18, -ax, 46 - ay, 64, 18);
      ctx.drawImage(from, sx + 20, sy, 44, 46, 20 - ax, -ay, 44, 46);
      for (let c = 0; c < 20; c += 2) ctx.drawImage(from, sx + c, sy, 2, 46, c - ax, -ay + Math.round((lag * (20 - c)) / 18), 2, 46);
    } else ctx.drawImage(from, sx, sy, 64, 64, -ax, -ay - swell - hitch, 64, 64 + swell);
  };
  blit(sheet);
  // Whatever light there is in this place catches the side of him that faces it.
  const edge = o.alpha === undefined ? edgeOf(sheet, Boolean(o.flip)) : null;
  if (edge) {
    ctx.globalAlpha *= lightNow().much;
    blit(edge);
  }
  ctx.restore();
  return true;
}

const TAILED = new Set(["run", "walk", "dash", "jump", "fall", "push", "wall_jump"]);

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
    if (p.vy < -40) return { name: "jump", cell: p.vy < -270 ? 1 : p.vy < -130 ? 2 : 3 };
    return { name: "fall", cell: p.vy < 60 ? 0 : p.vy < 190 ? 1 : p.vy < 330 ? 2 : 3 };
  }
  if (p.slideTimer > 0) return { name: "slide" };
  const speed = Math.abs(p.vx);
  if (input.crouch) return speed > 18 ? { name: "sneak" } : { name: "crouch", cell: 3 };
  // Digging in first, still pointed the old way; then he's round and off.
  if (mood.skid > 0.1) return { name: "skid" };
  if (mood.skid > 0) return { name: "turn" };
  if (mood.hard > 0 && speed < 60) return { name: "land_hard" };
  if (mood.land > 0 && speed < 60) return { name: "land" };
  if (speed > 46 && Math.abs(input.moveX) < 0.1) return { name: "skid" };
  if (speed > 105) return { name: "run" };
  if (speed > 14) return { name: "walk" };
  // Still, but it's blowing: low, ears down, waiting it out.
  if (mood.windy) return { name: "wind_blown" };
  if (mood.shakeOff > 0) return { name: "shake_off" };
  if (mood.tilt) return { name: "teeter" };
  if (mood.wary) return { name: "ears_flat" };
  if (mood.still > 1.2 && mood.friend) return { name: "slow_blink" };
  if (mood.still > 20) return { name: "loaf" };
  if (mood.still > 7) return { name: "sleep" };
  if (mood.swat > 0) return { name: "swat" };
  if (mood.still > 0.35 && mood.still < 5.4 && HEADS[mood.look]) return { name: HEADS[mood.look] };
  for (const [until, name] of WAITING[mood.waits % WAITING.length]) if (mood.still < until) return { name };
  return { name: "sit" };
}

export const newMood = () => ({ clip: "idle", t: 0, cell: undefined, skid: 0, land: 0, wallJump: 0, still: 0, show: null, wasOnWall: 0, tail: 0, shake: 0, tilt: 0, windy: false, friend: false, lastVy: 0, bonk: false, hard: 0, shakeOff: 0, swat: 0, look: null, wary: false, waits: 0 });

export function stepMood(mood, p, input, dt) {
  // Rising, it drags below him; falling, it floats above; running, it bobs a beat late.
  const pull = p.onGround ? (Math.abs(p.vx) > 95 ? Math.sin(mood.t * 22 - 1.1) * 1.6 : 0) : Math.max(-4, Math.min(4, -p.vy * 0.013));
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
  for (const k of ["skid", "land", "wallJump", "hard", "shakeOff", "swat"]) mood[k] = Math.max(0, mood[k] - dt);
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
