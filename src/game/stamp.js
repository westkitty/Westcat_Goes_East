/**
 * After the opening stamp the old television is switched off. Its picture squashes to a line, then
 * to a dot, and the dot turns out to be a lit window: ours. The window opens until it is the title.
 */
const TV = { x: 201, y: 4, w: 207, h: 137 }; // where the television is in the last picture of the film
const LINE = 0.16;
const DOT = 0.34;
const HOLD = 0.62;
export const TV_OFF = 1.45;
const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (u) => u * u * (3 - 2 * u);

export function drawTvOff(ctx, t, logo, vw, vh) {
  const cx = TV.x + TV.w / 2;
  const cy = TV.y + TV.h / 2;
  if (t < HOLD) {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, vw, vh);
    const flat = clamp(t / LINE);
    const thin = clamp((t - LINE) / (DOT - LINE));
    const w = Math.max(7, TV.w * (1 - smooth(thin)));
    const h = Math.max(t < LINE ? 3 : 5 * (1 - thin) + 2, TV.h * (1 - smooth(flat)));
    if (logo && t < LINE) ctx.drawImage(logo, TV.x, TV.y, TV.w, TV.h, TV.x, cy - h / 2, TV.w, h);
    ctx.globalAlpha = t < LINE ? flat * 0.8 : 1;
    ctx.fillStyle = t > DOT ? "#ffdf9a" : "#dff0ff";
    ctx.fillRect(Math.round(cx - w / 2), Math.round(cy - h / 2), Math.round(w), Math.max(2, Math.round(t > DOT ? 9 : h)));
    ctx.globalAlpha = 1;
    return;
  }
  // The window, with its frame, growing until there is no wall left.
  const u = smooth(clamp((t - HOLD) / (TV_OFF - HOLD)));
  const w = 7 + (vw * 1.12 - 7) * u * u;
  const h = 9 + (vh * 1.14 - 9) * u * u;
  const x = cx + (vw / 2 - cx) * u - w / 2;
  const y = cy + (vh / 2 - cy) * u - h / 2;
  ctx.fillStyle = "#05070f";
  ctx.beginPath();
  ctx.rect(0, 0, vw, vh);
  ctx.rect(x + w, y, -w, h);
  ctx.fill();
  const glow = 1 - clamp(u * 1.6);
  if (glow > 0) {
    ctx.fillStyle = `rgba(255, 223, 154, ${glow.toFixed(3)})`;
    ctx.fillRect(x, y, w, h);
  }
  const bar = Math.max(1, 5 * (1 - u) * Math.min(1, w / 60));
  ctx.fillStyle = "#1c1626";
  if (u < 0.8) {
    ctx.fillRect(x + w / 2 - bar / 2, y, bar, h);
    ctx.fillRect(x, y + h * 0.45, w, bar);
  }
  ctx.lineWidth = 2 + 4 * u;
  ctx.strokeStyle = "#5c4636";
  ctx.strokeRect(x, y, w, h);
}
