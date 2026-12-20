import {
  CANVAS_W,
  CANVAS_H,
  GROUND_Y,
  CREAM_WHITE,
  OUTLINE,
} from "../theme/palette.js";
import {
  clamp,
  lerp,
  smoothstep,
  easeOutExpo,
  mulberry32,
} from "../engine/math.js";

// Deterministic raindrop pool cache by seed
const RAIN_CACHE = new Map();
function getRainPool(seed, count) {
  const key = `${seed}:${count}`;
  if (RAIN_CACHE.has(key)) return RAIN_CACHE.get(key);
  const rng = mulberry32(seed);
  const drops = [];
  for (let i = 0; i < count; i++) {
    drops.push({
      x0: rng() * (CANVAS_W + 180) - 90,
      y0: rng() * CANVAS_H,
      speed: 560 + rng() * 340,
      len: 16 + rng() * 18,
      width: 1.4 + rng() * 1.1,
      alpha: 0.42 + rng() * 0.36,
      phase: rng() * 10,
    });
  }
  RAIN_CACHE.set(key, drops);
  return drops;
}

/**
 * Screen-space organic rain effect distributed with mulberry32(seed).
 * Automatically projects world `clipY` (e.g. Math.min(waterTopY, GROUND_Y)) to screen space
 * and clips raindrops strictly above `clipY` — NEVER falls through water or underground soil!
 */
export function drawRain(ctx, cam, time, opts = {}) {
  const {
    intensity = 0.8,
    angleDeg = 14,
    clipY = GROUND_Y,
    count = 58,
    splash = true,
    seed = 77,
  } = opts;

  if (intensity <= 0.02) return;

  const zoom = cam && cam.zoom ? cam.zoom : 1;
  const camY = cam && typeof cam.y === "number" ? cam.y : CANVAS_H / 2;
  const screenClipY = clamp(
    CANVAS_H / 2 + (clipY - camY) * zoom,
    0,
    CANVAS_H
  );
  if (screenClipY <= 8) return;

  const drops = getRainPool(seed, count);
  const rad = (angleDeg * Math.PI) / 180;
  const tanA = Math.tan(rad);
  const activeCount = Math.max(8, Math.round(drops.length * clamp(intensity, 0, 1)));

  ctx.save();
  // STRICT CLIP: rain stops cleanly at the water surface / ground line!
  ctx.beginPath();
  ctx.rect(0, 0, CANVAS_W, screenClipY);
  ctx.clip();

  ctx.lineCap = "round";
  const spanW = CANVAS_W + 200;
  const spanH = screenClipY + 90;

  for (let i = 0; i < activeCount; i++) {
    const d = drops[i];
    const dy = (d.y0 + time * d.speed) % spanH;
    const rawX = (d.x0 - time * d.speed * tanA * 0.45) % spanW;
    const dx = (rawX < 0 ? rawX + spanW : rawX) - 100;
    const tailX = dx - Math.sin(rad) * d.len;
    const tailY = dy + Math.cos(rad) * d.len;

    ctx.strokeStyle = `rgba(225, 242, 255, ${(d.alpha * clamp(intensity, 0, 1)).toFixed(3)})`;
    ctx.lineWidth = d.width;
    ctx.beginPath();
    ctx.moveTo(dx, dy);
    ctx.lineTo(tailX, tailY);
    ctx.stroke();
  }
  ctx.restore();

  // Tiny crisp surface impact splashes & ripples right along screenClipY!
  if (splash && screenClipY < CANVAS_H - 10) {
    ctx.save();
    const splashCount = Math.max(5, Math.round(11 * clamp(intensity, 0, 1)));
    for (let s = 0; s < splashCount; s++) {
      const cycle = (time * 2.6 + s * 0.37) % 1;
      const sx = ((s * 97 + Math.floor(time * 2.6 + s * 0.37) * 53) % (CANVAS_W - 60)) + 30;
      const a = (1 - cycle) * 0.65 * clamp(intensity, 0, 1);
      ctx.strokeStyle = `rgba(232, 246, 255, ${a.toFixed(3)})`;
      ctx.lineWidth = 1.6;
      // Expanding ellipse ripple
      ctx.beginPath();
      ctx.ellipse(sx, screenClipY, 3 + cycle * 11, 1.5 + cycle * 3.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Tiny vertical bounce crown
      if (cycle < 0.45) {
        const bh = Math.sin((cycle / 0.45) * Math.PI) * 8;
        ctx.beginPath();
        ctx.moveTo(sx - 3, screenClipY);
        ctx.lineTo(sx - 6, screenClipY - bh);
        ctx.moveTo(sx + 3, screenClipY);
        ctx.lineTo(sx + 6, screenClipY - bh);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

/**
 * Brief realistic storm lightning flash (0.14s-0.18s) using easeOutExpo decay.
 */
export function drawStormFlash(ctx, time, triggerTimes = [], maxAlpha = 0.28) {
  let alpha = 0;
  for (const t0 of triggerTimes) {
    const dt = time - t0;
    if (dt >= 0 && dt <= 0.18) {
      const u = dt / 0.18;
      // Sharp spike then fast exponential decay
      const a = (1 - easeOutExpo(u)) * maxAlpha;
      if (a > alpha) alpha = a;
    }
  }
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.fillStyle = `rgba(244, 250, 255, ${alpha.toFixed(3)})`;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.restore();
}

/**
 * Dynamic world-space water surface with authentic alluvial flood / rushing rapids currents!
 * mode: "calm" | "flood" | "rapids"
 */
export function drawDynamicWaterSurface(
  ctx,
  startX,
  endX,
  surfaceY,
  bottomY,
  time,
  opts = {}
) {
  const {
    mode = "flood",
    waveAmp = 7,
    flowSpeed = 120,
    foam = true,
  } = opts;

  if (surfaceY >= bottomY - 2) return;

  const isFlood = mode === "flood";
  const isRapids = mode === "rapids";

  ctx.save();

  // Authentic water body gradient (silty alluvial green-brown for flood/rapids, turquoise for calm)
  const grad = ctx.createLinearGradient(0, surfaceY, 0, bottomY);
  if (isFlood) {
    grad.addColorStop(0, "rgba(116, 132, 98, 0.78)");
    grad.addColorStop(0.55, "rgba(92, 108, 78, 0.84)");
    grad.addColorStop(1, "rgba(68, 80, 58, 0.90)");
  } else if (isRapids) {
    grad.addColorStop(0, "rgba(94, 148, 142, 0.76)");
    grad.addColorStop(0.55, "rgba(66, 114, 112, 0.82)");
    grad.addColorStop(1, "rgba(48, 86, 88, 0.88)");
  } else {
    grad.addColorStop(0, "rgba(66, 194, 218, 0.58)");
    grad.addColorStop(1, "rgba(28, 132, 166, 0.72)");
  }

  const waveYAt = (wx) => {
    const primary = Math.sin(wx * 0.026 - time * (isRapids ? 6.2 : isFlood ? 4.8 : 3.2)) * waveAmp;
    const secondary =
      Math.cos(wx * 0.062 - time * (isRapids ? 8.8 : 6.0)) * (waveAmp * 0.38);
    return surfaceY + primary + secondary;
  };

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(startX, bottomY + 2);
  ctx.lineTo(startX, waveYAt(startX));
  for (let wx = startX + 20; wx <= endX; wx += 20) {
    ctx.lineTo(wx, waveYAt(wx));
  }
  ctx.lineTo(endX, waveYAt(endX));
  ctx.lineTo(endX, bottomY + 2);
  ctx.closePath();
  ctx.fill();

  // Continuous fast horizontal current streaks inside floodwater/rapids (visualizes directional force!)
  if (isFlood || isRapids) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(startX, surfaceY - waveAmp - 6, endX - startX, bottomY - surfaceY + waveAmp + 8);
    ctx.clip();

    const span = endX - startX;
    const streakCount = isRapids ? 22 : 16;
    ctx.lineCap = "round";
    for (let i = 0; i < streakCount; i++) {
      const depthFrac = 0.08 + ((i * 0.17) % 0.84);
      const sy = lerp(surfaceY + 12, bottomY - 12, depthFrac);
      const len = 34 + (i % 4) * 24;
      const spd = flowSpeed * (0.75 + (i % 3) * 0.25);
      const sx = startX + ((i * 113 + time * spd) % span);
      const a = isRapids ? 0.36 : 0.28;
      ctx.strokeStyle =
        i % 3 === 0
          ? `rgba(244, 250, 240, ${a})`
          : `rgba(196, 178, 134, ${a * 0.85})`;
      ctx.lineWidth = i % 2 === 0 ? 3.2 : 2.2;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + len * 0.5, sy - 3, sx + len, sy);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Rolling whitecap foam crest along the surface
  if (foam) {
    ctx.strokeStyle = isFlood
      ? "rgba(242, 236, 214, 0.88)"
      : "rgba(242, 252, 255, 0.92)";
    ctx.lineWidth = isRapids ? 5.2 : 4.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let wx = startX; wx <= endX; wx += 18) {
      const wy = waveYAt(wx);
      if (wx === startX) ctx.moveTo(wx, wy);
      else ctx.lineTo(wx, wy);
    }
    ctx.stroke();

    // Extra rolling crest curls for flood & rapids
    if (isFlood || isRapids) {
      ctx.fillStyle = isFlood
        ? "rgba(244, 240, 222, 0.72)"
        : "rgba(244, 252, 255, 0.82)";
      const curlSpan = endX - startX;
      for (let c = 0; c < 8; c++) {
        const cx = startX + ((c * 175 + time * flowSpeed * 0.85) % curlSpan);
        const cy = waveYAt(cx) - 1;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 12 + (c % 3) * 5, 4.2, -0.15, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  ctx.restore();
}

/**
 * Parabolic water/foam splash cluster (wave impact, falling object, steel pole slam!)
 */
export function drawWaterSplash(ctx, x, y, progress, opts = {}) {
  const { dir = 1, scale = 1, color = "#E6F7FF" } = opts;
  const p = clamp(progress, 0, 1);
  if (p <= 0.01 || p >= 0.99) return;
  const alpha = 1 - smoothstep(0.55, 1, p);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(scale * dir, scale);

  const droplets = [
    { vx: 22, vy: -58, r: 7.5 },
    { vx: 44, vy: -74, r: 6.2 },
    { vx: 68, vy: -46, r: 5.5 },
    { vx: -14, vy: -52, r: 6.0 },
    { vx: 34, vy: -34, r: 8.5 },
    { vx: 82, vy: -26, r: 4.5 },
  ];
  ctx.fillStyle = color;
  for (const d of droplets) {
    const dx = d.vx * p;
    const dy = d.vy * p + 96 * p * p;
    ctx.beginPath();
    ctx.arc(dx, dy, d.r * (1 - p * 0.35), 0, Math.PI * 2);
    ctx.fill();
  }

  // Base foam arc right at impact point
  ctx.fillStyle = CREAM_WHITE;
  ctx.beginPath();
  ctx.ellipse(18 * p, -4 * (1 - p), 14 + p * 22, 8 * (1 - p * 0.5), 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Dramatic jagged multi-peak Karst Limestone Mountains (Tân Hóa / Ninh Bình / Phong Nha style)
 * Faceted sunlit/shaded stone slopes + lush cliff foliage tufts, ZERO dark outlines!
 */
export function drawLimestoneMountains(ctx, theme, cam, opts = {}) {
  const { seed = 13, peaks = 6, baseY = GROUND_Y + 12 } = opts;
  const rng = mulberry32(seed * 91);

  ctx.save();

  // Back tall jagged karst range (atmospheric teal-green, faceted light/shade)
  const backStart = -180;
  const backStep = 330;
  for (let i = 0; i < peaks + 1; i++) {
    const px = backStart + i * backStep + (rng() - 0.5) * 65 - (cam.x || 0) * 0.04;
    const w = 260 + rng() * 140;
    const h = 420 + rng() * 210;
    const ridgeShift = (rng() - 0.5) * 44;

    // Left sunlit karst face
    ctx.fillStyle = "#6FB387";
    ctx.beginPath();
    ctx.moveTo(px - w * 0.56, baseY);
    ctx.lineTo(px - w * 0.36, baseY - h * 0.62);
    ctx.lineTo(px - w * 0.14, baseY - h * 0.90);
    ctx.lineTo(px + ridgeShift, baseY - h);
    ctx.lineTo(px + ridgeShift * 0.4, baseY);
    ctx.closePath();
    ctx.fill();

    // Right shaded limestone cliff face (angular rock facets!)
    ctx.fillStyle = "#54966D";
    ctx.beginPath();
    ctx.moveTo(px + ridgeShift, baseY - h);
    ctx.lineTo(px + w * 0.22, baseY - h * 0.82);
    ctx.lineTo(px + w * 0.38, baseY - h * 0.48);
    ctx.lineTo(px + w * 0.56, baseY);
    ctx.lineTo(px + ridgeShift * 0.4, baseY);
    ctx.closePath();
    ctx.fill();

    // Subtle pale limestone rock strata striations
    ctx.fillStyle = "rgba(218, 232, 220, 0.18)";
    ctx.beginPath();
    ctx.moveTo(px - w * 0.16, baseY - h * 0.72);
    ctx.lineTo(px + ridgeShift - 4, baseY - h * 0.92);
    ctx.lineTo(px + ridgeShift - 14, baseY - h * 0.55);
    ctx.closePath();
    ctx.fill();
  }

  // Closer steep karst towers cradling the valley
  const midStart = -60;
  const midStep = 340;
  for (let i = 0; i < peaks; i++) {
    const px = midStart + i * midStep + (rng() - 0.5) * 55;
    const w = 220 + rng() * 120;
    const h = 290 + rng() * 175;
    const tip = (rng() - 0.5) * 32;

    // Sunlit emerald slope
    ctx.fillStyle = "#5AA172";
    ctx.beginPath();
    ctx.moveTo(px - w * 0.52, baseY);
    ctx.lineTo(px - w * 0.34, baseY - h * 0.58);
    ctx.lineTo(px - w * 0.12, baseY - h * 0.88);
    ctx.lineTo(px + tip, baseY - h);
    ctx.lineTo(px + tip * 0.3, baseY);
    ctx.closePath();
    ctx.fill();

    // Deep shaded limestone rock wall
    ctx.fillStyle = "#43835B";
    ctx.beginPath();
    ctx.moveTo(px + tip, baseY - h);
    ctx.lineTo(px + w * 0.18, baseY - h * 0.84);
    ctx.lineTo(px + w * 0.34, baseY - h * 0.46);
    ctx.lineTo(px + w * 0.52, baseY);
    ctx.lineTo(px + tip * 0.3, baseY);
    ctx.closePath();
    ctx.fill();

    // Soft clustered canopy tufts clinging to karst ledges
    ctx.fillStyle = "rgba(38, 86, 54, 0.24)";
    for (let c = 0; c < 3; c++) {
      const cx = px + (c - 1) * (w * 0.16);
      const cy = baseY - h * (0.36 + (c % 2) * 0.18);
      ctx.beginPath();
      ctx.arc(cx, cy, 20 + rng() * 12, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * Vintage Sepia Flashback Overlay (screen-space):
 * - Warm sepia film wash + soft dark corner vignette + 3 flickering vertical film scratches & dust specks!
 */
export function applySepiaFlashback(ctx, time, intensity = 1) {
  const a = clamp(intensity, 0, 1);
  if (a <= 0.01) return;

  ctx.save();
  ctx.fillStyle = `rgba(146, 98, 42, ${(0.34 * a).toFixed(3)})`;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const grad = ctx.createRadialGradient(
    CANVAS_W * 0.5,
    CANVAS_H * 0.48,
    CANVAS_W * 0.28,
    CANVAS_W * 0.5,
    CANVAS_H * 0.5,
    CANVAS_H * 0.66
  );
  grad.addColorStop(0, "rgba(70, 42, 16, 0)");
  grad.addColorStop(1, `rgba(48, 28, 10, ${(0.52 * a).toFixed(3)})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const tick = Math.floor(time * 12);
  const rng = mulberry32(tick * 97 + 1954);
  ctx.strokeStyle = `rgba(255, 240, 200, ${(0.24 * a).toFixed(3)})`;
  for (let i = 0; i < 3; i++) {
    const sx = 45 + rng() * (CANVAS_W - 90);
    ctx.lineWidth = 1.0 + rng() * 1.1;
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx + (rng() - 0.5) * 6, CANVAS_H);
    ctx.stroke();
  }
  ctx.fillStyle = `rgba(60, 36, 16, ${(0.28 * a).toFixed(3)})`;
  for (let d = 0; d < 14; d++) {
    ctx.beginPath();
    ctx.arc(rng() * CANVAS_W, rng() * CANVAS_H, 1.2 + rng() * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
