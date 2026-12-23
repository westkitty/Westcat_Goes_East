/**
 * A photograph. Everything holds still, the words go away, and he can look around a bit, come
 * closer, choose a frame and keep it. Nothing in here touches the journey.
 */
import { named } from "./lettering.js";
import { drawSheet } from "./sheets.js";

export const FRAMES = ["No frame", "Instant", "Airmail", "Wooden", "Wanted"];
export const CLOSER = [1, 1.5, 2, 3];
const REACH = 260; // how far he can look from where he is
const INK = "#1c1626";

export const createPhoto = (camera) => ({ home: { x: camera.x, y: camera.y }, x: camera.x, y: camera.y, zoom: 0, frame: 0, flash: 0, t: 0, held: true });

/** Moves the view. The edges of the place, and about a room's width, are as far as it goes. */
export function stepPhoto(photo, pad, level, dt) {
  photo.t += dt;
  photo.flash = Math.max(0, photo.flash - dt * 2.2);
  const step = (260 / CLOSER[photo.zoom]) * dt;
  look(photo, level, pad.navX * step, pad.navY * step);
  // Whatever was down when he came in has to come up first.
  const down = pad.jumpHeld || pad.confirm || pad.enterPressed || pad.yowlHeld || pad.pause;
  if (photo.held) {
    photo.held = down;
    return null;
  }
  if (pad.pausePressed || pad.cancelPressed) return "leave";
  if (pad.confirmPressed || pad.enterPressed || (pad.inputMode !== "gamepad" && pad.jumpPressed && !pad.navY)) return "take";
  if (pad.dashPressed) return "frame";
  if (pad.yowlPressed) return "closer";
  return null;
}
export function look(photo, level, dx, dy) {
  const clamp = (v, a, b) => Math.max(Math.min(a, b), Math.min(Math.max(a, b), v));
  // Closer in, the same sum also has to let him reach the corners of what he could already see.
  const spare = (1 - 1 / CLOSER[photo.zoom]) / 2;
  photo.x = clamp(photo.x + dx, Math.max(-640 * spare, photo.home.x - REACH), Math.min(Math.max(0, level.width - 640) + 640 * spare, photo.home.x + REACH));
  photo.y = clamp(photo.y + dy, photo.home.y - 160, photo.home.y + 360 * spare); // there is nothing painted under the ground
}
export const nextFrame = (photo) => { photo.frame = (photo.frame + 1) % FRAMES.length; };
export function closer(photo, level) {
  photo.zoom = (photo.zoom + 1) % CLOSER.length;
  look(photo, level, 0, 0);
}

export function drawFrame(ctx, which, place, vw = 640, vh = 360) {
  const edge = (c, n) => {
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, vw, n);
    ctx.fillRect(0, vh - n, vw, n);
    ctx.fillRect(0, 0, n, vh);
    ctx.fillRect(vw - n, 0, n, vh);
  };
  const words = (s, x, y, size, color, align = "center") => {
    ctx.font = named(size);
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.fillText(s, x, y);
  };
  if (which === 1) {
    edge("#fbf3df", 18);
    ctx.fillRect(0, vh - 54, vw, 54);
    ctx.fillStyle = "#d8cbb0";
    ctx.fillRect(18, vh - 56, vw - 36, 2);
    words(place, vw / 2, vh - 20, 24, INK);
  } else if (which === 2) {
    edge("#fbf3df", 14);
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = i % 2 ? "#c8443c" : "#3d5a9c";
      const at = i * 24 + 6;
      if (at < vw) { ctx.fillRect(at, 3, 12, 8); ctx.fillRect(at, vh - 11, 12, 8); }
      if (at < vh) { ctx.fillRect(3, at, 8, 12); ctx.fillRect(vw - 11, at, 8, 12); }
    }
    drawSheet(ctx, "ss_stamps", 0, vw - 62, 96, { scale: 0.8 });
    ctx.fillStyle = "#fbf3df";
    ctx.fillRect(14, vh - 48, 330, 34);
    words(`Greetings from ${place}`, 24, vh - 25, 12, INK, "left");
  } else if (which === 3) {
    edge(INK, 22);
    edge("#6b3f22", 20);
    ctx.fillStyle = "#c98549";
    ctx.fillRect(3, 3, vw - 6, 3);
    ctx.fillRect(3, 3, 3, vh - 6);
    ctx.fillStyle = "#4a2914";
    ctx.fillRect(0, vh - 5, vw, 3);
    ctx.fillRect(vw - 5, 0, 3, vh);
    ctx.fillStyle = INK;
    ctx.fillRect(vw / 2 - 112, vh - 26, 224, 24);
    ctx.fillStyle = "#ffd447";
    ctx.fillRect(vw / 2 - 110, vh - 24, 220, 20);
    words(place, vw / 2, vh - 10, 12, INK);
  } else if (which === 4) {
    edge("#d8b98a", 26);
    ctx.fillRect(0, 0, vw, 74);
    ctx.fillRect(0, vh - 58, vw, 58);
    ctx.fillStyle = "rgba(107, 63, 34, 0.35)";
    for (let i = 0; i < 40; i++) ctx.fillRect((i * 97) % vw, i % 2 ? (i * 13) % 70 : vh - 54 + ((i * 7) % 50), 6 + (i % 5) * 4, 2);
    words("MISSING FROM A MEETING", vw / 2, 42, 24, "#4a2914");
    words("The legendary S'mores Cat", vw / 2, 62, 12, "#4a2914");
    words(`Last seen: ${place}. Do not chase.`, vw / 2, vh - 24, 12, "#4a2914");
  }
}
