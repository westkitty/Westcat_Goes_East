/**
 * What he did. Small things, counted once each time they happen, so other people can bring them up later.
 * Practice visits keep their own list, which is thrown away.
 */
export const normalizeDeeds = (raw) => {
  const out = {};
  if (raw && typeof raw === "object" && !Array.isArray(raw)) for (const [k, v] of Object.entries(raw)) {
    if (/^[a-z0-9_:]{2,40}$/i.test(k) && Number.isFinite(Number(v)) && v > 0) out[k] = Math.min(9999, Math.trunc(Number(v)));
  }
  return out;
};
/** The list this visit writes to. */
const listOf = (state) => (state.practice ? (state.practiceDeeds ??= {}) : (state.saveRef.progress.campaign.deeds ??= {}));
export function deed(state, what, n = 1) {
  if (!state?.saveRef?.progress?.campaign) return 0;
  const list = listOf(state);
  return (list[what] = Math.min(9999, (list[what] || 0) + n));
}
export const didIt = (campaign, what) => campaign?.deeds?.[what] || 0;

/** Things the world tells us happened, and what we call them afterwards. */
const FROM_EVENTS = {
  loose: "knocked", bumped: "bumped", smash: "missed", enormous: "enormous", fling: "flung", parry: "parried", crystalHome: "sent_back", splash: "fell", limb: "limbs", sail: "sailed", tidied: "tidied",
};
export function rememberEvents(state, events) {
  for (const e of events) {
    if (e.type === "burst") deed(state, `broke_${e.look || "thing"}`);
    else if (FROM_EVENTS[e.type]) deed(state, FROM_EVENTS[e.type]);
  }
}
