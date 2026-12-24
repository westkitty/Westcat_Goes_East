/** The Throw, as the campaign plays it. The rules live in lab/throw_sim.js and can't be failed. */
import { spoken } from "./lettering.js";
import { closeIris, createFeel, feelJump, feelLand, irisDone, openIris, showCard, stepFeel } from "./feel.js";
import { drawFeelOverlay } from "./feel.js";
import { createEye, drawThrow, stepEye, THROW_END } from "../lab/throw_draw.js";
import { createThrow, stepThrow } from "../lab/throw_sim.js";
export { climbByOne } from "../lab/throw_sim.js";

const LEAF = ["#8fae4c", "#5f7d36", "#c9a23f", "#d97b3a"];

export function createThrowScene(reducedMotion) {
  const run = createThrow();
  const feel = createFeel({ id: 4 }, { reducedMotion });
  openIris(feel);
  return { state: run, eye: createEye(run), feel, mood: feel.mood, leaves: [], trail: [], sprung: null, calm: reducedMotion, hint: "Climb. Then walk out along the last branch." };
}

function burst(scene, x, y, count, speed) {
  const n = scene.calm ? Math.ceil(count / 4) : count;
  for (let i = 0; i < n && scene.leaves.length < 160; i++) {
    const a = (i / n) * Math.PI * 2 + i;
    const v = speed * (0.3 + ((i * 37) % 70) / 100);
    scene.leaves.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, spin: i, turn: 3 + (i % 5), size: 2 + (i % 3), life: 1.6 + (i % 4) * 0.4, color: LEAF[i % 4] });
  }
}

function react(scene, event, audio, vibrate) {
  const run = scene.state;
  const p = run.player;
  const x = p.x + p.w / 2;
  const y = p.y + p.h;
  if (event.type === "jump") {
    feelJump(scene.feel, p, false);
    audio.sfx.jump(false);
  } else if (event.type === "land") feelLand(scene.feel, p, event.force ?? 0.4, audio);
  else if (event.type === "spring") {
    scene.sprung = { p: event.platform, t: run.elapsed };
    burst(scene, x, y, 14, 150);
    audio.sfx.spring(0.7);
  } else if (event.type === "bough") scene.hint = "Keep going, right out to the tip.";
  else if (event.type === "creak") {
    if (event.amount > 0.8) scene.hint = "Hold still, or press Jump to let go.";
    burst(scene, x + 20, y, 2, 50);
    audio.sfx.creak(event.amount);
  } else if (event.type === "loose") {
    scene.hint = "";
    audio.setBgmTheme("silence", { saveOffset: false });
    audio.sfx.creak(1);
  } else if (event.type === "throw") {
    scene.eye.shake = 1;
    burst(scene, x, y, 60, 520);
    vibrate("enormous");
    audio.sfx.whoosh(1.4);
    audio.sfx.jump(true);
  } else if (event.type === "coin") audio.sfx.coin(run.coins % 6);
  else if (event.type === "hang") audio.sfx.whoosh(0.35);
  else if (event.type === "top") {
    burst(scene, x, y, 30, 170);
    audio.setBgmTheme("bay", { saveOffset: false });
    showCard(scene.feel, 4, "Top of the Tree", `${run.coins} of ${run.fish.length} fish`);
    audio.sfx.land(1);
    // Somebody, somewhere down there, saw that.
    audio.real?.("clap_1", { loud: 0.45, when: 0.5 });
  }
}

/** Returns true once the curtain has closed. */
export function stepThrowScene(scene, pad, dt, audio, vibrate) {
  const run = scene.state;
  stepThrow(run, pad, dt);
  for (const e of run.events) react(scene, e, audio, vibrate);
  stepFeel(scene.feel, run.player, pad, dt, run.phase === "climb" || run.phase === "bough" ? audio : null);
  stepEye(scene.eye, run, dt, scene.calm);
  if (run.phase === "fly" && Math.abs(run.player.vy) > 260 && !scene.calm && scene.trail.length < 60) {
    for (let i = 0; i < 2; i++) {
      const spread = ((run.elapsed * 977 + i * 311) % 640) - 320;
      scene.trail.push({ x: run.player.x + spread, y: run.player.y + (run.player.vy < 0 ? -300 : 260), len: 60 + ((run.elapsed * 713) % 90), life: 0.42, max: 0.42 });
    }
  }
  for (const s of scene.trail) s.life -= dt;
  scene.trail = scene.trail.filter((s) => s.life > 0);
  // Leaves hang when Smudge hangs.
  const slow = run.phase === "fly" && Math.abs(run.player.vy) < 260 ? 0.2 : 1;
  for (const l of scene.leaves) {
    l.x += l.vx * dt * slow;
    l.y += l.vy * dt * slow;
    l.vx *= 1 - 1.6 * dt * slow;
    l.vy += (60 - l.vy) * 1.4 * dt * slow;
    l.spin += l.turn * dt * slow;
    l.life -= dt * slow;
  }
  scene.leaves = scene.leaves.filter((l) => l.life > 0);
  if (run.phase === "climb" && run.elapsed > 6) scene.hint = "";
  if (run.phase !== "top") return false;
  if (run.clock > THROW_END - 0.6 && scene.feel.iris.dir > 0) closeIris(scene.feel);
  return scene.feel.iris.dir < 0 && irisDone(scene.feel);
}

export function renderThrowScene(ctx, images, scene, alpha) {
  drawThrow(ctx, images, scene, alpha);
  if (scene.hint) {
    ctx.font = spoken(18);
    ctx.textAlign = "center";
    const w = ctx.measureText(scene.hint).width + 22;
    ctx.fillStyle = "#1c1626";
    ctx.fillRect(Math.round(320 - w / 2), 26, Math.round(w), 24);
    ctx.fillStyle = "#fbf3df";
    ctx.fillText(scene.hint, 320, 42);
  }
  const { player: p } = scene.state;
  const at = { x: 320 + (p.x + p.w / 2 - scene.eye.x) * scene.eye.zoom, y: 180 + (p.y + 15 - scene.eye.y) * scene.eye.zoom };
  drawFeelOverlay(ctx, scene.feel, at, 640, 360);
}
