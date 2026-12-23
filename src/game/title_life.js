/**
 * The title gets bored if you leave it. After a while Smudge walks along the table, looks at
 * his nameplate, looks at you, and puts it on the floor. Later the plate comes back up.
 * The window and the table also know how far east he has got.
 */
import { drawToy, TOY_SPOTS } from "./toys.js";
import { drawSheet, picture } from "./sheets.js";
const TABLE_Y = 243;
export const BORED_AFTER = 16;
// [until (seconds into the bit), clip, where he stands at the end of it, facing left?]
const BIT = [
  [1.7, "walk", 352, true], [2.9, "look_down", 352, true], [4.4, "stare", 352, false], [4.85, "swat", 352, true],
  [6.3, "look_down", 352, true], [8.2, "stare", 352, false], [9.9, "walk", 452, false], [12, "idle_groom", 452, false],
];
const HIT = 4.62;
const BACK = 17; // somebody puts it back
const LONG = 44; // and then he waits until you have nearly forgotten
export const HOME = 452;

/** Where the bit has got to: null while he is only sitting there. */
export function boredom(t) {
  if (t < BORED_AFTER) return null;
  const b = (t - BORED_AFTER) % LONG;
  let from = HOME;
  let began = 0;
  let act = null;
  for (const [until, clip, to, flip] of BIT) {
    if (b < until) {
      const u = (b - began) / (until - began);
      act = { clip, t: clip === "walk" ? b : b - began, x: from + (to - from) * u, flip };
      break;
    }
    from = to;
    began = until;
  }
  return { act, plate: plateAt(b), since: b };
}
/** The nameplate: how far along, how far down, how tilted, or null when it is on the floor. */
function plateAt(b) {
  if (b < HIT || b > BACK + 0.7) return { dx: 0, dy: 0, turn: 0 };
  const f = b - HIT;
  if (f < 0.22) return { dx: -f * 120, dy: 0, turn: 0 };
  if (f < 0.95) return { dx: -26 - (f - 0.22) * 130, dy: (f - 0.22) ** 2 * 520 - (f - 0.22) * 40, turn: -(f - 0.22) * 4 };
  if (b < BACK) return null;
  return { dx: 0, dy: (1 - Math.min(1, (b - BACK) / 0.5)) * 130, turn: 0 };
}
/** Noises, on the step they happen. */
export function boredNoise(before, after) {
  if (after < BORED_AFTER) return null;
  const a = (before - BORED_AFTER) % LONG;
  const b = (after - BORED_AFTER) % LONG;
  const at = (s) => a < s && b >= s;
  if (at(HIT)) return "paw";
  if (at(HIT + 1)) return "floor";
  if (at(BACK + 0.5)) return "back";
  return null;
}

export const PANES = [[26, 80, 30, 126], [115, 79, 59, 143], [182, 79, 65, 143], [254, 79, 43, 143], [297, 79, 24, 98]]; // the last one stops at his chair
/** Through the window: morning at first, and later on wherever he has got to. */
const SKIES = { 2: ["#ffd9a0", 0.12], 3: ["#9fd8d0", 0.2], 4: ["#8fc48a", 0.24], 5: ["#a8b4c4", 0.34], 6: ["#39436e", 0.55], 7: ["#ff9d4a", 0.42] };
export function drawTitleSky(ctx, far) {
  const sky = SKIES[far];
  if (!sky) return;
  ctx.save();
  ctx.globalCompositeOperation = far === 6 ? "multiply" : "soft-light";
  ctx.globalAlpha = Math.min(1, sky[1] * 1.7);
  ctx.fillStyle = sky[0];
  for (const [x, y, w, h] of PANES) ctx.fillRect(x, y, w, h);
  ctx.restore();
}

/** Things he has brought back: on the windowsill, on top of the books, and toys on the table. */
const SHELF = [[178, 224], [203, 224], [228, 224], [252, 224], [277, 224], [303, 222], [456, 138], [480, 138]];
export function drawSouvenirs(ctx, have, t = 0) {
  (have?.souvenirs || []).forEach((i) => drawSheet(ctx, "ss_souvenirs", i, ...SHELF[i], { scale: 0.62 }));
  for (const id of have?.toys || []) if (TOY_SPOTS[id]) drawToy(ctx, id, ...TOY_SPOTS[id], t);
}
/** All 21 pieces of it, on the wall across the street. A second time round, it gets a gold frame. */
export function drawMuralOutside(ctx, gold) {
  const img = picture("ss_mural");
  if (!img) return;
  ctx.save();
  ctx.beginPath();
  for (const pane of PANES) ctx.rect(...pane);
  ctx.clip();
  if (gold) {
    ctx.fillStyle = "#ffd447";
    ctx.fillRect(18, 112, 310, 94);
  }
  ctx.drawImage(img, 0, 0, img.width, img.height, 24, 116, 298, 86);
  ctx.restore();
}
/** After all that, there is a note where the nameplate goes. */
export function drawOutNote(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.06);
  ctx.fillStyle = "#1c1626";
  ctx.fillRect(-33, -13, 66, 26);
  ctx.fillStyle = "#ffe98a";
  ctx.fillRect(-31, -11, 62, 22);
  ctx.fillStyle = "#1c1626";
  ctx.font = "900 11px ui-monospace, Menlo, Consolas, monospace";
  ctx.textAlign = "center";
  ctx.fillText("GONE EAST", 0, 4);
  ctx.restore();
}
