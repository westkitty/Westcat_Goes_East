/**
 * What the player sees, hears and feels when something in the world moves.
 * Every sound here has a picture that says the same thing.
 */
import { TELL } from "./boss_brains.js";
import { triggerShake } from "./camera.js";
import { direct } from "./director.js";
import { addFx, breakUp } from "./effects.js";
import { spawnFloatingText, spawnParticles } from "./entities.js";

const WOOD = "#e3bd8b";
const PAPER = "#fbf3df";

/** Where a noise sits: left or right of him, near or far. */
export function hearFrom(state, audio, x) {
  if (!audio.place) return;
  const d = Number.isFinite(x) ? x - (state.player.x + 14) : 0;
  audio.place(Math.max(-1, Math.min(1, d / 420)), Math.max(0, Math.min(1, (Math.abs(d) - 180) / 700)));
}

const scar = (state, sheet, cell, x, y, o = {}) => {
  const list = (state.scars ||= []);
  if (list.length > 13) list.shift();
  list.push({ sheet, cell, x, y, ...o });
};

/** Everything the otter and the squirrel do, on time and out loud. A sound here is always a picture too. */
function theirMove(state, e, { sfx, fx, shake, rumble, pieces, moment, ring }) {
  const { boss } = state;
  const foot = { x: e.x, y: boss.baseY + boss.h };
  switch (e.what) {
    case "tell":
      if (["puff", "gust", "twister", "breath", "hiccup"].includes(e.move)) sfx.inhale(TELL[e.move]);
      else if (["slide", "rush", "roll", "slam", "swing"].includes(e.move)) sfx.voice(e.who, 0.6), sfx.warn();
      break;
    case "puff": sfx.whoosh(e.how === "twister" ? 1.2 : 0.7); if (e.how === "twister") sfx.gust(); fx("puff", { x: e.x + e.facing * 30, y: e.y + 18 }, { scale: 0.6 }); break;
    case "breath": sfx.gust(); sfx.whoosh(1.3); shake(3, 0.5); rumble("swell"); break;
    case "belly": sfx.whoosh(0.9); sfx.skid(); fx("roll", foot, { scale: 0.8, flip: e.facing > 0 }); fx("chips", foot, { dy: -8 }); pieces("branch", foot, 3); scar(state, "ss_breakables", 12 + ((state.scars?.length || 0) % 3), e.x - e.facing * 20, foot.y + 3); break;
    case "swing": sfx.whoosh(0.8); sfx.thud(0.5); fx("star", { x: e.x + e.facing * 46, y: e.y }, { scale: 0.8 }); shake(2, 0.12); break;
    case "fling": sfx.whoosh(0.5); sfx.squelch(); break;
    case "splat": sfx.squelch(); fx("syrup", e, { scale: 0.7 }); break;
    case "rush": sfx.voice("squirrel", 0.5); sfx.whoosh(0.8); fx("roll", foot, { scale: 0.7, flip: e.facing > 0 }); break;
    case "slam": sfx.smash(); sfx.squelch(); shake(6, 0.26); rumble("crash"); fx("syrup", foot, { scale: 1.2 }); fx("leaves", { x: e.x, y: e.y - 20 }); pieces("branch", foot, 4); break;
    case "glued": moment(e, 0.6, 0.1, { bars: true, seconds: 1.4 }); sfx.squelch(); sfx.voice("squirrel", 1.4); rumble("sticky"); shake(4, 0.2); fx("syrup", foot, { scale: 1.6 }); ring(e, "#ffb63d", 220); break;
    case "slip": sfx.skid(); fx("syrup", e, { scale: 0.4 }); break;
    case "hiccup": sfx.voice("otter", 0.35); sfx.squelch(); fx("puff", { x: e.x + e.facing * 26, y: e.y - 16 }, { scale: 0.4, vy: -30 }); break;
    case "taste": sfx.squelch(); sfx.voice("squirrel", 0.35); fx("syrup", { x: e.x + e.facing * 14, y: e.y }, { scale: 0.4 }); break;
    case "winded": sfx.voice(e.who, 0.7); sfx.sigh(); break;
    default: break;
  }
}

export function reactToWorld(state, events, audio, vibrate, rumble = () => {}) {
  const { camera, particles, player, popups, rings, settings } = state;
  const calm = settings.reducedMotion;
  const { sfx } = audio;
  const shake = (mag, time) => triggerShake(camera, mag, time, calm);
  const spray = (e, color, n, speed) => spawnParticles(particles, e.x, e.y, color, calm ? Math.ceil(n / 3) : n, speed);
  const ring = (e, color, speed = 160) => rings.push({ x: e.x, y: e.y, r: 6, speed, life: 0.4, maxLife: 0.4, color });
  const fx = (kind, e, o = {}) => addFx(state, kind, e.x + (o.dx || 0), e.y + (o.dy || 0), o);
  const pieces = (look, e, n, o) => breakUp(state, look, e.x, e.y, n, o);
  /** Slow time and lean in. */
  const moment = (e, seconds, amount, more = {}) => direct(state, { x: e.x, y: e.y, slow: seconds, seconds: seconds * 0.35 + 0.42, zoom: amount, ...more }, audio, rumble);
  for (const e of events) {
    hearFrom(state, audio, e.x);
    switch (e.type) {
      case "depart": sfx.creak(0.7); fx("puff", e, { scale: 0.5 }); break;
      case "arrive": sfx.thud(0.5); if (e.ridden) { shake(2, 0.14); rumble("tap"); } fx("roll", e, { scale: 0.7 }); fx("roll", e, { scale: 0.7, flip: true }); break;
      case "rise": sfx.whoosh(0.6); spray(e, PAPER, 12, 120); fx("puff", e, { scale: 0.8 }); break;
      case "open": sfx.checkpoint(); ring(e, "#ffd447"); fx("flower", e, { scale: 0.7 }); break;
      case "loose": sfx.clink(Math.round(e.x)); break;
      case "clink": sfx.clink(Math.round(e.x) + 2); fx("star", e, { scale: 0.3 }); break;
      case "tip": sfx.whoosh(0.4); break;
      case "knock": sfx.thud(0.35); fx("puff", e, { scale: 0.4 }); break;
      case "placed":
        moment(e, 0.3, 0.06);
        sfx.thud(1);
        shake(4, 0.2);
        rumble("thud");
        fx("roll", e, { dy: 8 });
        fx("roll", e, { dy: 8, flip: true });
        ring(e, "#ffd447", 200);
        break;
      case "lock": sfx.warn(); break;
      case "burst":
        sfx.smash();
        if (e.look === "reports" && !state.quarterly) state.quarterly = audio.real?.("say_quarterly", { loud: 0.8, when: 0.4 }) || true;
        if (e.look === "reports") moment(e, 0.16, 0.05), (state.hitstop = Math.max(state.hitstop, 0.05));
        shake(5, 0.22);
        rumble("thud");
        for (const d of [-30, 0, 30]) spray({ x: e.x, y: e.y + d }, e.look === "papers" || e.look === "reports" ? PAPER : WOOD, 7, 190);
        fx("puff", e, { scale: 1.1, dy: 30 });
        fx("star", e, { scale: 0.8 });
        pieces(e.look === "papers" || e.look === "reports" ? "office" : /bark|limb|wood/.test(e.look || "") ? "branch" : "crate", e, 6);
        if (e.look === "wood") {
          // Going down through a tree brings some of the tree along: bark first, then a slower fall of leaves.
          pieces("branch", e, 5);
          spray({ x: e.x + 60, y: e.y - 10 }, WOOD, 10, 260);
          spray({ x: e.x - 60, y: e.y - 40 }, "#7fa24a", 10, 90);
          fx("chips", e, { dx: 70, scale: 1.1, wait: 0.05 });
        }
        break;
      case "tidied": sfx.clink(4); break;
      case "mailstop": if (Math.abs(e.x - state.player.x) < 380) sfx.clink(1); break;
      case "bumped": sfx.thud(0.5); rumble("tap"); spray(e, PAPER, 12, 130); fx("star", e, { scale: 0.5 }); break;
      case "breath": sfx.gust(); sfx.whoosh(0.8); fx("puff", e, { scale: 1.2 }); spray(e, "#f4fbff", 8, 170); break;
      case "crack": sfx.thud(0.9); shake(4, 0.2); fx("chips", e, { scale: 0.9 }); break;
      case "smash": {
        const mid = { x: e.x + 20, y: e.y };
        sfx.smash();
        shake(8, 0.34);
        rumble("crash");
        state.hitstop = Math.max(state.hitstop, 0.08);
        fx("star", mid, { dy: -20, scale: 1.4 });
        for (let i = 0; i < 3; i++) fx(i % 2 ? "chips" : "smoke", mid, { dy: -70 + i * 50, wait: i * 0.05, scale: 1.2 });
        pieces("rock", mid, 9, { tall: 130, force: 340 });
        spawnFloatingText(popups, e.x + 20, e.y - 40, "MISSED", "#ffd447");
        moment(e, 0.35, 0.07, { soft: true });
        break;
      }
      case "enormous":
        sfx.smash();
        setTimeout(() => sfx.smash(), 140);
        shake(16, 0.9);
        rumble("enormous");
        state.hitstop = 0.28;
        moment(e, 0.9, 0.12, { bars: true, soft: true, seconds: 1.5 });
        for (let i = 0; i < 6; i++) {
          fx(["star", "smoke", "chips"][i % 3], { x: e.x + 40 + (i % 2) * 34, y: 60 + i * 40 }, { scale: 1.7, wait: i * 0.045 });
          pieces("rock", { x: e.x + 40, y: 70 + i * 38 }, 5, { force: 520, up: 260, tall: 40 });
        }
        break;
      case "fling":
        moment(e, 0.55, 0.1, { bars: true, seconds: 1 });
        sfx.spring(1);
        sfx.whoosh(1.2);
        shake(6, 0.3);
        rumble("spring");
        fx("star", e, { scale: 1.1 });
        spray(e, PAPER, 26, 260);
        ring(e, "#ffd447", 240);
        break;
      case "parry":
        // Three frames of nothing at all, and then it goes back.
        state.hitstop = Math.max(state.hitstop, 0.045);
        sfx.parry();
        rumble("tap");
        ring(e, "#45e0d0", 260);
        fx("sonic", e, { flip: player.facing < 0 });
        fx("star", e, { scale: 0.8 });
        spawnFloatingText(popups, e.x, e.y - 12, "RIGHT BACK AT YOU", "#ffd86b");
        break;
      // The showstoppers
      case "dominoGo": sfx.creak(1); state.hitstop = Math.max(state.hitstop, 0.05); moment(e, 0.34, 0.08, { bars: true, seconds: 1 }); break;
      case "dominoHit":
        if (e.n % 2 === 0) sfx.thud(0.45 + (e.n % 4) * 0.08);
        if (e.n % 5 === 0) sfx.paper();
        shake(2, 0.12);
        break;
      case "dominoDown":
        fx("puff", e, { scale: 0.7 });
        if (e.n % 3 === 0) pieces("office", e, 2, { up: 120 });
        if (e.last) { sfx.smash(); shake(9, 0.5); rumble("crash"); moment(e, 0.35, 0.06); fx("smoke", e, { scale: 1.8 }); pieces("office", e, 9, { force: 380 }); }
        break;
      case "cabooseGo": sfx.whistle(); sfx.rails(); rumble("roll"); moment(e, 0.34, 0.05, { bars: true, seconds: 1.2 }); fx("sparks", { x: e.x - 90, y: e.y + 98 }); break;
      case "backOn": sfx.spring(0.7); rumble("spring"); fx("star", e); break;
      case "bonk": sfx.thud(0.8); sfx.clink(2); shake(4, 0.16); rumble("thud"); fx("star", e, { scale: 1.2 }); spawnFloatingText(popups, e.x, e.y - 40, "BONK", "#ffd447"); break;
      case "floodGo": sfx.smash(); sfx.squelch(); sfx.whoosh(1.3); shake(10, 0.7); rumble("enormous"); moment(e, 0.34, 0.06, { bars: true, seconds: 1.3 }); fx("syrup", { x: e.x - 60, y: e.y }, { scale: 2 }); break;
      case "floodTurn": if (e.leg > 1) { sfx.squelch(); sfx.whoosh(1); shake(5, 0.3); rumble("sticky"); fx("syrup", { x: e.x, y: e.y + 26 }, { scale: 1.6 }); } if (e.leg === 7) moment(e, 0.34, 0.05); break;
      case "tapHit": sfx.clang?.(0.5); shake(2, 0.12); fx("syrup", e, { scale: 0.6 }); break;
      case "tapTurn": sfx.squelch(); shake(4, 0.25); rumble("thud"); fx("syrup", e, { scale: 1.3 }); break;
      // Somebody down there saw all of that.
      case "floodLand": audio.real?.("clap_1", { loud: 0.7 }); audio.real?.("clap_2", { loud: 0.5, when: 0.5 }); fx("star", e); break;
      case "floodEnd": sfx.squelch(); shake(5, 0.3); fx("syrup", { x: e.x, y: e.y + 20 }, { scale: 2 }); for (const d of [-70, 70]) fx("syrup", { x: e.x + d, y: e.y + 26 }, { scale: 1.2 }); break;
      case "salmon": sfx.splash(0.45); sfx.spring(0.25 + (e.n % 6) * 0.1); fx("splash", e, { scale: 0.8 }); if (e.n % 4 === 0) rumble("tap"); if (e.n === 12) moment(e, 0.34, 0.05); break;
      // Nobody says a word, and that includes the music.
      case "trainFar": audio.silence?.(11); sfx.farTrain(); break;
      case "trainHere": sfx.fogTrain(); rumble("swell"); break;
      case "trainPast": sfx.sigh(); break;
      case "eclipse": sfx.gust(); audio.silence?.(1.6); rumble("swell"); break;
      case "diveGo": sfx.voice("owl", 1.2); state.screamed = true; rumble("enormous"); shake(8, 0.8); moment({ x: e.x - 60, y: e.y }, 0.34, 0.07, { bars: true, seconds: 1 }); break;
      case "ledgeGone": sfx.smash(); shake(5, 0.2); rumble("crash"); fx("chips", e, { scale: 1.3 }); fx("smoke", e, { scale: 0.9 }); pieces("rock", e, 5, { force: 300, wide: 80 }); break;
      case "swoop": sfx.whoosh(1.4); sfx.gust(); shake(6, 0.4); rumble("roll"); spawnFloatingText(popups, e.x + 14, e.y - 16, "OVER HIS HEAD", "#ffd447"); break;
      case "diveOver": sfx.gust(); moment({ x: state.player.x, y: state.player.y }, 0.34, 0.05); break;
      case "whaleNear": sfx.whale(); rumble("swell"); break;
      case "whaleClose": sfx.whale(); shake(5, 1.4); rumble("swell"); break;
      case "whaleUp": sfx.splash(1); sfx.whoosh(1.2); audio.real?.("blow_1", { loud: 1 }); shake(7, 0.7); rumble("crash"); state.slowmo = calm ? 0 : 0.9; break;
      case "whaleDown": sfx.smash(); sfx.splash(1); sfx.thunder(1); shake(18, 1.3); rumble("enormous"); state.finale = true; audio.real?.("clap_1", { loud: 0.8, when: 2.4 }); audio.real?.("howl_1", { loud: 0.5, when: 3.2 }); for (let i = 0; i < 12; i++) fx("splash", { x: e.x - 440 + i * 80, y: 304 }, { scale: 2.6, wait: Math.abs(i - 6) * 0.06 }); break;
      case "whaleSpout": sfx.splash(0.9); shake(4, 0.25); rumble("roll"); fx("splash", { x: e.x, y: 304 }, { scale: 2.2 }); break;
      case "whaleTail": sfx.whale(); sfx.splash(0.5); break;
      case "whaleRain": sfx.splash(0.8); audio.real?.("say_ohno4", { loud: 0.7, when: 0.5 }); audio.real?.("say_sorry1", { loud: 0.7, when: 1.6 }); state.soaked = 0.01; break;
      case "crystalThrow": sfx.whoosh(0.5); break;
      case "crystalBreak": scar(state, "ss_owl_props", 4, e.x, e.y + 3); sfx.clink(3); fx("crystal", e); pieces("crystal", e, 3, { up: 110, force: 160 }); break;
      case "crystalHome": moment(e, 0.33, 0.06); sfx.stomp(3); fx("crystal", e, { scale: 1.6 }); fx("flower", e); break;
      case "startle": spawnFloatingText(popups, e.x, e.y - 6, "!", "#fff3cf"); break;
      case "ripple": ring(e, "rgba(214, 246, 255, 0.8)", 60); break;
      case "featherWarn": sfx.warn(); break;
      case "feather": sfx.thud(0.3); sfx.clink(3); fx("crystal", e, { scale: 0.6 }); break;
      case "splash":
        if (e.dry) sfx.thud(0.5);
        else {
          // The further he fell, the more of the river comes up to meet him.
          const size = Math.min(1, Math.max(0.25, (state.feel?.mood.lastVy || 300) / 560));
          sfx.splash(size);
          const at = { x: e.x ?? player.x + 14, y: e.y ?? player.y + 30 };
          fx(size > 0.5 ? "splash" : "plip", at, { dy: 8, scale: 0.8 + size * 0.9 });
          const drops = Math.round((calm ? 4 : 8) + size * (calm ? 4 : 12));
          for (let i = 0; i < drops; i++) {
            const lean = (i / (drops - 1) - 0.5) * 2;
            particles.push({ x: at.x + lean * 12, y: at.y - 4, vx: lean * (50 + size * 120), vy: -(90 + size * 230) * (1 - Math.abs(lean) * 0.55) * (0.6 + ((i * 37) % 10) / 25), life: 0.55 + size * 0.3, maxLife: 0.85, color: i % 3 ? "#d8f4fb" : "#8fd2da", size: i % 4 ? 2 : 3 });
          }
          ring(at, "rgba(214, 246, 255, 0.85)", 70 + size * 120);
        }
        rumble("thud");
        break;
      case "sail": moment(e, 0.5, 0.08, { bars: true, seconds: 1.2 }); sfx.gust(); sfx.whoosh(1.1); shake(3, 0.24); rumble("roll"); fx("puff", e, { scale: 1.4 }); break;
      case "limb":
        moment(e, 0.4, 0.07);
        sfx.creak(1);
        sfx.smash();
        shake(6, 0.26);
        rumble("crash");
        fx(e.how === "bind" ? "syrup" : "leaves", e, { scale: 1.3 });
        fx("chips", e, { scale: 1.1 });
        pieces("branch", e, 7);
        break;
      case "raftIn": if (!e.small) { sfx.creak(1); sfx.checkpoint(); ring(e, "#ffd447", 240); } fx("splash", e, { dy: 8, scale: e.small ? 0.6 : 1 }); break;
      case "hangLoose": sfx.creak(1); sfx.clink(1); break;
      case "hangHit":
        sfx.smash();
        sfx.squelch();
        shake(e.him ? 6 : 3, 0.24);
        rumble(e.him ? "crash" : "thud");
        pieces("crate", e, 6);
        spray(e, "#8a55b8", 12, 130);
        if (e.him) moment(e, 0.4, 0.08), fx("star", e, { dy: -20 }), sfx.voice("otter", 1);
        break;
      case "scooped": sfx.paddle(); fx("splash", e, { scale: 0.8 }); break;
      case "boss": theirMove(state, e, { sfx, fx, shake, rumble, pieces, spray, moment, ring }); break;
      case "owlLanded": sfx.thud(0.4); fx("roll", e, { dy: 12 }); fx("roll", e, { dy: 12, flip: true }); break;
      default: break;
    }
  }
  audio.place?.();
}
