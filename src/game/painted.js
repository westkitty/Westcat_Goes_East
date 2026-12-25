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

const seenColumns = new Map();
/** What each upright line of a ledge is like: where it starts and stops, and its colour. For finding where two pieces will join unseen. */
function columns(id, img, sy, h, walk) {
  const key = `${id}|${sy}`;
  if (seenColumns.has(key)) return seenColumns.get(key);
  let out = null;
  try {
    const c = canvas(img.width, h);
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, sy, img.width, h, 0, 0, img.width, h);
    const { data } = g.getImageData(0, 0, img.width, h);
    out = Array.from({ length: img.width }, (_, x) => {
      const col = { top: h, foot: 0, r: 0, g: 0, b: 0, n: 0, deep: 0 };
      for (let y = 0; y < h; y++) {
        const i = (y * img.width + x) * 4;
        if (data[i + 3] < 128) continue;
        col.top = Math.min(col.top, y);
        col.foot = y;
        col.r += data[i];
        col.g += data[i + 1];
        col.b += data[i + 2];
        col.n += 1;
      }
      for (const k of ["r", "g", "b"]) col[k] /= col.n || 1;
      // How thick the wood itself is, twigs left out: from the walking line down to the first gap.
      while (walk + 2 + col.deep < h && data[((walk + 2 + col.deep) * img.width + x) * 4 + 3] >= 128) col.deep += 1;
      return col;
    });
    c.width = c.height = 0;
  } catch { /* no pixels to be had: it joins in the middle, as it used to */ }
  seenColumns.set(key, out);
  return out;
}
/** How badly two lines would sit side by side. A step in the outline shows far more than a change of colour. */
function differ(looks, a, b) {
  const [p, q] = [looks?.[a], looks?.[b]];
  if (!p || !q) return 0;
  return (Math.abs(p.top - q.top) + Math.abs(p.foot - q.foot)) * 6 + Math.abs(p.deep - q.deep) * 14 + Math.abs(p.r - q.r) + Math.abs(p.g - q.g) + Math.abs(p.b - q.b) + Math.abs(p.n - q.n) * 3;
}
/** The best place between two limits. `pick` takes the second or third best instead, if it is nearly as good, so ledges differ. */
function best(from, to, cost, pick) {
  if (to <= from) return from;
  const all = [];
  for (let k = from; k <= to; k++) all.push([cost(k), k]);
  all.sort((a, b) => a[0] - b[0] || Math.abs(a[1] - (from + to) / 2) - Math.abs(b[1] - (from + to) / 2));
  const far = [];
  for (const o of all) if (o[0] <= all[0][0] + 12 && far.every((q) => Math.abs(q[1] - o[1]) > 12)) far.push(o);
  return far[pick % far.length][1];
}
/** Past a join, each line is made as thick as the wood before it, and eases back to its own thickness: a taper and not a step. */
function taper(g, img, sy, h, at, w, walk, before, looks, source) {
  if (!before?.deep) return;
  const over = Math.min(64, w - at);
  for (let i = 0; i < over; i++) {
    const own = looks[source(at + i)]?.deep;
    if (!own || own < 4) continue;
    const u = i / over;
    const k = 1 + (before.deep / own - 1) * (1 - u * u * (3 - 2 * u));
    if (Math.abs(k - 1) < 0.04) continue;
    const from = walk + 2;
    g.clearRect(at + i, from, 1, h - from);
    g.drawImage(img, source(at + i), sy + from, 1, Math.min(h - from, (h - from) / k), at + i, from, 1, Math.min(h - from, (h - from) * k));
  }
}

/** The wood before a join carries on over the wood after it, fainter and fainter, so there is no line down it. */
function melt(g, img, sy, h, at, w, source) {
  const over = Math.min(28, w - at - 2);
  g.save();
  g.globalCompositeOperation = "source-atop";
  for (let i = 0; i < over; i++) {
    const from = source(at + i);
    if (from < 0 || from >= img.width) break;
    g.globalAlpha = Math.round((1 - i / over) * 8) / 8;
    g.drawImage(img, from, sy, 1, h, at + i, 0, 1, h);
  }
  g.restore();
}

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
  const [l, r, walk, from0, to0] = STRIPS[name];
  const [x0, x1] = [Math.max(l + root, from0 - over - 3), Math.min(r, to0 + over + 3)];
  const c = canvas(w + tip, h);
  const g = c.getContext("2d");
  const long = x1 - x0;
  const e = Math.min(end, Math.floor(w / 2));
  const sy = row * h;
  // Drawers and binders are the same all along, and a cut in the middle of one shows. Those keep to their own spacing.
  const looks = place === "office" ? null : columns(id, img, sy, h, walk);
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
    // The far end joins on wherever the two of them agree best.
    const at = (x) => {
      const i = Math.floor((x - e) / span);
      const k = (x - e) - i * span;
      return i % 2 ? from + span - 1 - k : from + k;
    };
    const keep = !looks ? e : best(e, Math.min(e + 60, Math.floor(w / 2)), (k) => differ(looks, at(w - k), x1 - k), 0);
    g.clearRect(w - keep, 0, keep, h);
    g.drawImage(img, x1 - keep, sy, keep, h, w - keep, 0, keep, h);
    if (looks) {
      taper(g, img, sy, h, w - keep, w, walk, looks[at(w - keep - 1)], looks, (x) => x1 - w + x);
      melt(g, img, sy, h, w - keep, w, at);
    }
  } else {
    // Its own two ends, and one join between them, where the thickness and the colour are nearest the same on both sides.
    if (!looks) {
      const need = w - e * 2;
      const from = x0 + e + Math.floor(((seed % 5) / 4) * (long - e * 2 - need));
      const last = w - e - Math.max(0, need);
      g.drawImage(img, x0, sy, e, h, 0, 0, e, h);
      if (need > 0) g.drawImage(img, from, sy, need, h, e, 0, need, h);
      g.drawImage(img, x1 - last, sy, last, h, w - last, 0, last, h);
    }
    const cut = !looks ? w : best(e, w - e, (k) => differ(looks, x0 + k, x1 - w + k), seed % 5);
    if (looks) {
      g.drawImage(img, x0, sy, cut, h, 0, 0, cut, h);
      g.drawImage(img, x1 - w + cut, sy, w - cut, h, cut, 0, w - cut, h);
      taper(g, img, sy, h, cut, w, walk, looks[x0 + cut - 1], looks, (x) => x1 - w + x);
      melt(g, img, sy, h, cut, w, (x) => x0 + x);
    }
  }
  // The twigs beyond the last of the level part, drawn in a little so they never look like more to stand on.
  if (tip) g.drawImage(img, x1, sy, r - x1, h, w, 0, tip, h);
  if (root) {
    // Near the tree it is the colour of the tree.
    g.globalCompositeOperation = "source-atop";
    const near = g.createLinearGradient(0, 0, Math.min(96, w * 0.7), 0);
    for (const [u, a] of [[0, 0.62], [0.35, 0.44], [1, 0]]) near.addColorStop(u, `rgba(62, 44, 32, ${a})`);
    g.fillStyle = near;
    g.fillRect(0, 0, c.width, h);
    g.globalCompositeOperation = "source-over";
  }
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

/** How thick a ledge is where it comes out of whatever it grows from. */
export function thickness(name, root = 0) {
  const [place, row] = parts(name);
  const id = `ss_platforms_${place}`;
  if (!hasStrip(name)) return 24;
  const { h } = cellSize(id);
  const [l, , walk, from0] = STRIPS[name];
  return (columns(id, picture(id), row * h, h, walk)?.[Math.max(l + root, from0 - 7) + 2]?.deep || 22) + 2;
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
