/**
 * Cowichan Bay Epilogue Principal Cast & Stranded Tzouhalem Stinger (v6):
 * - Finite authored principal cast covering every major surviving encounter.
 * - Free-roam safe waterfront with zero enemies, timers, or checklists.
 * - Exact final comic reveal after all principal encounters resolve:
 *   quiet waterfront moment with Timbit & doughnut box -> fade ->
 *   hard cut to saved Tzouhalem lookout camera with ONLY Dexter & Ember ->
 *   silence -> "Dude, what the fuck?" -> hard cut to Credits.
 */

import { drawCast } from "./cast.js";
import { contactShadow } from "./companions.js";
import { FLOAT } from "./placement.js";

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
    speaker: "Pink-Shirt Local",
    line: "Love the pink GET SMUDGED wall in Duncan—and the E&N Station postcard!",
    spriteFrame: 5,
  },
  {
    id: "bay_river_otter",
    x: 1700,
    y: 260,
    speaker: "Kayaker",
    line: "You made it past that russet otter in red briefs waving an eggplant?!",
    spriteFrame: 5,
  },
  {
    id: "bay_trees_syrup",
    x: 2160,
    y: 260,
    speaker: "Syrup Vendor",
    line: "Maple syrup shortage up at Koksilah—apparently a sticky squirrel claimed the cedar!",
    spriteFrame: 5,
  },
  {
    id: "bay_trestle_owl",
    x: 4780,
    y: 260,
    speaker: "Trail Hiker",
    line: "I swear I saw a cat underneath Kinsol Trestle—and didn't an owl carry you off Tzouhalem?",
    spriteFrame: 5,
  },
  {
    id: "bay_fairy",
    x: 5200,
    y: 260,
    speaker: "Fairy",
    line: "Made it, Smudge.",
    isFairy: true,
  },
  {
    id: "bay_timbits_photo",
    x: 5640,
    y: 260,
    speaker: "Photographer",
    line: "Smile beside your doughnut box, Smudge! (The photo shows only empty space beside him.)",
    spriteFrame: 5,
    hasBoxAndTimbit: true,
  },
];

/** Both last pictures are real places from the game, exactly as he left them. */
export const STINGER_VIEWS = { waterfront: { levelIndex: 6, camX: 5280 }, tzouhalem: { levelIndex: 5, camX: 0 } };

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
    phase: "waterfront_quiet", // "waterfront_quiet" (0..2.2s) -> "fade" (2.2..3.0s) -> "tzouhalem" (3.0..5.8s) -> "done"
    tzouhalemCamera: tzouhalemCamera || { x: 180, y: 0 },
    finished: false,
  };
}

export function stepStingerState(stinger, dt) {
  if (!stinger || stinger.finished) return true;
  stinger.t += dt;
  // They have said it. They will go on standing there until he presses something.
  stinger.waiting = stinger.t >= 4.4 && !stinger.turned;
  if (stinger.t < 2.2) {
    stinger.phase = "waterfront_quiet";
  } else if (stinger.t < 3.0) {
    stinger.phase = "fade";
  } else if (!stinger.turned) {
    stinger.phase = "tzouhalem";
  } else {
    stinger.phase = "done";
    stinger.finished = true;
    return true;
  }
  return false;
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

  // The lookout on Mount Tzouhalem. ONLY Dexter and yellow-eyed Ember, where they said they'd be.
  place?.("tzouhalem", (cam) => {
    for (const [who, x] of [["dexter", 136], ["ember", 208]]) {
      contactShadow(ctx, x - cam.x, 304);
      drawCast(ctx, who, "idle", t, x - cam.x, 304, {});
    }
  });

  if (t >= 3.4) {
    ctx.fillStyle = "rgba(8, 12, 24, 0.9)";
    ctx.fillRect(140, 150, 360, 40);
    ctx.strokeStyle = "#fde047";
    ctx.strokeRect(140.5, 150.5, 359, 39);
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "center";
    ctx.fillText(`Dexter & Ember: "${STRANDED_FINAL_LINE}"`, vw * 0.5, 175);
  }
}
