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
