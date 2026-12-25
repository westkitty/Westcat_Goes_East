/**
 * Which painted ledge goes where. Only the look: what holds him, breaks, sinks or bounces is decided
 * by the rules, and anything that has to be read at a glance (cracks, arrows, bands) is laid on top.
 */
import { drawHung } from "./logs.js";
import { block, column, strip, thickness } from "./painted.js";
import { drawSheet, picture } from "./sheets.js";
import { drawCollar, drawUnderBranch, growth, drawVine } from "./bark.js";
import { hash } from "./pieces.js";
import { drawRock } from "./rock.js";
import { isGreen } from "./ground.js";
import { gustAt } from "./wind.js";

const INK = "#1c1626";
const box = (ctx, c, x, y, w, h) => {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};
const sagging = (bounce, much) => {
  const s = Math.sin(Math.min(1, bounce) * Math.PI) * much;
  return s > 0.3 ? (u) => s * Math.sin(u * Math.PI) : null;
};
/** Two posts down to whatever is under them. */
function legs(ctx, p, x, y, down, w = 9, wall = "piling", inset = 8) {
  if (down < 14) return;
  for (const k of [inset, p.w - inset - w]) column(ctx, wall, x + k, y + 8, w, down - 8);
}
/**
 * What holds a ledge up. High ones stand on braced timber towers, the same as the big bridge, one to
 * every stretch; low ones on two stout posts. Never on a pair of sticks.
 */
function stand(ctx, p, x, y, level) {
  const n = p.w < 88 ? 0 : Math.max(1, Math.round(p.w / 260));
  const at = (p.towers ??= Array.from({ length: n }, (_, i) => {
    const k = ((i + 0.5) / n) * p.w - 31;
    return [k, under(p, k + 31, level)];
  }));
  if (at.length && at[0][1] >= 90) return void at.forEach(([k, down]) => x + k < 1000 && x + k > -80 && column(ctx, "frame", x + k, y + 8, 62, down - 8));
  const [a, b] = footing(p, level);
  for (const [k, d] of [[6, a], [p.w - 19, b]]) if (d >= 14) column(ctx, "piling", x + k, y + 8, 13, d - 8);
}
/** A tall wall right beside it: whatever it is, it is bolted to that. */
const onWall = (p, level) => (p.onWall ??= level.platforms.some((q) => q !== p && !q.oneWay && q.h > 150 && q.y < p.y && q.y + q.h > p.y + 14 && (Math.abs(q.x + q.w - p.x) < 9 || Math.abs(p.x + p.w - q.x) < 9)));
/** A wall with a way through under it stands on a girder and four iron posts. */
function through(ctx, p, x, y, level) {
  p.gap ??= p.h < 100 ? 0 : Math.min(999, ...level.platforms.filter((q) => q !== p && !q.oneWay && !q.kind && q.w > 200 && q.x <= p.x && q.x + q.w >= p.x + p.w && q.y > p.y + p.h).map((q) => q.y - p.y - p.h));
  if (p.gap < 20 || p.gap > 180) return;
  const foot = y + p.h;
  for (const k of p.w > 200 ? [4, p.w / 2 - 7, p.w - 18] : [4, p.w - 18]) {
    column(ctx, "piling", x + k, foot, 14, p.gap);
    box(ctx, "rgba(16, 13, 26, 0.38)", x + k, foot, 14, p.gap);
  }
  strip(ctx, "trestle2", x, foot - 14, p.w, { over: 3, seed: grain(p), end: 24 });
}
/** The next solid thing under a point, so a post always stands on something. */
function under(p, k, level) {
  // Down a shaft, or up a hill that starts lower down, the ground is a long way off: the next board will do.
  const deep = p.y >= (level.ground ?? 304);
  let best = (deep ? level.height ?? 344 : level.ground ?? 304) + 40;
  for (const q of level.platforms) if (q !== p && (deep || !q.oneWay) && !q.hidden && q.y > p.y + 4 && p.x + k > q.x && p.x + k < q.x + q.w) best = Math.min(best, q.y);
  return best - p.y;
}
/**
 * Which stretch of the painting a piece is cut from. It is settled the first time it is drawn: taken
 * from wherever it happens to be, a log that moves was a different log in every picture, and flickered.
 */
export const grain = (p) => (p.grain ??= Math.round(p.x));
const footing = (p, level) => (p.painted ??= [under(p, 12, level), under(p, p.w - 12, level)]);

function crack(ctx, p, x, y, t) {
  const gx = Math.round(x + p.w * 0.45);
  box(ctx, "#fff0cb", gx - 2, y - 1, 11, 15);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (const [dx, dy] of [[5, -2], [0, 4], [7, 8], [2, 15]]) ctx.lineTo(gx + dx, y + dy);
  ctx.stroke();
  if (p.state === "cracking") for (let i = 0; i < 5; i++) box(ctx, "#fff0cb", gx + Math.sin(t * 40 + i * 2) * 14, y + 14 + ((t * 90 + i * 9) % 24), 3, 3);
}
const springs = (ctx, p, x, y) => {
  if (!p.spring) return;
  ctx.strokeStyle = "#fff3cf";
  ctx.lineWidth = 3;
  for (let i = 0; i < 2; i++) {
    const ax = x + p.w / 2;
    ctx.beginPath();
    ctx.moveTo(ax - 8, y - 9 - i * 6);
    ctx.lineTo(ax, y - 14 - i * 6);
    ctx.lineTo(ax + 8, y - 9 - i * 6);
    ctx.stroke();
  }
};

const level4 = (level) => Boolean(level.key?.startsWith("trees"));
/** Only where there is a trunk for it to come out of. */
const onTrunk = (p, level) => (p.onTrunk ??= p.reach !== undefined || [...(level.marks || []).filter((m) => m.kind === "trunk"), ...level.platforms.filter((q) => q.look === "trunk")].some((k) => p.x < k.x + k.w + 12 && p.x + p.w > k.x - 12));
/** How much of a branch would come out of the far side of its own trunk. It stops inside instead. Looks only. */
export function stickingOut(p, level, dir, reach) {
  if (p.through !== undefined) return p.through;
  const end = dir > 0 ? p.x - reach : p.x + p.w + reach;
  const past = [...(level.marks || []).filter((m) => m.kind === "trunk"), ...level.platforms.filter((q) => q.look === "trunk")]
    .filter((k) => k.x < end + 24 && k.x + k.w > end - 24).map((k) => (dir > 0 ? k.x + 10 - end : end - (k.x + k.w - 10)));
  const most = Math.max(0, ...past);
  return (p.through = most <= 30 ? most : 0);
}
const TIP = { cedar0: 50, cedar4: 46 };
const ROOT = { cedar0: 52, cedar2: 44, cedar3: 18 };
function branch(ctx, state, p, x, y, t, bounce) {
  const shake = p.state === "cracking" ? Math.round(Math.sin(t * 60) * 2) : 0;
  const broken = p.kind === "branch" && p.look !== "amber";
  const loose = broken && p.state !== "lodged";
  const name = p.look === "amber" ? "cedar3" : p.look === "flex" ? "cedar4" : broken ? "cedar2" : p.look === "deadfall" ? "river4" : p.look === "bough" ? "cedar5" : "cedar0";
  const dir = growth(p, state.level);
  // It comes out of the trunk, so the end at the trunk is under the bark, never a sawn-off mouth in mid air.
  const rooted = dir && level4(state.level) && onTrunk(p, state.level) && !(broken && p.state === "lodged");
  if (p.hung && !(broken && p.state === "lodged")) {
    // Inside a hollow tree there is no trunk for it to grow from. It hangs from two creepers, like a swing.
    for (const dx of [16, p.w - 18]) drawVine(ctx, x + dx, -20, y + 30, t, p.x + dx, 1);
    if (!strip(ctx, name, x, y + shake, p.w, { flip: dir < 0, seed: grain(p), over: 4, end: 44, tip: TIP[name] || 0 })) return false;
    if (loose) crack(ctx, p, x, y + shake, t);
    springs(ctx, p, x, y);
    return true;
  }
  const reach = rooted ? (p.reach || 0) - stickingOut(p, state.level, dir, p.reach || 0) : 0;
  if (level4(state.level) && !loose) drawUnderBranch(ctx, p, x, y + shake, state.level);
  const ok = strip(ctx, name, x - (dir > 0 ? reach : 0), y + shake, p.w + reach, { flip: dir < 0, seed: grain(p), over: 4, end: 44, tip: TIP[name] || 0, root: rooted ? ROOT[name] || 0 : 0, dip: p.look === "flex" ? sagging(bounce, 9) : null });
  if (!ok) return false;
  if (rooted) drawCollar(ctx, dir > 0 ? x - reach : x + p.w + reach, y + shake, dir, thickness(name, ROOT[name] || 0), p.y / 40 + p.x / 90);
  if (loose) crack(ctx, p, x, y + shake, t);
  springs(ctx, p, x, y);
  return true;
}

function awning(ctx, p, x, y, bounce, level, name) {
  if (!picture("ss_platforms_town")) return false;
  if (!onWall(p, level)) legs(ctx, p, x, y + 10, footing(p, level)[0] - 10, 8, "piling", 4);
  if (p.crank && p.open < 0.98) {
    // Wound in: a roll of cloth on a bar, and plainly not something to land on.
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, Math.max(0.3, p.open));
    strip(ctx, name, 0, 0, p.w, { over: 4 });
    ctx.restore();
    return true;
  }
  strip(ctx, name, x, y, p.w, { over: 4, dip: sagging(bounce, 10) });
  for (let i = 0; i < (p.stripes || 0); i++) {
    box(ctx, INK, x + p.w / 2 - 12, y + 27 + i * 5, 24, 3);
    box(ctx, "#ffd447", x + p.w / 2 - 11, y + 27 + i * 5, 22, 2);
  }
  return true;
}

/** Shelves, drawers and paper go up in courses, each a little out of line with the last. */
function stack(ctx, name, p, x, y, each, wander = 0) {
  if (!picture("ss_platforms_office")) return false;
  const n = Math.max(1, Math.ceil(p.h / each));
  for (let i = n - 1; i >= 0; i--) {
    const at = y + i * each;
    if (at > 420 || at < -each - 30) continue;
    strip(ctx, name, x + (i ? Math.round((hash(grain(p) + i * 31) - 0.5) * wander) : 0), at, p.w, { seed: grain(p) + i, deep: Math.min(each, p.h - i * each), end: 18 });
  }
  return true;
}

function footUnder(p, bx, w, level) {
  const [a, b] = [p.x + bx, p.x + bx + w];
  const tops = level.platforms.filter((q) => q !== p && !q.oneWay && !q.hidden && !q.kind && !q.push && q.w > 60 && q.y > p.y + 30 && q.x <= a && q.x + q.w >= b).map((q) => q.y);
  return tops.length ? Math.min(...tops) - p.y + 12 : 2000;
}
function deck(ctx, p, x, y, level) {
  if (!picture("ss_platforms_trestle") || !picture("ss_walls")) return false;
  ctx.save();
  ctx.globalAlpha *= 0.8;
  for (let bx = 18; bx < p.w - 40; bx += 132) if (x + bx > -90 && x + bx < 730) {
    // All the way down: to whatever it stands on, and into it, or out of the bottom of the picture.
    const down = ((p.feet ??= {})[bx] ??= footUnder(p, bx, 62, level));
    column(ctx, "frame", x + bx, y + 12, 62, down - 12, 760);
  }
  ctx.restore();
  return strip(ctx, "trestle4", x, y, p.w, { over: 2, seed: grain(p) });
}

function sunk(ctx, p, x, y) {
  ctx.save();
  ctx.globalAlpha *= 0.8;
  const ok = strip(ctx, "river4", x, y, p.w, { over: 4, seed: grain(p) });
  ctx.restore();
  return ok;
}

function logs(ctx, state, p, x, y, t) {
  const shiver = p.sink && p.sinkTimer > p.sink.delay * 0.45 ? Math.sin(t * 50) * 1.5 : 0;
  const bob = p.glide || p.kind || p.sinkTimer ? 0 : Math.sin(t * 1.8 + grain(p));
  const kind = p.log || p.look;
  // It holds the pile, so it stands on the pile.
  if (kind === "keylog" && p.state === "cracked") legs(ctx, p, x, y, 60, 12, "snag", 12);
  const name = kind === "sinker" ? "river4" : kind === "keylog" ? "river6" : "river3";
  if (!strip(ctx, name, x + shiver, y + bob, p.w, { over: 5, seed: grain(p), end: 30 })) return false;
  if (p.wire) drawHung(ctx, p, x + shiver, y + bob);
  if (kind === "keylog") {
    // The one that holds all the others.
    box(ctx, INK, x + p.w / 2 - 9, y + bob + 1, 18, 9);
    box(ctx, "#ffd447", x + p.w / 2 - 8, y + bob + 2, 16, 7);
  }
  return true;
}

/** One squared timber with an iron cap: the post at the end of the big beam, on its own. */
function bollard(ctx, p, x, y) {
  const img = picture("ss_platforms_trestle");
  if (!img) return false;
  ctx.drawImage(img, 25, 0, 26, p.h, Math.round(x + p.w / 2) - 13, Math.round(y), 26, p.h);
  return true;
}

/** A plain ledge is made of whatever the place is made of. */
const PLAIN = { office: "office6", duncan: "trestle1", river: "river3", trees: "cedar0", trestle: "trestle1", owl: "mountain0", bay: "shore3" };
function plain(ctx, p, x, y, level) {
  const name = PLAIN[level.key?.replace(/\d+$/, "")];
  if (!name) return false;
  if (name === "trestle1") stand(ctx, p, x, y, level);
  return strip(ctx, name, x, y, p.w, { over: 3, seed: grain(p) });
}

/** True when it has drawn p. Not everything is here; the rest carries on as it was. */
/** A board that gives way drops and turns, and the next one is lifted into its place before it will hold him. */
function fallingAway(ctx, p, x, y, paint) {
  const gone = (p.respawnTime || 2.8) - p.timer;
  const back = p.timer < 0.4 ? 1 - p.timer / 0.4 : 0;
  if (gone > 0.75 && !back) return true;
  const turn = hash(grain(p)) > 0.5 ? 1 : -1;
  ctx.save();
  ctx.globalAlpha *= back ? back * 0.9 : Math.min(1, (0.75 - gone) * 4);
  ctx.translate(x + p.w / 2, y + 5 + (back ? (1 - back) ** 2 * 22 : 410 * gone * gone));
  if (!back) ctx.rotate(turn * gone * 1.1);
  ctx.translate(-p.w / 2, -5);
  paint();
  ctx.restore();
  return true;
}

export function drawPainted(ctx, state, p, x, y, t, vh, bounce) {
  const { level } = state;
  const own = { rock: () => drawRock(ctx, p, x, y, level) };
  switch (p.look) {
    case "limb": case "flex": case "amber": case "bough": case "deadfall": return branch(ctx, state, p, x, y, t, bounce);
    case "shelf":
      if (level.key?.startsWith("trees")) return strip(ctx, "cedar6", x, y, p.w, { over: 3, seed: grain(p) });
      legs(ctx, p, x, y, Math.min(56, footing(p, level)[0]), 11, "piling", 4);
      return strip(ctx, "trestle1", x, y, p.w, { over: 3, seed: grain(p) });
    case "biglimb": return strip(ctx, "cedar5", x, y, p.w, { over: 8, seed: grain(p), end: 50 });
    case "stump": return strip(ctx, "cedar7", x, y, p.w, { over: 10, end: 40, deep: p.h + 4 });
    case "boardwalk": {
      if (!picture("ss_platforms_river")) return false;
      stand(ctx, p, x, y, level);
      return strip(ctx, "river0", x, y, p.w, { over: 3, seed: grain(p), deep: 16 });
    }
    case "bench": return strip(ctx, "town7", x, y, p.w, { over: 6, end: 30 });
    case "canopy": {
      if (!picture("ss_platforms_town")) return false;
      const [a, b] = footing(p, level);
      for (const [k, d] of [[8, a], [p.w - 22, b]]) column(ctx, "piling", x + k, y + 12, 14, Math.max(0, d - 12));
      return strip(ctx, level.key?.startsWith("bay") ? "shore3" : "trestle0", x, y, p.w, { over: 6, seed: grain(p), end: 20, deep: 22 });
    }
    case "iron":
      if (p.posts) legs(ctx, p, x, y, footing(p, level)[0], 9, "piling", 9);
      return strip(ctx, "town6", x, y, p.w, { over: 3, seed: grain(p) });
    case "awning": return awning(ctx, p, x, y, bounce, level, hash(grain(p) + 5) > 0.5 ? "town2" : "town3");
    case "laundry": return strip(ctx, "town4", x, y, p.w, { over: 6, end: 30, dip: (u) => Math.sin(t * 2 + u * 5 + p.x) * (1.2 + Math.abs(gustAt(p.x + u * p.w)) * 1.6) });
    case "juniper":
      if (!picture("ss_walls")) return false;
      column(ctx, "snag", x + p.w / 2 - 8, y + 16, 16, Math.max(0, footing(p, level)[0] - 16));
      strip(ctx, "cedar4", x, y, p.w, { over: 8, dip: sagging(bounce, 9) });
      return springs(ctx, p, x, y), true;
    case "planter": return block(ctx, "river2", "brick", p, x, y, vh, { deep: 12 });
    case "brick": through(ctx, p, x, y, level); return block(ctx, "town0", "brick", p, x, y, vh, { deep: 44 });
    case "roof": {
      if (!p.bridge) return block(ctx, "town0", "brick", p, x, y, vh, { deep: 44 });
      if (!picture("ss_walls") || !picture("ss_platforms_town")) return false;
      for (const k of [8, p.w - 26]) column(ctx, "brick", x + k, y + 20, 18, Math.max(0, footing(p, level)[0] - 20), vh);
      return strip(ctx, "town0", x, y, p.w, { over: 4, seed: grain(p), deep: 46 });
    }
    case "vent": return strip(ctx, "town5", x, y, p.w, { over: 2, end: 20, deep: p.h });
    case "roofdeck":
      legs(ctx, p, x, y, footing(p, level)[0], 14, "piling", 12);
      return strip(ctx, "town1", x, y, p.w, { over: 3 });
    case "wood": case "timber": case "board":
      if (level.key?.startsWith("office") && p.oneWay) return strip(ctx, "office6", x, y, p.w, { over: 2, seed: grain(p), end: 16 });
      if (p.state === "fallen") return fallingAway(ctx, p, x, y, () => strip(ctx, "trestle1", 0, 0, p.w, { over: 3, seed: grain(p) }));
      if (p.kind === "branch") return branch(ctx, state, p, x, y, t, bounce);
      if (p.look === "timber" && p.h > 40) return column(ctx, "piling", x, y, p.w, p.h, vh) && strip(ctx, "trestle0", x, y, p.w, { over: 3, end: 20 });
      if (p.h > 40) return false; // a fallen log, with its own bark
      return strip(ctx, "trestle1", x + (p.state === "shaking" ? Math.round(Math.sin(t * 55) * 2) : 0), y, p.w, { over: 3, seed: grain(p) });
    case "post": return p.h > 60 ? column(ctx, "piling", x, y, p.w, p.h, vh) : bollard(ctx, p, x, y);
    case "deck": return deck(ctx, p, x, y, level);
    case "pier": return block(ctx, "trestle6", "stone", p, x, y, vh, own);
    case "tarp": return strip(ctx, "trestle7", x + (p.sailing || 0) * 0.04, y, p.w, { over: 3, dip: (u) => ((p.full ? 9 : 3) + Math.sin(t * (p.full ? 12 : 3)) * 1.5) * Math.sin(u * Math.PI) });
    case "astral": return strip(ctx, "mountain7", x, y + Math.round(Math.sin(t * 1.6 + grain(p))), p.w, { over: 4, seed: grain(p), end: 34 });
    case "ledge": return p.h > 30 ? block(ctx, isGreen(level) ? "mountain2" : "mountain0", "cliff", p, x, y, vh, own) : strip(ctx, isGreen(level) ? "mountain2" : "mountain0", x, y, p.w, { over: 4, seed: grain(p), end: 34 });
    case "cliff": return block(ctx, isGreen(level) ? "mountain2" : "mountain0", "cliff", p, x, y, vh, own);
    case "rock": return level.key?.startsWith("river") ? block(ctx, "river1", "stone", p, x, y, vh, { ...own, deep: 40 }) : block(ctx, "mountain1", "cliff", p, x, y, vh, { ...own, deep: 40 });
    case "bank": return block(ctx, "river2", "stone", p, x, y, vh, { ...own, deep: 36 });
    case "stone": return column(ctx, "stone", x + 5, y + 12, p.w - 10, Math.max(0, footing(p, level)[0] - 12), vh) && strip(ctx, "river1", x, y, p.w, { over: 12, end: 40, seed: grain(p) });
    case "bed": return strip(ctx, "river7", x, y, p.w, { seed: grain(p) });
    case "sunk": return sunk(ctx, p, x, y);
    case "rider": case "sinker": case "keylog": return logs(ctx, state, p, x, y, t);
    case "desk": return stack(ctx, "office0", p, x, y, 54);
    case "cabinet": return stack(ctx, "office1", p, x, y, 48);
    case "drawer": return strip(ctx, "office2", x, y, p.w, { over: 2, seed: grain(p), end: 18, deep: 22 });
    case "table":
      // It stands on something, wherever it is.
      legs(ctx, p, x, y, footing(p, level)[0], 12, "piling", 18);
      return strip(ctx, level.key?.startsWith("office") ? "office3" : "shore3", x, y, p.w, { over: 3, end: 60 });
    case "counter": return strip(ctx, "office5", x, y, p.w, { over: 3, end: 60 });
    case "paper": case "papers": case "reports": return stack(ctx, "office7", p, x, y, 30, 7);
    default:
      if (!p.look && !p.log && !p.glide && p.oneWay && (!p.kind || p.kind === "static")) return plain(ctx, p, x, y, level);
      return p.log && !p.roll && p.look !== "roller" && p.look !== "jam" && p.log !== "roller" ? logs(ctx, state, p, x, y, t) : false;
  }
}

/** What he shoves off things. */
const SHOVED = { mug: ["ss_food", 19, 1.1] };
export function drawShoved(ctx, p, x, y) {
  const it = SHOVED[p.look];
  const waiting = p.push.state === undefined || p.push.state === "rest";
  return Boolean(it && waiting && drawSheet(ctx, it[0], it[1], x + p.w / 2, y + p.h, { scale: it[2] }));
}
