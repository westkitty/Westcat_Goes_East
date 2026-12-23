/** The map on the pause screen: a trail that has been walked, a cat walking it, and weather where there is some. */
const PINS = [[38, 128], [88, 118], [138, 108], [182, 90], [224, 78], [262, 62], [292, 110]];
const INK = "#1c1626";
const BENDS = [[62, 134], [112, 104], [162, 110], [204, 72], [244, 78], [292, 74]];

/** Where along the trail: 0 is the office, 6 is the Bay. */
export function trailPoint(u) {
  const i = Math.max(0, Math.min(5, Math.floor(u)));
  const v = Math.max(0, Math.min(1, u - i));
  const [a, m, b] = [PINS[i], BENDS[i], PINS[i + 1]];
  const at = (k) => (1 - v) ** 2 * a[k] + 2 * v * (1 - v) * m[k] + v * v * b[k];
  return [at(0), at(1)];
}

export function drawTrailMap(canvas, bundle, vm, part = 0, t = 9, calm = false) {
  if (!canvas || !bundle?.images) return;
  const ctx = canvas.getContext("2d");
  const imgs = bundle.images;
  const { width: w, height: h } = canvas;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, w, h);
  if (imgs.spark_world_map) ctx.drawImage(imgs.spark_world_map, 0, 0, w, h);
  else {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, w, h);
  }
  if (imgs.spark_map_landmarks) {
    ctx.globalAlpha = 0.25;
    ctx.drawImage(imgs.spark_map_landmarks, 0, 0, w, h);
    ctx.globalAlpha = 1;
  }
  const legs = vm?.legs || [];
  const here = Math.max(0, legs.findIndex((l) => l.status === "here"));
  const target = Math.min(6, here + (here < 6 ? part * 0.8 : 0));
  // He walks the last stretch each time the map is opened.
  const start = Math.max(0, target - 1);
  const e = calm ? 1 : Math.min(1, t / 1.3);
  const now = start + (target - start) * e * e * (3 - 2 * e);
  for (let i = 0; i <= 96; i++) {
    const u = i / 16;
    const [x, y] = trailPoint(u);
    const walked = u <= now + 0.01;
    ctx.fillStyle = INK;
    ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 4);
    ctx.fillStyle = walked ? "#ffd447" : "rgba(251, 243, 223, 0.55)";
    ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
  }
  PINS.forEach(([x, y], i) => {
    const status = legs[i]?.status || "undiscovered";
    const reached = i <= now + 0.02;
    const pop = !calm && status === "here" ? 1 + Math.round(Math.sin(t * 4)) * 0.5 : 0;
    const r = 5 + pop;
    ctx.fillStyle = INK;
    ctx.fillRect(x - r - 1, y - r - 1, r * 2 + 2, r * 2 + 2);
    ctx.fillStyle = status === "here" ? "#45e0d0" : status === "done" || (reached && status !== "undiscovered") ? "#ffd447" : "#6d7688";
    ctx.fillRect(x - r + 1, y - r + 1, r * 2 - 2, r * 2 - 2);
    if (legs[i]?.fairyFound) {
      ctx.fillStyle = "#ff8fc0";
      ctx.fillRect(x + 4, y - 8, 4, 4);
      ctx.fillStyle = "#fff";
      ctx.fillRect(x + 5, y - 7, 2, 2);
    }
  });
  const [x, y] = trailPoint(now);
  const step = calm || e >= 1 ? 0 : Math.floor(t * 9) % 2;
  if (imgs.spark_map_marker) ctx.drawImage(imgs.spark_map_marker, Math.round(x) - 13, Math.round(y) - 27 - step * 2 - (calm || e < 1 ? 0 : Math.floor(t * 1.5) % 2), 26, 26);
}
