import {
  CANVAS_W,
  CANVAS_H,
  GROUND_Y,
  OUTLINE,
  STROKE_W,
  CREAM_WHITE,
  CEL_SHADOW,
  drawContactShadow,
} from "../../../src/theme/palette.js";
import {
  clamp,
  lerp,
  smoothstep,
  easeOutBack,
  easeOutQuart,
  easeOutCubic,
  dampedSettle,
  mulberry32,
} from "../../../src/engine/math.js";

// Shared Unified World Space coordinates for Episode 3 (Northern Rice–Rươi Paddy)
// Left Bank: ..620 | Sunken Paddy: 620..1690 | Grassy Right Dyke Bank: 1690..1875 | Open Culvert Sluice: 1875..2015 | Brackish River: 2015..
export const PADDY = { x0: 620, x1: 1690, mudY: 786, burrowBottomY: 904 };
export const DYKE = { x0: 1690, x1: 1875 };
export const SLUICE = { x0: 1875, x1: 2015, floorY: 794 };
export const RIVER = { x0: 2015, x1: 3150, bedY: 918 };

// Pre-seeded organic cutaway soil blotches & pebbles (NO black outlines — Sunlit Editorial!)
const SOIL_BLOTCHES = (() => {
  const rng = mulberry32(30301);
  const arr = [];
  for (let i = 0; i < 165; i++) {
    arr.push({
      x: -900 + rng() * 4400,
      y: GROUND_Y + 62 + rng() * 880,
      rx: 20 + rng() * 48,
      ry: 8 + rng() * 18,
      dark: rng() > 0.45,
    });
  }
  return arr;
})();

const SOIL_PEBBLES = (() => {
  const rng = mulberry32(30309);
  const arr = [];
  for (let i = 0; i < 95; i++) {
    arr.push({
      x: -850 + rng() * 4300,
      y: GROUND_Y + 70 + rng() * 820,
      rx: 5 + rng() * 9,
      ry: 3.5 + rng() * 5.2,
      rot: (rng() - 0.5) * 0.9,
      light: rng() > 0.48,
    });
  }
  return arr;
})();

// Pre-seeded organic rice clumps across PADDY (Back layer 0.85x & Front layer 1.0x)
const BACK_RICE_CLUMPS = (() => {
  const rng = mulberry32(31102);
  const arr = [];
  let x = PADDY.x0 + 28;
  while (x < PADDY.x1 - 24) {
    arr.push({
      x,
      h: 74 + rng() * 24,
      spread: 20 + rng() * 12,
      blades: 5 + Math.floor(rng() * 3),
      phase: rng() * 6.28,
      lean: (rng() - 0.5) * 6,
    });
    x += 34 + rng() * 18;
  }
  return arr;
})();

const FRONT_RICE_CLUMPS = (() => {
  const rng = mulberry32(31199);
  const arr = [];
  let x = PADDY.x0 + 42;
  while (x < PADDY.x1 - 30) {
    arr.push({
      x,
      h: 88 + rng() * 26,
      spread: 24 + rng() * 14,
      blades: 6 + Math.floor(rng() * 3),
      phase: rng() * 6.28,
      lean: (rng() - 0.5) * 7,
    });
    x += 40 + rng() * 22;
  }
  return arr;
})();

// Pre-seeded underground mud burrows across PADDY (soft silt chambers, zero black outlines!)
export const BURROWS = (() => {
  const rng = mulberry32(32211);
  const arr = [];
  const xs = [715, 845, 975, 1105, 1235, 1365, 1495, 1615];
  for (let i = 0; i < xs.length; i++) {
    arr.push({
      x: xs[i] + (rng() - 0.5) * 22,
      depth: 58 + rng() * 36,
      rx: 34 + rng() * 14,
      ry: 16 + rng() * 6,
      neckCurve: (rng() - 0.5) * 22,
      hasCay: i % 3 === 1,
      wormColor: i % 2 === 0 ? "coral" : "jade",
      phase: rng() * 6.28,
    });
  }
  return arr;
})();

const GRASS_TUFTS = (() => {
  const rng = mulberry32(33307);
  const arr = [];
  for (const [a, b] of [[-500, PADDY.x0 - 14], [DYKE.x0 + 12, DYKE.x1 - 12]]) {
    for (let x = a; x < b; x += 42 + rng() * 32) {
      arr.push({ x, h: 9 + rng() * 8, lean: (rng() - 0.5) * 5, phase: rng() * 6.28 });
    }
  }
  return arr;
})();

/**
 * Layer 1B: Soft atmospheric Northern village horizon — bamboo groves (lũy tre) & distant red-tiled roofs.
 * ZERO black outlines (Sunlit Editorial line hierarchy!).
 */
export function drawVillageHorizon(ctx, theme, time) {
  ctx.save();
  const sway = Math.sin(time * 1.4) * 3;
  const bambooClusters = [
    { x: 160, h: 125, s: 1.0 },
    { x: 240, h: 108, s: 0.9 },
    { x: 980, h: 98, s: 0.82 },
    { x: 1055, h: 112, s: 0.88 },
    { x: 2290, h: 115, s: 0.92 },
    { x: 2375, h: 96, s: 0.82 },
  ];

  // Soft distant Northern red-tiled village roofs nestled behind bamboo
  for (const [rx, ry, rw] of [[205, GROUND_Y - 12, 86], [1020, GROUND_Y - 10, 74]]) {
    ctx.fillStyle = theme.nightMix > 0.3 ? "#A68E7A" : "#EFE3CC";
    ctx.fillRect(rx - rw * 0.4, ry - 36, rw * 0.8, 38);
    ctx.fillStyle = theme.nightMix > 0.3 ? "#8D4E42" : "#CE664E";
    ctx.beginPath();
    ctx.moveTo(rx - rw * 0.56, ry - 34);
    ctx.lineTo(rx, ry - 64);
    ctx.lineTo(rx + rw * 0.56, ry - 34);
    ctx.closePath();
    ctx.fill();
  }

  // Soft atmospheric bamboo stalks & feathery foliage (no outline!)
  for (const b of bambooClusters) {
    ctx.strokeStyle = theme.nightMix > 0.3 ? "#4E7858" : "#78B87E";
    ctx.lineWidth = 4.5 * b.s;
    ctx.lineCap = "round";
    for (const ox of [-14, 0, 13]) {
      ctx.beginPath();
      ctx.moveTo(b.x + ox, GROUND_Y - 4);
      ctx.quadraticCurveTo(b.x + ox + sway * 0.5, GROUND_Y - b.h * 0.55, b.x + ox * 1.4 + sway, GROUND_Y - b.h);
      ctx.stroke();
    }
    ctx.fillStyle = theme.nightMix > 0.3 ? "#497455" : "#7AC27B";
    for (const [lx, ly, lr] of [
      [-18, -b.h * 0.85, 24],
      [6, -b.h * 0.95, 28],
      [24, -b.h * 0.78, 22],
    ]) {
      ctx.beginPath();
      ctx.ellipse(b.x + lx + sway, GROUND_Y + ly, lr * b.s, lr * 0.52 * b.s, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Cozy wooden riverside watch-hut (chòi canh rươi) on Left Bank (`x = 315`) with reed sleeping mat & Northern teapot!
 */
export function drawWatchHut(ctx, x, groundY, time, opts = {}) {
  const { showMat = false, snoozing = false, lanternGlow = 0 } = opts;
  ctx.save();
  ctx.translate(x, groundY);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  drawContactShadow(ctx, 0, 2, 92, 10, 0.2);

  // Back wall slats
  ctx.fillStyle = "#B8844E";
  ctx.beginPath();
  ctx.roundRect(-64, -130, 128, 122, 6);
  ctx.fill();
  ctx.stroke();

  // Soft interior shadow
  ctx.fillStyle = "rgba(44, 34, 30, 0.16)";
  ctx.fillRect(-62, -128, 124, 36);

  // Sturdy bamboo corner posts
  ctx.fillStyle = "#8C5D32";
  for (const px of [-72, 62]) {
    ctx.beginPath();
    ctx.roundRect(px, -138, 10, 138, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Raised wooden porch bench
  ctx.fillStyle = "#D49B54";
  ctx.beginPath();
  ctx.roundRect(-78, -22, 156, 16, 4);
  ctx.fill();
  ctx.stroke();

  // Warm sloped thatched roof (curved silhouette + cel-shading)
  ctx.fillStyle = "#D8B45C";
  ctx.beginPath();
  ctx.moveTo(-102, -124);
  ctx.quadraticCurveTo(0, -198, 102, -124);
  ctx.quadraticCurveTo(0, -114, -102, -124);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = CEL_SHADOW;
  ctx.fillRect(-105, -138, 210, 26);
  ctx.restore();
  ctx.stroke();

  // Hanging lantern under eaves (glows softly during night/dawn oversleep scene)
  if (lanternGlow > 0.04) {
    const g = ctx.createRadialGradient(48, -92, 6, 48, -92, 68);
    g.addColorStop(0, `rgba(255, 224, 120, ${(0.55 * lanternGlow).toFixed(3)})`);
    g.addColorStop(1, "rgba(255, 224, 120, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(48, -92, 68, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(48, -124);
  ctx.lineTo(48, -102);
  ctx.stroke();
  ctx.fillStyle = lanternGlow > 0.1 ? "#FFE47A" : "#E5C57B";
  ctx.beginPath();
  ctx.roundRect(41, -102, 14, 18, 4);
  ctx.fill();
  ctx.stroke();

  // Reed mat (chiếu cói) & Northern ceramic teapot on grass right beside hut for twist_sun!
  if (showMat) {
    // Rolled-out reed mat + cute straw pillow on left end!
    ctx.fillStyle = "#E8D39A";
    ctx.beginPath();
    ctx.roundRect(76, -12, 134, 12, 4);
    ctx.fill();
    ctx.stroke();
    // Red woven mat end stripes
    ctx.fillStyle = "#D95D4E";
    ctx.fillRect(82, -11, 8, 10);
    ctx.fillRect(194, -11, 8, 10);
    // Cute woven straw pillow under Ông's head!
    ctx.fillStyle = "#F5E2B0";
    ctx.beginPath();
    ctx.roundRect(82, -23, 28, 12, 6);
    ctx.fill();
    ctx.stroke();

    // Ceramic brown teapot sitting cleanly at right edge of mat
    ctx.fillStyle = "#9A5236";
    ctx.beginPath();
    ctx.arc(192, -22, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(182, -24);
    ctx.lineTo(174, -29);
    ctx.moveTo(202, -26);
    ctx.quadraticCurveTo(209, -22, 202, -17);
    ctx.stroke();
    ctx.fillStyle = "#B86A4B";
    ctx.beginPath();
    ctx.arc(192, -33, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Floating cartoon Zzz when Ông is sound asleep!
    if (snoozing) {
      ctx.font = "900 22px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
      ctx.textAlign = "center";
      for (let i = 0; i < 3; i++) {
        const zp = (time * 0.75 + i * 0.33) % 1;
        const zx = 132 + i * 16 + Math.sin(time * 3 + i) * 5;
        const zy = -56 - zp * 54;
        ctx.save();
        ctx.globalAlpha = Math.sin(zp * Math.PI);
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = OUTLINE;
        ctx.strokeText("Z", zx, zy);
        ctx.fillStyle = CREAM_WHITE;
        ctx.fillText("Z", zx, zy);
        ctx.restore();
      }
    }
  }

  ctx.restore();
}

/**
 * Draw an adorable segmented Vietnamese rươi worm (coral-red or jade-green)!
 * Used at real world scale in burrows/paddy AND inside HUD badges/clouds.
 */
export function drawRuoiWorm(ctx, x, y, scale = 1, angle = 0, time = 0, opts = {}) {
  const {
    color = "coral",
    sleeping = false,
    dead = false,
    panic = false,
    inspector = false,
    phase = 0,
    wiggleAmp = 3.2,
  } = opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const bodyCol = color === "jade" ? "#3EB489" : "#EE6A5B";
  const hiCol = color === "jade" ? "#7CE0B6" : "#FF9B8C";
  const segCount = 6;
  const pts = [];
  for (let i = 0; i < segCount; i++) {
    const t = i / (segCount - 1);
    const sx = lerp(14, -18, t);
    const sy = dead
      ? Math.sin(i * 0.8) * 1.5
      : Math.sin(time * (sleeping ? 2.2 : panic ? 18 : 8.5) + phase - i * 0.85) * wiggleAmp * (0.35 + t * 0.85);
    pts.push([sx, sy]);
  }

  // Tiny soft parapodia bristles along flanks (signature rươi look!)
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  for (let i = 1; i < segCount - 1; i++) {
    const [px, py] = pts[i];
    ctx.beginPath();
    ctx.moveTo(px, py - 5);
    ctx.lineTo(px - 1, py - 8.5);
    ctx.moveTo(px, py + 5);
    ctx.lineTo(px - 1, py + 8.5);
    ctx.stroke();
  }

  // Smooth outlined segmented body from tail -> head
  for (let i = segCount - 1; i >= 0; i--) {
    const [px, py] = pts[i];
    const r = i === 0 ? 6.2 : lerp(5.6, 3.2, i / (segCount - 1));
    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Soft dorsal highlight
    ctx.fillStyle = hiCol;
    ctx.beginPath();
    ctx.ellipse(px, py - r * 0.34, r * 0.45, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cute expressive face on head (pts[0])
  const [hx, hy] = pts[0];
  ctx.save();
  ctx.translate(hx, hy);
  ctx.strokeStyle = OUTLINE;
  if (dead) {
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(3.8, 0.8);
    ctx.moveTo(3.8, -3);
    ctx.lineTo(0, 0.8);
    ctx.stroke();
  } else if (sleeping) {
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(2, -1, 2.2, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else {
    ctx.fillStyle = CREAM_WHITE;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(2.2, -1.6, panic ? 2.8 : 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(2.8, -1.6, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Optional tiny inspector cap + stern brow for Inspector Badge HUD!
  if (inspector) {
    ctx.fillStyle = "#3E6B48";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(0, -6.5, 6.2, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Visor brim
    ctx.fillStyle = "#2C4D34";
    ctx.beginPath();
    ctx.roundRect(-2, -7.2, 10.5, 2.8, 1.4);
    ctx.fill();
    ctx.stroke();
    // Gold cap star
    ctx.fillStyle = "#FFE066";
    ctx.beginPath();
    ctx.arc(1.5, -9.8, 1.8, 0, Math.PI * 2);
    ctx.fill();
    // Stern brow
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-0.5, -4.5);
    ctx.lineTo(4.6, -3.2);
    ctx.stroke();
  }

  // Startled red exclamation mark when hot sun blasts!
  if (panic) {
    ctx.fillStyle = "#FF4D42";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.5;
    ctx.font = "900 13px sans-serif";
    ctx.textAlign = "center";
    ctx.strokeText("!", 2, -11);
    ctx.fillText("!", 2, -11);
  }
  ctx.restore();

  ctx.restore();
}

/**
 * Draw a cute Northern marsh crab (con cáy) with stalked eyes & waving red pincers!
 */
export function drawCayCrab(ctx, x, y, scale = 1, dir = 1, time = 0, opts = {}) {
  const { sleeping = false, digging = false, phase = 0 } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // 6 tiny jointed crab legs
  for (let i = 0; i < 3; i++) {
    const wig = sleeping ? 0 : Math.sin(time * (digging ? 16 : 7) + phase + i * 1.5) * 2.5;
    const lx = -6 + i * 6;
    ctx.beginPath();
    ctx.moveTo(lx, 4);
    ctx.lineTo(lx - 4, 10 + wig);
    ctx.moveTo(lx + 1, 4);
    ctx.lineTo(lx + 5, 10 - wig);
    ctx.stroke();
  }

  // Waving unequal marsh-crab pincer arms!
  const wave = sleeping ? 0 : Math.sin(time * (digging ? 14 : 5) + phase) * 0.25;
  for (const [side, rBig] of [[-1, 5.5], [1, 4.2]]) {
    ctx.save();
    ctx.translate(side * 10, -2);
    ctx.rotate(side * (0.4 + wave));
    ctx.fillStyle = "#E87A4A";
    ctx.beginPath();
    ctx.arc(side * 4, -5, rBig, 0.25, Math.PI * 1.8);
    ctx.lineTo(side * 4, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Plump ochre-terracotta carapace
  ctx.fillStyle = "#C9613B";
  ctx.beginPath();
  ctx.ellipse(0, 0, 11.5, 8.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#E6835A";
  ctx.beginPath();
  ctx.ellipse(-2, -2.5, 5.2, 2.5, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Cute stalked eyes
  for (const ex of [-4.2, 4.2]) {
    ctx.beginPath();
    ctx.moveTo(ex, -7);
    ctx.lineTo(ex, -11.5);
    ctx.stroke();
    ctx.fillStyle = CREAM_WHITE;
    ctx.beginPath();
    ctx.arc(ex, -12.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (!sleeping) {
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(ex + 0.5, -12.5, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * Draw a single organic rice clump (either tall lush green, golden heavy panicles, or cut golden stubble!).
 * Supports back-layer darkening (`isBack: true`) for crisp 2.5D sandwich layering!
 */
function drawRiceClump(ctx, c, mudY, time, opts = {}) {
  const {
    stage = "green", // "stubble" | "green" | "golden"
    growth = 1.0,
    isBack = false,
    windStrength = 1.0,
    sparkle = false,
  } = opts;

  const hScale = stage === "stubble" ? 0.24 : clamp(growth, 0.05, 1.15);
  const depthScale = isBack ? 0.86 : 1.0;
  const h = c.h * hScale * depthScale;
  const sway = Math.sin(time * (2.2 + windStrength * 1.4) + c.phase) * (stage === "stubble" ? 1.2 : 5.5 * windStrength);
  const bladeCount = stage === "stubble" ? Math.min(3, c.blades) : c.blades;

  ctx.save();
  ctx.translate(c.x, mudY + (isBack ? -6 : 2));
  ctx.lineCap = "round";

  const stemCol =
    stage === "stubble"
      ? isBack ? "#B8893D" : "#D6A54B"
      : stage === "golden"
        ? isBack ? "#C49E3C" : "#E6BC45"
        : isBack ? "#45965C" : "#6FD165";

  // Draw individual swaying blades / stubble stalks
  for (let i = 0; i < bladeCount; i++) {
    const frac = bladeCount <= 1 ? 0 : (i / (bladeCount - 1)) * 2 - 1;
    const tipX = frac * c.spread * depthScale + c.lean + sway;
    const tipY = -h * (0.84 + (1 - Math.abs(frac)) * 0.2);

    if (!isBack) {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = stage === "stubble" ? 5.6 : 5.0;
      ctx.beginPath();
      ctx.moveTo(frac * 5, 0);
      ctx.quadraticCurveTo(frac * 10 + sway * 0.4, tipY * 0.55, tipX, tipY);
      ctx.stroke();
    }
    ctx.strokeStyle = stemCol;
    ctx.lineWidth = stage === "stubble" ? 3.0 : 2.8;
    ctx.beginPath();
    ctx.moveTo(frac * 5, 0);
    ctx.quadraticCurveTo(frac * 10 + sway * 0.4, tipY * 0.55, tipX, tipY);
    ctx.stroke();

    // Heavy drooping golden rice panicle heads in "golden" ripe stage!
    if (stage === "golden" && i % 2 === 0 && hScale > 0.7) {
      const droopX = tipX + (frac >= 0 ? 12 : -12) + sway * 0.3;
      const droopY = tipY + 13;
      ctx.strokeStyle = isBack ? "#B58D2D" : OUTLINE;
      ctx.lineWidth = isBack ? 4.5 : 6.2;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.quadraticCurveTo((tipX + droopX) * 0.5, tipY - 4, droopX, droopY);
      ctx.stroke();

      ctx.strokeStyle = isBack ? "#D4AE40" : "#FFD24C";
      ctx.lineWidth = 3.6;
      ctx.stroke();
    }
  }

  // Subtle golden sparkle above ripe organic rice!
  if (sparkle && !isBack && Math.sin(time * 5 + c.phase) > 0.72) {
    const sx = c.lean + sway;
    const sy = -h - 14;
    ctx.fillStyle = "#FFF5B8";
    ctx.beginPath();
    ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Layer 2: Back Bunds, Sluice Back Culvert, Water Bodies, and BACK Rice Stalks (2.5D Sandwich Layer 1).
 */
export function drawNorthernPaddyBack(ctx, theme, time, opts = {}) {
  const {
    riceStage = "green",
    riceGrowth = 1.0,
    windStrength = 1.0,
    paddyWaterY = 748,
    riverWaterY = 758,
    muddyWater = 0,
  } = opts;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Far-side bank behind paddy & river (warm muted silt wall, no hard outline)
  ctx.fillStyle = theme.soilWall || "#784C30";
  ctx.fillRect(PADDY.x0 - 8, GROUND_Y - 2, RIVER.x1 - PADDY.x0 + 16, 190);

  // Back Sluice Open Culvert Canal (spanning SLUICE.x0..SLUICE.x1 between Dyke & River!)
  ctx.fillStyle = "#5B544E";
  ctx.fillRect(SLUICE.x0 - 4, GROUND_Y + 2, SLUICE.x1 - SLUICE.x0 + 8, SLUICE.floorY - GROUND_Y + 14);
  // Water inside open sluice culvert trough connecting paddy water -> river!
  const canalY = Math.min(paddyWaterY, riverWaterY) + 4;
  ctx.fillStyle = theme.waterPond;
  ctx.fillRect(SLUICE.x0 - 4, canalY, SLUICE.x1 - SLUICE.x0 + 8, SLUICE.floorY - canalY + 6);

  // Back paddy water fill (blends cleanly toward brackish alluvial tone when stirred)
  const pGrad = ctx.createLinearGradient(0, paddyWaterY, 0, PADDY.mudY + 8);
  pGrad.addColorStop(0, muddyWater > 0.4 ? "#8AA896" : theme.waterPond);
  pGrad.addColorStop(1, muddyWater > 0.4 ? "#6D8272" : theme.waterPondDeep);
  ctx.fillStyle = pGrad;
  ctx.beginPath();
  ctx.moveTo(PADDY.x0 - 2, paddyWaterY);
  for (let x = PADDY.x0; x <= PADDY.x1; x += 28) {
    ctx.lineTo(x, paddyWaterY + Math.sin(x * 0.045 + time * 3.0) * 2.0);
  }
  ctx.lineTo(PADDY.x1 + 2, PADDY.mudY + 12);
  ctx.lineTo(PADDY.x0 - 2, PADDY.mudY + 12);
  ctx.closePath();
  ctx.fill();

  // Back river water fill (Northern brackish river on right!)
  const rGrad = ctx.createLinearGradient(0, riverWaterY, 0, RIVER.bedY + 8);
  rGrad.addColorStop(0, theme.waterRiver);
  rGrad.addColorStop(1, theme.waterRiverDeep);
  ctx.fillStyle = rGrad;
  ctx.beginPath();
  ctx.moveTo(RIVER.x0 - 4, riverWaterY);
  for (let x = RIVER.x0; x <= RIVER.x1; x += 32) {
    ctx.lineTo(x, riverWaterY + Math.sin(x * 0.04 + time * 2.6) * 2.6);
  }
  ctx.lineTo(RIVER.x1, RIVER.bedY + 14);
  ctx.lineTo(RIVER.x0 - 4, RIVER.bedY + 14);
  ctx.closePath();
  ctx.fill();

  // Soft tonal water shimmer streaks (NO black outline!)
  ctx.strokeStyle = "rgba(220, 249, 255, 0.42)";
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 6; i++) {
    const wx = RIVER.x0 + 45 + ((i * 118 + time * 18) % 620);
    const wy = riverWaterY + 24 + (i % 3) * 26;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + 36, wy);
    ctx.stroke();
  }

  // 2.5D Sandwich Layer 1: BACK rice clumps (0.86x, muted darker tone, behind swimming rươi!)
  for (const c of BACK_RICE_CLUMPS) {
    drawRiceClump(ctx, c, PADDY.mudY, time, {
      stage: riceStage,
      growth: riceGrowth,
      isBack: true,
      windStrength,
    });
  }

  ctx.restore();
}

/**
 * Layer 3B (MID): Live swimming rươi worms in paddy & flowing through open sluice into conical săm net!
 */
export function drawMidWaterFlowAndSamNet(ctx, time, opts = {}) {
  const {
    paddyWaterY = 748,
    riverWaterY = 758,
    gateOpen = 0, // 0..1
    flowDir = 0, // -1 (river -> paddy intake) | +1 (paddy -> river harvest) | 0
    showSamNet = false,
    samFullness = 0,
    surfaceRuoiProgress = 0, // 0..1 (emerge upward out of burrows!)
    diveProgress = 0, // 0..1 (rapidly dive back into mud when blazing sun hits!)
    sunPanic = false,
  } = opts;

  ctx.save();

  // 1. Conical bamboo/mesh SĂM RƯƠI net at right mouth of sluice (x = 2006 .. 2210)
  if (showSamNet) {
    const netX0 = SLUICE.x1 - 4;
    const netY = riverWaterY + 24;
    const netLen = 195;
    const sway = Math.sin(time * 5.2) * 5;
    const bulge = 14 + samFullness * 22;

    // Translucent fine mesh cone
    ctx.fillStyle = "rgba(250, 245, 234, 0.34)";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
    ctx.beginPath();
    ctx.moveTo(netX0, netY - 26);
    ctx.quadraticCurveTo(netX0 + netLen * 0.55, netY - 22 - bulge * 0.35, netX0 + netLen, netY - 8 + sway);
    ctx.quadraticCurveTo(netX0 + netLen + 14, netY + sway, netX0 + netLen, netY + 12 + sway);
    ctx.quadraticCurveTo(netX0 + netLen * 0.55, netY + 26 + bulge * 0.45, netX0, netY + 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fine crisscross mesh lines inside cone
    ctx.strokeStyle = "rgba(44, 34, 30, 0.25)";
    ctx.lineWidth = 1.4;
    for (let u = 0.2; u <= 0.85; u += 0.16) {
      const mx = netX0 + netLen * u;
      const halfH = lerp(24, 10, u);
      ctx.beginPath();
      ctx.moveTo(mx, netY - halfH + sway * u);
      ctx.lineTo(mx, netY + halfH + sway * u);
      ctx.stroke();
    }

    // Vibrant wriggling coral & jade rươi collected inside the tail of the săm net!
    const trapped = Math.floor(samFullness * 10);
    for (let i = 0; i < trapped; i++) {
      const rx = netX0 + netLen - 22 - (i % 5) * 14;
      const ry = netY + ((i % 3) - 1) * 7 + sway * 0.8;
      drawRuoiWorm(ctx, rx, ry, 0.72, 0.1 * ((i % 2) ? 1 : -1), time, {
        color: i % 2 === 0 ? "coral" : "jade",
        phase: i * 1.3,
        wiggleAmp: 2.2,
      });
    }

    // Wooden mouth hoop + crimson tie ribbon at tail
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(netX0, netY - 27);
    ctx.lineTo(netX0, netY + 29);
    ctx.stroke();
    ctx.fillStyle = "#E05A47";
    ctx.beginPath();
    ctx.arc(netX0 + netLen + 4, netY + 2 + sway, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 2. Continuous tidal water stream & foam arc through OPEN CULVERT — STRICT GATE INVARIANT (no leaks when gateOpen < 0.22!)
  if (gateOpen >= 0.22 && flowDir !== 0) {
    const strength = clamp((gateOpen - 0.22) / 0.78, 0, 1);
    const streamY = (paddyWaterY + riverWaterY) * 0.5 + 16;

    // Bright cyan-white rushing cascade visibly pouring across the open culvert mouth!
    ctx.fillStyle = `rgba(116, 224, 245, ${(0.72 * strength).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(SLUICE.x0 - 20, streamY - 12);
    ctx.quadraticCurveTo((SLUICE.x0 + SLUICE.x1) * 0.5, streamY - 10, SLUICE.x1 + 52, streamY + 4);
    ctx.lineTo(SLUICE.x1 + 52, streamY + 26);
    ctx.quadraticCurveTo((SLUICE.x0 + SLUICE.x1) * 0.5, streamY + 18, SLUICE.x0 - 20, streamY + 16);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = `rgba(240, 252, 255, ${(0.88 * strength).toFixed(3)})`;
    ctx.lineWidth = 5.5 * strength;
    for (let k = -1; k <= 1; k++) {
      const sy = streamY + k * 8;
      const dashShift = (time * 165 * flowDir) % 34;
      ctx.setLineDash([18, 16]);
      ctx.lineDashOffset = -dashShift;
      ctx.beginPath();
      ctx.moveTo(SLUICE.x0 - 25, sy);
      ctx.lineTo(SLUICE.x1 + 88, sy + (flowDir > 0 ? 8 : -4));
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Continuous pipeline of swimming vibrant coral & jade rươi flowing THROUGH culvert into săm net!
    if (flowDir > 0 && showSamNet) {
      for (let i = 0; i < 9; i++) {
        const u = ((time * 0.58 + i / 9) % 1 + 1) % 1;
        const wx = lerp(SLUICE.x0 - 15, SLUICE.x1 + 135, u);
        const wy = streamY + 2 + Math.sin(u * Math.PI * 3 + i) * 7;
        drawRuoiWorm(ctx, wx, wy, 1.02, 0.1, time, {
          color: i % 2 === 0 ? "coral" : "jade",
          phase: i * 1.7,
        });
      }
    }
  }

  // 3. Swimming surface rươi emerging up (mech_emerge) or nose-diving straight back into mud (twist_dive)!
  // Drawn large & vibrant (scale 1.15) with crisp surface ripples so every worm pops unmistakably on phone screens!
  if (surfaceRuoiProgress > 0.02) {
    const dv = easeOutQuart(clamp(diveProgress, 0, 1));
    for (let i = 0; i < BURROWS.length; i++) {
      const b = BURROWS[i];
      for (let j = 0; j < 2; j++) {
        const stagger = clamp(surfaceRuoiProgress * 1.25 - (i * 0.04 + j * 0.07), 0, 1);
        if (stagger <= 0.01) continue;
        const diveStagger = clamp(diveProgress * 1.32 - (i * 0.03 + j * 0.07), 0, 1);
        const dEased = easeOutQuart(diveStagger);

        const homeY = PADDY.mudY + b.depth - 4;
        const swimY = paddyWaterY + 3 + ((i + j) % 2) * 10;
        const wy = dv > 0.01
          ? lerp(swimY, homeY, dEased)
          : lerp(homeY, swimY, easeOutQuart(stagger));
        const wx = b.x + (j === 0 ? -16 : 20) + Math.sin(time * 2.4 + b.phase + j * 2) * (1 - dEased) * 20;
        const ang = dv > 0.04 && dEased < 0.92
          ? Math.PI * 0.5
          : stagger < 0.88 && dv <= 0.01
            ? -Math.PI * 0.45
            : Math.sin(time * 3 + i + j) * 0.16;

        if (wy < PADDY.mudY + 14) {
          // Subtle splash ripple right on water surface when worm emerges or plunges!
          if ((dEased > 0.06 && dEased < 0.65) || (stagger > 0.35 && stagger < 0.95 && dv <= 0.01)) {
            ctx.strokeStyle = "rgba(255, 255, 255, 0.68)";
            ctx.lineWidth = 2.0;
            ctx.beginPath();
            ctx.ellipse(wx, paddyWaterY + 1, 16, 4, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          drawRuoiWorm(ctx, wx, wy, 1.16, ang, time, {
            color: (i + j) % 2 === 0 ? "coral" : "jade",
            panic: sunPanic && dEased < 0.85,
            phase: b.phase + j * 1.9,
          });
        }
      }
    }
  }

  ctx.restore();
}

/**
 * Layer 4B (FRONT of Sluice — drawn AFTER swimming rươi so worms pass genuinely THROUGH culvert!).
 */
export function drawNorthernSluiceFront(ctx, theme, time, opts = {}) {
  const { gateOpen = 0 } = opts;
  const xMid = (SLUICE.x0 + SLUICE.x1) * 0.5;
  const gateLift = easeOutBack(clamp(gateOpen, 0, 1), 1.25) * 62;

  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Wooden plank gate sliding vertically inside open timber culvert frame
  const gateTop = GROUND_Y - 2 - gateLift;
  ctx.fillStyle = "#C9924A";
  ctx.beginPath();
  ctx.roundRect(xMid - 34, gateTop, 68, 66, 4);
  ctx.fill();
  ctx.stroke();

  // Horizontal wooden plank seams
  ctx.strokeStyle = "#8C5D32";
  ctx.lineWidth = 2.0;
  for (let py = gateTop + 16; py < gateTop + 60; py += 16) {
    ctx.beginPath();
    ctx.moveTo(xMid - 32, py);
    ctx.lineTo(xMid + 32, py);
    ctx.stroke();
  }
  // Vertical pull-handle pole on top of gate
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.fillStyle = "#A8743A";
  ctx.fillRect(xMid - 5, gateTop - 52, 10, 54);
  ctx.strokeRect(xMid - 5, gateTop - 52, 10, 54);

  // Sturdy wooden sluice catwalk bridge deck across open culvert (`SLUICE.x0..SLUICE.x1`) so Ông stands securely!
  ctx.fillStyle = "#C28B4E";
  ctx.beginPath();
  ctx.roundRect(SLUICE.x0 - 8, GROUND_Y - 12, SLUICE.x1 - SLUICE.x0 + 16, 14, 4);
  ctx.fill();
  ctx.stroke();

  // Heavy front timber sluice frame posts + overhead crossbeam (always in front of gate & stream!)
  ctx.fillStyle = "#8F5D34";
  for (const px of [xMid - 44, xMid + 32]) {
    ctx.beginPath();
    ctx.roundRect(px, GROUND_Y - 80, 12, 146, 3);
    ctx.fill();
    ctx.stroke();
  }
  // Top timber cap beam
  ctx.fillStyle = "#B37A42";
  ctx.beginPath();
  ctx.roundRect(xMid - 52, GROUND_Y - 90, 104, 15, 4);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Layer 6: FRONT Rice Clumps (2.5D Sandwich Layer 3), Translucent Front Water Wash,
 * 3-Tier Sunlit Editorial Deep Cutaway Earth, and Underground Mud Burrows with Living Rươi & Cáy!
 */
export function drawPaddyFrontAndCutaway(ctx, theme, time, opts = {}) {
  const {
    riceStage = "green",
    riceGrowth = 1.0,
    windStrength = 1.0,
    sparkleRice = false,
    paddyWaterY = 748,
    riverWaterY = 758,
    coolShadeAura = 0, // 0..1 (mech_shade: cool blue cushion under lush rice!)
    aerateActive = false, // mech_aerate: active burrowing + rising golden nutrient orbs!
    sleepingBurrows = true,
    burrowsEmpty = 0, // 0..1 (when rươi emerge up onto surface!)
    burrowTreasureGlow = 0, // 0..1 (golden glow inside burrows during setup_cutaway!)
    sunPanicDive = 0, // 0..1 (rươi diving back into burrows!)
  } = opts;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // 1. 2.5D Sandwich Layer 3: FRONT sunlit rice clumps (1.0x, crisp outline, right in front of water!)
  for (const c of FRONT_RICE_CLUMPS) {
    drawRiceClump(ctx, c, PADDY.mudY, time, {
      stage: riceStage,
      growth: riceGrowth,
      isBack: false,
      windStrength,
      sparkle: sparkleRice,
    });
  }

  // 2. Translucent front water wash (alpha 0.50) + delicate water surface shimmer (NO heavy black rim!)
  ctx.fillStyle = "rgba(62, 196, 223, 0.42)";
  ctx.beginPath();
  ctx.moveTo(PADDY.x0, paddyWaterY);
  for (let x = PADDY.x0; x <= PADDY.x1; x += 28) {
    ctx.lineTo(x, paddyWaterY + Math.sin(x * 0.045 + time * 3.0) * 2.0);
  }
  ctx.lineTo(PADDY.x1, PADDY.mudY + 4);
  ctx.lineTo(PADDY.x0, PADDY.mudY + 4);
  ctx.closePath();
  ctx.fill();

  // Delicate translucent white water surface highlight (alpha 0.62, NO black outline!)
  ctx.strokeStyle = "rgba(235, 252, 255, 0.62)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(PADDY.x0 + 4, paddyWaterY);
  for (let x = PADDY.x0 + 18; x <= PADDY.x1 - 4; x += 26) {
    ctx.lineTo(x, paddyWaterY + Math.sin(x * 0.045 + time * 3.0) * 2.0);
  }
  ctx.stroke();

  // Front river water wash
  ctx.fillStyle = "rgba(62, 196, 223, 0.40)";
  ctx.beginPath();
  ctx.moveTo(RIVER.x0, riverWaterY);
  for (let x = RIVER.x0; x <= RIVER.x1; x += 32) {
    ctx.lineTo(x, riverWaterY + Math.sin(x * 0.04 + time * 2.6) * 2.6);
  }
  ctx.lineTo(RIVER.x1, RIVER.bedY + 4);
  ctx.lineTo(RIVER.x0, RIVER.bedY + 4);
  ctx.closePath();
  ctx.fill();

  // 3. 3-Tier Sunlit Editorial Deep Cutaway Earth (TRUE OPEN CULVERT CUT through SLUICE.x0..SLUICE.x1!)
  const deepBottom = CANVAS_H + 1150;
  const traceEarth = () => {
    ctx.beginPath();
    ctx.moveTo(-1200, GROUND_Y);
    ctx.lineTo(PADDY.x0, GROUND_Y);
    ctx.lineTo(PADDY.x0 + 18, PADDY.mudY);
    ctx.lineTo(PADDY.x1 - 18, PADDY.mudY);
    ctx.lineTo(DYKE.x0, GROUND_Y);
    ctx.lineTo(DYKE.x1, GROUND_Y);
    ctx.lineTo(SLUICE.x0 + 8, SLUICE.floorY);
    ctx.lineTo(SLUICE.x1 - 8, SLUICE.floorY);
    ctx.lineTo(RIVER.x0 + 26, RIVER.bedY);
    ctx.lineTo(3800, RIVER.bedY);
    ctx.lineTo(3800, deepBottom);
    ctx.lineTo(-1200, deepBottom);
    ctx.closePath();
  };

  // Base warm terracotta (#B57245) transitioning smoothly to deep subtitle band (#7D4A2B)!
  const earthGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 340);
  earthGrad.addColorStop(0, theme.soilMid || "#B57245");
  earthGrad.addColorStop(0.55, theme.soilMid || "#B57245");
  earthGrad.addColorStop(1, theme.soilDeep || "#7D4A2B");
  ctx.fillStyle = earthGrad;
  traceEarth();
  ctx.fill();

  // Clipped interior earth details (NO black outlines on blotches/pebbles/burrows!)
  ctx.save();
  traceEarth();
  ctx.clip();

  // Tier 1: Moist rich topsoil band (~24px)
  ctx.fillStyle = theme.soilTop || "#8C5636";
  ctx.fillRect(-1200, GROUND_Y, 5000, 26);
  // Rich alluvial mud stratum right beneath paddy bed (PADDY.mudY .. PADDY.burrowBottomY + 26)
  ctx.fillStyle = "#7D4E31";
  ctx.fillRect(PADDY.x0 - 10, PADDY.mudY - 2, PADDY.x1 - PADDY.x0 + 20, 140);

  // Subtle soft organic soil blotches & tonal pebbles (NO black outline!)
  for (const b of SOIL_BLOTCHES) {
    ctx.fillStyle = b.dark ? (theme.soilBlotchDark || "#995D36") : (theme.soilBlotchLight || "#C9895B");
    ctx.globalAlpha = 0.42;
    ctx.beginPath();
    ctx.ellipse(b.x, b.y, b.rx, b.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.65;
  for (const p of SOIL_PEBBLES) {
    ctx.fillStyle = p.light ? "#D6A882" : "#8A5332";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.rx, p.ry, p.rot, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1.0;

  // Cool blue shade cushion right beneath lush rice canopy in mech_shade!
  if (coolShadeAura > 0.02) {
    const cg = ctx.createLinearGradient(0, PADDY.mudY - 12, 0, PADDY.burrowBottomY + 20);
    cg.addColorStop(0, `rgba(116, 214, 248, ${(0.34 * coolShadeAura).toFixed(3)})`);
    cg.addColorStop(1, "rgba(116, 214, 248, 0)");
    ctx.fillStyle = cg;
    ctx.fillRect(PADDY.x0, PADDY.mudY - 12, PADDY.x1 - PADDY.x0, 145);
  }

  // Soft underground alluvial mud burrows + living sleeping/digging rươi & cáy!
  for (let i = 0; i < BURROWS.length; i++) {
    const b = BURROWS[i];
    const cy = PADDY.mudY + b.depth;

    // Soft winding neck tunnel connecting paddy mud floor down to cozy chamber (NO black outline!)
    ctx.strokeStyle = "#5B3620";
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(b.x, PADDY.mudY - 2);
    ctx.quadraticCurveTo(b.x + b.neckCurve, PADDY.mudY + b.depth * 0.5, b.x, cy);
    ctx.stroke();

    // Cozy oval underground mud chamber
    ctx.fillStyle = "#5B3620";
    ctx.beginPath();
    ctx.ellipse(b.x, cy, b.rx, b.ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle warm golden treasure glow inside burrows during setup_cutaway!
    if (burrowTreasureGlow > 0.02) {
      const tg = ctx.createRadialGradient(b.x, cy, 4, b.x, cy, b.rx * 1.15);
      tg.addColorStop(0, `rgba(255, 224, 102, ${(0.45 * burrowTreasureGlow).toFixed(3)})`);
      tg.addColorStop(1, "rgba(255, 224, 102, 0)");
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.ellipse(b.x, cy, b.rx * 1.1, b.ry * 1.1, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Worms inside burrow (visible when NOT emerged onto surface, OR back inside after sunPanicDive!)
    const wormPresent = burrowsEmpty < 0.35 || sunPanicDive > 0.65;
    if (wormPresent) {
      const wiggle = aerateActive ? 4.4 : 2.0;
      const dx = aerateActive ? Math.sin(time * 5 + b.phase) * 8 : 0;
      drawRuoiWorm(ctx, b.x - 4 + dx, cy + 1, 0.82, aerateActive ? Math.sin(time * 4 + i) * 0.35 : 0.08, time, {
        color: b.wormColor,
        sleeping: sleepingBurrows && !aerateActive && sunPanicDive <= 0.05,
        phase: b.phase,
        wiggleAmp: wiggle,
      });

      // Cute sleeping zZz drifting softly above calm sleeping rươi in setup_burrows!
      if (sleepingBurrows && !aerateActive && i >= 3 && i <= 5) {
        const zp = (time * 0.65 + i * 0.31) % 1;
        ctx.save();
        ctx.globalAlpha = Math.sin(zp * Math.PI) * 0.85;
        ctx.fillStyle = CREAM_WHITE;
        ctx.font = "800 13px 'Nunito', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("z", b.x + 14, cy - 12 - zp * 16);
        ctx.restore();
      }
    }

    // Cute Northern marsh crab (con cáy) peeking inside every 3rd burrow!
    if (b.hasCay) {
      const cx = b.x + 14 + (aerateActive ? Math.cos(time * 4 + i) * 5 : 0);
      drawCayCrab(ctx, cx, cy + 2, 0.86, i % 2 === 0 ? 1 : -1, time, {
        sleeping: sleepingBurrows && !aerateActive,
        digging: aerateActive,
        phase: b.phase,
      });
    }

    // Rising aerated bubbles & golden organic humus orbs (mùn hữu cơ) feeding rice roots in mech_aerate!
    if (aerateActive) {
      for (let k = 0; k < 3; k++) {
        const bp = (time * 0.58 + i * 0.19 + k * 0.33) % 1;
        const bx = b.x + (k - 1) * 12 + Math.sin(bp * 8 + i) * 4;
        const by = lerp(cy - 6, PADDY.mudY - 4, bp);
        ctx.save();
        ctx.globalAlpha = Math.sin(bp * Math.PI) * 0.92;
        ctx.fillStyle = k === 1 ? "#A7F0FF" : "#FFE066";
        ctx.beginPath();
        ctx.arc(bx, by, k === 1 ? 3.5 : 4.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  ctx.restore();

  // Crisp outline tracing raised banks, paddy bed & open sluice culvert floor
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(-1200, GROUND_Y);
  ctx.lineTo(PADDY.x0, GROUND_Y);
  ctx.lineTo(PADDY.x0 + 18, PADDY.mudY);
  ctx.lineTo(PADDY.x1 - 18, PADDY.mudY);
  ctx.lineTo(DYKE.x0, GROUND_Y);
  ctx.lineTo(DYKE.x1, GROUND_Y);
  ctx.lineTo(SLUICE.x0 + 8, SLUICE.floorY);
  ctx.lineTo(SLUICE.x1 - 8, SLUICE.floorY);
  ctx.lineTo(RIVER.x0 + 26, RIVER.bedY);
  ctx.lineTo(3800, RIVER.bedY);
  ctx.stroke();

  // Lush rounded green grass caps along Left Bank & Right Dyke Bank (NOT covering open sluice culvert!)
  for (const [gx0, gx1] of [[-1200, PADDY.x0 + 4], [DYKE.x0 - 2, DYKE.x1 + 2]]) {
    ctx.fillStyle = theme.grass;
    ctx.beginPath();
    ctx.roundRect(gx0, GROUND_Y - 11, gx1 - gx0, 22, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = theme.grassDark;
    ctx.fillRect(gx0 + 6, GROUND_Y + 4, gx1 - gx0 - 12, 5);
  }

  // Living swaying grass tufts
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  for (const g of GRASS_TUFTS) {
    const sway = Math.sin(time * 2.3 + g.phase) * 2.5;
    ctx.beginPath();
    ctx.moveTo(g.x, GROUND_Y - 10);
    ctx.quadraticCurveTo(g.x + g.lean + sway, GROUND_Y - 10 - g.h * 0.6, g.x + g.lean * 1.4 + sway, GROUND_Y - 10 - g.h);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Traditional wooden Vietnamese hand plow (cày gỗ) with optional "VỤ 2!" sign (hook_plow & outro_loop).
 */
export function drawHandPlow(ctx, x, y, opts = {}) {
  const { angle = 0, scale = 1, showTag = true, crossedOut = false } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Curved wooden plow beam
  ctx.fillStyle = "#B57B42";
  ctx.beginPath();
  ctx.moveTo(-36, -6);
  ctx.quadraticCurveTo(0, -18, 42, -4);
  ctx.lineTo(40, 5);
  ctx.quadraticCurveTo(0, -8, -36, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rear upright plow handle
  ctx.fillStyle = "#9A6232";
  ctx.beginPath();
  ctx.roundRect(-34, -38, 10, 48, 4);
  ctx.fill();
  ctx.stroke();

  // Curved steel plowshare blade at front bottom
  ctx.fillStyle = "#B8C4CC";
  ctx.beginPath();
  ctx.moveTo(2, 2);
  ctx.quadraticCurveTo(18, 22, 42, 22);
  ctx.lineTo(24, 30);
  ctx.quadraticCurveTo(6, 26, -8, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Optional crisp "VỤ 2!" cream tag tied to handle
  if (showTag) {
    ctx.fillStyle = "#FFF3C4";
    ctx.beginPath();
    ctx.roundRect(-52, -62, 54, 24, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#C93224";
    ctx.font = "900 13px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("VỤ 2!", -25, -49.5);
  }

  if (crossedOut) {
    ctx.strokeStyle = "#E63946";
    ctx.lineWidth = 5.2;
    ctx.beginPath();
    ctx.arc(0, -8, 36, 0, Math.PI * 2);
    ctx.moveTo(-25, -33);
    ctx.lineTo(25, 17);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Bamboo long-handle scoop net (vợt rươi) + comic pink splat ("VỠ BỤNG!") when Ông scoops too rough!
 */
export function drawScoopNet(ctx, x, y, opts = {}) {
  const { angle = 0, scale = 1, splatP = 0, time = 0 } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Bamboo pole handle
  ctx.fillStyle = "#D4A453";
  ctx.beginPath();
  ctx.roundRect(-58, -4, 96, 8, 4);
  ctx.fill();
  ctx.stroke();

  // Oval wire/bamboo mesh scoop hoop
  ctx.fillStyle = "rgba(250, 245, 234, 0.55)";
  ctx.beginPath();
  ctx.ellipse(54, 0, 22, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Fine mesh grid
  ctx.strokeStyle = "rgba(44, 34, 30, 0.25)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(42, -13);
  ctx.lineTo(42, 13);
  ctx.moveTo(54, -15);
  ctx.lineTo(54, 15);
  ctx.moveTo(66, -13);
  ctx.lineTo(66, 13);
  ctx.moveTo(35, 0);
  ctx.lineTo(73, 0);
  ctx.stroke();

  // Comic pink milky rươi splat burst ("vỡ bụng nát bét!") — scaled +30% for crisp visual comedy!
  if (splatP > 0.04) {
    const sp = easeOutBack(clamp(splatP, 0, 1), 1.55) * 1.32;
    ctx.save();
    ctx.translate(54, -14);
    ctx.scale(sp, sp);
    ctx.fillStyle = "#FF8B7D";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    const lobes = 10;
    for (let i = 0; i < lobes * 2; i++) {
      const a = (i * Math.PI) / lobes + Math.sin(time * 8) * 0.05;
      const rad = i % 2 === 0 ? 30 : 14;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Comic milky droplets + "BẸP!" pop text
    ctx.fillStyle = "#FFF0DB";
    ctx.beginPath();
    ctx.arc(-10, -7, 5.5, 0, Math.PI * 2);
    ctx.arc(11, 5, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = "900 17px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 4.6;
    ctx.strokeStyle = OUTLINE;
    ctx.strokeText("BẸP!", 0, -2);
    ctx.fillStyle = "#FFE659";
    ctx.fillText("BẸP!", 0, -2);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Woven Northern bamboo basket overflowing with detailed red & green rươi worms (NO crude ovals!).
 */
export function drawRuoiBasket(ctx, x, y, scale = 1, opts = {}) {
  const { time = 0, fullness = 1.0, empty = false, label = "" } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineJoin = "round";

  drawContactShadow(ctx, 0, 12, 30, 6, 0.22);

  // Mound of detailed wriggling coral & jade rươi peeking over basket rim
  if (!empty && fullness > 0.1) {
    const wormSpots = [
      [-14, -20, "coral", -0.2],
      [10, -21, "jade", 0.25],
      [-2, -26, "coral", 0.05],
      [14, -15, "coral", -0.35],
      [-12, -14, "jade", 0.3],
    ];
    for (let i = 0; i < Math.ceil(wormSpots.length * clamp(fullness, 0, 1)); i++) {
      const [wx, wy, col, ang] = wormSpots[i];
      drawRuoiWorm(ctx, wx, wy, 0.72, ang, time, { color: col, phase: i * 1.4, wiggleAmp: 2.0 });
    }
  }

  // Woven trapezoid bamboo basket body + cel shading
  ctx.fillStyle = "#CFA052";
  ctx.beginPath();
  ctx.moveTo(-29, -14);
  ctx.lineTo(29, -14);
  ctx.lineTo(20, 12);
  ctx.lineTo(-20, 12);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = CEL_SHADOW;
  ctx.fillRect(-30, -16, 16, 32);
  ctx.restore();
  ctx.stroke();

  // Bamboo weave strips
  ctx.strokeStyle = "#8C6228";
  ctx.lineWidth = 1.8;
  for (let wx = -15; wx <= 15; wx += 10) {
    ctx.beginPath();
    ctx.moveTo(wx, -12);
    ctx.lineTo(wx * 0.76, 10);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-25, -4);
  ctx.lineTo(25, -4);
  ctx.moveTo(-22, 4);
  ctx.lineTo(22, 4);
  ctx.stroke();

  // Rim hoop
  ctx.fillStyle = "#E4B86A";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-32, -18, 64, 8, 4);
  ctx.fill();
  ctx.stroke();

  if (label) {
    ctx.fillStyle = "#FFF7DC";
    ctx.beginPath();
    ctx.roundRect(-36, -6, 72, 20, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#2C221E";
    ctx.font = "900 12px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 0, 4.5);
  }

  ctx.restore();
}

/**
 * Soft blazing diagonal sun rays (NO black outlines!) for summer shade & morning overheat scenes.
 */
export function drawBlazingSunRays(ctx, time, intensity) {
  if (intensity <= 0.02) return;
  ctx.save();
  const pulse = 0.85 + Math.sin(time * 5.2) * 0.15;
  const g = ctx.createLinearGradient(640, 80, 180, 740);
  g.addColorStop(0, `rgba(255, 226, 108, ${(0.34 * intensity * pulse).toFixed(3)})`);
  g.addColorStop(0.65, `rgba(255, 198, 72, ${(0.14 * intensity * pulse).toFixed(3)})`);
  g.addColorStop(1, "rgba(255, 198, 72, 0)");

  ctx.fillStyle = g;
  const bands = [
    [660, 60, 110, 740, 230, 740],
    [660, 60, 310, 740, 445, 740],
    [660, 60, 520, 740, 660, 740],
  ];
  for (const [sx, sy, x1, y1, x2, y2] of bands) {
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Sweeping Northern autumn "gió heo may" wind ribbons + soft overcast sky clouds & drifting golden leaves!
 */
export function drawHeoMayWind(ctx, time, intensity) {
  if (intensity <= 0.02) return;
  ctx.save();

  // Soft autumn clouds veiling top sky cleanly
  ctx.save();
  ctx.globalAlpha = clamp(intensity * 0.86, 0, 0.86);
  for (const [cx, cy, s, col] of [
    [130, 82, 1.35, "#9BB0C2"],
    [390, 68, 1.5, "#8FA6BA"],
    [625, 84, 1.48, "#94AAC0"],
  ]) {
    const px = cx + Math.sin(time * 0.5 + cx) * 14;
    ctx.save();
    ctx.translate(px, cy - (1 - intensity) * 42);
    ctx.scale(s, s);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-62, 18);
    ctx.bezierCurveTo(-70, 16, -68, -6, -44, -10);
    ctx.bezierCurveTo(-34, -32, 4, -34, 18, -12);
    ctx.bezierCurveTo(42, -16, 62, -2, 58, 18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Graceful swirling cream-cyan wind curls (NO black outline!)
  ctx.strokeStyle = `rgba(245, 252, 255, ${(0.58 * intensity).toFixed(3)})`;
  ctx.lineWidth = 4.2;
  ctx.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const wy = 230 + i * 145;
    const wx = ((CANVAS_W + 240) - ((time * (210 + i * 28) + i * 240) % (CANVAS_W + 460)));
    ctx.beginPath();
    ctx.moveTo(wx + 150, wy);
    ctx.bezierCurveTo(wx + 85, wy - 20, wx + 40, wy + 22, wx - 16, wy - 2);
    ctx.quadraticCurveTo(wx - 34, wy - 14, wx - 20, wy - 26);
    ctx.stroke();
  }

  // Drifting golden autumn leaves
  const rng = mulberry32(3901);
  for (let i = 0; i < 10; i++) {
    const lx = ((CANVAS_W + 120) - ((time * (145 + rng() * 90) + rng() * 800) % (CANVAS_W + 240)));
    const ly = 190 + rng() * 520 + Math.sin(time * 4 + i) * 18;
    ctx.save();
    ctx.globalAlpha = intensity * 0.9;
    ctx.translate(lx, ly);
    ctx.rotate(time * 2.5 + i);
    ctx.fillStyle = i % 2 === 0 ? "#F2A83B" : "#E07A42";
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// ============================================================================
// SCREEN-SPACE HUD OVERLAYS (Bold mobile labels 20–22px + Unified Group Exit!)
// ============================================================================

function drawHudPill(ctx, cx, cy, text, bg = CREAM_WHITE, textColor = "#2C221E") {
  ctx.save();
  ctx.font = "900 21px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
  const w = Math.max(190, ctx.measureText(text).width + 40);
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
 * Magnifying Glass HUD for mech_rice ("GẠO BÃI RƯƠI THƠM DẺO · KHÔNG PHÂN HÓA HỌC").
 */
export function drawRiceBowlMagnifierHUD(ctx, time, modeT, groupScale, groupAlpha) {
  if (groupScale <= 0.02 || groupAlpha <= 0.01) return;
  const cx = CANVAS_W / 2;
  const cy = 515;
  const R = 196;

  ctx.save();
  ctx.globalAlpha *= clamp(groupAlpha, 0, 1);
  ctx.translate(cx, cy);
  ctx.scale(groupScale, groupScale);

  // Brass/wooden handle
  ctx.save();
  ctx.rotate(0.76);
  ctx.fillStyle = "#B87A3B";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.roundRect(R - 6, -17, 118, 34, 15);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#E6B03C";
  ctx.fillRect(R - 4, -19, 24, 38);
  ctx.strokeRect(R - 4, -19, 24, 38);
  ctx.restore();

  // Warm sunlit backdrop inside lens
  const bg = ctx.createRadialGradient(0, -10, 18, 0, 0, R);
  bg.addColorStop(0, "#FFFBEF");
  bg.addColorStop(1, "#FBE8BA");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, R - 10, 0, Math.PI * 2);
  ctx.clip();

  // Traditional Northern blue-rimmed ceramic bowl brimming with fluffy white rice!
  ctx.save();
  ctx.translate(-58, 30);
  ctx.scale(0.92, 0.92);
  // Fluffy rice mound
  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.arc(0, -18, 66, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle pearly rice grain highlights
  ctx.fillStyle = "#EFE6D4";
  for (const [gx, gy] of [[-26, -42], [-6, -54], [18, -46], [30, -30], [-14, -28], [10, -32]]) {
    ctx.beginPath();
    ctx.ellipse(gx, gy, 8, 4.5, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rising warm aromatic steam curls
  ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
  ctx.lineWidth = 4.5;
  ctx.lineCap = "round";
  for (let i = -1; i <= 1; i++) {
    const sy = -96 - ((time * 28 + i * 15) % 24);
    ctx.beginPath();
    ctx.moveTo(i * 26, -78);
    ctx.quadraticCurveTo(i * 26 - 10, sy + 18, i * 26 + 6, sy);
    ctx.stroke();
  }

  // Ceramic bowl body
  ctx.fillStyle = "#569CD6";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-74, -18);
  ctx.lineTo(74, -18);
  ctx.quadraticCurveTo(68, 42, 32, 50);
  ctx.lineTo(-32, 50);
  ctx.quadraticCurveTo(-68, 42, -74, -18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Cream decorative bowl stripe
  ctx.fillStyle = CREAM_WHITE;
  ctx.fillRect(-66, -6, 132, 12);
  ctx.strokeRect(-66, -6, 132, 12);
  ctx.restore();

  // Literal Negation: Crossed-out chemical NPK fertilizer sack popping cleanly on right ("chẳng cần phân hóa học")!
  const sackPop = easeOutBack(clamp((modeT - 0.38) / 0.28, 0, 1), 1.5);
  if (sackPop > 0.02) {
    ctx.save();
    ctx.translate(96, 32);
    ctx.scale(sackPop * 0.92, sackPop * 0.92);
    ctx.fillStyle = "#E0D6C5";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-34, -44, 68, 82, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#B83B32";
    ctx.font = "900 20px 'Nunito', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("NPK", 0, -4);
    ctx.font = "800 11px 'Nunito', sans-serif";
    ctx.fillText("HÓA HỌC", 0, 16);

    // Bold crimson prohibition circle + slash!
    ctx.strokeStyle = "#E63946";
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.arc(0, -2, 46, 0, Math.PI * 2);
    ctx.moveTo(-32, -34);
    ctx.lineTo(32, 30);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();

  // Golden brass rim
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#E8B43C";
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.stroke();

  // Bold mobile-readable top & bottom pills
  drawHudPill(ctx, 0, -R + 10, "GẠO BÃI RƯƠI HỮU CƠ");
  drawHudPill(ctx, 0, R - 10, modeT > 0.4 ? "KHÔNG PHÂN HÓA HỌC!" : "THƠM DẺO · SẠCH BONG", "#FFE58F");

  ctx.restore();
}

/**
 * Traditional Vietnamese Lunar Calendar HUD Card ("Tháng chín đôi mươi, tháng mười mùng năm").
 */
export function drawLunarCalendarHUD(ctx, time, progress, groupScale, groupAlpha) {
  if (groupScale <= 0.02 || groupAlpha <= 0.01) return;
  const cx = CANVAS_W / 2;
  const cy = 445;

  ctx.save();
  ctx.globalAlpha *= clamp(groupAlpha, 0, 1);
  ctx.translate(cx, cy);
  ctx.scale(groupScale, groupScale);

  // Two twin traditional red-header tear-off calendar pages side by side!
  const cards = [
    { x: -125, month: "THÁNG 9 ÂM", day: "20", sub: "ĐÔI MƯƠI", t0: 0.08 },
    { x: 125, month: "THÁNG 10 ÂM", day: "05", sub: "MÙNG NĂM", t0: 0.42 },
  ];

  for (const c of cards) {
    const p = easeOutBack(clamp((progress - c.t0) / 0.28, 0, 1), 1.45);
    if (p <= 0.02) continue;
    ctx.save();
    ctx.translate(c.x, 0);
    ctx.scale(p, p);

    // Card drop shadow
    ctx.fillStyle = "rgba(44, 34, 30, 0.22)";
    ctx.beginPath();
    ctx.roundRect(-102, -112, 208, 228, 18);
    ctx.fill();

    // Cream paper card body
    ctx.fillStyle = CREAM_WHITE;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.roundRect(-106, -118, 212, 232, 18);
    ctx.fill();
    ctx.stroke();

    // Festive vermilion calendar header bar
    ctx.fillStyle = "#D94336";
    ctx.beginPath();
    ctx.roundRect(-106, -118, 212, 54, [18, 18, 0, 0]);
    ctx.fill();
    ctx.stroke();

    // Twin brass hanging rings
    ctx.fillStyle = "#F5C542";
    for (const rx of [-54, 54]) {
      ctx.beginPath();
      ctx.arc(rx, -116, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Header text
    ctx.fillStyle = "#FFF8E1";
    ctx.font = "900 20px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(c.month, 0, -90);

    // Giant lunar date number + animated golden ring pulse!
    const pulse = 1 + Math.sin(time * 7 + c.x) * 0.05;
    ctx.save();
    ctx.translate(0, 8);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = "rgba(255, 217, 90, 0.32)";
    ctx.strokeStyle = "#F09D2B";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.arc(0, 0, 50, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#C92A2A";
    ctx.font = "900 62px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
    ctx.fillText(c.day, 0, 3);
    ctx.restore();

    // Folk phrase caption at bottom of page
    ctx.fillStyle = "#2C221E";
    ctx.font = "900 20px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
    ctx.fillText(c.sub, 0, 86);

    ctx.restore();
  }

  // Crisp autumn wind banner below both cards
  if (progress > 0.6) {
    const bp = easeOutBack(clamp((progress - 0.6) / 0.25, 0, 1), 1.4);
    ctx.save();
    ctx.translate(0, 152);
    ctx.scale(bp, bp);
    drawHudPill(ctx, 0, 0, "GIÓ HEO MAY · CỮ RƯƠI NỔI!", "#CFF2FF", "#1A4D6E");
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Inspector Rươi Medallion Badge HUD for twist_strict ("Rươi là thanh tra khó tính nhất đồng!").
 */
export function drawInspectorBadgeHUD(ctx, time, progress, groupScale, groupAlpha) {
  if (groupScale <= 0.02 || groupAlpha <= 0.01) return;
  const cx = CANVAS_W / 2;
  const cy = 435;

  ctx.save();
  ctx.globalAlpha *= clamp(groupAlpha, 0, 1);
  ctx.translate(cx, cy);
  ctx.scale(groupScale, groupScale);

  // Warm cream circular badge card with golden shield rim
  ctx.fillStyle = "#FFF9E6";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.0;
  ctx.beginPath();
  ctx.arc(0, 0, 134, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#E8B43C";
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.arc(0, 0, 123, 0, Math.PI * 2);
  ctx.stroke();

  // Giant stern cute Inspector Rươi framed strictly inside badge (world-scale discipline!)
  drawRuoiWorm(ctx, 6, -12, 3.6, -0.06, time, {
    color: "coral",
    inspector: true,
    wiggleAmp: 2.0,
  });

  // Mini checklist banner underneath
  drawHudPill(ctx, 0, -134, "THANH TRA SINH THÁI", "#FFE58F", "#2C221E");
  drawHudPill(
    ctx,
    0,
    126,
    progress > 0.55 ? "LÀM ẨU = MẤT TRẮNG!" : "ĐẤT SẠCH ✓ · NƯỚC SẠCH ✓",
    progress > 0.55 ? "#FFD6D6" : "#D9F7C8",
    progress > 0.55 ? "#B82214" : "#246B33"
  );

  ctx.restore();
}

/**
 * Organic Puffy Cloud Thought-Bubble for twist_chemical ("Phun thuốc sâu / NPK -> rươi chết sạch nhiều năm").
 */
export function drawChemicalThoughtBubble(ctx, time, progress, groupScale, groupAlpha) {
  if (groupScale <= 0.02 || groupAlpha <= 0.01) return;
  const cx = CANVAS_W / 2;
  const cy = 440;

  ctx.save();
  ctx.globalAlpha *= clamp(groupAlpha, 0, 1);
  ctx.translate(cx, cy);
  ctx.scale(groupScale, groupScale);

  // Trailing thought puffs pointing cleanly toward Ông/Bà below
  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  for (const [px, py, pr] of [[-70, 152, 18], [-92, 188, 11]]) {
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Multi-lobed puffy organic cloud (~500px wide)
  const lobes = [
    [-168, 12, 74], [-96, -68, 86], [8, -76, 92],
    [112, -56, 84], [174, 18, 72], [116, 78, 74],
    [0, 86, 84], [-112, 76, 76],
  ];
  ctx.fillStyle = OUTLINE;
  for (const [lx, ly, lr] of lobes) {
    ctx.beginPath();
    ctx.arc(lx, ly, lr + 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = CREAM_WHITE;
  for (const [lx, ly, lr] of lobes) {
    ctx.beginPath();
    ctx.arc(lx, ly, lr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(0, 8, 175, 86, 0, 0, Math.PI * 2);
  ctx.fill();

  const poisonP = clamp((progress - 0.15) / 0.45, 0, 1);
  const deadP = clamp((progress - 0.42) / 0.35, 0, 1);

  // Mud strip inside thought cloud
  ctx.fillStyle = "#7D4E31";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-165, 22, 330, 56, 12);
  ctx.fill();
  ctx.stroke();

  // Toxic red chemical cloud pouring from NPK bottle & sprayer at top-left
  ctx.save();
  ctx.translate(-118, -32);
  ctx.rotate(0.45);
  ctx.fillStyle = "#F5C531";
  ctx.beginPath();
  ctx.roundRect(-18, -26, 36, 48, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#E63946";
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Toxic purple-red plume seeping into mud
  if (poisonP > 0.05) {
    const g = ctx.createRadialGradient(-60, 0, 8, 10, 32, 160 * poisonP);
    g.addColorStop(0, "rgba(220, 62, 78, 0.72)");
    g.addColorStop(1, "rgba(155, 52, 112, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(10, 26, 155 * poisonP, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4 rươi worms inside mud flipping dead with X eyes!
  for (let i = 0; i < 4; i++) {
    const wx = -96 + i * 68;
    const wy = 48 + (i % 2) * 8;
    drawRuoiWorm(ctx, wx, wy, 1.38, deadP > 0.25 ? Math.PI : 0, time, {
      color: i % 2 === 0 ? "coral" : "jade",
      dead: deadP > 0.25,
      phase: i * 1.4,
    });
  }

  // Big mobile-readable warning pill at bottom of cloud
  drawHudPill(
    ctx,
    0,
    114,
    deadP > 0.2 ? "RƯƠI CHẾT SẠCH NHIỀU NĂM!" : "THUỐC SÂU · PHÂN HÓA HỌC",
    "#FFE3E3",
    "#B82214"
  );

  ctx.restore();
}

/**
 * 4-Node Animated Circular Ecosystem Diagram in upper sky for outro_cycle
 * ("Lúa che mát đất, rạ nuôi rươi, rươi xới bùn, bùn trả gạo thơm").
 * Bold +25% mobile labels, animated node reveals & directional arrows, Unified Group Exit!
 */
export function drawRuoiCycleDiagramHUD(ctx, time, revealTimes, closeScale = 1, closeAlpha = 1) {
  if (closeScale <= 0.02 || closeAlpha <= 0.01) return;

  const R = 56;
  const nodes = [
    { x: 186, y: 248, label: "LÚA CHE MÁT", t0: revealTimes[0], bg: "#D7F5B8", type: "shade" },
    { x: 534, y: 248, label: "RẠ NUÔI RƯƠI", t0: revealTimes[1], bg: "#FFEBA8", type: "stubble" },
    { x: 534, y: 424, label: "RƯƠI XỚI BÙN", t0: revealTimes[2], bg: "#FFD6CC", type: "aerate" },
    { x: 186, y: 424, label: "BÙN TRẢ GẠO THƠM", t0: revealTimes[3], bg: "#D4F1FF", type: "rice" },
  ];

  ctx.save();
  ctx.globalAlpha *= clamp(closeAlpha, 0, 1);
  if (closeScale < 0.999) {
    ctx.translate(CANVAS_W / 2, 336);
    ctx.scale(closeScale, closeScale);
    ctx.translate(-CANVAS_W / 2, -336);
  }

  // Curved golden directional arrows connecting nodes clockwise
  const arrows = [
    { x0: 258, y0: 235, cx: 360, cy: 202, x1: 462, y1: 235, t0: revealTimes[1] },
    { x0: 546, y0: 314, cx: 572, cy: 336, x1: 546, y1: 358, t0: revealTimes[2] },
    { x0: 462, y0: 438, cx: 360, cy: 470, x1: 258, y1: 438, t0: revealTimes[3] },
    { x0: 174, y0: 358, cx: 148, cy: 336, x1: 174, y1: 314, t0: revealTimes[3] + 0.32 },
  ];

  for (const ar of arrows) {
    const p = clamp((time - ar.t0) / 0.28, 0, 1);
    if (p <= 0.01) continue;
    const ep = easeOutQuart(p);
    ctx.save();
    ctx.globalAlpha *= ep;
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
    const s = easeOutBack(p, 1.6);

    ctx.save();
    ctx.translate(n.x, n.y);
    ctx.scale(s, s);

    ctx.fillStyle = n.bg;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R - 4, 0, Math.PI * 2);
    ctx.clip();

    if (n.type === "shade") {
      // Sun + lush green rice canopy shading cool earth
      ctx.fillStyle = "#FFE066";
      ctx.beginPath();
      ctx.arc(24, -26, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#6FD165";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      for (const bx of [-22, -6, 10, 24]) {
        ctx.beginPath();
        ctx.moveTo(bx, 34);
        ctx.quadraticCurveTo(bx - 12, -4, bx + 4, -22);
        ctx.quadraticCurveTo(bx + 14, 0, bx + 6, 34);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = "#7D4E31";
      ctx.fillRect(-56, 26, 112, 34);
    } else if (n.type === "stubble") {
      // Golden rice stubble + water + happy coral rươi
      ctx.fillStyle = "#5CC8E0";
      ctx.fillRect(-56, -4, 112, 26);
      ctx.fillStyle = "#7D4E31";
      ctx.fillRect(-56, 20, 112, 40);
      ctx.strokeStyle = "#D6A54B";
      ctx.lineWidth = 5;
      for (const sx of [-24, -12, 6, 20]) {
        ctx.beginPath();
        ctx.moveTo(sx, 22);
        ctx.lineTo(sx + 4, -16);
        ctx.stroke();
      }
      drawRuoiWorm(ctx, 2, 32, 1.15, 0, time, { color: "coral" });
    } else if (n.type === "aerate") {
      // Soil cross-section + rươi & cáy + rising golden humus bubbles
      ctx.fillStyle = "#7D4E31";
      ctx.fillRect(-56, -8, 112, 66);
      drawRuoiWorm(ctx, -12, 16, 1.25, -0.2, time, { color: "jade" });
      drawCayCrab(ctx, 20, 24, 1.05, -1, time, { digging: true });
      ctx.fillStyle = "#FFE066";
      for (const [ox, oy] of [[-18, -16], [4, -24], [20, -14]]) {
        ctx.beginPath();
        ctx.arc(ox, oy, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (n.type === "rice") {
      // Mini steaming fragrant rice bowl!
      ctx.fillStyle = CREAM_WHITE;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 6, 30, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#569CD6";
      ctx.beginPath();
      ctx.moveTo(-34, 6);
      ctx.lineTo(34, 6);
      ctx.quadraticCurveTo(28, 34, 12, 38);
      ctx.lineTo(-12, 38);
      ctx.quadraticCurveTo(-28, 34, -34, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();

    // Bold mobile-readable yellow label under each circle (+25% size!)
    ctx.font = "900 20px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 6.2;
    ctx.strokeStyle = OUTLINE;
    ctx.strokeText(n.label, 0, R + 17);
    ctx.fillStyle = "#FFE156";
    ctx.fillText(n.label, 0, R + 17);

    ctx.restore();
  }

  ctx.restore();
}
