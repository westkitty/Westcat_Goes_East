/**
 * The world keeps time. Anything that hangs, stands or dangles asks here how far it leans,
 * and everything leans together with the song.
 */
import { sincePicture } from "./between.js";

let at = 0;
let much = 1;
/** Told once a picture where the music has got to, in beats. */
export function keepTime(beat, { calm = false, loud = 1 } = {}) {
  if (beat) at = beat.n + beat.u;
  much = calm ? 0 : loud;
}
/** -1 to 1. One lean every beat, a touch quicker through the middle, like somebody nodding. */
export function sway(offset = 0, slow = 2) {
  const u = at / slow + offset;
  const s = Math.sin(u * Math.PI * 2);
  return Math.sign(s) * Math.abs(s) ** 0.7 * much;
}
/** Nobody is a sheet of paper. Going from one way to the other takes a moment, and passes through the middle. */
export function turning(who, want) {
  who.face ??= want;
  who.face = Math.max(-1, Math.min(1, who.face + Math.sign(want - who.face) * 12 * sincePicture()));
  return Math.abs(who.face) < 0.35 ? 0.35 * want : who.face;
}
/** 1 on the beat, falling away to 0 before the next. */
export const pulse = () => (much ? (1 - (at - Math.floor(at))) ** 3 : 0);
