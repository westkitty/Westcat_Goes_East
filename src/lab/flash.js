/**
 * One quick flash of the four coworkers, under four seconds, one joke, hard cut.
 * They are still following Smudge to get him to the shareholders' meeting, and they meet
 * the two limbs exactly as the player left them. Pure timeline: flashAt(t, trace).
 */
export const FLASH_SECONDS = 3.9;
export const FLASH_LINE = "Shareholders' meeting: moved to 3:00";
export const FLASH_CAMERA = { x: 1095, y: 120 };
export const CAST = ["colleague", "elder", "presenter", "junior"];

const TOP = 300; // the perch where Smudge finished
const LEDGE = 328; // the last sound limb
const HIGH = { x: 1336, y: 300 };
const LOW = { x: 1320, y: 392 };
const GONE = 560;

// Key: [time, x, feetY, { arc, pose, face, drop }]. Options apply on the way TO the key.
const SCRIPTS = {
  // The high limb is down. Three cross. The careful one waited to be sure it was safe.
  high: {
    colleague: [[0, 1360, TOP], [0.4, 1438, TOP], [0.8, 1520, TOP, { arc: 16 }], [1.6, 1670, TOP]],
    elder: [[0, 1180, LEDGE], [0.6, 1360, TOP, { arc: 42 }], [1, 1438, TOP], [1.4, 1520, TOP, { arc: 16 }], [2.1, 1634, TOP]],
    presenter: [[0, 1120, LEDGE], [0.6, 1180, LEDGE], [1.2, 1360, TOP, { arc: 42 }], [1.6, 1438, TOP], [2, 1520, TOP, { arc: 16 }], [2.5, 1590, TOP], [3.9, 1590, TOP, { pose: "point", face: -1 }]],
    junior: [[0, 1096, LEDGE], [0.4, 1112, LEDGE], [1.9, 1112, LEDGE], [2.2, 1180, LEDGE], [2.7, 1392, TOP, { arc: 74 }], [3.05, 1392, TOP], [3.6, 1396, GONE, { pose: "fall", drop: true }]],
    limbs: { high: { breaks: 3.05 } },
  },
  // The low limb is down, so it's the ladder, and he will not put the agenda down to climb it.
  low: {
    colleague: [[0, 1560, 380], [0.6, 1560, TOP, { pose: "climb" }], [1.2, 1670, TOP]],
    elder: [[0, 1430, LOW.y], [0.4, 1505, 404, { arc: 14 }], [0.6, 1560, 404], [1.5, 1560, TOP, { pose: "climb" }], [2, 1634, TOP]],
    presenter: [[0, 1335, LOW.y], [0.5, 1430, LOW.y], [0.9, 1505, 404, { arc: 14 }], [1.5, 1560, 404], [2.4, 1560, 334, { pose: "climb" }], [2.7, 1560, 334, { pose: "climb" }], [3, 1560, 392, { pose: "fall", drop: true }], [3.9, 1560, 392]],
    junior: [[0, 1180, LEDGE], [0.5, 1335, LOW.y, { arc: 26 }], [1.1, 1430, LOW.y], [1.6, 1505, 404, { arc: 14 }], [2.4, 1560, 404], [3, 1560, 404], [3.9, 1560, 404, { pose: "squash" }]],
    limbs: {},
  },
  // Both are down. The last one through takes both of them with him.
  both: {
    colleague: [[0, 1360, TOP], [0.4, 1438, TOP], [0.8, 1520, TOP, { arc: 16 }], [1.6, 1670, TOP]],
    elder: [[0, 1180, LEDGE], [0.6, 1360, TOP, { arc: 42 }], [1, 1438, TOP], [1.4, 1520, TOP, { arc: 16 }], [2.1, 1634, TOP]],
    presenter: [[0, 1335, LOW.y], [0.5, 1430, LOW.y], [0.9, 1505, 404, { arc: 14 }], [1.2, 1560, 404], [2.2, 1560, TOP, { pose: "climb" }], [2.5, 1590, TOP], [3.9, 1590, TOP, { pose: "point", face: -1 }]],
    junior: [[0, 1096, LEDGE], [0.9, 1112, LEDGE], [1.2, 1180, LEDGE], [1.7, 1392, TOP, { arc: 74 }], [2, 1392, TOP], [2.3, 1390, LOW.y, { pose: "fall", drop: true }], [2.8, 1390, LOW.y], [3.4, 1390, GONE, { pose: "fall", drop: true }]],
    limbs: { high: { breaks: 2 }, low: { breaks: 2.8 } },
  },
  // Neither is down. All four stand on the cracked one. It drops them exactly where they need to be.
  none: {
    colleague: [[0, 1160, LEDGE], [0.5, 1318, 276, { arc: 40 }], [1.9, 1318, 276], [2.3, 1424, TOP, { pose: "fall", drop: true }], [2.7, 1424, TOP], [3.9, 1424, TOP, { pose: "cheer" }]],
    elder: [[0, 1130, LEDGE], [0.4, 1178, LEDGE], [0.9, 1292, 276, { arc: 40 }], [1.9, 1292, 276], [2.3, 1398, TOP, { pose: "fall", drop: true }], [2.8, 1398, TOP], [3.9, 1398, TOP, { pose: "cheer" }]],
    presenter: [[0, 1106, LEDGE], [0.7, 1178, LEDGE], [1.2, 1266, 276, { arc: 40 }], [1.9, 1266, 276], [2.3, 1372, TOP, { pose: "fall", drop: true }], [2.6, 1372, TOP], [3.9, 1372, TOP, { pose: "cheer" }]],
    junior: [[0, 1090, LEDGE], [1, 1178, LEDGE], [1.5, 1242, 276, { arc: 50 }], [1.9, 1242, 276], [2.3, 1348, TOP, { pose: "fall", drop: true }], [2.9, 1348, TOP], [3.9, 1348, TOP, { pose: "cheer" }]],
    limbs: { high: { breaks: 1.9, lodgesAt: 2.3 } },
  },
};

export function flashVariant(trace) {
  if (trace?.high && trace?.low) return "both";
  if (trace?.high) return "high";
  if (trace?.low) return "low";
  return "none";
}

function sample(keys, t) {
  const last = keys[keys.length - 1];
  if (t >= last[0]) return { x: last[1], y: last[2], pose: last[3]?.pose === "cheer" ? "cheer" : "idle", face: last[3]?.face || 1 };
  const i = keys.findIndex((k) => k[0] > t);
  const [t0, x0, y0] = keys[i - 1];
  const [t1, x1, y1, opt = {}] = keys[i];
  const u = (t - t0) / (t1 - t0);
  return {
    x: x0 + (x1 - x0) * u,
    y: y0 + (y1 - y0) * (opt.drop ? u * u : u) - (opt.arc || 0) * 4 * u * (1 - u),
    pose: opt.pose || (opt.arc ? "hop" : Math.abs(x1 - x0) > 4 ? "walk" : "idle"),
    face: opt.face || (x1 < x0 ? -1 : 1),
  };
}

function limbAt(id, trace, plan, t) {
  const rest = id === "high" ? HIGH : LOW;
  const start = trace?.[id] ? rest : { x: 1230, y: id === "high" ? 276 : 376 };
  if (!plan || t < plan.breaks) return { ...start, state: trace?.[id] ? "lodged" : "cracked" };
  if (plan.lodgesAt) {
    const u = Math.min(1, (t - plan.breaks) / (plan.lodgesAt - plan.breaks));
    return { x: start.x + (rest.x - start.x) * u, y: start.y + (rest.y - start.y) * u * u, state: "lodged" };
  }
  const u = (t - plan.breaks) / 0.7;
  return { x: start.x, y: start.y + (GONE - start.y) * u * u, state: "lodged" };
}

export function flashAt(t, trace) {
  const script = SCRIPTS[flashVariant(trace)];
  return {
    t,
    actors: CAST.map((id) => ({ id, ...sample(script[id], t) })),
    limbs: { high: limbAt("high", trace, script.limbs.high, t), low: limbAt("low", trace, script.limbs.low, t) },
    breaks: Object.values(script.limbs).map((l) => l.breaks),
  };
}
