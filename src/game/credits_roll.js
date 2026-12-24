/**
 * Everybody he met, one after another, doing the thing they do. Nobody bows. Then what he did.
 * It rolls once, before the ordinary credits, and any press moves it along.
 */
import { named, spoken } from "./lettering.js";
import { drawCast } from "./cast.js";
import { fishTotal, messMade } from "./left_behind.js";
import { box } from "./pieces.js";
import { drawSheet, loopCell, picture } from "./sheets.js";
import { CREW, drawCrew } from "./crew.js";

const I = "#1c1626";
const GAP = 236;
const SPEED = 62;
/** [what it says, small print, how to draw them at x, y] */
const FOLK = [
  ["Four people from the office", "Still going to the meeting", (c, x, y, t) => [0, 1, 2, 3].forEach((i) => office(c, x - 66 + i * 44, y, i, t))],
  ["Somebody in a small house", "Has moved it six times", (c, x, y, t) => drawCast(c, "fairy", "idle", t, x, y, { scaleX: 1.5, scaleY: 1.5 })],
  ["Dexter", "Is still on the mountain", (c, x, y, t) => drawSheet(c, "ss_dexter_work", t % 6 < 4 ? 24 + (Math.floor(t * 1.5) % 2) * 4 : 30, x, y)],
  ["Ember", "Has some things to say", (c, x, y, t) => drawSheet(c, "ss_ember_work", loopCell(24, 5, 2, t), x, y)],
  ["The Eggplant Otter", "Is going to bed", (c, x, y, t) => drawSheet(c, "ss_otter_moves", loopCell(0, 4, 3, t), x, y)],
  ["The Maple Syrup Squirrel", "Has a towel now", (c, x, y, t) => drawSheet(c, "ss_squirrel_attacks", t % 4 < 2.6 ? 15 : 14, x, y)],
  ["A duckling", "Is in charge", (c, x, y, t) => drawSheet(c, "ss_duckling", loopCell(0, 4, 5, t), x, y, { scale: 2 })],
  ["The Crystalline Owl", "Has its feather back", (c, x, y, t) => drawSheet(c, "ss_owl_ground", [4, 4, 5, 4, 7, 7, 6][Math.floor(t * 1.4) % 7], x, y)],
  ["Timbit", "Nobody else saw a thing", (c, x, y, t) => drawSheet(c, "ss_timbit_whale", loopCell(0, 6, 5, t), x, y - 18 + Math.sin(t * 2) * 5)],
  ["Smudge", "Did not attend", (c, x, y, t) => drawCast(c, "smudge", t % 5 < 3 ? "idle_groom" : "sit", t % 5, x, y, { scaleX: 2, scaleY: 2 })],
  ["All three of them", "Home by spring", (c, x, y, t) => drawSheet(c, "ss_reunion", t % 5 < 2.5 ? 3 : 11, x, y)],
];
/** Late, all four of them. */
const office = (ctx, x, y, i, t) => drawCrew(ctx, { id: CREW[i], x, y, face: 1, pose: ["despair", "walk", "run", "point"][i] }, t);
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
/** Where each of them is now: a painting behind whoever is going past. */
const LATER = [[0, "ss_credit_cafe"], [1, "ss_bay_after"], [2, "ss_credit_boat"], [3, "ss_credit_ember"], [4, "ss_credit_otter"], [5, "ss_credit_squirrel"], [7, "ss_credit_owl"], [8, "ss_credit_timbit"], [9, "ss_credit_window"], [FOLK.length + 0.6, "ss_key_art"]];
function drawLater(ctx, roll, vw, vh) {
  const at = roll.calm ? Math.floor(roll.t / 1.8) + 0.5 : (roll.t * SPEED - 110 + 60) / GAP; // who is about in the middle
  LATER.forEach(([from, id], i) => {
    const img = picture(id);
    const a = Math.min(1, Math.max(0, (at - from + (i ? 0.2 : 9)) * 2.5));
    if (!img || a <= 0 || at > (LATER[i + 1]?.[0] ?? 99) + 0.4) return;
    ctx.save();
    ctx.globalAlpha = a;
    const w = Math.max(vw, img.width * (vh / img.height)); // the wide ones hang off both ends
    ctx.drawImage(img, Math.round((vw - w) / 2), 0, Math.round(w), vh);
    ctx.restore();
  });
}
export function drawRoll(ctx, roll, vw, vh) {
  drawLater(ctx, roll, vw, vh);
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
