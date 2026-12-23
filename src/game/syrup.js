/**
 * How syrup moves: slowly, all in one piece, and never from one picture straight to another.
 * Only drawing. What it does to him is decided in boss_brains.js and showstoppers.js.
 */
import { cellsOf, picture } from "./sheets.js";

export const clamp01 = (v) => Math.max(0, Math.min(1, v));
export const ease = (u) => { const v = clamp01(u); return v * v * (3 - 2 * v); };
/** Quick at first and then slower and slower, as anything thick does. */
export const ooze = (age, seconds) => 1 - Math.exp((-3.2 * Math.max(0, age)) / seconds);

/* Two pictures of a wave, melted into each other: `u` of the way from cell a to cell b. */
let pan = null;
export function melted(id, a, b, u, reach = null) {
  const img = picture(id);
  const info = cellsOf(id);
  if (!img || !info) return null;
  const { cellWidth: w, cellHeight: h, columns } = info;
  pan ||= document.createElement("canvas");
  if (pan.width !== w || pan.height !== h) Object.assign(pan, { width: w, height: h });
  const g = pan.getContext("2d");
  g.clearRect(0, 0, w, h);
  g.globalCompositeOperation = "lighter"; // the two shares add up to one whole picture
  // Both are pulled to the same height on the way, so the top of it rises and never doubles.
  const tall = reach ? reach[a] + (reach[b] - reach[a]) * u : 1;
  for (const [cell, much] of [[a, 1 - u], [b, u]]) {
    if (much <= 0) continue;
    const k = reach ? tall / reach[cell] : 1;
    g.globalAlpha = much;
    g.drawImage(img, (cell % columns) * w, Math.floor(cell / columns) * h, w, h, 0, h - h * k, w, h * k);
  }
  return pan;
}

/** Draws that, feet at x, y, not rounded to whole pixels: it is moving. */
export function drawMelted(ctx, id, a, b, u, x, y, { scaleX = 1, scaleY = 1, rotation = 0, alpha = 1, air = false, reach = null } = {}) {
  const pic = alpha > 0 && melted(id, a, b, clamp01(u), reach);
  if (!pic) return;
  ctx.save();
  ctx.globalAlpha *= clamp01(alpha);
  ctx.translate(x, y);
  if (rotation) {
    const mid = air ? -pic.height / 2 : 0;
    ctx.translate(0, mid);
    ctx.rotate(rotation);
    ctx.translate(0, -mid);
  }
  ctx.scale(scaleX, scaleY);
  ctx.drawImage(pic, -Math.round(pic.width / 2), 1 - pic.height);
  ctx.restore();
}

/** How tall the wave stands in each of its four pictures. */
export const WAVE = [79, 92, 102, 110];
/** It swells and sinks back the way it came: [from, to, how far]. Never from the tallest straight to the smallest. */
export function swell(t, seconds = 1.5) {
  const at = (1 - Math.cos((t / seconds) * Math.PI * 2)) * 1.5; // 0 to 3 and back
  const a = Math.min(2, Math.floor(at));
  return [a, a + 1, at - a];
}

/** A drip with a round end. Its length is not rounded off, so it creeps instead of ticking. */
export function drip(ctx, x, y, w, long, dark, body, light) {
  if (long < 0.5) return;
  const left = Math.round(x - w / 2);
  const bulb = Math.min(w + 2, long);
  if (dark) {
    ctx.fillStyle = dark;
    ctx.fillRect(left - 1, y, w + 2, long + 1);
    ctx.fillRect(left - 2, y + long - bulb + 1, w + 4, bulb - 1);
  }
  ctx.fillStyle = body;
  ctx.fillRect(left, y, w, long);
  if (w > 2) ctx.fillRect(left - 1, y + long - bulb + 1, w + 2, bulb - 2);
  if (!light || long < 7) return;
  ctx.fillStyle = light;
  ctx.fillRect(left + 1, y + 1, Math.max(1, Math.floor(w / 4)), long - 5);
}

/** A number that follows another one and takes `seconds` about it. Kept on whatever is being drawn. */
export function follow(on, name, to, dt, seconds) {
  const now = on[name] ?? to;
  return (on[name] = now + (to - now) * (1 - Math.exp((-3 * dt) / seconds)));
}
