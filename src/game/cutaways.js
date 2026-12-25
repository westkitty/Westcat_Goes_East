/**
 * Single Cutaway & Film Transition Owner (v6):
 * - Owns all story films, Business Group 4s inserts, search collapse sequence,
 *   Prevost gust + Timbit catch bridge, and Extras sandboxed search short.
 * - Preloads only the imminent clip, locks gameplay, hides HUD, preserves aspect ratio,
 *   respects reduced motion, requires fresh input for Skip, and provides timed-still fallback.
 */

import { STILL_EVENTS } from "./level_stills.js";
import { STORY_FILMS } from "./story_films.js";

export const CUTAWAY_EVENTS = {
  ...STILL_EVENTS,
  ...STORY_FILMS,
  ev_start_film: {
    id: "ev_start_film",
    kind: "video",
    src: "./assets/media/start.mp4",
    duration: 10.0, // it stops as he looks over the edge: past there a glass that had gone over was standing up again
    preserveAudio: true,
    music: "silence",
    destinationLevelId: "office",
    stills: [
      { start: 0, end: 4.5, imgId: "still_start_01" },
      { start: 4.5, end: 9.0, imgId: "still_start_02" },
      { start: 9.0, end: 10.0, imgId: "still_start_03" },
    ],
    captions: [
      // Timed against the voice itself, which is Andrew's own. The business people's clips are the only ones that really talk, so they don't mumble as well.
      { start: 0.1, end: 3.0, speaker: "Human", text: "Smudge, this isn't really appropriate. We have the shareholders' meeting." },
      { start: 3.0, end: 7.0, speaker: "Human", text: "This isn't really the time to go on an adventure, even if you're bored." },
      { start: 7.6, end: 9.4, speaker: "", text: "[A glass of water goes over]" },
    ],
  },
  ev_after_l1: {
    id: "ev_after_l1",
    kind: "video",
    src: "./assets/media/after_L1.mp4",
    duration: 10.0,
    preserveAudio: true,
    music: "silence", // No score over the punchline
    destinationLevelId: "downtown",
    stills: [
      { start: 0, end: 4.0, imgId: "still_after_l1_01" },
      { start: 4.0, end: 7.0, imgId: "still_after_l1_02" },
      { start: 7.0, end: 10.0, imgId: "still_after_l1_03" },
    ],
    captions: [
      { start: 1.3, end: 3.8, speaker: "Human", text: "I'm sure he'll be back any minute." },
      { start: 4.6, end: 6.4, speaker: "Human", text: "This isn't like him." },
      { start: 7.0, end: 8.3, speaker: "Human", text: "Mostly." },
    ],
  },
  ev_l2_search_collapse: {
    id: "ev_l2_search_collapse",
    kind: "stills",
    pages: true, // each picture waits to be turned, and the last one wants asking twice
    duration: 3.6,
    preserveAudio: false,
    music: "downtown",
    destinationLevelId: "river",
    stills: [
      { start: 0.0, end: 1.2, imgId: "still_search_office" },
      { start: 1.2, end: 2.4, imgId: "still_search_station" },
      { start: 2.4, end: 3.6, imgId: "still_search_cafe" },
    ],
    captions: [
      { start: 0.0, end: 3.6, speaker: "Shareholders' meeting", text: "Moved to 1:00. Need the cat." },
    ],
  },
  ev_l3_business: {
    id: "ev_l3_business",
    kind: "video",
    src: "./assets/media/business/07_struggling_4s.mp4",
    duration: 4.0,
    preserveAudio: true,
    music: "river",
    destinationLevelId: "trees",
    stills: [{ start: 0, end: 4.0, imgId: "spark_biz_085" }],
    captions: [
      { start: 0.0, end: 4.0, speaker: "Shareholders' meeting", text: "Moved to 2:00. Still need the cat." },
    ],
  },
  ev_l4_business: {
    id: "ev_l4_business",
    kind: "video",
    src: "./assets/media/business/03_rope_4s.mp4",
    duration: 4.0,
    preserveAudio: true,
    music: "trees",
    destinationLevelId: "trestle",
    stills: [{ start: 0, end: 4.0, imgId: "spark_biz_087" }],
    captions: [
      { start: 0.0, end: 4.0, speaker: "Shareholders' meeting", text: "Moved to 3:00. Bring other shoes." },
    ],
  },
  ev_l5_business: {
    id: "ev_l5_business",
    kind: "video",
    src: "./assets/media/business/05_storm_4s.mp4",
    duration: 4.0,
    preserveAudio: true,
    music: "trestle",
    destinationLevelId: "owl_finale",
    stills: [{ start: 0, end: 4.0, imgId: "spark_biz_088" }],
    captions: [
      { start: 0.0, end: 4.0, speaker: "Shareholders' meeting", text: "Moved to 4:00. It's windy." },
    ],
  },
  ev_prevost_gust: {
    id: "ev_prevost_gust",
    kind: "video",
    src: "./assets/media/timbit_catch.mp4", // the gust itself happens in the game (gust.js), with our own Owl
    duration: 3.0,
    preserveAudio: true,
    music: null,
    destinationLevelId: "owl_finale",
    stills: [
      { start: 0, end: 1.6, imgId: "still_timbit_catch_01" },
      { start: 1.6, end: 3.0, imgId: "still_timbit_catch_02" },
    ],
    captions: [
      { start: 1.2, end: 3.0, speaker: "Timbit", text: "Got you. Nobody saw a thing." },
    ],
  },
  ev_l6_business_owl: {
    id: "ev_l6_business_owl",
    kind: "video",
    src: "./assets/media/business/08_owl1_4s.mp4",
    duration: 4.0,
    preserveAudio: true,
    music: "silence",
    destinationLevelId: "epilogue",
    stills: [{ start: 0, end: 4.0, imgId: "spark_biz_089" }],
    captions: [
      { start: 0.0, end: 4.0, speaker: "Minutes earlier", text: "Shareholders' meeting: moved to tomorrow." },
    ],
  },
  ev_bay_boardwalk: {
    id: "ev_bay_boardwalk",
    kind: "video",
    src: "./assets/media/business/10_boardwalk_4s.mp4",
    duration: 4.0,
    preserveAudio: true,
    music: "bay",
    destinationLevelId: "epilogue",
    stills: [{ start: 0, end: 4.0, imgId: "spark_biz_090" }],
    captions: [
      { start: 0.1, end: 1.4, speaker: "Business Business Inc.", text: "We made it!" },
      { start: 1.4, end: 3.2, speaker: "Business Business Inc.", text: "We're safe!" },
      { start: 3.2, end: 4.0, speaker: "Business Business Inc.", text: "Wait." },
    ],
  },
};

export const EXTRAS_SEARCH_SHORT_CLIPS = [
  "./assets/media/business/06_scrambling_4s.mp4",
  "./assets/media/business/07_struggling_4s.mp4",
  "./assets/media/business/01_climbing_4s.mp4",
  "./assets/media/business/02_branches_4s.mp4",
  "./assets/media/business/03_rope_4s.mp4",
  "./assets/media/business/04_wooden_4s.mp4",
  "./assets/media/business/05_storm_4s.mp4",
  "./assets/media/business/08_owl1_4s.mp4",
  "./assets/media/business/09_owl2_4s.mp4",
  "./assets/media/business/10_boardwalk_4s.mp4",
];

/**
 * The films were made at very different loudness. This much of each keeps them level: measured
 * (LUFS, the whole film), and brought down to -22.5. The two quietest are quieter than that already.
 */
const TRIM = {
  "04_wooden": 0.28, "09_owl2": 0.36, "07_struggling": 0.46, "08_owl1": 0.62, "06_scrambling": 0.76, "10_boardwalk": 0.78,
  "05_storm": 0.83, after_L1: 0.83, "stamp.mp4": 0.94,
  "story/timbit": 0.56, "story/ember": 0.43, "story/breach": 0.43, "story/dexter": 0.56, "story/goose": 0.94, "story/bear": 0.77, "story/otter": 0.74, "story/syrup": 0.79,
};
export const filmTrim = (src = "") => Object.entries(TRIM).find(([name]) => src.includes(name))?.[1] ?? 1;

export function getActiveCaption(eventDef, t) {
  if (!eventDef?.captions) return null;
  for (const c of eventDef.captions) {
    if (t >= c.start && t < c.end) return c;
  }
  // The last words stay up for as long as the last picture does.
  const last = eventDef.captions[eventDef.captions.length - 1];
  return t >= eventDef.duration && last?.end >= eventDef.duration - 0.01 ? last : null;
}

export function getActiveStillId(eventDef, t) {
  if (!eventDef?.stills || eventDef.stills.length === 0) return "still_boardroom_fallback";
  for (const s of eventDef.stills) {
    if (t >= s.start && t < s.end) return s.imgId;
  }
  return eventDef.stills[eventDef.stills.length - 1].imgId;
}

export function createCutawayState(eventId, options = {}) {
  const def = CUTAWAY_EVENTS[eventId];
  if (!def) return null;
  return {
    eventId,
    def,
    t: 0,
    finished: false,
    skipped: false,
    completedOnce: false,
    fallbackMode: Boolean(options.reducedMotion || def.kind === "stills" || options.forceFallback),
    reducedMotion: Boolean(options.reducedMotion),
    videoReady: false,
    videoFailed: false,
    practiceOnly: Boolean(options.practiceOnly),
    onComplete: options.onComplete || null,
  };
}

export function stepCutawayState(cs, dt, videoEl = null) {
  if (!cs || cs.finished) return true;
  if (cs.waiting) {
    cs.waited = (cs.waited || 0) + dt;
    return false;
  }
  if (!cs.fallbackMode && videoEl && !videoEl.paused && Number.isFinite(videoEl.currentTime)) {
    // A film that has stopped arriving counts as a film that won't play.
    cs.stuck = videoEl.currentTime === cs.t ? (cs.stuck || 0) + dt : 0;
    if (cs.stuck > 3) {
      cs.fallbackMode = true;
      cs.videoFailed = true;
      return false;
    }
    cs.t = videoEl.currentTime;
    if (videoEl.ended || cs.t >= cs.def.duration - 0.04) return over(cs);
    return false;
  }
  if (cs.def.pages) {
    // It never turns itself, so a press can't land on a picture that has only just come up.
    cs.page ??= 0;
    cs.pageT = (cs.pageT || 0) + dt;
    cs.t = cs.def.stills[cs.page].start + 0.001;
    return false;
  }
  // A film with no picture of its own, that won't play, is simply not there.
  if (cs.videoFailed && !cs.def.stills?.length) return (cs.finished = true);
  cs.t = Math.min(cs.def.duration, cs.t + dt);
  if (cs.t >= cs.def.duration) return over(cs);
  return false;
}

/** The end of a scene holds its last picture until somebody presses something. */
function over(cs) {
  cs.t = cs.def.duration;
  if (cs.def.auto) cs.finished = true;
  else cs.waiting = true;
  return cs.finished;
}

/** Is there anything left to see, or is it only waiting for him? Pictures may be turned as soon as they have been seen. */
export const PAGE_HOLD = 0.7;
export const readyToTurn = (cs) => Boolean(cs && !cs.finished && (cs.def.pages ? (cs.pageT || 0) >= PAGE_HOLD : cs.waiting || (cs.def.passing && cs.t >= (cs.def.hold || 0))));
export function turnCutaway(cs) {
  if (!readyToTurn(cs)) return false;
  if (cs.def.pages) {
    if (cs.page < cs.def.stills.length - 1) {
      cs.page += 1;
      cs.pageT = 0;
      cs.t = cs.def.stills[cs.page].start + 0.001;
      return false;
    }
    if (!cs.asked) {
      cs.asked = true;
      return false;
    }
  }
  cs.finished = true;
  return true;
}

export function skipCutaway(cs) {
  if (!cs || cs.finished || cs.t < (cs.def.hold || 0)) return false;
  cs.skipped = true;
  cs.finished = true;
  cs.t = cs.def.duration;
  return true;
}

export function completeCutawayOnce(cs, save = null, persistFn = null) {
  if (!cs || cs.completedOnce) return false;
  cs.completedOnce = true;
  cs.finished = true;

  if (!cs.practiceOnly && save?.progress?.campaign) {
    const camp = save.progress.campaign;
    if (camp.pendingEventId === cs.eventId) {
      camp.pendingEventId = null;
    }
    if (!camp.completedEventIds.includes(cs.eventId)) {
      camp.completedEventIds.push(cs.eventId);
    }
    if (typeof persistFn === "function") {
      persistFn();
    }
  }

  if (typeof cs.onComplete === "function") {
    cs.onComplete({ skipped: cs.skipped, eventId: cs.eventId });
  }
  return true;
}

export function renderCutawayFallback(ctx, cs, bundle, vw = 640, vh = 360) {
  const imgId = getActiveStillId(cs.def, cs.t);
  // While a film is on its way, and has no picture of its own, the screen is simply dark.
  const img = cs.def.kind === "video" && !cs.def.stills?.length ? null : bundle?.images?.[imgId] || bundle?.images?.still_boardroom_fallback;
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, vw, vh);
  if (img) {
    // Pictures made at this size are shown at this size, pixel for pixel.
    if (img.width === vw && Math.abs(img.height - vh) <= 6) ctx.drawImage(img, 0, Math.round((vh - img.height) / 2));
    else ctx.drawImage(img, 0, 0, vw, vh);
  }
  // Subtle pixel frame border
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.strokeRect(0.5, 0.5, vw - 1, vh - 1);
}
