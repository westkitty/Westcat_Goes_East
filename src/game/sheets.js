/**
 * Plays the December sheets. Every cell stands on the same line: `x, y` is where the feet go,
 * in the middle. The pictures are already at game size, one art pixel per screen pixel.
 */
let images = {};
let meta = {};
export function loadSheets(imgs, info) {
  images = imgs;
  meta = info;
}
export const sheetReady = (id) => Boolean(images[id]);
export const picture = (id) => images[id] || null;
export const cellsOf = (id) => meta[id] || null;
export const cellSize = (id) => ({ w: meta[id]?.cellWidth || 0, h: meta[id]?.cellHeight || 0 });

/** Turns seconds into a cell: a looping run of cells, or one that stops on its last. */
export const loopCell = (from, count, fps, t) => from + (Math.floor(Math.max(0, t) * fps) % count);
export const onceCell = (from, count, fps, t) => from + Math.min(count - 1, Math.floor(Math.max(0, t) * fps));

const tinted = new Map();
/** The same sheet in one flat colour: for shadows and for the blink when something is hit. */
function flat(id, colour) {
  const key = `${id}|${colour}`;
  if (tinted.has(key)) return tinted.get(key);
  const img = images[id];
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = colour;
  g.fillRect(0, 0, c.width, c.height);
  tinted.set(key, c);
  return c;
}

export function drawSheet(ctx, id, cell, x, y, o = {}) {
  const info = meta[id];
  const img = images[id] && (o.flat ? flat(id, o.flat) : images[id]);
  if (!img || !info) return false;
  const { cellWidth: w, cellHeight: h, columns } = info;
  const sx = (cell % columns) * w;
  const sy = Math.floor(cell / columns) * h;
  const kx = (o.flip ? -1 : 1) * (o.scaleX ?? 1) * (o.scale ?? 1);
  const ky = (o.scaleY ?? 1) * (o.scale ?? 1);
  if (kx === 1 && ky === 1 && !o.rotation && o.alpha === undefined) {
    ctx.drawImage(img, sx, sy, w, h, Math.round(x - w / 2), Math.round(y - h + 1), w, h);
    return true;
  }
  ctx.save();
  if (o.alpha !== undefined) ctx.globalAlpha *= Math.max(0, Math.min(1, o.alpha));
  ctx.translate(Math.round(x), Math.round(y));
  // Things in the air turn about their middle; things on the ground turn about their feet.
  if (o.rotation) {
    const mid = o.air ? -h / 2 : 0;
    ctx.translate(0, mid);
    ctx.rotate(o.rotation);
    ctx.translate(0, -mid);
  }
  ctx.scale(kx, ky);
  ctx.drawImage(img, sx, sy, w, h, -Math.round(w / 2), 1 - h, w, h);
  if (o.flash) {
    ctx.globalAlpha *= 0.75;
    ctx.drawImage(flat(id, "#ffffff"), sx, sy, w, h, -Math.round(w / 2), 1 - h, w, h);
  }
  ctx.restore();
  return true;
}
