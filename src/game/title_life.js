/**
 * The title gets bored if you leave it. After a while Smudge walks along the table, looks at
 * his nameplate, looks at you, and puts it on the floor. Later the plate comes back up.
 * The window and the table also know how far east he has got.
 */
import { airAt } from "./day.js";
import { drawCast } from "./cast.js";
import { named } from "./lettering.js";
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
const OUTSIDE = { 2: "ss_view_2", 3: "ss_view_3", 4: "ss_view_4", 5: "ss_view_5", 6: "ss_view_6", 7: "ss_view_7" };
const WET = /^(duncan[3-5]|owl2)$/;
const MISTY = /^(trestle[2-4]|trees1)$/;
/** After the end the window is his own: the lookout, in the dark, or in the snow when there is snow. */
export function afterwards(now = new Date()) {
  if ([11, 0, 1].includes(now.getMonth())) return "ss_lookout_snow";
  return now.getHours() >= 20 || now.getHours() < 6 ? "ss_lookout_night" : "ss_view_7";
}
/** The last place he reached fills the window, in the weather and the light he left it in. */
export function drawTitleWindow(ctx, place, far, t, calm) {
  const id = far >= 8 ? afterwards() : OUTSIDE[place?.n];
  const img = id && picture(id);
  if (!img) return false;
  ctx.save();
  ctx.beginPath();
  for (const pane of PANES) ctx.rect(...pane);
  ctx.clip();
  const h = 166;
  const w = Math.round((img.width / img.height) * h);
  const spare = Math.max(0, w - 298);
  ctx.drawImage(img, Math.round(24 - spare * (0.5 + (calm ? 0 : Math.sin(t * 0.05) * 0.5))), 62, w, h);
  const air = far >= 8 ? null : airAt(place.key, place.part ?? 0.5);
  if (air) {
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = `rgba(${air.rgb}, ${Math.min(0.9, air.much * 1.8)})`;
    ctx.fillRect(24, 76, 300, 152);
    ctx.globalCompositeOperation = "source-over";
  }
  if (far < 8 && MISTY.test(place.key)) {
    ctx.fillStyle = "rgba(226, 234, 244, 0.3)";
    for (let i = 0; i < 4; i++) ctx.fillRect(24 + ((i * 90 + (calm ? 0 : t * (4 + i))) % 380) - 80, 120 + i * 24, 150, 10);
  }
  if (far < 8 && WET.test(place.key)) {
    ctx.fillStyle = "rgba(190, 214, 240, 0.7)";
    for (let i = 0; i < 46; i++) {
      const fall = calm ? i * 37 : t * 260 + i * 61;
      ctx.fillRect(Math.round(24 + ((i * 53 - fall * 0.16) % 300 + 300) % 300), Math.round(76 + (fall % 152)), 1, 7);
    }
  }
  if (id === "ss_lookout_snow") {
    ctx.fillStyle = "#fbf9ff";
    for (let i = 0; i < 40; i++) ctx.fillRect(Math.round(24 + ((i * 71 + (calm ? 0 : Math.sin(t + i) * 8)) % 300)), Math.round(76 + ((i * 29 + (calm ? 0 : t * (14 + (i % 4) * 5))) % 152)), 2, 2);
  }
  ctx.restore();
  return true;
}

/** The front of the box. It opens the game, waits behind the loading, and is the picture on the Dock. */
export const COVER_FOR = 4.2;
export function drawCover(ctx, wordmark, t, calm, vw = 640, vh = 360) {
  const img = picture("ss_cover_background");
  if (!img) return false;
  const drift = calm ? 0 : Math.min(1, t / COVER_FOR);
  const k = 1.06 - drift * 0.06;
  ctx.save();
  ctx.translate(vw / 2, vh / 2);
  ctx.scale(k, k);
  ctx.translate(-vw / 2, -vh / 2);
  ctx.drawImage(img, 0, 0, vw, vh);
  ctx.fillStyle = "rgba(28, 22, 38, 0.45)";
  ctx.fillRect(316, 283, 104, 5);
  drawCast(ctx, "smudge", "sit", calm ? 9 : t, 366, 287, { scaleX: 3, scaleY: 3 });
  ctx.restore();
  if (wordmark) {
    const u = calm ? 1 : Math.min(1, Math.max(0, t - 0.35) / 0.5);
    const over = 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
    if (u > 0) ctx.drawImage(wordmark, 14, Math.round(236 + (1 - over) * 130), 292, Math.round((wordmark.height / wordmark.width) * 292));
  }
  return true;
}

/** Through the window, before those pictures have come: morning at first, and later on wherever he has got to. */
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
  ctx.font = named(12);
  ctx.textAlign = "center";
  ctx.fillText("Gone East", 0, 4);
  ctx.restore();
}
