/**
 * The title gets bored if you leave it. After a while Smudge walks along the table, looks at
 * his nameplate, looks at you, and puts it on the floor. Later the plate comes back up.
 * The window and the table also know how far east he has got.
 */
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

/** Things he has brought back and put on the meeting. */
export function drawSouvenirs(ctx, far) {
  const b = (color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
  const I = "#1c1626";
  const y = TABLE_Y + 2;
  if (far >= 3) { // a spray can from Duncan
    b(I, 176, y - 30, 16, 31); b("#ff4fa3", 178, y - 22, 12, 21); b("#ff9fd0", 179, y - 21, 3, 19); b("#c9d3de", 180, y - 28, 8, 5);
  }
  if (far >= 4) { // one eggplant
    b(I, 196, y - 13, 27, 14); b("#5b2a86", 198, y - 11, 23, 10); b("#8a53b8", 201, y - 10, 12, 3); b(I, 218, y - 16, 9, 9); b("#3f8a4a", 219, y - 14, 6, 6);
  }
  if (far >= 5) { // maple syrup
    b(I, 152, y - 32, 18, 33); b("#a9551c", 154, y - 24, 14, 23); b("#e08a35", 155, y - 23, 3, 20); b("#d9415d", 158, y - 30, 6, 6); b("#fbf3df", 158, y - 17, 8, 8);
  }
  if (far >= 7) { // a feather that is definitely glass
    b(I, 164, y + 4, 46, 6); b("#45e0d0", 166, y + 6, 42, 2); b("#d9fff9", 174, y + 6, 26, 1);
  }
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
