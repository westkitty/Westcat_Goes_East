/**
 * Runs the big moments. One short script says what the picture, the time, the sound and the
 * controller do, and this does all of it together:
 *   { x, y, zoom, seconds, slow, bars, soft, rumble, hit, breath }
 * Nothing in here changes a rule. With Less motion on, the pictures stay put and the sound still plays.
 */
import { BIG, roomAt } from "./score.js";

const smooth = (u) => u * u * (3 - 2 * u);
const clamp01 = (v) => Math.max(0, Math.min(1, v));
/** In fast, out slowly. */
const shape = (t, length) => smooth(clamp01(t / Math.min(0.16, length * 0.2))) * smooth(clamp01((length - t) / Math.min(0.45, length * 0.5)));

export function direct(state, script, audio, rumble) {
  const calm = Boolean(state.settings?.reducedMotion);
  if (script.hit) audio?.sfx.bigHit?.(script.hit);
  if (script.rumble) rumble?.(script.rumble);
  if (calm) return;
  if (script.slow) state.slowmo = Math.max(state.slowmo || 0, script.slow);
  const now = state.cue;
  // A small moment never cuts a big one short.
  if (now && now.t < now.seconds * 0.7 && (now.zoom || 0) > (script.zoom || 0)) return;
  state.cue = { ...script, seconds: script.seconds ?? 0.9, t: 0 };
}

export function stepDirector(state, dt, audio, rumble) {
  const { cue } = state;
  if (cue && (cue.t += dt) >= cue.seconds) state.cue = null;
  const bars = state.cue?.bars ? shape(state.cue.t, state.cue.seconds) : 0;
  state.bars = bars;
  enterBigRoom(state, dt, audio, rumble);
}

/** One beat of nothing at all, and then the whole band. Once per visit. */
function enterBigRoom(state, dt, audio, rumble) {
  const { level, player } = state;
  const big = BIG[level.key];
  if (!big) return;
  if (state.bigIn > 0 && (state.bigIn -= dt) <= 0) {
    direct(state, { x: player.x + 14, y: player.y, seconds: 1.5, bars: true, hit: level.levelId, rumble: "swell" }, audio, rumble);
    return;
  }
  const here = roomAt(level, player.x);
  if (state.bigSeen?.[here] || state.leaving || ![].concat(big).includes(here)) return;
  (state.bigSeen ??= {})[here] = true;
  if (state.elapsed < 0.5) return; // set down in the middle of it by a lantern: no fuss
  const { bpm = 100 } = audio?.beat?.() || {};
  state.bigIn = Math.min(0.75, Math.max(0.4, 60 / bpm));
  audio?.silence?.(state.bigIn);
}

/** How close the finished picture is drawn, and towards where. */
export function cueView(state) {
  const c = state.cue;
  if (!c?.zoom) return null;
  return { x: c.x, y: c.y, zoom: 1 + c.zoom * shape(c.t, c.seconds) };
}

/** Far hills go a little soft while something close is being looked at. */
export const softness = (state) => (state.entrance ? 1 : state.cue?.soft ? shape(state.cue.t, state.cue.seconds) : 0);

/** Thin dark bars. The hearts and the words sit on top of them. */
export function drawBars(ctx, state, vw, vh) {
  const h = Math.round(20 * (state.bars || 0));
  if (h < 1) return;
  ctx.fillStyle = "#100e1c";
  ctx.fillRect(0, 0, vw, h);
  ctx.fillRect(0, vh - h, vw, h);
}

/** Notices things for him: a secret, a boss, the way out. Only once he has stopped. */
const LOOKS = 1.1;
export function hintFor(state, secret) {
  const { player, level, boss, feel, input } = state;
  if (!feel || state.settings?.reducedMotion || feel.still < LOOKS || feel.still > LOOKS + 3.2 || input?.moveX || state.entrance) return null;
  const at = { x: player.x + player.w / 2, y: player.y + player.h / 2 };
  const see = [];
  if (secret && !secret.found) see.push([secret.x, secret.y - 20, 460]);
  if (boss?.active && !boss.passed && !boss.defeated) see.push([boss.x + boss.w / 2, boss.y + boss.h / 2, 620]);
  if (level.goal) see.push([level.goal.x + 16, level.goal.y + 30, 560]);
  for (const [x, y, far] of see) {
    const dx = x - at.x;
    const dy = y - at.y;
    const d = Math.hypot(dx, dy);
    if (d < 130 || d > far) continue;
    const reach = Math.min(120, d * 0.34);
    return { x: (dx / d) * reach, y: (dy / d) * reach * 0.7 };
  }
  return null;
}
