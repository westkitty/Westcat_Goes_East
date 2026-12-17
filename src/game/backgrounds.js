/**
 * 5-Layer Pixel-Art Parallax World Backgrounds & Biome Atmosphere (640x360 native).
 * Every band, cloud, mountain, bamboo stalk, spire, and particle is integer-snapped.
 */

function drawDitheredSky(ctx, vw, vh, bands) {
  const bandH = Math.ceil(vh / bands.length);
  for (let i = 0; i < bands.length; i++) {
    const y = i * bandH;
    ctx.fillStyle = bands[i];
    ctx.fillRect(0, y, vw, bandH);
    if (i < bands.length - 1) {
      ctx.fillStyle = bands[i + 1];
      for (let x = 0; x < vw; x += 4) {
        ctx.fillRect(x, y + bandH - 2, 2, 1);
        ctx.fillRect(x + 2, y + bandH - 1, 2, 1);
      }
    }
  }
}

function drawPixelClouds(ctx, vw, camX, elapsed, colorHi, colorShd) {
  const clouds = [
    { x: 60, y: 42, w: 68 },
    { x: 240, y: 66, w: 52 },
    { x: 430, y: 36, w: 80 },
    { x: 610, y: 58, w: 60 },
  ];
  const span = vw + 140;
  for (const cl of clouds) {
    const px = Math.round(((cl.x - camX * 0.08 + elapsed * 4) % span + span) % span - 70);
    ctx.fillStyle = colorShd;
    ctx.fillRect(px + 4, cl.y + 8, cl.w - 8, 10);
    ctx.fillStyle = colorHi;
    ctx.fillRect(px, cl.y + 4, cl.w, 10);
    ctx.fillRect(px + 10, cl.y - 4, cl.w - 22, 10);
    ctx.fillRect(px + 20, cl.y - 9, cl.w - 42, 7);
  }
}

function drawMountains(ctx, vw, vh, camX, speed, baseH, stepW, col, snowCol = null) {
  const offset = Math.round(camX * speed) % (stepW * 2);
  ctx.fillStyle = col;
  for (let x = -stepW * 2; x < vw + stepW * 2; x += stepW) {
    const px = x - offset;
    const h = baseH + ((Math.abs(Math.round((x + offset + camX * speed) / stepW)) * 29) % 38);
    ctx.beginPath();
    ctx.moveTo(px, vh);
    ctx.lineTo(px + stepW * 0.5, vh - h);
    ctx.lineTo(px + stepW, vh);
    ctx.closePath();
    ctx.fill();

    if (snowCol) {
      ctx.fillStyle = snowCol;
      ctx.beginPath();
      ctx.moveTo(px + stepW * 0.5, vh - h);
      ctx.lineTo(px + stepW * 0.36, vh - h + 16);
      ctx.lineTo(px + stepW * 0.5, vh - h + 12);
      ctx.lineTo(px + stepW * 0.64, vh - h + 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = col;
    }
  }
}

export function renderBiomeBackground(ctx, level, camX, elapsed, vw, vh, highContrast) {
  if (highContrast) {
    ctx.fillStyle = "#0b1120";
    ctx.fillRect(0, 0, vw, vh);
    return;
  }

  const id = level.id;

  if (id === 1) {
    // Level 1: Sunlit West Meadow
    drawDitheredSky(ctx, vw, vh, ["#3a8fd9", "#54aee8", "#7ec8f2", "#ade2fa", "#d9f5ff"]);
    // Pixel sun + corona
    const sx = Math.round(vw * 0.8 - camX * 0.02);
    ctx.fillStyle = "rgba(255, 245, 168, 0.25)";
    ctx.fillRect(sx - 28, 30, 56, 56);
    ctx.fillStyle = "#fff3a8";
    ctx.fillRect(sx - 18, 40, 36, 36);
    ctx.fillStyle = "#fffbe0";
    ctx.fillRect(sx - 12, 46, 24, 24);

    drawPixelClouds(ctx, vw, camX, elapsed, "#ffffff", "#cde7f7");
    drawMountains(ctx, vw, vh, camX, 0.12, 130, 110, "#5e98a8", "#e8f6ff");
    drawMountains(ctx, vw, vh, camX, 0.24, 88, 84, "#4b9669");
    drawMountains(ctx, vw, vh, camX, 0.40, 54, 60, "#357551");

    // Diagonal sunbeams
    ctx.fillStyle = "rgba(255, 250, 200, 0.08)";
    for (let i = 0; i < 3; i++) {
      const bx = 90 + i * 190 - Math.round((camX * 0.15) % 190);
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx + 44, 0);
      ctx.lineTo(bx - 50, vh);
      ctx.lineTo(bx - 94, vh);
      ctx.closePath();
      ctx.fill();
    }
  } else if (id === 2) {
    // Level 2: Whispering Bamboo Bridges
    drawDitheredSky(ctx, vw, vh, ["#174854", "#22606b", "#358086", "#5ba69f", "#8fd1be"]);
    drawPixelClouds(ctx, vw, camX, elapsed * 0.6, "#b4e8d8", "#75b5ab");
    drawMountains(ctx, vw, vh, camX, 0.10, 135, 120, "#245759");

    // Parallax Bamboo Stalks (far & mid)
    [
      { speed: 0.22, step: 56, w: 6, col: "#2a6953", hi: "#3c8566" },
      { speed: 0.38, step: 88, w: 10, col: "#1e5240", hi: "#347557" },
    ].forEach((layer) => {
      const off = Math.round(camX * layer.speed) % layer.step;
      for (let x = -layer.step; x < vw + layer.step; x += layer.step) {
        const px = x - off;
        ctx.fillStyle = layer.col;
        ctx.fillRect(px, 24, layer.w, vh - 24);
        ctx.fillStyle = layer.hi;
        ctx.fillRect(px + 1, 24, 2, vh - 24);
        // Bamboo segments & leaves
        for (let y = 40; y < vh; y += 36) {
          ctx.fillStyle = "#14382c";
          ctx.fillRect(px - 1, y, layer.w + 2, 2);
          ctx.fillStyle = layer.hi;
          ctx.fillRect(px + layer.w, y - 4, 8, 3);
          ctx.fillRect(px - 7, y + 6, 7, 3);
        }
      }
    });
  } else if (id === 3) {
    // Level 3: Obsidian Viaduct
    drawDitheredSky(ctx, vw, vh, ["#161029", "#28193d", "#45234d", "#6e2e54", "#9e444d"]);
    // Distant volcano & ruined aqueduct arches
    drawMountains(ctx, vw, vh, camX, 0.12, 135, 130, "#2f1b38");
    const archStep = 96;
    const off = Math.round(camX * 0.28) % archStep;
    ctx.fillStyle = "#22142b";
    for (let x = -archStep; x < vw + archStep; x += archStep) {
      const px = x - off;
      ctx.fillRect(px, vh - 120, 18, 120);
      ctx.fillRect(px, vh - 120, archStep, 18);
    }
    // Rising ember motes
    ctx.fillStyle = "#ff9a3c";
    for (let i = 0; i < 18; i++) {
      const ex = Math.round((i * 47 + elapsed * 14) % vw);
      const ey = Math.round(vh - ((elapsed * 28 + i * 31) % vh));
      ctx.fillRect(ex, ey, 2, 2);
    }
  } else {
    // Level 4: Eastern Spire (Boss Arena)
    drawDitheredSky(ctx, vw, vh, ["#090e1c", "#101b33", "#182b4a", "#213c61"]);
    // Twinkling pixel stars
    for (let i = 0; i < 36; i++) {
      const sx = (i * 73 + 19) % vw;
      const sy = (i * 41 + 11) % 180;
      const bright = Math.sin(elapsed * 3 + i) > 0.2;
      ctx.fillStyle = bright ? "#e0f2fe" : "#64748b";
      ctx.fillRect(sx, sy, 2, 2);
    }
    // Crescent moon
    const mx = Math.round(vw * 0.78 - camX * 0.02);
    ctx.fillStyle = "#d9fff9";
    ctx.fillRect(mx - 18, 32, 36, 36);
    ctx.fillStyle = "#101b33";
    ctx.fillRect(mx - 10, 28, 30, 30);

    // Distant spires
    drawMountains(ctx, vw, vh, camX, 0.16, 118, 88, "#16243d");
    drawMountains(ctx, vw, vh, camX, 0.30, 74, 64, "#0f1a2e");
  }
}
