import { LEVEL_1_OFFICE } from "./level1_office.js";
import { LEVEL_2_DOWNTOWN } from "./level2_downtown.js";
import { LEVEL_3_RIVER } from "./level3_river.js";
import { LEVEL_4_TREES } from "./level4_trees.js";
import { LEVEL_5_TRESTLE } from "./level5_trestle.js";
import { LEVEL_6_OWL } from "./level6_owl.js";
import { LEVEL_7_BAY } from "./level7_bay.js";

export const LEVELS = [
  LEVEL_1_OFFICE,
  LEVEL_2_DOWNTOWN,
  LEVEL_3_RIVER,
  LEVEL_4_TREES,
  LEVEL_5_TRESTLE,
  LEVEL_6_OWL,
  LEVEL_7_BAY,
];

export function getLevelById(levelId) {
  return LEVELS.find((l) => l.levelId === levelId) || LEVELS[0];
}

export function cloneLevel(level) {
  return structuredClone(level);
}

/** Which map of rooms a save was made on. Section numbers from before 2 mean other places. */
export const LAYOUT = 2;

/** An older save goes to its named lantern, or to the start of the level it was in. */
function oldLayoutTarget(progress) {
  const id = progress?.campaign?.checkpointId;
  const named = LEVELS.flatMap((l, levelIndex) => l.sections.map((s, sectionIndex) => ({ levelIndex, sectionIndex, s })))
    .find(({ s }) => typeof id === "string" && s.checkpoints.some((cp) => cp.id === id));
  const saved = progress?.resume?.levelIndex;
  const byName = LEVELS.findIndex((l) => l.levelId === progress?.campaign?.levelId);
  const levelIndex = LEVELS[saved] ? saved : Math.max(0, byName);
  if (named && named.levelIndex === levelIndex) return { levelIndex, sectionIndex: named.sectionIndex, checkpointId: id };
  // The Owl's three places are still the same three places.
  const round = LEVELS[levelIndex].levelId === "owl_finale" ? progress.resume.sectionIndex : 0;
  return { levelIndex, sectionIndex: LEVELS[levelIndex].sections[round] ? round : 0, checkpointId: null };
}

/** Every move the rooms before this one hand out, on top of whatever the save already has. */
export function abilitiesBefore(levelIndex, sectionIndex, saved = {}) {
  const have = { airDash: Boolean(saved.airDash), doubleJump: Boolean(saved.doubleJump) };
  LEVELS.forEach((level, li) => level.sections.forEach((section, si) => {
    if (li > levelIndex || (li === levelIndex && si >= sectionIndex)) return;
    for (const pk of section.pickups) if (pk.kind in have) have[pk.kind] = true;
  }));
  return have;
}

// Earlier saves could retain a checkpoint from the previous section after
// recording a transition. Keep a valid recorded section when the two disagree.
export function resolveContinueTarget(progress) {
  if (progress?.layout !== LAYOUT) return oldLayoutTarget(progress);
  const { levelIndex, sectionIndex } = progress?.resume || {};
  const numeric = Number.isInteger(levelIndex) && Number.isInteger(sectionIndex) &&
    LEVELS[levelIndex]?.sections[sectionIndex] ? { levelIndex, sectionIndex } : null;
  const campaign = progress?.campaign;
  const stableIndex = LEVELS.findIndex((level) => level.levelId === campaign?.levelId);
  if (stableIndex >= 0 && typeof campaign.checkpointId === "string") {
    const sections = LEVELS[stableIndex].sections;
    for (let i = 0; i < sections.length; i++) {
      const cp = sections[i].checkpoints?.find((value) => value.id === campaign.checkpointId);
      if (cp && (!numeric || (numeric.levelIndex === stableIndex && numeric.sectionIndex === i))) {
        return { levelIndex: stableIndex, sectionIndex: i, checkpointId: cp.id };
      }
    }
  }
  return { ...(numeric || { levelIndex: stableIndex >= 0 ? stableIndex : 0, sectionIndex: 0 }), checkpointId: null };
}

export function recordContinueTarget(progress, levelIndex, sectionIndex, checkpointId = null) {
  progress.layout = LAYOUT;
  progress.resume = { levelIndex, sectionIndex };
  progress.campaign.levelId = LEVELS[levelIndex].levelId;
  progress.campaign.checkpointId = checkpointId;
}
