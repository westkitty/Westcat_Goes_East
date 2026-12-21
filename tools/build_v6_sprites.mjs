import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { hex, PixelCanvas } from "./pixel_core.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SPRITES_DIR = path.resolve(__dirname, "..", "assets", "sprites");

const C = {
  outline: hex("#18141c"),
  otterFur: hex("#9a5328"),
  otterDark: hex("#6e3616"),
  otterMuzzle: hex("#e4ba8c"),
  otterNose: hex("#231712"),
  briefsRed: hex("#dc2626"),
  briefsDark: hex("#991b1b"),
  eggplant: hex("#6d28d9"),
  eggplantHi: hex("#8b5cf6"),
  eggplantStem: hex("#22c55e"),
  cloudWhite: hex("#f1f5f9"),
  cloudShade: hex("#94a3b8"),
  sqFur: hex("#b44a22"),
  sqDark: hex("#7c2d12"),
  sqBelly: hex("#f2d0a4"),
  syrup: hex("#f59e0b"),
  syrupDark: hex("#b45309"),
  suitDark: hex("#262a34"),
  suitTan: hex("#9c8364"),
  suitVest: hex("#3b4252"),
  skinLight: hex("#eab676"),
  skinDark: hex("#7c4a2d"),
  hairBrown: hex("#4a2e1b"),
  hairGrey: hex("#cbd5e1"),
  hairBlack: hex("#1e293b"),
  shirtWhite: hex("#f8fafc"),
  tieDark: hex("#111827"),
  timbitPink: hex("#f472b6"),
  timbitLight: hex("#fbcfe8"),
  boxRed: hex("#b91c1c"),
  boxGold: hex("#facc15"),
  canPink: hex("#ec4899"),
  canSilver: hex("#cbd5e1"),
};

function buildOtterBoss() {
  const sheet = new PixelCanvas(256, 64);
  for (let frame = 0; frame < 3; frame++) {
    const ox = frame * 64;
    const bob = frame === 1 ? 1 : 0;
    const cheek = frame === 1 ? 3 : 0;

    // Tapered tail
    sheet.rect(ox + 8, 44 + bob, 14, 7, C.otterDark);
    sheet.rect(ox + 4, 47 + bob, 8, 5, C.otterFur);

    // Body
    sheet.ellipse(ox + 30, 36 + bob, 12, 16, C.otterFur);
    sheet.ellipse(ox + 33, 35 + bob, 7, 10, C.otterMuzzle);

    // Red briefs
    sheet.rect(ox + 20, 40 + bob, 20, 8, C.briefsRed);
    sheet.rect(ox + 22, 46 + bob, 16, 4, C.briefsDark);

    // Legs & feet
    sheet.rect(ox + 22, 49, 6, 8, C.otterDark);
    sheet.rect(ox + 32, 49, 6, 8, C.otterDark);
    sheet.rect(ox + 21, 55, 9, 4, C.otterFur);
    sheet.rect(ox + 32, 55, 9, 4, C.otterFur);

    // Head & tan muzzle
    sheet.ellipse(ox + 32, 19 + bob, 10, 9, C.otterFur);
    sheet.ellipse(ox + 36 + cheek, 21 + bob, 6 + cheek, 5, C.otterMuzzle);
    sheet.rect(ox + 24, 12 + bob, 4, 4, C.otterDark); // Ear
    sheet.rect(ox + 35, 16 + bob, 3, 3, C.outline); // Eye
    sheet.rect(ox + 41 + cheek, 19 + bob, 3, 3, C.otterNose); // Nose

    // Purple eggplant clutched in paws
    sheet.ellipse(ox + 41, 35 + bob, 6, 9, C.eggplant);
    sheet.rect(ox + 39, 30 + bob, 2, 6, C.eggplantHi);
    sheet.rect(ox + 40, 24 + bob, 4, 4, C.eggplantStem);
    sheet.rect(ox + 34, 34 + bob, 6, 4, C.otterFur); // Paw
  }

  // Frame 3: Separate opaque cloud puff sprite
  const cx = 192;
  sheet.ellipse(cx + 28, 34, 14, 10, C.cloudShade);
  sheet.ellipse(cx + 28, 31, 13, 9, C.cloudWhite);
  sheet.ellipse(cx + 18, 35, 8, 7, C.cloudWhite);
  sheet.ellipse(cx + 39, 34, 9, 7, C.cloudWhite);
  sheet.ellipse(cx + 28, 24, 9, 7, C.cloudWhite);

  sheet.writePng(path.join(SPRITES_DIR, "otter_boss.png"));
  fs.writeFileSync(
    path.join(SPRITES_DIR, "otter_boss.json"),
    JSON.stringify(
      {
        cellWidth: 64,
        cellHeight: 64,
        columns: 4,
        rows: 1,
        anchor: [32, 59],
        animations: {
          idle: [0],
          inhale: [1],
          blow: [2],
          cloud: [3],
        },
      },
      null,
      2
    ) + "\n"
  );
}

function buildSquirrelBoss() {
  const sheet = new PixelCanvas(256, 64);
  for (let frame = 0; frame < 4; frame++) {
    const ox = frame * 64;
    const crouch = frame === 2 ? 4 : frame === 3 ? 6 : 0;

    // Bushy tail
    sheet.ellipse(ox + 16, 28 + crouch, 10, 16, C.sqDark);
    sheet.ellipse(ox + 15, 25 + crouch, 8, 13, C.sqFur);

    // Body
    sheet.ellipse(ox + 32, 38 + crouch, 10, 12, C.sqFur);
    sheet.ellipse(ox + 35, 39 + crouch, 5, 8, C.sqBelly);

    // Head + ears
    sheet.ellipse(ox + 36, 23 + crouch, 8, 7, C.sqFur);
    sheet.rect(ox + 30, 13 + crouch, 4, 6, C.sqDark);
    sheet.rect(ox + 36, 13 + crouch, 4, 6, C.sqDark);
    sheet.rect(ox + 39, 21 + crouch, 3, 3, C.outline);

    // Paws (amber maple syrup on frame 0, 1, 3)
    const pawY = frame === 1 ? 36 : 46 + crouch;
    sheet.rect(ox + 36, pawY, 7, 5, C.sqFur);
    sheet.rect(ox + 26, 48 + crouch, 7, 5, C.sqFur);
    if (frame !== 2) {
      sheet.rect(ox + 36, pawY + 3, 8, 4, C.syrup);
      sheet.rect(ox + 25, 51 + crouch, 9, 4, C.syrup);
      sheet.rect(ox + 38, pawY + 6, 3, 4, C.syrupDark);
    }
  }

  sheet.writePng(path.join(SPRITES_DIR, "squirrel_boss.png"));
  fs.writeFileSync(
    path.join(SPRITES_DIR, "squirrel_boss.json"),
    JSON.stringify(
      {
        cellWidth: 64,
        cellHeight: 64,
        columns: 4,
        rows: 1,
        anchor: [32, 56],
        animations: {
          sticky: [0],
          peel: [1],
          rush: [2],
          recovery: [3],
        },
      },
      null,
      2
    ) + "\n"
  );
}

function drawHumanCell(sheet, ox, oy, suit, hair, skin, hasGlasses, hasAgenda) {
  // Legs
  sheet.rect(ox + 24, oy + 42, 6, 16, C.outline);
  sheet.rect(ox + 34, oy + 42, 6, 16, C.outline);
  // Torso
  sheet.rect(ox + 20, oy + 22, 24, 22, suit);
  sheet.rect(ox + 29, oy + 22, 6, 14, C.shirtWhite);
  sheet.rect(ox + 31, oy + 23, 2, 12, C.tieDark);
  // Head
  sheet.rect(ox + 24, oy + 6, 16, 16, skin);
  sheet.rect(ox + 23, oy + 4, 18, 6, hair);
  if (hasGlasses) {
    sheet.rect(ox + 26, oy + 12, 4, 3, C.tieDark);
    sheet.rect(ox + 34, oy + 12, 4, 3, C.tieDark);
    sheet.rect(ox + 25, oy + 17, 14, 5, hair); // beard
  } else {
    sheet.rect(ox + 27, oy + 12, 2, 2, C.tieDark);
    sheet.rect(ox + 35, oy + 12, 2, 2, C.tieDark);
  }
  if (hasAgenda) {
    sheet.rect(ox + 42, oy + 28, 8, 10, C.shirtWhite);
    sheet.rect(ox + 43, oy + 30, 6, 2, C.cloudShade);
  }
}

function buildCastAtlas() {
  const sheet = new PixelCanvas(256, 128);
  // Row 0: 4 Business Business employees
  drawHumanCell(sheet, 0, 0, C.suitDark, C.hairBrown, C.skinLight, true, true);
  drawHumanCell(sheet, 64, 0, C.suitTan, C.hairGrey, C.skinLight, false, false);
  drawHumanCell(sheet, 128, 0, C.suitDark, C.hairBlack, C.skinDark, false, false);
  drawHumanCell(sheet, 192, 0, C.suitVest, C.hairBlack, C.skinLight, false, false);

  // Row 1 Col 0: Timbit catch pose
  sheet.ellipse(32, 92, 14, 18, C.timbitPink);
  sheet.ellipse(32, 80, 11, 10, C.timbitLight);
  sheet.rect(23, 68, 5, 6, C.timbitPink);
  sheet.rect(36, 68, 5, 6, C.timbitPink);
  sheet.rect(27, 78, 3, 3, C.outline);
  sheet.rect(34, 78, 3, 3, C.outline);

  // Row 1 Col 1: Waterfront resident
  drawHumanCell(sheet, 64, 64, C.briefsRed, C.hairBrown, C.skinLight, false, false);

  // Row 1 Col 2: Unbranded Timbits doughnut box
  sheet.rect(144, 96, 32, 18, C.boxRed);
  sheet.rect(142, 92, 36, 6, C.boxGold);
  sheet.rect(152, 101, 16, 4, C.shirtWhite);

  // Row 1 Col 3: Pink spray can
  sheet.rect(218, 88, 12, 22, C.canPink);
  sheet.rect(220, 82, 8, 6, C.canSilver);
  sheet.rect(223, 79, 3, 3, C.shirtWhite);

  sheet.writePng(path.join(SPRITES_DIR, "cast_atlas.png"));
  fs.writeFileSync(
    path.join(SPRITES_DIR, "cast_atlas.json"),
    JSON.stringify(
      {
        cellWidth: 64,
        cellHeight: 64,
        columns: 4,
        rows: 2,
        anchor: [32, 58],
        frames: {
          employee_suit: 0,
          employee_elder: 1,
          employee_blazer: 2,
          employee_vest: 3,
          timbit_catch: 4,
          resident_greet: 5,
          timbits_box: 6,
          spray_can: 7,
        },
      },
      null,
      2
    ) + "\n"
  );
}

buildOtterBoss();
buildSquirrelBoss();
buildCastAtlas();
console.log("Built otter_boss, squirrel_boss, and cast_atlas in assets/sprites/");
