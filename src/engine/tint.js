/**
 * Coats, worked out pixel by pixel. Canvas filters would do it in one line, but Safari and the
 * Mac app quietly ignore them, and every coat came out as the ordinary one.
 */
const lum = [0.213, 0.715, 0.072];
const wash = (s) => [0, 1, 2].map((r) => [0, 1, 2].map((c) => lum[c] * (1 - s) + (r === c ? s : 0)));
const MAKE = {
  brightness: (v) => [[v, 0, 0], [0, v, 0], [0, 0, v]],
  contrast: (v) => ({ m: [[v, 0, 0], [0, v, 0], [0, 0, v]], add: 127.5 * (1 - v) }),
  saturate: (v) => wash(v),
  sepia: (v) => [[0.393, 0.769, 0.189], [0.349, 0.686, 0.168], [0.272, 0.534, 0.131]].map((row, r) => row.map((n, c) => (r === c ? 1 - v : 0) + n * v)),
  "hue-rotate": (deg) => {
    const c = Math.cos((deg * Math.PI) / 180);
    const s = Math.sin((deg * Math.PI) / 180);
    return [
      [0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928],
      [0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.14, 0.072 - c * 0.072 - s * 0.283],
      [0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072],
    ];
  },
};
export const steps = (text) => [...text.matchAll(/([a-z-]+)\(\s*(-?[\d.]+)(?:deg)?\s*\)/g)].map(([, name, v]) => {
  const made = MAKE[name](Number(v));
  return made.m ? made : { m: made, add: 0 };
});
/** One colour through all of it. */
export function shift([r, g, b], list) {
  let c = [r, g, b];
  for (const { m, add } of list) c = m.map((row) => Math.max(0, Math.min(255, row[0] * c[0] + row[1] * c[1] + row[2] * c[2] + add)));
  return c.map(Math.round);
}
export function recolour(img, text) {
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  const px = g.getImageData(0, 0, c.width, c.height);
  const list = steps(text);
  const known = new Map(); // pixel art has few colours and a great many pixels
  for (let i = 0; i < px.data.length; i += 4) {
    if (!px.data[i + 3]) continue;
    const key = (px.data[i] << 16) | (px.data[i + 1] << 8) | px.data[i + 2];
    let to = known.get(key);
    if (!to) known.set(key, (to = shift([px.data[i], px.data[i + 1], px.data[i + 2]], list)));
    px.data[i] = to[0];
    px.data[i + 1] = to[1];
    px.data[i + 2] = to[2];
  }
  g.putImageData(px, 0, 0);
  return c;
}
/** Only the shape of it, in one flat colour: for things he hasn't found. */
export function shape(w, h, draw, colour = "rgba(6, 8, 18, 0.62)") {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  draw(g);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = colour;
  g.fillRect(0, 0, w, h);
  return c;
}
