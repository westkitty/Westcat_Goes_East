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
/** Where things are in the painted room (cut from Andrew's title film by tools/title_film/). */
export const TABLE_Y = 243;
export const PLATE = { x: 326, y: 236 };
export const CHAIR = { x: 276, y: 146, over: 325 }; // the corner of his cells, and the middle of the seat
export const HOME = 446;
const STAND = 383; // near enough to reach the nameplate
export const BORED_AFTER = 16;
/** His cells in the chair: the tail going round, then from nose on the table up to sitting, then nobody. */
export const SEAT = { sway: 21, nose: 21, glare: 24, up: 31, empty: 32 };
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const slide = (from, to, u) => Math.round(from + (to - from) * clamp01(u));
// [until (seconds into the bit), clip, where he stands at the end of it, facing left?]
const BIT = [
  [2.3, "walk", STAND, true], [3.4, "look_down", STAND, true], [4.9, "stare", STAND, false], [5.35, "swat", STAND, true],
  [6.8, "look_down", STAND, true], [8.7, "stare", STAND, false], [10.2, "walk", HOME, false], [12, "idle_groom", HOME, false],
];
const DUCK = 0.45; // down behind the table
const LANDS = 1; // and up on to the top of it
const HOP = 0.55; // the way back
const HIT = 5.12;
const BACK = 17; // somebody puts it back
const LONG = 44; // and then he waits until you have nearly forgotten

/** From the seat to the table top, or back again: u goes from 0 to 1 on the way out. */
export function hopFrom(u, to = HOME) {
  return { clip: "pounce", t: u * 0.4, x: CHAIR.over + (to - CHAIR.over) * u, y: -Math.sin(u * Math.PI) * 46 - (1 - u) * 14, flip: false };
}
/** In the chair: the tail goes round and rests, and every so often he gives you a look. */
export function seated(t) {
  const u = t % 19;
  if (u > 14 && u < 16.6) return u < 14.5 ? slide(SEAT.up, SEAT.glare, (u - 14) / 0.5) : u < 16.1 ? SEAT.glare : slide(SEAT.glare, SEAT.up, (u - 16.1) / 0.5);
  const v = u % 9.5;
  return v < 3.5 ? slide(0, SEAT.sway - 1, v / 3.5) : v < 5 ? SEAT.sway - 1 : v < 8.5 ? slide(SEAT.sway - 1, 0, (v - 5) / 3.5) : 0;
}

/** Where the bit has got to: null while he is only sitting there. */
export function boredom(t) {
  if (t < BORED_AFTER) return null;
  const b = (t - BORED_AFTER) % LONG;
  const plate = plateAt(b);
  const end = BIT.at(-1)[0];
  if (b < DUCK) return { act: null, seat: slide(SEAT.up, SEAT.nose, b / DUCK), plate, since: b };
  if (b < LANDS) return { act: hopFrom((b - DUCK) / (LANDS - DUCK)), seat: SEAT.empty, plate, since: b };
  let from = HOME;
  let began = LANDS;
  for (const [until, clip, to, flip] of BIT) {
    if (b < until) {
      const u = (b - began) / (until - began);
      return { act: { clip, t: b - began, x: from + (to - from) * u, y: 0, flip }, seat: SEAT.empty, plate, since: b };
    }
    from = to;
    began = until;
  }
  if (b < end + HOP) return { act: { ...hopFrom(1 - (b - end) / HOP), flip: true }, seat: SEAT.empty, plate, since: b };
  const rising = (b - end - HOP) / 0.8;
  return { act: null, seat: rising < 1 ? slide(SEAT.nose, SEAT.up, rising) : seated(b - end - HOP - 0.8), plate, since: b };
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

/** The glass: the side window leans away, and the lamp and two chairs stand in front of it. */
const PANES = [[17, 50, 47, 62, 48, 197, 17, 201], [112, 56, 175, 56, 175, 218, 112, 218], [183, 56, 253, 56, 253, 218, 183, 218], [260, 56, 335, 56, 335, 218, 260, 218]];
const IN_FRONT = [
  [35, 183, 37, 178, 42, 178, 44, 181, 49, 183, 49, 193, 42, 196, 38, 194, 36, 189, 28, 198, 28, 202, 24, 202, 24, 198, 35, 187],
  [111, 195, 113, 195, 115, 202, 117, 212, 118, 219, 111, 219],
  [120, 195, 124, 191, 133, 190, 142, 191, 146, 195, 148, 207, 151, 219, 124, 219, 120, 202],
];
function outline(ctx, p) {
  ctx.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
  ctx.closePath();
}
/** Everything drawn inside is outside. */
export function throughGlass(ctx, draw) {
  ctx.save();
  ctx.beginPath();
  for (const p of PANES) outline(ctx, p);
  ctx.clip();
  for (const p of IN_FRONT) {
    ctx.beginPath();
    ctx.rect(0, 0, 640, 360);
    outline(ctx, p);
    ctx.clip("evenodd");
  }
  draw();
  ctx.restore();
}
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
  throughGlass(ctx, () => {
    const h = 172;
    const w = Math.round((img.width / img.height) * h);
    const spare = Math.max(0, w - 322);
    ctx.drawImage(img, Math.round(16 - spare * (0.5 + (calm ? 0 : Math.sin(t * 0.05) * 0.5))), 48, w, h);
    const air = far >= 8 ? null : airAt(place.key, place.part ?? 0.5);
    if (air) {
      ctx.globalCompositeOperation = "soft-light";
      ctx.fillStyle = `rgba(${air.rgb}, ${Math.min(0.9, air.much * 1.8)})`;
      ctx.fillRect(16, 50, 322, 172);
      ctx.globalCompositeOperation = "source-over";
    }
    if (far < 8 && MISTY.test(place.key)) {
      ctx.fillStyle = "rgba(226, 234, 244, 0.09)";
      // Soft at the edges: the same bar laid down four times, each a little smaller.
      for (let i = 0; i < 16; i++) {
        const [n, in_] = [i >> 2, (i & 3) * 1.5];
        ctx.fillRect(Math.round(24 + ((n * 90 + (calm ? 0 : t * (4 + n))) % 400) - 80 + in_ * 9), 108 + n * 24 + in_ * 2, 170 - in_ * 18, 20 - in_ * 4);
      }
    }
    if (far < 8 && WET.test(place.key)) {
      ctx.fillStyle = "rgba(190, 214, 240, 0.7)";
      for (let i = 0; i < 46; i++) {
        const fall = calm ? i * 37 : t * 260 + i * 61;
        ctx.fillRect(Math.round(16 + ((i * 53 - fall * 0.16) % 322 + 322) % 322), Math.round(52 + (fall % 168)), 1, 7);
      }
    }
    if (id === "ss_lookout_snow") {
      ctx.fillStyle = "#fbf9ff";
      for (let i = 0; i < 40; i++) ctx.fillRect(Math.round(16 + ((i * 71 + (calm ? 0 : Math.sin(t + i) * 8)) % 322)), Math.round(52 + ((i * 29 + (calm ? 0 : t * (14 + (i % 4) * 5))) % 168)), 2, 2);
    }
    // The room's own light on the glass, so the view sits outside and not on top.
    ctx.fillStyle = "rgba(255, 206, 138, 0.12)";
    ctx.fillRect(16, 50, 322, 172);
    ctx.fillStyle = "rgba(255, 246, 222, 0.13)";
    for (const x of [128, 146, 206, 288, 306]) for (let y = 56; y < 218; y += 2) ctx.fillRect(Math.round(x + (150 - y) * 0.55), y, x % 4 ? 5 : 11, 2);
  });
  return true;
}

/** Andrew's title film opens the game. The menu comes up while it is still playing. */
export const FILM_FOR = 7;
export const MENU_AT = 3.9;
export const MELT = 0.4;
/** The front of the box, when the film can't be played or things are to keep still. Also the picture on the Dock. */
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
    if (u > 0) ctx.drawImage(wordmark, 8, Math.round(238 + (1 - over) * 130));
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
  throughGlass(ctx, () => ctx.fillRect(12, 48, 330, 174));
  ctx.restore();
}

/** Things he has brought back: on the windowsill, on top of the books, and toys on the table. */
const SHELF = [[163, 219], [186, 219], [209, 219], [232, 219], [252, 219], [272, 219], [497, 123], [477, 123]];
export function drawSouvenirs(ctx, have, t = 0) {
  (have?.souvenirs || []).forEach((i) => drawSheet(ctx, "ss_souvenirs", i, ...SHELF[i], { scale: 0.62 }));
  for (const id of have?.toys || []) if (TOY_SPOTS[id]) drawToy(ctx, id, ...TOY_SPOTS[id], t);
}
/** All 21 pieces of it, on the wall across the street. A second time round, it gets a gold frame. */
export function drawMuralOutside(ctx, gold) {
  const img = picture("ss_mural");
  if (!img) return;
  throughGlass(ctx, () => {
    if (gold) {
      ctx.fillStyle = "#ffd447";
      ctx.fillRect(12, 122, 330, 98);
    }
    ctx.drawImage(img, 0, 0, img.width, img.height, 18, 128, 318, 88);
  });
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

/** Where his nose is on the title, in the chair or up on the table. A bit bigger than it looks, to be fair to fingers. */
export function onHisNose(s, x, y) {
  if (!s || s.transitioning) return false;
  const act = boredom(s.t - (s.t0 || 0))?.act;
  if (act) return Math.abs(x - act.x) < 40 && y > TABLE_Y - 62 && y < TABLE_Y;
  return Math.hypot(x - CHAIR.x - 49, y - CHAIR.y - 33) < 20;
}
