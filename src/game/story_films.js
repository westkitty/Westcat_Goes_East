/**
 * The films that came with the third delivery. They are "passing": never something Continue comes
 * back to, and a press moves them along. The people from Business Business Inc. get one short joke
 * between two places; everybody else gets the moment that is theirs.
 */
import { STILL_HOLD } from "./level_stills.js";

const film = (name, duration, speaker, text, more = {}) => ({
  id: `film_${name}`,
  kind: "video",
  src: `./assets/media/story/${name}.mp4`,
  duration,
  passing: true,
  keepsake: true, // it goes on the shelf in Extras once he has seen it
  hold: STILL_HOLD,
  preserveAudio: true,
  music: null,
  stills: [],
  captions: text ? [{ start: 0.2, end: duration, speaker, text }] : [],
  ...more,
});

const list = [
  film("goose", 4, "Business Business Inc. · 12:20", "They made a plan. The goose did not like the plan.", { stills: [{ start: 0, end: 4, imgId: "spark_biz_082" }] }),
  film("vote", 4, "Downtown Duncan · 1:10", "They voted on which way to look. Smudge went east.", { stills: [{ start: 0, end: 4, imgId: "spark_biz_084" }] }),
  film("rowing", 4, "The Koksilah River · 2:10", "They borrowed a boat. It has been going round for some time.", { stills: [{ start: 0, end: 4, imgId: "spark_biz_085" }] }),
  film("treehouse", 4, "The cedars · 3:15", "The meeting is now up a tree.", { stills: [{ start: 0, end: 4, imgId: "spark_biz_087" }] }),
  film("socks", 4, "Kinsol Trestle · 4:05", "There is one item on the agenda. It's socks.", { stills: [{ start: 0, end: 4, imgId: "spark_biz_088" }] }),
  film("bear", 4, "Mount Tzouhalem · 5:30", "They found somebody to present to. The bear had questions.", { stills: [{ start: 0, end: 4, imgId: "spark_biz_089" }] }),
  film("soaked", 6, "Cowichan Bay", "Everybody on the pier got wet. One of them doesn't mind."),
  film("otter", 5, "", ""),
  film("syrup", 5, "", ""),
  film("feather", 8, "The Owl", "\"That's my feather. That's my only good feather.\"", { captions: [{ start: 4.6, end: 8, speaker: "The Owl", text: "\"That's my feather. That's my only good feather.\"" }] }),
  film("carried", 6, "", ""),
  film("returned", 6, "", ""),
  film("dexter", 6, "", ""),
  film("ember", 6, "", ""),
  film("timbit", 6, "", ""),
  film("breach", 10, "", ""),
];
export const STORY_FILMS = Object.fromEntries(list.map((f) => [f.id, f]));

/** What the four of them are up to while he goes on to the next place. */
export const BUSINESS_AFTER = { office: "film_goose", downtown: "film_vote", river: "film_rowing", trees: "film_treehouse", trestle: "film_socks", owl_finale: "film_bear", epilogue: "film_soaked" };
/** After the part you play as one of the family, a look at them. Not Dexter: the dog in that film isn't him, so it is kept and never shown. */
export const FAMILY_AFTER = { ember: "film_ember" };
/** Timbit's comes in the middle of his: off the whale, and before the cloud with a face. */
export const WHALE_FILM = "film_timbit";
/** As he leaves the woods at the end of the blowing papers: whose feather that is, on his back. */
export const LEAVING_FILM = { trestle4: "film_feather" };
/** Who comes out of the water, and who is up the tree. As he comes in, before he can move, once each journey. */
export const ENTRANCE_FILM = { otter: "film_otter", squirrel: "film_syrup" };
/** The four of them on the boardwalk: how the Bay opens. */
export const BAY_FILM = "ev_bay_boardwalk";
export const FILM_NAMES = [
  ["film_goose", "The Goose"], ["film_vote", "The Vote"], ["film_rowing", "Round Again"], ["film_treehouse", "The Meeting, up a Tree"], ["film_socks", "Item One: Socks"], ["film_bear", "Any Questions"], ["film_soaked", "Everybody Got Wet"],
  ["film_otter", "Out of the Fog"], ["film_syrup", "On Tap"], ["film_feather", "The Feather"], ["film_carried", "Off the Mountain"], ["film_returned", "While He Slept"],
  ["film_ember", "Not One Log"], ["film_timbit", "Tickled"], ["film_breach", "The Whale"],
];
