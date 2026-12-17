import { hex, PixelCanvas } from "./pixel_core.mjs";

// Faithful West Cat Seal-Point Siamese Palette (4-tone ramps + 1px hue-shifted outline)
const P = {
  out: hex("#1d1419"),
  creamHi: hex("#f6efe2"),
  creamMid: hex("#dfd2be"),
  creamShd: hex("#bfb09a"),
  pointHi: hex("#7c685c"),
  pointMid: hex("#57463e"),
  pointShd: hex("#392c27"),
  earPink: hex("#a8837b"),
  eyeIce: hex("#9be7ff"),
  eyeHi: hex("#e8fbff"),
  pupil: hex("#161b26"),
  yowlGlow: hex("#45e0d0"),
  yowlCore: hex("#d9fff9"),
};

function drawLeg(c, x0, y0, x1, y1, thick, isFront) {
  const col = isFront ? P.pointMid : P.pointShd;
  const hi = isFront ? P.pointHi : P.pointMid;
  c.line(x0, y0, x1, y1, col, thick);
  c.line(x0, y0, x1, y1 - 1, hi, Math.max(1, thick - 1.5));
  c.ellipse(x1 + 1, y1, 2.2, 1.5, P.pointShd);
}

function drawTail(c, bx, by, phase, curlUp = true) {
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const tx = bx - t * 13 + Math.sin(t * 3 + phase) * 2;
    const ty = by - (curlUp ? Math.pow(t, 1.4) * 12 : t * 4) + Math.cos(t * 3.5 + phase) * 2.5;
    const r = 2.6 - t * 0.6;
    c.ellipse(tx, ty, r, r, t > 0.35 ? P.pointMid : P.creamShd);
    if (t > 0.35) c.set(tx, ty - 1, P.pointHi);
  }
}

function drawHead(c, hx, hy, opts = {}) {
  const { blink = false, mouthOpen = false, lookUp = false, facingFront = false } = opts;

  // Ears (chocolate brown with inner ear)
  c.poly([[hx - 7, hy - 4], [hx - 9, hy - 13], [hx - 2, hy - 7]], P.pointMid);
  c.poly([[hx - 7, hy - 6], [hx - 8, hy - 11], [hx - 4, hy - 7]], P.earPink);

  c.poly([[hx + 2, hy - 7], [hx + 8, hy - 13], [hx + 7, hy - 4]], P.pointMid);
  c.poly([[hx + 3, hy - 7], [hx + 7, hy - 11], [hx + 6, hy - 6]], P.earPink);

  // Fluffy cream head base
  c.ellipse(hx, hy, 8.5, 7.2, P.creamMid);
  c.ellipse(hx, hy - 1.5, 7, 5.2, P.creamHi);

  // Seal-point face mask
  const mx = facingFront ? hx : hx + 2;
  c.ellipse(mx, hy + 0.8, 5.8, 4.8, P.pointMid);
  c.ellipse(mx, hy + 2.2, 4.2, 3.0, P.pointShd);

  // Eyes (big bright ice-blue)
  const ey = lookUp ? hy - 1.5 : hy - 0.5;
  const ex1 = facingFront ? hx - 3.2 : hx - 0.5;
  const ex2 = facingFront ? hx + 3.2 : hx + 4.5;

  if (blink) {
    c.line(ex1 - 1.5, ey, ex1 + 1.5, ey, P.pupil, 1);
    c.line(ex2 - 1.5, ey, ex2 + 1.5, ey, P.pupil, 1);
  } else {
    c.ellipse(ex1, ey, 2.3, 2.5, P.eyeIce);
    c.ellipse(ex2, ey, 2.3, 2.5, P.eyeIce);
    c.set(ex1 - 1, ey - 1, P.eyeHi);
    c.set(ex2 - 1, ey - 1, P.eyeHi);
    c.line(ex1 + (facingFront ? 0 : 0.5), ey - 1, ex1 + (facingFront ? 0 : 0.5), ey + 1, P.pupil, 1);
    c.line(ex2 + (facingFront ? 0 : 0.5), ey - 1, ex2 + (facingFront ? 0 : 0.5), ey + 1, P.pupil, 1);
  }

  // Nose & mouth
  const nx = facingFront ? hx : hx + 3;
  c.set(nx, hy + 2, P.pointShd);
  if (mouthOpen) {
    c.ellipse(nx, hy + 3.8, 1.8, 1.6, P.yowlCore);
    c.set(nx + 1, hy + 3.8, P.yowlGlow);
  }

  // Whiskers
  c.set(nx - 6, hy + 2, P.out);
  c.set(nx - 7, hy + 3, P.out);
  c.set(nx + 5, hy + 2, P.out);
  c.set(nx + 6, hy + 3, P.out);
}

function drawQuadrupedFrame(cell, opts) {
  const {
    bobY = 0,
    fl = [0, 0],
    fr = [0, 0],
    bl = [0, 0],
    br = [0, 0],
    tailPhase = 0,
    bodyStretchX = 10.5,
    bodyStretchY = 6.2,
    headDx = 9,
    headDy = -5,
    mouthOpen = false,
  } = opts;

  const cx = 24;
  const cy = 32 + bobY;

  // Back legs
  drawLeg(cell, cx - 6, cy + 2, cx - 6 + bl[0], 43 + bl[1], 2.8, false);
  drawLeg(cell, cx + 6, cy + 2, cx + 6 + fl[0], 43 + fl[1], 2.8, false);

  // Tail
  drawTail(cell, cx - 9, cy - 1, tailPhase, true);

  // Torso (cream coat with 3-tone shading)
  cell.ellipse(cx, cy, bodyStretchX, bodyStretchY, P.creamShd);
  cell.ellipse(cx, cy - 1, bodyStretchX - 0.8, bodyStretchY - 1, P.creamMid);
  cell.ellipse(cx + 1, cy - 2.2, bodyStretchX - 2.5, bodyStretchY - 2.4, P.creamHi);

  // Front legs
  drawLeg(cell, cx - 7, cy + 2, cx - 7 + br[0], 44 + br[1], 3.0, true);
  drawLeg(cell, cx + 7, cy + 2, cx + 7 + fr[0], 44 + fr[1], 3.0, true);

  // Head
  drawHead(cell, cx + headDx, cy + headDy, { mouthOpen });
  cell.outline(P.out);
}

function drawSeatedIdle(cell, opts = {}) {
  const { breathY = 0, blink = false, tailPhase = 0 } = opts;
  const cx = 24;
  const cy = 33 + breathY;

  drawTail(cell, cx - 7, cy + 8, tailPhase, true);
  // Seated body
  cell.ellipse(cx, cy + 2, 8.2, 9.5 - breathY * 0.5, P.creamShd);
  cell.ellipse(cx, cy + 1, 7.2, 8.5 - breathY * 0.5, P.creamMid);
  cell.ellipse(cx, cy - 1, 5.4, 6.2, P.creamHi);

  // Front paws tucked
  drawLeg(cell, cx - 3, cy + 4, cx - 3, 44, 2.8, true);
  drawLeg(cell, cx + 3, cy + 4, cx + 3, 44, 2.8, true);

  drawHead(cell, cx, cy - 11, { blink, facingFront: true });
  cell.outline(P.out);
}

function drawClimbFrame(cell, phase) {
  const cx = 24;
  const cy = 28;
  const leftUp = phase % 2 === 0;

  drawTail(cell, cx - 3, cy + 10, phase * 1.5, false);
  // Vertical torso
  cell.ellipse(cx, cy + 2, 7.5, 10, P.creamShd);
  cell.ellipse(cx, cy + 1, 6.5, 9, P.creamMid);
  cell.ellipse(cx, cy - 1, 4.5, 6.5, P.creamHi);

  // Arms reaching up alternating
  drawLeg(cell, cx - 4, cy - 4, cx - 6, leftUp ? cy - 16 : cy - 10, 2.8, true);
  drawLeg(cell, cx + 4, cy - 4, cx + 6, leftUp ? cy - 10 : cy - 16, 2.8, true);

  // Hind legs alternating
  drawLeg(cell, cx - 4, cy + 9, cx - 6, leftUp ? cy + 14 : cy + 18, 2.8, true);
  drawLeg(cell, cx + 4, cy + 9, cx + 6, leftUp ? cy + 18 : cy + 14, 2.8, true);

  drawHead(cell, cx, cy - 9, { lookUp: true, facingFront: true });
  cell.outline(P.out);
}

function drawVictoryFrame(cell, liftY = 0) {
  const cx = 24;
  const cy = 32 - liftY;
  drawTail(cell, cx - 6, cy + 8, liftY, true);
  cell.ellipse(cx, cy + 2, 8.2, 9.5, P.creamShd);
  cell.ellipse(cx, cy + 1, 7.2, 8.5, P.creamMid);
  cell.ellipse(cx, cy - 1, 5.2, 6, P.creamHi);
  // Happy raised paws
  drawLeg(cell, cx - 5, cy - 4, cx - 9, cy - 16, 2.8, true);
  drawLeg(cell, cx + 5, cy - 4, cx + 9, cy - 16, 2.8, true);
  drawLeg(cell, cx - 4, cy + 9, cx - 5, 44 - liftY, 2.8, true);
  drawLeg(cell, cx + 4, cy + 9, cx + 5, 44 - liftY, 2.8, true);
  drawHead(cell, cx, cy - 10, { blink: true, facingFront: true });
  cell.outline(P.out);
}

export function buildWestCatAtlas(outPngPath) {
  const cols = 8;
  const rows = 4;
  const cw = 48;
  const ch = 48;
  const atlas = new PixelCanvas(cols * cw, rows * ch);

  const place = (idx, drawFn) => {
    const c = new PixelCanvas(cw, ch);
    drawFn(c);
    atlas.blit(c, (idx % cols) * cw, Math.floor(idx / cols) * ch);
  };

  // 0..7: 8-frame Run Cycle
  const runSteps = [
    { bobY: 0,  fl: [5, -1],  fr: [2, 0],   bl: [-5, 0],  br: [-2, -1], tailPhase: 0.0 },
    { bobY: -1, fl: [7, -3],  fr: [5, -1],  bl: [-7, -2], br: [-4, 0],  tailPhase: 0.8 },
    { bobY: -2, fl: [3, -4],  fr: [6, -3],  bl: [-3, -3], br: [-6, -2], tailPhase: 1.6 },
    { bobY: -1, fl: [-2, -1], fr: [2, -2],  bl: [2, -1],  br: [-1, 0],  tailPhase: 2.4 },
    { bobY: 0,  fl: [-5, 0],  fr: [-3, -1], bl: [5, -1],  br: [3, 0],   tailPhase: 3.2 },
    { bobY: -1, fl: [-7, -2], fr: [-5, -3], bl: [7, -2],  br: [5, -2],  tailPhase: 4.0 },
    { bobY: -2, fl: [-3, -3], fr: [-1, -4], bl: [4, -3],  br: [6, -3],  tailPhase: 4.8 },
    { bobY: -1, fl: [2, -1],  fr: [0, 0],   bl: [-1, -1], br: [2, -1],  tailPhase: 5.6 },
  ];
  runSteps.forEach((s, i) => place(i, (c) => drawQuadrupedFrame(c, s)));

  // 8..11: 4-frame Idle Cycle
  place(8, (c) => drawSeatedIdle(c, { breathY: 0, tailPhase: 0 }));
  place(9, (c) => drawSeatedIdle(c, { breathY: 1, tailPhase: 0.8 }));
  place(10, (c) => drawSeatedIdle(c, { breathY: 1, blink: true, tailPhase: 1.6 }));
  place(11, (c) => drawSeatedIdle(c, { breathY: 0, tailPhase: 2.4 }));

  // 12..13: Jump (launch & apex)
  place(12, (c) => drawQuadrupedFrame(c, { bobY: -4, fl: [7, -5], fr: [8, -7], bl: [-7, -1], br: [-6, 0], headDy: -7, tailPhase: 1.0 }));
  place(13, (c) => drawQuadrupedFrame(c, { bobY: -5, fl: [6, -4], fr: [7, -5], bl: [-6, -3], br: [-5, -2], headDy: -6, tailPhase: 2.0 }));

  // 14..15: Fall (tuck & land-ready)
  place(14, (c) => drawQuadrupedFrame(c, { bobY: -2, fl: [4, 0], fr: [5, -1], bl: [-4, -4], br: [-3, -3], headDy: -4, tailPhase: 3.0 }));
  place(15, (c) => drawQuadrupedFrame(c, { bobY: 1, fl: [3, 0], fr: [4, 0], bl: [-4, 0], br: [-3, 0], headDy: -3, tailPhase: 3.8 }));

  // 16: Crouch
  place(16, (c) => drawQuadrupedFrame(c, { bobY: 4, fl: [3, 0], fr: [4, 0], bl: [-3, 0], br: [-2, 0], bodyStretchX: 11.5, bodyStretchY: 5.0, headDx: 9, headDy: -2 }));

  // 17..18: Slide
  place(17, (c) => drawQuadrupedFrame(c, { bobY: 5, fl: [9, -1], fr: [10, -2], bl: [-8, 0], br: [-7, 0], bodyStretchX: 12.5, bodyStretchY: 4.5, headDx: 10, headDy: -2, tailPhase: 0 }));
  place(18, (c) => drawQuadrupedFrame(c, { bobY: 5, fl: [8, -2], fr: [9, -1], bl: [-9, -1], br: [-8, 0], bodyStretchX: 12.5, bodyStretchY: 4.5, headDx: 10, headDy: -2, tailPhase: 0.7 }));

  // 19..22: Climb (4 frames)
  place(19, (c) => drawClimbFrame(c, 0));
  place(20, (c) => drawClimbFrame(c, 1));
  place(21, (c) => drawClimbFrame(c, 2));
  place(22, (c) => drawClimbFrame(c, 3));

  // 23..24: Pounce / Yowl-Wave
  place(23, (c) => drawQuadrupedFrame(c, { bobY: -1, fl: [8, -5], fr: [9, -6], bl: [-6, 0], br: [-5, 0], headDx: 10, headDy: -5, mouthOpen: true }));
  place(24, (c) => drawQuadrupedFrame(c, { bobY: -2, fl: [9, -4], fr: [10, -5], bl: [-7, -1], br: [-6, 0], headDx: 11, headDy: -5, mouthOpen: true }));

  // 25..26: Dash
  place(25, (c) => drawQuadrupedFrame(c, { bobY: 0, fl: [10, -4], fr: [11, -3], bl: [-10, -3], br: [-9, -2], bodyStretchX: 13, bodyStretchY: 5.2, headDx: 11, headDy: -3 }));
  place(26, (c) => drawQuadrupedFrame(c, { bobY: -1, fl: [11, -3], fr: [10, -4], bl: [-9, -2], br: [-10, -3], bodyStretchX: 13, bodyStretchY: 5.2, headDx: 11, headDy: -3 }));

  // 27: Hurt
  place(27, (c) => drawQuadrupedFrame(c, { bobY: -2, fl: [5, -6], fr: [6, -5], bl: [-5, -3], br: [-4, -4], headDx: 7, headDy: -7 }));

  // 28..29: Victory
  place(28, (c) => drawVictoryFrame(c, 0));
  place(29, (c) => drawVictoryFrame(c, 3));

  // 30..31: Sleep
  place(30, (c) => {
    c.ellipse(24, 38, 12, 6.5, P.creamShd);
    c.ellipse(24, 37, 11, 5.5, P.creamMid);
    c.ellipse(24, 36, 9, 4, P.creamHi);
    drawTail(c, 16, 40, 0, false);
    drawHead(c, 31, 36, { blink: true, facingFront: true });
    c.outline(P.out);
  });
  place(31, (c) => {
    c.ellipse(24, 38.5, 12.2, 6.2, P.creamShd);
    c.ellipse(24, 37.5, 11.2, 5.2, P.creamMid);
    c.ellipse(24, 36.5, 9.2, 3.8, P.creamHi);
    drawTail(c, 16, 40, 0.5, false);
    drawHead(c, 31, 36.5, { blink: true, facingFront: true });
    c.outline(P.out);
  });

  atlas.writePng(outPngPath);
}
