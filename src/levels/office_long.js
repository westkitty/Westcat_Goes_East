/** Level 1 · Business Business. Knock things over. */
import { G, section } from "./kit.js";

const CO = "office";
export const OFFICE_SECTIONS = [
  section({ index: 1, key: `${CO}1`, name: "Boardroom", role: "Knock things over", scene: "office", exit: "corridor" }, [
    ["The spill", 768, (r) => {
      r.floor(0, 3440);
      r.cp("cp_office_start", 264);
      for (const [i, img] of ["spark_emp1", "spark_emp2_vest", "spark_emp3_tweed", "spark_emp4_bob"].entries()) r.prop(img, 40 + i * 50, { front: true, h: 64, breathe: i });
      r.mark("topple", 262, 304); // everything on this desk was fine until he left it
      r.prop("spark_office_chair", 350, { h: 58 });
      r.sign(312, "Walk into loose things. Keep walking.");
      r.block(400, 256, 128, 48, { look: "desk", slick: true });
      r.loose("mug", 256, 418); // the first thing on the first desk. It wants to go.
      r.push("box1", "file", 452, 208, 40, 48, { edge: 508, to: [596, 256] });
      r.block(652, 208, 84, 96, { look: "cabinet", slick: true });
      r.prop("spark_office_props", 752, { h: 60 });
      r.fish([460, 176], [560, 200], [690, 170]);
    }],
    ["The table", 640, (r) => {
      r.ledge(48, 256, 528, { look: "table" });
      r.sign(60, "Hold Run to go faster.");
      r.loose("mug", 256, 90, 210, 330, 450);
      r.loose("laptop", 256, 140, 270, 400, 520);
      r.loose("plate", 256, 180, 360, 490);
      r.prop("spark_office_chair", 120, { h: 58, behind: true });
      r.prop("spark_office_chair", 300, { h: 58, behind: true });
      r.prop("spark_office_chair", 480, { h: 58, behind: true });
      r.ledge(176, 192, 96);
      r.ledge(368, 192, 96);
      r.arc(60, 560, 216, 36, 9);
      r.pickup("heart", 408, 162);
      r.prop("spark_office_glass", 596, { h: 22 });
      r.prop("spark_office_spill", 624, { h: 20, flat: true });
    }],
    // Two loose files, one table. Tip one off either end: low steps to the left, one big jump to the right.
    ["This one or that one", 704, (r) => {
      r.ledge(240, 208, 200, { look: "table", floorY: 304 });
      r.block(168, 240, 64, 64, { look: "cabinet", slick: true });
      r.block(448, 224, 48, 80, { look: "cabinet", slick: true });
      r.push("fileL", "file", 276, 160, 40, 48, { dir: -1, edge: 220, to: [180, 192] });
      r.push("fileR", "file", 372, 160, 40, 48, { edge: 420, to: [452, 176] });
      r.ledge(72, 136, 40, { look: "wood" });
      r.ledge(184, 88, 296, { look: "wood" });
      r.block(560, 112, 96, 192, { look: "cabinet", slick: true });
      // The way back up for anyone who drops down behind the box: two open drawers.
      r.ledge(496, 262, 64, { look: "drawer" });
      r.ledge(496, 220, 64, { look: "drawer" });
      r.arc(500, 560, 130, 26, 4);
      r.fish([88, 106], [240, 58], [330, 58], [420, 58]);
    }],
    ["Chair ferry", 640, (r) => {
      r.gap(80, 464, 0, "spill");
      r.glide("chair1", "chair", 88, 282, 60, [[250, 282]], 120);
      r.glide("chair2", "chair", 322, 282, 60, [[478, 282]], 120);
      r.cast("ember", 0, 0, "Walking out of the meeting? Fine. I'm coming. Take a chair. They have wheels.", { on: "chair2", speaker: "Ember, office calico", duration: 5.4 });
      r.arc(120, 500, 226, 26, 7);
      r.sign(30, "Hop on a chair. It goes by itself.");
    }],
    ["Filing canyon", 688, (r) => {
      r.block(368, 144, 96, 160, { look: "cabinet", slick: true });
      r.ledge(64, 256, 64, { id: "drawer1", look: "drawer" });
      r.ledge(160, 208, 64, { id: "drawer2", look: "drawer", needs: "drawer1" });
      r.ledge(256, 160, 80, { id: "drawer3", look: "drawer", needs: "drawer2" });
      r.ledge(144, 112, 64, { id: "drawer4", look: "drawer", needs: "drawer3" });
      r.prop("spark_office_cooler", 30, { h: 60 });
      r.fairy("fairy_business_business", 176, 70, "One drawer further than anyone files.");
      r.fish([90, 226], [186, 178], [290, 130], [400, 112]);
    }],
    // A big parcel, a small cart. It goes first and clears the way; he rides behind it.
    ["Special delivery", 832, (r) => {
      r.floor(0, 264);
      r.floor(728, 104);
      r.gap(264, 464, 0, "spill");
      r.block(40, 256, 56, 48, { look: "cabinet", slick: true });
      r.block(112, 208, 144, 96, { look: "desk", slick: true });
      r.push("parcel", "parcel", 176, 160, 40, 48, { edge: 236, to: [352, 214] }, { carriedBy: "cart" });
      r.glide("cart", "cart", 272, 262, 128, [[592, 262]], 130, { glide: { when: "parcel", wait: 0.35 } });
      r.brittle("papers", "parcel", 462, 178, 34, 140);
      r.brittle("papers", "parcel", 556, 162, 34, 156);
      r.arc(420, 640, 150, 14, 6);
      r.fish([760, 270], [784, 270]);
      r.sign(20, "Big parcel. Small cart. Ride at the back.");
    }],
  ]),
  section({ index: 2, key: `${CO}2`, name: "Break Room & Copier", role: "One paw", scene: "office_break", exit: "corridor" }, [
    ["Break room", 512, (r) => {
      r.floor(0, 1408);
      r.cp("cp_office_break", 40);
      r.ledge(112, 256, 272, { look: "counter" });
      r.loose("mug", 256, 124, 146, 168, 212, 256, 300, 344);
      r.loose("plate", 256, 190, 234, 278, 322, 364);
      r.prop("spark_office_cooler", 84, { h: 60 });
      r.prop("spark_office_agenda", 456, { h: 34 });
      r.cast("dexter", 428, 296, "I know that was you. I'm coming too. Somebody has to be responsible.", { rest: true, speaker: "Dexter, office hound", duration: 5.4 });
      r.arc(130, 370, 208, 20, 6);
    }],
    ["One paw", 896, (r) => {
      r.block(80, 256, 432, 48, { look: "desk", slick: true });
      r.block(640, 128, 128, 176, { look: "cabinet", slick: true });
      r.push("pencil", "pencil", 150, 248, 24, 8, { speed: 40, nudge: 12, rollSpeed: 110, stopX: 226, knocks: "mug" });
      r.push("mug", "mug", 250, 234, 18, 22, { stuck: true, rollSpeed: 140, stopX: 316, knocks: "jug" });
      r.push("jug", "jug", 336, 212, 32, 44, { stuck: true, rollSpeed: 170, stopX: 414, knocks: "plant" });
      r.push("plant", "plant", 440, 208, 40, 48, { stuck: true, rollSpeed: 90, stopX: 506, to: [548, 256] });
      r.prop("spark_office_printer", 604, { h: 70, id: "copier" });
      r.block(384, 252, 104, 200, { hidden: true, look: "paper", rise: { by: "plant", toY: 224, speed: 26 }, oneWay: true });
      r.block(472, 296, 96, 200, { hidden: true, look: "paper", rise: { by: "plant", toY: 184, speed: 60 }, oneWay: true });
      r.block(552, 300, 96, 200, { hidden: true, look: "paper", rise: { by: "plant", toY: 144, speed: 76 }, oneWay: true });
      r.sign(110, "One pencil. One paw.", 256);
      r.fish([590, 90], [620, 80], [690, 90]);
    }],
    // Whatever he tips off, a hand puts back. So tip off something bigger.
    ["The tidy person", 800, (r) => {
      r.floor(0, 800);
      r.cp("cp_office_tidy", 16);
      r.block(72, 256, 144, 48, { look: "desk", slick: true });
      r.push("cup", "cup", 140, 242, 18, 14, { edge: 206, to: [232, 290], small: true }, { tidy: {} });
      r.block(312, 256, 136, 48, { look: "desk", slick: true });
      r.push("bookcase", "bookcase", 352, 184, 56, 72, { edge: 424, to: [456, 232] });
      // An open drawer round the back, so nobody is ever shut in behind it.
      r.ledge(408, 220, 20, { look: "drawer", partOf: "bookcase" });
      r.block(528, 176, 128, 128, { look: "cabinet", slick: true });
      r.mark("tidyhand", 0, 0);
      r.fish([480, 196], [570, 146], [610, 146]);
    }],
    // The post goes round whether or not anyone is in. The cupboard is one cat too high from the floor.
    ["The mail round", 800, (r) => {
      r.floor(0, 800);
      r.cp("cp_office_mail", 24);
      r.mailcart(96, 436);
      r.block(560, 208, 144, 96, { look: "cabinet", slick: true });
      r.loose("mug", 208, 590, 612, 662);
      r.arc(170, 480, 214, 18, 6);
      r.fish([600, 178], [650, 178]);
      r.sign(60, "The post is going your way.");
      // The high road: along the tops of the shelves, from the roof of the post trolley.
      r.ledge(236, 202, 64, { look: "wood" });
      r.ledge(344, 146, 64, { look: "wood" });
      r.ledge(452, 92, 200, { look: "wood" });
      r.ledge(712, 120, 72, { look: "wood" });
      r.fish([268, 172], [376, 116], [490, 62], [540, 62], [590, 62], [748, 90]);
      r.pullBack(230, 420, 660, 800, 1.3, { up: true, above: 130 });
    }],
    // One nudge. Forty walls. He goes along the tops, and they go down behind him.
    ["The domino floor", 2400, (r) => {
      r.floor(0, 2400);
      r.cp("cp_office_domino", 24);
      r.home("ss_office_floor_wide", -260, 2400);
      r.show("domino", 0, 2160, { top: 232, floor: 304 });
      r.block(120, 256, 104, 48, { look: "desk", slick: true });
      r.loose("mug", 256, 150, 184);
      for (let i = 0; i < 40; i++) r.ledge(232 + i * 44, 232, 44, { id: `dom${i}`, domino: i, look: "cubicle" });
      for (let i = 0; i < 6; i++) r.arc(420 + i * 260, 540 + i * 260, 196, 22, 4);
      r.sign(70, "They're not attached to anything. (He'll find out.)");
      r.pullBack(60, 330, 1700, 2060, 1.4, { up: true });
    }],
    // After all that: the big window at the end of the hall, and nobody in it.
    ["The long window", 800, (r) => {
      r.floor(0, 800);
      r.quiet("office", 800, G, { up: true, scene: "shocked" });
    }],
  ]),
  section({ index: 3, key: `${CO}3`, name: "Elevator & Way Out", role: "Out of here", scene: "office_hall", height: 840, ground: 784, exit: "daylight", goalNeeds: true, pullBacks: [{ from: 1300, full: 1480, hold: 1900, to: 2300, most: 1.45 }] }, [
    ["The elevator", 1280, (r) => {
      r.floor(0, 480, 304);
      r.floor(0, 2880, 784);
      r.cp("cp_office_hall", 40, 304);
      r.prop("spark_office_props", 180, { h: 60, y: 304 });
      r.prop("spark_office_chair", 330, { h: 58, y: 304 });
      // Down, a stop at somebody else's meeting, down again, and all the way back for anyone it left behind.
      r.glide("lift", "lift", 480, 304, 96, [[480, 480], [480, 784], [480, 480], [480, 304]], 125, { glide: { wait: 0.6, stop: 2.4, loop: true } });
      r.mark("shaft", 480, 0, { w: 96, h: 784 });
      r.mark("meeting", 200, 420);
      r.arc(500, 540, 400, 0, 2);
      r.sign(430, "Stand still. It's an elevator.", 304);
      r.block(576, 0, 640, 344, { look: "wall" });
      r.block(576, 480, 640, 72, { look: "wall" });
      r.block(1168, 344, 48, 136, { look: "wall" });
      // Someone else's meeting
      r.mark("othermeeting", 576, 344, { w: 592, h: 136 });
      r.ledge(664, 432, 440, { look: "table", floorY: 480 });
      r.loose("mug", 432, 700, 780, 860, 940, 1020);
      r.loose("laptop", 432, 740, 900, 1060);
      r.loose("plate", 432, 820, 980);
      r.arc(690, 1080, 398, 14, 9);
      r.pickup("heart", 1124, 450);
      // The lobby
      r.cp("cp_office_lobby", 620);
      r.push("box2", "file", 760, 736, 40, 48, { edge: 838, to: [838, 736] });
      r.block(920, 688, 112, 96, { look: "cabinet", slick: true });
      r.fish([780, 700], [860, 700], [970, 650]);
    }],
    // Sit down. Everything the accounts department has ever written is in the way.
    ["The quarterly reports", 960, (r) => {
      r.cp("cp_office_reports", 16);
      r.mark("avalanche", 0, 784, { w: 960, by: "chair4" });
      r.glide("chair4", "chair", 76, 762, 60, [[800, 762]], 240, { glide: { wait: 0.35, gather: 260 } });
      [[250, 108], [376, 120], [490, 132], [596, 144], [694, 156]].forEach(([x, h], i) => {
        r.brittle("reports", "chair4", x, 784 - h, 44, h);
        r.loose(["mug", "laptop", "mug", "plate", "mug"][i], 784 - h, x + 16);
        r.s.loose.at(-1).chain = "chair4";
      });
      r.s.catapult = { by: "chair4", vx: 310, vy: -470, to: r.x + 1130 };
      r.arc(850, 1090, 700, 60, 9);
      r.sign(60, "Hold on.");
    }],
    ["The door", 640, (r) => {
      r.loose("paper", 784, 230, 300, 370);
      r.cast("timbit", 560, 780, "(Nobody else can see him. He points at the sunshine. East.)", { speaker: "Timbit, Smudge's imaginary friend", duration: 5.4 });
      r.push("doorstop", "stop", 430, 772, 16, 12, { edge: 470, to: [474, 772] });
      r.arc(220, 420, 730, 20, 5);
    }],
  ]),
];
OFFICE_SECTIONS[2].goal = { x: 2240 + 540, y: 724, w: 32, h: 60, look: "daylight", needs: "doorstop" };
