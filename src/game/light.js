/**
 * One light per place, and everything in the place knows where it is. A thin bright edge
 * on whichever side faces it, a wash that is warm near it and cool away from it, and
 * shadows that fall the other way. Looks only.
 */
const VW = 640;
const VH = 360;

/** side: -1 the light is on the left, 1 on the right. edge: colour and strength. far: the shade across from it. */
export const LIGHTS = {
  office: { side: -1, edge: "#ffe6ae", much: 0.5, near: "#ffd9a0", far: "#6a6f96", wash: 0.3 },
  office_break: { side: -1, edge: "#ffedc2", much: 0.45, near: "#ffe6b8", far: "#77799c", wash: 0.26 },
  office_hall: { side: 1, edge: "#d9ecff", much: 0.4, near: "#c7dff2", far: "#5c6488", wash: 0.3 },
  downtown: { side: 1, edge: "#e9f2f7", much: 0.3, near: "#ffe8c4", far: "#66738f", wash: 0.2 },
  station: { side: 1, edge: "#fff0da", much: 0.34, near: "#ffe6bd", far: "#66738f", wash: 0.22 },
  river: { side: 1, edge: "#f4ffd9", much: 0.42, near: "#e2f6c4", far: "#3f7280", wash: 0.28 },
  marsh: { side: -1, edge: "#fffbd6", much: 0.45, near: "#fbf3bf", far: "#4a7f8c", wash: 0.24 },
  trees: { side: -1, edge: "#eaffae", much: 0.42, near: "#d2eb9c", far: "#27504a", wash: 0.32 },
  canopy: { side: 1, edge: "#f2ffb4", much: 0.45, near: "#e2f0a0", far: "#2f5a4a", wash: 0.3 },
  trestle: { side: -1, edge: "#e6f1f6", much: 0.32, near: "#dbe7ec", far: "#4a5a6e", wash: 0.28 },
  bluff: { side: 1, edge: "#f3f6ec", much: 0.36, near: "#ecefdc", far: "#50606c", wash: 0.24 },
  spire: { side: -1, edge: "#dcefff", much: 0.4, near: "#d3e4f0", far: "#4a5a78", wash: 0.26 },
  tzouhalem: { side: 1, edge: "#fff3b4", much: 0.5, near: "#ffe9a4", far: "#6d6a8a", wash: 0.28 },
  prevost: { side: -1, edge: "#a9c9ff", much: 0.45, near: "#8fa7d0", far: "#2c3558", wash: 0.44 },
  estuary: { side: 1, edge: "#ffbe5c", much: 0.72, near: "#ffb868", far: "#7a5a86", wash: 0.42 },
  bay: { side: -1, edge: "#ffbc54", much: 0.78, near: "#ffb060", far: "#74567f", wash: 0.44 },
};

let lit = null;
/** Set at the start of a picture, cleared at the end, so menus and films are left alone. */
export function setLight(scene) {
  lit = scene ? LIGHTS[scene] || null : null;
}
export const lightNow = () => lit;

const edges = new WeakMap();
/** The bright edge for one picture, facing the light. Made once per picture, side and colour. */
export function edgeOf(pic, flip = false) {
  if (!lit) return null;
  const side = flip ? -lit.side : lit.side;
  const key = `${side}${lit.edge}`;
  if (!edges.has(pic)) edges.set(pic, new Map());
  const made = edges.get(pic);
  if (made.has(key)) return made.get(key);
  const layer = (reach) => {
    const c = document.createElement("canvas");
    c.width = pic.width;
    c.height = pic.height;
    const g = c.getContext("2d");
    g.drawImage(pic, 0, 0);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = lit.edge;
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = "destination-out";
    g.drawImage(pic, -side * reach, reach);
    return c;
  };
  // Just inside the dark outline, so he keeps his edge against the background.
  const out = layer(3);
  const g = out.getContext("2d");
  g.globalCompositeOperation = "destination-out";
  g.drawImage(layer(1), 0, 0);
  made.set(key, out);
  return out;
}

const washes = new Map();
/** Warm on the light's side, cool on the other. Drawn over the cast, under the words. */
export function drawWash(ctx, scene, z = 1) {
  const l = LIGHTS[scene];
  if (!l) return;
  if (!washes.has(scene)) {
    const g = ctx.createLinearGradient(l.side < 0 ? 0 : VW, 0, l.side < 0 ? VW : 0, VH);
    g.addColorStop(0, l.near);
    g.addColorStop(0.45, l.near);
    g.addColorStop(1, l.far);
    washes.set(scene, g);
  }
  ctx.save();
  ctx.scale(z, z);
  ctx.globalCompositeOperation = "soft-light";
  ctx.globalAlpha = l.wash;
  ctx.fillStyle = washes.get(scene);
  ctx.fillRect(0, 0, VW, VH);
  ctx.restore();
}

/** Rooms with a lamp of their own: [level, room, colour]. The glow stays put as he walks through it. */
const LAMPS = [
  ["duncan2", "Through the café", "255, 176, 84", 0.34], ["duncan1", "The bookshop", "255, 190, 110", 0.26], ["office2", "Break room", "255, 205, 130", 0.2],
  ["trees4", "The pantry", "255, 170, 50", 0.26], ["trees2", "The knot-hole", "255, 214, 120", 0.22],
];
export function drawLamps(ctx, level, cam) {
  for (const [key, name, rgb, much] of LAMPS) {
    if (level.key !== key) continue;
    const r = level.rooms?.find((q) => q.name === name);
    if (!r) continue;
    const x = r.x - cam.x;
    if (x > VW || x + r.w < 0) continue;
    ctx.save();
    ctx.globalCompositeOperation = "soft-light";
    const g = ctx.createLinearGradient(x, 0, x + r.w, 0);
    g.addColorStop(0, `rgba(${rgb}, 0)`);
    g.addColorStop(0.12, `rgba(${rgb}, ${much * 2})`);
    g.addColorStop(0.88, `rgba(${rgb}, ${much * 2})`);
    g.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(Math.max(0, x), 0, Math.min(VW, x + r.w) - Math.max(0, x), VH);
    ctx.restore();
  }
}
