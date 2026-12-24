/**
 * The long pier. Everybody he met comes down it behind him, because he is going somewhere and that
 * has always been good enough. At the end of it is the sea, and then the whale.
 */
import { CREW, drawCrew } from "./crew.js";
import { drawCast } from "./cast.js";
import { contactShadow } from "./companions.js";
import { drawPierExtras, drawPierFans, stepMeeting } from "./extras.js";
import { drawSheet, loopCell, picture } from "./sheets.js";
import { WHALE } from "./showstoppers.js";
import { named } from "./lettering.js";

export const PIER = { from: 4640, to: 7840, join: 4760 };
/** In the order they come. `id` is somebody who was standing about in the town until now. */
const BEHIND = [
  { id: "bay_trestle_owl", street: 3 }, { street: 0, id: "bay_celebrity" }, { crowd: "a", row: 5 }, { crew: 0, id: "bay_employee" }, { crew: 1 }, { street: 4, id: "bay_river_otter" }, { crowd: "b", row: 5 },
  { crew: 2 }, { street: 2, id: "bay_duncan_tee" }, { crew: 3 }, { street: 1, id: "bay_trees_syrup" }, { goose: true }, { crowd: "a", row: 3 }, { crowd: "b", row: 1 }, { crowd: "a", row: 4 }, { crowd: "b", row: 0 }, { crowd: "a", row: 2 }, { goose: true }, { crowd: "b", row: 3 },
];
const GAP = 33;
/** [sheet, pictures, where, how big] */
const SWIMMERS = [["ss_sea_giants", [0], 5100, 0.6], ["ss_sea_giants", [2], 5560, 0.6], ["ss_sea_giants", [4], 5960, 0.7], ["ss_sea_giants", [6], 6280, 0.6], ["ss_whale_swimming", [0], 6500, 1]];
const BAND = [6420, 6476, 6540, 6600];
const DANCERS = [[6680, 0, 12], [6740, 12, 12], [6800, 24, 8], [6860, 36, 10]];
const THINGS = [["ss_pier_kit", 17, 4800], ["ss_pier_kit", 15, 5330], ["ss_pier_kit", 16, 5420], ["ss_pier_kit", 13, 5900], ["ss_pier_kit", 15, 6960], ["ss_pier_kit", 18, 6510], ["ss_pier_kit", 18, 6770], ["ss_pier_kit", 16, 5010]];
/** Who is already out there, and what they have to say about it. Nobody has anything against him. */
export const WAITING = [
  { id: "otter", x: 5120, who: "bay", speaker: "The Otter", line: "\"No hard feelings. I'm on holiday. This is what I wear on holiday.\"" },
  { id: "squirrel", x: 5640, who: "bay", speaker: "The Squirrel", line: "\"I've washed. Twice. Don't touch the towel.\"" },
  { id: "owl", x: 6120, who: "owl_npc", speaker: "The Owl", line: "\"There. Back where it belongs. ...So where ARE you going?\" (Smudge looks at the sea.)" },
];

export const whaleOf = (level) => level.shows?.find((s) => s.kind === "whale");
export const joined = (state, id) => Boolean(state.procession?.some((q) => q.id === id));

export function stepPier(state, dt, say) {
  const { level, player } = state;
  if (level.key !== "bay") return;
  stepMeeting(state, dt);
  const mid = player.x + player.w / 2;
  if (!state.procession) {
    if (mid < PIER.join) return;
    // Those from the town set out from just behind the edge of the picture.
    const back = Math.max(PIER.from - 90, state.camera.x - 40);
    state.procession = BEHIND.map((b, i) => ({ ...b, x: b.id === "bay_trestle_owl" && back < 4600 ? 4560 : back - i * GAP, v: 0, face: 1, seed: i * 1.37 }));
  }
  const whale = whaleOf(level);
  const stop = whale?.t !== undefined ? whale.at - 46 : Infinity; // they give it room
  state.procession.forEach((q, i) => {
    const want = Math.min(mid - 62 - i * GAP, stop - i * GAP);
    const d = want - q.x;
    // Nobody hurries until he does, and nobody is ever left behind.
    const top = d > 160 ? 330 : 150 + (i % 4) * 14;
    const v = Math.abs(d) < 6 ? 0 : Math.max(-60, Math.min(top, d * 2.4));
    q.v += (v - q.v) * Math.min(1, dt * 7);
    q.x += q.v * dt;
    if (Math.abs(q.v) > 12) q.face = q.v > 0 ? 1 : -1;
    else if (Math.abs(d) < 8) q.face = 1;
  });
  for (const w of WAITING) if (!state.waved?.includes(w.id) && Math.abs(mid - w.x) < 70) {
    (state.waved ||= []).push(w.id);
    say({ who: w.who, speaker: w.speaker, line: w.line });
    state.companionCueTimer = 5;
  }
}

/** Still, amazed, or soaked and delighted. */
function mood(state, seed) {
  const t = whaleOf(state.level)?.t;
  if (t === undefined) return "";
  if (t < WHALE.up) return t > 0.7 ? "aww" : "";
  if (t < WHALE.down + 1.2) return "gasp";
  return Math.sin(t * 2.2 + seed * 3) > -0.2 ? "cheer" : "aww";
}

function person(ctx, state, q, x, y, t) {
  const going = Math.abs(q.v) > 14;
  const how = going ? "" : mood(state, q.seed);
  const up = how === "cheer" ? Math.abs(Math.sin(t * 7 + q.seed * 2)) * 9 : how === "gasp" && Math.sin(t * 16 + q.seed) > 0.4 ? 2 : 0;
  const o = { flip: q.face < 0 };
  const step = t * (5 + Math.abs(q.v) * 0.022) + q.seed;
  if (!q.goose || !up) contactShadow(ctx, x, y, 24);
  if (q.crew !== undefined) {
    drawCrew(ctx, { id: CREW[q.crew], x, y, face: q.face, pose: going ? (Math.abs(q.v) > 190 ? "run" : "walk") : how === "cheer" ? "cheer" : how === "gasp" ? "gasp" : how === "aww" ? "lookup" : "stand" }, t + q.seed);
  } else if (q.goose) drawSheet(ctx, "ss_mw_goose", up ? loopCell(16, 8, 10, step) : going ? loopCell(0, 8, 9, step) : 0, x, y - up, o);
  else if (q.street !== undefined) drawSheet(ctx, "ss_street_people", q.street * 6 + (going ? loopCell(0, 3, 1.3, step) : how === "aww" ? 5 : how ? 4 : 3), x, y - up, o);
  else drawSheet(ctx, `ss_mw_crowd_${q.crowd}`, q.row * 4 + (going ? loopCell(0, 4, 1.3, step) : 1), x, y - up, o);
}

/** Lamps, the ones who were out here first, and then everybody else. */
export function drawPier(ctx, state, cam, t, vw, art) {
  const { level } = state;
  if (level.key !== "bay" || cam.x + vw < PIER.from - 80) return;
  const y = level.ground - cam.y + 1;
  const see = (x, m = 90) => x - cam.x > -m && x - cam.x < vw + m;
  // The legs of it, all the way out.
  if (art.spark_cedar_bark) for (let x = PIER.from + 30; x < PIER.to; x += 116) if (see(x)) {
    const sx = Math.round(x - cam.x);
    ctx.drawImage(art.spark_cedar_bark, 20, 0, 16, 60, sx, y + 11, 16, 60);
    ctx.fillStyle = "#1c1626";
    ctx.fillRect(sx - 1, y + 11, 1, 60);
    ctx.fillRect(sx + 16, y + 11, 1, 60);
  }
  const how = mood(state, 1);
  const hop = how === "cheer" ? Math.abs(Math.sin(t * 6)) * 8 : 0;
  if (see(5120)) {
    contactShadow(ctx, 5120 - cam.x, y, 40);
    drawSheet(ctx, "ss_otter_after", how === "cheer" ? loopCell(14, 2, 4, t) : state.waved?.includes("otter") ? 4 : 1, 5120 - cam.x, y - hop, {});
  }
  if (see(5640)) {
    contactShadow(ctx, 5640 - cam.x, y, 40);
    drawSheet(ctx, "ss_squirrel_after", how === "cheer" ? loopCell(14, 2, 4, t) : state.waved?.includes("squirrel") ? 5 : 0, 5640 - cam.x, y - hop, {});
  }
  if (see(6120, 130)) {
    contactShadow(ctx, 6120 - cam.x, y, 50);
    drawSheet(ctx, "ss_owl_story", state.waved?.includes("owl") ? 14 + Math.floor(t * 1.4) % 3 : 18 + Math.floor(t * 1.2) % 3, 6120 - cam.x, y, { flip: state.player.x < 6120 });
  }
  for (const [id, cell, x] of THINGS) if (see(x)) drawSheet(ctx, id, cell, x - cam.x, y, {});
  drawPierExtras(ctx, state, cam, y, t, vw, how === "cheer");
  // The band has been out here all night. Dancing is not optional.
  BAND.forEach((x, i) => see(x) && drawSheet(ctx, "ss_band", i * 4 + loopCell(0, 4, 4.45, t + i * 0.1), x - cam.x, y, {}));
  DANCERS.forEach(([x, from, n], i) => see(x) && (contactShadow(ctx, x - cam.x, y, 24), drawSheet(ctx, "ss_dancers", loopCell(from, n, 4.45, t + i * 0.3), x - cam.x, y, {})));
  // And a few who came out early for the view.
  const w = whaleOf(level)?.t;
  for (let i = 0; i < 6; i++) {
    const x = 7466 + i * 42;
    if (!see(x)) continue;
    contactShadow(ctx, x - cam.x, y, 24);
    const glad = Math.floor(t * 4 + i * 1.7) % 2;
    drawSheet(ctx, "ss_pier_crowd", i * 8 + (w === undefined ? (t + i * 1.3) % 6 > 5 ? 1 : 0 : w < WHALE.up ? 2 : w < WHALE.down ? 4 : [3, 4, 5, 4][(Math.floor(t * 3) + i) % 4]), x - cam.x, y - (w > WHALE.down + 1 ? glad * 5 : 0), {});
  }
  for (const q of [...(state.procession || [])].reverse()) if (see(q.x)) person(ctx, state, q, Math.round(q.x - cam.x), y, t);
  drawPierFans(ctx, state, cam, y, t, vw);
}

/** The sea out there, with the mountains on the far side of it. How much of it shows is how far out he is. */
export function drawOpenWater(ctx, state, cam, vw, vh) {
  const img = picture("ss_pier_far") || picture("ss_view_7");
  if (state.level.key !== "bay" || !img) return 0;
  const out = Math.max(0, Math.min(1, (cam.x + vw * 0.5 - PIER.from + 120) / 420));
  if (out <= 0) return 0;
  const ground = state.level.ground - cam.y;
  const cut = img.width > 1000 ? img.height : 236;
  const k = Math.max((ground + 14) / cut, (vw + 170) / img.width);
  const u = Math.max(0, Math.min(1, (cam.x - PIER.from + 400) / (PIER.to - PIER.from - vw + 400)));
  ctx.save();
  ctx.globalAlpha = out * out * (3 - 2 * out);
  ctx.drawImage(img, 0, 0, img.width, cut, Math.round(-(img.width * k - vw) * u), Math.round(ground + 14 - cut * k), Math.round(img.width * k), Math.round(cut * k) + 1);
  ctx.restore();
  // Out there already, all the way along, for anybody who looks.
  const line = ground - 26;
  SWIMMERS.forEach(([sheet, cells, x, k], i) => {
    const sx = x - PIER.from - (cam.x - PIER.from) * 0.7;
    if (sx < -160 || sx > vw + 160) return;
    const t = state.elapsed + i * 4;
    const up = sheet === "ss_whale_swimming" ? 0 : cells[0] === 2 ? 1 : Math.max(0, Math.sin(t * 0.5) * 1.6 - 0.2);
    if (sheet === "ss_whale_swimming") return void (whaleOf(state.level)?.t === undefined && drawSheet(ctx, sheet, loopCell(0, 4, 2, t), sx + t * 6 % 90, ground + 74, { alpha: out * 0.7, air: true }));
    if (up <= 0) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, vw, line);
    ctx.clip();
    drawSheet(ctx, sheet, loopCell(cells[0], 2, 1.5, t), sx, line + (1 - Math.min(1, up)) * 90 * k, { scale: k, alpha: out, air: true });
    ctx.restore();
  });
  return out;
}

/** They had been saving them for the morning. This will do. */
export function drawFireworks(ctx, state, cam, vw) {
  const w = whaleOf(state.level)?.t;
  if (w === undefined || w < WHALE.down + 2.2 || w > WHALE.end + 14 || state.settings?.reducedMotion) return;
  const t = w - WHALE.down - 2.2;
  for (let i = 0; i < 26; i++) {
    const u = t - i * 0.62; // one at a time, and none of them near the last
    if (u < 0 || u > 1.5) continue;
    drawSheet(ctx, "ss_fireworks", (i % 4) * 6 + Math.min(5, Math.floor(u * 4)), 70 + ((i * 197) % (vw - 140)), 118 + ((i * 53) % 50) + u * 10, { scale: 1.4, alpha: Math.min(1, (1.5 - u) * 2), air: true });
  }
}

/** Timbit and the Fairy keep him company, one on each side, and only he can see the one. */
export function drawCompany(ctx, state, cam, t) {
  if (!state.procession) return;
  const { player: p } = state;
  const x = p.x + p.w / 2 - cam.x;
  const y = p.y + p.h - cam.y;
  const w = (state.company ??= { x });
  // Over beside the doughnuts, once there are doughnuts.
  const box = 7718 - cam.x;
  w.x += ((box - x < 170 ? box : x - 54) - w.x) * 0.06;
  drawCast(ctx, "timbit", "idle", t, w.x, y - 62 + Math.sin(t * 2.6) * 5, { alpha: 0.92 });
}

/** What all of this has been about. It comes up once she is down, and it stays. */
export const LOVE = { words: "We love you Smudge", at: WHALE.down + 1.8 };
export function drawLove(ctx, state, vw) {
  if (state.level.key !== "bay" || state.photo) return;
  const t = whaleOf(state.level)?.t;
  if (t === undefined || t < LOVE.at) return;
  const since = t - LOVE.at;
  const calm = state.settings?.reducedMotion;
  const y = Math.round(vw * 0.17);
  const size = 36;
  const gap = 1;
  ctx.save();
  ctx.font = named(size);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  const wide = [...LOVE.words].reduce((w, c) => w + ctx.measureText(c).width + gap, 0);
  let x = Math.round((vw - wide) / 2);
  [...LOVE.words].forEach((c, i) => {
    // A letter at a time, each with its own small hop, and then the whole line keeps breathing.
    const u = calm ? 1 : Math.max(0, Math.min(1, (since - i * 0.07) / 0.3));
    if (u > 0) {
      const up = calm ? 0 : Math.round((1 - u) * 26 - Math.sin(u * Math.PI) * 10 + Math.sin(t * 2.6 + i * 0.5) * 2);
      ctx.globalAlpha = u;
      ctx.fillStyle = "#1c1626";
      for (const [ox, oy] of [[-3, 0], [3, 0], [0, -3], [0, 3], [2, 4], [-2, 4]]) ctx.fillText(c, x + ox, y + up + oy);
      ctx.fillStyle = ["#fff3cf", "#ffd447", "#ffb0d4"][i % 3];
      ctx.fillText(c, x, y + up);
    }
    x += Math.round(ctx.measureText(c).width) + gap;
  });
  ctx.restore();
}
