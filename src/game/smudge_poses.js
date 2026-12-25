/**
 * More of Smudge, made from the sixteen poses he was painted in. Nothing is drawn from
 * scratch: heads are turned, backs are arched and paws are lifted using his own pixels,
 * so every new pose is the same cat. Plain arrays in and out; no canvas in here.
 */
import { BETWEEN, between } from "./smudge_between.js";

const N = 64;
const cellOf = () => new Uint8ClampedArray(N * N * 4);
const put = (out, x, y, src, i) => {
  if (x < 0 || y < 0 || x >= N || y >= N || src[i + 3] === 0) return;
  const o = (y * N + x) * 4;
  for (let k = 0; k < 4; k++) out[o + k] = src[i + k];
};
const clear = (d, x, y) => { d[(y * N + x) * 4 + 3] = 0; };
const each = (box, fn) => {
  for (let y = box[1]; y < box[3]; y++) for (let x = box[0]; x < box[2]; x++) fn(x, y);
};
const DARK = [62, 38, 34, 255];
const PAW = [112, 80, 66, 255];
const dot = (d, x, y, c) => {
  if (x >= 0 && y >= 0 && x < N && y < N) d.set(c, (y * N + x) * 4);
};

export const isBlue = (d, i) => d[i + 3] > 0 && d[i + 2] > d[i] + 18 && d[i + 2] > 90;

/** Closed eyes: the blue goes, and a dark lid line takes the lowest blue row. */
export function closeEyes(d, half = false) {
  const eye = [];
  for (let i = 0; i < d.length; i += 4) if (isBlue(d, i)) eye.push(i);
  // The far eye is painted darker. Anything bluish touching the blue is part of it.
  for (const i of [...eye]) for (const j of [i - 4, i + 4, i - N * 4, i + N * 4]) if (d[j + 3] > 0 && d[j + 2] > d[j] + 12 && !eye.includes(j)) eye.push(j);
  const has = new Set(eye);
  for (const i of eye) {
    const lowest = !has.has(i + N * 4);
    if (half && lowest) continue;
    [d[i], d[i + 1], d[i + 2]] = lowest || (half && !has.has(i + N * 8)) ? [44, 27, 28] : PAW;
  }
  return d;
}

/** Lifts a head off its body, does something to it, and sets it back. The neck stays put. */
function withHead(d, box, neck, { dx = 0, dy = 0, turn = 0, mirror = false, from = null, eyes = null } = {}) {
  const out = new Uint8ClampedArray(d);
  const head = cellOf();
  each(box, (x, y) => {
    put(head, x, y, d, (y * N + x) * 4);
    if (y < neck[1]) clear(out, x, y);
  });
  if (from) head.set(from);
  if (eyes) eyes(head);
  const c = Math.cos(-turn);
  const s = Math.sin(-turn);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let rx = x - neck[0] - dx;
    const ry = y - neck[1] - dy;
    if (mirror) rx = -rx;
    const hx = Math.round(neck[0] + rx * c - ry * s);
    const hy = Math.round(neck[1] + rx * s + ry * c);
    if (hx >= 0 && hy >= 0 && hx < N && hy < N) put(out, x, y, head, (hy * N + hx) * 4);
  }
  return out;
}

/** Slides each row sideways, more the higher it is: a lean that keeps the feet planted. */
export function shear(d, amount, power = 1) {
  const out = cellOf();
  for (let y = 0; y < N; y++) {
    const s = Math.round(amount * ((N - 1 - y) / N) ** power);
    for (let x = 0; x < N; x++) put(out, x + s, y, d, (y * N + x) * 4);
  }
  return out;
}

/** Makes each column taller or shorter, from the ground up. */
export function columns(d, tall) {
  const out = cellOf();
  for (let x = 0; x < N; x++) {
    const k = tall(x);
    for (let y = 0; y < N; y++) {
      const from = Math.round(N - 1 - (N - 1 - y) / k);
      if (from >= 0) put(out, x, y, d, (from * N + x) * 4);
    }
  }
  return out;
}

/** Ears back: the tall part of each ear is pressed down and swept behind. */
function earsBack(d, box, line, sweep = 3) {
  const out = new Uint8ClampedArray(d);
  each([box[0], box[1], box[2], line], (x, y) => clear(out, x, y));
  each([box[0], box[1], box[2], line], (x, y) => {
    const up = line - y;
    put(out, x - Math.round((up / (line - box[1])) * sweep), line - Math.max(1, Math.round(up * 0.42)), d, (y * N + x) * 4);
  });
  return out;
}

/** Lifts his own front leg off the floor and swings it from the shoulder. */
function lift(d, src, leg, shoulder, turn) {
  const out = new Uint8ClampedArray(d);
  const c = Math.cos(-turn);
  const s = Math.sin(-turn);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const rx = x - shoulder[0];
    const ry = y - shoulder[1];
    const lx = Math.round(leg[0] + rx * c - ry * s);
    const ly = Math.round(leg[1] + rx * s + ry * c);
    if (lx < leg[2] || lx > leg[3] || ly < leg[1] || ly > leg[4]) continue;
    put(out, x, y, src, (ly * N + lx) * 4);
    // A thin shadow where the leg crosses him, or it disappears into his chest.
    if ((lx === leg[2] || lx === leg[3]) && src[(ly * N + lx) * 4 + 3]) dot(out, x, y, DARK);
  }
  return out;
}

/** Runs a hand along his back: no notches, one clean line. */
function smoothBack(d, x0, x1) {
  const top = [];
  for (let x = 0; x < N; x++) {
    let y = 0;
    while (y < N && d[(y * N + x) * 4 + 3] === 0) y++;
    top.push(y);
  }
  for (let x = x0; x < x1; x++) {
    let sum = 0;
    for (let k = -3; k <= 3; k++) sum += top[Math.max(x0, Math.min(x1, x + k))];
    const want = Math.round(sum / 7);
    for (let y = top[x]; y < want; y++) clear(d, x, y);
    for (let y = want; y < Math.max(top[x], want) + 3; y++) dot(d, x, y, y === want ? [148, 112, 92, 255] : [240, 224, 196, 255]);
  }
  return d;
}

/** Hand over hand: his top half goes `up`, his back legs come `after`, and the two front paws take turns. */
function climbing(d, up, after, reach) {
  const out = cellOf();
  const [chest, hips] = [31, 46];
  const dy = (y) => Math.round(y <= chest ? -up : y >= hips ? -after : -up + ((y - chest) / (hips - chest)) * (up - after));
  for (let y = 0; y < N; y++) {
    // Every row of the new picture looks up which row of him it is.
    let from = y;
    for (let s = N - 1; s >= 0; s--) if (s + dy(s) <= y) { from = s; break; }
    for (let x = 0; x < N; x++) put(out, x, y, d, (from * N + x) * 4);
  }
  if (!reach) return out;
  const paws = new Uint8ClampedArray(out);
  const [high, low] = [[44, 19 - up, 53, 27 - up], [42, 28 - up, 51, 34 - up]];
  for (const b of [high, low]) each(b, (x, y) => clear(paws, x, y));
  for (const [b, by] of [[low, reach], [high, -reach]]) each(b, (x, y) => put(paws, x, y + by, out, (y * N + x) * 4));
  // The arm is still joined on.
  for (const [b, by] of [[low, reach], [high, -reach]]) for (let y = b[1]; y < b[3]; y++) if (paws[(y * N + b[0]) * 4 + 3] === 0) put(paws, b[0], y, out, (Math.max(b[1], Math.min(b[3] - 1, y - by)) * N + b[0]) * 4);
  return paws;
}

/** Moves the feet without moving the cat: what a creep looks like with your belly on the floor. */
function shuffle(d, line, dx) {
  const out = new Uint8ClampedArray(d);
  each([0, line, N, N], (x, y) => clear(out, x, y));
  each([0, line, N, N], (x, y) => put(out, x + (x > 32 ? dx : -dx), y, d, (y * N + x) * 4));
  // No daylight between a leg and its cat.
  for (let x = 0; x < N; x++) if (out[(line * N + x) * 4 + 3] === 0 && out[((line - 1) * N + x) * 4 + 3] && out[((line + 1) * N + x) * 4 + 3]) put(out, x, line, d, ((line - 1) * N + x) * 4);
  return out;
}

const SIT = [28, 0, 56, 30]; // the sitting head in cell 8
const SIT_NECK = [41, 29];
const TAIL_SIT = [28, 0, 62, 31]; // and in cell 9
const LOW = [36, 42, 55, 57]; // the crouching head in cell 12

export const POSES = [
  "blink", "blinkTail", "nap", "loaf",
  "lookUp", "lookDown", "lookBack", "stare", "earsFlat", "lick", "lickDown", "swatUp", "swatHit",
  "stretch", "stretchDeep", "brace", "pushOff", "thud", "teeterBack", "teeterOver", "creepA", "creepB", "windBlown", "squintSit", "climbReach", "climbGather",
  ...Object.keys(BETWEEN),
];

/** `at(cell)` gives a copy of one cleaned cell. Returns every extra pose, by name. */
export function makePoses(at) {
  const nap = closeEyes(at(12));
  const loaf = new Uint8ClampedArray(nap);
  each([50, 56, N, N], (x, y) => clear(loaf, x, y)); // the front paws, put away
  // The only front-on face he has is the happy one. Shut the mouth and it is a stare.
  const front = at(15);
  const face = cellOf();
  each([26, 6, 48, 29], (x, y) => {
    const i = (y * N + x) * 4;
    const mouth = front[i] > front[i + 1] + 50 && y > 19;
    if (mouth) front.set(PAW, i);
    if (y > 19 && (x < 29 || x > 44 || y > 26)) return; // not his arms
    put(face, x + 4, y + 3, front, i);
  });
  const LEG = [44, 45, 40, 48, 63]; // hip x, y, then the leg's left, right and paw
  const licking = (dy) => lift(
    withHead(at(8), SIT, SIT_NECK, { dx: 0, dy: 4 + dy, turn: 0.42, eyes: closeEyes }),
    at(8), LEG, [45, 43], -2.55 + dy * 0.09,
  );
  const reach = (head, turn, at0) => lift(withHead(at(9), TAIL_SIT, [43, 30], head), at(9), [46, 46, 43, 50, 62], at0, turn);
  const low = at(12);
  const flatLow = earsBack(low, [LOW[0], 42, LOW[2], 48], 48, 2);
  return {
    blink: closeEyes(at(8)),
    blinkTail: closeEyes(at(9)),
    nap,
    loaf,
    lookUp: withHead(at(8), SIT, SIT_NECK, { dx: -1, turn: -0.36 }),
    lookDown: withHead(at(8), SIT, SIT_NECK, { dx: 1, dy: 2, turn: 0.3 }),
    lookBack: withHead(at(9), TAIL_SIT, [43, 30], { mirror: true, dx: -1 }),
    stare: withHead(at(8), SIT, SIT_NECK, { from: face }),
    earsFlat: earsBack(at(8), [28, 0, 56, 14], 14, 4),
    squintSit: closeEyes(earsBack(at(8), [28, 0, 56, 14], 14, 4), true),
    lick: licking(0),
    lickDown: licking(2),
    swatUp: reach({ turn: -0.18 }, -2.5, [47, 42]),
    swatHit: reach({ dx: 1, turn: 0.1 }, -1.5, [46, 42]),
    stretch: smoothBack(columns(low, (x) => 1 + 0.42 * Math.max(0, Math.min(1, (40 - x) / 20))), 18, 36),
    stretchDeep: closeEyes(smoothBack(columns(low, (x) => 1 + 0.66 * Math.max(0, Math.min(1, (42 - x) / 20))), 18, 36)),
    brace: shear(at(2), -9),
    pushOff: shear(at(3), 6),
    thud: closeEyes(columns(flatLow, (x) => 0.82 + 0.1 * Math.abs(x - 32) / 32)),
    teeterBack: shear(at(7), -7),
    teeterOver: shear(at(7), 5),
    creepA: shuffle(columns(flatLow, () => 0.9), 59, 2),
    creepB: shuffle(columns(flatLow, () => 0.86), 59, -1),
    climbReach: climbing(at(13), 4, 0, 2),
    climbGather: climbing(at(13), 0, 4, -2),
    windBlown: closeEyes(new Uint8ClampedArray(flatLow), true),
    ...Object.fromEntries(Object.entries(BETWEEN).map(([name, [a, b, u]]) => [name, between(at(a), a, b, u)])),
  };
}
