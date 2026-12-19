import {
  OUTLINE,
  STROKE_W,
  CREAM_WHITE,
  CEL_SHADOW,
  GROUND_Y,
  CANVAS_H,
  drawContactShadow,
} from "../../../src/theme/palette.js";
import {
  clamp,
  lerp,
  smoothstep,
  mulberry32,
} from "../../../src/engine/math.js";
import {
  drawWoodPlanks,
  drawOrganicGrassEdge,
  drawBackdropBananaAndFoliage,
  drawRockCluster,
} from "../../../src/assets/textures.js";
import {
  drawDynamicWaterSurface,
  drawWaterSplash,
} from "../../../src/assets/effects.js";

export const KEO_CX = 890;
export const POST_L_X = 782;
export const POST_R_X = 992;
export const CANAL_START_X = 1215;
export const CANAL_WATER_Y = 872;
export const CANAL_BED_Y = 1060;
export const BENCH_CX = 415;

const PEAT_SPECKS = (() => {
  const rng = mulberry32(1701);
  const list = [];
  for (let i = 0; i < 62; i++) {
    const x = 40 + rng() * 1160;
    list.push({
      x,
      y: GROUND_Y + 24 + rng() * 340,
      rx: 8 + rng() * 16,
      ry: 4 + rng() * 8,
      rot: rng() * Math.PI,
      tone: rng() > 0.5 ? "rgba(38, 22, 12, 0.30)" : "rgba(120, 88, 52, 0.24)",
    });
  }
  return list;
})();

/**
 * Draw iconic U Minh Melaleuca (Tràm) tree with pale flaky bark & fluffy white blossom spikes!
 */
export function drawMelaleucaTree(ctx, x, footY, scale = 1, seed = 1, time = 0, { blossoms = true } = {}) {
  const rng = mulberry32(seed * 313 + 7);
  const sway = Math.sin(time * 1.6 + seed * 0.9) * 4 * scale;
  const h = (265 + rng() * 55) * scale;
  const w = (16 + rng() * 5) * scale;

  ctx.save();
  // Pale flaky melaleuca trunk (vỏ tràm trắng ngà bong từng lớp!)
  const traceTrunk = () => {
    ctx.beginPath();
    ctx.moveTo(x - w * 0.65, footY + 4);
    ctx.quadraticCurveTo(x - w * 0.4 + sway * 0.25, footY - h * 0.5, x - w * 0.35 + sway * 0.6, footY - h);
    ctx.lineTo(x + w * 0.35 + sway * 0.6, footY - h);
    ctx.quadraticCurveTo(x + w * 0.4 + sway * 0.25, footY - h * 0.5, x + w * 0.65, footY + 4);
    ctx.closePath();
  };
  traceTrunk();
  ctx.fillStyle = "#DFD4BE";
  ctx.fill();
  ctx.save();
  traceTrunk();
  ctx.clip();
  ctx.fillStyle = "#BFB093";
  ctx.fillRect(x + sway * 0.2, footY - h, w * 1.2, h + 10);
  // Subtle bark peel strokes
  ctx.strokeStyle = "rgba(110, 90, 64, 0.45)";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 6; i++) {
    const by = footY - 30 - i * (h * 0.14);
    ctx.beginPath();
    ctx.moveTo(x - w * 0.35 + sway * 0.2, by);
    ctx.lineTo(x + w * 0.25 + sway * 0.2, by - 14);
    ctx.stroke();
  }
  ctx.restore();
  traceTrunk();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.1;
  ctx.stroke();

  // Lush layered olive-emerald Melaleuca foliage crown
  const cx = x + sway * 0.75;
  const cy = footY - h - 18 * scale;
  const puffs = [
    [-46, 12, 46, "#3F7A42"],
    [46, 14, 44, "#3A723D"],
    [0, -18, 56, "#4D8E4E"],
    [-26, -6, 44, "#5A9E56"],
    [28, -4, 42, "#529550"],
  ];
  for (const [ox, oy, r, col] of puffs) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(cx + ox * scale, cy + oy * scale, r * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  // Iconic fluffy cream-white Melaleuca flower spikes (`bông tràm trắng`)!
  if (blossoms) {
    for (let i = 0; i < 7; i++) {
      const bx = cx + (rng() - 0.5) * 104 * scale;
      const by = cy + (rng() - 0.5) * 62 * scale;
      ctx.fillStyle = CREAM_WHITE;
      ctx.beginPath();
      ctx.ellipse(bx, by, 7.5 * scale, 4.2 * scale, (rng() - 0.5) * 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFE082";
      ctx.beginPath();
      ctx.arc(bx, by, 2.2 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Unified U Minh Forest Floor, Melaleuca Groves & Zone C Amber Peat Canal (`x: 1215..1780`)
 */
export function drawUMinhForestAndCanal(ctx, theme, time, { sunShafts = false } = {}) {
  ctx.save();

  // 1. Midground Melaleuca (Tràm) forest framing the 3 zones (kept open in center trảng sky!)
  drawMelaleucaTree(ctx, 185, GROUND_Y, 1.05, 11, time);
  drawMelaleucaTree(ctx, 290, GROUND_Y, 0.90, 12, time);
  drawMelaleucaTree(ctx, 625, GROUND_Y, 0.88, 13, time);
  drawMelaleucaTree(ctx, 1125, GROUND_Y, 0.94, 14, time);
  drawMelaleucaTree(ctx, 1585, GROUND_Y, 1.04, 15, time);

  // Tropical fern & undergrowth tufts along forest floor
  drawBackdropBananaAndFoliage(ctx, 140, GROUND_Y, 0.82, 17, time);
  drawBackdropBananaAndFoliage(ctx, 675, GROUND_Y, 0.72, 23, time);
  drawBackdropBananaAndFoliage(ctx, 1160, GROUND_Y, 0.78, 31, time);
  drawBackdropBananaAndFoliage(ctx, 1530, GROUND_Y, 0.84, 37, time);

  // Warm morning sunbeams slanting across Zone A sunlit clearing (`trảng trống`)
  if (sunShafts) {
    ctx.save();
    const beamGrad = ctx.createLinearGradient(540, 260, 260, GROUND_Y);
    beamGrad.addColorStop(0, "rgba(255, 241, 168, 0.34)");
    beamGrad.addColorStop(1, "rgba(255, 241, 168, 0.03)");
    ctx.fillStyle = beamGrad;
    for (let i = 0; i < 3; i++) {
      const bx = 310 + i * 82;
      ctx.beginPath();
      ctx.moveTo(bx + 150, 220);
      ctx.lineTo(bx + 215, 220);
      ctx.lineTo(bx + 45, GROUND_Y);
      ctx.lineTo(bx - 20, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. U Minh Forest Peat Earth (`x: -260..CANAL_START_X + 35`) & Canal Bed (`x: CANAL_START_X..1950`)
  const peatGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 420);
  peatGrad.addColorStop(0, "#6E5236");
  peatGrad.addColorStop(0.35, "#543C25");
  peatGrad.addColorStop(1, "#352415");
  ctx.fillStyle = peatGrad;
  ctx.fillRect(-260, GROUND_Y, 2240, CANVAS_H + 600);

  // Subtle forest peat root strata (zero black outlines)
  ctx.fillStyle = "rgba(32, 18, 8, 0.25)";
  ctx.fillRect(-260, GROUND_Y + 120, CANAL_START_X + 260, 46);
  for (const p of PEAT_SPECKS) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.tone;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. ZONE C — U Minh Peat Canal (`x: 1215..1950`, `CANAL_WATER_Y = 872..1060`)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(CANAL_START_X - 8, GROUND_Y);
  ctx.quadraticCurveTo(CANAL_START_X + 26, CANAL_BED_Y, CANAL_START_X + 75, CANAL_BED_Y);
  ctx.lineTo(1950, CANAL_BED_Y);
  ctx.lineTo(1950, GROUND_Y);
  ctx.closePath();
  ctx.clip();

  drawDynamicWaterSurface(ctx, CANAL_START_X - 10, 1950, CANAL_WATER_Y, CANAL_BED_Y + 20, time, {
    mode: "calm",
    waveAmp: 4.0,
    flowSpeed: 48,
    foam: true,
  });
  // Signature warm amber peat-water tint of U Minh forest canals
  ctx.fillStyle = "rgba(138, 88, 28, 0.24)";
  ctx.fillRect(CANAL_START_X - 10, CANAL_WATER_Y, 760, CANAL_BED_Y - CANAL_WATER_Y + 20);
  ctx.restore();

  // Canal bank contour outline & mossy riverbank rocks (`drawRockCluster` — ZERO oval clones!)
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(CANAL_START_X - 8, GROUND_Y);
  ctx.quadraticCurveTo(CANAL_START_X + 24, CANAL_BED_Y - 12, CANAL_START_X + 76, CANAL_BED_Y);
  ctx.stroke();

  // Organic lush green grass edge with clean gap for U Minh canal
  drawOrganicGrassEdge(ctx, -120, 1780, GROUND_Y, theme, 1717, [[CANAL_START_X - 12, 1820]]);
  drawRockCluster(ctx, CANAL_START_X - 24, GROUND_Y + 4, 62, 26, 4, 1722, { style: "mossy", wet: true });

  // Floating green water-lily pads & tiny pink lotus buds on the canal surface
  for (const [lx, lr, hasFlower] of [
    [1262, 18, false],
    [1495, 21, true],
    [1545, 16, false],
  ]) {
    const bob = Math.sin(time * 2.6 + lx * 0.03) * 2.2;
    ctx.save();
    ctx.translate(lx, CANAL_WATER_Y + 2 + bob);
    ctx.fillStyle = "#558B2F";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(0, 0, lr, lr * 0.34, 0, 0.22, Math.PI * 1.9);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (hasFlower) {
      ctx.fillStyle = "#F48FB1";
      ctx.beginPath();
      ctx.ellipse(0, -6, 8, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

/**
 * ZONE A (`BENCH_CX = 415`): Timber Carving Sawhorse, Bark-Peeling Branch & Sliding Ants!
 */
export function drawCarvingBenchAndClearing(ctx, time, { peelProgress = 0.7 } = {}) {
  const bx = BENCH_CX;
  const topY = GROUND_Y - 62;
  ctx.save();

  // Sturdy wooden sawhorse legs firmly grounded on `GROUND_Y` (ZERO floating legs!)
  drawContactShadow(ctx, bx, GROUND_Y + 2, 78, 8, 0.22);
  drawWoodPlanks(ctx, bx - 58, topY + 6, 12, 58, { color: "#8D5B30", vertical: true, count: 1, grain: false });
  drawWoodPlanks(ctx, bx + 46, topY + 6, 12, 58, { color: "#8D5B30", vertical: true, count: 1, grain: false });
  drawWoodPlanks(ctx, bx - 72, topY, 144, 14, { color: "#A97442", vertical: false, count: 2, grain: true });

  // Melaleuca branch resting flat across the bench (`bx - 82 .. bx + 82`)
  const bLen = 164;
  const bX0 = bx - 82;
  const bY = topY - 14;
  const splitX = bX0 + bLen * clamp(peelProgress, 0.15, 0.92);

  // Peeled smooth pale honey-gold portion (LEFT side)
  ctx.fillStyle = "#ECCB8E";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(bX0, bY, splitX - bX0 + 4, 18, 7);
  ctx.fill();
  ctx.stroke();
  // Glossy smooth highlight along peeled wood
  ctx.strokeStyle = "rgba(255, 250, 230, 0.75)";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(bX0 + 8, bY + 5);
  ctx.lineTo(splitX - 6, bY + 5);
  ctx.stroke();

  // Remaining rough dark-brown bark portion (RIGHT side)
  if (peelProgress < 0.96) {
    ctx.fillStyle = "#7D5233";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(splitX, bY - 1, bX0 + bLen - splitX, 20, 6);
    ctx.fill();
    ctx.stroke();

    // Curling bark ribbon peeling away!
    ctx.fillStyle = "#9C6B46";
    ctx.beginPath();
    ctx.moveTo(splitX, bY + 18);
    ctx.quadraticCurveTo(splitX - 16, bY + 34, splitX - 28, bY + 26);
    ctx.quadraticCurveTo(splitX - 18, bY + 18, splitX - 2, bY + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Tiny ants trying to climb the slick peeled left side -> sliding & tumbling right off!
  for (let i = 0; i < 2; i++) {
    const ap = (time * 1.15 + i * 0.5) % 1;
    const ax = bX0 + 26 + i * 32 - ap * 12;
    const ay = ap < 0.45 ? bY - 2 : bY + (ap - 0.45) * 95;
    ctx.fillStyle = "#3E2723";
    ctx.beginPath();
    ctx.arc(ax, ay, 3.0, 0, Math.PI * 2);
    ctx.arc(ax + 4.5, ay + 1, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draw a single proportional Giant Forest Bee (`ong khoái` — realistic scale, golden striped!)
 */
function drawForestBee(ctx, x, y, time, phase = 0, { facing = 1, angry = false, scale = 1 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);

  // Translucent fluttering wings
  const wingFlap = Math.sin(time * 48 + phase) * 0.35;
  ctx.fillStyle = "rgba(255, 252, 240, 0.78)";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.1;
  ctx.save();
  ctx.rotate(-0.5 + wingFlap);
  ctx.beginPath();
  ctx.ellipse(-1, -6, 6.5, 3.2, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Golden-amber striped bee body
  ctx.fillStyle = angry ? "#FF7043" : "#FFB300";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(0, 0, 8.2, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Dark stripes
  ctx.strokeStyle = "#3E2723";
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-3, -4.5);
  ctx.lineTo(-3, 4.5);
  ctx.moveTo(1.5, -4.8);
  ctx.lineTo(1.5, 4.8);
  ctx.stroke();

  // Tiny expressive eye
  ctx.fillStyle = angry ? "#D50000" : OUTLINE;
  ctx.beginPath();
  ctx.arc(5.2, -1.2, 1.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * ZONE B (`KEO_CX = 890`): 30° Tilted Melaleuca Branch (`kèo ong`) on 2 Forked Posts + Giant 1m Wild Comb!
 */
export function drawTiltedBeeBranchAndComb(
  ctx,
  time,
  {
    flatMode = false, // true during Twist (`47.2–55.8s`): branch mounted flat 0°!
    combGrowth = 1.0, // 0..1 wild comb growth progress
    honeyCutProgress = 0, // 0..1 golden honey slab physically slicing & dropping!
    rainRunoff = false, // rainwater streaming smoothly off low left tip (`30°`) OR soaking comb (`flatMode`)!
    smokeDrift = 0, // 0..1 bees calmly drifting away from white smoke
    angryChase = 0, // 0..1 bees furiously swarming right chasing Ông!
    showNoBoxBadge = false,
    showMeterRuler = false,
    showAngleArc = false,
    showTwoLayerLabels = false,
    showSunWarmGlow = false,
  } = {}
) {
  ctx.save();

  // Anchor coordinates for the two forked Y-posts driven firmly into dark forest earth (realistic human height!)
  const postLTopY = flatMode ? 718 : 742;
  const postRTopY = flatMode ? 718 : 626;

  // 1. Two Sturdy Forked Melaleuca Y-Posts (`chạc cây tràm`) planted firmly in `GROUND_Y`
  for (const [px, topY] of [
    [POST_L_X, postLTopY],
    [POST_R_X, postRTopY],
  ]) {
    drawContactShadow(ctx, px, GROUND_Y + 3, 22, 6, 0.24);
    ctx.fillStyle = "#B68F62";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    // Main vertical post trunk
    ctx.beginPath();
    ctx.roundRect(px - 8, topY, 16, GROUND_Y - topY + 6, 4);
    ctx.fill();
    ctx.stroke();
    // V-shaped wooden fork crutch cradling the branch cleanly
    ctx.beginPath();
    ctx.moveTo(px - 7, topY + 12);
    ctx.lineTo(px - 17, topY - 14);
    ctx.lineTo(px - 9, topY - 17);
    ctx.lineTo(px, topY + 2);
    ctx.lineTo(px + 9, topY - 17);
    ctx.lineTo(px + 17, topY - 14);
    ctx.lineTo(px + 7, topY + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Exact branch geometry: smooth peeled kèo resting cleanly across the two Y-forks!
  const x1 = POST_L_X - 28;
  const y1 = flatMode ? postLTopY : postLTopY + 16;
  const x2 = POST_R_X + 28;
  const y2 = flatMode ? postRTopY : postRTopY - 16;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const len = Math.hypot(x2 - x1, y2 - y1);
  const midX = (x1 + x2) * 0.5;
  const midY = (y1 + y2) * 0.5;

  // 2. Warm morning sunlight shaft warming the 30° branch & honey cap (`20.5–23.4s`)
  if (showSunWarmGlow) {
    ctx.save();
    const g = ctx.createRadialGradient(midX + 30, midY - 25, 18, midX, midY + 25, 165);
    g.addColorStop(0, "rgba(255, 224, 102, 0.42)");
    g.addColorStop(1, "rgba(255, 224, 102, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(midX, midY + 10, 165, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. GIANT 1-METER WILD HONEY COMB (`tàng ong khoái`) hanging cleanly beneath the branch!
  if (combGrowth > 0.04) {
    ctx.save();
    ctx.translate(midX, midY);
    ctx.rotate(angle);
    const sc = clamp(combGrowth, 0.05, 1.0);
    ctx.scale(sc, sc);

    const combW = 174;
    const combH = 112;
    const wetSoggy = flatMode && rainRunoff;

    // 3A. LOWER WHITE BROOD COMB (`TÀNG NHỘNG`) — ALWAYS stays intact when sustainable harvest cuts ONLY honey cap!
    const traceFullComb = () => {
      ctx.beginPath();
      ctx.moveTo(-combW * 0.5, 8);
      ctx.bezierCurveTo(-combW * 0.52, combH * 0.96, combW * 0.52, combH * 0.96, combW * 0.5, 8);
      ctx.closePath();
    };
    traceFullComb();
    ctx.fillStyle = wetSoggy ? "#8D7B68" : "#F3E5C2";
    ctx.fill();

    // Subtle lower brood honeycomb dots clipped cleanly inside comb
    ctx.save();
    traceFullComb();
    ctx.clip();
    ctx.fillStyle = wetSoggy ? "rgba(65, 50, 38, 0.35)" : "rgba(186, 154, 102, 0.42)";
    for (let row = 0; row < 5; row++) {
      for (let col = -5; col <= 5; col++) {
        const cx = col * 14 + (row % 2) * 7;
        const cy = 54 + row * 12;
        ctx.beginPath();
        ctx.arc(cx, cy, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    // Re-trace clean outer path before stroke!
    traceFullComb();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // 3B. UPPER GOLDEN HONEY CAP (`BẦU MẬT VÀNG`) — visibly detaches & falls right toward basket during Mini-Burst #1!
    const dropOffset = honeyCutProgress * 88;
    const honeyAlpha = 1 - smoothstep(0.88, 1.0, honeyCutProgress);
    if (honeyAlpha > 0.02) {
      ctx.save();
      ctx.translate(honeyCutProgress * 54, dropOffset);
      ctx.rotate(honeyCutProgress * 0.24);
      ctx.globalAlpha = honeyAlpha;
      const traceHoney = () => {
        ctx.beginPath();
        ctx.moveTo(-combW * 0.48, 8);
        ctx.lineTo(combW * 0.48, 8);
        ctx.quadraticCurveTo(combW * 0.44, 52, 0, 56);
        ctx.quadraticCurveTo(-combW * 0.44, 52, -combW * 0.48, 8);
        ctx.closePath();
      };
      traceHoney();
      ctx.fillStyle = wetSoggy ? "#A67C46" : "#FFB300";
      ctx.fill();
      ctx.save();
      traceHoney();
      ctx.clip();
      ctx.fillStyle = wetSoggy ? "#8A6535" : "#FFCA28";
      ctx.fillRect(-combW * 0.5, 8, combW, 20);
      // Golden hexagonal comb shimmer cells
      ctx.strokeStyle = "rgba(166, 86, 8, 0.42)";
      ctx.lineWidth = 1.6;
      for (let r = 0; r < 3; r++) {
        for (let c = -5; c <= 5; c++) {
          ctx.beginPath();
          ctx.arc(c * 14 + (r % 2) * 7, 20 + r * 12, 4.4, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
      traceHoney();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Glistening golden honey drops dripping off fresh cut seam!
      if (honeyCutProgress > 0.15) {
        ctx.fillStyle = "#FFB300";
        for (const dx of [-32, 0, 34]) {
          ctx.beginPath();
          ctx.ellipse(dx, 58 + (honeyCutProgress * 18) % 16, 3.6, 5.4, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // Crisp dotted white harvest line separating Bầu Mật & Tàng Nhộng during close-ups
    if ((showTwoLayerLabels || honeyCutProgress > 0) && honeyCutProgress < 0.25) {
      ctx.strokeStyle = "#FFF8E1";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(-combW * 0.45, 50);
      ctx.quadraticCurveTo(0, 56, combW * 0.45, 50);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  // 4. SMOOTH PEELED MELALEUCA BRANCH (`kèo ong`) resting squarely on top of the comb & Y-forks!
  ctx.save();
  ctx.translate(x1, y1);
  ctx.rotate(angle);
  const traceBranch = () => {
    ctx.beginPath();
    ctx.roundRect(0, -11, len, 22, 9);
  };
  traceBranch();
  ctx.fillStyle = "#E8C587";
  ctx.fill();
  ctx.save();
  traceBranch();
  ctx.clip();
  ctx.fillStyle = "#F5DDA8";
  ctx.fillRect(0, -11, len, 7);
  ctx.fillStyle = CEL_SHADOW;
  ctx.fillRect(0, 4, len, 8);
  ctx.restore();
  traceBranch();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Rainwater flowing smoothly along the top of the 30° branch toward the LOW LEFT TIP!
  if (rainRunoff && !flatMode) {
    ctx.strokeStyle = "#4FC3F7";
    ctx.lineWidth = 5.0;
    ctx.lineCap = "round";
    ctx.setLineDash([14, 10]);
    ctx.lineDashOffset = time * 115;
    ctx.beginPath();
    ctx.moveTo(len - 14, -12);
    ctx.lineTo(4, -12);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();

  // 5. Real Rain Runoff Droplets cascading cleanly off LOW LEFT TIP `(x1, y1)` OR dripping through flat comb!
  if (rainRunoff) {
    if (!flatMode) {
      for (let i = 0; i < 6; i++) {
        const dp = (time * 2.1 + i * 0.17) % 1;
        const dx = x1 - 4 - dp * 28;
        const dy = y1 + 4 + dp * dp * (GROUND_Y - y1 - 8);
        ctx.fillStyle = "#4FC3F7";
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(dx, dy, 3.8, 6.2, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      drawWaterSplash(ctx, x1 - 30, GROUND_Y - 2, (time * 2.8) % 1, { dir: -1, scale: 0.72, color: "#B3E5FC" });
    } else {
      // Flat horizontal branch: rain puddles & drips straight down into comb!
      for (let i = 0; i < 5; i++) {
        const dp = (time * 1.9 + i * 0.21) % 1;
        const dx = midX - 64 + i * 32;
        const dy = y1 + 10 + dp * 118;
        ctx.fillStyle = "#4FC3F7";
        ctx.beginPath();
        ctx.ellipse(dx, dy, 3.2, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 6. LIVELY WILD HONEYBEES (`ong khoái`) orbiting comb / drifting from white smoke / chasing Ông!
  if (combGrowth > 0.1) {
    const beeCount = angryChase > 0.05 ? 12 : 9;
    for (let i = 0; i < beeCount; i++) {
      const ang = time * (2.6 + (i % 3) * 0.6) + i * 1.15;
      let bx = midX + Math.cos(ang) * (72 + (i % 4) * 18) - smokeDrift * 115;
      let by = midY + 46 + Math.sin(ang * 1.3) * (36 + (i % 3) * 14) - smokeDrift * 52;
      let facing = Math.sin(ang) > 0 ? -1 : 1;

      if (angryChase > 0.05) {
        // Furious bee cloud streaming RIGHT right behind sprinting Ông toward the canal!
        const chaseX = lerp(midX + 20, 1255, angryChase);
        bx = chaseX - 18 - (i % 5) * 22 + Math.cos(time * 14 + i * 2) * 18;
        by = GROUND_Y - 96 + Math.sin(time * 16 + i * 1.7) * 34;
        facing = 1;
      }
      drawForestBee(ctx, bx, by, time, i * 1.3, {
        facing,
        angry: angryChase > 0.05,
        scale: 0.92 + (i % 2) * 0.14,
      });
    }
  }

  // 7. Educational Callout Overlays (Clean sky placement — ZERO overlaps!)
  if (showNoBoxBadge) {
    ctx.save();
    ctx.translate(POST_L_X - 58, 575);
    ctx.fillStyle = CREAM_WHITE;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Mini wooden beehive box icon
    ctx.fillStyle = "#D4A15A";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(-16, -15, 32, 30, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#5D4037";
    ctx.fillRect(-8, 4, 16, 5);
    // Red prohibition slash
    ctx.strokeStyle = "#E53935";
    ctx.lineWidth = 5.4;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.moveTo(-22, -22);
    ctx.lineTo(22, 22);
    ctx.stroke();
    ctx.restore();
  }

  if (showMeterRuler) {
    const ry = midY + 132;
    ctx.save();
    ctx.strokeStyle = "#FFCA28";
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(midX - 88, ry);
    ctx.lineTo(midX + 88, ry);
    ctx.moveTo(midX - 88, ry - 9);
    ctx.lineTo(midX - 88, ry + 9);
    ctx.moveTo(midX + 88, ry - 9);
    ctx.lineTo(midX + 88, ry + 9);
    ctx.stroke();
    ctx.fillStyle = "#FFCA28";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(midX - 46, ry - 15, 92, 30, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.font = "900 16px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("> 1 MÉT", midX, ry + 1);
    ctx.restore();
  }

  if (showAngleArc) {
    // Crisp 30° geometry protractor arc right at the left fork (`POST_L_X, postLTopY`)!
    const ax = POST_L_X;
    const ay = postLTopY;
    ctx.save();
    ctx.strokeStyle = "#FFEA00";
    ctx.lineWidth = 3.2;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax + 125, ay);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = "#FFCA28";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.arc(ax, ay, 72, angle, 0);
    ctx.stroke();

    ctx.fillStyle = "#FFCA28";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(ax + 78, ay - 36, 56, 30, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.font = "900 17px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("30°", ax + 106, ay - 20);
    ctx.restore();
  }

  if (showTwoLayerLabels) {
    // Clean high-contrast two-tier callout tags (`BẦU MẬT` top, `TÀNG NHỘNG` bottom)
    const tags = [
      { x: midX - 148, y: midY + 12, tx: midX - 55, ty: midY + 26, label: "BẦU MẬT", col: "#FFCA28" },
      { x: midX - 156, y: midY + 96, tx: midX - 38, ty: midY + 86, label: "TÀNG NHỘNG", col: "#FFF8E1" },
    ];
    ctx.save();
    for (const t of tags) {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(t.x + 50, t.y);
      ctx.lineTo(t.tx, t.ty);
      ctx.stroke();

      ctx.fillStyle = t.col;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(t.x - 56, t.y - 15, 112, 30, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.font = "900 14px 'Arial Rounded MT Bold', Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(t.label, t.x, t.y + 1);
    }
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draw Southern Wooden Three-Plank Sampan (`xuồng ba lá`) floating in Zone C U Minh Canal!
 * Split into Back (deck & interior props) and Front (outer hull gunwale) for true 2.5D character seating!
 */
export function drawSampanBack(ctx, x, waterY, time, { hasNewBranch = false, hasHoneyJar = false } = {}) {
  const bob = Math.sin(time * 2.8) * 3.0;
  ctx.save();
  ctx.translate(x, waterY + bob);

  // Dark inner wooden bilge of sampan
  ctx.fillStyle = "#5D3A1A";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-112, -16);
  ctx.quadraticCurveTo(0, -8, 112, -16);
  ctx.lineTo(94, 8);
  ctx.lineTo(-94, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fresh smooth peeled Melaleuca branch resting inside boat bow for Finale loop!
  if (hasNewBranch) {
    ctx.save();
    ctx.rotate(-0.10);
    ctx.fillStyle = "#E8C587";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-102, -26, 132, 13, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (hasHoneyJar) {
    drawHoneyJar(ctx, -6, -24, 1.05);
  }
  ctx.restore();
}

export function drawSampanFront(ctx, x, waterY, time) {
  const bob = Math.sin(time * 2.8) * 3.0;
  ctx.save();
  ctx.translate(x, waterY + bob);

  const traceHull = () => {
    ctx.beginPath();
    ctx.moveTo(-118, -14);
    ctx.quadraticCurveTo(0, -4, 118, -14);
    ctx.quadraticCurveTo(96, 18, 66, 22);
    ctx.lineTo(-66, 22);
    ctx.quadraticCurveTo(-96, 18, -118, -14);
    ctx.closePath();
  };
  traceHull();
  ctx.fillStyle = "#9C6634";
  ctx.fill();
  ctx.save();
  traceHull();
  ctx.clip();
  ctx.fillStyle = "#B67C46";
  ctx.fillRect(-120, -16, 240, 14);
  ctx.fillStyle = CEL_SHADOW;
  ctx.fillRect(-120, 8, 240, 18);
  ctx.restore();
  traceHull();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Subtle white water ripples kissing the hull
  ctx.strokeStyle = "rgba(255, 250, 235, 0.72)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-82, 22);
  ctx.quadraticCurveTo(0, 26, 82, 22);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw Smoking Dried Coconut-Husk Torch (`bó con cúi`) with soft curling white smoke plumes!
 */
export function drawSmokingTorch(ctx, x, y, time, { angle = -0.5, smokeIntensity = 1.0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Bundled dried coconut fibers tied with rattan rings
  ctx.fillStyle = "#8D633A";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-8, -36, 16, 44, 5);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#4E342E";
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-8, -10);
  ctx.lineTo(8, -10);
  ctx.moveTo(-8, -22);
  ctx.lineTo(8, -22);
  ctx.stroke();

  // Glowing ember tip
  ctx.fillStyle = "#FF7043";
  ctx.beginPath();
  ctx.ellipse(0, -37, 7, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Soft curling white smoke clouds drifting upward & left into comb (crisp contrast against sunlit sky!)
  if (smokeIntensity > 0.05) {
    const tipX = x + Math.sin(angle) * 38;
    const tipY = y - Math.cos(angle) * 38;
    ctx.save();
    for (let i = 0; i < 8; i++) {
      const p = (time * 0.90 + i * 0.13) % 1;
      const sx = tipX - p * 105 + Math.sin(time * 4 + i * 1.4) * 12;
      const sy = tipY - p * 98;
      const sr = (11 + p * 26) * smokeIntensity;
      ctx.fillStyle = `rgba(255, 253, 245, ${(1 - p) * 0.88 * smokeIntensity})`;
      ctx.strokeStyle = `rgba(170, 165, 155, ${(1 - p) * 0.45 * smokeIntensity})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
}

/**
 * Draw Woven Bamboo Honey Basket & Golden U Minh Honey Jar!
 */
export function drawWovenHoneyBasket(ctx, x, y, { filled = false } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#C69352";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-22, -14);
  ctx.lineTo(22, -14);
  ctx.lineTo(17, 16);
  ctx.lineTo(-17, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (filled) {
    ctx.fillStyle = "#FFB300";
    ctx.beginPath();
    ctx.ellipse(0, -13, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function drawHoneyJar(ctx, x, y, scale = 1.0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Glass body brimming with golden U Minh melaleuca honey
  ctx.fillStyle = "#FFB300";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-13, -18, 26, 30, 7);
  ctx.fill();
  ctx.stroke();
  // Glass specular highlight
  ctx.fillStyle = "rgba(255, 250, 224, 0.68)";
  ctx.beginPath();
  ctx.roundRect(-9, -13, 5, 19, 3);
  ctx.fill();
  // Cork stopper
  ctx.fillStyle = "#A17142";
  ctx.beginPath();
  ctx.roundRect(-9, -24, 18, 8, 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
