
import { fairyMark } from "./fairy.js";

export const OFFICE_LINE = "Smudge, this isn't really appropriate. We have the shareholder's meeting. This isn't really the time to go on an adventure, even if you're bored.";
export const OFFICE_LENGTH = 10.3;
const OFFICE_WALK = 2.95;
const OFFICE_SPEECH = 3.90;

export const POSTCARDS = Object.freeze([
  { title: "Duncan Station", caption: "The red timber station leaves frame." },
  { title: "Koksilah Crossing", caption: "Cross-bracing drops toward the water." },
  { title: "Cowichan Riverbank", caption: "A separate riverbank scene; this is not below Kinsol Trestle." },
  { title: "West Ridge", caption: "The warm ridgeline recedes behind Smudge." },
  { title: "East Slope", caption: "The palette cools before the final climb." },
]);

const image = (ctx, bundle, id, x = 0, y = 0, w = 640, h = 360) => {
  const art = bundle.images["forge_" + id];
  if (!art) return;
  ctx.drawImage(art, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};

export function officeBeat(time, reduced) {
  const t = reduced ? OFFICE_SPEECH : time;
  const cue = t < 1.75 ? "Smudge sits through the meeting."
    : t < OFFICE_WALK ? "Smudge looks bored."
    : t < OFFICE_SPEECH ? "Smudge walks out."
    : OFFICE_LINE;
  const walking = t >= OFFICE_WALK;
  const u = Math.max(0, Math.min(1, (t - OFFICE_WALK) / 5.9));
  const x = reduced ? 516 : Math.round(276 + u * 424);
  const y = walking ? Math.round(229 + 22 * u) : t < 1.75 ? 204 : 209;
  const frame = reduced ? 9 : walking ? Math.floor((t - OFFICE_WALK) * 12) % 8
    : t < 1.75 ? 8 : 12;
  return { cue, x, y, frame };
}

export function renderOffice(ctx, bundle, t, reduced, skinId) {
  image(ctx, bundle, "office_boardroom_set");
  const beat = officeBeat(t, reduced);
  // Exact stock character atlas; the speaker remains off-camera because the
  // private human reference is not authorized for a public runtime export.
  bundle.drawAtlasFrame(ctx, "westcat_atlas", beat.frame, beat.x - 24, beat.y - 33, 48, 48, {
    skinId, flipX: false,
  });
  return beat.cue;
}

export function renderPostcard(ctx, bundle, index) {
  image(ctx, bundle, "postcard_postcard_" + (index + 1));
}

export function renderOverlook(ctx, bundle, t, reduced, skinId) {
  const u = reduced ? 0 : Math.max(0, 1 - t / 4.5);
  image(ctx, bundle, "ending_far_sky");
  // Overscan avoids blank edges. Rock and horizon shift at different rates.
  image(ctx, bundle, "ending_mid_valley", -16 + 6 * u, 0, 672);
  image(ctx, bundle, "ending_near_ledge", -24 + 12 * u, 0, 688);
  bundle.drawAtlasFrame(ctx, "westcat_atlas", 8, 145 + 12 * u, 242, 54, 54, { skinId });
}

function backfill(ctx, bundle, id, dx, w = 720) {
  const wrapped = Math.round(dx);
  image(ctx, bundle, id, wrapped - (w - 640) / 2, 0, w);
}

/*
 * Location-specific background only. The route remains the game's authored
 * interpretation. Exact named settings are not claims of survey/pixel scale.
 */
export function renderForgeBackdrop(ctx, bundle, level, camX) {
  if (level.id === 3 && level.sectionIndex === 3) {
    backfill(ctx, bundle, "station_far", -Math.min(30, camX * 0.16));
    image(ctx, bundle, "station_mid", 100 - Math.min(260, camX * 0.44));
    image(ctx, bundle, "station_foreground", -Math.min(86, camX * 0.86), 22, 746);
    return;
  }
  if (level.id === 1 || level.id === 5) {
    const ridge = level.id === 1 ? "west" : "east";
    backfill(ctx, bundle, "ridge_" + ridge + "_far", -Math.min(24, camX * 0.04));
    backfill(ctx, bundle, "ridge_" + ridge + "_near", -Math.min(48, camX * 0.1), 744);
  }
}

const STATION_PROPS = [
  { id: "station_bench", x: 112, y: 304, dx: 24, dy: 24, w: 48, h: 24 },
  { id: "baggage_cart", x: 211, y: 304, dx: 24, dy: 32, w: 48, h: 32 },
  { id: "trackside_post", x: 246, y: 304, dx: 12, dy: 40, w: 24, h: 40 },
  // The pixels align to the pre-existing platform top; the prop itself is not collision.
  { id: "platform_edge", x: 64, y: 304, dx: 0, dy: 0, w: 64, h: 20 },
];

export function renderForgeScenery(ctx, bundle, level, cam, pass) {
  if (level.id === 4 && level.sectionIndex <= 2 && pass === "back") {
    const x = 245 - cam.x;
    const y = 73 - cam.y;
    for (const part of ["bent_short", "bent_mid", "bent_tall", "deck"]) {
      image(ctx, bundle, "kinsol_" + part, x, y, 822, 304);
    }
  }
  if (level.id === 1 && level.sectionIndex === 3 && pass === "back") {
    // Separate riverbank view; keep away from the Koksilah trestle crossing.
    const x = 224 - cam.x * 0.72;
    image(ctx, bundle, "river_water_rim", x, 91 - cam.y, 700, 258);
    image(ctx, bundle, "river_bank_shelf", x, 98 - cam.y, 700, 254);
  }
  if (level.id === 1 && level.sectionIndex === 3 && pass === "front") {
    // Reeds stay below the playable surfaces and do not mask landing cues.
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 301 - cam.y, 640, 59);
    ctx.clip();
    image(ctx, bundle, "river_overlay_reeds", 195 - cam.x * 0.86, 109 - cam.y, 756, 320);
    ctx.restore();
  }
  if (level.id === 3 && level.sectionIndex === 3 && pass === "front") {
    for (const p of STATION_PROPS) {
      image(ctx, bundle, "prop_" + p.id, p.x - p.dx - cam.x, p.y - p.dy - cam.y, p.w, p.h);
    }
  }
}

export function resonatorPhase(resonator, elapsed) {
  if (!resonator.activated) return "dormant";
  const t = elapsed - resonator.activatedAt;
  if (t < 0.18) return "charging";
  if (t < 1.45) return "resonating";
  return "spent";
}

export function renderResonator(ctx, bundle, resonator, cam, elapsed) {
  const part = resonatorPhase(resonator, elapsed);
  const x = resonator.x + 16 - cam.x;
  const feet = resonator.y + 48 - cam.y;
  // The study's (320,275) pivot compressed into the existing prop's footprint.
  image(ctx, bundle, "resonator_" + part, x - 96, feet - 82.5, 192, 108);
}

export function renderFairyCue(ctx, level, fairy, cam, elapsed, reduced) {
  const mark = fairyMark(level, fairy);
  if (!mark || fairy.charge) return;
  const x = Math.round(mark.x + mark.w * 0.5 - cam.x);
  const y = Math.round(mark.y + mark.h * 0.45 - cam.y);
  const wing = reduced ? 5 : Math.round(5 + 2 * Math.sin(elapsed * 4));
  ctx.fillStyle = "#fff1af";
  ctx.fillRect(x - 1, y - 5, 2, 10);
  ctx.fillRect(x - wing, y - 1, wing * 2, 2);
  ctx.fillStyle = "#f8b7ee";
  ctx.fillRect(x - wing - 2, y - 5, 2, 2);
  ctx.fillRect(x + wing, y + 3, 2, 2);
}

export function owlTell(boss) {
  if (!boss?.active || boss.defeated || boss.state !== "telegraph") return null;
  if (boss.nextAction === "swoop") return { name: "Swoop", cue: "Sidestep the sweep", shape: "arrow" };
  if (boss.nextAction === "volley") return { name: "Crystal volley", cue: "Leave the marked approach", shape: "diamonds" };
  if (boss.nextAction === "dash") return { name: "Enraged dash", cue: "Jump out of the lane", shape: "stripe" };
  return null;
}

export function renderOwlTell(ctx, boss, player, cam) {
  const tell = owlTell(boss);
  if (!tell) return;
  const x = Math.round(boss.x + boss.w * 0.5 - cam.x);
  const y = Math.round(boss.y + boss.h * 0.5 - cam.y);
  const target = Math.round((boss.tellTargetX ?? (player.x + player.w * 0.5)) - cam.x);
  ctx.save();
  ctx.strokeStyle = "#ffe098";
  ctx.fillStyle = "#ffe098";
  ctx.lineWidth = 2;
  if (tell.shape === "arrow") {
    const goalY = Math.min(281, y + 105);
    ctx.beginPath();ctx.moveTo(x, y + 11);ctx.lineTo(target, goalY);ctx.stroke();
    ctx.beginPath();ctx.moveTo(target, goalY);ctx.lineTo(target - 6, goalY - 12);
    ctx.moveTo(target, goalY);ctx.lineTo(target + 8, goalY - 6);ctx.stroke();
  } else if (tell.shape === "diamonds") {
    const offY = Math.max(169, Math.min(274, y + 90));
    for (const dx of [-35, 0, 35]) {
      const u = target + dx;
      ctx.beginPath();ctx.moveTo(u, offY - 7);ctx.lineTo(u + 7, offY);
      ctx.lineTo(u, offY + 7);ctx.lineTo(u - 7, offY);ctx.closePath();ctx.stroke();
    }
  } else {
    const laneY = Math.round(boss.baseY + 80 + boss.h * 0.55 - cam.y);
    ctx.setLineDash([14, 8]);
    ctx.beginPath();ctx.moveTo(boss.arenaMinX - cam.x, laneY);
    ctx.lineTo(boss.arenaMaxX - cam.x, laneY);ctx.stroke();
  }
  ctx.restore();
}
