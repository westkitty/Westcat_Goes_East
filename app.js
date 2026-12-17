import { loadAssetBundle, SKINS } from "./src/engine/assets.js";
import { createAudioEngine } from "./src/engine/audio.js";
import { createInputManager } from "./src/engine/input.js";
import { createGameLoop } from "./src/engine/loop.js";
import { aabbOverlap, PHYSICS, stepPlayerPhysics, updatePlatformStates } from "./src/engine/physics.js";
import { createCamera, triggerShake, updateCamera } from "./src/game/camera.js";
import {
  createPlayer,
  spawnFloatingText,
  spawnParticles,
  updateBoss,
  updateEnemies,
} from "./src/game/entities.js";
import { renderGame } from "./src/game/renderer.js";
import { cloneLevel, LEVELS } from "./src/levels/index.js";
import { isSkinUnlocked, loadSave, writeSave } from "./src/ui/storage.js";

const VIEW_W = 1280;
const VIEW_H = 720;

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const els = {
  hud: document.getElementById("hud"),
  hearts: document.getElementById("hud-hearts"),
  lives: document.getElementById("hud-lives"),
  level: document.getElementById("hud-level"),
  coins: document.getElementById("hud-coins"),
  score: document.getElementById("hud-score"),
  timer: document.getElementById("hud-timer"),
  bossWrap: document.getElementById("hud-boss-wrap"),
  bossFill: document.getElementById("hud-boss-fill"),
  touch: document.getElementById("touch-controls"),
  title: document.getElementById("screen-title"),
  levels: document.getElementById("screen-levels"),
  skins: document.getElementById("screen-skins"),
  options: document.getElementById("screen-options"),
  tutorial: document.getElementById("screen-tutorial"),
  credits: document.getElementById("screen-credits"),
  pause: document.getElementById("screen-pause"),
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
let mode = "title"; // "title" | "playing" | "paused" | "results"
let currentLevelIndex = 0;

let gameState = null;

const audio = createAudioEngine(() => save.settings);
const inputManager = createInputManager({
  getSettings: () => save.settings,
  onAnyInput: () => audio.unlock(),
});

// Bind >=56px touch controls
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
  const isTouchDevice =
    "ontouchstart" in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 900;
  els.touch.classList.toggle("hidden", !isTouchDevice);
}

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = true;
  syncTouchControlsVisibility();
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function showOverlay(targetEl) {
  [els.title, els.levels, els.skins, els.options, els.tutorial, els.credits, els.pause, els.results].forEach((el) => {
    if (el) el.classList.add("hidden");
  });
  if (targetEl) targetEl.classList.remove("hidden");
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
  const hearts = Array.from({ length: player.maxHp }, (_, i) => (i < player.hp ? "❤️" : "🖤")).join("");
  els.hearts.textContent = hearts;
  els.lives.textContent = `Lives ${lives}`;
  els.level.textContent = `${level.id}. ${level.name}`;
  els.coins.textContent = `Fish ${coins}`;
  els.score.textContent = `${score}`;
  els.timer.textContent = formatTime(stageTimer);

  if (boss && boss.active && !boss.defeated) {
    els.bossWrap.classList.remove("hidden");
    els.bossFill.style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
  } else {
    els.bossWrap.classList.add("hidden");
  }
}

function startLevel(index) {
  currentLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  const level = cloneLevel(LEVELS[currentLevelIndex]);
  const player = createPlayer(level.spawn, save.progress.abilities);
  if (save.settings.assistMode) {
    player.maxHp = 6;
    player.hp = 6;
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
    particles: [],
    popups: [],
    input: inputManager.poll(),
    score: 0,
    coins: 0,
    lives: save.settings.assistMode ? 5 : 3,
    elapsed: 0,
    stageTimer: 0,
    settings: save.settings,
  };

  mode = "playing";
  showOverlay(null);
  els.hud.classList.remove("hidden");
  syncTouchControlsVisibility();
  audio.setBgmTheme(level.boss ? "boss" : "level");
  loop.setPaused(false);
  syncHud();
}

function damagePlayer(amount = 1) {
  const { player, camera, particles } = gameState;
  if (player.invulnTimer > 0) return;
  if (player.shieldTimer > 0) {
    player.shieldTimer = 0;
    player.invulnTimer = 0.8;
    spawnParticles(particles, player.x + player.w * 0.5, player.y + player.h * 0.5, "#45e0d0", 12, 180);
    audio.sfx.hurt();
    return;
  }

  player.hp -= amount;
  player.invulnTimer = 1.15;
  player.vy = -320;
  player.vx = -player.facing * 180;
  triggerShake(camera, 8, 0.22, save.settings.reducedMotion);
  inputManager.vibrate(35);
  audio.sfx.hurt();
  spawnParticles(particles, player.x + player.w * 0.5, player.y + player.h * 0.5, "#ff4d6d", 10, 170);

  if (player.hp <= 0) {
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

function completeStage() {
  mode = "results";
  loop.setPaused(true);
  audio.setBgmTheme("none");
  audio.sfx.victory();

  const { level, score, coins, stageTimer, player } = gameState;
  const totalFish = level.collectibles.filter((c) => c.kind === "fish").length || 1;
  let stars = 1;
  if (stageTimer <= level.parTime) stars += 1;
  if (coins >= Math.ceil(totalFish * 0.65) || player.hp >= player.maxHp - 1) stars += 1;

  save.progress.unlockedLevel = Math.max(save.progress.unlockedLevel, Math.min(LEVELS.length, level.id + 1));
  save.progress.totalCoins = (save.progress.totalCoins || 0) + coins;
  if (level.boss) save.progress.bossDefeated = true;
  const prev = save.progress.levels[level.id] || { stars: 0, bestScore: 0 };
  save.progress.levels[level.id] = {
    cleared: true,
    stars: Math.max(prev.stars, stars),
    bestScore: Math.max(prev.bestScore, score),
    bestTime: prev.bestTime ? Math.min(prev.bestTime, stageTimer) : stageTimer,
  };
  writeSave(save);

  els.hud.classList.add("hidden");
  els.touch.classList.add("hidden");
  els.resultsTitle.textContent = level.boss ? "Victory! Eastern Spire Cleared!" : `${level.name} Cleared!`;
  els.resultsStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
  els.resultsSummary.textContent = `Score ${score} • Fish ${coins}/${totalFish} • Time ${formatTime(stageTimer)}`;
  els.btnNextLevel.classList.toggle("hidden", currentLevelIndex >= LEVELS.length - 1);
  showOverlay(els.results);
}

function updateGame(dt) {
  if (mode !== "playing" || !gameState) return;
  const state = gameState;
  const { level, player, enemies, boss, yowls, bossProjectiles, particles, popups, camera } = state;

  state.elapsed += dt;
  state.stageTimer += dt;
  player.animTime += dt;
  if (player.pounceTimer > 0) player.pounceTimer = Math.max(0, player.pounceTimer - dt);

  const input = inputManager.poll();
  state.input = input;

  if (input.pausePressed) {
    mode = "paused";
    loop.setPaused(true);
    showOverlay(els.pause);
    return;
  }

  // Update moving/collapsing/disappearing platforms
  updatePlatformStates(level.platforms, dt, state.elapsed);

  // Step player physics
  stepPlayerPhysics(player, input, level, dt, {
    onJump: (isDouble) => {
      audio.sfx.jump(isDouble);
      spawnParticles(particles, player.x + player.w * 0.5, player.y + player.h, "#e2e8f0", 5, 90);
    },
    onDash: () => {
      audio.sfx.dash();
      inputManager.vibrate(15);
      spawnParticles(particles, player.x + player.w * 0.5, player.y + player.h * 0.5, "#45e0d0", 10, 180);
    },
  });

  // Yowl-Wave attack
  if (input.yowlPressed && player.yowlCooldown <= 0) {
    player.yowlCooldown = 0.34;
    player.pounceTimer = 0.22;
    yowls.push({
      x: player.x + (player.facing > 0 ? player.w : -28),
      y: player.y + 10,
      w: 28,
      h: 28,
      vx: player.facing * 520,
      life: 0.65,
    });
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
          spawnParticles(particles, e.x + e.w * 0.5, e.y + e.h * 0.5, "#45e0d0", 10, 150);
          spawnFloatingText(popups, e.x + e.w * 0.5, e.y, "+150");
          audio.sfx.stomp();
        }
        break;
      }
    }

    if (!remove && boss && boss.active && !boss.defeated && aabbOverlap(yw, boss)) {
      boss.hp -= 1;
      boss.hurtTimer = 0.18;
      remove = true;
      state.score += 100;
      spawnParticles(particles, yw.x, yw.y, "#45e0d0", 8, 140);
      audio.sfx.stomp();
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

  // Update Enemies & Player Stomp / Contact
  updateEnemies(enemies, level, dt, state.elapsed);
  for (const e of enemies) {
    if (!e.alive) continue;
    if (aabbOverlap(player, e)) {
      const stomp = player.vy > 0 && player.prevY + player.h <= e.y + 18;
      if (stomp) {
        e.alive = false;
        player.vy = PHYSICS.BOUNCE_VEL;
        player.airJumpsLeft = player.abilities.doubleJump ? 1 : 0;
        player.stompCombo += 1;
        const pts = 100 * Math.min(4, player.stompCombo);
        state.score += pts;
        spawnParticles(particles, e.x + e.w * 0.5, e.y + e.h * 0.5, "#ffe047", 10, 160);
        spawnFloatingText(popups, e.x + e.w * 0.5, e.y, `+${pts}`);
        audio.sfx.stomp();
        inputManager.vibrate(14);
      } else {
        damagePlayer(1);
      }
    }
  }
  if (player.onGround) player.stompCombo = 0;

  // Boss activation & updates
  if (boss && !boss.defeated) {
    if (!boss.active && player.x >= boss.triggerX) {
      boss.active = true;
      audio.setBgmTheme("boss");
      audio.sfx.bossPhase();
    }
    if (boss.active) {
      updateBoss(boss, player, bossProjectiles, dt, state.elapsed, {
        onPhaseChange: () => {
          audio.sfx.bossPhase();
          triggerShake(camera, 7, 0.25, save.settings.reducedMotion);
        },
      });

      if (aabbOverlap(player, boss)) {
        const stomp = player.vy > 0 && player.prevY + player.h <= boss.y + 34;
        if (stomp) {
          player.vy = PHYSICS.BOUNCE_VEL;
          boss.hp -= boss.state === "stunned" ? 2 : 1;
          boss.hurtTimer = 0.2;
          state.score += 200;
          spawnFloatingText(popups, boss.x + boss.w * 0.5, boss.y, "+200");
          audio.sfx.stomp();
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

  // Hazards
  for (const h of level.hazards || []) {
    if (h.kind === "falling_rock") {
      if (!h.triggered && Math.abs(player.x - h.x) < 90 && player.y > h.y) {
        h.triggered = true;
      }
      if (h.triggered) {
        h.vy = (h.vy || 0) + 900 * dt;
        h.y += h.vy * dt;
        if (h.y > level.height + 80) {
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

  // Pit fall
  if (player.y > level.height + 60) {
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
        spawnFloatingText(popups, c.x, c.y, "+50", "#ffe047");
        audio.sfx.coin();
      } else if (c.kind === "heart") {
        player.hp = Math.min(player.maxHp, player.hp + 1);
        spawnFloatingText(popups, c.x, c.y, "+1 HP", "#ff4d6d");
        audio.sfx.powerup();
      } else if (c.kind === "zoomies") {
        player.zoomiesTimer = 7.0;
        spawnFloatingText(popups, c.x, c.y, "ZOOMIES!", "#ffe047");
        audio.sfx.powerup();
      } else if (c.kind === "shield") {
        player.shieldTimer = 10.0;
        spawnFloatingText(popups, c.x, c.y, "SHIELD!", "#45e0d0");
        audio.sfx.powerup();
      } else if (c.kind === "relic") {
        if (c.ability === "airDash") {
          player.abilities.airDash = true;
          save.progress.abilities.airDash = true;
          spawnFloatingText(popups, c.x, c.y, "AIR DASH UNLOCKED!", "#f15bb5");
        } else if (c.ability === "doubleJump") {
          player.abilities.doubleJump = true;
          player.airJumpsLeft = 1;
          save.progress.abilities.doubleJump = true;
          spawnFloatingText(popups, c.x, c.y, "DOUBLE JUMP UNLOCKED!", "#f15bb5");
        }
        writeSave(save);
        audio.sfx.powerup();
      }
      spawnParticles(particles, c.x + 16, c.y + 16, "#ffe047", 8, 120);
    }
  }

  // Checkpoints
  for (const cp of level.checkpoints || []) {
    if (!cp.activated && aabbOverlap(player, cp)) {
      cp.activated = true;
      state.respawn = { x: cp.x, y: cp.y - 20 };
      spawnFloatingText(popups, cp.x + 24, cp.y, "CHECKPOINT!", "#45e0d0");
      audio.sfx.checkpoint();
    }
  }

  // Goal Shrine (for non-boss levels)
  if (!level.boss && level.goal && aabbOverlap(player, level.goal)) {
    completeStage();
    return;
  }

  // Particles & Popups
  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 320 * dt;
    pt.life -= dt;
    if (pt.life <= 0) particles.splice(i, 1);
  }
  for (let i = popups.length - 1; i >= 0; i--) {
    const pop = popups[i];
    pop.y -= 36 * dt;
    pop.life -= dt;
    if (pop.life <= 0) popups.splice(i, 1);
  }

  updateCamera(camera, player, dt);
  syncHud();
}

function render(alpha) {
  if (!bundle) return;
  if (gameState && mode !== "title") {
    renderGame(ctx, bundle, gameState, alpha);
  } else {
    // Atmospheric animated backdrop on title screen
    const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    grad.addColorStop(0, "#10203a");
    grad.addColorStop(1, "#1e3a5f");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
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
      writeSave(save);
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

function bindUI() {
  els.btnContinue.classList.toggle("hidden", (save.progress.unlockedLevel || 1) <= 1);

  document.getElementById("btn-play").addEventListener("click", () => startLevel(0));
  els.btnContinue.addEventListener("click", () => startLevel((save.progress.unlockedLevel || 1) - 1));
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

  document.getElementById("btn-pause").addEventListener("click", () => {
    if (mode === "playing") {
      mode = "paused";
      loop.setPaused(true);
      showOverlay(els.pause);
    }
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
    showOverlay(els.title);
  });

  els.btnNextLevel.addEventListener("click", () => startLevel(currentLevelIndex + 1));
  document.getElementById("btn-replay-level").addEventListener("click", () => startLevel(currentLevelIndex));
  document.getElementById("btn-results-title").addEventListener("click", () => {
    mode = "title";
    showOverlay(els.title);
  });

  document.getElementById("opt-volume").addEventListener("input", (e) => {
    save.settings.volume = Number(e.target.value) / 100;
    audio.syncVolume();
    writeSave(save);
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
      writeSave(save);
    });
  });
}

async function init() {
  bindUI();
  bundle = await loadAssetBundle("./assets/manifest.json");
  loop.start();
}

init().catch((err) => {
  console.error("Initialization failed:", err);
});
