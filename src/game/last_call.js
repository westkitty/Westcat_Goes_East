/**
 * The last pictures: a billboard, a little cinema, the bus shelter, and small jokes to walk past.
 * All looks. Stand beside one and what it says goes along the top, the same as any sign.
 */
import { named } from "./lettering.js";
import { VEND, drawVend } from "./weaselvends.js";
import { drawSheet, picture } from "./sheets.js";

const [CARTON, COOLER, NEWS, MUG, BOX, FOREST, HARBOUR, CAT, FAMILIAR, STATION, BINDER, POPUP, CERTIFICATE, PANIC, NAMEPLATE] = Array.from({ length: 15 }, (_, i) => i);
const small = (cell, dx = 0, scale = 1) => ["ss_little_things", cell, dx, scale];
const post = (cell) => ["ss_trail_signs", cell, 0, 1];
const frame = (cell) => ["ss_wall_frames", cell, 0, 1];
const board = (cell) => ["ss_notice_board", cell, 0, 1];
const wild = (cell, dx, scale = 1) => ["ss_details_wild", cell, dx, scale];

/** [room, x, how far above the ground, pictures, words]. Two lots of words take turns. */
export const KEEPSAKES = {
  office1: [
    ["The spill", 694, 96, [small(BINDER)], "HOW TO HANDLE AN UNEXPECTED CAT. Volume XII."],
    ["This one or that one", 30, 0, [small(BOX)], "SUGGESTIONS. There is only one in there: MORE FISH."],
    ["Filing canyon", 560, 70, [["ss_office_posters", 6, 0, 1]], "Q1: ANTICIPATE RETURN OF CAT."],
  ],
  office2: [
    ["The tidy person", 330, 48, [small(NAMEPLATE)], "SMUDGE. Temporarily away."],
    ["The tidy person", 740, 60, [frame(1)], ["EMPLOYEE OF THE MONTH: DEXTER.", "For exceptional contributions to supervision."]],
    ["The mail round", 530, 0, [small(MUG)], "I SUPERVISED WEST CAT GOES EAST."],
    ["The mail round", 752, 44, [small(CERTIFICATE)], "DEX//FORGE. Verified. Reverified. Verification pending."],
  ],
  office3: [
    ["The elevator", 118, 550, [frame(0)], "DEXDICTATE. Your words. Eventually."],
    ["The elevator", 262, 480, [small(STATION)], "SPACE STATION. (Actual size.)"],
    ["The elevator", 976, 28, [frame(3)], "DEX//REACH. Connected. Allegedly."],
    ["The elevator", 1124, 40, [small(PANIC)], "DEX//PANIC. In case of panic, remain panicked."],
  ],
  duncan1: [
    ["Station Street", 1424, 0, [small(NEWS, 0, 1.4)], "UNUSUALLY ROUND INCIDENT REMAINS UNDER INVESTIGATION."],
    ["The bookshop", 320, 0, [small(POPUP)], "PALIMPSEST. (It pops up.)"],
    ["The bookshop", 560, 0, [["ss_paper_things", 6, 0, 1]], "THE BOOK OF UNFINISHED PROJECTS. Just one more feature."],
  ],
  duncan2: [["Through the café", 830, 0, [small(FAMILIAR, 0, 1.3)], ["WESTCAT FAMILIAR. It lives on your desktop.", "It knows things. It has opinions."]]],
  duncan3: [
    ["The plaza", 1080, 0, [small(FOREST, -34), small(CAT), small(HARBOUR, 34)], "LITTLE WORLDS FOR CHRISTMAS."],
    ["The long block", 1396, 0, [board(0), ["ss_wall_frames", 2, 0, 0.92, 26]], "VISIT VANCOUVER ISLAND. (Well done.)"],
  ],
  duncan5: [["The whole street", 1344, 0, [board(1)], ["CIVIC DEPARTMENT OF EXTREMELY SMALL PROBLEMS.", "Missing leaf. Uncooperative bench.", "Pothole: escalated to management."]]],
  duncan6: [["The alley", 588, 0, [board(1)], "RESIDENTS ARE ADVISED TO SECURE ALL SMALL OBJECTS."]],
  river1: [["The marsh", 936, 0, [post(1)], ["NATIONAL FUZZBUTT TRAIL SURVEY.", "Site inspected. No additional shakes located."]]],
  river3: [["The rail bed", 1016, 0, [small(COOLER, 0, 1.2)], "PROPERTY OF CINNAMON FUZZBUTT. (Empty.)"]],
  trees1: [
    ["The cedar", 586, 0, [small(CARTON)], "Manufactured by CINNAMON FUZZBUTT."],
    ["The bow", 410, 0, [wild(0, 30, 1.3), post(0)], "FERN. Has repeatedly refused to explain itself."],
  ],
  trestle1: [["The whole bridge, for real", 390, 112, [post(2)], "OFFICIALLY SNIFFED AND INSPECTED."]],
  trestle5: [["East bluff", 392, 0, [wild(17, 32, 1.4), post(0)], "UNTITLED (ROCK). Artist unknown. Quite old."]],
  bay: [["The shops", 592, 0, [post(3)], "STINKY WEASEL PRODUCTIONS. Postcards from the whole trip."]],
};
/** Things too big to be an object: they stand behind the street. [room, middle, what, how wide, words] */
export const SCENERY = {
  duncan4: [
    ["The bus", 584, "billboard", 238, ["MUSEUM OF ME. Coming soon.", "The collection is still becoming."]],
    ["The bus", 944, "cinema", 302, ["STINKY WEASEL PRODUCTIONS. Small films. Entirely unreasonable ambitions.", "STAR SILK. The stars don't burn. They surrender.", "CINNAMON FUZZBUTT in SHAMROCK SHAKE. Now available in Canada. Somehow."]],
  ],
  duncan6: [["Out of town", VEND.dx, "weaselvends", 96, null]],
};

const roomOf = (level, name) => level.rooms?.find((r) => r.name === name);
export function attachKeepsakes(level) {
  level.keepsakes = [];
  const say = (x, y, text, w) => text && level.signs.push({ x, y: y - 16, text: [text].flat()[0], turns: [text].flat(), bare: true, reach: w });
  for (const [name, dx, up, art, text] of KEEPSAKES[level.key] || []) {
    const room = roomOf(level, name);
    const [x, y] = [room.x + dx, level.ground - up];
    level.keepsakes.push({ x, y, art });
    say(x, y, text, 60);
  }
  for (const [name, dx, kind, w, text] of SCENERY[level.key] || []) {
    const x = roomOf(level, name).x + dx;
    level.marks.push({ kind, x: x - w / 2, y: level.ground, w });
    say(x, level.ground, text, 75);
  }
}

export function drawKeepsakes(ctx, state, cam, vw) {
  for (const k of state.level.keepsakes || []) {
    const x = k.x - cam.x;
    if (x < -90 || x > vw + 90) continue;
    for (const [id, cell, dx, scale, up = 0] of k.art) drawSheet(ctx, id, cell, x + dx, k.y - cam.y + 1 - up, scale === 1 ? {} : { scale });
  }
}

/** One line of the game's own lettering on a painted sign, never wider than the sign. */
function letters(ctx, text, x, y, wide, colour, size = 12) {
  ctx.font = named(size);
  ctx.textAlign = "center";
  ctx.fillStyle = colour;
  ctx.fillText(text, Math.round(x), Math.round(y), wide);
}

export const bigSigns = {
  billboard(ctx, m, x, y) {
    if (!drawSheet(ctx, "ss_billboard", 0, x + m.w / 2, y + 2)) return;
    const top = y + 3 - 186;
    letters(ctx, "MUSEUM OF ME", x + 120, top + 35, 190, "#ffd98a");
    letters(ctx, "COMING SOON", x + 120, top + 132, 190, "#fbf3df");
  },
  cinema(ctx, m, x, y) {
    if (!drawSheet(ctx, "ss_cinema", 0, x + m.w / 2, y + 2)) return;
    const top = y + 3 - 193;
    letters(ctx, "STINKY WEASEL", x + 151, top + 68, 106, "#a3213c");
    letters(ctx, "PRODUCTIONS", x + 151, top + 80, 106, "#2b2036");
    for (const [id, px] of [["ss_poster_starsilk", 61], ["ss_poster_cinnamon", 242]]) {
      const img = picture(id);
      if (!img) continue;
      ctx.fillStyle = "#1c1626";
      ctx.fillRect(Math.round(x + px - 20), Math.round(top + 109), 40, 58);
      ctx.drawImage(img, Math.round(x + px - 18), Math.round(top + 111));
    }
  },
  busstop(ctx, m, x, y) {
    if (!drawSheet(ctx, "ss_bus_shelter", 0, x + m.w / 2, y + 3)) return;
    letters(ctx, "7", x + 13, y + 4 - 130 + 58, 20, "#a3213c");
  },
  weaselvends: drawVend,
};
