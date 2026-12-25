/**
 * Smudge, from his original painted sheet (westcat_atlas) at full size. The file is never changed:
 * stray white edge pixels, the vine and the sound rings are lifted off as it loads, and closed
 * eyes are added so he can blink and sleep.
 */
import { makePoses, POSES } from "./smudge_poses.js";

const CELL = 64;
const COLS = 4;
const P = Object.fromEntries(POSES.map((name, i) => [name, 16 + i]));
const { blink: BLINK, blinkTail: BLINK_TAIL, nap: NAP, loaf: LOAF } = P;
export const BLINKS = new Set([BLINK, BLINK_TAIL]);
const hold = (cell, n) => Array(n).fill(cell);
const still = (...cells) => ({ cells, fps: 1, loop: false });

export const SMUDGE_CLIPS = {
  idle: { cells: [...hold(8, 9), BLINK, ...hold(8, 5), ...hold(9, 7), BLINK_TAIL, ...hold(9, 3)], fps: 7, loop: true, breath: 1, uneven: true },
  sit: { cells: [...hold(9, 8), BLINK_TAIL, ...hold(9, 5), ...hold(8, 9), BLINK], fps: 7, loop: true, breath: 1, uneven: true },
  // Rain in his face, or the sun.
  squint: { cells: [...hold(P.squintSit, 12), 8, 8, ...hold(P.squintSit, 7), BLINK, 8, 8, 8], fps: 7, loop: true, breath: 1 },
  idle_groom: { cells: [8, P.lick, P.lickDown, P.lick, P.lickDown, P.lick, P.lickDown, P.lick, P.lick, 8, 8], fps: 5, loop: true },
  idle_stretch: { cells: [12, P.stretch, ...hold(P.stretchDeep, 5), P.stretch, 12], fps: 6, loop: false },
  // Straight down the lens. He does not blink first.
  stare: { cells: [...hold(P.stare, 9)], fps: 5, loop: false, breath: 1 },
  look_up: { ...still(P.lookUp), loop: true, breath: 1 },
  look_down: { ...still(P.lookDown), loop: true, breath: 1 },
  look_back: { ...still(P.lookBack), loop: true, breath: 1 },
  ears_flat: { cells: [...hold(P.earsFlat, 11), P.squintSit, P.squintSit], fps: 7, loop: true },
  wind_blown: { cells: [...hold(P.windBlown, 6), P.nap, P.nap], fps: 6, loop: true, breath: 1 },
  swat: { cells: [9, P.swatUp, P.swatUp, P.swatHit, P.swatUp, P.swatHit, 9, 9, P.swatUp, P.swatHit, 9], fps: 9, loop: false },
  shake_off: { cells: [P.teeterBack, P.teeterOver], fps: 17, loop: true },
  sleep: { cells: [NAP], fps: 1, loop: true, breath: 1 },
  loaf: { cells: [LOAF], fps: 1, loop: true, breath: 1 },
  // To a cat, this is a compliment.
  slow_blink: { cells: [...hold(8, 5), ...hold(BLINK, 7), ...hold(8, 9)], fps: 7, loop: true, breath: 1 },
  // Every painted step with one of his own in between, at twice the rate, so his feet keep the same time.
  run: { cells: [0, P.run01, 1, P.run12, 2, P.run23, 3, P.run34, 4, P.run45, 5, P.run56, 6, P.run67, 7, P.run70], fps: 28, loop: true },
  walk: { cells: [0, P.walk02, 2, P.walk27, 7, P.walk27, 2, P.walk02], fps: 14, loop: true },
  // Head up, tail up, in no hurry whatsoever.
  strut: { cells: [5, 5, 5, P.strut52, 2, P.walk27, 7, 7, 7, P.walk27, 2, P.strut52], fps: 20, loop: true, bob: 1 },
  settle: still(P.brace, 7),
  flop: { cells: [P.squintSit, P.squintSit, P.thud], fps: 3, loop: false },
  push: { cells: [0, P.walk02, 2, P.walk27, 7, P.walk27, 2, P.walk02], fps: 12, loop: true },
  // Off the back feet, up, over the top and nose down: one arc.
  jump: still(P.leap, 10, P.over1, P.over2),
  fall: still(1, P.dip1, P.dip2, 11),
  wall_jump: still(10),
  pounce: still(12, 12, 10, 1, 11, 12),
  dash: still(6, 6, 6),
  crouch: still(12, 12, 12, 12),
  sneak: { cells: [P.creepA, 12, P.creepB, 12], fps: 7, loop: true },
  slide: still(P.creepB),
  land: still(12),
  land_hard: still(...hold(P.thud, 6), 12),
  skid: still(P.brace),
  turn: still(P.pushOff),
  teeter: { cells: [P.teeterOver, 7, P.teeterBack, 7], fps: 9, loop: true },
  climb: { cells: [P.climbReach, 13, P.climbGather, 13], fps: 9, loop: true },
  wall_cling: still(13),
  hurt: still(11),
  paw_bat: { cells: [P.swatUp, P.swatHit, P.swatHit, 9, 9], fps: 9, loop: false },
  victory: { cells: [15], fps: 1, loop: true, bob: 2 },
  rescued: still(15),
  respawn: still(12, 8),
};
for (const clip of Object.values(SMUDGE_CLIPS)) clip.frames = clip.cells.length;

const white = (d, i) => d[i + 3] > 0 && Math.min(d[i], d[i + 1], d[i + 2]) > 168 && Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) < 26;

export function cleanCell(d, cell) {
  const at = (x, y) => (y * CELL + x) * 4;
  const open = (x, y) => x < 0 || y < 0 || x >= CELL || y >= CELL || d[at(x, y) + 3] === 0;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 110) d[i + 3] = 0;
    else d[i + 3] = 255;
    const leaf = cell === 13 && d[i + 1] > d[i] - 8 && d[i + 1] > d[i + 2] + 4;
    const ring = cell === 14 && (i / 4) % CELL > 49 && d[i + 1] > d[i] + 20;
    if (leaf || ring) d[i + 3] = 0;
  }
  // White that reaches the outside is left-over background; white inside him is only a glint.
  const seen = new Uint8Array(CELL * CELL);
  for (let y = 0; y < CELL; y++) {
    for (let x = 0; x < CELL; x++) {
      if (seen[y * CELL + x] || !white(d, at(x, y))) continue;
      const patch = [[x, y]];
      seen[y * CELL + x] = 1;
      let outside = false;
      for (let n = 0; n < patch.length; n++) {
        const [px, py] = patch[n];
        for (const [nx, ny] of [[px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]]) {
          if (open(nx, ny)) outside = true;
          else if (!seen[ny * CELL + nx] && white(d, at(nx, ny))) {
            seen[ny * CELL + nx] = 1;
            patch.push([nx, ny]);
          }
        }
      }
      for (const [px, py] of patch) {
        const i = at(px, py);
        if (outside || patch.length > 4) d[i + 3] = 0;
        else [d[i], d[i + 1], d[i + 2]] = [236, 217, 184];
      }
    }
  }
  // Keep the cat; drop any specks left floating around him.
  const group = new Int16Array(CELL * CELL).fill(-1);
  const sizes = [];
  for (let start = 0; start < group.length; start++) {
    if (group[start] >= 0 || d[start * 4 + 3] === 0) continue;
    const id = sizes.length;
    const todo = [start];
    group[start] = id;
    for (let n = 0; n < todo.length; n++) {
      const x = todo[n] % CELL;
      const y = Math.floor(todo[n] / CELL);
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (open(nx, ny) || group[ny * CELL + nx] >= 0) continue;
        group[ny * CELL + nx] = id;
        todo.push(ny * CELL + nx);
      }
    }
    sizes.push(todo.length);
  }
  const cat = sizes.indexOf(Math.max(...sizes));
  for (let i = 0; i < group.length; i++) if (group[i] !== cat) d[i * 4 + 3] = 0;
}

/** Returns a clean canvas, four cells across, with every made pose added below the painted ones. */
export function prepareSmudge(img) {
  const out = document.createElement("canvas");
  out.width = CELL * COLS;
  out.height = CELL * Math.ceil((16 + POSES.length) / COLS);
  const g = out.getContext("2d", { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const spot = (cell) => [(cell % COLS) * CELL, Math.floor(cell / COLS) * CELL];
  const cells = [];
  for (let cell = 0; cell < 16; cell++) {
    const data = g.getImageData(...spot(cell), CELL, CELL);
    cleanCell(data.data, cell);
    g.putImageData(data, ...spot(cell));
    cells.push(data.data);
  }
  const poses = makePoses((cell) => new Uint8ClampedArray(cells[cell]));
  POSES.forEach((name, i) => g.putImageData(new ImageData(poses[name], CELL, CELL), ...spot(16 + i)));
  return out;
}
