/**
 * Showing off, briefly. A boss gets two seconds to arrive; the picture settles when he walks
 * in; it leans in when somebody is funny. The clock the rules run on is stopped for an entrance,
 * so nothing in the room is any different afterwards.
 */
import { cueView } from "./director.js";

const INK = "#1c1626";
export const ENTRANCE = 2.1;
const SKIP_AFTER = 0.35;

const BILLING = {
  otter: ["THE EGGPLANT OTTER", "Red briefs. Enormous lungs."],
  squirrel: ["THE MAPLE SYRUP SQUIRREL", "Stuck here. Taking it personally."],
  owl1: ["THE CRYSTALLINE OWL", "It would like a word."],
  owl2: ["THE CRYSTALLINE OWL", "It has brought weather."],
};
const billingFor = (boss) => BILLING[boss.kind === "owl" ? `owl${boss.round || 1}` : boss.kind];
export const metKey = (boss) => `met:${boss.kind === "owl" ? `owl${boss.round || 1}` : boss.kind}`;

/** Has he come far enough to be introduced? Once per visit, on his feet, with the boss about to matter. */
export function readyForEntrance(state) {
  const { boss, player, level } = state;
  if (state.introduced || !boss?.active || boss.defeated || boss.passed || level.quiet || !billingFor(boss)) return false;
  if (state.elapsed < 0.7 || !player.onGround) return false;
  if (boss.kind !== "owl") return Math.abs(boss.x + boss.w / 2 - player.x) < 470;
  // The Owl comes to him. Wait until it is properly in the picture.
  if (player.x < (state.owlTune ?? 0)) return false;
  const x = boss.x + boss.w / 2 - state.camera.x;
  const y = boss.y + boss.h / 2 - state.camera.y;
  return x > 70 && x < 570 && y > 20 && y < 300;
}

export function startEntrance(state, seenBefore) {
  state.introduced = true;
  const { camera, boss, level } = state;
  const clamp = (v, hi) => Math.max(0, Math.min(Math.max(0, hi), v));
  state.entrance = {
    t: 0,
    seenBefore,
    from: { x: camera.x, y: camera.y },
    to: { x: clamp(boss.x + boss.w / 2 - 320, level.width - 640), y: clamp(boss.y + boss.h / 2 - 200, level.height - 360) },
    words: billingFor(boss),
  };
}

const smooth = (u) => u * u * (3 - 2 * u);
/** Returns true while the entrance has the floor. A press moves it along once he has seen it before. */
export function stepEntrance(state, dt, pressed) {
  const e = state.entrance;
  if (!e) return false;
  e.t += dt;
  if (pressed && e.seenBefore && e.t > SKIP_AFTER && e.t < ENTRANCE - 0.35) e.t = ENTRANCE - 0.35;
  const go = smooth(Math.min(1, e.t / 0.45));
  const back = smooth(Math.max(0, Math.min(1, (e.t - (ENTRANCE - 0.4)) / 0.4)));
  const u = go * (1 - back);
  const { camera, boss } = state;
  camera.x = camera.prevX = e.from.x + (e.to.x - e.from.x) * u;
  camera.y = camera.prevY = e.from.y + (e.to.y - e.from.y) * u;
  state.lean = { x: boss.x + boss.w / 2, y: boss.y + boss.h / 2, amount: 0.34 * u, drop: Math.max(0, Math.min(64, 185 - (boss.y + boss.h / 2 - camera.y))) * u }; // and down a little, out from under his own name
  boss.animTime = (boss.animTime || 0) + dt;
  if (e.t < ENTRANCE) return true;
  camera.x = camera.prevX = e.from.x;
  camera.y = camera.prevY = e.from.y;
  state.entrance = state.lean = null;
  return false;
}

/** Dark bars and a name. The name is along the top, with everything else that is said. */
export function drawEntrance(ctx, state, vw, vh) {
  const e = state.entrance;
  if (!e) return;
  const calm = state.settings.reducedMotion;
  const u = calm ? 1 : smooth(Math.min(1, e.t / 0.3)) * smooth(Math.max(0, Math.min(1, (ENTRANCE - e.t) / 0.3)));
  const top = Math.round(66 * u);
  const low = Math.round(26 * u);
  ctx.save();
  ctx.fillStyle = "#100e1c";
  ctx.fillRect(0, 0, vw, top);
  ctx.fillRect(0, vh - low, vw, low);
  ctx.fillStyle = "#ffd447";
  ctx.fillRect(0, top, vw, 2);
  ctx.fillRect(0, vh - low - 2, vw, 2);
  const w = calm ? 1 : smooth(Math.max(0, Math.min(1, (e.t - 0.25) / 0.3)));
  ctx.globalAlpha = w * u;
  ctx.textAlign = "center";
  const slide = Math.round((1 - w) * 40);
  const say = (font, color, text, y, dx) => {
    ctx.font = font;
    ctx.fillStyle = INK;
    for (const [ox, oy] of [[-2, 0], [2, 0], [0, 2], [2, 3]]) ctx.fillText(text, vw / 2 + dx + ox, y + oy);
    ctx.fillStyle = color;
    ctx.fillText(text, vw / 2 + dx, y);
  };
  say("900 24px ui-monospace, Menlo, Consolas, monospace", "#fff3cf", e.words[0], 33, -slide);
  say("bold 13px ui-monospace, Menlo, Consolas, monospace", "#bff4ea", e.words[1], 54, slide);
  ctx.restore();
}

/** Walking in: the picture starts a touch close and lets go. */
export function arrive(state, big) {
  if (state.settings.reducedMotion) return;
  state.arrival = { t: 0, length: big ? 1.7 : 0.9, amount: big ? 0.16 : 0.06 };
}
/** Somebody said something. Lean in, if he is standing about to hear it. */
export function leanIn(state, at) {
  const { player } = state;
  if (state.settings.reducedMotion || state.punch || !at || !player.onGround || Math.abs(player.vx) > 50) return;
  state.punch = { x: (at.x + player.x) / 2, y: (at.y + player.y) / 2, t: 0, length: 2.6, amount: 0.07 };
}
export function stepArrival(state, dt) {
  const a = state.arrival;
  if (!a) return;
  a.t += dt;
  if (a.t >= a.length) state.arrival = null;
}
/** Every reason the finished picture might be drawn closer, as one zoom towards one point. */
export function closeness(state) {
  if (state.lean) return { ...state.lean, zoom: 1 + state.lean.amount };
  const cue = cueView(state);
  if (cue) return cue;
  const p = state.punch;
  if (p) return { x: p.x, y: p.y, zoom: 1 + p.amount * Math.sin(Math.PI * Math.min(1, p.t / p.length) ** 0.6) };
  const a = state.arrival;
  if (a) return { x: state.player.x + 14, y: state.player.y + 10, zoom: 1 + a.amount * (1 - smooth(a.t / a.length)) };
  return null;
}
