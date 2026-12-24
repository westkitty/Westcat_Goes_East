/**
 * How a level finishes: somebody there, doing something about what has just happened, and a reason
 * to go on. All finished art, all standing on the floor of the room, none of it solid.
 *   shocked   the office, after the walls went down
 *   bailing   the four of them in a leaking boat in the river, and half the forest watching
 *   lastStop  Duncan turns out to see him off, and points at the bus
 *   mural     two people who have just seen the pink wall
 *   hoard     the squirrel, caught with his own syrup. He goes up; so must Smudge.
 *   drift     one blue feather, coming down slowly, just ahead of him
 *   perched   crows on the parapet, waiting for the wind to drop
 */
import { drawCrew, drawTogether } from "./crew.js";
import { drawSheet, loopCell } from "./sheets.js";
import { contactShadow } from "./companions.js";

const near = (state, x) => state.player.x + state.player.w / 2 - x;
const clock = (m, t) => {
  const dt = Math.min(0.05, Math.max(0, t - (m.seenAt ?? t)));
  m.seenAt = t;
  return dt;
};
const inside = (m, state) => state.player.x > m.x - 60 && state.player.x < m.x + m.w + 60;

/** [who, x, before he is near, as he goes by, afterwards] */
const OFFICE = [["elder", 236, "stand", "gasp", "shrug"], ["colleague", 330, "talk", "gasp", "despair"], ["junior", 500, "stand", "despair", "point"], ["presenter", 590, "talk", "gasp", "despair"]];
function shocked(ctx, m, x, y, t, state) {
  drawSheet(ctx, "ss_office_cubicles", 6, x + 150, y + 1);
  drawSheet(ctx, "ss_office_cubicles", 5, x + 410, y + 1);
  const off = near(state, m.x + 430);
  drawSheet(ctx, "ss_machinery", off > -240 ? loopCell(0, 2, 5, t) : 0, x + 690, y + 1);
  const calm = state.settings?.reducedMotion;
  // Whatever was on the walls is still coming down.
  if (off > -330) for (let i = 0; i < 9; i++) {
    const u = calm ? 0.96 : (t * 0.16 + i * 0.37) % 1;
    drawSheet(ctx, "ss_paper_things", (i + Math.floor(t * 3)) % 6, x + 110 + i * 62 + Math.sin(t * 1.6 + i) * 14, y - 150 + u * 150, { alpha: Math.min(1, u * 6, (1 - u) * 8 + 0.2) });
  }
  for (const [id, dx, before, now, after] of OFFICE) {
    const d = near(state, m.x + dx);
    contactShadow(ctx, x + dx, y, 24, 0.7);
    drawCrew(ctx, { id, x: x + dx, y, face: d < 0 ? -1 : 1, pose: d < -170 ? before : d < 90 ? now : after }, t + dx);
  }
}

/** [sheet, resting, waving, x] */
const SEND_OFF = [["ss_shopkeepers", 0, 2, 330], ["ss_street_people", 23, 23, 392], ["ss_shopkeepers", 12, 14, 452], ["ss_street_people", 11, 11, 516], ["ss_shopkeepers", 6, 10, 580]];
function lastStop(ctx, m, x, y, t, state) {
  SEND_OFF.forEach(([sheet, rest, wave, dx], i) => {
    const d = near(state, m.x + dx);
    const on = Math.abs(d) < 230 && (i === 4 || Math.floor(t * 2.4 + i * 0.6) % 3 > 0);
    contactShadow(ctx, x + dx, y, 24, 0.7);
    // The last one points up the road, whichever way he comes at it.
    drawSheet(ctx, sheet, on ? wave : rest, x + dx, y - (on && i !== 4 && !state.settings?.reducedMotion && Math.sin(t * 7 + i) > 0.6 ? 2 : 0), { flip: i !== 4 && d < 0 });
  });
}
function mural(ctx, m, x, y, t, state) {
  [[15, 16, 250], [21, 23, 308]].forEach(([rest, now, dx], i) => {
    const d = near(state, m.x + dx);
    contactShadow(ctx, x + dx, y, 24, 0.7);
    drawSheet(ctx, "ss_street_people", Math.abs(d) < 110 ? now : rest, x + dx, y, { flip: d < 0 || i === 1 });
  });
}

function hoard(ctx, m, x, y, t, state) {
  const dt = clock(m, t);
  const d = near(state, m.x + 470);
  if (inside(m, state) && d > -190) m.t = (m.t || 0) + dt;
  const u = m.t || 0;
  // Caught. A stare, a shriek, and gone, up the hollow stump at the end.
  const run = Math.max(0, u - 1.5);
  const px = x + 470 + run * 230;
  if (u < 0.45) drawSheet(ctx, "ss_squirrel_after", 16, x + 470, y);
  else drawSheet(ctx, "ss_squirrel_after", 16, x + 470, y, { alpha: 0 });
  if (u >= 0.45 && u < 1.5) drawSheet(ctx, "ss_squirrel_attacks", u < 0.85 ? 15 : 13, px, y - (u < 0.85 ? 0 : Math.round(Math.abs(Math.sin(u * 16)) * 5)), { flip: true });
  else if (run && px < x + 652) drawSheet(ctx, "ss_squirrel_moves", loopCell(4, 4, 11, t), px, y);
  for (let i = 0; i < Math.min(7, Math.floor(run * 9)); i++) drawSheet(ctx, "ss_squirrel_props", 0, x + 490 + i * 24, y + 1, { scale: 0.5, alpha: 0.8 });
}

function drift(ctx, m, x, y, t, state) {
  if (state.featherPlayed) return;
  const dt = clock(m, t);
  if (inside(m, state)) m.t = (m.t || 0) + dt;
  const u = Math.min(1, (m.t || 0) / 6);
  const lead = Math.min(m.w - 130, Math.max(260, state.player.x - m.x + 150));
  m.fx = (m.fx ?? lead) + (lead - (m.fx ?? lead)) * Math.min(1, dt * 1.6);
  const sway = state.settings?.reducedMotion ? 0 : Math.sin(t * 1.5);
  const fx = x + m.fx + sway * 24;
  const fy = y - 150 + u * 86 + Math.cos(t * 3) * 4;
  drawSheet(ctx, "ss_fx_feather", loopCell(6, 3, 6, t), fx - sway * 10, fy + 14, { alpha: 0.6 });
  drawSheet(ctx, "ss_owl_props", m.cell ?? 0, fx, fy, { rotation: 0.5 + sway * 0.5, air: true, scale: 0.7 });
}

function perched(ctx, m, x, y, t, state) {
  [[250, 0], [292, 1], [346, 0], [470, 1]].forEach(([dx, left], i) => {
    const d = Math.abs(near(state, m.x + dx));
    contactShadow(ctx, x + dx, y, 22, 0.7);
    drawSheet(ctx, "ss_crow", d < 60 ? 3 + (Math.floor(t * 3) % 2) : [0, 1, 0, 6, 0, 2][Math.floor(t * 1.3 + i * 1.7) % 6], x + dx, y, { flip: Boolean(left) });
  });
}

/** They found a boat. It is in the river, and so is a good deal of the river in the boat. Everybody else came to look. */
const LOOKERS = [["ss_forest_animals", [0, 0, 1, 2, 2, 0], 66, false], ["ss_forest_animals", [6, 8, 8, 7], 150, false], ["ss_forest_animals", [7, 6, 6, 8], 206, true], ["ss_forest_animals", [18, 19, 18, 20], 330, false],
  ["ss_heron", [0, 0, 1, 3], 440, false], ["ss_forest_animals", [12, 13, 14, 14, 12], 906, true], ["ss_forest_animals", [6, 7, 8, 8], 1010, true], ["ss_forest_animals", [24, 25, 24, 26], 1076, true], ["ss_forest_animals", [0, 1, 0, 2], 1160, true]];
function bailing(ctx, m, x, y, t, state) {
  const calm = state.settings?.reducedMotion;
  LOOKERS.forEach(([id, cells, dx, left], i) => {
    contactShadow(ctx, x + dx, y, id === "ss_heron" ? 20 : 40, 0.8);
    drawSheet(ctx, id, cells[Math.floor(t * 0.7 + i * 1.3) % cells.length], x + dx, y + 1, { flip: left });
  });
  const water = y + 8;
  // Salmon going home, past all of this, one after another.
  for (let i = 0; i < 6; i++) {
    const u = calm ? 0.5 : (t * 0.42 + i / 6 + (i % 2) * 0.07) % 1;
    if (u > 0.5) continue;
    const k = u * 2;
    drawSheet(ctx, "ss_salmon_leap", Math.min(6, Math.floor(k * 7)), x + 500 + ((i * 137) % 260) + k * 70, water + 26 - Math.sin(k * Math.PI) * (90 + (i % 3) * 26));
  }
  // Round and round, and up and down.
  const go = calm ? 0 : t * 0.5;
  const bx = x + 670 + Math.sin(go) * 34;
  const by = water + 6 + (calm ? 0 : Math.sin(t * 2.1) * 2);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 480, y - 300, 380, 300 + 16);
  ctx.clip();
  drawTogether(ctx, "bailing", bx, by - (Math.floor(t * 2.2) % 2), { flip: Math.cos(go) < 0 });
  for (let i = 0; i < 3; i++) drawSheet(ctx, "ss_shore_animals", [12, 13, 12, 15][Math.floor(t + i) % 4], x + 520 + ((t * 11 + i * 110) % 330), water + 9 + Math.sin(t * 2 + i) * 1.5);
  ctx.restore();
}

export const ENDINGS = { shocked, bailing, lastStop, mural, hoard, drift, perched };
export function drawEnding(ctx, m, x, y, t, state) {
  ENDINGS[m.scene]?.(ctx, m, x, y, t, state);
}
