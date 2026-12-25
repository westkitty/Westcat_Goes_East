/**
 * The floor belongs to the place: varnished boards in the office, sidewalk over brick in
 * town, timber on the trestle, bare rock on Prevost, boardwalk at the Bay. Everywhere
 * green keeps its grass. Each material is baked once as a 128px repeat.
 */
import { sceneIdFor } from "./scenery.js";
import { drawRock } from "./rock.js";
import { column, strip } from "./painted.js";

const GROUND = {
  office: "boards", office_break: "boards", office_hall: "boards", downtown: "sidewalk", station: "sidewalk", trestle: "timber", spire: "rock", bluff: "rock", prevost: "rock", bay: "dock",
};
const LEDGE = { office: "shelf", office_break: "shelf", office_hall: "shelf", downtown: "steel", station: "steel" };
/** [the ledge along the top, the wall under it] */
const PAINTED = { rock: ["mountain0", "cliff"], dock: ["river0", "piling"], timber: ["trestle0", "piling"], sidewalk: ["town0", "brick"], grass: ["mountain2", "cliff"], bank: ["river2", "stone"] };
const REPEAT = 128;
const cache = {};

const noise = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 97;

function canvas(w, h, paint) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  const box = (color, x, y, bw, bh) => {
    g.fillStyle = color;
    g.fillRect(x, y, bw, bh);
  };
  paint(box, g);
  return c;
}

const speckle = (box, w, h, y0, color, below) => {
  for (let y = y0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (noise(x, y) < below) box(color, x, y, 2, 2);
};

/** A course of beams seen end-on or side-on, with grain and joints. */
function beams(box, y, h, tones, joints, seed) {
  box(tones[1], 0, y, REPEAT, h);
  box(tones[2], 0, y, REPEAT, 2);
  box(tones[0], 0, y + h - 2, REPEAT, 2);
  for (let i = 0; i < 11; i++) {
    const x = (i * 41 + seed * 17) % REPEAT;
    box(tones[i % 3 ? 0 : 2], x, y + 4 + ((i * 7) % Math.max(1, h - 8)), 8 + (i % 4) * 5, 1);
  }
  for (const x of joints) box(tones[0], x, y, 2, h);
}

const TOPS = {
  boards: () =>
    canvas(REPEAT, 20, (box) => {
      beams(box, 0, 12, ["#6d3a1e", "#a9632f", "#e0a05c"], [40, 104], 1);
      box("#f2c481", 0, 0, REPEAT, 1);
      box("#4a2716", 0, 12, REPEAT, 8);
      box("#7d4726", 0, 13, REPEAT, 3);
    }),
  sidewalk: () =>
    canvas(REPEAT, 20, (box) => {
      box("#a9aeb0", 0, 0, REPEAT, 14);
      speckle(box, REPEAT, 14, 2, "#969c9f", 26);
      speckle(box, REPEAT, 14, 3, "#bfc4c4", 9);
      box("#dfe2df", 0, 0, REPEAT, 2);
      for (const x of [0, 64]) {
        box("#747b80", x, 0, 2, 14);
        box("#cfd3d2", x + 2, 2, 1, 12);
      }
      box("#6b7176", 0, 14, REPEAT, 6);
      box("#858b8f", 0, 14, REPEAT, 2);
    }),
  timber: () =>
    canvas(REPEAT, 20, (box) => {
      for (let i = 0; i < 8; i++) {
        const x = i * 16;
        const t = ["#8b6a4c", "#7d5d42", "#96744f"][noise(i, 3) % 3];
        box(t, x, 0, 16, 12);
        box("#c09c6f", x, 0, 15, 2);
        box("#4c3627", x + 15, 0, 1, 12);
        box("#5d4430", x + 3 + (i % 3) * 3, 4, 1, 6);
        box("#2f2520", x + 7, 4, 2, 2);
      }
      box("#3d2c21", 0, 12, REPEAT, 8);
      box("#5d4430", 0, 13, REPEAT, 3);
    }),
  rock: () =>
    canvas(REPEAT, 20, (box) => {
      box("#59606d", 0, 3, REPEAT, 17);
      for (let i = 0; i < 16; i++) {
        const x = i * 8;
        const up = noise(i, 11) % 4;
        box("#7c8593", x, up, 8, 20 - up);
        box("#a5afba", x, up, 8, 2);
        if (i % 3 === 0) box("#48505c", x + 6, up + 3, 2, 14);
      }
      speckle(box, REPEAT, 20, 8, "#626b79", 28);
    }),
};
TOPS.dock = () =>
  canvas(REPEAT, 20, (box) => {
    for (let i = 0; i < 6; i++) {
      const x = Math.round(i * (REPEAT / 6));
      box(["#b78a5c", "#a97d52", "#c1966a"][i % 3], x, 0, 22, 12);
      box("#e2bd8b", x, 0, 20, 2);
      box("#62442f", x + 20, 0, 2, 12);
      box("#6f5038", x + 4, 5, 2, 2);
      box("#6f5038", x + 14, 5, 2, 2);
    }
    box("#4e3727", 0, 12, REPEAT, 8);
    box("#7a583d", 0, 13, REPEAT, 3);
  });

const FILLS = {
  boards: () =>
    canvas(REPEAT, 64, (box) => {
      box("#3f2417", 0, 0, REPEAT, 64);
      for (let i = 0; i < 4; i++) {
        box("#553122", i * 32 + 3, 5, 26, 54);
        box("#6a3f2a", i * 32 + 3, 5, 26, 2);
        box("#2c180f", i * 32 + 6, 9, 20, 46);
        box("#4a2a1c", i * 32 + 8, 11, 16, 42);
      }
    }),
  sidewalk: () =>
    canvas(REPEAT, 64, (box) => {
      box("#4c3a3a", 0, 0, REPEAT, 64);
      for (let r = 0; r < 8; r++)
        for (let i = -1; i < 8; i++) {
          const x = i * 16 + (r % 2) * 8;
          box(["#7d4a40", "#8b5347", "#6f4139", "#93594b"][noise(i + 1, r) % 4], x, r * 8, 15, 7);
          box("#a4695a", x, r * 8, 15, 1);
        }
    }),
  timber: () =>
    canvas(REPEAT, 64, (box) => {
      beams(box, 0, 22, ["#3c2a20", "#5f4632", "#7e6044"], [], 2);
      beams(box, 22, 21, ["#35251c", "#553e2d", "#71563d"], [58], 5);
      beams(box, 43, 21, ["#3c2a20", "#5f4632", "#7e6044"], [], 9);
      for (const x of [14, 78]) for (const y of [8, 30, 52]) {
        box("#241a16", x, y, 5, 5);
        box("#8c8f92", x + 1, y + 1, 2, 2);
      }
    }),
  rock: () =>
    canvas(REPEAT, 64, (box) => {
      box("#4b525f", 0, 0, REPEAT, 64);
      for (let i = 0; i < 26; i++) {
        const x = (i * 53) % REPEAT;
        const y = (i * 29) % 64;
        const w = 14 + (noise(i, 7) % 16);
        box(["#565e6c", "#424955", "#606979"][i % 3], x, y, w, 6 + (i % 3) * 3);
        box("#707a89", x, y, w, 1);
      }
    }),
};
FILLS.dock = FILLS.timber;

function material(kind) {
  return (cache[kind] ??= { top: TOPS[kind](), fill: FILLS[kind]() });
}

function repeat(ctx, img, x, y, w, h, worldX) {
  let done = 0;
  while (done < w) {
    const from = (((worldX + done) % REPEAT) + REPEAT) % REPEAT;
    const n = Math.min(REPEAT - from, w - done);
    ctx.drawImage(img, from, 0, n, h, x + done, y, n, h);
    done += n;
  }
}

/** Paints a solid block. Returns false where the grass should do it instead. */
export function drawGround(ctx, level, revealed, p, x, y) {
  const kind = GROUND[sceneIdFor(level, revealed)];
  const painted = PAINTED[kind || (level.key?.startsWith("river") ? "bank" : "grass")];
  if (painted && p.w >= 1) {
    const [cap, wall] = painted;
    const rocky = wall === "cliff" || wall === "stone";
    if (rocky && p.h > 40) drawRock(ctx, (p.face ??= { ...p, look: "cliff" }), x, y, level);
    if ((rocky && p.h > 40) || column(ctx, wall, x, y + 12, p.w, Math.max(0, p.h - 12))) {
      ctx.fillStyle = "rgba(20, 16, 30, 0.38)";
      ctx.fillRect(x, y + 30, p.w, Math.max(0, p.h - 30));
      return strip(ctx, cap, x, y, p.w, { over: 2, seed: p.x, end: cap === "mountain2" ? 112 : 60, deep: p.h + 6 });
    }
  }
  if (!kind || p.w < 1) return false;
  const { top, fill } = material(kind);
  const wx = Math.round(p.x);
  for (let dy = 0; dy < p.h; dy += 64) repeat(ctx, fill, x, y + dy, p.w, Math.min(64, p.h - dy), wx);
  repeat(ctx, top, x, y, p.w, Math.min(20, p.h), wx);
  ctx.fillStyle = "rgba(12, 10, 20, 0.6)";
  ctx.fillRect(x, y, 2, p.h);
  ctx.fillRect(x + p.w - 2, y, 2, p.h);
  return true;
}

/** Thin ledges you can jump up through. Office shelves, steel canopies in town. */
export function drawLedge(ctx, level, revealed, p, x, y) {
  const kind = LEDGE[sceneIdFor(level, revealed)];
  if (!kind || p.kind) return false;
  const shelf = kind === "shelf";
  const [edge, face, dark, arm] = shelf ? ["#f0bd78", "#a35c2b", "#5e3219", "#4a2716"] : ["#d9dee0", "#5e7480", "#33434d", "#26323a"];
  const put = (color, px, py, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(px, py, w, h);
  };
  put("rgba(20, 12, 16, 0.28)", x + 4, y + 11, p.w - 8, 4);
  for (const bx of [x + 10, x + p.w - 16]) {
    put(arm, bx, y + 9, 6, 9);
    put(arm, bx + (bx === x + 10 ? 0 : 2), y + 18, 4, 5);
  }
  put(dark, x, y - 1, p.w, 12);
  put(face, x + 1, y, p.w - 2, 9);
  put(edge, x + 1, y, p.w - 2, 2);
  if (shelf) for (let i = 14; i < p.w - 12; i += 34) put("#8a4a22", x + i, y + 5, 16, 1);
  else for (let i = 12; i < p.w - 6; i += 22) put("#8fa2ab", x + i, y + 5, 2, 2);
  return true;
}

export const isGreen = (level, revealed) => !GROUND[sceneIdFor(level, revealed)];
