/**
 * Leaving a place in the style of the place: paper over the office, an awning down over Duncan,
 * a wave up the river. `cover` runs from 0 (nothing) to 1 (everything). All of them are fully
 * closed at 1, so whatever changes behind them is never seen changing.
 */
import { picture } from "./sheets.js";

const DARK = "#100e1c";
/** A number from 0 to 1 that looks like chance and is always the same for the same n. */
const gap = (n) => {
  const s = Math.sin((n + 1) * 127.1) * 43758.5453;
  return s - Math.floor(s);
};
const smooth = (u) => u * u * (3 - 2 * u);
const part = (cover, from, to) => smooth(Math.max(0, Math.min(1, (cover - from) / (to - from))));

const CURTAINS = {
  /** Agendas. Dozens of agendas. */
  office(ctx, c, vw, vh, leaving) {
    const cols = 6;
    const rows = 4;
    const w = vw / cols;
    const h = vh / rows;
    for (let i = 0; i < cols * rows; i++) {
      const u = part(c, gap(i) * 0.55, gap(i) * 0.55 + 0.45);
      if (!u) continue;
      const x = (i % cols) * w + w / 2 + (1 - u) * (leaving ? 420 : -420);
      const y = Math.floor(i / cols) * h + h / 2 - (1 - u) * 130;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((1 - u) * (gap(i + 40) - 0.5) * 5 + (gap(i + 9) - 0.5) * 0.12 * (1 - u));
      ctx.fillStyle = "#1c1626";
      ctx.fillRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6);
      ctx.fillStyle = i % 5 === 2 ? "#efe3c4" : "#fbf3df";
      ctx.fillRect(-w / 2 - 1, -h / 2 - 1, w + 2, h + 2);
      ctx.fillStyle = "#b8b0a0";
      for (let k = 0; k < 6; k++) ctx.fillRect(-w / 2 + 12, -h / 2 + 18 + k * 10, (w - 24) * (0.5 + gap(i * 7 + k) * 0.5), 2);
      ctx.fillStyle = "#c8563f";
      ctx.fillRect(-w / 2 + 12, -h / 2 + 9, 26, 4);
      ctx.restore();
    }
  },
  /** Somebody winds the awning down. */
  downtown(ctx, c, vw, vh) {
    const drop = Math.round((vh + 40) * smooth(c)) - 34;
    const n = 16;
    const w = vw / n;
    for (let i = 0; i < n; i++) {
      const red = i % 2 === 0;
      ctx.fillStyle = red ? "#d9415d" : "#fbf3df";
      ctx.fillRect(Math.floor(i * w), 0, Math.ceil(w), Math.max(0, drop + 12));
      ctx.fillStyle = red ? "#982741" : "#d8cdb4";
      ctx.fillRect(Math.floor(i * w), Math.max(0, drop), Math.ceil(w), 10);
      ctx.beginPath();
      ctx.fillStyle = red ? "#d9415d" : "#fbf3df";
      ctx.arc((i + 0.5) * w, drop + 10, w / 2, 0, Math.PI);
      ctx.fill();
    }
    ctx.fillStyle = "#1c1626";
    if (drop > 0) ctx.fillRect(0, drop - 3, vw, 3);
  },
  /** The river comes up and has him. */
  river(ctx, c, vw, vh, leaving, t) {
    const y = vh + 34 - (vh + 70) * smooth(c);
    for (const [lift, color, speed] of [[0, "#8fd2da", 5], [9, "#2f7f96", 4], [26, "#1c5870", 3]]) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, vh);
      for (let x = 0; x <= vw + 8; x += 8) ctx.lineTo(x, Math.round((y + lift + Math.sin(x * 0.022 + t * speed) * 11 + Math.sin(x * 0.06 - t * 3) * 4) / 2) * 2);
      ctx.lineTo(vw, vh);
      ctx.fill();
    }
    ctx.fillStyle = "#e9fbff";
    for (let i = 0; i < 26; i++) ctx.fillRect(gap(i) * vw, y + 34 + gap(i + 60) * vh, 5 + gap(i + 9) * 20, 2);
  },
  /** Leaves, from both sides at once. */
  trees(ctx, c, vw, vh) {
    ctx.fillStyle = "#0a1513";
    const half = Math.round((vw / 2 + 60) * smooth(c));
    ctx.fillRect(0, 0, half - 50, vh);
    ctx.fillRect(vw - half + 50, 0, half, vh);
    const img = picture("spark_cedar_near");
    if (!img || !half) return;
    // The painted ferns, a thick layer and a nearer one, on each edge.
    const w = Math.floor(img.width / 2);
    for (const [back, down] of [[0, 40], [34, 230]]) {
      ctx.drawImage(img, 0, down, w, vh, half - 52 - back, 0, w, vh);
      ctx.drawImage(img, img.width - w, down, w, vh, vw - half + 52 + back - w, 0, w, vh);
    }
  },
  /** Planks, one after another, from alternate sides. */
  trestle(ctx, c, vw, vh) {
    const n = 9;
    const h = Math.ceil(vh / n);
    for (let i = 0; i < n; i++) {
      const u = part(c, (i / n) * 0.55, (i / n) * 0.55 + 0.45);
      const x = Math.round((i % 2 ? 1 : -1) * (1 - u) * (vw + 20));
      ctx.fillStyle = "#1c1626";
      ctx.fillRect(x, i * h, vw, h);
      const beams = picture("ss_platforms_trestle");
      if (beams) {
        ctx.drawImage(beams, 44, 13, 600, 40, x, i * h, vw, h);
        continue;
      }
      ctx.fillStyle = i % 3 ? "#6d4d34" : "#5e4230";
      ctx.fillRect(x, i * h + 2, vw, h - 4);
      ctx.fillStyle = "#94704c";
      ctx.fillRect(x, i * h + 2, vw, 3);
      ctx.fillStyle = "#4a3424";
      for (let k = 0; k < 7; k++) ctx.fillRect(x + gap(i * 9 + k) * vw, i * h + 10 + gap(i * 5 + k) * (h - 18), 40 + gap(k) * 70, 2);
      for (const bx of [16, vw - 24]) { ctx.fillStyle = "#1c1626"; ctx.fillRect(x + bx, i * h + h / 2 - 4, 8, 8); ctx.fillStyle = "#aab7bc"; ctx.fillRect(x + bx + 2, i * h + h / 2 - 2, 4, 4); }
    }
  },
  /** One wing, from corner to corner. */
  owl_finale(ctx, c, vw, vh, leaving) {
    const u = smooth(c);
    ctx.save();
    if (!leaving) { ctx.translate(vw, 0); ctx.scale(-1, 1); }
    const reach = (vw + 420) * u;
    ctx.fillStyle = "#1b2440";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(reach, 0);
    ctx.lineTo(reach - 250, vh);
    ctx.lineTo(0, vh);
    ctx.fill();
    for (let row = 0; row < 3; row++) for (let i = 0; i < 12; i++) {
      const v = i / 11;
      const x = reach - 250 * v - row * 58 + 18;
      ctx.fillStyle = [["#45e0d0", "#2f4f7a"], ["#2f4f7a", "#24365c"], ["#24365c", "#1b2440"]][row][i % 2];
      ctx.beginPath();
      ctx.ellipse(x - 26, v * vh, 64, 15, -0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(217, 255, 249, 0.35)";
      if (!row) ctx.fillRect(x - 50, v * vh - 1, 52, 2);
    }
    ctx.restore();
  },
};

/** The last place closes like the end of a film, with the light going down behind it. */
function sunset(ctx, open, center, vw, vh) {
  ctx.fillStyle = open > 0.6 ? "#7a3b2e" : open > 0.3 ? "#4a2438" : DARK;
  ring(ctx, open, center, vw, vh, 26);
  ctx.fillStyle = DARK;
  ring(ctx, open, center, vw, vh, 0);
}
function ring(ctx, open, center, vw, vh, inset) {
  ctx.beginPath();
  ctx.rect(0, 0, vw, vh);
  const r = open * Math.hypot(vw, vh) - inset;
  if (r > 0) ctx.arc(center.x, center.y, r, 0, Math.PI * 2, true);
  ctx.fill();
}

export function drawCurtain(ctx, kind, open, center, vw, vh, leaving, t) {
  if (CURTAINS[kind]) CURTAINS[kind](ctx, 1 - open, vw, vh, leaving, t);
  else if (kind === "epilogue") sunset(ctx, open, center, vw, vh);
  else {
    ctx.fillStyle = DARK;
    ring(ctx, open, center, vw, vh, 0);
  }
}
export const CURTAIN_NAMES = [...Object.keys(CURTAINS), "epilogue"];
/** What it sounds like when it closes: a noise in foley.js, and how hard. */
export const CURTAIN_NOISE = { office: ["paper"], downtown: ["creak", 0.3], river: ["splash", 0.5], trees: ["whoosh", 0.6], trestle: ["thud", 0.3], owl_finale: ["gust"], epilogue: ["whoosh", 0.3] };
