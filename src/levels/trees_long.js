/** Level 4 · Climbing Trees. What you break stays broken. */
import { section } from "./kit.js";

const flex = { look: "flex", sink: { delay: 0, speed: 60, depth: 12 } };
export const TREES_SECTIONS = [
  section({ index: 1, key: "trees1", name: "Root Hollow", role: "Learn the limbs", scene: "trees", height: 1080, exit: "hollow",
    goal: { x: 552, y: 148 }, route: [[260, 976], [420, 928], [260, 880], [440, 832], [520, 784], [330, 736], [200, 688], [390, 640], [510, 688], [570, 640], [420, 592], [240, 544], [340, 420], [180, 400], [320, 352], [480, 304], [320, 256], [500, 208]] }, [
    ["The cedar", 640, (r) => {
      r.floor(0, 640);
      r.mark("trunk", 256, 0, { w: 128 });
      r.cp("cp_trees_base", 48);
      r.cast("dexter", 128, 1016, "I'll hold the tree. You go up the tree.");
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
      r.sign(310, "No way across. Yet.");
    }],
    ["The knot-hole", 672, (r) => {
      r.floor(0, 672);
      r.mark("hollow", 96, 88, { w: 460, h: 216 });
      r.limb(176, 224, 112);
      r.cracked("nook", 328, 128, 96, [336, 176]);
      r.limb(464, 144, 96);
      r.fairy("fairy_climbing_trees", 512, 112, "Up the side passage, in the warm part of the tree.");
      r.pickup("heart", 232, 194);
      r.fish([330, 274], [370, 274], [410, 274]);
      r.mark("riverview", 400, 180);
    }],
  ]),
  section({ index: 3, key: "trees3", name: "Inside the Cedar", role: "Down, then out", scene: "canopy", height: 1080, exit: "hollow", spawn: { x: 120, y: 130 },
    goal: { x: 1184, y: 580 }, route: [[180, 160], [340, 320], [180, 480], [340, 640], [180, 800], [460, 960], [640, 960], [770, 860], [880, 800], [1000, 720], [1080, 640]] }, [
    ["The hollow trunk", 512, (r) => {
      r.block(0, 0, 80, 1080, { look: "trunk", slick: true });
      r.block(432, 0, 80, 880, { look: "trunk", slick: true });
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
      r.ladder(270, 800, 170, "vine");
      r.limb(320, 816, 112);
      r.block(480, 640, 32, 240, { look: "trunk" });
      r.limb(400, 736, 64);
      r.limb(528, 688, 80);
      r.block(640, 640, 128, 440, { look: "trunk" });
      r.fish([278, 900], [278, 850], [370, 786], [430, 706], [560, 658]);
      r.sign(130, "Up climbs a vine. Jump lets go.", 960);
    }],
  ]),
  section({ index: 4, key: "trees4", name: "Syrup Canopy", role: "Trust the glue", scene: "canopy", exit: "hollow", goal: { y: 100 } }, [
    ["Syrup", 864, (r) => {
      r.floor(0, 224);
      r.cp("cp_trees_canopy", 48);
      r.gap(224, 528);
      r.limb(288, 280, 96, { look: "amber" });
      r.cracked("s1", 448, 256, 80, [448, 312]);
      r.limb(592, 264, 96, { look: "amber" });
      r.floor(752, 112);
      r.cast("ember", 176, 296, "It's glued. I tested it. By accident.");
      r.fish([330, 250], [480, 226], [630, 234]);
      r.bat(520, 150, 420, 680);
    }],
    ["Which one?", 640, (r) => {
      r.gap(0, 400);
      r.cracked("w1", 48, 240, 96, [48, 296]);
      r.cracked("w2", 160, 192, 96, [160, 248]);
      r.cracked("w3", 272, 144, 96, [272, 200]);
      r.block(400, 160, 240, 200, { look: "trunk", slick: true });
      r.ladder(376, 160, 160, "vine");
      r.fish([90, 210], [200, 162], [310, 114]);
    }],
  ]),
  section({ index: 5, key: "trees5", name: "The Crown", role: "The Maple Syrup Squirrel", scene: "canopy", height: 800, exit: "crown", revealDistantOwlOnClear: true,
    boss: { kind: "squirrel", name: "Maple Syrup Squirrel", x: 400, y: 512, w: 40, h: 48, hp: 6, maxHp: 6, active: true, defeated: false, state: "sticky", stateTimer: 1, pose: "sticky", facing: -1, hurtTimer: 0, baseY: 512, arenaMinX: 64, arenaMaxX: 576, passY: 180,
      tiers: [
        { limb: "bend", how: "bend", mark: [64, 230], start: 400, y: 560, range: [64, 576] },
        { limb: "break", how: "break", mark: [410, 576], start: 290, y: 416, range: [64, 576] },
        { limb: "bind", how: "bind", mark: [64, 230], start: 330, y: 272, range: [64, 576] },
      ] },
    goal: { x: 420, y: 68, requiresBoss: true }, route: [[250, 696], [430, 648], [270, 600], [150, 560], [150, 488], [330, 416], [490, 344], [320, 272], [150, 200], [330, 128]] }, [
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
      r.pickup("heart", 560, 714);
      r.fish([250, 666], [420, 618], [150, 458], [490, 314], [150, 170]);
      r.sign(130, "It charges where you stand. Let it break things for you.", 744);
    }],
  ]),
];
