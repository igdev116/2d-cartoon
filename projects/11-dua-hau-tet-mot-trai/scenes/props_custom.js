import {
  OUTLINE,
  STROKE_W,
  CREAM_WHITE,
  CEL_SHADOW,
  GROUND_Y,
  CANVAS_W,
  CANVAS_H,
  drawContactShadow,
} from "../../../src/theme/palette.js";
import {
  clamp,
  lerp,
  smoothstep,
  EASE_POP_IN,
  EASE_POP_OUT,
  EASE_IMPACT,
  mulberry32,
} from "../../../src/engine/math.js";
import {
  drawTiledRoof,
  drawBrickSurface,
  drawWoodPlanks,
  drawOrganicGrassEdge,
  drawBackdropBananaAndFoliage,
} from "../../../src/assets/textures.js";

export const HUT_X = 415;
export const VALVE_X = 602;
export const HERO_X = 875;
export const RIGHT_X = 1285;
export const BED_TOP_Y = GROUND_Y - 26; // 834

// Precomputed deterministic soil pebbles across deep cutaway
const PEBBLES = (() => {
  const rng = mulberry32(1101);
  const list = [];
  for (let i = 0; i < 72; i++) {
    list.push({
      x: 100 + rng() * 1600,
      y: GROUND_Y + 34 + rng() * 440,
      rx: 6 + rng() * 14,
      ry: 3.5 + rng() * 8,
      rot: rng() * Math.PI,
      tone: rng() > 0.5 ? "rgba(74, 46, 26, 0.34)" : "rgba(154, 114, 74, 0.28)",
    });
  }
  return list;
})();

const EXTRA_BUDS = [
  { dx: -176, dy: 5, r: 16, dir: -1.15 },
  { dx: -138, dy: -6, r: 17, dir: -0.92 },
  { dx: -100, dy: 7, r: 16, dir: -0.68 },
  { dx: -58, dy: -4, r: 17, dir: -0.45 },
  { dx: 58, dy: 5, r: 16, dir: 0.45 },
  { dx: 98, dy: -6, r: 17, dir: 0.72 },
  { dx: 136, dy: 6, r: 16, dir: 0.96 },
  { dx: 172, dy: -3, r: 17, dir: 1.18 },
  { dx: 204, dy: 7, r: 15, dir: 1.38 },
];

/**
 * Festive Vietnamese Mai Vàng (Tet Ochna tree) with swaying branches & red lucky envelopes
 */
export function drawTetMaiTree(ctx, x, footY, time, scale = 1.12) {
  ctx.save();
  ctx.translate(x, footY);
  ctx.scale(scale, scale);

  const sway = Math.sin(time * 2.1 + x * 0.02) * 5.2;

  // Trunk
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.fillStyle = "#6E4730";
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.quadraticCurveTo(-8, -62, -5 + sway * 0.25, -124);
  ctx.lineTo(8 + sway * 0.25, -124);
  ctx.quadraticCurveTo(10, -62, 14, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Branches
  ctx.strokeStyle = "#5B3824";
  ctx.lineWidth = 6.8;
  ctx.lineCap = "round";
  const branches = [
    [0, -90, -52 + sway * 0.55, -142],
    [2, -100, 58 + sway * 0.55, -148],
    [0, -116, -32 + sway * 0.75, -184],
    [2, -116, 34 + sway * 0.75, -180],
    [0, -120, sway * 0.85, -200],
  ];
  for (const [x1, y1, x2, y2] of branches) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Golden Tet Mai Blossom Clusters
  const clusters = [
    [-52, -144, 24],
    [58, -150, 24],
    [-32, -184, 28],
    [34, -182, 27],
    [0, -200, 29],
    [-12, -154, 23],
    [20, -152, 22],
  ];
  for (let i = 0; i < clusters.length; i++) {
    const [cx, cy, r] = clusters[i];
    const bx = cx + sway * (0.48 + (i % 3) * 0.14);
    ctx.fillStyle = "#FFD54F";
    ctx.beginPath();
    ctx.arc(bx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    const rng = mulberry32(400 + i * 17);
    for (let f = 0; f < 6; f++) {
      const fx = bx + (rng() - 0.5) * r * 1.2;
      const fy = cy + (rng() - 0.5) * r * 1.2;
      ctx.fillStyle = f % 2 === 0 ? "#FFCA28" : "#FFE082";
      ctx.beginPath();
      ctx.arc(fx, fy, 6.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#E65100";
      ctx.beginPath();
      ctx.arc(fx, fy, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Swaying red lucky envelopes (lì xì)
  const envelopes = [
    [-46 + sway * 0.55, -120],
    [50 + sway * 0.55, -126],
    [14 + sway * 0.65, -162],
  ];
  for (const [ex, ey] of envelopes) {
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(Math.sin(time * 3.1 + ex) * 0.18);
    ctx.fillStyle = "#D82A2A";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-5.5, 0, 11, 16, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFCA28";
    ctx.fillRect(-2.8, 5, 5.6, 4.5);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Gently drifting golden Tet Mai petals during the festive Finale!
 */
export function drawFallingMaiPetals(ctx, centerX, baseY, time, alpha = 1) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  for (let i = 0; i < 16; i++) {
    const cycle = (time * (0.28 + (i % 4) * 0.05) + i * 0.17) % 1;
    const px =
      centerX - 240 + ((i * 53) % 480) + Math.sin(time * 2.4 + i * 1.3) * 26;
    const py = baseY - 260 + cycle * 275;
    const rot = time * (2.2 + (i % 3)) + i;
    const fade = smoothstep(0, 0.12, cycle) * (1 - smoothstep(0.84, 1, cycle));
    ctx.save();
    ctx.globalAlpha = alpha * fade;
    ctx.translate(px, py);
    ctx.rotate(rot);
    ctx.fillStyle = i % 2 === 0 ? "#FFCA28" : "#FFE082";
    ctx.beginPath();
    ctx.ellipse(0, 0, 6.2, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Buzzing honeybees / butterflies around the melon blossoms (living world!)
 */
export function drawPollinationBees(ctx, cx, bedY, time, alpha = 1) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const bees = [
    { ox: -52, oy: -48, rx: 32, ry: 14, spd: 2.6, ph: 0 },
    { ox: 46, oy: -54, rx: 28, ry: 16, spd: 3.1, ph: 2.1 },
  ];
  for (const b of bees) {
    const bx = cx + b.ox + Math.cos(time * b.spd + b.ph) * b.rx;
    const by = bedY + b.oy + Math.sin(time * b.spd * 1.7 + b.ph) * b.ry;
    const dir = -Math.sin(time * b.spd + b.ph) >= 0 ? 1 : -1;
    const wingY = Math.sin(time * 38 + b.ph) * 4;
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(dir, 1);
    // Translucent flapping wings
    ctx.fillStyle = "rgba(255,255,255,0.78)";
    ctx.beginPath();
    ctx.ellipse(-2, -6 + wingY * 0.4, 5.5, 3.5, -0.4, 0, Math.PI * 2);
    ctx.ellipse(2, -6 - wingY * 0.4, 5.5, 3.5, 0.4, 0, Math.PI * 2);
    ctx.fill();
    // Striped yellow-black body
    ctx.fillStyle = "#FFCA28";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(-2, -4, 2.2, 8);
    ctx.fillRect(2, -3.5, 2.0, 7);
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Full unified Tet countryside backdrop anchored to GROUND_Y = 860
 */
export function drawFieldBackdrop(
  ctx,
  theme,
  time,
  { showAltarMelons = false, altarScale = 1, showTetLanterns = true } = {}
) {
  // Taller midground banana & tropical foliage framing the compact field
  drawBackdropBananaAndFoliage(ctx, 145, GROUND_Y, 1.15, 11, time);
  drawBackdropBananaAndFoliage(ctx, 548, GROUND_Y, 0.88, 22, time);
  drawBackdropBananaAndFoliage(ctx, 1110, GROUND_Y, 0.90, 33, time);
  drawBackdropBananaAndFoliage(ctx, 1495, GROUND_Y, 1.14, 44, time);

  // Blooming Tet Mai tree right beside the hut
  drawTetMaiTree(ctx, 250, GROUND_Y, time, 1.12);

  // Festive red/gold Tet bunting flags swaying in the wind between Hut & Valve
  const buntingSway = Math.sin(time * 2.8) * 4.5;
  ctx.save();
  ctx.strokeStyle = "#7D5636";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(528, GROUND_Y - 196);
  ctx.quadraticCurveTo(574, GROUND_Y - 166 + buntingSway, 622, GROUND_Y - 192);
  ctx.stroke();
  const flagColors = ["#E53935", "#FFCA28", "#E53935", "#FFCA28", "#E53935"];
  for (let i = 0; i < 5; i++) {
    const t = (i + 0.5) / 5;
    const fx = lerp(532, 618, t);
    const fy =
      lerp(GROUND_Y - 195, GROUND_Y - 192, t) +
      Math.sin(t * Math.PI) * (16 + buntingSway * 0.6);
    const flutter = Math.sin(time * 5.2 + i * 0.9) * 4.2;
    ctx.fillStyle = flagColors[i];
    ctx.beginPath();
    ctx.moveTo(fx - 8, fy);
    ctx.lineTo(fx + 8, fy);
    ctx.lineTo(fx + flutter, fy + 18);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Field Hut (Chòi canh dưa Tết) — scaled up ~1.14x for rich screen presence!
  const hutTopY = GROUND_Y - 182;
  ctx.save();
  // Back timber wall planks
  drawWoodPlanks(ctx, 312, hutTopY + 12, 212, 170, {
    color: "#B68052",
    vertical: true,
    count: 9,
    grain: true,
  });

  // Hut support columns
  drawWoodPlanks(ctx, 300, hutTopY + 4, 18, 178, {
    color: "#7B4F2E",
    vertical: true,
    count: 2,
    grain: false,
  });
  drawWoodPlanks(ctx, 514, hutTopY + 4, 18, 178, {
    color: "#7B4F2E",
    vertical: true,
    count: 2,
    grain: false,
  });

  // Warm terracotta tiled roof using textures.js
  drawTiledRoof(ctx, 280, hutTopY - 72, 272, 84, {
    color: "#C85A32",
    shadeColor: "#9A3F20",
    rows: 4,
    slope: 22,
    ridge: true,
  });

  // Hanging glowing red Tet lantern under the hut eave!
  if (showTetLanterns) {
    const lSway = Math.sin(time * 2.4) * 0.12;
    ctx.save();
    ctx.translate(506, hutTopY + 10);
    ctx.rotate(lSway);
    ctx.strokeStyle = "#FFCA28";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 12);
    ctx.stroke();
    ctx.fillStyle = "#E53935";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 24, 12, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFCA28";
    ctx.fillRect(-6, 10, 12, 4);
    ctx.fillRect(-6, 36, 12, 4);
    ctx.strokeStyle = "#FFCA28";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 40);
    ctx.lineTo(0, 52);
    ctx.stroke();
    ctx.restore();
  }

  // Wooden Tet Display Table inside the hut
  const tableY = GROUND_Y - 72;
  drawWoodPlanks(ctx, 336, tableY, 162, 18, {
    color: "#8C5A34",
    vertical: false,
    count: 2,
    grain: true,
  });
  drawWoodPlanks(ctx, 348, tableY + 18, 13, 54, {
    color: "#704526",
    vertical: true,
    count: 1,
    grain: false,
  });
  drawWoodPlanks(ctx, 474, tableY + 18, 13, 54, {
    color: "#704526",
    vertical: true,
    count: 1,
    grain: false,
  });

  // Red Tet silk table runner cloth with gold border
  ctx.fillStyle = "#D62828";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W * 0.85;
  ctx.beginPath();
  ctx.roundRect(356, tableY, 122, 32, 4);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#FFCA28";
  ctx.lineWidth = 2.2;
  ctx.strokeRect(363, tableY + 6, 108, 20);

  // Vase of Tet Mai on left corner of table
  ctx.fillStyle = "#E8D5B5";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.roundRect(342, tableY - 28, 17, 28, 6);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#6E4730";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(350, tableY - 28);
  ctx.lineTo(343, tableY - 54);
  ctx.moveTo(350, tableY - 32);
  ctx.lineTo(360, tableY - 49);
  ctx.stroke();
  ctx.fillStyle = "#FFCA28";
  for (const [mx, my] of [
    [343, tableY - 55],
    [352, tableY - 47],
    [360, tableY - 50],
    [339, tableY - 42],
  ]) {
    ctx.beginPath();
    ctx.arc(mx, my, 4.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pair of prized round Tet Watermelons with red ribbon & green T-stem!
  if (showAltarMelons && altarScale > 0.02) {
    ctx.save();
    ctx.translate(422, tableY);
    ctx.scale(altarScale, altarScale);
    drawWatermelon(ctx, -30, -25, 27, {
      tStem: true,
      redRibbon: true,
      glossy: true,
      time,
    });
    drawWatermelon(ctx, 29, -27, 29, {
      tStem: true,
      redRibbon: true,
      glossy: true,
      time,
    });
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Brick Irrigation Standpipe & Red Shutoff Valve at x = VALVE_X
 * Water stream visibly shrinks & retracts cleanly as turnProgress goes 0 -> 1!
 */
export function drawIrrigationValve(
  ctx,
  time,
  {
    valveClosed = false,
    turnAngle = 0,
    flowStrength = 1, // 1 = full stream, shrinks smoothly to 0 as valve shuts!
    lastDropProgress = -1,
  } = {}
) {
  const wheelY = GROUND_Y - 128; // 732 — right at Bà's hands!
  const pipeY = GROUND_Y - 52; // 808

  ctx.save();
  drawContactShadow(ctx, VALVE_X, GROUND_Y + 2, 36, 8, 0.22);

  // Horizontal blue PVC pipe leading into Hero Bed
  ctx.fillStyle = "#3B82A6";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(VALVE_X + 18, pipeY, 72, 15, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "rgba(255,255,255,0.28)";
  ctx.fillRect(VALVE_X + 22, pipeY + 3, 64, 3.5);

  ctx.fillStyle = "#2A6484";
  ctx.beginPath();
  ctx.roundRect(VALVE_X + 84, pipeY - 3, 11, 21, 3);
  ctx.fill();
  ctx.stroke();

  // Animated water stream that visibly shrinks & retracts as Bà cranks the valve!
  if (flowStrength > 0.04) {
    const f = clamp(flowStrength, 0, 1);
    const reach = lerp(8, 30, f);
    ctx.save();
    ctx.strokeStyle = "#4FC3F7";
    ctx.lineWidth = 2.5 + 5.5 * f;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(VALVE_X + 95, pipeY + 7);
    ctx.quadraticCurveTo(
      VALVE_X + 95 + reach * 0.65,
      pipeY + 8,
      VALVE_X + 95 + reach,
      pipeY + 28
    );
    ctx.stroke();

    ctx.strokeStyle = "rgba(250,245,234,0.72)";
    ctx.lineWidth = 1.6 + 1.2 * f;
    ctx.setLineDash([6, 8]);
    ctx.lineDashOffset = -time * (35 + 40 * f);
    ctx.beginPath();
    ctx.moveTo(VALVE_X + 95, pipeY + 6);
    ctx.quadraticCurveTo(
      VALVE_X + 95 + reach * 0.62,
      pipeY + 7,
      VALVE_X + 95 + reach - 2,
      pipeY + 27
    );
    ctx.stroke();
    ctx.restore();
  } else if (lastDropProgress >= 0 && lastDropProgress <= 1) {
    const dy = lerp(pipeY + 12, pipeY + 42, lastDropProgress * lastDropProgress);
    const alpha = 1 - smoothstep(0.75, 1, lastDropProgress);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#4FC3F7";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(VALVE_X + 96, dy - 7);
    ctx.quadraticCurveTo(VALVE_X + 102, dy + 2, VALVE_X + 96, dy + 6);
    ctx.quadraticCurveTo(VALVE_X + 90, dy + 2, VALVE_X + 96, dy - 7);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Brick pedestal using textures.js
  drawBrickSurface(ctx, VALVE_X - 30, GROUND_Y - 92, 60, 94, {
    baseColor: "#B96443",
    altColor: "#9E4F32",
    brickW: 19,
    brickH: 11,
    radius: 4,
  });

  // Top stone cap
  ctx.fillStyle = "#C7BEB2";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(VALVE_X - 34, GROUND_Y - 101, 68, 13, 3);
  ctx.fill();
  ctx.stroke();

  // Vertical standpipe neck
  ctx.fillStyle = "#4D94B8";
  ctx.beginPath();
  ctx.roundRect(VALVE_X - 8, wheelY, 16, 29, 3);
  ctx.fill();
  ctx.stroke();

  // Red Valve Wheel (rotates visibly as Bà grips & cranks it!)
  ctx.save();
  ctx.translate(VALVE_X, wheelY);
  ctx.rotate(turnAngle);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.fillStyle = valveClosed ? "#C62828" : "#E53935";
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = CREAM_WHITE;
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#C62828";
  ctx.lineWidth = 4.8;
  ctx.beginPath();
  ctx.moveTo(-13, 0);
  ctx.lineTo(13, 0);
  ctx.moveTo(0, -13);
  ctx.lineTo(0, 13);
  ctx.stroke();

  ctx.fillStyle = "#FFD54F";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Crisp "KHÓA" sign popping in once shut
  if (valveClosed) {
    ctx.save();
    ctx.fillStyle = "#D32F2F";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(VALVE_X - 26, GROUND_Y - 78, 52, 23, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = CREAM_WHITE;
    ctx.font = "900 13px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("KHÓA", VALVE_X, GROUND_Y - 66);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Rich Living Cutaway Earth: 3 strata layers, wider deeper roots, wriggling earthworms,
 * underground moisture veins, raised melon beds, and animated flows!
 */
export function drawCutawaySoilAndBeds(
  ctx,
  theme,
  time,
  {
    heroDryness = 0,
    rightDryness = 0,
    heroWaterUp = 0,
    heroSugarUp = 0,
    rightFloodSurge = 0,
  } = {}
) {
  ctx.save();

  // Deep Cutaway Earth extending well past bottom
  const soilGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 520);
  soilGrad.addColorStop(0, "#8D5B34");
  soilGrad.addColorStop(0.26, "#754727");
  soilGrad.addColorStop(0.62, "#5D371D");
  soilGrad.addColorStop(1, "#442613");
  ctx.fillStyle = soilGrad;
  ctx.fillRect(-120, GROUND_Y, 2150, CANVAS_H + 800);

  // Rich topsoil band (humus) + deeper clay strata waves (no black outlines)
  ctx.fillStyle = "rgba(56, 32, 16, 0.22)";
  ctx.beginPath();
  ctx.moveTo(-120, GROUND_Y + 62);
  ctx.bezierCurveTo(360, GROUND_Y + 48, 920, GROUND_Y + 78, 2000, GROUND_Y + 56);
  ctx.lineTo(2000, GROUND_Y + 175);
  ctx.bezierCurveTo(1080, GROUND_Y + 198, 440, GROUND_Y + 158, -120, GROUND_Y + 184);
  ctx.closePath();
  ctx.fill();

  // Subtle deep aquifer moisture ribbon near bottom of cutaway
  ctx.fillStyle = "rgba(41, 182, 246, 0.14)";
  ctx.beginPath();
  ctx.moveTo(-120, GROUND_Y + 250);
  ctx.bezierCurveTo(480, GROUND_Y + 228, 1020, GROUND_Y + 266, 2000, GROUND_Y + 242);
  ctx.lineTo(2000, GROUND_Y + 310);
  ctx.bezierCurveTo(1060, GROUND_Y + 332, 460, GROUND_Y + 294, -120, GROUND_Y + 318);
  ctx.closePath();
  ctx.fill();

  // Organic pebbles underground
  for (const p of PEBBLES) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.tone;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Living pink earthworms slowly inching through fertile soil!
  drawEarthworm(ctx, 695 + Math.sin(time * 0.45) * 18, GROUND_Y + 132, time, 1);
  drawEarthworm(ctx, 1035 - Math.sin(time * 0.38 + 1.4) * 16, GROUND_Y + 178, time + 1.8, -1);
  drawEarthworm(ctx, 1385 + Math.sin(time * 0.42 + 2.5) * 15, GROUND_Y + 125, time + 0.9, 1);

  // Right-bed dark damp soak zone when Ông floods it
  if (rightFloodSurge > 0.02) {
    ctx.save();
    const soakGrad = ctx.createRadialGradient(
      RIGHT_X,
      GROUND_Y + 55,
      14,
      RIGHT_X,
      GROUND_Y + 115,
      195
    );
    soakGrad.addColorStop(0, `rgba(41, 182, 246, ${0.46 * rightFloodSurge})`);
    soakGrad.addColorStop(0.6, `rgba(2, 119, 189, ${0.26 * rightFloodSurge})`);
    soakGrad.addColorStop(1, "rgba(2, 119, 189, 0)");
    ctx.fillStyle = soakGrad;
    ctx.beginPath();
    ctx.ellipse(RIGHT_X, GROUND_Y + 105, 195, 145, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Wider, deeper, livelier root networks (fill ~65% of soil depth naturally!)
  drawRootNetwork(ctx, HERO_X, GROUND_Y + 2, 1.18, time, {
    waterFlow: heroWaterUp,
    sugarFlow: heroSugarUp,
  });
  drawRootNetwork(ctx, RIGHT_X, GROUND_Y + 2, 1.0, time, {
    waterFlow: rightFloodSurge * 1.45,
    sugarFlow: 0,
    surge: rightFloodSurge > 0.25,
  });

  // Organic grass edge across the field, with clean gaps at the raised beds
  drawOrganicGrassEdge(ctx, -80, 1960, GROUND_Y, theme, 1109, [
    [650, 1100],
    [1140, 1435],
  ]);

  // Raised Alluvial Bed #1 (Hero Bed)
  drawRaisedMelonBed(ctx, 660, 1090, GROUND_Y, heroDryness, 111);

  // Raised Alluvial Bed #2 (Ông's Right Bed)
  drawRaisedMelonBed(ctx, 1148, 1425, GROUND_Y, rightDryness, 222);

  ctx.restore();
}

function drawEarthworm(ctx, x, y, time, dir = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  const w = Math.sin(time * 2.8) * 3.5;
  ctx.strokeStyle = "rgba(44, 24, 14, 0.45)";
  ctx.lineWidth = 9.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-18, 2);
  ctx.bezierCurveTo(-8, -5 + w, 6, 7 - w, 18, 0);
  ctx.stroke();

  ctx.strokeStyle = "#E49A8E";
  ctx.lineWidth = 5.5;
  ctx.stroke();

  // Warm clitellum band
  ctx.strokeStyle = "#F3BEB3";
  ctx.lineWidth = 6.2;
  ctx.beginPath();
  ctx.moveTo(2, 2 - w * 0.2);
  ctx.lineTo(8, 1 - w * 0.2);
  ctx.stroke();
  ctx.restore();
}

function drawRaisedMelonBed(ctx, left, right, groundY, dryness, seed) {
  const w = right - left;
  const topY = BED_TOP_Y;
  const soilColor = dryness > 0.35 ? "#A9825A" : "#7C5232";
  const topHighlight = dryness > 0.35 ? "#C49E72" : "#966842";

  ctx.save();
  ctx.fillStyle = soilColor;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(left - 12, groundY + 4);
  ctx.quadraticCurveTo(left + 12, topY, left + 30, topY);
  ctx.lineTo(right - 30, topY);
  ctx.quadraticCurveTo(right - 12, topY, right + 12, groundY + 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = topHighlight;
  ctx.beginPath();
  ctx.roundRect(left + 22, topY + 2, w - 44, 9, 4);
  ctx.fill();

  const rng = mulberry32(seed);
  ctx.strokeStyle = "#E6B84C";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  for (let i = 0; i < Math.floor(w / 18); i++) {
    const sx = left + 26 + rng() * (w - 52);
    const sy = topY + 3 + rng() * 14;
    const ang = (rng() - 0.5) * 0.45;
    const len = 12 + rng() * 14;
    ctx.beginPath();
    ctx.moveTo(sx - Math.cos(ang) * len * 0.5, sy - Math.sin(ang) * len * 0.5);
    ctx.lineTo(sx + Math.cos(ang) * len * 0.5, sy + Math.sin(ang) * len * 0.5);
    ctx.stroke();
  }

  if (dryness > 0.25) {
    ctx.strokeStyle = `rgba(58, 36, 20, ${clamp((dryness - 0.2) * 0.9, 0, 0.85)})`;
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const cx = left + 45 + (i / 5) * (w - 90);
      ctx.beginPath();
      ctx.moveTo(cx, topY + 2);
      ctx.lineTo(cx - 5, topY + 12);
      ctx.lineTo(cx + 3, topY + 21);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawRootNetwork(
  ctx,
  cx,
  startY,
  scale,
  time,
  { waterFlow = 0, sugarFlow = 0, surge = false } = {}
) {
  ctx.save();
  ctx.translate(cx, startY);
  ctx.scale(scale, scale);

  const branches = [
    [
      [0, -14],
      [-7, 62],
      [9, 138],
      [-5, 215],
    ],
    [
      [-3, 18],
      [-68, 44],
      [-136, 82],
      [-186, 122],
    ],
    [
      [4, 22],
      [72, 48],
      [140, 86],
      [190, 126],
    ],
    [
      [-4, 72],
      [-56, 118],
      [-108, 168],
      [-142, 206],
    ],
    [
      [5, 76],
      [60, 122],
      [112, 170],
      [148, 208],
    ],
    [
      [-70, 46],
      [-86, 98],
      [-64, 148],
    ],
    [
      [74, 50],
      [88, 102],
      [66, 152],
    ],
  ];

  for (let pass = 0; pass < 2; pass++) {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let b = 0; b < branches.length; b++) {
      const pts = branches[b];
      const baseW = b === 0 ? 11.5 : b < 5 ? 7.8 : 4.8;
      ctx.strokeStyle = pass === 0 ? "#4D311B" : "#D9B98A";
      ctx.lineWidth = pass === 0 ? baseW + 3.6 : baseW;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i][0], pts[i][1]);
      }
      ctx.stroke();
    }
  }

  // Animated blue water pulses rising along roots
  if (waterFlow > 0.05) {
    const speed = surge ? 2.5 : 1.25;
    const count = surge ? 24 : 14;
    ctx.fillStyle = surge ? "#29B6F6" : "#4FC3F7";
    for (let i = 0; i < count; i++) {
      const bIdx = i % 5;
      const pts = branches[bIdx];
      const u = 1 - ((time * speed + i * 0.21) % 1);
      const segF = u * (pts.length - 1);
      const idx = Math.min(pts.length - 2, Math.floor(segF));
      const frac = segF - idx;
      const px = lerp(pts[idx][0], pts[idx + 1][0], frac);
      const py = lerp(pts[idx][1], pts[idx + 1][1], frac);
      ctx.beginPath();
      ctx.arc(px, py, surge ? 6.5 : 4.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Animated golden sugar sparkles rising during water cut-off
  if (sugarFlow > 0.05) {
    for (let i = 0; i < 16; i++) {
      const bIdx = i % 5;
      const pts = branches[bIdx];
      const u = 1 - ((time * 1.05 + i * 0.17) % 1);
      const segF = u * (pts.length - 1);
      const idx = Math.min(pts.length - 2, Math.floor(segF));
      const frac = segF - idx;
      const px = lerp(pts[idx][0], pts[idx + 1][0], frac);
      const py = lerp(pts[idx][1], pts[idx + 1][1], frac);
      ctx.fillStyle = i % 2 === 0 ? "#FFD54F" : "#FFF176";
      ctx.beginPath();
      ctx.arc(px, py, 5.2 * sugarFlow, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * Lush swaying watermelon vine with clearly visible wind-swaying lobed leaves & blossoms
 */
export function drawWatermelonVine(
  ctx,
  cx,
  bedY,
  halfSpan,
  time,
  { showFlowers = false, pollenProgress = 0, seed = 11 } = {}
) {
  ctx.save();
  const sway = Math.sin(time * 2.6 + seed) * 4.2;

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 9.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - halfSpan, bedY - 2);
  ctx.bezierCurveTo(
    cx - halfSpan * 0.45,
    bedY - 14,
    cx + halfSpan * 0.45,
    bedY + 6,
    cx + halfSpan,
    bedY - 4
  );
  ctx.stroke();

  ctx.strokeStyle = "#4E9440";
  ctx.lineWidth = 5;
  ctx.stroke();

  // Curly swaying tendrils
  ctx.strokeStyle = "#5DA84B";
  ctx.lineWidth = 2.6;
  for (let i = -2; i <= 2; i++) {
    if (i === 0) continue;
    const tx = cx + i * (halfSpan * 0.36);
    const ty = bedY - 8;
    const tSway = Math.sin(time * 3.0 + i * 1.1) * 5.0;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.bezierCurveTo(
      tx + 6 + tSway * 0.4,
      ty - 16,
      tx - 8 + tSway,
      ty - 24,
      tx + 4 + tSway,
      ty - 32
    );
    ctx.stroke();
  }

  // Layered lobed leaves with clear breeze sway
  const rng = mulberry32(seed * 31);
  const leafCount = Math.max(8, Math.floor(halfSpan / 21));
  for (let i = 0; i < leafCount; i++) {
    const frac = i / (leafCount - 1);
    const lx = lerp(cx - halfSpan + 10, cx + halfSpan - 10, frac);
    const ly = bedY - 11 - (i % 2) * 10 + (rng() - 0.5) * 6;
    const tilt = (rng() - 0.5) * 0.72 + Math.sin(time * 2.9 + i * 0.85) * 0.14;
    const sz = 20 + rng() * 9;
    drawLobedMelonLeaf(
      ctx,
      lx,
      ly,
      sz,
      tilt,
      i % 2 === 0 ? "#438E3B" : "#55A646"
    );
  }

  // Blossoms during morning pollination (female hero flower right in front of Bà!)
  if (showFlowers) {
    const flowerPositions = [
      { x: cx - 78, y: bedY - 26, isFemale: false },
      { x: cx + 10, y: bedY - 30, isFemale: true },
      { x: cx + 74, y: bedY - 26, isFemale: false },
      { x: cx + 124, y: bedY - 24, isFemale: true },
    ];
    for (let i = 0; i < flowerPositions.length; i++) {
      const f = flowerPositions[i];
      drawMelonFlower(
        ctx,
        f.x + sway * 0.35,
        f.y + Math.sin(time * 3.4 + i) * 2.2,
        14,
        f.isFemale
      );
    }

    if (pollenProgress > 0.05) {
      for (let p = 0; p < 7; p++) {
        const u = (time * 1.4 + p * 0.15) % 1;
        const px = cx + 10 + Math.cos(u * Math.PI * 2 + p) * (10 + u * 16);
        const py = bedY - 32 - u * 26;
        ctx.fillStyle = "#FFEA00";
        ctx.beginPath();
        ctx.arc(px, py, 3.6 * (1 - u * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  ctx.restore();
}

function drawLobedMelonLeaf(ctx, x, y, size, angle, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = fill;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.1;

  ctx.beginPath();
  ctx.moveTo(0, size * 0.5);
  ctx.bezierCurveTo(
    -size * 0.9,
    size * 0.3,
    -size * 0.95,
    -size * 0.35,
    -size * 0.38,
    -size * 0.35
  );
  ctx.bezierCurveTo(
    -size * 0.45,
    -size * 0.95,
    size * 0.45,
    -size * 0.95,
    size * 0.38,
    -size * 0.35
  );
  ctx.bezierCurveTo(
    size * 0.95,
    -size * 0.35,
    size * 0.9,
    size * 0.3,
    0,
    size * 0.5
  );
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "rgba(218, 245, 186, 0.55)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.42);
  ctx.lineTo(0, -size * 0.55);
  ctx.moveTo(0, 0);
  ctx.lineTo(-size * 0.42, -size * 0.16);
  ctx.moveTo(0, 0);
  ctx.lineTo(size * 0.42, -size * 0.16);
  ctx.stroke();
  ctx.restore();
}

export function drawMelonFlower(ctx, x, y, r, isFemale = false) {
  ctx.save();
  ctx.translate(x, y);
  if (isFemale) {
    ctx.fillStyle = "#5EA847";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(0, r * 0.72, r * 0.44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = "#FFCA28";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.55, r * 0.32, r * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = "#FF8F00";
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Woven golden straw nest (ổ rơm khô) tucked beneath the Hero Melon
 */
export function drawStrawNest(ctx, x, y, progress = 1) {
  if (progress <= 0.01) return;
  const sc = EASE_POP_IN(clamp(progress, 0, 1));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);

  drawContactShadow(ctx, 0, 6, 60, 11, 0.22);

  ctx.fillStyle = "#E6B646";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.ellipse(0, 0, 60, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#C69028";
  ctx.beginPath();
  ctx.ellipse(0, -2, 43, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#F5D26E";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  const strands = [
    [-58, 4, -24, -7],
    [-40, 11, 8, -5],
    [-12, 13, 38, -4],
    [18, 9, 58, 1],
    [-48, -4, -10, 9],
    [-4, -6, 46, 8],
  ];
  for (const [x1, y1, x2, y2] of strands) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Hero / Generic Striped Tet Watermelon
 * FIXED cutaway reveal: uses crisp RADIAL IRIS CLIP (`cutawayIris: 0..1`)
 * so ruby-red flesh is ALWAYS 100% vibrant opaque — NEVER muddy brown-grey!
 */
export function drawWatermelon(
  ctx,
  x,
  y,
  radius,
  {
    rotation = 0,
    paleSpotAlpha = 0,
    paleSpotAngle = 1.25,
    cutawayIris = 0, // 0..1 circular iris reveal (ZERO brown alpha-blending!)
    sweetness = 0.85,
    tStem = false,
    redRibbon = false,
    glossy = true,
    strain = 0,
    sx = 1,
    sy = 1,
    time = 0,
  } = {}
) {
  ctx.save();
  const shakeX = strain > 0.05 ? Math.sin(time * 62) * strain * 5.2 : 0;
  const shakeY = strain > 0.05 ? Math.cos(time * 68) * strain * 3.4 : 0;
  ctx.translate(x + shakeX, y + shakeY);
  ctx.scale(sx, sy);

  drawContactShadow(ctx, 0, radius * 0.92, radius * 0.85, radius * 0.22, 0.22);

  // Stem
  if (tStem) {
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 7.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -radius + 2);
    ctx.quadraticCurveTo(2, -radius - 13, 0, -radius - 19);
    ctx.moveTo(-14, -radius - 18);
    ctx.quadraticCurveTo(0, -radius - 22, 14, -radius - 17);
    ctx.stroke();
    ctx.strokeStyle = "#5CB848";
    ctx.lineWidth = 3.8;
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 6.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -radius + 2);
    ctx.quadraticCurveTo(-5, -radius - 11, -12, -radius - 13);
    ctx.stroke();
    ctx.strokeStyle = "#52A340";
    ctx.lineWidth = 3.2;
    ctx.stroke();
  }

  // Main clipped sphere
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.clip();

  // Base deep emerald green rind
  const baseGrad = ctx.createRadialGradient(
    -radius * 0.3,
    -radius * 0.32,
    radius * 0.1,
    0,
    0,
    radius * 1.15
  );
  baseGrad.addColorStop(0, "#4BA845");
  baseGrad.addColorStop(0.55, "#2C7D32");
  baseGrad.addColorStop(1, "#1B5623");
  ctx.fillStyle = baseGrad;
  ctx.fillRect(-radius - 4, -radius - 4, radius * 2 + 8, radius * 2 + 8);

  // Dark-green meridian stripes (shift clearly as Bà rotates the melon!)
  ctx.save();
  ctx.rotate(rotation * 0.45);
  ctx.strokeStyle = "#164A1E";
  ctx.lineWidth = Math.max(3, radius * 0.14);
  ctx.lineCap = "round";
  for (const off of [-0.62, -0.22, 0.22, 0.62]) {
    ctx.beginPath();
    ctx.moveTo(0, -radius - 2);
    ctx.bezierCurveTo(
      off * radius * 1.45,
      -radius * 0.35,
      off * radius * 1.45,
      radius * 0.35,
      0,
      radius + 2
    );
    ctx.stroke();
  }
  ctx.restore();

  // Pale underside spot (rotates smoothly into sunlight and turns green!)
  if (paleSpotAlpha > 0.02) {
    const px = Math.cos(paleSpotAngle) * radius * 0.44;
    const py = Math.sin(paleSpotAngle) * radius * 0.44;
    ctx.fillStyle = `rgba(244, 234, 170, ${clamp(paleSpotAlpha, 0, 0.94)})`;
    ctx.beginPath();
    ctx.ellipse(
      px,
      py,
      radius * 0.46,
      radius * 0.32,
      paleSpotAngle * 0.4,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // CRISP RADIAL IRIS CUTAWAY: 100% opaque sparkling ruby-red flesh!
  if (cutawayIris > 0.02) {
    const irisR = radius * 0.88 * clamp(cutawayIris, 0, 1);
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, irisR, 0, Math.PI * 2);
    ctx.clip();

    // Crisp cream-white inner pith border
    ctx.fillStyle = "#F4F8E2";
    ctx.beginPath();
    ctx.arc(0, 0, irisR, 0, Math.PI * 2);
    ctx.fill();

    // Vivid sparkling ruby-red flesh (NEVER alpha-muddied over green!)
    const fleshGrad = ctx.createRadialGradient(
      -radius * 0.18,
      -radius * 0.18,
      2,
      0,
      0,
      radius * 0.84
    );
    fleshGrad.addColorStop(0, sweetness > 0.5 ? "#FF4747" : "#F48FB1");
    fleshGrad.addColorStop(0.65, sweetness > 0.5 ? "#E53935" : "#EC407A");
    fleshGrad.addColorStop(1, sweetness > 0.5 ? "#C62828" : "#D81B60");
    ctx.fillStyle = fleshGrad;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(0, irisR - 5.5), 0, Math.PI * 2);
    ctx.fill();

    // Glossy black seeds
    ctx.fillStyle = "#2C221E";
    for (let s = 0; s < 8; s++) {
      const a = (s / 8) * Math.PI * 2 + 0.25;
      const dist = radius * (s % 2 === 0 ? 0.44 : 0.26);
      ctx.save();
      ctx.translate(Math.cos(a) * dist, Math.sin(a) * dist);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 0.085, radius * 0.048, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Sparkling 4-point sugar crystal glints inside ruby flesh!
    ctx.fillStyle = "#FFF9C4";
    for (let k = 0; k < 7; k++) {
      const a = k * 1.05 + time * 1.6;
      const d = radius * (0.18 + (k % 3) * 0.18);
      const sz = 3.2 + Math.sin(time * 7.5 + k * 1.4) * 1.6;
      const sxp = Math.cos(a) * d;
      const syp = Math.sin(a) * d;
      ctx.beginPath();
      ctx.moveTo(sxp, syp - sz);
      ctx.lineTo(sxp + sz * 0.35, syp - sz * 0.35);
      ctx.lineTo(sxp + sz, syp);
      ctx.lineTo(sxp + sz * 0.35, syp + sz * 0.35);
      ctx.lineTo(sxp, syp + sz);
      ctx.lineTo(sxp - sz * 0.35, syp + sz * 0.35);
      ctx.lineTo(sxp - sz, syp);
      ctx.lineTo(sxp - sz * 0.35, syp - sz * 0.35);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore(); // End clip

  // Outer outline
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  if (glossy && cutawayIris < 0.3) {
    ctx.fillStyle = "rgba(250, 245, 234, 0.44)";
    ctx.beginPath();
    ctx.ellipse(
      -radius * 0.34,
      -radius * 0.36,
      radius * 0.22,
      radius * 0.11,
      -0.65,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  if (redRibbon) {
    ctx.fillStyle = "#D82A2A";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-radius * 0.95, -5, radius * 1.9, 10, 4);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#FFCA28";
    ctx.beginPath();
    ctx.roundRect(-7.5, -7.5, 15, 15, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (strain > 0.32) {
    ctx.strokeStyle = "#FFF59D";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.76);
    ctx.lineTo(-7, -radius * 0.22);
    ctx.lineTo(6, radius * 0.16);
    ctx.lineTo(-5, radius * 0.56);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Dramatic Split-Open Cracked Watermelon (28 Tết watering disaster!)
 */
export function drawCrackedWatermelon(ctx, x, y, radius, burstProgress, time) {
  const p = clamp(burstProgress, 0, 1);
  const split = EASE_IMPACT(Math.min(1, p * 2.3));
  const settle = Math.sin(clamp((p - 0.3) * 6, 0, Math.PI)) * 0.06;

  ctx.save();
  ctx.translate(x, y);

  drawContactShadow(ctx, 0, radius * 0.82, radius * 1.48, radius * 0.26, 0.25);

  ctx.fillStyle = "rgba(211, 47, 47, 0.48)";
  ctx.beginPath();
  ctx.ellipse(
    0,
    radius * 0.84,
    radius * (0.4 + split * 0.98),
    radius * 0.22,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.save();
  ctx.translate(-split * radius * 0.82, split * 8);
  ctx.rotate(-(0.36 + split * 0.48 + settle));
  drawMelonHalf(ctx, radius, -1);
  ctx.restore();

  ctx.save();
  ctx.translate(split * radius * 0.82, split * 8);
  ctx.rotate(0.36 + split * 0.48 + settle);
  drawMelonHalf(ctx, radius, 1);
  ctx.restore();

  if (p < 0.88) {
    const fly = p / 0.88;
    const alpha = 1 - smoothstep(0.55, 1, fly);
    ctx.save();
    ctx.globalAlpha = alpha;
    const drops = [
      [-1.2, -1.6, 8.5],
      [-0.55, -2.0, 6.5],
      [0.12, -2.2, 9.5],
      [0.68, -1.9, 7.5],
      [1.25, -1.5, 8.5],
      [-0.9, -1.1, 5.5],
      [0.98, -1.05, 5.5],
    ];
    for (let i = 0; i < drops.length; i++) {
      const [vx, vy, sz] = drops[i];
      const dx = vx * radius * 1.6 * fly;
      const dy = vy * radius * 1.4 * fly + 135 * fly * fly;
      ctx.fillStyle = i % 3 === 0 ? "#2C221E" : "#E53935";
      ctx.beginPath();
      ctx.arc(dx, dy - 16, sz * (1 - fly * 0.35), 0, Math.PI * 2);
      ctx.fill();
    }

    if (p < 0.32) {
      const bp = p / 0.32;
      ctx.strokeStyle = "#FFEA00";
      ctx.lineWidth = 4.5;
      for (let r = 0; r < 10; r++) {
        const a = (r / 10) * Math.PI * 2 + 0.18;
        const r1 = radius * (0.4 + bp * 0.48);
        const r2 = radius * (1.0 + bp * 0.95);
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1 - 12);
        ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2 - 12);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  ctx.restore();
}

function drawMelonHalf(ctx, radius, side) {
  const startA = side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
  const endA = side < 0 ? Math.PI * 1.5 : Math.PI * 0.5;

  ctx.fillStyle = "#2E7D32";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.arc(0, 0, radius, startA, endA);
  const dir = side < 0 ? -1 : 1;
  ctx.lineTo(dir * 5, -radius * 0.52);
  ctx.lineTo(-dir * 6, -radius * 0.14);
  ctx.lineTo(dir * 6, radius * 0.25);
  ctx.lineTo(-dir * 4, radius * 0.62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#EFF5DC";
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.86, startA, endA);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#E53935";
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.78, startA, endA);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#2C221E";
  for (let s = 0; s < 4; s++) {
    const sx = side * radius * (0.28 + (s % 2) * 0.22);
    const sy = -radius * 0.45 + s * radius * 0.28;
    ctx.beginPath();
    ctx.ellipse(sx, sy, 3.8, 2.2, side * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * 9 Extra Baby Melons during Hook — snip off one by one, arc parabolically, BOUNCE & ROLL!
 */
export function drawExtraBabyMelons(ctx, cx, bedY, snipProgress, time) {
  for (let i = 0; i < EXTRA_BUDS.length; i++) {
    const b = EXTRA_BUDS[i];
    // Staggered snip order from closest to Bà outward!
    const order = i >= 4 ? i - 4 : 4 + (3 - i);
    const localT = clamp((snipProgress - order * 0.075) * 1.9, 0, 1);
    if (localT >= 1) continue;

    let bx = cx + b.dx;
    let by = bedY - 12 + b.dy + Math.sin(time * 3.2 + i) * 1.8;
    let rot = 0;
    let alpha = 1;

    if (localT > 0) {
      if (localT < 0.55) {
        // First parabolic pop-off arc onto soil
        const u = localT / 0.55;
        bx += b.dir * 52 * u;
        by += -68 * u + 112 * u * u;
        rot = b.dir * 3.2 * u;
      } else {
        // Bounce & roll outward across ground!
        const u = (localT - 0.55) / 0.45;
        bx += b.dir * (52 + 64 * u);
        by += 44 - Math.abs(Math.sin(u * Math.PI * 1.3)) * 22 * (1 - u);
        rot = b.dir * (3.2 + 4.8 * u);
        alpha = 1 - smoothstep(0.6, 1, u);
      }
    }

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(bx, by);
    ctx.rotate(rot);
    drawWatermelon(ctx, 0, 0, b.r, { glossy: true, time });
    if (localT > 0.01 && localT < 0.18) {
      // Crisp snip spark right when blades snap!
      ctx.strokeStyle = "#FFEB3B";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -b.r, 10 + localT * 55, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawFiveTinyMelons(ctx, cx, bedY, time) {
  const offsets = [-102, -51, 0, 51, 102];
  for (let i = 0; i < offsets.length; i++) {
    const mx = cx + offsets[i];
    const my = bedY - 12 + (i % 2 ? 3 : -2);
    drawWatermelon(ctx, mx, my, 18 + (i % 2) * 2, {
      paleSpotAlpha: 0.35,
      glossy: false,
      time,
    });
  }
}

export function drawGardenShears(ctx, hx, hy, facing, snipOpen = 0.5) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.scale(facing, 1);

  const jaw = 0.12 + snipOpen * 0.48;

  ctx.save();
  ctx.rotate(-jaw);
  ctx.fillStyle = "#CFD8DC";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -3);
  ctx.quadraticCurveTo(22, -11, 38, -2);
  ctx.lineTo(0, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.rotate(jaw);
  ctx.fillStyle = "#B0BEC5";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 3);
  ctx.quadraticCurveTo(22, 11, 38, 2);
  ctx.lineTo(0, -3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 7.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-2, -3);
  ctx.lineTo(-22, -11);
  ctx.moveTo(-2, 3);
  ctx.lineTo(-22, 11);
  ctx.stroke();

  ctx.strokeStyle = "#D82A2A";
  ctx.lineWidth = 3.8;
  ctx.stroke();

  ctx.fillStyle = "#FFCA28";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawWateringCan(ctx, hx, hy, facing, pourProgress = 0, time = 0) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.scale(facing, 1);
  const tilt = lerp(0.05, 0.64, clamp(pourProgress, 0, 1));
  ctx.rotate(tilt);

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.arc(-12, 4, 14, Math.PI * 0.45, Math.PI * 1.65);
  ctx.stroke();
  ctx.strokeStyle = "#2196F3";
  ctx.lineWidth = 3.2;
  ctx.stroke();

  ctx.fillStyle = "#1E88E5";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(16, 12);
  ctx.lineTo(44, -6);
  ctx.lineTo(47, 2);
  ctx.lineTo(18, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FFCA28";
  ctx.beginPath();
  ctx.ellipse(47, -2, 6.5, 11.5, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#29B6F6";
  ctx.beginPath();
  ctx.roundRect(-14, -10, 34, 38, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "rgba(255,255,255,0.3)";
  ctx.fillRect(-9, -6, 7, 29);

  if (pourProgress > 0.25) {
    ctx.save();
    ctx.rotate(-tilt);
    const spoutX = 50 * Math.cos(tilt) + 2 * Math.sin(tilt);
    const spoutY = 50 * Math.sin(tilt) - 2 * Math.cos(tilt);
    ctx.strokeStyle = "#4FC3F7";
    ctx.lineWidth = 3.4;
    ctx.lineCap = "round";
    for (let s = -2; s <= 2; s++) {
      const dashShift = (time * 105 + s * 11) % 24;
      ctx.setLineDash([12, 8]);
      ctx.lineDashOffset = -dashShift;
      ctx.beginPath();
      ctx.moveTo(spoutX + s * 3.5, spoutY + 4);
      ctx.quadraticCurveTo(
        spoutX + 18 + s * 9,
        spoutY + 44,
        spoutX + 26 + s * 15,
        spoutY + 104
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

export function drawBlandMelonSlice(ctx, hx, hy) {
  ctx.save();
  ctx.translate(hx + 6, hy - 4);
  ctx.rotate(-0.18);
  ctx.fillStyle = "#66BB6A";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0.15, Math.PI - 0.15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#F8BBD0";
  ctx.beginPath();
  ctx.arc(0, 0, 19, 0.15, Math.PI - 0.15);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#FFF8E1";
  for (const [sx, sy] of [
    [-7, 6],
    [0, 10],
    [7, 6],
  ]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Small steaming ceramic Tet teacup held by Ông & Bà during the heartwarming Finale!
 */
export function drawTeacup(ctx, hx, hy, time) {
  ctx.save();
  ctx.translate(hx, hy);
  // Subtle warm tea steam curls
  ctx.strokeStyle = "rgba(255, 250, 240, 0.65)";
  ctx.lineWidth = 2.0;
  ctx.lineCap = "round";
  const st = Math.sin(time * 4.5) * 3;
  ctx.beginPath();
  ctx.moveTo(-3, -12);
  ctx.quadraticCurveTo(-6 + st, -20, -2, -27);
  ctx.moveTo(4, -12);
  ctx.quadraticCurveTo(7 - st, -19, 3, -25);
  ctx.stroke();

  // Clay teacup with golden Tet rim
  ctx.fillStyle = "#FFF8E7";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-10, -8);
  ctx.lineTo(10, -8);
  ctx.quadraticCurveTo(9, 7, 0, 8);
  ctx.quadraticCurveTo(-9, 7, -10, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#C85A32";
  ctx.fillRect(-8, -3, 16, 4);
  ctx.restore();
}

export function drawNutrientFlowArrows(ctx, cx, melonY, progress, time) {
  if (progress <= 0.02) return;
  const alpha = clamp(progress * 2.5, 0, 1);
  ctx.save();
  ctx.globalAlpha = alpha;

  const sources = [
    [cx - 175, BED_TOP_Y - 38],
    [cx - 105, BED_TOP_Y - 52],
    [cx + 105, BED_TOP_Y - 52],
    [cx + 175, BED_TOP_Y - 38],
  ];
  for (let i = 0; i < sources.length; i++) {
    const [sx, sy] = sources[i];
    ctx.strokeStyle = "#FFD54F";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.setLineDash([12, 10]);
    ctx.lineDashOffset = -time * 72;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo((sx + cx) * 0.5, sy - 42, cx, melonY - 22);
    ctx.stroke();

    const u = (time * 1.2 + i * 0.25) % 1;
    const ox = lerp(sx, cx, u);
    const oy = lerp(sy, melonY - 22, u) - Math.sin(u * Math.PI) * 28;
    ctx.fillStyle = "#FFEA00";
    ctx.beginPath();
    ctx.arc(ox, oy, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.setLineDash([]);

  const pulse = Math.sin(time * 6) * 4;
  ctx.fillStyle = "#4FC3F7";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx, melonY + 34 + pulse);
  ctx.lineTo(cx - 12, melonY + 54 + pulse);
  ctx.lineTo(cx - 5, melonY + 54 + pulse);
  ctx.lineTo(cx - 5, melonY + 78 + pulse);
  ctx.lineTo(cx + 5, melonY + 78 + pulse);
  ctx.lineTo(cx + 5, melonY + 54 + pulse);
  ctx.lineTo(cx + 12, melonY + 54 + pulse);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawRotateGuide(ctx, cx, cy, r, time, alpha = 1) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);

  const rot = time * 1.5;
  ctx.strokeStyle = "#FFCA28";
  ctx.lineWidth = 4.6;
  ctx.lineCap = "round";
  for (let i = 0; i < 2; i++) {
    const a0 = rot + i * Math.PI;
    const a1 = a0 + 1.1;
    ctx.beginPath();
    ctx.arc(0, 0, r + 16, a0, a1);
    ctx.stroke();
    const hx = Math.cos(a1) * (r + 16);
    const hy = Math.sin(a1) * (r + 16);
    ctx.fillStyle = "#FFCA28";
    ctx.beginPath();
    ctx.arc(hx, hy, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawKnockRipples(ctx, x, y, knockTime, time, showWord = false) {
  const dt = time - knockTime;
  if (dt < 0 || dt > 0.72) return;
  const p = dt / 0.72;
  ctx.save();
  for (let i = 0; i < 2; i++) {
    const rp = clamp((p - i * 0.16) / 0.84, 0, 1);
    if (rp <= 0) continue;
    ctx.globalAlpha = 1 - rp;
    ctx.strokeStyle = i === 0 ? "#FFCA28" : CREAM_WHITE;
    ctx.lineWidth = 4.6 * (1 - rp * 0.45);
    ctx.beginPath();
    ctx.arc(x, y, 16 + rp * 58, -Math.PI * 0.9, -Math.PI * 0.1);
    ctx.stroke();
  }
  if (showWord && p < 0.65) {
    const wp = EASE_POP_IN(clamp(p / 0.22, 0, 1));
    ctx.globalAlpha = 1 - smoothstep(0.45, 0.65, p);
    ctx.translate(x, y - 38 - p * 18);
    ctx.scale(wp, wp);
    ctx.font = "900 26px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 5;
    ctx.strokeStyle = OUTLINE;
    ctx.strokeText("BỘP!", 0, 0);
    ctx.fillStyle = "#FFCA28";
    ctx.fillText("BỘP!", 0, 0);
  }
  ctx.restore();
}

export function drawPollinationDetail(ctx, r, time) {
  ctx.fillStyle = "#FFF8E1";
  ctx.fillRect(-r, -r, r * 2, r * 2);

  drawMelonFlower(ctx, -r * 0.44, 14, r * 0.28, false);
  drawMelonFlower(ctx, r * 0.44, 14, r * 0.28, true);

  ctx.font = "900 15px 'Arial Rounded MT Bold', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#5D4037";
  ctx.fillText("HOA ĐỰC", -r * 0.44, r * 0.62);
  ctx.fillText("HOA CÁI", r * 0.44, r * 0.62);

  ctx.strokeStyle = "#FF8F00";
  ctx.lineWidth = 3.5;
  ctx.setLineDash([7, 6]);
  ctx.lineDashOffset = -time * 42;
  ctx.beginPath();
  ctx.moveTo(-r * 0.34, -8);
  ctx.quadraticCurveTo(0, -r * 0.58, r * 0.34, -8);
  ctx.stroke();
  ctx.setLineDash([]);

  for (let i = 0; i < 4; i++) {
    const u = (time * 0.9 + i * 0.25) % 1;
    const px = lerp(-r * 0.34, r * 0.34, u);
    const py = -8 - Math.sin(u * Math.PI) * r * 0.42;
    ctx.fillStyle = "#FFD600";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(px, py, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

export function drawCalendar28Tet(ctx, time, startT, endT) {
  if (time < startT || time > endT) return;
  const enterP = clamp((time - startT) / 0.24, 0, 1);
  const exitP = clamp((time - (endT - 0.16)) / 0.16, 0, 1);
  const sc = exitP > 0 ? 1 - EASE_POP_OUT(exitP) : EASE_POP_IN(enterP);
  if (sc <= 0.01) return;

  ctx.save();
  ctx.translate(124, 355);
  ctx.scale(sc, sc);
  ctx.rotate(-0.06);

  ctx.fillStyle = "rgba(44, 34, 30, 0.22)";
  ctx.beginPath();
  ctx.roundRect(-48, -48, 102, 108, 12);
  ctx.fill();

  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-52, -54, 104, 108, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#D32F2F";
  ctx.beginPath();
  ctx.roundRect(-52, -54, 104, 30, [12, 12, 0, 0]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FFCA28";
  ctx.font = "900 16px 'Arial Rounded MT Bold', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("THÁNG CHẠP", 0, -38);

  ctx.fillStyle = "#D32F2F";
  ctx.font = "900 44px 'Arial Rounded MT Bold', Arial, sans-serif";
  ctx.fillText("28", 0, 6);

  ctx.fillStyle = OUTLINE;
  ctx.font = "900 15px 'Arial Rounded MT Bold', Arial, sans-serif";
  ctx.fillText("GIÁP TẾT", 0, 38);

  ctx.restore();
}
