/**
 * Watches how long pictures take to arrive. If a machine can't keep up for a few seconds, the
 * dressing goes (glows, reflections, near leaves) and the game stays smooth. One way only:
 * a picture that keeps changing its mind is worse than a plain one.
 */
const SLOW = 1000 / 48;
const WINDOW = 150; // pictures
export function createPace() {
  let last = 0;
  let sum = 0;
  let n = 0;
  let strikes = 0;
  let light = false;
  return {
    /** Once a picture while he is playing; anything else resets the clock. */
    sample(now, playing) {
      const gap = now - last;
      last = now;
      if (light || !playing || gap <= 0 || gap > 250) {
        if (!playing) sum = n = 0;
        return light;
      }
      sum += gap;
      n += 1;
      if (n < WINDOW) return light;
      strikes = sum / n > SLOW ? strikes + 1 : 0;
      sum = n = 0;
      if (strikes >= 2) light = true;
      return light;
    },
    isLight: () => light,
  };
}
