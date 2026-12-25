/**
 * Sit still long enough at the Bay and the gulls decide he is furniture. They glide down beside
 * him one at a time, the last one onto his back, and leave the moment he moves. Looks only.
 */
import { isNapping } from "./feel.js";

const DOWN = 1.7;
const AWAY = 1.3;
const SPOTS = [{ dx: 52, wait: 0.4 }, { dx: -46, wait: 1.9 }, { dx: 84, wait: 3.6 }, { dx: 2, wait: 6, back: true }];

/** Is there floor at his feet out there? Nobody lands on air. */
const solidAt = (level, x, feet) => level.platforms.some((p) => !p.hidden && !p.vx && !p.glide && Math.abs(p.y - feet) < 3 && x > p.x + 6 && x < p.x + p.w - 6);

export function stepGulls(state, dt) {
  const { level, player, feel } = state;
  if (level.levelId !== "epilogue" || !feel) return;
  state.gulls ??= [];
  const asleep = isNapping(feel) && !(state.bed?.lying > 0); // not in his own bed
  if (!asleep) {
    state.gullWait = 0;
    for (const g of state.gulls) if (g.away === undefined) Object.assign(g, { away: 0, fromU: Math.min(1, g.t / DOWN) });
  } else {
    state.gullWait = (state.gullWait || 0) + dt;
    const feet = player.y + player.h;
    const mid = player.x + player.w / 2;
    SPOTS.forEach((s, i) => {
      if (state.gullWait < s.wait || state.gulls.some((g) => g.i === i && g.away === undefined)) return;
      if (!s.back && !solidAt(level, mid + s.dx, feet)) return;
      state.gulls.push({ i, x: mid + s.dx, y: s.back ? feet - 21 : feet, side: s.dx < 0 ? -1 : 1, t: 0 });
    });
  }
  for (const g of state.gulls) {
    if (g.away === undefined) g.t += dt;
    else g.away += dt;
  }
  state.gulls = state.gulls.filter((g) => !(g.away > AWAY));
}

/** Where one is, and whether it is standing. */
export function gullAt(g) {
  const ease = (u) => 1 - (1 - u) ** 2;
  const down = g.away === undefined ? Math.min(1, g.t / DOWN) : g.fromU;
  const x = g.x + g.side * 210 * (1 - ease(down));
  const y = g.y - 190 * (1 - ease(down));
  if (g.away === undefined) return { x, y, standing: down >= 1, facing: -g.side };
  const u = g.away / AWAY;
  return { x: x + g.side * u * 260, y: y - u * u * 120 - u * 90, standing: false, facing: g.side };
}
