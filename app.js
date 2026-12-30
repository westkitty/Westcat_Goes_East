import "./src/engine/browser_compat.js";
import { bindFullscreen } from "./src/ui/fullscreen.js";
import { stepRainbow } from "./src/game/rainbow.js";
import { createMeanwhile, drawMeanwhile, MEANWHILE_AFTER, partOf, stepMeanwhile } from "./src/interludes/index.js";
import { picture } from "./src/game/sheets.js";
import { loadLettering } from "./src/game/lettering.js";
import { addPhoto } from "./src/game/album.js";
import { closer, CLOSER, createPhoto, drawFrame, FRAMES, look, nextFrame, stepPhoto } from "./src/game/photo.js";
import { handsFor, padImg, pieces, sayButton, sayFace, setHands, withButtons, buttonImg } from "./src/ui/hands.js";
import { applyLook, beginLine, confirmFace, drawSetup, fitStage, hintLine, howToPlay, moveButtons, paintOutside, placeButtons, slotCards } from "./src/ui/comfort.js";
import { drawCast } from "./src/game/cast.js";
import { createExtras } from "./src/ui/extras.js";
import { drawSheet } from "./src/game/sheets.js";
import { createRoll, drawRoll, stepRoll } from "./src/game/credits_roll.js";
import { stepShop } from "./src/game/toys.js";
import { boop } from "./src/ui/secret_menu.js";
import { onHisNose } from "./src/game/title_life.js";
import { bringForward, finished, medalFor, MOMENTS, nextSticker, onShow, stepMoments, TOYS, watchHim } from "./src/game/rewards.js";
import { createYarn, stepYarn, yarnsIn } from "./src/game/yarn.js";
import { createBed, stepBed } from "./src/game/yarn_bed.js";
import { stepVend } from "./src/game/weaselvends.js";
import { stepWild } from "./src/game/wildlife.js";
import { stepExtras } from "./src/game/extras.js";
import { stepViews } from "./src/game/views.js";
import { startPostcard, stepPostcard } from "./src/game/postcard.js";
import { stepLamps } from "./src/game/day.js";
import { answerYowl } from "./src/game/answers.js";
import { stepStreet } from "./src/game/street_life.js";
import { createAntics, stepAntics, TOUCHES, drawWorn } from "./src/game/antics.js";
import { padLight } from "./src/engine/pad_light.js";
import { keepTime } from "./src/game/sway.js";
import { deed, rememberEvents } from "./src/game/deeds.js";
import { addFx, createEffects, stepEffects } from "./src/game/effects.js";
import { drawBars, hintFor as glance, stepDirector } from "./src/game/director.js";
import { loadAssetBundle, SKINS } from "./src/engine/assets.js";
import { createAudioEngine } from "./src/engine/audio.js";
import { createInputManager } from "./src/engine/input.js";
import { createGameLoop } from "./src/engine/loop.js";
import { aabbOverlap, findLadder, PHYSICS, stepPlayerPhysics } from "./src/engine/physics.js";
import { shotHits, stepBrain, stepGoo } from "./src/game/boss_brains.js";
import { bossBites, hitBoss, stepBossPass, stompWorth } from "./src/game/boss_pass.js";
import { newPicture, paintBetween, remember, softenHelp } from "./src/game/between.js";
import { createCamera, getCameraOffset, overTheEdge, snapCamera, driftIn, easeView, triggerShake, updateCamera, wantedView } from "./src/game/camera.js";
import { closeIris, collectFish, createFeel, feelJump, feelLand, irisDone, openIris, showCard, stepCurtain, stepFeel } from "./src/game/feel.js";
import { bedFor } from "./src/engine/ambience.js";
import { bossTune, MUSIC_TRACKS, SUNRISE_HIT, tuneFor } from "./src/engine/music_loops.js";
import { createGust, drawGust, stepGust } from "./src/game/gust.js";
import { drawTvOff, TV_OFF } from "./src/game/stamp.js";
import { sceneIdFor } from "./src/game/scenery.js";
import { updateCompanions } from "./src/game/companions.js";
import { footY, standX } from "./src/game/placement.js";
import {
  completeCutawayOnce,
  createCutawayState,
  filmTrim,
  EXTRAS_SEARCH_SHORT_CLIPS,
  getActiveCaption,
  readyToTurn,
  renderCutawayFallback,
  skipCutaway,
  stepCutawayState,
  turnCutaway,
} from "./src/game/cutaways.js";
import {
  createPlayer,
  awayFrom,
  touchEnemy,
  spawnFloatingText,
  spawnParticles,
  updateEnemies,
} from "./src/game/entities.js";
import {
  allBayPrincipalsSeen,
  BAY_PRINCIPALS,
  createStingerState,
  renderStinger,
  STRANDED_FINAL_LINE,
  stepStingerState,
  STINGER_VIEWS,
} from "./src/game/epilogue.js";
import {
  attemptFairyRescue,
  stepRescueAnimation,
  updateFairyEncounters,
} from "./src/game/fairies.js";
import {
  buildJournalViewModel,
  createEmptyJournal,
  recordLegComplete,
  recordSectionVisit,
} from "./src/game/journal.js";
import { reactToWorld } from "./src/game/feedback.js";
import { crashAt, startCrash, stepCrash } from "./src/game/owl_crash.js";
import { BAY_FILM, BUSINESS_AFTER, ENTRANCE_FILM, FAMILY_AFTER, LEAVING_FILM, WHALE_FILM } from "./src/game/story_films.js";
import { joined, stepPier, whaleOf } from "./src/game/pier.js";
import { WHALE } from "./src/game/showstoppers.js";
import { createFlight, drawFlight, stepFlight } from "./src/game/flight.js";
import { bayLine, fishIn, fishOf, fishTotal, messMade, notesFor } from "./src/game/left_behind.js";
import { createLimbFlash, drawLimbFlash, stepLimbFlash } from "./src/game/limb_flash.js";
import { putDown, safeFooting, setHome } from "./src/game/soft_fall.js";
import { atGoal, isGoalOpen } from "./src/game/goal.js";
import { placeCast } from "./src/game/placement.js";
import { renderGame, renderPlace } from "./src/game/renderer.js";
import {
  renderSparkCreditsBackdrop,
  SPARK_SEARCH_SHORT_STILLS,
} from "./src/game/spark_layers.js";
import { drawLookoutCard, drawPolaroidCard, stillEventFor, toldBy } from "./src/game/level_stills.js";
import { CURTAIN_NOISE } from "./src/game/curtains.js";
import { createPilot, GIVE_UP, steer } from "./src/game/one_button.js";
import { lightOf } from "./src/engine/films.js";
import { stepHangs } from "./src/game/hang.js";
import { arrive, closeness, drawEntrance, leanIn, metKey, readyForEntrance, startEntrance, stepArrival, heldForWords, stepEntrance } from "./src/game/staging.js";
import { startSetDown, stepSetDown } from "./src/game/set_down.js";
import { ghostAt, loadRecords, newRun, openTrail, settleRun, traceRun, writeRecords } from "./src/game/records.js";
import { createResults, drawResults, stepResults } from "./src/game/results.js";
import { secretHint, SECRETS, secretMissed, secretsFound, stepSecret } from "./src/game/secrets.js";
import { attachStrays, minutesNow, previously, stepStrays } from "./src/game/strays.js";
import { fishLeft, has, keep, keepMedal } from "./src/game/collection.js";
import { boredNoise, COVER_FOR, FILM_FOR, MELT, MENU_AT } from "./src/game/title_life.js";
import { drawJourney, drawTrailMap, stepJourney } from "./src/game/trail_map.js";
import { createPace } from "./src/engine/pace.js";
import { createChecks } from "./src/ui/checks.js";
import { bindMenuSounds } from "./src/ui/menu_feel.js";
import { createPlaytest } from "./src/ui/playtest.js";
import { stepWeather } from "./src/game/weather.js";
import { stepGulls } from "./src/game/gulls.js";
import { whereToLook } from "./src/game/gaze.js";
import { echoOf, musicMood } from "./src/game/score.js";
import { drawPhoto, stepShow, strike } from "./src/game/show.js";
import { yowlMeets } from "./src/game/wonders.js";
import { stepFeather } from "./src/game/feather.js";
import { stepNeighbours } from "./src/game/neighbours.js";
import { attachStory, stepStory, WHY } from "./src/game/story.js";
import { climbByOne, createThrowScene, renderThrowScene, stepThrowScene } from "./src/game/throw_scene.js";
import {
  createTitleState,
  renderTitleScreen,
  startTitleTransition,
  stepTitleState,
  triggerGlassRipple,
} from "./src/game/title.js";
import { assistWind, createWorld, hazardHits, stepWorldAfter, stepWorldBefore } from "./src/game/world.js";
import { abilitiesBefore, cloneLevel, LEVELS, recordContinueTarget, resolveContinueTarget } from "./src/levels/index.js";
import { ACTIONS, bindKey, keyName, keysFor } from "./src/ui/keybinds.js";
import { bindPad, canBindPad, padFace, padFor, PAD_ACTIONS } from "./src/ui/padbinds.js";
import {
  DEFAULT_CAMPAIGN,
  getStorageStatus,
  hasCommittedSave,
  isSkinUnlocked,
  loadSave,
  peekSlots,
  resetCorrupt,
  useSlot,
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
  stageBanner: document.getElementById("stage-banner"),
  saveNotice: document.getElementById("save-notice"),
  companionCue: document.getElementById("companion-cue"),
  touch: document.getElementById("touch-controls"),
  touchUp: document.getElementById("tc-up"),
  touchDash: document.getElementById("tc-dash"),
  touchYowl: document.getElementById("tc-yowl"),
  title: document.getElementById("screen-title"),
  titleHints: document.getElementById("title-device-hints"),
  confirmNew: document.getElementById("screen-confirm-new"),
  extras: document.getElementById("screen-extras"),
  shelf: document.getElementById("screen-shelf"),
  stickerNote: document.getElementById("sticker-note"),
  titleClip: document.getElementById("title-clip"),
  slots: document.getElementById("screen-slots"),
  setup: document.getElementById("screen-setup"),
  buttons: document.getElementById("screen-buttons"),
  photoBar: document.getElementById("photo-bar"),
  savedPaw: document.getElementById("saved-paw"),
  cutaway: document.getElementById("screen-cutaway"),
  cutawayVideo: document.getElementById("cutaway-video"),
  cutawaySpeaker: document.getElementById("cutaway-speaker"),
  cutawayCaption: document.getElementById("cutaway-caption"),
  btnCutawayRetry: document.getElementById("btn-cutaway-retry"),
  btnCutawaySkip: document.getElementById("btn-cutaway-skip"),
  levels: document.getElementById("screen-levels"),
  skins: document.getElementById("screen-skins"),
  options: document.getElementById("screen-options"),
  keys: document.getElementById("screen-keys"),
  checks: document.getElementById("screen-checks"),
  corrupt: document.getElementById("screen-corrupt"),
  tutorial: document.getElementById("screen-tutorial"),
  credits: document.getElementById("screen-credits"),
  dedication: document.getElementById("screen-dedication"),
  signoff: document.getElementById("screen-signoff"),
  signoffVideo: document.getElementById("signoff-video"),
  signoffStill: document.getElementById("signoff-still"),
  creditsNote: document.getElementById("credits-epilogue-note"),
  btnCreditsWaterfront: document.getElementById("btn-credits-waterfront"),
  loading: document.getElementById("screen-loading"),
  loadingTitle: document.getElementById("loading-title"),
  loadingNote: document.getElementById("loading-note"),
  loadingProgress: document.getElementById("loading-progress"),
  btnLoadRetry: document.getElementById("btn-load-retry"),
  pause: document.getElementById("screen-pause"),
  pauseMap: document.getElementById("pause-trail-map"),
  pauseJournal: document.getElementById("pause-journal"),
  levelGrid: document.getElementById("level-grid"),
  skinsGrid: document.getElementById("skins-grid"),
  stamp: document.getElementById("screen-stamp"),
  stampVideo: document.getElementById("stamp-video"),
  stampStill: document.getElementById("stamp-still"),
  btnStamp: document.getElementById("btn-stamp"),
  pressOn: document.getElementById("press-on"),
  pressKey: document.getElementById("press-on-key"),
  pressWord: document.getElementById("press-on-word"),
  songChip: document.getElementById("song-chip"),
  opening: document.getElementById("screen-opening"),
  btnOpening: document.getElementById("btn-opening"),
  openingHint: document.getElementById("opening-hint"),
  btnPlay: document.getElementById("btn-play"),
  btnContinue: document.getElementById("btn-continue"),
  btnNewGame: document.getElementById("btn-new-game"),
};

// A returning device may load an older cached HTML document and the current JS.
// The progress line is additive: create it in that older shell instead of
// throwing while entering the loading screen. Saves and settings are untouched.
if (!els.loadingProgress && els.loadingTitle) {
  const progress = document.createElement("p");
  progress.id = "loading-progress";
  progress.className = "results-summary hidden";
  progress.setAttribute("aria-live", "off");
  progress.textContent = "Connecting and preparing the game…";
  els.loadingTitle.insertAdjacentElement("afterend", progress);
  els.loadingProgress = progress;
}

let save = loadSave();
let bundle = null;
let mode = "stamp"; // "stamp" | "tvoff" | "gust" | "title" | "opening" | "loading" | "throw" | "limbs" | "flight" | "cutaway" | "playing" | "paused" | "stinger" | "results" | "credits"
let titleState = createTitleState();
let cutawayState = null;
let stingerState = null;
let throwScene = null; // the end of Climbing Trees
let flight = null; // the Owl carries him from Tzouhalem to Prevost
let limbFlash = null; // the four coworkers cross the two limbs he left
let skipHeld = 0;
let gust = null; // the Owl clears the ridge
let stamp = null; // the television, and then the television being switched off
let run = null; // this go at this level: time, fish, secret, where he went
let results = null; // the card at the end of it
let records = loadRecords();
let mapOpen = 0; // how long the pause map has been up
const pace = createPace();
let practiceMode = false;
/** The journey as it was before he went off to look at something. Whatever happens out there, this is what comes back. */
let journeyKept = null;
function startPractice() {
  if (!practiceMode) journeyKept = structuredClone(save.progress);
  practiceMode = true;
}
function endPractice() {
  // His collection is the one thing a visit may add to.
  if (practiceMode && journeyKept) save.progress = { ...journeyKept, collection: save.progress.collection };
  journeyKept = null;
  practiceMode = false;
}
let visit = null; // somewhere he went from Extras, and which page to put him back on
let journey = null; // the wait between places: from, to, how long so far
let photo = null; // looking through the camera
let roll = null; // everybody he met, going past
let meanwhile = null; // one of the three parts where somebody else is played
let currentLevelIndex = 0;
let currentSectionIndex = 0;
let bannerTimeout = 0;
let gameState = null;
let lastModalReturnFocusId = "btn-play";
let skipFreshInputGuard = false;
let searchShortQueue = null;
let openingDone = null; // what follows the black card

const inPlay = () => mode === "playing" || mode === "interlude";
const audio = createAudioEngine(() => save.settings);
const inputManager = createInputManager({
  getSettings: () => (mode === "interlude" ? { ...save.settings, autoRun: false } : save.settings), // nobody runs off by himself in the middle of a puzzle
  onAnyInput: () => {
    audio.unlock();
    stopTitleClip();
    titleState.poked = true;
    if (mode === "title") titleState.t0 = titleState.t;
    updateTitleDeviceHints();
  },
  onPadLost: () => {
    if (inPlay()) openPauseMenu();
  },
  onInputModeChange: (how) => {
    document.body.classList.toggle("by-pad", how === "gamepad");
    syncTouchControlsVisibility();
    updateTitleDeviceHints();
  },
});

const playtest = createPlaytest(() => Boolean(save.settings.playtest));
const checks = createChecks({ audio, input: inputManager, playtest, pace });
const menuFeel = bindMenuSounds(audio.sfx);

inputManager.bindTouchButton(document.getElementById("tc-left"), "left");
inputManager.bindTouchButton(document.getElementById("tc-right"), "right");
inputManager.bindTouchButton(document.getElementById("tc-down"), "down");
inputManager.bindTouchButton(document.getElementById("tc-up"), "up");
inputManager.bindTouchButton(document.getElementById("tc-jump"), "jump");
inputManager.bindTouchButton(document.getElementById("tc-yowl"), "yowl");
inputManager.bindTouchButton(document.getElementById("tc-dash"), "dash");
inputManager.bindTouchButton(document.getElementById("tc-run"), "run");

function updateTitleDeviceHints() {
  if (els.openingHint) els.openingHint.textContent = beginLine();
  if (els.titleHints) els.titleHints.innerHTML = hintLine();
}
/** Whatever he picks up, every button picture on the screen changes to match. */
let handsShown = false;
function syncHands() {
  if (!setHands(handsFor(inputManager.getInputMode(), inputManager.isPlayStation()), save.settings.keybinds, save.settings.padbinds) && handsShown) return;
  handsShown = true;
  updateTitleDeviceHints();
  pressShown = "";
  if (bannerSaid) els.stageBanner.innerHTML = withButtons(bannerSaid);
  document.getElementById("how-to-play").innerHTML = howToPlay(save.settings.keybinds, save.settings.padbinds);
  if (photo) labelPhoto();
}

function syncTouchControlsVisibility() {
  document.body.classList.toggle("in-meanwhile", mode === "interlude");
  if (!inPlay() && mode !== "throw") {
    els.touch.classList.add("hidden");
    return;
  }
  const want = save.settings.touchControls;
  const showTouch = want === "always" || (want !== "off" && inputManager.getInputMode() === "touch" && !inputManager.isPadConnected());
  els.touch.classList.toggle("hidden", !showTouch);
}

function resizeCanvas() {
  fitStage(save.settings);
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  syncTouchControlsVisibility();
}
let resizeFrame = 0;
function queueViewportFit() {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(() => {
    resizeFrame = 0;
    resizeCanvas();
  });
}
window.addEventListener("resize", queueViewportFit);
window.visualViewport?.addEventListener("resize", queueViewportFit);
resizeCanvas();

function showOverlay(targetEl) {
  const menus = [
    els.title,
    els.confirmNew,
    els.extras,
    els.shelf,
    els.slots,
    els.setup,
    els.buttons,
    els.stamp,
    els.opening,
    els.cutaway,
    els.levels,
    els.skins,
    els.options,
    els.keys,
    els.checks,
    els.corrupt,
    els.tutorial,
    els.credits,
    els.dedication,
    els.signoff,
    els.loading,
    els.pause,
  ];
  const from = menus.find((el) => el && !el.classList.contains("hidden"));
  if (from !== targetEl) menuFeel.turned(from, targetEl);
  for (const el of menus) if (el && el !== targetEl) el.classList.add("hidden");
  if (targetEl) targetEl.classList.remove("hidden");
}

let saveNoticeTimeout = 0;
function showSaveNotice(msg) {
  if (!els.saveNotice || !msg) return;
  if (saveNoticeTimeout) clearTimeout(saveNoticeTimeout);
  els.saveNotice.textContent = msg;
  els.saveNotice.classList.remove("hidden");
  els.saveNotice.classList.remove("is-good");
  saveNoticeTimeout = window.setTimeout(() => {
    els.saveNotice.classList.add("hidden");
  }, 5500);
}

function persistSave() {
  if (practiceMode) return { ok: true, reason: "practice_isolated", message: "" };
  if (save.progress?.campaign?.left) save.progress.campaign.left["last:visit"] = minutesNow();
  if (save.progress?.collection) bringForward(save);
  const res = writeSave(save, { practiceMode });
  if (!res.ok && res.message) {
    showSaveNotice(res.message);
  }
  else if (res.ok) showSavedPaw();
  return res;
}
/** One small paw, for a second, so he knows it is safe to stop. */
let pawAt = -9e9;
function showSavedPaw() {
  const now = performance.now();
  if (!inPlay() || now - pawAt < 6000 || !els.savedPaw || !bundle) return;
  pawAt = now;
  const g = els.savedPaw.getContext("2d");
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, 32, 32);
  drawSheet(g, "ss_ui_pieces", 3, 16, 31, { scale: 0.62 });
  els.savedPaw.classList.remove("hidden");
  setTimeout(() => els.savedPaw.classList.add("hidden"), 1500);
}

/** Who is talking: [sheet, first picture, which faces it has for talking, asking and shouting] */
const FAMILY_MOODS = [1, 3, 2];
const FACES = { dexter: ["ss_family_faces", 0, FAMILY_MOODS], ember: ["ss_family_faces", 6, FAMILY_MOODS], timbit: ["ss_family_faces", 12, FAMILY_MOODS], fairy: ["ss_family_faces", 18, FAMILY_MOODS], smudge: ["ss_smudge_faces", 0, [0, 1, 13]] };
const moodOf = (line = "", [talk, ask, loud]) => (/!/.test(line) ? loud : /\?/.test(line) ? ask : talk);

/** Words arrive and leave. They are never just there, or just gone. */
function bringUp(el) {
  clearTimeout(el.going);
  el.classList.remove("hidden", "is-going");
}
function letGo(el) {
  if (el.classList.contains("hidden") || el.classList.contains("is-going")) return;
  if (save.settings.reducedMotion) return void el.classList.add("hidden");
  el.classList.add("is-going");
  el.going = window.setTimeout(() => {
    el.classList.add("hidden");
    el.classList.remove("is-going");
  }, 170);
}

/** Words along the top are one long thin line. A long one goes a little smaller; only then does it take a second. */
function oneLine(el) {
  el.style.fontSize = "";
  el.classList.remove("wraps");
  if (!el.clientWidth || el.scrollWidth <= el.clientWidth + 1) return;
  const size = parseFloat(getComputedStyle(el).fontSize);
  const room = Math.floor(((size * el.clientWidth) / el.scrollWidth) * 0.98 * 10) / 10;
  const least = Math.max(14, size * 0.7);
  el.style.fontSize = `${Math.max(room, least)}px`;
  if (el.scrollWidth > el.clientWidth + 1) {
    el.style.fontSize = `${Math.max(14, size * 0.85)}px`;
    el.classList.add("wraps");
  }
}
window.addEventListener("resize", () => [els.companionCue, els.stageBanner].forEach((el) => el && !el.classList.contains("hidden") && oneLine(el)));

function showCompanionCue(cue) {
  if (!els.companionCue) return;
  if (!cue) {
    letGo(els.companionCue);
    audio.quiet();
    return;
  }
  const visual = cue.audioCueText ? `<span class="cue-visual">[Cue: ${cue.audioCueText}]</span>` : "";
  const iconKey = cue.who === "timbit"
    ? "spark_timbit_pink_icon"
    : cue.who === "smudge"
    ? "spark_smudge_hud_icon"
    : cue.who === "memo"
    ? "spark_office_agenda"
    : null;
  const iconPath = iconKey && bundle?.manifest?.assets?.[iconKey]?.path;
  const face = FACES[cue.who === "smudge" && !/^Smudge/.test(cue.speaker) ? "" : cue.who] || (/^Fairy/.test(cue.speaker) ? FACES.fairy : null);
  const portraitHtml = face ? `<canvas class="cue-portrait cue-face" width="74" height="60" aria-hidden="true"></canvas>` : iconPath ? `<img src="./${iconPath}" alt="" class="cue-portrait" aria-hidden="true">` : "";
  els.companionCue.innerHTML = `${portraitHtml}<span class="cue-speaker">${cue.speaker}:</span>${pieces(cue.line).length > 1 ? withButtons(cue.line) : cue.line}${visual}`;
  const small = face && els.companionCue.querySelector("canvas")?.getContext("2d");
  if (small) drawSheet(small, face[0], face[1] + moodOf(cue.line, face[2]), 37, 59, {});
  bringUp(els.companionCue);
  oneLine(els.companionCue);
  if (cue.who === "secret") audio.quiet();
  else if (cue.who !== "memo") audio.say(cue.who === "bay" || cue.who === "local" || (cue.who === "smudge" && !/^Smudge/.test(cue.speaker)) ? "somebody" : cue.who, cue.line);
  else audio.sfx.paper();
}

let bannerSaid = "";
function showStageBanner(text, seconds = 2.2) {
  if (bannerTimeout) clearTimeout(bannerTimeout);
  bannerSaid = text;
  els.stageBanner.innerHTML = withButtons(text);
  bringUp(els.stageBanner);
  oneLine(els.stageBanner);
  bannerTimeout = window.setTimeout(() => {
    letGo(els.stageBanner);
    bannerSaid = "";
  }, seconds * 1000);
}

/** How far down the picture the words already up there reach, so nothing is written over them. */
function wordsEnd() {
  // On a phone the hearts and the pause button are bigger beside the picture, and would sit on the words.
  const up = [els.hud, els.stageBanner, els.companionCue, els.saveNotice, els.songChip].filter((el) => el && !el.classList.contains("hidden"));
  if (!up.length) return 0;
  const frame = canvas.getBoundingClientRect();
  return Math.max(...up.map((el) => ((el.getBoundingClientRect().bottom - frame.top) / frame.height) * 360));
}

/** Hints belong to the room they were said in. */
function hideStageBanner() {
  if (bannerTimeout) clearTimeout(bannerTimeout);
  letGo(els.stageBanner);
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = String(s % 60).padStart(2, "0");
  return `${m}:${rem}`;
}

function syncCaptionStyling() {
  applyLook(save.settings);
  document.body.classList.toggle("calm", Boolean(save.settings.reducedMotion));
  document.body.classList.toggle("plain", Boolean(save.settings.highContrast));
  if (!els.cutaway) return;
  els.cutaway.classList.remove("caption-small", "caption-medium", "caption-large", "caption-no-bg");
  els.cutaway.classList.add(`caption-${save.settings.captionSize || "medium"}`);
  if (save.settings.captionBg === false) {
    els.cutaway.classList.add("caption-no-bg");
  }
}

function syncHealthMeter(element, hp, maxHp) {
  const max = String(maxHp);
  const value = String(Math.max(0, Math.min(maxHp, hp)));
  const maxChanged = element.getAttribute("aria-valuemax") !== max;
  const valueChanged = element.getAttribute("aria-valuenow") !== value;
  if (maxChanged) element.setAttribute("aria-valuemax", max);
  if (valueChanged) element.setAttribute("aria-valuenow", value);
  return maxChanged || valueChanged;
}

/** Writes only what has changed. The browser lays a line out again every time it is told it, even the same thing twice. */
function sayOnce(el, text) {
  if (el.said === text) return;
  el.said = text;
  el.textContent = text;
}
function syncHud() {
  if (!gameState) return;
  const { player, level, score, coins, stageTimer } = gameState;
  // Nothing in the Bay can hurt him, so nothing there counts.
  els.hearts.classList.toggle("hidden", Boolean(level.isEpilogue));
  if (syncHealthMeter(els.hearts, player.hp, player.maxHp)) {
    const had = els.hearts.hadHp ?? player.hp;
    els.hearts.hadHp = player.hp;
    const news = (i) => (i >= player.hp && i < had ? " is-lost" : i < player.hp && i >= had ? " is-back" : player.hp === 1 && i === 0 ? " is-last" : "");
    els.hearts.innerHTML = Array.from(
      { length: player.maxHp },
      (_, i) => `<span class="px-icon px-heart${i < player.hp ? "" : " empty"}${news(i)}" aria-hidden="true"></span>`
    ).join("");
  }
  const bankedFairies = save.progress.fairies?.banked || 0;
  sayOnce(els.lives, `Fairies ×${bankedFairies}`);
  // No need to say it twice when the place and the part of it share a name.
  sayOnce(els.level, !level.sectionName || level.name.includes(level.sectionName) ? level.name : level.sectionName.includes(level.name) ? level.sectionName : `${level.name} · ${level.sectionName}`);
  els.hud?.classList?.toggle("is-quiet", (gameState.view || 1) > 1.25);
  sayOnce(els.coins, `${coins}`);
  sayOnce(els.score, `${score}`);
  sayOnce(els.timer, formatTime(stageTimer));

  const buffHtml = [];
  if (player.abilities.airDash) {
    buffHtml.push(`<span class="hud-buff">${player.dashCooldown > 0 ? "DASH…" : "DASH"}</span>`);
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
    buffHtml.push(`<span class="hud-buff">VISITING</span>`);
  }
  const buffs = buffHtml.join("");
  if (els.buffs.said === buffs) return;
  els.buffs.said = buffs;
  els.buffs.innerHTML = buffs;
}

function refreshTitleMenu() {
  if (titleState) titleState.have = null;
  const target = resolveContinueTarget(save.progress);
  const valid = hasCommittedSave(save) || Boolean(save.progress.campaign?.pendingEventId) ||
    Boolean(target.checkpointId && target.checkpointId !== DEFAULT_CAMPAIGN.checkpointId);
  const reached = LEVELS[valid ? target.levelIndex : 0];
  titleState.place = { n: LEVELS.indexOf(reached) + 1, key: reached.sections[target.sectionIndex || 0]?.key, part: 0.5 };
  paintOutside(0);
  els.btnContinue.classList.toggle("hidden", !valid);
  els.btnNewGame.classList.toggle("hidden", !valid);
  els.btnPlay.classList.toggle("hidden", valid);
  if (valid) {
    const lvl = LEVELS[target.levelIndex];
    els.btnContinue.innerHTML = `Continue <small>${save.progress.campaign.interlude?.now ? "Meanwhile" : plainName(lvl)}</small>`;
    els.btnContinue.focus();
  } else {
    els.btnPlay.focus();
  }
}

const plainName = (level) => level.name.replace(/^\d+\.\s*/, "");
/** "Climbing Trees: 31 of 111 fish" */
function fishNote(index) {
  const lvl = LEVELS[index];
  const n = lvl ? fishIn(save.progress.campaign.left, lvl) : 0;
  return n ? `${plainName(lvl)}: ${n} of ${fishOf(lvl)} fish` : "";
}

/** The gimmick is the only way past a boss. This is the nudge. */
const BOSS_HINTS = {
  otter: "Eggplant Otter · Dodge till he's puffed out. Then find a raft",
  squirrel: "Maple Syrup Squirrel · Stand where you want him to crash",
  owl: ["The Owl · Stand by something breakable. Then don't", "The Owl · Keep going east", "The Owl · Just walk past"],
};
/** Long enough to be read, tried, and read again. */
const BOSS_HINT_STAYS = 14;
const bossHint = (boss) => (boss.kind === "owl" ? BOSS_HINTS.owl[boss.round - 1] : BOSS_HINTS[boss.kind]);

/** Pictures come level by level. If this one's aren't here yet, say so, fetch them, then carry on. */
function whenReady(index, carryOnWith) {
  if (bundle.ready(index + 1)) return true;
  journey = { from: gameState && gameState.level.levelId !== LEVELS[index].levelId ? currentLevelIndex : Math.max(0, index - 1), to: index, t: 0 };
  mode = "loading";
  els.hud.classList.add("hidden");
  els.touch.classList.add("hidden");
  hideStageBanner();
  loop.setPaused(false);
  waitFor(() => bundle.need(index + 1), carryOnWith);
  return false;
}

let startupProgress = null;
function showStartupProgress(progress) {
  if (progress.group !== 1 || bundle) return;
  startupProgress = progress;
  if (mode === "loading" && !journey && els.loadingProgress) {
    els.loadingProgress.textContent = `Loading pictures: ${progress.completed} of ${progress.total}`;
  }
}
async function waitFor(fetchIt, then) {
  const failed = (yes) => {
    els.loading.classList.toggle("is-stuck", yes);
    els.loadingTitle.textContent = yes ? "Couldn't get there" : journey ? `On the way to ${plainName(LEVELS[journey.to])}` : "On the way…";
    els.loadingNote.classList.toggle("hidden", !yes);
    els.loadingProgress?.classList.toggle("hidden", yes || Boolean(journey));
    if (els.loadingProgress && !journey && !yes) {
      els.loadingProgress.textContent = startupProgress ? `Loading pictures: ${startupProgress.completed} of ${startupProgress.total}` : "Connecting and preparing the game…";
    }
    els.btnLoadRetry.classList.toggle("hidden", !yes);
  };
  failed(false);
  showOverlay(els.loading);
  try {
    await fetchIt();
  } catch (err) {
    console.error("Loading failed:", err);
    failed(true);
    els.btnLoadRetry.onclick = () => waitFor(fetchIt, then);
    els.btnLoadRetry.focus();
    return;
  }
  els.loadingProgress?.classList.add("hidden");
  try { then(); } catch (err) {
    console.error("Game transition failed:", err);
    if (journey) { failed(true); return; }
    window.dispatchEvent(new CustomEvent("westcat:boot-error", {detail: err?.name || "Error"}));
  }
}

/** Plain pictures if he asked for them, or if this machine is plainly struggling. */
const wantsLight = () => save.settings.detail === "light" || (save.settings.detail !== "full" && pace.isLight());

function startLevel(index, sectionIdx = 0, carry = null, checkpointId = null) {
  if (!whenReady(Math.max(0, Math.min(LEVELS.length - 1, index)), () => startLevel(index, sectionIdx, carry, checkpointId))) return;
  throwScene = flight = limbFlash = null;
  currentLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  paintOutside(currentLevelIndex + 1);
  const levelMeta = LEVELS[currentLevelIndex];
  currentSectionIndex = Math.max(0, Math.min(levelMeta.sections.length - 1, sectionIdx));
  const sec = cloneLevel(visit?.section || levelMeta.sections[currentSectionIndex]);
  const level = {
    ...sec,
    id: levelMeta.id,
    levelId: levelMeta.levelId,
    name: levelMeta.name,
    parTime: levelMeta.parTime,
    bgm: levelMeta.bgm,
    exitEventId: levelMeta.exitEventId || null,
    exitFlash: Boolean(levelMeta.exitFlash),
    isEpilogue: Boolean(levelMeta.isEpilogue),
    sectionIndex: sec.index,
    sectionName: sec.name,
    sectionRole: sec.role,
    journey: practiceMode ? 1 : save.progress.campaign.journey || 1,
  };
  if (level.boss) level.boss.tricky = Boolean(visit?.tricky || level.journey > 1);

  if (!run || (visit && !carry) || run.levelId !== level.levelId || (sectionIdx === 0 && !carry?.kept)) run = newRun(level.levelId, Boolean(visit?.record) || (sectionIdx === 0 && !checkpointId));
  else if (!carry) run.whole = false;
  results = null;
  hideStageBanner();
  showPress(null);
  placeCast(level);
  attachStory(level);
  attachStrays(level, save.progress.campaign);
  const checkpoint = checkpointId ? level.checkpoints?.find((cp) => cp.id === checkpointId) : null;
  const spawn = checkpoint ? { x: checkpoint.x, y: checkpoint.y } : visit?.at || level.spawn;
  if (checkpoint) checkpoint.activated = true;
  // Nobody should ever stand in front of a gap without the move it was built for.
  const player = createPlayer(spawn, { ...abilitiesBefore(currentLevelIndex, currentSectionIndex, save.progress.abilities), ...(visit?.all && { airDash: true, doubleJump: true }), ...carry?.kept?.abilities });
  for (const i of carry?.kept?.coins || []) if (level.coins[i]) level.coins[i].collected = true;
  for (const i of carry?.kept?.pickups || []) if (level.pickups[i] && level.pickups[i].kind !== "heart") level.pickups[i].collected = true;
  for (const i of carry?.kept?.met || []) if (level.companions[i]) level.companions[i].triggered = true;
  if (carry?.kept?.revealed && level.resonator) {
    level.resonator.activated = true;
    for (const p of level.platforms) if (p.requiresReveal) p.revealed = true;
  }
  player.hp = carry ? Math.min(player.maxHp, carry.hp) : player.maxHp;

  gameState = {
    level,
    player,
    respawn: { ...spawn },
    respawnId: checkpoint?.id ?? null,
    world: createWorld(level),
    bounces: new Map(),
    bossSettled: false,
    bossRewarded: Boolean(carry?.kept?.bossRewarded),
    camera: createCamera(VIEW_W, VIEW_H, level.width, level.height),
    enemies: (level.enemies || []).map((e) => ({ ...e, alive: true, hurtTimer: 0 })),
    boss: level.boss ? { ...level.boss } : null,
    yowls: [],
    bossProjectiles: [],
    bossLances: [],
    bossClouds: [],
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
    revealed: Boolean(carry?.kept?.revealed),
    companionFlags: {},
    companionCueTimer: 0,
    lastSafePos: { ...spawn },
    rescueAnim: null,
    fairyNoticeTimer: 0,
    scriptedTransition: false,
    pendingAdvanceTimer: 0,
    pendingAdvanceAction: null,
    wordsEnd,
    saveRef: save,
    persistSaveFn: persistSave,
    settings: save.settings,
    feel: createFeel(level, { reducedMotion: Boolean(save.settings.reducedMotion) }),
    leaving: false,
    lowQuality: wantsLight(),
    effects: createEffects(),
    practice: practiceMode,
    ghost: save.settings.pastRun && !level.isEpilogue ? openTrail(records[level.levelId]?.ghost?.[level.key]) : null,
  };
  const { left } = save.progress.campaign;
  const hatNow = run.hat !== undefined ? run.hat : Number.isFinite(left.hat) && left.hat >= 0 ? left.hat : null;
  gameState.antics = createAntics(level, {
    hat: hatNow, duck: Boolean(run.duck), first: currentSectionIndex === 0 && !checkpointId && !carry?.kept,
    found: Object.keys(left).filter((k) => k.startsWith("hat:")).map((k) => Number(k.slice(4))),
  });
  gameState.feel.mood.waits = TOUCHES[save.settings.skin]?.waits || 0;
  gameState.onHat = (i, fresh) => {
    run.hat = i;
    if (practiceMode || i === null) return;
    save.progress.campaign.left[`hat:${i}`] = "yes";
    save.progress.campaign.left.hat = i;
    if (fresh) persistSave();
  };
  gameState.onDuck = () => {
    if (!run.duck) deed(gameState, "duckling");
    run.duck = true;
  };
  gameState.yarn = createYarn(level, left[`yarn:${level.levelId}`] === "yes", carry?.kept && { was: carry.kept.yarn, lantern: spawn });
  gameState.onYarn = () => {
    if (practiceMode) return;
    save.progress.campaign.left[`yarn:${level.levelId}`] = "yes";
    persistSave();
    return yarnsIn(save.progress.campaign.left);
  };
  gameState.bed = createBed(level, yarnsIn(left));
  if (run.trouble?.at !== `${level.key}:${gameState.respawnId}`) run.trouble = { at: `${level.key}:${gameState.respawnId}`, n: 0 };
  if (!carry?.kept) playtest.note("start", level.key);
  gameState.world.footing = { ...spawn, home: { ...spawn } };
  (save.settings.reducedMotion ? snapCamera : driftIn)(gameState.camera, player);

  showCompanionCue(null);
  if (!practiceMode) {
    save.progress.journal = recordSectionVisit(
      save.progress.journal,
      level.id,
      level.sectionIndex,
      level.sectionName
    );
    recordContinueTarget(save.progress, currentLevelIndex, currentSectionIndex, checkpoint?.id ?? null);
    save.progress.campaign.finaleRound = level.finaleRound || save.progress.campaign.finaleRound;
    persistSave();
  }

  mode = "playing";
  showOverlay(null);
  els.hud.classList.remove("hidden");
  syncTouchControlsVisibility();

  // The climb has its own tune until the Owl first comes down. After that it is the Owl's.
  gameState.owlTune = level.owlZones && level.finaleRound === 1 ? Math.min(...level.owlZones.map((z) => z.from)) - 40 : null;
  if (level.boss && level.boss.active && !level.quiet && !(player.x < gameState.owlTune)) {
    playSong(bossTune(level), { saveOffset: false });
  } else {
    playSong(tuneFor(level), { resumeOffset: true });
  }
  audio.setBed(bedFor(sceneIdFor(level)));
  rememberTunes(level);
  gameState.hushFor = (seconds) => audio.hush(seconds);
  audio.setRoom(echoOf(level, gameState.feel.scene));
  audio.setRain(0);
  arrive(gameState, currentSectionIndex === 0 && !carry?.kept);

  loop.setPaused(false);
  syncHud();
  if (carry?.kept) {
    showStageBanner("Back to the last lantern");
  } else if (currentSectionIndex === 0 && !checkpointId) {
    if (!practiceMode) startPostcard(gameState);
    if (gameState.postcard) {
      gameState.feel.iris.t = 1;
      els.hud.classList.add("hidden");
    }
    showCard(gameState.feel, level.id, plainName(level), level.sectionName, practiceMode ? "" : fishNote(currentLevelIndex - 1), WHY[level.levelId]);
  } else if (level.boss) {
    showStageBanner(level.quiet ? bossHint(level.boss) : level.sectionName, level.quiet ? 4.5 : 1.6); // the hint comes after he has been introduced
  } else {
    showStageBanner(level.sectionName);
  }
  if (!carry?.kept) filmOnTheWayIn(level);
  if (level.key === "owl3" && !carry?.kept && !checkpointId) {
    startSetDown(gameState);
    hideStageBanner();
  }
}

/**
 * Some places open with a film: before he can move, and once each journey. It is only ticked off
 * when it is over, so leaving halfway through and coming back shows it again, and a lantern never does.
 */
function filmOnTheWayIn(level) {
  if (visit || practiceMode) return;
  if (level.isEpilogue) {
    if (save.progress.campaign.completedEventIds.includes(BAY_FILM)) return;
    playCutaway(BAY_FILM, { onComplete: backToPlay(gameState) });
    return;
  }
  const film = !level.quiet && ENTRANCE_FILM[level.boss?.kind];
  const key = `intro:${level.boss?.kind}`;
  if (!film || save.settings.reducedMotion || save.progress.campaign.left[key]) return;
  const resume = backToPlay(gameState);
  playFilm(film, () => {
    save.progress.campaign.left[key] = "yes";
    persistSave();
    resume();
  });
}

let songNow = null;
let songChipTimeout = 0;
/** Starts a tune, and says what it is called the first time it comes round. */
function playSong(id, options) {
  audio.setBgmTheme(id, options);
  const { title } = MUSIC_TRACKS[id] || {};
  if (!title || title === songNow || save.settings.muted) return;
  songNow = title;
  clearTimeout(songChipTimeout);
  els.songChip.textContent = `♪ ${title}`;
  // After the name of the place, so the two are never read at once.
  els.songChip.classList.add("hidden");
  songChipTimeout = setTimeout(() => {
    if (!inPlay()) return;
    els.songChip.classList.remove("hidden");
    songChipTimeout = setTimeout(() => els.songChip.classList.add("hidden"), 3600);
  }, 2600);
}

/** The tune for whatever comes next is ready before he gets there. */
function rememberTunes(level) {
  const { sections } = LEVELS[currentLevelIndex];
  const soon = [tuneFor(level), sections[currentSectionIndex + 1] && tuneFor({ ...sections[currentSectionIndex + 1], bgm: level.bgm })];
  if (level.boss) soon.push(bossTune(level));
  else if (sections[currentSectionIndex + 1]?.boss) soon.push(bossTune(sections[currentSectionIndex + 1]));
  if (currentSectionIndex >= sections.length - 2) soon.push(LEVELS[currentLevelIndex + 1]?.bgm);
  audio.preload?.(soon.filter(Boolean));
}

let skipSeen = false;
/** One of the short films, and then on. Where films don't play, the story goes straight on. */
function playFilm(id, then) {
  if (!id || save.settings.reducedMotion || visit) return then();
  playCutaway(id, { onComplete: then });
}
/** A film in the middle of a place: he is standing where he was when it is over. */
const filmHere = (id) => playFilm(id, backToPlay(gameState));
const backToPlay = (state) => () => {
  if (gameState !== state || !state) return;
  mode = "playing";
  showOverlay(null);
  if (!state.postcard) els.hud.classList.remove("hidden");
  syncTouchControlsVisibility();
};

function playCutaway(eventId, { practiceOnly = false, onComplete = null } = {}) {
  const cs = createCutawayState(eventId, {
    reducedMotion: Boolean(save.settings.reducedMotion),
    practiceOnly: Boolean(practiceOnly || practiceMode),
    onComplete,
  });
  // Passing pictures are never written down, or Continue would come back to one.
  if (cs?.def.passing) {
    cs.practiceOnly = true;
    cs.def = toldBy(cs.def, save.progress?.campaign?.left);
  }
  if (!cs) {
    if (typeof onComplete === "function") onComplete({ skipped: false, eventId });
    return;
  }

  if (!cs.practiceOnly && save.progress?.campaign) {
    save.progress.campaign.pendingEventId = eventId;
    persistSave();
  }

  cs.seen = cs.def.passing || has(save, "scenes", `film_${eventId}`);
  if (skipSeen && has(save, "scenes", `film_${eventId}`)) {
    cs.skipped = true;
    completeCutawayOnce(cs, save, persistSave);
    return;
  }
  cutawayState = cs;
  mode = "cutaway";
  hideStageBanner();
  loop.setPaused(false);
  els.hud.classList.add("hidden");
  els.touch.classList.add("hidden");
  showCompanionCue(null);
  syncCaptionStyling();
  showOverlay(els.cutaway);
  els.btnCutawayRetry?.classList.add("hidden");
  beginScene();

  if (cs.def.music === "silence") {
    audio.setBgmTheme("silence", { saveOffset: false });
  } else if (cs.def.music) {
    audio.setBgmTheme(cs.def.music, { saveOffset: false });
  }

  const v = els.cutawayVideo;
  if (!cs.fallbackMode && cs.def.kind === "video" && v) {
    v.src = lightOf(cs.def.src);
    rollFilm(cs, v);
  } else {
    v?.classList.add("hidden");
  }
}

/** Plays the film with its own sound and nothing under it: the music stops dead until the scene is over. */
function rollFilm(cs, v) {
  const heard = cs.def.preserveAudio && !save.settings.muted;
  v.muted = !heard;
  v.volume = Math.max(0, Math.min(1, (save.settings.volume ?? 0.65) * (save.settings.dialogueVolume ?? 1.0) * filmTrim(cs.def.src)));
  v.classList.remove("hidden");
  const fail = () => {
    if (cutawayState !== cs) return;
    if (cs.original || lightOf(cs.def.src) === cs.def.src) return activateCutawayFallback(cs);
    // The small copy wouldn't play. The original might.
    cs.original = true;
    v.src = cs.def.src;
    rollFilm(cs, v);
  };
  v.onerror = fail;
  audio.film(true);
  v.play()?.catch((err) => {
    if (cutawayState !== cs) return;
    if (err?.name !== "NotAllowedError" || v.muted) return fail();
    v.muted = true;
    v.play()?.catch(fail);
  });
}

function activateCutawayFallback(cs) {
  if (!cs) return;
  audio.film(false);
  cs.fallbackMode = true;
  cs.videoFailed = true;
  els.cutawayVideo?.classList.add("hidden");
  els.btnCutawayRetry?.classList.remove("hidden");
}

function finishCutaway() {
  const cs = cutawayState;
  if (!cs || cs.completedOnce) return;
  cutawayState = null;
  showPress(null);
  const v = els.cutawayVideo;
  audio.film(false);
  if (v) {
    v.onerror = null;
    v.pause();
    v.removeAttribute("src");
    v.load();
    v.classList.add("hidden");
  }
  inputManager.clearAll();
  // One long press goes past everything he has already watched, and stops at anything he hasn't.
  skipSeen = cs.skipped && cs.seen;
  if ((!cs.def.passing || cs.def.keepsake) && keep(save, "scenes", `film_${cs.eventId}`)) persistSave();
  completeCutawayOnce(cs, save, persistSave);
  skipSeen = false;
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

/** The title's own tune, and none of the last place's weather. */
function titleMusic() {
  audio.setBed(null);
  audio.setBgmTheme("title");
  audio.setRain(0);
}

/** Black, one sentence, and it waits to be clicked past. The film follows. */
function showOpeningCard(then) {
  mode = "opening";
  openingDone = then;
  skipFreshInputGuard = true;
  audio.setBgmTheme("silence", { saveOffset: false });
  audio.setBed("office");
  els.opening.classList.toggle("calm", Boolean(save.settings.reducedMotion));
  updateTitleDeviceHints();
  showOverlay(els.opening);
  els.btnOpening.focus({ preventScroll: true });
}

function leaveOpeningCard() {
  const then = openingDone;
  if (mode !== "opening" || !then) return;
  openingDone = null;
  audio.setBed(null);
  inputManager.clearAll();
  then();
}

/** Nothing saved is touched until the card has been clicked past. */
const beginAgain = (journey = 1) => {
  audio.unlock();
  // Four questions, once, before the first journey anybody starts here.
  if (!save.settings.setUp && !hasCommittedSave(save)) return openSetup(() => beginAgain(journey));
  if (mode === "title") els.confirmNew.classList.add("hidden"); // so that he can be seen going
  startTitleTransition(titleState, Boolean(save.settings.reducedMotion), () => showOpeningCard(() => startNewCampaignRun(journey)));
};

function startNewCampaignRun(journey = 1) {
  endPractice();
  visit = null;
  bringForward(save);
  save.progress.unlockedLevel = 1;
  save.progress.bossDefeated = false;
  save.progress.journal = createEmptyJournal();
  save.progress.campaign = { ...structuredClone(DEFAULT_CAMPAIGN), journey };
  save.progress.abilities = { airDash: journey > 1, doubleJump: journey > 1 };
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
  audio.sfx?.swell?.();
  level.swellT = 0;
  triggerShake(camera, 4, 0.35, save.settings.reducedMotion);
  rings.push({
    x: level.resonator.x + 16,
    y: level.resonator.y + level.resonator.h - 24,
    r: 8,
    speed: 260,
    life: 1.4,
    maxLife: 1.4,
    color: "#45e0d0",
  });
  spawnParticles(particles, level.resonator.x + 16, level.resonator.y + level.resonator.h - 24, "#45e0d0", 24, 150);
  spawnFloatingText(popups, level.resonator.x + 16, level.resonator.y + level.resonator.h - 74, "THE FEATHER LIT IT", "#45e0d0");
  showStageBanner("The Owl's feather on his back lit up the Owl's stone. And the stone made a bridge.", 4.5);
}

const TROT = { moveX: 0.55, moveY: 0, crouch: false, jumpPressed: false, jumpHeld: false, dashPressed: false, yowlPressed: false };
const safeNow = () => gameState.leaving || gameState.scriptedTransition || gameState.level.isEpilogue;

/** A finger or the mouse going back and forth over him. Which way it is going now, or 0. */
let hand = null;
function strokeBy(state) {
  if (!hand || performance.now() - hand.at > 180) return 0;
  const { camera, player } = state;
  const z = state.view || 1;
  return Math.abs(hand.x * z - (player.x + 14 - camera.x)) < 60 * z && Math.abs(hand.y * z - (player.y + 4 - camera.y)) < 60 * z ? hand.dir : 0;
}
document.addEventListener("pointermove", (e) => {
  const r = canvas.getBoundingClientRect();
  if (!r.width) return;
  const x = ((e.clientX - r.left) / r.width) * VIEW_W;
  const y = ((e.clientY - r.top) / r.height) * VIEW_H;
  const d = hand ? x - hand.x + (y - hand.y) : 0;
  if (hand && Math.abs(d) < 3) return;
  hand = { x, y, dir: Math.sign(d), at: performance.now() };
});

function hurtFeedback() {
  const { player, camera, particles } = gameState;
  playtest.note("hurt", gameState.level.key, player.x);
  gameState.hitstop = 0.06;
  triggerShake(camera, 5, 0.2, save.settings.reducedMotion);
  inputManager.vibrate(35);
  audio.sfx.hurt();
  spawnParticles(particles, player.x + player.w * 0.5, player.y + player.h * 0.5, "#ff4d6d", 10, 130);
}

/** A shield takes the hit instead. */
function shieldTakesIt() {
  const { player, particles } = gameState;
  if (player.shieldTimer <= 0) return false;
  player.shieldTimer = 0;
  player.invulnTimer = 1;
  spawnParticles(particles, player.x + player.w * 0.5, player.y + player.h * 0.5, "#45e0d0", 12, 130);
  audio.sfx.hurt();
  return true;
}

/** `why` is what did it: a puff, some syrup. He takes each of them differently. */
function damagePlayer(amount = 1, why = null, by = null) {
  const { player } = gameState;
  if (safeNow() || player.invulnTimer > 0 || shieldTakesIt()) return;
  player.hp -= amount;
  player.invulnTimer = save.settings.longSafety ? 2.4 : 1.15;
  gameState.struck = { why, t: 0 };
  player.vy = -220;
  player.vx = awayFrom(player, by) * 120;
  hurtFeedback();
  if (player.hp <= 0) outOfHearts();
}

/** A Fairy if there is one; otherwise the place is put back as it was at the last lantern. */
function outOfHearts() {
  const state = gameState;
  trouble("out of hearts");
  if (attemptFairyRescue(state, save, persistSave, showCompanionCue)) {
    syncHud();
    return;
  }
  backToLantern(state.player.maxHp);
}

/**
 * The same few steps going wrong again and again. After three the wind eases and falls stop
 * costing hearts until the next lantern; after five he can ask to be carried past. Nobody is told off.
 */
const eased = () => save.settings.oneButton || run?.trouble?.n >= 3;
/** One button: he does the walking, and any button at all is the leap. */
/** Whatever he has a finger on. */
function anyPress(pad) {
  const was = fingered;
  fingered = false;
  return Boolean(was || pad.jumpPressed || pad.dashPressed || pad.yowlPressed || pad.confirmPressed);
}
function oneFinger(state, input, dt) {
  const { level, player, world, boss } = state;
  state.pilot ??= createPilot(level);
  const pressed = anyPress(input);
  const did = steer(state.pilot, { level, player, world, boss, shots: state.bossClouds, elapsed: state.elapsed, fell: state.fell }, pressed, dt);
  state.fell = false;
  if (state.pilot.giveUp || run.trouble?.n > GIVE_UP) {
    showStageBanner("He knows a way round that bit.", 3);
    carryPast();
    return null;
  }
  return { ...input, dashDir: 0, yowlPressed: false, ...did };
}
function trouble(what, x = gameState.player.x) {
  const { level } = gameState;
  const at = `${level.key}:${gameState.respawnId}`;
  run.trouble = run.trouble?.at === at ? { at, n: run.trouble.n + 1 } : { at, n: 1 };
  playtest.note(what === "fall" ? "fall" : "hurt", level.key, x, what);
  if (run.trouble.n === 5) showStageBanner("Had enough of this bit? Pause, and be carried past it.", 5);
}

/** To the next lantern, or the next part if there isn't one. His time for the level no longer counts. */
function carryPast() {
  const { level, player, boss } = gameState;
  run.whole = false;
  run.trouble = null;
  playtest.note("carried", level.key, player.x);
  showOverlay(null);
  loop.setPaused(false);
  mode = "playing";
  const at = level.checkpoints.findIndex((c) => c.id === gameState.respawnId);
  const next = level.checkpoints.slice(at + 1).find((c) => !c.activated && c.id);
  if (goneToSee()) visitDone();
  else if (next) backToLantern(player.maxHp, next.id);
  else if (boss && level.finaleRound === 1) startFlight();
  else if (boss && level.finaleRound === 2) startGust();
  else completeSectionOrStage();
}

/** Puts the place back as it was at the last lantern. What he has found stays found. */
function backToLantern(hp, lantern = gameState.respawnId) {
  const state = gameState;
  const taken = (list, key = "collected") => (list || []).flatMap((it, i) => (it[key] ? [i] : []));
  const { level } = state;
  startLevel(currentLevelIndex, currentSectionIndex, {
    score: state.score,
    coins: state.coins,
    hp,
    stageTimer: state.stageTimer,
    kept: { coins: taken(level.coins), pickups: taken(level.pickups), met: taken(level.companions, "triggered"), abilities: { ...state.player.abilities }, revealed: state.revealed, bossRewarded: state.bossRewarded, yarn: state.yarn },
  }, lantern);
}

/** He never goes down. The first hit gets a remark, and the third gets a hint. */
const HIT_LINES = {
  otter: ["The Eggplant Otter", "Rude. I have all day. I have several eggplants."],
  squirrel: ["The Maple Syrup Squirrel", "Is that all? I'm mostly syrup. It doesn't hurt."],
  owl: ["The Crystalline Owl", "You hit me. I'm made of crystal. Carry on."],
};
function bossShrugged(boss) {
  boss.hits = (boss.hits || 0) + 1;
  if (boss.hits <= 3) gameState.score += 200;
  if (boss.hits === 1) {
    const [speaker, line] = HIT_LINES[boss.kind];
    showCompanionCue({ who: "boss", speaker, line });
    gameState.companionCueTimer = 3.6;
  } else if (boss.hits % 3 === 0) showStageBanner(`He won't go down. ${bossHint(boss)}`, 4.5);
}

/** Who, and what he says when he has been got past. */
const PARTING = {
  otter: ["The Eggplant Otter", "Right past me. With my own breath. That was beautiful."],
  squirrel: ["The Maple Syrup Squirrel", "Stuck in my own syrup. Nobody tell my mother."],
  owl: ["The Crystalline Owl", "I WILL have that feather."],
};
/** Got past, which is the only way there is. */
function settleBoss() {
  const { level, boss, player, popups, rings } = gameState;
  if (gameState.bossSettled) return;
  gameState.bossSettled = true;
  gameState.bossProjectiles.length = 0;
  gameState.bossLances.length = 0;
  gameState.bossClouds.length = 0;
  if (!gameState.bossRewarded) {
    gameState.bossRewarded = true;
    gameState.score += 3000;
    player.hp = Math.min(player.maxHp, player.hp + 3);
    // Nothing pops up over the Estuary. The hearts still arrive.
    if (level.finaleRound !== 3) spawnFloatingText(popups, player.x + player.w / 2, player.y - 14, "RIGHT PAST! +3 HEARTS", "#ffd447");
  }
  if (level.finaleRound !== 3) {
    rings.push({ x: player.x + player.w / 2, y: player.y + 15, r: 8, speed: 320, life: 0.6, maxLife: 0.6, color: "#ffd447" });
    // The song gets its last chord, then a breath, and then the ordinary day again.
    audio.sfx.bigHit(level.levelId);
    audio.silence(1.3);
    audio.say(boss.kind === "owl" ? "owl_npc" : boss.kind, "Oh.");
    const [speaker, line] = PARTING[boss.kind === "owl" ? "owl" : boss.kind];
    showCompanionCue({ who: "boss", speaker, line });
    gameState.companionCueTimer = boss.kind === "otter" ? 3 : 4; // there is a deer waiting to speak
  }
  if (gameState.level.finaleRound !== 1) gameState.wayOut = 5;

  if (!practiceMode) {
    const key = `${level.levelId}_${level.sectionIndex}`;
    if (!save.progress.campaign.bossesCleared.includes(key)) save.progress.campaign.bossesCleared.push(key);
    if (level.finaleRound === 1) save.progress.campaign.tzouhalemCamera = { x: 0, y: 0 };
    if (level.finaleRound === 3) {
      save.progress.bossDefeated = true;
      save.progress.unlockedLevel = 7;
    }
    persistSave();
  }

  if (goneToSee()) {
    gameState.scriptedTransition = true;
    gameState.pendingAdvanceTimer = 2.4;
    gameState.pendingAdvanceAction = "visit";
    showStageBanner("Right past. Again.");
    return;
  }
  if (level.finaleRound === 1) {
    gameState.scriptedTransition = true;
    startCrash(gameState);
    return;
  }
  if (level.finaleRound === 2) {
    gameState.scriptedTransition = true;
    gameState.pendingAdvanceTimer = 0.5;
    gameState.pendingAdvanceAction = "gust";
    return;
  }
  if (level.finaleRound === 3) {
    audio.setBgmTheme("silence", { saveOffset: false });
    return;
  }
  audio.setBgmTheme(tuneFor(level), { resumeOffset: true });
  showStageBanner("Right past him. East!");
}

const carryOn = () => ({ score: gameState.score, coins: gameState.coins, hp: gameState.player.hp, stageTimer: gameState.stageTimer });

/** How he leaves a place is how the flight, the coworkers and the Bay will find it. */
function rememberPlace() {
  if (!gameState) return;
  const { level, boss, highTime, lowTime } = gameState;
  run.fish[level.key] = level.coins.filter((c) => c.collected).length;
  playtest.note("left", level.key, null, formatTime(run.clock[level.key] || 0));
  if (practiceMode) return;
  Object.assign(save.progress.campaign.left, notesFor(level, { boss, highTime, lowTime }));
  persistSave();
}

function startFlight() {
  rememberPlace();
  mode = "flight";
  hideStageBanner();
  skipHeld = 0;
  flight = createFlight(save.progress.campaign);
  flight.skin = save.settings.skin;
  els.hud.classList.add("hidden");
  els.touch.classList.add("hidden");
  showCompanionCue(null);
  audio.setBgmTheme("owl_approach", { saveOffset: false });
  audio.sfx.gust();
  beginScene();
}

function startGust() {
  rememberPlace();
  mode = "gust";
  hideStageBanner();
  showCompanionCue(null);
  els.hud.classList.add("hidden");
  els.touch.classList.add("hidden");
  gust = createGust();
  gameState.hideCat = true;
  gameState.lean = gameState.punch = null;
  gameState.popups = [];
  gameState.rings = [];
}

function finishGust() {
  gust = null;
  gameState.hideCat = false;
  const carry = carryOn();
  goMeanwhile("timbit", () => playCutaway("ev_prevost_gust", { onComplete: () => startLevel(currentLevelIndex, 2, carry) }));
}

/* ---------- Meanwhile ---------- */
/** Somebody else, for a few minutes, and then the story again exactly where it was. Once each journey. */
function goMeanwhile(id, then) {
  const { interlude } = save.progress.campaign;
  if (!practiceMode) {
    if (interlude.done.includes(id)) return then();
    if (interlude.now?.id !== id) interlude.now = { id, data: null };
    persistSave();
  }
  const def = partOf(id);
  const go = () => {
    meanwhile = createMeanwhile(id, practiceMode ? null : interlude.now?.data, practiceMode);
    meanwhile.then = then;
    mode = "interlude";
    showOverlay(null);
    hideStageBanner();
    showCompanionCue(null);
    showPress(null);
    inputManager.clearAll();
    loop.setPaused(false);
    els.hud.classList.remove("hidden");
    audio.setRain(0);
    audio.setBed(def.bed);
    playSong(def.tune, { saveOffset: false });
    syncTouchControlsVisibility();
  };
  if (whenReady(def.pictures, go)) go();
}
const meanwhileIO = {
  audio,
  rumble: (name) => inputManager.rumble?.(name),
  say: showCompanionCue,
  ask: showStageBanner,
  /** How many of the twenty-four he has seen, this lot included. */
  count: (got) => {
    for (const g of got) keep(save, "scenes", g);
    // A visit writes nothing down but this: the journey goes in as it was before he set off.
    writeSave(journeyKept ? { ...save, progress: { ...journeyKept, collection: save.progress.collection } } : save);
    return save.progress.collection.scenes.filter((g) => g.startsWith("fault_")).length;
  },
  keep: () => {
    if (meanwhile.practice) return;
    save.progress.campaign.interlude.now = { id: meanwhile.id, data: meanwhile.def.keep(meanwhile.s) };
    persistSave();
  },
};
function updateMeanwhile(dt) {
  const pad = inputManager.poll();
  if (pad.pausePressed) return openPauseMenu();
  if (save.settings.oneButton && meanwhile.id !== "fault") pressOn(anyPress(pad));
  const done = stepMeanwhile(meanwhile, pad, dt * (save.settings.gameSpeed || 1), meanwhileIO);
  showPress(meanwhile.waiting && !meanwhile.over ? "next" : null);
  if (meanwhile?.id === "timbit" && meanwhile.s.events.some((e) => e.type === "ridden")) {
    const mine = meanwhile;
    meanwhileIO.keep();
    playFilm(WHALE_FILM, () => {
      if (meanwhile !== mine) return;
      mode = "interlude";
      showOverlay(null);
      inputManager.clearAll();
      els.hud.classList.remove("hidden");
      syncTouchControlsVisibility();
    });
    return;
  }
  if (done) finishMeanwhile();
}
/** These want more than one button, so in one-button play each press carries the story on to the next bit instead. */
function pressOn(pressed) {
  const m = meanwhile;
  if (m.card > 0 || m.waiting || m.over || m.s.phase !== "play") return;
  if (!m.told) {
    m.told = true;
    m.asked = { walk: 1, act: 1, fly: 1, place: 1, undo: 1, call: 1, hill: 1, dash: 1, hook: 1, chair: 1, face: 1 };
    showStageBanner("This part needs more than one button. Press yours to carry on to the next bit.", 6);
  } else if (pressed && m.t > (m.nextPress || 1)) {
    m.nextPress = m.t + 1.5;
    m.def.past[1](m);
  }
}
function finishMeanwhile() {
  const { id, then, practice } = meanwhile;
  closeMeanwhile();
  if (!practice) {
    const { interlude } = save.progress.campaign;
    interlude.now = null;
    if (!interlude.done.includes(id)) interlude.done.push(id);
    keep(save, "scenes", `meanwhile_${id}`); // so it can be played again from Extras, whatever becomes of this journey
    persistSave();
  }
  if (practice) then();
  else if (FAMILY_AFTER[id]) playFilm(FAMILY_AFTER[id], then);
  else then();
}
function closeMeanwhile() {
  meanwhile = null;
  showPress(null);
  showCompanionCue(null);
  hideStageBanner();
  inputManager.clearAll();
  audio.setRain(0);
  els.hud.classList.add("hidden");
  els.touch.classList.add("hidden");
  document.body.classList.remove("in-meanwhile");
}

/** The crown lets go. Climbing Trees ends in the air. */
function startThrowScene() {
  mode = "throw";
  hideStageBanner();
  skipHeld = 0;
  inputManager.clearAll();
  if (!practiceMode && keep(save, "moments", "throw")) persistSave();
  throwScene = createThrowScene(Boolean(save.settings.reducedMotion));
  els.hud.classList.add("hidden");
  showCompanionCue(null);
  audio.setBgmTheme("trees", { resumeOffset: true });
  syncTouchControlsVisibility();
}

function startLimbFlash(onDone) {
  mode = "limbs";
  hideStageBanner();
  els.hud.classList.add("hidden");
  els.touch.classList.add("hidden");
  showCompanionCue(null);
  showOverlay(null);
  limbFlash = createLimbFlash(save.progress.campaign.left);
  limbFlash.onDone = onDone;
  beginScene();
}

const limbPlace = () => {
  const lvl = LEVELS.find((l) => l.levelId === "trees");
  const level = placeCast({ ...cloneLevel(lvl.sections[1]), id: lvl.id });
  return { level, room: level.rooms.find((r) => r.name === "High or low") };
};

/** Pause or Back, held for a moment, moves a scene along. A tap never does. */
function heldToSkip(pad, dt) {
  skipHeld = pad.cancel || pad.pause ? skipHeld + dt : 0;
  return skipHeld > 0.6;
}

/** One room or one moment, not a whole place. */
const goneToSee = () => Boolean(visit && visit.kind !== "place");

function goVisit(v, levelIndex, sectionIndex) {
  startPractice();
  extras.leave();
  visit = v;
  startLevel(levelIndex, sectionIndex);
}

/** Back to the page he came from. Nothing he did out there went into the save. */
function endVisit() {
  const page = visit?.page;
  if (meanwhile) closeMeanwhile();
  mode = "title";
  endPractice();
  visit = null;
  loop.setPaused(false);
  hideStageBanner();
  showPress(null);
  showCompanionCue(null);
  els.hud.classList.add("hidden");
  els.touch.classList.add("hidden");
  titleMusic();
  titleState.t0 = titleState.t;
  refreshTitleMenu();
  if (page === "levels") {
    populateLevels();
    showOverlay(els.levels);
    els.levelGrid.querySelector("button")?.focus();
  } else if (page) openShelf(page);
  else showOverlay(els.title);
}

function visitDone() {
  if (!visit?.record) return endVisit();
  rememberPlace();
  const { level, stageTimer } = gameState;
  const sum = settleRun(run, { time: stageTimer, par: 0, fishThere: level.coins.length }, records[visit.record]);
  records[visit.record] = sum.record;
  writeRecords(records);
  showResults(createResults(level.levelId, visit.name, sum, { calm: Boolean(save.settings.reducedMotion), fairyHere: false, secretsOf: 0 }));
}

function showResults(card) {
  results = card;
  mode = "results";
  hideStageBanner();
  showCompanionCue(null);
  inputManager.clearAll();
  els.hud.classList.add("hidden");
  els.touch.classList.add("hidden");
}

function completeSectionOrStage() {
  if (goneToSee()) return visitDone();
  const film = LEAVING_FILM[gameState.level.key];
  if (film && !gameState.filmOut) {
    // Once, on his way out, and then on to wherever he was going.
    gameState.filmOut = true;
    return playFilm(film, completeSectionOrStage);
  }
  rememberPlace();
  const levelMeta = LEVELS[currentLevelIndex];
  if (currentSectionIndex < levelMeta.sections.length - 1) {
    startLevel(currentLevelIndex, currentSectionIndex + 1, {
      score: gameState.score,
      coins: gameState.coins,
      hp: gameState.player.hp,
      stageTimer: gameState.stageTimer,
    });
    return;
  }
  if (gameState.level.levelId === "trees") {
    startThrowScene();
    return;
  }
  completeStage();
}

/** The card first, then whatever was coming. The Bay has its own ending and gets no marks. */
function completeStage() {
  if (goneToSee()) return visitDone();
  const { level, score, coins, stageTimer, player } = gameState;
  const nextIndex = Math.min(LEVELS.length - 1, currentLevelIndex + 1);

  if (!practiceMode) {
    save.progress.unlockedLevel = Math.max(save.progress.unlockedLevel, Math.min(LEVELS.length, level.id + 1));
    save.progress.totalCoins = (save.progress.totalCoins || 0) + coins;
    save.progress.journal = recordLegComplete(save.progress.journal, level.id);
    recordContinueTarget(save.progress, nextIndex, 0);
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
    // Closing the game on the card must not cost him the film that comes after it.
    if (level.exitEventId) save.progress.campaign.pendingEventId = level.exitEventId;
    const owed = MEANWHILE_AFTER[level.levelId];
    if (owed && !save.progress.campaign.interlude.done.includes(owed)) save.progress.campaign.interlude.now = { id: owed, data: null };
    persistSave();
  }

  if (level.isEpilogue) return finishStage();
  const lvl = LEVELS[currentLevelIndex];
  const sum = settleRun(run, { time: stageTimer, par: level.parTime, fishThere: fishOf(lvl) }, records[level.levelId]);
  records[level.levelId] = sum.record;
  writeRecords(records);
  const theirs = lvl.sections.find((s) => s.fairy)?.fairy.id;
  const medal = medalFor(stageTimer, level.parTime, run.whole);
  if (!practiceMode) {
    if (medal) keepMedal(save, level.levelId, medal);
    if (run.whole && stageTimer > level.parTime * 3) deed(gameState, "slow");
    persistSave();
  }
  showResults(createResults(level.levelId, plainName(level), sum, {
    medal,
    got: { river: "otter", trees: "squirrel", owl_finale: "owl" }[level.levelId],
    calm: Boolean(save.settings.reducedMotion),
    fairyHere: Boolean(theirs),
    secrets: secretsHere().length,
    clue: secretMissed(level.levelId, { secrets: secretsHere() }, journeyNow())?.clue || "",
    fairy: Boolean(save.progress.fairies?.foundIds?.includes(theirs)),
  }));
}

function finishStage() {
  if (goneToSee()) return endVisit();
  const { level, score, coins, player } = gameState;
  const nextIndex = Math.min(LEVELS.length - 1, currentLevelIndex + 1);

  // After every level, however it ended: one picture of the people who are looking for him.
  // After the mountain there is a second one, of the two who said they'd wait.
  // It moves, unless films are off, and then it is the picture it always was.
  const picture = (then) => {
    const next = level.levelId === "owl_finale" ? () => playCutaway("still_lookout", { onComplete: then }) : then;
    if (save.settings.reducedMotion) playCutaway(stillEventFor(level.levelId), { onComplete: next });
    else playCutaway(BUSINESS_AFTER[level.levelId], { onComplete: next });
  };

  if (practiceMode) {
    picture(endVisit);
    return;
  }

  const onward = () => picture(() => startLevel(nextIndex, 0, { score, coins, hp: player.hp, stageTimer: 0 }));
  const leaving = () => {
    if (level.exitFlash) startLimbFlash(onward);
    else if (level.exitEventId) playCutaway(level.exitEventId, { onComplete: onward });
    else onward();
  };
  // Whoever he has just left behind gets a turn before the story goes on.
  const owed = MEANWHILE_AFTER[level.levelId];
  if (owed) goMeanwhile(owed, leaving);
  else leaving();
}

function triggerStrandedStinger() {
  mode = "stinger";
  hideStageBanner();
  els.hud.classList.add("hidden");
  els.touch.classList.add("hidden");
  showCompanionCue(null);
  audio.setBgmTheme("silence", { saveOffset: false });
  showOverlay(null); // the photograph's own screen used to stay up over this
  stingerState = createStingerState(save.progress.campaign?.tzouhalemCamera);
  beginScene();
}

/** The last line has been said. Then everybody goes past once, and then the credits as they always were. */
function startRoll(then) {
  mode = "roll";
  roll = createRoll(save, Boolean(save.settings.reducedMotion));
  roll.then = then;
  hideStageBanner();
  showOverlay(null);
  els.hud.classList.add("hidden");
  audio.setBgmTheme("trees", { saveOffset: false });
  beginScene();
}

function finishStrandedStinger() {
  stingerState = null;
  showPress(null);
  if (!practiceMode) {
    save.progress.campaign.stingerSeen = true;
    save.progress.campaign.creditsReached = true;
    recordContinueTarget(save.progress, LEVELS.length - 1, 0);
    persistSave();
  }
  endPractice();
  visit = null;
  startRoll(showDedication);
}

/** The same words again in the credits, once he has seen them where they belong. */
function showWhoFor() {
  const again = document.getElementById("credits-dedication");
  const seen = Boolean(save.progress.campaign?.creditsReached);
  again.classList.toggle("hidden", !seen);
  again.innerHTML = seen ? document.getElementById("dedication").innerHTML : "";
}

/** Who it is for. It stays for as long as he likes. */
let dedicationT = 0;
function showDedication() {
  roll = null;
  mode = "dedication";
  dedicationT = 0;
  hideStageBanner();
  els.hud.classList.add("hidden");
  showOverlay(els.dedication);
  beginScene();
}

/** Whose it all was: the last thing before the lights come up. If the film can't be played, its picture is shown. */
let signoffT = 0;
function showSignoff() {
  mode = "signoff";
  signoffT = 0;
  audio.setBgmTheme("silence", { saveOffset: false });
  showOverlay(els.signoff);
  beginScene();
  const v = els.signoffVideo;
  const still = () => {
    if (mode !== "signoff") return;
    v.classList.add("hidden");
    els.signoffStill.classList.remove("hidden");
  };
  if (save.settings.reducedMotion) return still();
  els.signoffStill.classList.add("hidden");
  v.src = "./assets/media/signoff.mp4";
  v.volume = Math.max(0, Math.min(1, save.settings.volume ?? 0.65));
  v.muted = Boolean(save.settings.muted);
  v.onended = leaveSignoff;
  v.onerror = still;
  v.classList.remove("hidden");
  v.play().catch(still);
}
function leaveSignoff() {
  if (mode !== "signoff") return;
  const v = els.signoffVideo;
  v.onended = v.onerror = null;
  v.pause();
  v.removeAttribute("src");
  v.load();
  v.classList.add("hidden");
  els.signoffStill.classList.add("hidden");
  backToTitle();
}

/** It is over, and here is the title again. The credits are in the menu, for anybody who wants them. */
function backToTitle() {
  roll = null;
  showPress(null);
  mode = "title";
  inputManager.clearAll();
  hideStageBanner();
  titleMusic();
  titleState.t0 = titleState.t;
  refreshTitleMenu();
  showOverlay(els.title);
}

/** A quiet word when somebody has been going round in circles. Never before, never twice in a row. */
const NUDGES = {
  office: "Some of this will move if you walk into it",
  downtown: "Awnings bounce. Hold Jump for more",
  river: "Some logs only leave once you are on them",
  trees: "Pale limbs break. Where they land is the way",
  trestle: "Too windy? Take a ladder down, out of it",
};
function stepNudge(state, input, dt) {
  if (state.level.isEpilogue || state.leaving || state.scriptedTransition) return;
  const { player } = state;
  const spot = `${Math.floor(player.x / 96)},${Math.floor(player.y / 72)}`;
  const n = (state.nudge ??= { seen: new Set(), idle: 0 });
  if (!n.seen.has(spot)) {
    n.seen.add(spot);
    n.idle = 0;
  }
  if (input.moveX || !player.onGround) n.idle += dt;
  if (n.idle < 22) return;
  n.idle = -20;
  playtest.note("stuck", state.level.key, player.x);
  const { boss } = state;
  showStageBanner(boss && !boss.passed ? bossHint(boss) : NUDGES[state.level.levelId] || "East is that way", 4.5);
}

const canHit = (boss) => boss.active && !boss.passed && !boss.landed;

/** After a soft fall the picture glides back rather than cutting, unless it is a long way. */
function snapToPlayer(camera, player) {
  if (Math.hypot(camera.x + 270 - player.x, camera.y + 200 - player.y) > 420) (save.settings.reducedMotion ? snapCamera : driftIn)(camera, player);
}

let tapped = false;
let fingered = false; // one-button play: the screen was touched
canvas.addEventListener("pointerdown", (e) => {
  fingered = Boolean(save.settings.oneButton) && ["playing", "throw", "interlude"].includes(mode);
  tapped = mode === "results";
  if (mode !== "interlude" || !meanwhile) return;
  const r = canvas.getBoundingClientRect();
  meanwhile.tap = { x: ((e.clientX - r.left) / r.width) * VIEW_W, y: ((e.clientY - r.top) / r.height) * VIEW_H };
});
// Enter always turns the card, whatever he has done to the keys for playing.
window.addEventListener("keydown", (e) => { if (mode === "results" && e.code === "Enter" && !e.repeat) tapped = true; });
document.addEventListener("pointerdown", () => { titleState.t0 = titleState.t; }); // not bored while somebody is here

/* ---------- Scenes wait for him ---------- */
const SCENES = new Set(["cutaway", "limbs", "flight", "stinger", "roll", "dedication", "signoff"]);
let scenePress = false; // a fresh press since last asked
let sceneHeld = false; // Enter, Space or a finger, still down
let sceneFresh = false; // the press that got him here doesn't count
let sceneHold = 0;
let sceneAsk = null;
let hintFor = 0;
const onButton = (e) => e.target?.closest?.("button");
window.addEventListener("keydown", (e) => {
  if ((!SCENES.has(mode) && mode !== "stamp") || e.repeat || e.metaKey || e.ctrlKey || e.altKey || onButton(e)) return;
  if (e.code === "Enter" || e.code === "Space") {
    e.preventDefault();
    scenePress = sceneHeld = true;
  }
});
window.addEventListener("keyup", () => { sceneHeld = false; });
window.addEventListener("blur", () => { sceneHeld = false; });
document.addEventListener("pointerdown", (e) => { if ((SCENES.has(mode) || mode === "stamp") && !onButton(e)) scenePress = sceneHeld = true; });
for (const up of ["pointerup", "pointercancel"]) document.addEventListener(up, () => { sceneHeld = false; });

function beginScene() {
  sceneFresh = scenePress = false;
  sceneHold = hintFor = 0;
  showPress(null);
}

/** "press" on a tap, "skip" once it has been held a moment, otherwise nothing. */
function askScene(dt) {
  const pad = inputManager.poll();
  const down = sceneHeld || pad.confirm || pad.cancel || pad.pause || pad.jumpHeld;
  const press = scenePress || pad.confirmPressed || pad.cancelPressed || pad.pausePressed || pad.jumpPressed;
  scenePress = false;
  if (!sceneFresh) {
    sceneFresh = !down;
    return null;
  }
  sceneHold = down ? sceneHold + dt : 0;
  if (sceneHold > 0.75) {
    sceneFresh = false;
    sceneHold = 0;
    return "skip";
  }
  return press ? "press" : null;
}

/** "next" pulses in the corner until it is pressed; "hold" is a reminder that comes and goes. */
let pressShown = null;
function showPress(what) {
  const how = inputManager.getInputMode();
  const key = what && `${what}:${how}`;
  if (key === pressShown) return;
  pressShown = key;
  els.pressOn.classList.toggle("hidden", !what);
  if (!what) return;
  els.pressOn.classList.toggle("is-hint", what === "hold");
  if (how === "touch") els.pressKey.textContent = "●";
  else els.pressKey.innerHTML = confirmFace();
  els.pressWord.textContent = { hold: "Hold to skip", skip: "Skip" }[what] || "Next";
}
els.pressOn.addEventListener("click", () => { scenePress = true; sceneFresh = true; });

/** How long he and the Owl look at one another. */
const OWL_LOOK = 2.8;

/** One rule for every scene: a tap turns it once it has finished, and holding goes past it. */
function stepScene(dt, waiting) {
  const ask = (sceneAsk = askScene(dt));
  if (ask === "press" && !waiting) hintFor = 1.8;
  hintFor = Math.max(0, hintFor - dt);
  showPress(waiting ? "next" : hintFor > 0 ? "hold" : null);
  return ask === "skip" || (ask === "press" && waiting);
}

/* ---------- The stamp ---------- */
/** It plays every time, whole. Any press goes past it. If it can't be played, nobody ever knows. */
function playStamp(then) {
  mode = "stamp";
  stamp = { t: 0, then, calm: Boolean(save.settings.reducedMotion), asked: false };
  beginScene();
  showOverlay(els.stamp);
  if (stamp.calm) {
    els.stampStill.classList.remove("hidden");
    return;
  }
  const v = els.stampVideo;
  v.src = lightOf("./assets/media/stamp.mp4");
  v.volume = Math.max(0, Math.min(1, (save.settings.volume ?? 0.65) * filmTrim("stamp.mp4")));
  v.muted = Boolean(save.settings.muted);
  v.onended = () => leaveStamp();
  v.onerror = () => leaveStamp(true);
  const roll = () => v.play().then(() => {
    v.classList.remove("hidden");
    els.btnStamp.classList.add("hidden");
  });
  roll().catch((err) => {
    if (mode !== "stamp") return;
    if (err?.name !== "NotAllowedError") return leaveStamp(true);
    // A browser that wants a click before it will make a sound gets asked nicely.
    stamp.asked = true;
    els.btnStamp.classList.remove("hidden");
    els.btnStamp.focus({ preventScroll: true });
    els.btnStamp.onclick = () => {
      stamp.asked = false;
      audio.unlock();
      beginScene();
      roll().catch(() => leaveStamp(true));
    };
  });
}

function leaveStamp(broken = false) {
  if (mode !== "stamp") return;
  const v = els.stampVideo;
  v.onended = v.onerror = null;
  v.pause();
  v.removeAttribute("src");
  v.load();
  v.classList.add("hidden");
  els.stampStill.classList.add("hidden");
  const { then, calm } = stamp;
  stamp = { t: 0, then, calm };
  inputManager.clearAll();
  titleState.cover = 0;
  titleState.film = undefined; // not known yet: black till it is
  if (broken || calm) return then();
  mode = "tvoff";
  showOverlay(null);
  audio.sfx.uiBack?.();
  titleState.t = 0;
}

function stepStamp(dt) {
  stamp.t += dt;
  if (mode === "tvoff") {
    if (stamp.t >= TV_OFF || !bundle) stamp.then();
    return;
  }
  const v = els.stampVideo;
  if (stamp.asked) {
    if (askScene(dt) === "press") els.btnStamp.click();
    return;
  }
  if (!stamp.calm && stamp.t > 4 && v.readyState < 2) return leaveStamp(true); // it isn't coming
  if (askScene(dt) || (stamp.calm && stamp.t > 3)) leaveStamp();
}

const TITLE_NOISE = { paw: () => audio.sfx.clink(1), floor: () => audio.sfx.thud(0.35), back: () => audio.sfx.thud(0.2) };
/** The title film. Its own sound, and nothing else, until it is over or somebody presses something. */
let titleFilm = null;
let titleFilmStuck = 0;
function startTitleFilm() {
  titleState.film = null;
  if (save.settings.reducedMotion || save.settings.highContrast) return titleMusic();
  const v = titleFilm = document.createElement("video");
  v.playsInline = true;
  v.preload = "auto";
  v.src = "./assets/media/title.mp4";
  v.volume = Math.max(0, Math.min(1, save.settings.volume ?? 0.65));
  v.muted = Boolean(save.settings.muted);
  v.onerror = () => endTitleFilm();
  titleFilmStuck = 0;
  titleState.film = v;
  audio.film(true);
  v.play().catch((err) => {
    if (titleFilm !== v) return;
    if (err?.name !== "NotAllowedError") return endTitleFilm();
    v.muted = true; // no sound before the first press, says the browser. The picture can still move.
    v.play().catch(() => endTitleFilm());
  });
}
function endTitleFilm() {
  const v = titleFilm;
  if (!v) return;
  titleFilm = null;
  v.onerror = null;
  v.pause();
  audio.film(false);
  titleMusic();
  titleState.cover = Math.max(titleState.cover, FILM_FOR - MELT); // the last picture melts into the room
  if (!els.title.classList.contains("is-cover")) return;
  els.title.classList.remove("is-cover");
  menuUp();
}
function menuUp() {
  inputManager.clearAll();
  refreshTitleMenu();
}
/** True until there is something to press. */
function stepTitleFilm(dt) {
  if (titleState.cover >= FILM_FOR) return false;
  const before = titleState.cover;
  const v = titleFilm;
  if (!v) {
    titleState.cover += dt;
    if (titleState.cover >= FILM_FOR) {
      titleState.film.removeAttribute("src");
      titleState.film = null;
      titleState.t = titleState.t0 = 0;
      titleState.cover = Infinity;
    }
    return false;
  }
  titleFilmStuck = v.currentTime > before ? 0 : titleFilmStuck + dt;
  titleState.cover = Math.max(before, v.currentTime);
  const waiting = titleState.cover < MENU_AT;
  if (waiting) {
    const pad = inputManager.poll();
    if (before > 0.4 && (titleState.poked || pad.jumpPressed || pad.confirmPressed || pad.pausePressed || pad.cancelPressed)) {
      endTitleFilm();
      return true;
    }
  } else if (before < MENU_AT) {
    els.title.classList.remove("is-cover");
    menuUp();
  }
  if (v.ended || titleState.cover >= FILM_FOR - MELT || titleFilmStuck > 3 || titleState.transitioning || !els.corrupt.classList.contains("hidden")) endTitleFilm();
  return waiting && Boolean(titleFilm);
}

/** The front of the box, for a few seconds or until he has seen enough of it. True while it is up. */
function stepCover(dt) {
  if (titleState.cover === 0 && !titleState.film) {
    titleState.poked = false;
    startTitleFilm();
  }
  if (titleState.film) return stepTitleFilm(dt);
  if (!(titleState.cover < COVER_FOR)) return false;
  const opens = COVER_FOR - 0.5;
  const before = titleState.cover;
  titleState.cover += dt;
  const pad = inputManager.poll();
  if (before > 0.4 && before < opens && (titleState.poked || pad.jumpPressed || pad.confirmPressed || pad.pausePressed || pad.cancelPressed)) titleState.cover = opens;
  if (!els.corrupt.classList.contains("hidden")) titleState.cover = COVER_FOR;
  els.title.classList.toggle("is-cover", titleState.cover < opens);
  if (before < opens && titleState.cover >= opens) {
    titleState.t = titleState.t0 = 0;
    inputManager.clearAll();
    refreshTitleMenu();
  }
  return titleState.cover < opens;
}
function updateGame(dt) {
  if (gameState) remember(gameState);
  syncHands();
  stepStickerNote(dt);
  if (mode === "loading" && journey) {
    journey.t += dt;
    const pad = inputManager.poll();
    const leap = stepJourney(journey, (pad.jumpPressed || pad.yowlPressed || pad.confirmPressed) && els.btnLoadRetry.classList.contains("hidden"), dt);
    if (leap === "hop") audio.sfx.jump();
    if (leap === "caught") audio.sfx.coin(700 + (journey.caught % 6) * 90);
  }
  if (mode === "title" && stepCover(dt)) return;
  if (mode === "title") {
    if (!els.setup.classList.contains("hidden")) drawSetup(document.getElementById("setup-look"), picture, save.settings.brightness, titleState.t, Boolean(save.settings.reducedMotion));
    if (!els.levels.classList.contains("hidden")) drawLevelsMap(dt);
    const before = titleState.t - (titleState.t0 || 0);
    stepTitleState(titleState, dt);
    titleState.have ??= onShow(save);
    titleState.far = save.progress.campaign?.stingerSeen ? 8 : save.progress.unlockedLevel;
    if (!save.settings.reducedMotion) TITLE_NOISE[boredNoise(before, titleState.t - (titleState.t0 || 0))]?.();
    stepTitleClip();
    stepMenu();
    return;
  }
  if (els.titleClip.src) stopTitleClip();

  if (mode === "stamp" || mode === "tvoff") {
    stepStamp(dt);
    return;
  }

  if (mode === "gust" && gust) {
    gameState.elapsed += dt;
    if (stepGust(gust, dt, audio, inputManager.rumble)) finishGust();
    return;
  }

  if (mode === "opening") {
    const pad = inputManager.poll();
    // The press that chose Start does not also turn the card.
    if (skipFreshInputGuard) skipFreshInputGuard = pad.confirm || pad.cancel || pad.pause;
    else if (pad.confirmPressed || pad.cancelPressed || pad.pausePressed) leaveOpeningCard();
    return;
  }

  if (mode === "cutaway" && cutawayState) {
    if (stepScene(dt, readyToTurn(cutawayState))) {
      const turned = turnCutaway(cutawayState);
      if (cutawayState.def.pages && !turned && sceneAsk === "press") {
        audio.sfx.paper();
        return;
      }
      if (turned) finishCutaway();
      else if (skipCutaway(cutawayState)) {
        searchShortQueue = null;
        finishCutaway();
      }
      return;
    }
    els.btnCutawaySkip?.classList.toggle("hidden", readyToTurn(cutawayState) || Boolean(cutawayState.def.passing));
    const done = stepCutawayState(cutawayState, dt, els.cutawayVideo);
    if (cutawayState.videoFailed && !els.cutawayVideo?.classList.contains("hidden")) activateCutawayFallback(cutawayState);
    syncCutawayCaption();
    if (done) finishCutaway();
    return;
  }

  if (mode === "interlude" && meanwhile) {
    updateMeanwhile(dt);
    return;
  }

  if (mode === "throw" && throwScene) {
    let pad = inputManager.poll();
    if (save.settings.oneButton) pad = { ...pad, ...climbByOne(throwScene.state, anyPress(pad)) };
    if (stepThrowScene(throwScene, pad, dt, audio, inputManager.rumble) || heldToSkip(pad, dt)) {
      gameState.coins += throwScene.state.coins;
      gameState.score += throwScene.state.coins * 50;
      throwScene = null;
      completeStage();
    }
    return;
  }

  if (mode === "flight" && flight) {
    if (stepScene(dt, flight.waiting)) {
      if (flight.waiting) flight.turned = true;
      else flight.t = Infinity;
    }
    if (stepFlight(flight, dt, audio)) {
      flight = null;
      showPress(null);
      startLevel(currentLevelIndex, 1, carryOn());
    }
    return;
  }

  if (mode === "results" && results) {
    const pad = inputManager.poll();
    const press = pad.confirmPressed || pad.jumpPressed || pad.cancelPressed || pad.pausePressed || tapped;
    tapped = false;
    if (stepResults(results, dt, press, audio)) {
      results = null;
      finishStage();
    }
    return;
  }

  if (mode === "limbs" && limbFlash) {
    const waiting = stepLimbFlash(limbFlash, dt, audio);
    if (stepScene(dt, waiting)) {
      showPress(null);
      limbFlash.onDone();
    }
    return;
  }

  if (mode === "roll" && roll) {
    if (stepScene(dt, false) || stepRoll(roll, dt)) roll.then();
    return;
  }

  if (mode === "dedication") {
    dedicationT += dt;
    if (stepScene(dt, dedicationT > 3)) {
      showPress(null);
      showSignoff();
    }
    return;
  }

  if (mode === "signoff") {
    signoffT += dt;
    const still = els.signoffVideo.classList.contains("hidden");
    if (askScene(dt) || signoffT > (still ? 3 : 8)) leaveSignoff();
    return;
  }

  if (mode === "stinger" && stingerState) {
    // This one can't be hurried. It can only be left.
    const ask = askScene(dt);
    if (ask && stingerState.waiting) stingerState.turned = true;
    showPress(stingerState.waiting ? "next" : null);
    const wasAt = stingerState.t;
    const over = stepStingerState(stingerState, dt);
    if (wasAt < 6.6 && stingerState.t >= 6.6) audio.say("dexter", STRANDED_FINAL_LINE);
    if (over) {
      finishStrandedStinger();
    }
    return;
  }

  if (mode !== "playing") {
    stepMenu();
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
    world,
    particles,
    rings,
    afterimages,
    popups,
    camera,
  } = state;

  if (state.rescueAnim?.active) {
    state.elapsed += dt;
    stepRescueAnimation(state, dt);
    if (!state.rescueAnim.active) {
      // Set down gently, with a bit of a twinkle.
      spawnParticles(particles, player.x + 14, player.y + 26, "#ffe08a", 12, 90);
      spawnParticles(particles, player.x + 14, player.y + 20, "#ffb0d4", 8, 70);
      audio.sfx.clink(7);
    }
    updateCamera(camera, player, dt);
    syncHud();
    return;
  }

  if (state.postcard) {
    const pad = inputManager.poll();
    state.elapsed += dt;
    if (!stepPostcard(state, dt, pad.jumpPressed || pad.confirmPressed || pad.cancelPressed || pad.yowlPressed)) {
      inputManager.clearAll?.();
      els.hud.classList.remove("hidden");
      showPress(null);
    } else showPress(state.postcard.t > 0.6 ? "skip" : null);
    return;
  }
  if (state.setDown) {
    const pad = inputManager.poll();
    state.elapsed += dt;
    stepCurtain(state.feel, dt);
    if (!stepSetDown(state, dt, pad.jumpPressed || pad.confirmPressed || pad.cancelPressed || pad.yowlPressed, showCompanionCue, audio.sfx)) {
      inputManager.clearAll?.();
      showPress(null);
      showStageBanner(bossHint(boss), BOSS_HINT_STAYS);
    } else showPress(state.setDown.saidFor > 0.6 && !state.setDown.spoken ? "next" : null);
    camera.x = camera.prevX = Math.max(0, player.x - 170);
    syncHud();
    return;
  }
  if (state.entrance) {
    const pad = inputManager.poll();
    const held = stepEntrance(state, dt, pad.jumpPressed || pad.confirmPressed || pad.cancelPressed || pad.yowlPressed, showCompanionCue);
    showPress(heldForWords(state) ? "next" : null);
    if (!held) {
      inputManager.clearAll?.();
      showStageBanner(bossHint(boss), BOSS_HINT_STAYS);
    }
    return;
  }
  // An awning tips its water out and there is a rainbow: the street waits for it, once.
  if (stepRainbow(state, dt, () => {
    audio.sfx.fairy();
    audio.sfx.powerup();
    inputManager.rumble("thud");
  })) return;
  if (state.hitstop > 0) {
    state.hitstop = Math.max(0, state.hitstop - dt);
    return;
  }
  if (readyForEntrance(state)) {
    startEntrance(state, Boolean(save.progress.campaign.left[metKey(boss)]));
    if (!practiceMode) {
      save.progress.campaign.left[metKey(boss)] = "yes";
      persistSave();
    }
    hideStageBanner();
    showCompanionCue(null); // whoever was talking has stopped: his name goes where their words were
    audio.sfx.entrance(boss.kind);
    audio.sfx.voice(boss.kind); // this step plays out as usual; the clock stops from the next one
  }

  // Game speed is his to choose, in Settings.
  dt *= save.settings.gameSpeed || 1;
  // The big moments get a breath of slow time.
  if (state.slowmo > 0) {
    state.slowmo -= dt;
    dt *= 0.35;
  }
  // Wood says so before it goes.
  for (const p of state.level.platforms) if (p.state === "cracking" && !p.creaked) {
    p.creaked = true;
    audio.sfx.creak(0.8);
    inputManager.rumble("thud");
  }
  while (state.crashes?.length) {
    state.crashes.pop();
    audio.sfx.smash();
    audio.sfx.paper();
    audio.sfx.gasp(2);
    inputManager.rumble("thud");
  }
  stepArrival(state, dt);
  if (state.punch) {
    state.punch.t += dt;
    if (state.punch.t > state.punch.length) state.punch = null;
  }

  stepDirector(state, dt, audio, inputManager.rumble);
  const echo = echoOf(state.level, state.feel.scene, player.x);
  if (echo !== state.echo) audio.setRoom((state.echo = echo));
  // Something up there is hunting him. He feels it before he sees it.
  if (world.owl && boss && !boss.passed && !boss.landed) {
    state.heart = (state.heart ?? 1) - dt * (["aim", "lock"].includes(world.owl.state) ? 1.9 : 0.55);
    if (state.heart <= 0) {
      state.heart = 1;
      audio.sfx.heartbeat();
      inputManager.rumble("heart");
    }
  }
  stepEffects(state, dt);
  state.elapsed += dt;
  state.stageTimer += dt;
  player.animTime += dt;
  if (player.pounceTimer > 0) player.pounceTimer = Math.max(0, player.pounceTimer - dt);

  // Leaving: Smudge trots on by himself while the curtain closes on him.
  let input = inputManager.poll();
  if (state.leaving) input = { ...input, ...TROT };
  if (save.settings.oneButton && !state.leaving && !input.pausePressed && !input.photoPressed) {
    input = oneFinger(state, input, dt);
    if (!input) return;
  }
  // While he is sitting, the right stick is a hand and not a dash.
  const stroke = state.feel.still > 0.6 ? input.stroke || strokeBy(state) : 0;
  if (stroke && input.dashDir && input.dashPressed) input = { ...input, dashPressed: false, dashDir: 0 };
  state.input = input;

  if (input.pausePressed) {
    openPauseMenu();
    return;
  }
  if (input.photoPressed && !state.leaving) {
    openPhoto("playing");
    return;
  }
  if (input.dashPressed && input.dashDir && player.abilities.airDash && !state.leaving) player.facing = input.dashDir;

  if (state.pendingAdvanceTimer > 0 && state.pendingAdvanceAction) {
    state.pendingAdvanceTimer = Math.max(0, state.pendingAdvanceTimer - dt);
    if (state.pendingAdvanceTimer === 0) {
      const action = state.pendingAdvanceAction;
      state.pendingAdvanceAction = null;
      if (action === "visit") visitDone();
      else if (action === "gust") startGust();
      return;
    }
  }

  if (state.crash) {
    const over = stepCrash(state, dt, (what) => {
      if (what === "land") {
        audio.sfx.thud(1);
        audio.sfx.land(1);
        inputManager.rumble("crash");
        triggerShake(camera, 8, 0.4, save.settings.reducedMotion);
      } else if (what === "up") {
        audio.sfx.voice?.("owl", 0.6);
        showStageBanner("It can't get the feather off. So it takes all of him.", 3.6);
      } else if (what === "lift") {
        audio.sfx.gust();
        inputManager.rumble("swell");
      }
    });
    const { owl, cat } = crashAt(state.crash);
    state.crashLook = Math.max(0, Math.min(state.level.width - 640, (cat.held ? state.crash.cat.to + 40 : (owl.x + cat.x) / 2) - 320));
    camera.x += (state.crashLook - camera.x) * Math.min(1, dt * 3);
    // The bits of rock finish coming down.
    for (const pt of particles) Object.assign(pt, { x: pt.x + pt.vx * dt, y: pt.y + pt.vy * dt, vy: pt.vy + 240 * dt, life: pt.life - dt });
    for (const rg of state.rings) Object.assign(rg, { r: rg.r + (rg.speed || 75) * dt, life: rg.life - dt });
    for (const pop of popups) Object.assign(pop, { y: pop.y - 26 * dt, life: pop.life - dt });
    state.particles = particles.filter((q) => q.life > 0);
    state.rings = state.rings.filter((q) => q.life > 0);
    state.popups = popups.filter((q) => q.life > 0);
    if (over) playFilm("film_carried", startFlight);
    return;
  }

  // The place moves first, then the cat in it
  const events = [];
  const blowing = world.wind.force;
  stepGoo(level, player, events);
  const airWind = stepWorldBefore(world, level, player, input, dt, state.elapsed, events);
  if (world.wind.force && world.wind.force !== blowing) audio.sfx.gust();
  updateCompanions(state, dt, (cue) => {
    showCompanionCue(cue);
    state.cueLine = cue?.line;
    const by = cue && level.companions.find((c) => c.line === cue.line || c.before === cue.line);
    if (by) leanIn(state, by);
    if (by && by.before === cue.line) hideStageBanner(); // "just walk past" is no help to somebody who has
  });
  stepStory(state, dt, showCompanionCue);
  stepPier(state, dt, showCompanionCue);
  stepFeather(state, dt, showCompanionCue, audio.sfx);
  stepNeighbours(state, dt);
  stepShow(state, dt, audio);
  stepGulls(state, dt);
  if (state.owlTune && player.x >= state.owlTune) {
    state.owlTune = null;
    if (canHit(boss)) playSong(bossTune(level), { saveOffset: false });
  }
  updateFairyEncounters(state, save, dt, persistSave, showCompanionCue);
  if (state.fairyFound) {
    state.fairyFound = false;
    audio.sfx.fairy();
    spawnParticles(particles, player.x + 14, player.y + 8, "#ffd9ea", 14, 90);
    spawnParticles(particles, player.x + 14, player.y + 8, "#ffe08a", 10, 70);
  }

  stepPlayerPhysics(player, input, level, dt, {
    airWind: save.settings.softWind || eased() ? assistWind(airWind) : airWind,
    onJump: (isDouble) => {
      audio.sfx.jump(isDouble);
      feelJump(state.feel, player, isDouble);
      if (state.feel.flourish) {
        state.feel.flourish = false;
        audio.sfx.whoosh(0.5);
        addFx(state, "flower", player.x + player.w / 2, player.y + player.h / 2, { scale: 0.7 });
      }
    },
    // Only just. He'd like it known that he meant to do that.
    onLedge: () => {
      state.feel.mood.grab = 0.16;
      audio.sfx.scrabble();
      addFx(state, "puff", player.x + player.w / 2 + player.facing * 12, player.y + player.h, { scale: 0.45 });
    },
    onLand: (force) => {
      feelLand(state.feel, player, force, audio);
      if (force < 0.35) return;
      const at = [player.x + player.w / 2, player.y + player.h];
      for (const side of [-1, 1]) addFx(state, "roll", at[0] + side * 14, at[1], { scale: 0.45 + force * 0.4, vx: side * 34, flip: side < 0 });
      if (force > 0.62) {
        inputManager.rumble("thud");
        if (/^(trees|canopy|marsh|river)$/.test(state.feel.scene)) addFx(state, "leaves", at[0], at[1] - 10, { scale: 0.7 });
      }
    },
    onSpring: (platform) => {
      state.bounces.set(platform, state.elapsed);
      feelJump(state.feel, player, true);
      audio.sfx.spring((platform.spring - 400) / 200);
      inputManager.rumble("spring");
    },
    onDash: () => {
      audio.sfx.dash();
      inputManager.vibrate(15);
      spawnParticles(particles, player.x + player.w * 0.5, player.y + player.h * 0.5, "#45e0d0", 10, 120);
    },
  });

  softenHelp(player, dt);

  // Before the crystals, and before the wings, it lets everybody know.
  const mouth = level.crystals && player.x > level.crystals.from - 40 ? 1 : 0;
  const louder = mouth && level.windZones?.some((z) => z.wings && player.x > z.from - 30) ? 2 : mouth;
  if (louder > (state.screams || 0) && canHit(boss)) {
    state.screams = louder;
    state.screamT = 1.5;
  }
  if (state.screamT > 0) {
    const was = state.screamT;
    state.screamT -= dt;
    if (was > 0.9 && state.screamT <= 0.9) {
      audio.sfx.voice("owl", 1);
      inputManager.rumble("enormous");
      triggerShake(camera, 7, 0.8, save.settings.reducedMotion);
    }
  }
  if (state.struck && (state.struck.t += dt) > 1.6) state.struck = null;
  const heartsBefore = player.hp;
  stepWorldAfter(world, level, player, dt, state.elapsed, events);
  if (stepHangs(state, dt, events)) bossShrugged(boss);
  stepBossPass(level, world, boss, player, dt, events);
  if (state.wayOut > 0) state.wayOut -= dt;
  if (safeNow() || (player.hp < heartsBefore && (save.settings.freeFalls || eased()) && events.some((e) => e.type === "splash"))) {
    player.hp = heartsBefore;
  } else if (events.some((e) => e.type === "hurt")) {
    if (player.shieldTimer > 0) {
      player.hp = heartsBefore;
      shieldTakesIt();
    } else hurtFeedback();
  }
  reactToWorld(state, events, audio, inputManager.vibrate, inputManager.rumble);
  rememberEvents(state, events);
  if (events.some((e) => e.type === "splash")) {
    state.fell = true;
    snapToPlayer(camera, player);
    spawnFloatingText(popups, player.x + player.w / 2, player.y - 62, "TRY AGAIN", "#fff3cf");
    if (events.some((e) => e.type === "splash" && !e.dry)) state.wet = 2.4;
    if (!safeNow()) trouble("fall", events.find((e) => e.type === "splash").x);
  }
  if (world.rain?.heavy && player.x > level.rain.from + 170) state.wet = Math.max(state.wet || 0, 0.8);
  if (state.wet > 0) {
    // Soaked. He would rather you didn't mention it.
    const before = state.wet;
    state.wet -= dt;
    if (Math.floor(before * 9) !== Math.floor(state.wet * 9)) spawnParticles(particles, player.x + 4 + ((before * 97) % 20), player.y + 20, "#a7e4ff", 1, 26);
  }
  if (level.shelterBelowY) state[player.y > level.shelterBelowY ? "lowTime" : "highTime"] = (state[player.y > level.shelterBelowY ? "lowTime" : "highTime"] || 0) + dt;
  stepNudge(state, input, dt);
  traceRun(run, level.key, dt, { x: player.x + player.w / 2, y: player.y + player.h, facing: player.facing, clip: state.feel.mood.clip });
  state.runClock = run.clock[level.key];
  stepStrays(state, dt, showCompanionCue, {
    sfx: audio.sfx,
    campaign: practiceMode ? null : save.progress.campaign,
    keep: (id) => (save.progress.campaign.left[id] = "yes"),
  });
  const joke = stepSecret(state, input, dt);
  if (joke) {
    run.secret = true;
    run.secrets = [...(run.secrets || []), joke.id];
    if (!practiceMode && keep(save, "secrets", joke.id)) persistSave();
    audio.sfx[joke.sound]?.(joke.sound === "voice" ? "bay" : 1);
    addFx(state, "star", joke.x, joke.y - 26, { scale: 0.8 });
    audio.sfx.bellRing();
    showCompanionCue({ who: "secret", speaker: `Secret ${secretsHere().length} of 3`, line: joke.line });
    state.companionCueTimer = 5;
    playtest.note("secret", level.key, player.x);
  }
  if (watchHim(state, dt)) persistSave();
  if (!practiceMode) {
    if (stepMoments(state, save)) persistSave();
    if (stepShop(state, dt, (text) => showStageBanner(text, 7))) return openShop();
  }
  // The breath fills the sail, and the song goes with it until the far bank.
  if (events.some((e) => e.type === "sail")) playSong("escape", { saveOffset: false });
  if (events.some((e) => e.type === "passed")) settleBoss();
  if (boss && events.some((e) => e.type === "crystalHome") && hitBoss(boss, world)) bossShrugged(boss);
  if (player.hp <= 0) {
    outOfHearts();
    return;
  }

  els.touchUp?.classList.toggle("is-ready", Boolean(findLadder(player, level.ladders)));
  // The thumb buttons say what they can do right now. They still take a press whatever they look like.
  els.touchDash?.classList.toggle("is-asleep", !player.abilities.airDash);
  els.touchDash?.classList.toggle("is-resting", Boolean(player.abilities.airDash) && player.dashCooldown > 0);
  els.touchYowl?.classList.toggle("is-resting", player.yowlCooldown > 0);

  stepAntics(state, input, dt, events, { audio, rumble: inputManager.rumble, stroke });
  stepStreet(state, dt, audio);
  stepWild(state, dt);
  stepExtras(state, dt, showCompanionCue, {
    left: save.progress.campaign?.left,
    keep: practiceMode ? null : (id) => (save.progress.campaign.left[id] = "yes"),
  });
  stepLamps(state, dt, audio.sfx);
  stepViews(state, dt);
  stepYarn(state, dt, {
    sfx: audio.sfx, rumble: inputManager.rumble, say: showCompanionCue,
    knows: save.progress.campaign?.left?.["said:yarn"],
    learnt: practiceMode ? null : () => (save.progress.campaign.left["said:yarn"] = "yes"),
  });
  stepBed(state, dt, { sfx: audio.sfx, rumble: inputManager.rumble, say: showCompanionCue, yarns: yarnsIn(save.progress.campaign?.left) });
  stepVend(state, input, dt, { sfx: audio.sfx, rumble: inputManager.rumble });
  stepFeel(state.feel, player, input, dt, audio, {
    beat: 120 / (audio.beat?.().bpm || 100),
    wet: state.wet,
    soaked: (state.weather?.rain || 0) > 0.2 && Boolean(level.key?.startsWith("duncan")),
    windy: world.wind.force && !world.wind.sheltered,
    squint: (state.weather?.rain || 0) > 0.35 || (/^(owl3|river1|duncan1)$/.test(level.key) && player.facing > 0),
    seen: state.feel.still > 0 ? whereToLook(state) : null,
    friend: (level.companions || []).some((c) => c.triggered && c.rest && Math.abs(standX(c) - player.x) < 90 && Math.abs(footY(c) - player.y - player.h) < 40),
  });
  if (state.feel.purred) {
    state.feel.purred = false;
    inputManager.rumble("purr");
  }
  audio.soften(1 - Math.min(0.5, ((state.view || 1) - 1) * 0.3));
  const mood = musicMood(state);
  audio.colour(mood);
  audio.drums(mood.drums || 0);
  padLight(state);
  stepWeather(state, dt, audio);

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
    audio.sfx.yowl(TOUCHES[save.settings.skin]?.voice);
    deed(state, "yowled");
    if (answerYowl(state, audio, () => deed(state, "rude")) && !practiceMode) save.progress.campaign.deeds.yowled ||= 1;
  }

  for (let i = yowls.length - 1; i >= 0; i--) {
    const yw = yowls[i];
    yw.x += yw.vx * dt;
    yw.life -= dt;
    let remove = yw.life <= 0;
    const heard = [];
    if (!remove && yowlMeets(level, world, yw, heard, enemies)) remove = true;
    for (const e of heard) if (e.type === "bell") strike(state, e.clock, audio.sfx);
    reactToWorld(state, heard, audio, inputManager.vibrate, inputManager.rumble);
    rememberEvents(state, heard);

    for (const e of enemies) {
      if (e.kind === "beetle") {
        if (!e.tucked && aabbOverlap(yw, e)) e.tucked = 1.6; // in he goes, no harm done
        continue;
      }
      if (e.alive && aabbOverlap(yw, e)) {
        e.hp = (e.hp || 1) - 1;
        e.hurtTimer = 0.16;
        remove = true;
        if (e.hp <= 0) {
          e.alive = false;
          e.beaten = { by: "yowl", t: 0, way: Math.sign(yw.vx) || 1 };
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
          if (boss && boss.active && boss.kind === "owl") {
            const dir = boss.x + boss.w * 0.5 >= bp.x ? 1 : -1;
            yowls.push({ x: bp.x, y: bp.y, w: 16, h: 16, vx: dir * 420, life: 0.9 });
          }
          audio.sfx.parry();
          break;
        }
      }
    }

    if (!remove && boss && canHit(boss) && aabbOverlap(yw, boss)) {
      remove = true;
      spawnParticles(particles, yw.x + 8, yw.y + 8, "#45e0d0", 8, 100);
      audio.sfx.stomp(2);
      if (hitBoss(boss, world)) bossShrugged(boss);
    }

    if (remove) yowls.splice(i, 1);
  }

  updateEnemies(enemies, level, dt, state.elapsed);
  for (const e of enemies) {
    if (!e.alive) continue;
    if (aabbOverlap(player, e)) {
      const how = touchEnemy(player, e);
      if (how === "spring") {
        player.vy = PHYSICS.BOUNCE_VEL;
        player.springing = true;
        player.airJumpsLeft = player.abilities.doubleJump ? 1 : 0;
        audio.sfx.spring(0.4);
        inputManager.vibrate(12);
        spawnParticles(particles, e.x + e.w * 0.5, e.y + 4, "#ffc24a", 8, 90);
      } else if (how === "stomp") {
        e.alive = false;
        e.beaten = { by: "stomp", t: 0, way: Math.sign(player.vx) || 1 };
        player.vy = PHYSICS.BOUNCE_VEL;
        player.airJumpsLeft = player.abilities.doubleJump ? 1 : 0;
        player.stompCombo += 1;
        state.score += 100 * player.stompCombo;
        spawnFloatingText(popups, e.x + e.w * 0.5, e.y - 4, player.stompCombo > 1 ? `×${player.stompCombo}  +${100 * player.stompCombo}` : "+100", player.stompCombo > 1 ? "#ffd447" : "#fff3cf");
        state.hitstop = 0.05;
        triggerShake(camera, 2, 0.12, save.settings.reducedMotion);
        spawnParticles(particles, e.x + e.w * 0.5, e.y + e.h * 0.5, "#fff3cf", 9, 130);
        audio.sfx.stomp(player.stompCombo);
      } else if (how === "hurt") {
        damagePlayer(1, null, e);
      }
    }
  }
  if (gameState !== state) return;
  if (player.onGround) player.stompCombo = 0;

  // Bosses. The Owl runs on world.owl; the other two have their own rhythm.
  if (boss?.active && !boss.passed) {
    const heard = [];
    stepBrain(boss, level, player, bossClouds, dt, state.elapsed, heard);
    if (heard.length) reactToWorld(state, heard, audio, inputManager.vibrate, inputManager.rumble);
    if (world.owl && boss.hurtTimer > 0) boss.hurtTimer = Math.max(0, boss.hurtTimer - dt);
    if (canHit(boss) && aabbOverlap(player, boss)) {
      const stomp = player.vy > 0 && player.prevY + player.h <= boss.y + 24;
      if (stomp) {
        player.vy = PHYSICS.BOUNCE_VEL;
        state.hitstop = 0.08;
        triggerShake(camera, 4, 0.2, save.settings.reducedMotion);
        audio.sfx.stomp(3);
        if (hitBoss(boss, world, stompWorth(boss))) bossShrugged(boss);
      } else if (bossBites(boss, world)) {
        damagePlayer(1, boss.state, boss);
      }
    }
    // On the root raft his breath is a lift, not a hit.
    if (player.standingPlatform?.id !== boss.sail && shotHits(player, bossClouds)) damagePlayer(1, boss.kind === "squirrel" ? "syrup" : bossClouds.find((c) => aabbOverlap(player, c))?.kind);
    if (gameState !== state) return;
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
    if (hazardHits(h, player, state.elapsed)) damagePlayer(1, null, h);
  }
  if (gameState !== state) return; // back at the lantern already

  // Soft falls catch every known miss; this is the net under the net.
  if (player.y > level.height + 120) {
    putDown(player, safeFooting(world.footing, level, world.footing.landed === false));
    world.footing.landed = false;
    snapToPlayer(camera, player);
  }

  // Coins & Pickups
  for (const c of level.coins || []) {
    // Near enough, and they come to him, going round once on the way.
    if (!c.collected && !save.settings.reducedMotion) {
      const dx = player.x + 6 - c.x;
      const dy = player.y + 7 - c.y;
      const d = Math.hypot(dx, dy);
      if (d < 44 && d > 4) {
        const k = (dt * 260 * (1 - d / 60)) / d;
        c.x += (dx - dy * 0.7) * k;
        c.y += (dy + dx * 0.7) * k;
      }
    }
    if (!c.collected && aabbOverlap(player, { x: c.x, y: c.y, w: 16, h: 16 })) {
      c.collected = true;
      state.coins += 1;
      state.score += 50;
      collectFish(state.feel, c.x + 8 - camera.x, c.y + 8 - camera.y);
      // A line of them climbs. Leave it a second and it starts again at the bottom.
      state.run = state.elapsed - (state.lastFish ?? -9) < 1.1 ? (state.run || 0) + 1 : 0;
      state.lastFish = state.elapsed;
      audio.sfx.coin(state.run);
    }
  }
  for (const pk of level.pickups || []) {
    if (!pk.collected && !pk.hidden && aabbOverlap(player, { x: pk.x, y: pk.y, ...(PARTY_SIZE[pk.kind] || { w: 20, h: 20 }) })) {
      pk.collected = true;
      pk.taken = 0;
      addFx(state, "star", pk.x + 10, pk.y + 8, { scale: 0.7 });
      spawnParticles(particles, pk.x + 10, pk.y + 8, "#ffd86b", 10, 100);
      if (pk.kind === "heart") {
        player.hp = Math.min(player.maxHp, player.hp + 1);
      } else if (pk.kind === "zoomies") {
        player.zoomiesTimer = 7.0;
      } else if (pk.kind === "shield") {
        player.shieldTimer = 10.0;
      } else if (pk.kind === "airDash") {
        player.abilities.airDash = true;
        if (!practiceMode) save.progress.abilities.airDash = true;
        showStageBanner("A s'more! In mid-air, press Dash", 5);
        state.companionCueTimer = 7;
        showCompanionCue({ who: "smudge", speaker: "Smudge, thinking", line: "(A s'more. There's a reason they call him the legendary S'mores Cat. With this much sugar in him he can dash in mid-air.)" });
      } else if (pk.kind === "doubleJump") {
        player.abilities.doubleJump = true;
        player.airJumpsLeft = 1;
        if (!practiceMode) save.progress.abilities.doubleJump = true;
        showStageBanner("A s'more! In mid-air, press Jump", 5);
        state.companionCueTimer = 7;
        showCompanionCue({ who: "smudge", speaker: "Smudge, thinking", line: "(Another s'more. That is twice the sugar. He can jump off nothing at all now.)" });
      } else if (PARTY_SIZE[pk.kind]) {
        const feast = pk.kind === "feast";
        const fish = feast ? 10 : 5;
        const mid = pk.x + PARTY_SIZE[pk.kind].w / 2;
        state.coins += fish;
        state.score += fish * 50;
        spawnFloatingText(popups, mid, pk.y - 6, `+${fish} FISH`, "#ffd86b");
        for (const colour of feast ? ["#ffd86b", "#ffb45c"] : ["#ff5a5a", "#4f9cf0", "#5fd06a", "#ffd447"]) spawnParticles(particles, mid, pk.y + 10, colour, 8, feast ? 90 : 170);
        if (feast) audio.sfx.purr();
        else for (let i = 0; i < 4; i++) setTimeout(() => audio.sfx.clink(3 + i), i * 90);
        inputManager.rumble("tap");
        showCompanionCue({ who: "smudge", speaker: "Smudge, thinking", line: feast ? "(A whole fish. On a plate. Up a tree. I have no questions.)" : "(They were looking at me.)" });
        state.companionCueTimer = 3.6;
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
      state.respawnId = cp.id ?? null;
      setHome(world.footing, cp);
      if (!practiceMode && cp.id) {
        save.progress.campaign.checkpointId = cp.id;
        persistSave();
      }
      // The lantern he starts beside lights quietly.
      if (state.elapsed > 0.5 && !state.feel.card) {
        spawnFloatingText(popups, cp.x + 8, cp.y - 14, "CHECKPOINT!", "#45e0d0");
        spawnParticles(particles, cp.x + 8, cp.y + 12, "#45e0d0", 9, 80);
        spawnParticles(particles, cp.x + 8, cp.y + 8, "#ffd86b", 6, 60);
        audio.sfx.checkpoint();
      }
    }
  }

  if (level.resonator && !level.resonator.activated && aabbOverlap(player, level.resonator)) {
    triggerResonatorReveal(state);
  }

  // Cowichan Bay Epilogue principal encounters
  if (level.isEpilogue) {
    // Fiddles all the way out. The song keeps its breath for the whale, and lands on the leap.
    const whale = whaleOf(level);
    if (whale?.t !== undefined && !state.pierTune) {
      state.pierTune = true;
      audio.setBgmTheme("sunrise", { saveOffset: false, melt: 0.25, from: SUNRISE_HIT - Math.max(0, WHALE.up - whale.t) });
    }
    for (const npc of BAY_PRINCIPALS) {
      if (joined(state, npc.id)) continue;
      if (Math.abs(player.x + player.w * 0.5 - npc.x) <= 34) {
        const seen = practiceMode
          ? (state.practiceBaySeen ||= [])
          : save.progress.campaign.bayPrincipalsSeen;
        const firstTime = !seen.includes(npc.id);
        if (firstTime) {
          seen.push(npc.id);
          if (!practiceMode) persistSave();
        }
        if (state.lastBayNpcId !== npc.id) {
          state.lastBayNpcId = npc.id;
          if (npc.hasBoxAndTimbit) {
            state.photoT = 0; // the camera makes its own noise when the bulb goes
          }
          showCompanionCue({ who: "bay", speaker: npc.speaker, line: bayLine(npc, save.progress.campaign, save.progress.fairies) }); state.companionCueTimer = 7;
        }
      }
    }
    // The end is there every time he walks to it, not only the first.
    const greeted = practiceMode ? (state.practiceBaySeen ||= []) : save.progress.campaign.bayPrincipalsSeen;
    const atTheEnd = atGoal(level, player);
    if (atTheEnd && goneToSee()) return visitDone();
    // Whoever he walked straight past has been walking behind him ever since. That counts.
    if (atTheEnd) for (const npc of BAY_PRINCIPALS) if (!greeted?.includes(npc.id)) greeted?.push(npc.id);
    if (atTheEnd && allBayPrincipalsSeen(greeted)) {
      playFilm(BUSINESS_AFTER.epilogue, () => playCutaway(stillEventFor("epilogue"), { onComplete: triggerStrandedStinger }));
      return;
    }
  }

  // Goal
  // When the Owl is about to carry him off, it does, even if he is already at the sign.
  const arrived = !state.leaving && !state.scriptedTransition && !level.isEpilogue && isGoalOpen(level, boss) && atGoal(level, player);
  // At the top of the squirrel's tree there is one more branch, and somebody on it, looking down. He looks up.
  if ((arrived || state.lookedUp) && level.owlAbove && (state.lookedUp || 0) < OWL_LOOK) {
    if (!state.lookedUp) Object.assign(state, { lookedUp: 0, lookX: player.x }), audio.real?.("hoot_1", { loud: 0.8, when: 0.9 });
    state.lookedUp += dt;
    Object.assign(player, { x: state.lookX, vx: 0 });
  } else if (arrived || (level.owlAbove && state.lookedUp && !state.leaving)) {
    state.leaving = true;
    closeIris(state.feel);
    const [noise, much] = CURTAIN_NOISE[level.levelId] || ["whoosh", 0.4];
    audio.sfx[noise](much);
    if (currentSectionIndex === LEVELS[currentLevelIndex].sections.length - 1) audio.sfx.flourish(level.levelId);
    else audio.sfx.checkpoint();
  }
  if (state.leaving && irisDone(state.feel)) {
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

  camera.maxY = level.views?.find((v) => player.x >= v.x && player.x < v.x + v.w)?.maxY;
  camera.steady = state.companionCueTimer > 0 || state.feel.card ? 0.3 : 1; // there are words to read
  updateCamera(camera, player, dt, state.lookedUp ? { x: 0, y: -132 } : glance(state, secretHint(state)) || (save.settings.reducedMotion || player.standingPlatform?.glide ? null : overTheEdge(player, level.platforms)));
  // Backing away is a move, so Less motion leaves it out.
  const wide = save.settings.reducedMotion ? 1 : wantedView(level, player);
  easeView(state, wide, dt);
  syncHud();
}

const stingerPlaces = {};
const stingerPlace = (view) => {
  const lvl = LEVELS[STINGER_VIEWS[view].levelIndex];
  return (stingerPlaces[view] ||= placeCast({ ...cloneLevel(lvl.sections[0]), id: lvl.id }));
};
/** The rail at the Bay with nobody on it, for the photograph. */
/** Whoever he is by now: his own coat, his hat, and whatever is still stuck to him. */
const inThePhoto = (x, feet) => {
  const skin = save.settings.skin === "classic" ? undefined : save.settings.skin;
  drawCast(ctx, "smudge", "sit", 0.2, x, feet, { skin });
  const a = gameState?.antics;
  if (!a) return;
  drawWorn(ctx, { ...gameState, world: null }, "sit", 0.2, x, feet, {});
};
const photoPlace = () => renderPlace(ctx, bundle, stingerPlace("waterfront"), STINGER_VIEWS.waterfront.camX, 0, () => {});

function render(alpha) {
  if (!bundle) return;
  newPicture();
  keepTime(audio.beat(), { calm: Boolean(save.settings.reducedMotion) });
  if (mode === "loading" && journey && picture("ss_valley_map")) {
    drawJourney(ctx, journey, Boolean(save.settings.reducedMotion));
  } else if (mode === "photo" && photo) {
    renderPhoto();
  } else if (mode === "title") {
    renderTitleScreen(ctx, titleState, Boolean(save.settings.reducedMotion), VIEW_W, VIEW_H, bundle, Boolean(save.settings.highContrast));
  } else if (mode === "stamp") {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  } else if (mode === "tvoff") {
    renderTitleScreen(ctx, titleState, Boolean(save.settings.reducedMotion), VIEW_W, VIEW_H, bundle, Boolean(save.settings.highContrast));
    drawTvOff(ctx, stamp.t, bundle.images.still_stamp_logo, VIEW_W, VIEW_H);
  } else if (mode === "roll" && roll) {
    renderSparkCreditsBackdrop(ctx, bundle, roll.calm, VIEW_W, VIEW_H);
    drawRoll(ctx, roll, VIEW_W, VIEW_H);
  } else if (mode === "credits") {
    renderSparkCreditsBackdrop(ctx, bundle, Boolean(save.settings.reducedMotion), VIEW_W, VIEW_H);
  } else if (mode === "cutaway" && cutawayState) {
    if (cutawayState.def.polaroid) drawPolaroidCard(ctx, bundle, cutawayState.t, cutawayState.reducedMotion, photoPlace, inThePhoto);
    else if (cutawayState.def.lookout) drawLookoutCard(ctx, cutawayState.t);
    else renderCutawayFallback(ctx, cutawayState, bundle, VIEW_W, VIEW_H);
  } else if (mode === "stinger" && stingerState) {
    renderStinger(ctx, stingerState, bundle, VIEW_W, VIEW_H, (view, cast) => {
      renderPlace(ctx, bundle, stingerPlace(view), STINGER_VIEWS[view].camX, stingerState.t, cast);
    });
  } else if (meanwhile && (mode === "interlude" || mode === "paused")) {
    drawMeanwhile(ctx, bundle, meanwhile, Boolean(save.settings.reducedMotion));
  } else if (mode === "throw" && throwScene) {
    renderThrowScene(ctx, bundle.images, throwScene, alpha);
  } else if (mode === "results" && results) {
    drawResults(ctx, results, VIEW_W, VIEW_H);
  } else if (mode === "limbs" && limbFlash) {
    drawLimbFlash(ctx, bundle, limbFlash, limbPlace, Boolean(save.settings.reducedMotion));
  } else if (mode === "flight" && flight) {
    drawFlight(ctx, bundle, flight, Boolean(save.settings.reducedMotion));
  } else if (gameState) {
    if (mode === "playing" && pace.sample(performance.now(), !document.hidden, gameState.level.name) && save.settings.detail !== "full") gameState.lowQuality = true;
    gameState.ghostNow = gameState.ghost ? ghostAt(gameState.ghost, gameState.runClock || 0) : null;
    paintBetween(gameState, alpha, () => renderGame(ctx, bundle, gameState, alpha));
    drawPhoto(ctx, bundle, gameState, photoPlace, Boolean(save.settings.reducedMotion));
    const p = closeness(gameState);
    if (p && p.zoom > 1.002) {
      // Lean in towards whatever just happened, then ease back out. Zooms the finished picture, so nothing in it can split.
      const cam = getCameraOffset(gameState.camera, alpha);
      const { zoom } = p;
      const w = VIEW_W / zoom;
      const h = VIEW_H / zoom;
      const k = canvas.width / VIEW_W;
      const fx = Math.max(0, Math.min(VIEW_W, p.x - cam.x)) / VIEW_W;
      const fy = Math.max(0, Math.min(VIEW_H, p.y - cam.y)) / VIEW_H;
      ctx.drawImage(canvas, (VIEW_W - w) * fx * k, (VIEW_H - h) * fy * k, w * k, h * k, 0, Math.round(p.drop || 0), VIEW_W, VIEW_H);
    }
    drawBars(ctx, gameState, VIEW_W, VIEW_H);
    drawEntrance(ctx, gameState, VIEW_W, VIEW_H);
    if (mode === "gust" && gust) {
      const cam = getCameraOffset(gameState.camera, alpha);
      drawGust(ctx, gust, { x: gameState.player.x + 14 - cam.x, y: gameState.player.y + gameState.player.h - cam.y, skin: save.settings.skin }, Boolean(save.settings.reducedMotion));
    }
  }

  window.__GAME_STATUS__ = {
    ready: true,
    mode,
    level: gameState ? gameState.level.id : null,
    levelId: gameState ? gameState.level.levelId : null,
    key: gameState ? gameState.level.key : null,
    x: gameState ? Math.round(gameState.player.x) : null,
    y: gameState ? Math.round(gameState.player.y) : null,
    low: gameState ? Boolean(gameState.input?.crouch) : null,
    yowls: gameState ? gameState.yowls.length : null,
    score: gameState ? gameState.score : 0,
    coins: gameState ? gameState.coins : 0,
    hp: gameState ? gameState.player.hp : null,
    activeTrack: audio.getActiveTrackId(),
    practiceMode,
  };
}

/** The party up the cedar: how big each thing is to walk into. */
const PARTY_SIZE = { feast: { w: 40, h: 26 }, balloons: { w: 24, h: 30 } };
const loop = createGameLoop({
  onUpdate: updateGame,
  onRender: render,
  // Whatever was half drawn is wiped, so the next picture starts clean.
  onFault: () => {
    canvas.width = VIEW_W;
    ctx.imageSmoothingEnabled = false;
  },
  onIdle: () => {
    syncHands();
    if (mode === "photo") return photoStep(1 / 60);
    if (mode !== "paused") return;
    stepMenu();
    if (els.pause.classList.contains("hidden")) return;
    mapOpen += 1 / 60;
    drawPauseMap();
  },
  // Coming back to the title, a film or the ending carries on. Coming back to play waits at the pause menu.
  shouldResume: () => mode !== "paused" && mode !== "photo",
  onPauseChange: (paused, reason) => {
    if (paused && reason === "visibility") {
      audio.pauseAll();
      if (mode === "stamp") els.stampVideo.pause();
      if (mode === "signoff") els.signoffVideo.pause();
      if (mode === "cutaway" && els.cutawayVideo && !els.cutawayVideo.paused) {
        els.cutawayVideo.pause();
      }
      if (inPlay()) {
        openPauseMenu();
      }
    } else if (!paused) {
      audio.resumeAll();
      if (mode === "signoff" && els.signoffVideo.src) els.signoffVideo.play().catch(() => {});
      if (mode === "stamp" && stamp && !stamp.asked && els.stampVideo.src) els.stampVideo.play().catch(() => {});
      if (mode === "cutaway" && cutawayState && !cutawayState.fallbackMode && !cutawayState.waiting && els.cutawayVideo?.paused) {
        els.cutawayVideo.play().catch(() => {});
      }
    }
  },
});

// Somebody has clicked on another window. He waits where he is, and so does everything else.
window.addEventListener("blur", () => {
  if (inPlay() && !loop.isPaused()) loop.setPaused(true, "visibility");
});

/* ---------- Photographs ---------- */
function openPhoto(from) {
  photo = { ...createPhoto(gameState.camera), from };
  mode = "photo";
  loop.setPaused(true);
  inputManager.clearAll();
  showOverlay(null);
  document.body.classList.add("taking-photo");
  els.photoBar.classList.remove("hidden");
  labelPhoto();
}
function leavePhoto() {
  const { from } = photo;
  photo = null;
  document.body.classList.remove("taking-photo");
  els.photoBar.classList.add("hidden");
  inputManager.clearAll();
  if (from === "paused") {
    mode = "paused";
    showOverlay(els.pause);
    document.getElementById("btn-photo").focus();
  } else resumePlay();
}
function labelPhoto() {
  const put = (id, action, words) => { document.getElementById(id).innerHTML = `${inputManager.getInputMode() === "touch" ? "" : buttonImg(action)} ${words}`; };
  put("photo-take", "confirm", "Keep this");
  put("photo-frame", "dash", FRAMES[photo.frame]);
  put("photo-closer", "yowl", photo.zoom ? `${CLOSER[photo.zoom]}× closer` : "Closer");
  put("photo-leave", "back", "Back");
}
function photoStep(dt) {
  const pad = inputManager.poll();
  const act = stepPhoto(photo, pad, gameState.level, dt) || (pad.photoPressed && photo.t > 0.2 ? "take" : null);
  if (act) photoDo(act);
}
function photoDo(act) {
  if (act === "leave") return leavePhoto();
  if (act === "frame") nextFrame(photo);
  else if (act === "closer") closer(photo, gameState.level);
  else if (act === "take" && photo.flash <= 0) {
    renderPhoto();
    const kept = addPhoto({ at: Date.now(), place: plainName(LEVELS[currentLevelIndex]), data: canvas.toDataURL("image/jpeg", 0.88) });
    audio.sfx.shutter();
    photo.flash = 1;
    showSaveNotice(kept.ok ? "Kept. It's in Extras, in the album." : "No room left for it on this device.");
    els.saveNotice.classList.toggle("is-good", kept.ok);
  }
  if (act !== "take") audio.sfx.uiTick();
  labelPhoto();
}
/** The same picture as ever, from where he is looking, without the words. */
function renderPhoto() {
  const cam = gameState.camera;
  const was = { x: cam.x, y: cam.y, prevX: cam.prevX, prevY: cam.prevY, shakeTime: cam.shakeTime };
  cam.x = cam.prevX = Math.round(Math.max(0, Math.min(Math.max(0, gameState.level.width - VIEW_W), photo.x)));
  cam.y = cam.prevY = Math.round(photo.y);
  cam.shakeTime = 0;
  gameState.photo = true;
  try {
    renderGame(ctx, bundle, gameState, 0);
  } finally {
    Object.assign(cam, was);
    gameState.photo = false;
  }
  const z = CLOSER[photo.zoom];
  if (z > 1) {
    const w = VIEW_W / z;
    const h = VIEW_H / z;
    const sx = Math.max(0, Math.min(VIEW_W - w, (VIEW_W - w) / 2 + photo.x - Math.max(0, Math.min(gameState.level.width - VIEW_W, photo.x))));
    ctx.drawImage(canvas, sx, (VIEW_H - h) / 2, w, h, 0, 0, VIEW_W, VIEW_H);
  }
  drawFrame(ctx, photo.frame, plainName(LEVELS[currentLevelIndex]), VIEW_W, VIEW_H);
  if (photo.flash > 0) {
    ctx.fillStyle = `rgba(255, 255, 255, ${(photo.flash * (save.settings.reducedMotion ? 0.3 : 0.85)).toFixed(2)})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}

/* ---------- Journeys, and the first four questions ---------- */
function openSlots() {
  const list = document.getElementById("slot-list");
  if (hasCommittedSave(save)) persistSave();
  list.replaceChildren(...slotCards(peekSlots(), {
    nameOf: (s) => plainName(LEVELS[resolveContinueTarget(s.progress).levelIndex]),
    placeOf: (s) => resolveContinueTarget(s.progress).levelIndex + 1,
    choose: (s) => {
      if (s.here) return leaveTo(els.title, "btn-continue");
      turnTo(s);
    },
  }));
  showOverlay(els.slots);
  (list.querySelector(".is-here:not(:disabled)") || list.querySelector("button:not(:disabled)"))?.focus();
}
function leaveTo(screen, focusId) {
  showOverlay(screen);
  const el = document.getElementById(focusId);
  (el?.offsetParent ? el : els.btnPlay).focus();
}
function turnTo(s) {
  if (hasCommittedSave(save)) persistSave();
  const mine = save.settings;
  const turned = useSlot(s.n);
  if (!turned.ok) return showSaveNotice(turned.message);
  save = loadSave();
  // A fresh journey starts with the comforts he already chose, and the ordinary coat.
  if (!s.save) save.settings = { ...structuredClone(mine), skin: "classic" };
  syncCaptionStyling();
  fitStage(save.settings);
  placeButtons(save.settings);
  audio.syncVolume();
  titleState.t0 = titleState.t;
  openTitle(getStorageStatus().reason === "corrupt");
}

let setupThen = null;
function openSetup(then) {
  setupThen = then;
  const s = save.settings;
  document.getElementById("set-bright").value = s.brightness;
  document.getElementById("set-bright-val").textContent = `${s.brightness}%`;
  document.getElementById("set-volume").value = Math.round(s.volume * 100);
  document.getElementById("set-volume-val").textContent = `${Math.round(s.volume * 100)}%`;
  document.getElementById("set-captions").value = s.captionSize;
  document.getElementById("set-motion").checked = s.reducedMotion;
  showOverlay(els.setup);
  document.getElementById("btn-setup-done").focus();
}
const setBrightness = (value, ...outputs) => {
  save.settings.brightness = Math.round(Number(value));
  for (const id of outputs) document.getElementById(id).textContent = `${save.settings.brightness}%`;
  applyLook(save.settings);
};

/** The map over Visit a Place: he trots to whichever one is being looked at. */
let levelsLook = null;
function drawLevelsMap(dt) {
  if (!levelsLook) return;
  levelsLook.t += dt;
  drawTrailMap(document.getElementById("levels-map"), bundle, levelsLook.vm, 0, levelsLook.t, Boolean(save.settings.reducedMotion));
}
function lookAtLevel(idx) {
  if (levelsLook?.idx === idx) return;
  levelsLook = { idx, t: 0, vm: buildJournalViewModel(LEVELS, save.progress.journal, idx, 0, save.progress.fairies) };
}

/** Left alone for a minute, the title remembers something he has done. Any touch and it is the title again. */
const CLIP_AFTER = 60;
let clipBroken = false;
function stopTitleClip() {
  if (!els.titleClip.src) return;
  els.titleClip.pause();
  els.titleClip.removeAttribute("src");
  els.titleClip.load();
  els.titleClip.classList.add("hidden");
  titleState.t0 = titleState.t - 14; // back on the table, and nearly bored again
}
function stepTitleClip() {
  if (els.titleClip.src) return;
  if (clipBroken || save.settings.reducedMotion || els.title.classList.contains("hidden") || titleState.transitioning || titleState.t - (titleState.t0 || 0) < CLIP_AFTER) return;
  const seen = MOMENTS.filter((m) => m.film && save.progress.collection?.moments?.includes(m.id));
  if (!seen.length) return;
  const m = seen[Math.floor(Math.random() * seen.length)];
  const v = els.titleClip;
  v.muted = true;
  v.src = lightOf(`./assets/media/moments/${m.id}.mp4`);
  v.onended = stopTitleClip;
  v.onerror = () => {
    if (!v.src) return;
    clipBroken = true;
    stopTitleClip();
  };
  v.onplaying = () => v.classList.remove("hidden");
  v.play().catch(stopTitleClip);
}

/** Something he has earned, slapped on in the corner. One at a time, and only when nothing is being said. */
let stickerRest = 1;
let stickerUp = 0;
function stepStickerNote(dt) {
  if (stickerUp > 0) {
    stickerUp -= dt;
    if (stickerUp <= 0) els.stickerNote.classList.add("hidden");
    return;
  }
  // Only while he is playing. Over the title it covered the menu.
  stickerRest -= dt;
  if (stickerRest > 0 || practiceMode || mode !== "playing" || !bundle?.images.ss_stickers || gameState?.postcard || gameState?.entrance) return;
  stickerRest = 1.5;
  const s = nextSticker(save);
  if (!s) return;
  persistSave();
  const c = els.stickerNote.querySelector("canvas");
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, c.width, c.height);
  drawSheet(g, "ss_stickers", s.cell, c.width / 2, c.height - 1, { scale: 2 });
  els.stickerNote.querySelector("span").textContent = s.name;
  els.stickerNote.classList.remove("hidden");
  audio.sfx.stamp();
  stickerUp = 3.4;
}

/* ---------- Extras: the pages ---------- */
let shopOpen = false;
const extras = createExtras({
  levels: LEVELS,
  getSave: () => save,
  getRecords: () => records,
  audio,
  clock: formatTime,
  actions: {
    moment(m) {
      const i = LEVELS.findIndex((l) => l.sections.some((s) => s.key === m.key));
      const sec = LEVELS[i].sections.findIndex((s) => s.key === m.key);
      const go = () => {
        startPractice();
        visit = { kind: "moment", page: "moments", all: true, at: m.scene ? null : { x: m.x, y: m.y } };
        if (m.scene === "throw") visitThrow(i);
        else startLevel(i, sec);
      };
      if (whenReady(i, go)) go();
    },
    remix(r) {
      goVisit({ kind: "remix", page: "harder", all: true, section: r.section, name: r.section.name, record: `remix_${r.levelId}` }, LEVELS.findIndex((l) => l.levelId === r.levelId), 0);
    },
    rematch(id) {
      const [l, s, at] = { otter: [2, 5], squirrel: [3, 4], owl: [5, 1, "cp_finale_crystals"] }[id];
      const cp = at && LEVELS[l].sections[s].checkpoints.find((c) => c.id === at);
      goVisit({ kind: "again", page: "harder", all: true, tricky: true, at: cp ? { x: cp.x, y: cp.y } : null, name: LEVELS[l].sections[s].boss.name, record: `again_${id}` }, l, s);
    },
    go(l, s) {
      goVisit({ kind: "place", page: "secret", all: true }, l, s);
    },
    meanwhile(id, page = "meanwhile") {
      startPractice();
      extras.leave();
      visit = { kind: "meanwhile", page };
      goMeanwhile(id, endVisit);
    },
    film(id) {
      startPractice();
      visit = { kind: "film", page: "gallery" };
      const play = () => playCutaway(id, { practiceOnly: true, onComplete: endVisit });
      if (whenReady(LEVELS.length - 1, play)) play();
    },
    readMakingOf() {
      if (keep(save, "scenes", "making")) persistSave();
    },
    buy(toy) {
      const c = save.progress.collection;
      if (fishLeft(save) < toy.price || !keep(save, "toys", toy.id)) return audio.sfx.uiBack();
      c.spent += toy.price;
      persistSave();
      audio.sfx.coin(6);
    },
  },
});
async function openShelf(page) {
  els.shelf.querySelector(".btn-close").textContent = page === "shop" ? "Bye" : "Back";
  await bundle.need(LEVELS.length).catch(() => {});
  extras.open(page);
  showOverlay(els.shelf);
  (els.shelf.querySelector("#shelf-body button") || els.shelf.querySelector(".btn-close")).focus();
}
/** He sat down in front of the stall. The world waits. */
function openShop() {
  shopOpen = true;
  mode = "paused";
  loop.setPaused(true);
  inputManager.clearAll();
  audio.sfx.bellRing();
  openShelf("shop");
}

function visitThrow(levelIndex) {
  startLevel(levelIndex, LEVELS[levelIndex].sections.length - 1);
  startThrowScene();
  showOverlay(null);
}

function populateLevels() {
  levelsLook = null;
  lookAtLevel(resolveContinueTarget(save.progress).levelIndex);
  els.levelGrid.innerHTML = "";
  LEVELS.forEach((lvl, idx) => {
    // Every level can be visited; its parts open up once he has been to them.
    const placeButton = (sectionIdx, label, className) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = className;
      btn.innerHTML = label;
      btn.addEventListener("click", () => goVisit({ kind: "place", page: "levels" }, idx, sectionIdx));
      return btn;
    };
    const card = document.createElement("div");
    card.className = "place-card";
    for (const when of ["focusin", "pointerenter"]) card.addEventListener(when, () => lookAtLevel(idx));
    card.appendChild(placeButton(0, `<strong>${lvl.name}</strong>`, "card-tile"));
    const parts = document.createElement("div");
    parts.className = "place-parts";
    lvl.sections.forEach((sec, i) => {
      if (i && save.progress.journal.visitedSections.includes(`${lvl.id}-${sec.index}`)) parts.appendChild(placeButton(i, sec.name, "place-part"));
    });
    if (lvl.levelId === "trees" && save.progress.journal.completedLegs.includes(lvl.id)) {
      const btn = placeButton(0, "The Throw", "place-part");
      const fresh = btn.cloneNode(true);
      fresh.addEventListener("click", () => {
        startPractice();
        visit = { kind: "place", page: "levels" };
        if (whenReady(idx, () => fresh.click())) visitThrow(idx);
      });
      parts.appendChild(fresh);
    }
    const mine = records[lvl.levelId];
    if (mine && !lvl.sections[0].exit?.includes?.("shore")) {
      const note = document.createElement("p");
      note.className = "place-record";
      note.textContent = [mine.time !== null ? `Best ${formatTime(mine.time)}` : "", `${mine.fish} of ${fishOf(lvl)} fish`, ...mine.stamps].filter(Boolean).join(" · ");
      card.appendChild(note);
    }
    if (parts.childNodes.length) card.appendChild(parts);
    els.levelGrid.appendChild(card);
  });
}

/** Something he can't have yet shakes its head and says why. */
function refuse(btn, why) {
  audio.sfx.uiBack();
  showSaveNotice(why);
  btn.classList.remove("is-no");
  void btn.offsetWidth;
  btn.classList.add("is-no");
}

function populateSkins() {
  els.skinsGrid.innerHTML = "";
  Object.values(SKINS).forEach((skin) => {
    const unlocked = isSkinUnlocked(skin.id, save.progress);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `card-tile${unlocked ? "" : " locked"}${save.settings.skin === skin.id ? " selected" : ""}`;
    if (!unlocked) btn.setAttribute("aria-disabled", "true"); // still reachable, so it can say what it wants
    btn.innerHTML = `<canvas class="coat-pic" width="120" height="76" aria-hidden="true"></canvas><strong>${skin.name}</strong><br><small>${unlocked ? (save.settings.skin === skin.id ? "Wearing it" : "Unlocked") : `Unlock: ${skin.unlock}`}</small>`;
    const g = btn.querySelector("canvas").getContext("2d");
    g.imageSmoothingEnabled = false;
    drawCast(g, "smudge", "idle", 1, 60, 74, { scaleX: 1.5, scaleY: 1.5, skin: skin.id });
    btn.addEventListener("click", () => {
      if (!unlocked) return refuse(btn, `Not yet. ${skin.unlock}.`);
      save.settings.skin = skin.id;
      persistSave();
      populateSkins();
      els.skinsGrid.querySelector(".selected")?.focus();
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
  document.getElementById("opt-free-falls").checked = Boolean(s.freeFalls);
  document.getElementById("opt-soft-wind").checked = Boolean(s.softWind);
  document.getElementById("opt-one-button").checked = Boolean(s.oneButton);
  document.getElementById("opt-long-safety").checked = Boolean(s.longSafety);
  document.getElementById("opt-speed").value = String(s.gameSpeed || 1);
  document.getElementById("opt-contrast").checked = Boolean(s.highContrast);
  document.getElementById("opt-reduced-motion").checked = Boolean(s.reducedMotion);
  document.getElementById("opt-caption-size").value = s.captionSize || "medium";
  document.getElementById("opt-caption-bg").checked = s.captionBg !== false;
  document.getElementById("opt-ghost").checked = Boolean(s.pastRun);
  document.getElementById("opt-night").checked = Boolean(s.lateNight);
  document.getElementById("opt-playtest").checked = Boolean(s.playtest);
  document.getElementById("opt-testing").classList.toggle("hidden", !s.playtest);
  document.getElementById("opt-detail").value = s.detail || "auto";
  document.getElementById("opt-touch").value = s.touchControls || "auto";
  document.getElementById("opt-touch-size").value = String(s.touchSize);
  document.getElementById("opt-bright").value = s.brightness;
  document.getElementById("opt-bright-val").textContent = `${s.brightness}%`;
  document.getElementById("opt-picture").value = s.pictureSize;
  document.getElementById("opt-easy-read").checked = s.easyRead;
}

let listeningFor = null;
let listeningPad = null;
/** The controller's own list, only while there is one to press. */
function renderPadKeys() {
  const h = inputManager.isPlayStation() ? "playstation" : "xbox";
  document.getElementById("pad-part").classList.toggle("hidden", !inputManager.isPadConnected());
  const list = document.getElementById("pad-list");
  list.replaceChildren(...PAD_ACTIONS.map((a) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `key-row${listeningPad === a.id ? " is-listening" : ""}`;
    btn.dataset.action = a.id;
    btn.innerHTML = `<span>${a.name}</span><kbd>${listeningPad === a.id ? "press a button" : padFor(save.settings.padbinds, a.id).map((b) => padImg(b, h)).join(" ")}</kbd>`;
    btn.addEventListener("click", () => {
      listeningPad = a.id;
      renderPadKeys();
      document.getElementById("keys-note").textContent = `${a.name}: press the controller button you want. Pause leaves it as it is.`;
      list.querySelector(`[data-action="${a.id}"]`)?.focus();
    });
    return btn;
  }));
}
/** True while a button is being chosen, so it doesn't also do something. */
function catchPad(pad) {
  if (!listeningPad) return false;
  const leave = pad.pausePressed;
  if (!leave && !canBindPad(pad.padNew)) return true;
  const action = PAD_ACTIONS.find((a) => a.id === listeningPad);
  listeningPad = null;
  let note = "Left as it was.";
  if (!leave) {
    save.settings.padbinds = bindPad(save.settings.padbinds, action.id, pad.padNew);
    persistSave();
    note = `${action.name} is ${sayFace(padFace(inputManager.isPlayStation() ? "playstation" : "xbox", pad.padNew))} now.`;
  }
  renderPadKeys();
  document.getElementById("keys-note").textContent = note;
  document.querySelector(`#pad-list [data-action="${action.id}"]`)?.focus();
  return true;
}
function renderKeys(note = "Pick one, then press the key you want.") {
  document.getElementById("keys-note").textContent = note;
  const list = document.getElementById("keys-list");
  list.replaceChildren(...ACTIONS.map((a) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `key-row${listeningFor === a.id ? " is-listening" : ""}`;
    btn.dataset.action = a.id;
    const name = document.createElement("span");
    name.textContent = a.name;
    const keys = document.createElement("kbd");
    keys.textContent = listeningFor === a.id ? "press a key" : keysFor(save.settings.keybinds, a.id).map(keyName).join("  ");
    btn.append(name, keys);
    btn.addEventListener("click", () => {
      listeningFor = a.id;
      renderKeys(`${a.name}: press the key you want. Esc leaves it as it is.`);
      list.querySelector(`[data-action="${a.id}"]`)?.focus();
    });
    return btn;
  }));
}

/** Runs before everything else, so the key he is choosing doesn't also do something. */
function catchKey(e) {
  if (!listeningFor) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const action = ACTIONS.find((a) => a.id === listeningFor);
  const before = save.settings.keybinds;
  listeningFor = null;
  let note = "Left as it was.";
  if (e.code !== "Escape") {
    save.settings.keybinds = bindKey(before, action.id, e.code);
    note = save.settings.keybinds === before ? "That key is needed for something else. Try another." : `${action.name} is ${keyName(e.code)} now.`;
    persistSave();
  }
  renderKeys(note);
  document.querySelector(`#keys-list [data-action="${action.id}"]`)?.focus();
}

/** What he would be giving up. */
function journeySoFar() {
  const c = save.progress.campaign;
  const { levelIndex } = resolveContinueTarget(save.progress);
  const fairies = save.progress.fairies?.foundIds?.length || 0;
  const fish = fishTotal(c.left);
  return [`You are in ${plainName(LEVELS[levelIndex])}.`, fish ? `${fish} fish.` : "", fairies ? `${fairies} ${fairies === 1 ? "Fairy" : "Fairies"} found.` : ""].filter(Boolean).join(" ");
}

/** Which of the three here he has, counting this visit. */
const journeyNow = () => (practiceMode ? 1 : save.progress.campaign.journey || 1);
const secretsHere = () => {
  const { levelId } = LEVELS[currentLevelIndex];
  const had = secretsFound(levelId, save.progress.collection, journeyNow()).map((s) => s.id);
  return [...new Set([...had, ...(run?.secrets || [])])];
};

function pauseFish() {
  const lvl = LEVELS[currentLevelIndex];
  const here = gameState.level.coins.filter((c) => c.collected).length;
  const others = practiceMode ? 0 : fishIn({ ...save.progress.campaign.left, [`fish:${gameState.level.key}`]: 0 }, lvl);
  return `${others + here} of ${fishOf(lvl)} in ${plainName(lvl)}`;
}

function renderPauseJournal() {
  if (!els.pauseJournal) return;
  // In a Meanwhile part the map is still his, but the notes are theirs.
  const words = meanwhile ? [meanwhile.def.again[0], meanwhile.def.past?.[0] || ""] : ["Start This Part Again", "Carry Me Past This"];
  document.getElementById("btn-restart").textContent = words[0];
  document.getElementById("btn-carry").textContent = words[1];
  document.getElementById("btn-carry").classList.toggle("hidden", !words[1]);
  for (const id of ["btn-lantern", "btn-photo"]) document.getElementById(id).classList.toggle("hidden", Boolean(meanwhile));
  els.pauseMap.classList.toggle("hidden", Boolean(meanwhile));
  if (meanwhile) {
    els.pauseJournal.innerHTML = `<div class="journal-meta"><div><strong>Who:</strong> ${meanwhile.def.who}</div><div><strong>Where:</strong> ${meanwhile.def.where(meanwhile.s)}</div></div>`;
    return;
  }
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
    <div><strong>Fairies:</strong> ${vm.fairySummary}</div>
    <div><strong>Fish:</strong> ${pauseFish()}</div>
    <div><strong>Secrets:</strong> ${secretsHere().length} of ${SECRETS[LEVELS[currentLevelIndex].levelId].length}</div>
  </div>`;
  mapModel = vm;
  drawPauseMap();
}

let mapModel = null;
function drawPauseMap() {
  if (meanwhile) return;
  drawTrailMap(els.pauseMap, bundle, mapModel, currentSectionIndex / LEVELS[currentLevelIndex].sections.length, mapOpen, Boolean(save.settings.reducedMotion));
}

function resumePlay() {
  mode = meanwhile ? "interlude" : "playing";
  showOverlay(null);
  loop.setPaused(false);
  audio.resumeAll();
  syncTouchControlsVisibility();
}

/** Every menu, with keys or a controller: move, choose, go back. */
const turnSelect = (el, by) => {
  el.selectedIndex = (el.selectedIndex + by + el.options.length) % el.options.length;
  el.dispatchEvent(new Event("change", { bubbles: true }));
  menuFeel.moved();
};
let menuDir = 0;
let menuNext = 0;
function stepMenu() {
  const pad = inputManager.poll();
  const menu = [...document.querySelectorAll(".overlay-screen:not(.hidden)")].find((el) => el !== els.cutaway);
  if (!menu) return;
  if (mode === "title" && (pad.navX || pad.navY || pad.confirmPressed)) titleState.t0 = titleState.t;
  if (menu === els.checks) checks.watch(pad);
  if (menu === els.keys && catchPad(pad)) return;
  if (pad.pausePressed || pad.cancelPressed) {
    if (menu === els.pause) resumePlay();
    else if (menu === els.confirmNew) document.getElementById("btn-cancel-new")?.click();
    else if (menu === els.keys) document.getElementById("btn-keys-back").click();
    else if (menu === els.checks) document.getElementById("btn-checks-back").click();
    else if (menu === els.corrupt) document.getElementById("btn-corrupt-leave").click();
    else menu.querySelector(".btn-close")?.click();
    return;
  }
  const items = [...menu.querySelectorAll("button, input, select")].filter((el) => !el.disabled && el.offsetParent);
  const at = items.indexOf(document.activeElement);
  if (pad.confirmPressed) {
    if (items[at]?.tagName === "SELECT") turnSelect(items[at], 1);
    else if (at >= 0) items[at].click();
    else items[0]?.focus();
    return;
  }
  const side = Math.abs(pad.navX) > 0.5 ? Math.sign(pad.navX) : 0;
  const dir = Math.abs(pad.navY) > 0.5 ? Math.sign(pad.navY) : side;
  const now = performance.now();
  if (!dir) menuDir = 0;
  else if (dir !== menuDir || now > menuNext) {
    menuNext = now + (dir !== menuDir ? 380 : 130);
    menuDir = dir;
    const slider = at >= 0 && items[at].type === "range" && dir === side && !(Math.abs(pad.navY) > 0.5);
    if (items[at]?.tagName === "SELECT" && dir === side && Math.abs(pad.navY) <= 0.5) turnSelect(items[at], dir);
    else if (slider) {
      if (pad.inputMode !== "gamepad") return; // the browser already moves it for arrow keys
      items[at][dir > 0 ? "stepUp" : "stepDown"](5);
      items[at].dispatchEvent(new Event("input", { bubbles: true }));
      items[at].dispatchEvent(new Event("change", { bubbles: true }));
    } else if (items.length) {
      const next = items[at < 0 ? 0 : (at + dir + items.length) % items.length];
      next.focus();
      menuFeel.moved();
      next.scrollIntoView({ block: "nearest" });
    }
  }
}

function openPauseMenu() {
  mode = "paused";
  loop.setPaused(true);
  inputManager.clearAll();
  mapOpen = 0;
  renderPauseJournal();
  document.getElementById("btn-carry").classList.toggle("hidden", !meanwhile && !(run?.trouble?.n >= 5));
  showOverlay(els.pause);
  document.getElementById("btn-resume")?.focus();
}

function playNextSearchShortClip() {
  if (!searchShortQueue || searchShortQueue.length === 0) {
    searchShortQueue = null;
    mode = "title";
    endPractice();
    titleMusic();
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
  const clipIdx = 10 - searchShortQueue.length - 1;
  const stillId = SPARK_SEARCH_SHORT_STILLS[clipIdx] || "spark_biz_081";
  cs.def = {
    ...cs.def,
    src,
    stills: [{ start: 0, end: 4.0, imgId: stillId }],
    captions: [{ start: 0, end: 4, speaker: "Search Short", text: `Business Business Search Party (${10 - searchShortQueue.length}/10)` }],
    auto: searchShortQueue.length > 0, // a reel runs on by itself; its last picture waits like any other
  };
  cutawayState = cs;
  mode = "cutaway";
  hideStageBanner();
  beginScene();
  showOverlay(els.cutaway);
  const v = els.cutawayVideo;
  if (v && !cs.fallbackMode) {
    v.src = src;
    rollFilm(cs, v);
  }
}

function bindUI() {
  bindFullscreen({
    target: document.getElementById("app"),
    button: document.getElementById("btn-fullscreen"),
    notice: document.getElementById("fullscreen-note"),
    onResize: queueViewportFit,
  });
  refreshTitleMenu();

  // Glass ripple on Start / Continue focus
  [els.btnPlay, els.btnContinue].forEach((btn) => {
    btn?.addEventListener("focus", () => triggerGlassRipple(titleState));
  });

  els.btnPlay.addEventListener("click", () => {
    beginAgain();
  });

  els.btnOpening.addEventListener("click", () => {
    if (!skipFreshInputGuard) leaveOpeningCard();
  });
  // A key held down since the last screen counts for that screen only. Any fresh key turns the card.
  window.addEventListener("keydown", (e) => {
    if (mode !== "opening") return;
    if (e.repeat) {
      if (e.code === "Enter" || e.code === "Space") e.preventDefault();
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey || ["Tab", "ShiftLeft", "ShiftRight", "CapsLock"].includes(e.code)) return;
    e.preventDefault();
    e.stopImmediatePropagation(); // the press is spent here, or Escape would skip the film as well
    leaveOpeningCard();
  }, true);

  els.btnNewGame.addEventListener("click", () => {
    lastModalReturnFocusId = "btn-new-game";
    document.getElementById("confirm-journey").textContent = journeySoFar();
    document.getElementById("empty-journey").classList.toggle("hidden", !peekSlots().some((s) => s.empty && !s.here));
    document.getElementById("second-journey").classList.toggle("hidden", !finished(save));
    showOverlay(els.confirmNew);
    document.getElementById("btn-cancel-new")?.focus();
  });

  document.getElementById("btn-cancel-new").addEventListener("click", () => {
    showOverlay(els.title);
    els.btnNewGame?.focus();
  });

  document.getElementById("btn-confirm-new").addEventListener("click", () => beginAgain(1));
  document.getElementById("btn-second-journey").addEventListener("click", () => beginAgain(2));

  els.btnContinue.addEventListener("click", () => {
    audio.unlock();
    endPractice();
    visit = null;
    const { levelIndex, sectionIndex, checkpointId } = resolveContinueTarget(save.progress);
    const recap = previously(LEVELS[levelIndex].levelId, save.progress.campaign?.left);
    const resume = () => {
      startLevel(levelIndex, sectionIndex, null, checkpointId);
      if (!recap) return;
      showCompanionCue({ who: "smudge", speaker: "Previously, on Smudge", line: recap });
      gameState.companionCueTimer = 6;
    };
    const pendingEvent = save.progress.campaign?.pendingEventId;
    const owl = LEVELS.findIndex((l) => l.levelId === "owl_finale");
    const fall = () => playCutaway("ev_prevost_gust", { onComplete: () => startLevel(owl, 2) });
    const { now } = save.progress.campaign?.interlude || {};
    if (now) {
      // Left while somebody else was busy: them first, then whatever was coming after them.
      const from = LEVELS.find((l) => MEANWHILE_AFTER[l.levelId] === now.id);
      const picture = () => playCutaway(stillEventFor(from.levelId), { onComplete: resume });
      goMeanwhile(now.id, !from ? fall : from.exitFlash ? () => startLimbFlash(picture) : () => playCutaway(from.exitEventId, { onComplete: picture }));
      return;
    }
    if (pendingEvent === "ev_prevost_gust") return fall();
    if (pendingEvent) {
      // Left in the middle of a film: the film, then its picture, then on.
      const from = LEVELS.find((l) => l.exitEventId === pendingEvent);
      playCutaway(pendingEvent, { onComplete: from ? () => playCutaway(stillEventFor(from.levelId), { onComplete: resume }) : resume });
      return;
    }
    resume();
  });

  // His nose. Five times.
  const boops = {};
  canvas.addEventListener("pointerdown", (e) => {
    if (mode !== "title" || els.title.classList.contains("hidden") || els.title.classList.contains("is-cover")) return;
    const r = canvas.getBoundingClientRect();
    if (!onHisNose(titleState, ((e.clientX - r.left) / r.width) * VIEW_W, ((e.clientY - r.top) / r.height) * VIEW_H)) return;
    audio.unlock();
    audio.sfx.coin((boops.at?.length || 0) % 6);
    if (!boop(boops, performance.now() / 1000)) return;
    audio.sfx.powerup();
    openShelf("secret");
  });
  let extrasFocus = "btn-levels";
  els.extras.addEventListener("click", (e) => {
    if (e.target.id?.startsWith("btn-")) extrasFocus = e.target.id;
  });
  document.getElementById("shelf-buttons").append(...extras.buttons(openShelf));
  document.getElementById("btn-slots").addEventListener("click", () => {
    lastModalReturnFocusId = "btn-slots";
    openSlots();
  });
  document.getElementById("btn-empty-journey").addEventListener("click", () => {
    const free = peekSlots().find((s) => s.empty && !s.here);
    if (!free) return;
    turnTo(free);
    beginAgain(1);
  });
  document.getElementById("set-bright").addEventListener("input", (e) => setBrightness(e.target.value, "set-bright-val"));
  document.getElementById("set-volume").addEventListener("input", (e) => {
    save.settings.volume = Number(e.target.value) / 100;
    document.getElementById("set-volume-val").textContent = `${e.target.value}%`;
    audio.syncVolume();
  });
  document.getElementById("set-captions").addEventListener("change", (e) => {
    save.settings.captionSize = e.target.value;
    syncCaptionStyling();
  });
  document.getElementById("set-motion").addEventListener("change", (e) => {
    save.settings.reducedMotion = e.target.checked;
    syncCaptionStyling();
  });
  document.getElementById("btn-setup-done").addEventListener("click", () => {
    save.settings.setUp = true;
    persistSave();
    showOverlay(els.title);
    setupThen?.();
  });
  document.getElementById("opt-bright").addEventListener("input", (e) => {
    setBrightness(e.target.value, "opt-bright-val");
    persistSave();
  });
  document.getElementById("opt-picture").addEventListener("change", (e) => {
    save.settings.pictureSize = e.target.value;
    fitStage(save.settings);
    persistSave();
  });
  let stopMoving = null;
  document.getElementById("btn-buttons").addEventListener("click", () => {
    showOverlay(els.buttons);
    stopMoving?.();
    stopMoving = moveButtons(save.settings, persistSave);
    document.getElementById("btn-buttons-done").focus();
  });
  document.getElementById("opt-touch-size").addEventListener("change", (e) => {
    save.settings.touchSize = Number(e.target.value) || 1;
    placeButtons(save.settings);
    persistSave();
  });
  document.getElementById("btn-buttons-reset").addEventListener("click", () => {
    save.settings.touchPlaces = {};
    save.settings.touchSize = 1;
    document.getElementById("opt-touch-size").value = "1";
    placeButtons(save.settings);
    persistSave();
  });
  document.getElementById("btn-photo").addEventListener("click", () => openPhoto("paused"));
  for (const [id, act] of [["photo-take", "take"], ["photo-frame", "frame"], ["photo-closer", "closer"], ["photo-leave", "leave"]]) {
    document.getElementById(id).addEventListener("click", (e) => {
      e.currentTarget.blur(); // so Enter means the picture, not the button
      if (photo) photoDo(act);
    });
  }
  canvas.addEventListener("pointermove", (e) => {
    if (!photo || !e.buttons) return;
    const k = VIEW_W / canvas.clientWidth / CLOSER[photo.zoom];
    look(photo, gameState.level, -e.movementX * k, -e.movementY * k);
  });
  document.getElementById("btn-extras").addEventListener("click", () => {
    lastModalReturnFocusId = "btn-extras";
    showOverlay(els.extras);
    document.getElementById("btn-levels")?.focus();
  });

  document.getElementById("btn-watch-opening").addEventListener("click", () => {
    startPractice();
    const film = () => playCutaway("ev_start_film", {
      practiceOnly: true,
      onComplete: () => {
        mode = "title";
        endPractice();
        titleMusic();
        showOverlay(els.extras);
        document.getElementById("btn-watch-opening")?.focus();
      },
    });
    showOpeningCard(film);
  });

  document.getElementById("btn-search-short").addEventListener("click", () => {
    startPractice();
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
    const beenThere = Boolean(save.progress.campaign?.creditsReached);
    els.creditsNote?.classList.toggle("hidden", !beenThere);
    els.btnCreditsWaterfront?.classList.toggle("hidden", !beenThere);
    const knocked = messMade(save.progress.campaign?.left);
    const line = document.getElementById("credits-knocked");
    line.classList.toggle("hidden", !knocked);
    line.textContent = `Things knocked over: ${knocked}`;
    showWhoFor();
    showOverlay(els.credits);
  });
  els.btnCreditsWaterfront?.addEventListener("click", () => {
    endPractice();
    visit = null;
    startLevel(LEVELS.length - 1, 0);
  });

  document.querySelectorAll(".btn-close").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.close === "screen-buttons") {
        stopMoving?.();
        stopMoving = null;
        syncTouchControlsVisibility();
        showOverlay(els.options);
        document.getElementById("btn-buttons").focus();
      } else if (shopOpen) {
        shopOpen = false;
        resumePlay();
      } else if (btn.dataset.close === "screen-shelf" || ["screen-levels", "screen-skins", "screen-tutorial"].includes(btn.dataset.close)) {
        if (btn.dataset.close === "screen-shelf") extras.leave(), titleMusic();
        if (btn.dataset.close === "screen-shelf" && extras.page === "secret") {
          showOverlay(els.title);
          refreshTitleMenu();
          return;
        }
        showOverlay(els.extras);
        document.getElementById(extrasFocus)?.focus();
      } else if (mode === "paused") {
        showOverlay(els.pause);
      } else if (mode === "credits") {
        mode = "title";
        titleMusic();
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
    if (inPlay()) openPauseMenu();
  });
  document.getElementById("btn-resume").addEventListener("click", resumePlay);
  document.getElementById("btn-lantern").addEventListener("click", () => {
    showOverlay(null);
    loop.setPaused(false);
    backToLantern(gameState.player.hp);
  });
  const askThem = (what) => {
    meanwhile.def[what][1](meanwhile);
    meanwhile.lines.length = 0;
    meanwhileIO.keep();
    resumePlay();
  };
  document.getElementById("btn-carry").addEventListener("click", () => (meanwhile ? askThem("past") : carryPast()));
  document.getElementById("btn-restart").addEventListener("click", () => (meanwhile ? askThem("again") : startLevel(currentLevelIndex, currentSectionIndex)));
  document.getElementById("btn-pause-options").addEventListener("click", () => {
    syncOptionControls();
    showOverlay(els.options);
  });
  document.getElementById("btn-quit-title").addEventListener("click", () => {
    playtest.note("quit", gameState?.level.key, gameState?.player.x);
    if (visit) return endVisit();
    if (meanwhile) closeMeanwhile();
    mode = "title";
    endPractice();
    loop.setPaused(false);
    hideStageBanner();
    showPress(null);
    titleMusic();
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

  document.getElementById("opt-touch").addEventListener("change", (e) => {
    save.settings.touchControls = e.target.value;
    syncTouchControlsVisibility();
    persistSave();
  });
  window.addEventListener("keydown", catchKey, true);
  const closeKeys = () => {
    listeningFor = null;
    syncOptionControls();
    showOverlay(els.options);
    document.getElementById("btn-keys").focus();
  };
  document.getElementById("btn-keys").addEventListener("click", () => {
    listeningPad = null;
    renderKeys();
    renderPadKeys();
    showOverlay(els.keys);
    document.querySelector("#keys-list button").focus();
  });
  document.getElementById("btn-keys-back").addEventListener("click", closeKeys);
  document.getElementById("btn-keys-reset").addEventListener("click", () => {
    listeningFor = null;
    listeningPad = null;
    save.settings.keybinds = {};
    save.settings.padbinds = {};
    persistSave();
    renderKeys("All back to the usual ones.");
    renderPadKeys();
  });
  document.getElementById("btn-corrupt-leave").addEventListener("click", () => {
    showOverlay(els.title);
    refreshTitleMenu();
  });
  document.getElementById("btn-corrupt-reset").addEventListener("click", () => {
    const done = resetCorrupt();
    if (done.ok) persistSave();
    showSaveNotice(done.ok ? "Old save set aside. This one is new." : done.message);
    showOverlay(els.title);
    refreshTitleMenu();
  });

  document.getElementById("opt-detail").addEventListener("change", (e) => {
    save.settings.detail = e.target.value;
    if (gameState) gameState.lowQuality = wantsLight();
    persistSave();
  });
  let checksFromTitle = false;
  document.addEventListener("keydown", (e) => {
    if (e.code !== "KeyT" || !e.shiftKey || els.options.classList.contains("hidden")) return;
    const tools = document.getElementById("opt-testing");
    tools.classList.toggle("hidden");
    if (!tools.classList.contains("hidden")) tools.scrollIntoView({ block: "nearest" });
  });
  document.getElementById("btn-checks").addEventListener("click", () => {
    checksFromTitle = mode === "title";
    checks.open(checksFromTitle);
    showOverlay(els.checks);
    document.querySelector("#checks-sounds button").focus();
  });
  document.getElementById("btn-checks-back").addEventListener("click", () => {
    if (checksFromTitle) titleMusic();
    showOverlay(els.options);
    document.getElementById("btn-checks").focus();
  });
  document.getElementById("btn-rumble").addEventListener("click", () => checks.rumble());
  document.getElementById("btn-notes-save").addEventListener("click", () => checks.save());
  // Gone is gone, so it asks: the first press only turns the button into a question.
  const clearNotes = document.getElementById("btn-notes-clear");
  let sure = 0;
  clearNotes.addEventListener("click", () => {
    if (performance.now() < sure) {
      sure = 0;
      checks.clear();
      clearNotes.textContent = "Cleared";
      return;
    }
    sure = performance.now() + 5000;
    clearNotes.textContent = "Clear them for good?";
  });
  clearNotes.addEventListener("blur", () => { sure = 0; clearNotes.textContent = "Clear the notes"; });

  document.getElementById("opt-speed").addEventListener("change", (e) => {
    save.settings.gameSpeed = Number(e.target.value) || 1;
    persistSave();
  });

  const toggleMap = {
    "opt-muted": "muted",
    "opt-vibration": "vibration",
    "opt-autorun": "autoRun",
    "opt-free-falls": "freeFalls",
    "opt-soft-wind": "softWind",
    "opt-one-button": "oneButton",
    "opt-long-safety": "longSafety",
    "opt-contrast": "highContrast",
    "opt-reduced-motion": "reducedMotion",
    "opt-caption-bg": "captionBg",
    "opt-easy-read": "easyRead",
    "opt-ghost": "pastRun",
    "opt-night": "lateNight",
    "opt-playtest": "playtest",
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
    if (e.code === "Escape" && activeDialog && activeDialog !== els.cutaway) {
      e.preventDefault(); // stepMenu does the closing, once per press
      return;
    }
  });
}

/** Shows the title, or first asks what to do about a save that can't be read. */
function openTitle(corrupt) {
  mode = "title";
  els.title.classList.toggle("is-cover", !corrupt && titleState.cover < COVER_FOR - 0.5); // nothing to press behind the cover
  if (titleState.cover !== 0) titleMusic(); // otherwise after the film. Heard at once where that is allowed, or from the first click or key
  showOverlay(els.title);
  refreshTitleMenu();
  if (corrupt) {
    showOverlay(els.corrupt);
    document.getElementById("btn-corrupt-leave").focus();
  }
}

async function init() {
  syncCaptionStyling();
  placeButtons(save.settings);
  bindUI();
  const initialStorage = getStorageStatus();
  if (!initialStorage.ok && initialStorage.message && initialStorage.reason !== "corrupt") {
    showSaveNotice(initialStorage.message);
  }
  // The Mac shut the page to get its memory back: straight to his last lantern, not all the way round again.
  const back = new URLSearchParams(location.search).has("back") && initialStorage.reason !== "corrupt";
  if (back) history.replaceState(null, "", location.pathname);
  // The title needs level 1's pictures, and they arrive behind the stamp. The rest come while he is
  // still looking at the menu; whichever level needs them early will ask again, and say so.
  // Tablets can use a desktop user agent and a wide viewport; neither is evidence
  // that image decoding has desktop memory headroom. Preserve all image assets.
  const touchDevice = navigator.maxTouchPoints > 0 || window.matchMedia("(any-pointer: coarse)").matches;
  const loadOptions = { maxImageLoads: touchDevice ? 8 : 16, onProgress: showStartupProgress };
  // A font is cosmetic; a stalled font response must never block entering the game.
  loadLettering().catch(() => {});
  let fetching = null;
  function fetchStartingPictures() {
    if (bundle) return Promise.resolve();
    if (!fetching) {
      startupProgress = null;
      fetching = loadAssetBundle("./assets/manifest.json", 1, loadOptions).then((b) => {
        bundle = b;
        bundle.rest().catch(() => {});
      }).finally(() => { fetching = null; });
    }
    return fetching;
  }
  fetchStartingPictures().catch(() => {});
  loop.start();
  const arriveAt = () => {
    openTitle(initialStorage.reason === "corrupt");
    if (back && !els.btnContinue.classList.contains("hidden")) els.btnContinue.click();
  };
  const begin = () => {
    mode = "loading";
    waitFor(fetchStartingPictures, arriveAt);
  };
  if (back) begin();
  else playStamp(begin);
}

init().then(() => window.dispatchEvent(new Event("westcat:boot-ready"))).catch((err) => {
  console.error("Game startup failed:", err);
  window.dispatchEvent(new CustomEvent("westcat:boot-error", {detail: err?.name || "Error"}));
});
// Playing with no connection: on the real page only, or when asked for by name on this machine.
if ("serviceWorker" in navigator && (location.protocol === "https:" || new URLSearchParams(location.search).has("offline"))) {
  addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
