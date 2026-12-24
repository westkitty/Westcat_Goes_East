/**
 * Makes every noise the game has, one at a time, and looks for clicks: a sound that starts or stops
 * with a jump in it. Also joins two songs and measures how far apart their beats are.
 *   node tools/play/sound.mjs 8792
 */
import { check, finish, run, send, sleep, PORT } from "./chrome.mjs";

await send("Page.navigate", { url: `http://127.0.0.1:${PORT}/tools/play/room.html?blank` });
await sleep(800);
await check("no noise starts or stops with a jump", async () => {
  const bad = await run(`const { createFoley, NOISES } = await import("/src/engine/foley.js"); const out = [];
    for (const [name, make] of Object.entries(NOISES)) {
      const rate = 44100; const c = new OfflineAudioContext(1, rate * 4, rate); const f = createFoley(c, c.destination);
      try { f.from({ first: true }, () => make(f)); } catch (e) { out.push(name + " threw " + e.message); continue; }
      const d = (await c.startRendering()).getChannelData(0);
      let top = 0; for (const v of d) top = Math.max(top, Math.abs(v));
      if (["voice", "alarm", "whistle"].includes(name)) continue; // made of square waves, which are nothing but jumps
      if (!top) { out.push(name + " is silent"); continue; }
      // A click is one step far bigger than the steps either side of it.
      let worst = 0, at = 0;
      for (let i = 12; i < d.length - 12; i++) { const s = Math.abs(d[i] - d[i - 1]); if (s < top * 0.2) continue; let near = 0; for (let k = 2; k < 12; k++) near = Math.max(near, Math.abs(d[i - k] - d[i - k - 1] || 0), Math.abs(d[i + k] - d[i + k - 1])); if (s / (near + top * 0.02) > worst) { worst = s / (near + top * 0.02); at = i / rate; } }
      if (worst > 4) out.push(name + " jumps x" + worst.toFixed(1) + " at " + at.toFixed(3) + " s");
      if (top > 1) out.push(name + " is too loud: " + top.toFixed(2));
    }
    return out;`);
  if (bad.length) throw new Error(bad.join("\n      "));
});
await check("a new song comes in on the old one's bar", async () => {
  const off = await run(`const real = window.AudioContext; let made; const starts = [];
    window.AudioContext = class extends real { constructor(...a) { super(...a); made = this; } createBufferSource() { const s = super.createBufferSource(); const go = s.start.bind(s); s.start = (w, o) => { if (s.buffer?.duration > 20) starts.push([w || this.currentTime, o]); return go(w, o); }; return s; } };
    const { createAudioEngine } = await import("/src/engine/audio.js"); const { MUSIC_TRACKS: T } = await import("/src/engine/music_loops.js");
    const a = createAudioEngine(() => ({ volume: 0, musicVolume: 1 })); a.resume?.(); a.unlock?.();
    const wait = (ms) => new Promise((r) => setTimeout(r, ms)); const out = [];
    const list = ["office", "downtown", "river", "boss", "trees"];
    for (const id of list) { await a.setBgmTheme(id); await wait(2600); }
    for (let i = 1; i < starts.length; i++) { const [w0, o0] = starts[i - 1], [w, o] = starts[i]; const p = T[list[i - 1]], q = T[list[i]]; const many = 1;
      const first = w + ((((q.first || 0) - o) % (60 / q.bpm)) + 60 / q.bpm) % (60 / q.bpm); const beat = ((o0 + first - w0 - (p.first || 0)) * p.bpm) / 60; out.push(Math.abs(beat - Math.round(beat)) * 60 / p.bpm); }
    return { starts, out, state: made?.state, n: starts.length };`);
  console.log("      seconds apart:", off.out.map((v) => v.toFixed(3)).join(" "), off.state, off.n, "songs");
  if (off.n < 5 || off.out.some((v) => v > 0.02)) throw new Error("not together");
});
await check("all ten songs open, are loud enough, and go round without a gap or a jump", async () => {
  const got = await run(`const { MUSIC_TRACKS: T } = await import("/src/engine/music_loops.js"); const c = new OfflineAudioContext(1, 48000, 48000); const out = [];
    for (const t of Object.values(T)) { const b = await c.decodeAudioData(await (await fetch(t.path)).arrayBuffer()); const d = b.getChannelData(0); const r = b.sampleRate;
      const loud = (a, z) => { let s = 0; const p = Math.max(0, a * r | 0), q = Math.min(d.length, z * r | 0); for (let i = p; i < q; i++) s += d[i] * d[i]; return Math.sqrt(s / Math.max(1, q - p)); };
      out.push({ id: t.id, length: +b.duration.toFixed(2), whole: +loud(t.loopStart, t.loopEnd).toFixed(3), end: +loud(t.loopEnd - 0.25, t.loopEnd).toFixed(3), start: +loud(t.loopStart, t.loopStart + 0.25).toFixed(3), jump: +Math.abs(d[(t.loopEnd * r | 0) - 1] - d[t.loopStart * r | 0]).toFixed(3), fits: t.loopEnd <= b.duration + 0.03 }); }
    return out;`);
  for (const t of got) console.log("     ", JSON.stringify(t));
  if (got.length !== 10 || got.some((t) => !t.fits || t.whole < 0.03 || t.jump > 0.3)) throw new Error("not all of them");
});
await check("one song at a time: the old one has stopped once the new one is in", async () => {
  const left = await run(`const real = window.AudioContext; const live = new Set();
    window.AudioContext = class extends real { createBufferSource() { const s = super.createBufferSource(); const go = s.start.bind(s); s.start = (w, o) => { if (s.buffer?.duration > 20) { live.add(s); s.addEventListener("ended", () => live.delete(s)); } return go(w, o); }; return s; } };
    const { createAudioEngine } = await import("/src/engine/audio.js?again"); const a = createAudioEngine(() => ({ volume: 0, musicVolume: 1 })); a.resume?.(); a.unlock?.(); const out = [];
    for (const id of ["office", "boss", "escape", "river", "bay", "sunrise"]) { await a.setBgmTheme(id); await new Promise((r) => setTimeout(r, 4200)); out.push([id, live.size]); } return out;`);
  console.log("      playing at once:", JSON.stringify(left));
  if (left.some(([, n]) => n !== 1)) throw new Error("more than one, or none");
});
finish();
