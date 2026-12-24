/**
 * Logs that look like logs: round, barked, and sawn across at the end. The pile is made of the
 * painted ones. A rolling one is our own bark wrapped round a cylinder a row at a time, with a
 * strip peeled off it in a spiral, so anybody can see which way it is turning.
 */
import { column } from "./painted.js";
import { picture } from "./sheets.js";

const INK = "#1c1626";
const ROUND = 50; // rows of bark that go once round
let grain = null;
function barkOf(img) {
  if (grain) return grain;
  // Laid on its side, twice over, so any stretch and any turn of it can be taken in one go.
  const c = Object.assign(document.createElement("canvas"), { width: img.height * 2, height: ROUND * 2 });
  const g = c.getContext("2d");
  for (const x of [0, img.height]) for (const y of [0, ROUND]) {
    g.save();
    g.beginPath();
    g.rect(x, y, img.height, ROUND);
    g.clip();
    g.translate(x, y + ROUND + 5);
    g.rotate(-Math.PI / 2);
    g.drawImage(img, 0, 0);
    g.restore();
  }
  return (grain = c);
}
const wrap = (v, m) => ((v % m) + m) % m;

/** `y` is the walking line. `spin` is how far it has turned, in pixels along the top. */
export function drawRoller(ctx, x, y, w, h, spin, seed = 0) {
  const img = picture("spark_cedar_bark");
  if (!img) return false;
  const bark = barkOf(img);
  const from = Math.abs(Math.round(seed)) % img.height;
  const face = 7;
  for (let r = 0; r < h; r++) {
    const u = ((r + 0.5) / h) * 2 - 1;
    const turn = Math.asin(u) / Math.PI; // -0.5 at the top, 0.5 underneath
    const bulge = Math.round(face * Math.sqrt(1 - u * u));
    const [l, right] = [x + face - bulge, x + w - face + bulge];
    ctx.fillStyle = INK;
    ctx.fillRect(l - 1, y + r, right - l + 2, 1);
    ctx.drawImage(bark, from, Math.floor(wrap(turn * ROUND + spin * 0.6, ROUND)), Math.min(right - l - 1, img.height), 1, l, y + r, right - l - 1, 1);
    // The peeled strip, going round and round it.
    for (let k = wrap(spin + turn * 40, 46) - 46; k < w; k += 46) {
      const a = Math.max(l + bulge, x + k);
      const b = Math.min(right - 2, x + k + 13);
      if (b - a < 2) continue;
      ctx.fillStyle = "#6e4527";
      ctx.fillRect(Math.round(a) - 1, y + r, Math.round(b - a) + 2, 1);
      ctx.fillStyle = (r + Math.round(k)) % 5 ? "#dcae76" : "#c18f58";
      ctx.fillRect(Math.round(a), y + r, Math.round(b - a), 1);
    }
    // Light from above, and none from below
    const shade = u < -0.55 ? `rgba(255, 226, 170, ${(0.3 * (-u - 0.2)).toFixed(2)})` : u > 0 ? `rgba(16, 9, 22, ${(u * 0.62).toFixed(2)})` : null;
    if (shade) {
      ctx.fillStyle = shade;
      ctx.fillRect(l, y + r, right - l, 1);
    }
  }
  ctx.fillStyle = INK;
  ctx.fillRect(x + face, y - 1, w - face * 2, 1);
  ctx.fillRect(x + face, y + h, w - face * 2, 1);
  // The sawn end, rings and all, and the crack in it that goes round
  const a = (spin / h) * 2;
  for (let r = 0; r < h; r++) {
    const v = ((r + 0.5) / h) * 2 - 1;
    const half = Math.round(face * Math.sqrt(1 - v * v));
    for (let i = -half; i <= half; i++) {
      const d = Math.hypot(i / face, v);
      const crack = d > 0.15 && Math.abs(Math.atan2(Math.sin(Math.atan2(v, i / face) - a), Math.cos(Math.atan2(v, i / face) - a))) < 0.16;
      ctx.fillStyle = d > 0.86 ? "#6e4527" : crack ? "#7d5434" : Math.floor(d * 7) % 2 ? "#d3a26a" : "#efcf9c";
      ctx.fillRect(x + face + i, y + r, 1, 1);
    }
  }
  return true;
}

/** Two ropes up to a wire across the river: how a log gets to be up there at all. `wire`: { y, x0, x1 } in the world. */
export function drawHung(ctx, p, x, y) {
  const { wire } = p;
  const at = (wx) => Math.round(x + wx - p.x);
  const top = y + wire.y - p.y;
  const line = (x0, y0, x1, y1, color, size) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  };
  for (const wx of [wire.x0, wire.x1]) column(ctx, "piling", at(wx) - 6, top - 14, 12, y + 304 - p.y - top + 16);
  for (const [color, size] of [[INK, 4], ["#b98f5c", 2]]) {
    line(at(wire.x0), top - 8, x + p.w / 2, top, color, size);
    line(x + p.w / 2, top, at(wire.x1), top - 8, color, size);
    for (const k of [12, p.w - 12]) line(x + k, y + 8, x + p.w / 2 + (k > p.w / 2 ? 7 : -7), top + 4, color, size);
  }
  ctx.fillStyle = INK;
  ctx.fillRect(Math.round(x + p.w / 2) - 9, Math.round(top) - 5, 18, 11);
  ctx.fillStyle = "#8d98a3";
  ctx.fillRect(Math.round(x + p.w / 2) - 7, Math.round(top) - 3, 14, 7);
  ctx.fillStyle = INK;
  ctx.fillRect(Math.round(x + p.w / 2) - 4, Math.round(top) - 1, 3, 3);
  ctx.fillRect(Math.round(x + p.w / 2) + 2, Math.round(top) - 1, 3, 3);
}
