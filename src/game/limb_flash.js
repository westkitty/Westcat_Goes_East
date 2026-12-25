/**
 * After Climbing Trees: the four coworkers reach the two limbs the player crossed, exactly
 * as he left them. Four seconds, one joke, hard cut. The timeline is in lab/flash.js; this
 * plays it in the real room.
 */
import { saidIn } from "./lettering.js";
import { FLASH_LINE, FLASH_SECONDS, flashAt } from "../lab/flash.js";
import { drawCoworker } from "../lab/draw.js";
import { flashTrace } from "./left_behind.js";
import { renderPlace } from "./renderer.js";

export const createLimbFlash = (left) => ({ t: 0, trace: flashTrace(left), broke: 0, place: null });

/** True once there is nothing left to see. It stays on its last picture for as long as he likes. */
export function stepLimbFlash(flash, dt, audio) {
  const before = flash.t;
  flash.t = Math.min(FLASH_SECONDS, flash.t + dt);
  for (const b of flashAt(0, flash.trace).breaks) if (before < b && flash.t >= b) audio.sfx.smash();
  return flash.t >= FLASH_SECONDS;
}

export function drawLimbFlash(ctx, bundle, flash, makePlace, calm) {
  flash.place ||= makePlace();
  const { level, room } = flash.place;
  const { t } = flash;
  const frame = flashAt(t, flash.trace);
  // The timeline is written in the test room's numbers; this is where that room is now.
  const dx = room.x - 1048;
  const dy = -128;
  for (const id of ["high", "low"]) {
    const limb = level.platforms.find((p) => p.id === id);
    const at = frame.limbs[id];
    Object.assign(limb, { x: at.x + dx, y: at.y + dy, state: at.state });
  }
  const jolt = !calm && frame.breaks.some((b) => t >= b && t < b + 0.18) ? Math.round(Math.sin(t * 90) * 2) : 0;
  ctx.save();
  ctx.translate(0, jolt);
  renderPlace(ctx, bundle, level, room.x + 47, t, (cam) => {
    for (const a of frame.actors) drawCoworker(ctx, bundle, { ...a, x: a.x + dx - cam.x, y: a.y + dy }, t);
  });
  ctx.restore();
  saidIn(ctx, FLASH_LINE, 12);
}
