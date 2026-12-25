/**
 * The family as they are on their own model sheets. Ember and Timbit were painted right.
 *
 * Smudge: cream, warm grey points, sky blue eyes, pink ears.
 * The sheets he is played from were painted as a brown Siamese. Every pixel stays where it was put,
 * as light or as dark next to its neighbours as it was painted; only the colour of it is put right.
 */
export const MODEL = { cream: [237, 229, 211], grey: [139, 130, 124], blue: [132, 205, 245], pink: [198, 149, 149] };

/** How light it was painted, and what that is on him: outline, points, the soft edge between, coat. */
const COAT = [
  [0, [16, 14, 20]], [28, [34, 31, 37]], [44, [62, 57, 60]], [62, [96, 90, 88]], [88, [131, 123, 118]],
  [118, [157, 147, 141]], [150, [184, 172, 162]], [185, [212, 201, 186]], [222, [239, 231, 214]], [255, [253, 249, 240]],
];
const light = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
const onCoat = (l) => {
  const i = Math.max(1, COAT.findIndex(([at]) => at >= l));
  const [[a, from], [b, to]] = [COAT[i - 1], COAT[i]];
  return from.map((c, k) => c + ((to[k] - c) * (l - a)) / (b - a));
};
const shade = (c, l) => {
  const k = l / light(...c);
  return k < 1 ? c.map((v) => v * k) : c.map((v) => v + (255 - v) * Math.min(1, (k - 1) * 1.6));
};

export function trueColour(r, g, b) {
  const l = light(r, g, b);
  if (g - b > 28 && r - b > 85) return [r, g, b]; // syrup, or whatever else he has got into
  if (l > 45 && (b - r > 12 || g - r > 14)) return shade(MODEL.blue, Math.min(255, l * 1.22)).map(Math.round); // eyes, and water
  if ((r - g > 36 && l > 88) || (r - g > 55 && l > 40)) return shade(MODEL.pink, l * 1.05).map(Math.round); // ears, nose, tongue
  return onCoat(l).map(Math.round);
}

/** A copy of a picture with something done to its pixels. */
function redone(img, work) {
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const px = g.getImageData(0, 0, c.width, c.height);
  work(px.data, c.width, c.height);
  g.putImageData(px, 0, 0);
  return c;
}

export function smudge(d) {
  const known = new Map();
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const key = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
    let to = known.get(key);
    if (!to) known.set(key, (to = trueColour(d[i], d[i + 1], d[i + 2])));
    d.set(to, i);
  }
  return d;
}
export const trueColours = (img) => redone(img, smudge);

/* ---------- Dexter: a plain black coat, not a blue one, and a black tail with a cream fringe and tip ---------- */
const cream = (d, i) => d[i + 3] > 200 && d[i] > 150 && d[i + 1] > 135 && d[i] - d[i + 2] < 75;
/** The cream in one cell that belongs to his tail: the patch furthest back, and clear of his feet. */
function tailOf(d, w, x0, y0, cw, ch) {
  const seen = new Uint8Array(cw * ch);
  const at = (x, y) => ((y0 + y) * w + x0 + x) * 4;
  let [left, right, top, bottom] = [cw, 0, ch, 0];
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (d[at(x, y) + 3]) [left, right, top, bottom] = [Math.min(left, x), Math.max(right, x), Math.min(top, y), Math.max(bottom, y)];
  let tail = null;
  for (let s = 0; s < cw * ch; s++) {
    if (seen[s] || !cream(d, at(s % cw, Math.floor(s / cw)))) continue;
    const patch = [[s % cw, Math.floor(s / cw)]];
    seen[s] = 1;
    for (let n = 0; n < patch.length; n++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const [x, y] = [patch[n][0] + dx, patch[n][1] + dy];
      if (x < 0 || y < 0 || x >= cw || y >= ch || seen[y * cw + x] || !cream(d, at(x, y))) continue;
      seen[y * cw + x] = 1;
      patch.push([x, y]);
    }
    if (patch.length < 14) continue;
    const mx = patch.reduce((n, p) => n + p[0], 0) / patch.length;
    const my = patch.reduce((n, p) => n + p[1], 0) / patch.length;
    if (mx > left + (right - left) * 0.36 || my > bottom - Math.min(12, (bottom - top) * 0.3)) continue;
    if (!tail || mx < tail.mx) tail = { mx, patch };
  }
  return tail?.patch.map(([x, y]) => at(x, y)) || [];
}
export function dexter(d, w, h, cw, ch) {
  for (let y0 = 0; y0 + ch <= h; y0 += ch) for (let x0 = 0; x0 + cw <= w; x0 += cw) {
    const mine = new Set(tailOf(d, w, x0, y0, cw, ch));
    const beside = (i) => [i - 4, i + 4, i - w * 4, i + w * 4];
    // How far each bit of the fringe is from the outside of him. The outline counts as outside.
    const deep = new Map();
    let edge = [...mine].filter((i) => beside(i).some((n) => !mine.has(n) && beside(n).some((q) => !(d[q + 3] > 0))));
    for (let k = 1; edge.length; k++) {
      for (const i of edge) deep.set(i, k);
      edge = [...new Set(edge.flatMap(beside))].filter((i) => mine.has(i) && !deep.has(i));
    }
    for (const [i, k] of deep) if (k > 2) d.set([42, 41, 42], i);
  }
  for (let i = 0; i < d.length; i += 4) {
    const l = light(d[i], d[i + 1], d[i + 2]);
    if (d[i + 3] && l < 80 && d[i + 2] >= d[i]) d.set([l * 1.03, l, l * 0.99].map(Math.round), i);
  }
  return d;
}
export const trueDexter = (img, cw = 64, ch = 64) => redone(img, (d, w, h) => dexter(d, w, h, cw, ch));

/* ---------- The fairy: black glasses, which his portraits were painted without ---------- */
/** For each of his six faces: the left lens, the right lens [from, to], and the top and bottom of both. */
const LENSES = [[37, 46, 49, 57, 26, 33], [38, 47, 51, 58, 26, 33], [36, 46, 51, 58, 26, 32], [36, 45, 49, 57, 24, 33], [38, 47, 50, 58, 26, 33], [37, 47, 50, 58, 23, 33]];
export function glasses(d, w, cw = 74, ch = 62, row = 3) {
  LENSES.forEach(([a, b, e, f, top, end], n) => {
    const dot = (x, y) => d.set([24, 20, 26, 255], ((row * ch + y) * w + n * cw + x) * 4);
    for (const [from, to] of [[a, b], [e, f]]) {
      for (let x = from + 1; x < to; x++) [top, end].forEach((y) => dot(x, y));
      for (let y = top + 1; y < end; y++) [from, to].forEach((x) => dot(x, y));
    }
    for (let x = b + 1; x < e; x++) dot(x, top + 2);
    for (let x = a - 5; x < a; x++) dot(x, top + 2);
  });
  return d;
}
export const trueFaces = (img) => redone(img, (d, w) => glasses(d, w));

/* ---------- The two pictures of all three of them in the credits: only the part of each that is Smudge ---------- */
const HIS = { 3: (x, y) => x < (y < 43 ? 61 : 54), 11: (x, y) => x >= 95 || (x >= 71 && y >= 54) };
export function together(d, w, cw = 142, ch = 72, columns = 5) {
  for (const [n, his] of Object.entries(HIS)) for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const i = ((Math.floor(n / columns) * ch + y) * w + (n % columns) * cw + x) * 4;
    if (d[i + 3] && his(x, y)) d.set(trueColour(d[i], d[i + 1], d[i + 2]), i);
  }
  return d;
}
export const trueReunion = (img) => redone(img, (d, w) => together(d, w));
