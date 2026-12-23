/**
 * What the music should be doing, from where he is and what is going on. Two dials:
 * `open` (0 is a tune heard through a wall, 1 is all of it) and `loud`.
 * Each level has a few rooms that hold their breath and one that lets go.
 */
const THIN = {
  office2: ["Break room"], duncan1: ["The bookshop"], duncan2: ["Through the café"], duncan6: ["The alley"],
  river3: ["The second sky"], river4: ["The eddy"], trees2: ["The knot-hole", "Rain hollow"], trees3: ["The hollow trunk"], trees4: ["The pantry"],
  trestle2: ["Among the timbers"], trestle3: ["The lull"], owl1: ["Two misses"], owl3: ["Two sets of prints", "Walk past"], trestle4: ["Nothing moving"],
};
/** One per level: the room everything in the level was leading to. */
export const BIG = {
  office2: "The domino floor", office3: "The quarterly reports", duncan3: "The runaway caboose", duncan5: "Every awning on the street",
  river4: ["The salmon run", "Log drive"], river6: "The last breath", trees4: ["Everything you broke", "The syrup flood"], trestle4: "The paper gale",
  owl1: ["The eclipse", "The enormous miss"], owl2: "The dive", bay: ["Once around the harbour", "Pier end", "The rail"],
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
  // He has sat down to look at something. Everybody plays a bit more quietly.
  if (state.gazing > 0.05) return { open: 0.93 - 0.16 * state.gazing, loud: 0.96 - 0.3 * state.gazing };
  // He is on a roll, and the band has noticed.
  const flow = Math.max(0, ((state.antics?.flow || 0) - 0.45) / 0.55);
  return { open: 0.93 + 0.07 * flow, loud: 0.96 + 0.14 * flow, drums: 0.5 * flow };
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
