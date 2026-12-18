/**
 * Duncan Trail Journal & Route Continuity helpers.
 * Driven directly from LEVELS and real traversal events (never a duplicate campaign).
 */

export function createEmptyJournal() {
  return {
    visitedSections: [],
    completedLegs: [],
    lastLandmark: "",
  };
}

export function normalizeJournal(raw) {
  if (!raw || typeof raw !== "object") return createEmptyJournal();
  return {
    visitedSections: Array.isArray(raw.visitedSections)
      ? raw.visitedSections.filter((x) => typeof x === "string")
      : [],
    completedLegs: Array.isArray(raw.completedLegs)
      ? raw.completedLegs.filter((x) => Number.isFinite(Number(x))).map((x) => Number(x))
      : [],
    lastLandmark: typeof raw.lastLandmark === "string" ? raw.lastLandmark : "",
  };
}

export function recordSectionVisit(journal, levelId, sectionIndex, sectionName) {
  const j = normalizeJournal(journal);
  const key = `${levelId}-${sectionIndex}`;
  if (!j.visitedSections.includes(key)) {
    j.visitedSections.push(key);
  }
  if (sectionName) {
    j.lastLandmark = sectionName;
  }
  return j;
}

export function recordLegComplete(journal, levelId) {
  const j = normalizeJournal(journal);
  if (!j.completedLegs.includes(levelId)) {
    j.completedLegs.push(levelId);
  }
  return j;
}

export function getNextObjective(level, section) {
  if (!level || !section) return "Continue east across the Cowichan Valley.";
  if (section.boss) return "Parry crystal shards with Yowl-Wave and defeat the Crystalline Owl.";
  if (section.resonator && !section.resonator.activated) {
    return "Awaken the Ancient Resonator with Yowl-Wave (X) to materialize the Astral Bridges.";
  }
  const relic = (section.collectibles || []).find((c) => c.kind === "relic" && !c.collected);
  if (relic) {
    const relicName = relic.ability === "airDash" ? "Air Dash Relic" : "Double Jump Relic";
    return `Climb the upper route to claim the ${relicName}, then reach the east exit.`;
  }
  return `Reach the east exit of ${section.name}.`;
}

export function buildJournalViewModel(levels, journal, currentLevelIndex = 0, currentSectionIndex = 0, fairies = null) {
  const j = normalizeJournal(journal);
  const foundSet = new Set(fairies?.foundIds || []);
  const curLevel = levels[currentLevelIndex] || levels[0];
  const curSection = curLevel?.sections?.[currentSectionIndex] || curLevel?.sections?.[0];

  const legs = levels.map((lvl, idx) => {
    const isDone = j.completedLegs.includes(lvl.id);
    const isHere = idx === currentLevelIndex;
    const isSeen = j.visitedSections.some((key) => key.startsWith(`${lvl.id}-`));
    const fairyFound = lvl.sections.some((s) => s.fairy && foundSet.has(s.fairy.id));
    let status = "undiscovered";
    if (isHere) status = "here";
    else if (isDone) status = "done";
    else if (isSeen) status = "seen";

    return {
      id: lvl.id,
      name: status === "undiscovered" ? "Undiscovered Leg" : lvl.name,
      status,
      fairyFound,
      travelCutBefore: Boolean(lvl.travelCut),
    };
  });

  return {
    currentPlace: curLevel && curSection ? `${curLevel.id}-${curSection.index} · ${curSection.name}` : "Duncan, BC",
    lastLandmark: j.lastLandmark || (curSection ? curSection.name : "Charles Hoey Park"),
    nextObjective: getNextObjective(curLevel, curSection),
    fairySummary: `Fairies: ${foundSet.size}/5 found · ${fairies?.banked || 0} banked`,
    legs,
  };
}

export function buildEndingRecap(levels, journal) {
  const j = normalizeJournal(journal);
  const panels = [];

  for (const lvl of levels) {
    const visitedInLeg = lvl.sections.filter((s) => j.visitedSections.includes(`${lvl.id}-${s.index}`));
    const completed = j.completedLegs.includes(lvl.id);
    if (visitedInLeg.length === 0 && !completed) continue;
    const placeNames = visitedInLeg.map((s) => s.name).join(" → ");
    panels.push(
      `<strong>Leg ${lvl.id}: ${lvl.name}</strong> — ${completed ? "Cleared" : "Traversed"} (${placeNames || lvl.subtitle}).`
    );
  }

  if (panels.length === 0) {
    panels.push("Smudge reached the Mount Tzouhalem Overlook at dawn as the Cowichan Valley woke below.");
  }
  panels.push(
    "<strong>Astral Guardian</strong> coat unlocked for Smudge! Replay any stage without losing your journal or unlocks."
  );
  return panels;
}
