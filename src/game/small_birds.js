/** Little brown birds, drawn once in the game's own pixels: sitting, looking round, and three beats of a wing. */
const INK = { k: "#1c1626", b: "#8a5a3a", d: "#5d3b2a", c: "#f1dfc0", y: "#e0a13c", w: "#ffffff" };
const POSES = {
  sit: ["...kkk....", "..kbbbkk..", "..kbkbkyk.", "kkkbbbckk.", "kddbbcck..", ".kkdbcck..", "...kkkk...", "...y.y...."],
  look: ["...kkk....", ".kkbbbk...", "kykbkbk...", ".kkbbbckk.", "kddbbcck..", ".kkdbcck..", "...kkkk...", "...y.y...."],
  up: ["..kk......", "..kdk.....", "..kddkkk..", "kkkddbbbk.", "kdddbbkbyk", ".kkbbcckk.", "...kkkk...", ".........."],
  mid: ["..........", "......kkk.", "kkkkkkbbbk", "kddddddkby", ".kkddbcckk", "...kkkkk..", "..........", ".........."],
  down: ["..........", "......kkk.", "kkkkkkbbbk", "kdddddbkby", ".kkddbccck", "...kddkkk.", "...kdk....", "...kk....."],
};
const made = {};
const BEAT = ["up", "mid", "down", "mid"];
function pose(name) {
  if (made[name]) return made[name];
  const c = Object.assign(document.createElement("canvas"), { width: 10, height: 8 });
  const g = c.getContext("2d");
  POSES[name].forEach((row, y) => [...row].forEach((p, x) => {
    if (p === ".") return;
    g.fillStyle = INK[p];
    g.fillRect(x, y, 1, 1);
  }));
  return (made[name] = c);
}

/** Feet at y. `flying` is 0 to 1; `seed` keeps a flock from flapping in step. */
export function drawBird(ctx, x, y, { flying = 0, facing = 1, t = 0, seed = 0, scale = 1.5 } = {}) {
  const beat = t * (9 + (seed % 3)) + seed * 1.7;
  const name = flying > 0.1 ? BEAT[Math.floor(beat) % 4] : Math.sin(t * 0.9 + seed * 2.4) > 0.6 ? "look" : "sit";
  const hop = flying > 0.1 ? 0 : Math.max(0, Math.sin(t * 1.7 + seed * 3.1) - 0.93) * 40;
  const w = 10 * scale;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y - hop));
  if (facing < 0) ctx.scale(-1, 1);
  ctx.drawImage(pose(name), Math.round(-w / 2), Math.round(-8 * scale), Math.round(w), Math.round(8 * scale));
  ctx.restore();
}
