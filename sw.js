/**
 * Playing without a connection. The network always comes first, so nobody is ever stuck on an old
 * copy; whatever has been fetched once is kept, and used when there is no network to ask.
 */
const KEPT = "westcat-kept-v1";
const START = ["./", "./index.html", "./styles.css", "./app.js", "./src/engine/browser_compat.js", "./assets/manifest.json"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(KEPT).then((c) => c.addAll(START)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith("westcat-") && k !== KEPT).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

/** Films are asked for in slices. Cut the slice out of the whole one that was kept. */
async function slice(kept, range) {
  const whole = await kept.arrayBuffer();
  const [, from, to] = /bytes=(\d*)-(\d*)/.exec(range) || [];
  const start = from ? Number(from) : Math.max(0, whole.byteLength - Number(to));
  const end = from && to ? Math.min(Number(to), whole.byteLength - 1) : whole.byteLength - 1;
  if (!(start <= end)) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${whole.byteLength}` } });
  return new Response(whole.slice(start, end + 1), {
    status: 206,
    headers: { "Content-Type": kept.headers.get("Content-Type") || "video/mp4", "Content-Range": `bytes ${start}-${end}/${whole.byteLength}`, "Content-Length": String(end - start + 1), "Accept-Ranges": "bytes" },
  });
}

self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  const range = request.headers.get("range");
  e.respondWith((async () => {
    const box = await caches.open(KEPT);
    try {
      // Revalidate the mutable shell and module graph; a stale HTML response
      // combined with a newer app module can break the opening. Keep the
      // existing network-failure cache fallback and the player's saves.
      const shell = request.mode === "navigate" || /\.(?:html|m?js|css|json)$/i.test(new URL(request.url).pathname);
      const got = shell ? await fetch(request, { cache: "no-cache" }) : await fetch(request);
      if (got.status === 200) e.waitUntil(box.put(request.url, got.clone()).catch(() => {}));
      else if (got.status === 206) e.waitUntil(box.match(request.url).then((has) => has || fetch(request.url).then((w) => w.ok && box.put(request.url, w))).catch(() => {}));
      return got;
    } catch (err) {
      const kept = await box.match(request.url, { ignoreSearch: true }) || (request.mode === "navigate" ? await box.match("./index.html") : null);
      if (!kept) throw err;
      return range ? slice(kept, range) : kept;
    }
  })());
});
