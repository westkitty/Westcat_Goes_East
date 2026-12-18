/**
 * Persistent settings, campaign progress, 3-star records, and skin unlocks.
 */

import { normalizeFairy } from "../game/fairy.js";

const STORAGE_KEY = "westcat_goes_east_save_v1";

export const DEFAULT_SAVE = {
  settings: {
    volume: 0.65,
    muted: false,
    vibration: true,
    autoRun: false, // User explicitly requested auto-run OFF by default
    assistMode: false,
    highContrast: false,
    reducedMotion: false,
    skin: "classic",
  },
  progress: {
    unlockedLevel: 1,
    totalCoins: 0,
    bossDefeated: false,
    resume: { levelIndex: 0, sectionIndex: 0 },
    abilities: {
      airDash: false,
      doubleJump: false,
    },
    levels: {},
    fairy: { found: [], charge: false },
  },
};

export function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE);
    const parsed = JSON.parse(raw);
    return {
      settings: { ...DEFAULT_SAVE.settings, ...(parsed.settings || {}) },
      progress: {
        ...DEFAULT_SAVE.progress,
        ...(parsed.progress || {}),
        abilities: {
          ...DEFAULT_SAVE.progress.abilities,
          ...(parsed.progress?.abilities || {}),
        },
        levels: parsed.progress?.levels || {},
        fairy: normalizeFairy(parsed.progress?.fairy),
      },
    };
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

export function writeSave(save) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function isSkinUnlocked(skinId, progress) {
  if (skinId === "classic") return true;
  if (skinId === "moonlight") return Boolean(progress.levels?.[1]?.cleared);
  if (skinId === "sunset") return (progress.totalCoins || 0) >= 30;
  if (skinId === "astral") return Boolean(progress.bossDefeated);
  return false;
}
