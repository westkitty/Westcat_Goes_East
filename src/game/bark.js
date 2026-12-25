/** Painted bark and living branches: the same art The Throw uses, for every tree he climbs. */
import { bend, bendOn } from "./wind.js";
import { picture } from "./sheets.js";
const INK = "#1c1626";
const seeded = (n) => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v);
};

/** A standing trunk. `rise` is where its world y = 0 falls on screen, so the bark stays put as he climbs. */
export function drawBark(ctx, art, x, w, y0, y1, rise, dim = 0) {
  if (y1 <= y0) return;
  const bark = art.spark_cedar_bark;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y0, w, y1 - y0);
  ctx.clip();
  ctx.fillStyle = "#3b241c";
  ctx.fillRect(x, y0, w, y1 - y0);
  if (bark) {
    const from = rise + Math.floor((y0 - rise) / bark.height) * bark.height;
    for (let y = from; y < y1; y += bark.height) for (let ox = 0; ox < w; ox += bark.width) ctx.drawImage(bark, Math.round(x + ox), Math.round(y));
  }
  const shade = ctx.createLinearGradient(x, 0, x + w, 0);
  shade.addColorStop(0, "rgba(10,6,20,0.62)");
  shade.addColorStop(0.32, "rgba(10,6,20,0.05)");
  shade.addColorStop(0.62, "rgba(255,214,150,0.12)");
  shade.addColorStop(1, "rgba(10,6,20,0.55)");
  ctx.fillStyle = shade;
  ctx.fillRect(x, y0, w, y1 - y0);
  if (dim) {
    ctx.fillStyle = `rgba(20, 22, 30, ${dim})`;
    ctx.fillRect(x, y0, w, y1 - y0);
  }
  ctx.restore();
  ctx.fillStyle = INK;
  ctx.fillRect(x - 2, y0, 2, y1 - y0);
  ctx.fillRect(x + w, y0, 2, y1 - y0);
}

/** Which way a branch grows: away from the nearest trunk, or both ways if it runs across one. */
export function growth(p, level) {
  if (p.grows !== undefined) return p.grows;
  const trunks = [...(level.marks || []).filter((m) => m.kind === "trunk"), ...level.platforms.filter((q) => q.look === "trunk")];
  const mid = p.x + p.w / 2;
  let best = null;
  for (const q of trunks) {
    const d = Math.abs(q.x + q.w / 2 - mid);
    if (!best || d < best.d) best = { d, q };
  }
  if (!best || (p.x < best.q.x - 40 && p.x + p.w > best.q.x + best.q.w + 40)) p.grows = 0;
  else p.grows = mid < best.q.x + best.q.w / 2 ? -1 : 1;
  return p.grows;
}

const FLARE = { w: 58, up: 9, down: 15, lead: 14 };
const flares = new Map();
/**
 * Where a branch leaves its trunk. The bark of the tree swells out round it, the same bark at the same size, and
 * thins away into the branch. Over the trunk it has no edge at all; past the trunk it has the same dark line
 * the branch has. `x` is the end of the branch; `dir` the way it grows; `thick` how deep the branch is there.
 */
function flareOf(bark, seed, thick) {
  const key = `${seed}|${thick}`;
  if (flares.has(key)) return flares.get(key);
  const { w, up, down, lead } = FLARE;
  const c = Object.assign(document.createElement("canvas"), { width: w, height: up + thick + down + 2 });
  const g = c.getContext("2d");
  g.drawImage(bark, 6, 20 + seed * 70, w - 4, c.height, 0, 0, w, c.height);
  const pic = g.getImageData(0, 0, w, c.height);
  const { data } = pic;
  for (let x = 0; x < w; x++) {
    const out = Math.max(0, (x - lead) / (w - lead));
    const in2 = Math.min(1, x / lead);
    const swell = (1 - Math.min(1, out * 1.5)) ** 2.2;
    const rough = Math.round((seeded(Math.floor(x / 3) + seed * 9) - 0.5) * 2.4 * swell);
    const top = up * (1 - swell * in2 ** 0.6);
    const foot = up + thick + down * swell * in2 ** 0.6 + rough;
    for (let y = 0; y < c.height; y++) {
      const i = (y * w + x) * 4;
      const inside = Math.min(y - top, foot - y);
      if (inside < 0) {
        data[i + 3] = 0;
        continue;
      }
      const beyond = y < up || y > up + thick; // outside the branch itself: solid, or the scene would show through it
      const along = Math.max(0, Math.min(1, 1.35 - out * 1.9));
      const much = x < lead ? in2 * Math.min(1, (inside + 2) / 8) : beyond ? 1 : along;
      const v = (y - top) / Math.max(1, foot - top);
      const line = inside < 1.3 && beyond && x > lead;
      const k = line ? 0.22 : v < 0.12 ? 1.2 : 1.1 - v * 0.6;
      data[i] *= k;
      data[i + 1] *= k;
      data[i + 2] *= k;
      data[i + 3] = Math.round((much * 255) / 32) * 32 > 255 ? 255 : Math.round((much * 255) / 32) * 32;
    }
  }
  g.putImageData(pic, 0, 0);
  if (flares.size > 24) flares.clear();
  flares.set(key, c);
  return c;
}
export function drawCollar(ctx, x, y, dir, thick = 24, seed = 0) {
  const bark = picture("spark_cedar_bark");
  if (!bark) return;
  const pic = flareOf(bark, Math.abs(Math.round(seed)) % 3, thick);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y - FLARE.up));
  if (dir < 0) ctx.scale(-1, 1);
  ctx.drawImage(pic, -8, 0);
  ctx.restore();
}
/** The shade a branch throws on the tree it is in front of. */
export function drawUnderBranch(ctx, p, x, y, level) {
  const q = (p.behind ??= [...(level.marks || []).filter((m) => m.kind === "trunk"), ...level.platforms.filter((k) => k.look === "trunk")].filter((k) => k.x < p.x + p.w && k.x + k.w > p.x)
    .filter((k) => k.kind === "trunk" || (k.y < p.y + 22 && k.y + k.h > p.y + 40))); // a tree that starts lower down has nothing there to be in the shade
  for (const k of q) {
    const a = Math.max(p.x, k.x);
    const b = Math.min(p.x + p.w, k.x + k.w);
    if (b - a < 4) continue;
    for (const [d, deep] of [[22, 12], [26, 14]]) {
      ctx.fillStyle = "rgba(10, 6, 20, 0.24)";
      ctx.fillRect(Math.round(x + a - p.x), Math.round(y + d), Math.round(b - a), deep);
    }
  }
}

/** One cedar vine, painted, from `y0` down to `y1` with its leaves trailing at the bottom. */
export function drawVine(ctx, x, y0, y1, t, seed = 0, sway = 3) {
  const vine = picture("spark_cedar_vine");
  if (!vine) return false;
  // A creeper with something hanging on the end of it (sway 1) hardly stirs. A loose one trails off downwind.
  const gust = sway > 1 ? bendOn(x, seed) * sway * 3.6 : 0;
  const lean = (y) => {
    const down = Math.max(0, (y - y0) / 200);
    return Math.round((Math.sin(t * 1.4 + seed + y * 0.012) * sway + gust) * Math.min(1, down));
  };
  const tail = 46;
  // The middle of the picture over and over, every other one turned, so nobody finds the join.
  for (let y = y1 - tail, i = 0; y > y0; i++) {
    const h = Math.min(56, y - y0);
    y -= h;
    if (y > 420 || y + h < -10) continue;
    for (let r = 0; r < h; r += 8) ctx.drawImage(vine, 8, 22 + (56 - h) + r, 32, Math.min(8, h - r), Math.round(x - 16) + lean(y + r), y + r, 32, Math.min(8, h - r));
  }
  for (let r = 0; r < tail; r += 8) ctx.drawImage(vine, 4, 78 + r, 40, Math.min(8, tail - r), Math.round(x - 20) + lean(y1 - tail + r), y1 - tail + r, 40, Math.min(8, tail - r));
  return true;
}

/** Flat on top where he lands, thick at the trunk, thin and leafy at the tip. */
export function drawBranch(ctx, art, p, x, y, t, dir) {
  const steps = Math.round(p.w / 4);
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < steps; i++) {
    const u = i / (steps - 1);
    const out = dir === 0 ? Math.abs(u - 0.5) * 2 : dir > 0 ? u : 1 - u;
    const h = Math.max(6, Math.round(17 * (1 - out * 0.62)));
    const sx = x + i * 4;
    if (pass === 0) {
      ctx.fillStyle = INK;
      ctx.fillRect(sx - 1, y - 2, 6, h + 4);
      continue;
    }
    ctx.fillStyle = "#6d4731";
    ctx.fillRect(sx, y, 4, h);
    ctx.fillStyle = "#452b20";
    ctx.fillRect(sx, y + h - Math.ceil(h * 0.4), 4, Math.ceil(h * 0.4));
    ctx.fillStyle = seeded(i + (p.grain ??= Math.round(p.x))) > 0.24 ? "#8fae4c" : "#b98a5e";
    ctx.fillRect(sx, y, 4, 3);
    if (seeded(i * 3 + p.grain) > 0.7) {
      ctx.fillStyle = "#5f7d36";
      ctx.fillRect(sx, y + 3, 4, 2 + Math.round(seeded(i) * 5));
    }
  }
  const tuft = art.spark_cedar_debris;
  const moss = art.spark_cedar_props;
  if (moss && p.w > 100) ctx.drawImage(moss, Math.round(x + p.w * (dir > 0 ? 0.55 : 0.4)) - 9, y + 8, 20, 40);
  if (!tuft) return;
  for (const side of dir === 0 ? [-1, 1] : [dir]) for (const k of [30, 8]) {
    const sway = Math.sin(t * 1.8 + p.grain + k) * 1.5 - Math.abs(bend(p.x + k)) * 2;
    ctx.save();
    ctx.translate(Math.round(side > 0 ? x + p.w - k : x + k), Math.round(y + 7 + sway));
    ctx.scale(side, 1);
    ctx.drawImage(tuft, -24, -6, 48, 28);
    ctx.restore();
  }
}
