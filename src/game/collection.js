/**
 * Everything he keeps, in one place in the save: secrets, hats, stickers, medals, photographs,
 * souvenirs and toys. Old saves simply start with none.
 */
export const EMPTY_COLLECTION = Object.freeze({ secrets: [], hats: [], hat: null, stickers: [], medals: {}, photos: [], moments: [], bosses: [], toys: [], spent: 0, rare: [], scenes: [], fairies: [] });
const names = (v, most = 200) => (Array.isArray(v) ? [...new Set(v.filter((s) => typeof s === "string" && s.length > 0 && s.length < 60))].slice(0, most) : []);
const MEDALS = ["bronze", "silver", "gold"];

export function normalizeCollection(raw) {
  const c = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const hats = names(c.hats);
  const medals = {};
  if (c.medals && typeof c.medals === "object") for (const [k, v] of Object.entries(c.medals)) if (MEDALS.includes(v)) medals[k] = v;
  return {
    secrets: names(c.secrets), hats, hat: hats.includes(c.hat) ? c.hat : null, stickers: names(c.stickers), medals,
    photos: Array.isArray(c.photos) ? c.photos.filter((p) => p && typeof p === "object" && typeof p.key === "string").slice(-24) : [],
    moments: names(c.moments), bosses: names(c.bosses), toys: names(c.toys), spent: Math.max(0, Math.trunc(Number(c.spent) || 0)), rare: names(c.rare), scenes: names(c.scenes), fairies: names(c.fairies),
  };
}

/** Adds one, and says whether it was new. */
export function keep(save, shelf, what) {
  const c = (save.progress.collection ??= normalizeCollection(null));
  if (!Array.isArray(c[shelf]) || c[shelf].includes(what)) return false;
  c[shelf].push(what);
  return true;
}
export const has = (save, shelf, what) => Boolean(save?.progress?.collection?.[shelf]?.includes(what));
export const fishLeft = (save) => Math.max(0, (save?.progress?.totalCoins || 0) - (save?.progress?.collection?.spent || 0));
/** A better medal replaces a worse one, never the other way about. */
export function keepMedal(save, level, medal) {
  const c = (save.progress.collection ??= normalizeCollection(null));
  if (!MEDALS.includes(medal) || MEDALS.indexOf(medal) <= MEDALS.indexOf(c.medals[level] ?? "")) return false;
  c.medals[level] = medal;
  return true;
}
