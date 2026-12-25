/**
 * Showing off, briefly. A boss gets two seconds to arrive; the picture settles when he walks
 * in; it leans in when somebody is funny. The clock the rules run on is stopped for an entrance,
 * so nothing in the room is any different afterwards.
 */
import { isGoalOpen } from "./goal.js";
import { named } from "./lettering.js";
import { drawSheet, picture } from "./sheets.js";
import { cueView } from "./director.js";
import { readingTime } from "../ui/reading.js";

const INK = "#1c1626";
export const ENTRANCE = 3.1;
const SKIP_AFTER = 0.35;

const BILLING = {
  otter: ["THE EGGPLANT OTTER", "Red briefs. Enormous lungs."],
  squirrel: ["THE MAPLE SYRUP SQUIRREL", "Stuck here. Taking it personally."],
  owl1: ["THE CRYSTALLINE OWL", "You have its feather on your back."],
  owl2: ["THE CRYSTALLINE OWL", "It still wants its feather."],
};
/** What each of them has to say about it, said to his face, with the picture held until it has been said. */
const SPEECH = {
  otter: { who: "otter", speaker: "The Eggplant Otter", line: "\"Hey! You need to get out of here! This is a private meeting!\"" },
  squirrel: { who: "squirrel", speaker: "The Maple Syrup Squirrel", line: "\"That was MY tap! That was MY syrup! Now NOBODY leaves this tree!\"" },
  owl1: { who: "owl_npc", speaker: "The Owl", line: "\"I only want my feather. It makes the bridges. It's on YOUR back.\"" },
  owl2: { who: "owl_npc", speaker: "The Owl", line: "\"You broke my trees. You took my feather. You haven't even NOTICED!\"" },
};
const HOLD_AT = 1.75;
const AGAIN = { otter: "Oh. You. He's been practising.", squirrel: "He remembers. He wrote it down.", owl: "About the feather. Again." };
const nameOf = (boss) => (boss.kind === "owl" ? `owl${boss.round || 1}` : boss.kind);
const billingFor = (boss) => BILLING[nameOf(boss)];
export const speechOf = (boss) => SPEECH[nameOf(boss)] || null;
export const metKey = (boss) => `met:${boss.kind === "owl" ? `owl${boss.round || 1}` : boss.kind}`;

/** Has he come far enough to be introduced? Once per visit, on his feet, with the boss about to matter. */
export function readyForEntrance(state) {
  const { boss, player, level } = state;
  if (state.introduced || !boss?.active || boss.passed || level.quiet || !billingFor(boss)) return false;
  if (state.elapsed < 0.7 || !player.onGround) return false;
  if (state.world?.owl?.unseen) return false; // it is busy being an eclipse
  if (boss.kind !== "owl") return Math.abs(boss.x + boss.w / 2 - player.x) < (boss.kind === "otter" ? 760 : 470); // the otter has something to say the moment he walks in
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
    // Somebody he has met before is not introduced twice.
    words: seenBefore ? [billingFor(boss)[0], AGAIN[boss.kind]] : billingFor(boss),
  };
}

const smooth = (u) => u * u * (3 - 2 * u);
/** Is he waiting for somebody to finish talking? */
export const heldForWords = (state) => Boolean(state.entrance?.saidFor > 0.6 && !state.entrance.spoken);
/** Returns true while the entrance has the floor. A press moves it along once he has seen it before. */
export function stepEntrance(state, dt, pressed, say = null) {
  const e = state.entrance;
  if (!e) return false;
  const words = say && !e.spoken ? speechOf(state.boss) : null;
  if (words && (e.t + dt >= HOLD_AT || (pressed && e.seenBefore && e.t > SKIP_AFTER))) {
    e.t = HOLD_AT;
    if (e.saidFor === undefined) {
      e.saidFor = 0;
      pressed = false;
      say(words);
    }
    e.saidFor += dt;
    if (e.saidFor < readingTime(words.line, 3) && !(pressed && e.saidFor > 0.6)) return true;
    e.spoken = true;
    pressed = false;
    say(null);
  }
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

const FACE = { otter: "ss_otter_closeup", squirrel: "ss_squirrel_closeup", owl1: "ss_owl_closeup_day", owl2: "ss_owl_closeup_storm" };
const PLATE = { otter: 0, squirrel: 1, owl: 2 };
/** Seconds in: his face fills the picture, then we go back to the room and he is standing there. */
const CLOSE = [0.42, 2.05];
export const closeUpNow = (state) => Boolean(state.entrance && state.entrance.t > CLOSE[0] && state.entrance.t < CLOSE[1]);

/** His face, dark bars, and his name on its own piece of wood, along the top like everything else that is said. */
export function drawEntrance(ctx, state, vw, vh) {
  const e = state.entrance;
  if (!e) return;
  const calm = state.settings.reducedMotion;
  const { boss } = state;
  const u = calm ? 1 : smooth(Math.min(1, e.t / 0.3)) * smooth(Math.max(0, Math.min(1, (ENTRANCE - e.t) / 0.3)));
  const face = picture(FACE[boss.kind === "owl" ? `owl${boss.round}` : boss.kind]);
  if (face && e.t > CLOSE[0] - 0.12 && e.t < CLOSE[1] + 0.12) {
    // Coming slowly closer the whole time. It wipes in from his side and out the other.
    const k = (e.t - CLOSE[0]) / (CLOSE[1] - CLOSE[0]);
    const zoom = calm ? 1 : 1.04 + Math.max(0, k) * 0.09;
    const open = Math.min(1, (e.t - CLOSE[0] + 0.12) / 0.2);
    const shut = Math.max(0, (e.t - CLOSE[1]) / 0.12);
    ctx.save();
    ctx.beginPath();
    ctx.rect(vw * shut, 0, vw * (open - shut), vh);
    ctx.clip();
    const w = vw * zoom;
    const h = vw * 0.5625 * zoom;
    const jolt = calm ? 0 : Math.max(0, 1 - k * 6) * Math.sin(e.t * 70) * 3;
    ctx.drawImage(face, Math.round((vw - w) / 2 + jolt), Math.round((vh - h) / 2 + 10), Math.round(w), Math.round(h));
    if (boss.kind === "owl") {
      // The same blue as the one he has been running from.
      ctx.globalCompositeOperation = "soft-light";
      ctx.fillStyle = "rgba(58, 132, 224, 0.62)";
      ctx.fillRect(0, 0, vw, vh);
    }
    ctx.restore();
  }
  const low = Math.round(24 * u);
  ctx.save();
  ctx.fillStyle = "#100e1c";
  ctx.fillRect(0, 0, vw, low);
  ctx.fillRect(0, vh - low, vw, low);
  // The nameplate drops in, swings once and hangs there.
  const drop = calm ? 1 : Math.max(0, Math.min(1, (e.t - 0.55) / 0.24));
  if (drop > 0) {
    const settle = calm ? 0 : Math.exp(-(e.t - 0.79) * 5) * Math.sin((e.t - 0.79) * 17) * (drop >= 1 ? 1 : 0);
    ctx.translate(vw / 2, -70 + drop * drop * 72 - (1 - u) * 90 * (e.t > 2 ? 1 : 0) - Math.min(1, (e.saidFor || 0) / 0.25) * 170); // and out of the way of the words
    ctx.rotate(settle * 0.035);
    for (const x of [-140, 140]) {
      ctx.fillStyle = INK;
      ctx.fillRect(x - 2, -40, 4, 54);
      ctx.fillStyle = "#b08d57";
      ctx.fillRect(x - 1, -40, 2, 54);
    }
    drawSheet(ctx, "ss_nameplates", PLATE[boss.kind], 0, 68, { scaleX: 1.5, scaleY: 1.42 });
    ctx.textAlign = "center";
    const cut = (font, color, text, y, edge) => {
      ctx.font = font;
      ctx.fillStyle = edge;
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 2]]) ctx.fillText(text, ox, y + oy);
      ctx.fillStyle = color;
      ctx.fillText(text, 0, y);
    };
    cut(named(18, true), "#fff3cf", e.words[0].replace(/^THE /, ""), 41, INK);
    cut(named(12), "#bff4ea", e.words[1], 84, INK);
  }
  ctx.restore();
}

/** Walking in: the picture starts a touch close and a little further on, and drifts back to him as it lets go. */
export function arrive(state, big) {
  if (state.settings.reducedMotion) return;
  state.arrival = { t: 0, length: big ? 2 : 1.6, amount: big ? 0.16 : 0.1 };
}
/** Somebody said something. Lean in, if he is standing about to hear it. */
export function leanIn(state, at) {
  const { player } = state;
  if (state.settings.reducedMotion || state.punch || !at || !player.onGround || Math.abs(player.vx) > 50) return;
  state.punch = { x: (at.x + player.x) / 2, y: (at.y + player.y) / 2, t: 0, length: 2.6, amount: 0.07 };
}
export function stepArrival(state, dt) {
  const { level, player } = state;
  // The last few steps to an open way out, the picture leans that way with him.
  const g = !state.settings?.reducedMotion && player && level?.goal && isGoalOpen(level, state.boss) ? level.goal : null;
  const near = !g || state.arrival ? 0 : state.leaving ? 1 : Math.abs(g.y + (g.h || 0) - player.y - player.h) > 90 ? 0 : Math.max(0, 1 - Math.abs(g.x - player.x) / 150) * 0.55;
  state.wayOut = (state.wayOut || 0) + (near - (state.wayOut || 0)) * Math.min(1, dt * (state.leaving ? 7 : 4));
  const a = state.arrival;
  if (!a) return;
  // Off he goes: it hurries, so what is ahead is all there.
  a.t += dt * (Math.abs(player?.vx || 0) > 60 ? 2 : 1);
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
  if (a) {
    const left = 1 - smooth(Math.min(1, a.t / a.length));
    return { x: state.player.x + 14 + 300 * left, y: state.player.y + 10, zoom: 1 + a.amount * left };
  }
  const g = state.level?.goal;
  if (state.wayOut > 0.01 && g) {
    // Once the curtain is all but shut it comes back to the middle, so the two halves meet where the next room parts them.
    const shut = state.leaving && state.feel ? smooth(Math.max(0, Math.min(1, state.feel.iris.t * 2 - 1))) : 0;
    const at = g.x + (g.w || 0) / 2;
    return { x: at + ((state.camera?.x ?? at - 320) + 320 - at) * shut, y: g.y, zoom: 1 + 0.1 * state.wayOut };
  }
  return null;
}
