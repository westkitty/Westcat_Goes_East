/**
 * The real ones: recorded noises and voices, a small file each. Anything not here, or not yet
 * down, is made from scratch by foley.js as before, so nothing ever waits for a file.
 */
const takes = (name, n) => Array.from({ length: n }, (_, i) => `${name}_${i + 1}`);
/** noise in foley.js -> [which files, how loud, how much the pitch may wander]. A function picks by what was asked for. */
const STEPS = { wood: takes("step_wood", 2), dock: takes("step_wood", 2), stone: ["step_stone_1"], brick: ["step_stone_1"], snow: takes("step_snow", 2), gravel: ["step_gravel_1"] };
export const RECORDED = {
  step: [(n, under = "stone") => STEPS[under], 0.55, 0.14],
  thunder: [() => takes("thunder", 3), 0.8, 0.08], purr: [() => takes("purr", 3), 0.7, 0.03], yowl: [() => takes("meow", 3), 0.95, 0.05],
  paper: [() => takes("paper", 3), 0.7, 0.12], clang: [() => takes("clang", 3), 0.7, 0.1],
};
/** Who lives where, for the odd call from a long way off. */
export const LOCALS = {
  river: ["frog_1", "frog_2", "otter_1", "goose_1"], marsh: ["frog_1", "frog_2", "goose_2"], trees: ["squirrel_1", "crow_1", "squirrel_2"], canopy: ["crow_2", "squirrel_2", "crow_3"], hollow: ["hoot_1"],
  trestle: ["crow_1", "crow_3"], bluff: ["crow_2"], tzouhalem: ["crow_1", "hoot_1"], prevost: ["hoot_1"], estuary: ["gull_1", "gull_2"], bay: ["gull_1", "gull_2", "gull_3"],
};
/** Lines somebody has actually said out loud, by the words alone. */
export const SPOKEN = {
  "i only want my feather it makes the bridges its on your back": "say_owl1", "you broke my trees you took my feather you havent even noticed": "say_owl2",
  "its blue it glows its right behind you": "say_owl3", "please im very tired i only want my feather": "say_owl4", "but where are you going": "say_owl5",
  "dude what the fuck": "say_dude", "whee": "say_whee", "quarterly": "say_quarterly", "oh no": "say_ohno1", "oh no four": "say_ohno4", "sorry": "say_sorry1", "sorry four": "say_sorry4",
};
export const wordsOf = (line) => String(line || "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z]+/g, " ").trim();
export const LOOPS = { forest: "loop_forest", wind: "loop_wind", storm: "loop_wind", rain: "loop_rain" };
export const FILES = [...new Set([
  ...Object.values(STEPS).flat(), ...takes("thunder", 3), ...takes("purr", 3), ...takes("meow", 3), ...takes("paper", 3), ...takes("clang", 3),
  "get_smudged_1", "bark_1", "howl_1", ...takes("clap", 2), "blow_1", ...Object.values(LOCALS).flat(), ...Object.values(SPOKEN), ...Object.values(LOOPS),
])];
export const pathOf = (name) => `./assets/sounds/${name}.mp3`;

export function createRecordings(ctx) {
  const got = new Map();
  const last = new Map();
  let asked = false;
  return {
    /** One after another, behind everything else. A file that won't come is simply never used. */
    async load() {
      if (asked || typeof fetch === "undefined") return;
      asked = true;
      for (const name of FILES) {
        try {
          const r = await fetch(pathOf(name));
          if (r.ok) got.set(name, await ctx.decodeAudioData(await r.arrayBuffer()));
        } catch { /* foley.js has it */ }
      }
    },
    has: (name) => got.has(name),
    buffer: (name) => got.get(name),
    /** Never the same take twice running, if there is another. */
    pick(names) {
      const ready = (names || []).filter((n) => got.has(n));
      if (!ready.length) return null;
      const key = ready[0];
      const from = ready.length > 1 ? ready.filter((n) => n !== last.get(key)) : ready;
      const name = from[Math.floor(Math.random() * from.length)];
      last.set(key, name);
      return name;
    },
    play(name, out, { loud = 1, wander = 0, pan = 0, when = 0, loop = false } = {}) {
      const buffer = got.get(name);
      if (!buffer) return null;
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      src.buffer = buffer;
      src.playbackRate.value = 1 + (Math.random() - 0.5) * 2 * wander;
      gain.gain.value = loud;
      src.connect(gain);
      let end = gain;
      if (pan && ctx.createStereoPanner) {
        end = ctx.createStereoPanner();
        end.pan.value = Math.max(-1, Math.min(1, pan));
        gain.connect(end);
      }
      end.connect(out);
      if (loop) {
        src.loop = true;
        src.loopStart = 0.03;
        src.loopEnd = buffer.duration - 0.05;
      }
      src.start(ctx.currentTime + when);
      return { stop: (fade = 0.12) => { try { gain.gain.setTargetAtTime(0, ctx.currentTime, fade / 3); src.stop(ctx.currentTime + fade); } catch { /* already over */ } } };
    },
  };
}
