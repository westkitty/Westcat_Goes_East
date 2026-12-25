/**
 * Who else is about, and what is out of the window. Everybody here stands on real ground, minds their
 * own business, looks round when he lands beside them, and is never in the way. Looks only.
 */
import { EXTRAS } from "./extras.js";
import { YARN } from "./yarn.js";
import { isPlatformSolid } from "../engine/physics.js";
import { contactShadow } from "./companions.js";
import { box } from "./pieces.js";
import { drawSheet, loopCell, picture } from "./sheets.js";

/** sheet, [what it mostly does], [what it does when he makes a noise], pictures a second, shadow */
const WHO = {
  dog: ["ss_pets", [0, 1, 0, 0, 2, 0], [2, 3], 1.6, 40], greycat: ["ss_pets", [6, 7, 6, 8], [10], 0.8, 34], pigeon: ["ss_pets", [12, 13, 12, 14], [15, 16], 2, 24], parrot: ["ss_pets", [18, 19, 18, 20], [21, 22], 1.4, 30],
  cafebird: ["ss_pets", [18, 19, 18, 20], [21, 22], 1.4, 0, 1.6, 92],
  bookseller: ["ss_shopkeepers", [0, 0, 1, 5], [2, 3], 0.9, 26], fishmonger: ["ss_shopkeepers", [6, 6, 7, 11], [8, 9], 0.9, 26], barista: ["ss_shopkeepers", [12, 13, 12, 17], [14, 15], 0.9, 26], skipper: ["ss_shopkeepers", [18, 18, 19, 23], [20, 21], 0.9, 26],
  elk: ["ss_forest_animals", [0, 0, 1, 2, 2, 0], [1], 0.6, 54], deer: ["ss_forest_animals", [6, 8, 8, 6, 7], [7], 0.7, 40], bear: ["ss_forest_animals", [12, 13, 14, 14], [13], 0.5, 58], raccoon: ["ss_forest_animals", [18, 19, 18, 20], [21, 22], 1.4, 46], marmot: ["ss_forest_animals", [24, 25, 24, 26], [27], 1.2, 40],
  seal: ["ss_shore_animals", [0, 0, 1, 3], [2, 4], 0.8, 34], duck: ["ss_shore_animals", [12, 13, 12, 15], [14, 16], 1.5, 24], pelican: ["ss_shore_animals", [18, 19, 18, 20], [21, 22], 0.9, 20],
  beetle: ["ss_small_animals", [0, 1, 2, 3], [7], 4, 14], frog: ["ss_small_animals", [8, 8, 9, 8], [12, 13], 1.6, 14], crab: ["ss_small_animals", [16, 17, 18, 19], [20], 3, 16], slug: ["ss_small_animals", [24, 25, 26, 27], [28], 1.2, 16], mouse: ["ss_small_animals", [33, 34, 33, 35], [36, 37], 2.4, 12], snail: ["ss_small_animals", [40, 41, 42, 43], [47], 1, 14],
  crow: ["ss_crow", [0, 1, 0, 6, 0, 2], [3, 4], 1.4, 28], gull: ["ss_gull", [0, 1, 0, 2], [3, 4], 1.2, 28], heron: ["ss_heron", [0, 0, 1, 3], [5], 0.7, 20],
  copier: ["ss_machinery", [0], [1, 0], 6, 0], valve: ["ss_machinery", [10], [11, 10], 6, 0], handcar: ["ss_machinery", [12], [13, 12], 3, 0],
  picnic: ["ss_party", [18], [18], 1, 0], deckchair: ["ss_party", [19], [19], 1, 0], grill: ["ss_party", [10], [10], 1, 0], table: ["ss_party", [1], [1], 1, 0], guitar: ["ss_party", [15], [15], 1, 0], presents: ["ss_party", [45], [45], 1, 0], balloons: ["ss_party", [9], [9], 1, 0],
  yellowcoat: ["ss_raincoats", [0, 0, 1, 0], [4, 5], 1, 20], redcoat: ["ss_raincoats", [6, 6, 7, 6], [10, 11], 1, 20], greencoat: ["ss_raincoats", [12, 12, 13, 12], [16, 17], 1, 20],
};
/** [room, how far along it, who, facing left] */
const HERE = {
  office2: [["The tidy person", 300, "copier"], ["Break room", 420, "mouse"]], office3: [["The door", 260, "mouse", true]],
  duncan1: [["The station", 330, "pigeon"], ["The station", 372, "pigeon", true], ["Station Street", 260, "dog"], ["The bookshop", 300, "bookseller"], ["The bookshop", 420, "greycat"]],
  duncan2: [["Everybody's crossing", 260, "pigeon"], ["Through the café", 300, "barista"], ["Through the café", 470, "cafebird", true], ["Closing time", 240, "greycat"]],
  duncan3: [["The plaza", 330, "pigeon"], ["The plaza", 374, "pigeon"], ["The long block", 300, "fishmonger"], ["The long block", 900, "dog", true], ["The wrong alley", 200, "raccoon"]],
  duncan4: [["The bus", 480, "yellowcoat"], ["The bus", 526, "redcoat", true]], duncan5: [["Rooftops", 420, "pigeon"], ["Full of rain", 300, "greencoat"], ["The whole street", 300, "crow"]], duncan6: [["The alley", 300, "raccoon"], ["Out of town", 160, "crow"]],
  river1: [["The marsh", 420, "duck"], ["The marsh", 468, "duck", true], ["The marsh", 640, "frog"], ["First ride", 700, "heron", true]],
  river2: [["The fork", 120, "raccoon"], ["Frog commute", 90, "frog"], ["Frog commute", 130, "frog", true], ["Bad choices", 110, "snail"], ["Ember on the other end", 660, "marmot"]],
  river3: [["The rail bed", 668, "handcar"], ["The rail bed", 640, "deer"], ["The second sky", 500, "heron"]],
  river4: [["Under the branches", 200, "slug"], ["The eddy", 160, "duck"], ["The salmon run", 120, "bear"], ["Foam garden", 100, "frog"]],
  river5: [["Log jam", 120, "raccoon"], ["A big breath", 160, "marmot", true]], river6: [["The far bank", 860, "deer"], ["The far bank", 980, "duck"]],
  trees1: [["The cedar", 220, "slug"], ["The bow", 300, "deer", true]], trees3: [["The hollow trunk", 260, "beetle"], ["Swing pair", 460, "snail"]],
  trees4: [["Syrup", 380, "beetle"], ["The pantry", 220, "mouse"], ["Which one?", 200, "raccoon"], ["The nest", 200, "crow"], ["Above the cedars", 300, "crow", true]],
  trestle1: [["The whole bridge, for real", 500, "crow"], ["The deck and the timbers", 300, "handcar"]], trestle2: [["First pier", 200, "crow"]], trestle3: [["Second pier", 200, "crow", true]], trestle4: [["Nothing moving", 420, "crow"], ["The far side", 260, "marmot"]], trestle5: [["East bluff", 520, "elk"], ["East bluff", 820, "marmot", true]],
  owl1: [["Ridge trail", 420, "marmot"], ["The climb", 160, "marmot"], ["The old perches", 300, "crow"], ["The enormous miss", 260, "deer", true]], owl2: [["Loose rock", 260, "marmot"], ["Juniper springs", 240, "beetle"], ["Give it back", 220, "crow"]],
  owl3: [["Set down", 460, "heron"], ["One last try", 420, "duck"], ["Two sets of prints", 380, "crab"], ["Two sets of prints", 470, "gull"], ["Walk past", 260, "deer", true]],
  bay: [["The gate", 460, "gull"], ["The gate", 505, "dog"], ["The shops", 380, "skipper"], ["The shops", 520, "greycat", true], ["The float", 200, "pelican"], ["The market", 260, "fishmonger"], ["The market", 420, "parrot"], ["The market", 560, "crab"], ["Paper boat", 100, "yellowcoat"], ["The long pier", 180, "grill"], ["The long pier", 300, "table"], ["The long pier", 900, "deckchair"], ["The long pier", 1180, "picnic"], ["The long pier", 1420, "seal"], ["The long pier", 1700, "guitar"], ["The end of the pier", 80, "pelican"], ["The end of the pier", 150, "presents"]],
};
const firm = (p) => isPlatformSolid(p) && !p.oneWay && !p.kind && !p.push && !p.glide && !p.hidden && !p.brittle && !p.requiresReveal && !p.vx && !p.spring && !p.rise && !p.feather;

function settle(level) {
  const taken = [...(level.companions || []), ...(level.checkpoints || []), ...(level.signs || []), ...(level.enemies || []), ...(level.boards || []), ...(level.keepsakes || []).map((k) => ({ x: k.x - 14 })), ...(YARN[level.key] ? [{ x: YARN[level.key] - 14 }] : []), ...(EXTRAS[level.key] || []).flatMap(([, x]) => [{ x: x - 34 }, { x: x + 6 }])].map((q) => q.x);
  return (HERE[level.key] || []).flatMap(([room, along, who, left], i) => {
    const r = level.rooms?.find((q) => q.name === room);
    if (!r) return [];
    // The nearest bit of real ground with room for their feet, and nobody already on it.
    for (const d of [0, 40, -40, 80, -80, 130, -130, 190, -190, 260]) {
      const x = r.x + along + d;
      if (x < r.x + 20 || x > r.x + r.w - 20 || taken.some((q) => Math.abs(q + 14 - x) < 46)) continue;
      const half = Math.max(12, WHO[who][4] / 2 + 4);
      const over = level.platforms.filter((p) => firm(p) && x - half >= p.x && x + half <= p.x + p.w);
      const p = over.sort((a, b) => b.y - a.y)[0];
      if (!p || (level.hazards || []).some((h) => h.x < x + 30 && h.x + (h.w || 20) > x - 30)) continue;
      if ((level.pickups || []).some((k) => Math.abs(k.x + 10 - x) < 72 && k.y < p.y && k.y > p.y - 90)) continue; // never in front of something he wants
      if (level.platforms.some((q) => q !== p && !q.oneWay && q.y < p.y && q.y + (q.h || 20) > p.y - 50 && q.x < x + half && q.x + q.w > x - half)) continue; // not inside a wall
      taken.push(x - 14);
      return [{ who, x, y: p.y, left: Boolean(left), t: i * 1.7, startled: 0 }];
    }
    return [];
  });
}

export function stepNeighbours(state, dt) {
  const list = (state.neighbours ??= settle(state.level));
  const { player: p, feel } = state;
  const landed = feel?.landed?.t < dt * 2;
  for (const n of list) {
    n.t += dt;
    n.startled = Math.max(0, n.startled - dt);
    const near = Math.abs(p.x + 14 - n.x);
    if (((state.yowls?.length && near < 260) || (landed && near < 70)) && !n.startled) n.startled = 1.6;
  }
}

export function drawNeighbours(ctx, state, cam, vw) {
  for (const n of state.neighbours || []) {
    const x = n.x - cam.x;
    if (x < -90 || x > vw + 90) continue;
    const [sheet, rest, jump, fps, shade, scale = 1, up = 0] = WHO[n.who];
    const list = n.startled ? jump : rest;
    const y = n.y - cam.y;
    if (shade) contactShadow(ctx, x, y, shade * 0.8, 0.8);
    if (up) {
      // Up on a shelf of its own, on two brackets, where nobody can miss it.
      box(ctx, "#1c1626", x - 42, y - up - 1, 84, 9);
      box(ctx, "#b57c4a", x - 40, y - up + 1, 80, 5);
      for (const d of [-32, 28]) box(ctx, "#1c1626", x + d, y - up + 8, 4, 10);
    }
    drawSheet(ctx, sheet, list[Math.floor(n.t * (n.startled ? Math.max(4, fps) : fps)) % list.length], x, y - up, { flip: n.left, scale });
  }
}

/** [room, painting, how much of the haze]. As he comes into the room it fades up; as he leaves, it goes. */
const VIEWS = {
  office2: [["Break room", "ss_break_room"], ["The mail round", "ss_copy_room"], ["The tidy person", "ss_boardroom"]], office3: [["The elevator", "ss_lift_shaft", "tall"]],
  duncan1: [["The bookshop", "ss_bookshop"]], duncan3: [["The wrong alley", "ss_alley"]], duncan5: [["Rooftops", "ss_rooftops"]], duncan6: [["The alley", "ss_alley"]],
  river2: [["The fork", "ss_valley_spring"]], river3: [["The rail bed", "ss_valley_summer"]], river4: [["The bend", "ss_valley_autumn"]], river6: [["The far bank", "ss_stilts"]],
  trees2: [["The knot-hole", "ss_inside_cedar", "here"], ["Rain hollow", "ss_rain_hollow", "here"]], trees3: [["The hollow trunk", "ss_inside_cedar"]], trees4: [["The pantry", "ss_counting_house"]],
  trestle5: [["East bluff", "ss_trestle_far"]], owl1: [["Ridge trail", "ss_valley_autumn"], ["The old perches", "ss_valley_snow"]], owl2: [["Dead pine", "ss_mountain_storm"], ["Ridge wind", "ss_mountain_storm"], ["Between the flashes", "ss_mountain_storm"]],
};
const clamp = (v) => Math.max(0, Math.min(1, v));
export function drawVistas(ctx, state, cam, t, vw, vh, haze = null) {
  const { level } = state;
  const mid = cam.x + vw / 2;
  for (const [name, id, tall] of VIEWS[level.key] || []) {
    const r = level.rooms?.find((q) => q.name === name);
    const img = r && picture(id);
    if (!img) continue;
    const a = Math.min(r.x <= 0 ? 1 : clamp((mid - r.x + 90) / 200), r.x + r.w >= level.width ? 1 : clamp((r.x + r.w + 90 - mid) / 200));
    if (a <= 0) continue;
    const k = Math.max(vh / 360, (vw + 40) / img.width);
    const w = img.width * k;
    const h = img.height * k;
    const u = clamp((cam.x - r.x + 200) / Math.max(1, r.w - vw + 400));
    if (tall === "here") {
      // This one is the room: it stays where the room is, and turns itself round to go on past the ends.
      ctx.save();
      ctx.globalAlpha = a * a * (3 - 2 * a);
      const w0 = Math.round(img.width * Math.max(1, vh / 360));
      const x0 = Math.round(r.x + (id === "ss_inside_cedar" ? (r.w - w0) / 2 : 0) - cam.x);
      for (let i = Math.floor(-x0 / w0); x0 + i * w0 < vw; i++) {
        ctx.save();
        ctx.translate(x0 + i * w0 + (i % 2 ? w0 : 0), 0);
        if (i % 2) ctx.scale(-1, 1);
        ctx.drawImage(img, 0, vh - Math.max(vh, 360), w0, Math.max(vh, 360));
        ctx.restore();
      }
      ctx.globalAlpha *= 0.16;
      ctx.fillStyle = haze || "#b9c4c8";
      ctx.fillRect(0, 0, vw, vh);
      ctx.restore();
      continue;
    }
    const y = tall ? -(h - vh) * clamp(cam.y / Math.max(1, level.height - vh)) : vh - h;
    ctx.save();
    ctx.globalAlpha = a * a * (3 - 2 * a);
    ctx.drawImage(img, Math.round(-(w - vw) * u), Math.round(y), Math.ceil(w), Math.ceil(h));
    ctx.globalAlpha *= tall ? 0.18 : 0.26; // air between here and there, so the play stays in front
    ctx.fillStyle = haze || "#b9c4c8";
    ctx.fillRect(0, 0, vw, vh);
    ctx.restore();
  }
  // Out in the storm, sometimes, how big it really is.
  const dark = level.key === "owl2" && level.rooms?.find((q) => q.name === "Between the flashes");
  if (dark && !state.settings?.reducedMotion) {
    const inside = Math.min(clamp((mid - dark.x) / 260), clamp((dark.x + dark.w - mid) / 260));
    const seen = inside * clamp(Math.sin(t * 0.55) * 1.5 - 0.2);
    if (seen > 0) drawSheet(ctx, "ss_owl_giant", [0, 1, 2, 1][Math.floor(t * 2.2) % 4], vw / 2 + Math.sin(t * 0.2) * 60, 316 + Math.sin(t * 2.2) * 8, { alpha: seen * 0.6, air: true });
  }
}
