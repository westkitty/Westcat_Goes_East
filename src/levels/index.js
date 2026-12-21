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
