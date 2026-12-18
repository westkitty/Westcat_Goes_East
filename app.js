import { loadAssetBundle, SKINS } from "./src/engine/assets.js";
import { createAudioEngine } from "./src/engine/audio.js";
import { createInputManager } from "./src/engine/input.js";
import { createGameLoop } from "./src/engine/loop.js";
import { aabbOverlap, PHYSICS, stepPlayerPhysics, updatePlatformStates } from "./src/engine/physics.js";
import { renderBiomeBackground } from "./src/game/backgrounds.js";
import { createCamera, triggerShake, updateCamera } from "./src/game/camera.js";
import { updateCompanions } from "./src/game/companions.js";
import {
  createPlayer,
  spawnFloatingText,
  spawnParticles,
  updateBoss,
  updateEnemies,
} from "./src/game/entities.js";
import {
  attemptFairyRescue,
  stepRescueAnimation,
  updateFairyEncounters,
} from "./src/game/fairies.js";
import {
  buildEndingRecap,
  buildJournalViewModel,
  recordLegComplete,
  recordSectionVisit,
} from "./src/game/journal.js";
import {
  createOpeningState,
  getActiveOpeningBeat,
  renderOpening,
  skipOpening,
  stepOpening,
  toggleOpeningHold,
} from "./src/game/opening.js";
import { renderGame } from "./src/game/renderer.js";
import { cloneLevel, LEVELS } from "./src/levels/index.js";
import { getStorageStatus, isSkinUnlocked, loadSave, writeSave } from "./src/ui/storage.js";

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
  bossTrail: document.getElementById("hud-boss-trail"),
  bossFill: document.getElementById("hud-boss-fill"),
  stageBanner: document.getElementById("stage-banner"),
  saveNotice: document.getElementById("save-notice"),
  companionCue: document.getElementById("companion-cue"),
  touch: document.getElementById("touch-controls"),
  title: document.getElementById("screen-title"),
  levels: document.getElementById("screen-levels"),
  skins: document.getElementById("screen-skins"),
  options: document.getElementById("screen-options"),
  tutorial: document.getElementById("screen-tutorial"),
  credits: document.getElementById("screen-credits"),
  pause: document.getElementById("screen-pause"),
  comic: document.getElementById("screen-comic"),
  comicKicker: document.getElementById("comic-kicker"),
  comicTitle: document.getElementById("comic-title"),
  comicSchematic: document.getElementById("comic-schematic"),
  comicPanels: document.getElementById("comic-panels"),
  intro: document.getElementById("screen-intro"),
  introTag: document.getElementById("intro-scene-tag"),
  introCaption: document.getElementById("intro-caption"),
  btnIntroHold: document.getElementById("btn-intro-hold"),
  btnIntroSkip: document.getElementById("btn-intro-skip"),
  pauseJournal: document.getElementById("pause-journal"),
  ending: document.getElementById("screen-ending"),
  endingSummary: document.getElementById("ending-summary"),
  endingRecap: document.getElementById("ending-recap"),
  endingOfficeGag: document.getElementById("ending-office-gag"),
  results: document.getElementById("screen-results"),
  levelGrid: document.getElementById("level-grid"),
  skinsGrid: document.getElementById("skins-grid"),
  resultsTitle: document.getElementById("results-title"),
  resultsStars: document.getElementById("results-stars"),
  resultsSummary: document.getElementById("results-summary"),
  btnContinue: document.getElementById("btn-continue"),
  btnNextLevel: document.getElementById("btn-next-level"),
};

let save = loadSave();
let bundle = null;
let mode = "title"; // "title" | "intro" | "playing" | "paused" | "results" | "comic" | "ending"
let introState = null;
let currentLevelIndex = 0;
let currentSectionIndex = 0;
let titleTime = 0;
let bannerTimeout = 0;
let gameState = null;

const audio = createAudioEngine(() => save.settings);
const inputManager = createInputManager({
  getSettings: () => save.settings,
  onAnyInput: () => audio.unlock(),
  onInputModeChange: () => syncTouchControlsVisibility(),
});

inputManager.bindTouchButton(document.getElementById("tc-left"), "left");
inputManager.bindTouchButton(document.getElementById("tc-right"), "right");
inputManager.bindTouchButton(document.getElementById("tc-down"), "down");
inputManager.bindTouchButton(document.getElementById("tc-jump"), "jump");
inputManager.bindTouchButton(document.getElementById("tc-yowl"), "yowl");
inputManager.bindTouchButton(document.getElementById("tc-dash"), "dash");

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
  [els.title, els.intro, els.levels, els.skins, els.options, els.tutorial, els.credits, els.comic, els.pause, els.ending, els.results].forEach((el) => {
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
  const res = writeSave(save);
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

function syncHud() {
  if (!gameState) return;
  const { player, level, score, coins, lives, stageTimer, boss } = gameState;
  els.hearts.innerHTML = Array.from(
    { length: player.maxHp },
    (_, i) => `<span class="px-icon px-heart${i < player.hp ? "" : " empty"}"></span>`
  ).join("");
  els.lives.textContent = `×${lives}`;
  els.level.textContent = `${level.id}-${level.sectionIndex}`;
  els.coins.textContent = `${coins}`;
  els.score.textContent = `${score}`;
  els.timer.textContent = formatTime(stageTimer);

  const buffHtml = [];
  if (player.abilities.airDash) {
    buffHtml.push(
      `<span class="hud-buff">${player.dashCooldown > 0 ? "DASH..." : "DASH READY"}</span>`
    );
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
  const bankedFairies = save.progress.fairies?.banked || 0;
  if (bankedFairies > 0) {
    buffHtml.push(`<span class="hud-buff">FAIRY x${bankedFairies}</span>`);
  }
  els.buffs.innerHTML = buffHtml.join("");

  if (boss && boss.active && !boss.defeated) {
    els.bossWrap.classList.remove("hidden");
    const pct = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
    els.bossFill.style.width = pct;
    els.bossTrail.style.width = pct;
  } else {
    els.bossWrap.classList.add("hidden");
  }
}

function startLevel(index, showComic = false, sectionIdx = 0, carry = null) {
  currentLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  const levelMeta = LEVELS[currentLevelIndex];
  currentSectionIndex = Math.max(0, Math.min(levelMeta.sections.length - 1, sectionIdx));
  const sec = cloneLevel(levelMeta.sections[currentSectionIndex]);
  const level = {
    ...sec,
    id: levelMeta.id,
    name: levelMeta.name,
    parTime: levelMeta.parTime,
    bgm: levelMeta.bgm,
    travelCut: levelMeta.travelCut || null,
    comic: levelMeta.comic,
    sectionIndex: sec.index,
    sectionName: sec.name,
    sectionRole: sec.role,
  };

  const player = createPlayer(level.spawn, save.progress.abilities);
  if (save.settings.assistMode) {
    player.maxHp = 6;
    player.hp = 6;
  }
  if (carry) {
    player.hp = Math.min(player.maxHp, carry.hp);
  }

  gameState = {
    level,
    player,
    respawn: { ...level.spawn },
    camera: createCamera(VIEW_W, VIEW_H, level.width, level.height),
    enemies: level.enemies.map((e) => ({ ...e, alive: true, hurtTimer: 0 })),
    boss: level.boss ? { ...level.boss } : null,
    yowls: [],
    bossProjectiles: [],
    bossLances: [],
    windState: { active: false, dir: 1, force: 0 },
    particles: [],
    rings: [],
    afterimages: [],
    popups: [],
    input: inputManager.poll(),
    score: carry ? carry.score : 0,
    coins: carry ? carry.coins : 0,
    lives: carry ? carry.lives : save.settings.assistMode ? 5 : 3,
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
    saveRef: save,
    settings: save.settings,
  };

  showCompanionCue(null);
  save.progress.journal = recordSectionVisit(
    save.progress.journal,
    level.id,
    level.sectionIndex,
    level.sectionName
  );
  save.progress.resume = { levelIndex: currentLevelIndex, sectionIndex: currentSectionIndex };
  persistSave();

  if (showComic && currentSectionIndex === 0 && level.comic) {
    mode = "comic";
    loop.setPaused(true);
    els.hud.classList.add("hidden");
    els.touch.classList.add("hidden");
    els.comicKicker.textContent = level.comic.kicker;
    els.comicTitle.textContent = `${level.id}. ${level.name}`;
    if (els.comicSchematic) {
      if (level.travelCut) {
        els.comicSchematic.classList.remove("hidden");
        els.comicSchematic.innerHTML = `<div class="postcard-cut-label">REGIONAL TRAVEL CUT: ${level.travelCut.from} → ${level.travelCut.to}</div><div>${level.travelCut.note}</div>`;
      } else {
        els.comicSchematic.classList.add("hidden");
        els.comicSchematic.innerHTML = "";
      }
    }
    els.comicPanels.innerHTML = level.comic.panels
      .map((p, i) => `<div class="comic-panel"><strong>${i + 1}.</strong> ${p}</div>`)
      .join("");
    showOverlay(els.comic);
    document.getElementById("btn-comic-go")?.focus();
    return;
  }

  beginPlayingStage();
}

function beginPlayingStage() {
  const level = gameState.level;
  mode = "playing";
  showOverlay(null);
  els.hud.classList.remove("hidden");
  syncTouchControlsVisibility();
  audio.setBgmTheme(level.bgm || "level1");
  loop.setPaused(false);
  syncHud();
  showStageBanner(`${level.id}-${level.sectionIndex} · ${level.sectionName}`);
}

function triggerResonatorReveal(state) {
  const { level, rings, particles, popups, camera } = state;
  if (!level.resonator || level.resonator.activated) return;
  level.resonator.activated = true;
  state.revealed = true;
  for (const p of level.platforms) {
    if (p.requiresReveal) p.revealed = true;
  }
  if (typeof audio.hush === "function") audio.hush(0.75);
  setTimeout(() => {
    if (typeof audio.sfx?.resonator === "function") audio.sfx.resonator();
  }, 180);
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
    gameState.lives -= 1;
    if (gameState.lives <= 0) {
      gameState.lives = save.settings.assistMode ? 5 : 3;
      gameState.respawn = { ...gameState.level.spawn };
    }
    player.x = gameState.respawn.x;
    player.y = gameState.respawn.y;
    player.vx = 0;
    player.vy = 0;
    player.hp = player.maxHp;
    player.invulnTimer = 1.4;
  }
}

function completeSectionOrStage() {
  const levelMeta = LEVELS[currentLevelIndex];
  if (currentSectionIndex < levelMeta.sections.length - 1) {
    audio.sfx.checkpoint();
    startLevel(currentLevelIndex, false, currentSectionIndex + 1, {
      score: gameState.score,
      coins: gameState.coins,
      lives: gameState.lives,
      hp: gameState.player.hp,
      stageTimer: gameState.stageTimer,
    });
    return;
  }
  completeStage();
}

function completeStage() {
  loop.setPaused(true);
  audio.setBgmTheme("none");
  audio.sfx.victory();

  const { level, score, coins, stageTimer, player } = gameState;
  let stars = 1;
  if (stageTimer <= level.parTime) stars += 1;
  if (coins >= 8 || player.hp >= player.maxHp - 1) stars += 1;

  save.progress.unlockedLevel = Math.max(save.progress.unlockedLevel, Math.min(LEVELS.length, level.id + 1));
  save.progress.totalCoins = (save.progress.totalCoins || 0) + coins;
  if (level.boss) save.progress.bossDefeated = true;
  save.progress.journal = recordLegComplete(save.progress.journal, level.id);
  save.progress.resume = {
    levelIndex: Math.min(LEVELS.length - 1, currentLevelIndex + (level.boss ? 0 : 1)),
    sectionIndex: 0,
  };
  const prev = save.progress.levels[level.id] || { stars: 0, bestScore: 0 };
  save.progress.levels[level.id] = {
    cleared: true,
    stars: Math.max(prev.stars, stars),
    bestScore: Math.max(prev.bestScore, score),
    bestTime: prev.bestTime ? Math.min(prev.bestTime, stageTimer) : stageTimer,
  };
  persistSave();

  els.hud.classList.add("hidden");
  els.touch.classList.add("hidden");

  if (level.boss) {
    mode = "ending";
    const totalStars = Object.values(save.progress.levels).reduce((acc, r) => acc + (r.stars || 0), 0);
    els.endingSummary.textContent = `Final Score ${score} • Total Stars ${totalStars}/${LEVELS.length * 3} • Total Fish ${save.progress.totalCoins}`;
    if (els.endingRecap) {
      els.endingRecap.innerHTML = buildEndingRecap(LEVELS, save.progress.journal)
        .map((line) => `<div class="comic-panel">${line}</div>`)
        .join("");
    }
    if (els.endingOfficeGag) {
      els.endingOfficeGag.classList.add("hidden");
      els.endingOfficeGag.textContent = "";
    }
    inputManager.clearAll();
    showOverlay(els.ending);
    document.getElementById("btn-ending-replay")?.focus();
    return;
  }

  mode = "results";
  els.resultsTitle.textContent = `${level.name} Cleared!`;
  els.resultsStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
  els.resultsSummary.textContent = `Score ${score} • Fish ${coins} • Time ${formatTime(stageTimer)}`;
  els.btnNextLevel.classList.toggle("hidden", currentLevelIndex >= LEVELS.length - 1);
  showOverlay(els.results);
}

function syncIntroOverlay() {
  if (!introState) return;
  const beat = getActiveOpeningBeat(introState.t);
  if (els.introTag) els.introTag.textContent = beat.tag;
  if (els.introCaption) {
    els.introCaption.textContent = beat.speaker ? `${beat.speaker}: ${beat.caption}` : beat.caption;
  }
  if (els.btnIntroHold) {
    els.btnIntroHold.textContent = introState.held ? "Resume" : "Hold";
  }
}

function startOpening({ replayOnly = false } = {}) {
  if (mode === "intro" && introState && !introState.handedOff) return;
  introState = createOpeningState({
    replayOnly,
    reducedMotion: Boolean(save.settings.reducedMotion),
  });
  mode = "intro";
  els.hud.classList.add("hidden");
  els.touch.classList.add("hidden");
  showCompanionCue(null);
  showOverlay(els.intro);
  syncIntroOverlay();
  loop.setPaused(false);
  els.btnIntroSkip?.focus();
}

function finishOpening() {
  if (!introState || introState.handedOff) return;
  introState.handedOff = true;
  const wasReplay = introState.replayOnly;
  introState = null;
  inputManager.clearAll();
  if (wasReplay) {
    mode = "title";
    audio.setBgmTheme("none");
    showOverlay(els.title);
    document.getElementById("btn-play")?.focus();
    return;
  }
  startLevel(0, false, 0);
  canvas?.focus?.();
}

function updateGame(dt) {
  // Poll PlayStation / Bluetooth gamepad in menus & intro too so controller works everywhere
  if (mode !== "playing") {
    const padInput = inputManager.poll();
    if (mode === "title") {
      titleTime += dt;
      if (padInput.confirmPressed || padInput.pausePressed) {
        startOpening({ replayOnly: false });
      }
      return;
    }
    if (mode === "intro" && introState) {
      if (padInput.confirmPressed || padInput.cancelPressed || padInput.pausePressed) {
        if (skipOpening(introState)) finishOpening();
        return;
      }
      if (padInput.holdPressed) {
        toggleOpeningHold(introState);
        syncIntroOverlay();
      }
      const res = stepOpening(introState, dt);
      if (res.audioCue === "desk") audio.sfx?.checkpoint?.();
      if (res.audioCue === "outdoor") audio.sfx?.wind?.();
      syncIntroOverlay();
      if (res.done) finishOpening();
      return;
    }
    if (mode === "comic" && gameState && (padInput.confirmPressed || padInput.pausePressed)) {
      beginPlayingStage();
      return;
    }
    if (mode === "paused" && (padInput.pausePressed || padInput.cancelPressed)) {
      mode = "playing";
      showOverlay(null);
      loop.setPaused(false);
      syncTouchControlsVisibility();
      return;
    }
    if (mode === "results" && padInput.confirmPressed) {
      if (currentLevelIndex < LEVELS.length - 1) startLevel(currentLevelIndex + 1, true, 0);
      else startLevel(currentLevelIndex, false, 0);
      return;
    }
    if (mode === "ending" && padInput.confirmPressed) {
      startLevel(0, true, 0);
      return;
    }
    return;
  }
  if (!gameState) return;

  const state = gameState;
  const { level, player, enemies, boss, yowls, bossProjectiles, bossLances, windState, particles, rings, afterimages, popups, camera } = state;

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

  // Valley Crosswind Gusts (Kinsol Trestle)
  if (level.windGusts) {
    const wg = level.windGusts;
    const cycle = state.elapsed % wg.period;
    const active = cycle < wg.period * wg.activeRatio;
    const dir = Math.floor(state.elapsed / wg.period) % 2 === 0 ? 1 : -1;
    windState.active = active;
    windState.dir = dir;
    windState.force = active ? dir * wg.strength : 0;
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

  // Footstep dust when running
  if (player.onGround && Math.abs(player.vx) > 95) {
    player.stepDustTimer -= dt;
    if (player.stepDustTimer <= 0) {
      player.stepDustTimer = 0.16;
      spawnParticles(particles, player.x + player.w * 0.5, player.y + player.h, "#dfd2be", 2, 30);
    }
  }

  // Dash / Zoomies afterimage ghosts
  if (player.dashTimer > 0 || player.zoomiesTimer > 0) {
    state.afterimageTimer -= dt;
    if (state.afterimageTimer <= 0) {
      state.afterimageTimer = 0.045;
      afterimages.push({
        x: Math.round(player.x + player.w * 0.5 - 24),
        y: Math.round(player.y + player.h - 46),
        frame: player.dashTimer > 0 ? 25 : 0,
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

  // Update Yowl-Wave projectiles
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
          state.hitstop = 0.04;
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

    // Yowl-Wave Crystal Parry -> spawn reflected cyan counter-shard toward Owl
    if (!remove) {
      for (let j = bossProjectiles.length - 1; j >= 0; j--) {
        if (aabbOverlap(yw, bossProjectiles[j])) {
          const bp = bossProjectiles[j];
          bossProjectiles.splice(j, 1);
          remove = true;
          state.score += 50;
          spawnParticles(particles, bp.x + 6, bp.y + 6, "#d9fff9", 8, 120);
          spawnFloatingText(popups, bp.x + 6, bp.y, "PARRY +50", "#45e0d0");
          if (boss && boss.active && !boss.defeated) {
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
      state.hitstop = 0.045;
      spawnParticles(particles, yw.x + 8, yw.y + 8, "#45e0d0", 8, 100);
      audio.sfx.stomp(2);
      if (boss.hp <= 0) {
        boss.defeated = true;
        state.score += 1500;
        spawnFloatingText(popups, boss.x + boss.w * 0.5, boss.y, "+1500!", "#ffe047");
        setTimeout(() => {
          if (mode === "playing") completeStage();
        }, 900);
      }
    }

    if (remove) yowls.splice(i, 1);
  }

  // Enemies & Stomp
  updateEnemies(enemies, level, dt, state.elapsed);
  for (const e of enemies) {
    if (!e.alive) continue;
    if (aabbOverlap(player, e)) {
      const stomp = player.vy > 0 && player.prevY + player.h <= e.y + 12;
      if (stomp) {
        e.alive = false;
        player.vy = PHYSICS.BOUNCE_VEL;
        player.scaleX = 0.82;
        player.scaleY = 1.22;
        player.airJumpsLeft = player.abilities.doubleJump ? 1 : 0;
        player.stompCombo += 1;
        state.hitstop = 0.045;
        const pts = 100 * Math.min(4, player.stompCombo);
        state.score += pts;
        spawnParticles(particles, e.x + e.w * 0.5, e.y + e.h * 0.5, "#ffe047", 10, 120);
        spawnFloatingText(popups, e.x + e.w * 0.5, e.y, player.stompCombo > 1 ? `${player.stompCombo}x +${pts}` : `+${pts}`);
        audio.sfx.stomp(player.stompCombo);
        inputManager.vibrate(14);
      } else {
        damagePlayer(1);
      }
    }
  }
  if (player.onGround) player.stompCombo = 0;

  // Boss
  if (boss && !boss.defeated) {
    if (!boss.active && player.x >= boss.triggerX) {
      boss.active = true;
      audio.setBgmTheme("boss");
      audio.sfx.bossPhase();
      showStageBanner("Crystalline Owl Awakens!");
    }
    if (boss.active) {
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

      if (aabbOverlap(player, boss)) {
        const stomp = player.vy > 0 && player.prevY + player.h <= boss.y + 24;
        if (stomp) {
          player.vy = PHYSICS.BOUNCE_VEL;
          boss.hp -= boss.state === "stunned" ? 2 : 1;
          boss.hurtTimer = 0.2;
          state.hitstop = 0.06;
          state.score += 200;
          spawnFloatingText(popups, boss.x + boss.w * 0.5, boss.y, "+200");
          audio.sfx.stomp(3);
          if (boss.hp <= 0) {
            boss.defeated = true;
            state.score += 1500;
            setTimeout(() => {
              if (mode === "playing") completeStage();
            }, 900);
          }
        } else {
          damagePlayer(1);
        }
      }
    }
  }

  // Boss Projectiles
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

  // Boss Feather Lance Ground Strikes
  for (let i = bossLances.length - 1; i >= 0; i--) {
    const l = bossLances[i];
    l.timer -= dt;
    if (l.phase === "warn" && l.timer <= 0) {
      l.phase = "strike";
      l.timer = 0.28;
      triggerShake(camera, 3, 0.12, save.settings.reducedMotion);
    } else if (l.phase === "strike") {
      if (player.x + player.w > l.x + 2 && player.x < l.x + l.w - 2) {
        damagePlayer(1);
      }
      if (l.timer <= 0) bossLances.splice(i, 1);
    }
  }

  // Hazards
  for (const h of level.hazards || []) {
    if (h.kind === "bus") {
      h.x += (h.vx || 135) * dt;
      if (h.x + h.w >= h.maxX) {
        h.x = h.minX;
      }
    } else if (h.kind === "falling_rock") {
      if (!h.triggered && Math.abs(player.x - h.x) < 60 && player.y > h.y) {
        h.triggered = true;
      }
      if (h.triggered) {
        h.vy = (h.vy || 0) + 600 * dt;
        h.y += h.vy * dt;
        if (h.y > level.height + 40) {
          h.y = h.originY;
          h.vy = 0;
          h.triggered = false;
        }
      }
    } else if (h.kind === "laser") {
      const period = h.period || 3.0;
      const t = ((state.elapsed + (h.phase || 0)) % period) / period;
      if (t >= 0.45) continue;
    }
    if (aabbOverlap(player, h)) {
      damagePlayer(h.kind === "lava" && !save.settings.assistMode ? 2 : 1);
    }
  }

  if (player.y > level.height + 32) {
    if (attemptFairyRescue(state, save, persistSave, showCompanionCue)) {
      syncHud();
      return;
    }
    damagePlayer(player.hp);
  }

  // Collectibles & Power-ups
  for (const c of level.collectibles || []) {
    if (c.collected) continue;
    if (aabbOverlap(player, c)) {
      c.collected = true;
      if (c.kind === "fish") {
        state.coins += 1;
        state.score += 50;
        spawnFloatingText(popups, c.x + 8, c.y, "+50", "#ffe047");
        audio.sfx.coin(state.coins % 6);
      } else if (c.kind === "heart") {
        player.hp = Math.min(player.maxHp, player.hp + 1);
        spawnFloatingText(popups, c.x + 8, c.y, "+1 HP", "#ff4d6d");
        audio.sfx.powerup();
      } else if (c.kind === "zoomies") {
        player.zoomiesTimer = 7.0;
        spawnFloatingText(popups, c.x + 8, c.y, "ZOOMIES!", "#ffe047");
        audio.sfx.powerup();
      } else if (c.kind === "shield") {
        player.shieldTimer = 10.0;
        spawnFloatingText(popups, c.x + 8, c.y, "SHIELD!", "#45e0d0");
        audio.sfx.powerup();
      } else if (c.kind === "relic") {
        if (c.ability === "airDash") {
          player.abilities.airDash = true;
          save.progress.abilities.airDash = true;
          spawnFloatingText(popups, c.x + 8, c.y, "AIR DASH!", "#f15bb5");
        } else if (c.ability === "doubleJump") {
          player.abilities.doubleJump = true;
          player.airJumpsLeft = 1;
          save.progress.abilities.doubleJump = true;
          spawnFloatingText(popups, c.x + 8, c.y, "DOUBLE JUMP!", "#f15bb5");
        }
        persistSave();
        audio.sfx.powerup();
      }
      spawnParticles(particles, c.x + 8, c.y + 8, "#ffe047", 8, 90);
    }
  }

  // Checkpoints
  for (const cp of level.checkpoints || []) {
    if (!cp.activated && aabbOverlap(player, cp)) {
      cp.activated = true;
      state.respawn = { x: cp.x, y: cp.y - 14 };
      spawnFloatingText(popups, cp.x + 8, cp.y, "CHECKPOINT!", "#45e0d0");
      audio.sfx.checkpoint();
    }
  }

  // Ancient Resonator touch trigger (fallback in addition to Yowl-Wave)
  if (level.resonator && !level.resonator.activated && aabbOverlap(player, level.resonator)) {
    triggerResonatorReveal(state);
  }

  // Goal
  if (!level.boss && level.goal && aabbOverlap(player, level.goal)) {
    completeSectionOrStage();
    return;
  }

  // Particles, Rings, Afterimages, Popups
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
  if (mode === "intro" && introState) {
    renderOpening(ctx, introState, VIEW_W, VIEW_H);
  } else if (gameState && mode !== "title") {
    renderGame(ctx, bundle, gameState, alpha);
  } else {
    // Studio 32-bit Title Panorama + drifting golden motes
    if (bundle.images.bg_title) {
      ctx.drawImage(bundle.images.bg_title, 0, 0, VIEW_W, VIEW_H);
    } else {
      renderBiomeBackground(ctx, bundle, LEVELS[0], titleTime * 20, titleTime, VIEW_W, VIEW_H, save.settings.highContrast);
    }
    ctx.fillStyle = "rgba(255, 240, 170, 0.75)";
    for (let i = 0; i < 18; i++) {
      const mx = Math.round(((i * 59 + titleTime * 16) % VIEW_W + VIEW_W) % VIEW_W);
      const my = Math.round(((i * 37 + Math.sin(titleTime * 2 + i) * 8) % VIEW_H + VIEW_H) % VIEW_H);
      ctx.fillRect(mx, my, 2, 2);
    }
  }

  window.__GAME_STATUS__ = {
    ready: true,
    mode,
    level: gameState ? gameState.level.id : null,
    score: gameState ? gameState.score : 0,
    coins: gameState ? gameState.coins : 0,
    hp: gameState ? gameState.player.hp : null,
  };
}

const loop = createGameLoop({
  onUpdate: updateGame,
  onRender: render,
  onPauseChange: (paused, reason) => {
    if (paused && reason === "visibility" && mode === "playing") {
      mode = "paused";
      showOverlay(els.pause);
    }
  },
});

function populateLevels() {
  els.levelGrid.innerHTML = "";
  LEVELS.forEach((lvl, idx) => {
    const unlocked = lvl.id <= save.progress.unlockedLevel;
    const rec = save.progress.levels[lvl.id];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `card-tile${unlocked ? "" : " locked"}`;
    btn.disabled = !unlocked;
    const stars = rec ? "★".repeat(rec.stars) + "☆".repeat(3 - rec.stars) : "☆☆☆";
    btn.innerHTML = `<strong>${lvl.id}. ${lvl.name}</strong><br><small>${lvl.subtitle}</small><br><small>${stars}</small>`;
    btn.addEventListener("click", () => startLevel(idx));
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
  document.getElementById("opt-volume").value = Math.round((s.volume ?? 0.65) * 100);
  document.getElementById("opt-muted").checked = Boolean(s.muted);
  document.getElementById("opt-vibration").checked = Boolean(s.vibration);
  document.getElementById("opt-autorun").checked = Boolean(s.autoRun);
  document.getElementById("opt-assist").checked = Boolean(s.assistMode);
  document.getElementById("opt-contrast").checked = Boolean(s.highContrast);
  document.getElementById("opt-reduced-motion").checked = Boolean(s.reducedMotion);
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
  const stripHtml = vm.legs
    .map((leg) => {
      const cut = leg.travelCutBefore ? `<span class="journal-cut">[CUT]</span>` : "";
      const mark = leg.status === "done" ? "✓ " : leg.status === "here" ? "▶ " : "";
      const stamp = leg.fairyFound ? " ★" : "";
      return `${cut}<span class="journal-leg ${leg.status}">${mark}${leg.id}. ${leg.name}${stamp}</span>`;
    })
    .join("");
  els.pauseJournal.innerHTML = `<div class="journal-meta">
    <div><strong>Where:</strong> ${vm.currentPlace}</div>
    <div><strong>Last Landmark:</strong> ${vm.lastLandmark}</div>
    <div><strong>Next:</strong> ${vm.nextObjective}</div>
    <div><strong>Rescues:</strong> ${vm.fairySummary}</div>
  </div>
  <div class="journal-strip">${stripHtml}</div>`;
}

function openPauseMenu() {
  mode = "paused";
  loop.setPaused(true);
  inputManager.clearAll();
  renderPauseJournal();
  showOverlay(els.pause);
  document.getElementById("btn-resume")?.focus();
}

function bindUI() {
  els.btnContinue.classList.toggle("hidden", (save.progress.unlockedLevel || 1) <= 1 && !(save.progress.resume?.sectionIndex > 0));

  document.getElementById("btn-play").addEventListener("click", () => startOpening({ replayOnly: false }));
  document.getElementById("btn-watch-opening")?.addEventListener("click", () => startOpening({ replayOnly: true }));
  els.btnIntroHold?.addEventListener("click", () => {
    toggleOpeningHold(introState);
    syncIntroOverlay();
  });
  els.btnIntroSkip?.addEventListener("click", () => {
    if (skipOpening(introState)) finishOpening();
  });
  els.btnContinue.addEventListener("click", () => {
    const res = save.progress.resume || { levelIndex: (save.progress.unlockedLevel || 1) - 1, sectionIndex: 0 };
    startLevel(res.levelIndex, false, res.sectionIndex);
  });
  document.getElementById("btn-check-office")?.addEventListener("click", () => {
    if (!els.endingOfficeGag) return;
    els.endingOfficeGag.textContent =
      "Meanwhile at Business Business — Day 2: The shareholder's meeting is somehow still going. Nobody has noticed Smudge's chair is empty.";
    els.endingOfficeGag.classList.remove("hidden");
  });
  document.getElementById("btn-ending-replay").addEventListener("click", () => startLevel(0, true, 0));
  document.getElementById("btn-ending-title").addEventListener("click", () => {
    mode = "title";
    showOverlay(els.title);
  });
  document.getElementById("btn-comic-go").addEventListener("click", () => {
    if (mode === "comic" && gameState) beginPlayingStage();
  });
  window.addEventListener("keydown", (e) => {
    if (mode === "intro" && introState) {
      if (e.code === "Escape" || e.code === "Enter") {
        e.preventDefault();
        if (skipOpening(introState)) finishOpening();
      } else if (e.code === "Space" || e.code === "KeyP") {
        e.preventDefault();
        toggleOpeningHold(introState);
        syncIntroOverlay();
      }
      return;
    }
    if (mode === "comic" && (e.code === "Space" || e.code === "Enter")) {
      e.preventDefault();
      if (gameState) beginPlayingStage();
    } else if (mode === "paused" && e.code === "Escape") {
      e.preventDefault();
      mode = "playing";
      showOverlay(null);
      loop.setPaused(false);
    }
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
    syncOptionControls();
    showOverlay(els.options);
  });
  document.getElementById("btn-tutorial").addEventListener("click", () => showOverlay(els.tutorial));
  document.getElementById("btn-credits").addEventListener("click", () => showOverlay(els.credits));

  document.querySelectorAll(".btn-close").forEach((btn) => {
    btn.addEventListener("click", () => {
      showOverlay(mode === "paused" ? els.pause : els.title);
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
  });
  document.getElementById("btn-restart").addEventListener("click", () => startLevel(currentLevelIndex));
  document.getElementById("btn-pause-options").addEventListener("click", () => {
    syncOptionControls();
    showOverlay(els.options);
  });
  document.getElementById("btn-quit-title").addEventListener("click", () => {
    mode = "title";
    audio.setBgmTheme("none");
    els.hud.classList.add("hidden");
    els.touch.classList.add("hidden");
    showCompanionCue(null);
    showOverlay(els.title);
  });

  els.btnNextLevel.addEventListener("click", () => startLevel(currentLevelIndex + 1, true, 0));
  document.getElementById("btn-replay-level").addEventListener("click", () => startLevel(currentLevelIndex));
  document.getElementById("btn-results-title").addEventListener("click", () => {
    mode = "title";
    showOverlay(els.title);
  });

  document.getElementById("opt-volume").addEventListener("input", (e) => {
    save.settings.volume = Number(e.target.value) / 100;
    audio.syncVolume();
    persistSave();
  });
  const toggleMap = {
    "opt-muted": "muted",
    "opt-vibration": "vibration",
    "opt-autorun": "autoRun",
    "opt-assist": "assistMode",
    "opt-contrast": "highContrast",
    "opt-reduced-motion": "reducedMotion",
  };
  Object.entries(toggleMap).forEach(([elId, key]) => {
    document.getElementById(elId).addEventListener("change", (e) => {
      save.settings[key] = e.target.checked;
      audio.syncVolume();
      persistSave();
    });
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

  // Optional direct stage/section launch via ?level=1..5&section=1..3 for QA/playtesting
  const params = new URLSearchParams(window.location.search);
  const lvlParam = Number(params.get("level"));
  const secParam = Number(params.get("section")) || 1;
  if (lvlParam >= 1 && lvlParam <= LEVELS.length) {
    startLevel(lvlParam - 1, false, Math.max(0, Math.min(2, secParam - 1)));
  }
}

init().catch((err) => {
  console.error("Initialization failed:", err);
});
