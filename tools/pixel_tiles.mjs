import { hex, PixelCanvas } from "./pixel_core.mjs";

const T = {
  ink: hex("#17141d"),
  // Meadow
  grassHi: hex("#8be36b"),
  grassMid: hex("#4ba856"),
  grassShd: hex("#2d6e43"),
  dirtHi: hex("#996944"),
  dirtMid: hex("#734a2e"),
  dirtShd: hex("#4e301d"),
  // Bamboo
  bamHi: hex("#c5eb81"),
  bamMid: hex("#83b54e"),
  bamShd: hex("#496e2c"),
  // Obsidian
  obsHi: hex("#6c7499"),
  obsMid: hex("#3b4059"),
  obsShd: hex("#222536"),
  // Wood / Ledge
  woodHi: hex("#e3a864"),
  woodMid: hex("#b0743a"),
  woodShd: hex("#734722"),
  // Astral
  astRim: hex("#7df9eb"),
  astCore: hex("#2a9d98"),
  astBg: hex("#183244"),
  // Lava
  lavaHi: hex("#fff280"),
  lavaMid: hex("#ff9626"),
  lavaDeep: hex("#cf301b"),
  // Metal / Spikes
  metHi: hex("#e6eef8"),
  metMid: hex("#95a5bd"),
  metShd: hex("#4f5d75"),
  // Gold / Fish
  goldHi: hex("#fff59e"),
  goldMid: hex("#ffca3a"),
  goldShd: hex("#c97e12"),
  // Red / Heart / Torii
  redHi: hex("#ff859d"),
  redMid: hex("#e63956"),
  redShd: hex("#8f1d35"),
  // Teal / Shield
  tealHi: hex("#b8fff7"),
  tealMid: hex("#45e0d0"),
  tealShd: hex("#177a78"),
  // Purple / Relic
  purpHi: hex("#ff94d6"),
  purpMid: hex("#a855f7"),
  purpShd: hex("#581c87"),
};

function makeTile(drawFn) {
  const c = new PixelCanvas(16, 16);
  drawFn(c);
  return c;
}

function drawDirtFill(c, hi, mid, shd) {
  c.rect(0, 0, 16, 16, mid);
  // Dithered speckles & pebbles
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      if ((x * 7 + y * 13) % 19 === 0) c.set(x, y, shd);
      if ((x * 11 + y * 5) % 23 === 0) c.set(x, y, hi);
    }
  }
  c.rect(3, 5, 3, 2, shd);
  c.set(3, 5, hi);
  c.rect(10, 11, 3, 2, shd);
  c.set(10, 11, hi);
}

function drawGrassTop(c, leftEdge, rightEdge) {
  drawDirtFill(c, T.dirtHi, T.dirtMid, T.dirtShd);
  c.rect(0, 0, 16, 4, T.grassMid);
  c.rect(0, 0, 16, 2, T.grassHi);
  for (let x = 0; x < 16; x++) {
    const drop = (x * 5 + 3) % 4;
    for (let y = 4; y < 4 + drop; y++) c.set(x, y, T.grassShd);
    c.set(x, 4 + drop, T.dirtShd);
  }
  if (leftEdge) {
    c.rect(0, 0, 1, 16, T.ink);
    c.rect(1, 0, 1, 16, T.grassShd);
  }
  if (rightEdge) {
    c.rect(15, 0, 1, 16, T.ink);
    c.rect(14, 0, 1, 16, T.grassShd);
  }
  c.rect(0, 0, 16, 1, T.ink);
}

function drawBambooTop(c, leftEdge, rightEdge) {
  c.rect(0, 0, 16, 16, T.bamShd);
  c.rect(0, 1, 16, 6, T.bamMid);
  c.rect(0, 2, 16, 2, T.bamHi);
  c.rect(0, 0, 16, 1, T.ink);
  c.rect(0, 7, 16, 1, T.ink);
  c.rect(7, 1, 1, 6, T.ink);
  c.rect(8, 1, 1, 6, T.bamHi);
  // Bamboo support poles
  c.rect(2, 8, 3, 8, T.bamMid);
  c.rect(11, 8, 3, 8, T.bamMid);
  if (leftEdge) c.rect(0, 0, 1, 16, T.ink);
  if (rightEdge) c.rect(15, 0, 1, 16, T.ink);
}

function drawObsidianTile(c, isTop, leftEdge, rightEdge) {
  c.rect(0, 0, 16, 16, T.obsMid);
  c.rect(1, 1, 6, 6, T.obsHi);
  c.rect(2, 2, 5, 5, T.obsMid);
  c.rect(9, 1, 6, 6, T.obsShd);
  c.rect(1, 9, 8, 6, T.obsShd);
  c.rect(10, 9, 5, 6, T.obsHi);
  c.rect(11, 10, 4, 4, T.obsMid);
  if (isTop) {
    c.rect(0, 0, 16, 1, T.ink);
    c.rect(0, 1, 16, 1, T.obsHi);
  }
  if (leftEdge) c.rect(0, 0, 1, 16, T.ink);
  if (rightEdge) c.rect(15, 0, 1, 16, T.ink);
}

export function buildWorldTiles(outPngPath) {
  // 16x16 grid of 16x16 pixel-art tiles (256x256)
  const atlas = new PixelCanvas(256, 256);
  const place = (id, fn) => {
    const t = makeTile(fn);
    atlas.blit(t, (id % 16) * 16, Math.floor(id / 16) * 16);
  };

  // Row 0 (0..15): Terrain 9-slice & platform variants
  place(0, (c) => drawGrassTop(c, true, false));   // Meadow Top-Left
  place(1, (c) => drawGrassTop(c, false, false));  // Meadow Top-Mid
  place(2, (c) => drawGrassTop(c, false, true));   // Meadow Top-Right
  place(3, (c) => drawDirtFill(c, T.dirtHi, T.dirtMid, T.dirtShd)); // Meadow Fill
  place(4, (c) => drawBambooTop(c, true, false));  // Bamboo Left
  place(5, (c) => drawBambooTop(c, false, false)); // Bamboo Mid
  place(6, (c) => drawBambooTop(c, false, true));  // Bamboo Right
  place(7, (c) => { c.rect(0, 0, 16, 16, T.bamShd); c.rect(3, 0, 3, 16, T.bamMid); c.rect(10, 0, 3, 16, T.bamMid); }); // Bamboo Fill
  place(8, (c) => drawObsidianTile(c, true, true, false));   // Obsidian Top-Left
  place(9, (c) => drawObsidianTile(c, true, false, false));  // Obsidian Top-Mid
  place(10, (c) => drawObsidianTile(c, true, false, true));  // Obsidian Top-Right
  place(11, (c) => drawObsidianTile(c, false, false, false)); // Obsidian Fill

  // 12: One-way wooden ledge
  place(12, (c) => {
    c.rect(0, 0, 16, 8, T.woodMid);
    c.rect(0, 1, 16, 2, T.woodHi);
    c.rect(0, 6, 16, 2, T.woodShd);
    c.rect(0, 0, 16, 1, T.ink);
    c.rect(0, 8, 16, 1, T.ink);
    c.rect(4, 3, 2, 2, T.ink);
    c.rect(11, 3, 2, 2, T.ink);
  });

  // 13: Collapsing cracked plank
  place(13, (c) => {
    c.rect(0, 0, 16, 9, T.woodShd);
    c.rect(1, 1, 14, 6, T.woodMid);
    c.rect(1, 1, 14, 2, T.woodHi);
    c.line(5, 1, 7, 8, T.ink, 1);
    c.line(11, 1, 9, 8, T.ink, 1);
    c.rect(0, 0, 16, 1, T.ink);
    c.rect(0, 8, 16, 1, T.ink);
  });

  // 14: Astral Rune platform (on)
  place(14, (c) => {
    c.rect(0, 1, 16, 8, T.astBg);
    c.rect(0, 1, 16, 1, T.astRim);
    c.rect(0, 8, 16, 1, T.astRim);
    c.rect(7, 3, 2, 4, T.astRim);
    c.rect(6, 4, 4, 2, T.astRim);
    c.set(2, 5, T.astCore);
    c.set(13, 5, T.astCore);
  });

  // 15: Ladder
  place(15, (c) => {
    c.rect(2, 0, 2, 16, T.woodMid);
    c.rect(12, 0, 2, 16, T.woodMid);
    c.rect(2, 3, 12, 2, T.woodHi);
    c.rect(2, 11, 12, 2, T.woodHi);
    c.rect(1, 0, 1, 16, T.ink);
    c.rect(14, 0, 1, 16, T.ink);
  });

  // Row 1 (16..31): Hazards, Collectibles, Icons & Props
  // 16: Spikes
  place(16, (c) => {
    c.poly([[0, 15], [4, 3], [8, 15]], T.metMid);
    c.poly([[8, 15], [12, 3], [15, 15]], T.metMid);
    c.line(4, 3, 2, 14, T.metHi, 1);
    c.line(12, 3, 10, 14, T.metHi, 1);
    c.outline(T.ink);
  });

  // 17, 18, 19: Animated Lava (3 frames)
  [0, 1, 2].forEach((f) => {
    place(17 + f, (c) => {
      c.rect(0, 3, 16, 13, T.lavaDeep);
      c.rect(0, 2, 16, 4, T.lavaMid);
      for (let x = 0; x < 16; x++) {
        const y = 2 + Math.round(Math.sin((x + f * 5) * 0.6));
        c.set(x, y, T.lavaHi);
      }
      c.rect((3 + f * 4) % 13, 9, 3, 2, T.lavaMid);
      c.rect((10 + f * 3) % 13, 12, 2, 2, T.lavaHi);
    });
  });

  // 20..23: Spinning Golden Fish-Treat (4 frames)
  [0, 1, 2, 3].forEach((f) => {
    place(20 + f, (c) => {
      const rx = [5.5, 4.0, 2.2, 4.0][f];
      c.ellipse(7, 8, rx, 3.6, T.goldMid);
      c.ellipse(7, 7, Math.max(1, rx - 1.5), 1.8, T.goldHi);
      c.poly([[7 + rx - 1, 8], [13, 4], [13, 12]], T.goldShd);
      if (rx > 3) c.set(4, 7, T.ink);
      c.outline(T.ink);
    });
  });

  // 24: Heart Full (HUD + Pickup)
  place(24, (c) => {
    c.ellipse(5, 5, 3, 3, T.redMid);
    c.ellipse(10, 5, 3, 3, T.redMid);
    c.poly([[2, 6], [13, 6], [7.5, 13]], T.redMid);
    c.rect(4, 4, 2, 2, T.redHi);
    c.outline(T.ink);
  });

  // 25: Heart Empty (HUD)
  place(25, (c) => {
    c.ellipse(5, 5, 3, 3, T.obsShd);
    c.ellipse(10, 5, 3, 3, T.obsShd);
    c.poly([[2, 6], [13, 6], [7.5, 13]], T.obsShd);
    c.outline(T.ink);
  });

  // 26: Zoomies Star
  place(26, (c) => {
    c.poly([[8, 1], [10, 6], [15, 6], [11, 9], [13, 14], [8, 11], [3, 14], [5, 9], [1, 6], [6, 6]], T.goldMid);
    c.rect(7, 6, 2, 3, T.goldHi);
    c.outline(T.ink);
  });

  // 27: Moon Shield
  place(27, (c) => {
    c.ellipse(8, 8, 6, 6, T.tealMid);
    c.ellipse(8, 8, 4, 4, T.tealHi);
    c.poly([[5, 5], [8, 3], [11, 5], [10, 10], [8, 12], [6, 10]], T.tealShd);
    c.outline(T.ink);
  });

  // 28: Relic Orb
  place(28, (c) => {
    c.ellipse(8, 8, 6, 6, T.purpShd);
    c.ellipse(8, 8, 4.5, 4.5, T.purpMid);
    c.poly([[8, 4], [10, 8], [8, 12], [6, 8]], T.goldHi);
    c.outline(T.ink);
  });

  // 29: Checkpoint Lantern (unlit) & 30: Checkpoint Lantern (lit)
  [false, true].forEach((lit, idx) => {
    place(29 + idx, (c) => {
      c.rect(7, 8, 2, 8, T.woodShd);
      c.rect(4, 3, 8, 6, lit ? T.tealMid : T.obsMid);
      if (lit) c.rect(6, 5, 4, 3, T.tealHi);
      c.poly([[3, 4], [8, 1], [13, 4]], T.obsShd);
      c.outline(T.ink);
    });
  });

  // 31: Tutorial Signpost
  place(31, (c) => {
    c.rect(7, 9, 2, 7, T.woodShd);
    c.rect(2, 3, 12, 7, T.woodMid);
    c.rect(3, 4, 10, 2, T.woodHi);
    c.rect(4, 5, 8, 1, T.ink);
    c.rect(4, 7, 6, 1, T.ink);
    c.outline(T.ink);
  });

  // Row 2 (32..39): Environmental Props & Goal Shrine
  // 32: Wildflower tuft
  place(32, (c) => {
    c.line(4, 15, 4, 9, T.grassMid, 1);
    c.line(11, 15, 11, 10, T.grassMid, 1);
    c.rect(3, 7, 3, 3, T.goldHi);
    c.set(4, 8, T.redMid);
    c.rect(10, 8, 3, 3, T.tealHi);
    c.set(11, 9, T.goldMid);
  });

  // 33: Grass blades
  place(33, (c) => {
    c.line(3, 15, 2, 10, T.grassMid, 1);
    c.line(6, 15, 7, 9, T.grassHi, 1);
    c.line(10, 15, 11, 11, T.grassMid, 1);
    c.line(13, 15, 14, 10, T.grassHi, 1);
  });

  // 34: Crystal cluster prop
  place(34, (c) => {
    c.poly([[3, 15], [5, 6], [7, 15]], T.tealShd);
    c.poly([[6, 15], [9, 3], [12, 15]], T.tealMid);
    c.line(9, 4, 8, 14, T.tealHi, 1);
    c.outline(T.ink);
  });

  // 35: Goal Torii Top-Left, 36: Top-Right, 37: Bottom-Left, 38: Bottom-Right
  place(35, (c) => {
    c.rect(1, 3, 15, 3, T.redMid);
    c.rect(0, 2, 16, 2, T.redHi);
    c.rect(3, 8, 13, 2, T.redMid);
    c.rect(5, 6, 3, 10, T.redShd);
    c.outline(T.ink);
  });
  place(36, (c) => {
    c.rect(0, 3, 15, 3, T.redMid);
    c.rect(0, 2, 16, 2, T.redHi);
    c.rect(0, 8, 13, 2, T.redMid);
    c.rect(8, 6, 3, 10, T.redShd);
    c.outline(T.ink);
  });
  place(37, (c) => {
    c.rect(5, 0, 3, 16, T.redMid);
    c.rect(4, 13, 5, 3, T.obsShd);
    c.outline(T.ink);
  });
  place(38, (c) => {
    c.rect(8, 0, 3, 16, T.redMid);
    c.rect(7, 13, 5, 3, T.obsShd);
    c.outline(T.ink);
  });

  atlas.writePng(outPngPath);
}
