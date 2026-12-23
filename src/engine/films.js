/**
 * Every film has its original, which never changes, and most have a smaller copy: whole, uncut, the
 * same sound. The game plays the copy, and goes back to the original if the copy won't play.
 * Made by tools/light_films.sh.
 */
const HOME = "./assets/media/";
export const LIGHT = new Set([
  "start.mp4", "after_L1.mp4", "stamp.mp4", "timbit_catch.mp4", "moments/domino.mp4", "moments/flood.mp4",
  ...["01_climbing", "02_branches", "03_rope", "04_wooden", "05_storm", "06_scrambling", "07_struggling", "08_owl1", "09_owl2", "10_boardwalk"].map((n) => `business/${n}_4s.mp4`),
]);
export function lightOf(src) {
  const name = src.startsWith(HOME) ? src.slice(HOME.length) : "";
  return LIGHT.has(name) ? `${HOME}light/${name}` : src;
}
