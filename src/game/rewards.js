/**
 * What he has to show for it: medals, stickers, souvenirs, toys, offended portraits and one big
 * painting. No drawing and no DOM. Everything is worked out from the save, so nothing is ever
 * lost by closing the game, and nothing here opens or shuts a single door on the journey.
 */
import { keep } from "./collection.js";
import { deed, didIt } from "./deeds.js";
import { fishTotal } from "./left_behind.js";
import { ALL_SECRETS } from "./secrets.js";

export const PLACES = ["office", "downtown", "river", "trees", "trestle", "owl_finale"];

/* ---------- Medals ---------- */
/** Any whole run gets one. The time on the poster gets gold, half as long again gets silver. */
export function medalFor(time, par, whole) {
  if (!whole || !(par > 0) || !Number.isFinite(time)) return null;
  return time <= par ? "gold" : time <= par * 1.5 ? "silver" : "bronze";
}
export const MEDAL_CELL = { bronze: 8, silver: 9, gold: 10, none: 11 }; // in ss_ui_pieces

/* ---------- Souvenirs: one from every place, on the office windowsill ---------- */
export const SOUVENIRS = [
  { id: "office", name: "His own nameplate", line: "Technically it belongs to the company." },
  { id: "downtown", name: "A small caboose", line: "It has never rolled away. Not once." },
  { id: "river", name: "Some river", line: "There's a fish in it. The fish is fine with this." },
  { id: "trees", name: "Syrup", line: "The squirrel doesn't know." },
  { id: "trestle", name: "Most of a bridge", line: "It came with instructions. He sat on them." },
  { id: "owl_finale", name: "One ordinary feather", line: "Under glass. Not the crystal one. This one was a present." },
  { id: "epilogue", name: "A lantern from the Bay", line: "Still lit. Nobody knows how to turn it off." },
  { id: "everything", name: "The S'more", line: "The legendary one." },
];
const FAIRY_COUNT = 6;
/** Starting again must not take anything back, so what a journey proves is written down apart from it. */
export function bringForward(save) {
  const c = save.progress.campaign || {};
  if (c.stingerSeen) keep(save, "scenes", "finished");
  for (const id of save.progress.fairies?.foundIds || []) keep(save, "fairies", id);
  for (const p of PORTRAITS) if ((c.bossesCleared || []).some((k) => p.keys.includes(k))) keep(save, "bosses", p.id);
}
export const finished = (save) => Boolean(save.progress.campaign?.stingerSeen || save.progress.collection?.scenes?.includes("finished"));
const fairiesMet = (save) => Math.min(FAIRY_COUNT, new Set([...(save.progress.collection?.fairies || []), ...(save.progress.fairies?.foundIds || [])]).size);
export function hasSouvenir(id, save) {
  const p = save.progress;
  if (id === "everything") return allSecrets(save) && fairiesMet(save) >= FAIRY_COUNT;
  if (id === "epilogue") return finished(save);
  return Boolean(p.levels?.[PLACES.indexOf(id) + 1]?.cleared);
}

/** What the title should put out. */
export function onShow(save) {
  const c = save.progress.collection || {};
  return {
    souvenirs: SOUVENIRS.flatMap((s, i) => (hasSouvenir(s.id, save) ? [i] : [])), toys: c.toys || [], mural: allSecrets(save), gold: ALL_SECRETS.every((s) => c.secrets?.includes(`${s.id}_2`)),
  };
}

/* ---------- The mural: every secret is a piece of it ---------- */
export const allSecrets = (save) => ALL_SECRETS.every((s) => save.progress.collection?.secrets?.includes(s.id));
export const pieceOf = (id) => ALL_SECRETS.findIndex((s) => s.id === id);
export const MURAL = { across: 7, down: 3 };

/* ---------- Toys: what fish are for ---------- */
export const TOYS = [
  { id: "ball", name: "Ball", price: 40, line: "It is a ball." },
  { id: "mouse", name: "Wind-up mouse", price: 80, line: "It goes two inches and stops. So does he." },
  { id: "duck", name: "The manager", price: 120, line: "A rubber duck. It has a title." },
  { id: "bus", name: "The Number 7", price: 160, line: "Small, blue, and on time for once." },
  { id: "whale", name: "Small whale", price: 220, line: "Mostly the big one's idea." },
  { id: "fish", name: "A fish made of fish", price: 300, line: "He could have just kept the fish." },
];

/* ---------- Portraits of the people he got past ---------- */
export const PORTRAITS = [
  { id: "otter", keys: ["river_6"], sheet: "ss_otter_moves", cell: 3, name: "The Eggplant Otter", line: "\"I was going easy on him.\"" },
  { id: "squirrel", keys: ["trees_5"], sheet: "ss_squirrel_attacks", cell: 15, name: "The Maple Syrup Squirrel", line: "\"It's not a stain. It's a finish.\"" },
  { id: "owl", keys: ["owl_finale_1", "owl_finale_2", "owl_finale_3"], sheet: "ss_owl_ground", cell: 3, name: "The Crystalline Owl", line: "\"I don't want to talk about the cliff.\"" },
];
export const hasPortrait = (p, save) => (save.progress.campaign?.bossesCleared || []).some((k) => p.keys.includes(k)) || Boolean(save.progress.collection?.bosses?.includes(p.id));

/* ---------- The big moments ---------- */
/** Where each begins, so it can be gone back to. `film` is the clip the title plays when it is bored. */
export const MOMENTS = [
  { id: "domino", key: "office2", name: "The Domino Floor", at: 3040, x: 3040, y: 274, film: true },
  { id: "avalanche", key: "office3", name: "The Quarterly Reports", at: 1420, x: 1296, y: 754 },
  { id: "caboose", key: "duncan3", name: "The Runaway Caboose", at: 4400, x: 4200, y: 1094, film: true },
  { id: "awnings", key: "duncan5", name: "Every Awning on the Street", at: 3500, x: 3288, y: 594 },
  { id: "salmon", key: "river4", name: "The Salmon Run", at: 5500, x: 5304, y: 274, film: true },
  { id: "logdrive", key: "river4", name: "The Log Drive", at: 9500, x: 9272, y: 274 },
  { id: "breath", key: "river6", name: "The Last Breath", at: 1400, x: 48, y: 274 },
  { id: "trunk", key: "trees3", name: "Down the Hollow Trunk", at: 290, x: 330, y: 130 },
  { id: "flood", key: "trees4", name: "The Syrup Flood", at: 4760, x: 4584, y: 130, film: true },
  { id: "throw", key: "trees5", name: "The Throw", scene: "throw" },
  { id: "gale", key: "trestle4", name: "The Paper Gale", at: 1700, x: 1552, y: 162 },
  { id: "fogtrain", key: "trestle4", name: "The Fog Train", at: 4170, x: 3784, y: 162, film: true },
  { id: "eclipse", key: "owl1", name: "The Eclipse", at: 3420, x: 3224, y: 274, film: true },
  { id: "enormous", key: "owl1", name: "The Enormous Miss", at: 6500, x: 6340, y: 274 },
  { id: "dive", key: "owl2", name: "The Dive", at: 6500, x: 6104, y: 694, film: true },
  { id: "lanterns", key: "bay", name: "Lantern Night", at: 2700, x: 2300, y: 274, film: true },
  { id: "whale", key: "bay", name: "The Whale", at: 7170, x: 6900, y: 274, film: true },
];
/** The one he has just walked into, if he hasn't had it before. */
export function stepMoments(state, save) {
  const mid = state.player.x + 14;
  for (const m of MOMENTS) {
    if (m.key !== state.level.key || !m.at || mid < m.at || mid > m.at + 700) continue;
    if (keep(save, "moments", m.id)) return m;
  }
  return null;
}

/* ---------- Thirty silly stickers ---------- */
const got = (save, shelf, what) => Boolean(save.progress.collection?.[shelf]?.includes(what));
const secret = (id) => (s) => got(s, "secrets", id);
const moment = (id) => (s) => got(s, "moments", id);
const many = (what, n = 1) => (s) => didIt(s.progress.campaign, what) >= n;
const left = (key) => (s) => Boolean(s.progress.campaign?.left?.[key]);
/** In the order of the picture. `how` is only ever a hint. */
export const STICKERS = [
  { id: "steps", name: "Left a meeting", how: "Leave a meeting.", when: (s) => (s.progress.unlockedLevel || 1) > 1 },
  { id: "ignoring", name: "Not listening", how: "Sit with your back to all of it. For a while.", when: many("sat") },
  { id: "clean", name: "Picked clean", how: "Every fish in one part. Every one.", when: many("clean_plate") },
  { id: "spill", name: "It was like that", how: "Knock over thirty things.", when: many("knocked", 30) },
  { id: "early", name: "Unreasonably early", how: "One gold medal.", when: (s) => Object.values(s.progress.collection?.medals || {}).includes("gold") },
  { id: "box", name: "If it fits", how: "Free box.", when: secret("box") },
  { id: "gull", name: "Rude to a goose", how: "Tell some birds what you think of them.", when: many("rude", 5) },
  { id: "otter", name: "Regards, the otter", how: "Get past somebody in red briefs.", when: left("otter") },
  { id: "syrup", name: "Sticky situation", how: "Get past somebody covered in syrup.", when: left("squirrel") },
  { id: "wrongowl", name: "The wrong owl", how: "He's in the Making Of. He was very nice about it.", when: (s) => got(s, "scenes", "making") },
  { id: "captain", name: "Captain", how: "Be followed by somebody very small.", when: many("duckling") },
  { id: "crab", name: "It does weddings", how: "Have your picture taken by an expert.", when: secret("crab") },
  { id: "car", name: "Paw prints on the paint", how: "Sit on the Number 7.", when: many("bus") },
  { id: "soaked", name: "Weather happened", how: "Get properly wet.", when: many("soaked") },
  { id: "caboose", name: "Not my train", how: "Borrow a caboose.", when: moment("caboose") },
  { id: "salmon", name: "Upstream", how: "Use a fish as a step.", when: moment("salmon") },
  { id: "treeeyes", name: "Somebody's home", how: "Knock on a tree. Loudly.", when: secret("hole") },
  { id: "fogtrain", name: "Nobody said anything", how: "Stand still for a train that isn't there.", when: moment("fogtrain") },
  { id: "tie", name: "Lost property", how: "Walk past eight things somebody misses.", when: many("found_lost", 8) },
  { id: "eclipse", name: "Who turned that off", how: "Be somewhere dark at noon.", when: moment("eclipse") },
  { id: "whale", name: "Dry, somehow", how: "Stand beside a whale.", when: moment("whale") },
  { id: "lantern", name: "Lantern night", how: "Be at the Bay when the lights come on.", when: moment("lanterns") },
  { id: "doughnut", name: "It wasn't a trap", how: "Shout into a crab trap.", when: secret("trap") },
  { id: "chair", name: "The fifth chair", how: "Run along the top of an office.", when: moment("domino") },
  { id: "snail", name: "In no hurry", how: "Finish a place very, very slowly.", when: many("slow") },
  { id: "song", name: "Sang the whole way", how: "Yowl a hundred times.", when: many("yowled", 100) },
  { id: "marshmallow", name: "How you get the name", how: "Sit where it's warm.", when: secret("smore") },
  { id: "bedtime", name: "Up past bedtime", how: "Play when you should be asleep.", when: many("late") },
  { id: "trophy", name: "Six medals", how: "One from every place.", when: (s) => PLACES.every((p) => s.progress.collection?.medals?.[p]) },
  { id: "legend", name: "The legendary S'mores Cat", how: "Find everything.", when: allSecrets },
];
/** The next one he has just earned and hasn't been given. One at a time, so each gets its moment. */
export function nextSticker(save) {
  const i = STICKERS.findIndex((s) => !got(save, "stickers", s.id) && s.when(save));
  if (i < 0) return null;
  keep(save, "stickers", STICKERS[i].id);
  return { ...STICKERS[i], cell: i };
}

/** The quiet things he does that nobody else counts. True when one was new enough to write down. */
export function watchHim(state) {
  const did = (state.did ??= {});
  const once = (what, when) => {
    if (did[what] || !when) return false;
    did[what] = true;
    deed(state, what);
    return true;
  };
  const got = [
    once("sat", state.feel.still > 25),
    once("bus", state.player.onGround && state.player.standingPlatform?.look === "bus"),
    once("soaked", (state.wet || 0) > 0.7),
    once("late", new Date().getHours() < 5),
    once("clean_plate", state.level.coins?.length >= 10 && state.level.coins.every((c) => c.collected)),
  ];
  return got.some(Boolean);
}

/* ---------- How much of it all ---------- */
export function totals(save) {
  const c = save.progress.collection || {};
  const parts = [
    ["Secrets", ALL_SECRETS.filter((s) => c.secrets?.includes(s.id)).length, ALL_SECRETS.length],
    ["Fairies", fairiesMet(save), FAIRY_COUNT],
    ["Stickers", STICKERS.filter((s) => c.stickers?.includes(s.id)).length, STICKERS.length],
    ["Medals", PLACES.filter((p) => c.medals?.[p]).length, PLACES.length],
    ["Souvenirs", SOUVENIRS.filter((s) => hasSouvenir(s.id, save)).length, SOUVENIRS.length],
    ["Big moments", MOMENTS.filter((m) => c.moments?.includes(m.id)).length, MOMENTS.length],
    ["Portraits", PORTRAITS.filter((p) => hasPortrait(p, save)).length, PORTRAITS.length],
  ];
  const share = parts.reduce((n, [, a, b]) => n + Math.min(1, a / b), 0) / parts.length;
  return { parts, percent: Math.floor(share * 100), fish: fishTotal(save.progress.campaign?.left) };
}
