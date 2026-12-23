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
  const rooms = new Map();
  return {
    /** Once a picture while he is playing; anything else resets the clock. */
    sample(now, playing, room = "") {
      const gap = now - last;
      last = now;
      if (playing && room && gap > 0 && gap < 1000) {
        const r = rooms.get(room) || { room, pictures: 0, time: 0, late: 0, worst: 0 };
        r.pictures += 1;
        r.time += gap;
        if (gap > 34) r.late += 1;
        r.worst = Math.max(r.worst, gap);
        rooms.set(room, r);
      }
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
    /** For the Checks page: how smooth each place has been since the game was opened. */
    report: () => [...rooms.values()].filter((r) => r.pictures > 120).map((r) => ({ room: r.room, rate: Math.round((1000 * r.pictures) / r.time), late: +((100 * r.late) / r.pictures).toFixed(1), worst: Math.round(r.worst) })),
  };
}
