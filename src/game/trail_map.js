/**
 * The whole valley, painted, with the way he has come marked on it and a cat walking along.
 * The pause screen, Visit a Place and the wait between places all use this one map (640x360).
 */
import { drawCast } from "./cast.js";
import { drawSheet, picture } from "./sheets.js";

export const PINS = [[68, 172], [180, 193], [172, 256], [290, 196], [405, 203], [500, 130], [575, 195]];
const BENDS = [
  [[92, 165], [112, 170], [130, 184], [150, 192]],
  [[180, 220], [176, 240]],
  [[206, 270], [236, 246], [262, 210]],
  [[320, 190], [342, 194], [372, 202]],
  [[432, 202], [470, 191], [489, 183], [484, 160]],
  [[506, 160], [500, 186], [518, 209], [542, 223], [560, 208]],
];
const LEGS = BENDS.map((bend, i) => [PINS[i], ...bend, PINS[i + 1]]);
const INK = "#1c1626";
const long = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Where along the trail: 0 is the office, 6 is the Bay. */
export function trailPoint(u) {
  const i = Math.max(0, Math.min(5, Math.floor(u)));
  const leg = LEGS[i];
  const whole = leg.reduce((n, p, k) => (k ? n + long(leg[k - 1], p) : 0), 0);
  let left = Math.max(0, Math.min(1, u - i)) * whole;
  for (let k = 1; k < leg.length; k++) {
    const d = long(leg[k - 1], leg[k]);
    if (left <= d || k === leg.length - 1) {
      const v = Math.min(1, left / d);
      return [leg[k - 1][0] + (leg[k][0] - leg[k - 1][0]) * v, leg[k - 1][1] + (leg[k][1] - leg[k - 1][1]) * v];
    }
    left -= d;
  }
  return [...leg[leg.length - 1]];
}

const dots = [];
for (let u = 0; u <= 6.001; u += 1 / 14) dots.push([u, ...trailPoint(u)]);

function drawGround(ctx, w, h) {
  const map = picture("ss_valley_map");
  if (map) ctx.drawImage(map, 0, 0, 640, 360);
  else {
    ctx.fillStyle = "#24402f";
    ctx.fillRect(0, 0, w, h);
  }
}
function drawTrail(ctx, walkedTo) {
  for (const [u, x, y] of dots) {
    ctx.fillStyle = INK;
    ctx.fillRect(Math.round(x) - 3, Math.round(y) - 3, 6, 6);
    ctx.fillStyle = u <= walkedTo + 0.01 ? "#ffd447" : "rgba(251, 243, 223, 0.6)";
    ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 4);
  }
}
/** A cat of about the right size for a map: he always is. */
function drawWalker(ctx, x, y, t, moving, flip, calm) {
  ctx.fillStyle = "rgba(16, 14, 28, 0.45)";
  ctx.fillRect(Math.round(x) - 13, Math.round(y) - 1, 26, 4);
  drawCast(ctx, "smudge", moving && !calm ? "run" : "sit", calm ? 9 : t, x, y + 2, { scaleX: 1, scaleY: 1, flip });
}

export function drawTrailMap(canvas, bundle, vm, part = 0, t = 9, calm = false) {
  if (!canvas || !bundle?.images) return;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // A canvas shorter than the map shows the middle of it, where the trail is.
  ctx.translate(0, Math.round((canvas.height - 360) * 0.42));
  drawGround(ctx, canvas.width, 360);
  const legs = vm?.legs || [];
  const here = Math.max(0, legs.findIndex((l) => l.status === "here"));
  const target = Math.min(6, here + (here < 6 ? part * 0.8 : 0));
  // He walks the last stretch each time the map is opened.
  const start = Math.max(0, target - 1);
  const e = calm ? 1 : Math.min(1, t / 1.3);
  const now = start + (target - start) * e * e * (3 - 2 * e);
  drawTrail(ctx, now);
  PINS.forEach(([x, y], i) => {
    const status = legs[i]?.status || "undiscovered";
    const reached = i <= now + 0.02;
    const been = status === "done" || status === "here" || (reached && status !== "undiscovered");
    const hop = !calm && status === "here" ? Math.round(Math.abs(Math.sin(t * 4)) * 2) : 0;
    // A paw where he has been, an empty ring where he hasn't: told apart without the colours.
    if (!been || !drawSheet(ctx, "ss_ui_pieces", 3, x, y + 11 - hop, { scale: 0.5 })) {
      ctx.fillStyle = INK;
      ctx.fillRect(x - 8, y - 8, 16, 16);
      ctx.fillStyle = "#8b93a5";
      ctx.fillRect(x - 6, y - 6, 12, 12);
      ctx.fillStyle = INK;
      ctx.fillRect(x - 3, y - 3, 6, 6);
    }
    if (legs[i]?.fairyFound) {
      ctx.fillStyle = INK;
      ctx.fillRect(x + 8, y - 15, 10, 10);
      ctx.fillStyle = "#ff8fc0";
      ctx.fillRect(x + 10, y - 13, 6, 6);
      ctx.fillStyle = "#fff";
      ctx.fillRect(x + 12, y - 11, 2, 2);
    }
  });
  const [x, y] = trailPoint(now);
  const [px] = trailPoint(Math.max(0, now - 0.05));
  drawWalker(ctx, x, y - 10, t, e < 1, px > x, calm);
}

/** The wait between places: him, trotting from the last one to the next, for as long as it takes. */
const FLY_EVERY = 2.6;
/** Where the fly is: it comes past his head every so often, and thinks nothing of him. */
const flyAt = (j) => {
  const u = ((j.t + 1.2) % FLY_EVERY) / FLY_EVERY;
  return { n: Math.floor((j.t + 1.2) / FLY_EVERY), dx: (u - 0.5) * 170, up: 44 + Math.sin(u * 9) * 7 };
};
/** Something to do while it loads: leap, and catch the fly if he likes. It never holds anything up. */
export function stepJourney(j, pressed, dt) {
  j.caught ??= 0;
  j.up ??= 0;
  j.vy ??= 0;
  let what = null;
  if (pressed && j.up <= 0) (j.vy = 190), (what = "hop");
  j.up = Math.max(0, j.up + j.vy * dt);
  j.vy = j.up > 0 ? j.vy - 560 * dt : 0;
  const fly = flyAt(j);
  if (j.up > 8 && fly.n !== j.had && Math.abs(fly.dx) < 22 && Math.abs(fly.up - j.up - 18) < 20) {
    j.had = fly.n;
    j.caught += 1;
    j.pop = j.t;
    what = "caught";
  }
  return what;
}
export function drawJourney(ctx, j, calm = false) {
  const { from, to, t } = j;
  drawGround(ctx, 640, 360);
  ctx.fillStyle = "rgba(16, 14, 28, 0.25)";
  ctx.fillRect(0, 0, 640, 360);
  const a = Math.max(0, Math.min(6, from));
  const b = Math.max(0, Math.min(6, to));
  const u = calm ? 1 : 1 - 1 / (1 + t * 0.7); // always nearly there, never arriving before the pictures do
  const now = a + (b - a) * u;
  drawTrail(ctx, Math.max(a, now));
  PINS.forEach(([x, y], i) => drawSheet(ctx, "ss_ui_pieces", 3, x, y + 11, { scale: i === b ? 0.7 : 0.5, alpha: i <= Math.max(a, b) ? 1 : 0.45 }));
  const [x, y] = trailPoint(now);
  const [px] = trailPoint(Math.max(0, now - 0.05 * Math.sign(b - a || 1)));
  if (j.up > 0) {
    ctx.fillStyle = "rgba(16, 14, 28, 0.35)";
    ctx.fillRect(Math.round(x) - 10, Math.round(y) - 11, 20, 3);
    drawCast(ctx, "smudge", "run", 0.1, x, y - 8 - j.up, { flip: px > x });
  } else drawWalker(ctx, x, y - 10, t, true, px > x, calm);
  const fly = flyAt(j);
  if (fly.n !== j.had) {
    const fx = Math.round(x + fly.dx);
    const fy = Math.round(y - 10 - fly.up);
    const wing = calm || Math.floor(t * 16) % 2 ? 2 : 0;
    for (const [c, bx, by, w, h] of [["#1c1626", fx - 3, fy - 2, 7, 5], ["#ffd447", fx - 2, fy - 1, 5, 3], ["#fff3cf", fx - 2, fy - 4 - wing, 2, 3], ["#fff3cf", fx + 1, fy - 4 - wing, 2, 3]]) {
      ctx.fillStyle = c;
      ctx.fillRect(bx, by, w, h);
    }
  }
  // One for each he has caught, along the foot of the map.
  for (let i = 0; i < Math.min(12, j.caught || 0); i++) {
    ctx.fillStyle = "#1c1626";
    ctx.fillRect(18 + i * 12, 330, 9, 9);
    ctx.fillStyle = "#ffd447";
    ctx.fillRect(20 + i * 12, 332, 5, 5);
  }
}
