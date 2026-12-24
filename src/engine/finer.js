/**
 * The same drawing with twice the dots, for the one place he is seen up close: every dot becomes
 * four, and a corner is rounded off where the two dots beside it agree (the old Scale2x rule).
 * Nothing is invented and no colour is added.
 */
export function twice(src, w, h) {
  const a = new Uint32Array(src.buffer, src.byteOffset, w * h);
  const out = new Uint32Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    const p = a[i];
    const up = y ? a[i - w] : p;
    const down = y < h - 1 ? a[i + w] : p;
    const left = x ? a[i - 1] : p;
    const right = x < w - 1 ? a[i + 1] : p;
    const o = i * 2 + y * w * 2;
    const round = up !== down && left !== right;
    out[o] = round && left === up ? left : p;
    out[o + 1] = round && right === up ? right : p;
    out[o + w * 2] = round && left === down ? left : p;
    out[o + w * 2 + 1] = round && right === down ? right : p;
  }
  return new Uint8ClampedArray(out.buffer);
}

/** The light in the boardroom: warm, and a good deal lower than outdoors. His eyes stay blue. */
export function indoors(d) {
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const [r, g, b] = [d[i], d[i + 1], d[i + 2]];
    if (b > r + 8) continue;
    const k = Math.min(1, (r + g + b) / 640); // the dark of him goes further down than the pale of him
    d[i] = r * (0.62 + 0.26 * k);
    d[i + 1] = g * (0.57 + 0.22 * k);
    d[i + 2] = b * (0.52 + 0.19 * k);
  }
  return d;
}
