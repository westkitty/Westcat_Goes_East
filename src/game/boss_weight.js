/**
 * How heavy the bosses look. Every move sinks back before it goes, reaches along the way it is
 * going, and rocks to a stop afterwards. Only the picture: when he strikes, where he is and what
 * he can hit are decided in boss_brains.js and gimmicks.js, and none of that is asked to wait.
 *
 *   lean  how far his top half goes, forwards being more than 0. His feet stay where they are.
 *   tall, wide  1 is how he was painted.
 */
import { TELL } from "./boss_brains.js";

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (u) => { const v = clamp01(u); return v * v * (3 - 2 * v); };
export const REST = { lean: 0, tall: 1, wide: 1 };

/** Sinking back: most of the way early, held, and the last of it just before he goes. */
export const windUp = (u) => 0.62 * ease(u / 0.5) + 0.38 * ease((u - 0.7) / 0.3);
const gone = (t, seconds) => 1 - ease(t / seconds);

/** How much each wind-up takes out of him. The ones that are all breath swell instead, in boss_draw.js. */
const EFFORT = { run: 0.45, hop: 0.9, slide: 0.8, swing: 0.8, throw: 0.85, rush: 1, slam: 1.15, roll: 0.6, puff: 0.5, gust: 0.55, twister: 0.6, breath: 0.6, hiccup: 0.4, taste: 0.2 };
/** Blowing and throwing send the weight forwards, and it comes back. */
const FLING = { swing: 1.2, throw: 1.1, puff: 0.7, gust: 0.85, twister: 0.9 };

/** What shape he is trying to be, at this moment of this move. */
export function shapeFor(b) {
  if (b.passed || b.glued || b.walking || !b.phase) return REST;
  if (b.climb) return { lean: 0.05, tall: 1.06, wide: 0.96 };
  if (b.phase === "tell") {
    const w = windUp(b.t / (TELL[b.state] || 1)) * (EFFORT[b.state] || 0);
    return { lean: -0.17 * w, tall: 1 - 0.13 * w, wide: 1 + 0.08 * w };
  }
  const t = b.t;
  if (FLING[b.state]) {
    const k = FLING[b.state] * gone(t - 0.08, 0.3);
    return { lean: 0.2 * k, tall: 1 - 0.03 * k, wide: 1 + 0.07 * k };
  }
  switch (b.state) {
    case "run": return { lean: 0.07 + 0.08 * gone(t, 0.3), tall: 1, wide: 1 };
    case "rush": case "slide": { const k = gone(t, 0.4); return { lean: 0.05 + 0.1 * k, tall: 1 - 0.07 * k, wide: 1 + 0.12 * k }; }
    case "hop": case "slam": {
      if (b.slammed) return REST;
      // Long while he is quick, himself again at the top, gathered in for the ground.
      const quick = Math.abs(Math.cos(clamp01(t / 0.55) * Math.PI));
      return { lean: t < 0.275 ? 0.1 * quick : -0.05 * quick, tall: 1 + 0.12 * quick, wide: 1 - 0.07 * quick };
    }
    case "breath": return { lean: -0.05, tall: 1, wide: 1 };
    case "winded": return { lean: 0.05, tall: 0.97, wide: 1.02 };
    default: return REST;
  }
}

/** The shapes a knock puts him in at once; he rocks back out of them by himself. */
const KNOCK = { land: { tall: 0.8, wide: 1.13 }, slam: { tall: 0.68, wide: 1.22, lean: 0.06 }, stop: { lean: 0.26, tall: 0.95 }, trod: { tall: 0.72, wide: 1.16 }, hiccup: { tall: 1.12, wide: 0.93, lean: -0.1 } };

/** What has just happened to him, from what he was doing a picture ago. */
export function knockOf(was, b) {
  if (!was) return null;
  if (b.glued) return null; // syrup is a different sort of stopping
  if ((b.hurtTimer || 0) > was.hurt + 0.05) return "trod";
  if (b.slammed && b.state === "slam" && !was.slammed) return "slam";
  if (was.climb && !b.climb) return "land";
  if (was.phase === "act" && !(b.state === was.state && b.phase === "act")) {
    if (was.state === "hop") return "land";
    if (["run", "rush", "slide", "roll"].includes(was.state)) return "stop";
  }
  if (b.state === "hiccup" && b.phase === "act" && was.phase === "tell") return "hiccup";
  return null;
}
const remembered = (b) => ({ state: b.state, phase: b.phase, slammed: Boolean(b.slammed), climb: Boolean(b.climb), hurt: b.hurtTimer || 0 });

const PULL = 23; // how quickly he answers
const LOOSE = 0.42; // under 1 he goes past it and comes back
/** Moves `body` towards `want` as something heavy would. `calm` gets there without rocking. */
export function settle(body, want, dt, calm = false, pull = PULL) {
  const n = Math.max(1, Math.ceil(dt * 120));
  const h = dt / n;
  const speed = (body.speed ??= {});
  for (const k of Object.keys(want)) {
    body[k] ??= want[k];
    if (calm) { body[k] += (want[k] - body[k]) * (1 - Math.exp(-14 * dt)); continue; }
    for (let i = 0; i < n; i++) {
      speed[k] = (speed[k] || 0) + ((want[k] - body[k]) * pull * pull - 2 * LOOSE * pull * (speed[k] || 0)) * h;
      body[k] += speed[k] * h;
    }
  }
  return body;
}

/** One picture's worth of the otter or the squirrel. Returns [body, what just hit the floor, if anything]. */
export function weigh(b, dt, calm = false) {
  const body = (b.body ??= { ...REST, speed: {} });
  const knock = knockOf(body.was, b);
  body.was = remembered(b);
  if (knock && !calm) {
    Object.assign(body, KNOCK[knock]);
    for (const k of Object.keys(KNOCK[knock])) body.speed[k] = 0;
  }
  settle(body, shapeFor(b), dt, calm);
  return [body, knock];
}

/** Draws with the feet nailed down and everything above them pushed over. `dir` is the way he faces. */
export function leaning(ctx, x, foot, lean, dir, draw) {
  if (Math.abs(lean) < 0.008) return draw();
  ctx.save();
  ctx.translate(x, foot);
  ctx.transform(1, 0, -lean * dir, 1, 0, 0);
  ctx.translate(-x, -foot);
  const out = draw();
  ctx.restore();
  return out;
}

/* ---------- The Owl ---------- */

/** `tip` is nose down in the air; `lean` is the same thing with its feet on something; `lift` is up. */
export const OWL_REST = { tip: 0, lean: 0, lift: 0, tall: 1, wide: 1 };
/** `toRest` is how far it still has to go to its landing place; `aim` is the crystal it is about to throw. */
export function owlShape(o, { toRest = Infinity, aim = 0 } = {}) {
  switch (o.state) {
    case "aim": { const u = ease(1 - o.timer / (o.zone?.aim || 1.2)); return { ...OWL_REST, tip: -0.1 * u, lift: 3 * u }; }
    // Up and back, wings high, for as long as it has always waited.
    case "lock": { const u = windUp(1 - o.timer / 0.4); return { ...OWL_REST, tip: -0.12 - 0.16 * u, lift: 3 + 9 * u, tall: 1 - 0.07 * u, wide: 1 + 0.04 * u }; }
    case "dive": return { ...OWL_REST, tip: 0.3, tall: 0.95, wide: 1.1 };
    case "skim": return { ...OWL_REST, tip: -0.1, wide: 1.05 };
    case "landing": { const u = ease((130 - toRest) / 100); return { ...OWL_REST, tip: 0.12 - 0.34 * u, tall: 1 + 0.05 * u, wide: 1 + 0.04 * u }; }
    default: {
      if (o.stands && aim > 0) { const u = windUp(1 - aim); return { ...OWL_REST, lean: -0.13 * u, tall: 1 - 0.07 * u, wide: 1 + 0.04 * u }; }
      return OWL_REST;
    }
  }
}
/** Wings still out, then down on its haunches, then up straight, before it makes itself a ball. */
export const satCell = (s) => (s < 0.18 ? 1 : s < 0.5 ? 2 : s < 1 ? 4 : null);
