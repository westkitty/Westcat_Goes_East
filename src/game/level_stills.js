/**
 * One picture after every level: the four people from Business Business Inc., still trying
 * to get their cat to the shareholders' meeting. It has its own clock, so skipping the film
 * before it, Less motion, or a film that will not play can never skip the picture.
 */
import { drawCast } from "./cast.js";
import { contactShadow } from "./companions.js";
import { drawLookout } from "./epilogue.js";
import { brokenLimbs, messMade } from "./left_behind.js";

export const STILL_SECONDS = 3.6;
/** Long enough to have been seen, whatever is pressed. */
export const STILL_HOLD = 0.9;

const still = (levelId, imgId, speaker, text) => ({
  id: `still_${levelId}`,
  kind: "stills",
  passing: true, // a picture between two places is never something to come back to
  hold: STILL_HOLD,
  duration: STILL_SECONDS,
  preserveAudio: false,
  music: null,
  crisp: true,
  stills: [{ start: 0, end: STILL_SECONDS, imgId }],
  captions: [{ start: 0, end: STILL_SECONDS, speaker, text }],
});

export const LEVEL_STILLS = {
  office: still("office", "spark_biz_082", "Business Business Inc. · 12:20", "The meeting can't start without Smudge. Smudge has left. So they made a plan."),
  downtown: still("downtown", "spark_biz_084", "Downtown Duncan · 1:10", "They asked all over town. Everybody pointed east. Then it rained."),
  river: still("river", "spark_biz_085", "The Koksilah River · 2:10", "The map said there was a bridge. The map is wet now."),
  trees: still("trees", "spark_biz_087", "The cedars · 3:15", "They went to look for Smudge up a tree. Somebody up there had syrup."),
  trestle: still("trestle", "spark_biz_088", "Kinsol Trestle · 4:05", "There goes the agenda. Smudge would have liked that."),
  owl_finale: still("owl_finale", "spark_biz_089", "Mount Tzouhalem · 5:30", "Smudge was carried off by an owl. They are sitting down for a minute."),
  epilogue: { ...still("epilogue", null, "Cowichan Bay", "Smudge, a box of doughnuts, and nobody else."), polaroid: true, duration: 4.2, stills: [], captions: [{ start: 0, end: 4.2, speaker: "Cowichan Bay", text: "Smudge, a box of doughnuts, and nobody else." }] },
};

export const stillEventFor = (levelId) => LEVEL_STILLS[levelId]?.id ?? null;
/** The other two he left behind. It comes after the mountain, and nobody but us sees it. */
export const LOOKOUT_STILL = {
  ...still("lookout", null, "Ember", ""), lookout: "dusk", duration: 5.4, stills: [],
  captions: [{ start: 0.6, end: 3, speaker: "Ember", text: "\"Smudge will be back, right?\"" }, { start: 3.2, end: 5.4, speaker: "Dexter", text: "\"He won't.\"" }],
};
export const STILL_EVENTS = Object.fromEntries([...Object.values(LEVEL_STILLS), LOOKOUT_STILL].map((e) => [e.id, e]));
export const drawLookoutCard = (ctx, t) => drawLookout(ctx, "dusk", t);

/** The same picture, told by somebody who knows what he did on the way. */
export function toldBy(def, left) {
  const mess = messMade(left);
  const limbs = brokenLimbs(left);
  const text = { still_office: mess >= 8 && `The meeting can't start without Smudge. Smudge has left, over ${mess} things that used to be on desks.`, still_trees: limbs >= 2 && `They went to look for Smudge up a tree. He'd broken ${limbs} of the branches they needed.` }[def.id];
  return text ? { ...def, captions: def.captions.map((c) => ({ ...c, text })) } : def;
}

const PAPER = "#f7f1e3";
const INK = "#1c1626";

/**
 * The photographer's picture. Smudge and the box are really there. Beside them is a gap
 * exactly the size of a friend nobody else can see.
 * `t` runs from the click: the picture comes up out of the grey.
 */
export function drawPolaroid(ctx, bundle, t, { cx = 320, cy = 150, scale = 1, tilt = -0.045, calm = false, place = null, him = null } = {}) {
  const W = 236;
  const H = 158;
  const up = calm ? 1 : Math.min(1, t / 0.28);
  const seen = calm ? 1 : Math.max(0, Math.min(1, (t - 0.25) / 1.1));
  ctx.save();
  ctx.translate(cx, cy + (1 - up) * 60);
  ctx.rotate(tilt * up);
  ctx.scale(scale, scale);
  ctx.globalAlpha = up;
  ctx.fillStyle = "rgba(12, 8, 20, 0.45)";
  ctx.fillRect(-W / 2 - 10 + 6, -H / 2 - 10 + 7, W + 20, H + 48);
  ctx.fillStyle = INK;
  ctx.fillRect(-W / 2 - 12, -H / 2 - 12, W + 24, H + 52);
  ctx.fillStyle = PAPER;
  ctx.fillRect(-W / 2 - 10, -H / 2 - 10, W + 20, H + 48);
  ctx.save();
  ctx.beginPath();
  ctx.rect(-W / 2, -H / 2, W, H);
  ctx.clip();
  ctx.translate(-W / 2, -H / 2);
  const feet = H - 22;
  if (place) {
    // The real rail at the Bay, moved so his feet are where the photograph wants them.
    ctx.save();
    ctx.translate(-190, feet - 304);
    place();
    ctx.restore();
  } else {
    ctx.fillStyle = "#e9a15f";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#7d5a4a";
    ctx.fillRect(0, feet, W, H);
  }
  contactShadow(ctx, 76, feet);
  if (him) him(76, feet);
  else drawCast(ctx, "smudge", "sit", 0.2, 76, feet, {});
  const box = bundle?.images?.spark_donut_closed;
  if (box) ctx.drawImage(box, 106, feet - 26, 36, 26);
  // …and here, nobody.
  ctx.fillStyle = `rgba(148, 142, 150, ${(1 - seen).toFixed(3)})`;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(255, 214, 150, 0.1)";
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
  ctx.fillStyle = INK;
  ctx.font = "bold 13px 'Bradley Hand', 'Segoe Print', 'Comic Sans MS', cursive";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("Smudge, Cowichan Bay", 0, H / 2 + 24);
  ctx.restore();
}

/** Behind the photograph: the table it was put down on. */
export function drawPolaroidCard(ctx, bundle, t, calm, place, him = null) {
  ctx.fillStyle = "#2b2035";
  ctx.fillRect(0, 0, 640, 360);
  for (let y = 0; y < 360; y += 30) {
    ctx.fillStyle = y % 60 ? "#332640" : "#2f233a";
    ctx.fillRect(0, y, 640, 29);
  }
  drawPolaroid(ctx, bundle, t, { cx: 320, cy: 200, scale: 1.18, calm, place, him });
}

