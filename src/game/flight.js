/**
 * Carried off. From the Owl's claws the whole journey goes by underneath, as he left it.
 * An honest cut: it is a flight, not a map. Nothing here can be failed.
 */
import { drawCast } from "./cast.js";
import { drawSheet } from "./sheets.js";
import { drawAnimal } from "./bosses.js";
import { isDown, limbState, messMade, trestlePath } from "./left_behind.js";
import { drawCoworker } from "../lab/draw.js";
import { box, poly } from "./pieces.js";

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
const LANDING = FLIGHT_SECONDS - 0.8;
/** The Owl flies on over the last hills until he says so. */
export function stepFlight(f, dt) {
  f.air = (f.air || 0) + dt;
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
    box(ctx, INK, x, y - 190, 34, 200);
    box(ctx, "#6e4b36", x + 2, y - 190, 30, 200);
    f.limbs.forEach((limb, i) => {
      const right = i % 2 === 0;
      const dy = -178 + i * 18;
      const lx = x + (right ? 34 : -46);
      if (!limb.down) {
        box(ctx, INK, lx, y + dy, 46, 8);
        box(ctx, "#6c9c48", lx + 1, y + dy + 1, 44, 5);
        return;
      }
      // The pale stump, and the limb itself hanging or lying where it fell.
      box(ctx, INK, x + (right ? 34 : -9), y + dy, 10, 8);
      box(ctx, "#edcf9c", x + (right ? 35 : -8), y + dy + 1, 8, 5);
      ctx.save();
      ctx.translate(x + (right ? 48 : -14), y + dy + 13);
      ctx.rotate((right ? 1 : -1) * (limb.how === "left" ? 0.75 : 0.4));
      box(ctx, INK, right ? 0 : -40, -4, 40, 8);
      box(ctx, "#edcf9c", right ? 1 : -39, -3, 38, 5);
      ctx.restore();
    });
  } else if (name === "river") {
    const water = ctx.createLinearGradient(x - 330, 0, x + 430, 0);
    for (const [at, o] of [[0, 0], [0.22, 1], [0.78, 1], [1, 0]]) water.addColorStop(at, `rgba(47, 127, 150, ${o})`);
    ctx.fillStyle = water;
    ctx.fillRect(x - 330, y - 8, 760, 34);
    for (let i = 0; i < 14; i++) box(ctx, "#cdeff5", x - 170 + ((i * 47 + t * 40) % 440), y - 4 + (i % 4) * 5, 16, 1);
    box(ctx, INK, x - 40, y - 12, 118, 11);
    box(ctx, "#cf9f66", x - 39, y - 11, 116, 9);
    if (f.otter) {
      // Someone in red briefs. He waves at friends. Anyone who bonked him gets a pointed look, from sitting down.
      const sat = f.otter === "beaten" ? 9 : 0;
      const ox = x + 110;
      const oy = y - 66;
      const art = sat ? images.spark_otter_recovery || images.spark_otter_anim : images.spark_otter_anim;
      if (art) drawAnimal(ctx, art, ox + 10, y - 2 - (sat ? 0 : Math.abs(Math.sin(t * 5)) * 5), 74, { flip: false, sx: 1, sy: 1 });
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
    ctx.font = "900 17px ui-monospace, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.fillText("GET", x + 33, y - 42);
    ctx.fillText("SMUDGED", x + 33, y - 22);
  } else {
    // A perfectly clean wall.
    box(ctx, INK, x - 30, y - 66, 126, 58);
    box(ctx, "#9a5a4a", x - 28, y - 64, 122, 54);
    for (let r = 0; r < 6; r++) for (let i = 0; i < 8; i++) box(ctx, "#b06f5c", x - 27 + i * 15 + (r % 2) * 6, y - 63 + r * 9, 13, 7);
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
  for (let i = 0; i < 9; i++) {
    const cx = 700 - ((air * (120 + i * 26) + i * 190) % 900);
    ctx.fillStyle = `rgba(255, 255, 255, ${0.26 + (i % 3) * 0.1})`;
    for (const [dx, dy, r] of [[0, 0, 22], [26, -6, 28], [56, 2, 20]]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx, 40 + ((i * 53) % 270) + dy, r, r * 0.45, 0, 0, 7);
      ctx.fill();
    }
  }
  // What he did goes in front of the haze, so nobody can miss it.
  for (const p of PLACES) {
    const x = 640 - (t - p.at + 1.6) * SPAN + 90;
    if (x > -560 && x < 420) yourMark(ctx, p.name, Math.round(x + 330), p.base, t, f, bundle, Math.min(1, Math.max(0, (420 - x) / 200)));
  }
  const bob = reducedMotion ? 0 : Math.sin(air * 2.4) * 9;
  const ox = 262 + Math.sin(air * 0.7) * 24;
  const oy = 104 + bob;
  // Held by the scruff, perfectly comfortable.
  const grooming = air % 6 > 4.2;
  drawCast(ctx, "smudge", grooming ? "idle_groom" : "fall", grooming ? (air % 6) - 4.2 : 0, ox + 6, oy + 128, { cell: grooming ? undefined : 0, rotation: Math.sin(air * 2.4 - 0.5) * 0.12, scaleX: 1.6, scaleY: 1.6 });
  drawSheet(ctx, "ss_owl_flight", Math.floor(air * 9) % 8, ox, oy + 74, { flip: true, scale: 1.25 });
  const fade = Math.max(1 - t / 0.6, (t - FLIGHT_SECONDS + 0.7) / 0.7);
  if (fade > 0) {
    ctx.fillStyle = `rgba(16, 14, 28, ${Math.min(1, fade).toFixed(2)})`;
    ctx.fillRect(0, 0, 640, 360);
  }
}
