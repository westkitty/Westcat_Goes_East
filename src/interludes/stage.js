/** Things all three Meanwhile parts are drawn with. */
import { drawSheet, picture, cellSize } from "../game/sheets.js";
import { drawCast } from "../game/cast.js";
import { drawBark } from "../game/bark.js";
import { recolour } from "../engine/tint.js";
import { named } from "../game/lettering.js";

export const INK = "#1c1626";
export const VW = 640;
export const VH = 360;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = (u) => u * u * (3 - 2 * u);
export const hash = (n) => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v);
};
export const box = (ctx, color, x, y, w, h) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};

/** A painting that goes on for ever: every other copy is turned round, so there is never a seam. */
export function plate(ctx, id, along, o = {}) {
  const img = picture(id);
  if (!img) return box(ctx, o.under || "#24303a", 0, 0, VW, VH);
  const h = o.h || VH;
  const w = Math.round((img.width / img.height) * h);
  const at = Math.round(along);
  const first = Math.floor(at / w);
  ctx.save();
  if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  for (let i = first; i * w - at < VW; i++) {
    const x = i * w - at;
    if (i % 2 === 0) ctx.drawImage(img, x, o.y || 0, w, h);
    else {
      ctx.save();
      ctx.translate(x + w, o.y || 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, w, h);
      ctx.restore();
    }
  }
  // A tree standing where one copy meets the next, so nobody sees the picture looking at itself.
  if (o.bark) for (let i = first; i * w - at < VW + 90; i++) {
    const wide = i % 2 ? 92 : 118;
    drawBark(ctx, { spark_cedar_bark: o.bark }, i * w - at - wide / 2, wide, 0, VH, 0, o.shade ?? 0.42);
  }
  if (o.dim) box(ctx, o.dim, 0, 0, VW, VH);
  ctx.restore();
}

const baked = new Map();
const once = (key, make) => {
  if (!baked.has(key)) baked.set(key, make());
  return baked.get(key);
};
/** A sheet in another light, made once. */
export function shaded(id, how) {
  return once(`${id}|${how}`, () => recolour(picture(id), how));
}
/** Draws one cell of a re-lit sheet, feet at x, y. */
export function cellOf(ctx, img, id, cell, x, y, o = {}) {
  const { w, h } = cellSize(id);
  const cols = Math.round(img.width / w);
  ctx.save();
  if (o.alpha !== undefined) ctx.globalAlpha *= clamp(o.alpha);
  ctx.translate(Math.round(x), Math.round(y));
  if (o.rotation) ctx.rotate(o.rotation);
  ctx.scale((o.flip ? -1 : 1) * (o.scale || 1), o.scale || 1);
  ctx.drawImage(img, (cell % cols) * w, Math.floor(cell / cols) * h, w, h, -Math.round(w / 2), 1 - h, w, h);
  ctx.restore();
}

/** A log of any length: its own two ends, and as much of its middle as it takes. y is its top. */
export function drawLog(ctx, look, x, y, len, o = {}) {
  const img = picture("ss_mw_logs");
  if (!img) return box(ctx, "#8a5a3a", x, y, len, 20);
  const { w, h } = cellSize("ss_mw_logs");
  const part = once(`log|${look}`, () => {
    // Trim the cell to the wood.
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, look * w, 0, w, h, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data;
    let [x0, y0, x1, y1] = [w, h, 0, 0];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 120) {
      x0 = Math.min(x0, i);
      x1 = Math.max(x1, i);
      y0 = Math.min(y0, j);
      y1 = Math.max(y1, j);
    }
    return { c, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  });
  const end = Math.min(16, Math.floor(part.w / 3));
  const mid = part.w - end * 2;
  const top = look === 1 ? 4 : 1; // moss stands up a little above the wood
  ctx.save();
  if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  ctx.translate(Math.round(x), Math.round(y));
  if (o.turn) ctx.rotate(o.turn);
  const dy = -top;
  for (let at = end; at < len - end; at += mid) {
    const n = Math.min(mid, len - end - at);
    ctx.drawImage(part.c, part.x + end, part.y, n, part.h, at, dy, n, part.h);
  }
  ctx.drawImage(part.c, part.x, part.y, end, part.h, 0, dy, end, part.h);
  ctx.drawImage(part.c, part.x + part.w - end, part.y, end, part.h, len - end, dy, end, part.h);
  ctx.restore();
  return part.h - top;
}

/** Ground with grass on it, following whatever height it is given. */
export function drawEarth(ctx, strips, x0, x1, cam, heightAt, light) {
  const from = Math.max(x0, Math.floor(cam.x / 4) * 4 - 4);
  const to = Math.min(x1, cam.x + VW + 4);
  if (to <= from || !strips) return;
  const img = once(`earth|${light}`, () => recolour(strips, light));
  const flat = heightAt(from) === heightAt(to - 1);
  const step = flat ? 256 : 4;
  for (let x = from; x < to;) {
    const u = ((Math.floor(x) % 256) + 256) % 256;
    const n = Math.min(step, 256 - u, to - x);
    const y = Math.round(heightAt(x) - cam.y);
    const sx = Math.round(x - cam.x);
    for (let d = 22; y + d < VH; d += 31) ctx.drawImage(img, u, 33, n, 31, sx, y + d, n, 31);
    ctx.drawImage(img, u, 0, n, 32, sx, y - 9, n, 32);
    x += n;
  }
  const top = Math.min(heightAt(from), heightAt(to - 1)) - cam.y;
  if (flat) {
    const g = ctx.createLinearGradient(0, top + 16, 0, top + 130);
    g.addColorStop(0, "rgba(14, 10, 22, 0)");
    g.addColorStop(1, "rgba(14, 10, 22, 0.72)");
    ctx.fillStyle = g;
    ctx.fillRect(Math.round(from - cam.x), top + 16, Math.round(to - from), VH);
  }
  for (const [e, w] of [[x0, 3], [x1 - 3, 3]]) if (e >= from && e < to) box(ctx, "rgba(12, 10, 20, 0.65)", e - cam.x, heightAt(Math.min(x1 - 1, Math.max(x0, e))) - cam.y + 2, w, VH);
}

export function glow(ctx, x, y, r, colour, alpha = 1) {
  const g = ctx.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}
export function drawLantern(ctx, x, y, lit, t) {
  box(ctx, INK, x - 2, y - 40, 5, 40);
  box(ctx, "#7a5636", x - 1, y - 39, 3, 39);
  box(ctx, INK, x - 7, y - 54, 15, 16);
  box(ctx, lit ? "#ffd98a" : "#5d6470", x - 5, y - 52, 11, 12);
  box(ctx, lit ? "#fff6d8" : "#7b8390", x - 2, y - 50, 5, 7);
  box(ctx, INK, x - 9, y - 56, 19, 3);
  if (lit) glow(ctx, x, y - 46, 54, "rgba(255, 190, 90, 0.5)", 0.8 + Math.sin(t * 5) * 0.08);
}

/** What somebody is thinking of, in a small cloud over their head. */
export function thought(ctx, x, y, draw) {
  x = Math.round(clamp(x, 26, VW - 26));
  y = Math.round(Math.max(92, y));
  box(ctx, INK, x - 20, y - 31, 40, 30);
  box(ctx, INK, x - 22, y - 28, 44, 24);
  box(ctx, "#fbf3df", x - 18, y - 29, 36, 26);
  box(ctx, "#fbf3df", x - 20, y - 26, 40, 20);
  box(ctx, INK, x - 4, y - 2, 8, 6);
  box(ctx, "#fbf3df", x - 3, y - 3, 6, 5);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 18, y - 28, 36, 24);
  ctx.clip();
  draw(x, y - 16);
  ctx.restore();
}
/** Somebody who isn't on the screen, at the edge nearest to them. */
export function portrait(ctx, who, clip, t, side, y, mark) {
  const x = side < 0 ? 28 : VW - 28;
  y = clamp(y, 110, VH - 40);
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, 21, 0, 7);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, 19, 0, 7);
  ctx.fillStyle = "#e8d9b0";
  ctx.fill();
  ctx.clip();
  drawCast(ctx, who, clip, t, x - 6, y + 26, { flip: side > 0 });
  ctx.restore();
  const bx = x + (side < 0 ? 19 : -19);
  box(ctx, INK, bx - 7, y + 7, 14, 14);
  box(ctx, mark === "stop" ? "#e2574c" : mark === "need" ? "#ffd447" : "#6fc38a", bx - 6, y + 8, 12, 12);
  if (mark === "stop") box(ctx, "#fff", bx - 3, y + 11, 6, 6);
  else if (mark === "need") {
    box(ctx, INK, bx - 1, y + 10, 3, 5);
    box(ctx, INK, bx - 1, y + 16, 3, 2);
  } else for (let i = 0; i < 4; i++) box(ctx, "#fff", bx - 3 + i * 2, y + 10 + i, 2, 8 - i * 2);
}

/* ---------- Dust, leaves, drops ---------- */
export function burst(list, x, y, n, colours, o = {}) {
  for (let i = 0; i < n && list.length < 220; i++) {
    const a = (i / n) * Math.PI * 2 + hash(i + x);
    const v = (o.speed || 70) * (0.35 + hash(i * 3 + y) * 0.8);
    list.push({ x, y, vx: Math.cos(a) * v + (o.vx || 0), vy: Math.sin(a) * v * (o.flat || 1) + (o.vy || 0), g: o.g ?? 220, life: (o.life || 0.6) * (0.6 + hash(i * 7) * 0.6), size: 1 + Math.floor(hash(i * 11) * (o.size || 3)), c: colours[i % colours.length] });
  }
}
export function stepBits(list, dt) {
  for (const b of list) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vy += b.g * dt;
    b.life -= dt;
  }
  for (let i = list.length - 1; i >= 0; i--) if (list[i].life <= 0) list.splice(i, 1);
}
export function drawBits(ctx, list, cam) {
  for (const b of list) {
    ctx.globalAlpha = clamp(b.life * 3);
    box(ctx, b.c, b.x - cam.x, b.y - cam.y, b.size, b.size);
  }
  ctx.globalAlpha = 1;
}

/** "Meanwhile", in the game's own letters, over the opening. */
export function drawTitle(ctx, t, word, under, wide) {
  const a = clamp(t / 0.5) * clamp((3.4 - t) / 0.6);
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(0, 118, 0, 246);
  g.addColorStop(0, "rgba(16, 12, 26, 0)");
  g.addColorStop(0.3, "rgba(16, 12, 26, 0.72)");
  g.addColorStop(0.7, "rgba(16, 12, 26, 0.72)");
  g.addColorStop(1, "rgba(16, 12, 26, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 118, VW, 128);
  ctx.textAlign = "center";
  ctx.font = named(36);
  ctx.fillStyle = INK;
  ctx.fillText(word, VW / 2 + 2, 188);
  ctx.fillStyle = "#fbf3df";
  ctx.fillText(word, VW / 2, 186);
  ctx.font = named(18);
  ctx.fillStyle = "#e8c37a";
  ctx.fillText(under, VW / 2, 210);
  ctx.restore();
  if (wide) box(ctx, "#0c0a14", 0, 0, 0, 0);
}
export function curtain(ctx, a) {
  if (a > 0) box(ctx, `rgba(12, 10, 20, ${clamp(a).toFixed(3)})`, 0, 0, VW, VH);
}
export { drawSheet, picture, drawCast };
