import { loadAssetBundle, SKINS } from "./src/engine/assets.js";
import { createAudioEngine } from "./src/engine/audio.js";
import { createInputManager } from "./src/engine/input.js";
import { createGameLoop } from "./src/engine/loop.js";
import { aabbOverlap, PHYSICS, stepPlayerPhysics, updatePlatformStates } from "./src/engine/physics.js";
import { renderBiomeBackground } from "./src/game/backgrounds.js";
import {
  checkPlayerHitByLocalHazards,
  updateOtterBoss,
  updateSquirrelBoss,
} from "./src/game/bosses.js";
import { createCamera, triggerShake, updateCamera } from "./src/game/camera.js";
import { updateCompanions } from "./src/game/companions.js";
import {
  completeCutawayOnce,
  createCutawayState,
  EXTRAS_SEARCH_SHORT_CLIPS,
  getActiveCaption,
  renderCutawayFallback,
  skipCutaway,
  stepCutawayState,
} from "./src/game/cutaways.js";
import {
  createPlayer,
  spawnFloatingText,
  spawnParticles,
  updateBoss,
  updateEnemies,
} from "./src/game/entities.js";
import {
  allBayPrincipalsSeen,
  BAY_PRINCIPALS,
  createStingerState,
  renderStinger,
  stepStingerState,
} from "./src/game/epilogue.js";
import {
  attemptFairyRescue,
  stepRescueAnimation,
  updateFairyEncounters,
} from "./src/game/fairies.js";
import {
  buildJournalViewModel,
  recordLegComplete,
  recordSectionVisit,
} from "./src/game/journal.js";
import { renderGame } from "./src/game/renderer.js";
import {
  createTitleState,
  renderTitleScreen,
  startTitleTransition,
  stepTitleState,
  triggerGlassRipple,
} from "./src/game/title.js";
import { cloneLevel, getLevelById, LEVELS } from "./src/levels/index.js";
import {
  DEFAULT_CAMPAIGN,
  getStorageStatus,
  hasCommittedSave,
  isSkinUnlocked,
  loadSave,
  writeSave,
} from "./src/ui/storage.js";

const VIEW_W = 640;
const VIEW_H = 360;

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const els = {
  hud: document.getElementById("hud"),
  hearts: document.getElementById("hud-hearts"),
  lives: document.getElementById("hud-lives"),
  level: document.getElementById("hud-level"),
  coins: document.getElementById("hud-coins-val"),
  score: document.getElementById("hud-score"),
  timer: document.getElementById("hud-timer"),
  buffs: document.getElementById("hud-buffs"),
  bossWrap: document.getElementById("hud-boss-wrap"),
  bossLabel: document.getElementById("hud-boss-label"),
  bossTrail: document.getElementById("hud-boss-trail"),
  bossFill: document.getElementById("hud-boss-fill"),
  stageBanner: document.getElementById("stage-banner"),
  saveNotice: document.getElementById("save-notice"),
  companionCue: document.getElementById("companion-cue"),
  touch: document.getElementById("touch-controls"),
  title: document.getElementById("screen-title"),
  titleHints: document.getElementById("title-device-hints"),
  confirmNew: document.getElementById("screen-confirm-new"),
  extras: document.getElementById("screen-extras"),
  cutaway: document.getElementById("screen-cutaway"),
  cutawayVideo: document.getElementById("cutaway-video"),
  cutawaySpeaker: document.getElementById("cutaway-speaker"),
  cutawayCaption: document.getElementById("cutaway-caption"),
  btnCutawayRetry: document.getElementById("btn-cutaway-retry"),
  btnCutawaySkip: document.getElementById("btn-cutaway-skip"),
  levels: document.getElementById("screen-levels"),
  skins: document.getElementById("screen-skins"),
  options: document.getElementById("screen-options"),
  tutorial: document.getElementById("screen-tutorial"),
  credits: document.getElementById("screen-credits"),
  creditsNote: document.getElementById("credits-epilogue-note"),
  btnCreditsWaterfront: document.getElementById("btn-credits-waterfront"),
  pause: document.getElementById("screen-pause"),
  pauseJournal: document.getElementById("pause-journal"),
  levelGrid: document.getElementById("level-grid"),
  skinsGrid: document.getElementById("skins-grid"),
  btnPlay: document.getElementById("btn-play"),
  btnContinue: document.getElementById("btn-continue"),
  btnNewGame: document.getElementById("btn-new-game"),
};

let save = loadSave();
let bundle = null;
let mode = "title"; // "title" | "cutaway" | "playing" | "paused" | "stinger" | "credits"
let titleState = createTitleState();
let cutawayState = null;
let stingerState = null;
let practiceMode = false;
let currentLevelIndex = 0;
let currentSectionIndex = 0;
let bannerTimeout = 0;
let gameState = null;
let lastModalReturnFocusId = "btn-play";
let skipFreshInputGuard = false;
let searchShortQueue = null;

const audio = createAudioEngine(() => save.settings);
const inputManager = createInputManager({
  getSettings: () => save.settings,
  onAnyInput: () => {
    audio.unlock();
    if (mode === "title" && audio.getActiveTrackId() === "none") {
      audio.setBgmTheme("office");
    }
    updateTitleDeviceHints();
  },
  onInputModeChange: () => {
    syncTouchControlsVisibility();
    updateTitleDeviceHints();
  },
});

inputManager.bindTouchButton(document.getElementById("tc-left"), "left");
inputManager.bindTouchButton(document.getElementById("tc-right"), "right");
inputManager.bindTouchButton(document.getElementById("tc-down"), "down");
inputManager.bindTouchButton(document.getElementById("tc-jump"), "jump");
inputManager.bindTouchButton(document.getElementById("tc-yowl"), "yowl");
inputManager.bindTouchButton(document.getElementById("tc-dash"), "dash");

function updateTitleDeviceHints() {
  if (!els.titleHints) return;
  const m = inputManager.getInputMode();
  if (m === "gamepad") {
    els.titleHints.textContent = "D-Pad / Stick: Navigate • Cross (✕): Confirm • Circle (○): Back";
  } else if (m === "touch") {
    els.titleHints.textContent = "Tap any control to select";
  } else {
    els.titleHints.textContent = "Arrows / WASD: Move • Enter / Space: Confirm • Esc: Back";
  }
}

function syncTouchControlsVisibility() {
  if (mode !== "playing") {
    els.touch.classList.add("hidden");
    return;
  }
  const showTouch = inputManager.getInputMode() === "touch" && !inputManager.isPadConnected();
  els.touch.classList.toggle("hidden", !showTouch);
}

function resizeCanvas() {
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  syncTouchControlsVisibility();
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function showOverlay(targetEl) {
  [
    els.title,
    els.confirmNew,
    els.extras,
    els.cutaway,
    els.levels,
    els.skins,
    els.options,
    els.tutorial,
    els.credits,
    els.pause,
  ].forEach((el) => {
    if (el) el.classList.add("hidden");
  });
  if (targetEl) targetEl.classList.remove("hidden");
}

let saveNoticeTimeout = 0;
function showSaveNotice(msg) {
  if (!els.saveNotice || !msg) return;
  if (saveNoticeTimeout) clearTimeout(saveNoticeTimeout);
  els.saveNotice.textContent = msg;
  els.saveNotice.classList.remove("hidden");
  saveNoticeTimeout = window.setTimeout(() => {
    els.saveNotice.classList.add("hidden");
  }, 5500);
}

function persistSave() {
  if (practiceMode) return { ok: true, reason: "practice_isolated", message: "" };
  const res = writeSave(save, { practiceMode });
  if (!res.ok && res.message) {
    showSaveNotice(res.message);
  }
  return res;
}

function showCompanionCue(cue) {
  if (!els.companionCue) return;
  if (!cue) {
    els.companionCue.classList.add("hidden");
    return;
  }
  const visual = cue.audioCueText ? `<span class="cue-visual">[Cue: ${cue.audioCueText}]</span>` : "";
  els.companionCue.innerHTML = `<span class="cue-speaker">${cue.speaker}:</span>${cue.line}${visual}`;
  els.companionCue.classList.remove("hidden");
}

function showStageBanner(text) {
  if (bannerTimeout) clearTimeout(bannerTimeout);
  els.stageBanner.textContent = text;
  els.stageBanner.classList.remove("hidden");
  bannerTimeout = window.setTimeout(() => {
    els.stageBanner.classList.add("hidden");
  }, 2200);
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = String(s % 60).padStart(2, "0");
  return `${m}:${rem}`;
}

function syncCaptionStyling() {
  if (!els.cutaway) return;
  els.cutaway.classList.remove("caption-small", "caption-medium", "caption-large", "caption-no-bg");
  els.cutaway.classList.add(`caption-${save.settings.captionSize || "medium"}`);
  if (save.settings.captionBg === false) {
    els.cutaway.classList.add("caption-no-bg");
  }
}

function syncHud() {
  if (!gameState) return;
  const { player, level, score, coins, stageTimer, boss } = gameState;
  els.hearts.innerHTML = Array.from(
    { length: player.maxHp },
    (_, i) => `<span class="px-icon px-heart${i < player.hp ? "" : " empty"}"></span>`
  ).join("");
  const bankedFairies = save.progress.fairies?.banked || 0;
  els.lives.textContent = `FAIRY ×${bankedFairies}`;
  els.level.textContent = `${level.name} · ${level.sectionName}`;
  els.coins.textContent = `${coins}`;
  els.score.textContent = `${score}`;
  els.timer.textContent = formatTime(stageTimer);

  const buffHtml = [];
  if (player.abilities.airDash) {
    buffHtml.push(`<span class="hud-buff">${player.dashCooldown > 0 ? "DASH..." : "DASH READY"}</span>`);
  }
  if (player.abilities.doubleJump) {
    buffHtml.push(`<span class="hud-buff">2X JUMP</span>`);
  }
  if (player.zoomiesTimer > 0) {
    buffHtml.push(`<span class="hud-buff">ZOOM ${Math.ceil(player.zoomiesTimer)}s</span>`);
  }
  if (player.shieldTimer > 0) {
    buffHtml.push(`<span class="hud-buff">SHIELD ${Math.ceil(player.shieldTimer)}s</span>`);
  }
  if (practiceMode) {
    buffHtml.push(`<span class="hud-buff">PRACTICE</span>`);
  }
  els.buffs.innerHTML = buffHtml.join("");

  if (boss && boss.active && !boss.defeated) {
    els.bossWrap.classList.remove("hidden");
    if (els.bossLabel) els.bossLabel.textContent = boss.name || "Boss";
    const ratio = Math.max(0, Math.min(1, boss.hp / boss.maxHp));
    els.bossFill.style.transform = `scaleX(${ratio})`;
    els.bossTrail.style.transform = `scaleX(${ratio})`;
  } else {
    els.bossWrap.classList.add("hidden");
  }
}

function refreshTitleMenu() {
  const valid = hasCommittedSave(save);
  els.btnContinue.classList.toggle("hidden", !valid);
  els.btnNewGame.classList.toggle("hidden", !valid);
  els.btnPlay.classList.toggle("hidden", valid);
  if (valid) {
    const lvl = getLevelById(save.progress.campaign?.levelId);
    els.btnContinue.textContent = `Continue (${lvl.name})`;
    els.btnContinue.focus();
  } else {
    els.btnPlay.focus();
  }
}

function startLevel(index, sectionIdx = 0, carry = null) {
  currentLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  const levelMeta = LEVELS[currentLevelIndex];
  currentSectionIndex = Math.max(0, Math.min(levelMeta.sections.length - 1, sectionIdx));
  const sec = cloneLevel(levelMeta.sections[currentSectionIndex]);
  const level = {
    ...sec,
    id: levelMeta.id,
    levelId: levelMeta.levelId,
    name: levelMeta.name,
    parTime: levelMeta.parTime,
    bgm: levelMeta.bgm,
    exitEventId: levelMeta.exitEventId || null,
    isEpilogue: Boolean(levelMeta.isEpilogue),
    sectionIndex: sec.index,
    sectionName: sec.name,
    sectionRole: sec.role,
  };

  const player = createPlayer(level.spawn, save.progress.abilities);
  player.hp = carry ? Math.min(player.maxHp, carry.hp) : player.maxHp;

  gameState = {
    level,
    player,
    respawn: { ...level.spawn },
    camera: createCamera(VIEW_W, VIEW_H, level.width, level.height),
    enemies: (level.enemies || []).map((e) => ({ ...e, alive: true, hurtTimer: 0 })),
    boss: level.boss ? { ...level.boss } : null,
    yowls: [],
    bossProjectiles: [],
    bossLances: [],
    bossClouds: [],
    syrupDrips: [],
    windState: { active: false, dir: 1, force: 0 },
    particles: [],
    rings: [],
    afterimages: [],
    popups: [],
    input: inputManager.poll(),
    score: carry ? carry.score : 0,
    coins: carry ? carry.coins : 0,
    elapsed: 0,
    stageTimer: carry ? carry.stageTimer : 0,
    hitstop: 0,
    afterimageTimer: 0,
    revealed: false,
    companionFlags: {},
    companionCueTimer: 0,
    lastSafePos: { ...level.spawn },
    rescueAnim: null,
    fairyNoticeTimer: 0,
    scriptedTransition: false,
    saveRef: save,
    persistSaveFn: persistSave,
    settings: save.settings,
  };

  showCompanionCue(null);
  if (!practiceMode) {
    save.progress.journal = recordSectionVisit(
      save.progress.journal,
      level.id,
      level.sectionIndex,
      level.sectionName
    );
    save.progress.resume = { levelIndex: currentLevelIndex, sectionIndex: currentSectionIndex };
    save.progress.campaign.levelId = level.levelId;
    save.progress.campaign.finaleRound = level.finaleRound || save.progress.campaign.finaleRound;
    persistSave();
  }

  mode = "playing";
  showOverlay(null);
  els.hud.classList.remove("hidden");
  syncTouchControlsVisibility();

  // Bosses in L3, L4, L6 use 08_Boss_Eyes_Above_the_Switchback_B.mp3
  if (level.boss && level.boss.active) {
    audio.setBgmTheme("boss", { saveOffset: false });
  } else {
    audio.setBgmTheme(level.bgm || "office", { resumeOffset: true });
  }

  loop.setPaused(false);
  syncHud();
  showStageBanner(`${level.name} · ${level.sectionName}`);
}

function playCutaway(eventId, { practiceOnly = false, onComplete = null } = {}) {
  const cs = createCutawayState(eventId, {
    reducedMotion: Boolean(save.settings.reducedMotion),
    practiceOnly: Boolean(practiceOnly || practiceMode),
    onComplete,
  });
  if (!cs) {
    if (typeof onComplete === "function") onComplete({ skipped: false, eventId });
    return;
  }

  if (!cs.practiceOnly && save.progress?.campaign) {
    save.progress.campaign.pendingEventId = eventId;
    persistSave();
  }

  cutawayState = cs;
  mode = "cutaway";
  skipFreshInputGuard = true;
  loop.setPaused(false);
  els.hud.classList.add("hidden");
  els.touch.classList.add("hidden");
  showCompanionCue(null);
  syncCaptionStyling();
  showOverlay(els.cutaway);
  els.btnCutawayRetry?.classList.add("hidden");
  els.btnCutawaySkip?.focus();

  if (cs.def.music === "silence") {
    audio.setBgmTheme("silence", { saveOffset: false });
  } else if (cs.def.music) {
    audio.setBgmTheme(cs.def.music, { saveOffset: false });
  }

  const v = els.cutawayVideo;
  if (!cs.fallbackMode && cs.def.kind === "video" && v) {
    v.src = cs.def.src;
    v.muted = !cs.def.preserveAudio || Boolean(save.settings.muted);
    v.volume = Math.max(0, Math.min(1, (save.settings.volume ?? 0.65) * (save.settings.dialogueVolume ?? 1.0)));
    v.classList.remove("hidden");
    v.onended = () => {
      if (cutawayState === cs) finishCutaway();
    };
    v.onerror = () => {
      if (cutawayState === cs) activateCutawayFallback(cs);
    };
    const p = v.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        if (cutawayState === cs) activateCutawayFallback(cs);
      });
    }
  } else {
    v?.classList.add("hidden");
  }
}

function activateCutawayFallback(cs) {
  if (!cs) return;
  cs.fallbackMode = true;
  cs.videoFailed = true;
  els.cutawayVideo?.classList.add("hidden");
  els.btnCutawayRetry?.classList.remove("hidden");
}

function finishCutaway() {
  const cs = cutawayState;
  if (!cs || cs.completedOnce) return;
  cutawayState = null;
  const v = els.cutawayVideo;
  if (v) {
    v.onended = null;
    v.onerror = null;
    v.pause();
    v.removeAttribute("src");
    v.load();
    v.classList.add("hidden");
  }
  inputManager.clearAll();
  completeCutawayOnce(cs, save, persistSave);
}

function syncCutawayCaption() {
  if (!cutawayState) return;
  const cap = getActiveCaption(cutawayState.def, cutawayState.t);
  if (els.cutawaySpeaker) {
    els.cutawaySpeaker.textContent = cap?.speaker || "";
  }
  if (els.cutawayCaption) {
    els.cutawayCaption.textContent = cap?.text || "";
  }
}

function startNewCampaignRun() {
  practiceMode = false;
  save.progress.unlockedLevel = 1;
  save.progress.campaign = structuredClone(DEFAULT_CAMPAIGN);
  save.progress.abilities = { airDash: false, doubleJump: false };
  save.progress.fairies = { foundIds: [], legacyIds: [], banked: 0, spentCount: 0 };
  save.progress.resume = { levelIndex: 0, sectionIndex: 0 };
  persistSave();

  playCutaway("ev_start_film", {
    onComplete: () => {
      startLevel(0, 0);
    },
  });
}

function triggerResonatorReveal(state) {
  const { level, rings, particles, popups, camera } = state;
  if (!level.resonator || level.resonator.activated) return;
  level.resonator.activated = true;
  state.revealed = true;
  for (const p of level.platforms) {
    if (p.requiresReveal) p.revealed = true;
  }
  audio.hush(0.75);
  setTimeout(() => audio.sfx?.resonator?.(), 180);
  triggerShake(camera, 4, 0.35, save.settings.reducedMotion);
  rings.push({
    x: level.resonator.x + 16,
    y: level.resonator.y + 16,
    r: 8,
    speed: 260,
    life: 1.4,
    maxLife: 1.4,
    color: "#45e0d0",
  });
  spawnParticles(particles, level.resonator.x + 16, level.resonator.y + 16, "#45e0d0", 24, 150);
  spawnFloatingText(popups, level.resonator.x + 16, level.resonator.y - 10, "RESONATOR AWAKENED!", "#45e0d0");
  showStageBanner("The Ancient Astral Bridges Awaken!");
}

function damagePlayer(amount = 1) {
  const { player, camera, particles } = gameState;
  if (gameState.scriptedTransition || gameState.level.isEpilogue) return;
  if (player.invulnTimer > 0) return;
  if (player.shieldTimer > 0) {
    player.shieldTimer = 0;
    player.invulnTimer = 0.8;
    spawnParticles(particles, player.x + player.w * 0.5, player.y + player.h * 0.5, "#45e0d0", 12, 130);
    audio.sfx.hurt();
    return;
  }

  player.hp -= amount;
  player.invulnTimer = 1.15;
  player.vy = -220;
  player.vx = -player.facing * 120;
  gameState.hitstop = 0.06;
  triggerShake(camera, 5, 0.2, save.settings.reducedMotion);
  inputManager.vibrate(35);
  audio.sfx.hurt();
  spawnParticles(particles, player.x + player.w * 0.5, player.y + player.h * 0.5, "#ff4d6d", 10, 130);

  if (player.hp <= 0) {
    if (attemptFairyRescue(gameState, save, persistSave, showCompanionCue)) {
      syncHud();
      return;
    }
    // No Fairy banked: restart at latest valid checkpoint with full 9 HP (never finite-lives Game Over)
    player.x = gameState.respawn.x;
    player.y = gameState.respawn.y;
    player.vx = 0;
    player.vy = 0;
    player.hp = player.maxHp;
    player.invulnTimer = 1.6;
    if (gameState.boss && gameState.boss.active && !gameState.boss.defeated) {
      gameState.bossProjectiles.length = 0;
      gameState.bossLances.length = 0;
      gameState.bossClouds.length = 0;
      gameState.syrupDrips.length = 0;
      gameState.boss.state = gameState.boss.kind === "otter" ? "idle" : gameState.boss.kind === "squirrel" ? "sticky" : "hover";
      gameState.boss.stateTimer = 1.2;
    }
    showStageBanner("Returned to Latest Checkpoint (9 HP)");
  }
}

function handleBossDefeated() {
  const { level, boss, camera } = gameState;
  boss.defeated = true;
  gameState.bossProjectiles.length = 0;
  gameState.bossLances.length = 0;
  gameState.bossClouds.length = 0;
  gameState.syrupDrips.length = 0;
  gameState.score += 1500;

  if (!practiceMode) {
    if (!save.progress.campaign.bossesCleared.includes(`${level.levelId}_${level.sectionIndex}`)) {
      save.progress.campaign.bossesCleared.push(`${level.levelId}_${level.sectionIndex}`);
    }
    if (level.levelId === "owl_finale" && level.finaleRound === 1) {
      save.progress.campaign.tzouhalemCamera = { x: camera.x, y: camera.y };
    }
    persistSave();
  }

  if (level.levelId === "owl_finale" && level.finaleRound === 2) {
    // Mount Prevost clear -> authored gust + Timbit catch (no Fairy spend) -> Round 3 Estuary
    gameState.scriptedTransition = true;
    playCutaway("ev_prevost_gust", {
      onComplete: () => {
        startLevel(currentLevelIndex, 2, {
          score: gameState.score,
          coins: gameState.coins,
          hp: gameState.player.hp,
          stageTimer: gameState.stageTimer,
        });
      },
    });
    return;
  }

  if (level.levelId === "owl_finale" && level.finaleRound === 3) {
    // Estuary box reveal -> drop pursuit music -> quiet nod -> Owl walkaway -> L6 Business insert -> Bay
    audio.setBgmTheme("silence", { saveOffset: false });
    if (!practiceMode) {
      save.progress.bossDefeated = true;
      save.progress.unlockedLevel = 7;
      persistSave();
    }
    showStageBanner("Timbit Discovers Timbits! The Owl chooses to walk away.");
    setTimeout(() => {
      if (mode === "playing") completeStage();
    }, 1200);
    return;
  }

  if (level.levelId === "owl_finale" && level.finaleRound === 1) {
    showStageBanner("The Owl carries Smudge toward Mount Prevost!");
    setTimeout(() => {
      if (mode === "playing") completeSectionOrStage();
    }, 900);
    return;
  }

  // Otter (L3) or Squirrel (L4): restore exploration music offset and unlock exit
  audio.setBgmTheme(level.bgm, { resumeOffset: true });
  showStageBanner(`${boss.name} Cleared! Head east to the exit.`);
}

function completeSectionOrStage() {
  const levelMeta = LEVELS[currentLevelIndex];
  if (currentSectionIndex < levelMeta.sections.length - 1) {
    audio.sfx.checkpoint();
    startLevel(currentLevelIndex, currentSectionIndex + 1, {
      score: gameState.score,
      coins: gameState.coins,
      hp: gameState.player.hp,
      stageTimer: gameState.stageTimer,
    });
    return;
  }
  completeStage();
}

function completeStage() {
  const { level, score, coins, stageTimer, player } = gameState;
  const nextIndex = Math.min(LEVELS.length - 1, currentLevelIndex + 1);

  if (!practiceMode) {
    save.progress.unlockedLevel = Math.max(save.progress.unlockedLevel, Math.min(LEVELS.length, level.id + 1));
    save.progress.totalCoins = (save.progress.totalCoins || 0) + coins;
    save.progress.journal = recordLegComplete(save.progress.journal, level.id);
    save.progress.resume = { levelIndex: nextIndex, sectionIndex: 0 };
    const prev = save.progress.levels[level.id] || { stars: 0, bestScore: 0 };
    let stars = 1;
    if (stageTimer <= level.parTime) stars += 1;
    if (coins >= 5 || player.hp >= player.maxHp - 1) stars += 1;
    save.progress.levels[level.id] = {
      cleared: true,
      stars: Math.max(prev.stars, stars),
      bestScore: Math.max(prev.bestScore, score),
      bestTime: prev.bestTime ? Math.min(prev.bestTime, stageTimer) : stageTimer,
    };
    persistSave();
  }

  if (practiceMode) {
    mode = "title";
    practiceMode = false;
    els.hud.classList.add("hidden");
    els.touch.classList.add("hidden");
    audio.setBgmTheme("office");
    showOverlay(els.title);
    refreshTitleMenu();
    return;
  }

  if (level.exitEventId) {
    playCutaway(level.exitEventId, {
      onComplete: () => {
        startLevel(nextIndex, 0, {
          score,
          coins,
          hp: player.hp,
          stageTimer: 0,
        });
      },
    });
  } else {
    startLevel(nextIndex, 0, { score, coins, hp: player.hp, stageTimer: 0 });
  }
}

function triggerStrandedStinger() {
  mode = "stinger";
  els.hud.classList.add("hidden");
  els.touch.classList.add("hidden");
  showCompanionCue(null);
  audio.setBgmTheme("silence", { saveOffset: false });
  stingerState = createStingerState(save.progress.campaign?.tzouhalemCamera);
}

function finishStrandedStinger() {
  stingerState = null;
  if (!practiceMode) {
    save.progress.campaign.stingerSeen = true;
    save.progress.campaign.creditsReached = true;
    save.progress.resume = { levelIndex: LEVELS.length - 1, sectionIndex: 0 };
    persistSave();
  }
  mode = "credits";
  audio.setBgmTheme("bay", { saveOffset: false });
  els.creditsNote?.classList.remove("hidden");
  els.btnCreditsWaterfront?.classList.remove("hidden");
  showOverlay(els.credits);
  els.btnCreditsWaterfront?.focus();
}

function updateGame(dt) {
  if (mode === "title") {
    stepTitleState(titleState, dt);
    const pad = inputManager.poll();
    if (pad.confirmPressed) {
      document.activeElement?.click?.();
    }
    return;
  }

  if (mode === "cutaway" && cutawayState) {
    const pad = inputManager.poll();
    if (skipFreshInputGuard) {
      if (!pad.confirm && !pad.cancel && !pad.pause) {
        skipFreshInputGuard = false;
      }
    } else if (pad.cancelPressed || pad.pausePressed) {
      if (skipCutaway(cutawayState)) finishCutaway();
      return;
    }
    const done = stepCutawayState(cutawayState, dt, els.cutawayVideo);
    syncCutawayCaption();
    if (done) finishCutaway();
    return;
  }

  if (mode === "stinger" && stingerState) {
    if (stepStingerState(stingerState, dt)) {
      finishStrandedStinger();
    }
    return;
  }

  if (mode !== "playing") {
    const pad = inputManager.poll();
    if (mode === "paused" && (pad.pausePressed || pad.cancelPressed)) {
      mode = "playing";
      showOverlay(null);
      loop.setPaused(false);
      audio.resumeAll();
      syncTouchControlsVisibility();
    }
    return;
  }

  if (!gameState) return;
  const state = gameState;
  const {
    level,
    player,
    enemies,
    boss,
    yowls,
    bossProjectiles,
    bossLances,
    bossClouds,
    syrupDrips,
    windState,
    particles,
    rings,
    afterimages,
    popups,
    camera,
  } = state;

  if (state.rescueAnim?.active) {
    state.elapsed += dt;
    stepRescueAnimation(state, dt);
    updateCamera(camera, player, dt);
    syncHud();
    return;
  }

  if (state.hitstop > 0) {
    state.hitstop = Math.max(0, state.hitstop - dt);
    return;
  }

  state.elapsed += dt;
  state.stageTimer += dt;
  player.animTime += dt;
  if (player.pounceTimer > 0) player.pounceTimer = Math.max(0, player.pounceTimer - dt);

  const input = inputManager.poll();
  state.input = input;

  if (input.pausePressed) {
    openPauseMenu();
    return;
  }

  // Wind gusts (Trestle & Prevost)
  if (level.wind) {
    const w = level.wind;
    const cycle = state.elapsed % w.interval;
    windState.active = cycle < w.duration;
    windState.dir = w.dir;
    windState.force = windState.active ? w.dir * w.force : 0;
  } else {
    windState.active = false;
    windState.force = 0;
  }

  updatePlatformStates(level.platforms, dt, state.elapsed);
  updateCompanions(state, dt, showCompanionCue);
  updateFairyEncounters(state, save, dt, persistSave, showCompanionCue);

  stepPlayerPhysics(player, input, level, dt, {
    windForce: windState.force,
    onJump: (isDouble) => {
      audio.sfx.jump(isDouble);
      spawnParticles(particles, player.x + player.w * 0.5, player.y + player.h, "#e2e8f0", 5, 70);
    },
    onLand: () => {
      spawnParticles(particles, player.x + player.w * 0.5, player.y + player.h, "#cbd5e1", 4, 55);
    },
    onDash: () => {
      audio.sfx.dash();
      inputManager.vibrate(15);
      spawnParticles(particles, player.x + player.w * 0.5, player.y + player.h * 0.5, "#45e0d0", 10, 120);
    },
  });

  if (player.onGround && Math.abs(player.vx) > 95) {
    player.stepDustTimer -= dt;
    if (player.stepDustTimer <= 0) {
      player.stepDustTimer = 0.16;
      spawnParticles(particles, player.x + player.w * 0.5, player.y + player.h, "#dfd2be", 2, 30);
    }
  }

  if (player.dashTimer > 0 || player.zoomiesTimer > 0) {
    state.afterimageTimer -= dt;
    if (state.afterimageTimer <= 0) {
      state.afterimageTimer = 0.045;
      afterimages.push({
        x: Math.round(player.x + player.w * 0.5 - 24),
        y: Math.round(player.y + player.h - 46),
        frame: player.dashTimer > 0 ? 1 : 0,
        flipX: player.facing < 0,
        life: 0.18,
        maxLife: 0.18,
      });
    }
  }

  // Yowl-Wave attack
  if (input.yowlPressed && player.yowlCooldown <= 0) {
    player.yowlCooldown = 0.32;
    player.pounceTimer = 0.22;
    const sx = player.x + (player.facing > 0 ? player.w : -16);
    const sy = player.y + 6;
    yowls.push({ x: sx, y: sy, w: 16, h: 16, vx: player.facing * 350, life: 0.65 });
    rings.push({ x: sx + 8, y: sy + 8, r: 4, life: 0.25, maxLife: 0.25, color: "#45e0d0" });
    audio.sfx.yowl();
  }

  for (let i = yowls.length - 1; i >= 0; i--) {
    const yw = yowls[i];
    yw.x += yw.vx * dt;
    yw.life -= dt;
    let remove = yw.life <= 0;

    for (const e of enemies) {
      if (e.alive && aabbOverlap(yw, e)) {
        e.hp = (e.hp || 1) - 1;
        e.hurtTimer = 0.16;
        remove = true;
        if (e.hp <= 0) {
          e.alive = false;
          state.score += 150;
          spawnParticles(particles, e.x + e.w * 0.5, e.y + e.h * 0.5, "#45e0d0", 10, 110);
          spawnFloatingText(popups, e.x + e.w * 0.5, e.y, "+150");
          audio.sfx.stomp(1);
        }
        break;
      }
    }

    if (!remove && level.resonator && !level.resonator.activated && aabbOverlap(yw, level.resonator)) {
      remove = true;
      triggerResonatorReveal(state);
    }

    if (!remove) {
      for (let j = bossProjectiles.length - 1; j >= 0; j--) {
        if (aabbOverlap(yw, bossProjectiles[j])) {
          const bp = bossProjectiles[j];
          bossProjectiles.splice(j, 1);
          remove = true;
          state.score += 50;
          spawnFloatingText(popups, bp.x + 6, bp.y, "PARRY +50", "#45e0d0");
          if (boss && boss.active && !boss.defeated && boss.kind === "owl") {
            const dir = boss.x + boss.w * 0.5 >= bp.x ? 1 : -1;
            yowls.push({ x: bp.x, y: bp.y, w: 16, h: 16, vx: dir * 420, life: 0.9 });
          }
          audio.sfx.parry();
          break;
        }
      }
    }

    if (!remove && boss && boss.active && !boss.defeated && aabbOverlap(yw, boss)) {
      boss.hp -= 1;
      boss.hurtTimer = 0.18;
      remove = true;
      state.score += 100;
      spawnParticles(particles, yw.x + 8, yw.y + 8, "#45e0d0", 8, 100);
      audio.sfx.stomp(2);
      if (boss.hp <= 0) handleBossDefeated();
    }

    if (remove) yowls.splice(i, 1);
  }

  updateEnemies(enemies, level, dt, state.elapsed);
  for (const e of enemies) {
    if (!e.alive) continue;
    if (aabbOverlap(player, e)) {
      const stomp = player.vy > 0 && player.prevY + player.h <= e.y + 12;
      if (stomp) {
        e.alive = false;
        player.vy = PHYSICS.BOUNCE_VEL;
        player.airJumpsLeft = player.abilities.doubleJump ? 1 : 0;
        player.stompCombo += 1;
        state.score += 100 * player.stompCombo;
        audio.sfx.stomp(player.stompCombo);
      } else {
        damagePlayer(1);
      }
    }
  }
  if (player.onGround) player.stompCombo = 0;

  // Bosses (Otter, Squirrel, or Crystalline Owl)
  if (boss && !boss.defeated) {
    if (boss.active) {
      if (boss.kind === "otter") {
        updateOtterBoss(boss, player, bossClouds, dt, state.elapsed);
      } else if (boss.kind === "squirrel") {
        updateSquirrelBoss(boss, player, syrupDrips, dt, state.elapsed);
      } else {
        updateBoss(boss, player, bossProjectiles, dt, state.elapsed, {
          onPhaseChange: (phase) => {
            audio.sfx.bossPhase();
            triggerShake(camera, 5, 0.22, save.settings.reducedMotion);
            showStageBanner(`Owl Phase ${phase}!`);
          },
          onSpawnLance: (targetX) => {
            bossLances.push({
              x: Math.max(boss.arenaMinX, Math.min(boss.arenaMaxX - 24, Math.round(targetX - 12))),
              w: 24,
              phase: "warn",
              timer: 0.65,
            });
          },
        });
      }

      if (aabbOverlap(player, boss)) {
        const stomp = player.vy > 0 && player.prevY + player.h <= boss.y + 24;
        if (stomp) {
          player.vy = PHYSICS.BOUNCE_VEL;
          boss.hp -= 1;
          boss.hurtTimer = 0.2;
          state.score += 200;
          audio.sfx.stomp(3);
          if (boss.hp <= 0) handleBossDefeated();
        } else {
          damagePlayer(1);
        }
      }
      if (checkPlayerHitByLocalHazards(player, bossClouds, syrupDrips)) {
        damagePlayer(1);
      }
    }
  }

  for (let i = bossProjectiles.length - 1; i >= 0; i--) {
    const bp = bossProjectiles[i];
    bp.x += bp.vx * dt;
    bp.y += bp.vy * dt;
    bp.life -= dt;
    if (aabbOverlap(player, bp)) {
      damagePlayer(1);
      bossProjectiles.splice(i, 1);
      continue;
    }
    if (bp.life <= 0) bossProjectiles.splice(i, 1);
  }

  for (let i = bossLances.length - 1; i >= 0; i--) {
    const l = bossLances[i];
    l.timer -= dt;
    if (l.phase === "warn" && l.timer <= 0) {
      l.phase = "strike";
      l.timer = 0.28;
    } else if (l.phase === "strike") {
      if (player.x + player.w > l.x + 2 && player.x < l.x + l.w - 2) damagePlayer(1);
      if (l.timer <= 0) bossLances.splice(i, 1);
    }
  }

  for (const h of level.hazards || []) {
    if (aabbOverlap(player, h)) {
      damagePlayer(1);
    }
  }

  if (player.y > level.height + 32) {
    if (attemptFairyRescue(state, save, persistSave, showCompanionCue)) {
      syncHud();
      return;
    }
    damagePlayer(player.hp);
  }

  // Coins & Pickups
  for (const c of level.coins || []) {
    if (!c.collected && aabbOverlap(player, { x: c.x, y: c.y, w: 16, h: 16 })) {
      c.collected = true;
      state.coins += 1;
      state.score += 50;
      audio.sfx.coin(state.coins % 6);
    }
  }
  for (const pk of level.pickups || []) {
    if (!pk.collected && aabbOverlap(player, { x: pk.x, y: pk.y, w: 20, h: 20 })) {
      pk.collected = true;
      if (pk.kind === "heart") {
        player.hp = Math.min(player.maxHp, player.hp + 1);
      } else if (pk.kind === "zoomies") {
        player.zoomiesTimer = 7.0;
      } else if (pk.kind === "shield") {
        player.shieldTimer = 10.0;
      } else if (pk.kind === "airDash") {
        player.abilities.airDash = true;
        if (!practiceMode) save.progress.abilities.airDash = true;
        showStageBanner(pk.label || "Air Dash Unlocked!");
      } else if (pk.kind === "doubleJump") {
        player.abilities.doubleJump = true;
        player.airJumpsLeft = 1;
        if (!practiceMode) save.progress.abilities.doubleJump = true;
        showStageBanner(pk.label || "Double Jump Unlocked!");
      }
      persistSave();
      audio.sfx.powerup();
    }
  }

  // Checkpoints
  for (const cp of level.checkpoints || []) {
    if (!cp.activated && aabbOverlap(player, { x: cp.x, y: cp.y - 16, w: 24, h: 48 })) {
      cp.activated = true;
      state.respawn = { x: cp.x, y: cp.y };
      if (!practiceMode && cp.id) {
        save.progress.campaign.checkpointId = cp.id;
        persistSave();
      }
      spawnFloatingText(popups, cp.x + 8, cp.y, "CHECKPOINT!", "#45e0d0");
      audio.sfx.checkpoint();
    }
  }

  if (level.resonator && !level.resonator.activated && aabbOverlap(player, level.resonator)) {
    triggerResonatorReveal(state);
  }

  // Cowichan Bay Epilogue principal encounters
  if (level.isEpilogue) {
    for (const npc of BAY_PRINCIPALS) {
      if (Math.abs(player.x + player.w * 0.5 - npc.x) <= 34) {
        const seen = save.progress.campaign.bayPrincipalsSeen;
        const firstTime = !seen.includes(npc.id);
        if (firstTime) {
          seen.push(npc.id);
          persistSave();
          if (npc.triggersCutaway && !save.progress.campaign.completedEventIds.includes(npc.triggersCutaway)) {
            playCutaway(npc.triggersCutaway, {
              onComplete: () => {
                mode = "playing";
                showOverlay(null);
                els.hud.classList.remove("hidden");
                showCompanionCue({ who: "bay", speaker: npc.speaker, line: npc.line });
              },
            });
            return;
          }
        }
        if (state.lastBayNpcId !== npc.id) {
          state.lastBayNpcId = npc.id;
          showCompanionCue({ who: "bay", speaker: npc.speaker, line: npc.line });
        }
      }
    }
    if (
      !save.progress.campaign.stingerSeen &&
      allBayPrincipalsSeen(save.progress.campaign.bayPrincipalsSeen) &&
      level.goal &&
      aabbOverlap(player, level.goal)
    ) {
      triggerStrandedStinger();
      return;
    }
  }

  // Goal
  if (!level.isEpilogue && (!level.goal?.requiresBoss || boss?.defeated) && level.goal && aabbOverlap(player, level.goal)) {
    completeSectionOrStage();
    return;
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 240 * dt;
    pt.life -= dt;
    if (pt.life <= 0) particles.splice(i, 1);
  }
  for (let i = rings.length - 1; i >= 0; i--) {
    const rg = rings[i];
    rg.r += (rg.speed || 75) * dt;
    rg.life -= dt;
    if (rg.life <= 0) rings.splice(i, 1);
  }
  for (let i = afterimages.length - 1; i >= 0; i--) {
    afterimages[i].life -= dt;
    if (afterimages[i].life <= 0) afterimages.splice(i, 1);
  }
  for (let i = popups.length - 1; i >= 0; i--) {
    const pop = popups[i];
    pop.y -= 26 * dt;
    pop.life -= dt;
    if (pop.life <= 0) popups.splice(i, 1);
  }

  updateCamera(camera, player, dt);
  syncHud();
}

function render(alpha) {
  if (!bundle) return;
  if (mode === "title") {
    renderTitleScreen(ctx, titleState, Boolean(save.settings.reducedMotion), VIEW_W, VIEW_H);
  } else if (mode === "cutaway" && cutawayState) {
    renderCutawayFallback(ctx, cutawayState, bundle, VIEW_W, VIEW_H);
  } else if (mode === "stinger" && stingerState) {
    renderStinger(ctx, stingerState, bundle, VIEW_W, VIEW_H);
  } else if (gameState) {
    renderGame(ctx, bundle, gameState, alpha);
  }

  window.__GAME_STATUS__ = {
    ready: true,
    mode,
    level: gameState ? gameState.level.id : null,
    levelId: gameState ? gameState.level.levelId : null,
    score: gameState ? gameState.score : 0,
    coins: gameState ? gameState.coins : 0,
    hp: gameState ? gameState.player.hp : null,
    activeTrack: audio.getActiveTrackId(),
    practiceMode,
  };
}

const loop = createGameLoop({
  onUpdate: updateGame,
  onRender: render,
  onPauseChange: (paused, reason) => {
    if (paused && reason === "visibility") {
      audio.pauseAll();
      if (mode === "cutaway" && els.cutawayVideo && !els.cutawayVideo.paused) {
        els.cutawayVideo.pause();
      }
      if (mode === "playing") {
        openPauseMenu();
      }
    } else if (!paused) {
      audio.resumeAll();
      if (mode === "cutaway" && cutawayState && !cutawayState.fallbackMode && els.cutawayVideo?.paused) {
        els.cutawayVideo.play().catch(() => {});
      }
    }
  },
});

function populateLevels() {
  els.levelGrid.innerHTML = "";
  LEVELS.forEach((lvl, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "card-tile";
    btn.innerHTML = `<strong>${lvl.name}</strong><br><small>Practice (No Save Writes)</small>`;
    btn.addEventListener("click", () => {
      practiceMode = true;
      startLevel(idx, 0);
    });
    els.levelGrid.appendChild(btn);
  });
}

function populateSkins() {
  els.skinsGrid.innerHTML = "";
  Object.values(SKINS).forEach((skin) => {
    const unlocked = isSkinUnlocked(skin.id, save.progress);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `card-tile${unlocked ? "" : " locked"}${save.settings.skin === skin.id ? " selected" : ""}`;
    btn.disabled = !unlocked;
    btn.innerHTML = `<strong>${skin.name}</strong><br><small>${unlocked ? "Unlocked" : `Unlock: ${skin.unlock}`}</small>`;
    btn.addEventListener("click", () => {
      save.settings.skin = skin.id;
      persistSave();
      populateSkins();
    });
    els.skinsGrid.appendChild(btn);
  });
}

function syncOptionControls() {
  const s = save.settings;
  const vol = Math.round((s.volume ?? 0.65) * 100);
  const mVol = Math.round((s.musicVolume ?? 0.75) * 100);
  const sVol = Math.round((s.sfxVolume ?? 0.85) * 100);
  const dVol = Math.round((s.dialogueVolume ?? 1.0) * 100);
  document.getElementById("opt-volume").value = vol;
  document.getElementById("opt-music-volume").value = mVol;
  document.getElementById("opt-sfx-volume").value = sVol;
  document.getElementById("opt-dialogue-volume").value = dVol;
  document.getElementById("opt-volume-val").textContent = `${vol}%`;
  document.getElementById("opt-music-volume-val").textContent = `${mVol}%`;
  document.getElementById("opt-sfx-volume-val").textContent = `${sVol}%`;
  document.getElementById("opt-dialogue-volume-val").textContent = `${dVol}%`;
  document.getElementById("opt-muted").checked = Boolean(s.muted);
  document.getElementById("opt-vibration").checked = Boolean(s.vibration);
  document.getElementById("opt-autorun").checked = Boolean(s.autoRun);
  document.getElementById("opt-assist").checked = Boolean(s.assistMode);
  document.getElementById("opt-contrast").checked = Boolean(s.highContrast);
  document.getElementById("opt-reduced-motion").checked = Boolean(s.reducedMotion);
  document.getElementById("opt-caption-size").value = s.captionSize || "medium";
  document.getElementById("opt-caption-bg").checked = s.captionBg !== false;
}

function renderPauseJournal() {
  if (!els.pauseJournal) return;
  const vm = buildJournalViewModel(
    LEVELS,
    save.progress.journal,
    currentLevelIndex,
    currentSectionIndex,
    save.progress.fairies
  );
  els.pauseJournal.innerHTML = `<div class="journal-meta">
    <div><strong>Where:</strong> ${vm.currentPlace}</div>
    <div><strong>Next:</strong> ${vm.nextObjective}</div>
    <div><strong>Rescues:</strong> ${vm.fairySummary}</div>
  </div>`;
}

function openPauseMenu() {
  mode = "paused";
  loop.setPaused(true);
  inputManager.clearAll();
  renderPauseJournal();
  showOverlay(els.pause);
  document.getElementById("btn-resume")?.focus();
}

function playNextSearchShortClip() {
  if (!searchShortQueue || searchShortQueue.length === 0) {
    searchShortQueue = null;
    mode = "title";
    practiceMode = false;
    showOverlay(els.extras);
    document.getElementById("btn-search-short")?.focus();
    return;
  }
  const src = searchShortQueue.shift();
  const cs = createCutawayState("ev_l3_business", {
    reducedMotion: Boolean(save.settings.reducedMotion),
    practiceOnly: true,
    onComplete: () => playNextSearchShortClip(),
  });
  cs.def = {
    ...cs.def,
    src,
    captions: [{ start: 0, end: 4, speaker: "Search Short", text: `Business Business Search Party (${10 - searchShortQueue.length}/10)` }],
  };
  cutawayState = cs;
  mode = "cutaway";
  showOverlay(els.cutaway);
  const v = els.cutawayVideo;
  if (v && !cs.fallbackMode) {
    v.src = src;
    v.muted = true;
    v.classList.remove("hidden");
    v.onended = () => {
      if (cutawayState === cs) finishCutaway();
    };
    v.onerror = () => {
      if (cutawayState === cs) activateCutawayFallback(cs);
    };
    v.play().catch(() => activateCutawayFallback(cs));
  }
}

function bindUI() {
  refreshTitleMenu();

  // Glass ripple on Start / Continue focus
  [els.btnPlay, els.btnContinue].forEach((btn) => {
    btn?.addEventListener("focus", () => triggerGlassRipple(titleState));
  });

  els.btnPlay.addEventListener("click", () => {
    audio.unlock();
    startTitleTransition(titleState, Boolean(save.settings.reducedMotion), () => startNewCampaignRun());
  });

  els.btnNewGame.addEventListener("click", () => {
    lastModalReturnFocusId = "btn-new-game";
    showOverlay(els.confirmNew);
    document.getElementById("btn-cancel-new")?.focus();
  });

  document.getElementById("btn-cancel-new").addEventListener("click", () => {
    showOverlay(els.title);
    els.btnNewGame?.focus();
  });

  document.getElementById("btn-confirm-new").addEventListener("click", () => {
    audio.unlock();
    startTitleTransition(titleState, Boolean(save.settings.reducedMotion), () => startNewCampaignRun());
  });

  els.btnContinue.addEventListener("click", () => {
    audio.unlock();
    practiceMode = false;
    const camp = save.progress.campaign || {};
    if (camp.pendingEventId) {
      playCutaway(camp.pendingEventId, {
        onComplete: () => {
          const res = save.progress.resume || { levelIndex: 0, sectionIndex: 0 };
          startLevel(res.levelIndex, res.sectionIndex);
        },
      });
      return;
    }
    const res = save.progress.resume || { levelIndex: 0, sectionIndex: 0 };
    startLevel(res.levelIndex, res.sectionIndex);
  });

  document.getElementById("btn-extras").addEventListener("click", () => {
    lastModalReturnFocusId = "btn-extras";
    showOverlay(els.extras);
    document.getElementById("btn-levels")?.focus();
  });

  document.getElementById("btn-watch-opening").addEventListener("click", () => {
    practiceMode = true;
    playCutaway("ev_start_film", {
      practiceOnly: true,
      onComplete: () => {
        mode = "title";
        practiceMode = false;
        showOverlay(els.extras);
        document.getElementById("btn-watch-opening")?.focus();
      },
    });
  });

  document.getElementById("btn-search-short").addEventListener("click", () => {
    practiceMode = true;
    searchShortQueue = [...EXTRAS_SEARCH_SHORT_CLIPS];
    playNextSearchShortClip();
  });

  els.btnCutawaySkip.addEventListener("click", () => {
    if (cutawayState && skipCutaway(cutawayState)) {
      searchShortQueue = null;
      finishCutaway();
    }
  });

  els.btnCutawayRetry.addEventListener("click", () => {
    if (!cutawayState) return;
    const id = cutawayState.eventId;
    const cb = cutawayState.onComplete;
    const po = cutawayState.practiceOnly;
    playCutaway(id, { practiceOnly: po, onComplete: cb });
  });

  document.getElementById("btn-levels").addEventListener("click", () => {
    populateLevels();
    showOverlay(els.levels);
  });
  document.getElementById("btn-skins").addEventListener("click", () => {
    populateSkins();
    showOverlay(els.skins);
  });
  document.getElementById("btn-options").addEventListener("click", () => {
    lastModalReturnFocusId = "btn-options";
    syncOptionControls();
    showOverlay(els.options);
  });
  document.getElementById("btn-tutorial").addEventListener("click", () => showOverlay(els.tutorial));
  document.getElementById("btn-credits").addEventListener("click", () => {
    lastModalReturnFocusId = "btn-credits";
    els.creditsNote?.classList.add("hidden");
    els.btnCreditsWaterfront?.classList.add("hidden");
    showOverlay(els.credits);
  });
  els.btnCreditsWaterfront?.addEventListener("click", () => {
    practiceMode = false;
    startLevel(LEVELS.length - 1, 0);
  });

  document.querySelectorAll(".btn-close").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (mode === "paused") {
        showOverlay(els.pause);
      } else if (mode === "credits") {
        mode = "title";
        audio.setBgmTheme("office");
        showOverlay(els.title);
        refreshTitleMenu();
      } else {
        showOverlay(els.title);
        document.getElementById(lastModalReturnFocusId)?.focus();
      }
    });
  });

  document.getElementById("btn-pause").addEventListener("click", (e) => {
    e.currentTarget?.blur?.();
    if (mode === "playing") openPauseMenu();
  });
  document.getElementById("btn-resume").addEventListener("click", () => {
    mode = "playing";
    showOverlay(null);
    loop.setPaused(false);
    audio.resumeAll();
  });
  document.getElementById("btn-restart").addEventListener("click", () => startLevel(currentLevelIndex, currentSectionIndex));
  document.getElementById("btn-pause-options").addEventListener("click", () => {
    syncOptionControls();
    showOverlay(els.options);
  });
  document.getElementById("btn-quit-title").addEventListener("click", () => {
    mode = "title";
    practiceMode = false;
    audio.setBgmTheme("office");
    els.hud.classList.add("hidden");
    els.touch.classList.add("hidden");
    showCompanionCue(null);
    showOverlay(els.title);
    refreshTitleMenu();
  });

  // Settings bindings
  document.getElementById("opt-volume").addEventListener("input", (e) => {
    const pct = Math.round(Number(e.target.value));
    save.settings.volume = pct / 100;
    document.getElementById("opt-volume-val").textContent = `${pct}%`;
    audio.syncVolume();
    persistSave();
  });
  document.getElementById("opt-music-volume").addEventListener("input", (e) => {
    const pct = Math.round(Number(e.target.value));
    save.settings.musicVolume = pct / 100;
    document.getElementById("opt-music-volume-val").textContent = `${pct}%`;
    audio.syncVolume();
    persistSave();
  });
  document.getElementById("opt-sfx-volume").addEventListener("input", (e) => {
    const pct = Math.round(Number(e.target.value));
    save.settings.sfxVolume = pct / 100;
    document.getElementById("opt-sfx-volume-val").textContent = `${pct}%`;
    audio.syncVolume();
    persistSave();
  });
  document.getElementById("opt-dialogue-volume").addEventListener("input", (e) => {
    const pct = Math.round(Number(e.target.value));
    save.settings.dialogueVolume = pct / 100;
    document.getElementById("opt-dialogue-volume-val").textContent = `${pct}%`;
    persistSave();
  });
  document.getElementById("opt-caption-size").addEventListener("change", (e) => {
    save.settings.captionSize = e.target.value;
    syncCaptionStyling();
    persistSave();
  });

  const toggleMap = {
    "opt-muted": "muted",
    "opt-vibration": "vibration",
    "opt-autorun": "autoRun",
    "opt-assist": "assistMode",
    "opt-contrast": "highContrast",
    "opt-reduced-motion": "reducedMotion",
    "opt-caption-bg": "captionBg",
  };
  Object.entries(toggleMap).forEach(([elId, key]) => {
    document.getElementById(elId).addEventListener("change", (e) => {
      save.settings[key] = e.target.checked;
      audio.syncVolume();
      syncCaptionStyling();
      persistSave();
    });
  });

  window.addEventListener("keydown", (e) => {
    const activeDialog = document.querySelector('.overlay-screen[role="dialog"]:not(.hidden)');
    if (e.code === "Tab" && activeDialog) {
      const focusable = Array.from(
        activeDialog.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')
      ).filter((el) => !el.classList.contains("hidden"));
      if (focusable.length > 0) {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
      return;
    }
    if (e.code === "Escape" && activeDialog) {
      e.preventDefault();
      if (activeDialog === els.pause) {
        mode = "playing";
        showOverlay(null);
        loop.setPaused(false);
        audio.resumeAll();
      } else if (activeDialog === els.confirmNew) {
        document.getElementById("btn-cancel-new")?.click();
      } else {
        activeDialog.querySelector(".btn-close")?.click();
      }
      return;
    }
    if (mode === "cutaway" && cutawayState && !skipFreshInputGuard) {
      if (e.code === "Escape") {
        e.preventDefault();
        searchShortQueue = null;
        if (skipCutaway(cutawayState)) finishCutaway();
      }
    }
  });
}

async function init() {
  bindUI();
  const initialStorage = getStorageStatus();
  if (!initialStorage.ok && initialStorage.message) {
    showSaveNotice(initialStorage.message);
  }
  bundle = await loadAssetBundle("./assets/manifest.json");
  loop.start();
}

init().catch((err) => {
  console.error("Initialization failed:", err);
});
