/**
 * The estuary begins with Timbit putting him down. Nobody but Smudge sees who is doing it. The Owl is
 * there already, standing quite still, and it has something to say before it tries once more.
 */
import { contactShadow } from "./companions.js";
import { drawCast } from "./cast.js";
import { drawSheet, loopCell } from "./sheets.js";
import { readingTime } from "../ui/reading.js";

export const SET_DOWN = { land: 2.5, talk: 3.5, off: 1.5 };
const WORDS = { who: "owl_npc", speaker: "The Owl", line: "\"Please. I'm very tired. I only want my feather.\"" };
const HIGH = 250;
const AWAY = 300; // how far in front of him it is standing
const smooth = (u) => u * u * (3 - 2 * u);
const clamp = (v) => Math.max(0, Math.min(1, v));

export function startSetDown(state) {
  state.setDown = { t: 0, x: state.player.x + state.player.w / 2 };
  state.hideCat = true;
  state.player.facing = 1;
  if (state.world?.owl) state.world.owl.unseen = true;
}

/** True while it is going on. The clock waits at the words until they have been read, or a press. */
export function stepSetDown(state, dt, pressed, say, sfx) {
  const s = state.setDown;
  const was = s.t;
  s.t += dt;
  if (was < 0.05 && s.t >= 0.05) sfx?.whoosh?.(0.4);
  if (was < SET_DOWN.land && s.t >= SET_DOWN.land) {
    state.hideCat = false;
    sfx?.land?.(0.4);
    sfx?.clink?.(7);
  }
  if (s.t >= SET_DOWN.talk && !s.spoken) {
    s.t = SET_DOWN.talk;
    if (s.saidFor === undefined) {
      s.saidFor = 0;
      say(WORDS);
    }
    s.saidFor += dt;
    if (s.saidFor < readingTime(WORDS.line, 4) && !(pressed && s.saidFor > 0.6)) return true;
    s.spoken = true;
    say(null);
    sfx?.whoosh?.(1);
  }
  if (s.t < SET_DOWN.talk + SET_DOWN.off) return true;
  state.setDown = null;
  if (state.world?.owl) state.world.owl.unseen = false;
  return false;
}

export function drawSetDown(ctx, state, cam, t) {
  const s = state.setDown;
  if (!s) return;
  const calm = state.settings?.reducedMotion;
  const g = state.level.ground - cam.y + 1;
  const x = s.x - cam.x;
  const u = smooth(clamp(s.t / SET_DOWN.land));
  const up = (1 - u) * HIGH;
  const sway = calm ? 0 : Math.sin(t * 2.1) * 0.07 * (1 - u * 0.7);
  // The Owl, not moving.
  const gone = clamp((s.t - SET_DOWN.talk) / SET_DOWN.off);
  const ox = x + AWAY;
  if (!s.spoken) {
    contactShadow(ctx, ox, g, 70);
    drawSheet(ctx, "ss_owl_ground", s.saidFor && s.saidFor % 2.4 > 2.2 ? 5 : 4, ox, g, {});
  } else drawSheet(ctx, "ss_owl_carry", loopCell(0, 4, 9, t), ox - gone * 200, g - 6 - gone * gone * 380, { scale: 1.25 });
  // Timbit has him by the scruff until his feet are down, and then goes back up where he came from.
  const left = clamp((s.t - SET_DOWN.land - 0.35) / 1.3);
  if (s.t < SET_DOWN.land) {
    contactShadow(ctx, x, g, 14 + u * 20, 0.3 + u * 0.7);
    ctx.save();
    ctx.translate(Math.round(x), Math.round(g - up - 52));
    ctx.rotate(sway);
    const { skin } = state.settings || {};
    if (skin && skin !== "classic") drawCast(ctx, "smudge", "wall_cling", 0, 3, 55, { skin });
    else drawSheet(ctx, "ss_smudge_carried", s.t < 1 ? 1 : 0, 0, 52, {});
    ctx.restore();
  }
  if (left < 1) drawCast(ctx, "timbit", "idle", t, x + 2 + left * 26, g - up - 46 - smooth(left) * 200, { scaleX: 1.25, scaleY: 1.25, alpha: 1 - clamp((left - 0.5) * 2) });
}
