/**
 * "Business Business: The Meeting Can Wait" — Animated Canvas2D Opening (24s).
 * Based on private Business-Business-Office-Reference.png (warm office desk,
 * suited bespectacled bearded human, Siamese Smudge in chair; no generic skyline).
 */

export const HUMAN_DIALOGUE_VERBATIM =
  "Smudge, this isn't really appropriate. We have the shareholder's meeting. This isn't really the time to go on an adventure, even if you're bored.";

export const OPENING_BEATS = [
  {
    start: 0.0,
    end: 4.2,
    tag: "BUSINESS BUSINESS · 9:59 AM",
    caption: "Shareholder's Meeting in 1 min. Smudge's paw hovers over the agenda.",
    speaker: "Office",
  },
  {
    start: 4.2,
    end: 9.2,
    tag: "BUSINESS BUSINESS · 10:00 AM",
    caption: "...",
    speaker: "",
  },
  {
    start: 9.2,
    end: 12.6,
    tag: "BUSINESS BUSINESS · WALKOUT",
    caption: "Smudge, this isn't really appropriate.",
    speaker: "Human",
  },
  {
    start: 12.6,
    end: 15.8,
    tag: "BUSINESS BUSINESS · WALKOUT",
    caption: "We have the shareholder's meeting.",
    speaker: "Human",
  },
  {
    start: 15.8,
    end: 20.0,
    tag: "BUSINESS BUSINESS · WALKOUT",
    caption: "This isn't really the time to go on an adventure, even if you're bored.",
    speaker: "Human",
  },
  {
    start: 20.0,
    end: 24.0,
    tag: "SCENE CUT → CHARLES HOEY PARK & 1912 E&N STATION",
    caption: "Scene cut to downtown Duncan, BC — safe ground outside the station.",
    speaker: "Cut",
  },
];

export const OPENING_DURATION = 24.0;

export function createOpeningState({ replayOnly = false, reducedMotion = false } = {}) {
  return {
    t: 0,
    duration: OPENING_DURATION,
    held: false,
    finished: false,
    skipped: false,
    handedOff: false,
    replayOnly: Boolean(replayOnly),
    reducedMotion: Boolean(reducedMotion),
    lastAudioCue: "",
  };
}

export function getActiveOpeningBeat(t) {
  for (const b of OPENING_BEATS) {
    if (t >= b.start && t < b.end) return b;
  }
  return OPENING_BEATS[OPENING_BEATS.length - 1];
}

export function toggleOpeningHold(intro) {
  if (!intro || intro.finished) return false;
  intro.held = !intro.held;
  return intro.held;
}

export function skipOpening(intro) {
  if (!intro || intro.finished) return false;
  intro.skipped = true;
  intro.finished = true;
  intro.t = intro.duration;
  return true;
}

export function stepOpening(intro, dt) {
  if (!intro || intro.finished) return { done: true, audioCue: null };
  if (intro.held) return { done: false, audioCue: null };

  intro.t = Math.min(intro.duration, intro.t + dt);
  let audioCue = null;
  if (intro.t >= 0.4 && intro.lastAudioCue === "") {
    intro.lastAudioCue = "desk";
    audioCue = "desk";
  } else if (intro.t >= 20.0 && intro.lastAudioCue !== "outdoor") {
    intro.lastAudioCue = "outdoor";
    audioCue = "outdoor";
  }

  if (intro.t >= intro.duration) {
    intro.finished = true;
    return { done: true, audioCue };
  }
  return { done: false, audioCue };
}

function drawSuitHuman(ctx, x, y, t, rm) {
  const gesture = t >= 9.2 && t < 20.0 ? (rm ? 1 : Math.sin(t * 7.5)) : 0;

  // Chair back
  ctx.fillStyle = "#3f2c1f";
  ctx.fillRect(x - 38, y - 56, 76, 86);

  // Dark charcoal double-breasted suit torso + white shirt + tie
  ctx.fillStyle = "#262a34";
  ctx.fillRect(x - 34, y - 24, 68, 64);
  ctx.fillStyle = "#f1efe9";
  ctx.fillRect(x - 10, y - 24, 20, 32);
  ctx.fillStyle = "#171920";
  ctx.fillRect(x - 4, y - 20, 8, 28);
  // Pocket square
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(x + 12, y - 6, 12, 4);

  // Head + short brown hair + beard + dark glasses
  ctx.fillStyle = "#eab676";
  ctx.fillRect(x - 22, y - 76, 44, 50);
  ctx.fillStyle = "#3b2314";
  ctx.fillRect(x - 22, y - 82, 44, 14);
  // Beard & mustache
  ctx.fillStyle = "#4a2e1b";
  ctx.fillRect(x - 18, y - 42, 36, 16);
  // Glasses & wide eyes
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x - 16, y - 60, 14, 12);
  ctx.fillRect(x + 2, y - 60, 14, 12);
  ctx.fillStyle = "#111827";
  ctx.fillRect(x - 11, y - 56, 4, 5);
  ctx.fillRect(x + 6, y - 56, 4, 5);
  ctx.strokeStyle = "#111827";
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 17, y - 61, 16, 14);
  ctx.strokeRect(x + 1, y - 61, 16, 14);
  ctx.fillRect(x - 1, y - 56, 2, 2);

  // Mouth (open helplessly during dialogue)
  ctx.fillStyle = t >= 9.2 && t < 20.0 ? "#7f1d1d" : "#2d1a10";
  ctx.fillRect(x - 6, y - 36, 12, t >= 9.2 && t < 20.0 ? 7 : 3);

  // Helpless gesturing hands
  const armY = Math.round(y + 4 - Math.abs(gesture) * 14);
  ctx.fillStyle = "#262a34";
  ctx.fillRect(x - 54, armY, 22, 14);
  ctx.fillRect(x + 32, armY, 22, 14);
  ctx.fillStyle = "#eab676";
  ctx.fillRect(x - 64, armY - 4, 14, 12);
  ctx.fillRect(x + 50, armY - 4, 14, 12);
}

function drawSmudgeInOffice(ctx, t, rm) {
  // Phase 1 (0..4.2): poised at desk
  // Phase 2 (4.2..9.2): boredom sinks eyelids, ears settle, tail taps once at ~6.8s, eyes cut right toward door at ~7.8s
  // Phase 3 (9.2..20.0): climbs down off chair and walks right out the door silently
  let sx = 446;
  let sy = 224;
  let walking = false;

  if (t >= 9.2 && t < 11.0) {
    const p = (t - 9.2) / 1.8;
    sx = 446 + p * 28;
    sy = 224 + p * 54;
    walking = true;
  } else if (t >= 11.0) {
    const p = Math.min(1, (t - 11.0) / 8.0);
    sx = 474 + p * 126;
    sy = 278;
    walking = true;
  }

  const walkBob = walking && !rm ? Math.round(Math.abs(Math.sin(t * 10)) * 3) : 0;

  // Tail (single sharp tap at 6.2..6.7s, then stops dead)
  const tailTap = t >= 6.2 && t < 6.7 ? 6 : 0;
  ctx.fillStyle = "#3c2920";
  ctx.fillRect(sx - 24, sy - 14 + tailTap, 10, 5);
  ctx.fillRect(sx - 28, sy - 22 + tailTap, 6, 10);

  // Cream Siamese body
  ctx.fillStyle = "#e8d6bc";
  ctx.fillRect(sx - 14, sy - 26 - walkBob, 28, 28);
  // Dark brown paws
  ctx.fillStyle = "#3c2920";
  ctx.fillRect(sx - 12, sy - 4 - walkBob, 8, 6);
  ctx.fillRect(sx + 4, sy - 4 - walkBob, 8, 6);

  // Ears (settle slightly during boredom beat 4.6..9.2)
  const earDroop = t >= 4.6 && t < 9.2 ? 3 : 0;
  ctx.fillStyle = "#3c2920";
  ctx.fillRect(sx - 15, sy - 50 + earDroop - walkBob, 9, 10 - Math.min(2, earDroop));
  ctx.fillRect(sx + 6, sy - 50 + earDroop - walkBob, 9, 10 - Math.min(2, earDroop));

  // Head & dark Siamese mask
  ctx.fillStyle = "#e8d6bc";
  ctx.fillRect(sx - 16, sy - 44 - walkBob, 32, 22);
  ctx.fillStyle = "#3c2920";
  ctx.fillRect(sx - 10, sy - 40 - walkBob, 20, 14);

  // Eyes: blue, with sinking lids (4.4..7.6) and side-eye cut toward exit (7.6..9.2)
  const lidSink = t >= 4.4 && t < 7.6 ? Math.min(4, Math.floor((t - 4.4) * 2)) : 0;
  const eyeOffset = t >= 7.6 ? 2 : 0;
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(sx - 8, sy - 37 - walkBob, 5, 5);
  ctx.fillRect(sx + 3, sy - 37 - walkBob, 5, 5);
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(sx - 7 + eyeOffset, sy - 36 - walkBob, 2, 3);
  ctx.fillRect(sx + 4 + eyeOffset, sy - 36 - walkBob, 2, 3);
  if (lidSink > 0) {
    ctx.fillStyle = "#3c2920";
    ctx.fillRect(sx - 8, sy - 37 - walkBob, 5, lidSink);
    ctx.fillRect(sx + 3, sy - 37 - walkBob, 5, lidSink);
  }
}

export function renderOpening(ctx, intro, vw = 640, vh = 360) {
  const t = intro.t;
  const rm = intro.reducedMotion;

  // Scene Cut to Charles Hoey Park & E&N Station sightline at t >= 20.0
  if (t >= 20.0) {
    // Broad Pacific Northwest dawn sky + distant Mt. Tzouhalem on eastern horizon
    ctx.fillStyle = "#182844";
    ctx.fillRect(0, 0, vw, vh);
    ctx.fillStyle = "#3f6a94";
    ctx.fillRect(0, 64, vw, 160);
    ctx.fillStyle = "#f2b872";
    ctx.fillRect(0, 176, vw, 46);
    // Distant Mt. Tzouhalem ridge silhouette
    ctx.fillStyle = "#2b425c";
    ctx.beginPath();
    ctx.moveTo(390, 224);
    ctx.lineTo(500, 134);
    ctx.lineTo(585, 152);
    ctx.lineTo(640, 194);
    ctx.lineTo(640, 224);
    ctx.closePath();
    ctx.fill();
    // 1912 E&N Station silhouette
    ctx.fillStyle = "#5c3329";
    ctx.fillRect(220, 194, 120, 74);
    ctx.fillStyle = "#2c3345";
    ctx.fillRect(258, 168, 44, 28);
    ctx.fillStyle = "#fff3c4";
    ctx.fillRect(272, 176, 16, 14);
    // Green park turf & yellow footprints
    ctx.fillStyle = "#2d5e36";
    ctx.fillRect(0, 268, vw, 92);
    ctx.fillStyle = "#ffd447";
    for (let fx = 140; fx < 360; fx += 28) {
      ctx.fillRect(fx, 278, 8, 4);
      ctx.fillRect(fx + 12, 283, 8, 4);
    }
    // Smudge stepping onto safe Duncan park turf
    ctx.fillStyle = "#e8d6bc";
    ctx.fillRect(96, 240, 22, 24);
    ctx.fillStyle = "#3c2920";
    ctx.fillRect(100, 228, 14, 12);
    return;
  }

  // Warm beige office wall (matching Business-Business-Office-Reference.png; no generic city skyline)
  ctx.fillStyle = "#c8b193";
  ctx.fillRect(0, 0, vw, vh);
  ctx.fillStyle = "#d9c4a6";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(340, 0);
  ctx.lineTo(140, 240);
  ctx.lineTo(0, 240);
  ctx.closePath();
  ctx.fill();

  // Frosted office window blinds (no generic high-rise skyline)
  ctx.fillStyle = "#725942";
  ctx.fillRect(348, 20, 172, 184);
  ctx.fillStyle = "#bdd0d6";
  ctx.fillRect(356, 28, 156, 168);
  ctx.fillStyle = "rgba(255, 245, 220, 0.45)";
  for (let by = 36; by < 190; by += 14) {
    ctx.fillRect(356, by, 156, 4);
  }

  // Office exit door on far right (opens as Smudge walks out)
  const doorOpen = t >= 15.5 ? Math.min(1, (t - 15.5) / 2.0) : 0;
  ctx.fillStyle = "#4a3222";
  ctx.fillRect(548, 72, 72, 210);
  ctx.fillStyle = doorOpen > 0.2 ? "#dff4ff" : "#6f4b32";
  ctx.fillRect(554, 78, 60, 198);
  if (doorOpen > 0.2) {
    ctx.fillStyle = "#6f4b32";
    ctx.fillRect(554, 78, Math.round(60 * (1 - doorOpen * 0.78)), 198);
  }

  // Human at desk
  drawSuitHuman(ctx, 214, 192, t, rm);

  // Smudge's office chair
  ctx.fillStyle = "#3c2920";
  ctx.fillRect(422, 184, 52, 62);

  // Brown wooden desk
  ctx.fillStyle = "#7a4c28";
  ctx.fillRect(40, 232, 470, 128);
  ctx.fillStyle = "#5c361a";
  ctx.fillRect(40, 232, 470, 8);

  // Laptop + calendar pop-up badge
  ctx.fillStyle = "#2b303c";
  ctx.fillRect(184, 186, 98, 52);
  ctx.fillStyle = "#45e0d0";
  ctx.fillRect(228, 206, 10, 10);
  if (t < 4.5) {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(70, 146, 134, 34);
    ctx.strokeStyle = "#ffe047";
    ctx.strokeRect(70.5, 146.5, 133, 33);
    ctx.fillStyle = "#ffe047";
    ctx.font = "bold 9px monospace";
    ctx.fillText("MEETING: SHAREHOLDERS", 78, 161);
    ctx.fillStyle = "#f8fafc";
    ctx.fillText("STARTS IN 1 MIN", 78, 173);
  }

  // Shuffling agenda paper on desk
  const paperShift = t >= 1.2 && t < 3.6 && !rm ? Math.round(Math.sin(t * 14) * 3) : 0;
  ctx.fillStyle = "#f4efe6";
  ctx.fillRect(326 + paperShift, 240, 72, 24);
  ctx.fillStyle = "#94a3b8";
  ctx.fillRect(336 + paperShift, 246, 50, 2);
  ctx.fillRect(336 + paperShift, 252, 42, 2);
  ctx.fillRect(336 + paperShift, 258, 46, 2);

  // Smudge
  drawSmudgeInOffice(ctx, t, rm);
}
