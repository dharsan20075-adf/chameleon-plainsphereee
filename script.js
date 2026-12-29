"use strict";

/**
 * Chameleon Plainsphere — Phase 03: Canvas Rendering
 * Layered HTML5 Canvas rendering system powered by requestAnimationFrame.
 * Features a deep celestial sky with a subtle Milky Way stardust band,
 * drifting nebula clouds, multi-depth parallax stars, floating cosmic dust,
 * branching decorative constellations with animated starlight tracers,
 * astrolabe orbital guides, shooting stars, and the Chameleon Plainsphere core.
 */

const ACCENTS = {
  aurora: {
    label: "Aurora",
    primary: "#38bdf8",
    secondary: "#a78bfa",
    tertiary: "#34d399",
    primaryRgb: "56, 189, 248",
    secondaryRgb: "167, 139, 250",
    tertiaryRgb: "52, 211, 153",
  },
  nebula: {
    label: "Nebula",
    primary: "#a78bfa",
    secondary: "#f472b6",
    tertiary: "#38bdf8",
    primaryRgb: "167, 139, 250",
    secondaryRgb: "244, 114, 182",
    tertiaryRgb: "56, 189, 248",
  },
  nova: {
    label: "Nova",
    primary: "#f472b6",
    secondary: "#fbbf24",
    tertiary: "#a78bfa",
    primaryRgb: "244, 114, 182",
    secondaryRgb: "251, 191, 36",
    tertiaryRgb: "167, 139, 250",
  },
  solar: {
    label: "Solar",
    primary: "#fbbf24",
    secondary: "#f472b6",
    tertiary: "#38bdf8",
    primaryRgb: "251, 191, 36",
    secondaryRgb: "244, 114, 182",
    tertiaryRgb: "56, 189, 248",
  },
  emerald: {
    label: "Emerald",
    primary: "#34d399",
    secondary: "#38bdf8",
    tertiary: "#fbbf24",
    primaryRgb: "52, 211, 153",
    secondaryRgb: "56, 189, 248",
    tertiaryRgb: "251, 191, 36",
  },
};

const STAR_TINTS = [
  "255, 255, 255",
  "196, 224, 255",
  "221, 214, 254",
  "254, 240, 138",
  "251, 207, 232",
  "167, 243, 208",
];

/**
 * Decorative constellation blueprints placed in normalized [0..1] viewport space.
 * Each entry defines stars (with relative magnitude) and explicit edge pairs so
 * branching celestial shapes render cleanly at any aspect ratio.
 */
const CONSTELLATION_BLUEPRINTS = [
  {
    name: "Cassiopeia",
    labelOffset: [0, -14],
    stars: [
      { x: 0.065, y: 0.17, mag: 1.0 },
      { x: 0.11, y: 0.25, mag: 0.85 },
      { x: 0.155, y: 0.19, mag: 1.1 },
      { x: 0.2, y: 0.28, mag: 0.8 },
      { x: 0.245, y: 0.2, mag: 0.95 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
  },
  {
    name: "Cygnus",
    labelOffset: [0, -14],
    stars: [
      { x: 0.825, y: 0.115, mag: 1.15 },
      { x: 0.84, y: 0.21, mag: 0.95 },
      { x: 0.855, y: 0.33, mag: 0.9 },
      { x: 0.77, y: 0.23, mag: 0.85 },
      { x: 0.915, y: 0.19, mag: 0.85 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [3, 1],
      [1, 4],
    ],
  },
  {
    name: "Lyra",
    labelOffset: [0, 16],
    stars: [
      { x: 0.11, y: 0.7, mag: 1.2 },
      { x: 0.145, y: 0.78, mag: 0.85 },
      { x: 0.205, y: 0.76, mag: 0.8 },
      { x: 0.225, y: 0.85, mag: 0.9 },
      { x: 0.16, y: 0.87, mag: 0.85 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 1],
    ],
  },
  {
    name: "Aquila",
    labelOffset: [0, 16],
    stars: [
      { x: 0.755, y: 0.82, mag: 0.85 },
      { x: 0.81, y: 0.76, mag: 1.1 },
      { x: 0.865, y: 0.7, mag: 0.9 },
      { x: 0.87, y: 0.82, mag: 0.8 },
      { x: 0.925, y: 0.77, mag: 0.95 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [1, 3],
      [3, 4],
    ],
  },
  {
    name: "Corvus",
    labelOffset: [0, -12],
    stars: [
      { x: 0.34, y: 0.115, mag: 0.75 },
      { x: 0.39, y: 0.15, mag: 0.9 },
      { x: 0.42, y: 0.095, mag: 0.7 },
    ],
    edges: [
      [0, 1],
      [1, 2],
    ],
  },
  {
    name: "Triangulum",
    labelOffset: [0, 15],
    stars: [
      { x: 0.59, y: 0.86, mag: 0.85 },
      { x: 0.65, y: 0.91, mag: 0.75 },
      { x: 0.695, y: 0.835, mag: 0.8 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 0],
    ],
  },
];

const CONFIG = {
  maxDeltaTime: 0.05,
  baseStarCount: 185,
  sparkleStarCount: 16,
  cosmicDustCount: 38,
  maxShootingStars: 2,
  shootingStarInterval: [3.8, 8.2],
  fpsSampleWindow: 0.45, // seconds between UI FPS readout updates
  colors: {
    skyTop: "#0c1233",
    skyMid: "#080c23",
    skyBottom: "#040614",
    title: "#f1f5ff",
    subtitle: "#a9b6e0",
  },
};

const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

const gameState = {
  width: 0,
  height: 0,
  dpr: 1,
  time: 0,
  lastTimestamp: 0,
  frameCount: 0,
  fpsAccumTime: 0,
  fpsFrames: 0,
  fps: 0,
  running: false,
  paused: false,
  showGuides: true,
  accentKey: "aurora",
  pulseRipple: 0,
  rafId: null,
  stars: [],
  dustMotes: [],
  constellations: [],
  shootingStars: [],
  nextShootingStarIn: 2.8,
  prefersReducedMotion: reducedMotionQuery.matches,
};

const dom = {
  canvas: null,
  ctx: null,
  statusPill: null,
  statusText: null,
  viewportReadout: null,
  fpsReadout: null,
  accentName: null,
  sectorBadge: null,
  btnGuides: null,
  btnPause: null,
  pauseLabel: null,
  btnReset: null,
  spectrumOrbs: [],
};

let resizeObserver = null;

function randomRange(min, max) {
  return min + Math.random() * (max - min);
}

function getAccent() {
  return ACCENTS[gameState.accentKey] || ACCENTS.aurora;
}

function setStatus(label) {
  if (dom.statusText) {
    dom.statusText.textContent = label;
  } else if (dom.statusPill) {
    dom.statusPill.textContent = label;
  }
}

function updateFpsReadout(value) {
  if (!dom.fpsReadout) return;
  dom.fpsReadout.textContent = value > 0 ? `${Math.round(value)} FPS` : "-- FPS";
}

function seedCelestialField(width, height) {
  const areaScale = Math.max(0.75, Math.min(1.6, (width * height) / (960 * 540)));

  // Multi-depth starfield (depth: 0 = far, 1 = mid, 2 = near sparkle)
  const starCount = Math.round(CONFIG.baseStarCount * areaScale);
  const stars = [];
  for (let i = 0; i < starCount; i++) {
    const isSparkle = i < CONFIG.sparkleStarCount;
    const depth = isSparkle ? 2 : i % 3 === 0 ? 1 : 0;

    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      depth,
      radius: isSparkle
        ? randomRange(1.75, 2.75)
        : depth === 1
          ? randomRange(1.0, 1.65)
          : randomRange(0.45, 1.05),
      baseAlpha: isSparkle
        ? randomRange(0.72, 0.96)
        : depth === 1
          ? randomRange(0.42, 0.82)
          : randomRange(0.2, 0.56),
      twinkleSpeed: randomRange(0.75, 2.75),
      twinklePhase: Math.random() * Math.PI * 2,
      driftX: depth === 0 ? 0.6 : depth === 1 ? 1.8 : 2.8,
      tint: STAR_TINTS[i % STAR_TINTS.length],
      sparkle: isSparkle,
    });
  }
  gameState.stars = stars;

  // Floating translucent cosmic dust motes
  const dustCount = Math.round(CONFIG.cosmicDustCount * areaScale);
  const dustMotes = [];
  for (let i = 0; i < dustCount; i++) {
    dustMotes.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: randomRange(-6.5, 6.5),
      vy: randomRange(-4.5, -1.2),
      radius: randomRange(0.9, 2.4),
      alpha: randomRange(0.08, 0.24),
      phase: Math.random() * Math.PI * 2,
      tint: STAR_TINTS[i % STAR_TINTS.length],
    });
  }
  gameState.dustMotes = dustMotes;

  // Resolve constellation blueprints to canvas-space coordinates
  gameState.constellations = CONSTELLATION_BLUEPRINTS.map((bp, idx) => ({
    name: bp.name,
    labelOffset: bp.labelOffset,
    phaseOffset: idx * 1.15,
    stars: bp.stars.map((s) => ({
      nx: s.x,
      ny: s.y,
      x: s.x * width,
      y: s.y * height,
      mag: s.mag,
    })),
    edges: bp.edges,
  }));
}

function updateConstellationCoords(width, height) {
  for (let c = 0; c < gameState.constellations.length; c++) {
    const constellation = gameState.constellations[c];
    for (let i = 0; i < constellation.stars.length; i++) {
      const star = constellation.stars[i];
      star.x = star.nx * width;
      star.y = star.ny * height;
    }
  }
}

function resizeCanvas() {
  if (!dom.canvas || !dom.ctx) return;

  const rect = dom.canvas.getBoundingClientRect();
  const width = Math.max(1, Math.floor(rect.width));
  const height = Math.max(1, Math.floor(rect.height));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  if (width === gameState.width && height === gameState.height && dpr === gameState.dpr) {
    return;
  }

  const needsSeed = gameState.stars.length === 0;
  const prevWidth = gameState.width || width;
  const prevHeight = gameState.height || height;

  gameState.width = width;
  gameState.height = height;
  gameState.dpr = dpr;

  dom.canvas.width = Math.floor(width * dpr);
  dom.canvas.height = Math.floor(height * dpr);
  dom.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  if (needsSeed) {
    seedCelestialField(width, height);
  } else {
    // Proportionally remap stars and dust so resizing never pops the field
    const sx = width / prevWidth;
    const sy = height / prevHeight;
    for (let i = 0; i < gameState.stars.length; i++) {
      gameState.stars[i].x *= sx;
      gameState.stars[i].y *= sy;
    }
    for (let i = 0; i < gameState.dustMotes.length; i++) {
      gameState.dustMotes[i].x *= sx;
      gameState.dustMotes[i].y *= sy;
    }
    updateConstellationCoords(width, height);
  }

  if (dom.viewportReadout) {
    dom.viewportReadout.textContent = `${width} × ${height}`;
  }

  renderFrame();
}

function spawnShootingStar() {
  const { width, height } = gameState;
  const fromLeft = Math.random() > 0.35;
  const startX = fromLeft ? randomRange(width * 0.12, width * 0.65) : randomRange(width * 0.55, width * 0.94);
  const startY = randomRange(height * 0.03, height * 0.34);
  const angle = fromLeft ? randomRange(Math.PI * 0.16, Math.PI * 0.32) : randomRange(Math.PI * 0.68, Math.PI * 0.84);
  const speed = randomRange(360, 560);

  gameState.shootingStars.push({
    x: startX,
    y: startY,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    life: 0,
    maxLife: randomRange(0.75, 1.25),
    length: randomRange(90, 155),
    rgb: STAR_TINTS[Math.floor(Math.random() * STAR_TINTS.length)],
  });
}

function updateSimulation(dt) {
  if (!gameState.prefersReducedMotion) {
    gameState.time += dt;

    const { width, height } = gameState;

    // Gentle parallax horizontal wrap for star layers
    for (let i = 0; i < gameState.stars.length; i++) {
      const s = gameState.stars[i];
      s.x -= s.driftX * dt;
      if (s.x < -6) s.x = width + 6;
    }

    // Soft floating drift for cosmic dust motes
    for (let i = 0; i < gameState.dustMotes.length; i++) {
      const d = gameState.dustMotes[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.x < -10) d.x = width + 10;
      else if (d.x > width + 10) d.x = -10;
      if (d.y < -10) d.y = height + 10;
    }

    // Shooting star spawner and update
    for (let i = gameState.shootingStars.length - 1; i >= 0; i--) {
      const s = gameState.shootingStars[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life += dt;
      if (s.life >= s.maxLife) {
        gameState.shootingStars.splice(i, 1);
      }
    }

    gameState.nextShootingStarIn -= dt;
    if (gameState.nextShootingStarIn <= 0 && gameState.shootingStars.length < CONFIG.maxShootingStars) {
      spawnShootingStar();
      gameState.nextShootingStarIn = randomRange(
        CONFIG.shootingStarInterval[0],
        CONFIG.shootingStarInterval[1]
      );
    }
  }

  // Always settle active reset ripple smoothly
  if (gameState.pulseRipple > 0) {
    gameState.pulseRipple = Math.max(0, gameState.pulseRipple - dt * 1.15);
  }
}

/* =========================================================
   Layered Canvas Rendering Pipeline
   ========================================================= */
function drawSkyBackdrop(ctx, width, height, accent, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, CONFIG.colors.skyTop);
  sky.addColorStop(0.55, CONFIG.colors.skyMid);
  sky.addColorStop(1, CONFIG.colors.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Subtle diagonal Milky Way stardust band
  ctx.save();
  ctx.translate(width * 0.5, height * 0.5);
  ctx.rotate(-0.42);
  const bandHeight = Math.max(120, Math.min(width, height) * 0.34);
  const bandGrad = ctx.createLinearGradient(0, -bandHeight, 0, bandHeight);
  bandGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
  bandGrad.addColorStop(0.35, `rgba(${accent.secondaryRgb}, 0.055)`);
  bandGrad.addColorStop(0.5, `rgba(${accent.primaryRgb}, 0.085)`);
  bandGrad.addColorStop(0.68, `rgba(${accent.tertiaryRgb}, 0.045)`);
  bandGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = bandGrad;
  const bandWidth = Math.hypot(width, height) * 1.15;
  ctx.fillRect(-bandWidth * 0.5, -bandHeight, bandWidth, bandHeight * 2);
  ctx.restore();

  // Drifting nebula clouds
  const driftX = Math.sin(time * 0.16) * width * 0.04;
  const driftY = Math.cos(time * 0.13) * height * 0.03;

  const centerGlow = ctx.createRadialGradient(
    width * 0.5 + driftX * 0.4,
    height * 0.5 + driftY * 0.4,
    12,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.52
  );
  centerGlow.addColorStop(0, `rgba(${accent.primaryRgb}, 0.18)`);
  centerGlow.addColorStop(0.46, `rgba(${accent.secondaryRgb}, 0.08)`);
  centerGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = centerGlow;
  ctx.fillRect(0, 0, width, height);

  const leftNebula = ctx.createRadialGradient(
    width * 0.16 - driftX,
    height * 0.22 + driftY,
    6,
    width * 0.16,
    height * 0.22,
    Math.min(width, height) * 0.5
  );
  leftNebula.addColorStop(0, `rgba(${accent.secondaryRgb}, 0.16)`);
  leftNebula.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = leftNebula;
  ctx.fillRect(0, 0, width, height);

  const rightNebula = ctx.createRadialGradient(
    width * 0.84 + driftX,
    height * 0.78 - driftY,
    6,
    width * 0.84,
    height * 0.78,
    Math.min(width, height) * 0.48
  );
  rightNebula.addColorStop(0, `rgba(${accent.tertiaryRgb}, 0.14)`);
  rightNebula.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = rightNebula;
  ctx.fillRect(0, 0, width, height);
}

function drawStarfield(ctx, time) {
  for (let i = 0; i < gameState.stars.length; i++) {
    const s = gameState.stars[i];
    const twinkle = 0.6 + 0.4 * Math.sin(time * s.twinkleSpeed + s.twinklePhase);
    const alpha = Math.min(1, s.baseAlpha * twinkle);

    ctx.fillStyle = `rgba(${s.tint}, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
    ctx.fill();

    if (s.sparkle) {
      const arm = s.radius * (2.6 + twinkle * 1.45);
      ctx.strokeStyle = `rgba(${s.tint}, ${(alpha * 0.54).toFixed(3)})`;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(s.x - arm, s.y);
      ctx.lineTo(s.x + arm, s.y);
      ctx.moveTo(s.x, s.y - arm);
      ctx.lineTo(s.x, s.y + arm);
      ctx.stroke();
    }
  }
}

function drawCosmicDust(ctx, time) {
  for (let i = 0; i < gameState.dustMotes.length; i++) {
    const d = gameState.dustMotes[i];
    const shimmer = 0.55 + 0.45 * Math.sin(time * 1.3 + d.phase);
    const alpha = d.alpha * shimmer;

    ctx.fillStyle = `rgba(${d.tint}, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawConstellations(ctx, width, accent, time) {
  const showLabels = width >= 540;

  ctx.save();
  for (let c = 0; c < gameState.constellations.length; c++) {
    const constellation = gameState.constellations[c];
    const { stars, edges, phaseOffset, name, labelOffset } = constellation;

    // Soft glowing edge pass
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = `rgba(${accent.primaryRgb}, 0.09)`;
    ctx.beginPath();
    for (let e = 0; e < edges.length; e++) {
      const a = stars[edges[e][0]];
      const b = stars[edges[e][1]];
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    ctx.stroke();

    // Crisp constellation filaments
    ctx.lineWidth = 1;
    ctx.strokeStyle = `rgba(${accent.primaryRgb}, 0.28)`;
    ctx.beginPath();
    for (let e = 0; e < edges.length; e++) {
      const a = stars[edges[e][0]];
      const b = stars[edges[e][1]];
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    ctx.stroke();

    // Animated starlight tracer bead traveling along one active edge at a time
    if (edges.length > 0 && !gameState.prefersReducedMotion) {
      const cycle = ((time * 0.45 + phaseOffset) % edges.length + edges.length) % edges.length;
      const edgeIdx = Math.floor(cycle);
      const t = cycle - edgeIdx;
      const a = stars[edges[edgeIdx][0]];
      const b = stars[edges[edgeIdx][1]];
      const px = a.x + (b.x - a.x) * t;
      const py = a.y + (b.y - a.y) * t;
      const pulseAlpha = Math.sin(t * Math.PI) * 0.85;

      ctx.fillStyle = `rgba(255, 255, 255, ${pulseAlpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Constellation star nodes
    let cx = 0;
    let cy = 0;
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      cx += st.x;
      cy += st.y;

      const pulse = 0.58 + 0.42 * Math.sin(time * 1.9 + phaseOffset + i * 0.85);
      const nodeR = 1.9 * st.mag;

      // Halo ring
      ctx.strokeStyle = `rgba(${accent.secondaryRgb}, ${(0.22 + pulse * 0.24).toFixed(3)})`;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(st.x, st.y, nodeR + 3.4, 0, Math.PI * 2);
      ctx.stroke();

      // Core sparkle star
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.55 + pulse * 0.42).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(st.x, st.y, nodeR, 0, Math.PI * 2);
      ctx.fill();

      if (st.mag >= 1.05) {
        drawSparkStar(ctx, st.x, st.y, 4.4 + pulse * 1.1, `rgba(${accent.primaryRgb}, 0.55)`);
      }
    }

    // Faint celestial cartography label
    if (showLabels && stars.length > 0) {
      cx /= stars.length;
      cy /= stars.length;
      ctx.font = '600 9px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(186, 204, 248, 0.34)";
      ctx.fillText(name.toUpperCase(), cx + labelOffset[0], cy + labelOffset[1]);
    }
  }
  ctx.restore();
}

function drawAstrolabeGuides(ctx, width, height, accent, time) {
  const cx = width * 0.5;
  const cy = height * 0.5;
  const outerR = Math.min(width, height) * 0.43;

  ctx.save();
  ctx.translate(cx, cy);

  // Subtle crosshairs
  ctx.strokeStyle = "rgba(190, 205, 255, 0.075)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-width * 0.48, 0);
  ctx.lineTo(width * 0.48, 0);
  ctx.moveTo(0, -height * 0.48);
  ctx.lineTo(0, height * 0.48);
  ctx.stroke();

  // Outer dashed astrolabe circle
  ctx.setLineDash([4, 8]);
  ctx.strokeStyle = `rgba(${accent.primaryRgb}, 0.24)`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, outerR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Secondary ecliptic ring
  ctx.strokeStyle = `rgba(${accent.secondaryRgb}, 0.16)`;
  ctx.beginPath();
  ctx.arc(0, 0, outerR * 0.78, 0, Math.PI * 2);
  ctx.stroke();

  // Cardinal diamond markers on outer ring
  const cardinals = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
  ctx.fillStyle = `rgba(${accent.primaryRgb}, 0.45)`;
  for (let i = 0; i < cardinals.length; i++) {
    const a = cardinals[i];
    const mx = Math.cos(a) * outerR;
    const my = Math.sin(a) * outerR;
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(Math.PI * 0.25);
    ctx.fillRect(-2.5, -2.5, 5, 5);
    ctx.restore();
  }

  // Slowly rotating degree ticks
  ctx.rotate(time * 0.04);
  const tickCount = 36;
  ctx.strokeStyle = "rgba(220, 232, 255, 0.18)";
  for (let i = 0; i < tickCount; i++) {
    const angle = (i / tickCount) * Math.PI * 2;
    const isMajor = i % 3 === 0;
    const inner = outerR - (isMajor ? 9 : 4.5);
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    ctx.lineTo(Math.cos(angle) * outerR, Math.sin(angle) * outerR);
    ctx.stroke();
  }

  ctx.restore();
}

function drawShootingStars(ctx) {
  for (let i = 0; i < gameState.shootingStars.length; i++) {
    const s = gameState.shootingStars[i];
    const progress = s.life / s.maxLife;
    const fade = Math.sin(progress * Math.PI);
    const mag = Math.hypot(s.vx, s.vy) || 1;
    const tailX = s.x - (s.vx / mag) * s.length;
    const tailY = s.y - (s.vy / mag) * s.length;

    const grad = ctx.createLinearGradient(tailX, tailY, s.x, s.y);
    grad.addColorStop(0, `rgba(${s.rgb}, 0)`);
    grad.addColorStop(0.72, `rgba(${s.rgb}, ${(fade * 0.55).toFixed(3)})`);
    grad.addColorStop(1, `rgba(255, 255, 255, ${(fade * 0.96).toFixed(3)})`);

    ctx.save();
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(s.x, s.y);
    ctx.stroke();

    ctx.fillStyle = `rgba(255, 255, 255, ${fade.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawResetRipple(ctx, width, height, accent) {
  if (gameState.pulseRipple <= 0) return;

  const progress = 1 - gameState.pulseRipple;
  const cx = width * 0.5;
  const cy = height * 0.5;
  const minDim = Math.min(width, height);
  const radius = minDim * (0.14 + progress * 0.44);

  ctx.save();
  ctx.strokeStyle = `rgba(${accent.primaryRgb}, ${(gameState.pulseRipple * 0.55).toFixed(3)})`;
  ctx.lineWidth = 2.5 * gameState.pulseRipple;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawPlainsphereEmblem(ctx, width, height, accent, time) {
  const cx = width * 0.5;
  const cy = height * 0.49;
  const baseRadius = Math.max(54, Math.min(width, height) * 0.21);
  const pulse = Math.sin(time * 1.55) * 3.5;
  const radius = baseRadius + pulse;

  // Outer celestial halo
  const halo = ctx.createRadialGradient(cx, cy, radius * 0.6, cx, cy, radius * 1.65);
  halo.addColorStop(0, `rgba(${accent.primaryRgb}, 0.24)`);
  halo.addColorStop(0.55, `rgba(${accent.secondaryRgb}, 0.08)`);
  halo.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.65, 0, Math.PI * 2);
  ctx.fill();

  // Sphere iridescent body
  const fill = ctx.createRadialGradient(
    cx - radius * 0.3,
    cy - radius * 0.32,
    radius * 0.08,
    cx,
    cy,
    radius
  );
  fill.addColorStop(0, `rgba(${accent.primaryRgb}, 0.38)`);
  fill.addColorStop(0.52, `rgba(${accent.secondaryRgb}, 0.22)`);
  fill.addColorStop(0.85, `rgba(${accent.tertiaryRgb}, 0.14)`);
  fill.addColorStop(1, "rgba(7, 10, 29, 0.25)");

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();

  // Glowing sphere rim
  const rimGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  rimGrad.addColorStop(0, accent.primary);
  rimGrad.addColorStop(0.5, accent.secondary);
  rimGrad.addColorStop(1, accent.tertiary);

  ctx.strokeStyle = rimGrad;
  ctx.lineWidth = 1.6;
  ctx.globalAlpha = 0.72;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Dual tilted orbital rings + orbiting moon beads
  drawOrbitRing(ctx, cx, cy, radius * 1.28, radius * 0.34, -0.34 + time * 0.08, accent.primaryRgb, time * 0.65, accent.primary);
  drawOrbitRing(ctx, cx, cy, radius * 1.18, radius * 0.42, 0.56 - time * 0.06, accent.secondaryRgb, -time * 0.48 + 2.1, accent.tertiary);

  // Subtle 4-point crown star above title
  const starY = cy - Math.max(24, baseRadius * 0.38);
  drawSparkStar(ctx, cx, starY, 6 + Math.sin(time * 2.4) * 1.1, "rgba(254, 240, 138, 0.92)");

  // Typography centered within the plainsphere
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const titleSize = Math.max(15, Math.min(26, Math.round(baseRadius * 0.24)));
  ctx.font = `700 ${titleSize}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillStyle = CONFIG.colors.title;
  ctx.shadowColor = `rgba(${accent.primaryRgb}, 0.45)`;
  ctx.shadowBlur = 16;
  ctx.fillText("CHAMELEON PLAINSPHERE", cx, cy + 2, width - 32);
  ctx.shadowBlur = 0;

  const subSize = Math.max(10, Math.min(13, Math.round(baseRadius * 0.115)));
  ctx.font = `500 ${subSize}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillStyle = CONFIG.colors.subtitle;
  ctx.fillText("Celestial canvas rendering active", cx, cy + titleSize * 1.1, width - 32);
}

function drawOrbitRing(ctx, cx, cy, rx, ry, rotation, ringRgb, moonAngle, moonColor) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);

  ctx.strokeStyle = `rgba(${ringRgb}, 0.42)`;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();

  const mx = Math.cos(moonAngle) * rx;
  const my = Math.sin(moonAngle) * ry;

  ctx.fillStyle = moonColor;
  ctx.shadowColor = moonColor;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(mx, my, 1.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSparkStar(ctx, x, y, r, fillStyle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = fillStyle;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.quadraticCurveTo(0, 0, 0, r);
  ctx.quadraticCurveTo(0, 0, -r, 0);
  ctx.quadraticCurveTo(0, 0, 0, -r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawVignette(ctx, width, height) {
  const outer = Math.hypot(width, height) * 0.56;
  const vig = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    Math.min(width, height) * 0.34,
    width * 0.5,
    height * 0.5,
    outer
  );
  vig.addColorStop(0, "rgba(0, 0, 0, 0)");
  vig.addColorStop(1, "rgba(2, 4, 16, 0.5)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);
}

const RENDER_LAYERS = [
  (ctx, state, accent) => drawSkyBackdrop(ctx, state.width, state.height, accent, state.time),
  (ctx, state) => drawStarfield(ctx, state.time),
  (ctx, state) => drawCosmicDust(ctx, state.time),
  (ctx, state, accent) => {
    if (state.showGuides) {
      drawConstellations(ctx, state.width, accent, state.time);
      drawAstrolabeGuides(ctx, state.width, state.height, accent, state.time);
    }
  },
  (ctx) => drawShootingStars(ctx),
  (ctx, state, accent) => drawResetRipple(ctx, state.width, state.height, accent),
  (ctx, state, accent) => drawPlainsphereEmblem(ctx, state.width, state.height, accent, state.time),
  (ctx, state) => drawVignette(ctx, state.width, state.height),
];

function renderFrame() {
  const { ctx } = dom;
  const { width, height } = gameState;
  if (!ctx || width <= 0 || height <= 0) return;

  ctx.clearRect(0, 0, width, height);

  const accent = getAccent();
  for (let i = 0; i < RENDER_LAYERS.length; i++) {
    RENDER_LAYERS[i](ctx, gameState, accent);
  }
}

/* =========================================================
   requestAnimationFrame Loop Controller
   ========================================================= */
function scheduleNextFrame() {
  if (!gameState.running || gameState.paused || gameState.rafId !== null) return;
  gameState.rafId = window.requestAnimationFrame(renderLoop);
}

function startLoop() {
  if (gameState.running && !gameState.paused) return;
  gameState.running = true;
  gameState.lastTimestamp = 0;
  gameState.fpsAccumTime = 0;
  gameState.fpsFrames = 0;
  scheduleNextFrame();
}

function stopLoop() {
  if (gameState.rafId !== null) {
    window.cancelAnimationFrame(gameState.rafId);
    gameState.rafId = null;
  }
  gameState.lastTimestamp = 0;
  updateFpsReadout(0);
}

function renderLoop(timestamp) {
  gameState.rafId = null;
  if (!gameState.running || gameState.paused) {
    return;
  }

  if (gameState.lastTimestamp === 0) {
    gameState.lastTimestamp = timestamp;
  }

  const rawDt = (timestamp - gameState.lastTimestamp) / 1000;
  const dt = Math.min(Math.max(rawDt, 0), CONFIG.maxDeltaTime);
  gameState.lastTimestamp = timestamp;

  updateSimulation(dt);
  renderFrame();

  gameState.frameCount += 1;
  gameState.fpsFrames += 1;
  gameState.fpsAccumTime += rawDt;
  if (gameState.fpsAccumTime >= CONFIG.fpsSampleWindow) {
    gameState.fps = gameState.fpsFrames / gameState.fpsAccumTime;
    gameState.fpsAccumTime = 0;
    gameState.fpsFrames = 0;
    updateFpsReadout(gameState.fps);
  }

  scheduleNextFrame();
}

/* =========================================================
   HUD Control Handlers
   ========================================================= */
function setAccent(accentKey) {
  if (!ACCENTS[accentKey]) return;
  gameState.accentKey = accentKey;
  document.body.setAttribute("data-accent", accentKey);

  if (dom.accentName) {
    dom.accentName.textContent = ACCENTS[accentKey].label;
  }

  dom.spectrumOrbs.forEach((orb) => {
    const active = orb.dataset.accent === accentKey;
    orb.classList.toggle("is-active", active);
    orb.setAttribute("aria-pressed", String(active));
  });

  renderFrame();
}

function toggleGuides() {
  gameState.showGuides = !gameState.showGuides;
  if (dom.btnGuides) {
    dom.btnGuides.setAttribute("aria-pressed", String(gameState.showGuides));
  }
  setStatus(gameState.showGuides ? "Guides Shown" : "Guides Hidden");
  renderFrame();
}

function togglePause() {
  gameState.paused = !gameState.paused;
  document.body.classList.toggle("is-paused", gameState.paused);

  if (dom.btnPause) {
    dom.btnPause.setAttribute("aria-pressed", String(gameState.paused));
  }
  if (dom.pauseLabel) {
    dom.pauseLabel.textContent = gameState.paused ? "Resume" : "Pause";
  }
  if (dom.sectorBadge) {
    dom.sectorBadge.textContent = gameState.paused ? "Orbit I · Paused" : "Orbit I · Ready";
  }

  if (gameState.paused) {
    stopLoop();
    setStatus("Orbit Paused");
    renderFrame();
  } else {
    setStatus("Rendering Active");
    gameState.lastTimestamp = 0;
    gameState.fpsAccumTime = 0;
    gameState.fpsFrames = 0;
    scheduleNextFrame();
  }
}

function resetView() {
  gameState.time = 0;
  gameState.shootingStars = [];
  gameState.nextShootingStarIn = 2.4;
  gameState.pulseRipple = gameState.paused ? 0 : 1;
  seedCelestialField(gameState.width, gameState.height);
  setStatus("Starlight Reset");
  renderFrame();
}

function bindEvents() {
  window.addEventListener("resize", resizeCanvas);

  if (typeof ResizeObserver === "function" && dom.canvas) {
    resizeObserver = new ResizeObserver(() => resizeCanvas());
    resizeObserver.observe(dom.canvas);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopLoop();
    } else if (gameState.running && !gameState.paused) {
      gameState.lastTimestamp = 0;
      scheduleNextFrame();
    }
  });

  dom.spectrumOrbs.forEach((orb) => {
    orb.addEventListener("click", () => {
      setAccent(orb.dataset.accent);
    });
  });

  if (dom.btnGuides) {
    dom.btnGuides.addEventListener("click", toggleGuides);
  }
  if (dom.btnPause) {
    dom.btnPause.addEventListener("click", togglePause);
  }
  if (dom.btnReset) {
    dom.btnReset.addEventListener("click", resetView);
  }

  const handleMotionChange = (event) => {
    gameState.prefersReducedMotion = event.matches;
    renderFrame();
  };

  if (typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", handleMotionChange);
  }
}

function init() {
  dom.canvas = document.getElementById("gameCanvas");
  dom.statusPill = document.getElementById("statusPill");
  dom.statusText = document.getElementById("statusText");
  dom.viewportReadout = document.getElementById("viewportReadout");
  dom.fpsReadout = document.getElementById("fpsReadout");
  dom.accentName = document.getElementById("accentName");
  dom.sectorBadge = document.getElementById("sectorBadge");
  dom.btnGuides = document.getElementById("btnGuides");
  dom.btnPause = document.getElementById("btnPause");
  dom.pauseLabel = document.getElementById("pauseLabel");
  dom.btnReset = document.getElementById("btnReset");
  dom.spectrumOrbs = Array.from(document.querySelectorAll(".spectrum-orb"));

  if (!dom.canvas) {
    console.error("Failed to locate #gameCanvas element.");
    return;
  }

  dom.ctx = dom.canvas.getContext("2d");
  if (!dom.ctx) {
    console.error("2D rendering context is unavailable.");
    setStatus("Canvas Error");
    return;
  }

  resizeCanvas();
  bindEvents();
  setStatus("Rendering Active");
  startLoop();
}

window.addEventListener("DOMContentLoaded", init);
