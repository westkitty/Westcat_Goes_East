/**
 * Carried off. From the Owl's claws the whole journey goes by underneath, as he left it.
 * An honest cut: it is a flight, not a map. Nothing here can be failed.
 */
import { drawCast } from "./cast.js";
import { box, poly } from "./pieces.js";

export const FLIGHT_SECONDS = 15;
const INK = "#1c1626";
const PLACES = [
  { at: 1.6, sky: "spark_kinsol_mid_v2", base: 326, name: "trestle" },
  { at: 4.9, sky: "spark_cedar_bg_mid", base: 348, name: "cedar" },
  { at: 8.2, sky: "spark_river_mid", base: 330, name: "river" },
  { at: 11.4, sky: "spark_duncan_sky_mid", base: 322, name: "duncan" },
];
const SPAN = 215; // pixels a second underneath

export const createFlight = (graffiti = false) => ({ t: 0, graffiti });
export const stepFlight = (f, dt) => (f.t += dt) >= FLIGHT_SECONDS;

function yourMark(ctx, name, x, y, t, graffiti) {
  if (name === "trestle") {
    // Four tiny people, still coming.
    ["#46546b", "#8a5a34", "#5a6b52", "#7b4b57"].forEach((c, i) => {
      const hop = Math.abs(Math.sin(t * 9 + i)) * 2;
      box(ctx, INK, x + i * 13 - 1, y - 53 - hop, 7, 12);
      box(ctx, "#eec39a", x + i * 13, y - 52 - hop, 5, 4);
      box(ctx, c, x + i * 13, y - 48 - hop, 5, 6);
    });
  } else if (name === "cedar") {
    box(ctx, INK, x, y - 190, 34, 200);
    box(ctx, "#6e4b36", x + 2, y - 190, 30, 200);
    for (const [dx, dy, s, broken] of [[34, -160, 1, 1], [-44, -128, 1, 0], [34, -96, 1, 1], [-44, -62, 1, 1]]) {
      box(ctx, INK, x + dx, y + dy, 46, 9);
      box(ctx, broken ? "#edcf9c" : "#6c9c48", x + dx + 1, y + dy + 1, 44, 6);
    }
  } else if (name === "river") {
    box(ctx, "#2f7f96", x - 260, y - 8, 620, 30);
    for (let i = 0; i < 14; i++) box(ctx, "#cdeff5", x - 250 + ((i * 47 + t * 40) % 600), y - 4 + (i % 4) * 5, 16, 1);
    box(ctx, INK, x - 40, y - 12, 118, 11);
    box(ctx, "#cf9f66", x - 39, y - 11, 116, 9);
    box(ctx, "#8a5a34", x + 130, y - 18, 14, 14); // someone in red briefs, waving
    box(ctx, "#d9303c", x + 130, y - 8, 14, 5);
    box(ctx, "#7a3f9c", x + 146, y - 22 + Math.sin(t * 8) * 3, 5, 10);
  } else if (graffiti) {
    box(ctx, INK, x - 30, y - 66, 126, 58);
    box(ctx, "#ff4fa0", x - 28, y - 64, 122, 54);
    box(ctx, "#ffb0d4", x - 28, y - 64, 122, 5);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 17px ui-monospace, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.fillText("GET", x + 33, y - 42);
    ctx.fillText("SMUDGED", x + 33, y - 22);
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
  const sky = images.spark_tz_bg_dist;
  ctx.fillStyle = "#cfe0e6";
  ctx.fillRect(0, 0, 640, 360);
  if (sky) {
    const w = (sky.width / sky.height) * 360;
    const shift = (t * 12) % w;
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
    if (x > -520 && x < 420) yourMark(ctx, p.name, x + 330, p.base, t, f.graffiti);
  }
  const g = ctx.createLinearGradient(0, 210, 0, 360);
  g.addColorStop(0, "rgba(214, 230, 236, 0)");
  g.addColorStop(1, "rgba(214, 230, 236, 0.5)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 210, 640, 150);
  for (let i = 0; i < 9; i++) {
    const cx = 700 - ((t * (120 + i * 26) + i * 190) % 900);
    ctx.fillStyle = `rgba(255, 255, 255, ${0.26 + (i % 3) * 0.1})`;
    for (const [dx, dy, r] of [[0, 0, 22], [26, -6, 28], [56, 2, 20]]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx, 40 + ((i * 53) % 270) + dy, r, r * 0.45, 0, 0, 7);
      ctx.fill();
    }
  }
  const bob = reducedMotion ? 0 : Math.sin(t * 2.4) * 9;
  const ox = 262 + Math.sin(t * 0.7) * 24;
  const oy = 104 + bob;
  const flap = 1 + Math.sin(t * 6) * 0.06;
  // Held by the scruff, perfectly comfortable.
  drawCast(ctx, "smudge", t % 6 > 4.2 ? "idle_groom" : "fall", t % 6 > 4.2 ? (t % 6) - 4.2 : 0, ox + 4, oy + 124, { cell: t % 6 > 4.2 ? undefined : 0, rotation: Math.sin(t * 2.4 - 0.5) * 0.12, scaleX: 1.6, scaleY: 1.6 });
  bundle.drawAtlasFrame(ctx, "boss_owl", 1, ox - 82, oy - 84 * flap, 164, 164 * flap, { flipX: true });
  for (const d of [-10, 12]) poly(ctx, "#ffd447", [ox + d - 4, oy + 58], [ox + d + 4, oy + 58], [ox + d + 2, oy + 74], [ox + d - 2, oy + 74]);
  const fade = Math.max(1 - t / 0.6, (t - FLIGHT_SECONDS + 0.7) / 0.7);
  if (fade > 0) {
    ctx.fillStyle = `rgba(16, 14, 28, ${Math.min(1, fade).toFixed(2)})`;
    ctx.fillRect(0, 0, 640, 360);
  }
}
