/**
 * Level builder. A section is a row of rooms; each room is written in its own
 * coordinates and shifted into place. The result is plain data.
 */
import { VIEWS } from "../game/views.js";
import { TOUCHES } from "./touches.js";
export const G = 304; // ordinary ground
const SPRING = { 1: 450, 2: 520, 3: 580 };

export function section(info, rooms) {
  let height = info.height || 360;
  const ground = info.ground ?? height - 56;
  const s = {
    height, ground, platforms: [], ladders: [], hazards: [], enemies: [], coins: [], pickups: [], companions: [], checkpoints: [],
    softFalls: [], water: [], props: [], loose: [], signs: [], totems: [], landmarks: [], flags: [], marks: [], updrafts: [], rooms: [], shows: [], homes: [], quietRooms: [],
    ...info,
  };
  let at = 0;
  for (const [name, width, build] of rooms) {
    s.rooms.push({ name, x: at, w: width });
    build(tools(s, at));
    at += width;
  }
  if (info.headroom) raise(s, info.headroom);
  s.marks.push(...structuredClone(TOUCHES[s.key] || []));
  s.width = at;
  height = s.height;
  s.softFalls.push({ x: -200, y: height + 6, w: at + 400, h: 90, cost: 1, dry: !s.wet });
  s.goal ||= {};
  s.goal = { x: at - 80, y: s.ground - 60, w: 32, h: 60, look: s.exit, ...s.goal };
  s.spawn ||= { x: s.checkpoints[0].x, y: s.checkpoints[0].y };
  return s;
}

/** Rooms may be written upwards, into negative y. This moves the whole section down to fit. */
function raise(s, up) {
  const down = (o, ...keys) => keys.forEach((k) => Number.isFinite(o?.[k]) && (o[k] += up));
  for (const list of [s.platforms, s.ladders, s.hazards, s.enemies, s.coins, s.pickups, s.companions, s.checkpoints, s.softFalls, s.water, s.props, s.loose, s.signs, s.totems, s.landmarks, s.flags, s.marks, s.updrafts]) {
    for (const o of list) down(o, "y", "baseY", "originY", "floorY");
  }
  for (const p of s.platforms) {
    for (const o of [p.lodge, p.lodges?.left, p.lodges?.right, p.push?.to]) down(o, "y");
    down(p.rise, "toY");
    down(p.pair, "top", "bottom");
    if (p.glide) p.glide.path = p.glide.path.map(([x, y]) => [x, y + up]);
  }
  down(s.fairy, "y");
  down(s.spawn, "y");
  down(s.goal, "y");
  for (const z of s.windZones || []) down(z, "below");
  for (const w of s.shows) {
    down(w, "top", "floor", "high");
    for (const b of w.signs || []) down(b, "y");
    if (w.steps) w.steps = w.steps.map(([x, y]) => [x, y + up]);
  }
  if (s.route) s.route = s.route.map(([x, y]) => [x, y + up]);
  s.height += up;
  s.ground += up;
}

function tools(s, ox) {
  const g = s.ground;
  const add = (p) => (s.platforms.push(p), p);
  const r = {
    x: ox, s,
    floor: (x, w, y = g, extra = {}) => add({ x: ox + x, y, w, h: Math.max(56, s.height - y), ...extra }),
    block: (x, y, w, h, extra = {}) => add({ x: ox + x, y, w, h, ...extra }),
    ledge: (x, y, w, extra = {}) => add({ x: ox + x, y, w, h: 16, oneWay: true, ...extra }),
    awning: (x, y, strength = 2, w = 112) => add({ x: ox + x, y, w, h: 14, oneWay: true, spring: SPRING[strength], stripes: strength, look: "awning" }),
    bench: (x, w = 48, y = g) => add({ x: ox + x, y: y - 48, w, h: 14, oneWay: true, look: "bench", floorY: y }),
    crate: (x, h = 48, w = 48, y = g, look = "crate") => add({ x: ox + x, y: y - h, w, h, look, slick: true }),
    log: (kind, x, y, w, extra = {}) => add({ x: ox + x, y, w, h: 18, oneWay: true, log: kind, ...extra }),
    drift: (kind, x, y, w, vx, x0, x1, extra = {}) => add({ x: ox + x, y, w, h: 18, oneWay: true, log: kind, kind: "drifting", vx, minX: ox + x0, maxX: ox + x1, ...extra }),
    bob: (kind, x, y, w, rangeX, speed, extra = {}) => add({ x: ox + x, y, w, h: 18, oneWay: true, log: kind, kind: "moving", originX: ox + x, originY: y, rangeX, rangeY: 0, speed, ...extra }),
    board: (x, y, w = 64) => add({ x: ox + x, y, w, h: 14, oneWay: true, look: "board", kind: "collapsing", collapseDelay: 0.5, respawnTime: 2.4 }),
    feather: (x, y, order, from) => add({ x: ox + x, y, w: 56, h: 10, oneWay: true, look: "feather", feather: { order, from: ox + from } }),
    rock: (x, y, w, h, extra = {}) => add({ x: ox + x, y, w, h, look: "rock", slick: true, noFooting: true, ...extra }),
    shallow: (x, w, look = "river", y = g) => {
      add({ x: ox + x, y: y + 16, w, h: Math.max(40, s.height - y - 16), look: "bed" });
      s.water.push({ x: ox + x, y: y + 7, w, h: s.height - y, look, shallow: true });
    },
    /** Breaks when the thing named `by` runs into it. */
    brittle: (look, by, x, y, w, h) => add({ x: ox + x, y, w, h, look, brittle: by, slick: true }),
    limb: (x, y, w, extra = {}) => add({ x: ox + x, y, w, h: 14, oneWay: true, look: "limb", ...extra }),
    cracked: (id, x, y, w, lodge, extra = {}) =>
      add({ id, x: ox + x, y, w, h: 14, oneWay: true, look: "limb", kind: "branch", state: "cracked", crackDelay: 0.5, lodge: { x: ox + lodge[0], y: lodge[1] }, ...extra }),
    push: (id, look, x, y, w, h, push, extra = {}) =>
      add({ id, x: ox + x, y, w, h, slick: true, look, push: { dir: 1, speed: 74, ...push, ...(push.edge !== undefined && { edge: ox + push.edge }), ...(push.stopX !== undefined && { stopX: ox + push.stopX }), ...(push.to && { to: { x: ox + push.to[0], y: push.to[1] } }) }, ...extra }),
    glide: (id, look, x, y, w, path, speed, extra = {}) =>
      add({ id, x: ox + x, y, w, h: 18, oneWay: true, look, glide: { speed, path: [[ox + x, y], ...path.map(([a, b]) => [ox + a, b])], ...(extra.glide || {}) }, ...extra.platform }),
    ladder: (x, y, h, look) => s.ladders.push({ x: ox + x, y, w: 20, h, look }),
    commuter: (rides, jumpTimer = 1.2, extra = {}) => s.enemies.push({ kind: "frog", rides: rides.map(String), at: 0, jumpTimer, x: 0, y: 0, w: 28, h: 28, ...extra }),
    gap: (x, w, cost = 1, look = "pit", y = g) => {
      s.softFalls.push({ x: ox + x + 4, y: y + 30, w: w - 8, h: 90, cost, dry: look === "pit" });
      if (look !== "pit") s.water.push({ x: ox + x, y: y + 6, w, h: s.height - y, look });
    },
    water: (x, w, y, look = "river") => s.water.push({ x: ox + x, y, w, h: s.height - y + 20, look }),
    hazard: (kind, x, y, w, h, extra = {}) => s.hazards.push({ kind, x: ox + x, y, w, h, ...extra }),
    fish: (...pts) => pts.forEach(([x, y]) => s.coins.push({ x: ox + x, y })),
    arc: (x0, x1, y, rise, n = 5) => {
      for (let i = 0; i < n; i++) {
        const t = n === 1 ? 0.5 : i / (n - 1);
        s.coins.push({ x: Math.round(ox + x0 + (x1 - x0) * t), y: Math.round(y - Math.sin(t * Math.PI) * rise) });
      }
    },
    pickup: (kind, x, y, label) => s.pickups.push({ kind, x: ox + x, y, ...(label && { label }) }),
    cp: (id, x, y = g) => s.checkpoints.push({ id, x: ox + x, y: y - 30 }),
    cast: (who, x, y, line, extra = {}) => s.companions.push({ id: `${s.key}_${who}_${s.companions.length}`, who, x: ox + x, y, line, ...extra }),
    fairy: (id, x, y, line) => (s.fairy = { id, x: ox + x, y, line: `${line} (+1 Rescue banked)` }),
    snail: (x, from, to, y = g) => s.enemies.push({ kind: "snail", x: ox + x, y: y - 24, w: 24, h: 24, minX: ox + from, maxX: ox + to }),
    frog: (x, from, to, y = g, extra = {}) => s.enemies.push({ kind: "frog", x: ox + x, y: y - 28, w: 28, h: 28, minX: ox + from, maxX: ox + to, ...extra }),
    /** Stuck in the syrup and very patient. He never hurts anyone, and he throws a cat every time. */
    beetle: (x, from, to, y = g) => s.enemies.push({ kind: "beetle", x: ox + x, y: y - 16, w: 28, h: 16, minX: ox + from, maxX: ox + to }),
    /** Trundles up and down by itself. Stand on it for a lift; stand in front of it and it says excuse me. */
    mailcart: (x, to, y = g) => add({ x: ox + x, y: y - 40, w: 72, h: 14, oneWay: true, look: "mailcart", noFooting: true, mail: { from: ox + x, to: ox + to, speed: 78, wait: 1.1 } }),
    /** Somebody in here puts books back. Get enough of them off at once and he gives up. */
    shop: (x0, x1, need) => (s.shop = { from: ox + x0, to: ox + x1, need }),
    bat: (x, y, from, to) => s.enemies.push({ kind: "bat", x: ox + x, y, baseY: y, w: 28, h: 24, minX: ox + from, maxX: ox + to }),
    prop: (img, x, extra = {}) => s.props.push({ img, x: ox + x, stand: "ground", ...extra }),
    loose: (kind, y, ...xs) => xs.forEach((x) => s.loose.push({ kind, x: ox + x, y, w: 12, h: 14 })),
    sign: (x, text, y = g) => s.signs.push({ x: ox + x, y: y - 16, text }),
    mark: (kind, x, y, extra = {}) => s.marks.push({ kind, x: ox + x, y, ...extra }),
    /** One of the ten showstoppers. Its rules are in showstoppers.js, its picture is a mark of the same name. */
    show: (kind, x0, x1, extra = {}) => {
      s.shows.push({ kind, from: ox + x0, to: ox + x1, ...extra });
      s.marks.push({ kind: `show_${kind}`, x: ox + x0, y: extra.y ?? g, w: x1 - x0, show: s.shows.length - 1 });
    },
    /** A painted picture of its own behind this stretch. */
    home: (img, x0, x1, extra = {}) => s.homes.push({ img, from: ox + x0, to: ox + x1, ...extra }),
    pullBack: (from, full, hold, to, most, extra = {}) => (s.pullBacks ||= []).push({ from: ox + from, full: ox + full, hold: ox + hold, to: ox + to, most, ...extra }),
    /** Nothing in here can hurt him or needs doing. A bench, and one of the seven views. */
    quiet: (place, w, y = g, { up = false, bench = true, back = 1.22 } = {}) => {
      r.home(VIEWS[place], 0, w);
      s.quietRooms.push({ from: ox + 40, to: ox + w - 40 });
      if (bench) r.bench(Math.round(w / 2) - 40, 80, y);
      if (back > 1) r.pullBack(40, w * 0.4, w * 0.62, w - 30, back, up ? { up: true } : {});
    },
    /** Low mist that parts round him. */
    fog: (x, w, y = g, much = 0.8) => (s.fog ||= []).push({ x: ox + x, y, w, much }),
    flag: (...xs) => xs.forEach((x) => s.flags.push(ox + x)),
    updraft: (x, y, w, h, cap = 330) => s.updrafts.push({ x: ox + x, y, w, h, force: 2300, cap }),
    wind: (x0, x1, force, extra = {}) => (s.windZones ||= []).push({ from: ox + x0, to: ox + x1, force, ...extra }),
    dive: (x0, x1, wall, aim, speed) => (s.owlZones ||= []).push({ from: ox + x0, to: ox + x1, wall, aim, speed }),
    wall: (wall, x, y, w, h, extra = {}) => add({ x: ox + x, y, w, h, wall, slick: true, hits: 1, ...extra }),
  };
  return r;
}
