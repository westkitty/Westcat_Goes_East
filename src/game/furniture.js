/**
 * The plain furniture, made properly: grain in the wood, turned legs, brass that has been
 * handled, papers left in a drawer. Each piece is built once at its size and kept, so this is
 * quicker to draw than the plain boxes were. The tops stay exactly where the paws expect them.
 */
const INK = "#1c1626";
const made = new Map();
const hash = (n) => ((Math.imul(Math.round(n), 2654435761) >>> 0) % 997) / 997;

const OAK = { deep: "#4b2814", dark: "#6b3a1c", mid: "#935228", lit: "#b86f38", top: "#dba061", shine: "#f3cd92" };
const PINE = { deep: "#4a3424", dark: "#6d4d34", mid: "#94704c", lit: "#b38d62", top: "#d2b084", shine: "#ecd3a8" };

function piece(key, w, h, paint) {
  if (made.has(key)) return made.get(key);
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  const g = c.getContext("2d");
  paint((color, x, y, bw, bh) => {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), Math.round(bw), Math.round(bh));
  }, g);
  made.set(key, c);
  return c;
}

/** A board seen from the front, with grain that runs along it and a knot now and then. */
function board(b, x, y, w, h, wood, seed) {
  b(wood.mid, x, y, w, h);
  for (let r = 0; r < h; r += 2) {
    let at = x;
    for (let i = 0; at < x + w; i++) {
      const run = 9 + hash(seed + r * 17 + i * 5) * 34;
      const pick = hash(seed + r * 31 + i * 11);
      if (pick > 0.72) b(wood.lit, at, y + r, Math.min(run, x + w - at), 1);
      else if (pick < 0.24) b(wood.dark, at, y + r, Math.min(run, x + w - at), 1);
      at += run;
    }
  }
  if (w > 40 && h > 9 && hash(seed + 3) > 0.45) {
    const kx = x + 12 + hash(seed + 4) * (w - 30);
    b(wood.dark, kx, y + h / 2 - 2, 7, 4);
    b(wood.deep, kx + 2, y + h / 2 - 1, 3, 2);
  }
}
function bevel(b, x, y, w, h, light, dark) {
  b(light, x, y, w, 1);
  b(light, x, y, 1, h);
  b(dark, x, y + h - 1, w, 1);
  b(dark, x + w - 1, y, 1, h);
}
/** The top edge everything is stood on: a lip, a shine, and its shadow on what is underneath. */
function top(b, w, wood, seed, thick = 9) {
  b(INK, 0, 0, w, thick);
  board(b, 1, 1, w - 2, thick - 2, { ...wood, mid: wood.top, lit: wood.shine, dark: wood.lit }, seed);
  b(wood.shine, 1, 1, w - 2, 1);
  b(wood.dark, 1, thick - 2, w - 2, 1);
}

export function drawDesk(ctx, p, x, y) {
  const pic = piece(`desk${p.w}x${p.h}:${Math.round(p.x) % 7}`, p.w + 8, p.h, (b) => {
    const s = p.x;
    b(INK, 4, 8, p.w, p.h - 8);
    board(b, 6, 9, p.w - 4, p.h - 11, OAK, s);
    b(OAK.deep, 6, 9, p.w - 4, 3);
    const n = Math.max(1, Math.floor(p.w / 60));
    for (let i = 0; i < n; i++) {
      const w = (p.w - 12) / n - 6;
      const dx = 12 + i * (w + 6);
      for (const [dy, dh] of [[13, 12], [28, p.h - 34]]) {
        if (dh < 6) continue;
        b(INK, dx - 1, dy - 1, w + 2, dh + 2);
        board(b, dx, dy, w, dh, { ...OAK, mid: "#a4602f", lit: "#c27a40" }, s + i * 9 + dy);
        bevel(b, dx, dy, w, dh, OAK.top, OAK.deep);
        // Brass, worn bright in the middle where everybody pulls it.
        b(INK, dx + w / 2 - 7, dy + 4, 14, 4);
        b("#b98a3a", dx + w / 2 - 6, dy + 5, 12, 2);
        b("#ffe39a", dx + w / 2 - 2, dy + 5, 4, 1);
        if (dh > 16) { b(INK, dx + w - 8, dy + 5, 3, 4); b("#d8ae58", dx + w - 7, dy + 6, 1, 2); }
      }
      if (i === n - 1 && hash(s) > 0.3) { b("#fbf3df", dx + 8, 10, 14, 3); b("#cfc6b0", dx + 8, 12, 14, 1); } // a page, shut in the drawer
    }
    for (const fx of [6, p.w - 6]) { b(INK, fx - 1, p.h - 5, 10, 5); b(OAK.dark, fx, p.h - 5, 8, 4); }
    top(b, p.w + 8, OAK, s + 40);
  });
  ctx.drawImage(pic, Math.round(x) - 4, Math.round(y));
}

export function drawTable(ctx, p, x, y, level) {
  const h = (level.ground ?? 304) - p.y;
  const pic = piece(`table${p.w}x${h}`, p.w, h, (b) => {
    const legs = p.w > 200 ? [16, p.w / 2 - 6, p.w - 28] : [10, p.w - 22];
    // A rail between the legs, set back in the shade.
    b(INK, legs[0] + 4, 12, legs.at(-1) - legs[0] + 4, 9);
    board(b, legs[0] + 5, 13, legs.at(-1) - legs[0] + 2, 7, { ...OAK, mid: OAK.dark, lit: OAK.mid, dark: OAK.deep }, p.w);
    for (const lx of legs) {
      // Turned legs: square at the top, a ring, a long taper, a foot.
      b(INK, lx - 1, 12, 14, 11);
      b(OAK.mid, lx, 13, 12, 9); b(OAK.top, lx + 1, 13, 2, 9); b(OAK.deep, lx + 10, 13, 2, 9);
      for (let r = 23; r < h; r++) {
        const u = (r - 23) / Math.max(1, h - 23);
        const ring = r === 26 || r === 27 || r > h - 5;
        const w = ring ? 12 : 9 - u * 3;
        const at = lx + 6 - w / 2;
        b(INK, at - 1, r, w + 2, 1);
        b(ring ? OAK.lit : OAK.mid, at, r, w, 1);
        b(OAK.top, at + 1, r, 1, 1);
        b(OAK.deep, at + w - 2, r, 2, 1);
      }
    }
    top(b, p.w, OAK, p.w + 5, 13);
    b("rgba(20, 12, 20, 0.35)", 2, 11, p.w - 4, 1);
  });
  ctx.drawImage(pic, Math.round(x), Math.round(y));
}

const LABELS = ["#c8563f", "#d8a13e", "#4f8f8a", "#6f6aa8"];
export function drawCabinet(ctx, p, x, y) {
  const pic = piece(`cabinet${p.w}x${p.h}:${Math.round(p.x) % 5}`, p.w, p.h, (b) => {
    b(INK, 0, 0, p.w, p.h);
    b("#77888f", 2, 2, p.w - 4, p.h - 4);
    for (let i = 0; i < p.h; i += 7) b(i % 14 ? "#7d8f96" : "#718289", 2, 2 + i, p.w - 4, 3);
    const cols = Math.max(1, Math.round(p.w / 48));
    const w = p.w / cols;
    for (let c = 0; c < cols; c++) for (let dy = 9, n = 0; dy < p.h - 24; dy += 30, n++) {
      const dx = c * w + 4;
      const r = hash(p.x + c * 13 + dy);
      const ajar = r > 0.8 ? 1 : 0;
      b(INK, dx - 1, dy - 1, w - 6, 28);
      b("#94a5ab", dx, dy, w - 8, 26);
      b("#a4b4ba", dx, dy, w - 8, 12);
      bevel(b, dx, dy, w - 8, 26, "#cfdadd", "#55666d");
      if (ajar) { b("#fbf3df", dx + 6, dy - 3, 9, 4); b("#e9c46a", dx + 17, dy - 4, 8, 5); b("#d9cdb2", dx + 27, dy - 3, 7, 4); }
      b("#4a5960", dx + w / 2 - 13, dy + 5, 18, 8);
      b("#fbf3df", dx + w / 2 - 12, dy + 6, 16, 6);
      b(LABELS[Math.floor(r * 4)], dx + w / 2 - 12, dy + 6, 3, 6);
      b("#8b867b", dx + w / 2 - 7, dy + 8, 9, 1);
      b(INK, dx + w / 2 - 11, dy + 16, 14, 5);
      b("#dfe8ea", dx + w / 2 - 10, dy + 17, 12, 2);
      b("#62737a", dx + w / 2 - 10, dy + 19, 12, 1);
    }
    b(INK, 0, 0, p.w, 6);
    b("#c3d0d3", 1, 1, p.w - 2, 4);
    b("#eef4f4", 1, 1, p.w - 2, 1);
    b("#5c6c73", 1, 4, p.w - 2, 1);
    b("#39464c", 2, p.h - 5, p.w - 4, 3);
  });
  ctx.drawImage(pic, Math.round(x), Math.round(y));
}

export function drawCounter(ctx, p, x, y, level) {
  const h = (level.ground ?? 304) - p.y;
  const pic = piece(`counter${p.w}x${h}`, p.w + 6, h, (b) => {
    b(INK, 3, 9, p.w, h - 9);
    b("#3f6f72", 5, 9, p.w - 4, h - 11);
    b("#29494d", 5, 9, p.w - 4, 4);
    for (let i = 8; i < p.w - 30; i += 52) {
      b("#23464a", 3 + i, 15, 44, h - 22);
      b("#4f8284", 5 + i, 17, 40, h - 26);
      bevel(b, 5 + i, 17, 40, h - 26, "#79aaa8", "#2f5b5e");
      b("#5d9190", 11 + i, 22, 28, Math.max(2, h - 36));
      bevel(b, 11 + i, 22, 28, Math.max(2, h - 36), "#2f5b5e", "#79aaa8");
      b(INK, 38 + i, 28, 4, 5); b("#e6c878", 39 + i, 29, 2, 3);
    }
    b("#1d3639", 5, h - 6, p.w - 4, 4);
    // Speckled stone, with the light along its front edge.
    b(INK, 0, 0, p.w + 6, 9);
    b("#d6dcd6", 1, 1, p.w + 4, 7);
    for (let i = 0; i < p.w / 3; i++) b(hash(i * 7 + p.w) > 0.5 ? "#b9c2bd" : "#f4f7f2", 2 + hash(i * 3 + 1) * p.w, 2 + hash(i * 5 + 2) * 4, 2, 1);
    b("#ffffff", 1, 1, p.w + 4, 1);
    b("#8d9996", 1, 7, p.w + 4, 1);
  });
  ctx.drawImage(pic, Math.round(x) - 3, Math.round(y));
}

export function drawPost(ctx, p, x, y) {
  const pic = piece(`post${p.w}x${p.h}:${Math.round(p.x) % 5}`, p.w, p.h, (b) => {
    b(INK, 0, 0, p.w, p.h);
    if (p.h > p.w) {
      // Upright: the grain runs up it, the edges are worn, and somebody bolted it on.
      for (let c = 1; c < p.w - 1; c++) {
        const u = c / p.w;
        b(u < 0.2 ? PINE.lit : u > 0.8 ? PINE.dark : hash(c * 3 + p.x) > 0.7 ? PINE.dark : PINE.mid, c, 1, 1, p.h - 2);
      }
      for (let r = 6; r < p.h - 8; r += 9 + hash(r + p.x) * 12) b(PINE.deep, 3 + hash(r * 3) * (p.w - 8), r, 1, 5 + hash(r) * 6);
      for (const r of [9, p.h - 14]) if (r > 6 && r < p.h - 5) { b(INK, p.w / 2 - 3, r, 6, 6); b("#8f9aa0", p.w / 2 - 2, r + 1, 4, 4); b("#dfe6e8", p.w / 2 - 2, r + 1, 2, 1); }
    } else board(b, 1, 1, p.w - 2, p.h - 2, PINE, p.x);
    b(PINE.top, 1, 1, p.w - 2, 3);
    b(PINE.shine, 1, 1, p.w - 2, 1);
    b(PINE.deep, 1, p.h - 3, p.w - 2, 2);
  });
  ctx.drawImage(pic, Math.round(x), Math.round(y));
}

export function drawBench(ctx, p, x, y) {
  const h = p.floorY - p.y;
  const pic = piece(`bench${p.w}x${h}`, p.w, h, (b) => {
    for (const lx of [5, p.w - 11]) {
      b(INK, lx - 1, 6, 8, h - 6);
      b("#3f5a4c", lx, 6, 6, h - 7);
      b("#6f9480", lx, 6, 1, h - 7);
      b("#263a30", lx + 5, 6, 1, h - 7);
      b(INK, lx - 3, h - 4, 12, 4); b("#4c6b5a", lx - 2, h - 3, 10, 2); // iron feet
    }
    b(INK, 2, 18, p.w - 4, 8);
    board(b, 3, 19, p.w - 6, 6, OAK, p.w);
    b(OAK.top, 3, 19, p.w - 6, 1);
    top(b, p.w, OAK, p.w + 3, 8);
    for (const nx of [8, p.w - 9]) b(INK, nx, 3, 1, 1);
  });
  ctx.drawImage(pic, Math.round(x), Math.round(y));
}

export function drawCrate(ctx, p, x, y) {
  const pic = piece(`crate${p.w}x${p.h}:${Math.round(p.x) % 3}`, p.w, p.h, (b, g) => {
    b(INK, 0, 0, p.w, p.h);
    for (let r = 2, i = 0; r < p.h - 2; r += 11, i++) {
      board(b, 2, r, p.w - 4, Math.min(10, p.h - 2 - r), PINE, p.x + i * 7);
      b(PINE.deep, 2, r + 10, p.w - 4, 1);
      b(PINE.top, 2, r, p.w - 4, 1);
    }
    g.save();
    g.beginPath(); g.rect(7, 7, p.w - 14, p.h - 14); g.clip();
    for (const [w, color] of [[9, INK], [7, PINE.lit]]) {
      g.strokeStyle = color; g.lineWidth = w; g.beginPath(); g.moveTo(3, p.h - 3); g.lineTo(p.w - 3, 3); g.stroke();
    }
    g.restore();
    for (const [fx, fy, fw, fh] of [[0, 0, 8, p.h], [p.w - 8, 0, 8, p.h], [0, 0, p.w, 8], [0, p.h - 8, p.w, 8]]) {
      b(INK, fx, fy, fw, fh);
      board(b, fx + 1, fy + 1, fw - 2, fh - 2, { ...PINE, mid: PINE.lit, lit: PINE.top }, fx + fy + fw);
    }
    b(PINE.shine, 1, 1, p.w - 2, 1);
    for (const nx of [3, p.w - 5]) for (const ny of [4, p.h - 5]) { b(INK, nx, ny, 2, 2); b("#c9d2d4", nx, ny, 1, 1); }
  });
  ctx.drawImage(pic, Math.round(x), Math.round(y));
}
