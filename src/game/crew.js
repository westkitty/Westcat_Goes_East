/**
 * The four of them, properly drawn: every walk, stumble and sulk is its own picture.
 * Nothing is tilted or squashed to fake it. `x, y` is where the shoes go.
 */
import { drawSheet, loopCell, onceCell, sheetReady } from "./sheets.js";

export const SHEET = { presenter: 1, junior: 2, elder: 3, colleague: 4 };
export const CREW = ["elder", "colleague", "junior", "presenter"];
const run = (from, n) => Array.from({ length: n }, (_, i) => from + i);
/** Twelve cells to a row: walking, running, waiting, jumping, climbing and falling, tripping up. */
const MOVES = {
  1: { walk: run(0, 12), run: run(12, 10), stand: [24, 24, 25, 26, 27, 28, 28, 29], up: [38, 39], hop: [40], fall: [55, 56, 57], climb: run(48, 5), hang: [53, 54], squash: [62], trip: [60, 61, 62, 63, 64, 65, 66, 67, 68, 69] },
  2: { walk: [0, 1, 2, 6, 7, 8, 9, 10], run: [12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23], stand: [24, 24, 25, 26, 27, 24, 28, 31], up: [38, 39], hop: [40], fall: [52, 53, 54], climb: run(48, 4), hang: [41], squash: [62], trip: [60, 61, 62, 63, 64, 65, 66, 67, 68] },
  3: { walk: run(0, 12), run: run(12, 12), stand: [24, 24, 25, 26, 27, 28, 29, 30], up: [38, 39], hop: [40], fall: [54, 55], climb: run(48, 4), hang: [52, 53], squash: [62], trip: [60, 61, 62, 63, 64, 65, 66, 67] },
  4: { walk: run(0, 12), run: run(12, 12), stand: [45], up: [38, 39], hop: [40], fall: [56, 57, 58], climb: run(48, 5), hang: [53], squash: [62], trip: [60, 61, 62, 63, 64, 65, 66, 67, 68] },
};
/** The other sheet: what they make of it all. */
const FEELS = {
  1: { point: [2], shrug: [3], shout: [4, 5, 6, 7], wet: [8, 9, 10, 11], squelch: [12, 13], sticky: [16, 17, 18], gasp: [22, 20], lookup: [21], cheer: [24, 25], clap: [26, 24], ta: [29], talk: [0, 1, 27, 31], despair: [22, 23] },
  2: { point: [2], shrug: [3], shout: [4, 5], wet: [9, 10, 11, 12], squelch: [13, 14], sticky: [18, 19, 20], gasp: [25, 24], lookup: [25], cheer: [27, 29], clap: [30, 31, 32], ta: [33], talk: [0, 1, 22, 28], despair: [26, 21] },
  3: { point: [2], shrug: [3], shout: [4, 5], wet: [8, 9, 10, 11], squelch: [12, 13], sticky: [16, 17, 18], gasp: [27, 20], lookup: [22], cheer: [24, 25, 26], clap: [28], ta: [29], talk: [0, 1, 6, 31], despair: [27, 23] },
  4: { point: [2], shrug: [3], shout: [4, 5], wet: [6, 7, 8], squelch: [9], sticky: [10, 11, 12], gasp: [17, 18], lookup: [16], cheer: [30, 20], clap: [32], ta: [34], talk: [0, 1, 34, 35], despair: [31, 19] },
};
const FPS = { walk: 12, run: 14, stand: 1.5, climb: 7, hang: 2, fall: 9, trip: 7, cheer: 4, clap: 6, shout: 3, wet: 2, squelch: 5, sticky: 2, gasp: 1.6, talk: 1.6, despair: 1.5 };

export const crewReady = () => [1, 2, 3, 4].every((n) => sheetReady(`ss_coworker_${n}`) && sheetReady(`ss_coworker_${n}_feel`));

/** a: { id, x, y, face, pose }. `t` runs the picture; give each of them a different start. */
export function drawCrew(ctx, a, t, o = {}) {
  const n = SHEET[a.id];
  const move = MOVES[n][a.pose];
  const cells = move || FEELS[n][a.pose] || MOVES[n].stand;
  const id = `ss_coworker_${n}${move || !FEELS[n][a.pose] ? "" : "_feel"}`;
  const fps = FPS[a.pose] || 4;
  const cell = cells[a.once ? onceCell(0, cells.length, fps, t) : loopCell(0, cells.length, fps, Math.max(0, t) + n * 0.21)];
  return drawSheet(ctx, id, cell, a.x, a.y, { flip: a.face < 0, ...o });
}

/** Small and far away: [walk, walk, walk, walk, run, run, wave, lying down], one row each. */
export function drawCrewFar(ctx, i, pose, t, x, y, o = {}) {
  const row = SHEET[CREW[i]] - 1;
  const wave = row === 0 ? 1 : 6; // his wave came out as somebody else
  const at = pose === "run" ? loopCell(4, 2, 7, t) : pose === "wave" ? (t * 2 + i) % 2 < 1 ? wave : 1 : pose === "down" ? 7 : pose === "stand" ? 1 : loopCell(0, 4, 8, t);
  return drawSheet(ctx, "ss_coworkers_far", row * 8 + at, x, y, o);
}

/** All of them in one picture: a heap, catching breath, a meeting on a log, bailing out a boat. */
export const TOGETHER = { heap: 0, puffed: 1, sat: 2, meeting: 18, bailing: 19 };
export const drawTogether = (ctx, what, x, y, o) => drawSheet(ctx, "ss_coworkers_together", TOGETHER[what], x, y, o);
// The sheets: ss_coworker_1 ss_coworker_1_feel ss_coworker_2 ss_coworker_2_feel ss_coworker_3 ss_coworker_3_feel ss_coworker_4 ss_coworker_4_feel
