"use strict";

/**
 * Chameleon Plainsphere — Phase 1: Project Initialization
 * Sets up the canvas, crisp DPR scaling, responsive viewport handling,
 * and the core requestAnimationFrame game loop.
 */

const CONFIG = {
  maxDeltaTime: 0.05, // seconds; clamps lag spikes
  gridSpacing: 48,
  colors: {
    skyTop: "#0e1a24",
    skyBottom: "#0a1219",
    horizonGlow: "rgba(77, 224, 166, 0.14)",
    gridLine: "rgba(148, 197, 178, 0.06)",
    sphereEdge: "rgba(77, 224, 166, 0.35)",
    sphereInner: "rgba(56, 189, 248, 0.12)",
    title: "#e8f3ee",
    subtitle: "#8aa399",
  },
};

const gameState = {
  width: 0,
  height: 0,
  dpr: 1,
  time: 0,
  lastTimestamp: 0,
  running: false,
  rafId: null,
};

const dom = {
  canvas: null,
  ctx: null,
  statusPill: null,
  viewportReadout: null,
};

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

  if (dom.viewportReadout) {
    dom.viewportReadout.textContent = `${width} × ${height}`;
  }
}

function update(dt) {
  gameState.time += dt;
}

function drawBackground(ctx, width, height) {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, CONFIG.colors.skyTop);
  sky.addColorStop(1, CONFIG.colors.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    10,
    width * 0.5,
    height * 0.5,
    Math.min(width, height) * 0.55
  );
  glow.addColorStop(0, CONFIG.colors.horizonGlow);
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);
}

function drawGrid(ctx, width, height) {
  const step = CONFIG.gridSpacing;
  ctx.strokeStyle = CONFIG.colors.gridLine;
  ctx.lineWidth = 1;
  ctx.beginPath();

  for (let x = (width * 0.5) % step; x < width; x += step) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let y = (height * 0.5) % step; y < height; y += step) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }

  ctx.stroke();
}

function drawPlainsphereEmblem(ctx, width, height, time) {
  const cx = width * 0.5;
  const cy = height * 0.5;
  const baseRadius = Math.max(48, Math.min(width, height) * 0.16);
  const pulse = Math.sin(time * 1.8) * 4;
  const radius = baseRadius + pulse;

  // Ambient sphere fill
  const fill = ctx.createRadialGradient(
    cx - radius * 0.28,
    cy - radius * 0.28,
    radius * 0.1,
    cx,
    cy,
    radius
  );
  fill.addColorStop(0, "rgba(77, 224, 166, 0.22)");
  fill.addColorStop(0.65, CONFIG.colors.sphereInner);
  fill.addColorStop(1, "rgba(10, 18, 25, 0.1)");

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();

  // Outer ring
  ctx.strokeStyle = CONFIG.colors.sphereEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Subtle rotating meridian arc
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(time * 0.25);
  ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.ellipse(0, 0, radius, radius * 0.36, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Centered label
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = CONFIG.colors.title;
  ctx.font = `600 ${Math.max(16, Math.round(baseRadius * 0.24))}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillText("CHAMELEON PLAINSPHERE", cx, cy - 8);

  ctx.fillStyle = CONFIG.colors.subtitle;
  ctx.font = `400 ${Math.max(11, Math.round(baseRadius * 0.13))}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillText("Game canvas initialized", cx, cy + 18);
}

function render() {
  const { ctx } = dom;
  const { width, height, time } = gameState;
  if (!ctx || width <= 0 || height <= 0) return;

  drawBackground(ctx, width, height);
  drawGrid(ctx, width, height);
  drawPlainsphereEmblem(ctx, width, height, time);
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

function init() {
  dom.canvas = document.getElementById("gameCanvas");
  dom.statusPill = document.getElementById("statusPill");
  dom.viewportReadout = document.getElementById("viewportReadout");

  if (!dom.canvas) {
    console.error("Failed to locate #gameCanvas element.");
    return;
  }

  dom.ctx = dom.canvas.getContext("2d");
  if (!dom.ctx) {
    console.error("2D rendering context is unavailable.");
    if (dom.statusPill) {
      dom.statusPill.textContent = "Canvas Error";
    }
    return;
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  gameState.running = true;
  gameState.rafId = window.requestAnimationFrame(gameLoop);
}

window.addEventListener("DOMContentLoaded", init);
