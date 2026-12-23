/**
 * One much harder room from each place, for when he has finished. Extras only: they are never
 * part of the journey. Same rules, same warnings, less room for error. A fall still costs seconds.
 */
import { section } from "./kit.js";

const D = 192;
const deck = (r, x, w) => r.block(x, D, w, 18, { look: "deck" });
const one = (levelId, info, width, build) => ({ levelId, section: section({ index: 1, key: `remix_${levelId}`, role: "Harder", ...info }, [[info.name, width, build]]) });

export const REMIX = [
  one("office", { name: "The 4:59 Meeting", scene: "office_break", exit: "corridor" }, 1500, (r) => {
    // Everybody wants to leave at once, and nobody's chair waits.
    r.floor(0, 130);
    r.floor(1330, 170);
    r.cp("cp_remix_office", 24);
    r.gap(130, 1200, 0, "spill");
    r.glide("rx1", "chair", 138, 282, 60, [[330, 282]], 190, { glide: { wait: 0.1 } });
    r.block(440, 236, 40, 124, { look: "cabinet", slick: true });
    r.glide("rx2", "chair", 500, 282, 60, [[720, 282]], 215, { glide: { wait: 0.1 } });
    r.block(840, 208, 40, 152, { look: "cabinet", slick: true });
    r.ledge(772, 250, 44, { look: "drawer" });
    r.board(920, 200, 48);
    r.board(1020, 218, 48);
    r.board(1120, 200, 48);
    r.board(1220, 236, 48);
    r.fish([240, 226], [460, 196], [610, 226], [860, 168], [944, 160], [1044, 178], [1144, 160], [1244, 196]);
  }),
  one("downtown", { name: "Express Service", scene: "downtown", exit: "street" }, 1600, (r) => {
    // The Number 7 doesn't stop. There isn't a street either.
    r.floor(0, 160);
    r.floor(1420, 180);
    r.cp("cp_remix_downtown", 24);
    r.gap(160, 1260, 1, "trench");
    r.awning(190, 262, 1, 72);
    r.awning(368, 236, 2, 64);
    r.ledge(520, 116, 56, { look: "canopy" });
    r.awning(660, 268, 2, 60);
    r.ledge(806, 132, 48, { look: "canopy" });
    r.awning(950, 262, 2, 56);
    r.bob("riverlog", 1110, 210, 60, 70, 1.6);
    r.awning(1290, 266, 1, 60);
    r.arc(230, 400, 190, 50, 4);
    r.arc(560, 700, 90, 24, 4);
    r.arc(840, 980, 100, 26, 4);
    r.fish([1140, 170], [1320, 200]);
  }),
  one("river", { name: "White Water", scene: "river", exit: "trail", wet: true }, 1900, (r) => {
    r.floor(0, 120);
    r.floor(1720, 180);
    r.cp("cp_remix_river", 24);
    r.gap(120, 1600, 1, "rapids");
    r.glide("rxa", "rider", 126, 300, 112, [[1560, 300]], 205, { glide: { wait: 0.3 } });
    for (const x of [420, 640, 1010, 1190]) r.rock(x, 270, 34, 64);
    for (const x of [820, 1380]) r.hazard("branch", x, 176, 30, 94, { duck: true });
    for (const x of [437, 657, 1027, 1207]) r.arc(x - 40, x + 40, 238, 24, 3);
    r.fish([835, 286], [1395, 286]);
  }),
  one("trees", { name: "Nothing Here Is Fine", scene: "canopy", exit: "hollow", height: 480, ground: 424 }, 1500, (r) => {
    // Every single one of them is cracked.
    r.floor(0, 130);
    r.floor(1310, 190);
    r.cp("cp_remix_trees", 24);
    r.gap(130, 1180);
    [[160, 380], [300, 330], [440, 280], [590, 232], [740, 280], [880, 226], [1030, 280], [1170, 340]].forEach(([x, y], i) => r.cracked(`rt${i}`, x, y, 84, [x, y + 340], { crackDelay: 0.3 }));
    r.fish([200, 348], [340, 298], [480, 248], [630, 200], [780, 248], [920, 194], [1070, 248], [1210, 308]);
  }),
  one("trestle", { name: "The Worst of It", scene: "trestle", exit: "trail", shelterBelowY: 214, spawn: { x: 40, y: 162 }, goal: { y: 132, h: 172 } }, 1600, (r) => {
    // The wind has been practising.
    deck(r, 0, 150);
    r.cp("cp_remix_trestle", 40, D);
    r.gap(0, 1600);
    r.wind(130, 1500, -66);
    deck(r, 200, 60);
    r.board(320, D, 48);
    r.board(420, D - 26, 48);
    deck(r, 530, 48);
    r.board(640, D, 44);
    r.board(736, D - 30, 44);
    deck(r, 850, 44);
    r.board(956, D - 20, 44);
    r.board(1054, D, 44);
    deck(r, 1160, 44);
    r.board(1262, D - 18, 44);
    deck(r, 1370, 230);
    r.flag(60, 220, 550, 870, 1180, 1400);
    r.fish([344, 150], [444, 126], [662, 150], [758, 122], [978, 132], [1076, 150], [1284, 134]);
  }),
  one("owl_finale", { name: "It Brought Friends. It Is the Friends.", scene: "tzouhalem", bgOverride: "bg_tzouhalem", finaleRound: 1, quiet: true, exit: "ridge", boss: null }, 1700, (r) => {
    r.floor(0, 1700);
    r.cp("cp_remix_owl", 24);
    r.dive(150, 400, "a", 0.8, 520);
    r.wall("a", 400, 96, 44, 208, { look: "deadtree" });
    r.dive(446, 700, "b", 0.75, 540);
    r.wall("b", 700, 40, 50, 264, { look: "crystal" });
    r.dive(752, 1010, "c", 0.7, 560);
    r.wall("c", 1010, 40, 50, 264, { look: "crystal", hits: 2 });
    r.dive(1062, 1330, "d", 0.7, 580);
    r.wall("d", 1330, 40, 60, 264, { look: "crystal", hits: 2 });
    r.fish([480, 270], [560, 262], [640, 270], [800, 270], [880, 262], [1100, 270], [1180, 262]);
  }),
  one("epilogue", { name: "Everybody's Boat", scene: "bay", bgOverride: "bg_bay", exit: "shore" }, 1600, (r) => {
    // There's a queue. He goes over it.
    r.floor(0, 140);
    r.floor(1440, 160);
    r.cp("cp_remix_epilogue", 24);
    r.gap(140, 1300, 0, "still");
    r.bob("riverlog", 180, 276, 60, 50, 1.7);
    r.bob("riverlog", 360, 246, 52, 60, 2);
    r.ledge(540, 196, 48, { look: "boardwalk" });
    r.bob("riverlog", 680, 240, 48, 70, 2.2);
    r.bob("riverlog", 880, 206, 48, 60, 2.4);
    r.ledge(1040, 168, 44, { look: "boardwalk" });
    r.bob("riverlog", 1170, 224, 48, 70, 2.3);
    r.bob("riverlog", 1330, 262, 52, 40, 2);
    r.fish([210, 236], [386, 206], [564, 156], [704, 200], [904, 166], [1062, 128], [1194, 184], [1356, 222]);
  }),
];
export const remixFor = (levelId) => REMIX.find((r) => r.levelId === levelId) || null;
