/**
 * How he left each place. Written down as he walks out, read by the flight, the four
 * coworkers, the top of the tree and the people at the Bay. Plain flat data, so an old
 * save simply has none of it.
 *   "limb:trees2:high": "down" | "left" | "right" | "up"     "fish:trees2": 7
 *   "mess:office1": 9     "otter": "passed" | "beaten"       "path": "high" | "low"
 */
const MAX_NOTES = 160;

export function normalizeLeft(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const good = ([k, v]) => k.length < 48 && ((typeof v === "string" && v.length < 24) || (Number.isFinite(v) && v >= 0));
  return Object.fromEntries(Object.entries(raw).filter(good).slice(0, MAX_NOTES));
}

/** Everything worth remembering about a section, as he leaves it. */
export function notesFor(level, { boss = null, highTime = 0, lowTime = 0 } = {}) {
  const notes = {};
  const { key } = level;
  if (!key) return notes;
  for (const p of level.platforms || []) {
    if (p.kind === "branch" && p.id) notes[`limb:${key}:${p.id}`] = p.state === "cracked" ? "up" : p.lodgedAs || "down";
    if (p.wall && p.hidden) notes[`wall:${key}:${p.wall}`] = p.look;
    if (p.id === "plant" && p.push?.state === "placed") notes.plant = "down";
  }
  const fish = (level.coins || []).filter((c) => c.collected).length;
  if (level.coins?.length) notes[`fish:${key}`] = fish;
  const mess = (level.loose || []).filter((it) => it.state || it.reshelved).length;
  if (level.loose?.length) notes[`mess:${key}`] = mess;
  if (boss && boss.kind !== "owl" && (boss.passed || boss.defeated)) notes[boss.kind] = boss.passed ? "passed" : "beaten";
  if (level.shelterBelowY && highTime + lowTime > 5) notes[`path:${key}`] = lowTime > highTime ? "low" : "high";
  if (level.resonator?.activated) notes.resonator = "lit";
  return notes;
}

const entries = (left, prefix) => Object.entries(left || {}).filter(([k]) => k.startsWith(prefix));
const sum = (left, prefix) => entries(left, prefix).reduce((n, [, v]) => n + (Number(v) || 0), 0);

export const limbState = (left, key, id) => left?.[`limb:${key}:${id}`] || "up";
export const isDown = (left, key, id) => limbState(left, key, id) !== "up";
export const brokenLimbs = (left) => entries(left, "limb:trees").filter(([, v]) => v !== "up").length;
export const messMade = (left) => sum(left, "mess:");
export const fishIn = (left, level) => level.sections.reduce((n, s) => n + (left?.[`fish:${s.key}`] || 0), 0);
export const fishOf = (level) => level.sections.reduce((n, s) => n + s.coins.length, 0);
export const fishTotal = (left) => sum(left, "fish:");
/** Which floor of the trestle he mostly took, or null if nobody knows. */
export function trestlePath(left) {
  const all = entries(left, "path:");
  if (!all.length) return null;
  return all.filter(([, v]) => v === "low").length * 2 > all.length ? "low" : "high";
}
/** The two limbs the coworkers have to cross. */
export const flashTrace = (left) => ({ high: isDown(left, "trees2", "high"), low: isDown(left, "trees2", "low") });

/** One line each at the Bay, about what this player did. Null keeps the line they always say. */
const BAY = {
  bay_employee: (left) => (messMade(left) >= 5 ? `Smudge! Excellent. Everybody's been looking for you. Nobody minds about the ${messMade(left)} things you knocked over. Regarding the shareholders' meeting—` : null),
  bay_celebrity: (left) => (fishTotal(left) >= 10 ? `Wait. Is that THE Smudge?! I heard you ate ${fishTotal(left)} fish on the way here!` : null),
  bay_duncan_tee: (left, c) => (c.graffitiTagged ? null : "There's a blank wall up an alley in Duncan. You walked right past it, didn't you? Next time!"),
  bay_river_otter: (left) => ({ passed: "You let that otter in the red briefs blow you across the river?! With the eggplant and everything?", beaten: "You bonked the otter in the red briefs? He's telling everybody. He's quite proud." })[left.otter] || null,
  bay_trees_syrup: (left) => (brokenLimbs(left) ? `Somebody took ${brokenLimbs(left)} ${brokenLimbs(left) === 1 ? "branch" : "branches"} off the big cedar and left them where they fell. Nice work. Syrup?` : null),
  bay_trestle_owl: (left) => ({ high: "I saw a cat go right along the top of Kinsol, in that wind! And didn't an owl carry you off Tzouhalem?", low: "I saw a cat down in the timbers under Kinsol, out of the wind. Smart. And didn't an owl carry you off Tzouhalem?" })[trestlePath(left)] || null,
  bay_fairy: (left, c, fairies) => ((fairies?.foundIds?.length || 0) >= 6 ? "Made it, Smudge. All six of us." : null),
};
export const bayLine = (npc, campaign, fairies) => BAY[npc.id]?.(campaign?.left || {}, campaign || {}, fairies) || npc.line;
