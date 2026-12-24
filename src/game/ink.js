/**
 * One dark line round everything that can be stood on, picked up or met, so painted pictures and
 * drawn ones look like the same hand did them and nothing green gets lost against the trees.
 * Each picture is prepared once, at the size it is used.
 */
export const INK = "#1c1626";
const made = new WeakMap();

/** A piece of `img`, w by h, with a one-pixel line round it. The result is w + 2 by h + 2. */
export function inked(img, sx, sy, sw, sh, w, h, smooth = w < sw || h < sh) {
  if (!made.has(img)) made.set(img, new Map());
  const mine = made.get(img);
  const key = `${sx},${sy},${sw},${sh},${w},${h}`;
  if (mine.has(key)) return mine.get(key);
  // Only the working copy is read back. The finished one stays where it is quick to draw.
  const sheet = (readBack) => {
    const c = document.createElement("canvas");
    c.width = w + 2;
    c.height = h + 2;
    const g = c.getContext("2d", { willReadFrequently: readBack });
    g.imageSmoothingEnabled = smooth;
    g.imageSmoothingQuality = "high";
    return [c, g];
  };
  const [plain, pg] = sheet(true);
  pg.drawImage(img, sx, sy, sw, sh, 1, 1, w, h);
  const [out, og] = sheet(false);
  const from = pg.getImageData(0, 0, w + 2, h + 2);
  const line = og.createImageData(w + 2, h + 2);
  const solid = (x, y) => x >= 0 && y >= 0 && x < w + 2 && y < h + 2 && from.data[(y * (w + 2) + x) * 4 + 3] > 120;
  for (let y = 0; y < h + 2; y++) for (let x = 0; x < w + 2; x++) {
    if (solid(x, y) || !(solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) continue;
    line.data.set([28, 22, 38, 255], (y * (w + 2) + x) * 4);
  }
  og.putImageData(line, 0, 0);
  og.drawImage(plain, 0, 0);
  mine.set(key, out);
  return out;
}
