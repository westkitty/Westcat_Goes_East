/**
 * Things between you and the play: a branch hanging in from the top, somebody's umbrella going
 * past along the bottom. Dark, and drawn in bigger dots because they are nearer. They only ever use the strip above the action
 * and the strip of earth below it, and a branch is gone before he climbs up to it, so they cannot hide a jump.
 */
import { sway as nod } from "./sway.js";
const VW = 640;
const VH = 360;
const TOP = { downtown: "wires", station: "wires", river: "bough", trees: "bough", canopy: "bough", trestle: "beam", bluff: "pine", tzouhalem: "bough", prevost: "pine", bay: "rigging" };
const CROWD = new Set(["downtown", "station"]);
const made = new Map();

/** Nearer things have bigger dots: two pixels to one of ours, hard-edged like everything else. */
function chunky(name, w, h, paint) {
  if (made.has(name)) return made.get(name);
  const sheet = (sw, sh) => {
    const c = document.createElement("canvas");
    c.width = sw;
    c.height = sh;
    return [c, c.getContext("2d")];
  };
  const [small, g] = sheet(w / 2, h / 2);
  g.scale(0.5, 0.5);
  paint(g);
  const d = g.getImageData(0, 0, w / 2, h / 2);
  for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 120 ? 255 : 0;
  g.putImageData(d, 0, 0);
  const [c, o] = sheet(w, h);
  o.imageSmoothingEnabled = false;
  o.drawImage(small, 0, 0, w, h);
  made.set(name, c);
  return c;
}
const stroke = (g, color, width, a, b, c) => {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(...a);
  g.quadraticCurveTo(...b, ...c);
  g.stroke();
};
const round = (g, color, x, y, rx, ry, turn = 0, from = 0, to = Math.PI * 2) => {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, rx, ry, turn, from, to);
  g.fill();
};
const curve = (u, a, b, c) => (1 - u) ** 2 * a + 2 * u * (1 - u) * b + u * u * c;

/** A cedar bough: drooping sprays, each one a spine with short flat leaves down both sides. */
function bough(g, dark, mid, long) {
  stroke(g, dark, 7, [22, 0], [long * 0.5, 26], [long - 22, 6]);
  for (let i = 0; i < 17; i++) {
    const u = i / 16;
    const x = curve(u, 22, long * 0.5, long - 22);
    const y = curve(u, 0, 26, 6);
    const drop = (12 + 34 * Math.sin(u * Math.PI)) * (0.75 + ((i * 29) % 22) / 60); // short at both ends
    const lean = 10 + ((i * 7) % 9);
    stroke(g, dark, 3, [x, y], [x + lean * 0.3, y + drop * 0.6], [x + lean, y + drop]);
    for (let k = 1; k < 7; k++) {
      const v = k / 7;
      const lx = x + lean * v;
      const ly = y + drop * v;
      const r = 9 * (1 - v * 0.55);
      round(g, k % 3 ? dark : mid, lx - r * 0.7, ly + 2, r, 2.6, 0.5);
      round(g, k % 2 ? dark : mid, lx + r * 0.7, ly + 1, r, 2.6, -0.35);
    }
  }
}

const ART = {
  bough: () => chunky("bough", 320, 86, (g) => bough(g, "#0f2220", "#1c3a31", 306)),
  pine: () => chunky("pine", 300, 80, (g) => {
    stroke(g, "#141a26", 6, [8, 0], [140, 24], [286, 4]);
    for (let i = 0; i < 52; i++) {
      const u = i / 51;
      const x = curve(u, 10, 140, 284);
      const y = curve(u, 0, 24, 4);
      const long = 0.35 + 0.65 * Math.sin(u * Math.PI);
      stroke(g, i % 4 ? "#141a26" : "#26314a", 2.6, [x, y - 4], [x + 5, y + 12 * long], [x + (i % 2 ? 14 : -3), y + (22 + ((i * 11) % 16)) * long]);
    }
  }),
  wires: () => chunky("wires", 520, 50, (g) => {
    stroke(g, "#1b1d2a", 3, [0, 0], [260, 52], [520, 0]);
    stroke(g, "#1b1d2a", 2, [0, -10], [260, 26], [520, -10]);
    for (const [x, y, d] of [[196, 19, 1], [216, 21, -1], [310, 21, 1]]) { // three starlings, minding their business
      round(g, "#1b1d2a", x, y, 8, 5, 0.35 * d);
      round(g, "#1b1d2a", x + 6 * d, y - 6, 4, 4);
      round(g, "#1b1d2a", x - 9 * d, y + 5, 6, 2, 0.6 * d);
    }
  }),
  beam: () => chunky("beam", 260, 60, (g) => {
    const b = (c, ...r) => { g.fillStyle = c; g.fillRect(...r); };
    b("#1a1719", 0, 0, 260, 22);
    b("#2c2726", 0, 14, 260, 4);
    for (const [x, turn] of [[62, 0.5], [206, -0.5]]) { g.save(); g.translate(x, 10); g.rotate(turn); b("#1a1719", 0, 0, 16, 60); b("#2c2726", 3, 0, 3, 60); g.restore(); }
    for (const x of [30, 128, 226]) round(g, "#4a4543", x, 9, 4, 4);
  }),
  rigging: () => chunky("rigging", 420, 64, (g) => {
    stroke(g, "#2a1a22", 4, [0, 0], [210, 52], [420, 0]);
    for (let i = 0; i < 7; i++) {
      const u = (i + 1) / 8;
      const x = 420 * u;
      const y = curve(u, 0, 52, 0);
      g.fillStyle = ["#4a2230", "#2b3a44", "#4d3a22"][i % 3];
      g.beginPath(); g.moveTo(x - 13, y); g.lineTo(x + 13, y); g.lineTo(x, y + 25); g.fill();
    }
  }),
  /** Somebody going the other way, seen from the shoulders up. */
  umbrella: (n) => chunky(`umbrella${n}`, 112, 56, (g) => {
    const [cloth, light] = [["#5b2433", "#7c3648"], ["#23414d", "#34606e"], ["#4c4224", "#6d6036"]][n];
    round(g, "#241c22", 56, 60, 24, 14);
    round(g, "#3a2a26", 56, 42, 9, 11);
    round(g, "#1d1720", 54, 36, 11, 8);
    round(g, cloth, 56, 36, 52, 31, 0, Math.PI, 0);
    round(g, light, 40, 34, 14, 24, 0.25, Math.PI, 0);
    for (const x of [17, 43, 69, 95]) round(g, "#241c22", x, 37, 12, 5, 0, Math.PI, 0);
    g.fillStyle = "#241c22"; g.fillRect(54, 0, 4, 7); g.fillRect(55, 8, 2, 30);
  }),
};

const gap = (i, seed) => {
  const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export function drawNear(ctx, state, scene, cam, t, vw) {
  const { level, player } = state;
  if (level.quiet || vw !== VW) return; // not over the Estuary, and not while the camera is a long way back
  const high = player.y - cam.y;
  ctx.save();
  // Overhead: only in flat rooms, where the top of the picture is always sky.
  const top = TOP[scene];
  if (top && level.height <= 400) {
    const pic = ART[top]();
    const every = 1240;
    const shift = cam.x * 1.5;
    for (let i = Math.floor(shift / every) - 1; i * every - shift < VW; i++) {
      const x = Math.round((i * every + gap(i, 1) * 700 - shift) / 2) * 2;
      if (x > VW || x + pic.width < 0) continue;
      ctx.globalAlpha = Math.max(0, Math.min(1, (high - 96) / 50)); // gone before he gets up there
      ctx.drawImage(pic, x, -14 + Math.round(nod(i * 0.17, 4) * 1.6));
    }
  }
  // Underfoot, when it rains: umbrellas going by, in the strip of ground below the floor he is walking on.
  const floor = (level.ground ?? 304) - cam.y;
  if (CROWD.has(scene) && (state.weather?.rain || 0) > 0.08 && floor > VH - 74 && floor < VH - 40) {
    const every = 900;
    const shift = cam.x * 1.6 + t * 34;
    ctx.beginPath();
    ctx.rect(0, floor + 6, VW, VH);
    ctx.clip();
    for (let i = Math.floor(shift / every) - 1; i * every - shift < VW; i++) {
      const n = Math.floor(gap(i, 9) * 3);
      const pic = ART.umbrella(n);
      const x = Math.round((i * every + gap(i, 2) * 460 - shift) / 2) * 2;
      if (x > VW || x + pic.width < 0) continue;
      ctx.globalAlpha = 1;
      ctx.drawImage(pic, x, VH - 50 - (Math.floor(t * 4 + i) % 2) * 2);
    }
  }
  ctx.restore();
}
