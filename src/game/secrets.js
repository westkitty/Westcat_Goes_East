/**
 * One small thing in each place that has nothing to do with getting east. No arrow points at
 * them. `how`: "sit" keeps still on it, "yowl" shouts near it, "touch" can't leave it alone.
 */
const INK = "#1c1626";
export const SECRETS = {
  office: { key: "office1", x: 1500, y: 136, how: "sit", art: "laptop", line: "kkkkkkkkkkkkjjjjjj;;;;;; REPLY ALL." },
  downtown: { key: "duncan5", x: 1342, y: 208, how: "sit", art: "box", line: "Free box. At home he has a bed that cost ninety dollars." },
  river: { key: "river1", x: 1236, y: 306, how: "yowl", art: "duck", line: "The duck will be taking this up with its manager." },
  trees: { key: "trees3", x: 170, y: 868, how: "yowl", art: "hole", line: "Somebody in the tree says: \"Occupied.\"" },
  trestle: { key: "trestle1", x: 1750, y: 304, how: "touch", art: "button", line: "It said not to. That was the whole reason." },
  owl_finale: { key: "owl1", x: 780, y: 490, how: "sit", art: "book", line: "\"How to Catch a Cat. Chapter One: Is It a Cat?\" Somebody has underlined a lot of it." },
  epilogue: { key: "bay", x: 5075, y: 208, how: "sit", art: "smore", line: "And that's how you get the name." },
};
const STILL_FOR = 1.1;

export const secretIn = (level) => {
  const s = SECRETS[level.levelId];
  return s && s.key === level.key ? s : null;
};

/** Where to nudge the camera, while it is still a secret. */
export const secretHint = (state) => {
  const s = secretIn(state.level);
  return s && !state.secret?.found ? s : null;
};

/** Returns the secret on the step it is found, and null on every other. */
export function stepSecret(state, input, dt) {
  const s = secretIn(state.level);
  if (!s) return null;
  const mine = (state.secret ??= { wait: 0, found: false, t: 0 });
  if (mine.found) {
    mine.t += dt;
    return null;
  }
  const { player } = state;
  const dx = player.x + player.w / 2 - s.x;
  const dy = player.y + player.h - s.y;
  let got = false;
  if (s.how === "yowl") got = Boolean(input.yowlPressed) && Math.abs(dx) < 130 && Math.abs(dy) < 120;
  else if (Math.abs(dx) < 24 && Math.abs(dy) < 6 && player.onGround) {
    mine.wait = s.how === "touch" ? STILL_FOR : Math.abs(player.vx) < 12 ? mine.wait + dt : 0;
    got = mine.wait >= STILL_FOR;
  } else mine.wait = 0;
  if (!got) return null;
  mine.found = true;
  return s;
}

const DRAW = {
  laptop(b, g, found, t) {
    b(INK, -20, -5, 40, 6); b("#9aa6b8", -19, -4, 38, 3); b("#5d6a80", -15, -4, 30, 1);
    b(INK, 13, -28, 5, 25); b("#aab7c8", 14, -27, 3, 22); // the lid, side on
    if (!found) return;
    const n = Math.min(6, Math.floor(t * 8));
    for (let i = 0; i < n; i++) { const up = ((t * 26 + i * 9) % 54); g.globalAlpha = 1 - up / 54; b("#fbf3df", -14 + i * 6 + Math.sin(up * 0.2 + i) * 3, -34 - up, 9, 7); b("#c8563f", -13 + i * 6 + Math.sin(up * 0.2 + i) * 3, -33 - up, 4, 2); }
  },
  box(b, g, found) {
    b(INK, -25, -21, 50, 22); b("#b9854f", -23, -19, 46, 18); b("#d6a468", -23, -19, 46, 3); b("#8d6136", -23, -4, 46, 3); b("#e8d3a4", -4, -19, 8, 18);
    b(INK, -33, -23, 10, 4); b(INK, 23, -23, 10, 4); b("#d6a468", -32, -22, 8, 2); b("#d6a468", 24, -22, 8, 2);
    g.fillStyle = INK; g.font = "bold 8px monospace"; g.textAlign = "center";
    b("#fbf3df", -21, -14, 42, 10); g.fillText(found ? "TAKEN" : "FREE", 0, -6);
  },
  duck(b, g, found, t, calm) {
    const bob = calm ? 0 : Math.round(Math.sin(t * 2.2) * 2);
    const hop = found && t < 0.5 && !calm ? -Math.round(Math.sin(t * 6.28) * 16) : 0;
    const y = bob + hop - 4;
    b(INK, -13, y - 11, 25, 13); b(INK, 2, y - 22, 14, 14); b("#ffd447", -11, y - 9, 21, 9); b("#ffd447", 4, y - 20, 10, 11); b("#f0a92e", -11, y - 2, 21, 2); b("#ffe894", -7, y - 8, 9, 3);
    b(INK, 13, y - 16, 8, 5); b("#ff8a3c", 14, y - 15, 6, 3); b(INK, 9, y - 17, 2, 3);
    if (found && t < 3) { b("#fff", 24, y - 34, 3, 9); b("#fff", 24, y - 23, 3, 3); }
  },
  hole(b, g, found, t, calm) {
    g.fillStyle = "#2b160d"; g.beginPath(); g.ellipse(0, 0, 22, 28, 0, 0, 7); g.fill();
    g.fillStyle = "#120a0a"; g.beginPath(); g.ellipse(1, 2, 17, 23, 0, 0, 7); g.fill();
    const shut = !calm && t % 3.4 > 3.2;
    for (const x of found ? [-9, 5] : [-7, 5]) b("#ffd447", x, shut ? 1 : -3, found ? 7 : 5, shut ? 2 : found ? 9 : 5), shut || b("#120a0a", x + 2, -1, 2, 4);
    if (found) { b(INK, -21, 12, 42, 13); b("#fbf3df", -19, 14, 38, 9); g.fillStyle = INK; g.font = "bold 7px monospace"; g.textAlign = "center"; g.fillText("OCCUPIED", 0, 21); }
  },
  button(b, g, found, t) {
    b(INK, -12, -8, 24, 9); b("#5a6472", -10, -6, 20, 6); b("#7f8b9b", -10, -6, 20, 2);
    b(INK, -8, found ? -10 : -14, 16, found ? 3 : 7); b("#d9415d", -6, found ? -9 : -12, 12, found ? 2 : 5); if (!found) b("#ff8b9b", -5, -12, 6, 2);
    b(INK, 52, -34, 3, 35); b(INK, 32, -52, 44, 20); b("#fbf3df", 34, -50, 40, 16);
    g.fillStyle = "#a3213c"; g.font = "bold 7px monospace"; g.textAlign = "center"; g.fillText(found ? "OH," : "DO NOT", 54, -43); g.fillText(found ? "SMUDGE." : "PUSH", 54, -36);
    if (found && t < 2.6) for (let i = 0; i < 14; i++) { g.globalAlpha = Math.max(0, 1 - t / 2.6); b(["#ffd447", "#45e0d0", "#ff8fc0", "#fbf3df"][i % 4], (i - 7) * 6 + Math.sin(t * 5 + i) * 4, -20 - Math.sin(Math.min(1, t) * 1.9) * (40 + (i % 5) * 9) + t * t * 14, 4, 4); }
  },
  book(b, g, found) {
    b(INK, -20, -7, 40, 8); b("#2f4f7a", -18, -2, 36, 2); b("#fbf3df", -18, -6, 17, 4); b("#efe3c4", 1, -6, 17, 4); b(INK, -1, -7, 2, 7);
    b("#c8563f", -14, -5, 9, 1); b("#8a8272", 4, -5, 10, 1);
    const y = found ? -9 : -8; // reading glasses, for a very large face
    b("#45e0d0", 22, y, 8, 8); b("#45e0d0", 33, y, 8, 8); b("#0f2740", 24, y + 2, 4, 4); b("#0f2740", 35, y + 2, 4, 4); b("#45e0d0", 30, y + 3, 3, 2);
  },
  smore(b, g, found, t, calm) {
    b(INK, -15, -11, 30, 12); b("#4a4f5c", -13, -9, 26, 9); b("#6b7280", -13, -9, 26, 2);
    for (let i = 0; i < 5; i++) { const h = calm ? 5 : 4 + Math.round(3 * Math.abs(Math.sin(t * 9 + i * 1.7))); b("#ff8a3c", -11 + i * 5, -10 - h, 3, h); b("#ffd447", -10 + i * 5, -10 - h / 2, 1, h / 2); }
    b("#8a5a33", 20, -30, 2, 31); b("#8a5a33", 0, -30, 22, 2); // the stick
    b(INK, -7, -36, 13, 12); b(found ? "#e9c48e" : "#fffaf0", -5, -34, 9, 8);
    if (!found) return;
    const y = -58 + (calm ? 0 : Math.round(Math.sin(t * 3) * 2));
    b(INK, -14, y - 1, 28, 18); b("#c98a45", -12, y + 1, 24, 4); b("#fffaf0", -13, y + 5, 26, 4); b("#4b2814", -12, y + 9, 24, 2); b("#c98a45", -12, y + 11, 24, 4);
  },
};
/** `front` is the second pass, after the cat: only the box, so he is properly in it. */
export function drawSecret(ctx, state, cam, vw, front) {
  const s = secretIn(state.level);
  if (!s) return;
  const x = Math.round(s.x - cam.x);
  if (x < -80 || x > vw + 80) return;
  if (front !== (s.art === "box")) return;
  const mine = state.secret;
  ctx.save();
  ctx.translate(x, Math.round(s.y - cam.y));
  const b = (color, bx, by, w, h) => { ctx.fillStyle = color; ctx.fillRect(Math.round(bx), Math.round(by), Math.round(w), Math.round(h)); };
  DRAW[s.art](b, ctx, Boolean(mine?.found), mine?.found ? mine.t : state.elapsed, Boolean(state.settings?.reducedMotion));
  ctx.restore();
}
