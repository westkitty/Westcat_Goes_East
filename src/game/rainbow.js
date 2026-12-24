/**
 * Last night's rain comes off an awning, and the sun is out. One very big rainbow, right across the
 * street. Everything else holds its breath for half a second while it opens, and then carries on
 * exactly as it was: how fast he was going, and which way, is never touched.
 */
export const HOLD = 0.55; // how long the street waits
const OPEN = 0.5; // how long it takes to go across
const LAST = 5.2;
const BANDS = [[226, 74, 92], [244, 148, 66], [250, 220, 92], [104, 200, 120], [92, 170, 236], [160, 122, 224]];
const WIDE = 34;
const OUTER = 620;
const BELOW = 70; // its middle is under the street, so it goes off both sides of the picture
const SEEN = 576; // how tall the picture is where it happens, seen from well back

/** The awning that has only just tipped its water out, on the street that is all awnings. Nowhere else has a rainbow. */
export function newRainbow(level) {
  const from = level.platforms.find((p) => p.opensSky && p.holds && p.dumped && !p.bowed);
  if (from) from.bowed = true;
  return from || null;
}
/** True while the street should wait. */
export function stepRainbow(state, dt, onOpen) {
  const from = newRainbow(state.level);
  if (from) {
    // The first one opens it. The rest only keep it up there.
    if (state.rainbow) state.rainbow.t = Math.min(state.rainbow.t, HOLD + OPEN);
    else {
      state.rainbow = { t: 0, x: from.x + from.w / 2 };
      onOpen?.();
    }
  }
  const bow = state.rainbow;
  if (!bow) return false;
  bow.t += dt;
  if (bow.t >= LAST) state.rainbow = null;
  return bow.t < HOLD;
}

let made = null;
/** One art pixel to a screen pixel, like everything else, with soft edges made of dots. */
function arch() {
  if (made) return made;
  const c = Object.assign(document.createElement("canvas"), { width: OUTER * 2, height: OUTER });
  const g = c.getContext("2d");
  const d = g.createImageData(c.width, c.height);
  const dots = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    const r = OUTER - Math.hypot(x - OUTER + 0.5, OUTER - y - 0.5);
    const at = (r + (dots[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * 5) / WIDE;
    if (at < 0 || at >= BANDS.length) continue;
    d.data.set([...BANDS[Math.floor(at)], 255], (y * c.width + x) * 4);
  }
  g.putImageData(d, 0, 0);
  return (made = c);
}

/** In the sky: behind the street, in front of the far-off hills. */
export function drawRainbow(ctx, state, vw, vh) {
  const bow = state.rainbow;
  if (!bow) return;
  const calm = state.settings?.reducedMotion;
  const open = calm ? 1 : Math.min(1, bow.t / OPEN);
  const cx = Math.round(vw / 2);
  const k = vh / SEEN;
  const foot = Math.round(vh + BELOW * k);
  ctx.save();
  ctx.globalAlpha *= 0.86 * Math.min(1, (LAST - bow.t) / 1.4) * (calm ? Math.min(1, bow.t / 0.4) : 1);
  if (open < 1) {
    // It goes over from left to right, like a wet brush.
    ctx.beginPath();
    ctx.moveTo(cx, foot);
    ctx.arc(cx, foot, (OUTER + 40) * k, Math.PI, Math.PI * (1 + open));
    ctx.closePath();
    ctx.clip();
  }
  ctx.drawImage(arch(), Math.round(cx - OUTER * k), Math.round(foot - OUTER * k), Math.round(OUTER * 2 * k), Math.round(OUTER * k));
  ctx.restore();
}
