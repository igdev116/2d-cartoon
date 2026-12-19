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
  drawDetailedRock,
  drawRockCluster,
} from "../../../src/assets/textures.js";
import {
  drawDynamicWaterSurface,
  drawWaterSplash,
} from "../../../src/assets/effects.js";

export const WELL_CX = 900;
export const WELL_SHAFT_W = 156;
export const WELL_LEFT_X = WELL_CX - WELL_SHAFT_W * 0.5; // 822
export const WELL_RIGHT_X = WELL_CX + WELL_SHAFT_W * 0.5; // 978
export const WELL_CURB_TOP_Y = GROUND_Y - 76; // 784
export const WELL_BED_Y = 1172;
export const PULLEY_Y = 668;
export const BASIN_X = 1235;
export const TEA_TABLE_X = 1380;

const SOIL_PEBBLES = (() => {
  const rng = mulberry32(1601);
  const list = [];
  for (let i = 0; i < 68; i++) {
    const x = 60 + rng() * 1650;
    // Keep pebbles outside the well cutaway shaft (`785..1015`)
    if (x > 780 && x < 1020) continue;
    list.push({
      x,
      y: GROUND_Y + 24 + rng() * 360,
      rx: 7 + rng() * 15,
      ry: 4 + rng() * 8,
      rot: rng() * Math.PI,
      tone: rng() > 0.5 ? "rgba(96, 44, 22, 0.28)" : "rgba(196, 128, 86, 0.26)",
    });
  }
  return list;
})();

/**
 * Authentic Red-Ochre Porous Honeycomb Laterite Block (Đá ong xứ Đoài)!
 * - hardness = 0: soft moist clay-red freshly cut block
 * - hardness = 1: deep rust ironstone hardened by sun & air with honeycomb pores!
 * ALWAYS re-traces path cleanly before stroke (ZERO stray diagonal lines!).
 */
export function drawLateriteBlock(ctx, x, y, w, h, seed = 1, { hardness = 1, pores = 7 } = {}) {
  const rng = mulberry32(Math.floor(seed * 419 + 17));
  const baseCol = hardness < 0.35 ? "#C96A42" : hardness < 0.7 ? "#B3542E" : "#9A4222";
  const hiCol = hardness < 0.35 ? "#DC8258" : "#BA5D38";
  const poreCol = "#4E1E0F";

  const trace = () => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 3);
  };

  ctx.save();
  trace();
  ctx.fillStyle = baseCol;
  ctx.fill();

  ctx.save();
  trace();
  ctx.clip();

  // Sunlit top bevel + bottom cel shadow
  ctx.fillStyle = hiCol;
  ctx.fillRect(x, y, w, Math.max(4, h * 0.24));
  ctx.fillStyle = CEL_SHADOW;
  ctx.fillRect(x, y + h * 0.74, w, h * 0.30);

  // Iconic porous honeycomb ironstone pits (lỗ xốp tổ ong!)
  const nPores = Math.round(pores * (0.45 + 0.55 * hardness));
  for (let i = 0; i < nPores; i++) {
    const px = x + 6 + rng() * Math.max(4, w - 12);
    const py = y + 5 + rng() * Math.max(4, h - 10);
    const prx = 2.0 + rng() * 3.0;
    const pry = 1.6 + rng() * 2.4;
    ctx.fillStyle = poreCol;
    ctx.beginPath();
    ctx.ellipse(px, py, prx, pry, rng() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle metallic iron oxidation speck when hardened in sun!
  if (hardness > 0.75) {
    ctx.fillStyle = "rgba(255, 224, 150, 0.38)";
    for (let s = 0; s < 3; s++) {
      ctx.beginPath();
      ctx.arc(x + 8 + rng() * Math.max(4, w - 16), y + 6 + rng() * Math.max(4, h - 12), 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Re-trace clean outer path before stroke!
  trace();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.1;
  ctx.stroke();
  ctx.restore();
}

/**
 * Stratified Red-Ochre Xu Doai Earth Ground & Tropical Banyan Village Backdrop
 */
export function drawXuDoaiGroundAndBackdrop(ctx, theme, time) {
  ctx.save();

  // Lush Northern village banyan & bamboo groves framing the 3 zones
  drawBackdropBananaAndFoliage(ctx, 165, GROUND_Y, 0.96, 16, time);
  drawBackdropBananaAndFoliage(ctx, 645, GROUND_Y, 0.85, 24, time);
  drawBackdropBananaAndFoliage(ctx, 1130, GROUND_Y, 0.90, 32, time);
  drawBackdropBananaAndFoliage(ctx, 1565, GROUND_Y, 1.08, 41, time);

  // Deep Stratified Red-Ochre Laterite Earth Floor below GROUND_Y (860) spanning full width
  const soilGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 460);
  soilGrad.addColorStop(0, "#9E5C35");
  soilGrad.addColorStop(0.26, "#834726");
  soilGrad.addColorStop(0.62, "#68351A");
  soilGrad.addColorStop(1, "#4B2410");
  ctx.fillStyle = soilGrad;
  ctx.fillRect(-260, GROUND_Y, 2260, CANVAS_H + 700);

  // Subtle geological earth strata bands (shows deep thermal insulation layers!)
  ctx.fillStyle = "rgba(62, 28, 12, 0.24)";
  ctx.fillRect(-260, GROUND_Y + 115, 2260, 48);
  ctx.fillStyle = "rgba(186, 108, 62, 0.16)";
  ctx.fillRect(-260, GROUND_Y + 218, 2260, 56);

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

  // Organic village grass turf with clean openings for the well curb & stone courtyard
  drawOrganicGrassEdge(ctx, -120, 1740, GROUND_Y, theme, 1616, [
    [WELL_LEFT_X - 42, WELL_RIGHT_X + 42],
    [1180, 1520],
  ]);

  // Compacted laterite-stone paving around Zone B well & Zone C ancient courtyard
  ctx.fillStyle = "#C9A57C";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(WELL_LEFT_X - 48, GROUND_Y - 7, WELL_SHAFT_W + 96, 16, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#D4B692";
  ctx.beginPath();
  ctx.roundRect(1176, GROUND_Y - 7, 348, 16, 6);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * ZONE A (`x: 170..580`): Xu Doai Red Laterite Quarry Slope & Sun-Hardening Drying Yard!
 */
export function drawLateriteQuarryAndYard(
  ctx,
  time,
  {
    cutSliceProgress = 0, // 0..1 block visibly separating as Ông's spade slices downward!
    sunHardenProgress = 1, // 0 = soft clay-red -> 1 = deep hardened porous ironstone!
    showHammerSpark = false,
  } = {}
) {
  ctx.save();

  // Sloped red-ochre quarry hillside (`x: 150..365`)
  const traceHill = () => {
    ctx.beginPath();
    ctx.moveTo(130, GROUND_Y + 4);
    ctx.lineTo(130, GROUND_Y - 126);
    ctx.quadraticCurveTo(225, GROUND_Y - 134, 290, GROUND_Y - 82);
    ctx.lineTo(356, GROUND_Y - 82);
    ctx.lineTo(356, GROUND_Y + 4);
    ctx.closePath();
  };
  traceHill();
  ctx.fillStyle = "#B85934";
  ctx.fill();
  ctx.save();
  traceHill();
  ctx.clip();
  ctx.fillStyle = "#9A4423";
  ctx.fillRect(130, GROUND_Y - 40, 240, 50);
  ctx.restore();
  traceHill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.stroke();

  // Natural faceted rocks & grass tuft crowning top of quarry slope
  drawRockCluster(ctx, 215, GROUND_Y - 118, 76, 30, 4, 1612, { style: "mossy" });

  // Soft Exposed Laterite Clay Shelf (`x: 245..354, y: GROUND_Y-82..GROUND_Y`) being cut into neat blocks!
  drawLateriteBlock(ctx, 248, GROUND_Y - 78, 52, 36, 1621, { hardness: 0.15, pores: 4 });
  drawLateriteBlock(ctx, 248, GROUND_Y - 40, 52, 36, 1622, { hardness: 0.15, pores: 4 });
  drawLateriteBlock(ctx, 302, GROUND_Y - 40, 52, 36, 1623, { hardness: 0.15, pores: 4 });

  // Active Block being cleanly sliced & nudged outward by Ông's spade (dramatic visible separation!)
  const sepX = cutSliceProgress * 26;
  const sepY = -Math.sin(cutSliceProgress * Math.PI) * 11;
  drawLateriteBlock(ctx, 302 + sepX, GROUND_Y - 78 + sepY, 52, 36, 1624, { hardness: 0.15, pores: 4 });

  // Crisp cut-seam flash & soft red-clay crumb chips popping off during downward slice!
  if (cutSliceProgress > 0.25) {
    ctx.save();
    ctx.fillStyle = "#D8734A";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    const chips = [
      [304 + sepX * 0.4, GROUND_Y - 82 - cutSliceProgress * 12, 4.5],
      [310 + sepX * 0.7, GROUND_Y - 46 - cutSliceProgress * 8, 3.8],
      [298 + sepX * 0.3, GROUND_Y - 62 - cutSliceProgress * 16, 4.0],
    ];
    for (const [cx, cy, r] of chips) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Sunny Drying Yard (`x: 492..636`) — plenty of clean grass left of pallet for Bà during cutting beat!
  drawContactShadow(ctx, 564, GROUND_Y + 2, 74, 8, 0.22);
  drawWoodPlanks(ctx, 492, GROUND_Y - 12, 144, 12, { color: "#A47242", vertical: false, count: 2, grain: true });

  // 3 Cut Laterite Bricks hardening smoothly from soft clay (0) -> porous ironstone (1)!
  drawLateriteBlock(ctx, 504, GROUND_Y - 46, 54, 34, 1631, { hardness: sunHardenProgress });
  drawLateriteBlock(ctx, 564, GROUND_Y - 46, 54, 34, 1632, { hardness: sunHardenProgress });
  drawLateriteBlock(ctx, 534, GROUND_Y - 82, 54, 34, 1633, { hardness: sunHardenProgress });

  // Warm sunlight hardening rays + crisp hammer *KENG!* metallic spark on top hardened block!
  if (sunHardenProgress > 0.35 && sunHardenProgress < 0.99) {
    ctx.save();
    ctx.strokeStyle = "rgba(255, 224, 130, 0.62)";
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const rx = 516 + i * 44;
      ctx.beginPath();
      ctx.moveTo(rx + 32, GROUND_Y - 168);
      ctx.lineTo(rx, GROUND_Y - 94);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (showHammerSpark) {
    const sx = 548;
    const sy = GROUND_Y - 86;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.strokeStyle = "#FFEA00";
    ctx.lineWidth = 3.6;
    ctx.lineCap = "round";
    for (let a = 0; a < 7; a++) {
      const ang = -Math.PI + (a / 6) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * 9, Math.sin(ang) * 9);
      ctx.lineTo(Math.cos(ang) * 26, Math.sin(ang) * 26);
      ctx.stroke();
    }
    ctx.fillStyle = "#FFCA28";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.font = "900 16px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.strokeText("KENG!", 4, -26);
    ctx.fillText("KENG!", 4, -26);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * ZONE B (`WELL_CX = 900`): DEEP DRY-STACKED LATERITE WELL + SUBSURFACE WATER VEINS & GRAVEL FILTER!
 */
export function drawDeepLateriteWell(
  ctx,
  time,
  {
    waterLevel = 0.78, // 0 = bone dry (cement twist!), 0.78 = cool brimming spring water!
    veinFlow = 1.0, // 0 = blocked by grey cement, 1 = actively seeping through porous stone!
    cementProgress = 0, // 0..1 thick grey cement coating inner shaft walls!
    chippingProgress = 0, // 0..1 flying grey cement debris when Ông chips it off!
    bucketY = 740, // Y coordinate of wooden bucket center (725..1105)
    bucketFull = true,
    showClunkImpact = false, // comic *CỘP!* impact star + dust puffs on dry floor!
    showNoCementBadge = false, // crossed-out grey cement bag icon in Hook!
    showPoreHighlight = false, // Hero Close-up #2 focus ring on left porous stone wall!
    stackedRings = 6, // 1..6 courses visible during dry-stacking beat!
    pulleyAngle = 0,
  } = {}
) {
  ctx.save();

  // 1. Subsurface Underground Water Veins approaching from LEFT & RIGHT red earth (kept cleanly inside Zone B!)
  const veins = [
    { y: 952, dir: 1, x0: 660, x1: WELL_LEFT_X - 24 },
    { y: 1038, dir: 1, x0: 675, x1: WELL_LEFT_X - 24 },
    { y: 974, dir: -1, x0: 1072, x1: WELL_RIGHT_X + 24 },
    { y: 1062, dir: -1, x0: 1066, x1: WELL_RIGHT_X + 24 },
  ];
  for (const v of veins) {
    ctx.save();
    ctx.strokeStyle = "rgba(41, 182, 246, 0.36)";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(v.x0, v.y);
    ctx.quadraticCurveTo((v.x0 + v.x1) * 0.5, v.y - 12, v.x1, v.y);
    ctx.stroke();

    if (veinFlow > 0.08) {
      ctx.strokeStyle = "#4FC3F7";
      ctx.lineWidth = 5.5 * veinFlow;
      ctx.setLineDash([12, 12]);
      ctx.lineDashOffset = -v.dir * time * 72;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  // 2. Dark Interior Well Shaft Backdrop (`WELL_LEFT_X..WELL_RIGHT_X`, `WELL_CURB_TOP_Y..WELL_BED_Y`)
  ctx.fillStyle = "#3B2216";
  ctx.fillRect(WELL_LEFT_X, WELL_CURB_TOP_Y + 10, WELL_SHAFT_W, WELL_BED_Y - WELL_CURB_TOP_Y - 10);

  // Curved back-wall stone courses inside shaft (gives real 3D cylinder depth!)
  ctx.fillStyle = "#68331D";
  for (let row = 0; row < 8; row++) {
    const ry = GROUND_Y + row * 38;
    ctx.fillRect(WELL_LEFT_X + 2, ry, WELL_SHAFT_W - 4, 34);
    ctx.strokeStyle = "rgba(44, 24, 14, 0.55)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(WELL_LEFT_X, ry);
    ctx.lineTo(WELL_RIGHT_X, ry);
    ctx.stroke();
  }

  // 3. Bottom Natural Sand & Faceted Gravel Filter Bed (`y: 1126..WELL_BED_Y`)
  ctx.fillStyle = "#D8B675";
  ctx.fillRect(WELL_LEFT_X, WELL_BED_Y - 44, WELL_SHAFT_W, 44);
  // Natural multi-size river pebbles anchoring the filter bottom (`drawDetailedRock` — ZERO ovals!)
  for (const [rx, ry, rrx, rry, s] of [
    [WELL_LEFT_X + 24, WELL_BED_Y - 16, 17, 9, 1661],
    [WELL_LEFT_X + 60, WELL_BED_Y - 14, 20, 10, 1662],
    [WELL_LEFT_X + 98, WELL_BED_Y - 16, 18, 9, 1663],
    [WELL_LEFT_X + 134, WELL_BED_Y - 14, 17, 9, 1664],
    [WELL_LEFT_X + 42, WELL_BED_Y - 30, 14, 7, 1665],
    [WELL_LEFT_X + 114, WELL_BED_Y - 30, 15, 7, 1666],
  ]) {
    drawDetailedRock(ctx, rx, ry, rrx, rry, s, { style: "river" });
  }

  // 4. Sparkling Cool Spring Water inside Well Shaft (`drawDynamicWaterSurface` clipped cleanly inside walls!)
  if (waterLevel > 0.02) {
    const waterTopY = lerp(WELL_BED_Y - 46, GROUND_Y + 62, clamp(waterLevel, 0, 1));
    ctx.save();
    ctx.beginPath();
    ctx.rect(WELL_LEFT_X, waterTopY - 24, WELL_SHAFT_W, WELL_BED_Y - 42 - (waterTopY - 24));
    ctx.clip();
    drawDynamicWaterSurface(ctx, WELL_LEFT_X - 4, WELL_RIGHT_X + 4, waterTopY, WELL_BED_Y - 42, time, {
      mode: "calm",
      waveAmp: 3.6,
      flowSpeed: 42,
      foam: true,
    });
    ctx.restore();
  }

  // 5. Dry-Stacked Porous Laterite Shaft Side Walls (LEFT & RIGHT cutaway cross-section!)
  const wallThick = 34;
  const rows = 8;
  for (let r = 0; r < rows; r++) {
    if (r < 8 - stackedRings && r < 2) continue;
    const ry = GROUND_Y + r * 38;
    // Left porous laterite wall block
    drawLateriteBlock(ctx, WELL_LEFT_X - wallThick, ry, wallThick, 36, 1700 + r, { hardness: 1, pores: 6 });
    // Right porous laterite wall block
    drawLateriteBlock(ctx, WELL_RIGHT_X, ry, wallThick, 36, 1750 + r, { hardness: 1, pores: 6 });
  }

  // Sparkling seepage droplets emerging THROUGH porous walls into the well when veinFlow > 0!
  if (veinFlow > 0.15) {
    for (let i = 0; i < 6; i++) {
      const dp = (time * 1.45 + i * 0.17) % 1;
      const isLeft = i % 2 === 0;
      const sx = isLeft ? WELL_LEFT_X + 4 + dp * 14 : WELL_RIGHT_X - 4 - dp * 14;
      const sy = 945 + (i % 3) * 44 + dp * 26;
      ctx.fillStyle = "#81D4FA";
      ctx.beginPath();
      ctx.arc(sx, sy, 3.6 * (1 - dp * 0.35), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 6. Waterproof Grey Cement Plaster sealing inner shaft walls during Twist (`29.2–40.4s`)!
  if (cementProgress > 0.02) {
    const cH = (WELL_BED_Y - GROUND_Y - 38) * clamp(cementProgress, 0, 1);
    ctx.save();
    ctx.fillStyle = "#8D989E";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    // Thick grey impermeable cement coat sealing EVERY porous stone wall & joint!
    ctx.fillRect(WELL_LEFT_X - 10, GROUND_Y, 22, cH);
    ctx.strokeRect(WELL_LEFT_X - 10, GROUND_Y, 22, cH);
    ctx.fillRect(WELL_RIGHT_X - 12, GROUND_Y, 22, cH);
    ctx.strokeRect(WELL_RIGHT_X - 12, GROUND_Y, 22, cH);
    // Trowel sheen highlight down plaster coat
    ctx.fillStyle = "rgba(225, 232, 236, 0.35)";
    ctx.fillRect(WELL_LEFT_X - 4, GROUND_Y + 4, 6, Math.max(0, cH - 8));
    ctx.fillRect(WELL_RIGHT_X - 6, GROUND_Y + 4, 6, Math.max(0, cH - 8));
    // Red X block marks on trapped water veins!
    ctx.strokeStyle = "#E53935";
    ctx.lineWidth = 3.8;
    for (const [bx, by] of [[WELL_LEFT_X - 24, 952], [WELL_RIGHT_X + 24, 974]]) {
      ctx.beginPath();
      ctx.moveTo(bx - 8, by - 8);
      ctx.lineTo(bx + 8, by + 8);
      ctx.moveTo(bx + 8, by - 8);
      ctx.lineTo(bx - 8, by + 8);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Flying broken grey cement chunks when Ông chips it off (`38.2–40.5s`)!
  if (chippingProgress > 0.04) {
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const cp = (time * 2.2 + i * 0.19) % 1;
      const cx = WELL_RIGHT_X - 10 - cp * (35 + i * 12);
      const cy = GROUND_Y + 35 + i * 18 - Math.sin(cp * Math.PI) * 32 + cp * cp * 70;
      ctx.fillStyle = "#90A4AE";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(cx - 7, cy - 5, 14, 10, 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // 7. Above-Ground Circular Laterite Well Curb (`y: 784..860`) — staggered dry-stacked blocks!
  const curbL = WELL_LEFT_X - 30;
  const curbW = WELL_SHAFT_W + 60;
  for (let row = 0; row < 2; row++) {
    const ry = WELL_CURB_TOP_Y + row * 38;
    const cols = 4;
    const bw = curbW / cols;
    for (let c = 0; c < cols; c++) {
      const shift = row === 1 ? bw * 0.22 : 0;
      const bx = curbL + c * bw - (row === 1 && c === 0 ? 0 : shift * 0.3);
      drawLateriteBlock(ctx, bx, ry, bw - 2, 36, 1800 + row * 10 + c, { hardness: 1, pores: 6 });
    }
  }
  // Carved rounded top stone coping lip
  ctx.fillStyle = "#A94C29";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(curbL - 8, WELL_CURB_TOP_Y - 10, curbW + 16, 14, 6);
  ctx.fill();
  ctx.stroke();

  // Natural mossy corner stones grounding well curb
  drawDetailedRock(ctx, curbL - 12, GROUND_Y - 6, 18, 11, 1681, { style: "mossy" });
  drawDetailedRock(ctx, curbL + curbW + 12, GROUND_Y - 6, 19, 11, 1682, { style: "mossy" });

  // 8. Sturdy Timber Pulley Frame mounted squarely on the Well Curb (ZERO floating legs!)
  drawWoodPlanks(ctx, WELL_LEFT_X - 16, PULLEY_Y - 8, 14, WELL_CURB_TOP_Y - PULLEY_Y + 4, {
    color: "#7E502B",
    vertical: true,
    count: 1,
    grain: false,
  });
  drawWoodPlanks(ctx, WELL_RIGHT_X + 2, PULLEY_Y - 8, 14, WELL_CURB_TOP_Y - PULLEY_Y + 4, {
    color: "#7E502B",
    vertical: true,
    count: 1,
    grain: false,
  });
  drawWoodPlanks(ctx, WELL_LEFT_X - 26, PULLEY_Y - 12, WELL_SHAFT_W + 52, 14, {
    color: "#9A673A",
    vertical: false,
    count: 2,
    grain: true,
  });

  // Rotating Wooden Pulley Wheel at (WELL_CX, PULLEY_Y + 12)
  ctx.save();
  ctx.translate(WELL_CX, PULLEY_Y + 14);
  ctx.rotate(pulleyAngle);
  ctx.fillStyle = "#C68D53";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#6E4322";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(14, 0);
  ctx.moveTo(0, -14);
  ctx.lineTo(0, 14);
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Braided Hemp Rope descending straight down from pulley wheel to Wooden Well Bucket!
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 6.2;
  ctx.beginPath();
  ctx.moveTo(WELL_CX, PULLEY_Y + 26);
  ctx.lineTo(WELL_CX, bucketY - 22);
  ctx.stroke();
  ctx.strokeStyle = "#D9B36C";
  ctx.lineWidth = 3.0;
  ctx.stroke();

  // Wooden Well Bucket (`gầu gỗ`) — tilts slightly sideways if it clunked on dry floor!
  ctx.translate(WELL_CX, bucketY);
  if (showClunkImpact) ctx.rotate(0.28);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  // Bucket bail handle
  ctx.beginPath();
  ctx.arc(0, -12, 16, Math.PI, Math.PI * 2);
  ctx.stroke();
  // Tapered wooden bucket body
  ctx.fillStyle = "#B67C42";
  ctx.beginPath();
  ctx.moveTo(-18, -12);
  ctx.lineTo(18, -12);
  ctx.lineTo(14, 18);
  ctx.lineTo(-14, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Rattan hoops on bucket
  ctx.strokeStyle = "#6E4322";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-16, -2);
  ctx.lineTo(16, -2);
  ctx.moveTo(-15, 9);
  ctx.lineTo(15, 9);
  ctx.stroke();
  if (bucketFull && !showClunkImpact) {
    ctx.fillStyle = "#4FC3F7";
    ctx.beginPath();
    ctx.ellipse(0, -11, 15, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Comic *CỘP!* impact star + dust puffs when bucket slams dry floor (`35.2–37.8s`)!
  if (showClunkImpact) {
    const cx = WELL_CX + 18;
    const cy = WELL_BED_Y - 56;
    ctx.save();
    ctx.translate(cx, cy);
    const st = 0.95 + Math.sin(time * 20) * 0.12;
    ctx.scale(st, st);
    ctx.fillStyle = "#FFCA28";
    ctx.strokeStyle = "#D84315";
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    for (let p = 0; p < 12; p++) {
      const a = (p / 12) * Math.PI * 2;
      const r = p % 2 === 0 ? 30 : 13;
      if (p === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.font = "900 15px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("CỘP!", 0, 1);
    ctx.restore();

    // Dust puffs around dry floor impact
    ctx.save();
    ctx.fillStyle = "rgba(230, 215, 190, 0.85)";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    for (const [dx, dy, r] of [[-28, -4, 12], [32, -2, 11], [-18, -14, 8]]) {
      ctx.beginPath();
      ctx.arc(WELL_CX + dx, WELL_BED_Y - 46 + dy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // 9. Crossed-Out Cement Bag Badge (`0.0–3.4s` Hook: ZERO cement! Placed cleanly in open sky left of pulley!)
  if (showNoCementBadge) {
    ctx.save();
    ctx.translate(WELL_CX - 152, PULLEY_Y + 34);
    ctx.fillStyle = CREAM_WHITE;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Mini grey cement sack icon
    ctx.fillStyle = "#90A4AE";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(-15, -18, 30, 36, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.font = "900 10px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("XI MĂNG", 0, 1);
    // Red prohibition slash
    ctx.strokeStyle = "#E53935";
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.moveTo(-22, -22);
    ctx.lineTo(22, 22);
    ctx.stroke();
    ctx.restore();
  }

  // 10. HERO CLOSE-UP #2 OVERLAY: Focus Ring on Porous Honeycomb Stone Wall (`23.0–26.3s`)!
  if (showPoreHighlight) {
    const hx = WELL_LEFT_X - 16;
    const hy = 975;
    ctx.save();
    ctx.strokeStyle = "#FFEA00";
    ctx.lineWidth = 4.0;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -time * 28;
    ctx.beginPath();
    ctx.arc(hx, hy, 54, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "#FFCA28";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(hx - 62, hy - 94, 124, 30, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.font = "900 15px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("LỖ XỐP ĐÁ ONG", hx, hy - 79);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * ZONE C (`x: 1175..1540`): Ancient Đường Lâm 3-Bay Laterite House, Stone Water Basin & Bamboo Tea Table!
 */
export function drawAncientCourtyardAndHouse(
  ctx,
  time,
  {
    seasonMode = "normal", // "normal" | "summer" | "winter"
    ongCupRested = false,
  } = {}
) {
  ctx.save();

  // 1. Ancient Northern 3-Bay House (`x: 1270..1530`) — Laterite Masonry Base + Timber Walls + Terracotta Tiled Roof!
  const hx = 1272;
  const hw = 258;
  drawWoodPlanks(ctx, hx + 8, GROUND_Y - 156, hw - 16, 108, {
    color: "#B6824C",
    altColor: "#A4723E",
    vertical: true,
    count: 10,
    grain: true,
  });
  // Laterite stone wainscot base along house bottom
  for (let i = 0; i < 5; i++) {
    drawLateriteBlock(ctx, hx + 8 + i * 48, GROUND_Y - 48, 46, 42, 1900 + i, { hardness: 1, pores: 5 });
  }
  // Cozy open wooden doorway & window
  ctx.fillStyle = "#4A2E1B";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(hx + 102, GROUND_Y - 116, 52, 108, 4);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(hx + 28, GROUND_Y - 116, 46, 42, 3);
  ctx.roundRect(hx + 182, GROUND_Y - 116, 46, 42, 3);
  ctx.fill();
  ctx.stroke();

  drawTiledRoof(ctx, hx - 14, GROUND_Y - 224, hw + 28, 74, {
    color: "#B95232",
    shadeColor: "#8C3A20",
    rows: 4,
    slope: 22,
    ridge: true,
  });

  // 2. Carved Stone Water Basin (`BASIN_X = 1235`) for Summer Cool Splash / Winter Warm Steam!
  drawContactShadow(ctx, BASIN_X, GROUND_Y + 1, 46, 7, 0.22);
  drawLateriteBlock(ctx, BASIN_X - 42, GROUND_Y - 56, 84, 52, 1940, { hardness: 1, pores: 6 });
  ctx.fillStyle = "#4FC3F7";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.ellipse(BASIN_X, GROUND_Y - 56, 38, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Season-specific visual feedback RIGHT at the basin (`46.4–50.3s`)!
  if (seasonMode === "summer") {
    const sp = (time * 2.8) % 1;
    drawWaterSplash(ctx, BASIN_X + 18, GROUND_Y - 70, sp, { dir: 1, scale: 1.05, color: "#E0F7FA" });
    drawWaterSplash(ctx, BASIN_X + 8, GROUND_Y - 76, (sp + 0.45) % 1, { dir: -1, scale: 0.90, color: "#81D4FA" });
    // Crisp cool splash droplets & sparkling icy stars arcing above basin!
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const dp = (time * 2.4 + i * 0.21) % 1;
      const dx = BASIN_X - 18 + i * 14 + (i - 2) * dp * 14;
      const dy = GROUND_Y - 64 - Math.sin(dp * Math.PI) * 44;
      ctx.fillStyle = i % 2 === 0 ? "#E0F7FA" : "#4FC3F7";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(dx, dy, 4.4 * (1 - dp * 0.35), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  } else if (seasonMode === "winter") {
    // Cozy rising warm white steam wisps off the warm well water in crisp winter breeze!
    ctx.save();
    ctx.strokeStyle = "rgba(255, 252, 245, 0.88)";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      const ox = (i - 1.5) * 16;
      const p = (time * 0.9 + i * 0.27) % 1;
      const sw = Math.sin(time * 4 + i * 1.5) * 7;
      ctx.globalAlpha = 1 - p * 0.75;
      ctx.beginPath();
      ctx.moveTo(BASIN_X + ox, GROUND_Y - 60);
      ctx.quadraticCurveTo(BASIN_X + ox + sw, GROUND_Y - 86 - p * 22, BASIN_X + ox - sw * 0.5, GROUND_Y - 110 - p * 30);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. Low Bamboo Village Tea Table (`TEA_TABLE_X = 1380`)
  const tx = TEA_TABLE_X;
  const topY = GROUND_Y - 58;
  drawContactShadow(ctx, tx, GROUND_Y + 2, 62, 8, 0.22);
  drawWoodPlanks(ctx, tx - 50, topY + 10, 10, 48, { color: "#9C7B3C", vertical: true, count: 1, grain: false });
  drawWoodPlanks(ctx, tx + 40, topY + 10, 10, 48, { color: "#9C7B3C", vertical: true, count: 1, grain: false });
  drawWoodPlanks(ctx, tx - 60, topY, 120, 13, { color: "#C8A658", vertical: false, count: 2, grain: true });

  // Ceramic green-tea teapot in center of table
  ctx.fillStyle = "#8C5230";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(tx, topY - 12, 16, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(tx, topY - 23, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Spout & handle
  ctx.beginPath();
  ctx.moveTo(tx - 14, topY - 12);
  ctx.lineTo(tx - 24, topY - 19);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(tx + 16, topY - 12, 7, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();

  // Gentle tea steam
  ctx.strokeStyle = "rgba(255, 250, 240, 0.78)";
  ctx.lineWidth = 2.0;
  ctx.lineCap = "round";
  const st = Math.sin(time * 4.5) * 3;
  ctx.beginPath();
  ctx.moveTo(tx - 3, topY - 30);
  ctx.quadraticCurveTo(tx - 6 + st, topY - 40, tx - 1, topY - 48);
  ctx.stroke();

  // When Ông lowers his teacup flat onto the table to wave (`59.3–60.68s`), draw cup firmly ON table!
  if (ongCupRested) {
    drawCeramicTeacup(ctx, tx - 34, topY - 8, time);
  }

  ctx.restore();
}

export function drawCeramicTeacup(ctx, hx, hy, time) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.strokeStyle = "rgba(255, 250, 240, 0.72)";
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  const st = Math.sin(time * 4.8) * 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.quadraticCurveTo(st, -18, -2, -24);
  ctx.stroke();

  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-9, -7);
  ctx.lineTo(9, -7);
  ctx.quadraticCurveTo(8, 6, 0, 7);
  ctx.quadraticCurveTo(-8, 6, -9, -7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#5CA646";
  ctx.fillRect(-7, -3, 14, 3.5);
  ctx.restore();
}
