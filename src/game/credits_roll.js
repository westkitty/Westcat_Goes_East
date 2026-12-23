/**
 * Everybody he met, one after another, doing the thing they do. Nobody bows. Then what he did.
 * It rolls once, before the ordinary credits, and any press moves it along.
 */
import { named, spoken } from "./lettering.js";
import { drawCast } from "./cast.js";
import { fishTotal, messMade } from "./left_behind.js";
import { box } from "./pieces.js";
import { drawSheet, loopCell } from "./sheets.js";

const I = "#1c1626";
const GAP = 236;
const SPEED = 62;
/** [what it says, small print, how to draw them at x, y] */
const FOLK = [
  ["Four people from the office", "Still going to the meeting", (c, x, y, t) => [0, 1, 2, 3].forEach((i) => office(c, x - 54 + i * 36, y, i, t))],
  ["Somebody in a small house", "Has moved it six times", (c, x, y, t) => drawCast(c, "fairy", "idle", t, x, y, { scaleX: 1.5, scaleY: 1.5 })],
  ["Dexter", "Was never worried", (c, x, y, t) => drawCast(c, "dexter", "idle", t, x, y, { scaleX: 1.5, scaleY: 1.5 })],
  ["Ember", "Was worried twice", (c, x, y, t) => drawCast(c, "ember", "idle", t, x, y, { scaleX: 1.5, scaleY: 1.5 })],
  ["The Eggplant Otter", "Is going to bed", (c, x, y, t) => drawSheet(c, "ss_otter_moves", loopCell(0, 4, 3, t), x, y)],
  ["The Maple Syrup Squirrel", "Has a towel now", (c, x, y, t) => drawSheet(c, "ss_squirrel_attacks", t % 4 < 2.6 ? 15 : 14, x, y)],
  ["A duckling", "Is in charge", (c, x, y, t) => drawSheet(c, "ss_duckling", loopCell(0, 4, 5, t), x, y, { scale: 2 })],
  ["The Crystalline Owl", "Would like its feathers back", (c, x, y, t) => drawSheet(c, "ss_owl_ground", loopCell(0, 4, 2, t), x, y)],
  ["Nobody", "Nobody saw anybody", (c, x, y, t) => drawCast(c, "timbit", "idle", t, x, y - 18 + Math.sin(t * 2) * 5, { scaleX: 1.5, scaleY: 1.5 })],
  ["Smudge", "Did not attend", (c, x, y, t) => drawCast(c, "smudge", t % 5 < 3 ? "idle_groom" : "sit", t % 5, x, y, { scaleX: 2, scaleY: 2 })],
];
/** Four coats and four haircuts, checking four watches. */
function office(ctx, x, y, i, t) {
  const nod = Math.floor(t * 1.5 + i * 0.7) % 4 === 0 ? 1 : 0;
  const b = (c, ax, ay, w, h) => box(ctx, c, Math.round(x + ax), Math.round(y + ay), w, h);
  b(I, -10, -52 + nod, 20, 46); b(["#3d5a8c", "#6b4a7a", "#4a6a4e", "#7a4a3a"][i], -9, -34 + nod, 18, 24); b(["#e3b48c", "#a8714a", "#f0c8a0", "#c98d62"][i], -7, -50 + nod, 14, 15);
  b(["#2a1c14", "#d8a24a", "#5a3520", "#8a8f98"][i], -8, -54 + nod, 16, 6); b(I, -3, -44 + nod, 2, 2); b(I, 3, -44 + nod, 2, 2); b("#fbf3df", -2, -34 + nod, 4, 12);
  b(I, -8, -10, 6, 11); b(I, 2, -10, 6, 11); if (Math.floor(t + i) % 4 === 0) { b(I, 6, -36, 12, 6); b("#ffd447", 13, -35, 4, 4); }
}
export const createRoll = (save, calm = false) => {
  const c = save.progress.campaign;
  const d = c.deeds || {};
  const n = (v, one, many) => (v > 0 ? `${v} ${v === 1 ? one : many}` : null);
  return {
    t: 0, calm,
    did: [n(messMade(c.left), "thing knocked over", "things knocked over"), n(fishTotal(c.left), "fish", "fish"), n(d.yowled, "opinion, loudly", "opinions, loudly"), n(save.progress.collection?.secrets?.length, "secret", "secrets"), n(d.fell, "fall he meant to do", "falls he meant to do"), "0 meetings attended"].filter(Boolean),
  };
};
const LONG = (FOLK.length * GAP + 420) / SPEED;
export const rollLasts = (roll) => (roll.calm ? FOLK.length * 1.8 + 4 : LONG + 5);
/** True when it is over. */
export function stepRoll(roll, dt) {
  roll.t += dt;
  return roll.t >= rollLasts(roll);
}
export function drawRoll(ctx, roll, vw, vh) {
  const y = vh - 26;
  const words = (s, x, ay, size, color, weight = "bold") => {
    ctx.font = weight === "900" ? named(size > 16 ? 24 : 12) : spoken(size, weight);
    ctx.textAlign = "center";
    ctx.lineJoin = "round";
    ctx.lineWidth = 4;
    ctx.strokeStyle = I;
    ctx.strokeText(s, x, ay);
    ctx.fillStyle = color;
    ctx.fillText(s, x, ay);
  };
  ctx.fillStyle = "rgba(16, 14, 28, 0.55)";
  ctx.fillRect(0, 0, vw, 62); // names go along the top, over whoever they belong to
  const one = ([name, small, draw], x) => {
    ctx.fillStyle = "rgba(16, 14, 28, 0.4)";
    ctx.fillRect(x - 30, y - 1, 60, 4);
    draw(ctx, x, y + 1, roll.t);
    words(name, x, 28, 14, "#ffe98a", "900");
    words(small, x, 46, 11, "#fbf3df");
  };
  const numbersAt = roll.calm ? FOLK.length * 1.8 : LONG;
  if (roll.t >= numbersAt) {
    roll.did.forEach((s, i) => (roll.calm || roll.t - numbersAt > i * 0.35) && words(s, vw / 2, 30 + i * 30, 18, i === roll.did.length - 1 ? "#ffe98a" : "#fbf3df", "900"));
    return;
  }
  // Going past the other way, because he is still going east. Or, for less motion, one at a time.
  if (roll.calm) one(FOLK[Math.floor(roll.t / 1.8)], vw / 2);
  else FOLK.forEach((f, i) => { const x = Math.round(vw + 110 + i * GAP - roll.t * SPEED); if (x > -130 && x < vw + 130) one(f, x); });
}
