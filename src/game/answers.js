/**
 * What the world says back. A yowl sets off car alarms, makes glass hum, booms in a hollow log,
 * clears the birds, and if there is nothing at all to answer it, comes back off the hills.
 */
import { addFx } from "./effects.js";

const METAL = new Set(["cabinet", "iron", "bus", "vent", "caboose", "lift", "roofdeck", "drawer", "file"]);
const HOLLOW = new Set(["rider", "sinker", "roller", "wood", "trunk", "deadfall", "boardwalk", "deck", "jam", "timber", "biglimb"]);
const GLASS = new Set(["crystal", "amber", "astral", "syrup", "amberclock"]);

export function answerYowl(state, audio, rude) {
  const { player: p, level } = state;
  const x = p.x + 14;
  const y = p.y + 14;
  const { sfx } = audio;
  const calm = state.settings.reducedMotion;
  const ring = (ax, ay, color, speed = 130) => state.rings.push({ x: ax, y: ay, r: 5, speed, life: 0.5, maxLife: 0.5, color });
  let said = 0;

  // Somebody's car takes it personally.
  for (const c of state.street?.parked || []) if (Math.abs(c.x - x) < 240 && !(c.alarm > 0)) c.alarm = 2.6, said += 1;
  if (said) sfx.alarm();
  // Somebody with wings, or antlers, had been having a nice time.
  if (rude && ((state.gulls || []).some((g) => Math.abs(g.x - x) < 200) || (state.wild?.list || []).some((a) => !a.away && Math.abs(a.x - state.camera.x * a.depth - 320) < 300) || /duncan|bay/.test(level.key))) rude();
  // Everybody indoors draws the curtains.
  const near = (state.windows || []).filter((w) => Math.abs(w.x - x) < 170 && Math.abs(w.y - y) < 150);
  for (const w of near) w.shut = state.elapsed + 2.2 + (w.x % 7) * 0.12;
  if (near.length) sfx.hum(1), said += 1;

  const closest = level.platforms.filter((q) => !q.hidden && Math.max(q.x - x, 0, x - q.x - q.w) < 150 && Math.abs(q.y - y) < 110)
    .sort((a, b) => Math.abs(a.x + a.w / 2 - x) - Math.abs(b.x + b.w / 2 - x));
  const kind = (set) => closest.find((q) => set.has(q.look) || set.has(q.log));
  const at = (q) => [Math.max(q.x + 8, Math.min(q.x + q.w - 8, x + p.facing * 40)), q.y];
  const glass = kind(GLASS);
  const metal = kind(METAL);
  const hollow = kind(HOLLOW);
  if (glass) sfx.hum(1.5), ring(...at(glass), "#9ff3e6"), said += 1;
  else if (metal) sfx.clang(), ring(...at(metal), "#dbe7ec", 90), said += 1;
  if (hollow) sfx.boom(), ring(...at(hollow), "#e3bd8b", 70), addFx(state, "puff", ...at(hollow), { scale: 0.35, alpha: 0.6 }), said += 1;
  if (!said || level.quiet || /trestle|owl/.test(level.levelId)) audio.sfx.echo(1);
  if (!calm && /trees|river|owl/.test(level.levelId)) for (let i = 0; i < 3; i++) addFx(state, "leaves", x + (i - 1) * 70 + p.facing * 60, y - 60 - i * 14, { scale: 0.4, alpha: 0.8 });
  return said;
}
