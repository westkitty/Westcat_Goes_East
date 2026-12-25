/**
 * The game's own lettering for names and big words, plain lettering for talking. Anybody who
 * finds shapes hard to read can have everything plain. Sizes land on whole pixels: 12, 24, 36.
 */
const OWN = '"Smudge", ui-monospace, Menlo, Consolas, monospace';
const TALK = "ui-monospace, Menlo, Consolas, monospace";
const PLAIN = 'Verdana, "DejaVu Sans", system-ui, sans-serif';
let plain = false;
export const setPlain = (yes) => { plain = Boolean(yes); };
export const isPlain = () => plain;
/** A name, a title, a number that matters. */
export const named = (size, exactly = false) => (plain ? `bold ${Math.round(size * 0.86)}px ${PLAIN}` : `${exactly ? size : Math.max(12, Math.round(size / 12) * 12)}px ${OWN}`);
/** Somebody saying something. */
export const spoken = (size, weight = "bold") => (plain ? `600 ${size}px ${PLAIN}` : `${weight} ${size}px ${TALK}`);
/** Fetched before the title so no name ever changes shape in front of him. */
export const loadLettering = () => (typeof document !== "undefined" && document.fonts?.load ? document.fonts.load(`24px ${OWN}`).catch(() => {}) : Promise.resolve());

/**
 * One look for every word the game says for itself (what is painted on a shop or a crate belongs to the shop).
 * In a box: night blue, a teal line, square corners, 6 pixels of room. Cream for the words, gold for who is
 * talking and for what to do. With no box: the same cream or gold, with ink all the way round it.
 * styles.css has the same four colours at the top, for the boxes that aren't on the canvas.
 */
export const LOOK = { box: "rgba(12, 18, 34, 0.94)", said: "rgba(12, 18, 34, 0.72)", line: "#45e0d0", ink: "#1c1626", words: "#f8fafc", gold: "#ffe047" };
/** A little see-through, like every other box, unless told otherwise. */
export function plate(ctx, x, y, w, h, fill = LOOK.said) {
  const [bx, by, bw, bh] = [x, y, w, h].map(Math.round);
  ctx.fillStyle = fill;
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = LOOK.line;
  ctx.lineWidth = 1;
  ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
}
export function inkedWords(ctx, text, x, y, color = LOOK.words) {
  ctx.fillStyle = LOOK.ink;
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 2]]) ctx.fillText(text, x + dx, y + dy);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}
/** One line in a plate, in the middle of the picture. Gold for the name, if somebody is saying it. */
export function saidIn(ctx, text, y, { size = 18, who = "", middle = 320 } = {}) {
  ctx.save();
  ctx.font = spoken(size);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  const name = who ? `${who} ` : "";
  const before = ctx.measureText(name).width;
  const w = Math.ceil(before + ctx.measureText(text).width) + 20;
  const x = Math.round(middle - w / 2);
  plate(ctx, x, y, w, size + 6);
  ctx.fillStyle = LOOK.gold;
  if (name) ctx.fillText(name, x + 10, y + size);
  ctx.fillStyle = LOOK.words;
  ctx.fillText(text, x + 10 + Math.round(before), y + size);
  ctx.restore();
}
