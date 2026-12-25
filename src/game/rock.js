/**
 * Rock, grown one pixel at a time: broken facets, dark cracks, light from the upper left,
 * moss where rain would sit. Each piece is made once and kept.
 */
const TONES = {
  river: ["#2c3536", "#414d4d", "#596664", "#77857f", "#9aa69c"],
  hill: ["#38342f", "#544e46", "#726a5e", "#938979", "#b8ad97"],
  storm: ["#262a3a", "#3a4054", "#525a70", "#6e788e", "#939db0"],
};
const MOSS = { river: ["#3c5a2c", "#5f8a3a", "#93bf55"], hill: ["#5a6a2c", "#849a3f", "#b9c766"], storm: ["#34502f", "#507a41", "#7fa95a"] };
const CLIFF = [18, 13];
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const cache = new Map();

function noise(a, b, seed) {
  let n = Math.imul(a * 374761 + b * 668265 + seed * 9176, 1274126177);
  n = Math.imul(n ^ (n >>> 15), 2246822519);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967296;
}

export function rockTone(level) {
  if (level.id === 6) return level.finaleRound === 2 ? "storm" : "hill";
  return "river";
}

/** shape: "boulder" has shoulders and a wide foot, "face" is a straight cut cliff */
export function rockArt(w, h, seed, tone, shape, place = null) {
  const key = `${w}|${h}|${seed}|${tone}|${shape}|${place ? `${place.x},${place.y},${place.left},${place.right}` : ""}`;
  if (cache.has(key)) return cache.get(key);
  const pad = 5;
  const c = document.createElement("canvas");
  c.width = w + pad * 2;
  c.height = h + 2;
  const g = c.getContext("2d");
  const img = g.createImageData(c.width, c.height);
  const tones = TONES[tone].map(rgb);
  const moss = MOSS[tone].map(rgb);
  const ink = rgb("#1c1626");
  // A great wall of it is laid in beds: long broken ledges with a lit lip and shade beneath, cut by a few deep clefts,
  // and carried on across from one piece to the next. The small pebbled cut is for small stones.
  const big = Boolean(place) && w > 74 && h > 120;
  const [cw, ch] = big ? [34, 17] : CLIFF;
  const [ox, oy, sd] = big ? [place.x, place.y, 5] : [0, 0, seed];
  const slow = (v, size, k) => {
    const n = Math.floor(v / size);
    const u = v / size - n;
    const e = u * u * (3 - 2 * u);
    return noise(n, k, 77) * (1 - e) + noise(n + 1, k, 77) * e;
  };
  // Where the left and right sides run, row by row.
  const side = (y, s) => {
    if (place && (s === 1 ? place.left : place.right)) return 0; // the next piece carries on from here
    const wob = (noise(Math.floor(y / 7), s, seed) - 0.5) * 4;
    if (shape === "face") return y < 8 ? 0 : wob * 0.5;
    const shoulder = y < 9 ? (9 - y) * 0.75 - 2 : -2;
    return shoulder - Math.min(3, y / 30) + wob * 0.6;
  };
  const inside = (x, y) => y >= 0 && x >= pad + side(y, 1) && x < pad + w - side(y, 2);
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    if (!inside(x, y)) continue;
    let d1 = 1e9;
    let d2 = 1e9;
    let cell = 0;
    // Where this is in the world, so two pieces side by side are one wall.
    const wx = x - pad + ox;
    const wy = y + oy;
    const gx = Math.floor(wx / cw);
    const gy = Math.floor(wy / ch);
    for (let j = gy - 1; j <= gy + 1; j++) for (let i = gx - 1; i <= gx + 1; i++) {
      const px = (i + 0.15 + noise(i, j, sd) * 0.7) * cw;
      const py = (j + 0.15 + noise(i, j, sd + 7) * 0.7) * ch;
      const d = Math.hypot((wx - px) * (big ? 0.5 : 0.75), wy - py);
      if (d < d1) {
        d2 = d1;
        d1 = d;
        cell = noise(i, j, sd + 13) * 2 - 1 + (py - wy) * 0.09 + (px - wx) * (big ? 0.025 : 0.05);
      } else if (d < d2) d2 = d;
    }
    const edge = (!inside(x - 1, y) && !place?.left) || (!inside(x + 1, y) && !place?.right) || !inside(x, y - 1);
    let tone5 = 2 + cell * 0.95 - (y / h) * 0.7 + (x < pad + w * 0.3 ? 0.3 : x > pad + w * 0.75 ? -0.5 : 0);
    if (d2 - d1 < 1.1) tone5 = 0;
    else if (d2 - d1 < 2.3 && cell > 0) tone5 += 0.8;
    tone5 += (noise(x, y, seed + 21) - 0.5) * 0.35;
    let green = -1;
    if (big) {
      tone5 = 1.7 + (tone5 - 1.7) * 0.72;
      const bed = 86;
      const line = wy + slow(wx, 90, 3 + Math.floor(wy / 86)) * 22 + slow(wx, 19, 4) * 6;
      const n = Math.floor(line / bed);
      const down = line - n * bed; // how far below the lip of this bed
      const broken = noise(Math.floor((wx + n * 37) / 58), n, 91) > 0.3;
      if (broken) {
        if (down < 1.4) tone5 = 0;
        else if (down < 5) tone5 = Math.max(tone5, 3.6);
        else if (down > bed - 13) tone5 -= 1.5 * (1 - (bed - down) / 13);
        if (down < 7 && noise(Math.floor(wx / 17), n, 93) > 0.68 && down < 2.5 + noise(Math.floor(wx / 3), n, 95) * 5) green = down < 2.5 ? 2 : 1;
      }
      // Clefts: narrow, wandering, black at the heart.
      const cut = 210;
      const lean = wx + (slow(wy, 64, 6) - 0.5) * 60 + (slow(wy, 17, 7) - 0.5) * 12;
      const from = Math.abs(((lean % cut) + cut) % cut - cut / 2);
      const wide = 7 * slow(wy, 120, 8 + Math.floor(lean / cut));
      if (wide > 2 && from < wide) tone5 = from < wide * 0.55 ? 0 : 1;
      // Broad light and shade, so no stretch of it is the same as the next.
      tone5 += (slow(wx, 150, 9) + slow(wy, 130, 10) - 1) * 1.1;
    }
    let color = green >= 0 ? moss[green] : tones[Math.max(0, Math.min(4, Math.round(tone5)))];
    const drip = 4 + noise(Math.floor(x / 3), 2, seed) * 5 + (noise(Math.floor(x / 9), 4, seed) > 0.66 ? 7 : 0);
    if (y < drip) color = moss[y < 2 ? 2 : y < drip - 2 ? 1 : 0];
    if (edge) color = ink;
    const at = (y * c.width + x) * 4;
    img.data[at] = color[0];
    img.data[at + 1] = color[1];
    img.data[at + 2] = color[2];
    img.data[at + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const made = { canvas: c, pad };
  cache.set(key, made);
  return made;
}

const DEPTH = 330;
/** Every rock a room will need, made while the screen is still closed. */
export function prepareRocks(level) {
  for (const p of level.platforms) if (isRock(p)) rockFor(p, level);
}
export const isRock = (p) => !p.oneWay && ["stone", "cliff", "ridge", "ledge", "bank"].includes(p.look);

function rockFor(p, level) {
  const shape = p.look === "stone" ? "boulder" : "face";
  const h = p.look === "stone" ? DEPTH - p.y : p.h <= 20 ? 26 : p.h;
  if (shape === "face" && p.w > 74 && h > 120) {
    const meets = (x) => level.platforms.some((q) => q.x !== p.x && !q.oneWay && !q.wall && q.h > 120 && (Math.abs(q.x - x) < 2 || Math.abs(q.x + q.w - x) < 2) && q.y <= p.y + 24 && q.y + q.h >= p.y + h - 60);
    p.joins ??= { x: p.x | 0, y: p.y | 0, left: meets(p.x), right: meets(p.x + p.w) };
  }
  return rockArt(p.w, Math.max(16, Math.round(h)), p.x | 0, rockTone(level), shape, p.joins);
}

export function drawRock(ctx, p, x, y, level) {
  const { canvas, pad } = rockFor(p, level);
  ctx.drawImage(canvas, Math.round(x) - pad, Math.round(y));
}
