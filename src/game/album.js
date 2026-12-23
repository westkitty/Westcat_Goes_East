/** Every photograph he has taken, on this device only. Kept apart from the save so that it can never spoil it. */
const KEY = "westcat_goes_east_album_v1";
export const ALBUM_MAX = 24;
const box = (given) => {
  if (given) return given;
  try {
    return globalThis.localStorage || null;
  } catch {
    return null;
  }
};
const good = (p) => p && typeof p === "object" && typeof p.data === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(p.data) && p.data.length < 400000;

export function loadAlbum(given) {
  try {
    const raw = JSON.parse(box(given)?.getItem(KEY) || "[]");
    return Array.isArray(raw) ? raw.filter(good).map((p) => ({ at: Number(p.at) || 0, place: String(p.place || "").slice(0, 60), data: p.data })).slice(-ALBUM_MAX) : [];
  } catch {
    return [];
  }
}
function write(list, given) {
  try {
    box(given)?.setItem(KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}
/** Adds one. A full album loses its oldest; a full disk loses nothing and says so. */
export function addPhoto(photo, given) {
  if (!good(photo)) return { ok: false, list: loadAlbum(given) };
  const list = [...loadAlbum(given), photo].slice(-ALBUM_MAX);
  return write(list, given) ? { ok: true, list } : { ok: false, list: loadAlbum(given) };
}
export function dropPhoto(at, given) {
  const list = loadAlbum(given).filter((p) => p.at !== at);
  write(list, given);
  return list;
}
