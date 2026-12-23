/**
 * What the music should be doing, from where he is and what is going on. Two dials:
 * `open` (0 is a tune heard through a wall, 1 is all of it) and `loud`.
 * Each level has a few rooms that hold their breath and one that lets go.
 */
const THIN = {
  office2: ["Break room"], duncan1: ["The bookshop"], duncan2: ["Through the café"], duncan6: ["The alley"],
  river3: ["The second sky"], river4: ["The eddy"], trees2: ["The knot-hole", "Rain hollow"], trees3: ["The hollow trunk"], trees4: ["The pantry"],
  trestle2: ["Among the timbers"], trestle3: ["The lull"], owl1: ["Two misses"], owl3: ["Two sets of prints", "Walk past"], bay: ["Pier end"],
};
/** One per level: the room everything in the level was leading to. */
export const BIG = {
  office3: "The quarterly reports", duncan5: "Every awning on the street", river4: "Log drive",
  trees4: "Everything you broke", trestle4: "The paper gale", owl1: "The enormous miss", bay: "The rail",
};
/** Has this place saved this room for last? */
export const isBig = (level, room) => Boolean(room) && [].concat(BIG[level.key] || []).includes(room);
export const roomAt = (level, x) => level.rooms?.find((r) => x >= r.x && x < r.x + r.w)?.name || null;

export function musicMood(state) {
  const { level, player, world, boss } = state;
  const room = roomAt(level, player.x);
  // The band gets into it as the fight goes on.
  if (boss?.active && !boss.defeated && !boss.passed && boss.kind !== "owl") return { open: 1, loud: 0.98 + 0.07 * (boss.part || 1), drums: 0.25 * ((boss.part || 1) - 1) };
  if (isBig(level, room) || state.big) return { open: 1, loud: 1.16, drums: 0.8 };
  if (THIN[level.key]?.includes(room)) return { open: 0.36, loud: 0.8 };
  if (world?.wind?.sheltered) return { open: 0.52, loud: 0.85 };
  return { open: 0.93, loud: 0.96 };
}

/** What a noise echoes off here. Inside the big cedar is its own thing. */
const ECHO = {
  "Break room": "office_break", "The bookshop": "shop", "Through the café": "shop", "Rain hollow": "hollow", "The hollow trunk": "hollow",
  "Among the timbers": "under", "The lull": "fog", "Two sets of prints": "fog",
};
export function echoOf(level, scene, x) {
  if (level.key === "trees3") return "hollow";
  if (level.key === "river1") return "fog";
  return ECHO[x === undefined ? null : roomAt(level, x)] || scene;
}
