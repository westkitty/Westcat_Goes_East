/** What a journey remembers about the Meanwhile parts. Old saves have none of this and carry on. */
export const MEANWHILE_IDS = ["dexter", "ember", "timbit"];
export const emptyInterlude = () => ({ now: null, done: [] });
export function normalizeInterlude(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  const done = Array.isArray(r.done) ? [...new Set(r.done.filter((id) => MEANWHILE_IDS.includes(id)))] : [];
  const now = r.now && MEANWHILE_IDS.includes(r.now.id) ? { id: r.now.id, data: r.now.data && typeof r.now.data === "object" && !Array.isArray(r.now.data) ? r.now.data : null } : null;
  return { now, done };
}
