/**
 * Pictures of the buttons he is actually holding. PlayStation shapes, Xbox letters, his own keys,
 * or a thumb. Whatever he touches next, every picture on the screen changes with it.
 */
import { keyName, keysFor } from "./keybinds.js";
import { padFace, padFor } from "./padbinds.js";

const INK = "#1c1626";
const PAD = {
  playstation: { jump: "cross", yowl: "square", dash: "triangle", back: "circle", confirm: "cross", photo: "L3", pause: "OPT", move: "stick" },
  xbox: { jump: "A", yowl: "X", dash: "Y", back: "B", confirm: "A", photo: "LS", pause: "≡", move: "stick" },
};
const SAID = { cross: "Cross", square: "Square", triangle: "Triangle", circle: "Circle", A: "A", B: "B", X: "X", Y: "Y", L3: "left stick click", LS: "left stick click", OPT: "Options", "≡": "Menu", stick: "left stick" };
const TINT = { cross: "#8fb8ff", square: "#f0a0d8", triangle: "#7fe0b0", circle: "#ff9a94", A: "#9be08a", B: "#ff9a94", X: "#8fb8ff", Y: "#ffe08a" };
const THUMB = { jump: "JUMP", yowl: "YOWL", dash: "DASH", run: "RUN", back: "Back", confirm: "Tap", photo: "Photo", pause: "⏸", move: "◀▶" };
const FIXED = { back: "Esc", confirm: "Enter", photo: "F", move: "← →" };

let hands = "keys"; // "playstation" | "xbox" | "keys" | "touch"
let binds = {};
let pads = {};
export const getHands = () => hands;
/** True when something changed, so whoever asked can redraw. */
export function setHands(next, keybinds = {}, padbinds = {}) {
  const same = next === hands && JSON.stringify([keybinds, padbinds]) === JSON.stringify([binds, pads]);
  hands = next;
  binds = keybinds;
  pads = padbinds;
  return !same;
}
export const handsFor = (mode, isPlayStation) => (mode === "gamepad" ? (isPlayStation ? "playstation" : "xbox") : mode === "touch" ? "touch" : "keys");

/** What is on the button: a shape, a letter, a key. */
export function faceOf(action, h = hands, b = binds) {
  if (PAD[h]) return ["jump", "yowl", "dash", "run"].includes(action) ? padFace(h, padFor(pads, action)[0]) : PAD[h][action] || "";
  if (h === "touch") return THUMB[action] || "";
  return FIXED[action] || keyName(keysFor(b, action)[0] || "");
}
export const sayFace = (face) => SAID[face] || face;
export const sayButton = (action, h = hands) => sayFace(faceOf(action, h));

const narrow = (text) => Math.max(14, text.length * 7 + 8);
const round = (face, h) => Boolean(PAD[h]) && (Boolean(TINT[face]) || face === "stick"); // a keyboard has an X as well
const widthOf = (face, h) => (round(face, h) ? 14 : narrow(face));
/** Drawn 14 pixels high with its left edge at x. Returns how wide it was. */
export function drawButton(ctx, action, x, y, h = hands, face = faceOf(action, h)) {
  const w = widthOf(face, h);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.lineWidth = 2;
  if (round(face, h)) {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(7, 7, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ctx.fillStyle = TINT[face] || "#e8e4f0";
    ctx.beginPath();
    if (face === "cross") { ctx.moveTo(4, 4); ctx.lineTo(10, 10); ctx.moveTo(10, 4); ctx.lineTo(4, 10); }
    else if (face === "square") ctx.rect(4, 4, 6, 6);
    else if (face === "circle") ctx.arc(7, 7, 3.4, 0, Math.PI * 2);
    else if (face === "triangle") { ctx.moveTo(7, 3); ctx.lineTo(11, 10); ctx.lineTo(3, 10); ctx.closePath(); }
    else if (face === "stick") { ctx.arc(7, 7, 2.4, 0, Math.PI * 2); ctx.fill(); }
    if (face.length > 1) ctx.stroke();
    else {
      ctx.font = '12px "Smudge", monospace';
      ctx.textAlign = "center";
      ctx.fillText(face, 7.5, 11);
    }
  } else {
    // A key has a lip along the bottom. A thumb button is round at the ends.
    ctx.fillStyle = INK;
    ctx.fillRect(0, 0, w, 14);
    ctx.fillStyle = h === "touch" ? "#45e0d0" : "#fbf3df";
    ctx.fillRect(1, 1, w - 2, h === "touch" ? 12 : 10);
    ctx.fillStyle = INK;
    ctx.font = '12px "Smudge", ui-monospace, monospace';
    ctx.textAlign = "center";
    ctx.fillText(face, w / 2 + 0.5, 10);
  }
  ctx.restore();
  return w;
}

const drawn = new Map();
/** The same picture for a page of words. */
export const padImg = (button, h) => buttonImg("", h, padFace(h, button));
export function buttonImg(action, h = hands, face = faceOf(action, h)) {
  const key = `${h}|${face}`;
  if (!drawn.has(key)) {
    const c = document.createElement("canvas");
    c.width = widthOf(face, h) * 3;
    c.height = 42;
    const g = c.getContext("2d");
    g.scale(3, 3);
    drawButton(g, action, 0, 0, h, face);
    drawn.set(key, c.toDataURL());
  }
  return `<img class="hand" src="${drawn.get(key)}" alt="${sayFace(face)}">`;
}

/** "Hold Jump to go higher" as pieces: words, and the buttons that belong in front of them. */
const NAMED = /\b(Jump|Dash|Yowl|Run)\b|\(X\)/g;
/** "Double Jump" is a thing he can do, not a button. Checked by hand: a look-behind stops the whole game opening on early macOS 13. */
const NOT_A_BUTTON = /(Double|Air|The) $/;
export function pieces(text) {
  const out = [];
  let from = 0;
  for (const m of text.matchAll(NAMED)) {
    if (m[1] && NOT_A_BUTTON.test(text.slice(0, m.index))) continue;
    if (m.index > from) out.push({ text: text.slice(from, m.index) });
    out.push({ action: m[1] ? m[1].toLowerCase() : "yowl" });
    from = m[1] ? m.index : m.index + m[0].length;
  }
  if (from < text.length) out.push({ text: text.slice(from) });
  return out;
}
const safe = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
export const withButtons = (text) => pieces(text).map((p) => (p.action ? `${buttonImg(p.action)} ` : safe(p.text))).join("");
