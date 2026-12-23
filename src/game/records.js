/**
 * His best run through each place, kept apart from the save: a visit from Extras can beat a
 * record, but it can never touch the journey. Lose this and nothing is lost but bragging.
 */
const KEY = "westcat_goes_east_records_v1";
export const CLIPS = ["idle", "walk", "run", "jump", "fall", "climb", "wall_cling", "slide", "dash", "sneak", "push", "sit"];
const RATE = 10; // times a second
const MOST = 6000; // ten minutes of him is plenty

const real = (n) => Number.isFinite(n) && n >= 0;
function clean(raw) {
  const out = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const [id, r] of Object.entries(raw)) {
    if (!r || typeof r !== "object" || id.length > 24) continue;
    const ghost = r.ghost && typeof r.ghost === "object" ? Object.fromEntries(Object.entries(r.ghost).filter(([k, v]) => k.length < 24 && typeof v === "string")) : null;
    out[id] = { time: real(r.time) ? r.time : null, fish: real(r.fish) ? Math.floor(r.fish) : 0, secret: Boolean(r.secret), stamps: Array.isArray(r.stamps) ? r.stamps.filter((s) => typeof s === "string").slice(0, 6) : [], ghost };
  }
  return out;
}

const box = (given) => {
  if (given) return given;
  try {
    return globalThis.localStorage || null;
  } catch {
    return null;
  }
};
export function loadRecords(given) {
  try {
    return clean(JSON.parse(box(given)?.getItem(KEY) || "{}"));
  } catch {
    return {};
  }
}
export function writeRecords(records, given) {
  try {
    box(given)?.setItem(KEY, JSON.stringify(records));
    return true;
  } catch {
    return false; // full, or private browsing: he still sees his card
  }
}

/** One go at a level. Only a run that began at the beginning can set a time. */
export const newRun = (levelId, whole) => ({ levelId, whole, fish: {}, secret: false, trails: {}, clock: {}, samples: 0, misses: 0 });

/** Ten times a second: where he is, which way he faces, what he is doing. */
export function traceRun(run, key, dt, { x, y, facing, clip }) {
  const t = run.clock[key] || 0;
  run.clock[key] = t + dt;
  const trail = (run.trails[key] ||= []);
  if (trail.length > t * RATE || run.samples > MOST) return;
  run.samples += 1;
  trail.push([Math.round(x), Math.round(y), facing < 0 ? 1 : 0, Math.max(0, CLIPS.indexOf(clip))]);
}

export function packTrail(trail) {
  let px = 0;
  let py = 0;
  return trail.map(([x, y, flip, clip]) => {
    const s = `${(x - px).toString(36)},${(y - py).toString(36)},${(clip * 2 + flip).toString(36)}`;
    px = x;
    py = y;
    return s;
  }).join(";");
}
export function openTrail(packed) {
  let x = 0;
  let y = 0;
  const out = [];
  for (const s of (packed || "").split(";")) {
    const [dx, dy, how] = s.split(",").map((n) => parseInt(n, 36));
    if (![dx, dy, how].every(Number.isFinite)) return out;
    x += dx;
    y += dy;
    out.push([x, y, how & 1, how >> 1]);
  }
  return out;
}
/** Where the best run was at this moment, or null once it has left the room. */
export function ghostAt(trail, t) {
  const at = t * RATE;
  const i = Math.floor(at);
  if (!trail?.length || i >= trail.length - 1) return null;
  const [a, b] = [trail[i], trail[i + 1]];
  const u = Math.hypot(b[0] - a[0], b[1] - a[1]) > 90 ? 0 : at - i; // put back after a fall: no gliding
  return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, flip: Boolean(a[2]), clip: CLIPS[a[3]] || "idle" };
}

/** The numbers for the card, what he earned, and the record as it now stands. */
export function settleRun(run, { time, par, fishThere }, before = null) {
  const fish = Object.values(run.fish).reduce((n, v) => n + v, 0);
  const stamps = [];
  if (run.whole && par > 0 && time <= par) stamps.push("PROMPT");
  if (fishThere > 0 && fish >= fishThere * 0.8) stamps.push("WELL FED");
  if (run.secret) stamps.push("NOSY");
  if (stamps.length === 3) stamps.push("LEGENDARY");
  const best = before?.time ?? null;
  const faster = run.whole && (best === null || time < best);
  const record = {
    time: faster ? time : best,
    fish: Math.max(before?.fish || 0, fish),
    secret: Boolean(before?.secret || run.secret),
    stamps: [...new Set([...(before?.stamps || []), ...stamps])],
    ghost: faster && run.samples <= MOST ? Object.fromEntries(Object.entries(run.trails).map(([k, v]) => [k, packTrail(v)])) : before?.ghost || null,
  };
  return { fish, fishThere, time, whole: run.whole, best, faster: faster && best !== null, stamps, secret: run.secret, record };
}
