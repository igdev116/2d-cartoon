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
  drawTiledRoof,
  drawWoodPlanks,
  drawOrganicGrassEdge,
  drawBackdropBananaAndFoliage,
  drawOrganicOdorWaves,
  drawDetailedRock,
  drawRockCluster,
} from "../../../src/assets/textures.js";
import {
  drawDynamicWaterSurface,
  drawWaterSplash,
} from "../../../src/assets/effects.js";

export const BARREL_CX = 876;
export const BARREL_TOP_Y = 528;
export const BARREL_BOT_Y = GROUND_Y - 14; // 846 (resting on heavy stone plinths!)
export const BARREL_W = 326;
export const BARREL_H = BARREL_BOT_Y - BARREL_TOP_Y; // 318
export const TAP_X = BARREL_CX + BARREL_W * 0.5 + 4; // 1043
export const TAP_Y = BARREL_BOT_Y - 66; // 780 (clearly ABOVE bottle neck 792 for true gravity pour!)
export const VESSEL_X = TAP_X + 46; // 1089
export const PLATFORM_DECK_Y = 666;
export const PLATFORM_STAND_X = 664; // Solid flat wooden deck pressed right against LEFT barrel wall!
export const DINING_CX = 1325;

const SOIL_PEBBLES = (() => {
  const rng = mulberry32(1501);
  const list = [];
  for (let i = 0; i < 60; i++) {
    list.push({
      x: 160 + rng() * 1450,
      y: GROUND_Y + 26 + rng() * 340,
      rx: 7 + rng() * 16,
      ry: 4 + rng() * 8.5,
      rot: rng() * Math.PI,
      tone: rng() > 0.5 ? "rgba(88, 56, 30, 0.30)" : "rgba(186, 152, 114, 0.28)",
    });
  }
  return list;
})();

const HUSK_SEEDS = (() => {
  const rng = mulberry32(1509);
  const list = [];
  for (let i = 0; i < 42; i++) {
    list.push({
      dx: (rng() - 0.5) * 235,
      dy: rng() * 32,
      rot: (rng() - 0.5) * 1.4,
      col: rng() > 0.5 ? "#E4C068" : "#D1A648",
    });
  }
  return list;
})();

const FOAM_BUBBLES = (() => {
  const rng = mulberry32(1533);
  const list = [];
  for (let i = 0; i < 34; i++) {
    list.push({
      dx: (rng() - 0.5) * 265,
      dy: -4 - rng() * 24,
      r: 6.5 + rng() * 11.5, // proportional small-to-medium froth (NEVER giant balloons!)
      phase: rng() * Math.PI * 2,
      col: rng() > 0.55 ? "#EFF0D6" : rng() > 0.25 ? "#D4DF8B" : "#C4D16E",
    });
  }
  return list;
})();

/**
 * Coastal Earth Ground, Left Sea Inlet + Fishing Boat, and Tropical Village Backdrop
 */
export function drawCoastalGroundAndPier(ctx, theme, time) {
  ctx.save();

  // Tropical coastal palms & banana foliage framing village left & right
  drawBackdropBananaAndFoliage(ctx, 232, GROUND_Y, 0.92, 15, time);
  drawBackdropBananaAndFoliage(ctx, 1196, GROUND_Y, 0.88, 22, time);
  drawBackdropBananaAndFoliage(ctx, 1490, GROUND_Y, 1.05, 31, time);

  // Far-left sparkling turquoise coastal sea (x: -140..226)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-140, GROUND_Y - 120);
  ctx.lineTo(234, GROUND_Y - 120);
  ctx.lineTo(226, GROUND_Y + 120);
  ctx.lineTo(-140, GROUND_Y + 120);
  ctx.closePath();
  ctx.clip();
  drawDynamicWaterSurface(ctx, -140, 236, GROUND_Y + 4, GROUND_Y + 110, time, {
    mode: "calm",
    waveAmp: 4.5,
    flowSpeed: 55,
    foam: true,
  });
  ctx.restore();

  // Traditional Coastal Anchovy Fishing Boat gently bobbing at x = 92!
  const bobY = Math.sin(time * 2.2) * 3.5;
  const bobRot = Math.sin(time * 1.9 + 0.5) * 0.03;
  ctx.save();
  ctx.translate(92, GROUND_Y - 6 + bobY);
  ctx.rotate(bobRot);
  ctx.fillStyle = "#2E75B6";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(-68, -6);
  ctx.lineTo(66, -6);
  ctx.quadraticCurveTo(50, 18, 28, 20);
  ctx.lineTo(-42, 20);
  ctx.quadraticCurveTo(-58, 16, -68, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#D9534F";
  ctx.fillRect(-52, -4, 102, 7);
  ctx.fillStyle = CREAM_WHITE;
  ctx.beginPath();
  ctx.ellipse(42, 4, 7, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(43, 4, 2.2, 0, Math.PI * 2);
  ctx.fill();
  drawWoodPlanks(ctx, -26, -30, 44, 24, { color: "#C89154", vertical: true, count: 4, grain: false });
  ctx.restore();

  // Warm Sandy-Earthen Coastal Courtyard Soil spanning ENTIRE width (ZERO white void!)
  const soilGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 460);
  soilGrad.addColorStop(0, "#9A6D43");
  soilGrad.addColorStop(0.28, "#7D522D");
  soilGrad.addColorStop(0.68, "#623D1E");
  soilGrad.addColorStop(1, "#482B14");
  ctx.fillStyle = soilGrad;
  ctx.fillRect(-260, GROUND_Y + 95, 2260, CANVAS_H + 700);
  ctx.fillRect(218, GROUND_Y, 1782, 105);

  for (const p of SOIL_PEBBLES) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.tone;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Timber pier bulkhead retaining wall at x = 218
  drawWoodPlanks(ctx, 206, GROUND_Y - 4, 24, 96, { color: "#7B5230", vertical: true, count: 2, grain: true });

  // Organic coastal grass edge with compacted sandy courtyard beneath the giant barrel
  drawOrganicGrassEdge(ctx, 224, 1680, GROUND_Y, theme, 1515, [[610, 1135]]);

  ctx.fillStyle = "#D4B892";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(608, GROUND_Y - 7, 530, 18, 6);
  ctx.fill();
  ctx.stroke();

  drawRockCluster(ctx, 242, GROUND_Y + 14, 62, 24, 3, 1511, { style: "mossy", wet: true });

  ctx.restore();
}

/**
 * Coastal Slatted Timber Salt Aging Shed (Kho ủ muối biển 1 năm — CLEAN stroke, ZERO stray line!)
 * Positioned at x = 250..426.
 */
export function drawSaltWarehouse(ctx, time, { highlightDrops = false } = {}) {
  const sx = 250;
  const sw = 176;
  const floorY = GROUND_Y - 28;

  ctx.save();

  // Natural faceted stone foundation piers under slatted floor
  drawDetailedRock(ctx, sx + 18, GROUND_Y - 6, 18, 12, 1521, { style: "cliff" });
  drawDetailedRock(ctx, sx + sw - 18, GROUND_Y - 6, 18, 12, 1522, { style: "cliff" });

  // Stone drainage basin catching bitter brine drops under the slatted floor
  ctx.fillStyle = "#6F7D72";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(sx + 32, GROUND_Y - 13, sw - 64, 13, 4);
  ctx.fill();
  ctx.stroke();
  // Glistening pale yellow-green bitter brine pool inside basin
  ctx.fillStyle = "#C5D46B";
  ctx.beginPath();
  ctx.roundRect(sx + 38, GROUND_Y - 10, sw - 76, 6, 3);
  ctx.fill();

  // Slatted wooden back wall
  drawWoodPlanks(ctx, sx + 12, floorY - 134, sw - 24, 134, {
    color: "#A47242",
    altColor: "#936336",
    vertical: false,
    count: 7,
    grain: true,
  });

  // Elevated slatted timber floor
  drawWoodPlanks(ctx, sx + 4, floorY - 8, sw - 8, 12, {
    color: "#8B5C31",
    vertical: false,
    count: 2,
    grain: false,
  });

  // Gleaming White Coarse Sea-Salt Pyramid (clean traced path BEFORE fill & BEFORE stroke — ZERO stray diagonal line!)
  const traceSaltPile = () => {
    ctx.beginPath();
    ctx.moveTo(sx + 24, floorY - 8);
    ctx.quadraticCurveTo(sx + sw * 0.5, floorY - 108, sx + sw - 24, floorY - 8);
    ctx.closePath();
  };

  traceSaltPile();
  ctx.fillStyle = "#FAF6EC";
  ctx.fill();

  ctx.save();
  traceSaltPile();
  ctx.clip();
  // Soft cool crystalline shadow on right slope (clipped cleanly, NEVER stroked!)
  ctx.fillStyle = "rgba(170, 198, 212, 0.42)";
  ctx.beginPath();
  ctx.moveTo(sx + sw * 0.52, floorY - 106);
  ctx.lineTo(sx + sw, floorY - 6);
  ctx.lineTo(sx + sw * 0.46, floorY - 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Re-trace salt pyramid cleanly for crisp outer outline ONLY!
  traceSaltPile();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.stroke();

  // Sparkling coarse sea-salt crystal glints
  ctx.fillStyle = "#FFFFFF";
  for (let i = 0; i < 7; i++) {
    const gl = 0.45 + Math.sin(time * 5.2 + i * 1.4) * 0.45;
    ctx.globalAlpha = gl;
    ctx.beginPath();
    ctx.arc(sx + 44 + i * 14, floorY - 22 - (i % 3) * 16, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Clearly visible bitter yellow-green brine drops dripping through slatted floor into drainage basin!
  for (let d = 0; d < 3; d++) {
    const dp = (time * (highlightDrops ? 1.55 : 1.0) + d * 0.34) % 1;
    const dx = sx + 56 + d * 32;
    const dy = lerp(floorY + 5, GROUND_Y - 11, dp * dp);
    ctx.fillStyle = highlightDrops ? "#D4E157" : "#C5D47A";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(dx, dy - 6);
    ctx.quadraticCurveTo(dx + 4.8, dy + 2, dx, dy + 5.5);
    ctx.quadraticCurveTo(dx - 4.8, dy + 2, dx, dy - 6);
    ctx.fill();
    ctx.stroke();
    // Little splash ripple when drop hits basin
    if (dp > 0.85) {
      const rp = (dp - 0.85) / 0.15;
      ctx.strokeStyle = "rgba(212, 225, 87, 0.85)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(dx, GROUND_Y - 10, 4 + rp * 8, 1.8 + rp * 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Terracotta fish-scale tiled roof
  drawTiledRoof(ctx, sx - 10, floorY - 194, sw + 20, 62, {
    color: "#C9613B",
    shadeColor: "#9E4627",
    rows: 4,
    slope: 18,
    ridge: true,
  });

  // Crisp wooden fascia sign: "Ủ 1 NĂM"
  ctx.fillStyle = "#F3E1BE";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(sx + sw * 0.5 - 38, floorY - 156, 76, 26, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.font = "900 15px 'Arial Rounded MT Bold', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Ủ 1 NĂM", sx + sw * 0.5, floorY - 143);

  ctx.restore();
}

/**
 * Hook Prop: Fresh Anchovies left naked under blazing sun turning green & stinky (`0.0–3.25s`)!
 */
export function drawSpoiledFishTable(ctx, time, spoilProgress = 1) {
  const tx = 532;
  const topY = GROUND_Y - 62;

  ctx.save();
  drawContactShadow(ctx, tx, GROUND_Y + 1, 56, 8, 0.22);

  drawWoodPlanks(ctx, tx - 46, topY + 10, 12, 52, { color: "#8C5D34", vertical: true, count: 1, grain: false });
  drawWoodPlanks(ctx, tx + 34, topY + 10, 12, 52, { color: "#8C5D34", vertical: true, count: 1, grain: false });
  drawWoodPlanks(ctx, tx - 56, topY, 112, 15, { color: "#B88149", vertical: false, count: 2, grain: true });

  ctx.fillStyle = "#D4B668";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.ellipse(tx, topY - 4, 44, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const fishColor = spoilProgress > 0.45 ? "#8FA65C" : "#90B4C8";
  for (const [dx, dy, rot] of [
    [-18, -6, -0.12],
    [4, -8, 0.08],
    [20, -4, -0.18],
    [-4, -2, 0.14],
  ]) {
    ctx.save();
    ctx.translate(tx + dx, topY + dy);
    ctx.rotate(rot);
    ctx.fillStyle = fishColor;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(-21, -5);
    ctx.lineTo(-21, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (spoilProgress > 0.45) {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(6, -2);
      ctx.lineTo(10, 2);
      ctx.moveTo(10, -2);
      ctx.lineTo(6, 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (spoilProgress > 0.25) {
    drawOrganicOdorWaves(ctx, tx, topY - 14, time, {
      color: "#7CB342",
      count: 3,
      height: 68,
      spread: 44,
      alpha: 0.78 * spoilProgress,
    });
    ctx.fillStyle = OUTLINE;
    for (let f = 0; f < 3; f++) {
      const fa = time * 6.5 + f * 2.1;
      ctx.beginPath();
      ctx.arc(tx + Math.cos(fa) * 32, topY - 38 + Math.sin(fa * 1.6) * 14, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Sturdy Stepped Wooden Working Platform pressed solidly against the LEFT barrel wall!
 * Flat deck (`x: 620..718, y: 666`), diagonal timber cross-braces, and angled staircase descending left!
 * Leaves the RIGHT side of the barrel 100% open and uncluttered for the wooden tap & jar/bottle!
 */
export function drawBarrelWorkingPlatform(ctx) {
  const deckL = 620;
  const deckR = 716;
  const deckY = PLATFORM_DECK_Y;

  ctx.save();
  // Vertical braced support posts anchored firmly at GROUND_Y
  drawWoodPlanks(ctx, deckL + 4, deckY + 6, 12, GROUND_Y - deckY - 6, { color: "#7B4F2A", vertical: true, count: 1, grain: false });
  drawWoodPlanks(ctx, deckR - 14, deckY + 6, 12, GROUND_Y - deckY - 6, { color: "#7B4F2A", vertical: true, count: 1, grain: false });

  // Diagonal structural cross-brace
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(deckL + 10, GROUND_Y - 12);
  ctx.lineTo(deckR - 8, deckY + 20);
  ctx.stroke();
  ctx.strokeStyle = "#9C693B";
  ctx.lineWidth = 6;
  ctx.stroke();

  // Angled staircase stringers descending naturally down-left (`624, 672 -> 552, 856`)
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(deckL + 6, deckY + 12);
  ctx.lineTo(deckL - 66, GROUND_Y - 2);
  ctx.stroke();
  ctx.strokeStyle = "#8C5B32";
  ctx.lineWidth = 7;
  ctx.stroke();

  // 5 Flat horizontal stair treads along the angled staircase!
  for (let s = 1; s <= 5; s++) {
    const f = s / 6;
    const sx = lerp(deckL + 4, deckL - 64, f);
    const sy = lerp(deckY + 12, GROUND_Y - 4, f);
    drawWoodPlanks(ctx, sx - 12, sy - 4, 34, 9, { color: "#B8824B", vertical: false, count: 1, grain: false });
  }

  // Solid flat wooden working platform deck pressed right against barrel staves!
  drawWoodPlanks(ctx, deckL - 6, deckY - 4, deckR - deckL + 12, 14, {
    color: "#C48E54",
    vertical: false,
    count: 2,
    grain: true,
  });

  // Low wooden safety railing post on far left edge of deck
  drawWoodPlanks(ctx, deckL - 2, deckY - 42, 9, 40, { color: "#8C5B32", vertical: true, count: 1, grain: false });
  ctx.restore();
}

/**
 * Warm fragrant aroma wisps rising gently from amber fish sauce!
 */
export function drawFragrantAromaWisps(ctx, x, y, time, alpha = 1) {
  if (alpha <= 0.04) return;
  ctx.save();
  ctx.globalAlpha = alpha * 0.78;
  ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const ox = (i - 1) * 14;
    const phase = (time * 0.85 + i * 0.34) % 1;
    const sway = Math.sin(time * 3.8 + i * 1.9) * 8;
    const topY = y - 10 - phase * 48;
    ctx.strokeStyle = i === 1 ? "#FFF59D" : "rgba(255, 248, 225, 0.9)";
    ctx.lineWidth = 2.8 * (1 - phase * 0.45);
    ctx.beginPath();
    ctx.moveTo(x + ox, y - 4);
    ctx.quadraticCurveTo(x + ox + sway, (y + topY) * 0.5, x + ox - sway * 0.5, topY);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * GIANT BANDED HARDWOOD FISH-SAUCE BARREL (THÙNG LỀU GỖ BỜI LỜI) — Hero Centerpiece!
 */
export function drawGiantFishSauceBarrel(
  ctx,
  time,
  {
    cutawayOpen = 0,
    fermentProgress = 0,
    pressRocksCount = 6,
    showBambooMat = true,
    foamProgress = 0,
    tapOpen = 0, // 0 = plugged, 1 = plug pulled out completely
    hidePlug = false, // true when plug is drawn directly in Ông's pulled-back hand!
    amberStream = 0,
    mamNhiBottle = false,
    bottleFill = 0.85, // 0.10 -> 0.90 rising liquid level inside glass NHĨ bottle!
    showCaiLuHighlight = false,
    recirculatePour = 0, // 0..1 active amber stream pouring from Bà's wooden ladle onto barrel top!
    recirculateArrow = false,
    showLeftPlatform = true,
  } = {}
) {
  const bx = BARREL_CX - BARREL_W * 0.5;
  const by = BARREL_TOP_Y;

  ctx.save();

  // 1. Sturdy Stepped Working Platform pressed solidly against LEFT barrel wall (zero clutter on right!)
  if (showLeftPlatform) {
    drawBarrelWorkingPlatform(ctx);
  }

  // 2. Heavy Faceted Stone Plinth Footings grounding the giant barrel solidly at GROUND_Y
  drawContactShadow(ctx, BARREL_CX, GROUND_Y + 2, BARREL_W * 0.54, 11, 0.24);
  for (const px of [BARREL_CX - 115, BARREL_CX, BARREL_CX + 115]) {
    drawDetailedRock(ctx, px, GROUND_Y - 6, 36, 14, Math.round(px), { style: "cliff" });
  }

  // 3. Giant Tapered Hardwood Barrel Body
  const traceBarrel = () => {
    ctx.beginPath();
    ctx.moveTo(bx + 10, by);
    ctx.lineTo(bx + BARREL_W - 10, by);
    ctx.quadraticCurveTo(bx + BARREL_W + 10, by + BARREL_H * 0.5, bx + BARREL_W - 6, BARREL_BOT_Y);
    ctx.lineTo(bx + 6, BARREL_BOT_Y);
    ctx.quadraticCurveTo(bx - 10, by + BARREL_H * 0.5, bx + 10, by);
    ctx.closePath();
  };

  ctx.save();
  traceBarrel();
  ctx.clip();
  drawWoodPlanks(ctx, bx - 14, by - 4, BARREL_W + 28, BARREL_H + 8, {
    color: "#9B6438",
    altColor: "#8A562E",
    lightColor: "#AE7445",
    vertical: true,
    count: 13,
    grain: true,
  });
  ctx.fillStyle = CEL_SHADOW;
  ctx.fillRect(bx + BARREL_W * 0.72, by, BARREL_W * 0.34, BARREL_H);
  ctx.restore();

  traceBarrel();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W + 0.4;
  ctx.stroke();

  // 4 Braided Golden Rattan Hoops
  for (const frac of [0.12, 0.36, 0.64, 0.88]) {
    const hy = by + BARREL_H * frac;
    const hw = BARREL_W + Math.sin(frac * Math.PI) * 14 - 8;
    ctx.fillStyle = "#D49B42";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(BARREL_CX - hw * 0.5, hy - 8, hw, 16, 5);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#8C5C1C";
    ctx.lineWidth = 1.6;
    for (let rx = BARREL_CX - hw * 0.46; rx < BARREL_CX + hw * 0.46; rx += 16) {
      ctx.beginPath();
      ctx.moveTo(rx, hy - 6);
      ctx.lineTo(rx + 8, hy + 6);
      ctx.stroke();
    }
  }

  // 4. Top Rim Opening (shows fish bed inside when open, OR bamboo mat + faceted boulders!)
  ctx.fillStyle = "#5B381E";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.ellipse(BARREL_CX, by + 2, BARREL_W * 0.47, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (!showBambooMat && foamProgress < 0.25) {
    // Open top surface of fresh silver anchovies ready for salt sprinkling!
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(BARREL_CX, by + 4, BARREL_W * 0.43, 15, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#6F8DA4";
    ctx.fill();
    ctx.clip();
    for (let i = -3; i <= 3; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#B2CADA" : "#8FAEC2";
      ctx.strokeStyle = "rgba(44, 34, 30, 0.55)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(BARREL_CX + i * 36, by + 5 + (i % 2) * 3, 17, 5.5, 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  } else if (showBambooMat && foamProgress < 0.25) {
    // Cross-woven golden bamboo pressing mat (`vỉ tre`)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(BARREL_CX, by + 3, BARREL_W * 0.43, 15, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#CEB662";
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = "#8D7936";
    ctx.lineWidth = 2.0;
    for (let gx = BARREL_CX - 140; gx <= BARREL_CX + 140; gx += 18) {
      ctx.beginPath();
      ctx.moveTo(gx, by - 16);
      ctx.lineTo(gx, by + 22);
      ctx.stroke();
    }
    for (let gy = by - 12; gy <= by + 18; gy += 9) {
      ctx.beginPath();
      ctx.moveTo(BARREL_CX - 150, gy);
      ctx.lineTo(BARREL_CX + 150, gy);
      ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(BARREL_CX, by + 3, BARREL_W * 0.43, 15, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Heavy faceted pressing rocks (`drawRockCluster` — exact progressive count matching Ông's hand!)
    if (pressRocksCount > 0) {
      drawRockCluster(ctx, BARREL_CX, by + 6, 210, 52, 6, 1544, {
        style: "cliff",
        visibleCount: pressRocksCount,
      });
    }
  }

  // 5. RADIAL IRIS CUTAWAY WINDOW
  if (cutawayOpen > 0.02) {
    const winX = BARREL_CX - 134;
    const winY = by + 32;
    const winW = 268;
    const winH = BARREL_H - 46;
    const irisR = Math.hypot(winW, winH) * 0.56 * clamp(cutawayOpen, 0, 1);

    ctx.save();
    ctx.beginPath();
    ctx.arc(BARREL_CX, winY + winH * 0.52, irisR, 0, Math.PI * 2);
    ctx.clip();

    ctx.beginPath();
    ctx.roundRect(winX, winY, winW, winH, 16);
    ctx.fillStyle = "#3E2614";
    ctx.fill();
    ctx.save();
    ctx.clip();

    const mashH = winH - 54;
    const bgCol =
      fermentProgress < 0.5 ? "#5E4836" : fermentProgress < 0.85 ? "#8E4B16" : "#B85C14";
    ctx.fillStyle = bgCol;
    ctx.fillRect(winX, winY, winW, mashH);

    const layerAlpha = clamp(1 - fermentProgress * 1.15, 0, 1);
    if (layerAlpha > 0.05) {
      ctx.save();
      ctx.globalAlpha = layerAlpha;
      const rows = 5;
      const rowH = mashH / rows;
      for (let r = 0; r < rows; r++) {
        const ry = winY + r * rowH;
        ctx.fillStyle = "#FAF6EC";
        ctx.fillRect(winX, ry, winW, rowH * 0.28);
        ctx.fillStyle = "#6E8EA6";
        ctx.fillRect(winX, ry + rowH * 0.28, winW, rowH * 0.72);
        for (let f = 0; f < 6; f++) {
          const fx = winX + 24 + f * 42 + (r % 2) * 14;
          const fy = ry + rowH * 0.64;
          ctx.fillStyle = f % 2 === 0 ? "#B0C9D9" : "#8FAEC2";
          ctx.strokeStyle = "rgba(44, 34, 30, 0.55)";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(fx, fy, 15, 5.2, (f % 2 === 0 ? 1 : -1) * 0.14, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    if (fermentProgress > 0.15) {
      const liqGrad = ctx.createLinearGradient(winX, winY, winX, winY + mashH);
      liqGrad.addColorStop(0, `rgba(214, 118, 22, ${0.88 * fermentProgress})`);
      liqGrad.addColorStop(0.55, `rgba(176, 76, 12, ${0.94 * fermentProgress})`);
      liqGrad.addColorStop(1, `rgba(138, 48, 8, ${0.96 * fermentProgress})`);
      ctx.fillStyle = liqGrad;
      ctx.fillRect(winX, winY, winW, mashH);

      ctx.fillStyle = "rgba(255, 213, 79, 0.52)";
      for (let b = 0; b < 8; b++) {
        const bp = (time * 0.55 + b * 0.19) % 1;
        ctx.beginPath();
        ctx.arc(winX + 28 + b * 31, winY + mashH - bp * mashH, 3.2 + (b % 3), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Bottom Natural Filter — CÁI LÙ (Golden Rice Husks + River Pebbles + Strainer Dome)
    const filterY = winY + mashH;
    ctx.fillStyle = "#C99F45";
    ctx.fillRect(winX, filterY, winW, 56);
    for (const h of HUSK_SEEDS) {
      ctx.save();
      ctx.translate(BARREL_CX + h.dx, filterY + 8 + h.dy);
      ctx.rotate(h.rot);
      ctx.fillStyle = h.col;
      ctx.strokeStyle = "rgba(92, 60, 18, 0.55)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(0, 0, 7.5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    for (const [rx, ry, s] of [
      [winX + 38, filterY + 42, 1551],
      [winX + 94, filterY + 43, 1552],
      [winX + 148, filterY + 42, 1553],
      [winX + 200, filterY + 43, 1554],
    ]) {
      drawDetailedRock(ctx, rx, ry, 18, 9, s, { style: "river" });
    }

    const luX = winX + winW - 32;
    const luY = filterY + 34;
    ctx.fillStyle = "#DFC36B";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(luX, luY + 14, 34, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#7D6224";
    ctx.lineWidth = 1.6;
    for (let sx = luX - 24; sx <= luX + 24; sx += 10) {
      ctx.beginPath();
      ctx.moveTo(sx, luY - 14);
      ctx.lineTo(sx, luY + 14);
      ctx.stroke();
    }
    for (let d = 0; d < 3; d++) {
      const dp = (time * 2.2 + d * 0.33) % 1;
      ctx.fillStyle = "#FFB300";
      ctx.beginPath();
      ctx.arc(luX - 10 + d * 10, filterY + 2 + dp * 26, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(winX, winY, winW, winH, 16);
    ctx.stroke();
    ctx.restore();
  }

  // 6. HERO CLOSE-UP #4 OVERLAY: Golden Focus Ring on CÁI LÙ
  if (showCaiLuHighlight) {
    const hlX = BARREL_CX + 86;
    const hlY = BARREL_BOT_Y - 38;
    ctx.save();
    ctx.strokeStyle = "#FFEA00";
    ctx.lineWidth = 4.0;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -time * 28;
    ctx.beginPath();
    ctx.arc(hlX, hlY, 54, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "#FFCA28";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(hlX - 54, hlY - 94, 108, 30, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.font = "900 16px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("CÁI LÙ TRẤU", hlX, hlY - 79);
    ctx.restore();
  }

  // 7. ORGANIC PROPORTIONAL SOUR FOAM ERUPTION (`31.6–35.4s` — ZERO giant balloon spheres!)
  if (foamProgress > 0.04) {
    const fp = clamp(foamProgress, 0, 1);
    ctx.save();

    // Base creamy-olive sour froth bed overflowing rim organically
    ctx.fillStyle = "#DCE3A4";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(BARREL_CX, by + 1, BARREL_W * 0.46, 17 * fp + 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dripping sour frothy trails trickling down upper wood staves
    for (const [dx, len] of [[-110, 32], [-42, 46], [28, 38], [96, 42]]) {
      ctx.fillStyle = "#E6EBC0";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.roundRect(BARREL_CX + dx - 6, by + 5, 12, len * fp + Math.sin(time * 4 + dx) * 4, 6);
      ctx.fill();
      ctx.stroke();
    }

    // 34 Multi-layered small-to-medium organic frothy bubbles (r = 6..18px!)
    for (const b of FOAM_BUBBLES) {
      const pulse = 0.88 + Math.sin(time * 7.5 + b.phase) * 0.14;
      const r = b.r * fp * pulse;
      if (r < 2) continue;
      ctx.fillStyle = b.col;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(BARREL_CX + b.dx, by + b.dy * fp, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Tiny glossy froth sheen dot
      ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
      ctx.beginPath();
      ctx.arc(BARREL_CX + b.dx - r * 0.3, by + b.dy * fp - r * 0.3, Math.max(1.5, r * 0.25), 0, Math.PI * 2);
      ctx.fill();
    }

    // Rising popping micro-bubbles above foam!
    for (let i = 0; i < 6; i++) {
      const bp = (time * 1.4 + i * 0.18) % 1;
      const bxPop = BARREL_CX - 95 + i * 38 + Math.sin(time * 5 + i) * 6;
      const byPop = by - 16 - bp * 38;
      ctx.strokeStyle = "#C5D46B";
      ctx.lineWidth = 2.0;
      ctx.globalAlpha = (1 - bp) * fp;
      ctx.beginPath();
      ctx.arc(bxPop, byPop, 4 + bp * 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Organic sour odor waves + 4 tiny buzzing flies!
    drawOrganicOdorWaves(ctx, BARREL_CX, by - 32 * fp, time, {
      color: "#8E9E3E",
      count: 4,
      height: 82,
      spread: 98,
      alpha: 0.80 * fp,
    });
    ctx.fillStyle = OUTLINE;
    for (let f = 0; f < 4; f++) {
      const fa = time * 6.2 + f * 1.55;
      ctx.beginPath();
      ctx.arc(BARREL_CX + Math.cos(fa) * (65 + f * 16), by - 48 + Math.sin(fa * 1.8) * 18, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 8. Carved Wooden Bottom Outlet Spout (`TAP_X, TAP_Y`) + Plug + Unobstructed Glowing Amber Stream!
  ctx.save();
  ctx.fillStyle = "#6E4322";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(TAP_X - 18, TAP_Y - 9, 34, 18, 4);
  ctx.fill();
  ctx.stroke();

  // Dark spout mouth opening when plug is pulled out
  ctx.fillStyle = "#2E1A0E";
  ctx.beginPath();
  ctx.ellipse(TAP_X + 14, TAP_Y, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Carved wooden tap plug (slides out cleanly unless drawn inside Ông's hand)
  if (!hidePlug && tapOpen < 0.95) {
    const plugShift = tapOpen * 28;
    ctx.fillStyle = "#C68B4B";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.roundRect(TAP_X + 8 + plugShift, TAP_Y - 12, 16, 24, 4);
    ctx.fill();
    ctx.stroke();
  }

  // UNOBSTRUCTED Glowing Amber Fish-Sauce Stream pouring DOWNWARD from spout right into open bottle neck / jar!
  if (amberStream > 0.04) {
    const targetY = mamNhiBottle
      ? GROUND_Y - 6 - clamp(bottleFill, 0.1, 0.92) * 52
      : GROUND_Y - 44;

    ctx.strokeStyle = "#C94E08";
    ctx.lineWidth = (mamNhiBottle ? 8.5 : 12) * amberStream;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(TAP_X + 14, TAP_Y);
    ctx.quadraticCurveTo(VESSEL_X - 2, TAP_Y + 1, VESSEL_X, mamNhiBottle ? GROUND_Y - 70 : targetY);
    if (mamNhiBottle) {
      ctx.lineTo(VESSEL_X, targetY);
    }
    ctx.stroke();

    ctx.strokeStyle = "#FFD54F";
    ctx.lineWidth = (mamNhiBottle ? 3.2 : 4.5) * amberStream;
    ctx.setLineDash([7, 8]);
    ctx.lineDashOffset = -time * 140;
    ctx.stroke();
    ctx.setLineDash([]);

    const sp = (time * 3.4) % 1;
    drawWaterSplash(ctx, VESSEL_X, mamNhiBottle ? targetY : GROUND_Y - 44, sp, {
      dir: 1,
      scale: mamNhiBottle ? 0.36 : 0.62,
      color: "#FFD54F",
    });
  }

  // Receiving Vessel at VESSEL_X: Glass NHĨ Bottle with rising fill OR Glazed Earthenware Jar!
  if (mamNhiBottle) {
    drawMamNhiBottle(ctx, VESSEL_X, GROUND_Y, time, bottleFill, amberStream);
  } else {
    drawContactShadow(ctx, VESSEL_X, GROUND_Y + 1, 28, 6, 0.22);
    ctx.fillStyle = "#A3522E";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
    ctx.beginPath();
    ctx.moveTo(VESSEL_X - 22, GROUND_Y - 48);
    ctx.quadraticCurveTo(VESSEL_X - 32, GROUND_Y - 22, VESSEL_X - 20, GROUND_Y - 2);
    ctx.lineTo(VESSEL_X + 20, GROUND_Y - 2);
    ctx.quadraticCurveTo(VESSEL_X + 32, GROUND_Y - 22, VESSEL_X + 22, GROUND_Y - 48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Glowing translucent amber fish-sauce pool inside rim
    ctx.fillStyle = "#E06A10";
    ctx.beginPath();
    ctx.ellipse(VESSEL_X, GROUND_Y - 46, 22, 7.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Sparkling surface glint + fragrant rising aroma curls!
    if (amberStream > 0.1) {
      ctx.fillStyle = "#FFF176";
      ctx.beginPath();
      ctx.ellipse(VESSEL_X - 6, GROUND_Y - 47, 6, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      drawFragrantAromaWisps(ctx, VESSEL_X, GROUND_Y - 52, time, amberStream);
    }
  }
  ctx.restore();

  // 9. Real Amber Stream Pouring from Bà's Ladle on LEFT Platform (`43.6–47.4s`: Kéo lù tưới ngược!)
  if (recirculatePour > 0.05) {
    ctx.save();
    const px0 = 724;
    const py0 = BARREL_TOP_Y - 26;
    const px1 = BARREL_CX - 34;
    const py1 = BARREL_TOP_Y + 2;
    ctx.strokeStyle = "#C94E08";
    ctx.lineWidth = 10.5 * recirculatePour;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(px0, py0);
    ctx.quadraticCurveTo((px0 + px1) * 0.5 + 10, py0 - 8, px1, py1);
    ctx.stroke();

    ctx.strokeStyle = "#FFD54F";
    ctx.lineWidth = 4.0 * recirculatePour;
    ctx.setLineDash([7, 8]);
    ctx.lineDashOffset = -time * 130;
    ctx.stroke();
    ctx.setLineDash([]);

    const sp = (time * 3.0) % 1;
    drawWaterSplash(ctx, px1, py1 - 2, sp, { dir: 1, scale: 0.55, color: "#FFD54F" });
    ctx.restore();
  }

  // Subtle single helper curved circulation arrow (secondary visual accent only!)
  if (recirculateArrow) {
    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.strokeStyle = "#FFB300";
    ctx.lineWidth = 3.6;
    ctx.lineCap = "round";
    ctx.setLineDash([10, 9]);
    ctx.lineDashOffset = time * 75;
    ctx.beginPath();
    ctx.moveTo(VESSEL_X + 10, GROUND_Y - 66);
    ctx.bezierCurveTo(VESSEL_X + 85, BARREL_TOP_Y + 20, BARREL_CX + 80, BARREL_TOP_Y - 68, BARREL_CX - 28, BARREL_TOP_Y - 44);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Gleaming Clear Glass Bottle of Pure First-Drop Nước Mắm Nhĩ with REAL rising amber level (`10% -> 90%`)!
 */
export function drawMamNhiBottle(ctx, x, bottomY, time, fillFrac = 0.85, streamAlpha = 1) {
  const fill = clamp(fillFrac, 0.08, 0.94);

  ctx.save();
  drawContactShadow(ctx, x, bottomY + 1, 24, 5.5, 0.22);

  // Warm radiant golden aura grows as bottle fills!
  const auraR = 44 + fill * 18 + Math.sin(time * 5) * 4;
  const grad = ctx.createRadialGradient(x, bottomY - 38, 8, x, bottomY - 38, auraR);
  grad.addColorStop(0, `rgba(255, 193, 7, ${(0.28 + fill * 0.42).toFixed(2)})`);
  grad.addColorStop(1, "rgba(255, 193, 7, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, bottomY - 38, auraR, 0, Math.PI * 2);
  ctx.fill();

  const traceBottle = () => {
    ctx.beginPath();
    ctx.moveTo(x - 9, bottomY - 70);
    ctx.lineTo(x + 9, bottomY - 70);
    ctx.lineTo(x + 11, bottomY - 54);
    ctx.quadraticCurveTo(x + 25, bottomY - 46, x + 24, bottomY - 6);
    ctx.quadraticCurveTo(x + 24, bottomY - 1, x + 15, bottomY - 1);
    ctx.lineTo(x - 15, bottomY - 1);
    ctx.quadraticCurveTo(x - 24, bottomY - 1, x - 24, bottomY - 6);
    ctx.quadraticCurveTo(x - 25, bottomY - 46, x - 11, bottomY - 54);
    ctx.closePath();
  };

  // Clear glass wall backing
  traceBottle();
  ctx.fillStyle = "rgba(235, 248, 255, 0.58)";
  ctx.fill();

  // Clipped RISING glowing amber fish-sauce fill (`10% -> 90%`) inside bottle!
  ctx.save();
  traceBottle();
  ctx.clip();
  const liqH = fill * 52;
  const topLiqY = bottomY - 2 - liqH;
  const liqGrad = ctx.createLinearGradient(x, topLiqY, x, bottomY);
  liqGrad.addColorStop(0, "#F57C00");
  liqGrad.addColorStop(0.5, "#D85C0B");
  liqGrad.addColorStop(1, "#9E3B04");
  ctx.fillStyle = liqGrad;
  ctx.fillRect(x - 28, topLiqY, 56, liqH + 4);

  // Rippling bright meniscus on top of rising amber liquid
  ctx.fillStyle = "#FFCA28";
  ctx.beginPath();
  ctx.ellipse(x, topLiqY + 1, 23, 3.6 + Math.sin(time * 12) * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Vertical glass specular gleam
  ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
  ctx.beginPath();
  ctx.roundRect(x - 16, bottomY - 46, 6.5, 38, 3.5);
  ctx.fill();
  ctx.restore();

  // Crisp bottle outline
  traceBottle();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Heritage cream label band
  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.roundRect(x - 18, bottomY - 32, 36, 18, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#B71C1C";
  ctx.font = "900 10px 'Arial Rounded MT Bold', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("NHĨ", x, bottomY - 23);

  // Fragrant wisps & sparkling golden starlight twinkles!
  drawFragrantAromaWisps(ctx, x, bottomY - 72, time, streamAlpha);
  ctx.fillStyle = "#FFF59D";
  for (let i = 0; i < 3; i++) {
    const a = time * 2.5 + i * 2.1;
    const sx = x + Math.cos(a) * 34;
    const sy = bottomY - 48 + Math.sin(a * 1.4) * 20;
    const sr = 4.5 + Math.sin(time * 9 + i) * 2.0;
    ctx.beginPath();
    ctx.moveTo(sx, sy - sr);
    ctx.lineTo(sx + sr * 0.35, sy - sr * 0.35);
    ctx.lineTo(sx + sr, sy);
    ctx.lineTo(sx + sr * 0.35, sy + sr * 0.35);
    ctx.lineTo(sx, sy + sr);
    ctx.lineTo(sx - sr * 0.35, sy + sr * 0.35);
    ctx.lineTo(sx - sr, sy);
    ctx.lineTo(sx - sr * 0.35, sy - sr * 0.35);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Warm Coastal Family Dining Table for Finale (`52–60.45s`):
 * Steaming rice bowl, boiled greens, glowing amber fish-sauce saucer with red chili slices,
 * plus optional resting chopsticks cleanly laid FLAT on the table when Ông lowers them to wave!
 */
export function drawCoastalDiningTable(ctx, time, { ongChopsticksRested = false } = {}) {
  const tx = DINING_CX;
  const topY = GROUND_Y - 64;

  ctx.save();
  drawContactShadow(ctx, tx, GROUND_Y + 2, 74, 9, 0.22);

  drawWoodPlanks(ctx, tx - 62, topY + 12, 12, 52, { color: "#8C5D34", vertical: true, count: 1, grain: false });
  drawWoodPlanks(ctx, tx + 50, topY + 12, 12, 52, { color: "#8C5D34", vertical: true, count: 1, grain: false });
  drawWoodPlanks(ctx, tx - 74, topY, 148, 15, { color: "#C68D53", vertical: false, count: 2, grain: true });

  // Steaming White Rice Bowl on Left
  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(tx - 44, topY - 12, 17, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(tx - 44, topY - 12, 14, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 250, 240, 0.72)";
  ctx.lineWidth = 2.0;
  ctx.lineCap = "round";
  const st = Math.sin(time * 4.5) * 3;
  ctx.beginPath();
  ctx.moveTo(tx - 48, topY - 28);
  ctx.quadraticCurveTo(tx - 52 + st, topY - 38, tx - 46, topY - 46);
  ctx.moveTo(tx - 39, topY - 27);
  ctx.quadraticCurveTo(tx - 35 - st, topY - 37, tx - 40, topY - 45);
  ctx.stroke();

  // Plate of Fresh Green Boiled Veggies on Right
  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(tx + 44, topY - 4, 24, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#66BB6A";
  for (const [dx, dy] of [[-8, -6], [0, -9], [9, -6]]) {
    ctx.beginPath();
    ctx.ellipse(tx + 44 + dx, topY + dy, 9, 4.5, dx * 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // CENTERPIECE SAUCER: Glowing Amber Nước Mắm Nhĩ with Floating Red Chili Slices!
  const glowR = 26 + Math.sin(time * 4) * 3;
  const g = ctx.createRadialGradient(tx, topY - 6, 4, tx, topY - 6, glowR);
  g.addColorStop(0, "rgba(255, 193, 7, 0.50)");
  g.addColorStop(1, "rgba(255, 193, 7, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(tx, topY - 6, glowR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.ellipse(tx, topY - 4, 22, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#E66A12";
  ctx.beginPath();
  ctx.ellipse(tx, topY - 5, 17, 6.0, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#E53935";
  for (const [cx, cy] of [[-5, -5], [5, -6], [1, -3]]) {
    ctx.beginPath();
    ctx.arc(tx + cx, topY + cy, 2.7, 0, Math.PI * 2);
    ctx.fill();
  }

  // When Ông lowers his chopsticks in the final 1s to wave, lay them neatly FLAT on the rice bowl rim (NEVER floating!)
  if (ongChopsticksRested) {
    ctx.strokeStyle = "#7D481D";
    ctx.lineWidth = 2.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(tx - 60, topY - 12);
    ctx.lineTo(tx - 26, topY - 10);
    ctx.moveTo(tx - 60, topY - 8);
    ctx.lineTo(tx - 26, topY - 7);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Swirling White Cartoon Sprint Dust Clouds + Horizontal Speed Lines behind Ông's sprinting heels!
 */
export function drawSprintDustTrail(ctx, x, footY, time, progress) {
  if (progress <= 0.02) return;
  ctx.save();
  // Crisp horizontal cartoon speed streaks behind Ông's back!
  ctx.strokeStyle = "rgba(255, 252, 240, 0.92)";
  ctx.lineWidth = 3.5;
  ctx.lineCap = "round";
  for (const [dy, len] of [[-110, 48], [-82, 62], [-54, 42]]) {
    ctx.beginPath();
    ctx.moveTo(x - 28, footY + dy);
    ctx.lineTo(x - 28 - len, footY + dy);
    ctx.stroke();
  }

  // Rolling white dust clouds right behind Ông's sprinting heels!
  for (let i = 0; i < 6; i++) {
    const lag = 18 + i * 24 + ((time * 95) % 16);
    const px = x - lag;
    const py = footY - 12 - i * 4.5 + Math.sin(time * 14 + i) * 3;
    const r = (15 + i * 4.5) * (1 - i * 0.10);
    const alpha = clamp((1 - i * 0.14) * 0.95, 0, 1);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = CREAM_WHITE;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px - r * 0.55, py + 4, r * 0.68, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}
