/** The card at the end of a level, laid on whatever came down over it. Numbers count, then stamps land. */
import { drawCurtain } from "./curtains.js";

const INK = "#1c1626";
const FONT = "ui-monospace, Menlo, Consolas, monospace";
const COLORS = { ARRIVED: "#5a6b8c", PROMPT: "#2f7f96", "WELL FED": "#b9652a", NOSY: "#8a3f7a", LEGENDARY: "#c22f4b" };
const COUNT = 0.9;
const GAP = 0.42;

export const createResults = (levelId, name, sum, { calm = false, fairy = false, fairyHere = true } = {}) => ({ levelId, name, sum, calm, fairy, fairyHere, t: calm ? 9 : 0, landed: 0, leaving: 0, stamps: ["ARRIVED", ...sum.stamps] });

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

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}.${Math.floor((s % 1) * 10)}`;

export function drawResults(ctx, r, vw, vh) {
  const { sum } = r;
  drawCurtain(ctx, r.levelId, 0, { x: vw / 2, y: vh / 2 }, vw, vh, true, r.calm ? 0 : r.t);
  ctx.fillStyle = "rgba(16, 14, 28, 0.38)";
  ctx.fillRect(0, 0, vw, vh);
  const u = r.calm ? 1 : 1 - (1 - Math.min(1, r.t / 0.35)) ** 3;
  const away = r.calm ? 0 : Math.min(1, r.leaving / 0.28) ** 2;
  const text = (t, x, y, size, color = INK, align = "left", weight = "bold") => {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.fillText(t, x, y);
  };
  ctx.save();
  ctx.translate(vw / 2 + away * 520, vh / 2 + (1 - u) * 300);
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
    ["SECRET", sum.secret ? "found it" : sum.record.secret ? "found before" : "still in there", ""],
  ];
  rows.forEach(([a, b, c], i) => {
    const y = -h / 2 + 76 + i * 25;
    text(a, -w / 2 + 20, y, 13, "#8a7a64");
    text(b, -w / 2 + 92, y, 16);
    if (c) text(c, w / 2 - 20, y, 12, sum.faster ? "#c22f4b" : "#8a7a64", "right");
    ctx.fillStyle = "#e6d9bb";
    ctx.fillRect(-w / 2 + 20, y + 7, w - 40, 1);
  });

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
    ctx.strokeStyle = COLORS[word];
    ctx.lineWidth = 3;
    const half = big ? 74 : 45;
    ctx.strokeRect(-half, -17, half * 2, 34);
    ctx.lineWidth = 1;
    ctx.strokeRect(-half + 5, -12, half * 2 - 10, 24);
    text(word, 0, big ? 7 : 5, big ? 21 : 14, COLORS[word], "center", "900");
    ctx.restore();
  }
  if (r.landed >= r.stamps.length && (r.calm || Math.floor(r.t * 1.6) % 2)) text("East ▶", w / 2 - 20, -h / 2 + 30, 15, INK, "right", "900");
  ctx.restore();
}
