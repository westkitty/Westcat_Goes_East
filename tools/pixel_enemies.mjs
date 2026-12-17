import { hex, PixelCanvas } from "./pixel_core.mjs";

const E = {
  ink: hex("#17141d"),
  // Snail
  shellHi: hex("#a68e6e"),
  shellMid: hex("#786246"),
  shellShd: hex("#4d3c28"),
  mossHi: hex("#8ee366"),
  mossMid: hex("#4ea346"),
  slimeHi: hex("#f2e4bd"),
  slimeMid: hex("#d1be92"),
  // Bat
  batHi: hex("#7d7894"),
  batMid: hex("#524d66"),
  batShd: hex("#322e40"),
  wingMem: hex("#6e5c78"),
  amber: hex("#ffbe2e"),
  // Frog
  frogHi: hex("#8de872"),
  frogMid: hex("#48a852"),
  frogShd: hex("#266b38"),
  belly: hex("#e8f0c2"),
  // Boss Owl
  owlHi: hex("#ebd9c0"),
  owlMid: hex("#b89c7d"),
  owlShd: hex("#785e47"),
  owlDark: hex("#453328"),
  crysHi: hex("#b8fff7"),
  crysMid: hex("#45e0d0"),
  crysShd: hex("#167580"),
  goldEye: hex("#ffe047"),
};

function drawSnail(c, f) {
  const bob = f === 1 || f === 2 ? 1 : 0;
  const stretch = f === 2 ? 1 : 0;
  // Body
  c.ellipse(15, 27, 10 + stretch, 3, E.slimeMid);
  c.ellipse(14, 26, 8, 2, E.slimeHi);
  // Eyestalks
  c.line(8, 24, 6, 16 + bob, E.slimeMid, 1.5);
  c.line(11, 24, 10, 17 + bob, E.slimeMid, 1.5);
  c.ellipse(6, 15 + bob, 1.5, 1.5, E.slimeHi);
  c.ellipse(10, 16 + bob, 1.5, 1.5, E.slimeHi);
  c.set(6, 15 + bob, E.ink);
  c.set(10, 16 + bob, E.ink);
  // Shell
  c.ellipse(19, 20 + bob, 7.5, 7, E.shellMid);
  c.ellipse(18, 19 + bob, 5, 4.5, E.shellHi);
  c.ellipse(20, 21 + bob, 3, 2.5, E.shellShd);
  // Moss cap
  c.ellipse(19, 14 + bob, 5.5, 2.2, E.mossMid);
  c.ellipse(18, 13 + bob, 3.5, 1.4, E.mossHi);
  c.outline(E.ink);
}

function drawBat(c, f) {
  const wingY = [-7, -2, 6, 0][f];
  const bodyY = [17, 16, 18, 16][f];
  // Wings
  c.poly([[16, bodyY], [4, bodyY + wingY], [8, bodyY + wingY + 7], [13, bodyY + 3]], E.wingMem);
  c.poly([[16, bodyY], [28, bodyY + wingY], [24, bodyY + wingY + 7], [19, bodyY + 3]], E.wingMem);
  c.line(16, bodyY, 4, bodyY + wingY, E.batShd, 1.5);
  c.line(16, bodyY, 28, bodyY + wingY, E.batShd, 1.5);
  // Body & Ears
  c.poly([[12, bodyY - 4], [11, bodyY - 10], [15, bodyY - 6]], E.batMid);
  c.poly([[20, bodyY - 4], [21, bodyY - 10], [17, bodyY - 6]], E.batMid);
  c.ellipse(16, bodyY, 5, 5.5, E.batMid);
  c.ellipse(15, bodyY - 1, 3, 3.5, E.batHi);
  // Glowing amber eyes (facing left)
  c.rect(12, bodyY - 2, 2, 2, E.amber);
  c.rect(15, bodyY - 2, 2, 2, E.amber);
  c.outline(E.ink);
}

function drawFrog(c, f) {
  const jumpY = f === 2 ? -8 : 0;
  const crouchY = f === 1 ? 3 : 0;
  const cy = 22 + jumpY + crouchY;
  // Back leg
  if (f === 2) {
    c.line(18, cy + 2, 27, cy + 8, E.frogShd, 3);
  } else {
    c.ellipse(21, 27, 4.5, 3, E.frogShd);
  }
  // Body
  c.ellipse(15, cy, 7.5, 6 - crouchY * 0.4, E.frogMid);
  c.ellipse(14, cy - 2, 5, 3.5, E.frogHi);
  c.ellipse(13, cy + 2, 4.5, 3, E.belly);
  // Front leg
  c.line(10, cy + 3, 8, f === 2 ? cy + 7 : 29, E.frogMid, 2);
  // Big frog eyes
  c.ellipse(11, cy - 5, 2.5, 2.5, E.frogHi);
  c.ellipse(15, cy - 5, 2.5, 2.5, E.frogHi);
  c.rect(10, cy - 6, 2, 2, E.amber);
  c.rect(14, cy - 6, 2, 2, E.amber);
  c.set(10, cy - 5, E.ink);
  c.set(14, cy - 5, E.ink);
  c.outline(E.ink);
}

function drawOwlBoss(c, pose) {
  const cx = 48;
  const cy = 48;
  const wingSpread = pose === "volley" ? 42 : pose === "swoop" ? 34 : 38;
  const wingY = pose === "swoop" ? -22 : pose === "stunned" ? 12 : -14;

  // Left & Right Wings with Crystalline Teal Feathers
  [-1, 1].forEach((dir) => {
    c.poly([
      [cx + dir * 10, cy - 4],
      [cx + dir * wingSpread, cy + wingY],
      [cx + dir * (wingSpread - 4), cy + wingY + 18],
      [cx + dir * 14, cy + 14],
    ], E.owlMid);
    c.poly([
      [cx + dir * 12, cy - 2],
      [cx + dir * (wingSpread - 6), cy + wingY + 4],
      [cx + dir * 14, cy + 8],
    ], E.owlHi);

    // Crystal wingtips (4 shards per wing)
    for (let i = 0; i < 4; i++) {
      const tx = cx + dir * (wingSpread - i * 4);
      const ty = cy + wingY + i * 5;
      c.poly([
        [tx, ty],
        [tx + dir * 8, ty - 4],
        [tx + dir * 4, ty + 4],
      ], i % 2 === 0 ? E.crysMid : E.crysHi);
    }
  });

  // Tail feathers with crystal tips
  c.poly([[cx - 10, cy + 18], [cx + 10, cy + 18], [cx + 14, cy + 34], [cx - 14, cy + 34]], E.owlShd);
  for (let tx = cx - 10; tx <= cx + 10; tx += 6) {
    c.poly([[tx - 2, cy + 32], [tx + 2, cy + 32], [tx, cy + 40]], E.crysMid);
  }

  // Torso
  c.ellipse(cx, cy + 4, 15, 20, E.owlMid);
  c.ellipse(cx, cy + 5, 11, 15, E.owlHi);
  // Chest feather speckles
  for (let sy = cy - 4; sy <= cy + 14; sy += 5) {
    c.rect(cx - 5, sy, 2, 2, E.owlShd);
    c.rect(cx + 3, sy, 2, 2, E.owlShd);
    c.rect(cx - 1, sy + 2, 2, 2, E.owlShd);
  }

  // Talons
  c.line(cx - 7, cy + 20, cx - 9, cy + 29, E.owlDark, 3);
  c.line(cx + 7, cy + 20, cx + 9, cy + 29, E.owlDark, 3);
  c.rect(cx - 11, cy + 28, 4, 3, E.crysMid);
  c.rect(cx + 7, cy + 28, 4, 3, E.crysMid);

  // Head & Horn Tufts
  c.poly([[cx - 10, cy - 16], [cx - 16, cy - 28], [cx - 4, cy - 20]], E.owlShd);
  c.poly([[cx + 10, cy - 16], [cx + 16, cy - 28], [cx + 4, cy - 20]], E.owlShd);
  c.ellipse(cx, cy - 14, 12, 11, E.owlMid);
  c.ellipse(cx, cy - 12, 9, 8, E.owlHi);

  // Fierce Golden Eyes (or X/dizzy when stunned)
  if (pose === "stunned") {
    c.line(cx - 7, cy - 15, cx - 3, cy - 11, E.ink, 2);
    c.line(cx - 3, cy - 15, cx - 7, cy - 11, E.ink, 2);
    c.line(cx + 3, cy - 15, cx + 7, cy - 11, E.ink, 2);
    c.line(cx + 7, cy - 15, cx + 3, cy - 11, E.ink, 2);
    // Dizzy crystal stars
    c.rect(cx - 14, cy - 30, 3, 3, E.crysHi);
    c.rect(cx + 12, cy - 32, 3, 3, E.goldEye);
  } else {
    c.ellipse(cx - 5, cy - 13, 3.2, 3.2, E.goldEye);
    c.ellipse(cx + 5, cy - 13, 3.2, 3.2, E.goldEye);
    c.rect(cx - 6, cy - 14, 2, 3, E.ink);
    c.rect(cx + 4, cy - 14, 2, 3, E.ink);
  }
  // Beak
  c.poly([[cx - 2, cy - 10], [cx + 2, cy - 10], [cx, cy - 6]], E.owlDark);

  // Floating crystal shards when casting volley
  if (pose === "volley") {
    [[-34, 10], [34, 10], [-26, 26], [26, 26]].forEach(([ox, oy]) => {
      c.poly([[cx + ox, cy + oy - 5], [cx + ox + 3, cy + oy], [cx + ox, cy + oy + 5], [cx + ox - 3, cy + oy]], E.crysHi);
    });
  }

  c.outline(E.ink);
}

export function buildEnemiesAndBoss(enemiesOut, bossOut) {
  const enemies = new PixelCanvas(128, 96); // 4x3 @ 32x32
  for (let f = 0; f < 4; f++) {
    const s = new PixelCanvas(32, 32);
    drawSnail(s, f);
    enemies.blit(s, f * 32, 0);

    const b = new PixelCanvas(32, 32);
    drawBat(b, f);
    enemies.blit(b, f * 32, 32);

    const fr = new PixelCanvas(32, 32);
    drawFrog(fr, f);
    enemies.blit(fr, f * 32, 64);
  }
  enemies.writePng(enemiesOut);

  const boss = new PixelCanvas(192, 192); // 2x2 @ 96x96
  ["idle", "swoop", "volley", "stunned"].forEach((pose, idx) => {
    const cell = new PixelCanvas(96, 96);
    drawOwlBoss(cell, pose);
    boss.blit(cell, (idx % 2) * 96, Math.floor(idx / 2) * 96);
  });
  boss.writePng(bossOut);
}
