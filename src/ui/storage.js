/**
 * Persistent settings, v2 campaign progress, legacy v1 migration,
 * revision/timestamp conflict detection, corrupt-byte preservation,
 * and practice/replay write isolation.
 */

import { normalizeInterlude } from "../interludes/saved.js";
import { ALL_SECRETS } from "../game/secrets.js";
import { cleanBinds } from "./keybinds.js";
import { cleanPadBinds } from "./padbinds.js";
import { createEmptyFairies, normalizeFairies } from "../game/fairies.js";
import { normalizeLeft } from "../game/left_behind.js";
import { createEmptyJournal, normalizeJournal } from "../game/journal.js";
import { normalizeCollection } from "../game/collection.js";
import { normalizeDeeds } from "../game/deeds.js";

export const STORAGE_KEY = "westcat_goes_east_save_v1";
export const LEGACY_BACKUP_KEY = "westcat_goes_east_save_v1_backup";
/** Three journeys. The first is the save he already had, in the place it has always been. */
export const SLOTS = 3;
export const SLOT_KEY = "westcat_goes_east_slot";
export const slotKey = (n) => (n > 1 ? `${STORAGE_KEY}_slot${n}` : STORAGE_KEY);

export const DEFAULT_CAMPAIGN = {
  levelId: "office",
  checkpointId: "cp_office_start",
  finaleRound: 1,
  pendingEventId: null,
  completedEventIds: [],
  graffitiTagged: false,
  bossesCleared: [],
  bayPrincipalsSeen: [],
  stingerSeen: false,
  creditsReached: false,
  journey: 1,
  tzouhalemCamera: null,
  left: {},
  deeds: {},
  interlude: { now: null, done: [] },
};

export const DEFAULT_SAVE = {
  schemaVersion: 2,
  settings: {
    volume: 0.65,
    musicVolume: 0.75,
    sfxVolume: 0.85,
    dialogueVolume: 1.0,
    muted: false,
    vibration: true,
    autoRun: false,
    freeFalls: false,
    softWind: false,
    oneButton: false,
    longSafety: false,
    gameSpeed: 1,
    highContrast: false,
    reducedMotion: false,
    captionSize: "medium",
    captionBg: true,
    skin: "classic",
    keybinds: {},
    padbinds: {},
    touchControls: "auto",
    detail: "auto", // how much dressing: auto, full, light
    lateNight: false, // loud and quiet brought closer together
    pastRun: false, // his best run, faintly, alongside. Off until somebody asks for it
    playtest: false,
    brightness: 100, // of the picture, in hundredths
    easyRead: false, // plain lettering everywhere
    pictureSize: "fill", // or "exact": every pixel of the game a whole number of the screen's
    touchSize: 1,
    touchPlaces: {}, // where he has dragged the buttons to, in hundredths of the screen
    setUp: false, // has been asked the four questions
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
    collection: normalizeCollection(null),
    levels: {},
    campaign: structuredClone(DEFAULT_CAMPAIGN),
  },
};

function clampInt(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.trunc(n)));
}

function normalizeStringArray(arr) {
  if (!Array.isArray(arr)) return [];
  return [...new Set(arr.filter((v) => typeof v === "string" && v.length > 0))];
}

const LEGACY_TO_V6_LEVEL_MAP = ["office", "downtown", "river", "trees", "trestle", "owl_finale", "epilogue"];

function mergeCampaign(rawCampaign, parsedProgress) {
  const c = rawCampaign && typeof rawCampaign === "object" ? rawCampaign : {};
  const legacyIdx = clampInt(parsedProgress?.resume?.levelIndex, 0, 6, 0);
  const inferredLevelId = LEGACY_TO_V6_LEVEL_MAP[legacyIdx] || "office";

  return {
    levelId: typeof c.levelId === "string" ? c.levelId : inferredLevelId,
    checkpointId: c.checkpointId === null || typeof c.checkpointId === "string" ? c.checkpointId : `cp_${inferredLevelId}_start`,
    finaleRound: clampInt(c.finaleRound, 1, 3, 1),
    pendingEventId: typeof c.pendingEventId === "string" ? c.pendingEventId : null,
    completedEventIds: normalizeStringArray(c.completedEventIds),
    graffitiTagged: Boolean(c.graffitiTagged),
    bossesCleared: normalizeStringArray(c.bossesCleared),
    bayPrincipalsSeen: normalizeStringArray(c.bayPrincipalsSeen),
    stingerSeen: Boolean(c.stingerSeen),
    creditsReached: Boolean(c.creditsReached),
    journey: clampInt(c.journey, 1, 2, 1),
    tzouhalemCamera: c.tzouhalemCamera && typeof c.tzouhalemCamera === "object" ? { ...c.tzouhalemCamera } : null,
    left: normalizeLeft(c.left),
    deeds: normalizeDeeds(c.deeds),
    interlude: normalizeInterlude(c.interlude),
  };
}

/** The old single Assist Mode switch did three jobs; whoever had it on keeps all three. */
function mergeSettings(raw) {
  // `ghost` is what `pastRun` was called while it was on without being asked for. Nobody chose it, so it is dropped.
  const { assistMode, ghost, ...rest } = raw && typeof raw === "object" ? raw : {};
  const s = { ...DEFAULT_SAVE.settings, ...(assistMode ? { freeFalls: true, softWind: true, longSafety: true } : {}), ...rest };
  s.gameSpeed = [1, 0.85, 0.7].includes(Number(s.gameSpeed)) ? Number(s.gameSpeed) : 1;
  s.keybinds = cleanBinds(s.keybinds);
  s.padbinds = cleanPadBinds(s.padbinds);
  s.touchControls = ["auto", "always", "off"].includes(s.touchControls) ? s.touchControls : "auto";
  s.detail = ["auto", "full", "light"].includes(s.detail) ? s.detail : "auto";
  s.brightness = clampInt(s.brightness, 70, 140, 100);
  s.easyRead = Boolean(s.easyRead);
  s.pastRun = Boolean(s.pastRun);
  s.pictureSize = s.pictureSize === "exact" ? "exact" : "fill";
  s.touchSize = [0.8, 1, 1.25, 1.5].includes(Number(s.touchSize)) ? Number(s.touchSize) : 1;
  s.touchPlaces = cleanPlaces(s.touchPlaces);
  s.setUp = Boolean(s.setUp);
  return s;
}

const MOVABLE = ["pad", "dash", "yowl", "jump"];
/** Only the real buttons, and never anywhere they couldn't be reached. */
export function cleanPlaces(raw) {
  const out = {};
  for (const id of MOVABLE) {
    const p = raw && typeof raw === "object" ? raw[id] : null;
    if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) out[id] = { x: Math.max(0, Math.min(100, p.x)), y: Math.max(0, Math.min(100, p.y)) };
  }
  return out;
}

function mergeSaveData(parsed) {
  const resumeRaw = parsed.progress?.resume || {};
  const isV1 = !parsed.schemaVersion || Number(parsed.schemaVersion) < 2;
  const maxUnlocked = isV1 ? 5 : 7;
  let unlocked = clampInt(parsed.progress?.unlockedLevel, 1, maxUnlocked, 1);
  let levelIdx = clampInt(resumeRaw.levelIndex, 0, 6, 0);

  // Legacy v1 saves started at Downtown (0..4); shift resume forward if v1 had progress
  if (isV1 && parsed.progress?.bossDefeated) {
    unlocked = 7;
    levelIdx = 6;
  }

  return {
    schemaVersion: 2,
    settings: mergeSettings(parsed.settings),
    progress: {
      ...DEFAULT_SAVE.progress,
      ...(parsed.progress || {}),
      unlockedLevel: unlocked,
      totalCoins: Math.max(0, Number(parsed.progress?.totalCoins) || 0),
      bossDefeated: Boolean(parsed.progress?.bossDefeated),
      resume: {
        levelIndex: levelIdx,
        sectionIndex: clampInt(resumeRaw.sectionIndex, 0, 5, 0),
      },
      abilities: {
        ...DEFAULT_SAVE.progress.abilities,
        ...(parsed.progress?.abilities || {}),
      },
      journal: normalizeJournal(parsed.progress?.journal),
      fairies: normalizeFairies(parsed.progress?.fairies),
      collection: normalizeCollection(parsed.progress?.collection),
      levels: parsed.progress?.levels && typeof parsed.progress.levels === "object" ? { ...parsed.progress.levels } : {},
      campaign: mergeCampaign(parsed.progress?.campaign, parsed.progress),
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

export function hasCommittedSave(save) {
  if (!save?.progress) return false;
  const p = save.progress;
  return Boolean(
    p.unlockedLevel > 1 ||
      p.totalCoins > 0 ||
      p.bossDefeated ||
      (p.campaign?.completedEventIds && p.campaign.completedEventIds.length > 0) ||
      (p.campaign?.levelId && p.campaign.levelId !== "office") ||
      (p.fairies?.foundIds && p.fairies.foundIds.length > 0)
  );
}

export function createSaveManager(storageProvider = null) {
  const tabId = `tab_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
  let loadedRev = 0;
  let loadedUpdatedAt = 0;
  let lastStatus = { ok: true, reason: "ok", message: "" };
  let slot = 0; // which journey; found out the first time anybody asks

  function getSlot() {
    if (slot) return slot;
    try {
      slot = clampInt(getStorage()?.getItem(SLOT_KEY), 1, SLOTS, 1);
    } catch {
      slot = 1;
    }
    return slot;
  }
  const hereKey = () => slotKey(getSlot());

  /** Turns to another journey. Before the first ever turn, the one save there was is copied aside. */
  function useSlot(n) {
    const storage = getStorage();
    const next = clampInt(n, 1, SLOTS, 1);
    try {
      const only = storage?.getItem(STORAGE_KEY);
      if (only && !storage.getItem(`${STORAGE_KEY}_before_slots`)) storage.setItem(`${STORAGE_KEY}_before_slots`, only);
      storage?.setItem(SLOT_KEY, String(next));
    } catch {
      return { ok: false, message: "This browser won't keep more than one journey." };
    }
    slot = next;
    return { ok: true, message: "" };
  }

  /** What is in each, without opening any of them. */
  function peekSlots() {
    return Array.from({ length: SLOTS }, (_, i) => {
      const n = i + 1;
      let res = { empty: true };
      try {
        res = parseRawSave(getStorage()?.getItem(slotKey(n)));
      } catch {
        // Can't look: as good as empty
      }
      const saved = res.parsed ? mergeSaveData(res.parsed) : null;
      return { n, here: n === getSlot(), corrupt: Boolean(res.corrupt), empty: !res.corrupt && !hasCommittedSave(saved), save: saved, at: Number(res.parsed?._meta?.updatedAt) || 0 };
    });
  }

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
      raw = storage.getItem(hereKey());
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

    // Preserve unmodified raw v1 bytes on first migration
    if ((!res.parsed.schemaVersion || Number(res.parsed.schemaVersion) < 2) && raw) {
      try {
        if (!storage.getItem(LEGACY_BACKUP_KEY)) {
          storage.setItem(LEGACY_BACKUP_KEY, raw);
        }
      } catch {
        // Non-fatal if backup quota fails
      }
    }

    loadedRev = Number(res.parsed._meta?.rev) || 0;
    loadedUpdatedAt = Number(res.parsed._meta?.updatedAt) || 0;
    lastStatus = { ok: true, reason: "ok", message: "" };
    return mergeSaveData(res.parsed);
  }

  function writeSave(save, options = {}) {
    if (options.practiceMode) {
      return { ok: true, reason: "practice_isolated", message: "" };
    }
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
      const currentRaw = storage.getItem(hereKey());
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
      schemaVersion: 2,
      settings: save.settings,
      progress: save.progress,
      _meta: {
        rev: nextRev,
        updatedAt: nextUpdatedAt,
        tabId,
      },
    };

    try {
      storage.setItem(hereKey(), JSON.stringify(payload));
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

  /** Only when asked. The unreadable save is copied aside first, never thrown away. */
  function resetCorrupt() {
    const storage = getStorage();
    if (!storage || lastStatus.reason !== "corrupt") return getStorageStatus();
    try {
      const raw = storage.getItem(hereKey());
      if (raw) storage.setItem(`${hereKey()}_unreadable`, raw);
      storage.removeItem(hereKey());
      loadedRev = 0;
      loadedUpdatedAt = 0;
      lastStatus = { ok: true, reason: "ok", message: "" };
    } catch {
      lastStatus = { ok: false, reason: "corrupt", message: "Couldn't set the old save aside. It has been left alone." };
    }
    return getStorageStatus();
  }

  return { loadSave, writeSave, getStorageStatus, resetCorrupt, getSlot, useSlot, peekSlots };
}

const defaultManager = createSaveManager();

export function loadSave() {
  return defaultManager.loadSave();
}

export function writeSave(save, options = {}) {
  return defaultManager.writeSave(save, options);
}

export function resetCorrupt() {
  return defaultManager.resetCorrupt();
}

export const useSlot = (n) => defaultManager.useSlot(n);
export const peekSlots = () => defaultManager.peekSlots();

export function getStorageStatus() {
  return defaultManager.getStorageStatus();
}

export function isSkinUnlocked(skinId, progress) {
  if (skinId === "classic") return true;
  if (skinId === "moonlight") return Boolean(progress.levels?.[1]?.cleared || progress.levels?.[2]?.cleared);
  if (skinId === "sunset") return (progress.totalCoins || 0) >= 30;
  if (skinId === "astral") return Boolean(progress.bossDefeated);
  if (skinId === "smores") return ALL_SECRETS.every((s) => progress.collection?.secrets?.includes(s.id));
  return false;
}
