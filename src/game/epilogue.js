/**
 * Cowichan Bay Epilogue Principal Cast & Stranded Tzouhalem Stinger (v6):
 * - Finite authored principal cast covering every major surviving encounter.
 * - Free-roam safe waterfront with zero enemies, timers, or checklists.
 * - Exact final comic reveal after all principal encounters resolve:
 *   quiet waterfront moment with Timbit & doughnut box -> fade ->
 *   hard cut to saved Tzouhalem lookout camera with ONLY Dexter & Ember ->
 *   silence -> "Dude, what the fuck?" -> hard cut to Credits.
 */

export const BAY_PRINCIPALS = [
  {
    id: "bay_employee",
    x: 240,
    y: 260,
    speaker: "Business Business Employee",
    line: "Smudge! Excellent. Everybody's been looking for you. Regarding the shareholders' meeting—",
    followUp: "(Smudge walks off. The employee sighs and puts the agenda away.)",
    triggersCutaway: "ev_bay_boardwalk",
    spriteFrame: 0,
  },
  {
    id: "bay_celebrity",
    x: 420,
    y: 260,
    speaker: "Waterfront Resident",
    line: "Wait. Is that THE Smudge?! I've always wanted to meet you!",
    spriteFrame: 5,
  },
  {
    id: "bay_duncan_tee",
    x: 610,
    y: 260,
    speaker: "Pink-Shirt Local",
    line: "Love the pink GET SMUDGED wall in Duncan—and the E&N Station postcard!",
    spriteFrame: 5,
  },
  {
    id: "bay_river_otter",
    x: 800,
    y: 260,
    speaker: "Kayaker",
    line: "You made it past that russet otter in red briefs waving an eggplant?!",
    spriteFrame: 5,
  },
  {
    id: "bay_trees_syrup",
    x: 990,
    y: 260,
    speaker: "Syrup Vendor",
    line: "Maple syrup shortage up at Koksilah—apparently a sticky squirrel claimed the cedar!",
    spriteFrame: 5,
  },
  {
    id: "bay_trestle_owl",
    x: 1180,
    y: 260,
    speaker: "Trail Hiker",
    line: "I swear I saw a cat underneath Kinsol Trestle—and didn't an owl carry you off Tzouhalem?",
    spriteFrame: 5,
  },
  {
    id: "bay_fairy",
    x: 1360,
    y: 260,
    speaker: "Fairy",
    line: "Made it, Smudge.",
    isFairy: true,
  },
  {
    id: "bay_timbits_photo",
    x: 1540,
    y: 260,
    speaker: "Photographer",
    line: "Smile beside your doughnut box, Smudge! (The photo shows only empty space beside him.)",
    spriteFrame: 5,
    hasBoxAndTimbit: true,
  },
];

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
  if (stinger.t < 2.2) {
    stinger.phase = "waterfront_quiet";
  } else if (stinger.t < 3.0) {
    stinger.phase = "fade";
  } else if (stinger.t < 5.8) {
    stinger.phase = "tzouhalem";
  } else {
    stinger.phase = "done";
    stinger.finished = true;
    return true;
  }
  return false;
}

export function renderStinger(ctx, stinger, bundle, vw = 640, vh = 360) {
  if (!stinger) return;
  if (stinger.phase === "waterfront_quiet" || stinger.phase === "fade") {
    const bg = bundle?.images?.bg_bay;
    if (bg) ctx.drawImage(bg, 0, 0, vw, vh);
    else {
      ctx.fillStyle = "#1e3a5f";
      ctx.fillRect(0, 0, vw, vh);
    }
    // Dock + Smudge + subjective Timbit + doughnut box
    ctx.fillStyle = "#5c3a21";
    ctx.fillRect(0, 270, vw, 90);
    if (bundle?.images?.cast_atlas) {
      bundle.drawAtlasFrame(ctx, "cast_atlas", 6, 300, 224, 48, 48, {});
      bundle.drawAtlasFrame(ctx, "cast_atlas", 4, 344, 214, 54, 54, { alpha: 0.72 });
    }
    if (bundle?.images?.westcat_atlas) {
      bundle.drawAtlasFrame(ctx, "westcat_atlas", 8, 250, 222, 48, 48, {});
    }
    if (stinger.phase === "fade") {
      const alpha = Math.min(1, (stinger.t - 2.2) / 0.8);
      ctx.fillStyle = `rgba(0, 0, 0, ${alpha.toFixed(2)})`;
      ctx.fillRect(0, 0, vw, vh);
    }
    return;
  }

  // Hard cut back to exact Mt. Tzouhalem overlook with ONLY Dexter and Ember
  const bgTz = bundle?.images?.bg_tzouhalem;
  if (bgTz) ctx.drawImage(bgTz, 0, 0, vw, vh);
  else {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, vw, vh);
  }
  // Rocky lookout ridge
  ctx.fillStyle = "#334155";
  ctx.fillRect(0, 268, vw, 92);

  // Blind Dexter (tricolor Phalene with floppy ears) & Yellow-eyed Ember looking toward where Smudge left
  // Dexter (left)
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(210, 240, 26, 28);
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(208, 232, 10, 14); // Floppy dark ear
  ctx.fillRect(228, 232, 10, 14);
  ctx.fillStyle = "#b45309";
  ctx.fillRect(214, 234, 16, 8);

  // Ember (right, yellow-eyed)
  ctx.fillStyle = "#475569";
  ctx.fillRect(272, 238, 26, 30);
  ctx.fillStyle = "#facc15"; // Yellow eyes
  ctx.fillRect(284, 244, 4, 4);
  ctx.fillRect(291, 244, 4, 4);

  // Caption box with exact requested line
  if (stinger.t >= 3.4) {
    ctx.fillStyle = "rgba(8, 12, 24, 0.88)";
    ctx.fillRect(140, 294, 360, 40);
    ctx.strokeStyle = "#fde047";
    ctx.strokeRect(140.5, 294.5, 359, 39);
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "center";
    ctx.fillText(`Dexter & Ember: "${STRANDED_FINAL_LINE}"`, vw * 0.5, 319);
  }
}
