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

const FLARE = { w: 46, up: 13, body: 24, down: 22 };
let flare = null;
/**
 * Where a branch leaves its trunk: the bark of the tree swells out along it, above and below, and thins
 * away into the branch. `x` is the end of the branch, which is 10 inside the trunk; `dir` the way it grows.
 */
export function drawCollar(ctx, x, y, dir) {
  const bark = picture("spark_cedar_bark");
  if (!bark) return;
  const { w, up, body, down } = FLARE;
  if (!flare) {
    flare = Object.assign(document.createElement("canvas"), { width: w, height: up + body + down });
    const g = flare.getContext("2d");
    for (let c = 0; c < w; c++) {
      const u = Math.max(0, (c - 12) / (w - 12));
      const top = Math.round(up - up * (1 - u) ** 2.2);
      const foot = Math.round(up + body + down * (1 - u) ** 2);
      g.globalAlpha = Math.min(1, (1 - u) * 1.5);
      g.drawImage(bark, 10 + c, 168, 1, foot - top, c, top, 1, foot - top);
      // The same light as the side of the trunk, going over into the light on the branch.
      g.fillStyle = `rgba(10, 6, 20, ${(0.5 * (1 - u)).toFixed(2)})`;
      g.fillRect(c, top, 1, foot - top);
      g.fillStyle = "rgba(255, 220, 160, 0.22)";
      g.fillRect(c, top + 1, 1, 3);
      g.fillStyle = `rgba(14, 8, 20, ${(0.45).toFixed(2)})`;
      g.fillRect(c, foot - 6, 1, 6);
      if (c < 9) continue; // open to the trunk: no line between the two of them
      g.fillStyle = INK;
      if (u < 0.86) g.fillRect(c, top - 1, 1, 2), g.fillRect(c, foot - 1, 1, 2);
    }
  }
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y - 4 - up));
  if (dir < 0) ctx.scale(-1, 1);
  ctx.drawImage(flare, -2, 0);
  ctx.restore();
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
