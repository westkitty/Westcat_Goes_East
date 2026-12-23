/** Level 5 · Kinsol Trestle. Wind above, shelter below. */
import { section } from "./kit.js";

const D = 192;
const base = { scene: "trestle", exit: "trail", shelterBelowY: 214, goal: { y: 132, h: 172 } };
const deck = (r, x, w) => r.block(x, D, w, 18, { look: "deck" });
const bent = (r, x) => r.block(x, 268, 26, 36, { look: "post", slick: true });
const hatch = (r, ...xs) => xs.forEach((x) => r.ladder(x, D, 112, "timber"));

export const TRESTLE_SECTIONS = [
  section({ ...base, index: 1, key: "trestle1", name: "The First Bridge", role: "Two floors", spawn: { x: 48, y: 162 } }, [
    ["The whole bridge", 960, (r) => {
      deck(r, 0, 960);
      r.floor(0, 1216);
      r.cp("cp_trestle_west", 48, D);
      r.mark("wide", 0, 0, { w: 520 });
      hatch(r, 560);
      r.fairy("fairy_kinsol_bluff", 440, 268, "West of the ladder, where nobody going east would look.");
      r.cast("ember", 260, D - 8, "Up here's faster. If the flags agree with you.");
      r.flag(180, 420, 700, 900);
      r.fish([610, 274], [650, 274], [690, 274]);
      r.sign(480, "Down: climb down. Up: climb up.", D);
      r.wind(700, 3200, 60);
    }],
    ["The deck and the timbers", 2240, (r) => {
      deck(r, 96, 304);
      deck(r, 528, 288);
      deck(r, 944, 288);
      deck(r, 1392, 848);
      hatch(r, 220, 640, 1060, 1500, 2060);
      r.floor(320, 480);
      r.floor(864, 560);
      r.floor(1488, 752);
      r.gap(256, 64);
      r.gap(800, 64);
      r.gap(1424, 64);
      [120, 440, 740, 1000, 1200, 1660, 1860].forEach((x) => bent(r, x));
      r.arc(0, 96, 150, 26, 4);
      r.arc(400, 528, 146, 30, 5);
      r.arc(816, 944, 146, 30, 5);
      r.arc(1232, 1392, 142, 34, 6);
      r.fish([530, 274], [920, 274], [1100, 240], [1760, 274]);
      r.flag(120, 380, 560, 800, 960, 1210, 1420, 1700, 1980);
      r.bat(1720, 130, 1620, 1900);
    }],
  ]),
  section({ ...base, index: 2, key: "trestle2", name: "The First Pier", role: "The wind turns", spawn: { x: 48, y: 162 } }, [
    ["First pier", 640, (r) => {
      r.block(0, D, 480, 168, { look: "pier" });
      deck(r, 480, 160);
      r.floor(480, 1360);
      r.cp("cp_trestle_mid", 48, D);
      r.cast("dexter", 280, D - 8, "Here it comes. Feet down. ...Now go.");
      r.mark("gauge", 400, D);
      r.pickup("heart", 340, D - 30);
      r.flag(120, 460);
      hatch(r, 560);
      r.wind(0, 480, 60, { cycle: { blow: 1.6, calm: 1.2 }, oneWay: true });
      r.wind(480, 2560, -60);
    }],
    ["The wind turns", 960, (r) => {
      deck(r, 0, 160);
      deck(r, 224, 208);
      deck(r, 512, 192);
      deck(r, 800, 160);
      hatch(r, 300, 600, 860);
      bent(r, 180);
      bent(r, 460);
      bent(r, 720);
      r.arc(160, 224, 150, 18, 3);
      r.arc(432, 512, 148, 20, 4);
      r.arc(704, 800, 146, 24, 4);
      r.flag(40, 250, 420, 540, 690, 830);
    }],
    ["Loose boards", 960, (r) => {
      deck(r, 0, 96);
      deck(r, 336, 128);
      deck(r, 704, 256);
      r.floor(240, 96);
      r.floor(576, 96);
      r.floor(848, 112);
      r.gap(336, 240);
      r.gap(672, 176);
      [352, 432, 512].forEach((x) => r.board(x, 304, 56));
      [688, 768].forEach((x) => r.board(x, 304, 64));
      hatch(r, 266, 880);
      r.flag(30, 380, 740, 900);
      r.fish([380, 274], [460, 274], [540, 274], [720, 274], [800, 274], [400, 160]);
      r.sign(600, "Loose boards. Don't stop to read this.", 304);
    }],
  ]),
  section({ ...base, index: 3, key: "trestle3", name: "The Second Pier", role: "Change floors", spawn: { x: 48, y: 162 } }, [
    ["The lull", 800, (r) => {
      deck(r, 0, 288);
      deck(r, 416, 192);
      deck(r, 736, 64);
      r.floor(0, 800);
      r.cp("cp_trestle_gulls", 48, D);
      r.mark("birds", 230, D);
      r.mark("birds", 540, D);
      hatch(r, 180, 470);
      bent(r, 330);
      bent(r, 640);
      r.wind(0, 800, -80, { cycle: { blow: 2.2, calm: 1.8 }, oneWay: true });
      r.arc(288, 416, 146, 28, 5);
      r.arc(608, 736, 146, 28, 5);
      r.flag(260, 440, 590, 760);
      r.sign(120, "When the birds sit down, go.", D);
    }],
    ["Second pier", 480, (r) => {
      r.block(0, D, 200, 168, { look: "pier" });
      r.block(220, D, 260, 168, { look: "pier" });
      r.ledge(200, D, 20, { look: "deck" });
      r.block(200, 296, 20, 64, { look: "pier" });
      r.cp("cp_trestle_pier", 64, D);
      r.ladder(200, D, 104, "timber");
      r.cast("timbit", 210, D + 20, "(Half of him is up here. Half of him is down there. He recommends both.)", { stand: "air" });
      r.pickup("heart", 380, D - 30);
    }],
    ["Change floors", 1120, (r) => {
      deck(r, 0, 320);
      deck(r, 536, 320);
      deck(r, 960, 160);
      r.floor(0, 616);
      r.floor(856, 264);
      r.gap(616, 240);
      hatch(r, 240, 560, 800, 1000);
      r.block(780, 304, 76, 56, { look: "wood" });
      bent(r, 120);
      bent(r, 420);
      r.wind(0, 1120, 90, { cycle: { blow: 2.4, calm: 0.9 } });
      r.flag(40, 300, 560, 840, 980);
      r.fish([360, 274], [440, 230], [500, 274], [660, 160], [740, 160]);
      r.arc(856, 960, 146, 24, 4);
    }],
  ]),
  section({ ...base, index: 4, key: "trestle4", name: "The Paper Gale", role: "Follow the paper", spawn: { x: 48, y: 162 } }, [
    ["The paper gale", 2240, (r) => {
      deck(r, 0, 384);
      deck(r, 544, 256);
      deck(r, 976, 256);
      deck(r, 1424, 208);
      deck(r, 1968, 272);
      r.floor(0, 2240);
      r.cp("cp_trestle_gale", 48, D);
      r.mark("paper", 0, 0, { w: 2240 });
      r.wind(120, 2240, 95);
      r.updraft(1650, 40, 300, 240, 300);
      hatch(r, 260, 640, 1100, 1500, 2080);
      r.arc(384, 544, 140, 34, 6);
      r.arc(800, 976, 140, 36, 6);
      r.arc(1232, 1424, 140, 38, 7);
      r.arc(1650, 1960, 120, 70, 9);
      r.flag(90, 340, 580, 770, 1010, 1210, 1460, 1610, 2000);
      [500, 900, 1300, 1800].forEach((x) => bent(r, x));
      r.sign(200, "Somebody has lost their agenda.", D);
    }],
  ]),
  section({ index: 5, key: "trestle5", name: "East Bluff", role: "Where, precisely?", scene: "bluff", exit: "trail", resonator: { x: 304, y: 268, w: 28, h: 36 } }, [
    ["East bluff", 1120, (r) => {
      r.floor(0, 448);
      r.floor(528, 592);
      r.gap(448, 80);
      r.cp("cp_trestle_bluff", 48);
      r.ledge(416, 224, 128, { requiresReveal: true, look: "astral" });
      r.fish([440, 194], [480, 194], [520, 194]);
      r.block(760, 272, 32, 32, { id: "owlpost", look: "stump", slick: true });
      r.cast("owl_npc", 0, 0, "\"Where, precisely, are you going?\" (Smudge watches a leaf.)", { on: "owlpost" });
      r.mark("leaf", 660, 180);
      r.sign(260, "Something old. You could touch it. (Yowl)");
    }],
  ]),
];
TRESTLE_SECTIONS[1].softFalls = TRESTLE_SECTIONS[1].softFalls.filter((s) => s.w > 0);
