/**
 * Notes for watching somebody play. Off unless switched on in Settings, kept on this device,
 * never sent anywhere. It writes down where people get stuck, not who they are.
 */
const KEY = "westcat_goes_east_playtest_v1";
const MOST = 1500;
const now = () => Math.round(performance.now() / 100) / 10;

export function createPlaytest(isOn) {
  let notes = [];
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (Array.isArray(kept)) notes = kept.slice(-MOST);
  } catch { /* nothing kept, or nothing allowed to be */ }
  const keep = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(notes));
    } catch { /* the notes last as long as the page does */ }
  };
  return {
    note(what, where = "", x = null, more = "") {
      if (!isOn()) return;
      notes.push([now(), what, where, x === null ? "" : Math.round(x), more]);
      if (notes.length > MOST) notes.splice(0, notes.length - MOST);
      if (what !== "hurt") keep();
    },
    clear() {
      notes = [];
      keep();
    },
    count: () => notes.length,
    summary: () => summarize(notes),
    file: () => ["seconds,what,where,x,more", ...notes.map((n) => n.map((v) => `"${String(v).replaceAll('"', "'")}"`).join(","))].join("\n"),
  };
}

/** The four things worth knowing, in the order they are worth knowing them. */
export function summarize(notes) {
  const tally = (what) => {
    const n = {};
    for (const [, w, where, x] of notes) if (w === what) n[`${where} near ${Math.round(x / 200) * 200}`] = (n[`${where} near ${Math.round(x / 200) * 200}`] || 0) + 1;
    return Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `${k}: ${v}`);
  };
  const last = (what) => notes.filter((n) => n[1] === what).map((n) => `${n[2]}: ${n[4]}`).slice(-30);
  return [
    ["Fell most", tally("fall")],
    ["Hurt most", tally("hurt")],
    ["Stuck longest", tally("stuck")],
    ["Stopped playing", tally("quit").slice(-5)],
    ["Time per part", last("left")],
  ].filter(([, list]) => list.length);
}
