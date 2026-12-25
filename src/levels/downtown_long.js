/** Level 2 · Downtown Duncan. Spring awnings. */
import { section } from "./kit.js";

const planter = (r, x) => r.crate(x, 32, 48, undefined, "planter");
export const DOWNTOWN_SECTIONS = [
  section({ index: 1, key: "duncan1", name: "The Station & Station Street", role: "Learn to bounce", scene: "station", exit: "street" }, [
    ["The station", 960, (r) => {
      r.floor(0, 1296);
      r.cp("cp_duncan_park", 48);
      r.s.totems.push({ x: 176, y: 224, w: 36, h: 80, label: "Charles Hoey VC Memorial" }, { x: 704, y: 224, w: 36, h: 80, label: "1912 E&N Heritage Plaque" });
      r.bench(288);
      r.ledge(368, 208, 128, { look: "canopy" });
      planter(r, 560);
      r.loose("case", 304, 620, 640, 664);
      r.bench(800);
      r.prop("spark_duncan_station_kit", 460, { h: 34, w: 86, flat: true });
      r.cast("timbit", 900, 220, "(A pink tail tip slips behind the gable. Nobody else looks up.)");
      r.arc(380, 480, 176, 14, 4);
      r.fish([310, 226], [824, 226]);
      r.mark("footprints", 90, 302, { n: 9 });
      r.snail(470, 440, 550);
    }],
    ["First awning", 640, (r) => {
      r.floor(384, 1856);
      r.gap(336, 48);
      r.bench(96);
      r.awning(168, 208, 1);
      r.ledge(376, 144, 120, { look: "canopy" });
      r.cast("ember", 436, 140, "Awnings throw you. Hold a direction and stay up here.");
      r.arc(224, 400, 116, 22, 6);
      r.sign(60, "Awnings bounce. More stripes, more bounce.");
    }],
    ["Station Street", 1600, (r) => {
      r.floor(688, 912);
      r.gap(640, 48);
      r.cp("cp_duncan_station", 40);
      r.bench(104);
      r.awning(176, 208, 2);
      r.awning(352, 208, 2);
      r.awning(528, 208, 3);
      r.ledge(712, 112, 176, { look: "canopy" });
      r.fairy("fairy_duncan_station", 796, 72, "Tucked under the 1912 station eaves.");
      r.bench(700);
      r.awning(944, 208, 2);
      r.awning(1120, 208, 2);
      r.ledge(1296, 144, 128, { look: "canopy" });
      planter(r, 960);
      planter(r, 1264);
      r.snail(300, 240, 460);
      r.frog(1100, 1040, 1230);
      r.mark("footprints", 60, 302, { n: 14 });
      for (const x of [232, 408, 1000, 1176]) r.fish([x, 126], [x + 88, 96]);
      r.fish([600, 76], [1308, 112], [1402, 112]);
      r.pickup("heart", 1350, 114);
      r.prop("spark_duncan_clock", 1500, { h: 64, y: 230, stand: "air" });
    }],
    // In at one window, along the shelves, out at the other. Nobody is reading.
    ["The bookshop", 896, (r) => {
      r.floor(0, 896);
      r.cp("cp_duncan_books", 8);
      r.bench(56);
      r.mark("bookshop", 152, 64, { w: 560, h: 240 });
      r.block(112, 216, 40, 88, { look: "brick" });
      r.block(112, -120, 40, 256, { look: "brick" });
      r.block(712, 176, 40, 128, { look: "brick" });
      r.block(712, -120, 40, 224, { look: "brick" });
      r.ledge(192, 256, 112, { look: "shelf" });
      r.ledge(336, 216, 112, { look: "shelf" });
      r.ledge(480, 176, 176, { look: "shelf" });
      r.loose("book", 256, 208, 224, 240, 272);
      r.loose("book", 216, 352, 368, 400, 416, 432);
      r.loose("book", 176, 496, 512, 528, 560, 576, 624);
      r.arc(200, 650, 200, 60, 8);
      r.pickup("heart", 660, 274);
      // He puts them back one at a time. A cat can take them off faster than that.
      r.shop(152, 712, 14);
      r.pickup("zoomies", 676, 146);
      Object.assign(r.s.pickups.at(-1), { shop: true, hidden: true });
      r.sign(84, "Somebody puts the books back. Be quicker.");
    }],
  ]),
  section({ index: 2, key: "duncan2", name: "Craig Street", role: "Wait for it", scene: "downtown", exit: "street",
    route: [[590, 200], [760, 140], [1440, 300], [2200, 300], [2310, 256], [2420, 200], [2590, 200], [2820, 200]] }, [
    ["Everybody's crossing", 1344, (r) => {
      r.floor(0, 720);
      r.floor(784, 1456);
      r.gap(720, 64);
      r.cp("cp_duncan_craig", 48);
      r.cast("dexter", 236, 296, "Not yet. Feel that rumble? Go when I go.");
      r.hazard("traffic", 304, 250, 128, 54, { cycle: { on: 1.9, off: 2.3, phase: 0.4 } });
      r.prop("spark_duncan_crosswalk", 284, { h: 76, id: "signal" });
      r.bench(464);
      r.awning(536, 208, 2);
      r.ledge(704, 144, 112, { look: "canopy" });
      r.mark("shopwall", 520, r.s.ground, { w: 216, cell: 1 }); // a drainpipe needs a building
      r.hazard("gutter", 600, 222, 30, 82, { cycle: { on: 0.9, off: 2.2, phase: 0 } });
      r.awning(848, 208, 2);
      r.hazard("traffic", 1056, 250, 128, 54, { cycle: { on: 1.9, off: 2.3, phase: 2.2 } });
      r.prop("spark_duncan_crosswalk", 1036, { h: 76, id: "signal" });
      r.arc(550, 760, 112, 20, 5);
      r.fish([904, 126], [992, 100], [1100, 210]);
      r.mark("footprints", 60, 302, { n: 14 });
      r.awning(1024, 208, 2);
      r.ledge(1200, 144, 96, { look: "canopy" });
    }],
    ["Through the café", 896, (r) => {
      r.mark("cafe", 96, 88, { w: 560, h: 216 });
      r.ledge(144, 256, 448, { look: "counter" });
      r.loose("mug", 256, 176, 212, 262, 300, 352, 402, 440, 500, 540);
      r.loose("plate", 256, 196, 240, 330, 380, 470);
      r.ledge(288, 192, 96);
      r.arc(170, 560, 214, 24, 8);
      r.pickup("heart", 330, 162);
      planter(r, 720);
    }],
    // Shopkeepers winding their awnings in and out. Half open is a hop. Fully open is a flight.
    ["Closing time", 640, (r) => {
      r.floor(0, 640);
      r.mark("cranks", 0, 0);
      r.bench(56);
      r.awning(128, 208, 1);
      r.awning(296, 208, 2);
      r.s.platforms.slice(-2).forEach((p, i) => Object.assign(p, { crank: { period: 4.6, phase: i ? 0 : 2.3, in: 380, out: 590 }, crankAt: p.x }));
      r.block(448, 96, 96, 208, { look: "brick", slick: true });
      r.fish([176, 90], [216, 74], [360, 70], [400, 60], [496, 66]);
      r.sign(30, "Wait for it to open.");
    }],
  ]),
  section({ index: 3, key: "duncan3", name: "The Plaza & a Wrong Alley", role: "Air Dash", scene: "downtown", height: 540, headroom: 640, exit: "street",
    route: [[220, 480], [400, 480], [610, 480], [700, 380], [880, 300], [1040, 480], [1300, 480], [1760, 480], [2200, 480], [2500, 480], [2940, 480], [3340, 480], [3480, 470], [3560, 428], [3655, 290], [3550, 232], [3655, 176], [3560, 64], [3660, 4], [3550, -52], [3655, -164], [3550, -224], [3655, -280], [3560, -392], [3660, -452], [3740, -512], [3880, -400], [3930, 20], [4000, 470], [4330, 430], [4540, 382], [6900, 382], [7300, 470]] }, [
    ["The plaza", 1152, (r) => {
      r.floor(0, 432);
      r.floor(576, 240);
      r.floor(976, 176);
      r.cp("cp_duncan_ccc", 48);
      r.pickup("airDash", 216, 446, "A s'more! Dash in mid-air");
      r.sign(300, "Jump, then dash.");
      r.gap(432, 144, 0, "trench");
      r.gap(816, 160, 1, "trench");
      r.bench(320);
      r.awning(640, 388, 2);
      r.ledge(520, 324, 80, { look: "canopy" });
      r.ledge(816, 308, 112, { look: "canopy" });
      r.arc(420, 580, 440, 26, 5);
      r.arc(800, 970, 436, 30, 5);
      r.prop("spark_duncan_clock", 720, { h: 64, y: 300, stand: "air" });
      r.fish([560, 296], [870, 280]);
      r.crate(704, 48, 48, undefined, "planter");
    }],
    // Ember takes the roofs. He takes whatever he likes. It is a race; she says so at the end.
    ["The long block", 1440, (r) => {
      r.floor(0, 560);
      r.floor(624, 400);
      r.floor(1088, 352);
      r.gap(560, 64, 0, "trench");
      r.gap(1024, 64, 0, "trench");
      r.cp("cp_duncan_block", 24);
      r.awning(72, 388, 2);
      [[216, 176], [456, 168], [688, 176], [928, 168], [1160, 176]].forEach(([x, w]) => r.ledge(x, 308, w, { look: "canopy" }));
      r.awning(816, 388, 2, 88);
      planter(r, 360);
      planter(r, 760);
      r.bench(1216);
      r.snail(460, 400, 550);
      r.cast("ember", 252, 300, "I won. I sat down at the end so you wouldn't feel bad.", { race: { to: r.x + 1290 }, reach: 260 });
      r.arc(392, 456, 280, 24, 4);
      r.arc(624, 688, 280, 24, 4);
      r.arc(864, 928, 280, 24, 4);
      r.arc(1096, 1160, 280, 24, 4);
      r.arc(540, 644, 446, 26, 4);
      r.arc(1004, 1108, 446, 26, 4);
      r.mark("footprints", 60, 482, { n: 24 });
    }],
    ["The wrong alley", 768, (r) => {
      r.floor(0, 768);
      r.block(272, 132, 48, 288, { look: "brick" });
      r.block(464, 132, 304, 288, { look: "brick" });
      r.awning(328, 404, 2, 128);
      r.ledge(328, 292, 52, { look: "laundry" });
      r.ledge(404, 244, 52, { look: "laundry" });
      r.ledge(328, 196, 52, { look: "laundry" });
      r.arc(480, 720, 100, 20, 8);
      r.pickup("zoomies", 600, 100);
      r.mark("view", 600, 132);
      r.bench(300);
      r.snail(560, 500, 740);
    }],
    // Three screens of back wall: bounce up it, kick off it, then down the iron stairs the other side.
    ["Fire escapes", 800, (r) => {
      r.floor(0, 800);
      r.cp("cp_duncan_fire", 24, 484);
      r.block(88, -470, 72, 854, { look: "brick" });
      r.block(336, -512, 128, 996, { look: "brick" });
      for (const [i, y, side] of [[0, 428, 0], [1, 176, 1], [2, -52, 0], [3, -280, 1]]) {
        r.awning(side ? 240 : 164, y, 3, 92);
        r.ledge(side ? 160 : 256, (i ? y : 404) - 112, 80, { look: "iron" });
        r.ledge(side ? 264 : 160, (i ? y : 404) - 172, 72, { look: "iron" });
        r.arc(side ? 280 : 200, side ? 200 : 296, y - 60, 60, 4);
      }
      r.mark("view", 380, -512);
      [-400, -290, -180, -70, 40, 150, 260, 370].forEach((y, i) => {
        r.ledge(i % 2 ? 540 : 464, y, 104, { look: "iron" });
        r.fish([i % 2 ? 610 : 500, y - 30]);
      });
      r.mark("ironstairs", 464, -400, { w: 180, h: 884 });
      r.pickup("heart", 390, -544);
    }],
    // The brake was only ever a suggestion.
    ["The runaway caboose", 3400, (r) => {
      r.floor(0, 3400);
      r.cp("cp_duncan_caboose", 40);
      r.crate(150, 48, 64);
      r.glide("caboose", "caboose", 236, 382, 270, [[2720, 382]], 255, { glide: { wait: 0.5, gather: 150 } });
      const signs = [900, 1240, 1500, 1860, 2140, 2420];
      r.show("caboose", 0, 3000, { ride: "caboose", signs: signs.map((x) => ({ x: r.x + x, y: 318, w: 46, h: 46 })) });
      r.s.catapult = { by: "caboose", vx: 260, vy: -430, to: r.x + 3230 };
      for (const x of [620, 1060, 1680, 2280]) r.arc(x, x + 130, 306, 30, 5);
      r.arc(2990, 3200, 330, 60, 7);
      r.sign(90, "Jump on the red caboose! It goes by itself. Shop signs hang over the track: jump off early or crouch (↓) under them.");
      r.pullBack(180, 330, 2700, 2960, 1.35);
    }],
    // Everything he has just come through, seen from the end of the line.
    ["End of the line", 800, (r) => {
      r.floor(0, 800);
      r.quiet("downtown", 800, undefined, { scene: "lastStop" });
    }],
  ]),
  section({ index: 4, key: "duncan4", name: "The Number 7", role: "Ride the bus", scene: "downtown", exit: "street" }, [
    ["The bus", 1920, (r) => {
      r.floor(0, 560);
      r.floor(624, 640);
      r.floor(1328, 592);
      r.gap(560, 64);
      r.gap(1264, 64);
      r.cp("cp_duncan_bus", 48);
      r.bench(136);
      r.mark("busstop", 1588, r.s.ground, { w: 204 }); // Bryan waits at it
      for (const x of [-240, 500, 1240, 1980, 2720]) r.block(x, 236, 176, 60, { oneWay: true, look: "bus", kind: "drifting", vx: 118, minX: -240, maxX: 3460, spring: 560 });
      for (const x of [352, 704, 1072, 1440]) r.ledge(x, 128, 112, { look: "canopy" });
      for (const x of [400, 752, 1120, 1488]) r.fish([x - 24, 98], [x + 8, 98]);
      r.arc(500, 680, 96, 24, 4);
      r.arc(850, 1050, 96, 24, 4);
      r.arc(1220, 1420, 96, 24, 4);
      planter(r, 380);
      planter(r, 900);
      planter(r, 1500);
      r.mark("footprints", 60, 302, { n: 20 });
      r.pickup("shield", 1740, 272);
    }],
    // The same bus, and another one going home. Change roofs in mid-air.
    ["Two buses", 1280, (r) => {
      r.floor(0, 224);
      r.floor(1056, 224);
      r.gap(224, 832, 1, "trench");
      for (const x of [300, 1010, 1720]) r.block(x - 1920, 204, 176, 60, { oneWay: true, look: "bus", kind: "drifting", vx: -112, minX: -240, maxX: 3440, spring: 520 });
      r.s.platforms.slice(-3).forEach((p, i) => (p.x = 1560 + i * 1226 > 3440 ? 1560 + i * 1226 - 3680 : 1560 + i * 1226));
      r.ledge(112, 144, 96, { look: "canopy" });
      r.ledge(600, 88, 80, { look: "canopy" });
      r.arc(300, 520, 96, 40, 6);
      r.arc(720, 940, 96, 40, 6);
      r.fish([630, 58], [650, 58]);
      r.sign(60, "One goes your way. One doesn't. Both bounce.");
      r.mark("footprints", 1080, 302, { n: 6 });
    }],
  ]),
  section({ index: 5, key: "duncan5", name: "Rooftops", role: "All of it, fast", scene: "downtown", pullBacks: [{ from: 3310, full: 3520, hold: 4260, to: 4560, most: 1.6 }], height: 480, headroom: 200, exit: "street" }, [
    // It rained all night into this one. The first bounce only empties it.
    ["Full of rain", 704, (r) => {
      r.floor(0, 704);
      r.cp("cp_duncan_rain", 24);
      r.bench(104);
      r.awning(176, 328, 3, 128);
      Object.assign(r.s.platforms.at(-1), { look: "wetawning", spring: 330, holds: { wet: 330, dry: 640 } });
      r.block(376, 168, 96, 256, { look: "brick", slick: true });
      r.prop("spark_duncan_puddle", 580, { h: 16, w: 90, flat: true });
      r.arc(230, 400, 220, 90, 6);
      r.fish([416, 138], [440, 138]);
      r.sign(60, "It's holding something. Let it go first.");
    }],
    ["Rooftops", 1152, (r) => {
      r.floor(0, 224);
      r.cp("cp_duncan_roofs", 40);
      r.bench(88);
      r.awning(136, 328, 3, 88);
      r.block(240, 232, 208, 248, { look: "roof" });
      r.block(544, 208, 224, 272, { look: "roof" });
      r.block(864, 232, 288, 248, { look: "roof" });
      r.crate(640, 32, 40, 208, "vent");
      r.crate(980, 32, 40, 232, "vent");
      r.mark("pigeons", 700, 208);
      // They fly up and left. There is a roof up there nobody mentions.
      r.mark("pigeons", 1060, 232, { to: { x: r.x + 700, y: 8 } });
      r.ledge(1056, 176, 80, { look: "iron", posts: true });
      r.ledge(952, 120, 80, { look: "iron", posts: true });
      r.ledge(858, 64, 80, { look: "iron", posts: true });
      r.block(576, 8, 224, 22, { look: "roofdeck", oneWay: true });
      r.mark("pigeonhome", 690, 8);
      r.mark("view", 620, 8);
      r.pickup("heart", 600, -22);
      r.fish([1096, 146], [992, 90], [888, 34], [640, -22], [670, -22], [730, -22], [760, -22]);
      r.cast("ember", 330, 228, "I've been up here for ages. You take the scenic route?");
      r.arc(440, 550, 180, 24, 4);
      r.arc(760, 870, 180, 24, 4);
      r.fish([400, 200], [660, 146], [1000, 170]);
    }],
    ["The whole street", 1408, (r) => {
      r.floor(0, 1408);
      r.awning(112, 328, 2);
      r.awning(288, 328, 2);
      r.ledge(464, 272, 112, { look: "canopy" });
      r.hazard("traffic", 604, 370, 128, 54, { cycle: { on: 1.8, off: 2.4, phase: 0.6 } });
      r.prop("spark_duncan_crosswalk", 584, { h: 76, id: "signal" });
      r.awning(640, 328, 2);
      r.awning(816, 328, 3);
      r.block(1000, 232, 160, 200, { look: "roof", bridge: true, oneWay: true });
      r.mark("shopwall", 850, 424, { w: 216, cell: 2 });
      r.hazard("gutter", 940, 344, 30, 80, { cycle: { on: 0.9, off: 2.2, phase: 1 } });
      r.crate(420, 32, 48, undefined, "planter");
      r.crate(1230, 32, 48, undefined, "planter");
      r.cast("ember", 1080, 228, "Yes, I did all that. You're welcome.");
      for (const x of [168, 344, 696, 872]) r.fish([x, 246], [x + 88, 220]);
      r.arc(1010, 1150, 200, 16, 5);
      r.bench(64);
    }],
    // Six of them, all full, and the Number 7 underneath with four people running beside it.
    ["Every awning on the street", 1408, (r) => {
      r.floor(0, 1408);
      r.cp("cp_duncan_awnings", 24);
      r.mark("symphony", 0, 424, { w: 1408 });
      r.bench(88);
      for (const x of [250, 624, 996]) r.mark("pigeons", x, 424, { brave: 40 });
      for (let i = 0; i < 6; i++) {
        const x = 144 + i * 186;
        r.awning(x, 328, 2, 116);
        Object.assign(r.s.platforms.at(-1), { look: "wetawning", opensSky: true, spring: 520, holds: { wet: 520, dry: 560 } });
        r.arc(x + 88, x + 158, 166, 14, 4); // over the windows, not in them
      }
    }],
  ]),
  section({ index: 6, key: "duncan6", name: "A Quiet Alley", role: "Get smudged", scene: "downtown", exit: "street" }, [
    ["The alley", 640, (r) => {
      r.floor(0, 1400);
      r.cp("cp_duncan_alley", 48);
      r.mark("alley", 96, 60, { w: 440, h: 244 });
      r.cast("timbit", 330, 296, "(He holds up a pink can. He looks at you. You look at him. You nod.)", { triggersGraffiti: true, duration: 5.5, holds: "can" });
      r.mark("graffiti", 200, 150);
      r.fish([520, 274]);
    }],
    ["Out of town", 760, (r) => { // long enough for WeaselVends to have a wall to itself
      r.crate(60, 32, 48, undefined, "planter");
      r.mark("windows", -100, 72, { w: 750, h: 232 });
      r.mark("ending", 0, r.s.ground, { scene: "mural", w: 416 });
      r.arc(100, 300, 250, 10, 5);
    }],
  ]),
];
