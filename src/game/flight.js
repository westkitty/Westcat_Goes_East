/**
 * Carried off. From the Owl's claws the whole journey goes by underneath, as he left it.
 * An honest cut: it is a flight, not a map. Nothing here can be failed.
 */
import { named } from "./lettering.js";
import { drawSheet } from "./sheets.js";
import { isDown, limbState, messMade, trestlePath } from "./left_behind.js";
import { drawCoworker } from "../lab/draw.js";
import { box } from "./pieces.js";
import { drawBark, drawBranch } from "./bark.js";
import { drawLog, glow } from "../interludes/stage.js";

export const FLIGHT_SECONDS = 15;
const INK = "#1c1626";
const CREW = ["elder", "colleague", "junior", "presenter"];
const PLACES = [
  { at: 1.6, sky: "spark_kinsol_mid_v2", base: 326, name: "trestle" },
  { at: 4.9, sky: "spark_cedar_bg_mid", base: 348, name: "cedar" },
  { at: 8.2, sky: "spark_river_mid", base: 330, name: "river" },
  { at: 11.4, sky: "spark_duncan_sky_mid", base: 322, name: "duncan" },
];
const SPAN = 215; // pixels a second underneath

/** What he will see is what he did. Nothing here is a score, and nothing is explained. */
export function createFlight(campaign = {}) {
  const left = campaign.left || {};
  const known = Object.keys(left).length > 0;
  return {
    t: 0,
    graffiti: Boolean(campaign.graffitiTagged),
    trestle: trestlePath(left),
    otter: left.otter || (known ? null : "passed"),
    mess: messMade(left),
    // Top of the tree to the bottom, each limb exactly as he left it.
    limbs: [["trees4", "e5"], ["trees4", "e4"], ["trees4", "e3"], ["trees4", "e2"], ["trees4", "e1"], ["trees2", "high"], ["trees2", "low"], ["trees2", "choice"], ["trees2", "bridge"], ["trees1", "first"]]
      .map(([key, id]) => ({ down: isDown(left, key, id), how: limbState(left, key, id) })),
  };
}
const LANDING = FLIGHT_SECONDS - 1.7; // then it lets go
/** The Owl flies on over the last hills until he says so. */
export function stepFlight(f, dt, audio) {
  const was = f.air || 0;
  f.air = was + dt;
  const at = (s) => audio && was < s && f.air >= s;
  if (at(0.45)) audio.sfx.whoosh(0.8);
  if (at(GRAB + 0.7) || at(GRAB + 5) || at(GRAB + 9.5)) audio.sfx.purr(); // not in the least concerned
  if (f.air > GRAB && Math.floor((f.air - GRAB) / FLAP + 0.7) > Math.floor((was - GRAB) / FLAP + 0.7)) audio?.sfx.whoosh(0.22);
  if (audio && f.t < LANDING + 0.42 && f.t + dt >= LANDING + 0.42) audio.sfx.whoosh(0.5);
  f.waiting = !f.turned && f.t >= LANDING;
  if (!f.waiting) f.t = f.turned ? f.t + dt : Math.min(LANDING, f.t + dt);
  return f.t >= FLIGHT_SECONDS;
}

function yourMark(ctx, name, x, y, t, f, bundle, clear) {
  const { images } = bundle;
  // A warm light on whatever he did there, coming up as it comes by.
  const cy = y - { trestle: 78, cedar: 100, river: 40, duncan: 66 }[name];
  const glow = ctx.createRadialGradient(x + 40, cy, 8, x + 40, cy, 170);
  glow.addColorStop(0, `rgba(255, 236, 178, ${0.62 * clear})`);
  glow.addColorStop(1, "rgba(255, 236, 178, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - 140, cy - 180, 360, 360);
  if (name === "trestle") {
    // Four tiny people, still coming, by whichever floor he took.
    const low = f.trestle === "low";
    const top = y - (low ? 62 : 137);
    const x0 = x - (low ? 66 : 0);
    box(ctx, INK, x0 - 56, top + 10, 150, 6);
    box(ctx, "#c08a5c", x0 - 55, top + 11, 148, 4);
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(x0 - 34 + i * 34, top + 11);
      ctx.scale(0.8, 0.8);
      drawCoworker(ctx, { images }, { id: CREW[i], x: 0, y: 0, pose: "walk", face: 1 }, t + i * 0.13);
      ctx.restore();
    }
  } else if (name === "cedar") {
    drawBark(ctx, images, x, 40, y - 196, y + 8, y);
    f.limbs.forEach((limb, i) => {
      const right = i % 2 === 0;
      const dy = Math.round(y - 178 + i * 18);
      const long = 44 + ((i * 29) % 40); // no two the same, or it is a comb
      const lx = x + (right ? 40 : -long);
      if (!limb.down) return drawBranch(ctx, images, { x: i * 31, w: long }, lx, dy, t, right ? 1 : -1);
      // The stump, and the limb itself hanging or lying where it fell.
      drawBranch(ctx, images, { x: i * 31, w: 12 }, x + (right ? 40 : -12), dy, t, right ? 1 : -1);
      ctx.save();
      ctx.translate(x + (right ? 54 : -14), dy + 13);
      ctx.rotate((right ? 1 : -1) * (limb.how === "left" ? 0.75 : 0.4));
      drawBranch(ctx, images, { x: i * 17, w: 52 }, right ? 0 : -52, 0, t, right ? 1 : -1);
      ctx.restore();
    });
  } else if (name === "river") {
    const water = ctx.createLinearGradient(x - 330, 0, x + 430, 0);
    for (const [at, o] of [[0, 0], [0.22, 1], [0.78, 1], [1, 0]]) water.addColorStop(at, `rgba(47, 127, 150, ${o})`);
    ctx.fillStyle = water;
    ctx.fillRect(x - 330, y - 8, 760, 34);
    for (let i = 0; i < 14; i++) box(ctx, "#cdeff5", x - 170 + ((i * 47 + t * 40) % 440), y - 4 + (i % 4) * 5, 16, 1);
    drawLog(ctx, 0, x - 40, y - 12, 118);
    if (f.otter) {
      // Someone in red briefs. He waves at friends. Anyone who bonked him gets a pointed look, from sitting down.
      const sat = f.otter === "beaten" ? 9 : 0;
      const ox = x + 110;
      const oy = y - 66;
      drawSheet(ctx, sat ? "ss_otter_attacks" : "ss_otter_moves", sat ? 13 : 3, ox + 10, y - 2 - (sat ? 0 : Math.abs(Math.sin(t * 5)) * 5));
      if (sat) for (let i = 0; i < 3; i++) box(ctx, "#ffd447", ox + 9 + Math.cos(t * 4 + i * 2.1) * 16, oy - 6 + Math.sin(t * 4 + i * 2.1) * 4, 4, 4);
    }
  } else if (f.graffiti && images.spark_duncan_get_smudged) {
    // The real one, still wet.
    const img = images.spark_duncan_get_smudged;
    box(ctx, INK, x - 62, y - 128, 212, 122);
    box(ctx, "#8a4a3f", x - 60, y - 126, 208, 118);
    for (let r = 0; r < 13; r++) for (let i = 0; i < 14; i++) box(ctx, r % 2 ? "#9a5a4a" : "#7d4038", x - 59 + i * 15, y - 125 + r * 9, 13, 7);
    const w = 196;
    ctx.drawImage(img, Math.round(x - 54), Math.round(y - 67 - ((img.height / img.width) * w) / 2), w, (img.height / img.width) * w);
  } else if (f.graffiti) {
    box(ctx, INK, x - 30, y - 66, 126, 58);
    box(ctx, "#ff4fa0", x - 28, y - 64, 122, 54);
    box(ctx, "#ffb0d4", x - 28, y - 64, 122, 5);
    ctx.fillStyle = "#ffffff";
    ctx.font = named(24);
    ctx.textAlign = "center";
    ctx.fillText("GET", x + 33, y - 42);
    ctx.fillText("SMUDGED", x + 33, y - 22);
  }
  if (name === "duncan") for (let i = 0; i < Math.min(12, Math.ceil(f.mess / 3)); i++) {
    // Everything he knocked off a table, one piece in three.
    box(ctx, INK, x + 108 + (i % 6) * 9, y - 12 - Math.floor(i / 6) * 7 - (i % 2) * 2, 7, 6);
    box(ctx, ["#d9785f", "#4f8fa8", "#efe3bd"][i % 3], x + 109 + (i % 6) * 9, y - 11 - Math.floor(i / 6) * 7 - (i % 2) * 2, 5, 4);
  }
}

/** Each place, once, with its edges melted into the haze so one becomes the next. */
const soft = new Map();
function softPlace(name, img, w, h) {
  if (soft.has(name)) return soft.get(name);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h + 60;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0, w, h);
  box(g, "#40594a", 0, h - 8, w, 68);
  g.globalCompositeOperation = "destination-in";
  const sides = g.createLinearGradient(0, 0, w, 0);
  for (const [at, a] of [[0, 0], [0.3, 1], [0.7, 1], [1, 0]]) sides.addColorStop(at, `rgba(0, 0, 0, ${a})`);
  g.fillStyle = sides;
  g.fillRect(0, 0, w, c.height);
  const top = g.createLinearGradient(0, 0, 0, 70);
  top.addColorStop(0, "rgba(0, 0, 0, 0)");
  top.addColorStop(1, "#000");
  g.fillStyle = top;
  g.fillRect(0, 0, w, c.height);
  soft.set(name, c);
  return c;
}

/* ---------- The Owl, with a cat ---------- */
const FAR = 1.5; // as it catches him
const NEAR = 2.5; // and then right in close: its face at the very top, and him under it
const GRAB = 1.05; // when the claws close
const FLAP = 0.86; // one whole beat of the wings, carrying him
/** Wings up, down hard, and gathered in again: [picture, share of the beat]. The feet never move in any of them. */
const STROKE = [[4, 0.13], [0, 0.09], [1, 0.1], [2, 0.16], [6, 0.12], [1, 0.1], [5, 0.12], [7, 0.1], [0, 0.08]];
const OPEN = 9;
const GLIDE = 11;
/** Where the claws are, from the bottom middle of the picture. */
const CLAWS = [-14, -8];
const SCRUFF = 58; // from his feet to the back of his neck
const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (u) => u * u * (3 - 2 * u);
const mix = (a, b, u) => a + (b - a) * u;

function strokeAt(phase) {
  let u = phase;
  for (const [cell, part] of STROKE) {
    if (u < part) return cell;
    u -= part;
  }
  return 4;
}
/** Facing east, held by its claws: `x, y` is what it has hold of, so its grip can never slip. */
function owlAt(ctx, cell, x, y, tilt = 0, BIG = FAR) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(tilt);
  drawSheet(ctx, "ss_owl_carry", cell, -CLAWS[0] * BIG, -CLAWS[1] * BIG, { flip: true, scale: BIG });
  ctx.restore();
}
/** Hung from the back of his neck, turning about that and nothing else, in whichever coat he has on. */
function hung(ctx, cell, x, y, turn, skin, BIG = FAR) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(turn);
  if (cell >= 6) drawSheet(ctx, "ss_smudge_carried", cell, 0, SCRUFF * BIG, { scale: BIG, skin });
  else drawSheet(ctx, "ss_smudge_carried", cell, 7 * BIG, 51 * BIG, { scale: BIG, skin }); // by the back of the neck, so his face is clear of the claws
  ctx.restore();
}
/** What he does about being carried off: nothing. Hangs there and enjoys the view. Never the pictures where he kicks, droops or yells (1, 3, 5). */
export const HANGING = [0, 0, 0, 4, 4, 0, 2, 2, 0, 0, 4, 0];

export function drawCarry(ctx, f, calm) {
  const air = f.air ?? f.t;
  const gone = f.t - LANDING; // it lets him down at the other end
  const beat = (Math.max(0, air - GRAB) / FLAP) % 1;
  const lift = calm ? 0 : Math.cos((beat - 0.12) * Math.PI * 2); // drops as the wings go up, heaves as they come down
  const home = [276 + (calm ? 0 : Math.sin(air * 0.7) * 12), 204 + lift * 5];
  const grab = [268, 176];
  if (air < GRAB) {
    // He has jumped off something, quite sure of himself. It comes down behind him with its feet out.
    const u = air / GRAB;
    const cx = mix(-40, grab[0], u);
    const cy = 176 + 154 * (1 - Math.sin(u * Math.PI * 0.5)) - Math.sin(u * Math.PI) * 34;
    hung(ctx, 6, cx, cy, u * 0.25 - 0.3, f.skin);
    const d = smooth(clamp((u - 0.2) / 0.8));
    owlAt(ctx, u > 0.72 ? OPEN : GLIDE, mix(-240, grab[0], d), mix(-60, grab[1], d * d), u > 0.72 ? 0 : 0.35);
    return;
  }
  // Caught. He is heavier than he looks, so they both go down before they go up.
  const since = air - GRAB;
  const up = smooth(clamp(since / 1.5));
  const size = mix(FAR, NEAR, smooth(clamp((since - 0.5) / 1.6)));
  const sag = Math.sin(clamp(since / 1.1) * Math.PI) * 38;
  const hx = mix(grab[0], home[0], up);
  const hy = mix(grab[1], home[1], up) + sag;
  const let_go = gone > 0.42;
  // He swings a little after the wings do, and further when it has just got him.
  const kick = Math.exp(-since * 1.1) * 0.8;
  const swing = calm ? 0 : Math.sin(since * 3.4) * (0.07 + kick) + Math.sin(air * 1.3) * 0.04 + 0.08;
  const down = smooth(clamp(gone / 0.42)) * 30;
  // The Owl behind, and him in front of it, so there is never any doubt who is carrying whom.
  const away = let_go ? smooth(clamp((gone - 0.42) / 0.9)) : 0;
  owlAt(ctx, gone > 0.3 && gone < 0.8 ? OPEN : strokeAt(beat), hx + away * 260, hy + down - away * 210, calm ? 0 : -0.04 - lift * 0.02, size);
  if (let_go) {
    const u = gone - 0.42;
    hung(ctx, u < 0.2 ? 6 : 9, hx + u * 60, hy + down + u * 70 + u * u * 420, u * 0.5, f.skin, size);
  } else hung(ctx, since < 0.45 ? 0 : HANGING[Math.floor(since * 1.25) % HANGING.length], hx, hy + down, swing, f.skin, size);
  // Its own feather, shining on his back, exactly where it cannot reach.
  if (!let_go) {
    ctx.save();
    ctx.translate(Math.round(hx), Math.round(hy + down));
    ctx.rotate(swing);
    ctx.scale(size / FAR, size / FAR);
    glow(ctx, -9, 26, 30, "rgba(69, 224, 208, 0.55)", 0.8 + Math.sin(air * 3) * 0.2);
    drawSheet(ctx, "ss_owl_props", 0, -10, 40, { scale: 0.7, rotation: 0.4 + Math.sin(air * 5) * 0.1, air: true });
    ctx.restore();
  }
}

export function drawFlight(ctx, bundle, f, reducedMotion) {
  const { images } = bundle;
  const { t } = f;
  const air = f.air ?? t;
  const sky = images.spark_tz_bg_dist;
  ctx.fillStyle = "#cfe0e6";
  ctx.fillRect(0, 0, 640, 360);
  if (sky) {
    const w = (sky.width / sky.height) * 360;
    const shift = (air * 12) % w;
    ctx.drawImage(sky, -shift, 0, w, 360);
    ctx.drawImage(sky, w - shift - 1, 0, w, 360);
  }
  for (const p of PLACES) {
    const x = 640 - (t - p.at + 1.6) * SPAN + 90;
    const img = images[p.sky];
    if (!img || x > 700 || x < -760) continue;
    const w = 700;
    const h = Math.min(230, (img.height / img.width) * w);
    ctx.drawImage(softPlace(p.name, img, w, h), Math.round(x), p.base - h + 26);
  }
  const g = ctx.createLinearGradient(0, 210, 0, 360);
  g.addColorStop(0, "rgba(214, 230, 236, 0)");
  g.addColorStop(1, "rgba(214, 230, 236, 0.5)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 210, 640, 150);
  // What he did goes in front of the haze, so nobody can miss it.
  for (const p of PLACES) {
    const x = 640 - (t - p.at + 1.6) * SPAN + 90;
    if (x > -560 && x < 420) yourMark(ctx, p.name, Math.round(x + 330), p.base, t, f, bundle, Math.min(1, Math.max(0, (420 - x) / 200)));
  }
  drawCarry(ctx, f, reducedMotion);
  const fade = Math.max(1 - t / 0.6, (t - FLIGHT_SECONDS + 0.55) / 0.5);
  if (fade > 0) {
    ctx.fillStyle = `rgba(16, 14, 28, ${Math.min(1, fade).toFixed(2)})`;
    ctx.fillRect(0, 0, 640, 360);
  }
}
