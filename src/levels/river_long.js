/** Level 3 · River Crossing. Four kinds of log. */
import { section } from "./kit.js";

export const RIVER_SECTIONS = [
  section({ index: 1, key: "river1", name: "Somenos Marsh", role: "Learn to ride", scene: "marsh", exit: "trail", wet: true }, [
    ["The marsh", 960, (r) => {
      r.floor(0, 352);
      r.shallow(352, 304);
      r.floor(656, 400);
      r.cp("cp_river_marsh", 48);
      r.fog(0, 1920, 312, 0.85);
      r.cast("dexter", 224, 296, "Pale logs carry you. Dark ones are only pretending.");
      r.log("rider", 392, 300, 88);
      r.log("sinker", 520, 300, 88, { sink: { delay: 1.1, speed: 40, depth: 14 } });
      r.mark("heron", 690, 304);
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
      r.mark("heron", 456, 272);
      r.arc(160, 740, 214, 22, 9);
    }],
  ]),
  section({ index: 2, key: "river2", name: "The Cowichan", role: "Choose your log", scene: "river", exit: "trail", wet: true }, [
    ["Changing logs", 960, (r) => {
      r.floor(0, 128);
      r.floor(832, 224);
      r.cp("cp_river_logs", 40);
      r.gap(128, 704, 1, "river");
      for (let i = 0; i < 4; i++) r.drift("rider", 160 + i * 208, 300, 96, 62, 24, 856);
      for (let i = 0; i < 5; i++) r.ledge(216 + i * 128, 264, 56, { look: "stone", id: `hop${i}` });
      r.commuter(["hop2", "hop3", "hop4", "hop3"], 2.2, { seat: 0.5 });
      r.arc(240, 760, 206, 22, 9);
    }],
    // Two ways down the same river. Quick water low, with rocks to hop; slow water high, with the view.
    ["The fork", 960, (r) => {
      r.floor(832, 224);
      r.gap(96, 736, 1, "river");
      r.ledge(96, 208, 72, { look: "stone" });
      r.ledge(32, 256, 56, { look: "stone" });
      r.glide("fast", "rider", 104, 300, 96, [[728, 300]], 170, { glide: { wait: 0.35 } });
      r.rock(360, 274, 34, 60);
      r.rock(560, 274, 34, 60);
      r.glide("slow", "rider", 184, 200, 112, [[704, 200]], 78, { glide: { wait: 0.3 }, platform: { wire: { y: 96, x0: r.x + 40, x1: r.x + 900 } } });
      r.arc(330, 424, 246, 24, 4);
      r.arc(530, 624, 246, 24, 4);
      r.fish([260, 158], [340, 150], [420, 158], [500, 150], [580, 158], [660, 150]);
      r.mark("heron", 377, 274);
    }],
    ["Bad choices", 800, (r) => {
      r.floor(704, 192);
      r.gap(96, 608, 1, "river");
      const sink = { delay: 1.1, speed: 46, depth: 60 };
      r.log("sinker", 152, 300, 88, { sink });
      r.bob("rider", 308, 300, 96, 24, 1.1);
      r.log("sinker", 456, 300, 80, { id: "bad1", sink });
      r.log("sinker", 584, 300, 80, { id: "bad2", sink });
      r.commuter(["bad2", "bad1"], 2.6);
      r.fish([196, 250], [356, 236], [496, 250], [624, 250]);
      r.pickup("heart", 760, 274);
    }],
    // Frogs take the logs to work. When one lands on yours, it dips.
    ["Frog commute", 896, (r) => {
      r.floor(800, 192);
      r.gap(96, 704, 1, "river");
      const sink = { delay: 1.3, speed: 34, depth: 60 };
      [0, 1, 2, 3].forEach((i) => r.log("sinker", 136 + i * 164, 300, 112, { id: `commute${i}`, sink }));
      r.commuter(["commute1", "commute2", "commute3", "commute2"], 0.4);
      r.commuter(["commute3", "commute2", "commute1", "commute2"], 1.5);
      r.fish([190, 250], [354, 240], [518, 240], [682, 250]);
      r.sign(50, "Bounce off a frog. He's used to it.");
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
    // Two cats, one log. The more he fusses the faster it spins.
    // She went on ahead along the bank, so there's a walk between seeing her and seeing her again.
    ["Ember on the other end", 1616, (r) => {
      r.floor(0, 816);
      r.ledge(150, 256, 112, { look: "boardwalk" });
      r.ledge(330, 212, 112, { look: "boardwalk" });
      r.ledge(510, 256, 112, { look: "boardwalk" });
      r.arc(170, 600, 214, 40, 9);
      r.floor(1456, 160);
      r.cp("cp_river_tandem", 700);
      r.gap(816, 640, 0, "river");
      r.glide("tandem", "roller", 824, 300, 232, [[1216, 300]], 62, { glide: { wait: 0.5 }, platform: { log: "roller", rollCycle: { speed: 28, hold: 1.3, rest: 0.8 }, nervy: true } });
      r.cast("ember", 0, 0, "I'm perfectly calm. Are you calm? Stop running. BE CALM.", { on: "tandem", seat: 192 });
      r.arc(980, 1360, 240, 16, 7);
      r.sign(760, "Little steps.");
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
      r.frog(700, 656, 776);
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
  section({ index: 4, key: "river4", name: "The Rapids", role: "Hold on", scene: "river", pullBacks: [{ from: 9280, full: 9480, hold: 10200, to: 10470, most: 1.45, up: true }], exit: "trail", wet: true }, [
    // A slow log under a low tree. Lie down, or slide, or hop, and it all goes over.
    ["Under the branches", 1280, (r) => {
      r.floor(0, 160);
      r.floor(1120, 160);
      r.cp("cp_river_branches", 48);
      r.gap(160, 960, 1, "river");
      r.glide("low", "rider", 168, 300, 136, [[992, 300]], 96, { glide: { wait: 0.4 } });
      r.mark("lowtree", 330, 0, { w: 620 });
      // Too low to stand under, too tall to jump, then one you can only hop, then two close together.
      r.hazard("branch", 400, 150, 34, 134, { duck: true });
      r.hazard("branch", 590, 276, 30, 24);
      r.hazard("branch", 760, 150, 34, 134, { duck: true });
      r.hazard("branch", 850, 150, 34, 134, { duck: true });
      r.fish([416, 290], [604, 232], [776, 290], [866, 290]);
      r.sign(70, "Down to duck. Smudge is very good at lying down.");
    }],
    ["The rapids", 2400, (r) => {
      r.floor(0, 160, 256);
      r.block(-48, 280, 48, 24, { look: "bank", slick: true });
      r.cp("cp_river_eddy", 48, 256);
      r.s.softFalls.push({ x: r.x + 164, y: 288, w: 1016, h: 40, cost: 1 }, { x: r.x + 1180, y: 334, w: 1130, h: 60, cost: 1 });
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
    // Two logs, side by side, all the way down. Rocks in one lane, branches in the other.
    ["Two lanes", 1600, (r) => {
      r.floor(1440, 256);
      r.cp("cp_river_lanes", 24);
      r.gap(96, 1344, 1, "rapids");
      r.glide("laneA", "rider", 104, 300, 128, [[1304, 300]], 150, { glide: { wait: 0.4, with: "laneB" } });
      r.glide("laneB", "rider", 104, 244, 128, [[1304, 244]], 150, { glide: { wait: 0.4, with: "laneA" }, platform: { wire: { y: 92, x0: r.x + 40, x1: r.x + 1560 } } });
      for (const x of [440, 900]) r.rock(x, 264, 104, 70);
      for (const x of [690, 1130]) r.hazard("branch", x, 116, 34, 116);
      r.fish([460, 214], [492, 214], [524, 214], [676, 268], [706, 268], [736, 268], [920, 214], [952, 214], [984, 214], [1116, 268], [1146, 268], [1176, 268]);
      r.sign(60, "Up for rocks. Down for branches.");
    }],
    // Hundreds of them, all going the other way up. There is always one more back to land on.
    ["The salmon run", 2240, (r) => {
      r.cp("cp_river_salmon", 24);
      r.home("ss_river_falls", 0, 2240);
      const steps = Array.from({ length: 7 }, (_, i) => [r.x + 96 + i * 260, 304 - i * 25]);
      r.show("salmon", 96, 1916, { steps });
      r.block(1916, 144, 150, 216, { look: "bank", slick: true });
      r.ledge(2080, 200, 64, { look: "stone" });
      r.ledge(2130, 256, 64, { look: "stone" });
      r.floor(2066, 270);
      for (let i = 0; i < 13; i++) r.fish([150 + i * 135, 226 - i * 12], [186 + i * 135, 214 - i * 12]);
      r.pickup("heart", 1980, 112);
      r.sign(60, "They don't mind. They're busy. Hold Jump to go higher.");
      r.pullBack(20, 260, 1760, 2040, 1.4, { up: true });
    }],
    // Still water. Rings of foam where somebody is walking about underneath.
    ["Foam garden", 832, (r) => {
      r.floor(736, 192);
      r.gap(96, 640, 0, "still");
      const stones = [168, 300, 396, 548, 660];
      stones.forEach((x, i) => r.ledge(x, 308, 60, { look: "sunk", id: `foam${i}` }));
      // He knows where every stone is. Follow him, or land on him: he minds neither.
      r.commuter(["foam0", "foam1", "foam2", "foam3", "foam4", "foam3", "foam2", "foam1"], 1, { gentle: true, seat: 0.5 });
      // The old log flume, up out of the way. Nobody has used it since the mill. The view is free.
      r.ledge(24, 240, 64, { look: "boardwalk" });
      r.ledge(112, 176, 72, { look: "boardwalk" });
      r.ledge(200, 124, 1000, { look: "boardwalk" });
      r.fish([420, 94], [560, 94], [700, 94], [900, 94], [1040, 94]);
      r.mark("foamgarden", 96, 310, { w: 640, stones: stones.map((x) => r.x + x + 30) });
      r.arc(200, 690, 262, 12, 7);
    }],
    ["The eddy", 896, (r) => {
      r.floor(608, 288);
      r.gap(96, 512, 0, "still");
      r.bob("rider", 288, 300, 112, 92, 0.75);
      Object.assign(r.s.platforms.at(-1), { id: "eddyA" });
      r.log("sinker", 176, 306, 72, { id: "eddyB", sink: { delay: 0.6, speed: 30, depth: 50 } });
      r.commuter(["eddyA", "eddyB"], 2.4);
      r.mark("agenda", 500, 308);
      r.cast("timbit", 560, 262, "(He is standing on a log that is sinking. He is completely calm.)", { stand: "air" });
      r.arc(240, 460, 250, 14, 6);
    }],
    // The whole winter's logs, all at once. None of them will hold him for long.
    ["Log drive", 1344, (r) => {
      r.gap(96, 1120, 1, "river");
      // The logs slide in under one bank and out under the other.
      for (let i = 0; i < 14; i++) r.drift("sinker", 24 + i * 96, 304, i % 3 === 1 ? 60 : 74, 26, 24, 1368, { sink: { delay: 0.12, speed: 62, depth: 66 } });
      r.floor(0, 96);
      r.floor(1216, 128);
      r.cp("cp_river_drive", 24);
      r.arc(140, 1180, 246, 18, 14);
      r.sign(52, "Don't stop.");
    }],
    ["The bend", 1240, (r) => {
      // The river comes round once more, and there they are in the middle of it, going round and round.
      r.floor(0, 480);
      r.shallow(480, 380); // he can paddle: nothing in a quiet room hurts
      r.log("cedar", 500, 300, 96);
      r.log("cedar", 744, 300, 96);
      r.floor(860, 380);
      r.arc(560, 780, 236, 26, 7);
      r.quiet("river", 1240, undefined, { up: true, scene: "bailing" });
    }],
  ]),
  section({ index: 5, key: "river5", name: "The Log Jam", role: "Find the one", scene: "river", pullBacks: [{ from: 560, full: 760, hold: 1180, to: 1420, most: 1.5, up: true }], exit: "trail", wet: true }, [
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
      r.mark("surge", 352, 304, { w: 992 });
      r.sign(300, "One of these is holding up the rest. (Or yowl at it.)");
    }],
    // Somewhere upstream, something breathes out. An empty raft goes past like a leaf.
    ["A big breath", 1088, (r) => {
      r.floor(0, 160);
      r.floor(928, 160);
      r.cp("cp_river_breath", 24);
      r.gap(160, 768, 1, "river");
      r.block(168, 300, 112, 18, { oneWay: true, look: "sail", blown: { from: r.x + 168, to: r.x + 808, wait: 2, out: 230, hold: 1, back: 170 } });
      r.mark("farbreath", 168, 262);
      r.arc(320, 780, 236, 22, 8);
      r.sign(90, "Wait for it to come back.");
    }],
  ]),
  section({ index: 6, key: "river6", name: "Koksilah Crossing", role: "The Eggplant Otter", scene: "river", home: { img: "ss_home_otter", from: -400, to: 1120 }, pullBacks: [{ from: 1060, full: 1400, hold: 4000, to: 4260, most: 1.45, up: true }], exit: "trail", wet: true,
    boss: { kind: "otter", name: "Eggplant Otter", x: 720, y: 256, w: 40, h: 48, active: true, facing: -1, hurtTimer: 0, arenaMinX: 300, arenaMaxX: 900, sail: "sail", passX: 4324 },
    goal: { requiresBoss: true } }, [
    ["The otter", 1008, (r) => {
      r.floor(0, 1008);
      r.cp("cp_river_otter", 48);
      r.pickup("heart", 200, 274);
      r.ledge(416, 256, 72, { look: "boardwalk" });
      r.ledge(528, 208, 112, { look: "boardwalk" });
      r.ledge(704, 192, 112, { look: "boardwalk" });
      r.ledge(872, 240, 72, { look: "boardwalk" });
      r.arc(560, 780, 170, 22, 6);
      r.sign(150, "He gets tired. Wait for it. Bonking him only makes him cross.");
    }],
    // One breath, the whole river. Stand at the front to go faster and at the back to go slower.
    ["The last breath", 3300, (r) => {
      r.gap(0, 3300, 1, "river");
      r.glide("sail", "sail", 4, 300, 112, [[360, 300], [520, 262], [680, 300], [1060, 304], [1230, 240], [1410, 300], [1780, 304], [1930, 262], [2080, 300], [2420, 304], [2600, 226], [2800, 300], [3176, 300]], 265, { glide: { when: "breath", wait: 0.05, gather: 260, lean: 0.3 }, platform: { hidden: true } });
      r.mark("sailrun", 0, 300, { w: 3300 });
      r.arc(470, 680, 200, 26, 6);
      r.arc(1130, 1420, 176, 34, 8);
      r.arc(1860, 2080, 200, 26, 6);
      r.arc(2500, 2800, 160, 36, 8);
    }],
    // Long enough for the otter to finish talking, and for somebody else to say what they think of him.
    ["The far bank", 1240, (r) => {
      r.floor(0, 1240);
      // Off work. They have all seen the otter do that before.
      r.frog(210, 190, 262, undefined, { gentle: true });
      r.frog(430, 410, 520, undefined, { gentle: true, jumpTimer: 0.5 });
      r.mark("logbridge", 120, 304);
      r.mark("loaf", 300, 304);
      r.arc(120, 380, 270, 8, 5);
      r.ledge(600, 256, 112, { look: "boardwalk" });
      r.arc(560, 760, 214, 22, 6);
    }],
  ]),
];
