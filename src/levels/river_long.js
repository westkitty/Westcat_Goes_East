/** Level 3 · River Crossing. Four kinds of log. */
import { section } from "./kit.js";

export const RIVER_SECTIONS = [
  section({ index: 1, key: "river1", name: "Somenos Marsh", role: "Learn to ride", scene: "marsh", exit: "trail", wet: true }, [
    ["The marsh", 960, (r) => {
      r.floor(0, 352);
      r.shallow(352, 304);
      r.floor(656, 400);
      r.cp("cp_river_marsh", 48);
      r.cast("dexter", 224, 296, "Pale logs carry you. Dark ones are only pretending.");
      r.log("rider", 392, 300, 88);
      r.log("sinker", 520, 300, 88, { sink: { delay: 1.1, speed: 40, depth: 14 } });
      r.mark("heron", 632, 320);
      r.ledge(752, 256, 112, { look: "boardwalk" });
      r.arc(400, 600, 262, 16, 5);
      r.fish([808, 226]);
      r.frog(900, 860, 950);
      r.sign(310, "Pale logs float. Dark ones sink.");
    }],
    ["First ride", 960, (r) => {
      r.floor(800, 160);
      r.gap(96, 704, 0, "river");
      r.glide("raft1", "rider", 104, 300, 112, [[684, 300]], 100);
      for (let i = 0; i < 5; i++) r.ledge(192 + i * 120, 272, 48, { look: "stone" });
      r.mark("heron", 420, 304);
      r.arc(160, 740, 214, 22, 9);
      r.sign(50, "Step on. That's all.");
    }],
  ]),
  section({ index: 2, key: "river2", name: "The Cowichan", role: "Choose your log", scene: "river", exit: "trail", wet: true }, [
    ["Changing logs", 960, (r) => {
      r.floor(0, 128);
      r.floor(832, 224);
      r.cp("cp_river_logs", 40);
      r.gap(128, 704, 1, "river");
      for (let i = 0; i < 4; i++) r.drift("rider", 160 + i * 208, 300, 96, 62, 24, 856);
      for (let i = 0; i < 5; i++) r.ledge(216 + i * 128, 264, 56, { look: "stone" });
      r.arc(240, 760, 206, 22, 9);
    }],
    ["Bad choices", 800, (r) => {
      r.floor(704, 192);
      r.gap(96, 608, 1, "river");
      const sink = { delay: 1.1, speed: 46, depth: 60 };
      r.log("sinker", 152, 300, 88, { sink });
      r.bob("rider", 308, 300, 96, 24, 1.1);
      r.log("sinker", 456, 300, 80, { sink });
      r.log("sinker", 584, 300, 80, { sink });
      r.fish([196, 250], [356, 236], [496, 250], [624, 250]);
      r.pickup("heart", 760, 274);
    }],
    ["Logrolling", 960, (r) => {
      r.floor(352, 96);
      r.floor(720, 240);
      r.gap(96, 256, 0, "shallows");
      r.gap(448, 272, 0, "shallows");
      r.log("roller", 144, 300, 160, { roll: -30 });
      r.log("roller", 500, 300, 168, { rollCycle: { speed: 40, hold: 1.5, rest: 0.5 } });
      r.cast("ember", 800, 296, "I came by the bridge. You did see the bridge?");
      r.sign(50, "Striped logs roll. Walk against it.");
      r.arc(160, 290, 250, 10, 4);
      r.arc(510, 660, 250, 10, 4);
    }],
  ]),
  section({ index: 3, key: "river3", name: "The Rail Bed & the Second Sky", role: "Double Jump", scene: "river", exit: "trail", wet: true }, [
    ["The rail bed", 1040, (r) => {
      r.floor(0, 1136);
      r.cp("cp_river_rail", 144);
      r.pickup("doubleJump", 256, 274, "Double Jump! Jump again in mid-air");
      r.block(416, 208, 224, 96, { look: "bank", slick: true });
      r.ledge(16, 208, 112, { look: "boardwalk" });
      r.fairy("fairy_cowichan_trail", 64, 176, "In the bank pocket, behind where everyone looks.");
      r.block(784, 224, 128, 80, { look: "bank", slick: true });
      r.arc(300, 440, 200, 46, 5);
      r.arc(640, 800, 190, 30, 5);
      r.prop("spark_duncan_station_fg", 720, { h: 18, w: 140, flat: true });
      r.snail(980, 930, 1090);
      r.sign(330, "Jump. Then jump again.");
    }],
    ["The second sky", 960, (r) => {
      r.shallow(96, 736, "mirror");
      r.floor(832, 128);
      [[160, 272], [288, 224], [416, 192], [544, 224], [672, 272]].forEach(([x, y]) => {
        r.ledge(x, y, 64, { look: "stone" });
        r.fish([x + 24, y - 28]);
      });
      r.mark("reflection", 96, 311, { w: 736 });
    }],
  ]),
  section({ index: 4, key: "river4", name: "The Rapids", role: "Hold on", scene: "river", exit: "trail", wet: true }, [
    ["The rapids", 2400, (r) => {
      r.floor(0, 160, 256);
      r.cp("cp_river_eddy", 48, 256);
      r.s.softFalls.push({ x: 164, y: 288, w: 1016, h: 40, cost: 1 }, { x: 1180, y: 334, w: 1130, h: 60, cost: 1 });
      r.water(160, 1020, 262, "rapids");
      r.water(1180, 1220, 310, "rapids");
      r.glide("raft2", "rider", 168, 252, 136, [[1080, 252], [1168, 318], [1250, 300], [2170, 300]], 150, { glide: { wait: 0.35 } });
      r.rock(500, 226, 36, 60);
      r.rock(800, 226, 36, 60);
      r.limb(930, 196, 128, { look: "deadfall", noFooting: true });
      r.rock(1470, 274, 36, 60);
      r.rock(1730, 274, 36, 60);
      r.limb(1840, 240, 128, { look: "deadfall", noFooting: true });
      r.rock(2050, 274, 36, 60);
      for (const [x, y] of [[518, 178], [818, 178], [1488, 226], [1748, 226], [2068, 226]]) r.arc(x - 44, x + 44, y + 18, 26, 4);
      r.fish([960, 168], [1000, 168], [1870, 212], [1910, 212]);
      r.mark("falls", 1160, 262, { h: 50 });
      r.sign(110, "Jump the rocks. The log keeps up.", 256);
      r.floor(2304, 192);
    }],
    ["The eddy", 896, (r) => {
      r.floor(608, 288);
      r.gap(96, 512, 0, "still");
      r.bob("rider", 288, 300, 112, 92, 0.75);
      r.log("sinker", 176, 306, 72, { sink: { delay: 0.6, speed: 30, depth: 50 } });
      r.mark("agenda", 500, 308);
      r.cast("timbit", 560, 262, "(He is standing on a log that is sinking. He is completely calm.)", { stand: "air" });
      r.arc(240, 460, 250, 14, 6);
    }],
  ]),
  section({ index: 5, key: "river5", name: "The Log Jam", role: "Find the one", scene: "river", exit: "trail", wet: true }, [
    ["Log jam", 1600, (r) => {
      r.floor(0, 352);
      r.cp("cp_river_jam", 48);
      r.cast("dexter", 208, 296, "One log is holding all of this together. Please don't.");
      r.gap(352, 992, 1, "river");
      r.log("sinker", 372, 300, 80, { sink: { delay: 1.1, speed: 46, depth: 60 } });
      r.log("roller", 472, 288, 104, { roll: 24 });
      r.glide("jam", "jam", 592, 272, 224, [[1120, 272]], 140, { glide: { when: "key", wait: 0.45 }, platform: { h: 40 } });
      r.cracked("key", 672, 216, 72, [672, 330], { look: "keylog", crackDelay: 0.35 });
      r.floor(1344, 256);
      r.arc(850, 1300, 220, 26, 8);
      r.fish([690, 186], [720, 186]);
      r.sign(300, "One of these is holding up the rest.");
    }],
  ]),
  section({ index: 6, key: "river6", name: "Koksilah Crossing", role: "The Eggplant Otter", scene: "river", exit: "trail", wet: true,
    boss: { kind: "otter", name: "Eggplant Otter", x: 720, y: 256, w: 40, h: 48, hp: 6, maxHp: 6, active: true, defeated: false, state: "idle", stateTimer: 1, pose: "idle", facing: -1, hurtTimer: 0, arenaMinX: 440, arenaMaxX: 860, sail: "sail", passX: 1816 },
    goal: { requiresBoss: true } }, [
    ["The otter", 1800, (r) => {
      r.floor(0, 1008);
      r.cp("cp_river_otter", 48);
      r.pickup("heart", 200, 274);
      r.ledge(416, 256, 72, { look: "boardwalk" });
      r.ledge(528, 208, 112, { look: "boardwalk" });
      r.ledge(704, 192, 112, { look: "boardwalk" });
      r.ledge(872, 240, 72, { look: "boardwalk" });
      r.arc(560, 780, 170, 22, 6);
      r.gap(1008, 792, 1, "river");
      r.glide("sail", "sail", 1012, 300, 112, [[1684, 300]], 230, { glide: { when: "breath", wait: 0.1 } });
      r.log("rider", 1360, 306, 90, { noFooting: true });
      r.arc(1180, 1640, 236, 30, 9);
      r.sign(330, "Big breath. Go over. Or bonk him, if you must.");
      r.sign(960, "Sit behind the roots. Let him blow.");
    }],
    ["The far bank", 560, (r) => {
      r.floor(0, 560);
      r.mark("logbridge", 120, 304);
      r.mark("loaf", 300, 304);
      r.arc(120, 380, 270, 8, 5);
    }],
  ]),
];
