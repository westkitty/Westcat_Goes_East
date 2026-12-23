/**
 * Arriving somewhere. A postcard of the place, then the picture opens and the camera comes
 * slowly back across it to him. Any press skips the lot. The clock does not run.
 */
import { picture } from "./sheets.js";
import { VIEWS } from "./views.js";

const CARD = 2.1;
const LOOK = 3;
const FACES = { downtown: "ss_postcard_2", river: "ss_postcard_3", trees: "ss_postcard_4", trestle: "ss_postcard_5", epilogue: "ss_postcard_7" };
/** The office and the mountain use their own views: this owl is blue, and no other owl will do. */
export const postcardOf = (levelId) => FACES[levelId] || VIEWS[levelId];
const GREETINGS = { office: "GREETINGS FROM THE OFFICE", downtown: "GREETINGS FROM DUNCAN", river: "WET WISHES FROM THE KOKSILAH", trees: "HIGH TIMES IN THE CEDARS", trestle: "KINSOL TRESTLE: MIND THE GAPS", owl_finale: "MOUNT TZOUHALEM. IT SEES YOU", epilogue: "WISH YOU WERE HERE. COWICHAN BAY" };
const smooth = (u) => u * u * (3 - 2 * u);

export function startPostcard(state) {
  const { camera, level, settings } = state;
  if (!picture(postcardOf(level.levelId))) return;
  const far = Math.min(level.levelId === "owl_finale" ? 420 : 1500, // past that it is all cliff
    Math.max(0, level.width - 640) - camera.x);
  state.postcard = { t: 0, home: { x: camera.x, y: camera.y }, far: settings.reducedMotion ? 0 : far };
  if (state.postcard.far) camera.x = camera.prevX = state.postcard.home.x + far;
}

/** True while it has the floor. */
export function stepPostcard(state, dt, pressed) {
  const c = state.postcard;
  if (!c) return false;
  c.t += dt;
  const { camera } = state;
  const end = CARD + (c.far ? LOOK : 0.3);
  if (pressed && c.t > 0.25) c.t = Math.max(c.t, c.t < CARD ? CARD : end);
  const u = c.far ? smooth(Math.max(0, Math.min(1, (c.t - CARD - 0.2) / (LOOK - 0.2)))) : 1;
  camera.x = camera.prevX = c.home.x + c.far * (1 - u);
  camera.y = camera.prevY = c.home.y;
  if (c.t < end) return true;
  camera.x = camera.prevX = c.home.x;
  state.postcard = null;
  return false;
}

export function drawPostcard(ctx, state, vw, vh) {
  const c = state.postcard;
  if (!c) return;
  const img = picture(postcardOf(state.level.levelId));
  const open = Math.max(0, Math.min(1, (c.t - CARD + 0.35) / 0.6));
  if (!img || open >= 1) return;
  const calm = state.settings.reducedMotion;
  const up = calm ? 1 : 1 - (1 - Math.min(1, c.t / 0.35)) ** 3;
  // Held in the hand, then it is all there is, then you are in it.
  const s = 0.66 + 0.02 * Math.min(1, c.t / CARD) + (calm ? 0 : smooth(open) * 0.62);
  ctx.save();
  ctx.globalAlpha = 1 - smooth(open);
  ctx.fillStyle = "#14101f";
  ctx.fillRect(0, 0, vw, vh);
  ctx.translate(vw / 2, vh / 2 + 6 + (1 - up) * 260);
  ctx.rotate((calm ? 0 : -0.03) * (1 - open));
  ctx.scale(s, s);
  const w = 640;
  const h = 360;
  ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
  ctx.fillRect(-w / 2 - 8, -h / 2 - 6, w + 34, h + 34);
  ctx.fillStyle = "#1c1626";
  ctx.fillRect(-w / 2 - 20, -h / 2 - 20, w + 40, h + 40);
  ctx.fillStyle = "#fbf3df";
  ctx.fillRect(-w / 2 - 17, -h / 2 - 17, w + 34, h + 34);
  const cut = Math.max(0, img.width * (h / img.height) - w);
  const k = h / img.height;
  ctx.drawImage(img, cut / 2 / k, 0, w / k, img.height, -w / 2, -h / 2, w, h);
  const words = GREETINGS[state.level.levelId] || "";
  ctx.font = "900 25px ui-monospace, Menlo, Consolas, monospace";
  ctx.textAlign = "center";
  const y = -h / 2 + 42;
  ctx.fillStyle = "#1c1626";
  for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 3], [-2, 3], [0, 4]]) ctx.fillText(words, ox, y + oy);
  ctx.fillStyle = "#ffe08a";
  ctx.fillText(words, 0, y);
  ctx.restore();
}
