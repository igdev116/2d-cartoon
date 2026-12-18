import {
  CANVAS_W,
  CANVAS_H,
  GROUND_Y,
  OUTLINE,
  STROKE_W,
} from "../../../src/theme/palette.js";
import {
  clamp,
  lerp,
  easeOutBack,
  easeOutQuart,
  dampedSettle,
  mulberry32,
} from "../../../src/engine/math.js";

// Orchard spatial constants (shared with director.js)
export const DITCH_1 = { x0: 820, x1: 1130, waterY: 785, bedY: 900 };
export const DITCH_2 = { x0: 1760, x1: 2010, waterY: 785, bedY: 900 };

// Pre-seeded deterministic soil blotches & pebbles for cutaway cross-section
const SOIL_BLOTCHES = (() => {
  const rng = mulberry32(202602);
  const arr = [];
  for (let i = 0; i < 160; i++) {
    arr.push({
      x: -900 + rng() * 4400,
      y: GROUND_Y + 48 + rng() * 880,
      rx: 18 + rng() * 46,
      ry: 8 + rng() * 18,
      dark: rng() > 0.42,
    });
  }
  return arr;
})();

const SOIL_PEBBLES = (() => {
  const rng = mulberry32(202699);
  const arr = [];
  for (let i = 0; i < 95; i++) {
    arr.push({
      x: -800 + rng() * 4200,
      y: GROUND_Y + 60 + rng() * 780,
      rx: 5 + rng() * 9,
      ry: 3.5 + rng() * 5.5,
      rot: (rng() - 0.5) * 0.9,
      light: rng() > 0.45,
    });
  }
  return arr;
})();

const GRASS_TUFTS = (() => {
  const rng = mulberry32(7731);
  const beds = [
    [-600, DITCH_1.x0 - 16],
    [DITCH_1.x1 + 16, DITCH_2.x0 - 16],
    [DITCH_2.x1 + 16, 3200],
  ];
  const arr = [];
  for (const [a, b] of beds) {
    for (let x = a; x < b; x += 48 + rng() * 36) {
      arr.push({ x, h: 9 + rng() * 8, lean: (rng() - 0.5) * 5, phase: rng() * 6.28 });
    }
  }
  return arr;
})();

function drawDitchWaterBody(ctx, ditch, theme, time) {
  const { x0, x1, waterY, bedY } = ditch;
  const grad = ctx.createLinearGradient(0, waterY, 0, bedY);
  grad.addColorStop(0, theme.waterPond);
  grad.addColorStop(1, theme.waterPondDeep);

  ctx.save();
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x0 - 4, waterY);
  for (let x = x0; x <= x1; x += 22) {
    const wy = waterY + Math.sin(x * 0.065 + time * 3.2) * 2.2;
    ctx.lineTo(x, wy);
  }
  ctx.lineTo(x1 + 4, waterY);
  ctx.lineTo(x1 - 24, bedY + 4);
  ctx.lineTo(x0 + 24, bedY + 4);
  ctx.closePath();
  ctx.fill();

  // Gentle water highlight bands
  ctx.strokeStyle = "rgba(255,255,255,0.42)";
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const wy = waterY + 18 + i * 24;
    const rx = x0 + 38 + ((i * 57 + time * 14) % (x1 - x0 - 110));
    const rw = 28 + (i % 2) * 16;
    ctx.beginPath();
    ctx.moveTo(rx, wy);
    ctx.lineTo(rx + rw, wy);
    ctx.stroke();
  }

  // Floating water-hyacinth pads near edges
  for (const side of [0.16, 0.84]) {
    const px = lerp(x0 + 18, x1 - 18, side) + Math.sin(time * 1.4 + side * 9) * 3;
    const py = waterY + Math.sin(time * 2.4 + side * 7) * 1.5;
    ctx.fillStyle = "#6BBF4E";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(px - 8, py - 2, 11, 5.5, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(px + 7, py - 3, 10, 5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Little lavender water-hyacinth blossom
    ctx.fillStyle = "#C39BF5";
    ctx.beginPath();
    ctx.arc(px, py - 8, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Layer 2: Distant bamboo fence, ditch back-bank walls, and water bodies.
 */
export function drawOrchardBack(ctx, theme, time) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Subtle background bamboo orchard fence on left & center beds
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  const fenceSpans = [
    [-250, 790],
    [1160, 1730],
    [2040, 2750],
  ];
  for (const [fx0, fx1] of fenceSpans) {
    // Horizontal rails
    ctx.fillStyle = theme.wood;
    ctx.fillRect(fx0, GROUND_Y - 56, fx1 - fx0, 7);
    ctx.strokeRect(fx0, GROUND_Y - 56, fx1 - fx0, 7);
    ctx.fillRect(fx0, GROUND_Y - 30, fx1 - fx0, 7);
    ctx.strokeRect(fx0, GROUND_Y - 30, fx1 - fx0, 7);
    // Vertical posts
    for (let px = fx0 + 18; px < fx1; px += 72) {
      ctx.fillStyle = theme.woodDark;
      ctx.beginPath();
      ctx.roundRect(px - 5, GROUND_Y - 72, 10, 74, 3);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Far-side mud bank behind both ditches
  for (const ditch of [DITCH_1, DITCH_2]) {
    ctx.fillStyle = theme.soilWall;
    ctx.beginPath();
    ctx.moveTo(ditch.x0 - 8, GROUND_Y);
    ctx.lineTo(ditch.x1 + 8, GROUND_Y);
    ctx.lineTo(ditch.x1 - 18, ditch.bedY + 8);
    ctx.lineTo(ditch.x0 + 18, ditch.bedY + 8);
    ctx.closePath();
    ctx.fill();

    drawDitchWaterBody(ctx, ditch, theme, time);
  }
  ctx.restore();
}

/**
 * Layer 6: Foreground cutaway soil wall, grass strip overhangs, water surface line,
 * and dynamic water splash plumes (drawn AFTER Ông so he is genuinely submerged in Ditch #2).
 */
export function drawOrchardFrontCutaway(ctx, theme, time, splash = null) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Front water shimmer rim & splash when Ông is in Ditch #2
  for (const ditch of [DITCH_1, DITCH_2]) {
    const { x0, x1, waterY, bedY } = ditch;
    // Translucent front water wash over submerged feet/body
    ctx.fillStyle = "rgba(62, 196, 223, 0.45)";
    ctx.beginPath();
    ctx.moveTo(x0, waterY);
    for (let x = x0; x <= x1; x += 22) {
      ctx.lineTo(x, waterY + Math.sin(x * 0.065 + time * 3.2) * 2.2);
    }
    ctx.lineTo(x1, waterY);
    ctx.lineTo(x1 - 22, bedY + 2);
    ctx.lineTo(x0 + 22, bedY + 2);
    ctx.closePath();
    ctx.fill();

    // Soft bright-aqua surface sheen & tonal waterline (no harsh black bar across liquid!)
    ctx.strokeStyle = theme.waterSheen || "#DCF9FF";
    ctx.lineWidth = 3.0;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.moveTo(x0 + 4, waterY + 2);
    for (let x = x0 + 14; x <= x1 - 4; x += 20) {
      ctx.lineTo(x, waterY + 2 + Math.sin(x * 0.065 + time * 3.2) * 2.2);
    }
    ctx.stroke();

    ctx.strokeStyle = theme.waterPondDeep;
    ctx.lineWidth = 2.0;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.moveTo(x0 + 2, waterY);
    for (let x = x0 + 12; x <= x1 - 2; x += 20) {
      ctx.lineTo(x, waterY + Math.sin(x * 0.065 + time * 3.2) * 2.2);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Delicate translucent water ripple rings around Ông's waist (alpha 0.65, NO black outline — zero swim-ring feel!)
    if (ditch === DITCH_2 && splash && splash.bobRing) {
      const p1 = (time * 1.15) % 1;
      const p2 = (time * 1.15 + 0.5) % 1;
      ctx.save();
      ctx.fillStyle = "rgba(225, 248, 255, 0.24)";
      ctx.beginPath();
      ctx.ellipse(splash.x, waterY + 2, 26 + Math.sin(time * 4.2) * 2.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();

      for (const [rp, baseW] of [[p1, 2.0], [p2, 1.6]]) {
        const rx = lerp(24, 52, rp);
        const ry = lerp(3.8, 7.2, rp);
        const alpha = 0.65 * (1 - rp) * Math.min(1, rp * 5);
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.lineWidth = baseW;
        ctx.beginPath();
        ctx.ellipse(splash.x, waterY + 2.5, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Dynamic splash plume & droplets for Ông crashing into Ditch #2!
  if (splash && splash.impactT > 0 && splash.impactT < 1.25) {
    const p = splash.impactT;
    const sx = splash.x;
    const sy = DITCH_2.waterY;
    const rise = p < 0.35 ? easeOutQuart(p / 0.35) : clamp(1 - (p - 0.35) / 0.75, 0, 1);
    if (rise > 0.02) {
      ctx.fillStyle = "#EBF9FF";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = STROKE_W;
      // Central twin splash crown plumes split cleanly left & right so Ông's face stays unobstructed!
      for (const side of [-1, 1]) {
        const h = 112 * rise;
        const w = 62 * (0.45 + 0.55 * rise);
        ctx.beginPath();
        ctx.moveTo(sx + side * 24, sy + 2);
        ctx.quadraticCurveTo(sx + side * (24 + w * 0.55), sy - h * 0.7, sx + side * (24 + w), sy - h);
        ctx.quadraticCurveTo(sx + side * (24 + w * 1.25), sy - h * 0.42, sx + side * (24 + w * 0.85), sy + 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Foam base puffs flanking Ông right on the water surface
      for (const ox of [-48, -28, 28, 48]) {
        const r = (13 + (Math.abs(ox) < 35 ? 5 : 0)) * Math.min(1, rise * 1.35);
        ctx.beginPath();
        ctx.arc(sx + ox, sy - 3, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Airborne ballistic water droplets (gravity arc!)
      const dropDefs = [
        [-78, -230], [-45, -280], [-18, -245],
        [22, -265], [52, -295], [84, -225],
      ];
      const g = 620;
      for (const [vx, vy] of dropDefs) {
        const dx = sx + vx * p;
        const dy = sy + vy * p + 0.5 * g * p * p;
        if (dy < sy + 4) {
          ctx.fillStyle = "#C6EEFF";
          ctx.beginPath();
          ctx.ellipse(dx, dy, 6.5, 9, Math.atan2(vy + g * p, vx) + Math.PI / 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    }
  }

  // Deep continuous 3-layer cutaway soil mass (darkens cleanly into subtitle zone -> ZERO sky leak!)
  const deepBottom = CANVAS_H + 1150;
  const soilGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 420);
  soilGrad.addColorStop(0, theme.soilMid);
  soilGrad.addColorStop(0.55, theme.soilMid);
  soilGrad.addColorStop(1, theme.soilDeep || theme.soilTop);
  ctx.fillStyle = soilGrad;
  ctx.beginPath();
  ctx.moveTo(-1200, GROUND_Y);
  ctx.lineTo(DITCH_1.x0, GROUND_Y);
  ctx.lineTo(DITCH_1.x0 + 26, DITCH_1.bedY);
  ctx.lineTo(DITCH_1.x1 - 26, DITCH_1.bedY);
  ctx.lineTo(DITCH_1.x1, GROUND_Y);
  ctx.lineTo(DITCH_2.x0, GROUND_Y);
  ctx.lineTo(DITCH_2.x0 + 26, DITCH_2.bedY);
  ctx.lineTo(DITCH_2.x1 - 26, DITCH_2.bedY);
  ctx.lineTo(DITCH_2.x1, GROUND_Y);
  ctx.lineTo(3800, GROUND_Y);
  ctx.lineTo(3800, deepBottom);
  ctx.lineTo(-1200, deepBottom);
  ctx.closePath();
  ctx.fill();

  // Clip organic soil texture & pebbles strictly inside soil cross-section (NO black outlines on pebbles!)
  ctx.save();
  ctx.clip();
  // Rich darker topsoil band under raised beds
  ctx.fillStyle = theme.soilTop;
  ctx.fillRect(-1200, GROUND_Y, 5000, 28);

  for (const b of SOIL_BLOTCHES) {
    ctx.fillStyle = b.dark ? theme.soilBlotchDark : theme.soilBlotchLight;
    ctx.globalAlpha = 0.62;
    ctx.beginPath();
    ctx.ellipse(b.x, b.y, b.rx, b.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const p of SOIL_PEBBLES) {
    ctx.fillStyle = p.light ? theme.pebbleLight : theme.pebbleDark;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.rx, p.ry, p.rot, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Bold outline tracing the raised beds & ditch bed slopes
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(-1200, GROUND_Y);
  ctx.lineTo(DITCH_1.x0, GROUND_Y);
  ctx.lineTo(DITCH_1.x0 + 26, DITCH_1.bedY);
  ctx.lineTo(DITCH_1.x1 - 26, DITCH_1.bedY);
  ctx.lineTo(DITCH_1.x1, GROUND_Y);
  ctx.lineTo(DITCH_2.x0, GROUND_Y);
  ctx.lineTo(DITCH_2.x0 + 26, DITCH_2.bedY);
  ctx.lineTo(DITCH_2.x1 - 26, DITCH_2.bedY);
  ctx.lineTo(DITCH_2.x1, GROUND_Y);
  ctx.lineTo(3800, GROUND_Y);
  ctx.stroke();

  // Lush rounded green grass caps along the 3 raised beds
  const grassBeds = [
    [-1200, DITCH_1.x0 + 4],
    [DITCH_1.x1 - 4, DITCH_2.x0 + 4],
    [DITCH_2.x1 - 4, 3800],
  ];
  for (const [gx0, gx1] of grassBeds) {
    ctx.fillStyle = theme.grass;
    ctx.beginPath();
    ctx.roundRect(gx0, GROUND_Y - 12, gx1 - gx0, 24, 10);
    ctx.fill();
    ctx.stroke();

    // Darker underside trim
    ctx.fillStyle = theme.grassDark;
    ctx.fillRect(gx0 + 6, GROUND_Y + 4, gx1 - gx0 - 12, 6);
  }

  // Living swaying grass tufts
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  for (const g of GRASS_TUFTS) {
    const sway = Math.sin(time * 2.2 + g.phase) * 2.6;
    ctx.beginPath();
    ctx.moveTo(g.x, GROUND_Y - 11);
    ctx.quadraticCurveTo(g.x + g.lean + sway, GROUND_Y - 11 - g.h * 0.6, g.x + g.lean * 1.4 + sway, GROUND_Y - 11 - g.h);
    ctx.moveTo(g.x + 4, GROUND_Y - 11);
    ctx.quadraticCurveTo(g.x + 6 + sway, GROUND_Y - 11 - g.h * 0.5, g.x + 9 + sway, GROUND_Y - 11 - g.h * 0.85);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draw an almond citrus leaf.
 */
function drawCitrusLeaf(ctx, x, y, len, angle, fill = "#67B84F") {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = fill;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -len * 0.42, len, 0);
  ctx.quadraticCurveTo(len * 0.45, len * 0.42, 0, 0);
  ctx.fill();
  ctx.stroke();
  // Midrib vein
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(len * 0.78, 0);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw a glossy plump Mekong orange with calyx star & shine crescent.
 */
export function drawOrangeFruit(ctx, x, y, r, time = 0, opts = {}) {
  const { sparkle = false, highlightScale = 1 } = opts;
  ctx.save();
  ctx.translate(x, y);

  // Subtle glow aura when highlighting shiny fruit
  if (sparkle) {
    const glowR = r * (1.45 + Math.sin(time * 6) * 0.12);
    const g = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, glowR);
    g.addColorStop(0, "rgba(255, 224, 102, 0.55)");
    g.addColorStop(1, "rgba(255, 224, 102, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, glowR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stem & tiny leaf
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -r + 1);
  ctx.lineTo(0, -r - 6);
  ctx.stroke();

  // Main plump fruit gradient
  const fg = ctx.createRadialGradient(-r * 0.28, -r * 0.28, r * 0.12, 0, 0, r * 1.05);
  fg.addColorStop(0, "#FFB833");
  fg.addColorStop(0.55, "#FF8A14");
  fg.addColorStop(1, "#D9620B");
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glossy specular crescent
  ctx.fillStyle = "rgba(255, 248, 214, 0.82)";
  ctx.beginPath();
  ctx.ellipse(-r * 0.34, -r * 0.32, r * 0.26 * highlightScale, r * 0.14 * highlightScale, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-r * 0.14, -r * 0.52, r * 0.08 * highlightScale, 0, Math.PI * 2);
  ctx.fill();

  // Tiny green calyx star at top
  ctx.fillStyle = "#52A842";
  ctx.beginPath();
  ctx.ellipse(0, -r + 2, r * 0.24, r * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 4-point twinkling sparkles
  if (sparkle) {
    const spots = [
      [-r * 0.85, -r * 0.65, 0],
      [r * 0.9, -r * 0.45, 2.1],
      [r * 0.72, r * 0.62, 4.2],
    ];
    for (const [sx, sy, ph] of spots) {
      const s = 0.55 + 0.45 * Math.sin(time * 7 + ph);
      const sr = r * 0.32 * s;
      ctx.fillStyle = "#FFF7B8";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx, sy - sr);
      ctx.quadraticCurveTo(sx + sr * 0.2, sy - sr * 0.2, sx + sr, sy);
      ctx.quadraticCurveTo(sx + sr * 0.2, sy + sr * 0.2, sx, sy + sr);
      ctx.quadraticCurveTo(sx - sr * 0.2, sy + sr * 0.2, sx - sr, sy);
      ctx.quadraticCurveTo(sx - sr * 0.2, sy - sr * 0.2, sx, sy - sr);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Draw an iconic Oecophylla woven-leaf ant nest (folded green leaves stitched with white silk).
 */
export function drawAntNest(ctx, x, y, scale = 1, time = 0, opts = {}) {
  const { variant = "home", alert = false, tag = "" } = opts;
  const sway = Math.sin(time * 2.3 + x * 0.02) * 0.04;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  ctx.scale(scale, scale);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const cLight = variant === "foreign" ? "#D67A45" : "#8BD165";
  const cMid = variant === "foreign" ? "#B54A28" : "#5AA84F";
  const cDark = variant === "foreign" ? "#8A2E19" : "#3F823D";

  // Hanging twig stem
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.lineTo(0, -28);
  ctx.stroke();

  // Woven leaf bundle silhouette
  ctx.fillStyle = cMid;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.bezierCurveTo(30, -28, 38, 8, 22, 28);
  ctx.bezierCurveTo(8, 42, -10, 42, -22, 28);
  ctx.bezierCurveTo(-38, 8, -30, -28, 0, -30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Overlapping folded leaf lobes
  ctx.fillStyle = cLight;
  ctx.beginPath();
  ctx.moveTo(-4, -27);
  ctx.bezierCurveTo(18, -16, 26, 8, 8, 24);
  ctx.bezierCurveTo(-8, 18, -14, -6, -4, -27);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = cDark;
  ctx.beginPath();
  ctx.moveTo(-24, -6);
  ctx.bezierCurveTo(-10, -2, -2, 14, -12, 29);
  ctx.bezierCurveTo(-28, 20, -32, 4, -24, -6);
  ctx.fill();
  ctx.stroke();

  // Fine pale-cream woven silk stitches joining leaves!
  ctx.strokeStyle = "#F7F3DF";
  ctx.lineWidth = 2.0;
  for (let i = 0; i < 4; i++) {
    const sy = -12 + i * 10;
    ctx.beginPath();
    ctx.moveTo(-10 + i * 1.2, sy);
    ctx.lineTo(1 + i * 0.8, sy + 2);
    ctx.stroke();
  }

  // Dark entrance hole at bottom-right
  ctx.fillStyle = "#2A241E";
  ctx.beginPath();
  ctx.ellipse(12, 16, 6, 4.5, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Optional crimson wooden tag ("Ổ LẠ") on foreign nest
  if (tag) {
    ctx.fillStyle = "#FFE5A3";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-24, 34, 48, 22, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#B82214";
    ctx.font = "900 13px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(tag, 0, 45.5);
  }

  // Pulsing red alert exclamation when ants are provoked
  if (alert) {
    const pop = 1 + Math.sin(time * 16) * 0.14;
    ctx.save();
    ctx.translate(0, -54);
    ctx.scale(pop, pop);
    ctx.fillStyle = "#FF3B30";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 20px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("!", 0, 1);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draw a golden weaver ant (Oecophylla smaragdina) — or crimson foreign ant.
 * Crisp 3-segment silhouette, raised gaster, 6 animated scuttling legs, mandibles.
 */
export function drawWeaverAnt(ctx, x, y, scale = 1, dir = 1, time = 0, opts = {}) {
  const {
    variant = "home",
    angry = false,
    dead = false,
    salute = false,
    speed = 16,
    phase = 0,
  } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * scale, dead ? -scale : scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const bodyMain = variant === "foreign" ? "#D9381E" : "#F29F05";
  const bodyHi = variant === "foreign" ? "#FF6B4A" : "#FFD159";

  // 6 lively scuttling jointed legs
  const legBases = [-3, 1, 5];
  for (let i = 0; i < 3; i++) {
    const swing = dead ? 0 : Math.sin(time * speed + phase + i * 2.1) * 4.2;
    const bx = legBases[i];
    // Back leg
    ctx.beginPath();
    ctx.moveTo(bx, 2);
    ctx.lineTo(bx - 5 + swing * 0.5, 9);
    ctx.lineTo(bx - 9 + swing, 14);
    ctx.stroke();
    // Front leg
    ctx.beginPath();
    ctx.moveTo(bx + 1, 3);
    ctx.lineTo(bx + 4 - swing * 0.5, 9);
    ctx.lineTo(bx + 8 - swing, 14);
    ctx.stroke();
  }

  // Raised teardrop gaster (abdomen)
  ctx.fillStyle = bodyMain;
  ctx.save();
  ctx.translate(-11, angry ? -5 : -2);
  ctx.rotate(angry ? -0.45 : -0.18);
  ctx.beginPath();
  ctx.ellipse(0, 0, 8.5, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Gloss highlight on abdomen
  ctx.fillStyle = bodyHi;
  ctx.beginPath();
  ctx.ellipse(-1, -2.2, 4.2, 1.8, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Slim thorax + petiole waist
  ctx.fillStyle = bodyMain;
  ctx.beginPath();
  ctx.ellipse(0, 0, 6.2, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rounded head
  ctx.fillStyle = bodyHi;
  ctx.beginPath();
  ctx.arc(9.5, -1.5, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Pincer mandibles
  const pinch = angry ? Math.sin(time * 24 + phase) * 1.4 : 0;
  ctx.beginPath();
  ctx.moveTo(14, -2.5);
  ctx.lineTo(18.5, -4.8 - pinch);
  ctx.moveTo(14, 0.2);
  ctx.lineTo(18.5, 2.5 + pinch);
  ctx.stroke();

  // Bent antennae
  ctx.lineWidth = 1.8;
  const antWig = dead ? 0 : Math.sin(time * 9 + phase) * 1.5;
  ctx.beginPath();
  ctx.moveTo(11, -6);
  ctx.lineTo(15, -12 + antWig);
  ctx.lineTo(20, -10 + antWig);
  ctx.moveTo(9, -6.5);
  ctx.lineTo(12, -13 - antWig);
  ctx.lineTo(17, -13 - antWig);
  ctx.stroke();

  // Eye (dot, angry brow, or X when dead)
  if (dead) {
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(8, -3.5);
    ctx.lineTo(11.5, 0);
    ctx.moveTo(11.5, -3.5);
    ctx.lineTo(8, 0);
    ctx.stroke();
  } else {
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(10.5, -2.2, 1.7, 0, Math.PI * 2);
    ctx.fill();
    if (angry) {
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(7.5, -5.8);
      ctx.lineTo(13, -3.8);
      ctx.stroke();
    }
  }

  // Cute heroic salute arm
  if (salute) {
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(4, -2);
    ctx.lineTo(11, -9);
    ctx.lineTo(13, -6);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draw a lush scalloped Mekong orange tree with oranges, woven nests, and ambient patrolling ants.
 */
export function drawOrangeTree(ctx, x, groundY, time, opts = {}) {
  const {
    scale = 1.0,
    seed = 1,
    nests = [],
    sparkleFruits = false,
    antCount = 5,
    shake = 0,
    showSickPatch = false,
  } = opts;

  const rng = mulberry32(seed * 997);
  const sway = Math.sin(time * 1.7 + seed) * 3.5 + (shake ? Math.sin(time * 42) * shake : 0);

  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Trunk + flared roots + forked boughs
  ctx.fillStyle = "#8C5835";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(-26, 4);
  ctx.quadraticCurveTo(-18, -32, -16, -135);
  ctx.quadraticCurveTo(-22, -182, -62, -218);
  ctx.lineTo(-46, -228);
  ctx.quadraticCurveTo(-12, -192, -4, -158);
  ctx.lineTo(4, -225);
  ctx.lineTo(22, -222);
  ctx.lineTo(14, -156);
  ctx.quadraticCurveTo(38, -188, 68, -212);
  ctx.lineTo(78, -198);
  ctx.quadraticCurveTo(34, -166, 18, -126);
  ctx.quadraticCurveTo(18, -32, 28, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bark lines
  ctx.strokeStyle = "#5D371E";
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-5, -24);
  ctx.quadraticCurveTo(-8, -70, -4, -116);
  ctx.moveTo(6, -15);
  ctx.quadraticCurveTo(9, -62, 5, -104);
  ctx.stroke();

  // Swaying canopy group
  ctx.save();
  ctx.translate(sway, 0);

  // Back shadow foliage lobes
  const backLobes = [
    [-112, -238, 66],
    [110, -236, 68],
    [-64, -310, 74],
    [66, -306, 72],
    [0, -342, 76],
  ];
  ctx.fillStyle = "#3E8644";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  for (const [lx, ly, lr] of backLobes) {
    ctx.beginPath();
    ctx.arc(lx, ly, lr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Main lush scalloped Bezier canopy
  ctx.fillStyle = "#57A652";
  ctx.beginPath();
  ctx.moveTo(-152, -225);
  ctx.bezierCurveTo(-180, -278, -138, -342, -74, -342);
  ctx.bezierCurveTo(-52, -398, 52, -398, 76, -342);
  ctx.bezierCurveTo(142, -342, 182, -276, 152, -225);
  ctx.bezierCurveTo(146, -172, 76, -162, 24, -178);
  ctx.bezierCurveTo(-12, -162, -138, -164, -152, -225);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sunlit top leaf clusters
  const hiLobes = [
    [-76, -296, 52],
    [0, -328, 58],
    [76, -292, 50],
    [-22, -248, 46],
    [48, -242, 42],
  ];
  ctx.fillStyle = "#87CB64";
  for (const [hx, hy, hr] of hiLobes) {
    ctx.beginPath();
    ctx.arc(hx, hy, hr, Math.PI * 1.05, Math.PI * 1.98);
    ctx.fill();
  }

  // Optional subtle yellow leaf patch when demonstrating psyllid damage
  if (showSickPatch) {
    ctx.fillStyle = "rgba(232, 206, 62, 0.72)";
    ctx.beginPath();
    ctx.arc(72, -262, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  // Accent almond citrus leaves around perimeter
  const rimLeaves = [
    [-148, -252, -2.5], [-118, -326, -1.9], [-28, -372, -1.4],
    [48, -368, -0.9], [130, -315, -0.4], [150, -244, 0.2],
  ];
  for (const [lx, ly, ang] of rimLeaves) {
    drawCitrusLeaf(ctx, lx, ly, 24, ang, "#74BF53");
  }

  // Plump glowing oranges distributed organically across canopy
  const fruitCoords = [
    [-92, -238, 17],
    [-46, -288, 18],
    [16, -244, 19],
    [78, -286, 17],
    [106, -228, 18],
    [-16, -328, 16],
    [-112, -284, 15],
  ];
  for (let i = 0; i < fruitCoords.length; i++) {
    const [fx, fy, fr] = fruitCoords[i];
    drawOrangeFruit(ctx, fx, fy, fr, time + i * 0.7, { sparkle: sparkleFruits });
  }

  // Woven leaf ant nests on this tree
  for (const n of nests) {
    drawAntNest(ctx, n.dx, n.dy, n.scale || 1.0, time, n);
  }

  // Ambient patrolling golden ants scurrying along branches/canopy
  for (let i = 0; i < antCount; i++) {
    const ph = rng() * 6.28;
    const cy = -210 - (i % 3) * 44;
    const span = 88 + (i % 2) * 32;
    const tPos = Math.sin(time * (0.9 + (i % 3) * 0.22) + ph);
    const ax = tPos * span;
    const dir = Math.cos(time * (0.9 + (i % 3) * 0.22) + ph) >= 0 ? 1 : -1;
    drawWeaverAnt(ctx, ax, cy + Math.sin(ax * 0.05) * 6, 0.72, dir, time, { phase: ph });
  }

  ctx.restore();
  ctx.restore();
}

/**
 * Draw an overhead nylon/twine sky-bridge connecting two tree canopies,
 * complete with snappy build animation + bustling column of patrolling golden weaver ants!
 */
export function drawSkyBridge(ctx, x1, y1, x2, y2, time, opts = {}) {
  const { buildProgress = 1.0, sag = 34, antCount = 6, twangTime = -1 } = opts;
  if (buildProgress <= 0.01) return;

  const p = clamp(buildProgress, 0, 1);
  const ex = lerp(x1, x2, easeOutQuart(p));
  const ey = lerp(y1, y2, easeOutQuart(p));
  const twang = twangTime >= 0 && twangTime < 1.2 ? dampedSettle(twangTime, 5.0, 5.5) * 18 : 0;
  const mx = (x1 + ex) * 0.5;
  const my = (y1 + ey) * 0.5 + sag * p + twang;

  ctx.save();
  ctx.lineCap = "round";
  // Dark outline behind rope
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx, my, ex, ey);
  ctx.stroke();

  // Warm braided golden-tan nylon/bamboo rope
  ctx.strokeStyle = "#E8BA62";
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx, my, ex, ey);
  ctx.stroke();

  // Knot loops at anchor points
  ctx.fillStyle = "#D49B42";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(x1, y1, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (p > 0.95) {
    ctx.beginPath();
    ctx.arc(x2, y2, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Patrolling column of golden weaver ants marching along the quadratic curve!
  if (p > 0.92) {
    for (let i = 0; i < antCount; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const raw = ((time * 0.22 + i / antCount) % 1 + 1) % 1;
      const u = dir === 1 ? raw : 1 - raw;
      const inv = 1 - u;
      const ax = inv * inv * x1 + 2 * inv * u * mx + u * u * ex;
      const ay = inv * inv * y1 + 2 * inv * u * my + u * u * ey - 6;
      drawWeaverAnt(ctx, ax, ay, 0.72, dir, time, { phase: i * 1.4, speed: 18 });
    }
  }
  ctx.restore();
}

/**
 * Backpack pesticide sprayer prop (held by Ông, or yanked away by Bà!).
 */
export function drawSprayer(ctx, x, y, opts = {}) {
  const { angle = 0, scale = 1, spraying = false, time = 0, crossedOut = false } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Tank body (vivid yellow farm sprayer)
  ctx.fillStyle = "#F5C531";
  ctx.beginPath();
  ctx.roundRect(-18, -26, 36, 48, 9);
  ctx.fill();
  ctx.stroke();

  // Blue cap & pump handle on top
  ctx.fillStyle = "#3E92CC";
  ctx.beginPath();
  ctx.roundRect(-10, -34, 20, 10, 4);
  ctx.fill();
  ctx.stroke();

  // Warning hazard emblem (red circle + tiny X bug warning)
  ctx.fillStyle = "#FF4D42";
  ctx.beginPath();
  ctx.arc(0, -2, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-4, -6);
  ctx.lineTo(4, 2);
  ctx.moveTo(4, -6);
  ctx.lineTo(-4, 2);
  ctx.stroke();

  // Curved black hose & brass spray wand
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(16, 12);
  ctx.quadraticCurveTo(32, 16, 34, -4);
  ctx.lineTo(54, -14);
  ctx.stroke();

  // Brass nozzle tip
  ctx.fillStyle = "#D49B42";
  ctx.beginPath();
  ctx.arc(56, -15, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Optional toxic mist cone
  if (spraying) {
    const pulse = 0.85 + Math.sin(time * 24) * 0.15;
    const g = ctx.createRadialGradient(64, -18, 4, 96, -24, 52 * pulse);
    g.addColorStop(0, "rgba(255, 82, 82, 0.72)");
    g.addColorStop(1, "rgba(255, 82, 82, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(58, -16);
    ctx.lineTo(128, -50);
    ctx.lineTo(132, 8);
    ctx.closePath();
    ctx.fill();
  }

  if (crossedOut) {
    ctx.strokeStyle = "#E63946";
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.arc(10, -4, 34, 0, Math.PI * 2);
    ctx.moveTo(-14, -28);
    ctx.lineTo(34, 20);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Hanging fish bait on twine string (for tech_bait in soft rain).
 */
export function drawFishBait(ctx, anchorX, anchorY, time, opts = {}) {
  const { dropProgress = 1.0, antsFeasting = 0, scale = 1.0 } = opts;
  if (dropProgress <= 0.01) return;

  const p = clamp(dropProgress, 0, 1);
  const len = 60 * easeOutBack(p, 1.35);
  const swing = Math.sin(time * 2.8) * 0.09 + (p < 1 ? dampedSettle(p, 3.2, 5.0) * 0.25 : 0);

  ctx.save();
  ctx.translate(anchorX, anchorY);
  ctx.rotate(swing);
  ctx.scale(scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";

  // Twine string
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, len);
  ctx.stroke();

  // Fresh silvery-blue Mekong fish tied at tail!
  ctx.translate(0, len + 16);
  ctx.fillStyle = "#88C5E8";
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.bezierCurveTo(15, -10, 16, 12, 0, 24);
  ctx.bezierCurveTo(-16, 12, -15, -10, 0, -18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tail fin
  ctx.fillStyle = "#5EA3CC";
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(-11, -27);
  ctx.lineTo(11, -27);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fish eye & gill
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(4, 13, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 5, 7, 0.3, Math.PI - 0.3);
  ctx.stroke();

  // Happy weaver ants clinging to fish bait!
  for (let i = 0; i < antsFeasting; i++) {
    const aAng = -0.6 + i * 0.55;
    const ax = Math.cos(aAng) * 14 * (i % 2 === 0 ? 1 : -1);
    const ay = -4 + (i - 1) * 8;
    drawWeaverAnt(ctx, ax, ay, 0.68, i % 2 === 0 ? -1 : 1, time, { phase: i * 1.7 });
  }

  ctx.restore();
}

/**
 * Leaning bamboo harvest ladder against Tree 3.
 */
export function drawBambooLadder(ctx, baseX, baseY, topX, topY) {
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineCap = "round";
  const dx = topX - baseX;
  const dy = topY - baseY;
  const len = Math.hypot(dx, dy);
  const nx = (-dy / len) * 16;
  const ny = (dx / len) * 16;

  // Rungs
  const rungs = 6;
  for (let i = 1; i <= rungs; i++) {
    const t = i / (rungs + 0.6);
    const rx = lerp(baseX, topX, t);
    const ry = lerp(baseY, topY, t);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(rx - nx, ry - ny);
    ctx.lineTo(rx + nx, ry + ny);
    ctx.stroke();
    ctx.strokeStyle = "#DEB15B";
    ctx.lineWidth = 4.2;
    ctx.stroke();
  }

  // Side bamboo rails
  for (const s of [-1, 1]) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 10.5;
    ctx.beginPath();
    ctx.moveTo(baseX + nx * s, baseY + ny * s);
    ctx.lineTo(topX + nx * s, topY + ny * s);
    ctx.stroke();
    ctx.strokeStyle = "#CFA049";
    ctx.lineWidth = 5.5;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Iconic little emerald-green Mekong wind-oil bottle ("DẦU GIÓ") forgotten on the grass!
 */
export function drawWindOilBottle(ctx, x, y, time, highlight = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = "round";

  if (highlight) {
    const pulse = 1 + Math.sin(time * 8) * 0.08;
    ctx.save();
    ctx.scale(pulse, pulse);
    ctx.fillStyle = "rgba(255, 232, 102, 0.35)";
    ctx.strokeStyle = "#FF5252";
    ctx.lineWidth = 3.2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.arc(0, -18, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Floating crisp callout label right above bottle
    ctx.fillStyle = "#FFF8DC";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-52, -78, 104, 28, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#C92A2A";
    ctx.font = "900 14px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("DẦU GIÓ!", 0, -64);
  }

  // Bottle body (emerald green glass)
  ctx.fillStyle = "#2FA858";
  ctx.beginPath();
  ctx.roundRect(-10, -28, 20, 28, 5);
  ctx.fill();
  ctx.stroke();

  // White label patch
  ctx.fillStyle = "#FFFDF2";
  ctx.fillRect(-7, -21, 14, 14);
  ctx.strokeRect(-7, -21, 14, 14);

  // White screw cap
  ctx.fillStyle = "#F5F5F5";
  ctx.beginPath();
  ctx.roundRect(-6, -36, 12, 8, 3);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Woven bamboo basket overflowing with freshly drawn oranges (NO crude ovals!).
 */
export function drawFruitBasket(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";

  // Stacked shaded oranges peeking out top
  drawOrangeFruit(ctx, -12, -22, 10, 0);
  drawOrangeFruit(ctx, 11, -21, 10, 0);
  drawOrangeFruit(ctx, 0, -27, 11, 0);

  // Basket body (trapezoid with woven strips)
  ctx.fillStyle = "#CFA052";
  ctx.beginPath();
  ctx.moveTo(-26, -18);
  ctx.lineTo(26, -18);
  ctx.lineTo(19, 10);
  ctx.lineTo(-19, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Vertical & horizontal bamboo weave slats
  ctx.strokeStyle = "#8C6228";
  ctx.lineWidth = 1.8;
  for (let wx = -14; wx <= 14; wx += 9) {
    ctx.beginPath();
    ctx.moveTo(wx, -16);
    ctx.lineTo(wx * 0.78, 9);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-23, -8);
  ctx.lineTo(23, -8);
  ctx.moveTo(-21, 1);
  ctx.lineTo(21, 1);
  ctx.stroke();

  // Thick woven rim hoop
  ctx.fillStyle = "#E0B465";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-29, -22, 58, 8, 4);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Swirling cartoon dust fight cloud for rival ant colony war!
 */
export function drawFightCloud(ctx, x, y, time, intensity = 1.0) {
  if (intensity <= 0.02) return;
  ctx.save();
  ctx.translate(x, y);
  const s = easeOutBack(clamp(intensity, 0, 1), 1.45);
  ctx.scale(s, s);

  // Swirling comic dust lobes
  const rot = time * 4.5;
  ctx.fillStyle = "#FFF3D1";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  for (let i = 0; i < 7; i++) {
    const a = rot + (i * Math.PI * 2) / 7;
    const rx = Math.cos(a) * 44;
    const ry = Math.sin(a) * 32;
    const r = 26 + (i % 2) * 10;
    ctx.beginPath();
    ctx.arc(rx, ry, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Inner cloud fill masking interior lines
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.fill();

  // Angry red/gold starburst flashes
  ctx.fillStyle = "#FF6B4A";
  ctx.beginPath();
  const spikes = 10;
  for (let i = 0; i < spikes * 2; i++) {
    const a = -rot * 1.4 + (i * Math.PI) / spikes;
    const rad = i % 2 === 0 ? 34 : 16;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Flying golden vs crimson ants tumbling around perimeter
  for (let i = 0; i < 4; i++) {
    const a = time * 6.5 + (i * Math.PI) / 2;
    const ax = Math.cos(a) * 66;
    const ay = Math.sin(a) * 48;
    drawWeaverAnt(ctx, ax, ay, 0.92, i % 2 === 0 ? 1 : -1, time, {
      variant: i % 2 === 0 ? "home" : "foreign",
      angry: true,
      phase: i * 1.3,
    });
  }

  // Comic impact text pop
  ctx.fillStyle = "#FFE659";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.5;
  ctx.font = "900 22px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const label = Math.floor(time * 5) % 2 === 0 ? "BỤP!" : "CHÁT!";
  ctx.strokeText(label, 0, 1);
  ctx.fillText(label, 0, 1);

  ctx.restore();
}

/**
 * Gentle monsoon rain streaks + soft overcast storm clouds rolling across upper sky (tech_bait).
 */
export function drawRainOverlay(ctx, time, rainMix) {
  if (rainMix <= 0.01) return;
  ctx.save();

  // Soft cool rain overcast veil (light touch — main weather grading via applyMoodTint("cool", 0.35))
  ctx.fillStyle = `rgba(55, 86, 118, ${(0.06 * rainMix).toFixed(3)})`;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Overcast rain clouds gliding in across top sky (completely blanketing the top-right Sun spot!)
  ctx.save();
  ctx.globalAlpha = clamp(rainMix * 0.92, 0, 0.92);
  const stormClouds = [
    { x: 120, y: 74, s: 1.45, col: "#7A8FA3" },
    { x: 355, y: 58, s: 1.6, col: "#6E8499" },
    { x: 615, y: 78, s: 1.55, col: "#758B9F" },
  ];
  for (const sc of stormClouds) {
    const cx = sc.x + Math.sin(time * 0.4 + sc.x) * 14;
    const cy = sc.y - (1 - rainMix) * 48;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sc.s, sc.s);
    ctx.fillStyle = sc.col;
    ctx.beginPath();
    ctx.moveTo(-64, 20);
    ctx.bezierCurveTo(-72, 18, -70, -6, -46, -10);
    ctx.bezierCurveTo(-36, -34, 4, -36, 18, -14);
    ctx.bezierCurveTo(44, -18, 66, -2, 60, 20);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Soft slanted rain streaks
  ctx.strokeStyle = `rgba(216, 240, 255, ${(0.62 * rainMix).toFixed(3)})`;
  ctx.lineWidth = 2.0;
  ctx.lineCap = "round";
  const rng = mulberry32(4411);
  for (let i = 0; i < 62; i++) {
    const bx = rng() * (CANVAS_W + 220);
    const by = rng() * CANVAS_H;
    const speed = 520 + rng() * 240;
    const y = (by + time * speed) % (CANVAS_H + 80) - 40;
    const x = bx - ((y + 40) * 0.22);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 8, y + 26);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Curved comic motion-blur speed lines trailing behind Ông during his parabolic ditch tumble!
 */
export function drawParabolicMotionLines(ctx, x, y, alpha = 1) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = alpha * 0.72;
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  for (const [dx, dy, len] of [[34, -95, 42], [48, -62, 50], [30, -34, 38]]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y + dy);
    ctx.quadraticCurveTo(x + dx + len * 0.55, y + dy - 10, x + dx + len, y + dy + 6);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Compact circular callout badge showing the saluting hero weaver ant ("VỆ SĨ!")
 * pointing down to the proportional real-scale ant patrol squad on the fence — zero scale mismatch!
 */
export function drawHeroAntBadge(ctx, cx, cy, targetX, targetY, time, popScale = 1) {
  if (popScale <= 0.02) return;
  ctx.save();

  // Subtle dashed callout pointer from badge to the real-scale ants on the fence/branch
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(cx, cy + 44 * popScale);
  ctx.lineTo(targetX, targetY);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.translate(cx, cy);
  ctx.scale(popScale, popScale);

  // Soft badge shadow
  ctx.fillStyle = "rgba(35, 31, 32, 0.18)";
  ctx.beginPath();
  ctx.arc(3, 5, 48, 0, Math.PI * 2);
  ctx.fill();

  // Warm cream-gold medallion
  ctx.fillStyle = "#FFF7DC";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 0, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner golden rim
  ctx.strokeStyle = "#E8B43C";
  ctx.lineWidth = 4.0;
  ctx.beginPath();
  ctx.arc(0, 0, 41, 0, Math.PI * 2);
  ctx.stroke();

  // Cute saluting hero weaver ant neatly framed inside badge
  drawWeaverAnt(ctx, 2, -2, 1.48, -1, time, { salute: true, speed: 6 });

  // Crisp compact ribbon pill under medallion
  ctx.fillStyle = "#FFD95A";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-38, 30, 76, 24, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#231F20";
  ctx.font = "900 14px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("VỆ SĨ!", 0, 42.5);

  ctx.restore();
}

// ============================================================================
// DISTINCT MICROSCOPIC CITRUS PESTS (for Magnifying HUD & Comedy Twists)
// ============================================================================

function drawStinkBug(ctx, x, y, scale, dir, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = "round";

  // 6 stubby legs
  for (const lx of [-10, 0, 10]) {
    const w = Math.sin(time * 12 + lx) * 2.5;
    ctx.beginPath();
    ctx.moveTo(lx, -10);
    ctx.lineTo(lx - 4 + w, -20);
    ctx.moveTo(lx, 10);
    ctx.lineTo(lx - 4 - w, 20);
    ctx.stroke();
  }

  // Pentagonal shield body (iconic stink bug silhouette)
  ctx.fillStyle = "#6B8E38";
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(-8, -17);
  ctx.lineTo(14, -14);
  ctx.lineTo(22, 0);
  ctx.lineTo(14, 14);
  ctx.lineTo(-8, 17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Scutellum triangle detail
  ctx.fillStyle = "#527029";
  ctx.beginPath();
  ctx.moveTo(-6, -11);
  ctx.lineTo(10, 0);
  ctx.lineTo(-6, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Head & antennae
  ctx.fillStyle = "#4A6126";
  ctx.beginPath();
  ctx.arc(21, 0, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(26, -3);
  ctx.lineTo(35, -8);
  ctx.moveTo(26, 3);
  ctx.lineTo(35, 8);
  ctx.stroke();

  // Green stink squiggle cloud behind bug
  ctx.strokeStyle = "#95C947";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-28, -5);
  ctx.quadraticCurveTo(-35, -12, -41, -6);
  ctx.moveTo(-29, 5);
  ctx.quadraticCurveTo(-36, 11, -43, 5);
  ctx.stroke();

  ctx.restore();
}

function drawPsyllid(ctx, x, y, scale, time) {
  // Asian citrus psyllid (rầy chổng cánh) — signature 45-degree tail-up posture!
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.62 + Math.sin(time * 10) * 0.05);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.3;
  ctx.lineJoin = "round";

  // Translucent mottled upturned wings
  ctx.fillStyle = "rgba(232, 212, 165, 0.85)";
  ctx.beginPath();
  ctx.ellipse(-8, -12, 24, 9, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Spotted brown-amber tapered body
  ctx.fillStyle = "#9C6B3B";
  ctx.beginPath();
  ctx.ellipse(-4, 0, 20, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head piercing leaf down-right + red eye
  ctx.fillStyle = "#C93B2B";
  ctx.beginPath();
  ctx.arc(13, 1, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Piercing stylet mouthpart
  ctx.beginPath();
  ctx.moveTo(16, 4);
  ctx.lineTo(24, 14);
  ctx.stroke();

  ctx.restore();
}

function drawBlackAnt(ctx, x, y, scale, dir, time, scared = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";

  // Running legs
  const spd = scared ? 28 : 14;
  for (let i = 0; i < 3; i++) {
    const sw = Math.sin(time * spd + i * 2.1) * (scared ? 6 : 3);
    ctx.beginPath();
    ctx.moveTo(-2 + i * 3, 2);
    ctx.lineTo(-4 + i * 3 + sw, 11);
    ctx.stroke();
  }
  // Dark charcoal body
  ctx.fillStyle = "#3A3739";
  ctx.beginPath();
  ctx.ellipse(-9, 0, 6.8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, 4.8, 3.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(8, -1, 4.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Panicked wide white eye when fleeing!
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(9.5, -2, scared ? 2.6 : 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(10.2, -2, 1.0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawMealybug(ctx, x, y, scale, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#F7F4ED";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;

  // Waxy cotton fringe filaments
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI * 2) / 10;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 11, Math.sin(a) * 7);
    ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 11 + Math.sin(time * 5 + i) * 0.8);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Cute segmented ridges
  ctx.strokeStyle = "#CBC4B8";
  ctx.lineWidth = 1.6;
  for (const rx of [-5, 0, 5]) {
    ctx.beginPath();
    ctx.moveTo(rx, -5.5);
    ctx.lineTo(rx, 5.5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTinySandal(ctx, x, y, rot, scale = 1.6) {
  // Comic Vietnamese flip-flop ("chạy mất dép!")
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#33C3F7";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#FF4D42";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-7, -4.5);
  ctx.lineTo(6, 0);
  ctx.lineTo(-7, 4.5);
  ctx.stroke();
  ctx.restore();
}

function drawPillBadge(ctx, cx, cy, text, bg = "#FFFFFF", textColor = "#231F20") {
  ctx.save();
  ctx.font = "900 22px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
  const w = Math.max(185, ctx.measureText(text).width + 42);
  const h = 42;
  ctx.fillStyle = bg;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = textColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, cx, cy + 1);
  ctx.restore();
}

/**
 * Screen-space Magnifying Glass HUD (matching style_bible.jpg HUD ZOOM!).
 * Displays 4 distinct micro-stories cleanly clipped inside the golden brass lens.
 */
export function drawMagnifyingHUD(ctx, time, mode, modeT, openScale) {
  if (openScale <= 0.02) return;
  const cx = CANVAS_W / 2;
  const cy = 540;
  const R = 205;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(openScale, openScale);

  // Wooden/brass handle extending down-right
  ctx.save();
  ctx.rotate(0.76);
  ctx.fillStyle = "#B87A3B";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(R - 6, -18, 126, 36, 16);
  ctx.fill();
  ctx.stroke();
  // Brass ferrule collar
  ctx.fillStyle = "#E6B03C";
  ctx.fillRect(R - 4, -20, 26, 40);
  ctx.strokeRect(R - 4, -20, 26, 40);
  ctx.restore();

  // Warm cream glass backdrop
  ctx.fillStyle = "#FBF5E4";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.fill();

  // Clip strictly inside circular magnifying glass
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, R - 10, 0, Math.PI * 2);
  ctx.clip();

  if (mode === "patrol") {
    // Soft sky-cream interior + zoomed giant citrus leaf
    ctx.fillStyle = "#EEF8E6";
    ctx.fillRect(-R, -R, R * 2, R * 2);

    // Big zoomed citrus leaf across center
    ctx.fillStyle = "#76C257";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-185, 25);
    ctx.quadraticCurveTo(-20, -135, 175, -18);
    ctx.quadraticCurveTo(20, 128, -185, 25);
    ctx.fill();
    ctx.stroke();
    // Leaf midrib
    ctx.strokeStyle = "#4E8E3A";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-175, 22);
    ctx.quadraticCurveTo(0, -10, 162, -16);
    ctx.stroke();

    // Silvery winding serpentine trail of "sâu vẽ bùa" (leafminer)
    ctx.strokeStyle = "#E8F5D4";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-115, 28);
    ctx.bezierCurveTo(-90, -25, -55, 45, -30, -18);
    ctx.bezierCurveTo(-12, -55, 10, 8, 22, -24);
    ctx.stroke();

    // Strike phase at modeT > 0.72 ("lao ra xử gọn")
    const strike = clamp((modeT - 0.7) / 0.24, 0, 1);
    const strikeEased = easeOutQuart(strike);

    // Leafminer caterpillar + Stink Bug getting ambushed & hauled off!
    const bugFlyX = strikeEased * 145;
    const bugFlyY = -strikeEased * 95;
    const bugAlpha = 1 - strikeEased * 0.85;

    ctx.save();
    ctx.globalAlpha = bugAlpha;
    // Translucent yellow-green leafminer larva
    ctx.fillStyle = "#E6F06C";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(8 + i * 7 + bugFlyX * 0.7, -22 + Math.sin(time * 12 + i) * 2.5 + bugFlyY * 0.6, 5.5 - i * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Shield-shaped stink bug on right half of leaf
    drawStinkBug(ctx, 72 + bugFlyX, 16 + bugFlyY, 1.32, -1, time);
    ctx.restore();

    // 3 fierce golden weaver ants lunging from left onto both pests!
    const ant1X = lerp(-125, 18, easeOutBack(clamp(modeT * 1.4, 0, 1), 1.2));
    const ant2X = lerp(-145, 52, easeOutQuart(clamp((modeT - 0.15) * 1.35, 0, 1)));
    const ant3X = lerp(-130, -24, easeOutQuart(clamp((modeT - 0.08) * 1.3, 0, 1)));
    drawWeaverAnt(ctx, ant1X, -20, 1.75, 1, time, { angry: true, speed: 22 });
    drawWeaverAnt(ctx, ant2X, 24, 1.8, 1, time, { angry: true, speed: 24, phase: 1.5 });
    drawWeaverAnt(ctx, ant3X, 46, 1.55, 1, time, { angry: true, speed: 20, phase: 3.1 });

    // Comic POW starburst on strike
    if (strike > 0.12 && strike < 0.92) {
      const sp = Math.sin(((strike - 0.12) / 0.8) * Math.PI);
      ctx.save();
      ctx.translate(64, 4);
      ctx.scale(sp * 1.15, sp * 1.15);
      ctx.fillStyle = "#FFE14D";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8;
        const rad = i % 2 === 0 ? 44 : 20;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#D62828";
      ctx.font = "900 18px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("BỤP!", 0, 1);
      ctx.restore();
    }
  } else if (mode === "psyllid") {
    ctx.fillStyle = "#F5F8E6";
    ctx.fillRect(-R, -R, R * 2, R * 2);

    // Young citrus shoot branch + leaf yellowing at tip then rescued!
    const rescued = clamp((modeT - 0.62) / 0.25, 0, 1);
    const yellowAmt = clamp(modeT * 1.4, 0, 1) * (1 - rescued);

    // Shoot twig
    ctx.strokeStyle = "#6B4423";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-175, 58);
    ctx.quadraticCurveTo(0, 18, 165, -24);
    ctx.stroke();

    // Leaf shifting toward sickly yellow then snapping back lush green
    const leafCol = yellowAmt > 0.45 ? "#D9C848" : "#6BBF4E";
    drawCitrusLeaf(ctx, -20, 12, 165, -0.45, leafCol);
    drawCitrusLeaf(ctx, -95, 36, 125, -0.82, "#78C95B");

    // Tilted Asian citrus psyllid (rầy chổng cánh) fleeing upward as ants pounce!
    const flee = easeOutQuart(rescued);
    drawPsyllid(ctx, 56 + flee * 135, -36 - flee * 110, 1.9, time);

    // Two weaver ants charging up the twig
    const ax = lerp(-135, 34, easeOutQuart(clamp(modeT * 1.3, 0, 1)));
    drawWeaverAnt(ctx, ax, 6, 1.8, 1, time, { angry: true, speed: 24 });
    drawWeaverAnt(ctx, ax - 54, 30, 1.55, 1, time, { angry: true, speed: 22, phase: 2.0 });
  } else if (mode === "black_ant") {
    ctx.fillStyle = "#F0F6FA";
    ctx.fillRect(-R, -R, R * 2, R * 2);

    // Thick horizontal branch
    ctx.fillStyle = "#8C5835";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-210, 26, 420, 44, 14);
    ctx.fill();
    ctx.stroke();

    // Cluster of fuzzy white mealybugs ("rệp sáp") on right-center
    const chase = easeOutQuart(clamp((modeT - 0.45) / 0.5, 0, 1));
    drawMealybug(ctx, 28 + chase * 8, 16, 1.32, time);
    drawMealybug(ctx, 68 + chase * 10, 18, 1.18, time + 1.1);

    // Black ants ("kiến hôi") visibly sprinting right across the branch leaving huge flying sandals!
    const b1x = lerp(16, 148, chase);
    const b2x = lerp(74, 192, chase);
    drawBlackAnt(ctx, b1x, 12, 1.75, 1, time, chase > 0.05);
    drawBlackAnt(ctx, b2x, 10, 1.65, 1, time + 0.6, chase > 0.05);

    // Comic flying sandals ("chạy mất dép!") arcing prominently behind fleeing black ants!
    if (chase > 0.08) {
      const sp = clamp((chase - 0.08) / 0.72, 0, 1);
      drawTinySandal(ctx, 32 + sp * 30, -8 - Math.sin(sp * Math.PI) * 56, -sp * 4.4, 1.65);
      drawTinySandal(ctx, 98 + sp * 28, -4 - Math.sin(sp * Math.PI) * 42, sp * 5.1, 1.55);
    }

    // Hero golden weaver ants charging left-to-right!
    const wx = lerp(-155, -24, easeOutQuart(clamp(modeT * 1.15, 0, 1)));
    drawWeaverAnt(ctx, wx, 12, 1.9, 1, time, { angry: true, speed: 26 });
    drawWeaverAnt(ctx, wx - 64, 16, 1.7, 1, time, { angry: true, speed: 24, phase: 1.7 });
  } else if (mode === "shiny_orange") {
    // Warm sunlit golden radial glow backdrop
    const bg = ctx.createRadialGradient(0, 0, 20, 0, 0, R);
    bg.addColorStop(0, "#FFF9D6");
    bg.addColorStop(1, "#FDE3A7");
    ctx.fillStyle = bg;
    ctx.fillRect(-R, -R, R * 2, R * 2);

    // Giant glossy whole orange on left-center
    drawOrangeFruit(ctx, -44, -8, 86, time, { sparkle: true, highlightScale: 1.25 });

    // Juicy cross-section orange slice popping in on right ("múi ngọt đậm")
    const slicePop = easeOutBack(clamp((modeT - 0.25) / 0.28, 0, 1), 1.5);
    if (slicePop > 0.02) {
      ctx.save();
      ctx.translate(78, 32);
      ctx.scale(slicePop, slicePop);
      ctx.fillStyle = "#FF8C1A";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.arc(0, 0, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // White pith ring
      ctx.fillStyle = "#FFF7E0";
      ctx.beginPath();
      ctx.arc(0, 0, 53, 0, Math.PI * 2);
      ctx.fill();
      // 8 juicy golden segments
      for (let i = 0; i < 8; i++) {
        const a0 = (i * Math.PI) / 4 + 0.08;
        const a1 = ((i + 1) * Math.PI) / 4 - 0.08;
        ctx.fillStyle = i % 2 === 0 ? "#FFAA24" : "#FF9614";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 47, a0, a1);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Small crossed-out sprayer icon at bottom-left ("đỡ hẳn thuốc sâu")
    const crossPop = easeOutBack(clamp((modeT - 0.58) / 0.25, 0, 1), 1.4);
    if (crossPop > 0.02) {
      drawSprayer(ctx, -95, 92, { scale: 0.72 * crossPop, crossedOut: true });
    }
  }
  ctx.restore();

  // Golden brass bezel ring (drawn OVER clipped content)
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#E8B43C";
  ctx.lineWidth = 11.5;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.stroke();

  // Glass reflection arc
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, R - 20, -Math.PI * 0.78, -Math.PI * 0.52);
  ctx.stroke();

  // Crisp top & bottom white pill labels (exact style_bible.jpg HUD ZOOM aesthetic!)
  if (mode === "patrol") {
    drawPillBadge(ctx, 0, -R + 12, "SÂU VẼ BÙA · BỌ XÍT");
    drawPillBadge(ctx, 0, R - 12, modeT > 0.7 ? "ĐỘI QUÂN XỬ GỌN!" : "KIẾN VÀNG ĐI TUẦN", modeT > 0.7 ? "#FFE58F" : "#FFFFFF");
  } else if (mode === "psyllid") {
    drawPillBadge(ctx, 0, -R + 12, "RẦY CHỔNG CÁNH");
    drawPillBadge(ctx, 0, R - 12, "GÂY VÀNG LÁ CHẾT CÂY", "#FFE58F");
  } else if (mode === "black_ant") {
    drawPillBadge(ctx, 0, -R + 12, "KIẾN HÔI · RỆP SÁP");
    drawPillBadge(ctx, 0, R - 12, modeT > 0.5 ? "CHẠY MẤT DÉP!" : "BẢO KÊ RỆP SÁP", modeT > 0.5 ? "#CFF5FF" : "#FFFFFF");
  } else if (mode === "shiny_orange") {
    drawPillBadge(ctx, 0, -R + 12, "TRÁI CAM SẠCH SÂU");
    drawPillBadge(ctx, 0, R - 12, "VỎ BÓNG · MÚI NGỌT", "#FFE58F");
  }

  ctx.restore();
}

/**
 * Screen-space puffy organic thought-cloud for twist_pesticide ("xịt thuốc hóa học -> kiến chết ráo").
 * Sized ~70% width (500px), sits safely below Top Title & above Subtitle.
 */
export function drawPesticideThoughtBubble(ctx, time, progress, openScale) {
  if (openScale <= 0.02) return;
  const cx = CANVAS_W / 2;
  const cy = 435;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(openScale, openScale);

  // Trailing thought puffs down toward Ông (cleanly clearing his raised hands!)
  ctx.fillStyle = "#FFFDF6";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  for (const [px, py, pr] of [[-78, 152, 19], [-98, 192, 12]]) {
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Organic multi-lobed puffy cloud silhouette (~500px wide x 270px tall)
  const lobes = [
    [-168, 12, 74], [-96, -68, 86], [8, -76, 92],
    [112, -56, 84], [174, 18, 72], [116, 78, 74],
    [0, 86, 84], [-112, 76, 76],
  ];
  // Outer outline pass
  ctx.fillStyle = OUTLINE;
  for (const [lx, ly, lr] of lobes) {
    ctx.beginPath();
    ctx.arc(lx, ly, lr + 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Warm interior cloud fill
  ctx.fillStyle = "#FFFDF6";
  for (const [lx, ly, lr] of lobes) {
    ctx.beginPath();
    ctx.arc(lx, ly, lr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(0, 8, 175, 86, 0, 0, Math.PI * 2);
  ctx.fill();

  // Inside thought cloud: Sprayer blasts toxic red mist -> weaver ants drop belly-up, pest bug wears cool shades!
  const sprayP = clamp((progress - 0.1) / 0.35, 0, 1);
  const deadP = clamp((progress - 0.36) / 0.45, 0, 1);

  // Branch line
  ctx.strokeStyle = "#8C5835";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-45, 28);
  ctx.lineTo(185, 28);
  ctx.stroke();

  // Sprayer on left blasting crimson cloud
  drawSprayer(ctx, -162, 16, { scale: 1.05, spraying: sprayP > 0.1, time });

  // 4 golden weaver ants flipping belly-up & falling with X eyes!
  for (let i = 0; i < 4; i++) {
    const ax = -28 + i * 44;
    const fall = easeOutQuart(clamp(deadP * 1.25 - i * 0.08, 0, 1));
    const ay = 14 + fall * (42 + (i % 2) * 14);
    drawWeaverAnt(ctx, ax, ay, 1.48, 1, time, { dead: fall > 0.15, phase: i });
  }

  // Smug green stink bug on right wearing cool dark sunglasses ("trước cả sâu!")
  drawStinkBug(ctx, 148, 0, 1.52, -1, time);
  // Crisp sunglasses on the bug's head
  ctx.fillStyle = "#1E1E24";
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 1.6;
  ctx.fillRect(104, -12, 19, 9);
  ctx.strokeRect(104, -12, 19, 9);

  // Crisp bottom label inside cloud
  drawPillBadge(ctx, 0, 112, deadP > 0.2 ? "KIẾN CHẾT RÁO TRƯỚC CẢ SÂU!" : "XỊT THUỐC HÓA HỌC", "#FFE3E3", "#B82214");

  ctx.restore();
}

/**
 * Screen-space 4-Node Circular Ecosystem Diagram for outro_cycle
 * (exact visual language of style_bible.jpg CYCLE DIAGRAM, positioned cleanly in the upper sky!).
 */
export function drawCycleDiagramHUD(ctx, time, revealTimes, closeScale = 1, closeAlpha = 1) {
  if (closeScale <= 0.02 || closeAlpha <= 0.01) return;

  const R = 54;
  const nodes = [
    { x: 192, y: 248, label: "ÔNG BẮC CẦU", t0: revealTimes[0], bg: "#FFEBA8", type: "bridge" },
    { x: 528, y: 248, label: "BÀ TREO MỒI", t0: revealTimes[1], bg: "#D4F1FF", type: "fish" },
    { x: 528, y: 422, label: "KIẾN GIỮ TRÁI", t0: revealTimes[2], bg: "#FFD6A5", type: "ant" },
    { x: 192, y: 422, label: "CÂY TRẢ CAM NGỌT", t0: revealTimes[3], bg: "#D7F5B8", type: "orange" },
  ];

  ctx.save();
  ctx.globalAlpha *= clamp(closeAlpha, 0, 1);
  if (closeScale < 0.999) {
    ctx.translate(CANVAS_W / 2, 335);
    ctx.scale(closeScale, closeScale);
    ctx.translate(-CANVAS_W / 2, -335);
  }

  // Curved golden arrows connecting nodes clockwise (draw behind nodes)
  const arrows = [
    { x0: 262, y0: 235, cx: 360, cy: 202, x1: 458, y1: 235, t0: revealTimes[1] },
    { x0: 540, y0: 312, cx: 566, cy: 335, x1: 540, y1: 358, t0: revealTimes[2] },
    { x0: 458, y0: 436, cx: 360, cy: 468, x1: 262, y1: 436, t0: revealTimes[3] },
    { x0: 180, y0: 358, cx: 154, cy: 335, x1: 180, y1: 312, t0: revealTimes[3] + 0.35 },
  ];

  for (const ar of arrows) {
    const p = clamp((time - ar.t0) / 0.28, 0, 1);
    if (p <= 0.01) continue;
    const ep = easeOutQuart(p);
    ctx.save();
    ctx.globalAlpha = ep;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 13;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(ar.x0, ar.y0);
    ctx.quadraticCurveTo(ar.cx, ar.cy, ar.x1, ar.y1);
    ctx.stroke();

    ctx.strokeStyle = "#FFD23F";
    ctx.lineWidth = 7.5;
    ctx.stroke();

    // Arrowhead at (x1, y1)
    const ang = Math.atan2(ar.y1 - ar.cy, ar.x1 - ar.cx);
    ctx.translate(ar.x1, ar.y1);
    ctx.rotate(ang);
    ctx.fillStyle = "#FFD23F";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(-10, -10);
    ctx.lineTo(-10, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 4 illustrated circular nodes with staggered easeOutBack pop-in!
  for (const n of nodes) {
    const p = clamp((time - n.t0) / 0.32, 0, 1);
    if (p <= 0.01) continue;
    const s = easeOutBack(p, 1.65);

    ctx.save();
    ctx.translate(n.x, n.y);
    ctx.scale(s, s);

    // Circle medallion
    ctx.fillStyle = n.bg;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Custom crisp vector icon clipped cleanly inside each circle medallion
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R - 4, 0, Math.PI * 2);
    ctx.clip();
    ctx.scale(0.88, 0.88);
    if (n.type === "bridge") {
      // Mini green branches + taut rope bridge + tiny ant
      ctx.fillStyle = "#57A652";
      ctx.beginPath();
      ctx.arc(-40, 6, 24, 0, Math.PI * 2);
      ctx.arc(40, 6, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#D49B42";
      ctx.lineWidth = 5.0;
      ctx.beginPath();
      ctx.moveTo(-30, -2);
      ctx.quadraticCurveTo(0, 16, 30, -2);
      ctx.stroke();
      drawWeaverAnt(ctx, 0, -2, 1.05, 1, time);
    } else if (n.type === "fish") {
      // Compact hanging fish icon centered inside circle
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.lineTo(0, -18);
      ctx.stroke();
      ctx.fillStyle = "#88C5E8";
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.bezierCurveTo(18, -6, 19, 18, 0, 32);
      ctx.bezierCurveTo(-19, 18, -18, -6, 0, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#5EA3CC";
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(-12, -28);
      ctx.lineTo(12, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(5, 19, 2.4, 0, Math.PI * 2);
      ctx.fill();
      drawWeaverAnt(ctx, -18, 6, 0.85, 1, time, { phase: 0.4 });
      drawWeaverAnt(ctx, 18, 12, 0.85, -1, time, { phase: 2.1 });
    } else if (n.type === "ant") {
      drawWeaverAnt(ctx, 0, 4, 2.15, 1, time, { angry: false, salute: true });
    } else if (n.type === "orange") {
      drawOrangeFruit(ctx, 0, 4, 34, time, { sparkle: true });
    }
    ctx.restore();

    // Crisp yellow-stroke badge right under each circle (+25% larger for mobile readability!)
    ctx.font = "900 20px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 6.2;
    ctx.strokeStyle = OUTLINE;
    ctx.strokeText(n.label, 0, R + 16);
    ctx.fillStyle = "#FFE156";
    ctx.fillText(n.label, 0, R + 16);

    ctx.restore();
  }

  ctx.restore();
}
