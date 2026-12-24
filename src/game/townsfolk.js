/** The people of Cowichan Bay. They are the same five from Duncan, and somebody with a camera. They followed the pawprints. */
import { drawSheet } from "./sheets.js";

/** Which row of the painted people each one is. */
const ROW = { bay_celebrity: 0, bay_trees_syrup: 1, bay_duncan_tee: 2, bay_trestle_owl: 3, bay_river_otter: 4 };
const STAND = 3;
const POSE = { gasp: 4, aww: 5 };

/** `face`: "" as they are, "gasp" when he lands beside them, "aww" when he sits with them. */
export function drawTownsperson(ctx, id, x, feetY, t, faceLeft, face = "") {
  // A pixel taller as they breathe; their shoes stay put.
  const breath = 1 + (Math.sin(t * 2.4 + x * 0.01) > 0.3 ? 1 / 64 : 0);
  const hop = face === "gasp" && Math.sin(t * 16) > 0.4 ? 2 : 0;
  if (id === "bay_timbits_photo") return drawSheet(ctx, "ss_mw_crowd_a", 1, x, feetY - hop, { flip: faceLeft, scaleY: breath });
  if (ROW[id] === undefined) return false;
  return drawSheet(ctx, "ss_street_people", ROW[id] * 6 + (POSE[face] ?? STAND), x, feetY - hop, { flip: faceLeft, scaleY: breath });
}
