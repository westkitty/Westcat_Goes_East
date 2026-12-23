/**
 * What turns up along the way: the four coworkers' belongings (one each, each time in a worse
 * state), notice boards that know how it is going, posters in the office, where the Fairy has
 * got to with his house, a friend at the edge of the picture, and what people say about it all.
 */
import { readingTime } from "../ui/reading.js";
import { isPlatformSolid } from "../engine/physics.js";
import { drawCast } from "./cast.js";
import { deed, didIt } from "./deeds.js";
import { fishTotal, brokenLimbs, messMade } from "./left_behind.js";
import { box } from "./pieces.js";
import { drawSheet } from "./sheets.js";
import { sway } from "./sway.js";

const INK = "#1c1626";
const [SHOE, CASE, PHONE, TIE] = [0, 4, 8, 12];
/** [room, x, picture, words, look for the floor below this height] */
export const BELONGINGS = {
  office2: [["The tidy person", 660, SHOE, "(A shoe. Somebody left in a hurry, on one foot.)"]],
  office3: [["The door", 90, PHONE, "\"Your call is important to us. You are number nine in the queue.\"", 700]],
  duncan2: [["Closing time", 120, CASE, "(A briefcase. The agenda is locked inside. So is the key.)"]],
  duncan4: [["Two buses", 160, TIE, "(A tie. Somebody is starting to enjoy this.)"]],
  duncan5: [["Full of rain", 470, PHONE + 1, "\"You are number eight in the queue.\" (It's been dropped. It's still on hold.)"]],
  river2: [["Changing logs", 100, SHOE + 1, "(The same shoe. It got here before he did.)"]],
  river4: [["The rapids", 60, PHONE + 2, "(Under water, faintly) \"You are number four in the queue.\""]],
  river5: [["A big breath", 40, CASE + 1, "(The same briefcase. They've tried opening it with a rock.)"]],
  trees2: [["Two ways to break it", 60, TIE + 1, "(The tie got up the tree. The person didn't.)"]],
  trees4: [["The pantry", 110, SHOE + 2, "(The shoe has put down roots.)", 1000]],
  trestle1: [["The whole bridge", 700, CASE + 2, "(Open at last. Every page says \"see over\".)"]],
  trestle3: [["Second pier", 130, TIE + 2, "(They've started marking the way with ties. It's the way they came.)"]],
  owl1: [["Ridge trail", 560, SHOE + 3, "(Somebody has moved into the shoe. It's a good shoe.)", 900]],
  owl2: [["Juniper springs", 60, TIE + 3, "(Casual Friday.)"]],
  owl3: [["Set down", 560, CASE + 3, "(The briefcase is under new management.)"]],
  bay: [["The shops", 90, PHONE + 3, "\"Hello! Thank you for holding. How may I help—\" (The crab hangs up.)"]],
};
/** [room, x, poster, words]. The posters get better as the cat gets further away. */
export const BOARDS = {
  duncan1: [["The station", 800, 2, "LOST CAT. (Drawn by somebody who has never seen one.)"]],
  river1: [["The marsh", 130, 3, "LOST CAT. Reward: one sandwich. (It's a better picture. It's a worse reward.)", 0]],
  trees1: [["The bow", 240, 4, "HAVE YOU SEEN THIS CAT? (Everybody has torn off a phone number. It's the number that's on hold.)", 900]],
  trestle1: [["The whole bridge, for real", 640, 5, "WANTED. For a meeting. (Somebody has crossed out \"for a meeting\".)"]],
  owl1: [["Ridge trail", 440, 6, "SMUDGE: THE MAN, THE CAT, THE LEGEND. Fan club meets Tuesdays. (He isn't a man.)", 900]],
  bay: [["The shops", 420, 7, null]],
};
/** Where on the painted wall behind the room: [across, down, which]. No words needed. */
const POSTERS = {
  office1: [[300, 142, 0], [945, 142, 5]], office2: [[420, 128, 6]], office3: [[250, 168, 4], [400, 128, 1], [830, 128, 2]],
};

const roomOf = (level, name) => level.rooms?.find((r) => r.name === name);
function floorAt(level, x, from = 0) {
  const tops = level.platforms.filter((p) => isPlatformSolid(p) && !p.push && !p.glide && !p.kind && !p.sink && !p.spring && x > p.x + 6 && x < p.x + p.w - 6 && p.y > from).map((p) => p.y);
  return tops.length ? Math.min(...tops) : null;
}
const put = (level, list) => (list || []).flatMap(([name, dx, cell, text, from]) => {
  const room = roomOf(level, name);
  const y = room && floorAt(level, room.x + dx, from);
  return y == null ? [] : [{ x: room.x + dx, y, cell, text }];
});

export function attachStrays(level, campaign = {}) {
  level.lost = put(level, BELONGINGS[level.key]);
  level.boards = put(level, BOARDS[level.key]);
  for (const b of level.boards) b.text ??= bayBoard(campaign);
  const f = level.fairy;
  level.camp = null;
  if (f && FAIRY_IDS.includes(f.id)) {
    for (const dx of [-46, 46, 0]) {
      const y = floorAt(level, f.x + dx, f.y);
      if (y !== null && y - f.y < 150) { level.camp = { x: f.x + dx, y, step: FAIRY_IDS.indexOf(f.id) }; break; }
    }
  }
  return level;
}
function bayBoard(c) {
  const said = [c.graffitiTagged && "He did the pink wall in Duncan.", fishTotal(c.left) >= 40 && `He ate ${fishTotal(c.left)} fish.`, brokenLimbs(c.left) > 2 && "He owes the forest some branches."].filter(Boolean);
  return `SMUDGE WAS HERE. ${said[0] || "He's here now."} Please stop looking for him. He's fine.`;
}

/* ---------- What people say ---------- */
/** [is it true?, what they say]. The first true one that hasn't been said yet. */
const SAYS = {
  street: [
    ["wet", (c, s) => s.wet > 0 && "\"Has he been IN something?\""],
    ["hat", (c, s) => Number.isFinite(s.antics?.hat) && "\"Nice hat.\" \"That's a cat.\" \"Nice hat, though.\""],
    ["mess", (c) => messMade(c.left) >= 5 && `"That's him. That's the one who knocked over ${messMade(c.left)} things and left."`],
    ["fish", (c) => fishTotal(c.left) >= 30 && `"${fishTotal(c.left)} fish, they say. On his own."`],
    ["none", () => "\"Was that a cat?\" \"He looked like he had an appointment.\""],
    ["none2", () => "\"Four people in suits just asked me which way is east.\""],
  ],
  dexter: [
    ["otter", (c) => c.left?.otter === "passed" && "\"You didn't hit the otter. Good.\""],
    ["otter", (c) => c.left?.otter === "beaten" && "\"I heard the otter. So did everybody.\""],
    ["fell", (c) => didIt(c, "fell") >= 4 && `"You've fallen off ${didIt(c, "fell")} things. I counted."`],
    ["hat", (c, s) => Number.isFinite(s.antics?.hat) && "\"You're wearing something. I can hear it.\""],
    ["mess", (c) => messMade(c.left) >= 10 && `"${messMade(c.left)} things hit the floor in that office. One was expensive."`],
    ["duck", (c, s) => s.antics?.duck?.met && s.level.levelId !== "river" && "\"There was a duckling. You know what you did.\""],
  ],
  ember: [
    ["yarn", (c) => Object.keys(c.left || {}).some((k) => k.startsWith("yarn:")) && "\"You pushed that yarn the WHOLE way? ... I'm not impressed.\""],
    ["limbs", (c) => brokenLimbs(c.left) >= 2 && `"You broke ${brokenLimbs(c.left)} branches. I was going to sit on one of those."`],
    ["hat", (c, s) => Number.isFinite(s.antics?.hat) && "\"Take the hat off.\" (She looks again.) \"No. Keep it.\""],
    ["fish", (c) => fishTotal(c.left) >= 20 && `"${fishTotal(c.left)} fish. I'd have got the rest."`],
    ["mess", (c) => messMade(c.left) >= 5 && `"${messMade(c.left)} things knocked over. Amateur."`],
    ["fell", (c) => didIt(c, "fell") >= 2 && "\"I saw you fall in. I didn't laugh.\" (She laughed.)"],
  ],
};
export function remark(who, campaign, state) {
  const left = campaign.left || {};
  for (const [id, words] of SAYS[who]) {
    const line = !left[`said:${who}:${id}`] && words(campaign, state);
    if (line) return { id: `said:${who}:${id}`, line };
  }
  return null;
}

/** "Previously, on Smudge": only for somebody who has been away for most of a day. */
const PREVIOUSLY = {
  office: "A meeting began. A cat ended it.", downtown: "He left a meeting and took a street. The street hasn't recovered.", river: "He met a river. They did not get on.", trees: "He went up a tree on purpose. Something up there has syrup.",
  trestle: "He found a very tall bridge, and somebody else's paperwork.", owl_finale: "An owl asked where he was going. He looked at a beetle.", epilogue: "He got there. Nobody asked him to do anything. He's staying.",
};
export const minutesNow = () => Math.floor(Date.now() / 60000);
export function previously(levelId, left, now = minutesNow()) {
  const last = left?.["last:visit"];
  if (!Number.isFinite(last) || now - last < 18 * 60) return null;
  const n = messMade(left);
  return `${PREVIOUSLY[levelId] || ""}${n >= 5 ? ` Things knocked over so far: ${n}.` : ""}`;
}

/* ---------- One step ---------- */
export function stepStrays(state, dt, say, { sfx, campaign, keep }) {
  const { level, player } = state;
  const mid = player.x + player.w / 2;
  const feet = player.y + player.h;
  stepPeek(state, dt);
  if (state.companionCueTimer > 0) return;
  const speak = (cue, seconds) => {
    state.companionCueTimer = readingTime(cue.line, seconds);
    say(cue);
  };
  for (const it of level.lost || []) {
    if (it.told || Math.abs(mid - it.x) > 34 || Math.abs(feet - it.y) > 60) continue;
    it.told = true;
    deed(state, "found_lost");
    if (it.cell >= PHONE && it.cell < TIE) sfx.alarm?.();
    return void speak({ who: "smudge", speaker: "Lost property", line: it.text }, 4.6);
  }
  for (const b of level.boards || []) {
    if (b.told || Math.abs(mid - b.x) > 46 || Math.abs(feet - b.y) > 60) continue;
    b.told = true;
    return void speak({ who: "memo", speaker: "Notice board", line: b.text }, 5);
  }
  if (state.remarked || !campaign) return;
  // Whoever is beside him, if they have something to say about it.
  const friend = (level.companions || []).find((c) => SAYS[c.who] && c.triggered && Math.abs(c.x - mid) < 170 && Math.abs(c.y - player.y) < 120);
  const passer = !friend && (state.street?.people || []).find((q) => Math.abs(q.x - mid) < 60 && Math.abs(q.y - feet) < 60 && q.fright <= 0);
  if (!friend && !passer) return;
  const got = remark(friend ? friend.who : "street", campaign, state);
  if (!got) return;
  state.remarked = true;
  keep(got.id);
  speak(friend ? { who: friend.who, speaker: friend.who === "dexter" ? "Dexter" : "Ember", line: got.line } : { who: "smudge", speaker: "Somebody in the street", line: got.line }, 4.4);
}

/* ---------- Somebody at the edge of the picture ---------- */
const PEEKS = new Set(["office2", "duncan2", "duncan4", "river2", "river5", "trees2", "trees4", "trestle1", "trestle4"]);
function stepPeek(state, dt) {
  const { level, player, feel } = state;
  if (!PEEKS.has(level.key)) return;
  const p = (state.peek ??= { t: 0, done: false });
  if (p.done) return;
  if (!p.t) {
    // Only when nothing else is going on, and never at the very start.
    if (player.x < level.width * 0.3 || feel.still < 1.1 || state.world?.show) return;
    p.t = 0.001;
    p.side = player.facing;
  }
  p.t += dt;
  if (p.t > 3.6 || (feel.still === 0 && p.t > 0.8 && p.t < 3)) p.t = Math.max(p.t, 3);
  if (p.t > 3.6) p.done = true;
}
/** Where his eyes should go while it is there. */
export const peekAt = (state) => {
  const p = state.peek;
  if (!p?.t || p.done) return null;
  return { x: state.player.x + p.side * 250, y: state.player.y - 40 };
};
export function drawPeek(ctx, state, vw, t) {
  const p = state.peek;
  if (!p?.t || p.done) return;
  const inn = Math.min(1, p.t / 0.7) * Math.min(1, (3.6 - p.t) / 0.6);
  const x = p.side > 0 ? vw + 30 - inn * 40 : -30 + inn * 40;
  drawCast(ctx, "timbit", "idle", t, x, 178 + sway(3) * 5, { flip: p.side > 0, alpha: 0.62 * Math.max(0, inn) });
}

/* ---------- Where the Fairy has got to ---------- */
const FAIRY_IDS = ["fairy_business_business", "fairy_duncan_station", "fairy_cowichan_trail", "fairy_climbing_trees", "fairy_kinsol_bluff", "fairy_tzouhalem_ridge"];
/** Six small scenes and no words: he packs, he travels, he builds, and there is a second chair. */
function drawCamp(ctx, step, x, y, t, calm) {
  const b = (c, ax, ay, w, h) => box(ctx, c, x + ax, y + ay, w, h);
  const case_ = (ax, ay = 0) => { b(INK, ax - 9, ay - 12, 18, 12); b("#a5622f", ax - 8, ay - 11, 16, 10); b("#d9a05b", ax - 8, ay - 11, 16, 2); b("#fbf3df", ax - 5, ay - 7, 4, 3); b("#d9628a", ax + 2, ay - 6, 3, 2); b(INK, ax - 3, ay - 14, 6, 2); };
  const chair = (ax) => { b(INK, ax - 5, -13, 3, 13); b(INK, ax - 5, -7, 11, 3); b(INK, ax + 3, -6, 3, 6); b("#e8c06a", ax - 4, -12, 1, 11); b("#e8c06a", ax - 4, -6, 9, 1); };
  const lamp = (ax, ay) => { b("#ffd65a", ax - 1, ay, 3, 3); b("#fff6c8", ax, ay + 1, 1, 1); };
  if (step === 0) {
    // One suitcase. And a drawing of a house.
    case_(0); b(INK, 13, -17, 15, 17); b("#fbf3df", 14, -16, 13, 15); b("#c4553d", 17, -11, 7, 1); b("#c4553d", 18, -12, 5, 1); b("#c4553d", 19, -13, 3, 1); b("#3d5a8c", 18, -10, 1, 6); b("#3d5a8c", 23, -10, 1, 6); b("#3d5a8c", 18, -4, 6, 1);
  } else if (step === 1) {
    // The suitcase, a leaf for an umbrella, and a map the right way up.
    case_(0); b("#3f6b34", -1, -30, 2, 18); b(INK, -13, -35, 27, 7); b("#6fae4c", -12, -34, 25, 5); b("#9ad06a", -12, -34, 25, 1); b("#fbf3df", 13, -6, 14, 5); b("#c4553d", 16, -4, 7, 1); b("#c4553d", 22, -5, 2, 2);
  } else if (step === 2) {
    // Everything he owns got wet.
    case_(-10); b("#6b4a34", 2, -26, 2, 26); b("#6b4a34", 34, -26, 2, 26); b("#fbf3df", 3, -25, 32, 1); const s = calm ? 0 : Math.round(sway(1) * 1.5); b("#6fae4c", 8 + s, -24, 7, 9); b("#fde047", 18 + s, -24, 4, 7); b("#fde047", 25 + s, -24, 4, 7); b("#fde047", 17 + s, -18, 3, 2); b("#fde047", 24 + s, -18, 3, 2);
  } else if (step === 3) {
    // Wood. A small ladder. A plan.
    b(INK, -14, -6, 26, 6); b("#d5a267", -13, -5, 24, 2); b("#b98348", -13, -3, 24, 2); b(INK, -10, -11, 20, 5); b("#d5a267", -9, -10, 18, 3); b("#e8c06a", 16, -27, 2, 27); b("#e8c06a", 25, -27, 2, 27); for (let i = 0; i < 5; i++) b("#e8c06a", 16, -24 + i * 5, 10, 1);
  } else {
    // Four walls, then a roof, then somebody else's chair.
    const done = step === 5;
    b(INK, -16, -23, 32, 23); b("#e9c48e", -15, -22, 30, 22); for (let i = 0; i < 3; i++) b("#c99b62", -15, -17 + i * 6, 30, 1); b(INK, -3, -14, 9, 14); b(done ? "#c4553d" : "#5a3a24", -2, -13, 7, 13);
    if (done) {
      for (let i = 0; i < 7; i++) b(i % 2 ? "#c4553d" : "#a63f2c", -20 + i * 2, -25 - i * 2, 40 - i * 4, 2); b(INK, 8, -40, 5, 9); b(INK, -13, -16, 8, 8); b("#ffe08a", -12, -15, 6, 6); b(INK, -10, -15, 1, 6);
      if (!calm) for (let i = 0; i < 3; i++) { const u = (t * 0.3 + i / 3) % 1; ctx.globalAlpha *= 1 - u; b("#ffffff", 9 + Math.round(Math.sin(u * 6 + i) * 3), -42 - Math.round(u * 18), 3, 3); ctx.globalAlpha /= Math.max(0.01, 1 - u); }
      chair(26); chair(42); lamp(20, -16);
    } else { b("#d5a267", -16, -27, 2, 6); b("#d5a267", 14, -27, 2, 6); b("#d5a267", -16, -29, 32, 2); case_(28); chair(44); }
  }
}

/** Where Ember and Dexter would be. */
export const PLACES = [[5470, "#d98a4a", "#a9602c"], [5514, "#8d9bb0", "#5f6d84"]];

/* ---------- Pictures ---------- */
export function drawPosters(ctx, state, cam, vw) {
  for (const [x, y, cell] of POSTERS[state.level.key] || []) {
    // On the far wall, so they go by as slowly as the wall does.
    const sx = Math.round(x - cam.x * 0.12);
    if (sx < -40 || sx > vw + 40) continue;
    drawSheet(ctx, "ss_office_posters", cell, sx, y, {});
  }
}
export function drawStrays(ctx, state, cam, t, vw) {
  const { level } = state;
  const calm = Boolean(state.settings.reducedMotion);
  const seen = (o) => o.x - cam.x > -70 && o.x - cam.x < vw + 70;
  for (const b of level.boards || []) {
    if (!seen(b)) continue;
    const x = b.x - cam.x;
    const y = b.y - cam.y;
    drawSheet(ctx, "ss_notice_board", b.cell === 7 ? 1 : 0, x, y + 1);
    for (const [cell, dx] of b.cell === 7 ? [[6, -11], [7, 13]] : [[b.cell, 0]]) drawSheet(ctx, "ss_notice_board", cell, x + dx, y - 21, { scale: 0.5 });
  }
  if (level.camp && seen(level.camp)) drawCamp(ctx, level.camp.step, Math.round(level.camp.x - cam.x), Math.round(level.camp.y - cam.y), t, calm);
  if (level.key === "bay") for (const [ax, c, d] of PLACES) {
    // Two cushions, each with a dent in it. Nobody has moved them closer together.
    const x = Math.round(ax - cam.x);
    const y = Math.round(level.ground - cam.y);
    if (x < -40 || x > vw + 40) continue;
    box(ctx, INK, x - 17, y - 8, 34, 8);
    box(ctx, c, x - 16, y - 7, 32, 6);
    box(ctx, d, x - 9, y - 7, 18, 2);
    box(ctx, d, x - 16, y - 2, 32, 1);
  }
  for (const it of level.lost || []) {
    if (!seen(it)) continue;
    const ringing = it.cell === PHONE && !it.told && !calm && t % 2 < 0.8;
    drawSheet(ctx, "ss_lost_things", it.cell, it.x - cam.x + (ringing ? Math.round(Math.sin(t * 50)) : 0), it.y - cam.y + 1);
  }
}
