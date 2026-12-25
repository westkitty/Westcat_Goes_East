/**
 * The painted ledges and walls, laid to any length. A ledge keeps both of its own ends and as much
 * of its middle as it needs; anything longer turns the picture round so no join ever repeats.
 * `y` is always where the paws go.
 */
import { picture, cellSize } from "./sheets.js";
import { STRIPS } from "./strip_data.js";

const made = new Map();
const canvas = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
const parts = (name) => [name.slice(0, -1), Number(name.at(-1))];
export const hasStrip = (name) => Boolean(STRIPS[name] && picture(`ss_platforms_${parts(name)[0]}`));

/** One ledge, `w` long. `end`: how much of each end is kept. `room`: how far it goes below the walking line. */
function lay(name, w, seed, end, over = 0, root = 0, tip = 0) {
  const key = `${name}|${w}|${end}|${over}|${root}|${tip}|${w > 400 ? 0 : seed % 5}`;
  const old = made.get(key);
  if (old) return old;
  const [place, row] = parts(name);
  const id = `ss_platforms_${place}`;
  const img = picture(id);
  const { h } = cellSize(id);
  // An end that slopes away hangs out past the edge. Under the paws it is level.
  const [l, r, , from0, to0] = STRIPS[name];
  const [x0, x1] = [Math.max(l + root, from0 - over - 3), Math.min(r, to0 + over + 3)];
  const c = canvas(w + tip, h);
  const g = c.getContext("2d");
  const long = x1 - x0;
  const e = Math.min(end, Math.floor(w / 2));
  const sy = row * h;
  if (w >= long) {
    // Out to the right, then back the other way, and so on.
    const from = x0 + e;
    const span = long - e * 2;
    g.drawImage(img, x0, sy, e, h, 0, 0, e, h);
    for (let x = e, i = 0; x < w - e; x += span, i++) {
      g.save();
      if (i % 2) {
        g.translate(x * 2 + span, 0);
        g.scale(-1, 1);
      }
      g.drawImage(img, from, sy, span, h, x, 0, span, h);
      g.restore();
    }
    g.clearRect(w - e, 0, e, h);
    g.drawImage(img, x1 - e, sy, e, h, w - e, 0, e, h);
  } else {
    // One run of the middle, a different run for each ledge, between its own two ends.
    const need = w - e * 2;
    const slack = long - e * 2 - need;
    const from = x0 + e + Math.floor(((seed % 5) / 4) * slack);
    g.drawImage(img, x0, sy, e, h, 0, 0, e, h);
    if (need > 0) g.drawImage(img, from, sy, need, h, e, 0, need, h);
    g.drawImage(img, x1 - (w - e - Math.max(0, need)), sy, w - e - Math.max(0, need), h, e + Math.max(0, need), 0, w - e - Math.max(0, need), h);
  }
  // The twigs beyond the last of the level part, drawn in a little so they never look like more to stand on.
  if (tip) g.drawImage(img, x1, sy, r - x1, h, w, 0, tip, h);
  if (made.size > 260) made.delete(made.keys().next().value);
  made.set(key, c);
  return c;
}

/**
 * o.tip: how far the thin end trails on past the walking line. o.root: how much of the left end to leave out, for one that grows out of something. o.flip: the other way round. o.dip(u): how far each part of it gives. o.deep: no more than this below the line.
 * Returns false when the picture is not there, so whatever was drawn before can still be drawn.
 */
export function strip(ctx, name, x, y, w, o = {}) {
  if (!hasStrip(name)) return false;
  const over = o.over ?? 0;
  const c = lay(name, Math.round(w + over * 2), Math.abs(Math.round(o.seed ?? 0)), o.end ?? 26, over, o.root ?? 0, o.tip ?? 0);
  const tip = o.tip ?? 0;
  const top = STRIPS[name][2];
  const h = Math.min(c.height, o.deep ? top + o.deep : c.height);
  const px = Math.round(x - over - (o.flip ? tip : 0));
  const py = Math.round(y - top);
  if (o.dip) {
    const n = Math.max(4, Math.round(c.width / 8));
    for (let i = 0; i < n; i++) {
      const a = Math.round((i / n) * c.width);
      const b = Math.round(((i + 1) / n) * c.width);
      ctx.drawImage(c, a, 0, b - a, h, px + a, py + Math.round(o.dip(Math.min(1, ((i + 0.5) / n) * (c.width / (c.width - tip))))), b - a, h);
    }
  } else if (o.flip) {
    ctx.save();
    ctx.translate(px + c.width, py);
    ctx.scale(-1, 1);
    ctx.drawImage(c, 0, 0, c.width, h, 0, 0, c.width, h);
    ctx.restore();
  } else ctx.drawImage(c, 0, 0, c.width, h, px, py, c.width, h);
  return true;
}

/** The same picture with its two ends melting away: for anything laid over a scene that has no edge of its own. */
export function melted(key, w, h, edge, paint) {
  let c = made.get(key);
  if (c) return c;
  c = canvas(w, h);
  const g = c.getContext("2d");
  paint(g);
  g.globalCompositeOperation = "destination-in";
  const fade = g.createLinearGradient(0, 0, c.width, 0);
  fade.addColorStop(0, "rgba(0,0,0,0)");
  fade.addColorStop(edge / w, "#000");
  fade.addColorStop(1 - edge / w, "#000");
  fade.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = fade;
  g.fillRect(0, 0, c.width, c.height);
  made.set(key, c);
  return c;
}

/** The eight standing pictures, by what they are of. */
export const WALL = { brick: 0, office: 1, cedar: 2, snag: 3, frame: 4, stone: 5, piling: 6, cliff: 7 };
const EDGE = [[5, 71], [5, 71], [7, 70], [9, 68], [2, 68], [4, 70], [6, 68], [3, 69]];

/** A wall or a post of any size. The part off the screen is not drawn. */
export function column(ctx, kind, x, y, w, h, vh = 420) {
  const img = picture("ss_walls");
  if (!img) return false;
  const { w: cw, h: ch } = cellSize("ss_walls");
  const tall = ch - 4;
  const [l, r] = EDGE[WALL[kind]];
  const key = `wall|${kind}|${Math.round(w)}`;
  let c = made.get(key);
  if (!c) {
    c = canvas(w, tall * 2);
    const g = c.getContext("2d");
    const sx = WALL[kind] * cw;
    const half = Math.min(Math.floor(w / 2), 22);
    const side = (dy, turn) => {
      g.save();
      if (turn) {
        g.translate(0, dy * 2 + tall);
        g.scale(1, -1);
      }
      const inner = r - l - half * 2;
      for (let at = half, i = 0; at < w - half; at += inner, i++) {
        g.save();
        if (i % 2) {
          g.translate(at * 2 + inner, 0);
          g.scale(-1, 1);
        }
        g.drawImage(img, sx + l + half, 2, inner, tall, at, dy, inner, tall);
        g.restore();
      }
      g.clearRect(w - half, dy, half, tall);
      g.drawImage(img, sx + l, 2, half, tall, 0, dy, half, tall);
      g.drawImage(img, sx + r - half, 2, half, tall, w - half, dy, half, tall);
      g.restore();
    };
    side(0, false);
    side(tall, true);
    made.set(key, c);
  }
  // It starts from the top of the wall, wherever that is, so it stays put as he climbs.
  const from = Math.max(0, -y - 20);
  const to = Math.min(h, vh + 20 - y);
  for (let dy = Math.floor(from / c.height) * c.height; dy < to; dy += c.height) {
    const a = Math.max(from, dy);
    const b = Math.min(to, dy + c.height);
    if (b > a) ctx.drawImage(c, 0, a - dy, c.width, b - a, Math.round(x), Math.round(y + a), c.width, b - a);
  }
  return true;
}

/** Something solid: a wall with a ledge laid along the top of it. */
export function block(ctx, cap, wall, p, x, y, vh, o = {}) {
  if (!hasStrip(cap) || !picture("ss_walls")) return false;
  const { deep = 30 } = o;
  // A narrow face is one painting. A wide one would only be the same painting over and over, so it is our own rock.
  if (p.h > deep) {
    if (o.rock && p.w > 74) o.rock();
    else column(ctx, wall, x, y + 10, p.w, p.h - 10, vh);
  }
  return strip(ctx, cap, x, y, p.w, { over: 3, seed: p.x, deep: p.h > deep ? undefined : p.h + 8, ...o });
}
// The sheets: ss_platforms_cedar ss_platforms_mountain ss_platforms_shore
