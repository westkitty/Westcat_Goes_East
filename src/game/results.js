/** The card at the end of a level, laid on whatever came down over it. Numbers count, then stamps land. */
import { named, spoken } from "./lettering.js";
import { MEDAL_CELL } from "./rewards.js";
import { drawSheet } from "./sheets.js";
import { drawCurtain } from "./curtains.js";

const INK = "#1c1626";
const COLORS = { ARRIVED: "#5a6b8c", PROMPT: "#2f7f96", "WELL FED": "#b9652a", NOSY: "#8a3f7a", LEGENDARY: "#c22f4b" };
/** Which rubber stamp. The last three are for whoever he got past. */
const STAMPS = { ARRIVED: 0, PROMPT: 1, "WELL FED": 2, NOSY: 3, LEGENDARY: 4 };
const WHO = { otter: 5, squirrel: 6, owl: 7 };
const COUNT = 0.9;
const GAP = 0.42;

export const createResults = (levelId, name, sum, { calm = false, fairy = false, fairyHere = true, secrets = 0, secretsOf = 3, clue = "", medal = null, got = null } = {}) => ({ levelId, name, sum, calm, fairy, fairyHere, secrets, secretsOf, clue, medal, got, t: calm ? 9 : 0, landed: 0, leaving: 0, stamps: ["ARRIVED", ...sum.stamps] });

/** True once he has finished with it. A press first finishes the counting, then turns the page. */
export function stepResults(r, dt, pressed, audio) {
  r.t += dt;
  const all = COUNT + 0.3 + r.stamps.length * GAP;
  const due = r.calm ? r.stamps.length : Math.max(0, Math.min(r.stamps.length, Math.floor((r.t - COUNT - 0.3) / GAP) + 1));
  if (due > r.landed) {
    r.landed = due;
    audio.sfx.stamp();
  } else if (!r.calm && r.t < COUNT && Math.floor(r.t * 14) !== Math.floor((r.t - dt) * 14)) audio.sfx.uiTick();
  if (r.leaving) {
    r.leaving += dt;
    return r.leaving > 0.28 || r.calm;
  }
  if (pressed && r.t > 0.35) {
    if (r.t < all) r.t = all;
    else {
      r.leaving = 0.001;
      audio.sfx.paper();
    }
  }
  return false;
}

/** Their map: [where they think he is, what they've written on it, what is really there]. Always sure, always wrong. */
const THEIR_MAP = {
  office: ["HE IS IN HERE", "(cupboard)", "NOT east"], downtown: ["DUBLIN?", "ask a bus", "rain (ends soon)"], river: ["BRIDGE", "definitely a bridge", "dry bit"],
  trees: ["TREE", "same tree", "TREE again"], trestle: ["FLAT", "very safe", "lunch"], owl_finale: ["NO OWLS", "resting place", "taxi?"],
};
function drawTheirMap(ctx, r, x, y, text) {
  const [big, small, other] = THEIR_MAP[r.levelId];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.07);
  ctx.fillStyle = "rgba(16, 14, 28, 0.45)";
  ctx.fillRect(-73, -95, 156, 204);
  ctx.fillStyle = INK;
  ctx.fillRect(-81, -105, 162, 210);
  ctx.fillStyle = "#e8dcb8";
  ctx.fillRect(-78, -102, 156, 204);
  ctx.fillStyle = "#d3c49a"; // folded, wrongly, more than once
  for (const d of [-26, 26]) ctx.fillRect(d, -102, 2, 204);
  ctx.fillRect(-78, 6, 156, 2);
  const pen = (color, width, pts) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)));
    ctx.stroke();
  };
  // Round, back, round again, and off the edge.
  const n = r.levelId.length;
  const way = Array.from({ length: 34 }, (_, i) => [Math.sin(i * (0.5 + n * 0.03)) * (22 + i) * 0.9, 44 - i * 3 + Math.cos(i * 0.9 + n) * 16]);
  const shown = r.calm ? way.length : Math.max(2, Math.min(way.length, Math.floor(r.t * 22)));
  pen("#3d5a8c", 2, way.slice(0, shown));
  pen("#d8453c", 3, [[-50, -70], [-34, -54]]);
  pen("#d8453c", 3, [[-34, -70], [-50, -54]]);
  if (r.t > 1) {
    ctx.strokeStyle = "#d8453c";
    ctx.beginPath();
    ctx.ellipse(12, -62, 52, 17, -0.06, 0, 6.6);
    ctx.stroke();
  }
  text(big, 12, -57, big.length > 9 ? 11 : 15, "#d8453c", "center", "900");
  text(small, 12, -34, 10, "#3d5a8c", "center");
  text(other, -20, 66, 11, "#3d5a8c", "center");
  text("EAST →", 34, 92, 11, INK, "center");
  pen(INK, 2, [[12, 89], [58, 87]]);
  ctx.restore();
}

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}.${Math.floor((s % 1) * 10)}`;

export function drawResults(ctx, r, vw, vh) {
  const { sum } = r;
  drawCurtain(ctx, r.levelId, 0, { x: vw / 2, y: vh / 2 }, vw, vh, true, r.calm ? 0 : r.t);
  ctx.fillStyle = "rgba(16, 14, 28, 0.38)";
  ctx.fillRect(0, 0, vw, vh);
  const u = r.calm ? 1 : 1 - (1 - Math.min(1, r.t / 0.35)) ** 3;
  const away = r.calm ? 0 : Math.min(1, r.leaving / 0.28) ** 2;
  const text = (t, x, y, size, color = INK, align = "left", weight = "bold") => {
    ctx.font = String(weight) === "900" ? named(size > 16 ? 24 : 12) : spoken(size, weight);
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.fillText(t, x, y);
  };
  ctx.save();
  // Somebody else's idea of where he is, left on the table beside it.
  if (THEIR_MAP[r.levelId]) drawTheirMap(ctx, r, vw / 2 + 226 + away * 560, vh / 2 - 6 + (1 - u) * 340, text);
  ctx.translate(vw / 2 - 78 + away * 520, vh / 2 + (1 - u) * 300);
  ctx.rotate(-0.012 + away * 0.3);
  const w = 452;
  const h = 268;
  ctx.fillStyle = "rgba(16, 14, 28, 0.45)";
  ctx.fillRect(-w / 2 + 7, -h / 2 + 9, w, h);
  ctx.fillStyle = INK;
  ctx.fillRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6);
  ctx.fillStyle = "#fbf3df";
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = "#ffd447";
  ctx.fillRect(-w / 2, -h / 2, w, 44);
  ctx.fillStyle = INK;
  ctx.fillRect(-w / 2, -h / 2 + 44, w, 3);
  for (let i = 0; i < 9; i++) ctx.fillRect(-w / 2 + 20 + i * 51, -h / 2 - 7, 4, 13); // torn from a pad
  text(r.name.toUpperCase(), -w / 2 + 20, -h / 2 + 31, 22, INK, "left", "900");

  const k = r.calm ? 1 : Math.min(1, r.t / COUNT);
  const rows = [
    ["TIME", sum.whole ? clock(sum.time * k) : "came in halfway", sum.faster ? "NEW BEST" : sum.best !== null ? `best ${clock(sum.best)}` : ""],
    ["FISH", `${Math.round(sum.fish * k)} of ${sum.fishThere}`, ""],
    ...(r.fairyHere ? [["FAIRY", r.fairy ? "found him" : "still in there", ""]] : []),
    ...(r.secretsOf ? [["SECRETS", `${Math.round(r.secrets * k)} of ${r.secretsOf}`, ""]] : []),
  ];
  rows.forEach(([a, b, c], i) => {
    const y = -h / 2 + 76 + i * 25;
    text(a, -w / 2 + 20, y, 13, "#8a7a64");
    text(b, -w / 2 + 104, y, 16);
    if (c) text(c, w / 2 - 20, y, 12, sum.faster ? "#c22f4b" : "#8a7a64", "right");
    ctx.fillStyle = "#e6d9bb";
    ctx.fillRect(-w / 2 + 20, y + 7, w - 40, 1);
  });

  if (r.clue) text(`Missed: ${r.clue}`, -w / 2 + 20, -h / 2 + 72 + rows.length * 25, 11, "#8a3f7a");

  for (let i = 0; i < r.landed; i++) {
    const word = r.stamps[i];
    const big = word === "LEGENDARY";
    const age = r.calm ? 1 : Math.min(1, (r.t - COUNT - 0.3 - i * GAP) / 0.12);
    const x = big ? w / 2 - 96 : -w / 2 + 68 + i * 104;
    const y = big ? -12 : h / 2 - 52;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(big ? -0.2 : [-0.12, 0.07, -0.05, 0.1][i]);
    ctx.scale(2 - age, 2 - age);
    ctx.globalAlpha = 0.9 * age;
    // A real rubber stamp: too much ink, and never quite straight.
    const pic = STAMPS[word];
    if (drawSheet(ctx, "ss_stamps", pic, 0, big ? 30 : 16, { scale: big ? 1.5 : 1 })) {
      if (age >= 1) for (let k2 = 0; k2 < 7; k2++) {
        ctx.fillStyle = COLORS[word];
        const a = k2 * 2.4 + i;
        ctx.fillRect(Math.round(Math.cos(a) * (big ? 48 : 33)), Math.round(Math.sin(a) * (big ? 44 : 28) - 9), 1 + (k2 % 3), 1 + (k2 % 2));
      }
      ctx.fillStyle = "#fbf3df";
      ctx.fillRect(big ? -58 : -44, big ? 32 : 17, big ? 116 : 88, big ? 20 : 15);
      text(word, 0, big ? 48 : 29, big ? 19 : 13, COLORS[word], "center", "900");
      ctx.restore();
      continue;
    }
    ctx.strokeStyle = COLORS[word];
    ctx.lineWidth = 3;
    const half = big ? 74 : 45;
    ctx.strokeRect(-half, -17, half * 2, 34);
    ctx.lineWidth = 1;
    ctx.strokeRect(-half + 5, -12, half * 2 - 10, 24);
    text(word, 0, big ? 7 : 5, big ? 21 : 14, COLORS[word], "center", "900");
    ctx.restore();
  }
  // The medal goes on last, on a pin, and swings.
  if (r.medal && r.landed >= r.stamps.length) {
    const s = r.calm ? 9 : r.t - COUNT - 0.3 - r.stamps.length * GAP;
    if (s > -0.2) drawSheet(ctx, "ss_ui_pieces", MEDAL_CELL[r.medal], w / 2 - 34, -h / 2 + 128, { scale: 1.6, rotation: r.calm ? 0 : Math.sin(s * 5) * 0.3 * Math.exp(-Math.max(0, s) * 1.4) });
  }
  if (r.got && WHO[r.got] !== undefined && r.landed) drawSheet(ctx, "ss_stamps", WHO[r.got], w / 2 - 90, -h / 2 + 118, { rotation: 0.14, alpha: 0.85 });
  if (r.landed >= r.stamps.length && (r.calm || Math.floor(r.t * 1.6) % 2)) text("East ▶", w / 2 - 20, -h / 2 + 30, 15, INK, "right", "900");
  ctx.restore();
}
