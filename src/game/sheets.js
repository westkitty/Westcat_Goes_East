/**
 * Plays the December sheets. Every cell stands on the same line: `x, y` is where the feet go,
 * in the middle. The pictures are already at game size, one art pixel per screen pixel.
 */
import { edgeOf, hourNow, lightNow, shapeOf } from "./light.js";

let images = {};
let meta = {};
let dye = () => null;
export function loadSheets(imgs, info, inkedCoat = () => null) {
  images = imgs;
  meta = info;
  dye = inkedCoat;
}
const dyed = new Map();
/** Smudge in the coat he has chosen: dyed once, the first time it is wanted. */
function inCoat(id, skin) {
  if (!skin) return images[id];
  const key = `${id}|${skin}`;
  if (!dyed.has(key)) dyed.set(key, dye(images[id].painted || images[id], skin) || images[id]);
  return dyed.get(key);
}
export const sheetReady = (id) => Boolean(images[id]);
export const picture = (id) => images[id] || null;
export const cellsOf = (id) => meta[id] || null;
export const cellSize = (id) => ({ w: meta[id]?.cellWidth || 0, h: meta[id]?.cellHeight || 0 });

/** Turns seconds into a cell: a looping run of cells, or one that stops on its last. */
export const loopCell = (from, count, fps, t) => from + (Math.floor(Math.max(0, t) * fps) % count);
export const onceCell = (from, count, fps, t) => from + Math.min(count - 1, Math.floor(Math.max(0, t) * fps));

/** Anybody alive. They stand in the same light as he does, so nobody looks cut out and stuck on. */
const LIVING = /^ss_(coworker_[1-4](_feel)?|coworkers_together|street_people|raincoats|shopkeepers|mw_crowd_[ab]|pier_crowd|dancers|band|pets|forest_animals|shore_animals|small_animals|crow|gull|heron|duckling|otter_(moves|attacks|after)|squirrel_(moves|attacks|after)|owl_(ground|flight|attacks|carry|story)|smudge_(carried|life)|andrew_\d|bryan_\d|bigfoot_\w+|squirtle_\d|totodile_\d)$/;
export const isLiving = (id) => LIVING.test(id);
/** The colour of the hour over them, and a thin bright edge on the side the light is. */
function relight(ctx, img, flipped, blit, blue) {
  const now = blue ? null : hourNow(); // the Owl is the blue one, whatever time it is
  const full = ctx.globalAlpha;
  if (now) {
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = full * now.much;
    blit(shapeOf(img, now.rgb));
    ctx.globalCompositeOperation = "source-over";
  }
  const edge = edgeOf(img, flipped);
  if (edge) {
    ctx.globalAlpha = full * lightNow().much * 0.8;
    blit(edge);
  }
  ctx.globalAlpha = full;
}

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
  const img = images[id] && (o.flat ? flat(id, o.flat) : inCoat(id, o.skin));
  if (!img || !info) return false;
  const { cellWidth: w, cellHeight: h, columns } = info;
  const sx = (cell % columns) * w;
  const sy = Math.floor(cell / columns) * h;
  const kx = (o.flip ? -1 : 1) * (o.scaleX ?? 1) * (o.scale ?? 1);
  const ky = (o.scaleY ?? 1) * (o.scale ?? 1);
  const lit = lightNow() && !o.flat && !o.flash && o.alpha === undefined && LIVING.test(id);
  if (kx === 1 && ky === 1 && !o.rotation && o.alpha === undefined) {
    const blit = (from) => ctx.drawImage(from, sx, sy, w, h, Math.round(x - w / 2), Math.round(y - h + 1), w, h);
    blit(img);
    if (lit) relight(ctx, img, false, blit, id.startsWith("ss_owl"));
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
  if (lit) relight(ctx, img, kx < 0, (from) => ctx.drawImage(from, sx, sy, w, h, -Math.round(w / 2), 1 - h, w, h), id.startsWith("ss_owl"));
  if (o.flash) {
    ctx.globalAlpha *= 0.75;
    ctx.drawImage(flat(id, "#ffffff"), sx, sy, w, h, -Math.round(w / 2), 1 - h, w, h);
  }
  ctx.restore();
  return true;
}
