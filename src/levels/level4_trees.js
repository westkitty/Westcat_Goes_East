/** Level 4 · Climbing Trees. What you break stays broken. Ends in The Throw. Rooms: ./trees_long.js */
import { TREES_SECTIONS } from "./trees_long.js";

export const LEVEL_4_TREES = {
  id: 4,
  levelId: "trees",
  name: "4. Climbing Trees",
  parTime: 220,
  bgm: "trees",
  exitFlash: true, // the four of them cross your two limbs
  sections: TREES_SECTIONS,
};
