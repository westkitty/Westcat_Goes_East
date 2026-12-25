/** Level 6 · The Owl. Make it miss; everything at once; walk away. */
import { VIEWS } from "../game/views.js";
import { section } from "./kit.js";

const DEEP = 720; // Tzouhalem starts two screens further down the hill

const owl = (round, extra = {}) => ({ kind: "owl", round, name: "Crystalline Owl", x: -80, y: 40, w: 56, h: 56, phase: round, active: true, state: "hover", stateTimer: 1, pose: "idle", facing: 1, hurtTimer: 0, baseY: 100, arenaMinX: 0, arenaMaxX: 9999, cycle: 0, ...extra });

export const OWL_SECTIONS = [
  section({ index: 1, key: "owl1", name: "Mount Tzouhalem", role: "Make it miss", scene: "tzouhalem", bgOverride: "bg_tzouhalem", finaleRound: 1, exit: "ridge", pullBacks: [{ from: 6360, full: 6540, hold: 7060, to: 7240, most: 1.6, up: true }], boss: owl(1), home: { img: "ss_home_owl", from: 4420, to: 5260 }, height: 360 + DEEP, ground: 304, goal: { requiresBoss: true }, spawn: { x: 48, y: 274 + DEEP }, views: [{ x: 1280, w: 6280, maxY: 0 }],
    route: [[560, 1024], [760, 970], [1000, 910], [1150, 850], [980, 790], [800, 730], [980, 670], [1150, 610], [980, 550], [800, 490], [980, 430], [1120, 370], [1240, 300], [3200, 304], [4400, 304], [4580, 304], [6080, 304], [6140, 88]] }, [
    ["Ridge trail", 640, (r) => {
      const y = 304 + DEEP;
      r.floor(0, 1280, y);
      r.cp("cp_finale_tzouhalem", 48, y);
      r.cast("dexter", 136, y - 8, "\"We'll wait right here at the lookout. You go and be looked at.\"");
      r.cast("ember", 208, y - 8, "\"Don't get carried away. Literally.\"");
      r.mark("bigprint", 380, y);
      r.mark("pinecone", 520, y);
      r.home(VIEWS.owl_finale, -260, 860);
      r.s.quietRooms.push({ from: r.x + 40, to: r.x + 600 });
      r.fish([400, y - 34], [440, y - 42], [480, y - 34]);
    }],
    // Straight up the hillside, from one old perch to the next.
    ["The climb", 640, (r) => {
      r.floor(560, 80, 304);
      r.block(560, 320, 80, 704, { look: "cliff", slick: true });
      [[60, 970, 144], [280, 910, 120], [440, 850, 112], [260, 790, 128], [80, 730, 128], [260, 670, 112], [440, 610, 112], [260, 550, 128], [80, 490, 128], [260, 430, 112], [420, 366, 120]].forEach(([x, py, w], i) => {
        r.ledge(x, py, w, { look: "boardwalk" });
        r.fish([x + w / 2, py - 32]);
      });
      [[120, 970], [330, 790], [150, 490]].forEach(([x, py]) => r.prop("perch", x, { h: 50, draw: "perch", y: py }));
      r.cp("cp_finale_climb", 480, 610);
      r.mark("view", 200, 430);
      r.mark("owlshadow", -640, 0, { w: 4400 });
    }],
    ["Stand here", 640, (r) => {
      r.floor(0, 1920);
      r.dive(120, 480, "tree", 1.4, 360);
      r.wall("tree", 480, 96, 52, 208, { look: "deadtree" });
      r.sign(200, "It dives where you stand. Stand by the tree. Then don't.");
      r.fish([560, 270], [590, 270]);
    }],
    ["Pick your wall", 640, (r) => {
      r.crate(180, 36, 50, undefined, "rock");
      r.limb(270, 232, 130, { look: "boardwalk" });
      r.dive(120, 480, "pair", 1.15, 420);
      r.wall("pair", 480, 208, 44, 96, { look: "brush" });
      r.wall("pair", 480, 64, 44, 144, { look: "crystal", pale: true });
      r.ledge(544, 176, 96, { look: "boardwalk" });
      r.fish([558, 146], [586, 146]);
      r.pickup("heart", 610, 146);
    }],
    // The first miss opens a gap. The second has to be led through it.
    ["Two misses", 640, (r) => {
      r.dive(60, 260, "front", 1.2, 420);
      r.wall("front", 260, 96, 44, 208, { look: "deadtree" });
      r.dive(300, 500, "back", 1.2, 440);
      r.wall("back", 500, 40, 60, 264, { look: "crystal" });
      r.fish([330, 270], [370, 262], [410, 270]);
      r.pickup("heart", 440, 274);
    }],
    // It goes across the sun, and stays there. Crystals to steer by. Two eyes to steer by, if he likes.
    ["The eclipse", 1280, (r) => {
      r.floor(0, 96);
      r.cp("cp_finale_eclipse", 24);
      r.gap(96, 1088, 0);
      r.home("ss_eclipse_sky", -60, 1340);
      const steps = [[140, 270], [286, 236], [432, 206], [578, 236], [724, 266], [870, 232], [1016, 262]];
      for (const [x, y] of steps) {
        r.ledge(x, y, 96, { look: "ledge" });
        r.fish([x + 40, y - 30]);
      }
      r.show("eclipse", 60, 1230, { lights: steps.map(([x, y]) => [r.x + x + 78, y]).concat([[r.x + 70, 304], [r.x + 1210, 304]]) });
      r.floor(1184, 96);
    }],
    ["The old perches", 560, (r) => {
      r.floor(0, 3080);
      r.cp("cp_finale_perches", 48);
      [120, 210, 300, 390].forEach((x, i) => r.prop("perch", x, { h: 44 + i * 6, draw: "perch" }));
      r.ledge(424, 224, 80, { look: "boardwalk" });
      r.fairy("fairy_tzouhalem_ridge", 464, 192, "Behind the last perch. Facing east.");
    }],
    ["Feathers", 640, (r) => {
      r.block(384, 128, 176, 176, { look: "cliff", slick: true });
      r.feather(300, 264, 1, 60);
      r.feather(236, 216, 2, 60);
      r.feather(312, 168, 3, 60);
      r.sign(80, "It throws feathers. It misses. They stay.");
      r.arc(400, 540, 100, 16, 5);
    }],
    // It aims at him. So where he stands is where the next step goes.
    ["Choose your steps", 640, (r) => {
      r.block(448, 88, 192, 216, { look: "cliff", slick: true });
      r.s.aimFeathers = { from: r.x + 40, to: r.x + 440, top: 104 };
      for (let i = 0; i < 6; i++) r.block(200, -60, 56, 10, { oneWay: true, hidden: true, look: "feather", feather: { aimed: true, order: i } });
      r.cp("cp_finale_steps", 24);
      r.sign(70, "It throws at you. Every one you dodge is a step.");
      r.fish([480, 58], [520, 58], [560, 58]);
    }],
    ["The enormous miss", 1120, (r) => {
      r.dive(80, 360, "snag1", 1.0, 440);
      r.wall("snag1", 360, 112, 40, 192, { look: "snag" });
      r.dive(400, 640, "snag2", 0.95, 460);
      r.wall("snag2", 640, 96, 40, 208, { look: "snag" });
      r.dive(680, 900, "ridge", 1.3, 520);
      r.wall("ridge", 900, 40, 100, 264, { look: "ridge", finale: true });
      r.pickup("heart", 60, 274);
    }],
  ]),
  section({ index: 2, key: "owl2", name: "Mount Prevost", role: "Everything at once", scene: "prevost", bgOverride: "bg_prevost", finaleRound: 2, sectionClearEventId: "ev_prevost_gust", exit: "storm", headroom: 420, boss: owl(2, { passX: 9116 }), goal: { requiresBoss: true } }, [
    ["Loose rock", 800, (r) => {
      r.floor(0, 960);
      r.cp("cp_finale_prevost", 48);
      r.block(200, 256, 160, 48, { look: "ledge", slick: true });
      r.push("boulder", "boulder", 260, 208, 44, 48, { edge: 338, to: [420, 256], speed: 66 });
      r.block(520, 192, 280, 112, { look: "cliff", slick: true });
      r.wind(100, 800, -50, { cycle: { blow: 1.6, calm: 1.8 }, oneWay: true });
      r.flag(160, 480, 700);
      r.fish([560, 160], [620, 160], [680, 160]);
    }],
    ["Juniper springs", 880, (r) => {
      r.floor(720, 160, 208);
      r.gap(160, 560);
      r.block(0, 192, 96, 112, { look: "cliff", slick: true });
      r.awning(208, 264, 2, 96);
      r.awning(400, 256, 2, 96);
      r.awning(576, 248, 2, 96);
      r.s.platforms.slice(-3).forEach((p) => (p.look = "juniper"));
      r.wind(120, 700, 70);
      r.flag(60, 740);
      r.arc(260, 440, 150, 28, 5);
      r.arc(460, 620, 142, 28, 5);
    }],
    ["Scree ride", 1280, (r) => {
      r.s.softFalls.push({ x: r.x + 4, y: 336, w: 1090, h: 60, cost: 1, dry: true });
      r.glide("slab", "slab", 8, 204, 128, [[420, 240], [700, 288], [968, 300]], 150, { glide: { wait: 0.4 } });
      r.rock(330, 204, 34, 60);
      r.rock(620, 246, 34, 60);
      r.limb(740, 226, 112, { look: "boardwalk", noFooting: true });
      r.arc(300, 400, 172, 22, 4);
      r.arc(590, 690, 206, 22, 4);
      r.fish([770, 196], [810, 196]);
      r.floor(1096, 184);
    }],
    ["Dead pine", 720, (r) => {
      r.floor(0, 720);
      r.cp("cp_finale_pine", 40);
      r.pickup("heart", 130, 274);
      r.dive(160, 480, "pine", 1.0, 450);
      r.wall("pine", 480, 48, 48, 256, { look: "deadtree" });
    }],
    // It dives, it misses, and what it hits becomes the stairs.
    ["It breaks the tree for you", 720, (r) => {
      r.floor(0, 720);
      r.dive(40, 230, "limb1", 1.1, 440);
      r.wall("limb1", 230, 176, 30, 128, { look: "snag" });
      r.cracked("step1", 262, 120, 104, [300, 250], { brokenBy: "limb1" });
      r.dive(264, 470, "limb2", 1.1, 460);
      r.wall("limb2", 470, 176, 30, 128, { look: "snag" });
      r.cracked("step2", 360, 72, 104, [404, 200], { brokenBy: "limb2" });
      r.block(520, 144, 200, 160, { look: "cliff", slick: true });
      r.fish([352, 220], [452, 170], [580, 112], [620, 112]);
    }],
    ["Ridge wind", 800, (r) => {
      r.block(96, 256, 64, 48, { look: "ledge", slick: true });
      r.block(160, 208, 128, 20, { look: "ledge" });
      r.block(416, 208, 128, 20, { look: "ledge" });
      r.block(688, 208, 112, 20, { look: "ledge" });
      r.floor(0, 800);
      r.wind(0, 800, 70, { cycle: { blow: 2.4, calm: 0.9 }, below: 240 });
      r.flag(140, 300, 430, 560, 700);
      r.rock(350, 272, 34, 32);
      r.rock(600, 272, 34, 32);
      r.arc(288, 416, 160, 30, 5);
      r.arc(544, 688, 160, 30, 5);
    }],
    // Dark. Every few seconds the whole sky glows, slowly, and he can see where he's going.
    ["Between the flashes", 880, (r) => {
      r.floor(0, 96);
      r.floor(784, 96);
      r.cp("cp_finale_dark", 24);
      r.gap(96, 688);
      [[152, 272, 80], [288, 232, 80], [420, 264, 72], [540, 216, 72], [664, 252, 80]].forEach(([x, y, w]) => {
        r.ledge(x, y, w, { look: "boardwalk" });
        r.fish([x + w / 2, y - 30]);
      });
      r.mark("dark", 0, 0, { w: 880 });
    }],
    // Its own wings lift him to the top. Then it sees him there.
    ["The dive", 2060, (r) => {
      r.floor(0, 2060);
      r.cp("cp_finale_dive", 24);
      r.updraft(80, -350, 110, 650, 430);
      r.ledge(200, -316, 150, { look: "ledge" });
      r.fish([125, 200], [125, 100], [125, 0], [125, -100], [125, -200]);
      for (let i = 0; i < 13; i++) {
        r.ledge(372 + i * 112, -290 + i * 42, 104, { id: `dv${i}`, dive: i, look: "ledge" });
        r.fish([420 + i * 112, -322 + i * 42]);
      }
      r.show("dive", 372, 1800, { high: -316 });
      r.sign(50, "Up is easy.");
      r.pullBack(210, 380, 1500, 1780, 1.35, { deep: true });
    }],
    // It has started throwing them at his face. They're light. He's loud.
    ["Give it back", 640, (r) => {
      r.floor(0, 640);
      r.cp("cp_finale_crystals", 24);
      r.s.crystals = { from: r.x + 60, to: r.x + 560 };
      r.sign(70, "Jump it. Or yowl, and give it back. (X)");
      r.pickup("heart", 580, 274);
      r.fish([260, 270], [300, 270], [340, 270]);
    }],
    ["Wingbeats", 780, (r) => {
      r.floor(0, 780);
      r.wind(20, 640, -80, { cycle: { blow: 1.5, calm: 1.7 }, oneWay: true, shove: 200, wings: true });
      [100, 300, 500].forEach((x) => {
        r.block(x, 268, 36, 36, { look: "rock", slick: true, shelter: true });
        (r.s.shelters ||= []).push({ x: r.x + x - 64, w: 64 });
      });
      r.flag(30, 230, 430, 660);
      r.sign(20, "Hide behind the rock. Go when the wings rest.");
    }],
  ]),
  section({ index: 3, key: "owl3", name: "Cowichan Estuary", role: "Walk past", scene: "estuary", bgOverride: "bg_estuary", finaleRound: 3, exit: "shore", quiet: true, boss: owl(3), goal: { requiresBoss: true } }, [
    ["Set down", 800, (r) => {
      r.floor(0, 3200);
      r.cp("cp_finale_estuary", 64);
      r.fog(0, 1500, 306, 0.6);
      r.mark("birds", 520, 330); // on the grass: everywhere else they have a railing
      r.mark("tidelight", 0, 304, { w: 3200 });
      r.prop("spark_es_driftwood", 380, { draw: "driftwood", h: 26 });
    }],
    ["One last try", 800, (r) => {
      r.dive(60, 560, null, 1.3, 380);
      r.s.owlRest = { x: r.x + 700, y: 278, afterDives: 2 };
    }],
    // Small ones and enormous ones, going the same way.
    ["Two sets of prints", 640, (r) => {
      r.mark("mudprints", 0, 304, { w: 640 });
    }],
    ["Walk past", 960, (r) => {
      r.cast("timbit", 764, 296, "(He pats the lid of the box. It stays shut. He looks at you. You look at him. You nod.)", {
        sits: true, duration: 5.5, before: "You've still got his feather! Maybe it's time to give it back to him? He's getting a draught." });
      r.mark("box", 812, 304);
      r.prop("spark_es_driftwood", 260, { draw: "driftwood", h: 26 });
    }],
  ]),
];
