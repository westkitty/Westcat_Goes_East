/**
 * Things between you and the play: a branch hanging in from the top, somebody's umbrella going
 * past along the bottom. Darker, because they are nearer. They only ever use the strip above the action
 * and the strip of earth below it, and a branch is gone before he climbs up to it, so they cannot hide a jump.
 */
import { drawSheet, picture } from "./sheets.js";
import { sway as nod } from "./sway.js";
import { bendOn } from "./wind.js";
const VW = 640;
const VH = 360;
const TOP = { downtown: "wires", station: "wires", river: "bough", trees: "bough", canopy: "bough", trestle: "beam", bluff: "pine", tzouhalem: "bough", prevost: "pine", bay: "rigging" };
const CROWD = new Set(["downtown", "station"]);
const made = new Map();

const sheet = (w, h) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
};
/** Made once from the painted pictures, and darkened, because it is close and the light is behind it. */
function cutting(name, needs, w, h, paint, shade, much) {
  if (made.has(name)) return made.get(name);
  if (!needs.every((id) => picture(id))) return null;
  const [c, g] = sheet(w, h);
  paint(g);
  g.globalCompositeOperation = "source-atop";
  g.globalAlpha = much;
  g.fillStyle = shade;
  g.fillRect(0, 0, w, h);
  made.set(name, c);
  return c;
}

const FERN = "spark_cedar_near";
/** The painted border of ferns and moss, turned to hang from the top. It thins to nothing at both ends. */
function fringe(g, from, w) {
  const img = picture(FERN);
  const deep = 107;
  for (let x = 0; x < w; x += 2) {
    const u = Math.sin(((x + 1) / w) * Math.PI) ** 0.6;
    const long = Math.max(0, Math.round((deep * u) / 2) * 2);
    // One slice of the left-hand border: down that picture is along this one.
    g.save();
    g.beginPath();
    g.rect(x, 0, 2, long);
    g.clip();
    g.translate(x, long - deep);
    g.transform(0, 1, 1, 0, 0, 0);
    g.drawImage(img, 0, from + x, deep, 2, 0, 0, deep, 2);
    g.restore();
  }
}

const ART = {
  bough: () => cutting("bough", [FERN], 380, 107, (g) => fringe(g, 4, 380), "#0b1c1c", 0.28),
  pine: () => cutting("pine", [FERN], 340, 107, (g) => fringe(g, 250, 340), "#101a30", 0.5),
  /** Three crows on the wire, minding their business. */
  wires: () => cutting("wires", ["ss_crow"], 520, 70, (g) => {
    g.strokeStyle = "#1b1d2a";
    for (const [width, y, dip] of [[3, 14, 52], [2, 4, 26]]) {
      g.lineWidth = width;
      g.beginPath();
      g.moveTo(0, y);
      g.quadraticCurveTo(260, y + dip, 520, y);
      g.stroke();
    }
    for (const [x, cell, flip] of [[196, 0, false], [244, 7, false], [318, 1, true]]) drawSheet(g, "ss_crow", cell, x, 15 + 104 * (x / 520) * (1 - x / 520), { flip });
  }, "#12131f", 0.35),
  beam: () => cutting("beam", ["ss_platforms_trestle"], 420, 64, (g) => g.drawImage(picture("ss_platforms_trestle"), 14, 0, 420, 64, 0, 0, 420, 64), "#141118", 0.6),
  rigging: () => cutting("rigging", ["ss_party"], 464, 98, (g) => {
    for (let i = 0; i < 4; i++) drawSheet(g, "ss_party", 3 + i, 58 + i * 116, 97, { scale: 2 });
  }, "#2a1a22", 0.35),
  /** Somebody going the other way, seen from the shoulders up. */
  umbrella: () => cutting("umbrella", ["ss_street_people"], 188, 84, (g) => drawSheet(g, "ss_street_people", 0, 94, 127, { scale: 2 }), "#171522", 0.45),
};

const gap = (i, seed) => {
  const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** How far the bottom of each goes in a gale. A beam goes nowhere. */
const LOOSE = { bough: 13, pine: 11, wires: 4, rigging: 9 };
/** Held along the top edge; the further down, the further it goes. */
function hung(ctx, pic, x, y, lean) {
  if (Math.abs(lean) < 0.5) return void ctx.drawImage(pic, x, y);
  for (let r = 0; r < pic.height; r += 6) {
    const h = Math.min(6, pic.height - r);
    ctx.drawImage(pic, 0, r, pic.width, h, x + Math.round(lean * (r / pic.height) ** 1.4), y + r, pic.width, h);
  }
}

export function drawNear(ctx, state, scene, cam, t, vw) {
  const { level, player } = state;
  if (level.quiet || vw !== VW) return; // not over the Estuary, and not while the camera is a long way back
  const high = player.y - cam.y;
  ctx.save();
  // Overhead: only in flat rooms, where the top of the picture is always sky.
  const top = TOP[scene];
  const pic = top && level.height <= 400 ? ART[top]() : null;
  if (pic) {
    const every = 1240;
    const shift = cam.x * 1.5;
    for (let i = Math.floor(shift / every) - 1; i * every - shift < VW; i++) {
      const x = Math.round((i * every + gap(i, 1) * 700 - shift) / 2) * 2;
      if (x > VW || x + pic.width < 0) continue;
      ctx.globalAlpha = Math.max(0, Math.min(1, (high - 96) / 50)); // gone before he gets up there
      hung(ctx, pic, x, -14 + Math.round(nod(i * 0.17, 4) * 1.6), bendOn(x + pic.width / 2, i) * (LOOSE[top] ?? 0));
    }
  }
  // Underfoot, when it rains: umbrellas going by, in the strip of ground below the floor he is walking on.
  const floor = (level.ground ?? 304) - cam.y;
  if (CROWD.has(scene) && (state.weather?.rain || 0) > 0.08 && floor > VH - 74 && floor < VH - 40) {
    const pic = ART.umbrella();
    const every = 900;
    const shift = cam.x * 1.6 + t * 34;
    ctx.beginPath();
    ctx.rect(0, floor + 6, VW, VH);
    ctx.clip();
    for (let i = Math.floor(shift / every) - 1; pic && i * every - shift < VW; i++) {
      const x = Math.round((i * every + gap(i, 2) * 460 - shift) / 2) * 2;
      if (x > VW || x + pic.width < 0) continue;
      ctx.globalAlpha = 1;
      ctx.drawImage(pic, x, VH - 50 - (Math.floor(t * 4 + i) % 2) * 2);
    }
  }
  ctx.restore();
}
