/**
 * The story, told while he is walking. Three things, none of which ever stops him:
 *   memos      pages from Business Business Inc., left along the way
 *   sightings  the four coworkers themselves, a long way back, still coming
 *   voices     somebody says something as he goes by
 * Words and places only. Nothing here is solid, scored or needed.
 */
import { drawVine } from "./bark.js";
import { readingTime } from "../ui/reading.js";
import { drawCoworker } from "../lab/draw.js";
import { isPlatformSolid } from "../engine/physics.js";
import { box, hash } from "./pieces.js";
import { drawSheet, loopCell } from "./sheets.js";

const INK = "#1c1626";
const MEMO = "Memo · Business Business Inc.";

/** Why he is here. One line under the name of each level. */
export const WHY = {
  office: "The shareholders' meeting is long. The door is open.",
  downtown: "Smudge is out. East looks nice.",
  river: "They've noticed he's gone. He's noticed the river.",
  trees: "The way east goes up. Something big is watching.",
  trestle: "The old railway goes east. So does he.",
  owl_finale: "Somebody wants to know where he's going.",
  epilogue: "This is far enough east.",
};

/** [room, x, words, look for the floor below this height] */
const MEMOS = {
  office1: [["The table", 604, "Shareholders' meeting, item 1: Smudge. We cannot start without item 1. Has anybody got item 1?"]],
  office2: [["Break room", 470, "To all staff: Smudge has left the meeting. He knocked over a glass and looked right at us."]],
  office3: [["The elevator", 690, "Nobody let the cat out. If the cat is out, go and get the cat.", 600]],
  duncan1: [["The station", 420, "Wanted for a meeting: one cat. Cream, blue eyes, won't come when called. Meeting moved to 1:00."]],
  duncan3: [["End of the line", 160, "He has been seen on a train, on a roof, and in a tree. Meeting moved to after lunch."]],
  duncan4: [["The bus", 250, "Take the Number 7. He is a cat. He can't outrun a bus."]],
  river1: [["The marsh", 700, "Shortcut: follow the river. How wet can it be?"]],
  river5: [["Log jam", 130, "The map is wet. Meeting moved to 2:00. Follow the paw prints."]],
  trees1: [["The cedar", 470, "He went UP. Meeting moved to 3:00. Bring other shoes.", 900]],
  trees4: [["*", 330, "Do not touch the syrup. Do not touch anybody who has touched the syrup.", 900]],
  trestle1: [["The whole bridge", 330, "Reminder: hold the agenda with BOTH hands."]],
  trestle4: [["The paper gale", 330, "Page 3 of 9. If found, please return to the four people chasing it."]],
  owl1: [["Ridge trail", 300, "To the owl: get in line. We would like something back too. It's a cat.", 900]],
  owl2: [["Give it back", 90, "Meeting moved to whenever he gets here."]],
  owl3: [["Set down", 300, "Shareholders' meeting moved to tomorrow. Everybody sit down for a minute."]],
};

/** [room, x, act, how far below the ground line they stand, what he makes of it] */
const SIGHTINGS = {
  office3: [["The quarterly reports", 520, "run", 0, "(Four people, running in office shoes. They've only just noticed the chair is empty.)"]],
  duncan3: [["The long block", 420, "chairs", 0, "(They've borrowed five office chairs. There are four of them. The fifth chair is for him.)"]],
  duncan4: [["The bus", 1330, "cart", 0, "(They missed the bus. They found a shopping cart.)"]],
  river4: [["Two lanes", 700, "swan", 2, "(It was the only boat left.)"]],
  trees4: [["Everything you broke", 60, "climb", -132, "(Still climbing. They've found the vines. The vines have found them.)"]],
  trestle1: [["The deck and the timbers", 1160, "handcar", -30, "(One of them is pumping. Three of them are managing.)"]],
  owl1: [["Ridge trail", 420, "donkey", 720, "(The donkey is in charge now. It's going better.)"]],
  bay: [["Paper boat", 200, "door", 2, "(They came in on a door. One shoe, no ties, a frog in the briefcase. They're only a day late.)"]],
  duncan1: [["Station Street", 760, "run", 0, "(Four people in office clothes, back by the station. They've noticed he's gone.)"]],
  duncan5: [["*", 900, "map", 0, "(The four of them again. They have a map. It's of somewhere else.)"]],
  river2: [["The fork", 420, "logs", 2, "(The four of them, on one log. They want him back for the meeting.)"]],
  river5: [["A big breath", 420, "logs", 2, "(Still coming. Wetter.)"]],
  trees2: [["On purpose", 330, "climb", -132, "(They've started up the tree. In those shoes.)"]],
  trestle2: [["*", 700, "wind", -30, "(They're on the bridge now. So is their paperwork.)"]],
  trestle4: [["The paper gale", 900, "wind", -30, "(There goes the rest of the agenda.)"]],
  owl2: [["Loose rock", 420, "map", 0, "(Four small people at the bottom of the mountain, looking up.)"]],
};

/** [room, x, who, speaker, words] */
const VOICES = {
  office1: [["The spill", 300, "smudge", "Smudge, thinking", "(They want him for the shareholders' meeting. He has been to one. He's going east.)"]],
  office2: [["The long window", 330, "smudge", "Smudge, thinking", "(Smudge has caused a small workplace disturbance. He's very proud.)"]],
  duncan1: [
    ["The station", 110, "smudge", "Smudge, thinking", "(Outside. Nobody is saying \"quarterly\". Keep going.)"],
    ["Station Street", 200, "local", "Somebody in the street", "\"I've always wanted to meet Smudge!\""],
    ["The bookshop", 340, "local", "The library cat", "\"Oh my God, it's Smudge!\"", "greycat"],
  ],
  duncan2: [["Through the café", 220, "local", "The barista", "\"I heard Smudge was here!\"", "barista"], ["Closing time", 120, "local", "Somebody in the street", "\"Wait... is that Smudge?\""]],
  duncan3: [
    ["The long block", 820, "local", "Somebody in the street", "\"That's actually Smudge!\""],
    ["The wrong alley", 90, "local", "A raccoon", "\"Oh my God, it's Smudge!\"", "raccoon"],
    ["End of the line", 250, "local", "The skipper", "\"Smudge! The bus goes east. That way. Can I tell people I met you?\""],
  ],
  duncan4: [["The bus", 400, "local", "Somebody in a yellow coat", "\"I can't believe he's here!\"", "yellowcoat"]],
  duncan6: [["Out of town", 90, "local", "Somebody in the street", "\"We've been smudged. It's the best thing on the block.\""]],
  river4: [["The bend", 250, "smudge", "Smudge, thinking", "(They found a boat. It isn't in the river. He'd better get on.)"]],
  trees4: [["Which one?", 90, "local", "A raccoon", "\"Careful up there. That squirrel's had far too much maple syrup.\"", "raccoon"]],
  river6: [["The far bank", 640, "local", "A deer", "\"He's kind of a jerk, isn't he?\"", "deer"], ["The otter", 330, "smudge", "Smudge, thinking", "(An otter, in red swimming briefs, waving an eggplant. He's in the way. Not for long.)"]],
  owl1: [
    ["Stand here", 40, "owl_npc", "The Owl", "\"I only want my feather. It makes the bridges. It's on YOUR back.\""],
    ["The old perches", 120, "owl_npc", "The Owl", "\"Hold still. WHERE are you GOING with it?\" (Smudge looks at a beetle.)"],
  ],
  owl2: [
    ["Loose rock", 90, "owl_npc", "The Owl", "\"You broke my trees. You took my feather. You haven't even NOTICED!\""],
    ["Wingbeats", 60, "owl_npc", "The Owl", "\"It's BLUE! It GLOWS! It's right BEHIND you!\""],
  ],
  owl3: [
    ["One last try", 40, "owl_npc", "The Owl", "\"Please. I'm very tired. I only want my feather.\""],
    ["Walk past", 40, "owl_npc", "The Owl", "\"...But where ARE you going?\""],
    ["Walk past", 250, "smudge", "Smudge, thinking", "(East. He was going east.)"],
  ],
  // They have been waiting for him. One at a time, and never all in the same place.
  bay: [
    ["The shops", 40, "local", "The skipper", "\"Smudge is here!\"", "skipper"],
    ["The market", 20, "local", "The fishmonger", "\"I can't believe he actually made it!\"", "fishmonger"],
    ["Paper boat", 60, "local", "Somebody in a yellow coat", "\"We've been waiting to meet you!\"", "yellowcoat"],
    ["The long pier", 240, "local", "Somebody behind him", "\"That's Smudge!\""],
    ["The long pier", 1780, "local", "Somebody dancing", "\"He made it!\""],
  ],
};

const roomOf = (level, name) => (name === "*" ? level.rooms?.[0] : level.rooms?.find((r) => r.name === name));

/** The top of the first thing he could stand on, looking down from `from`. */
function floorAt(level, x, from = 0) {
  const tops = level.platforms.filter((p) => isPlatformSolid(p) && !p.push && !p.glide && !p.kind && !p.sink && !p.spring && x > p.x + 6 && x < p.x + p.w - 6 && p.y > from).map((p) => p.y);
  return tops.length ? Math.min(...tops) : null;
}

/** Puts the words where they belong in a fresh copy of a level. */
export function attachStory(level) {
  const { key } = level;
  level.memos = (MEMOS[key] || []).flatMap(([name, dx, text, from]) => {
    const room = roomOf(level, name);
    const y = room && floorAt(level, room.x + dx, from);
    return y == null ? [] : [{ x: room.x + dx, y, text }];
  });
  level.sightings = (SIGHTINGS[key] || []).flatMap(([name, dx, act, up, line]) => {
    const room = roomOf(level, name);
    return room ? [{ x: room.x + dx, y: level.ground + up, act, line }] : [];
  });
  level.voices = (VOICES[key] || []).flatMap(([name, dx, who, speaker, line, by]) => {
    const room = roomOf(level, name);
    return room ? [{ x: room.x + dx, who, speaker, line, by }] : [];
  });
  return level;
}

export const storyFor = (key) => ({ memos: MEMOS[key] || [], sightings: SIGHTINGS[key] || [], voices: VOICES[key] || [] });

/** Whoever said it is the one who jumps. */
function excite(state, v, mid) {
  if (v.who !== "local") return;
  const near = (list) => (list || []).filter((q) => Math.abs(q.x - mid) < 340).sort((a, b) => Math.abs(a.x - mid) - Math.abs(b.x - mid))[0];
  if (v.by) {
    const n = near((state.neighbours || []).filter((q) => q.who === v.by));
    if (n) n.startled = 2.4;
    return;
  }
  const q = near(state.street?.people);
  if (q) q.charm = 2.5;
}

/** One voice at a time; whoever is talking is allowed to finish. */
export function stepStory(state, dt, say) {
  const { level, player } = state;
  const busy = state.companionCueTimer > 0;
  const speak = (it, cue, seconds) => {
    it.told = true;
    state.companionCueTimer = readingTime(cue.line, seconds);
    say(cue);
  };
  for (const s of level.sightings || []) {
    if (player.x > s.x - 330 && player.x < s.x + 640) s.t = (s.t || 0) + dt;
  }
  if (busy) return;
  const mid = player.x + player.w / 2;
  for (const m of level.memos || []) {
    if (!m.told && Math.abs(mid - m.x) < 40 && Math.abs(player.y + player.h - m.y) < 60) return void speak(m, { who: "memo", speaker: MEMO, line: m.text }, 5.2);
  }
  for (const v of level.voices || []) {
    if (!v.told && player.x >= v.x && player.x < v.x + 420) {
      excite(state, v, mid);
      return void speak(v, { who: v.who, speaker: v.speaker, line: v.line }, 4.8);
    }
  }
  for (const s of level.sightings || []) {
    if (!s.told && s.t > 0.6 && player.x > s.x - 200) return void speak(s, { who: "smudge", speaker: "Way back there", line: s.line }, 4.6);
  }
}

/* ---------- Pictures ---------- */

export function drawMemos(ctx, level, cam, t, calm) {
  for (const m of level.memos || []) {
    const x = Math.round(m.x - cam.x);
    const y = Math.round(m.y - cam.y);
    if (x < -40 || x > 2000) continue;
    const flap = calm ? 0 : Math.round(Math.sin(t * 3 + m.x) * 1.4);
    box(ctx, INK, x - 2, y - 30, 4, 30);
    box(ctx, "#8a5a34", x - 1, y - 29, 2, 29);
    box(ctx, INK, x - 11, y - 38, 22, 25);
    box(ctx, "#fbf3df", x - 10, y - 37, 20, 23 + (flap > 0 ? 1 : 0));
    box(ctx, "#3d5a8c", x - 8, y - 35, 16, 3);
    for (const d of [30, 27, 24]) box(ctx, "#a59c8c", x - 8, y - d, d === 24 ? 8 : 15, 1);
    // A paw print where a signature should be
    box(ctx, "#d9628a", x + 3, y - 21, 5, 4);
    for (const d of [2, 5, 8]) box(ctx, "#d9628a", x + d, y - 23, 2, 1);
    box(ctx, "#d8453c", x - 1, y - 39, 3, 3);
    if (!m.told && !calm) {
      const k = (t * 0.8 + m.x) % 2;
      if (k < 0.5) box(ctx, "#ffffff", x - 9 + Math.round(k * 34), y - 36, 2, 20);
    }
  }
}

const CREW = ["elder", "colleague", "junior", "presenter"];

/** What they are travelling in: [row of the sheet, where each of the four sits, how high, how fast it goes]. */
const RIDES = {
  chairs: [0, [-48, -24, 0, 24], -17, 15], cart: [1, [-24, -2, 8, 22], -15, 22], swan: [2, [-22, -8, 6, -34], -13, 8],
  handcar: [3, [-22, 22, -8, 8], -16, 26], donkey: [4, [-38, -56, -74, 44], 0, 7], door: [5, [-24, -8, 8, 24], -9, 6],
};

function crewAt(s, i, t) {
  const phase = t + i * 0.37;
  const base = { id: CREW[i], face: 1, dx: i * 26, dy: 0, pose: "stand" };
  if (s.act === "run") {
    const stumble = i === 2 && t % 5 > 3.6 && t % 5 < 4.2;
    return { ...base, dx: base.dx + Math.min(150, t * 17), pose: stumble ? "trip" : "run" };
  }
  if (s.act === "map") return { ...base, pose: ["point", "shrug", "talk", "talk"][(i + Math.floor(t * 0.3)) % 4], face: [1, -1, 1, -1][i] * (Math.sin(phase * 0.9) > 0 ? 1 : -1) };
  if (s.act === "logs") return { ...base, dy: Math.sin(t * 1.8 + i * 0.5) * 2, pose: i === 2 && t % 4 > 2.6 ? "despair" : ["wet", "squelch", "wet", "point"][i], face: i === 3 ? 1 : -1 };
  if (s.act === "climb") return { ...base, dy: -Math.abs(((t * 9 + i * 17) % 40) - 8) * (i % 2 ? 0.5 : 0.9), pose: "climb" };
  return { ...base, dx: base.dx - Math.sin(t * 1.3 + i) * 5, pose: Math.sin(t * 1.1 + i) > 0.55 ? "gasp" : "run" };
}

/** Behind everything he can touch. They are small because they are far. */
export function drawSightings(ctx, bundle, level, cam, t, vw, calm) {
  for (const s of level.sightings || []) {
    // Further off, so they slip by more slowly than the ground he is on.
    const x = Math.round(s.x - cam.x - (cam.x + 320 - s.x) * -0.35 - 60);
    const y = Math.round(s.y - cam.y);
    if (x < -260 || x > vw + 60) continue;
    const time = calm ? 1 : s.t || 0;
    if (s.act === "logs") {
      const bob = Math.round(Math.sin(time * 1.8) * 2);
      box(ctx, INK, x - 18, y - 2 + bob, 122, 11);
      box(ctx, "#8d7357", x - 16, y - 1 + bob, 118, 8);
      box(ctx, "#b79a74", x - 16, y - 1 + bob, 118, 2);
      ctx.fillStyle = "rgba(222, 240, 246, 0.75)";
      for (let i = 0; i < 6; i++) ctx.fillRect(x - 22 + i * 24, y + 9 + ((i + Math.floor(time * 3)) % 2), 14, 2);
    } else if (s.act === "wind") {
      // The other rail of the bridge, a long way back
      box(ctx, "#8b939b", x - 40, y, 210, 7);
      for (let i = 0; i < 5; i++) box(ctx, "#8b939b", x - 34 + i * 46, y + 7, 5, 90);
      box(ctx, "#8b939b", x - 40, y - 18, 210, 2);
    } else if (s.act === "climb") {
      // One cedar vine each, hanging from well above the picture.
      for (let i = 0; i < 4; i++) drawVine(ctx, x + i * 26, -20, y + 44, time, i, 2);
    }
    const ride = RIDES[s.act];
    if (ride) {
      const [row, seats, up, pace] = ride;
      const go = x - 40 + Math.min(190, time * pace);
      const jog = calm ? 0 : Math.round(Math.abs(Math.sin(time * 7)) * (s.act === "swan" || s.act === "door" ? 1 : 2));
      if (s.act === "handcar") {
        box(ctx, "#8b939b", x - 140, y, 420, 6);
        for (let i = 0; i < 9; i++) box(ctx, "#8b939b", x - 134 + i * 48, y + 6, 5, 90);
      }
      const crew = (from, to) => {
        for (let i = from; i < to; i++) {
          ctx.save();
          ctx.translate(go + seats[i], y + up - jog + (s.act === "handcar" && i < 2 && !calm ? Math.round(Math.sin(time * 5 + i * Math.PI) * 4) : 0));
          ctx.scale(0.55, 0.55);
          drawCoworker(ctx, bundle, { id: CREW[i], face: 1, pose: s.act === "donkey" ? "walk" : s.act === "cart" && i === 0 ? "run" : ["stand", "shout", "talk", "point"][i], x: 0, y: 0 }, calm ? 0 : time + i * 0.3);
          ctx.restore();
        }
      };
      crew(0, 4);
      drawSheet(ctx, "ss_terrible_transport", loopCell(row * 4, 4, calm ? 0 : 7, time), go, y + 1 - jog);
      if (s.act === "swan" || s.act === "door") {
        ctx.fillStyle = "rgba(222, 240, 246, 0.75)";
        for (let i = 0; i < 5; i++) ctx.fillRect(go - 48 + i * 22, y + ((i + Math.floor(time * 3)) % 2), 13, 2);
      }
      continue;
    }
    const size = s.act === "run" || s.act === "map" ? 0.72 : 0.6;
    ctx.save();
    ctx.globalAlpha *= 0.92;
    for (let i = 0; i < 4; i++) {
      const a = crewAt(s, i, time);
      ctx.save();
      ctx.translate(x + a.dx, y + a.dy);
      ctx.scale(size, size);
      drawCoworker(ctx, bundle, { id: a.id, face: a.face, pose: a.pose, x: 0, y: 0 }, calm ? 0 : time + i * 0.3);
      ctx.restore();
    }
    ctx.restore();
    if (s.act === "map") {
      box(ctx, INK, x + 20, y - 21, 16, 11);
      box(ctx, "#fbf3df", x + 21, y - 20, 14, 9);
      box(ctx, "#d8453c", x + 25, y - 17, 5, 1);
    }
    if (s.act === "wind") {
      for (let i = 0; i < 7; i++) {
        const u = (time * 0.5 + hash(i * 31)) % 1;
        box(ctx, "#fbf3df", x + 40 + u * 230, y - 26 - u * 40 + Math.sin(time * 5 + i * 2) * 7, 6, 4);
      }
    }
  }
}
