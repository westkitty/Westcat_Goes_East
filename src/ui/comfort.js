/**
 * How it sits on the screen and in the hands: the size of the picture, what is painted round it,
 * how bright it is, where the touch buttons are, and the three journeys.
 */
import { drawCast } from "../game/cast.js";
import { setPlain } from "../game/lettering.js";
import { totals } from "../game/rewards.js";
import { cleanPlaces } from "./storage.js";
import { buttonImg, getHands, sayButton, sayFace } from "./hands.js";
import { keyName, keysFor } from "./keybinds.js";
import { padFace, padFor } from "./padbinds.js";

/** The biggest the picture can be. Whole pixels when that is asked for, or when it costs almost nothing. */
export function fit(width, height, dpr = 1, exact = false) {
  const most = Math.min(width / 640, height / 360) * dpr;
  const whole = Math.floor(most);
  const k = whole >= 1 && (exact || whole / most > 0.94) ? whole : most;
  return { w: (640 * k) / dpr, h: (360 * k) / dpr, whole: Number.isInteger(k) };
}
export function fitStage(settings) {
  const shell = document.getElementById("app");
  const stage = shell?.querySelector(".stage-frame");
  if (!stage) return;
  const upright = window.matchMedia("(max-width: 720px) and (orientation: portrait)").matches;
  const pad = getComputedStyle(shell);
  const inside = (a, b) => (parseFloat(pad[a]) || 0) + (parseFloat(pad[b]) || 0);
  const box = fit(shell.clientWidth - inside("paddingLeft", "paddingRight"), shell.clientHeight - inside("paddingTop", "paddingBottom"), window.devicePixelRatio || 1, settings.pictureSize === "exact");
  stage.style.width = upright ? "" : `${box.w}px`;
  stage.style.height = upright ? "" : `${box.h}px`;
  // Words grow with the picture, so a big screen isn't a big picture with tiny writing on it.
  document.documentElement.style.fontSize = upright ? "" : `${Math.max(16, Math.min(40, (box.w / 1280) * 16)).toFixed(2)}px`;
}

const HOURS = [[5, 8], [10, 3], [17, 1], [20, 6], [22, 7], [24, 8]];
export const skyAt = (hour) => HOURS.find(([until]) => hour < until)[1];
let around = "";
/** What is painted outside the frame: the place he is in, or the sky at whatever time it really is. */
export function paintOutside(place) {
  const file = place > 0 ? `view_${place}` : `sky_${skyAt(new Date().getHours())}`;
  if (file === around) return;
  around = file;
  const s = document.documentElement.style;
  s.setProperty("--outside", `url("./assets/showstoppers/${file}.png")`);
  s.setProperty("--outside-tall", 'url("./assets/showstoppers/cover_background_tall.png")');
}

export function applyLook(settings) {
  setPlain(settings.easyRead);
  document.body.classList.toggle("easy-read", Boolean(settings.easyRead));
  document.body.dataset.words = settings.captionSize || "medium";
  document.documentElement.style.setProperty("--bright", settings.brightness === 100 ? "none" : `brightness(${settings.brightness / 100})`);
}

/* ---------- Touch buttons ---------- */
const HOLDERS = { pad: "tc-pad", run: "tc-run", dash: "tc-dash", yowl: "tc-yowl", jump: "tc-jump" };
export function placeButtons(settings) {
  const places = cleanPlaces(settings.touchPlaces);
  const nav = document.getElementById("touch-controls");
  nav.style.setProperty("--thumb", settings.touchSize || 1);
  for (const [id, el] of Object.entries(HOLDERS)) {
    const node = document.getElementById(el);
    const p = places[id];
    node.classList.toggle("is-placed", Boolean(p));
    node.style.left = p ? `${p.x}%` : "";
    node.style.top = p ? `${p.y}%` : "";
  }
}
/** Drag any of them. Returns how to stop. */
export function moveButtons(settings, changed) {
  const nav = document.getElementById("touch-controls");
  nav.classList.remove("hidden");
  nav.classList.add("is-moving");
  let held = null;
  const whose = (el) => Object.entries(HOLDERS).find(([, id]) => el.closest?.(`#${id}`))?.[0];
  const down = (e) => {
    const id = whose(e.target);
    if (!id) return;
    e.preventDefault();
    e.stopPropagation();
    const r = document.getElementById(HOLDERS[id]).getBoundingClientRect();
    held = { id, dx: e.clientX - r.left - r.width / 2, dy: e.clientY - r.top - r.height / 2, w: r.width, h: r.height };
  };
  const move = (e) => {
    if (!held) return;
    const f = nav.getBoundingClientRect();
    const keep = (v, half, full) => Math.max(half, Math.min(full - half, v));
    const x = keep(e.clientX - held.dx - f.left, held.w / 2, f.width);
    const y = keep(e.clientY - held.dy - f.top, held.h / 2, f.height);
    settings.touchPlaces = cleanPlaces({ ...settings.touchPlaces, [held.id]: { x: (x / f.width) * 100, y: (y / f.height) * 100 } });
    placeButtons(settings);
  };
  const up = () => {
    if (held) changed();
    held = null;
  };
  nav.addEventListener("pointerdown", down, true);
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  return () => {
    nav.classList.remove("is-moving");
    nav.removeEventListener("pointerdown", down, true);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
  };
}

/* ---------- How to play, for whatever is in his hands ---------- */
export function howToPlay(binds, padbinds = {}) {
  const h = getHands();
  const pad = h === "playstation" || h === "xbox";
  const padMore = (id) => {
    const rest = padFor(padbinds, id).slice(1).map((b) => sayFace(padFace(h, b)));
    return rest.length ? `Also ${rest.join(" or ")}.` : "";
  };
  const keys = (id) => keysFor(binds, id).map(keyName).join(" or ");
  const row = (action, name, what) => `<div class="how-row">${buttonImg(action)}<div><strong>${name}</strong><span>${what}</span></div></div>`;
  const more = (id) => keysFor(binds, id).slice(1).map(keyName).join(" or ");
  const also = (id, other) => (pad ? other : h === "touch" || !more(id) ? "" : `Also ${more(id)}.`);
  return [
    row("move", "Walk and climb", pad ? "The left stick, or the D-pad." : h === "touch" ? "Arrows on the left." : `${keys("left")}, ${keys("right")}. Up and down to climb.`),
    row("jump", "Jump", `Hold it to go higher. ${also("jump", "")}`),
    row("yowl", "Yowl", `Loud. Some things answer. ${also("yowl", padMore("yowl"))}`),
    row("dash", "Dash", `He finds this in Duncan. ${also("dash", `${padMore("dash")} Or flick the right stick.`)}`),
    row("run", "Run", h === "touch" ? "Tap it and he goes a third faster. Tap again to walk." : `Hold it and he goes a third faster. ${also("run", padMore("run"))}`),
    h === "touch" ? "" : row("photo", "Take a picture", "Everything holds still for it."),
    row("pause", "Pause", "The map, and the way out."),
    `<p class="results-summary">Down while running slides under things. Sitting still is also allowed.</p>`,
  ].join("");
}
export const hintLine = () => {
  const h = getHands();
  if (h === "touch") return "Tap what you want";
  return `${buttonImg("move")} Move ${buttonImg("confirm")} Choose ${buttonImg("back")} Back`;
};
export const beginLine = () => ({ touch: "Tap to begin", keys: "Click or press a key to begin" })[getHands()] || `Press ${sayButton("confirm")} to begin`;
export const confirmFace = () => (getHands() === "keys" ? "↵" : buttonImg("confirm"));

/* ---------- Three journeys ---------- */
export function slotCards(slots, { nameOf, placeOf, choose }) {
  return slots.map((s) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `slot-card${s.here ? " is-here" : ""}`;
    btn.dataset.slot = s.n;
    const place = s.empty || s.corrupt ? 0 : placeOf(s.save);
    const shot = document.createElement("img");
    shot.className = "shelf-still";
    shot.alt = "";
    if (place) shot.src = `./assets/showstoppers/view_${place}.png`;
    const words = document.createElement("span");
    const line = (tag, text) => words.append(Object.assign(document.createElement(tag), { textContent: text }));
    line("strong", s.corrupt ? "Can't be read" : s.empty ? "Empty" : nameOf(s.save));
    if (s.corrupt) line("small", "It has been left alone.");
    else if (s.empty) line("small", "Start from the meeting.");
    else {
      const t = totals(s.save);
      line("small", `${t.percent}% of the valley, ${t.fish} fish${s.save.progress.campaign.journey > 1 ? ". Second journey" : ""}`);
      if (s.at) line("small", new Date(s.at).toLocaleDateString(undefined, { day: "numeric", month: "long" }));
    }
    if (s.here) line("em", "This one");
    btn.append(place ? shot : Object.assign(document.createElement("span"), { className: "shelf-still is-empty" }), words);
    btn.disabled = s.corrupt;
    btn.addEventListener("click", () => choose(s));
    return btn;
  });
}

/* ---------- The first four questions ---------- */
/** One dark corner with a cat in it, one ordinary one, one bright one. */
export function drawSetup(canvas, picture, brightness, t, calm) {
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  canvas.style.filter = brightness === 100 ? "none" : `brightness(${brightness / 100})`;
  const third = canvas.width / 3;
  [["view_4", "rgba(4, 5, 14, 0.9)"], ["view_3", ""], ["view_6", "rgba(255, 246, 220, 0.42)"]].forEach(([id, over], i) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(i * third, 0, third - 4, canvas.height);
    ctx.clip();
    const img = picture(`ss_${id}`);
    ctx.fillStyle = "#2a3a34";
    ctx.fillRect(i * third, 0, third, canvas.height);
    if (img) ctx.drawImage(img, 200, 90, 420, 294 - 24, i * third, 0, third, canvas.height);
    drawCast(ctx, "smudge", "idle", calm ? 9 : t + i, i * third + third / 2, canvas.height - 14, { scaleX: 2, scaleY: 2 });
    ctx.fillStyle = over || "rgba(0,0,0,0)";
    ctx.fillRect(i * third, 0, third, canvas.height);
    ctx.restore();
  });
}
