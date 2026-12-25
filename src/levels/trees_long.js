/** Level 4 · Climbing Trees. What you break stays broken. */
import { section } from "./kit.js";

const flex = { look: "flex", sink: { delay: 0, speed: 60, depth: 12 } };
export const TREES_SECTIONS = [
  section({ index: 1, key: "trees1", name: "Root Hollow", role: "Learn the limbs", scene: "trees", height: 1080, exit: "hollow",
    goal: { x: 1208, y: 148 }, route: [[260, 976], [420, 928], [260, 880], [440, 832], [520, 784], [330, 736], [200, 688], [390, 640], [510, 688], [570, 640], [420, 592], [240, 544], [340, 420], [180, 400], [320, 352], [480, 304], [320, 256], [500, 208], [720, 208], [846, 150], [1000, 120], [1200, 208]] }, [
    ["The cedar", 640, (r) => {
      r.floor(0, 640);
      r.mark("trunk", 256, 0, { w: 128 });
      r.cp("cp_trees_base", 48);
      r.cast("dexter", 128, 1016, "We built a bridge. Don't ask. I'll hold the tree.");
      r.limb(192, 976, 128);
      r.limb(368, 928, 128);
      r.limb(192, 880, 128);
      r.ladder(310, 736, 144, "bark");
      r.limb(400, 832, 112, flex);
      r.limb(496, 784, 112, flex);
      r.limb(272, 736, 176);
      r.cast("ember", 572, 636, "Pale wood means it's cracked. Obviously I noticed.", { });
      r.limb(144, 688, 112);
      r.cracked("first", 336, 640, 112, [448, 688]);
      r.limb(528, 640, 112);
      r.limb(368, 592, 112);
      r.limb(176, 544, 128);
      r.limb(320, 496, 104, { look: "flex", spring: 520 });
      r.limb(128, 400, 128);
      r.limb(288, 352, 112);
      r.limb(432, 304, 112, flex);
      r.limb(272, 256, 128);
      r.limb(432, 208, 208);
      r.fish([250, 946], [420, 898], [250, 850], [450, 800], [550, 750], [390, 610], [230, 514], [370, 440], [370, 400], [190, 370], [490, 274], [330, 226]);
      r.sign(230, "Pale limbs break. What falls stays.", 1024);
    }],
    // Three green boughs over open air. Near the trunk they nod; out at the tip they throw.
    ["The bow", 656, (r) => {
      r.floor(0, 656);
      r.mark("trunk", 480, 0, { w: 96, seed: 5 });
      r.limb(0, 208, 144);
      r.limb(208, 232, 128, { look: "flex", spring: 480, bow: { dir: 1, near: 300, far: 600 } });
      r.limb(384, 88, 112, { look: "flex" });
      r.limb(400, 256, 112, { look: "flex", spring: 480, bow: { dir: 1, near: 300, far: 600 } });
      r.limb(528, 208, 128);
      r.ladder(24, 208, 816, "bark");
      r.arc(250, 420, 170, 90, 6);
    }],
  ]),
  section({ index: 2, key: "trees2", name: "The Knot-hole", role: "Break it on purpose", scene: "trees", exit: "hollow" }, [
    ["On purpose", 672, (r) => {
      r.floor(0, 352);
      r.cp("cp_trees_knot", 48);
      r.ledge(176, 256, 96, { look: "limb", h: 14 });
      r.limb(304, 208, 96);
      r.gap(352, 320);
      r.cracked("bridge", 456, 176, 144, [440, 296]);
      r.arc(330, 640, 146, 18, 6);
    }],
    // One limb. Stand near the trunk and it drops low for the short way; out at the tip it swings high.
    ["Two ways to break it", 704, (r) => {
      r.floor(0, 192);
      r.gap(192, 368);
      r.limb(112, 256, 80);
      r.cracked("choice", 232, 200, 144, [232, 200], { lodges: { left: { x: r.x + 232, y: 288 }, right: { x: r.x + 344, y: 248 } }, crackDelay: 0.6 });
      r.limb(424, 296, 64, { look: "flex" });
      r.limb(520, 184, 112);
      r.floor(560, 144);
      r.fish([452, 264], [500, 262], [530, 264]);
      r.fish([548, 152], [580, 152], [612, 152], [460, 190]);
    }],
    // The four coworkers will have to cross whatever is left of these two.
    ["High or low", 736, (r) => {
      r.floor(0, 32);
      r.gap(32, 704);
      r.limb(32, 200, 120);
      r.limb(0, 256, 56);
      r.cracked("high", 182, 148, 110, [288, 172]);
      r.cracked("low", 182, 248, 110, [272, 264]);
      r.limb(446, 276, 100);
      r.limb(462, 172, 240);
      r.ladder(502, 172, 104, "bark");
      r.mark("overhead", 600, 40);
      r.fish([352, 128], [392, 128], [330, 226], [380, 226]);
    }],
    ["The knot-hole", 672, (r) => {
      r.floor(0, 672);
      r.limb(176, 224, 112);
      r.cracked("nook", 328, 128, 96, [336, 176]);
      r.limb(464, 144, 96);
      r.fairy("fairy_climbing_trees", 512, 112, "Up the side passage, in the warm part of the tree.");
      r.pickup("heart", 232, 194);
      r.fish([330, 274], [370, 274], [410, 274]);
    }],
    // Sit in the dry and let the weather build the stairs.
    ["Rain hollow", 1132, (r) => {
      r.floor(0, 1132);
      r.cp("cp_trees_rain", 24);
      r.s.rain = { from: r.x + 320, to: r.x + 990, calm: 1.4, pour: 2.2 };
      r.fog(0, 1132, 304, 0.6);
      const wet = (id, x, y, lodge, n) => r.cracked(id, x, y, 112, lodge, { brokenBy: "rain", loosened: n });
      wet("rain1", 496, 84, [480, 256], 1);
      wet("rain2", 600, 66, [580, 208], 2);
      wet("rain3", 684, 48, [672, 164], 3);
      r.block(796, 128, 192, 176, { look: "trunk", slick: true });
      r.mark("downpour", 0, 0, { w: 1132 });
      r.fish([530, 226], [630, 178], [730, 134], [860, 98], [900, 98]);
      r.sign(410, "It's dry in here.");
    }],
  ]),
  section({ index: 3, key: "trees3", name: "Inside the Cedar", role: "Down, then out", scene: "canopy", height: 1080, headroom: 760, exit: "hollow", spawn: { x: 330, y: -630 },
    goal: { x: 2512, y: 476 }, route: [[330, -600], [190, -590], [190, 130], [340, 320], [180, 480], [340, 640], [180, 800], [460, 960], [640, 960], [770, 860], [880, 800], [1000, 720], [1080, 640], [1200, 640], [1340, 600], [1500, 560], [1660, 520], [1800, 640], [2050, 640], [2240, 600], [2430, 536], [2530, 536]] }, [
    ["The hollow trunk", 512, (r) => {
      r.block(0, -760, 80, 1840, { look: "trunk", slick: true });
      r.block(432, -760, 80, 1640, { look: "trunk", slick: true });
      // Four floors up, one enormous limb, and it has been waiting for somebody heavy.
      r.block(256, -600, 176, 16, { look: "wood" });
      r.cp("cp_trees_fall", 330, -600);
      r.glide("bigfall", "biglimb", 80, -600, 176, [[80, 144]], 330, { glide: { wait: 0.45, gather: 420 } });
      [-470, -330, -190, -50].forEach((y) => {
        r.brittle("wood", "bigfall", 80, y, 176, 16);
        r.block(256, y, 176, 16, { look: "wood" });
        r.fish([330, y - 30], [170, y + 70]);
      });
      r.mark("inside", 80, 0, { w: 352, h: 1080 });
      [160, 320, 480, 640, 800].forEach((y, i) => {
        const left = i % 2 === 0;
        r.block(left ? 80 : 256, y, 176, 16, { look: "wood" });
        r.cracked(`floor${i}`, left ? 256 : 80, y, 176, [left ? 256 : 80, y + 146], { look: "wood" });
        r.fish([left ? 330 : 160, y + 60], [left ? 330 : 160, y + 100]);
      });
      r.block(0, 960, 560, 120, { look: "wood" });
    }],
    ["The vines", 768, (r) => {
      r.cp("cp_trees_vines", 8, 960);
      r.limb(96, 960, 128);
      r.ladder(270, 330, 640, "vine", true);
      r.limb(226, 330, 112);
      // All the way up, and to the left: nobody would think of looking.
      r.limb(60, 360, 204);
      r.fish([90, 322], [120, 316], [150, 322], [180, 316], [210, 322]);
      r.limb(320, 816, 112);
      r.block(480, 640, 32, 240, { look: "trunk" });
      r.limb(400, 736, 64);
      r.limb(528, 688, 80);
      r.block(640, 640, 128, 440, { look: "trunk" });
      r.fish([278, 900], [278, 850], [370, 786], [430, 706], [560, 658]);
      r.sign(130, "Up climbs a vine. Jump lets go.", 960);
    }],
    // Three long vines over open air, evenly spaced. Wherever he lets go, there is vine enough below to catch.
    ["Vine to vine", 688, (r) => {
      r.gap(0, 528, 1, "pit", 1000);
      r.ladder(100, 110, 640, "vine", true);
      r.ladder(236, 110, 630, "vine", true);
      r.ladder(372, 110, 620, "vine", true);
      r.mark("trunk", 20, 0, { w: 60, seed: 3, slim: true });
      r.limb(76, 110, 350, { grows: 1, reach: 6 }); // one long bough, and all three hang from it
      r.limb(-150, 150, 244);
      // Right up at the top of a vine, where nobody would think of going. Somebody has thrown him a party.
      r.pickup("heart", -60, 112);
      r.pickup("feast", -108, 126);
      r.pickup("balloons", -56, 122);
      r.fish([-10, 112], [20, 106], [50, 112], [150, 330], [286, 300], [422, 330]);
      r.block(528, 640, 160, 440, { look: "trunk" });
      r.fish([110, 540], [178, 500], [246, 520], [314, 480], [382, 500], [460, 500], [540, 590]);
      r.sign(-70, "Jump from vine to vine. He grabs on by himself.", 640);
    }],
    // One rope over one bough. Sit on this end and that end goes up.
    ["Swing pair", 640, (r) => {
      r.gap(0, 416, 1, "pit", 1000);
      r.cp("cp_trees_swing", -60, 640);
      r.limb(72, 640, 112, { id: "swingA", pair: { with: "swingB", top: 576, bottom: 704, rate: 80 } });
      r.limb(236, 640, 112, { id: "swingB", pair: { with: "swingA", top: 576, bottom: 704, rate: 80 } });
      r.mark("swingrope", 128, 420, { a: "swingA", b: "swingB" });
      r.block(416, 536, 224, 544, { look: "trunk" });
      r.fish([128, 600], [290, 540], [380, 500]);
    }],
  ]),
  section({ index: 4, key: "trees4", name: "Syrup Canopy", role: "Trust the glue", scene: "canopy", exit: "hollow", goal: { x: 6800, y: 100 }, height: 1080, ground: 1024, pullBacks: [{ from: 3620, full: 3910, hold: 3980, to: 4120, most: 2, above: 170 }],
    route: [[330, 1000], [480, 976], [640, 984], [800, 1024], [1000, 984], [1200, 970], [1400, 1024], [1800, 1024], [2100, 1024], [2190, 960], [2310, 912], [2430, 864], [2580, 880], [2840, 836], [3000, 850], [3140, 880], [3480, 880], [3670, 820], [3820, 760], [3670, 700], [3500, 640], [3670, 580], [3820, 520], [3670, 460], [3500, 400], [3670, 340], [3820, 280], [3670, 220], [3620, 160], [3920, 160], [4320, 160], [4640, 160], [4760, 160], [5900, 160]] }, [
    ["Syrup", 864, (r) => {
      r.floor(0, 224);
      r.cp("cp_trees_canopy", 48);
      r.gap(224, 528);
      r.limb(288, 1000, 96, { look: "amber" });
      r.cracked("s1", 448, 976, 80, [448, 1008]);
      r.limb(592, 984, 96, { look: "amber" });
      r.floor(752, 112);
      r.cast("ember", 176, 1016, "It's glued. I tested it. By accident.");
      r.fish([330, 970], [480, 946], [630, 954]);
      r.beetle(630, 596, 684, 984);
      r.fish([612, 894], [640, 884], [668, 894]);
      r.bat(520, 870, 420, 680);
    }],
    // Fresh syrup holds. Old syrup lets go. It drips along the row, and so should he.
    ["Amber clock", 704, (r) => {
      r.gap(0, 560);
      r.cp("cp_trees_amber", -60);
      [[40, 984], [176, 960], [312, 976], [448, 984]].forEach(([x, y], i) =>
        r.limb(x, y, 92, { look: "amberclock", kind: "disappearing", period: 4.2, duty: 0.6, phase: 4.2 - i * 0.55 }));
      r.floor(560, 144);
      r.fish([86, 950], [222, 926], [358, 942], [494, 950]);
      r.sign(-30, "Gold holds. Brown doesn't.");
    }],
    // Somebody has labelled every single one.
    ["The pantry", 576, (r) => {
      r.floor(0, 576);
      const row = (x0, x1) => Array.from({ length: Math.floor((x1 - x0) / 13) }, (_, i) => x0 + i * 13);
      [[56, 976, 464], [104, 928, 368], [152, 880, 272], [200, 832, 176]].forEach(([x, y, w]) => {
        r.ledge(x, y, w, { look: "shelf" });
        r.loose("jar", y, ...row(x + 6, x + w - 14));
      });
      r.beetle(500, 470, 560);
      r.mark("mine", 288, 800);
      r.pickup("heart", 346, 794);
    }],
    ["Which one?", 640, (r) => {
      r.gap(0, 400);
      r.cracked("w1", 48, 960, 96, [48, 992]);
      r.cracked("w2", 160, 912, 96, [160, 944]);
      r.cracked("w3", 272, 864, 96, [272, 896]);
      r.block(400, 880, 240, 200, { look: "trunk", slick: true });
      r.ladder(376, 880, 160, "vine");
      r.fish([90, 930], [200, 882], [310, 834]);
    }],
    // He only touches the first one.
    ["Knock-on", 640, (r) => {
      r.block(0, 880, 56, 200, { look: "trunk", slick: true });
      r.gap(56, 456);
      r.cp("cp_trees_knock", 8, 880);
      r.cracked("k1", 76, 836, 108, [92, 880], { knocks: "k2", crackDelay: 0.35 });
      r.cracked("k2", 232, 736, 108, [228, 872], { brokenBy: "k1", knocks: "k3" });
      r.cracked("k3", 384, 690, 108, [366, 880], { brokenBy: "k1" });
      r.floor(512, 128, 880);
      r.fish([130, 806], [280, 830], [420, 840]);
    }],
    // A long open climb. Everything he breaks on the way up is still there to look down on.
    ["Everything you broke", 640, (r) => {
      r.floor(0, 640, 880);
      r.mark("trunk", 272, 0, { w: 96, seed: 9 });
      r.cp("cp_trees_climb", 24, 880);
      r.limb(168, 820, 176);
      r.cracked("e1", 336, 760, 144, [360, 792]);
      r.limb(184, 700, 144);
      r.beetle(230, 188, 324, 700);
      r.cracked("e2", 40, 640, 128, [56, 672]);
      r.limb(184, 580, 144);
      r.cracked("e3", 344, 520, 128, [360, 552]);
      r.limb(184, 460, 144);
      r.cracked("e4", 32, 400, 136, [48, 432]);
      r.limb(184, 340, 144);
      r.cracked("e5", 344, 280, 128, [360, 312]);
      r.limb(168, 220, 160);
      r.limb(96, 160, 544);
      r.fish([240, 790], [410, 730], [100, 610], [250, 550], [410, 490], [100, 370], [250, 310], [410, 250]);
    }],
    // Far too big. Nobody home. One blue feather.
    ["The nest", 480, (r) => {
      r.limb(0, 160, 480);
      r.mark("nest", 232, 160);
      r.fish([200, 118], [240, 112], [280, 118]);
      r.sign(70, "The Owl's nest. Private. Whatever you find here belongs to the Owl.", 160);
    }],
    // His own tap, his own syrup, all of it at once. Down and round and round, and then up.
    ["The syrup flood", 1620, (r) => {
      r.limb(0, 160, 190, { look: "wood" });
      r.cp("cp_trees_flood", 40, 160);
      r.mark("floodtrunk", 560, 0, { w: 210 });
      r.glide("bark", "bark", 200, 172, 116, [[860, 330], [340, 480], [880, 630], [330, 780], [760, 890], [1010, 880], [1150, 520], [1210, 168]], 235, { glide: { wait: 0.5, gather: 200 } });
      r.show("flood", 0, 1620, { ride: "bark" });
      r.limb(1330, 160, 290, { look: "wood" });
      for (const [x, y] of [[420, 190], [620, 240], [800, 284], [700, 360], [500, 400], [480, 480], [700, 540], [840, 590], [600, 670], [420, 720], [560, 800], [860, 850], [1090, 640], [1200, 330], [1270, 110], [1300, 116]]) r.fish([x, y]);
      r.sign(120, "PROPERTY OF THE SQUIRREL. DO NOT TURN TAP.", 160);
      r.pullBack(60, 230, 1180, 1420, 1.3, { deep: true });
    }],
    // Above all of it. This is what the squirrel has been keeping to himself.
    ["Above the cedars", 740, (r) => {
      r.limb(0, 160, 740, { look: "wood" });
      r.quiet("trees", 740, 160, { back: 1, scene: "hoard" });
    }],
  ]),
  section({ index: 5, key: "trees5", name: "The Crown", role: "The Maple Syrup Squirrel", scene: "canopy", height: 800, headroom: 460, exit: "crown", owlAbove: { x: 452, y: -240 },
    home: { img: "ss_home_squirrel", from: -400, to: 1400, dim: 0.22 },
    boss: { kind: "squirrel", name: "Maple Syrup Squirrel", x: 400, y: 512, w: 40, h: 48, active: true, facing: -1, hurtTimer: 0, baseY: 512, arenaMinX: 64, arenaMaxX: 576, passY: 180,
      tiers: [
        { limb: "bend", how: "bend", by: "rush", mark: [64, 230], start: 400, y: 560, range: [64, 576] },
        { limb: "break", how: "break", by: "slam", mark: [410, 576], start: 290, y: 416, range: [64, 576] },
        { limb: "bind", how: "bind", by: "roll", mark: [64, 230], start: 330, y: 272, range: [64, 576] },
      ] },
    goal: { x: 420, y: -68, requiresBoss: true }, route: [[250, 696], [430, 648], [270, 600], [150, 560], [150, 488], [330, 416], [490, 344], [320, 272], [150, 200], [330, 128], [170, 64], [400, -8]] }, [
    ["The crown", 640, (r) => {
      r.floor(0, 640);
      r.cp("cp_trees_squirrel", 48);
      r.mark("trunk", 272, 0, { w: 96 });
      r.mark("claws", 300, 660);
      r.limb(192, 696, 128);
      r.limb(368, 648, 128);
      r.limb(208, 600, 128);
      r.cast("timbit", 548, 640, "(Hanging by his tail, he points up at something very sticky.)", { stand: "hang" });
      r.limb(496, 624, 96);
      for (const y of [560, 416, 272]) r.limb(64, y, 512, { look: "bough" });
      r.cracked("bend", 96, 424, 112, [96, 488], { crackDelay: 0.12, look: "flex" });
      r.cracked("break", 432, 280, 112, [432, 344], { crackDelay: 0.12 });
      r.cracked("bind", 96, 136, 112, [96, 200], { crackDelay: 0.12, look: "amber" });
      r.limb(256, 128, 256, { look: "bough" });
      // Out of the squirrel's reach and on up into the light. Something is already sitting at the top of it.
      r.limb(112, 64, 128);
      r.limb(208, -8, 304, { look: "bough" });
      r.limb(352, -240, 176);
      r.pickup("heart", 560, 714);
      r.fish([250, 666], [420, 618], [150, 458], [490, 314], [150, 170], [150, 34], [190, 34], [300, -38], [340, -38]);
      r.sign(130, "He comes for where you stand. Let him break things for you.", 744);
    }],
  ]),
];
// Every limb he brings down lets some light in.
for (const s of TREES_SECTIONS) s.marks.push({ kind: "sunshafts", x: 0, y: 0, w: s.width });
