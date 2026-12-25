/**
 * Everything he has to show for it. One screen, several pages. Looking changes nothing; the
 * only thing written here is that he has read the Making Of.
 */
import { named } from "../game/lettering.js";
import { shape } from "../engine/tint.js";
import { loadAlbum, dropPhoto } from "../game/album.js";
import { MAKING_OF } from "./making_of.js";
import { hush, secretPage } from "./secret_menu.js";
import { CUTAWAY_EVENTS } from "../game/cutaways.js";
import { FILM_NAMES } from "../game/story_films.js";
import { drawSheet, picture } from "../game/sheets.js";
import { drawCast } from "../game/cast.js";
import { BONUS, INTERLUDES } from "../interludes/index.js";
import { fishLeft } from "../game/collection.js";
import { fishIn, fishOf } from "../game/left_behind.js";
import { ALL_SECRETS, SECRETS } from "../game/secrets.js";
import { finished, hasPortrait, hasSouvenir, MEDAL_CELL, MOMENTS, MURAL, PORTRAITS, SOUVENIRS, STICKERS, totals, TOYS } from "../game/rewards.js";
import { drawToy } from "../game/toys.js";
import { REMIX } from "../levels/remix.js";
import { MUSIC_TRACKS } from "../engine/music_loops.js";

const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids.filter((k) => k !== null && k !== undefined && k !== false));
  return n;
};
/** A small picture drawn once. */
function pic(w, h, draw, className = "shelf-pic") {
  const c = el("canvas", { width: w, height: h, className });
  c.setAttribute("aria-hidden", "true");
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  draw(g);
  return c;
}
/** The same picture, or only the shape of it when he hasn't got it yet. */
const maybe = (g, w, h, dark, draw) => (dark ? g.drawImage(shape(w, h, draw), 0, 0) : draw(g));
const sheetPic = (id, cell, w, h, o = {}) => pic(w, h, (g) => maybe(g, w, h, o.dark, (q) => drawSheet(q, id, cell, w / 2, h - (o.up || 2), { scale: o.scale || 1 })));
const card = (picture_, name, line, extra = {}) => el(extra.click ? "button" : "div", { className: `shelf-card${extra.dark ? " is-dark" : ""}`, ...(extra.click && { type: "button", onclick: extra.click }) }, picture_, extra.badge && Object.assign(extra.badge, { className: "shelf-badge" }), el("strong", { textContent: name }), line && el("small", { textContent: line }));
const grid = (list, className = "") => el("div", { className: `shelf-grid ${className}` }, ...list);
const toyPic = (t, ok) => pic(96, 72, (g) => maybe(g, 96, 72, !ok, (q) => {
  q.scale(2, 2);
  drawToy(q, t.id, 26, 34, 0);
}));
const heading = (t) => el("h3", { textContent: t });
const say = (t) => el("p", { className: "results-summary", textContent: t });
const SONGS = ["office", "downtown", "river", "trees", "trestle", "owl_approach", "boss", "escape", "bay", "sunrise"];
const FILMS = [["ev_start_film", "The Meeting"], ["ev_after_l1", "Any Minute Now"], ["ev_l3_business", "The Search, by river"], ["ev_l5_business", "The Search, by bridge"], ["ev_prevost_gust", "Off the Ridge"], ["ev_timbit_catch", "Caught"], ...FILM_NAMES];

/** What he gets sewn on for having been there. */
const BADGE = { domino: 0, avalanche: 1, caboose: 2, awnings: 3, salmon: 6, logdrive: 8, breath: 9, flood: 11, throw: 12, trunk: 14, fogtrain: 16, gale: 18, eclipse: 21, enormous: 24, dive: 26, whale: 27, lanterns: 37 };

export function createExtras({ levels, getSave, getRecords, audio, actions, clock }) {
  const $ = (id) => document.getElementById(id);
  const plain = (l) => l.name.replace(/^\d+\.\s*/, "");
  const levelOf = (id) => levels.find((l) => l.levelId === id);
  let now = "found";

  const PAGES = {
    found: ["What You've Found", () => {
      const save = getSave();
      const c = save.progress.collection || {};
      const t = totals(save);
      const rows = levels.map((l) => {
        const list = SECRETS[l.levelId];
        const fairy = l.sections.find((s) => s.fairy)?.fairy.id;
        const best = getRecords()[l.levelId];
        const medal = c.medals?.[l.levelId];
        const cells = [
          l.isEpilogue ? el("span") : sheetPic("ss_ui_pieces", MEDAL_CELL[medal || "none"], 40, 40),
          el("strong", { textContent: plain(l) }),
          el("span", { textContent: `Secrets ${list.filter((s) => c.secrets?.includes(s.id)).length} of 3` }),
          el("span", { textContent: `Fish ${Math.max(best?.fish || 0, fishIn(save.progress.campaign?.left, l))} of ${fishOf(l)}` }),
          el("span", { textContent: l.isEpilogue ? "" : fairy && (save.progress.fairies?.foundIds?.includes(fairy) || c.fairies?.includes(fairy)) ? "Fairy: found" : "Fairy: not yet" }),
          el("span", { textContent: best?.time ? clock(best.time) : "" }),
        ];
        return el("div", { className: "found-row" }, ...cells);
      });
      return [
        el("p", { className: "found-total" }, el("strong", { textContent: `${t.percent}%` }), ` of the valley. ${t.fish} fish.`),
        el("div", { className: "found-list" }, ...rows),
        el("div", { className: "found-parts" }, ...t.parts.map(([name, a, b]) => el("span", { className: a === b ? "is-full" : "", textContent: `${name} ${a} of ${b}` }))),
        heading("On the windowsill"),
        grid(SOUVENIRS.map((s, i) => { const has = hasSouvenir(s.id, save); return card(sheetPic("ss_souvenirs", i, 84, 84, { scale: 2, dark: !has }), has ? s.name : "Not yet", has ? s.line : "", { dark: !has }); })),
      ];
    }],
    stickers: ["Stickers", () => {
      const has = getSave().progress.collection?.stickers || [];
      return [say(`${has.length} of ${STICKERS.length}. Each is for something silly.`), grid(STICKERS.map((s, i) => { const mine = has.includes(s.id); return card(sheetPic("ss_stickers", i, 144, 84, { scale: 2, dark: !mine }), mine ? s.name : "?", mine ? "" : s.how, { dark: !mine }); }), "is-small")];
    }],
    mural: ["The Mural", () => {
      const c = getSave().progress.collection || {};
      const img = picture("ss_mural");
      const have = ALL_SECRETS.map((s) => Boolean(c.secrets?.includes(s.id)));
      const n = have.filter(Boolean).length;
      const paint = pic(840, 356, (g) => {
        g.fillStyle = "#e9dec2";
        g.fillRect(0, 0, 840, 356);
        const w = 840 / MURAL.across;
        const h = 356 / MURAL.down;
        have.forEach((on, i) => {
          const x = Math.round((i % MURAL.across) * w);
          const y = Math.round(Math.floor(i / MURAL.across) * h);
          const [pw, ph] = [Math.ceil(w), Math.ceil(h)];
          if (on && img) g.drawImage(img, x, y, pw, ph, x, y, pw, ph);
          else {
            // Pencil, waiting for paint.
            g.strokeStyle = "#cbbb93";
            g.strokeRect(x + 4.5, y + 4.5, pw - 10, ph - 10);
            g.fillStyle = "#cbbb93";
            g.font = named(36);
            g.textAlign = "center";
            g.fillText("?", x + pw / 2, y + ph / 2 + 12);
          }
        });
      }, "mural");
      return [say(n === 21 ? "All of it. Look out of the window on the title screen." : `${n} of 21 pieces. Every secret paints one.`), paint];
    }],
    moments: ["Big Moments", () => {
      const has = getSave().progress.collection?.moments || [];
      return [say("The ones you've been to. Go back to any of them."), grid(MOMENTS.map((m) => {
        const l = levels.find((q) => q.sections.some((s) => s.key === m.key));
        const mine = has.includes(m.id) || getSave().progress.journal?.completedLegs?.includes(l.id);
        return card(mine ? el("img", { src: `./assets/media/moments/${m.id}.jpg`, alt: "", loading: "lazy", className: "shelf-still" }) : el("span", { className: "shelf-still" }), mine ? m.name : "?", plain(l), mine ? { click: () => actions.moment(m), badge: has.includes(m.id) && sheetPic("ss_badges", BADGE[m.id] ?? 33, 46, 44) } : { dark: true });
      }))];
    }],
    meanwhile: ["Meanwhile", () => {
      const seen = getSave().progress.collection?.scenes || [];
      return [say("What everybody else was doing. Play any of them again."), grid(Object.values(INTERLUDES).map((m) => {
        const mine = seen.includes(`meanwhile_${m.id}`);
        const face = pic(144, 96, (g) => maybe(g, 144, 96, !mine, (q) => { q.scale(2, 2); drawCast(q, m.id, "idle", 0, 36, m.id === "timbit" ? 40 : 46); }));
        return card(face, mine ? m.name : "?", mine ? m.who : "Not yet", mine ? { click: () => actions.meanwhile(m.id) } : { dark: true });
      })), heading(BONUS.who), grid([(() => {
        const mine = finished(getSave());
        const face = pic(144, 96, (g) => maybe(g, 144, 96, !mine, (q) => { q.scale(2, 2); drawCast(q, "smudge", "sit", 0, 36, 46); }));
        const n = seen.filter((g) => g.startsWith("fault_")).length;
        return card(face, mine ? BONUS.name : "?", mine ? `${n} of 24 seen` : "After the ending", mine ? { click: () => actions.meanwhile(BONUS.id) } : { dark: true });
      })()])];
    }],
    gallery: ["Gallery", () => {
      const save = getSave();
      const seen = [...(save.progress.campaign?.completedEventIds || []), ...(save.progress.collection?.scenes || []).map((x) => x.replace(/^film_film_/, "film_"))];
      const done = finished(getSave());
      const faces = [["ss_otter_closeup", "otter"], ["ss_squirrel_closeup", "squirrel"], ["ss_owl_closeup_day", "owl"], ["ss_owl_closeup_storm", "owl"]];
      return [
        heading("Films"),
        grid(FILMS.filter(([id]) => CUTAWAY_EVENTS[id]).map(([id, name]) => { const ok = id === "ev_start_film" || done || seen.includes(id); return card(null, ok ? name : "?", "", ok ? { click: () => actions.film(id) } : { dark: true }); }), "is-words"),
        heading("They would like a word"),
        grid(PORTRAITS.map((p) => { const ok = hasPortrait(p, save); return card(pic(152, 152, (g) => {
          drawSheet(g, "ss_ui_pieces", 0, 76, 151, { scale: 4 });
          g.beginPath();
          g.rect(26, 26, 100, 100);
          g.clip();
          maybe(g, 152, 152, !ok, (q) => drawSheet(q, p.sheet, p.cell, 76, 128, { scale: p.id === "owl" ? 0.9 : 1.25 }));
        }), ok ? p.name : "An empty frame", ok ? p.line : "", { dark: !ok }); })),
        heading("Close-ups"),
        grid(faces.map(([id, who]) => { const img = picture(id); const ok = img && hasPortrait(PORTRAITS.find((p) => p.id === who), save); return ok ? card(pic(320, 180, (g) => g.drawImage(img, 0, 0, 320, 180)), "", "") : null; }).filter(Boolean)),
        heading("Songs"),
        grid(SONGS.filter((id) => MUSIC_TRACKS[id]).map((id) => el("button", { type: "button", className: "place-part", textContent: `♪ ${MUSIC_TRACKS[id].title}`, onclick: () => audio.setBgmTheme(id, { saveOffset: false }) })), "is-words"),
      ];
    }],
    album: ["Photo Album", () => {
      const list = loadAlbum();
      if (!list.length) return [say("Nothing yet. Press F, or click in the left stick, and he'll hold still. He won't really.")];
      return [say(`${list.length} of 24. When it's full, the oldest falls out.`), grid(list.slice().reverse().map((p) => {
        const open = card(el("img", { src: p.data, alt: `Smudge at ${p.place}`, className: "shelf-still" }), p.place, p.at ? new Date(p.at).toLocaleDateString() : "");
        open.append(el("div", { className: "place-parts" },
          el("a", { className: "place-part", textContent: "Save a copy", href: p.data, download: `smudge-${p.at}.jpg` }),
          el("button", { type: "button", className: "place-part", textContent: "Throw away", onclick: (e) => {
            const b = e.currentTarget;
            if (b.dataset.sure) { dropPhoto(p.at); open_("album"); } else { b.dataset.sure = "1"; b.textContent = "Really?"; }
          } })));
        return open;
      }))];
    }],
    making: ["Making Of", () => {
      actions.readMakingOf();
      return [say("Early drawings, places that aren't here any more, and one very polite mistake."), grid(MAKING_OF.map((m) => card(el("img", { src: m.src, alt: "", loading: "lazy", className: `shelf-still${m.small ? " is-sheet" : ""}` }), m.name, m.line)))];
    }],
    harder: ["Harder", () => {
      if (!finished(getSave())) return [say("For afterwards. Get to the Bay first.")];
      const rec = getRecords();
      const best = (id) => (rec[id]?.time ? `Best ${clock(rec[id].time)}` : "Not done yet");
      return [
        heading("One room from each place, gone wrong"),
        grid(REMIX.map((r) => card(null, r.section.name, `${plain(levelOf(r.levelId))} · ${best(`remix_${r.levelId}`)}`, { click: () => actions.remix(r) })), "is-words"),
        heading("They want another go"),
        grid(PORTRAITS.map((p) => card(el("img", { src: `./assets/third/enter_${p.id}.png`, alt: "", loading: "lazy", className: "shelf-still" }), p.name, `New tricks. ${best(`again_${p.id}`)}`, { click: () => actions.rematch(p.id) }))),
      ];
    }],
    shop: ["Fish Shop", () => {
      const save = getSave();
      const left = fishLeft(save);
      return [say(`You have ${left} fish. She only takes fish.`), grid(TOYS.map((t) => {
        const ok = save.progress.collection?.toys?.includes(t.id);
        const can = !ok && left >= t.price;
        return card(toyPic(t, true), t.name, ok ? "Yours. It's on the big table." : `${t.price} fish. ${t.line}`, can ? { click: () => { actions.buy(t); open_("shop"); $("shelf-body").querySelector("button")?.focus(); } } : { dark: !ok });
      }))];
    }],
    toys: ["Toys", () => {
      const has = getSave().progress.collection?.toys || [];
      return [say("From the fish shop at the Bay. They go on the big table."), grid(TOYS.map((t) => { const ok = has.includes(t.id); return card(toyPic(t, ok), ok ? t.name : "?", ok ? t.line : `${t.price} fish`, { dark: !ok }); }))];
    }],
  };

  // Not on any list. See src/ui/secret_menu.js.
  PAGES.secret = ["Behind His Nose", () => secretPage({ el, card, grid, heading, levels, actions, audio, settings: getSave().settings, again: () => open_("secret") })];

  function open_(page) {
    now = page;
    const [title, fill] = PAGES[page];
    $("shelf-title").textContent = title;
    $("shelf-body").replaceChildren(...fill());
    $("shelf-body").scrollTop = 0;
  }
  const PAGE_ORDER = [["found", "What You've Found"], ["moments", "Big Moments"], ["meanwhile", "Meanwhile"], ["gallery", "Gallery"], ["stickers", "Stickers"], ["mural", "The Mural"], ["toys", "Toys"], ["album", "Photo Album"], ["making", "Making Of"], ["harder", "Harder"]];
  return {
    open: open_,
    /** Off the shelf and away: no film, noise or moving picture is left going behind it. */
    leave() {
      hush();
      for (const v of $("shelf-body").querySelectorAll("video")) v.pause();
      if (now === "secret") $("shelf-body").replaceChildren();
    },
    get page() { return now; },
    /** The buttons for the Extras menu. */
    buttons: (show) => PAGE_ORDER.map(([id, name]) => el("button", { type: "button", id: `btn-shelf-${id}`, className: "btn btn-secondary", textContent: name, onclick: () => { open_(id); show(id); } })),
  };
}
