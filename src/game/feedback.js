/**
 * What the player sees, hears and feels when something in the world moves.
 * Every sound here has a picture that says the same thing.
 */
import { triggerShake } from "./camera.js";
import { spawnFloatingText, spawnParticles } from "./entities.js";

const WOOD = "#e3bd8b";
const PAPER = "#fbf3df";

export function reactToWorld(state, events, audio, vibrate) {
  const { camera, particles, player, popups, rings, settings } = state;
  const calm = settings.reducedMotion;
  const { sfx } = audio;
  const shake = (mag, time) => triggerShake(camera, mag, time, calm);
  const spray = (e, color, n, speed) => spawnParticles(particles, e.x, e.y, color, calm ? Math.ceil(n / 3) : n, speed);
  const ring = (e, color, speed = 160) => rings.push({ x: e.x, y: e.y, r: 6, speed, life: 0.4, maxLife: 0.4, color });
  /** Slow time and lean in. Never with reduced motion. */
  const moment = (e, seconds, amount) => {
    if (calm) return;
    state.slowmo = Math.max(state.slowmo || 0, seconds);
    state.punch = { x: e.x, y: e.y, t: 0, length: seconds * 0.35 + 0.42, amount };
  };
  for (const e of events) {
    switch (e.type) {
      case "depart": sfx.creak(0.7); spray(e, WOOD, 5, 60); break;
      case "arrive": sfx.thud(0.5); if (e.ridden) shake(2, 0.14); spray(e, WOOD, 8, 80); break;
      case "rise": sfx.whoosh(0.6); spray(e, PAPER, 12, 120); break;
      case "open": sfx.checkpoint(); ring(e, "#ffd447"); break;
      case "loose": sfx.clink(Math.round(e.x)); break;
      case "clink": sfx.clink(Math.round(e.x) + 2); spray(e, PAPER, 3, 50); break;
      case "tip": sfx.whoosh(0.4); break;
      case "knock": sfx.thud(0.35); spray(e, WOOD, 4, 70); break;
      case "placed": moment(e, 0.3, 0.06); sfx.thud(1); shake(4, 0.2); vibrate(25); spray(e, WOOD, 16, 140); ring(e, "#ffd447", 200); break;
      case "lock": sfx.warn(); break;
      case "burst":
        sfx.smash();
        if (e.look === "reports") moment(e, 0.16, 0.05), (state.hitstop = Math.max(state.hitstop, 0.05));
        shake(5, 0.22);
        vibrate(20);
        for (const d of [-30, 0, 30]) spray({ x: e.x, y: e.y + d }, e.look === "papers" ? PAPER : WOOD, 12, 190);
        break;
      case "tidied": sfx.clink(4); break;
      case "mailstop": if (Math.abs(e.x - state.player.x) < 380) sfx.clink(1); break;
      case "bumped": sfx.thud(0.5); vibrate(15); spray(e, PAPER, 12, 130); break;
      case "breath": sfx.gust(); sfx.whoosh(0.8); spray(e, "#f4fbff", 14, 170); break;
      case "crack": sfx.thud(0.9); shake(4, 0.2); spray(e, WOOD, 10, 160); break;
      case "smash":
        sfx.smash();
        shake(8, 0.34);
        vibrate(45);
        state.hitstop = Math.max(state.hitstop, 0.08);
        for (let i = 0; i < 4; i++) spray({ x: e.x + 20, y: e.y - 60 + i * 40 }, i % 2 ? "#8d8378" : WOOD, 11, 210);
        spawnFloatingText(popups, e.x + 20, e.y - 40, "MISSED", "#ffd447");
        moment(e, 0.35, 0.07);
        break;
      case "enormous":
        sfx.smash();
        setTimeout(() => sfx.smash(), 140);
        shake(16, 0.9);
        vibrate(120);
        state.hitstop = 0.28;
        moment(e, 0.9, 0.12);
        for (let i = 0; i < 7; i++) spray({ x: e.x + 40, y: 60 + i * 34 }, i % 2 ? "#a0a9b5" : "#6d7484", 14, 300);
        break;
      case "fling":
        moment(e, 0.55, 0.1);
        sfx.spring(1);
        sfx.whoosh(1.2);
        shake(6, 0.3);
        vibrate(60);
        spray(e, PAPER, 26, 260);
        ring(e, "#ffd447", 240);
        break;
      case "parry":
        // Three frames of nothing at all, and then it goes back.
        state.hitstop = Math.max(state.hitstop, 0.045);
        sfx.parry();
        vibrate(20);
        ring(e, "#45e0d0", 260);
        ring(e, "#ffd86b", 170);
        spray(e, "#d9fff9", 14, 190);
        spawnFloatingText(popups, e.x, e.y - 12, "RIGHT BACK AT YOU", "#ffd86b");
        break;
      case "crystalThrow": sfx.whoosh(0.5); break;
      case "crystalBreak": sfx.clink(3); spray(e, "#8ff0e8", 8, 100); break;
      case "crystalHome": moment(e, 0.25, 0.05); sfx.stomp(3); spray(e, "#ffd86b", 16, 200); break;
      case "startle": spawnFloatingText(popups, e.x, e.y - 6, "!", "#fff3cf"); break;
      case "ripple": ring(e, "rgba(214, 246, 255, 0.8)", 60); break;
      case "featherWarn": sfx.warn(); break;
      case "feather": sfx.thud(0.3); sfx.clink(3); spray(e, "#c9f1ff", 9, 120); break;
      case "splash":
        if (e.dry) sfx.thud(0.5);
        else {
          // The further he fell, the more of the river comes up to meet him.
          const size = Math.min(1, Math.max(0.25, (state.feel?.mood.lastVy || 300) / 560));
          sfx.splash(size);
          const at = { x: e.x ?? player.x + 14, y: e.y ?? player.y + 30 };
          const drops = Math.round((calm ? 6 : 14) + size * (calm ? 6 : 26));
          for (let i = 0; i < drops; i++) {
            const lean = (i / (drops - 1) - 0.5) * 2;
            particles.push({ x: at.x + lean * 12, y: at.y - 4, vx: lean * (50 + size * 120), vy: -(90 + size * 230) * (1 - Math.abs(lean) * 0.55) * (0.6 + ((i * 37) % 10) / 25), life: 0.55 + size * 0.3, maxLife: 0.85, color: i % 3 ? "#d8f4fb" : "#8fd2da", size: i % 4 ? 2 : 3 });
          }
          ring(at, "rgba(214, 246, 255, 0.85)", 70 + size * 120);
        }
        vibrate(20);
        break;
      case "sail": moment(e, 0.5, 0.08); sfx.gust(); sfx.whoosh(1.1); shake(3, 0.24); spray(e, "#f4fbff", 16, 190); break;
      case "limb": moment(e, 0.4, 0.07); sfx.creak(1); sfx.smash(); shake(6, 0.26); spray(e, e.how === "bind" ? "#ffb63d" : WOOD, 18, 170); break;
      case "owlLanded": sfx.thud(0.4); spray(e, "#dcc090", 8, 60); break;
      default: break;
    }
  }
}
