/** Level 3 · River Crossing. The floor floats away. Rooms: ./river_long.js */
import { RIVER_SECTIONS } from "./river_long.js";

export const LEVEL_3_RIVER = {
  id: 3,
  levelId: "river",
  name: "3. River Crossing",
  parTime: 240,
  bgm: "currents",
  exitEventId: "ev_l3_business",
  sections: RIVER_SECTIONS,
};
