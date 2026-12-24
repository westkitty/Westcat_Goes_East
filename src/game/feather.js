/**
 * Why the Owl minds. The old stone at the end of the trestle is where it keeps its one good
 * feather, the crystal one that makes bridges out of nothing. Smudge touches the stone, the bridge
 * comes, and the feather comes away on his back. He hasn't noticed. The Owl has. It wants it back
 * from there to the Estuary, where he walks past, and it floats home.
 */
import { drawSheet } from "./sheets.js";

const CATCH = 1.15; // out of the stone and on to him
const HOME = 1.5; // off him and home
const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (u) => u * u * (3 - 2 * u);

/** Has he got it on him in this place? */
export function hasFeather(state) {
  const { level } = state;
  if (level.levelId === "owl_finale") return state.featherHome === undefined;
  return Boolean(level.resonator?.activated);
}

const GIVEN = { who: "owl_npc", speaker: "The Owl", line: "\"Oh. ...Thank you. It's the only one I can't grow again.\"" };

export function stepFeather(state, dt, say, sfx) {
  const { level, player } = state;
  if (level.resonator?.activated) {
    const was = state.featherT ?? (state.elapsed < 1 ? 9 : 0); // came back to a lantern: he has it already
    state.featherT = was + dt;
    if (was < CATCH && state.featherT >= CATCH) sfx?.clink?.(3);
  }
  const { boss } = state;
  if (level.finaleRound !== 3 || !boss) return;
  if (state.featherHome === undefined) {
    if (!boss.landed || Math.abs(player.x + player.w / 2 - state.world.owl.x) > 74) return;
    state.featherHome = 0;
    state.featherFrom = { x: player.x + player.w / 2, y: player.y + 8 };
    sfx?.coin?.(4);
    return;
  }
  const was = state.featherHome;
  state.featherHome += dt;
  if (was < HOME && state.featherHome >= HOME) {
    sfx?.resonator?.();
    say(GIVEN);
    state.companionCueTimer = 4.4;
  }
}

function feather(ctx, drawGlow, x, y, turn, t, scale = 0.5) {
  drawGlow(ctx, Math.round(x), Math.round(y), 20 + Math.round(Math.sin(t * 3) * 3), "teal", "rgba(69, 224, 208, 0.5)");
  drawSheet(ctx, "ss_owl_props", 0, x, y + 14, { scale, rotation: turn, air: true });
}

/** `x, y` is the middle of his feet on the screen. */
export function drawFeather(ctx, state, cam, x, y, t, drawGlow) {
  const { level, player } = state;
  const calm = state.settings?.reducedMotion;
  if (hasFeather(state) && !state.hideCat) {
    const face = player.facing || 1;
    const [bx, by] = [x - face * 9, y - 27];
    const sway = calm ? 0 : Math.sin(t * 3.2) * 0.12 - (player.vx || 0) * 0.0012 * face;
    const u = state.featherT === undefined ? 1 : clamp(state.featherT / CATCH);
    if (u >= 1) return feather(ctx, drawGlow, bx, by, -face * 0.5 + sway, t);
    const r = level.resonator;
    const from = [r.x + 16 - cam.x, r.y + r.h - 40 - cam.y];
    const k = smooth(u);
    return feather(ctx, drawGlow, from[0] + (bx - from[0]) * k, from[1] + (by - from[1]) * k - Math.sin(u * Math.PI) * 66, u * 6, t, 0.5 + Math.sin(u * Math.PI) * 0.4);
  }
  if (state.featherHome === undefined || !state.world?.owl) return;
  const owl = state.world.owl;
  const to = [owl.x - cam.x, level.ground - cam.y - 46];
  const u = clamp(state.featherHome / HOME);
  if (u < 1) {
    const from = [state.featherFrom.x - cam.x, state.featherFrom.y - cam.y];
    const k = smooth(u);
    feather(ctx, drawGlow, from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k - Math.sin(u * Math.PI) * 58, u * 6.3, t, 0.5 + Math.sin(u * Math.PI) * 0.5);
  } else {
    // Home. It lights up a little, and stays lit.
    const since = state.featherHome - HOME;
    drawGlow(ctx, Math.round(to[0]), Math.round(to[1]), Math.round(34 + 60 * Math.max(0, 1 - since) + Math.sin(t * 2) * 3), "teal", "rgba(69, 224, 208, 0.45)");
  }
}
