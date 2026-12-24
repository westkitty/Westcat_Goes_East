/**
 * The bits of a big moment that need to know about sound: the bus, the bell, the wind, the
 * photograph. Looks and noises only; the game plays the same without this file.
 */
import { dangerSoon } from "./companions.js";
import { drawPolaroid } from "./level_stills.js";
import { drawSheet } from "./sheets.js";

export function stepShow(state, dt, audio, say) {
  const { level, player, world } = state;
  const { sfx } = audio;
  const mid = player.x + player.w / 2;
  if (level.swellT !== undefined) level.swellT += dt;
  if (state.photoT !== undefined && (state.photoT += dt) > PHOTO_SECONDS) state.photoT = undefined;
  if (state.photoT >= FLASH_AT && state.photoT - dt < FLASH_AT) {
    audio.sfx.shutter();
    audio.sfx.glint?.();
  }

  // The Number 7 says so when it comes round.
  state.hornRest = Math.max(0, (state.hornRest || 0) - dt);
  for (const p of level.platforms) {
    if (p.look !== "bus") continue;
    const near = Math.abs(p.x + p.w / 2 - mid) < 380;
    if (near && !p.near && state.hornRest <= 0) {
      sfx.horn(Math.abs(p.x + p.w / 2 - mid) / 380);
      state.hornRest = 5;
    }
    p.near = near;
  }
  for (const m of level.marks || []) {
    if (m.kind !== "symphony" || mid < m.x || mid > m.x + m.w || m.honked) continue;
    m.honked = true;
    sfx.horn(0.2);
  }
  // The station clock strikes as he goes by, or when asked nicely.
  for (const c of level.props || []) {
    if (c.img !== "spark_duncan_clock") continue;
    c.ring = Math.max(0, (c.ring || 0) - dt);
    if (Math.abs(c.x - mid) < 60 && !c.struck) strike(state, c, sfx);
  }
  audio.setWind(world.wind?.sheltered ? 0.25 : Math.min(1.8, 1 + (0.6 * Math.abs(world.wind?.force || 0)) / 60));

  // A breath before a gust, the same breath before a dive.
  const soon = dangerSoon(state);
  if (soon !== null && !state.warned && !world.owl) sfx.whoosh(0.45);
  state.warned = soon !== null;
  // The can. The rattle first, then the wall.
  const paint = (level.companions || []).find((c) => c.triggersGraffiti && c.triggered);
  if (paint) {
    const was = state.paintT;
    state.paintT = (state.paintT || 0) + dt;
    const passed = (s) => (was || 0) < s && state.paintT >= s;
    if (passed(0.5) || passed(0.75)) sfx.clink(6);
    if ([1.2, 1.7, 2.2, 2.7].some(passed)) sfx.spray();
    if (passed(3.4)) {
      // The last chord of the song, the moment the wall is finished.
      if (!audio.real?.("get_smudged_1", { loud: 1 })) sfx.powerup();
      if (!state.settings?.reducedMotion) {
        state.slowmo = Math.max(state.slowmo || 0, 0.4);
        const wall = level.marks.find((m) => m.kind === "graffiti");
        state.punch = { x: wall.x + 125, y: wall.y + 60, t: 0, length: 1.1, amount: 0.1 };
      }
    }
  }

  return say;
}

export function strike(state, clock, sfx) {
  clock.struck = true;
  clock.ring = 2;
  sfx.bell();
  state.rings.push({ x: clock.x, y: clock.y - 50, r: 6, speed: 70, life: 0.9, maxLife: 0.9, color: "#ffd86b" });
}

const PHOTO_SECONDS = 5.2;
/** The bulb warms, goes once, and smokes. */
const FLASH_AT = 0.42;
/** The picture comes out of the camera and hangs there while it develops. */
export function drawPhoto(ctx, bundle, state, place, calm) {
  const t = state.photoT;
  if (t === undefined) return;
  const out = calm ? 0 : Math.max(0, (t - PHOTO_SECONDS + 0.4) / 0.4);
  const since = t - FLASH_AT;
  ctx.save();
  ctx.globalAlpha = 1 - out;
  const cell = since < -0.2 ? 0 : since < 0 ? 1 : since < 0.2 ? 2 : 3;
  drawSheet(ctx, "ss_camera_and_flash", cell, 548, 366 + out * 130 + (calm ? 0 : Math.max(0, 1 - t / 0.25) * 130), { scale: 1.25 }); // held up from below, not hung in the sky
  // The print slides out of the camera and over to where it can be looked at.
  if (since > 0.35) {
    const u = calm ? 1 : Math.min(1, (since - 0.35) / 0.5);
    const go = 1 - (1 - u) ** 3;
    drawPolaroid(ctx, bundle, Math.max(0, since - 0.35), { cx: 548 - go * 378, cy: 320 - go * 202 - out * 40, scale: 0.3 + go * 0.62, tilt: -0.5 + go * 0.44, calm, place });
  }
  ctx.restore();
  // One soft white flash. Never a second one.
  if (since > 0 && since < 0.7) {
    const u = since / 0.7;
    ctx.fillStyle = `rgba(255, 252, 240, ${((calm ? 0.28 : 0.86) * (1 - u) ** 2).toFixed(3)})`;
    ctx.fillRect(0, 0, 640, 360);
  }
}
