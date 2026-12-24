/**
 * Cowichan Bay Epilogue Principal Cast & Stranded Tzouhalem Stinger (v6):
 * - Finite authored principal cast covering every major surviving encounter.
 * - Free-roam safe waterfront with zero enemies, timers, or checklists.
 * - Exact final comic reveal after all principal encounters resolve:
 *   quiet waterfront moment with Timbit & doughnut box -> fade ->
 *   hard cut to saved Tzouhalem lookout camera with ONLY Dexter & Ember ->
 *   silence -> "Dude, what the fuck?" -> hard cut to Credits.
 */

import { spoken } from "./lettering.js";
import { drawCast } from "./cast.js";
import { contactShadow } from "./companions.js";
import { FLOAT } from "./placement.js";
import { picture } from "./sheets.js";

export const BAY_PRINCIPALS = [
  {
    id: "bay_employee",
    x: 300,
    y: 260,
    speaker: "Business Business Employee",
    line: "Smudge! Excellent. Everybody's been looking for you. Regarding the shareholders' meeting—",
    followUp: "(Smudge walks off. The employee sighs and puts the agenda away.)",
    triggersCutaway: "ev_bay_boardwalk",
    spriteFrame: 0,
  },
  {
    id: "bay_celebrity",
    x: 900,
    y: 260,
    speaker: "Waterfront Resident",
    line: "Wait. Is that THE Smudge?! I've always wanted to meet you!",
    spriteFrame: 5,
  },
  {
    id: "bay_duncan_tee",
    x: 1210,
    y: 260,
    speaker: "Local with a Skateboard",
    line: "Love the pink GET SMUDGED wall in Duncan—and the E&N Station postcard!",
    spriteFrame: 5,
  },
  {
    id: "bay_river_otter",
    x: 1700,
    y: 260,
    speaker: "Dog Walker",
    line: "You made it past that russet otter in red briefs waving an eggplant?!",
    spriteFrame: 5,
  },
  {
    id: "bay_trees_syrup",
    x: 2160,
    y: 260,
    speaker: "Somebody with a Plant",
    line: "Maple syrup shortage up at Koksilah—apparently a sticky squirrel claimed the cedar!",
    spriteFrame: 5,
  },
  {
    id: "bay_trestle_owl",
    x: 4560,
    y: 260,
    speaker: "Lady with a Trolley",
    line: "I swear I saw a cat underneath Kinsol Trestle—and didn't an owl carry you off Tzouhalem?",
    spriteFrame: 5,
  },
  {
    id: "bay_fairy",
    x: 6760,
    y: 260,
    speaker: "Fairy",
    line: "Made it, Smudge.",
    isFairy: true,
  },
  {
    id: "bay_timbits_photo",
    x: 7640,
    y: 260,
    speaker: "Photographer",
    line: "Smile beside your doughnut box, Smudge! (The photo shows only empty space beside him.)",
    spriteFrame: 5,
    hasBoxAndTimbit: true,
  },
];

/** Both last pictures are real places from the game, exactly as he left them. */
export const STINGER_VIEWS = { waterfront: { levelIndex: 6, camX: 7200 }, tzouhalem: { levelIndex: 5, camX: 0 } };

export const STRANDED_FINAL_LINE = "Dude, what the fuck?";

export function allBayPrincipalsSeen(seenList) {
  if (!Array.isArray(seenList)) return false;
  const set = new Set(seenList);
  return BAY_PRINCIPALS.every((p) => set.has(p.id));
}

export function createStingerState(tzouhalemCamera = null) {
  return {
    active: true,
    t: 0,
    phase: "waterfront_quiet", // "waterfront_quiet" (0..2.2s) -> "fade" (2.2..3.0s) -> the lookout, "night" (3.0..5.0s) -> "tzouhalem" (snow, until he presses) -> "done"
    tzouhalemCamera: tzouhalemCamera || { x: 180, y: 0 },
    finished: false,
  };
}

export function stepStingerState(stinger, dt) {
  if (!stinger || stinger.finished) return true;
  stinger.t += dt;
  // They have said it. They will go on standing there until he presses something.
  stinger.waiting = stinger.t >= 7.6 && !stinger.turned;
  if (stinger.t < 2.2) {
    stinger.phase = "waterfront_quiet";
  } else if (stinger.t < 3.0) {
    stinger.phase = "fade";
  } else if (stinger.t < 5) {
    stinger.phase = "night";
  } else if (!stinger.turned) {
    stinger.phase = "tzouhalem";
  } else {
    stinger.phase = "done";
    stinger.finished = true;
    return true;
  }
  return false;
}

const LOOKOUT = { dusk: "ss_lookout_dusk", night: "ss_left_night", snow: "ss_left_snow" };
/** The same ledge three times: evening, night, and some weeks later. They have not moved. */
export function drawLookout(ctx, when, t, place = null) {
  const img = picture(LOOKOUT[when]);
  if (img) ctx.drawImage(img, 0, 0, 640, 360);
  const friends = (cam) => {
    for (const [who, x, dy] of [["dexter", 318, 0], ["ember", 386, -3]]) {
      const [px, y] = img ? [x, 270 + dy] : [x - 180 - cam.x, 304];
      contactShadow(ctx, px, y);
      drawCast(ctx, who, when === "night" && who === "ember" ? "sleep" : "idle", t, px, y, {});
      if (when !== "snow") continue;
      // It has been settling on them for some time.
      ctx.fillStyle = "#f4f8fc";
      for (const [dx, up, dw] of who === "dexter" ? [[-13, 21, 17], [5, 30, 12]] : [[-17, 32, 10], [3, 34, 13]]) ctx.fillRect(Math.round(px + dx), Math.round(y - up), dw, 3);
    }
  };
  if (img) friends({ x: 0 });
  else place?.("tzouhalem", friends);
  if (when === "night" && img) {
    ctx.fillStyle = "rgba(20, 26, 70, 0.3)";
    ctx.fillRect(270, 205, 170, 70);
  }
  if (when !== "snow") return;
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  for (let i = 0; i < 60; i++) {
    const s = 12 + (i % 5) * 7;
    ctx.fillRect(Math.round((i * 97 + Math.sin(t * 0.7 + i) * 12 + 640) % 640), Math.round((i * 53 + t * s) % 360), i % 3 ? 2 : 1, i % 3 ? 2 : 1);
  }
}

export function renderStinger(ctx, stinger, bundle, vw = 640, vh = 360, place = null) {
  if (!stinger) return;
  const { t } = stinger;
  if (stinger.phase === "waterfront_quiet" || stinger.phase === "fade") {
    // Smudge asleep on the boardwalk, the box, and a friend only he can see
    place?.("waterfront", () => {
      contactShadow(ctx, 330, 304);
      drawCast(ctx, "smudge", "sleep", t, 330, 304, {});
      const box = bundle?.images?.spark_donut_closed;
      if (box) ctx.drawImage(box, 382, 278, 36, 26);
      drawCast(ctx, "timbit", "idle", t, 438, 304 - FLOAT + Math.sin(t * 2.6) * 4, { flip: true, alpha: 0.94 });
    });
    if (stinger.phase === "fade") {
      ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(1, (t - 2.2) / 0.8).toFixed(2)})`;
      ctx.fillRect(0, 0, vw, vh);
    }
    return;
  }

  // The lookout on Mount Tzouhalem. ONLY Dexter and yellow-eyed Ember, where they said they'd be. Night, then snow.
  drawLookout(ctx, stinger.phase === "night" ? "night" : "snow", t, place);

  if (t >= 6.6) {
    ctx.fillStyle = "rgba(8, 12, 24, 0.9)";
    ctx.fillRect(140, 150, 360, 40);
    ctx.strokeStyle = "#fde047";
    ctx.strokeRect(140.5, 150.5, 359, 39);
    ctx.fillStyle = "#fde047";
    ctx.font = spoken(12);
    ctx.textAlign = "center";
    ctx.fillText(`Dexter & Ember: "${STRANDED_FINAL_LINE}"`, vw * 0.5, 175);
  }
}
