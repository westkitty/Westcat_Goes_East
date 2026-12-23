/**
 * Cuts the one-minute trailer from the real game. Nothing in it is mocked up: the game footage is
 * frames saved from the running game, the films are the approved ones, and the words are in the game's own lettering.
 *   node tools/make_trailer.mjs <folder of c_NAME_0000.jpg frames> <out.mp4>
 * Local only. It does not post anything anywhere.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [frames, out] = process.argv.slice(2);
if (!frames || !out) throw new Error("usage: make_trailer.mjs <frames folder> <out.mp4>");
const work = mkdtempSync(join(tmpdir(), "trailer-"));
const FONT = "assets/font/smudge.ttf";
const SONG = "assets/music/15_Everybody_Loves_Smudge.mp3";
const run = (cmd, args) => execFileSync(cmd, args, { stdio: ["ignore", "pipe", "inherit"] });

/** Cards, films and play, in order. Play is [name, first frame, frames]. */
const CUT = [
  { card: "There was a meeting.", secs: 1.8 },
  { film: "assets/media/start.mp4", from: 3, secs: 4.2, loud: 1 },
  { card: "He left.", secs: 1.6 },
  { play: "domino", from: 20, n: 84 }, { play: "town", from: 0, n: 75 }, { play: "caboose", from: 30, n: 105 },
  { card: "They would like him back.", secs: 1.9 },
  { film: "assets/media/business/03_rope_4s.mp4", from: 0.4, secs: 2.8, loud: 1 },
  { play: "salmon", from: 40, n: 90 }, { play: "otter", from: 30, n: 84 }, { play: "flood", from: 70, n: 105 }, { play: "squirrel", from: 15, n: 84 }, { play: "fogtrain", from: 30, n: 96 },
  { card: "Somebody else would like a word.", secs: 1.9 },
  { play: "owl", from: 4, n: 96 }, { play: "dive", from: 20, n: 105 }, { play: "eclipse", from: 10, n: 96 },
  { film: "assets/media/timbit_catch.mp4", from: 0.2, secs: 2.6, loud: 1 },
  { play: "lanterns", from: 40, n: 105 }, { play: "whale", from: 18, n: 72 },
  { play: "cover", from: 0, n: 138, out: 0.9 },
];

const VIDEO = ["-r", "30", "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-pix_fmt", "yuv420p", "-an"];
const parts = [];
const voices = [];
let at = 0;
CUT.forEach((c, i) => {
  const to = join(work, `${String(i).padStart(2, "0")}.mp4`);
  let secs = c.secs;
  if (c.play) {
    secs = c.n / 30;
    run("ffmpeg", ["-v", "error", "-y", "-framerate", "30", "-start_number", String(c.from), "-i", join(frames, `c_${c.play}_%04d.jpg`), "-frames:v", String(c.n), "-vf", `scale=1280:720:flags=neighbor,setsar=1${c.out ? `,fade=t=out:st=${secs - c.out}:d=${c.out}` : ""}`, ...VIDEO, to]);
  } else if (c.film) {
    run("ffmpeg", ["-v", "error", "-y", "-ss", String(c.from), "-t", String(secs), "-i", c.film, "-vf", "fps=30,scale=1280:720,setsar=1", ...VIDEO, to]);
    voices.push({ ...c, at });
  } else {
    const still = join(work, `card${i}.png`);
    run("magick", ["-size", "1280x720", "xc:#100e1c", "+antialias", "-font", FONT, "-pointsize", "48", "-fill", "#fff3dc", "-gravity", "center", "-annotate", "0", c.card, still]);
    run("ffmpeg", ["-v", "error", "-y", "-loop", "1", "-t", String(secs), "-i", still, "-vf", "setsar=1", ...VIDEO, to]);
  }
  at += secs;
  parts.push(to);
});
writeFileSync(join(work, "list.txt"), parts.map((p) => `file '${p}'`).join("\n"));

// One song under all of it (it is made to loop). It ducks while the films speak, then fades.
const total = at;
const inputs = voices.flatMap((v) => ["-ss", String(v.from), "-t", String(v.secs), "-i", v.film]);
const quiet = voices.map((v) => `between(t,${v.at.toFixed(2)},${(v.at + v.secs).toFixed(2)})`).join("+");
const mix = [
  `[1:a]atrim=0:${total},volume='if(${quiet},0.3,0.8)':eval=frame,afade=t=in:d=0.4,afade=t=out:st=${total - 2.6}:d=2.6[m]`,
  ...voices.map((v, i) => `[${i + 2}:a]afade=t=in:d=0.1,afade=t=out:st=${(v.secs - 0.25).toFixed(2)}:d=0.25,adelay=${Math.round(v.at * 1000)}:all=1[v${i}]`),
  `[m]${voices.map((_, i) => `[v${i}]`).join("")}amix=inputs=${voices.length + 1}:normalize=0:duration=first,loudnorm=I=-16:TP=-1.5,aresample=48000[a]`,
].join(";");
run("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", join(work, "list.txt"), "-stream_loop", "-1", "-i", SONG, ...inputs, "-filter_complex", mix, "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-crf", "24", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-t", String(total), "-movflags", "+faststart", out]);
rmSync(work, { recursive: true, force: true });
console.log(`${out}: ${total.toFixed(1)} s`);
