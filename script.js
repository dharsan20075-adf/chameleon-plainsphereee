"use strict";

/**
 * Chameleon Plainsphere — Phase 16: Chromatic Tide
 * Layered HTML5 Canvas rendering system powered by requestAnimationFrame.
 * Features target constellation blueprints displayed beside the planisphere
 * with live ring-angle alignment checking alongside rotation, selection,
 * pigment shifting, drag-and-drop swapping, and energy management.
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

/**
 * High-contrast, evenly hue-separated jewel pigments so every node is
 * immediately distinguishable against the dark celestial planisphere.
 * Each pigment also carries a unique inner glyph for colorblind clarity.
 */
const PIGMENTS = {
  ruby: {
    key: "ruby",
    name: "Ruby",
    hex: "#ff4d6d",
    light: "#ffc2cd",
    dark: "#9e1435",
    rgb: "255, 77, 109",
    symbol: "diamond",
  },
  amber: {
    key: "amber",
    name: "Amber",
    hex: "#ffc837",
    light: "#fff0b8",
    dark: "#996500",
    rgb: "255, 200, 55",
    symbol: "star",
  },
  emerald: {
    key: "emerald",
    name: "Emerald",
    hex: "#22e58b",
    light: "#c4ffe4",
    dark: "#087544",
    rgb: "34, 229, 139",
    symbol: "triangle",
  },
  azure: {
    key: "azure",
    name: "Azure",
    hex: "#2cc5ff",
    light: "#cef1ff",
    dark: "#095d87",
    rgb: "44, 197, 255",
    symbol: "ring",
  },
  amethyst: {
    key: "amethyst",
    name: "Amethyst",
    hex: "#a86bff",
    light: "#e6d4ff",
    dark: "#54229e",
    rgb: "168, 107, 255",
    symbol: "hexagon",
  },
  magenta: {
    key: "magenta",
    name: "Magenta",
    hex: "#ff5cd6",
    light: "#ffd4f4",
    dark: "#9c167b",
    rgb: "255, 92, 214",
    symbol: "plus",
  },
};

const PIGMENT_KEYS = Object.keys(PIGMENTS);

/**
 * Reusable planisphere pigment node encapsulating position, pigment,
 * hover/selection state, hit-testing, and self-contained canvas rendering.
 */
class PigmentNode {
  constructor({
    id,
    ring = "outer",
    angleDeg = 0,
    pigment = "azure",
    scale = 1,
    label = "",
    selected = false,
  }) {
    this.id = id;
    this.ring = ring;
    this.angleDeg = angleDeg;
    this.angleRad = (angleDeg * Math.PI) / 180;
    this.scale = scale;
    this.label = label || id;
    this.pigment = PIGMENTS[pigment] ? pigment : PIGMENT_KEYS[0];
    this.selected = Boolean(selected);
    this.hovered = false;

    // Resolved screen-space position (updated each frame from ring rotation)
    this.x = 0;
    this.y = 0;
    this.radius = 10;
  }

  get pigmentData() {
    return PIGMENTS[this.pigment] || PIGMENTS.azure;
  }

  setPigment(pigmentKey) {
    if (!PIGMENTS[pigmentKey]) return false;
    this.pigment = pigmentKey;
    return true;
  }

  select() {
    this.selected = true;
  }

  deselect() {
    this.selected = false;
  }

  toggleSelected() {
    this.selected = !this.selected;
    return this.selected;
  }

  setHovered(isHovered) {
    this.hovered = Boolean(isHovered);
  }

  updatePosition(cx, cy, ringRadius, ringAngle, baseNodeR) {
    this.angleRad = (this.angleDeg * Math.PI) / 180 + ringAngle;
    this.radius = baseNodeR * this.scale;
    this.x = cx + Math.cos(this.angleRad) * ringRadius;
    this.y = cy + Math.sin(this.angleRad) * ringRadius;
  }

  containsPoint(px, py, hitPadding = 8) {
    const dx = px - this.x;
    const dy = py - this.y;
    const hitR = this.radius + hitPadding;
    return dx * dx + dy * dy <= hitR * hitR;
  }

  draw(ctx, time, index = 0) {
    const pigment = this.pigmentData;
    const pulse = 0.78 + 0.22 * Math.sin(time * 2.4 + index * 0.85);
    const r = this.radius * (this.selected ? 1.12 : this.hovered ? 1.07 : 1);

    ctx.save();
    ctx.translate(this.x, this.y);

    // Selection rotating starlight halo
    if (this.selected) {
      ctx.save();
      ctx.rotate(time * 1.4);
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.6;
      ctx.shadowColor = pigment.hex;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(0, 0, r + 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      ctx.strokeStyle = `rgba(${pigment.rgb}, 0.9)`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, r + 5.5, 0, Math.PI * 2);
      ctx.stroke();
    } else if (this.hovered) {
      ctx.strokeStyle = `rgba(${pigment.rgb}, 0.72)`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, r + 5.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Recessed dark socket ring for crisp contrast against bright nebula/tracks
    ctx.fillStyle = "rgba(5, 8, 24, 0.94)";
    ctx.strokeStyle = this.selected
      ? "#ffffff"
      : `rgba(${pigment.rgb}, ${(0.55 + pulse * 0.3).toFixed(3)})`;
    ctx.lineWidth = this.selected ? 1.8 : 1.35;
    ctx.beginPath();
    ctx.arc(0, 0, r + 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft colored aura glow
    const auraRadius = r * (this.selected ? 2.6 : this.hovered ? 2.35 : 2.05);
    const aura = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, auraRadius);
    aura.addColorStop(0, `rgba(${pigment.rgb}, ${((this.selected ? 0.65 : 0.42) * pulse).toFixed(3)})`);
    aura.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, auraRadius, 0, Math.PI * 2);
    ctx.fill();

    // High-contrast saturated pigment orb body
    const body = ctx.createRadialGradient(-r * 0.32, -r * 0.34, r * 0.08, 0, 0, r);
    body.addColorStop(0, pigment.light);
    body.addColorStop(0.42, pigment.hex);
    body.addColorStop(1, pigment.dark);
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Crisp rim highlight
    ctx.strokeStyle = `rgba(255, 255, 255, ${this.selected ? 0.9 : 0.38})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, r - 0.5, 0, Math.PI * 2);
    ctx.stroke();

    // Glossy specular sheen
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.ellipse(-r * 0.3, -r * 0.34, r * 0.28, r * 0.16, -0.55, 0, Math.PI * 2);
    ctx.fill();

    // Distinct pigment emblem symbol for colorblind clarity
    drawPigmentSymbol(ctx, pigment.symbol, r * 0.52);

    ctx.restore();
  }

  clone() {
    return new PigmentNode({
      id: this.id,
      ring: this.ring,
      angleDeg: this.angleDeg,
      pigment: this.pigment,
      scale: this.scale,
      label: this.label,
      selected: this.selected,
    });
  }

  toJSON() {
    return {
      id: this.id,
      ring: this.ring,
      angleDeg: this.angleDeg,
      pigment: this.pigment,
      selected: this.selected,
      x: Math.round(this.x * 100) / 100,
      y: Math.round(this.y * 100) / 100,
    };
  }
}

function drawPigmentSymbol(ctx, symbol, size) {
  ctx.save();
  ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
  ctx.strokeStyle = "rgba(8, 10, 28, 0.45)";
  ctx.lineWidth = 0.9;

  if (symbol === "star") {
    drawSparkStar(ctx, 0, 0, size * 1.18, "rgba(255, 255, 255, 0.95)");
  } else if (symbol === "diamond") {
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.85, 0);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.85, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (symbol === "triangle") {
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.95);
    ctx.lineTo(size * 0.92, size * 0.72);
    ctx.lineTo(-size * 0.92, size * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (symbol === "ring") {
    ctx.strokeStyle = "rgba(255, 255, 255, 0.94)";
    ctx.lineWidth = Math.max(1.5, size * 0.34);
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.68, 0, Math.PI * 2);
    ctx.stroke();
  } else if (symbol === "hexagon") {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      const px = Math.cos(a) * size * 0.9;
      const py = Math.sin(a) * size * 0.9;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (symbol === "plus") {
    const t = size * 0.36;
    const arm = size * 0.9;
    ctx.beginPath();
    ctx.rect(-t * 0.5, -arm, t, arm * 2);
    ctx.rect(-arm, -t * 0.5, arm * 2, t);
    ctx.fill();
  }

  ctx.restore();
}

const ROMAN_NUMERALS = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];

/**
 * Configurable circular planisphere structure.
 * Ring radii are ratios relative to the computed planisphere bezel radius.
 * Nodes declare their ring, angular offset in degrees, pigment key, and scale.
 */
const PLANISPHERE_CONFIG = {
  sizeRatio: 0.42,
  minRadius: 96,
  maxRadius: 270,
  bezelTicks: 72,
  escapementTeeth: 16,
  manualStepRad: (15 * Math.PI) / 180, // 15 deg crisp nudge per tap
  manualRotateSpeed: 1.65, // rad/s smooth continuous rotation when held
  holdEnergyStepRad: (45 * Math.PI) / 180, // additional energy spent per 45 deg held
  rings: {
    bezel: { radiusRatio: 1.0, rotationSpeed: 0 },
    outer: { radiusRatio: 0.8, rotationSpeed: 0 },
    inner: { radiusRatio: 0.5, rotationSpeed: 0 },
    core: { radiusRatio: 0.25, rotationSpeed: 0.22 },
  },
  nodes: [
    // Outer orbit ring (8 reusable PigmentNode blueprints)
    { id: "outer-1", ring: "outer", angleDeg: 0, pigment: "azure", scale: 1.12 },
    { id: "outer-2", ring: "outer", angleDeg: 45, pigment: "amber", scale: 1.02 },
    { id: "outer-3", ring: "outer", angleDeg: 90, pigment: "amethyst", scale: 1.08 },
    { id: "outer-4", ring: "outer", angleDeg: 135, pigment: "ruby", scale: 1.02 },
    { id: "outer-5", ring: "outer", angleDeg: 180, pigment: "emerald", scale: 1.12 },
    { id: "outer-6", ring: "outer", angleDeg: 225, pigment: "magenta", scale: 1.02 },
    { id: "outer-7", ring: "outer", angleDeg: 270, pigment: "azure", scale: 1.08 },
    { id: "outer-8", ring: "outer", angleDeg: 315, pigment: "amber", scale: 1.02 },

    // Inner orbit ring (4 reusable PigmentNode blueprints linked to hub)
    { id: "inner-1", ring: "inner", angleDeg: 0, pigment: "ruby", scale: 1.08 },
    { id: "inner-2", ring: "inner", angleDeg: 90, pigment: "emerald", scale: 1.04 },
    { id: "inner-3", ring: "inner", angleDeg: 180, pigment: "magenta", scale: 1.08 },
    { id: "inner-4", ring: "inner", angleDeg: 270, pigment: "amethyst", scale: 1.04 },
  ],
};

const CHROMATIC_TIDE_NODE_IDS = [
  "outer-1", "outer-2", "outer-3", "outer-5", "outer-7", "inner-1", "inner-2",
];

/**
 * Target constellation puzzle patterns defining required node positions
 * (ring + target angle in degrees) and required pigments.
 * Edges connect pairs of indices in `requirements` for visual clarity.
 */
const TARGET_CONSTELLATIONS = [
  {
    id: "hidden-constellation",
    levelId: 1,
    sector: "01",
    name: "The Hidden Constellation",
    maxEnergy: 60,
    timeLimitSeconds: 120,
    nodeIds: ["outer-1", "outer-3", "outer-5", "outer-7"],
    requirements: [
      { ring: "outer", angleDeg: 0, pigment: "azure" },
      { ring: "outer", angleDeg: 90, pigment: "amethyst" },
      { ring: "outer", angleDeg: 180, pigment: "emerald" },
      { ring: "outer", angleDeg: 270, pigment: "ruby" },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
    ],
  },
  {
    id: "solar-crown",
    levelId: 2,
    sector: "02",
    levelName: "Chromatic Tide",
    name: "Solar Crown",
    maxEnergy: 60,
    timeLimitSeconds: 150,
    nodeIds: CHROMATIC_TIDE_NODE_IDS,
    requirements: [
      { ring: "outer", angleDeg: 0, pigment: "ruby" },
      { ring: "outer", angleDeg: 45, pigment: "amber" },
      { ring: "outer", angleDeg: 90, pigment: "ruby" },
      { ring: "outer", angleDeg: 180, pigment: "emerald" },
      { ring: "outer", angleDeg: 270, pigment: "emerald" },
      { ring: "inner", angleDeg: 0, pigment: "magenta" },
      { ring: "inner", angleDeg: 90, pigment: "amber" },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 6],
      [6, 0],
      [3, 4],
      [4, 5],
      [5, 3],
    ],
  },
  {
    id: "emerald-lyre",
    levelId: 2,
    sector: "02",
    levelName: "Chromatic Tide",
    name: "Emerald Lyre",
    maxEnergy: 60,
    timeLimitSeconds: 150,
    nodeIds: CHROMATIC_TIDE_NODE_IDS,
    requirements: [
      { ring: "outer", angleDeg: 0, pigment: "emerald" },
      { ring: "outer", angleDeg: 45, pigment: "azure" },
      { ring: "outer", angleDeg: 90, pigment: "emerald" },
      { ring: "outer", angleDeg: 180, pigment: "amethyst" },
      { ring: "outer", angleDeg: 270, pigment: "amber" },
      { ring: "inner", angleDeg: 0, pigment: "emerald" },
      { ring: "inner", angleDeg: 90, pigment: "magenta" },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 5],
      [5, 0],
      [3, 4],
      [4, 6],
      [6, 3],
    ],
  },
  {
    id: "prism-nova",
    levelId: 2,
    sector: "02",
    levelName: "Chromatic Tide",
    name: "Prism Nova",
    maxEnergy: 60,
    timeLimitSeconds: 150,
    nodeIds: CHROMATIC_TIDE_NODE_IDS,
    requirements: [
      { ring: "outer", angleDeg: 0, pigment: "ruby" },
      { ring: "outer", angleDeg: 45, pigment: "amber" },
      { ring: "outer", angleDeg: 90, pigment: "emerald" },
      { ring: "outer", angleDeg: 180, pigment: "amethyst" },
      { ring: "outer", angleDeg: 270, pigment: "magenta" },
      { ring: "inner", angleDeg: 0, pigment: "magenta" },
      { ring: "inner", angleDeg: 90, pigment: "ruby" },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 6],
      [6, 0],
      [3, 4],
      [4, 5],
      [5, 3],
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
  dragThresholdPx: 7, // pointer travel required before click becomes drag-swap
  maxEnergy: 20, // energy points available for patterns without a level override
  levelDurationSeconds: 120,
  tideReversalSeconds: 12,
  predatorMatchSeconds: 6,
  predatorMaxStrikes: 4,
  targetAngleToleranceDeg: 14, // angular tolerance when checking target alignment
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
  score: 0,
  moves: 0,
  energy: TARGET_CONSTELLATIONS[0].maxEnergy || CONFIG.maxEnergy,
  timerRemaining: TARGET_CONSTELLATIONS[0].timeLimitSeconds || CONFIG.levelDurationSeconds,
  timerExpired: false,
  portalUnlocked: false,
  campaignComplete: false,
  gameOver: false,
  tideElapsed: 0,
  tideReversed: false,
  predator: {
    nodeId: null,
    requiredPigment: null,
    timeRemaining: CONFIG.predatorMatchSeconds,
    strikes: 0,
  },
  energyExhausted: false,
  holdRotationAccum: 0,
  targetIndex: 0,
  pulseRipple: 0,
  rafId: null,
  stars: [],
  dustMotes: [],
  constellations: [],
  shootingStars: [],
  nextShootingStarIn: 2.8,
  prefersReducedMotion: reducedMotionQuery.matches,
  planisphere: {
    bezelAngle: 0,
    outerAngle: 0,
    innerAngle: 0,
    coreAngle: 0,
    nodes: [],
    selectedNodeId: null,
    selectionPulse: 0,
    resolvedNodes: [],
  },
  input: {
    keyLeft: false,
    keyRight: false,
    btnLeft: false,
    btnRight: false,
  },
  drag: {
    pointerId: null,
    active: false,
    sourceNode: null,
    targetNode: null,
    startX: 0,
    startY: 0,
    x: 0,
    y: 0,
    suppressNextClick: false,
  },
  swapEffects: [],
};

const dom = {
  canvas: null,
  ctx: null,
  statusPill: null,
  statusText: null,
  viewportReadout: null,
  fpsReadout: null,
  hudTimer: null,
  hudTideCard: null,
  hudTide: null,
  hudScore: null,
  hudMoves: null,
  hudEnergy: null,
  hudEnergyCard: null,
  energyProgress: null,
  energyBarFill: null,
  energyOverlay: null,
  btnRechargeReset: null,
  timeoutOverlay: null,
  btnTimeoutReset: null,
  gameOverOverlay: null,
  btnGameOverReset: null,
  portalOverlay: null,
  portalOverlayMessage: null,
  btnEnterPortal: null,
  hudLevel: null,
  hudSectorName: null,
  targetCanvas: null,
  targetCtx: null,
  targetEyebrow: null,
  targetName: null,
  targetMatchCount: null,
  targetMatchDetails: null,
  confirmationFeedback: null,
  predatorWatch: null,
  predatorCountdown: null,
  predatorStrikes: null,
  targetBarFill: null,
  targetLegend: null,
  btnTargetPrev: null,
  btnTargetNext: null,
  accentName: null,
  sectorBadge: null,
  selectionReadout: null,
  selectedPigmentSwatch: null,
  selectedNodeLabel: null,
  btnShiftPrev: null,
  btnShiftNext: null,
  btnClearSelection: null,
  btnRotateCCW: null,
  btnRotateCW: null,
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

  resizeTargetCanvas();
  renderFrame();
}

function getCurrentTarget() {
  return TARGET_CONSTELLATIONS[gameState.targetIndex] || TARGET_CONSTELLATIONS[0];
}

function getCurrentLevelId() {
  return getCurrentTarget().levelId;
}

function isChromaticTideLevel() {
  return getCurrentLevelId() === 2;
}

function getCurrentLevelEnergy() {
  return getCurrentTarget().maxEnergy || CONFIG.maxEnergy;
}

function getCurrentLevelDuration() {
  return getCurrentTarget().timeLimitSeconds || CONFIG.levelDurationSeconds;
}

function getCurrentNodeConfigs() {
  const nodeIds = getCurrentTarget().nodeIds;
  if (!nodeIds) return PLANISPHERE_CONFIG.nodes;
  const requiredNodeIds = new Set(nodeIds);
  return PLANISPHERE_CONFIG.nodes.filter((node) => requiredNodeIds.has(node.id));
}

function getEffectiveRotationDirection(direction) {
  return isChromaticTideLevel() && gameState.tideReversed ? -direction : direction;
}

function angularDistanceDeg(a, b) {
  const diff = Math.abs((((a - b) % 360) + 540) % 360 - 180);
  return diff;
}

/**
 * Evaluates each required slot of the active target constellation against the
 * live rotated planisphere nodes. Returns match details for UI and preview rendering.
 */
function evaluateTargetMatches() {
  const target = getCurrentTarget();
  const nodes = gameState.planisphere.nodes || [];
  const usedNodeIds = new Set();

  // Build all in-tolerance candidates, then assign the closest candidate to
  // each required slot. A physical node can satisfy only one target position.
  const results = target.requirements.map((req) => {
    const candidates = nodes
      .filter((node) => node.ring === req.ring)
      .map((node) => ({
        node,
        distance: angularDistanceDeg(normalizeDegrees(node.angleRad), req.angleDeg),
        pigmentMatches: node.pigment === req.pigment,
      }))
      .filter((candidate) => candidate.distance <= CONFIG.targetAngleToleranceDeg)
      .sort((a, b) =>
        a.distance - b.distance || Number(b.pigmentMatches) - Number(a.pigmentMatches)
      );

    const candidate = candidates.find((item) => !usedNodeIds.has(item.node.id));
    const matchedNode = candidate ? candidate.node : null;
    if (matchedNode) usedNodeIds.add(matchedNode.id);

    const status = !matchedNode
      ? "missing"
      : matchedNode.pigment === req.pigment
        ? "correct"
        : "incorrect";

    return {
      ...req,
      status,
      matched: status === "correct",
      matchedNode,
      angularError: candidate ? candidate.distance : null,
      actualPigment: matchedNode ? matchedNode.pigment : null,
    };
  });

  const correctCount = results.filter((item) => item.status === "correct").length;
  const incorrectCount = results.filter((item) => item.status === "incorrect").length;
  const missingCount = results.filter((item) => item.status === "missing").length;

  return {
    target,
    results,
    matchedCount: correctCount,
    correctCount,
    incorrectCount,
    missingCount,
    total: results.length,
    complete: results.length > 0 && correctCount === results.length,
  };
}

function resizeTargetCanvas() {
  if (!dom.targetCanvas || !dom.targetCtx) return;
  const rect = dom.targetCanvas.getBoundingClientRect();
  const size = Math.max(80, Math.floor(Math.min(rect.width || 180, rect.height || 180)));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  dom.targetCanvas.width = Math.floor(size * dpr);
  dom.targetCanvas.height = Math.floor(size * dpr);
  dom.targetCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  renderTargetPanel();
}

function renderTargetPanel() {
  const {
    target, results, matchedCount, incorrectCount, missingCount, total, complete
  } = evaluateTargetMatches();
  if (complete) {
    unlockPortal();
  }

  if (dom.targetName) {
    dom.targetName.textContent = target.name;
  }
  if (dom.targetEyebrow) {
    const levelPatterns = TARGET_CONSTELLATIONS.filter(
      (item) => item.levelId === target.levelId
    );
    const patternIndex = levelPatterns.findIndex((item) => item.id === target.id);
    dom.targetEyebrow.textContent = levelPatterns.length > 1
      ? `Constellation ${patternIndex + 1} of ${levelPatterns.length}`
      : "Target Pattern";
  }
  if (dom.hudLevel) {
    dom.hudLevel.textContent = target.sector;
  }
  if (dom.hudSectorName) {
    dom.hudSectorName.textContent = target.levelName || target.name;
  }
  if (dom.targetMatchCount) {
    dom.targetMatchCount.textContent = `${matchedCount} / ${total}`;
  }
  if (dom.targetBarFill) {
    dom.targetBarFill.style.width = `${total > 0 ? (matchedCount / total) * 100 : 0}%`;
    dom.targetBarFill.classList.toggle("is-complete", complete);
  }
  if (dom.targetMatchDetails) {
    dom.targetMatchDetails.textContent =
      `${incorrectCount} incorrect · ${missingCount} missing`;
    dom.targetMatchDetails.classList.toggle("has-incorrect", incorrectCount > 0);
    dom.targetMatchDetails.classList.toggle("is-complete", complete);
  }

  // Render crisp target legend chips
  if (dom.targetLegend) {
    const html = results
      .map((item) => {
        const pigment = PIGMENTS[item.pigment] || PIGMENTS.azure;
        const ringShort = item.ring === "inner" ? "IN" : "OUT";
        const degText = `${Math.round(item.angleDeg)}°`;
        const cls = `target-chip is-${item.status}`;
        const actual = item.actualPigment ? PIGMENTS[item.actualPigment].name : "No node in range";
        const title = item.status === "correct"
          ? `${ringShort} ${degText} — correct ${pigment.name}`
          : item.status === "incorrect"
            ? `${ringShort} ${degText} — expected ${pigment.name}, found ${actual}`
            : `${ringShort} ${degText} — expected ${pigment.name}, no node in range`;
        return `<li class="${cls}" style="--chip-color: ${pigment.hex}" title="${title}"><span class="target-chip-dot" aria-hidden="true"></span><span class="target-chip-text">${ringShort} ${degText}</span></li>`;
      })
      .join("");
    if (dom.targetLegend.dataset.lastHtml !== html) {
      dom.targetLegend.innerHTML = html;
      dom.targetLegend.dataset.lastHtml = html;
    }
  }

  // Draw mini target constellation diagram
  const ctx = dom.targetCtx;
  const canvas = dom.targetCanvas;
  if (!ctx || !canvas) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.width / dpr;
  const h = canvas.height / dpr;
  if (w <= 0 || h <= 0) return;

  ctx.clearRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.5;
  const bezelR = Math.min(w, h) * 0.43;
  const outerR = bezelR * 0.84;
  const innerR = bezelR * 0.5;
  const accent = getAccent();

  // Concentric guide rings
  ctx.save();
  ctx.strokeStyle = "rgba(190, 205, 255, 0.14)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, bezelR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = `rgba(${accent.primaryRgb}, 0.28)`;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = `rgba(${accent.secondaryRgb}, 0.26)`;
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.stroke();

  // Crosshair ticks
  ctx.strokeStyle = "rgba(190, 205, 255, 0.08)";
  ctx.beginPath();
  ctx.moveTo(cx - bezelR, cy);
  ctx.lineTo(cx + bezelR, cy);
  ctx.moveTo(cx, cy - bezelR);
  ctx.lineTo(cx, cy + bezelR);
  ctx.stroke();

  // Center star marker
  drawSparkStar(ctx, cx, cy, 4.5, "rgba(255, 255, 255, 0.45)");

  // Resolve coordinates for each required slot
  const pts = results.map((req) => {
    const r = req.ring === "inner" ? innerR : outerR;
    const rad = (req.angleDeg * Math.PI) / 180;
    return {
      ...req,
      x: cx + Math.cos(rad) * r,
      y: cy + Math.sin(rad) * r,
    };
  });

  // Constellation edges connecting required positions
  ctx.lineWidth = 1.4;
  for (let i = 0; i < target.edges.length; i++) {
    const [aIdx, bIdx] = target.edges[i];
    const a = pts[aIdx];
    const b = pts[bIdx];
    if (!a || !b) continue;
    const bothMatched = a.matched && b.matched;
    const pA = PIGMENTS[a.pigment] || PIGMENTS.azure;
    const pB = PIGMENTS[b.pigment] || PIGMENTS.azure;

    const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
    grad.addColorStop(0, bothMatched ? "rgba(52, 211, 153, 0.9)" : `rgba(${pA.rgb}, 0.5)`);
    grad.addColorStop(1, bothMatched ? "rgba(52, 211, 153, 0.9)" : `rgba(${pB.rgb}, 0.5)`);
    ctx.strokeStyle = grad;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  // Draw required colored target nodes with symbols
  const nodeR = Math.max(6.5, Math.min(9.5, bezelR * 0.11));
  for (let i = 0; i < pts.length; i++) {
    const pt = pts[i];
    const pigment = PIGMENTS[pt.pigment] || PIGMENTS.azure;

    ctx.save();
    ctx.translate(pt.x, pt.y);

    if (pt.matched) {
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 1.8;
      ctx.shadowColor = "#34d399";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(0, 0, nodeR + 3.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    const fill = ctx.createRadialGradient(-nodeR * 0.3, -nodeR * 0.3, 1, 0, 0, nodeR);
    fill.addColorStop(0, pigment.light);
    fill.addColorStop(0.5, pigment.hex);
    fill.addColorStop(1, pigment.dark);

    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(0, 0, nodeR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = pt.matched ? "#ffffff" : "rgba(255, 255, 255, 0.45)";
    ctx.lineWidth = 1;
    ctx.stroke();

    drawPigmentSymbol(ctx, pigment.symbol, nodeR * 0.52);
    ctx.restore();
  }

  ctx.restore();
}

function cycleTargetPattern(direction) {
  if (gameState.gameOver || gameState.timerExpired || gameState.campaignComplete) return;
  const count = TARGET_CONSTELLATIONS.length;
  const previousLevelId = getCurrentLevelId();
  gameState.targetIndex = (gameState.targetIndex + direction + count) % count;
  const levelChanged = getCurrentLevelId() !== previousLevelId;
  gameState.planisphere.nodes = createPlanisphereNodes(getCurrentNodeConfigs());
  gameState.planisphere.selectedNodeId = null;
  resetDragState();
  clearRotationInputs();
  if (gameState.width > 0 && gameState.height > 0) {
    resolvePlanisphereNodes(gameState.width, gameState.height);
  }
  if (levelChanged) {
    gameState.energy = getCurrentLevelEnergy();
    gameState.energyExhausted = false;
    gameState.timerRemaining = getCurrentLevelDuration();
    gameState.timerExpired = false;
    gameState.tideElapsed = 0;
    gameState.tideReversed = false;
  }
  gameState.portalUnlocked = false;
  gameState.campaignComplete = false;
  startPredatorWatch();
  updateTimerUI();
  updateTideUI();
  updateEnergyUI();
  updatePortalUI();
  updateSelectionUI(null);
  clearConfirmationFeedback();
  renderFrame();
  setStatus(`Target: ${getCurrentTarget().name}`);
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

function getPlanisphereMetrics(width, height) {
  const rawR = Math.min(width, height) * PLANISPHERE_CONFIG.sizeRatio;
  const maxAllowed = Math.max(64, Math.min(width, height) * 0.46);
  const bezelR = Math.min(maxAllowed, Math.max(PLANISPHERE_CONFIG.minRadius, Math.min(PLANISPHERE_CONFIG.maxRadius, rawR)));
  return {
    cx: width * 0.5,
    cy: height * 0.485,
    bezelR,
    outerR: bezelR * PLANISPHERE_CONFIG.rings.outer.radiusRatio,
    innerR: bezelR * PLANISPHERE_CONFIG.rings.inner.radiusRatio,
    coreR: bezelR * PLANISPHERE_CONFIG.rings.core.radiusRatio,
  };
}

function createPlanisphereNodes(nodeConfigs = PLANISPHERE_CONFIG.nodes) {
  return nodeConfigs.map((cfg) => new PigmentNode(cfg));
}

function resolvePlanisphereNodes(width, height) {
  const metrics = getPlanisphereMetrics(width, height);
  const { planisphere } = gameState;

  if (!planisphere.nodes || planisphere.nodes.length === 0) {
    planisphere.nodes = createPlanisphereNodes(getCurrentNodeConfigs());
  }

  const baseNodeR = Math.max(8, Math.min(14.5, metrics.bezelR * 0.064));

  for (let i = 0; i < planisphere.nodes.length; i++) {
    const node = planisphere.nodes[i];
    const isInner = node.ring === "inner";
    const ringRadius = isInner ? metrics.innerR : metrics.outerR;
    const ringAngle = isInner ? planisphere.innerAngle : planisphere.outerAngle;
    node.updatePosition(metrics.cx, metrics.cy, ringRadius, ringAngle, baseNodeR);
  }

  planisphere.resolvedNodes = planisphere.nodes;
  return { metrics, nodes: planisphere.nodes };
}

function getCanvasPointerPosition(event) {
  if (!dom.canvas) return null;
  const rect = dom.canvas.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  };
}

function findNodeAtPoint(px, py) {
  const { nodes } = gameState.planisphere;
  for (let i = nodes.length - 1; i >= 0; i--) {
    if (nodes[i].containsPoint(px, py, 10)) {
      return nodes[i];
    }
  }
  return null;
}

function getSelectedNode() {
  const { nodes, selectedNodeId } = gameState.planisphere;
  if (!selectedNodeId) return null;
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i].id === selectedNodeId) return nodes[i];
  }
  return null;
}

function formatNodeDisplayName(node) {
  const ringLabel = node.ring === "inner" ? "Inner" : "Outer";
  const parts = String(node.id).split("-");
  const num = parts.length > 1 ? parts[1] : "";
  return num ? `${ringLabel} ${num}` : node.label;
}

function updateSelectionUI(node) {
  if (dom.selectionReadout) {
    dom.selectionReadout.classList.toggle("has-selection", Boolean(node));
    if (node) {
      dom.selectionReadout.style.setProperty("--selected-color", node.pigmentData.hex);
    } else {
      dom.selectionReadout.style.removeProperty("--selected-color");
    }
  }

  if (dom.selectedNodeLabel) {
    dom.selectedNodeLabel.textContent = node
      ? `${node.pigmentData.name} · ${formatNodeDisplayName(node)}`
      : "No node selected";
  }

  if (dom.btnClearSelection) {
    dom.btnClearSelection.hidden = !node;
  }
  if (dom.btnShiftPrev) {
    dom.btnShiftPrev.disabled =
      !node || gameState.energyExhausted || gameState.timerExpired ||
      gameState.portalUnlocked || gameState.campaignComplete || gameState.gameOver;
  }
  if (dom.btnShiftNext) {
    dom.btnShiftNext.disabled =
      !node || gameState.energyExhausted || gameState.timerExpired ||
      gameState.portalUnlocked || gameState.campaignComplete || gameState.gameOver;
  }
}

function updateMovesUI() {
  if (dom.hudMoves) {
    dom.hudMoves.textContent = String(gameState.moves);
  }
}

function updateScoreUI() {
  if (!dom.hudScore) return;
  const scoreText = gameState.score < 0
    ? `-${String(Math.abs(gameState.score)).padStart(3, "0")}`
    : String(gameState.score).padStart(4, "0");
  dom.hudScore.textContent = scoreText;
}

function updateTimerUI() {
  if (!dom.hudTimer) return;
  const remaining = Math.ceil(gameState.timerRemaining);
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  dom.hudTimer.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  dom.hudTimer.classList.toggle("is-low", remaining <= 30);
}

function updateTideUI() {
  const tideActive = isChromaticTideLevel();
  if (dom.hudTideCard) {
    dom.hudTideCard.hidden = !tideActive;
  }
  if (!dom.hudTide) return;
  if (!tideActive) {
    dom.hudTide.textContent = "Calm";
    return;
  }

  const phase = gameState.tideElapsed % CONFIG.tideReversalSeconds;
  const untilReversal = Math.ceil(CONFIG.tideReversalSeconds - phase);
  dom.hudTide.textContent =
    `${gameState.tideReversed ? "Reversed" : "Forward"} · ${untilReversal}s`;
}

function updateTide(elapsedSeconds) {
  if (
    !isChromaticTideLevel() ||
    gameState.paused ||
    gameState.timerExpired ||
    gameState.portalUnlocked ||
    gameState.campaignComplete ||
    gameState.gameOver
  ) {
    return;
  }

  const interval = CONFIG.tideReversalSeconds;
  const previousReversal = gameState.tideReversed;
  const previousReversalCount = Math.floor(gameState.tideElapsed / interval);
  gameState.tideElapsed += elapsedSeconds;
  const reversalCount = Math.floor(gameState.tideElapsed / interval);
  gameState.tideReversed = reversalCount % 2 === 1;
  updateTideUI();

  if (reversalCount > previousReversalCount && gameState.tideReversed !== previousReversal) {
    setStatus(gameState.tideReversed ? "Tide Reversed" : "Tide Flow Restored");
  }
}

function findPredatorCandidate() {
  const nodes = gameState.planisphere.nodes;
  const { results } = evaluateTargetMatches();
  const candidates = [];
  const usedNodeIds = new Set();
  const matchedNodeIds = new Set(
    results.filter((result) => result.matchedNode).map((result) => result.matchedNode.id)
  );

  for (const result of results) {
    const ringNodes = nodes.filter((node) => node.ring === result.ring);
    let node = result.matchedNode;
    let angularError = result.angularError;
    const inRange = Boolean(node);

    if (!node) {
      const nearest = ringNodes
        .filter((candidate) => !usedNodeIds.has(candidate.id) && !matchedNodeIds.has(candidate.id))
        .map((candidate) => ({
          node: candidate,
          error: angularDistanceDeg(normalizeDegrees(candidate.angleRad), result.angleDeg),
        }))
        .sort((a, b) => a.error - b.error)[0];
      if (nearest) {
        node = nearest.node;
        angularError = nearest.error;
      }
    }

    if (!node || usedNodeIds.has(node.id)) continue;
    usedNodeIds.add(node.id);
    if (node.pigment === result.pigment) continue;

    candidates.push({
      node,
      requiredPigment: result.pigment,
      inRange,
      angularError: Number.isFinite(angularError) ? angularError : Infinity,
    });
  }

  candidates.sort((a, b) =>
    Number(b.inRange) - Number(a.inRange) || a.angularError - b.angularError
  );
  return candidates[0] || null;
}

function updatePredatorUI() {
  const predator = gameState.predator;
  const node = gameState.planisphere.nodes.find((candidate) => candidate.id === predator.nodeId);
  const active = Boolean(node) &&
    !gameState.gameOver &&
    !gameState.timerExpired &&
    !gameState.portalUnlocked &&
    !gameState.campaignComplete;

  if (dom.predatorWatch) {
    dom.predatorWatch.textContent = active
      ? `Eyes on ${formatNodeDisplayName(node)} → ${PIGMENTS[predator.requiredPigment].name}`
      : "Predator eyes are resting";
  }
  if (dom.predatorCountdown) {
    dom.predatorCountdown.textContent = active
      ? `${Math.ceil(predator.timeRemaining)}s`
      : "—";
  }
  if (dom.predatorStrikes) {
    dom.predatorStrikes.textContent = `Strikes ${predator.strikes} / ${CONFIG.predatorMaxStrikes}`;
    dom.predatorStrikes.classList.toggle(
      "is-danger",
      predator.strikes >= CONFIG.predatorMaxStrikes - 1
    );
  }
  if (dom.gameOverOverlay) {
    dom.gameOverOverlay.hidden = !gameState.gameOver;
  }
}

function startPredatorWatch() {
  const predator = gameState.predator;
  predator.nodeId = null;
  predator.requiredPigment = null;
  predator.timeRemaining = 0;

  if (
    gameState.gameOver ||
    gameState.timerExpired ||
    gameState.portalUnlocked ||
    gameState.campaignComplete
  ) {
    updatePredatorUI();
    return;
  }

  const candidate = findPredatorCandidate();
  if (candidate) {
    predator.nodeId = candidate.node.id;
    predator.requiredPigment = candidate.requiredPigment;
    predator.timeRemaining = CONFIG.predatorMatchSeconds;
  }
  updatePredatorUI();
}

function checkPredatorMatch() {
  const predator = gameState.predator;
  if (!predator.nodeId) {
    startPredatorWatch();
    return;
  }

  const watchedNode = gameState.planisphere.nodes.find((node) => node.id === predator.nodeId);
  if (watchedNode && watchedNode.pigment === predator.requiredPigment) {
    setStatus(`Predator repelled at ${formatNodeDisplayName(watchedNode)}`);
    startPredatorWatch();
  }
}

function triggerPredatorGameOver() {
  gameState.gameOver = true;
  gameState.predator.nodeId = null;
  gameState.predator.requiredPigment = null;
  gameState.predator.timeRemaining = 0;
  clearRotationInputs();
  resetDragState();
  updatePredatorUI();
  updateEnergyUI();
  updatePortalUI();
  setConfirmationFeedback("Four predator strikes — retry this sector", "incorrect");
  setStatus("Predator Caught You");
  renderFrame();
}

function recordPredatorStrike() {
  gameState.predator.strikes += 1;
  if (gameState.predator.strikes >= CONFIG.predatorMaxStrikes) {
    triggerPredatorGameOver();
    return;
  }

  startPredatorWatch();
  setStatus(`Predator Strike ${gameState.predator.strikes} / ${CONFIG.predatorMaxStrikes}`);
}

function updatePredatorCountdown(elapsedSeconds) {
  const predator = gameState.predator;
  if (
    !predator.nodeId ||
    gameState.paused ||
    gameState.timerExpired ||
    gameState.portalUnlocked ||
    gameState.campaignComplete ||
    gameState.gameOver ||
    gameState.energyExhausted
  ) {
    return;
  }

  predator.timeRemaining = Math.max(0, predator.timeRemaining - elapsedSeconds);
  updatePredatorUI();
  if (predator.timeRemaining === 0) {
    recordPredatorStrike();
  }
}

function updatePortalUI() {
  const nextTarget = TARGET_CONSTELLATIONS[gameState.targetIndex + 1];
  if (dom.portalOverlay) {
    dom.portalOverlay.hidden = !gameState.portalUnlocked;
  }
  if (dom.portalOverlayMessage) {
    dom.portalOverlayMessage.textContent = nextTarget
      ? `All required matches are aligned. Press Space to enter ${nextTarget.name}.`
      : "All required matches are aligned. Press Space to complete the journey.";
  }
  if (dom.timeoutOverlay) {
    dom.timeoutOverlay.hidden = !gameState.timerExpired;
  }
  const locked =
    gameState.portalUnlocked || gameState.timerExpired || gameState.campaignComplete || gameState.gameOver;
  if (dom.btnTargetPrev) dom.btnTargetPrev.disabled = locked;
  if (dom.btnTargetNext) dom.btnTargetNext.disabled = locked;
  if (dom.btnPause) dom.btnPause.disabled = gameState.timerExpired || gameState.campaignComplete || gameState.gameOver;
  updatePredatorUI();
}

function unlockPortal() {
  if (gameState.portalUnlocked || gameState.timerExpired || gameState.campaignComplete || gameState.gameOver) return;
  gameState.portalUnlocked = true;
  gameState.predator.nodeId = null;
  gameState.predator.requiredPigment = null;
  gameState.predator.timeRemaining = 0;
  clearRotationInputs();
  resetDragState();
  updatePortalUI();
  updateEnergyUI();
  setConfirmationFeedback("Portal unlocked — press Space to enter", "success");
  setStatus("Portal Unlocked");
}

function expireLevel() {
  if (gameState.timerExpired || gameState.portalUnlocked || gameState.campaignComplete || gameState.gameOver) return;
  gameState.timerRemaining = 0;
  gameState.timerExpired = true;
  clearRotationInputs();
  resetDragState();
  updateTimerUI();
  updateEnergyUI();
  updatePortalUI();
  setConfirmationFeedback("Time expired — restart this sector to try again", "incorrect");
  setStatus("Time Expired");
}

function updateCountdown(elapsedSeconds) {
  if (
    gameState.paused ||
    gameState.timerExpired ||
    gameState.portalUnlocked ||
    gameState.campaignComplete ||
    gameState.gameOver ||
    gameState.timerRemaining <= 0
  ) {
    return;
  }

  gameState.timerRemaining = Math.max(0, gameState.timerRemaining - elapsedSeconds);
  updateTimerUI();
  if (gameState.timerRemaining === 0) {
    expireLevel();
  }
}

function setConfirmationFeedback(message, result) {
  if (!dom.confirmationFeedback) return;
  dom.confirmationFeedback.textContent = message;
  dom.confirmationFeedback.classList.toggle("is-success", result === "success");
  dom.confirmationFeedback.classList.toggle("is-incorrect", result === "incorrect");
}

function clearConfirmationFeedback() {
  setConfirmationFeedback("Press Space to confirm", "");
}

function confirmTarget() {
  if (gameState.paused || gameState.timerExpired || gameState.campaignComplete || gameState.gameOver) return;
  if (gameState.portalUnlocked) {
    enterPortal();
    return;
  }

  const { complete } = evaluateTargetMatches();
  if (complete) {
    unlockPortal();
    return;
  }

  gameState.score -= 10;
  updateScoreUI();
  setConfirmationFeedback("Not quite — 10 points deducted", "incorrect");
  setStatus("Incorrect Confirmation · -10");
}

function enterPortal() {
  if (!gameState.portalUnlocked || gameState.paused || gameState.timerExpired || gameState.gameOver) return;
  if (gameState.targetIndex < TARGET_CONSTELLATIONS.length - 1) {
    cycleTargetPattern(1);
    return;
  }

  gameState.portalUnlocked = false;
  gameState.campaignComplete = true;
  updatePortalUI();
  updateEnergyUI();
  setConfirmationFeedback("All sectors complete!", "success");
  setStatus("All Sectors Complete");
}

function updateEnergyUI() {
  const { energy, energyExhausted } = gameState;
  const max = getCurrentLevelEnergy();
  const pct = Math.max(0, Math.min(100, (energy / max) * 100));
  const level = pct <= 20 ? "low" : pct <= 40 ? "warn" : "high";
  const controlsLocked =
    gameState.timerExpired || gameState.portalUnlocked || gameState.campaignComplete || gameState.gameOver;

  if (dom.hudEnergy) {
    dom.hudEnergy.textContent = `${energy} / ${max}`;
  }
  if (dom.hudEnergyCard) {
    dom.hudEnergyCard.dataset.level = level;
  }
  if (dom.energyProgress) {
    dom.energyProgress.setAttribute("aria-valuenow", String(energy));
    dom.energyProgress.setAttribute("aria-valuemax", String(max));
  }
  if (dom.energyBarFill) {
    dom.energyBarFill.style.width = `${pct}%`;
  }
  if (dom.energyOverlay) {
    dom.energyOverlay.hidden = !energyExhausted || controlsLocked;
  }

  document.body.classList.toggle("is-exhausted", energyExhausted);

  if (dom.btnRotateCCW) dom.btnRotateCCW.disabled = energyExhausted || controlsLocked;
  if (dom.btnRotateCW) dom.btnRotateCW.disabled = energyExhausted || controlsLocked;

  const selected = getSelectedNode();
  if (dom.btnShiftPrev) dom.btnShiftPrev.disabled = !selected || energyExhausted || controlsLocked;
  if (dom.btnShiftNext) dom.btnShiftNext.disabled = !selected || energyExhausted || controlsLocked;
}

function handleEnergyExhausted() {
  gameState.energy = 0;
  gameState.energyExhausted = true;
  clearRotationInputs();
  resetDragState();
  updateEnergyUI();
  setStatus("Energy Exhausted");
  renderFrame();
}

function hasAvailableEnergy(amount = 1) {
  if (gameState.timerExpired || gameState.portalUnlocked || gameState.campaignComplete || gameState.gameOver) {
    return false;
  }
  if (gameState.energyExhausted || gameState.energy < amount) {
    handleEnergyExhausted();
    return false;
  }
  return true;
}

function consumeEnergy(amount = 1) {
  if (!hasAvailableEnergy(amount)) {
    return false;
  }
  gameState.energy = Math.max(0, gameState.energy - amount);
  updateEnergyUI();
  if (gameState.energy === 0) {
    gameState.energyExhausted = true;
    clearRotationInputs();
    resetDragState();
    updateEnergyUI();
    setStatus("Energy Exhausted");
  }
  return true;
}

/**
 * Cycles the currently selected node's pigment forward (+1) or backward (-1)
 * through the high-contrast PIGMENT_KEYS wheel, updating HUD and canvas state.
 */
function cycleSelectedPigment(direction) {
  if (gameState.timerExpired || gameState.portalUnlocked || gameState.campaignComplete || gameState.gameOver) return false;
  const node = getSelectedNode();
  if (!node) {
    setStatus("Select a node first");
    return false;
  }
  if (!consumeEnergy(1)) {
    return false;
  }

  const currentIdx = PIGMENT_KEYS.indexOf(node.pigment);
  const baseIdx = currentIdx >= 0 ? currentIdx : 0;
  const nextIdx = (baseIdx + direction + PIGMENT_KEYS.length) % PIGMENT_KEYS.length;
  const nextPigmentKey = PIGMENT_KEYS[nextIdx];

  if (!node.setPigment(nextPigmentKey)) {
    return false;
  }

  checkPredatorMatch();
  gameState.moves += 1;
  gameState.planisphere.selectionPulse = gameState.paused ? 0 : 1;
  updateMovesUI();
  updateSelectionUI(node);
  if (!gameState.energyExhausted) {
    setStatus(`Shifted to ${node.pigmentData.name}`);
  }
  renderFrame();
  return true;
}

function selectNode(node) {
  const { nodes } = gameState.planisphere;
  for (let i = 0; i < nodes.length; i++) {
    nodes[i].deselect();
  }

  if (node) {
    node.select();
    gameState.planisphere.selectedNodeId = node.id;
    gameState.planisphere.selectionPulse = gameState.paused ? 0 : 1;
    setStatus(`Selected ${node.pigmentData.name}`);
  } else {
    gameState.planisphere.selectedNodeId = null;
    gameState.planisphere.selectionPulse = 0;
    setStatus(gameState.paused ? "Orbit Paused" : "Rendering Active");
  }

  updateSelectionUI(node);
}

/**
 * Swaps ONLY the pigment property between two distinct PigmentNode instances,
 * leaving position, ring, angle, scale, label, and selection state intact.
 */
function swapNodePigments(nodeA, nodeB) {
  if (gameState.timerExpired || gameState.portalUnlocked || gameState.campaignComplete || gameState.gameOver) {
    return false;
  }
  if (!nodeA || !nodeB || nodeA === nodeB) return false;

  const pigmentA = nodeA.pigment;
  const pigmentB = nodeB.pigment;

  if (pigmentA !== pigmentB) {
    if (!consumeEnergy(1)) {
      return false;
    }
    nodeA.setPigment(pigmentB);
    nodeB.setPigment(pigmentA);
    gameState.moves += 1;
    updateMovesUI();
  } else {
    nodeA.setPigment(pigmentB);
    nodeB.setPigment(pigmentA);
  }

  checkPredatorMatch();

  // Trigger dual swap confirmation rings and crossover light arc
  if (!gameState.paused) {
    gameState.swapEffects.push({
      nodeA,
      nodeB,
      rgbA: nodeA.pigmentData.rgb,
      rgbB: nodeB.pigmentData.rgb,
      hexA: nodeA.pigmentData.hex,
      hexB: nodeB.pigmentData.hex,
      life: 1,
    });
  }

  const selectedNode = getSelectedNode();
  if (selectedNode) {
    updateSelectionUI(selectedNode);
  }

  if (!gameState.energyExhausted) {
    if (pigmentA !== pigmentB) {
      setStatus(`Swapped ${PIGMENTS[pigmentA].name} ⇄ ${PIGMENTS[pigmentB].name}`);
    } else {
      setStatus(`Matching ${PIGMENTS[pigmentA].name} pigments`);
    }
  }

  renderFrame();
  return true;
}

function resetDragState() {
  const { drag } = gameState;
  if (drag.pointerId !== null && dom.canvas && typeof dom.canvas.releasePointerCapture === "function") {
    try {
      if (dom.canvas.hasPointerCapture(drag.pointerId)) {
        dom.canvas.releasePointerCapture(drag.pointerId);
      }
    } catch (_) {
      // Ignore release errors if pointer was already released
    }
  }
  drag.pointerId = null;
  drag.active = false;
  drag.sourceNode = null;
  drag.targetNode = null;
  drag.startX = 0;
  drag.startY = 0;
  drag.x = 0;
  drag.y = 0;
}

function handleCanvasPointerDown(event) {
  if (gameState.timerExpired || gameState.portalUnlocked || gameState.campaignComplete || gameState.gameOver) return;
  if (event.button !== 0 && event.pointerType === "mouse") return;
  const pt = getCanvasPointerPosition(event);
  if (!pt) return;

  const hit = findNodeAtPoint(pt.x, pt.y);
  if (!hit) return;

  const { drag } = gameState;
  drag.pointerId = event.pointerId;
  drag.active = false;
  drag.sourceNode = hit;
  drag.targetNode = null;
  drag.startX = pt.x;
  drag.startY = pt.y;
  drag.x = pt.x;
  drag.y = pt.y;
  drag.suppressNextClick = false;

  if (dom.canvas && typeof dom.canvas.setPointerCapture === "function") {
    try {
      dom.canvas.setPointerCapture(event.pointerId);
    } catch (_) {
      // Ignore capture errors on synthetic pointers
    }
  }
}

function handleCanvasPointerMove(event) {
  const pt = getCanvasPointerPosition(event);
  if (!pt) return;

  const { drag } = gameState;

  // Handle active candidate or live drag-and-drop swap gesture
  if (drag.sourceNode && (drag.pointerId === null || drag.pointerId === event.pointerId)) {
    drag.x = pt.x;
    drag.y = pt.y;

    if (!drag.active) {
      const dist = Math.hypot(pt.x - drag.startX, pt.y - drag.startY);
      if (dist >= CONFIG.dragThresholdPx) {
        if (gameState.energyExhausted) {
          resetDragState();
          setStatus("Energy Exhausted");
          return;
        }
        drag.active = true;
        setStatus(`Drag ${drag.sourceNode.pigmentData.name} onto another node`);
      }
    }

    if (drag.active) {
      const candidate = findNodeAtPoint(pt.x, pt.y);
      drag.targetNode = candidate && candidate !== drag.sourceNode ? candidate : null;

      if (dom.canvas) {
        dom.canvas.style.cursor = "grabbing";
      }

      const { nodes } = gameState.planisphere;
      for (let i = 0; i < nodes.length; i++) {
        nodes[i].setHovered(nodes[i] === drag.targetNode);
      }

      renderFrame();
      return;
    }
  }

  const hit = findNodeAtPoint(pt.x, pt.y);
  let changed = false;

  const { nodes } = gameState.planisphere;
  for (let i = 0; i < nodes.length; i++) {
    const isHovered = nodes[i] === hit;
    if (nodes[i].hovered !== isHovered) {
      nodes[i].setHovered(isHovered);
      changed = true;
    }
  }

  if (dom.canvas) {
    dom.canvas.style.cursor = hit ? "grab" : "default";
  }

  if (changed && gameState.paused) {
    renderFrame();
  }
}

function handleCanvasPointerUp(event) {
  const { drag } = gameState;
  if (!drag.sourceNode) return;
  if (drag.pointerId !== null && drag.pointerId !== event.pointerId) return;

  const wasDragging = drag.active;
  const sourceNode = drag.sourceNode;
  let targetNode = drag.targetNode;

  if (wasDragging) {
    const pt = getCanvasPointerPosition(event);
    if (pt) {
      const dropHit = findNodeAtPoint(pt.x, pt.y);
      targetNode = dropHit && dropHit !== sourceNode ? dropHit : null;
    }
    drag.suppressNextClick = true;
    window.setTimeout(() => {
      gameState.drag.suppressNextClick = false;
    }, 0);
  }

  resetDragState();

  if (wasDragging) {
    if (targetNode) {
      swapNodePigments(sourceNode, targetNode);
    } else {
      setStatus("Swap cancelled");
      renderFrame();
    }
    if (dom.canvas) {
      const pt = getCanvasPointerPosition(event);
      dom.canvas.style.cursor = pt && findNodeAtPoint(pt.x, pt.y) ? "grab" : "default";
    }
  }
}

function handleCanvasPointerCancel() {
  const wasDragging = gameState.drag.active;
  resetDragState();
  if (dom.canvas) {
    dom.canvas.style.cursor = "default";
  }
  if (wasDragging) {
    setStatus("Swap cancelled");
    renderFrame();
  }
}

function handleCanvasPointerLeave() {
  if (gameState.drag.active) return;

  let changed = false;
  const { nodes } = gameState.planisphere;
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i].hovered) {
      nodes[i].setHovered(false);
      changed = true;
    }
  }
  if (dom.canvas) {
    dom.canvas.style.cursor = "default";
  }
  if (changed && gameState.paused) {
    renderFrame();
  }
}

function handleCanvasClick(event) {
  if (gameState.timerExpired || gameState.portalUnlocked || gameState.campaignComplete) return;
  if (gameState.drag.suppressNextClick) {
    gameState.drag.suppressNextClick = false;
    return;
  }

  const pt = getCanvasPointerPosition(event);
  if (!pt) return;

  const hit = findNodeAtPoint(pt.x, pt.y);
  if (!hit) {
    if (gameState.planisphere.selectedNodeId !== null) {
      selectNode(null);
      renderFrame();
    }
    return;
  }

  if (hit.selected) {
    selectNode(null);
  } else {
    selectNode(hit);
  }
  renderFrame();
}

function normalizeDegrees(rad) {
  const deg = ((rad * 180) / Math.PI) % 360;
  return (deg + 360) % 360;
}

function formatRotationDegrees(rad) {
  const rounded = Math.round(normalizeDegrees(rad)) % 360;
  return `${String(rounded).padStart(3, "0")}°`;
}

function getActiveRotationDirection() {
  const left = gameState.input.keyLeft || gameState.input.btnLeft;
  const right = gameState.input.keyRight || gameState.input.btnRight;
  return (right ? 1 : 0) - (left ? 1 : 0);
}

function updateRotationUI() {
  const dir = getEffectiveRotationDirection(getActiveRotationDirection());
  if (dom.btnRotateCCW) {
    dom.btnRotateCCW.classList.toggle("is-active", dir < 0);
  }
  if (dom.btnRotateCW) {
    dom.btnRotateCW.classList.toggle("is-active", dir > 0);
  }
  if (dom.sectorBadge) {
    const prefix = gameState.paused ? "Paused" : "Orbit I";
    dom.sectorBadge.textContent = `${prefix} · ${formatRotationDegrees(gameState.planisphere.outerAngle)}`;
  }
}

/**
 * Rotates the planisphere structure consistently (bezel, outer ring, inner ring,
 * and coupled core gear) and immediately recomputes all node screen positions.
 */
function applyPlanisphereRotation(deltaRad) {
  if (!deltaRad) return;
  const { planisphere } = gameState;
  planisphere.bezelAngle += deltaRad;
  planisphere.outerAngle += deltaRad;
  planisphere.innerAngle += deltaRad;
  planisphere.coreAngle += deltaRad * 1.5;

  if (gameState.width > 0 && gameState.height > 0) {
    resolvePlanisphereNodes(gameState.width, gameState.height);
  }
  updateRotationUI();
}

function clearRotationInputs() {
  gameState.input.keyLeft = false;
  gameState.input.keyRight = false;
  gameState.input.btnLeft = false;
  gameState.input.btnRight = false;
  updateRotationUI();
}

function updateSimulation(dt) {
  // Smooth continuous player rotation spends 1 energy per 45 deg crossed
  const rotDir = getEffectiveRotationDirection(getActiveRotationDirection());
  if (
    rotDir !== 0 &&
    !gameState.energyExhausted &&
    !gameState.timerExpired &&
    !gameState.portalUnlocked &&
    !gameState.campaignComplete &&
    !gameState.gameOver
  ) {
    const delta = rotDir * PLANISPHERE_CONFIG.manualRotateSpeed * dt;
    gameState.holdRotationAccum += Math.abs(delta);
    applyPlanisphereRotation(delta);

    if (gameState.holdRotationAccum >= PLANISPHERE_CONFIG.holdEnergyStepRad) {
      gameState.holdRotationAccum -= PLANISPHERE_CONFIG.holdEnergyStepRad;
      consumeEnergy(1);
    }
  } else {
    gameState.holdRotationAccum = 0;
  }

  if (!gameState.prefersReducedMotion) {
    gameState.time += dt;

    // Keep central escapement core gently alive without drifting player-set node angles
    const { rings } = PLANISPHERE_CONFIG;
    gameState.planisphere.bezelAngle += rings.bezel.rotationSpeed * dt;
    gameState.planisphere.outerAngle += rings.outer.rotationSpeed * dt;
    gameState.planisphere.innerAngle += rings.inner.rotationSpeed * dt;
    gameState.planisphere.coreAngle += rings.core.rotationSpeed * dt;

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

  // Always settle active reset and selection pulse ripples smoothly
  if (gameState.pulseRipple > 0) {
    gameState.pulseRipple = Math.max(0, gameState.pulseRipple - dt * 1.15);
  }
  if (gameState.planisphere.selectionPulse > 0) {
    gameState.planisphere.selectionPulse = Math.max(0, gameState.planisphere.selectionPulse - dt * 1.85);
  }

  // Decay active pigment-swap visual effects
  for (let i = gameState.swapEffects.length - 1; i >= 0; i--) {
    gameState.swapEffects[i].life -= dt * 1.7;
    if (gameState.swapEffects[i].life <= 0) {
      gameState.swapEffects.splice(i, 1);
    }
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
  const outerR = Math.min(width, height) * 0.455;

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

function drawPlanisphere(ctx, width, height, accent, time) {
  const { metrics, nodes } = resolvePlanisphereNodes(width, height);
  const { cx, cy, bezelR, outerR, innerR, coreR } = metrics;
  const { bezelAngle, outerAngle, innerAngle, coreAngle } = gameState.planisphere;

  // 1. Ambient outer halo behind the planisphere disc
  const halo = ctx.createRadialGradient(cx, cy, bezelR * 0.45, cx, cy, bezelR * 1.38);
  halo.addColorStop(0, `rgba(${accent.primaryRgb}, 0.17)`);
  halo.addColorStop(0.55, `rgba(${accent.secondaryRgb}, 0.08)`);
  halo.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, bezelR * 1.38, 0, Math.PI * 2);
  ctx.fill();

  // 2. Frosted translucent celestial dial interior
  const dialFill = ctx.createRadialGradient(cx, cy - bezelR * 0.18, coreR * 0.4, cx, cy, bezelR);
  dialFill.addColorStop(0, `rgba(${accent.primaryRgb}, 0.14)`);
  dialFill.addColorStop(0.45, "rgba(15, 20, 52, 0.48)");
  dialFill.addColorStop(0.88, "rgba(7, 10, 29, 0.7)");
  dialFill.addColorStop(1, "rgba(5, 7, 22, 0.82)");
  ctx.fillStyle = dialFill;
  ctx.beginPath();
  ctx.arc(cx, cy, bezelR, 0, Math.PI * 2);
  ctx.fill();

  // Subtle engraved ecliptic & meridian arcs inside the dial
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(bezelAngle * 0.8);
  ctx.strokeStyle = "rgba(196, 212, 255, 0.09)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(0, 0, outerR * 0.98, outerR * 0.56, 0.35, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, outerR * 0.98, outerR * 0.56, -0.35, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 3. Surrounding outer graduated bezel structure
  drawPlanisphereBezel(ctx, cx, cy, bezelR, bezelAngle, accent);

  // 4. Radial structural spokes linking core, inner ring, and outer ring
  drawPlanisphereSpokes(ctx, cx, cy, outerR, innerR, coreR, outerAngle, innerAngle, accent);

  // 5. Outer and inner circular orbital tracks
  drawOrbitTrack(ctx, cx, cy, outerR, outerAngle, accent.primaryRgb, accent.secondaryRgb, 3.2);
  drawOrbitTrack(ctx, cx, cy, innerR, innerAngle, accent.secondaryRgb, accent.tertiaryRgb, 2.6);

  // 5b. Active selection tether filament linking selected node to core
  const selectedNode = getSelectedNode();
  if (selectedNode) {
    drawSelectionTether(ctx, cx, cy, selectedNode, time);
  }

  // 6. Configurable ring nodes
  drawPlanisphereNodes(ctx, nodes, time);
  drawPredatorEyes(ctx, nodes, cx, cy, time);

  // 7. Central interlocking astrolabe mechanism (resonates with selected pigment)
  const coreAccent = selectedNode
    ? {
        primary: selectedNode.pigmentData.hex,
        secondary: accent.secondary,
        tertiary: accent.tertiary,
        primaryRgb: selectedNode.pigmentData.rgb,
        secondaryRgb: accent.secondaryRgb,
        tertiaryRgb: accent.tertiaryRgb,
      }
    : accent;
  drawCentralMechanism(ctx, cx, cy, coreR, coreAngle, coreAccent, time);

  // 7b. Floating pigment callout tag beside the selected node
  if (selectedNode) {
    drawSelectionCallout(ctx, selectedNode, width, height);
  }

  // 8. Subtle caption below the planisphere if vertical margin allows
  const bottomSpace = height - (cy + bezelR);
  if (bottomSpace >= 22) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '600 10px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = "rgba(198, 212, 248, 0.62)";
    ctx.fillText("CHAMELEON PLAINSPHERE", cx, cy + bezelR + Math.min(18, bottomSpace * 0.54));
    ctx.restore();
  }
}

function drawPlanisphereBezel(ctx, cx, cy, bezelR, angle, accent) {
  ctx.save();
  ctx.translate(cx, cy);

  // Outer prismatic bevel ring
  const rimGrad = ctx.createLinearGradient(-bezelR, -bezelR, bezelR, bezelR);
  rimGrad.addColorStop(0, `rgba(${accent.primaryRgb}, 0.85)`);
  rimGrad.addColorStop(0.5, `rgba(${accent.secondaryRgb}, 0.65)`);
  rimGrad.addColorStop(1, `rgba(${accent.tertiaryRgb}, 0.82)`);

  ctx.strokeStyle = rimGrad;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, bezelR, 0, Math.PI * 2);
  ctx.stroke();

  // Secondary recessed rim groove
  ctx.strokeStyle = "rgba(190, 206, 255, 0.22)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, bezelR * 0.915, 0, Math.PI * 2);
  ctx.stroke();

  // Graduated tick marks rotating gently with the bezel
  ctx.save();
  ctx.rotate(angle);
  const ticks = PLANISPHERE_CONFIG.bezelTicks;
  for (let i = 0; i < ticks; i++) {
    const a = (i / ticks) * Math.PI * 2;
    const isMajor = i % 6 === 0;
    const isMedium = !isMajor && i % 3 === 0;
    const len = isMajor ? bezelR * 0.068 : isMedium ? bezelR * 0.044 : bezelR * 0.026;
    const r0 = bezelR - 2;
    const r1 = r0 - len;

    ctx.strokeStyle = isMajor
      ? `rgba(${accent.primaryRgb}, 0.78)`
      : isMedium
        ? "rgba(218, 228, 255, 0.42)"
        : "rgba(186, 202, 245, 0.22)";
    ctx.lineWidth = isMajor ? 1.5 : 0.9;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.lineTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.stroke();
  }

  // Roman numerals marking the 12 celestial hours
  if (bezelR >= 120) {
    const fontSize = Math.max(8, Math.min(11, Math.round(bezelR * 0.052)));
    ctx.font = `600 ${fontSize}px "Segoe UI", system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(218, 228, 255, 0.56)";
    const textR = bezelR * 0.865;

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI * 0.5;
      ctx.save();
      ctx.translate(Math.cos(a) * textR, Math.sin(a) * textR);
      ctx.rotate(a + Math.PI * 0.5);
      ctx.fillText(ROMAN_NUMERALS[i], 0, 0);
      ctx.restore();
    }
  }
  ctx.restore();

  // Fixed cardinal compass diamonds outside the bezel
  const cardinals = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
  for (let i = 0; i < cardinals.length; i++) {
    const a = cardinals[i];
    const px = Math.cos(a) * (bezelR + 2);
    const py = Math.sin(a) * (bezelR + 2);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(Math.PI * 0.25);
    ctx.fillStyle = i % 2 === 0 ? accent.primary : accent.secondary;
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 8;
    ctx.fillRect(-3.2, -3.2, 6.4, 6.4);
    ctx.restore();
  }

  ctx.restore();
}

function drawPlanisphereSpokes(ctx, cx, cy, outerR, innerR, coreR, outerAngle, innerAngle, accent) {
  ctx.save();
  ctx.translate(cx, cy);

  // Outer-to-inner radial bridge struts (4 cardinal struts rotating with outer ring)
  ctx.save();
  ctx.rotate(outerAngle);
  ctx.strokeStyle = `rgba(${accent.primaryRgb}, 0.2)`;
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (innerR * 1.03), Math.sin(a) * (innerR * 1.03));
    ctx.lineTo(Math.cos(a) * outerR, Math.sin(a) * outerR);
    ctx.stroke();
  }
  ctx.restore();

  // Inner-to-core spokes (4 struts rotating with inner ring)
  ctx.save();
  ctx.rotate(innerAngle);
  ctx.strokeStyle = `rgba(${accent.secondaryRgb}, 0.32)`;
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (coreR * 1.08), Math.sin(a) * (coreR * 1.08));
    ctx.lineTo(Math.cos(a) * innerR, Math.sin(a) * innerR);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

function drawOrbitTrack(ctx, cx, cy, radius, angle, primaryRgb, secondaryRgb, lineWidth) {
  ctx.save();
  ctx.translate(cx, cy);

  // Recessed track channel
  ctx.strokeStyle = "rgba(8, 12, 34, 0.72)";
  ctx.lineWidth = lineWidth + 3;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Glowing orbital track edge
  ctx.strokeStyle = `rgba(${primaryRgb}, 0.42)`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Subtle rotating energy arc segments
  ctx.rotate(angle);
  ctx.strokeStyle = `rgba(${secondaryRgb}, 0.62)`;
  ctx.lineWidth = 2.0;
  ctx.lineCap = "round";
  for (let i = 0; i < 2; i++) {
    const start = i * Math.PI + 0.28;
    ctx.beginPath();
    ctx.arc(0, 0, radius, start, start + 0.62);
    ctx.stroke();
  }

  ctx.restore();
}

function drawSelectionTether(ctx, cx, cy, node, time) {
  const pigment = node.pigmentData;
  const pulse = 0.65 + 0.35 * Math.sin(time * 3.6);

  ctx.save();
  // Soft outer beam glow
  const beam = ctx.createLinearGradient(cx, cy, node.x, node.y);
  beam.addColorStop(0, `rgba(${pigment.rgb}, 0.12)`);
  beam.addColorStop(0.55, `rgba(${pigment.rgb}, ${(0.42 * pulse).toFixed(3)})`);
  beam.addColorStop(1, `rgba(${pigment.rgb}, 0.85)`);

  ctx.strokeStyle = beam;
  ctx.lineWidth = 4.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(node.x, node.y);
  ctx.stroke();

  // Crisp inner starlight thread
  ctx.strokeStyle = `rgba(255, 255, 255, ${(0.55 * pulse).toFixed(3)})`;
  ctx.lineWidth = 1.1;
  ctx.setLineDash([5, 5]);
  ctx.lineDashOffset = -time * 24;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(node.x, node.y);
  ctx.stroke();
  ctx.setLineDash([]);

  // Expanding click-confirmation ripple around the selected node
  if (gameState.planisphere.selectionPulse > 0) {
    const t = 1 - gameState.planisphere.selectionPulse;
    const rippleR = node.radius + 8 + t * 28;
    ctx.strokeStyle = `rgba(${pigment.rgb}, ${(gameState.planisphere.selectionPulse * 0.78).toFixed(3)})`;
    ctx.lineWidth = 2.2 * gameState.planisphere.selectionPulse;
    ctx.beginPath();
    ctx.arc(node.x, node.y, rippleR, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSelectionCallout(ctx, node, width, height) {
  const pigment = node.pigmentData;
  const label = pigment.name.toUpperCase();

  ctx.save();
  ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
  const textW = ctx.measureText(label).width;
  const pillW = textW + 26;
  const pillH = 21;
  const offset = node.radius + 22;

  // Prefer placing tag above the node; flip below if near the top edge
  let tagX = node.x;
  let tagY = node.y - offset;
  if (tagY - pillH * 0.5 < 8) {
    tagY = node.y + offset;
  }

  const minX = pillW * 0.5 + 8;
  const maxX = width - pillW * 0.5 - 8;
  tagX = Math.max(minX, Math.min(maxX, tagX));
  tagY = Math.max(pillH * 0.5 + 8, Math.min(height - pillH * 0.5 - 8, tagY));

  const x = tagX - pillW * 0.5;
  const y = tagY - pillH * 0.5;
  const r = pillH * 0.5;

  // Rounded pill path
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + pillW - r, y);
  ctx.arc(x + pillW - r, y + r, r, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.lineTo(x + r, y + pillH);
  ctx.arc(x + r, y + r, r, Math.PI * 0.5, Math.PI * 1.5);
  ctx.closePath();

  ctx.fillStyle = "rgba(7, 10, 30, 0.9)";
  ctx.fill();
  ctx.strokeStyle = pigment.hex;
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Pigment swatch dot
  ctx.fillStyle = pigment.hex;
  ctx.shadowColor = pigment.hex;
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.arc(x + 11, tagY, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Label text
  ctx.fillStyle = "#f1f5ff";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(label, x + 20, tagY + 0.5);
  ctx.restore();
}

function drawPlanisphereNodes(ctx, nodes, time) {
  for (let i = 0; i < nodes.length; i++) {
    nodes[i].draw(ctx, time, i);
  }
}

function drawPredatorEyes(ctx, nodes, cx, cy, time) {
  const predator = gameState.predator;
  if (
    !predator.nodeId ||
    gameState.gameOver ||
    gameState.timerExpired ||
    gameState.portalUnlocked ||
    gameState.campaignComplete
  ) {
    return;
  }

  const node = nodes.find((candidate) => candidate.id === predator.nodeId);
  if (!node) return;

  const dx = node.x - cx;
  const dy = node.y - cy;
  const distance = Math.hypot(dx, dy) || 1;
  const outwardX = dx / distance;
  const outwardY = dy / distance;
  const eyeX = node.x + outwardX * (node.radius + 7);
  const eyeY = node.y + outwardY * (node.radius + 7);
  const pulse = 0.68 + 0.32 * Math.sin(time * 7);

  ctx.save();
  ctx.strokeStyle = `rgba(255, 77, 109, ${0.32 + pulse * 0.4})`;
  ctx.lineWidth = 1.4;
  ctx.shadowColor = "#ff4d6d";
  ctx.shadowBlur = 8 + pulse * 8;
  ctx.beginPath();
  ctx.arc(node.x, node.y, node.radius + 5 + pulse * 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(eyeX, eyeY);
  ctx.rotate(Math.atan2(outwardY, outwardX));
  ctx.shadowColor = "#ff4d6d";
  ctx.shadowBlur = 9 + pulse * 8;
  ctx.fillStyle = "rgba(255, 230, 235, 0.98)";
  ctx.strokeStyle = `rgba(255, 77, 109, ${0.72 + pulse * 0.25})`;
  ctx.lineWidth = 1;
  for (const offset of [-3.4, 3.4]) {
    ctx.beginPath();
    ctx.ellipse(0, offset, 3.3, 4.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#7f1230";
    ctx.beginPath();
    ctx.arc(-1, offset, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 230, 235, 0.98)";
  }
  ctx.restore();
}

function drawCentralMechanism(ctx, cx, cy, coreR, coreAngle, accent, time) {
  ctx.save();
  ctx.translate(cx, cy);

  // Outer rotating escapement gear ring
  ctx.save();
  ctx.rotate(coreAngle);
  const teeth = PLANISPHERE_CONFIG.escapementTeeth;
  const toothOuter = coreR * 1.12;
  const toothInner = coreR * 0.96;

  ctx.fillStyle = "rgba(18, 24, 62, 0.88)";
  ctx.strokeStyle = `rgba(${accent.primaryRgb}, 0.72)`;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const step = (Math.PI * 2) / teeth;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.52;
    const a3 = a0 + step * 0.74;
    if (i === 0) ctx.moveTo(Math.cos(a0) * toothInner, Math.sin(a0) * toothInner);
    else ctx.lineTo(Math.cos(a0) * toothInner, Math.sin(a0) * toothInner);
    ctx.lineTo(Math.cos(a1) * toothOuter, Math.sin(a1) * toothOuter);
    ctx.lineTo(Math.cos(a2) * toothOuter, Math.sin(a2) * toothOuter);
    ctx.lineTo(Math.cos(a3) * toothInner, Math.sin(a3) * toothInner);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Counter-rotating inner aperture ring + compass needles
  ctx.save();
  ctx.rotate(-coreAngle * 1.35);
  ctx.strokeStyle = `rgba(${accent.secondaryRgb}, 0.65)`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, coreR * 0.74, 0, Math.PI * 2);
  ctx.stroke();

  // 4-point celestial compass rose inside hub
  const needleR = coreR * 0.84;
  const waistR = coreR * 0.24;
  ctx.fillStyle = `rgba(${accent.primaryRgb}, 0.52)`;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? needleR : waistR;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Glowing iridescent Chameleon Core gem
  const pulse = 1 + Math.sin(time * 2.2) * 0.06;
  const gemR = coreR * 0.42 * pulse;
  const gemGlow = ctx.createRadialGradient(-gemR * 0.25, -gemR * 0.25, gemR * 0.1, 0, 0, gemR * 1.9);
  gemGlow.addColorStop(0, "rgba(255, 255, 255, 0.95)");
  gemGlow.addColorStop(0.28, accent.primary);
  gemGlow.addColorStop(0.58, `rgba(${accent.secondaryRgb}, 0.55)`);
  gemGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = gemGlow;
  ctx.beginPath();
  ctx.arc(0, 0, gemR * 1.9, 0, Math.PI * 2);
  ctx.fill();

  const gemFill = ctx.createRadialGradient(-gemR * 0.28, -gemR * 0.3, gemR * 0.08, 0, 0, gemR);
  gemFill.addColorStop(0, "#ffffff");
  gemFill.addColorStop(0.42, accent.primary);
  gemFill.addColorStop(0.82, accent.secondary);
  gemFill.addColorStop(1, accent.tertiary);
  ctx.fillStyle = gemFill;
  ctx.beginPath();
  ctx.arc(0, 0, gemR, 0, Math.PI * 2);
  ctx.fill();

  drawSparkStar(ctx, 0, 0, gemR * 0.72, "rgba(255, 255, 255, 0.92)");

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

function drawSwapEffects(ctx) {
  for (let i = 0; i < gameState.swapEffects.length; i++) {
    const fx = gameState.swapEffects[i];
    const progress = 1 - fx.life;
    const alpha = Math.max(0, fx.life);
    const { nodeA, nodeB } = fx;

    ctx.save();
    // Dual-gradient energy bridge confirming the swap between the two nodes
    const grad = ctx.createLinearGradient(nodeA.x, nodeA.y, nodeB.x, nodeB.y);
    grad.addColorStop(0, `rgba(${fx.rgbA}, ${(alpha * 0.85).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${fx.rgbB}, ${(alpha * 0.85).toFixed(3)})`);

    ctx.strokeStyle = grad;
    ctx.lineWidth = 3.2 * alpha;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(nodeA.x, nodeA.y);
    ctx.lineTo(nodeB.x, nodeB.y);
    ctx.stroke();

    // Expanding confirmation rings on both swapped nodes
    const ringRadiusA = nodeA.radius + 6 + progress * 26;
    const ringRadiusB = nodeB.radius + 6 + progress * 26;

    ctx.lineWidth = 2.2 * alpha;
    ctx.strokeStyle = `rgba(${fx.rgbA}, ${(alpha * 0.82).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(nodeA.x, nodeA.y, ringRadiusA, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(${fx.rgbB}, ${(alpha * 0.82).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(nodeB.x, nodeB.y, ringRadiusB, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawDragOverlay(ctx, time) {
  const { drag } = gameState;
  if (!drag.active || !drag.sourceNode) return;

  const src = drag.sourceNode;
  const tgt = drag.targetNode;
  const srcPigment = src.pigmentData;
  const endX = tgt ? tgt.x : drag.x;
  const endY = tgt ? tgt.y : drag.y;

  ctx.save();

  // Source anchor ring showing where the dragged pigment originated
  ctx.save();
  ctx.translate(src.x, src.y);
  ctx.rotate(-time * 1.8);
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = `rgba(${srcPigment.rgb}, 0.82)`;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, src.radius + 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Highlight valid drop target node with crisp pulsing double ring
  if (tgt) {
    const tgtPigment = tgt.pigmentData;
    ctx.save();
    ctx.translate(tgt.x, tgt.y);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.shadowColor = srcPigment.hex;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(0, 0, tgt.radius + 10, 0, Math.PI * 2);
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = `rgba(${tgtPigment.rgb}, 0.9)`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, tgt.radius + 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Soft curved ribbon from source node to pointer/target
  const midX = (src.x + endX) * 0.5;
  const midY = (src.y + endY) * 0.5 - 24;
  const arcGrad = ctx.createLinearGradient(src.x, src.y, endX, endY);
  arcGrad.addColorStop(0, `rgba(${srcPigment.rgb}, 0.45)`);
  arcGrad.addColorStop(1, tgt ? tgt.pigmentData.hex : srcPigment.hex);

  ctx.strokeStyle = arcGrad;
  ctx.lineWidth = tgt ? 3.2 : 2.2;
  ctx.lineCap = "round";
  ctx.setLineDash(tgt ? [] : [6, 6]);
  ctx.beginPath();
  ctx.moveTo(src.x, src.y);
  ctx.quadraticCurveTo(midX, midY, endX, endY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Floating translucent pigment orb under pointer cursor
  const r = Math.max(9, src.radius * 0.95);
  const orbFill = ctx.createRadialGradient(
    drag.x - r * 0.3,
    drag.y - r * 0.32,
    r * 0.1,
    drag.x,
    drag.y,
    r
  );
  orbFill.addColorStop(0, srcPigment.light);
  orbFill.addColorStop(0.45, srcPigment.hex);
  orbFill.addColorStop(1, srcPigment.dark);

  ctx.globalAlpha = 0.9;
  ctx.shadowColor = srcPigment.hex;
  ctx.shadowBlur = 16;
  ctx.fillStyle = orbFill;
  ctx.beginPath();
  ctx.arc(drag.x, drag.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.save();
  ctx.translate(drag.x, drag.y);
  drawPigmentSymbol(ctx, srcPigment.symbol, r * 0.5);
  ctx.restore();

  ctx.restore();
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
  (ctx, state, accent) => drawPlanisphere(ctx, state.width, state.height, accent, state.time),
  (ctx) => drawSwapEffects(ctx),
  (ctx, state) => drawDragOverlay(ctx, state.time),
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

  renderTargetPanel();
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

  updateCountdown(rawDt);
  updatePredatorCountdown(rawDt);
  updateTide(rawDt);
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
  if (gameState.timerExpired || gameState.campaignComplete || gameState.gameOver) return;
  gameState.paused = !gameState.paused;
  document.body.classList.toggle("is-paused", gameState.paused);

  if (dom.btnPause) {
    dom.btnPause.setAttribute("aria-pressed", String(gameState.paused));
  }
  if (dom.pauseLabel) {
    dom.pauseLabel.textContent = gameState.paused ? "Resume" : "Pause";
  }
  if (dom.sectorBadge) {
    updateRotationUI();
  }

  if (gameState.paused) {
    clearRotationInputs();
    handleCanvasPointerCancel();
    stopLoop();
    setStatus("Orbit Paused");
    renderFrame();
  } else {
    setStatus(gameState.portalUnlocked ? "Portal Unlocked" : "Rendering Active");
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
  gameState.planisphere.bezelAngle = 0;
  gameState.planisphere.outerAngle = 0;
  gameState.planisphere.innerAngle = 0;
  gameState.planisphere.coreAngle = 0;
  gameState.planisphere.nodes = createPlanisphereNodes(getCurrentNodeConfigs());
  gameState.planisphere.selectedNodeId = null;
  gameState.planisphere.selectionPulse = 0;
  gameState.score = 0;
  gameState.moves = 0;
  gameState.energy = getCurrentLevelEnergy();
  gameState.timerRemaining = getCurrentLevelDuration();
  gameState.timerExpired = false;
  gameState.portalUnlocked = false;
  gameState.campaignComplete = false;
  gameState.gameOver = false;
  gameState.predator.nodeId = null;
  gameState.predator.requiredPigment = null;
  gameState.predator.timeRemaining = CONFIG.predatorMatchSeconds;
  gameState.predator.strikes = 0;
  gameState.tideElapsed = 0;
  gameState.tideReversed = false;
  gameState.energyExhausted = false;
  gameState.holdRotationAccum = 0;
  gameState.swapEffects = [];
  resetDragState();
  clearRotationInputs();
  resolvePlanisphereNodes(gameState.width, gameState.height);
  startPredatorWatch();
  updateMovesUI();
  updateScoreUI();
  updateTimerUI();
  updateTideUI();
  updateEnergyUI();
  updatePortalUI();
  clearConfirmationFeedback();
  updateSelectionUI(null);
  updateRotationUI();
  if (dom.canvas) {
    dom.canvas.style.cursor = "default";
  }
  seedCelestialField(gameState.width, gameState.height);
  setStatus("Starlight Reset");
  renderFrame();
}

function isEditableTarget(target) {
  if (!target) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

function handleKeyDown(event) {
  if (event.ctrlKey || event.metaKey || event.altKey || isEditableTarget(event.target)) {
    return;
  }

  const key = event.key;
  if (event.code === "Space" || key === " ") {
    if (event.target.closest && event.target.closest("button")) return;
    event.preventDefault();
    if (!event.repeat) confirmTarget();
    return;
  }

  if (key === "Escape" && gameState.planisphere.selectedNodeId !== null) {
    selectNode(null);
    renderFrame();
    return;
  }

  // W / Up Arrow shifts pigment forward; S / Down Arrow shifts backward
  const isShiftForward = key === "w" || key === "W" || key === "ArrowUp";
  const isShiftBackward = key === "s" || key === "S" || key === "ArrowDown";
  if (isShiftForward || isShiftBackward) {
    if (key === "ArrowUp" || key === "ArrowDown") {
      event.preventDefault();
    }
    cycleSelectedPigment(isShiftForward ? 1 : -1);
    return;
  }

  const isLeft = key === "a" || key === "A" || key === "ArrowLeft";
  const isRight = key === "d" || key === "D" || key === "ArrowRight";

  if (!isLeft && !isRight) return;

  if (key === "ArrowLeft" || key === "ArrowRight") {
    event.preventDefault();
  }

  const dir = getEffectiveRotationDirection(isRight ? 1 : -1);

  // Apply crisp immediate step on initial press (also works while paused)
  if (!event.repeat) {
    if (!consumeEnergy(1)) {
      return;
    }
    gameState.holdRotationAccum = 0;
    applyPlanisphereRotation(dir * PLANISPHERE_CONFIG.manualStepRad);
    if (!gameState.energyExhausted) {
      setStatus(dir > 0 ? "Rotating Clockwise" : "Rotating Counterclockwise");
    }
    renderFrame();
  } else if (gameState.paused) {
    if (!consumeEnergy(1)) {
      return;
    }
    applyPlanisphereRotation(dir * PLANISPHERE_CONFIG.manualStepRad);
    renderFrame();
  }

  if (!gameState.energyExhausted) {
    if (!gameState.timerExpired && !gameState.portalUnlocked && !gameState.campaignComplete) {
      if (isLeft) gameState.input.keyLeft = true;
      if (isRight) gameState.input.keyRight = true;
    }
  }
  updateRotationUI();
}

function handleKeyUp(event) {
  const key = event.key;
  let changed = false;

  if (key === "a" || key === "A" || key === "ArrowLeft") {
    gameState.input.keyLeft = false;
    changed = true;
  }
  if (key === "d" || key === "D" || key === "ArrowRight") {
    gameState.input.keyRight = false;
    changed = true;
  }

  if (changed) {
    updateRotationUI();
  }
}

function bindHoldRotateButton(button, inputKey, dir) {
  if (!button) return;

  const stopHold = () => {
    if (gameState.input[inputKey]) {
      gameState.input[inputKey] = false;
      updateRotationUI();
    }
  };

  button.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    if (!consumeEnergy(1)) return;
    gameState.holdRotationAccum = 0;
    const rotationDir = getEffectiveRotationDirection(dir);
    applyPlanisphereRotation(rotationDir * PLANISPHERE_CONFIG.manualStepRad);
    if (!gameState.energyExhausted) {
      gameState.input[inputKey] = true;
      setStatus(rotationDir > 0 ? "Rotating Clockwise" : "Rotating Counterclockwise");
    }
    renderFrame();
  });

  button.addEventListener("pointerup", stopHold);
  button.addEventListener("pointerleave", stopHold);
  button.addEventListener("pointercancel", stopHold);
  button.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!consumeEnergy(1)) return;
      const rotationDir = getEffectiveRotationDirection(dir);
      applyPlanisphereRotation(rotationDir * PLANISPHERE_CONFIG.manualStepRad);
      if (!gameState.energyExhausted) {
        setStatus(rotationDir > 0 ? "Rotating Clockwise" : "Rotating Counterclockwise");
      }
      renderFrame();
    }
  });
}

function bindEvents() {
  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("blur", () => {
    clearRotationInputs();
    handleCanvasPointerCancel();
  });
  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);

  if (dom.canvas) {
    dom.canvas.addEventListener("pointerdown", handleCanvasPointerDown);
    dom.canvas.addEventListener("pointermove", handleCanvasPointerMove);
    dom.canvas.addEventListener("pointerup", handleCanvasPointerUp);
    dom.canvas.addEventListener("pointercancel", handleCanvasPointerCancel);
    dom.canvas.addEventListener("pointerleave", handleCanvasPointerLeave);
    dom.canvas.addEventListener("click", handleCanvasClick);
    dom.canvas.addEventListener(
      "wheel",
      (event) => {
        if (!getSelectedNode() || event.deltaY === 0) return;
        event.preventDefault();
        cycleSelectedPigment(event.deltaY < 0 ? 1 : -1);
      },
      { passive: false }
    );
  }

  if (typeof ResizeObserver === "function" && dom.canvas) {
    resizeObserver = new ResizeObserver(() => resizeCanvas());
    resizeObserver.observe(dom.canvas);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearRotationInputs();
      handleCanvasPointerCancel();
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

  bindHoldRotateButton(dom.btnRotateCCW, "btnLeft", -1);
  bindHoldRotateButton(dom.btnRotateCW, "btnRight", 1);

  if (dom.btnTargetPrev) {
    dom.btnTargetPrev.addEventListener("click", () => cycleTargetPattern(-1));
  }
  if (dom.btnTargetNext) {
    dom.btnTargetNext.addEventListener("click", () => cycleTargetPattern(1));
  }
  if (dom.btnGuides) {
    dom.btnGuides.addEventListener("click", toggleGuides);
  }
  if (dom.btnPause) {
    dom.btnPause.addEventListener("click", togglePause);
  }
  if (dom.btnReset) {
    dom.btnReset.addEventListener("click", resetView);
  }
  if (dom.btnRechargeReset) {
    dom.btnRechargeReset.addEventListener("click", resetView);
  }
  if (dom.btnTimeoutReset) {
    dom.btnTimeoutReset.addEventListener("click", resetView);
  }
  if (dom.btnGameOverReset) {
    dom.btnGameOverReset.addEventListener("click", resetView);
  }
  if (dom.btnEnterPortal) {
    dom.btnEnterPortal.addEventListener("click", enterPortal);
  }
  if (dom.btnShiftPrev) {
    dom.btnShiftPrev.addEventListener("click", () => cycleSelectedPigment(-1));
  }
  if (dom.btnShiftNext) {
    dom.btnShiftNext.addEventListener("click", () => cycleSelectedPigment(1));
  }
  if (dom.btnClearSelection) {
    dom.btnClearSelection.addEventListener("click", () => {
      selectNode(null);
      renderFrame();
    });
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
  dom.hudTimer = document.getElementById("hudTimer");
  dom.hudTideCard = document.getElementById("hudTideCard");
  dom.hudTide = document.getElementById("hudTide");
  dom.hudScore = document.getElementById("hudScore");
  dom.hudMoves = document.getElementById("hudMoves");
  dom.hudEnergy = document.getElementById("hudEnergy");
  dom.hudEnergyCard = document.getElementById("hudEnergyCard");
  dom.energyProgress = document.getElementById("energyProgress");
  dom.energyBarFill = document.getElementById("energyBarFill");
  dom.energyOverlay = document.getElementById("energyOverlay");
  dom.btnRechargeReset = document.getElementById("btnRechargeReset");
  dom.timeoutOverlay = document.getElementById("timeoutOverlay");
  dom.btnTimeoutReset = document.getElementById("btnTimeoutReset");
  dom.gameOverOverlay = document.getElementById("gameOverOverlay");
  dom.btnGameOverReset = document.getElementById("btnGameOverReset");
  dom.portalOverlay = document.getElementById("portalOverlay");
  dom.portalOverlayMessage = document.getElementById("portalOverlayMessage");
  dom.btnEnterPortal = document.getElementById("btnEnterPortal");
  dom.hudLevel = document.getElementById("hudLevel");
  dom.hudSectorName = document.getElementById("hudSectorName");
  dom.targetCanvas = document.getElementById("targetCanvas");
  dom.targetCtx = dom.targetCanvas ? dom.targetCanvas.getContext("2d") : null;
  dom.targetEyebrow = document.getElementById("targetEyebrow");
  dom.targetName = document.getElementById("targetName");
  dom.targetMatchCount = document.getElementById("targetMatchCount");
  dom.targetMatchDetails = document.getElementById("targetMatchDetails");
  dom.confirmationFeedback = document.getElementById("confirmationFeedback");
  dom.predatorWatch = document.getElementById("predatorWatch");
  dom.predatorCountdown = document.getElementById("predatorCountdown");
  dom.predatorStrikes = document.getElementById("predatorStrikes");
  dom.targetBarFill = document.getElementById("targetBarFill");
  dom.targetLegend = document.getElementById("targetLegend");
  dom.btnTargetPrev = document.getElementById("btnTargetPrev");
  dom.btnTargetNext = document.getElementById("btnTargetNext");
  dom.accentName = document.getElementById("accentName");
  dom.sectorBadge = document.getElementById("sectorBadge");
  dom.selectionReadout = document.getElementById("selectionReadout");
  dom.selectedPigmentSwatch = document.getElementById("selectedPigmentSwatch");
  dom.selectedNodeLabel = document.getElementById("selectedNodeLabel");
  dom.btnShiftPrev = document.getElementById("btnShiftPrev");
  dom.btnShiftNext = document.getElementById("btnShiftNext");
  dom.btnClearSelection = document.getElementById("btnClearSelection");
  dom.btnRotateCCW = document.getElementById("btnRotateCCW");
  dom.btnRotateCW = document.getElementById("btnRotateCW");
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
  startPredatorWatch();
  renderFrame();
  bindEvents();
  updateScoreUI();
  updateTimerUI();
  updateTideUI();
  updateMovesUI();
  updateEnergyUI();
  updatePortalUI();
  updatePredatorUI();
  updateSelectionUI(null);
  updateRotationUI();
  setStatus("Rendering Active");
  startLoop();
}

window.addEventListener("DOMContentLoaded", init);
