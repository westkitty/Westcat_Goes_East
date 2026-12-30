/** The small films are real copies of real films, and what the page needs offline is really there. */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { LIGHT, lightOf } from "../src/engine/films.js";
import { CUTAWAY_EVENTS, EXTRAS_SEARCH_SHORT_CLIPS } from "../src/game/cutaways.js";

const at = (p) => new URL(`../${p}`, import.meta.url);
test("every small film has its original beside it, and is smaller", () => {
  for (const name of LIGHT) assert.ok(fs.statSync(at(`assets/media/light/${name}`)).size < fs.statSync(at(`assets/media/${name}`)).size * 0.8, name);
  const films = [...Object.values(CUTAWAY_EVENTS).map((e) => e.src).filter(Boolean), ...EXTRAS_SEARCH_SHORT_CLIPS];
  for (const src of films) assert.ok(fs.existsSync(at(lightOf(src))), src);
  assert.equal(lightOf("./assets/media/moments/whale.mp4"), "./assets/media/moments/whale.mp4");
});
test("the opening captions follow the voice, one after another", () => {
  const { captions } = CUTAWAY_EVENTS.ev_start_film;
  assert.ok(captions.filter((c) => c.speaker).every((c) => c.end <= 7), "the talking is over by six seconds");
  for (let i = 1; i < captions.length; i++) assert.ok(captions[i].start >= captions[i - 1].end);
});
test("the page is published with everything it asks for", () => {
  const yml = fs.readFileSync(at(".github/workflows/pages.yml"), "utf8");
  const html = fs.readFileSync(at("index.html"), "utf8");
  for (const f of ["sw.js", "game.webmanifest"]) assert.ok(yml.includes(f) && fs.existsSync(at(f)), f);
  for (const icon of JSON.parse(fs.readFileSync(at("game.webmanifest"), "utf8")).icons) assert.ok(fs.existsSync(at(icon.src)), icon.src);
  assert.match(html, /og:image" content="https:\/\/westkitty\.github\.io\/Westcat_Goes_East\/assets\/ui\/link_preview\.jpg/);
  assert.ok(fs.statSync(at("assets/ui/link_preview.jpg")).size < 300_000);
});

test("online shell requests revalidate while offline fallback and image caching survive", async () => {
  const { runInNewContext } = await import("node:vm");
  const handlers = new Map(), fetches = [];
  let fail = false;
  const response = { status: 200, clone() { return this; } };
  const cached = { fromCache: true };
  runInNewContext(fs.readFileSync(at("sw.js"), "utf8"), {
    URL, Response,
    self: { location: { origin: "https://example.test" }, addEventListener: (name, cb) => handlers.set(name, cb) },
    caches: { open: async () => ({ put: async () => {}, match: async () => cached }) },
    fetch: async (req, options) => {
      fetches.push([req.url, options?.cache ?? null]);
      if (fail) throw Error("offline");
      return response;
    },
  });
  async function request(path, mode = "cors") {
    let pending;
    handlers.get("fetch")({
      request: { method: "GET", url: "https://example.test/" + path, mode, headers: new Headers() },
      waitUntil() {},
      respondWith(p) { pending = p; },
    });
    return pending;
  }
  for (const path of ["index.html", "app.js", "src/ui/fullscreen.js", "styles.css", "assets/manifest.json"]) {
    assert.equal(await request(path), response);
    assert.equal(fetches.at(-1)[1], "no-cache");
  }
  await request("", "navigate"); assert.equal(fetches.at(-1)[1], "no-cache");
  await request("assets/smudge.png"); assert.equal(fetches.at(-1)[1], null);
  fail = true;
  assert.equal(await request("index.html", "navigate"), cached);
  assert.equal(await request("assets/smudge.png"), cached);
});
