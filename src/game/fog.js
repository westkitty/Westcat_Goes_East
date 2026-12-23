/**
 * Low fog that moves out of his way and closes again behind him. Nothing is ever hidden by it
 * that he could trip on: it stays below his ears and thins out where he stands.
 */
const PUFF_W = 120, PUFF_H = 40;
let puffs = null;
function picture(n) {
  if (!puffs) puffs = [0, 1, 2].map((seed) => {
    const c = document.createElement("canvas");
    c.width = PUFF_W;
    c.height = PUFF_H;
    const g = c.getContext("2d");
    // Flat steps of white, like everything else here, instead of a smooth blur.
    for (const [much, a] of [[1, 0.16], [0.78, 0.2], [0.52, 0.24]]) {
      g.fillStyle = `rgba(236, 244, 248, ${a})`;
      for (let i = 0; i < 7; i++) {
        const u = i / 6;
        const r = (9 + ((i * 5 + seed * 7) % 6)) * much;
        const cx = 16 + u * 88, cy = 24 - Math.sin(u * Math.PI) * 7;
        for (let y = -Math.round(r); y <= r; y += 2) {
          const half = Math.round(Math.sqrt(Math.max(0, r * r - y * y)) * 1.5);
          g.fillRect(Math.round(cx - half), Math.round(cy + y), half * 2, 2);
        }
      }
    }
    return c;
  });
  return puffs[n % 3];
}

/** `level.fog` is a list of { x, w, y, much }. */
export function drawFog(ctx, state, cam, t, vw) {
  const { level, player, settings, lowQuality } = state;
  if (!level.fog || settings.highContrast) return;
  const calm = settings.reducedMotion;
  const px = player.x + 14, py = player.y + 22;
  for (const f of level.fog) {
    if (f.x - cam.x > vw + 80 || f.x + f.w - cam.x < -80) continue;
    const every = lowQuality ? 96 : 52;
    const n = Math.ceil(f.w / every);
    for (let i = 0; i < n; i++) {
      const drift = calm ? 0 : Math.sin(t * 0.22 + i * 1.7) * 26;
      let x = f.x + i * every + 26 + drift;
      if (x - cam.x < -90 || x - cam.x > vw + 90) continue;
      let y = f.y - 8 - (i % 3) * 7 + (calm ? 0 : Math.sin(t * 0.5 + i) * 3);
      // It rolls aside, and curls up behind him when he is quick.
      const dx = x - px, dy = y - py, d = Math.hypot(dx, dy * 1.6);
      let turn = 0;
      let see = f.much ?? 0.8;
      if (d < 92) {
        const push = 1 - d / 92;
        x += Math.sign(dx || 1) * push * 46;
        y -= push * 13;
        turn = calm ? 0 : -Math.sign(player.vx || 1) * push * Math.min(0.5, Math.abs(player.vx) / 500);
        see *= 1 - push * 0.72;
      }
      ctx.save();
      ctx.globalAlpha = see;
      ctx.translate(Math.round(x - cam.x), Math.round(y - cam.y));
      if (turn) ctx.rotate(turn);
      ctx.drawImage(picture(i), -PUFF_W / 2, -PUFF_H / 2);
      ctx.restore();
    }
  }
}
