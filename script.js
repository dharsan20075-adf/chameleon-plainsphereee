"use strict";

/**
 * Chameleon Plainsphere — Phase 02: Celestial Interface Design
 * Renders the celestial starfield, drifting nebula haze, astrolabe guides,
 * constellation accents, shooting stars, and interactive Chameleon Plainsphere
 * centerpiece, while powering the HUD layout controls.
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

const CONFIG = {
  maxDeltaTime: 0.05,
  baseStarCount: 150,
  sparkleStarCount: 14,
  shootingStarInterval: [4.5, 9.5],
  colors: {
    skyTop: "#0c1130",
    skyMid: "#080b21",
    skyBottom: "#050615",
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
  running: false,
  paused: false,
  showGuides: true,
  accentKey: "aurora",
  pulseRipple: 0, // 0..1 expanding ring triggered by Reset
  rafId: null,
  stars: [],
  constellations: [],
  shootingStar: null,
  nextShootingStarIn: 3.5,
  prefersReducedMotion: reducedMotionQuery.matches,
};

const dom = {
  canvas: null,
  ctx: null,
  statusPill: null,
  statusText: null,
  viewportReadout: null,
  accentName: null,
  sectorBadge: null,
  btnGuides: null,
  btnPause: null,
  pauseLabel: null,
  btnReset: null,
  spectrumOrbs: [],
};

function randomRange(min, max) {
  return min + Math.random() * (max - min);
}

function getAccent() {
  return ACCENTS[gameState.accentKey] || ACCENTS.aurora;
}

function seedCelestialField(width, height) {
  const areaScale = Math.max(0.75, Math.min(1.55, (width * height) / (960 * 540)));
  const count = Math.round(CONFIG.baseStarCount * areaScale);
  const stars = [];

  for (let i = 0; i < count; i++) {
    const isSparkle = i < CONFIG.sparkleStarCount;
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: isSparkle ? randomRange(1.7, 2.7) : randomRange(0.55, 1.55),
      baseAlpha: isSparkle ? randomRange(0.65, 0.95) : randomRange(0.25, 0.78),
      twinkleSpeed: randomRange(0.8, 2.8),
      twinklePhase: Math.random() * Math.PI * 2,
      tint: STAR_TINTS[i % STAR_TINTS.length],
      sparkle: isSparkle,
    });
  }

  gameState.stars = stars;

  // Build delicate perimeter constellation arcs around the board corners
  const constellations = [
    [
      [0.09, 0.2],
      [0.15, 0.14],
      [0.21, 0.22],
      [0.17, 0.34],
    ],
    [
      [0.82, 0.16],
      [0.89, 0.22],
      [0.92, 0.13],
      [0.86, 0.31],
    ],
    [
      [0.11, 0.78],
      [0.18, 0.86],
      [0.25, 0.79],
    ],
    [
      [0.77, 0.8],
      [0.85, 0.74],
      [0.91, 0.84],
    ],
  ];
  gameState.constellations = constellations;
}

function resizeCanvas() {
  if (!dom.canvas || !dom.ctx) return;

  const rect = dom.canvas.getBoundingClientRect();
  const width = Math.max(1, Math.floor(rect.width));
  const height = Math.max(1, Math.floor(rect.height));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  gameState.width = width;
  gameState.height = height;
  gameState.dpr = dpr;

  dom.canvas.width = Math.floor(width * dpr);
  dom.canvas.height = Math.floor(height * dpr);
  dom.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  seedCelestialField(width, height);

  if (dom.viewportReadout) {
    dom.viewportReadout.textContent = `${width} × ${height}`;
  }

  render();
}

function setStatus(label) {
  if (dom.statusText) {
    dom.statusText.textContent = label;
  } else if (dom.statusPill) {
    dom.statusPill.textContent = label;
  }
}

function spawnShootingStar() {
  const { width, height } = gameState;
  const startX = randomRange(width * 0.15, width * 0.88);
  const startY = randomRange(height * 0.04, height * 0.38);
  const angle = randomRange(Math.PI * 0.68, Math.PI * 0.82);
  const speed = randomRange(380, 560);

  gameState.shootingStar = {
    x: startX,
    y: startY,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    life: 0,
    maxLife: randomRange(0.7, 1.15),
    length: randomRange(85, 145),
    rgb: STAR_TINTS[Math.floor(Math.random() * STAR_TINTS.length)],
  };
}

function update(dt) {
  if (gameState.paused) return;

  if (!gameState.prefersReducedMotion) {
    gameState.time += dt;

    // Shooting star lifecycle
    if (gameState.shootingStar) {
      const s = gameState.shootingStar;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life += dt;
      if (s.life >= s.maxLife) {
        gameState.shootingStar = null;
        gameState.nextShootingStarIn = randomRange(
          CONFIG.shootingStarInterval[0],
          CONFIG.shootingStarInterval[1]
        );
      }
    } else {
      gameState.nextShootingStarIn -= dt;
      if (gameState.nextShootingStarIn <= 0) {
        spawnShootingStar();
      }
    }
  }

  // Smoothly decay reset ripple regardless of reduced-motion setting
  if (gameState.pulseRipple > 0) {
    gameState.pulseRipple = Math.max(0, gameState.pulseRipple - dt * 1.15);
  }
}

function drawSkyBackground(ctx, width, height, accent, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, CONFIG.colors.skyTop);
  sky.addColorStop(0.55, CONFIG.colors.skyMid);
  sky.addColorStop(1, CONFIG.colors.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  const driftX = Math.sin(time * 0.16) * width * 0.04;
  const driftY = Math.cos(time * 0.13) * height * 0.03;

  // Primary nebula glow near center
  const centerGlow = ctx.createRadialGradient(
    width * 0.5 + driftX * 0.4,
    height * 0.5 + driftY * 0.4,
    12,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.52
  );
  centerGlow.addColorStop(0, `rgba(${accent.primaryRgb}, 0.2)`);
  centerGlow.addColorStop(0.45, `rgba(${accent.secondaryRgb}, 0.08)`);
  centerGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = centerGlow;
  ctx.fillRect(0, 0, width, height);

  // Corner colorful nebula clouds
  const leftNebula = ctx.createRadialGradient(
    width * 0.16 - driftX,
    height * 0.22 + driftY,
    6,
    width * 0.16,
    height * 0.22,
    Math.min(width, height) * 0.48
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
    Math.min(width, height) * 0.46
  );
  rightNebula.addColorStop(0, `rgba(${accent.tertiaryRgb}, 0.13)`);
  rightNebula.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = rightNebula;
  ctx.fillRect(0, 0, width, height);
}

function drawStarfield(ctx, time) {
  for (let i = 0; i < gameState.stars.length; i++) {
    const s = gameState.stars[i];
    const twinkle = 0.62 + 0.38 * Math.sin(time * s.twinkleSpeed + s.twinklePhase);
    const alpha = Math.min(1, s.baseAlpha * twinkle);

    ctx.fillStyle = `rgba(${s.tint}, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
    ctx.fill();

    if (s.sparkle) {
      const arm = s.radius * (2.6 + twinkle * 1.4);
      ctx.strokeStyle = `rgba(${s.tint}, ${(alpha * 0.52).toFixed(3)})`;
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

function drawConstellations(ctx, width, height, accent, time) {
  ctx.save();
  ctx.lineWidth = 1;
  for (let c = 0; c < gameState.constellations.length; c++) {
    const pts = gameState.constellations[c];
    ctx.strokeStyle = `rgba(${accent.primaryRgb}, 0.2)`;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const px = pts[i][0] * width;
      const py = pts[i][1] * height;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    for (let i = 0; i < pts.length; i++) {
      const px = pts[i][0] * width;
      const py = pts[i][1] * height;
      const pulse = 0.55 + 0.45 * Math.sin(time * 1.8 + c * 1.3 + i * 0.9);
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.5 + pulse * 0.4).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, 2.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(${accent.secondaryRgb}, ${(0.22 + pulse * 0.2).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, 5.2, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawAstrolabeGuides(ctx, width, height, accent, time) {
  const cx = width * 0.5;
  const cy = height * 0.5;
  const outerR = Math.min(width, height) * 0.42;

  ctx.save();
  ctx.translate(cx, cy);

  // Subtle crosshairs
  ctx.strokeStyle = "rgba(190, 205, 255, 0.08)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-width * 0.48, 0);
  ctx.lineTo(width * 0.48, 0);
  ctx.moveTo(0, -height * 0.48);
  ctx.lineTo(0, height * 0.48);
  ctx.stroke();

  // Outer dashed astrolabe circle
  ctx.setLineDash([4, 8]);
  ctx.strokeStyle = `rgba(${accent.primaryRgb}, 0.22)`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, outerR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Secondary ring
  ctx.strokeStyle = `rgba(${accent.secondaryRgb}, 0.16)`;
  ctx.beginPath();
  ctx.arc(0, 0, outerR * 0.78, 0, Math.PI * 2);
  ctx.stroke();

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

function drawShootingStar(ctx) {
  const s = gameState.shootingStar;
  if (!s) return;

  const progress = s.life / s.maxLife;
  const fade = Math.sin(progress * Math.PI);
  const mag = Math.hypot(s.vx, s.vy) || 1;
  const tailX = s.x - (s.vx / mag) * s.length;
  const tailY = s.y - (s.vy / mag) * s.length;

  const grad = ctx.createLinearGradient(tailX, tailY, s.x, s.y);
  grad.addColorStop(0, `rgba(${s.rgb}, 0)`);
  grad.addColorStop(0.75, `rgba(${s.rgb}, ${(fade * 0.55).toFixed(3)})`);
  grad.addColorStop(1, `rgba(255, 255, 255, ${(fade * 0.95).toFixed(3)})`);

  ctx.save();
  ctx.strokeStyle = grad;
  ctx.lineWidth = 1.8;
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

  // Orbital ring A + orbiting star bead
  drawOrbitRing(ctx, cx, cy, radius * 1.28, radius * 0.34, -0.34 + time * 0.08, accent.primaryRgb, time * 0.65, accent.primary);
  // Orbital ring B + orbiting star bead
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
  ctx.fillText("Celestial puzzle board ready", cx, cy + titleSize * 1.1);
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

function render() {
  const { ctx } = dom;
  const { width, height, time } = gameState;
  if (!ctx || width <= 0 || height <= 0) return;

  const accent = getAccent();
  drawSkyBackground(ctx, width, height, accent, time);
  drawStarfield(ctx, time);

  if (gameState.showGuides) {
    drawConstellations(ctx, width, height, accent, time);
    drawAstrolabeGuides(ctx, width, height, accent, time);
  }

  drawShootingStar(ctx);
  drawResetRipple(ctx, width, height, accent);
  drawPlainsphereEmblem(ctx, width, height, accent, time);
}

function gameLoop(timestamp) {
  if (!gameState.running) return;

  if (gameState.lastTimestamp === 0) {
    gameState.lastTimestamp = timestamp;
  }

  const rawDt = (timestamp - gameState.lastTimestamp) / 1000;
  const dt = Math.min(Math.max(rawDt, 0), CONFIG.maxDeltaTime);
  gameState.lastTimestamp = timestamp;

  update(dt);
  render();

  gameState.rafId = window.requestAnimationFrame(gameLoop);
}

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

  render();
}

function toggleGuides() {
  gameState.showGuides = !gameState.showGuides;
  if (dom.btnGuides) {
    dom.btnGuides.setAttribute("aria-pressed", String(gameState.showGuides));
  }
  setStatus(gameState.showGuides ? "Guides Shown" : "Guides Hidden");
  render();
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

  setStatus(gameState.paused ? "Orbit Paused" : "Canvas Ready");
  render();
}

function resetView() {
  gameState.time = 0;
  gameState.shootingStar = null;
  gameState.nextShootingStarIn = 2.6;
  gameState.pulseRipple = gameState.paused ? 0 : 1;
  seedCelestialField(gameState.width, gameState.height);
  setStatus("Starlight Reset");
  render();
}

function bindEvents() {
  window.addEventListener("resize", resizeCanvas);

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
    render();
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

  gameState.running = true;
  gameState.rafId = window.requestAnimationFrame(gameLoop);
}

window.addEventListener("DOMContentLoaded", init);
