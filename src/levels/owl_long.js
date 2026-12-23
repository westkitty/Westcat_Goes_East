/** Level 6 · The Owl. Make it miss; everything at once; walk away. */
import { section } from "./kit.js";

const owl = (round, extra = {}) => ({ kind: "owl", round, name: "Crystalline Owl", x: -80, y: 40, w: 56, h: 56, hp: 3, maxHp: 3, phase: round, active: true, defeated: false, state: "hover", stateTimer: 1, pose: "idle", facing: 1, hurtTimer: 0, baseY: 100, arenaMinX: 0, arenaMaxX: 9999, cycle: 0, ...extra });

export const OWL_SECTIONS = [
  section({ index: 1, key: "owl1", name: "Mount Tzouhalem", role: "Make it miss", scene: "tzouhalem", bgOverride: "bg_tzouhalem", finaleRound: 1, exit: "ridge", boss: owl(1), goal: { requiresBoss: true } }, [
    ["Ridge trail", 640, (r) => {
      r.floor(0, 4240);
      r.cp("cp_finale_tzouhalem", 48);
      r.cast("dexter", 136, 296, "\"We'll hold the lookout. You go and be looked at.\"");
      r.cast("ember", 208, 296, "\"Don't get carried away. Literally.\"");
      r.mark("bigprint", 380, 304);
      r.mark("pinecone", 520, 304);
      r.fish([400, 270], [440, 262], [480, 270]);
    }],
    ["Stand here", 640, (r) => {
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
      r.fish([570, 146], [600, 146]);
      r.pickup("heart", 612, 146);
    }],
    ["The old perches", 560, (r) => {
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
  section({ index: 2, key: "owl2", name: "Mount Prevost", role: "Everything at once", scene: "prevost", bgOverride: "bg_prevost", finaleRound: 2, sectionClearEventId: "ev_prevost_gust", exit: "storm", boss: owl(2, { passX: 4816 }), goal: { requiresBoss: true } }, [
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
      r.sign(120, "You know this one.");
    }],
    ["Ridge wind", 800, (r) => {
      r.block(96, 256, 64, 48, { look: "ledge", slick: true });
      r.block(160, 208, 128, 20, { look: "ledge" });
      r.block(416, 208, 128, 20, { look: "ledge" });
      r.block(688, 208, 112, 20, { look: "ledge" });
      r.floor(0, 1580);
      r.wind(0, 800, 70, { cycle: { blow: 2.4, calm: 0.9 }, below: 240 });
      r.flag(140, 300, 430, 560, 700);
      r.rock(350, 272, 34, 32);
      r.rock(600, 272, 34, 32);
      r.arc(288, 416, 160, 30, 5);
      r.arc(544, 688, 160, 30, 5);
    }],
    ["Wingbeats", 780, (r) => {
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
      r.floor(0, 2560);
      r.cp("cp_finale_estuary", 64);
      r.mark("birds", 520, 304);
      r.prop("spark_es_driftwood", 380, { draw: "driftwood", h: 26 });
    }],
    ["One last try", 800, (r) => {
      r.dive(60, 560, null, 1.3, 380);
      r.s.owlRest = { x: r.x + 700, y: 278, afterDives: 2 };
    }],
    ["Walk past", 960, (r) => {
      r.cast("timbit", 640, 296, "(He holds up a box. He looks at you. You look at him. You nod.)", { holds: "box", duration: 5.5 });
      r.mark("box", 560, 304);
      r.prop("spark_es_driftwood", 260, { draw: "driftwood", h: 26 });
    }],
  ]),
];
