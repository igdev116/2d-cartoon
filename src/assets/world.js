import { CANVAS_W, CANVAS_H, WORLD_W, GROUND_Y, POND_BED_Y, RIVER_BED_Y, OUTLINE, STROKE_W } from "../theme/palette.js";
import { mulberry32 } from "../engine/math.js";
import { drawShrimp, drawCrab } from "./creatures.js";

// Precompute deterministic soil pebbles & organic soil blotches across 2600px world
const rng = mulberry32(42069);
const PEBBLES = [];
for (let i = 0; i < 95; i++) {
  PEBBLES.push({
    x: 40 + rng() * (WORLD_W - 80),
    y: POND_BED_Y + 32 + rng() * 340,
    rx: 5 + rng() * 10,
    ry: 3 + rng() * 5.5,
    light: rng() > 0.45,
  });
}

const SOIL_BLOTCHES = [];
for (let i = 0; i < 160; i++) {
  SOIL_BLOTCHES.push({
    x: 30 + rng() * (WORLD_W - 60),
    y: GROUND_Y + 35 + rng() * 520,
    rx: 14 + rng() * 28,
    ry: 7 + rng() * 14,
    rot: (rng() - 0.5) * 0.4,
    dark: rng() > 0.42,
  });
}

export function drawSkyAndCelestial(ctx, theme, time, cam, opts = {}) {
  const { sunAlpha = 1, overcast = 0 } = opts;
  const ov = Math.max(0, Math.min(1, overcast));
  const effSunAlpha = Math.max(0, Math.min(1, sunAlpha * (1 - ov)));

  // 3-stop atmospheric sky gradient (bright sunlit sky -> cool overcast tint when ov > 0)
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H * 0.66);
  grad.addColorStop(0, theme.skyTop);
  grad.addColorStop(0.52, theme.skyMid || theme.skyBottom);
  grad.addColorStop(1, theme.skyHorizon || theme.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  if (ov > 0.01) {
    ctx.save();
    const ovGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_H * 0.68);
    ovGrad.addColorStop(0, `rgba(74, 94, 114, ${(0.44 * ov).toFixed(3)})`);
    ovGrad.addColorStop(1, `rgba(128, 144, 158, ${(0.28 * ov).toFixed(3)})`);
    ctx.fillStyle = ovGrad;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.restore();
  }

  // Soft glowing Sun or Moon in top-right safe area (breathing halo + gentle sunrays, NO black outline)
  const cx = 642;
  const cy = 92;
  if (effSunAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha *= effSunAlpha;
    const breathR = Math.sin(time * 1.5) * 6.5;
    const haloR = (theme.nightMix > 0.4 ? 86 : 102) + breathR;
    const haloAlpha = theme.nightMix > 0.4 ? 0.36 * theme.nightMix : 0.42 * (1 - theme.nightMix * 0.5);
    const g = ctx.createRadialGradient(cx, cy, 22, cx, cy, haloR);
    g.addColorStop(0, theme.nightMix > 0.4 ? `rgba(252,239,181,${haloAlpha})` : `rgba(252,228,148,${haloAlpha})`);
    g.addColorStop(0.55, theme.nightMix > 0.4 ? `rgba(252,239,181,${haloAlpha * 0.35})` : `rgba(252,228,148,${haloAlpha * 0.32})`);
    g.addColorStop(1, "rgba(252,228,148,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
    ctx.fill();

    // Subtle slowly rotating sunbeams in daytime
    if (theme.nightMix < 0.35) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(time * 0.14);
      ctx.strokeStyle = "rgba(255, 236, 158, 0.34)";
      ctx.lineWidth = 4.5;
      ctx.lineCap = "round";
      for (let r = 0; r < 8; r++) {
        const a = (r / 8) * Math.PI * 2;
        const r1 = 42;
        const r2 = 58 + (r % 2) * 10 + breathR * 0.6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.fillStyle = theme.celestial;
    ctx.beginPath();
    ctx.arc(cx, cy, 33, 0, Math.PI * 2);
    ctx.fill();

    if (theme.nightMix > 0.45) {
      ctx.fillStyle = "rgba(180,165,110,0.42)";
      ctx.beginPath();
      ctx.arc(cx - 10, cy - 6, 6.5, 0, Math.PI * 2);
      ctx.arc(cx + 11, cy + 9, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Lively drifting clouds (22px/s + subtle float bob, NO black outline)
  const clouds = [
    { x: 110, y: 112, s: 1.05, spd: 22 },
    { x: 390, y: 76, s: 0.80, spd: 16 },
    { x: 690, y: 132, s: 0.92, spd: 25 },
    { x: 980, y: 95, s: 1.08, spd: 19 },
    { x: 1240, y: 146, s: 0.72, spd: 14 },
  ];
  for (let i = 0; i < clouds.length; i++) {
    const c = clouds[i];
    const span = CANVAS_W + 320;
    const raw = (c.x - cam.x * 0.16 + time * c.spd) % span;
    const px = (raw < 0 ? raw + span : raw) - 160;
    const py = c.y + Math.sin(time * 0.9 + i * 1.4) * 3.5;
    drawCloud(ctx, px, py, c.s, theme.cloud, ov);
  }

  // Distant soaring silhouette birds (ambient life in clear daytime sky, safely outside Top Title center)
  if (ov < 0.45 && theme.nightMix < 0.35 && opts.birds !== false) {
    ctx.save();
    ctx.strokeStyle = "rgba(52, 86, 102, 0.42)";
    ctx.lineWidth = 2.0;
    ctx.lineCap = "round";
    const birdFlock = [
      { bx: 180, by: 315, spd: 34, ph: 0.0, sc: 1.0 },
      { bx: 215, by: 332, spd: 34, ph: 0.9, sc: 0.85 },
      { bx: 152, by: 336, spd: 34, ph: 1.7, sc: 0.78 },
      { bx: 560, by: 365, spd: 26, ph: 2.3, sc: 0.72 },
    ];
    for (const b of birdFlock) {
      const span = CANVAS_W + 180;
      const raw = (b.bx + time * b.spd) % span;
      const x = raw - 90;
      const y = b.by + Math.sin(time * 2.1 + b.ph) * 6;
      const wing = Math.sin(time * 7.5 + b.ph) * 5.5 * b.sc;
      ctx.beginPath();
      ctx.moveTo(x - 10 * b.sc, y + wing);
      ctx.quadraticCurveTo(x - 4 * b.sc, y - 4 * b.sc, x, y);
      ctx.quadraticCurveTo(x + 4 * b.sc, y - 4 * b.sc, x + 10 * b.sc, y + wing);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Subtle floating sunlit motes (adds warmth & motion without cluttering Top Title)
  if (ov < 0.35 && theme.nightMix < 0.35 && opts.sunMotes !== false) {
    ctx.save();
    ctx.fillStyle = "rgba(255, 248, 200, 0.45)";
    for (let i = 0; i < 10; i++) {
      const mx = ((i * 97 + time * (10 + (i % 3) * 5)) % (CANVAS_W + 40)) - 20;
      const my = 290 + ((i * 73) % 340) + Math.sin(time * 1.4 + i) * 14;
      const mr = 2.0 + (i % 3) * 0.9;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawCloud(ctx, x, y, s, fill, overcast = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-48, 16);
  ctx.bezierCurveTo(-56, 16, -56, -4, -36, -6);
  ctx.bezierCurveTo(-30, -26, 2, -30, 12, -10);
  ctx.bezierCurveTo(32, -14, 48, 0, 44, 16);
  ctx.closePath();
  ctx.fill();

  // Soft warm underside shading (+ cool slate glaze when overcast > 0, no outline)
  ctx.save();
  ctx.clip();
  if (overcast > 0.01) {
    ctx.fillStyle = `rgba(98, 112, 126, ${(0.55 * overcast).toFixed(3)})`;
    ctx.fillRect(-60, -34, 120, 56);
  }
  ctx.fillStyle = `rgba(44, 34, 30, ${(0.06 + 0.08 * overcast).toFixed(3)})`;
  ctx.fillRect(-60, 8, 120, 14);
  ctx.restore();
  ctx.restore();
}

export function drawHills(ctx, theme, cam) {
  // 2-layer atmospheric perspective hills (NO black outlines!)
  const drawDomeLayer = (yBase, step, minH, maxH, color, parallax, seed, withTreeSilhouette = false) => {
    const rngH = mulberry32(seed);
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    const offset = -cam.x * parallax;
    ctx.moveTo(-240, yBase + 46);
    let x = -240;
    ctx.lineTo(x, yBase);
    const peaks = [];
    while (x < WORLD_W + 240) {
      const w = step * (0.75 + rngH() * 0.55);
      const h = minH + rngH() * (maxH - minH);
      const cx = x + w * 0.5 + offset * 0.04;
      const cy = yBase - h * 1.45;
      ctx.quadraticCurveTo(cx, cy, x + w, yBase);
      if (withTreeSilhouette && rngH() > 0.32) {
        peaks.push({ x: x + w * (0.28 + rngH() * 0.44), y: yBase - h * 0.58, r: 10 + rngH() * 14, clusters: 2 + Math.floor(rngH() * 3) });
      }
      x += w;
    }
    ctx.lineTo(WORLD_W + 240, yBase + 46);
    ctx.closePath();
    ctx.fill();

    // Soft distant canopy clusters / bamboo silhouettes along near ridge (tonal, no ink outline)
    if (withTreeSilhouette && peaks.length > 0) {
      ctx.fillStyle = theme.foliageBack || color;
      ctx.globalAlpha = 0.42;
      for (const p of peaks) {
        for (let k = 0; k < p.clusters; k++) {
          const ox = (k - (p.clusters - 1) * 0.5) * p.r * 0.95;
          const oy = Math.abs(k - 1) * 3;
          ctx.beginPath();
          ctx.arc(p.x + ox, p.y + oy, p.r * (0.75 + (k % 2) * 0.28), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  };

  drawDomeLayer(GROUND_Y - 36, 175, 76, 148, theme.hillBack, 0.08, 101, false);
  drawDomeLayer(GROUND_Y - 26, 128, 48, 98, theme.hillFront, 0.04, 202, true);

  // Subtle distant bamboo silhouettes along the near hill ridge (tonal, fills middle horizon naturally)
  ctx.save();
  ctx.strokeStyle = theme.foliageBack || theme.hillFront;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  const rngB = mulberry32(311);
  for (let i = 0; i < 24; i++) {
    const bx = 40 + i * 95 + (rngB() - 0.5) * 35 - (cam.x * 0.04) % 95;
    const h = 48 + rngB() * 44;
    const bend = (rngB() - 0.5) * 18;
    const baseY = GROUND_Y - 34;
    ctx.beginPath();
    ctx.moveTo(bx, baseY);
    ctx.quadraticCurveTo(bx + bend * 0.5, baseY - h * 0.5, bx + bend, baseY - h);
    ctx.stroke();
    ctx.fillStyle = theme.foliageBack || theme.hillFront;
    ctx.beginPath();
    ctx.ellipse(bx + bend, baseY - h, 10, 4, 0.3, 0, Math.PI * 2);
    ctx.ellipse(bx + bend - 7, baseY - h + 8, 8, 3.5, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Continuous background meadow strip behind pond & river (tonal edge, no thick black outline)
  ctx.save();
  ctx.fillStyle = theme.grass;
  ctx.fillRect(-100, GROUND_Y - 34, WORLD_W + 200, 38);
  ctx.strokeStyle = theme.grassDark;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-100, GROUND_Y - 34);
  ctx.lineTo(WORLD_W + 100, GROUND_Y - 34);
  ctx.stroke();

  // Seeded organic grass tufts along background meadow (tonal grassDark, no black ink)
  const rngG = mulberry32(777);
  ctx.strokeStyle = theme.grassDark;
  ctx.lineCap = "round";
  ctx.lineWidth = 2.0;
  for (let i = 0; i < 65; i++) {
    const gx = 30 + rngG() * (WORLD_W - 60);
    const ty = GROUND_Y - 8 - rngG() * 10;
    const hScale = 0.78 + rngG() * 0.48;
    ctx.beginPath();
    ctx.moveTo(gx, ty);
    ctx.lineTo(gx - 5 * hScale, ty - 11 * hScale);
    ctx.moveTo(gx, ty);
    ctx.lineTo(gx + 1 * hScale, ty - 13 * hScale);
    ctx.moveTo(gx, ty);
    ctx.lineTo(gx + 6 * hScale, ty - 10 * hScale);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Lightweight screen-space parallax corner foliage (top-left sprig + bottom corners)
 * Adds 2.5D depth & wind sway while keeping Top Title center (y: 145-270) 100% clear!
 */
export function drawForegroundCornerFoliage(ctx, time, cam, opts = {}) {
  const { style = "tropical", alpha = 0.88 } = opts;
  const sway = Math.sin(time * 2.1) * 5.5;
  const px = -((cam.x || 0) * 0.04) % 18;

  ctx.save();
  ctx.globalAlpha = alpha;

  // Top-left overhanging branch (stays strictly inside x < 155, y < 125 — NEVER touches Top Title!)
  ctx.save();
  ctx.translate(-12 + px * 0.4, -8);
  ctx.rotate(sway * 0.008);
  ctx.strokeStyle = style === "mai" ? "#5D3A24" : "#357A38";
  ctx.lineWidth = style === "mai" ? 5.5 : 4.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 26);
  ctx.quadraticCurveTo(64, 42, 134, 74);
  ctx.moveTo(46, 38);
  ctx.quadraticCurveTo(78, 72, 104, 104);
  ctx.stroke();

  if (style === "mai") {
    // Festive golden Tet Mai blossoms overhanging top-left corner
    const blooms = [
      [54, 42, 11],
      [96, 56, 13],
      [130, 72, 11],
      [78, 76, 10],
      [104, 100, 12],
      [34, 52, 9],
    ];
    for (let i = 0; i < blooms.length; i++) {
      const [bx, by, br] = blooms[i];
      ctx.fillStyle = i % 2 === 0 ? "#FFCA28" : "#FFD54F";
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#E65100";
      ctx.beginPath();
      ctx.arc(bx, by, br * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Soft green tropical leaves overhanging top-left corner
    const leaves = [
      [48, 40, 0.35],
      [88, 56, 0.55],
      [124, 72, 0.45],
      [74, 78, 0.9],
      [102, 102, 0.75],
    ];
    for (let i = 0; i < leaves.length; i++) {
      const [lx, ly, rot] = leaves[i];
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot + sway * 0.01);
      ctx.fillStyle = i % 2 === 0 ? "#4CAF50" : "#66BB6A";
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();

  // Subtle dark-earth foreground grass silhouettes at very bottom corners (y > 1200)
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side < 0 ? 14 : CANVAS_W - 14, CANVAS_H + 6);
    ctx.scale(side, 1);
    ctx.fillStyle = "rgba(44, 30, 20, 0.26)";
    for (let b = 0; b < 4; b++) {
      const bx = b * 18;
      const bh = 46 - b * 6;
      const lean = 14 + sway * (0.4 + b * 0.15);
      ctx.beginPath();
      ctx.moveTo(bx - 6, 0);
      ctx.quadraticCurveTo(bx + lean * 0.5, -bh * 0.55, bx + lean, -bh);
      ctx.quadraticCurveTo(bx + 10, -bh * 0.45, bx + 6, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

export function drawBankAndWalls(ctx, theme) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Dark inner bank walls for pond and river cutaways
  ctx.fillStyle = theme.soilWall;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;

  // Pond wall
  ctx.beginPath();
  ctx.moveTo(640, GROUND_Y);
  ctx.lineTo(1490, GROUND_Y);
  ctx.lineTo(1490, POND_BED_Y);
  ctx.lineTo(660, POND_BED_Y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // River wall
  ctx.beginPath();
  ctx.moveTo(1790, GROUND_Y);
  ctx.lineTo(WORLD_W + 100, GROUND_Y);
  ctx.lineTo(WORLD_W + 100, RIVER_BED_Y);
  ctx.lineTo(1810, RIVER_BED_Y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawSoilForeground(ctx, theme) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // 3-layer organic cutaway soil gradient (mid clay -> deep dark bottom behind subtitles)
  const traceSoilPath = () => {
    ctx.beginPath();
    ctx.moveTo(-100, GROUND_Y);
    ctx.lineTo(640, GROUND_Y);
    ctx.lineTo(660, POND_BED_Y);
    // Subtle curved muddy pond bed mound
    ctx.quadraticCurveTo(1075, POND_BED_Y - 18, 1490, POND_BED_Y);
    ctx.lineTo(1490, GROUND_Y);
    ctx.lineTo(1790, GROUND_Y);
    ctx.lineTo(1810, RIVER_BED_Y);
    ctx.lineTo(WORLD_W + 100, RIVER_BED_Y);
    ctx.lineTo(WORLD_W + 100, CANVAS_H + 900);
    ctx.lineTo(-100, CANVAS_H + 900);
    ctx.closePath();
  };

  const soilGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 420);
  soilGrad.addColorStop(0, theme.soilMid);
  soilGrad.addColorStop(0.58, theme.soilMid);
  soilGrad.addColorStop(1, theme.soilDeep || theme.soilTop);
  ctx.fillStyle = soilGrad;
  traceSoilPath();
  ctx.fill();

  // Clip to soil region and draw moist topsoil stratum + organic blotches & tonal pebbles (NO black outline!)
  ctx.save();
  ctx.clip();

  // Layer 1: Moist darker topsoil / mud lip (~24px below ground & basin beds)
  ctx.fillStyle = theme.soilTop;
  ctx.fillRect(-100, GROUND_Y - 2, 750, 26);
  ctx.fillRect(1485, GROUND_Y - 2, 315, 26);
  ctx.fillRect(635, POND_BED_Y - 22, 865, 44);
  ctx.fillRect(1790, RIVER_BED_Y - 8, WORLD_W - 1680, 32);

  for (const b of SOIL_BLOTCHES) {
    ctx.fillStyle = b.dark ? theme.soilBlotchDark : theme.soilBlotchLight;
    ctx.globalAlpha = 0.62;
    ctx.beginPath();
    ctx.ellipse(b.x, b.y, b.rx, b.ry, b.rot, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const p of PEBBLES) {
    ctx.fillStyle = p.light ? theme.pebbleLight : theme.pebbleDark;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Re-stroke outer cutaway soil contour cleanly
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  traceSoilPath();
  ctx.stroke();

  // Zigzag grass overhang teeth on Hut bank & Sluice bank
  const drawGrassLip = (x1, x2) => {
    ctx.fillStyle = theme.grass;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
    ctx.beginPath();
    ctx.moveTo(x1, GROUND_Y - 22);
    ctx.lineTo(x2, GROUND_Y - 22);
    ctx.lineTo(x2, GROUND_Y + 2);
    for (let gx = x2; gx > x1; gx -= 18) {
      ctx.lineTo(gx - 9, GROUND_Y + 11);
      ctx.lineTo(gx - 18, GROUND_Y + 2);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  drawGrassLip(-100, 640);
  drawGrassLip(1490, 1790);

  ctx.restore();
}

export function drawSluiceGateBack(ctx, theme, opts) {
  // Back half of sluice: dark concrete chamber, water, culvert creatures, lantern post, high-tide line
  const {
    lanternGlow = 0,
    pondLevel = 0.55,
    riverLevel = 0.55,
    flowDir = 0,
    flowStrength = 0,
    highTideIndicator = false,
    culvertCreatures = null,
    time = 0,
  } = opts;

  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Inner culvert chamber background (dark grey concrete)
  ctx.fillStyle = theme.concreteDark;
  ctx.fillRect(1484, 766, 312, 130);
  ctx.strokeRect(1484, 766, 312, 130);

  // Water inside culvert: left of gate (pond side) vs right of gate (river side)
  const gateX = 1621;
  const gateW = 54;
  const pondWaterTop = Math.max(768, Math.min(894, 870 - pondLevel * 105));
  const riverWaterTop = Math.max(768, Math.min(894, 882 - riverLevel * 120));

  if (flowStrength > 0.05) {
    // Continuous flowing water through culvert
    const flowTop = Math.min(pondWaterTop, riverWaterTop);
    ctx.fillStyle = theme.waterPond;
    ctx.fillRect(1484, flowTop, 312, 896 - flowTop);

    // Horizontal white current dashes
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const offset = (((time * 210 * (flowDir >= 0 ? 1 : -1) + i * 56) % 280) + 280) % 280;
      const sx = 1492 + offset;
      const sy = Math.max(flowTop + 14, 805 + (i % 3) * 26);
      if (sy < 888) {
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + 22, sy);
        ctx.stroke();
      }
    }
  } else {
    // Independent left (pond) & right (river) water levels inside sluice
    ctx.fillStyle = theme.waterPond;
    ctx.fillRect(1484, pondWaterTop, gateX - 1484, 896 - pondWaterTop);
    ctx.fillStyle = theme.waterRiver;
    ctx.fillRect(gateX + gateW, riverWaterTop, 1796 - (gateX + gateW), 896 - riverWaterTop);
  }

  // Clipped creatures inside culvert water channel (BEHIND concrete posts & gate plank)
  if (culvertCreatures) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(1484, 766, 312, 130);
    ctx.clip();
    culvertCreatures(ctx);
    ctx.restore();
  }

  // Lantern post on far right edge of sluice (x=1782, clear of Ông's head)
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  const lx = 1782;
  const ly = 594;
  ctx.fillStyle = theme.woodDark;
  ctx.fillRect(1756, 578, 6, 164);
  ctx.strokeRect(1756, 578, 6, 164);
  ctx.fillRect(1756, 578, 28, 6);
  ctx.strokeRect(1756, 578, 28, 6);

  if (lanternGlow > 0.05) {
    const g = ctx.createRadialGradient(lx, ly + 14, 4, lx, ly + 14, 145);
    g.addColorStop(0, `rgba(255,220,100,${0.68 * lanternGlow})`);
    g.addColorStop(1, "rgba(255,190,60,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, ly + 14, 145, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = lanternGlow > 0.2 ? "#FFE680" : "#EAE6D7";
  ctx.fillRect(lx - 8, ly + 4, 16, 20);
  ctx.strokeRect(lx - 8, ly + 4, 16, 20);
  ctx.fillStyle = "#D94E41";
  ctx.fillRect(lx - 10, ly, 20, 6);
  ctx.strokeRect(lx - 10, ly, 20, 6);

  // Red dashed height-comparison line during high_tide (arrow safely inside frame at x=1448)
  if (highTideIndicator) {
    ctx.save();
    ctx.setLineDash([12, 10]);
    ctx.strokeStyle = "#E84A3C";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(1448, riverWaterTop);
    ctx.lineTo(1830, riverWaterTop);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.moveTo(1448, riverWaterTop);
    ctx.lineTo(1448, riverWaterTop + 55);
    ctx.moveTo(1435, riverWaterTop + 42);
    ctx.lineTo(1448, riverWaterTop + 57);
    ctx.lineTo(1461, riverWaterTop + 42);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export function drawSluiceFrameFront(ctx, theme, opts) {
  // Front half of sluice drawn IN FRONT OF all flowing creatures: concrete slabs, wooden gate plank, 2 vertical posts, crossbeam, crank wheel
  const { gateOpen = 0, crankAngle = 0 } = opts;
  const gateX = 1621;
  const gateW = 54;

  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Concrete top & bottom slabs
  ctx.fillStyle = theme.concreteLight;
  ctx.fillRect(1476, 742, 328, 25);
  ctx.strokeRect(1476, 742, 328, 25);
  ctx.fillRect(1476, 895, 328, 25);
  ctx.strokeRect(1476, 895, 328, 25);

  // Sliding wooden gate plank
  const gateLift = gateOpen * 136;
  const plankY = 765 - gateLift;
  ctx.fillStyle = theme.wood;
  ctx.fillRect(gateX, plankY, gateW, 130);
  ctx.strokeRect(gateX, plankY, gateW, 130);
  for (let sy = plankY + 26; sy < plankY + 125; sy += 26) {
    ctx.beginPath();
    ctx.moveTo(gateX, sy);
    ctx.lineTo(gateX + gateW, sy);
    ctx.stroke();
  }

  // Vertical lifting rod from plank to top crossbar
  if (plankY > 602) {
    ctx.fillStyle = "#D4D2CC";
    ctx.fillRect(gateX + gateW / 2 - 3, 600, 6, plankY - 600);
    ctx.strokeRect(gateX + gateW / 2 - 3, 600, 6, plankY - 600);
  }

  // Concrete vertical frame posts (ALWAYS IN FRONT OF creatures & wooden plank edges!)
  ctx.fillStyle = theme.concreteLight;
  ctx.fillRect(1605, 595, 16, 315);
  ctx.strokeRect(1605, 595, 16, 315);
  ctx.fillRect(1675, 595, 16, 315);
  ctx.strokeRect(1675, 595, 16, 315);

  // Top crossbeam
  ctx.fillStyle = theme.woodDark;
  ctx.fillRect(1590, 582, 130, 18);
  ctx.strokeRect(1590, 582, 130, 18);

  // Crank wheel on left post aligned near Ông's hand level
  const wx = 1592;
  const wy = 616;
  ctx.save();
  ctx.translate(wx, wy);
  ctx.rotate(crankAngle);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 6.5;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 28, Math.sin(a) * 28);
    ctx.stroke();
  }
  ctx.strokeStyle = theme.wood;
  ctx.lineWidth = 3.5;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 26, Math.sin(a) * 26);
    ctx.stroke();
  }
  ctx.fillStyle = "#D94E41";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

export function drawSluiceGate(ctx, theme, opts) {
  drawSluiceGateBack(ctx, theme, opts);
  drawSluiceFrameFront(ctx, theme, opts);
}

export function drawHutBack(ctx, theme, opts) {
  const { lanternGlow = 0 } = opts;
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.fillStyle = theme.woodDark;
  ctx.fillRect(110, 690, 12, 42);
  ctx.strokeRect(110, 690, 12, 42);
  ctx.fillRect(540, 690, 12, 42);
  ctx.strokeRect(540, 690, 12, 42);

  ctx.fillRect(120, 514, 12, 176);
  ctx.strokeRect(120, 514, 12, 176);
  ctx.fillRect(530, 514, 12, 176);
  ctx.strokeRect(530, 514, 12, 176);

  ctx.fillStyle = theme.wood;
  ctx.fillRect(92, 680, 478, 16);
  ctx.strokeRect(92, 680, 478, 16);

  // Hanging red hurricane lantern high under eaves (y=522 -> NEVER covered by tall money stacks!)
  const lx = 330;
  const ly = 522;
  ctx.beginPath();
  ctx.moveTo(lx, 514);
  ctx.lineTo(lx, ly);
  ctx.stroke();
  if (lanternGlow > 0.1) {
    const g = ctx.createRadialGradient(lx, ly + 12, 4, lx, ly + 12, 185);
    g.addColorStop(0, `rgba(255,220,110,${0.62 * lanternGlow})`);
    g.addColorStop(1, "rgba(255,200,70,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, ly + 12, 185, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = lanternGlow > 0.1 ? "#FFE680" : "#FFF1D0";
  ctx.fillRect(lx - 9, ly + 6, 18, 20);
  ctx.strokeRect(lx - 9, ly + 6, 18, 20);
  ctx.fillStyle = "#D94E41";
  ctx.beginPath();
  ctx.roundRect(lx - 12, ly, 24, 7, 3);
  ctx.roundRect(lx - 11, ly + 25, 22, 6, 3);
  ctx.fill();
  ctx.stroke();

  // Thatched roof (raised to y=516 eaves so full headroom exists above Bà & mosquito net rail!)
  ctx.fillStyle = theme.hutRoof;
  ctx.beginPath();
  ctx.moveTo(68, 516);
  ctx.lineTo(145, 426);
  ctx.lineTo(515, 426);
  ctx.lineTo(592, 516);
  for (let x = 592; x > 68; x -= 40) {
    ctx.quadraticCurveTo(x - 20, 526, x - 40, 516);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = theme.hutRoofDark;
  ctx.lineWidth = 2;
  for (let rx = 155; rx <= 505; rx += 35) {
    const topX = rx;
    const botX = 68 + ((rx - 145) / (515 - 145)) * (592 - 68);
    ctx.beginPath();
    ctx.moveTo(topX, 429);
    ctx.lineTo(botX, 512);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawHutFront(ctx, opts) {
  const {
    showNet = false,
    netDrop = 1,
    netSettle = 0,
    showBaskets = false,
    basketLeftVisible = showBaskets,
    basketRightVisible = showBaskets,
    basketLeftScale = 1,
    basketRightScale = 1,
    time = 0,
  } = opts;
  ctx.save();
  if (showNet) {
    // Pink rail sits high under the eaves (y=516..528) — WELL ABOVE Bà's head!
    const topY = 528;
    const netH = 154 * netDrop;
    const ripple = netSettle > 0 ? Math.sin(netSettle * Math.PI * 3.5) * Math.exp(-5 * netSettle) * 8 : 0;
    ctx.fillStyle = "rgba(232,240,248,0.30)";
    ctx.beginPath();
    ctx.moveTo(140, topY);
    ctx.lineTo(520, topY);
    ctx.lineTo(520, topY + netH);
    ctx.quadraticCurveTo(330, topY + netH + ripple, 140, topY + netH);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(120,135,150,0.30)";
    ctx.lineWidth = 1;
    for (let x = 160; x < 520; x += 20) {
      ctx.beginPath();
      ctx.moveTo(x, topY);
      ctx.lineTo(x, topY + netH);
      ctx.stroke();
    }
    for (let y = topY + 20; y < topY + netH; y += 20) {
      ctx.beginPath();
      ctx.moveTo(140, y);
      ctx.lineTo(520, y);
      ctx.stroke();
    }
    ctx.fillStyle = "#F49AC1";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;
    ctx.fillRect(136, 516, 388, 12);
    ctx.strokeRect(136, 516, 388, 12);
  }

  if (basketLeftVisible && basketLeftScale > 0.02) {
    drawBasket(ctx, 165, 680, "NHÀ ĂN", "#E8927C", "small", time, basketLeftScale);
  }
  if (basketRightVisible && basketRightScale > 0.02) {
    drawBasket(ctx, 495, 680, "BÁN", "#68A377", "big", time, basketRightScale);
  }
  ctx.restore();
}

function drawBasket(ctx, cx, bottomY, label, badgeColor, fillType = "small", time = 0, popScale = 1) {
  ctx.save();
  ctx.translate(cx, bottomY);
  ctx.scale(popScale, popScale);
  ctx.translate(-cx, -bottomY);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const isBig = fillType === "big";
  const topW = isBig ? 204 : 146;
  const botW = isBig ? 160 : 114;
  const h = isBig ? 82 : 62;
  const topY = bottomY - h;

  // Detailed real shrimp & crabs heaped inside / over rim (NO plain ovals!)
  if (!isBig) {
    for (let i = 0; i < 9; i++) {
      const sx = cx - 44 + (i % 5) * 22 + (i >= 5 ? 10 : 0);
      const sy = topY - 4 - Math.floor(i / 5) * 9;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(((i % 5) - 2) * 0.28);
      drawShrimp(ctx, 0, 0, 0.60, i % 2 === 0 ? 1 : -1, { pink: i % 3 !== 0, time });
      ctx.restore();
    }
  } else {
    // High mound of large tiger shrimp + big green crabs with orange claws
    for (let i = 0; i < 12; i++) {
      const layer = Math.floor(i / 5);
      const span = 66 - layer * 18;
      const sx = cx - span + ((i * 37) % Math.max(20, span * 2));
      const sy = topY - 4 - layer * 16 - (i % 2) * 4;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(((i % 5) - 2) * 0.32);
      drawShrimp(ctx, 0, 0, 0.96, i % 2 === 0 ? 1 : -1, { pink: true, time });
      ctx.restore();
    }
    drawCrab(ctx, cx - 46, topY - 22, 0.84, time);
    drawCrab(ctx, cx + 44, topY - 20, 0.84, time + 1.1);
    drawCrab(ctx, cx + 2, topY - 40, 0.86, time + 2.2);
  }

  // Woven bamboo/wooden basket body
  ctx.fillStyle = "#C9965B";
  ctx.beginPath();
  ctx.moveTo(cx - topW / 2, topY);
  ctx.lineTo(cx + topW / 2, topY);
  ctx.lineTo(cx + botW / 2, bottomY);
  ctx.lineTo(cx - botW / 2, bottomY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Vertical bamboo slats
  ctx.strokeStyle = "#8C6234";
  ctx.lineWidth = 2;
  const slatCount = isBig ? 9 : 7;
  for (let i = 1; i < slatCount; i++) {
    const frac = i / slatCount - 0.5;
    ctx.beginPath();
    ctx.moveTo(cx + frac * topW, topY + 2);
    ctx.lineTo(cx + frac * botW, bottomY - 2);
    ctx.stroke();
  }

  // 2 horizontal wooden hoops
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.fillStyle = "#A97842";
  for (const hFrac of [0.10, 0.72]) {
    const hy = topY + h * hFrac;
    const hw = topW + (botW - topW) * hFrac + 6;
    ctx.beginPath();
    ctx.roundRect(cx - hw / 2, hy - 4, hw, 8, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Label badge
  const badgeW = isBig ? 104 : 94;
  ctx.fillStyle = badgeColor;
  ctx.fillRect(cx - badgeW / 2, bottomY - 36, badgeW, 25);
  ctx.strokeRect(cx - badgeW / 2, bottomY - 36, badgeW, 25);

  ctx.fillStyle = "#1E1B18";
  ctx.font = `800 ${isBig ? 18 : 16}px "Baloo2Local", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, cx, bottomY - 23);
  ctx.restore();
}

export function drawWoodenSign(ctx, x, y, text, style = "wood") {
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineJoin = "round";

  if (style === "bubble_cream" || style === "bubble_blue") {
    const isVuong = style === "bubble_cream";
    const fill = style === "bubble_blue" ? "#9FE2FF" : "#FFF4D2";
    const w = isVuong ? 176 : Math.max(120, text.length * 19 + 36);
    const h = isVuong ? 60 : 46;
    ctx.lineWidth = isVuong ? 4.2 : STROKE_W;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h, w, h, 16);
    ctx.fill();
    ctx.stroke();

    // Downward speech-bubble pointer aimed cleanly into the water
    const ptrH = isVuong ? 28 : 18;
    const ptrW = isVuong ? 14 : 10;
    ctx.beginPath();
    ctx.moveTo(x - ptrW, y - 2);
    ctx.lineTo(x + ptrW, y - 2);
    ctx.lineTo(x, y + ptrH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = fill;
    ctx.fillRect(x - ptrW - 2, y - 7, ptrW * 2 + 4, 7);

    ctx.fillStyle = "#1E1B18";
    ctx.font = `800 ${isVuong ? 35 : 25}px "Baloo2Local", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y - h / 2 + 2);
  } else if (style === "yellow_arrow") {
    const w = 132;
    const h = 46;
    ctx.fillStyle = "#FFE047";
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h, w, h, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#1E1B18";
    ctx.font = `800 26px "Baloo2Local", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y - h / 2 + 1);

    // Big brown wooden downward arrow pointing at the sluice
    ctx.fillStyle = "#9C6938";
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 8);
    ctx.lineTo(x + 10, y + 8);
    ctx.lineTo(x + 10, y + 36);
    ctx.lineTo(x + 22, y + 36);
    ctx.lineTo(x, y + 60);
    ctx.lineTo(x - 22, y + 36);
    ctx.lineTo(x - 10, y + 36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = "#8E683B";
    ctx.fillRect(x - 4, y, 8, 56);
    ctx.strokeRect(x - 4, y, 8, 56);

    ctx.fillStyle = "#F5E6C4";
    ctx.beginPath();
    ctx.roundRect(x - 54, y - 34, 108, 36, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#231F20";
    ctx.font = `800 22px "Baloo2Local", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y - 15);
  }
  ctx.restore();
}
