/** Level 5 · Kinsol Trestle. Wind above, shelter below. */
import { section } from "./kit.js";

const D = 192;
const base = { scene: "trestle", exit: "trail", shelterBelowY: 214, goal: { y: 132, h: 172 } };
const deck = (r, x, w) => r.block(x, D, w, 18, { look: "deck" });
const bent = (r, x) => r.block(x, 268, 26, 36, { look: "post", slick: true });
const hatch = (r, ...xs) => xs.forEach((x) => r.ladder(x, D, 112, "timber"));

export const TRESTLE_SECTIONS = [
  section({ ...base, index: 1, key: "trestle1", name: "The First Bridge", role: "Two floors", spawn: { x: 48, y: 162 }, pullBacks: [{ from: 200, full: 760, hold: 1000, to: 1360, most: 3, deep: true }] }, [
    // Ten seconds of walking while the picture backs away and the bridge turns out to be enormous.
    ["The whole bridge, for real", 1280, (r) => {
      deck(r, 0, 1280);
      r.floor(0, 1280);
      r.cp("cp_trestle_start", 48, D);
      r.cast("ember", 170, D - 8, "Nothing fell over on the way here. Why? What have you heard?");
      r.fish([300, 162], [420, 162], [540, 162], [660, 162], [780, 162], [900, 162], [1020, 162]);
      r.flag(640);
      r.mark("giants", 0, 0, { w: 1280 });
      r.mark("bridgecrew", 0, D, { w: 1280 });
    }],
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
  section({ ...base, index: 2, key: "trestle2", name: "The First Pier", role: "The wind turns", spawn: { x: 48, y: 162 }, height: 1080, ground: 304, goal: { x: 4294, y: 60, h: 132 }, views: [{ x: 0, w: 3200, maxY: 0 }, { x: 3740, w: 700, maxY: 0 }], lift: 0,
    route: [[430, 190], [560, 300], [690, 300], [880, 300], [1160, 190], [1500, 190], [1900, 190], [2160, 190], [2300, 300], [2560, 300], [2800, 300], [3020, 300], [3140, 190], [3240, 300], [3400, 380], [3250, 460], [3420, 540], [3260, 620], [3420, 700], [3280, 780], [3420, 860], [3300, 940], [3560, 1000], [3620, 190], [4000, 190], [4300, 190]] }, [
    ["First pier", 640, (r) => {
      r.block(0, D, 480, 168, { look: "pier" });
      deck(r, 480, 160);
      r.floor(480, 2000);
      r.cp("cp_trestle_mid", 48, D);
      r.cast("dexter", 280, D - 8, "Here it comes. Feet down. ...Now go.");
      r.mark("gauge", 400, D);
      r.pickup("heart", 340, D - 30);
      r.flag(120, 460);
      hatch(r, 560);
      r.wind(0, 480, 60, { cycle: { blow: 1.6, calm: 1.2 }, oneWay: true });
      r.wind(480, 3200, -60);
    }],
    // The planks above are gone, and the way below is blocked. The wind comes straight up through the hatch.
    ["Up through the floor", 640, (r) => {
      deck(r, 0, 96);
      r.floor(0, 640);
      r.block(384, 210, 40, 94, { look: "post", slick: true });
      r.block(184, 268, 32, 36, { look: "wood", slick: true });
      deck(r, 96, 32);
      deck(r, 384, 256);
      r.updraft(222, 60, 56, 244, 250);
      r.mark("updraft", 222, 60, { w: 56, h: 244 });
      r.flag(60, 420, 580);
      r.fish([240, 250], [240, 210], [240, 170], [240, 130]);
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
    // Down inside the frame, three screens of it, out of the wind. Then the river breathes out.
    ["Among the timbers", 512, (r) => {
      r.floor(0, 32);
      r.mark("timbers", 0, 0, { w: 512, h: 1080 });
      r.cp("cp_trestle_timbers", 0, 304);
      r.block(-16, 360, 48, 720, { look: "timber", slick: true });
      [[0, 1], [1, 0], [2, 1], [3, 0], [4, 1], [5, 0], [6, 1], [7, 0]].forEach(([i, right]) => {
        r.ledge(right ? 176 : 40, 384 + i * 80, 112, { look: "timber", h: 18 });
        r.fish([right ? 226 : 90, 352 + i * 80]);
      });
      r.block(304, 210, 32, 690, { look: "timber", slick: true });
      r.floor(32, 480, 1024);
      r.pickup("heart", 60, 994);
      // A low beam across the way out: down on your belly.
      r.hazard("beam", 304, 900, 32, 106, { duck: true });
      r.updraft(360, 60, 80, 964, 330);
      r.mark("updraft", 360, 60, { w: 80, h: 964 });
      deck(r, 440, 72);
      r.sign(250, "Out of the wind. Down is quicker.", 1024);
    }],
    // A bench. The valley. For the first time all day, no wind at all.
    ["Third pier", 640, (r) => {
      r.block(0, D, 640, 420, { look: "pier" });
      r.cp("cp_trestle_bench", 64, D);
      r.mark("valley", 0, 0, { w: 640 });
      r.mark("ending", 0, D, { scene: "perched", w: 640 });
      r.mark("quiet", 230, D, { hush: 7 });
      r.cast("timbit", 420, D - 20, "(He points at the crows. They're waiting for the wind to drop. So wait. Then go.)");
      r.fish([300, 114]);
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
    // Nobody has put a flag up here. The leaves know, and so does his fur.
    ["No flags", 800, (r) => {
      deck(r, 0, 224);
      deck(r, 352, 160);
      deck(r, 648, 152);
      r.floor(0, 800);
      hatch(r, 120, 420, 700);
      bent(r, 280);
      bent(r, 580);
      r.wind(0, 800, -85, { cycle: { blow: 2, calm: 1.8 }, oneWay: true, unmarked: true });
      r.mark("birds", 190, D);
      r.mark("birds", 480, D);
      r.mark("leafwind", 0, 0, { w: 800 });
      r.arc(224, 352, 146, 28, 5);
      r.arc(512, 648, 146, 30, 5);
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
    // A torn sheet on a rope. When it fills, it goes; he decides when to get off.
    ["The loose sheet", 800, (r) => {
      deck(r, 0, 120);
      deck(r, 672, 128);
      r.cp("cp_trestle_sheet", 24, D);
      r.gap(120, 552, 1, "pit");
      r.block(128, D + 2, 104, 14, { oneWay: true, look: "tarp", tarp: { from: r.x + 128, to: r.x + 560, pull: 1.9 } });
      r.mark("tarprope", 120, D - 74, { w: 552 });
      r.ledge(372, 122, 56, { look: "timber" });
      r.pickup("heart", 390, 92);
      r.wind(0, 800, 90, { cycle: { blow: 2.2, calm: 1.3 }, oneWay: true });
      r.flag(70, 730);
      r.arc(260, 360, 150, 14, 4);
      r.arc(450, 640, 150, 14, 6);
      r.sign(50, "It's only tied at the top.", D);
    }],
    // Half the bridge blows one way and half the other, and the place they meet keeps moving.
    ["Half and half", 960, (r) => {
      deck(r, 0, 224);
      deck(r, 352, 224);
      deck(r, 704, 256);
      r.floor(0, 960);
      hatch(r, 120, 440, 800);
      bent(r, 280);
      bent(r, 640);
      r.wind(0, 480, -85, { cycle: { blow: 2.2, calm: 1.6 }, oneWay: true });
      r.wind(480, 960, 85, { cycle: { blow: 2.2, calm: 1.6 }, oneWay: true });
      r.mark("split", 480, 0);
      r.flag(60, 190, 370, 460, 530, 730, 900);
      r.arc(224, 352, 146, 28, 5);
      r.arc(576, 704, 142, 34, 5);
      r.fish([330, 274], [400, 274], [700, 274]);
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
  section({ ...base, index: 4, key: "trestle4", name: "The Paper Gale", role: "Follow the paper", pullBacks: [{ from: 1560, full: 1860, hold: 3300, to: 3600, most: 1.4 }], spawn: { x: 48, y: 162 } }, [
    // Four enormous gaps, and for once the wind is on his side.
    ["With the wind", 1504, (r) => {
      deck(r, 0, 256);
      deck(r, 440, 112);
      deck(r, 736, 112);
      deck(r, 1032, 112);
      deck(r, 1328, 176);
      r.floor(0, 1504);
      r.cp("cp_trestle_tail", 48, D);
      hatch(r, 180, 490, 790, 1086, 1420);
      [330, 640, 930, 1230].forEach((x) => bent(r, x));
      r.wind(100, 1504, 110);
      r.flag(220, 460, 756, 1052, 1350);
      for (const x of [256, 552, 848, 1144]) r.arc(x, x + 184, 140, 42, 7);
      r.sign(130, "It's behind you. Jump.", D);
    }],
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
      r.s.enemies.push(...[620, 1040, 1300].map((x) => ({ kind: "bat", x: r.x + x, y: 140, baseY: 140, w: 28, h: 24, vx: -80, minX: r.x + x - 130, maxX: r.x + x + 130, blown: true, paper: true })));
      // Under every gap, a draught full of memos. It isn't a net, but it does for one.
      [[388, 152], [804, 168], [1236, 184]].forEach(([x, w]) => r.updraft(x, 110, w, 150, 200));
      r.mark("memosurf", 0, 0, { w: 2240 });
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
    // And then the wind stops.
    ["Nothing moving", 1180, (r) => {
      deck(r, 0, 1180);
      r.floor(0, 1180);
      hatch(r, 90, 960);
      r.cp("cp_trestle_still", 40, D);
      [240, 560, 860].forEach((x) => bent(r, x));
      r.fog(0, 1180, D + 4, 0.7);
      r.show("fogtrain", 0, 1180, { at: r.x + 420 });
    }],
    ["The far side", 800, (r) => {
      deck(r, 0, 800);
      r.floor(0, 800);
      [120, 400, 660].forEach((x) => bent(r, x));
      r.quiet("trestle", 800, D, { up: true, scene: "drift" });
    }],
  ]),
  section({ index: 5, key: "trestle5", name: "East Bluff", role: "Where, precisely?", scene: "bluff", exit: "trail", resonator: { x: 304, y: 204, w: 28, h: 100 } }, [
    // The Owl's stone. There is no bridge until he brings the feather to it, on his back.
    ["East bluff", 1440, (r) => {
      r.floor(0, 448);
      r.floor(784, 656);
      r.gap(448, 336);
      r.cp("cp_trestle_bluff", 48);
      for (const [x, y] of [[456, 272], [568, 240], [680, 272]]) {
        r.ledge(x, y, 96, { requiresReveal: true, look: "astral" });
        r.fish([x + 40, y - 30]);
      }
      r.block(1010, 272, 32, 32, { id: "owlpost", look: "stump", slick: true });
      r.cast("owl_npc", 0, 0, "\"That is my feather. It's on your back. Where, precisely, are you going with it?\" (Smudge watches a leaf.)", { on: "owlpost" });
      r.mark("leaf", 900, 180);
      r.mark("swell", 0, 0, { w: 1440 });
      r.sign(200, "The Owl's stone. There's a gap in it, the shape of a feather.");
    }],
  ]),
];
TRESTLE_SECTIONS[1].softFalls = TRESTLE_SECTIONS[1].softFalls.filter((s) => s.w > 0);
