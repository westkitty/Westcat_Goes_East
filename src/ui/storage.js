/**
 * Persistent settings, campaign progress, 3-star records, and skin unlocks.
 * Includes revision/timestamp conflict detection, corrupt-byte preservation,
 * and truthful write-failure reporting.
 */

import { createEmptyFairies, normalizeFairies } from "../game/fairies.js";
import { createEmptyJournal, normalizeJournal } from "../game/journal.js";

export const STORAGE_KEY = "westcat_goes_east_save_v1";

export const DEFAULT_SAVE = {
  settings: {
    volume: 0.65,
    muted: false,
    vibration: true,
    autoRun: false,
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
    journal: createEmptyJournal(),
    fairies: createEmptyFairies(),
    levels: {},
  },
};

function clampInt(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.trunc(n)));
}

function mergeSaveData(parsed) {
  const resumeRaw = parsed.progress?.resume || {};
  return {
    settings: { ...DEFAULT_SAVE.settings, ...(parsed.settings || {}) },
    progress: {
      ...DEFAULT_SAVE.progress,
      ...(parsed.progress || {}),
      unlockedLevel: clampInt(parsed.progress?.unlockedLevel, 1, 5, 1),
      totalCoins: Math.max(0, Number(parsed.progress?.totalCoins) || 0),
      bossDefeated: Boolean(parsed.progress?.bossDefeated),
      resume: {
        levelIndex: clampInt(resumeRaw.levelIndex, 0, 4, 0),
        sectionIndex: clampInt(resumeRaw.sectionIndex, 0, 2, 0),
      },
      abilities: {
        ...DEFAULT_SAVE.progress.abilities,
        ...(parsed.progress?.abilities || {}),
      },
      journal: normalizeJournal(parsed.progress?.journal),
      fairies: normalizeFairies(parsed.progress?.fairies),
      levels: parsed.progress?.levels && typeof parsed.progress.levels === "object" ? { ...parsed.progress.levels } : {},
    },
  };
}

function parseRawSave(raw) {
  if (typeof raw !== "string" || !raw.trim()) return { empty: true };
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { corrupt: true };
    }
    return { parsed };
  } catch {
    return { corrupt: true };
  }
}

function isRemoteNewer(remoteMeta, loadedRev, loadedUpdatedAt, tabId) {
  if (!remoteMeta || typeof remoteMeta !== "object") return false;
  if (remoteMeta.tabId && remoteMeta.tabId === tabId) return false;
  const rRev = Number(remoteMeta.rev) || 0;
  const rTime = Number(remoteMeta.updatedAt) || 0;
  if (rRev > loadedRev) return true;
  if (rRev === loadedRev && rTime > loadedUpdatedAt) return true;
  return false;
}

export function createSaveManager(storageProvider = null) {
  const tabId = `tab_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
  let loadedRev = 0;
  let loadedUpdatedAt = 0;
  let lastStatus = { ok: true, reason: "ok", message: "" };

  function getStorage() {
    if (storageProvider) return storageProvider;
    try {
      return globalThis.localStorage || null;
    } catch {
      return null;
    }
  }

  function loadSave() {
    const storage = getStorage();
    if (!storage) {
      lastStatus = {
        ok: false,
        reason: "unavailable",
        message: "Browser storage unavailable; progress is session-only.",
      };
      return structuredClone(DEFAULT_SAVE);
    }

    let raw = null;
    try {
      raw = storage.getItem(STORAGE_KEY);
    } catch {
      lastStatus = {
        ok: false,
        reason: "read_error",
        message: "Could not read saved data; progress is session-only.",
      };
      return structuredClone(DEFAULT_SAVE);
    }

    const res = parseRawSave(raw);
    if (res.empty) {
      loadedRev = 0;
      loadedUpdatedAt = 0;
      lastStatus = { ok: true, reason: "ok", message: "" };
      return structuredClone(DEFAULT_SAVE);
    }

    if (res.corrupt) {
      // Preserve unreadable bytes untouched; never overwrite them on subsequent saves
      lastStatus = {
        ok: false,
        reason: "corrupt",
        message: "Saved data is unreadable; original bytes preserved. Playing session-only.",
      };
      return structuredClone(DEFAULT_SAVE);
    }

    loadedRev = Number(res.parsed._meta?.rev) || 0;
    loadedUpdatedAt = Number(res.parsed._meta?.updatedAt) || 0;
    lastStatus = { ok: true, reason: "ok", message: "" };
    return mergeSaveData(res.parsed);
  }

  function writeSave(save) {
    if (lastStatus.reason === "corrupt") {
      return lastStatus;
    }

    const storage = getStorage();
    if (!storage) {
      lastStatus = {
        ok: false,
        reason: "unavailable",
        message: "Browser storage unavailable; progress not saved.",
      };
      return lastStatus;
    }

    // Re-read current storage before writing so we never clobber corrupt bytes or a newer tab
    try {
      const currentRaw = storage.getItem(STORAGE_KEY);
      const current = parseRawSave(currentRaw);
      if (current.corrupt) {
        lastStatus = {
          ok: false,
          reason: "corrupt",
          message: "Saved data is unreadable; original bytes preserved. Playing session-only.",
        };
        return lastStatus;
      }
      if (current.parsed && isRemoteNewer(current.parsed._meta, loadedRev, loadedUpdatedAt, tabId)) {
        lastStatus = {
          ok: false,
          reason: "conflict",
          message: "Newer save detected in another tab; keeping newer progress untouched.",
        };
        return lastStatus;
      }
    } catch {
      lastStatus = {
        ok: false,
        reason: "read_error",
        message: "Could not verify storage before saving; original data left untouched.",
      };
      return lastStatus;
    }

    const nextRev = loadedRev + 1;
    const nextUpdatedAt = Date.now();
    const payload = {
      settings: save.settings,
      progress: save.progress,
      _meta: {
        rev: nextRev,
        updatedAt: nextUpdatedAt,
        tabId,
      },
    };

    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(payload));
      loadedRev = nextRev;
      loadedUpdatedAt = nextUpdatedAt;
      lastStatus = { ok: true, reason: "ok", message: "" };
      return lastStatus;
    } catch {
      lastStatus = {
        ok: false,
        reason: "quota",
        message: "Save failed (storage quota exceeded or blocked). Progress is session-only.",
      };
      return lastStatus;
    }
  }

  function getStorageStatus() {
    return { ...lastStatus };
  }

  return { loadSave, writeSave, getStorageStatus };
}

const defaultManager = createSaveManager();

export function loadSave() {
  return defaultManager.loadSave();
}

export function writeSave(save) {
  return defaultManager.writeSave(save);
}

export function getStorageStatus() {
  return defaultManager.getStorageStatus();
}

export function isSkinUnlocked(skinId, progress) {
  if (skinId === "classic") return true;
  if (skinId === "moonlight") return Boolean(progress.levels?.[1]?.cleared);
  if (skinId === "sunset") return (progress.totalCoins || 0) >= 30;
  if (skinId === "astral") return Boolean(progress.bossDefeated);
  return false;
}
