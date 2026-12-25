/**
 * Behind his nose. Press it five times on the title: a walkthrough from one end to the other, with a door
 * into every part, and everything that was ever made for the game, to look at and listen to.
 * Nothing in here changes the journey.
 */
import { SECRETS } from "../game/secrets.js";
import { EXTRAS } from "../game/extras.js";
import { BELONGINGS } from "../game/strays.js";
import { FILES, pathOf } from "../engine/recordings.js";
import { MUSIC_TRACKS } from "../engine/music_loops.js";
import { BETWEEN, WALK } from "./walkthrough.js";

export const BOOPS = 5;
const WITHIN = 4; // seconds, all five
/** Counts presses. True on the fifth. */
export function boop(state, now) {
  state.at = (state.at || []).filter((t) => now - t < WITHIN);
  state.at.push(now);
  if (state.at.length < BOOPS) return false;
  state.at = [];
  return true;
}

const NAMES = { andrew: "Andrew", bryan: "Bryan", bigfoot: "A Bigfoot" };
const FROM = [["Everybody", /^(ss_(andrew|bryan|bigfoot|squirtle|totodile|coworker|mw_crowd|street_people|shopkeepers|raincoats|pier_crowd|dancers|band|pets|forest_animals|shore_animals|small_animals|crow|gull|heron|duckling|smudge|timbit|dexter|ember|otter|squirrel|owl|reunion|credit)|westcat|cast_|enemies|.*(otter|squirrel|owl|timbit|smudge|dexter|ember))/],
  ["Places", /^(bg_|ss_(view|valley|sky|postcard|home|mountain|inside|counting|alley|bookshop|rooftops|shopfronts|stilts|trestle|rain|windows|lookout|bay|left|break|copy|boardroom|lift)|spark_(bay|duncan|kinsol|river|cedar|trestle|tz|pr|es)_|title_|still_|terrain)/], ["Things", /./]];
const kindOf = (id) => FROM.find(([, re]) => re.test(id))[0];
const PAGE = 48;
let noise = null;
/** Whatever was playing in here stops when he goes somewhere else. */
export function hush() {
  noise?.pause();
  noise = null;
}

export function secretPage({ el, card, grid, heading, levels, actions, audio, settings, again }) {
  hush();
  const loud = Math.max(0, Math.min(1, settings.volume ?? 0.65));
  const s = secretPage.state ??= { tab: "walk", sort: "Everybody", from: 0, find: "" };
  const tabs = [["walk", "Walkthrough"], ["art", "All the art"], ["films", "All the films"], ["sounds", "All the sounds"]];
  const tabRow = el("div", { className: "place-parts secret-tabs" }, ...tabs.map(([id, name]) => el("button", {
    type: "button", className: `place-part${s.tab === id ? " is-now" : ""}`, textContent: name, onclick: () => { s.tab = id; s.from = 0; again(); },
  })));
  const body = el("div", { className: "secret-body" });
  const fail = () => body.replaceChildren(el("p", { className: "results-summary", textContent: "The list of what there is didn't load." }));

  if (s.tab === "walk") {
    levels.forEach((l, li) => {
      body.append(heading(l.name));
      l.sections.forEach((sec, si) => {
        const here = [
          ...(SECRETS[l.levelId] || []).filter((q) => q.key === sec.key).map((q) => `Secret: ${q.clue}`),
          ...(sec.fairy ? [`Fairy: ${sec.fairy.line.replace(/ \(\+1.*/, "")}`] : []),
          ...(EXTRAS[sec.key] || []).map(([who, x]) => `${NAMES[who.split("_")[0]]} is ${x < sec.width / 3 ? "near the start" : x < (sec.width * 2) / 3 ? "about half way" : "near the end"}.`),
          ...((BELONGINGS[sec.key] || []).length ? ["Somebody from the office dropped something here."] : []),
        ];
        body.append(el("div", { className: "walk-row" },
          el("button", { type: "button", className: "place-part", textContent: "Go there", onclick: () => actions.go(li, si) }),
          el("div", {}, el("strong", { textContent: sec.name }), el("p", { textContent: WALK[sec.key] || sec.role }), ...here.map((t) => el("p", { className: "walk-hidden", textContent: t })))));
      });
    });
    body.append(heading("Meanwhile"));
    for (const [id, when, how] of BETWEEN) body.append(el("div", { className: "walk-row" },
      el("button", { type: "button", className: "place-part", textContent: "Go there", onclick: () => actions.meanwhile(id, "secret") }),
      el("div", {}, el("strong", { textContent: when }), el("p", { textContent: how }))));
  } else if (s.tab === "sounds") {
    const play = (src) => {
      hush();
      noise = Object.assign(new Audio(src), { volume: 0.8 * loud, muted: settings.muted });
      noise.play().catch(() => {});
    };
    body.append(heading("Songs"), el("div", { className: "place-parts" }, ...Object.entries(MUSIC_TRACKS).map(([id, t]) => el("button", { type: "button", className: "place-part", textContent: `♪ ${t.title || id}`, onclick: () => audio.setBgmTheme(id, { saveOffset: false }) }))),
      heading("Noises"), el("div", { className: "place-parts" }, ...FILES.map((f) => el("button", { type: "button", className: "place-part", textContent: f.replace(/_/g, " "), onclick: () => play(pathOf(f)) }))));
  } else {
    body.append(el("p", { className: "results-summary", textContent: "One moment." }));
    fetch("./assets/manifest.json").then((r) => r.json()).then(({ assets }) => {
      if (s.tab === "films") {
        const list = Object.entries(assets).filter(([, a]) => a.kind === "video" && !/\/light\//.test(a.path));
        return body.replaceChildren(el("p", { className: "results-summary", textContent: `${list.length} films.` }), grid(list.map(([id, a]) => {
          const v = el("video", { src: `./${a.path}`, controls: true, preload: "metadata", className: "shelf-still", playsInline: true, volume: loud, muted: settings.muted });
          v.addEventListener("play", () => audio.setBgmTheme("silence", { saveOffset: false }));
          return card(v, id.replace(/_/g, " "), "");
        })));
      }
      const all = Object.entries(assets).filter(([, a]) => /\.(png|jpe?g|webp)$/i.test(a.path));
      const show = () => {
        const list = all.filter(([id]) => (s.find ? id.includes(s.find) : kindOf(id) === s.sort));
        s.from = Math.max(0, Math.min(s.from, Math.floor(Math.max(0, list.length - 1) / PAGE) * PAGE));
        const turn = (by, name) => el("button", { type: "button", className: "place-part", textContent: name, disabled: by < 0 ? !s.from : s.from + PAGE >= list.length, onclick: () => { s.from += by; show(); } });
        const box = el("input", { type: "search", value: s.find, placeholder: "Find: bigfoot, owl, fish…", className: "secret-find", ariaLabel: "Find a picture" });
        box.addEventListener("change", () => { s.find = box.value.trim().toLowerCase().replace(/\s+/g, "_"); s.from = 0; show(); });
        box.addEventListener("keydown", (e) => e.stopPropagation());
        body.replaceChildren(
          el("div", { className: "place-parts" }, ...FROM.map(([name]) => el("button", { type: "button", className: `place-part${!s.find && s.sort === name ? " is-now" : ""}`, textContent: name, onclick: () => { s.sort = name; s.find = ""; s.from = 0; show(); } })), box),
          el("p", { className: "results-summary", textContent: list.length ? `${s.from + 1} to ${Math.min(list.length, s.from + PAGE)} of ${list.length}. Press one to see it move.` : "Nothing by that name." }),
          grid(list.slice(s.from, s.from + PAGE).map(([id, a]) => card(el("img", { src: `./${a.path}`, alt: "", loading: "lazy", className: "shelf-still is-sheet" }), id.replace(/^(ss|spark)_/, "").replace(/_/g, " "), "", { click: () => look(id, a, show) }))),
          el("div", { className: "place-parts" }, turn(-PAGE, "Before"), turn(PAGE, "More")));
        const shelf = body.closest("#shelf-body");
        if (shelf) shelf.scrollTop = 0;
      };
      show();
    }).catch(fail);
  }

  /** One of them, big: cell by cell if it is a sheet, and all of it underneath. */
  function look(id, a, back) {
    const d = a.data || a;
    const [cw, ch, across] = [d.cellWidth, d.cellHeight, d.columns];
    const img = el("img", { src: `./${a.path}`, alt: id, className: "secret-whole" });
    const kids = [el("button", { type: "button", className: "place-part", textContent: "Back to all of them", onclick: back }), heading(id.replace(/_/g, " "))];
    if (cw && ch && across) {
      const k = Math.max(1, Math.min(5, Math.floor(Math.min(520 / cw, 260 / ch))));
      const c = el("canvas", { width: cw * k, height: ch * k, className: "secret-one" });
      const says = el("p", { className: "results-summary" });
      let n = 0;
      let on = true;
      const total = () => across * Math.max(1, Math.floor(img.naturalHeight / ch));
      const draw = () => {
        const g = c.getContext("2d");
        g.imageSmoothingEnabled = false;
        g.clearRect(0, 0, c.width, c.height);
        g.drawImage(img, (n % across) * cw, Math.floor(n / across) * ch, cw, ch, 0, 0, cw * k, ch * k);
        says.textContent = `Picture ${n + 1} of ${total()}`;
      };
      const go = (by) => { n = (n + by + total()) % total(); draw(); };
      img.addEventListener("load", draw);
      const timer = setInterval(() => { if (!c.isConnected && img.complete) return clearInterval(timer); if (on && img.complete) go(1); }, 160);
      const stop = el("button", { type: "button", className: "place-part", textContent: "Stop", onclick: () => { on = !on; stop.textContent = on ? "Stop" : "Play"; } });
      const one = (by, name) => el("button", { type: "button", className: "place-part", textContent: name, onclick: () => { on = false; stop.textContent = "Play"; go(by); } });
      kids.push(c, says, el("div", { className: "place-parts" }, one(-1, "One back"), stop, one(1, "One on")));
    }
    kids.push(img, el("p", { className: "results-summary", textContent: a.path }));
    body.replaceChildren(...kids);
    const shelf = body.closest("#shelf-body");
    if (shelf) shelf.scrollTop = 0;
  }
  return [el("p", { className: "results-summary", textContent: "You pressed his nose five times. He has decided to allow it. Nothing you do in here changes the journey." }), tabRow, body];
}
