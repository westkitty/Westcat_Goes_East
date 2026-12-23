/** The people of Cowichan Bay, drawn at the same pixel size and with the same dark edge as the cast. */
const INK = "#1c1626";
const FOLK = {
  bay_celebrity: { skin: ["#e9b48e", "#c98a66"], hair: ["#c9ccd2", "#8f95a0"], coat: ["#e3b23c", "#b57f22"], legs: ["#47566e", "#303c50"], style: "bun", hold: "cup" },
  bay_duncan_tee: { skin: ["#8a563a", "#683c28"], hair: ["#2c2024", "#171116"], coat: ["#f27aa8", "#c44c80"], legs: ["#3d5a86", "#2a4066"], style: "curls", hold: null },
  bay_river_otter: { skin: ["#f0c29a", "#cf946c"], hair: ["#a4572b", "#74391a"], coat: ["#e25b3a", "#ab3a22"], legs: ["#2c6b72", "#1c4a52"], style: "beard", hold: "paddle" },
  bay_trees_syrup: { skin: ["#d79a6b", "#ae7148"], hair: ["#3a2a24", "#211613"], coat: ["#f3ead6", "#cbbd9f"], legs: ["#5d4532", "#402e21"], style: "cap", hold: "jug" },
  bay_trestle_owl: { skin: ["#6f4630", "#523020"], hair: ["#1e1a1c", "#100d0f"], coat: ["#4c8a5a", "#2f6040"], legs: ["#8a7753", "#665638"], style: "toque", hold: "pack" },
};
const baked = {};

/** `face`: "" as they are, "gasp" when he lands beside them, "aww" when he sits with them. */
function paint(spec, face = "") {
  const c = document.createElement("canvas");
  c.width = 48;
  c.height = 60;
  const g = c.getContext("2d");
  const r = (color, x, y, w, h) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  const { skin, hair, coat, legs, style, hold } = spec;
  if (hold === "pack") { r("#b5562f", 10, 22, 8, 17); r("#8a3c20", 10, 32, 8, 7); }
  if (hold === "paddle") { r("#c99b62", 36, 8, 2, 48); r("#e8e2d2", 34, 2, 6, 11); r("#b9b09a", 37, 2, 3, 11); }
  // Legs and boots
  r(legs[0], 17, 40, 6, 14); r(legs[1], 21, 40, 2, 14); r(legs[0], 25, 40, 6, 14); r(legs[1], 29, 40, 2, 14); r(legs[1], 17, 40, 14, 2);
  r("#4a3226", 16, 54, 8, 4); r("#6c4b38", 16, 54, 8, 1); r("#4a3226", 25, 54, 8, 4); r("#6c4b38", 25, 54, 8, 1);
  // Coat, with the light from the left
  r(coat[0], 15, 21, 18, 20); r(coat[1], 28, 22, 5, 19); r(coat[1], 15, 38, 18, 3); r(coat[1], 23, 24, 1, 14);
  r(coat[0], 12, 23, 4, 13); r(coat[1], 12, 33, 4, 3); r(skin[0], 12, 36, 4, 4);
  // The arm that does something
  r(coat[1], 32, 23, 4, 8); r(coat[0], 33, 28, 5, 4); r(skin[0], 37, 27, 4, 4);
  if (hold === "cup") { r("#fbf6e9", 39, 22, 6, 7); r("#c4553d", 39, 24, 6, 2); }
  if (hold === "jug") { r("#a9561a", 38, 18, 7, 11); r("#e08a2e", 39, 20, 2, 7); r("#5e3219", 40, 15, 3, 3); r("#fbf6e9", 40, 22, 4, 4); }
  if (style === "cap") { r("#c4553d", 17, 27, 14, 14); r("#8d3626", 28, 27, 3, 14); }
  // Head
  r(skin[1], 21, 18, 7, 4); r(skin[0], 17, 7, 15, 12); r(skin[1], 17, 16, 15, 3); r(skin[0], 32, 12, 2, 3);
  r(INK, 24, 11, 2, 3); r(INK, 29, 11, 2, 3); r("#fbf6e9", 24, 11, 1, 1); r(skin[1], 26, 16, 5, 1);
  if (face === "gasp") {
    r("#fbf6e9", 23, 9, 4, 6); r("#fbf6e9", 28, 9, 4, 6); r(INK, 25, 11, 2, 2); r(INK, 30, 11, 2, 2); r(INK, 26, 16, 4, 3);
  } else if (face === "aww") {
    r(skin[0], 24, 11, 7, 3); r(INK, 23, 12, 1, 1); r(INK, 24, 11, 2, 1); r(INK, 26, 12, 1, 1); r(INK, 28, 12, 1, 1); r(INK, 29, 11, 2, 1); r(INK, 31, 12, 1, 1);
    r("#e8808a", 22, 14, 2, 2); r("#e8808a", 31, 14, 2, 2); r(INK, 25, 16, 6, 1); r(INK, 26, 17, 4, 1);
  }
  r(hair[0], 16, 3, 16, 6); r(hair[1], 16, 7, 4, 8);
  if (style === "bun") { r(hair[0], 12, 2, 7, 7); r(hair[1], 12, 7, 7, 2); r("#51608a", 23, 10, 4, 1); r("#51608a", 28, 10, 4, 1); r("#51608a", 23, 14, 9, 1); }
  if (style === "curls") { for (const [x, y] of [[13, 4], [14, 9], [15, 14], [18, 0], [24, 0], [29, 2]]) { r(hair[0], x, y, 6, 6); r("#4a383c", x + 1, y + 1, 2, 2); } }
  if (style === "beard") { r(hair[0], 20, 14, 12, 7); r(hair[1], 20, 19, 12, 2); r(skin[1], 26, 16, 4, 1); r("#2c6b72", 15, 1, 18, 4); r("#2c6b72", 30, 4, 7, 2); }
  if (style === "cap") { r("#fbf6e9", 16, 0, 17, 6); r("#cbbd9f", 16, 5, 21, 2); }
  if (style === "toque") { r("#d8572a", 16, 1, 17, 6); r("#fbf6e9", 16, 5, 17, 2); r("#fbf6e9", 22, -2, 5, 4); }
  const out = document.createElement("canvas");
  out.width = 50;
  out.height = 62;
  const o = out.getContext("2d");
  const edge = document.createElement("canvas");
  edge.width = 48;
  edge.height = 60;
  const e = edge.getContext("2d");
  e.drawImage(c, 0, 0);
  e.globalCompositeOperation = "source-in";
  e.fillStyle = INK;
  e.fillRect(0, 0, 48, 60);
  for (const [x, y] of [[0, 1], [2, 1], [1, 0], [1, 2]]) o.drawImage(edge, x, y);
  o.drawImage(c, 1, 1);
  return out;
}

export function drawTownsperson(ctx, id, x, feetY, t, faceLeft, face = "") {
  const spec = FOLK[id];
  if (!spec) return;
  const img = (baked[id + face] ??= paint(spec, face));
  const breath = Math.sin(t * 2.4 + x * 0.01) > 0.3 ? 1 : 0;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(feetY));
  if (face === "gasp" && Math.sin(t * 16) > 0.4) ctx.translate(0, -2);
  ctx.fillStyle = "rgba(8, 12, 24, 0.35)";
  ctx.fillRect(-12, -2, 26, 3);
  if (faceLeft) ctx.scale(-1, 1);
  // The top half rises a pixel as they breathe; the boots stay put.
  ctx.drawImage(img, 0, 0, 50, 42, -25, -60 - breath, 50, 42 + breath);
  ctx.drawImage(img, 0, 42, 50, 20, -25, -18, 50, 20);
  ctx.restore();
}
