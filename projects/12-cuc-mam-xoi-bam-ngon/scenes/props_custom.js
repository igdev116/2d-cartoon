import {
  OUTLINE,
  STROKE_W,
  CREAM_WHITE,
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
  mulberry32,
} from "../../../src/engine/math.js";
import {
  drawTiledRoof,
  drawBrickSurface,
  drawWoodPlanks,
  drawOrganicGrassEdge,
  drawBackdropBananaAndFoliage,
} from "../../../src/assets/textures.js";

export const HUT_X = 330;
export const BREAKER_X = 505;
export const TRELLIS_A_X = 795; // Bà's Main Trellis (x: 615..975)
export const TRELLIS_B_X = 1230; // Ông's Right Trellis (x: 1085..1375)
export const WATER_Y = GROUND_Y; // 860
export const POND_FLOOR_Y = GROUND_Y + 76; // 936
export const DECK_Y = GROUND_Y - 72; // 788 (elevated bamboo trellis top)
export const WALK_Y = GROUND_Y - 12; // 848 (sturdy farmer boardwalk just above water)
export const BULB_Y = GROUND_Y - 216; // 644 (overhead yellow light string)

const PEBBLES = (() => {
  const rng = mulberry32(1201);
  const list = [];
  for (let i = 0; i < 65; i++) {
    list.push({
      x: 80 + rng() * 1550,
      y: POND_FLOOR_Y + 26 + rng() * 360,
      rx: 6 + rng() * 14,
      ry: 3.5 + rng() * 8,
      rot: rng() * Math.PI,
      tone: rng() > 0.5 ? "rgba(74, 46, 26, 0.34)" : "rgba(154, 114, 74, 0.28)",
    });
  }
  return list;
})();

/**
 * Blooming Tet Mai Vàng tree beside the Sa Đéc flower hut
 */
export function drawTetMaiTree(ctx, x, footY, time, scale = 1.1) {
  ctx.save();
  ctx.translate(x, footY);
  ctx.scale(scale, scale);

  const sway = Math.sin(time * 2.0 + x * 0.02) * 5.0;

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

  ctx.strokeStyle = "#5B3824";
  ctx.lineWidth = 6.5;
  ctx.lineCap = "round";
  const branches = [
    [0, -90, -52 + sway * 0.55, -142],
    [2, -100, 56 + sway * 0.55, -148],
    [0, -116, -30 + sway * 0.75, -184],
    [2, -116, 32 + sway * 0.75, -180],
    [0, -120, sway * 0.85, -200],
  ];
  for (const [x1, y1, x2, y2] of branches) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  const clusters = [
    [-52, -144, 24],
    [56, -150, 24],
    [-30, -184, 28],
    [32, -182, 27],
    [0, -200, 29],
    [-12, -154, 23],
    [18, -152, 22],
  ];
  for (let i = 0; i < clusters.length; i++) {
    const [cx, cy, r] = clusters[i];
    const bx = cx + sway * (0.48 + (i % 3) * 0.14);
    ctx.fillStyle = "#FFD54F";
    ctx.beginPath();
    ctx.arc(bx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    const rng = mulberry32(412 + i * 19);
    for (let f = 0; f < 6; f++) {
      const fx = bx + (rng() - 0.5) * r * 1.2;
      const fy = cy + (rng() - 0.5) * r * 1.2;
      ctx.fillStyle = f % 2 === 0 ? "#FFCA28" : "#FFE082";
      ctx.beginPath();
      ctx.arc(fx, fy, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#E65100";
      ctx.beginPath();
      ctx.arc(fx, fy, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Red lì xì envelopes
  for (const [ex, ey] of [
    [-46 + sway * 0.55, -120],
    [48 + sway * 0.55, -126],
    [12 + sway * 0.65, -162],
  ]) {
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(Math.sin(time * 3.0 + ex) * 0.16);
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

export function drawFallingMaiPetals(ctx, centerX, baseY, time, alpha = 1) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  for (let i = 0; i < 16; i++) {
    const cycle = (time * (0.28 + (i % 4) * 0.05) + i * 0.17) % 1;
    const px =
      centerX - 240 + ((i * 53) % 480) + Math.sin(time * 2.4 + i * 1.3) * 26;
    const py = baseY - 265 + cycle * 280;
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
 * Sa Đéc Flower Village Backdrop: banana trees, Mai tree, tiled garden hut & porch display
 */
export function drawGardenBackdrop(
  ctx,
  theme,
  time,
  { showPorchGolden = false, porchScale = 1, nightMix = 0 } = {}
) {
  drawBackdropBananaAndFoliage(ctx, 110, GROUND_Y, 1.12, 12, time);
  drawBackdropBananaAndFoliage(ctx, 455, GROUND_Y, 0.85, 24, time);
  drawBackdropBananaAndFoliage(ctx, 1465, GROUND_Y, 1.14, 36, time);

  drawTetMaiTree(ctx, 192, GROUND_Y, time, 1.1);

  // Festive red/gold bunting between Hut & Breaker Pillar
  const sway = Math.sin(time * 2.8) * 4;
  ctx.save();
  ctx.strokeStyle = "#7D5636";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(436, GROUND_Y - 190);
  ctx.quadraticCurveTo(476, GROUND_Y - 166 + sway, 514, GROUND_Y - 188);
  ctx.stroke();
  const colors = ["#E53935", "#FFCA28", "#E53935", "#FFCA28"];
  for (let i = 0; i < 4; i++) {
    const t = (i + 0.5) / 4;
    const fx = lerp(440, 510, t);
    const fy = lerp(GROUND_Y - 189, GROUND_Y - 188, t) + Math.sin(t * Math.PI) * 14;
    ctx.fillStyle = colors[i];
    ctx.beginPath();
    ctx.moveTo(fx - 7, fy);
    ctx.lineTo(fx + 7, fy);
    ctx.lineTo(fx + Math.sin(time * 5 + i) * 3.5, fy + 16);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Sa Đéc Flower Garden Hut at HUT_X = 330
  const hutTopY = GROUND_Y - 180;
  ctx.save();
  drawWoodPlanks(ctx, 232, hutTopY + 12, 198, 168, {
    color: "#B68052",
    vertical: true,
    count: 9,
    grain: true,
  });
  drawWoodPlanks(ctx, 222, hutTopY + 4, 16, 176, {
    color: "#7B4F2E",
    vertical: true,
    count: 2,
    grain: false,
  });
  drawWoodPlanks(ctx, 422, hutTopY + 4, 16, 176, {
    color: "#7B4F2E",
    vertical: true,
    count: 2,
    grain: false,
  });

  // Warm cozy glowing window at night
  ctx.fillStyle = nightMix > 0.25 ? "#FFD54F" : "#7B5538";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(298, hutTopY + 46, 64, 48, 5);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(330, hutTopY + 46);
  ctx.lineTo(330, hutTopY + 94);
  ctx.moveTo(298, hutTopY + 70);
  ctx.lineTo(362, hutTopY + 70);
  ctx.stroke();

  drawTiledRoof(ctx, 204, hutTopY - 72, 252, 84, {
    color: "#C85A32",
    shadeColor: "#9A3F20",
    rows: 4,
    slope: 22,
    ridge: true,
  });

  // Hanging red Tet lantern under eave
  ctx.save();
  ctx.translate(415, hutTopY + 10);
  ctx.rotate(Math.sin(time * 2.4) * 0.12);
  if (nightMix > 0.2) {
    const glow = ctx.createRadialGradient(0, 24, 4, 0, 24, 48);
    glow.addColorStop(0, `rgba(255, 200, 90, ${0.55 * nightMix})`);
    glow.addColorStop(1, "rgba(255, 200, 90, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 24, 48, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#FFCA28";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 11);
  ctx.stroke();
  ctx.fillStyle = "#E53935";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.ellipse(0, 23, 11, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FFCA28";
  ctx.fillRect(-6, 10, 12, 4);
  ctx.fillRect(-6, 34, 12, 4);
  ctx.restore();

  // Pair of gleaming giant golden Cúc Mâm Xôi flanking the hut porch (clean space in center for Ông & Bà!)
  if (showPorchGolden && porchScale > 0.02) {
    ctx.save();
    ctx.translate(330, GROUND_Y);
    ctx.scale(porchScale, porchScale);
    drawChrysanthemumPot(ctx, -96, 0, "golden_bloom", time, { scale: 0.98, seed: 701 });
    drawChrysanthemumPot(ctx, 108, 0, "golden_bloom", time, { scale: 0.98, seed: 702 });
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Shallow Flooded Sa Đéc Pond + Left/Right Mud Banks + Cutaway Earth
 */
export function drawFloodedPondAndGround(ctx, theme, time) {
  ctx.save();

  // Deep Cutaway Earth
  const soilGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 480);
  soilGrad.addColorStop(0, "#8D5B34");
  soilGrad.addColorStop(0.32, "#744626");
  soilGrad.addColorStop(0.7, "#5B361C");
  soilGrad.addColorStop(1, "#432512");
  ctx.fillStyle = soilGrad;
  ctx.fillRect(-120, GROUND_Y, 2150, CANVAS_H + 800);

  // Subsoil strata wave
  ctx.fillStyle = "rgba(54, 30, 14, 0.22)";
  ctx.beginPath();
  ctx.moveTo(-120, POND_FLOOR_Y + 45);
  ctx.bezierCurveTo(420, POND_FLOOR_Y + 28, 1020, POND_FLOOR_Y + 62, 2000, POND_FLOOR_Y + 42);
  ctx.lineTo(2000, POND_FLOOR_Y + 150);
  ctx.bezierCurveTo(1060, POND_FLOOR_Y + 170, 440, POND_FLOOR_Y + 132, -120, POND_FLOOR_Y + 156);
  ctx.closePath();
  ctx.fill();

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

  // Shallow flooded flower pond cavity (x: 565..1435, y: WATER_Y..POND_FLOOR_Y)
  ctx.fillStyle = theme.waterPondDeep || "#1E8EB0";
  ctx.beginPath();
  ctx.moveTo(560, WATER_Y);
  ctx.lineTo(582, POND_FLOOR_Y);
  ctx.lineTo(1418, POND_FLOOR_Y);
  ctx.lineTo(1440, WATER_Y);
  ctx.closePath();
  ctx.fill();

  const waterGrad = ctx.createLinearGradient(0, WATER_Y, 0, POND_FLOOR_Y);
  waterGrad.addColorStop(0, theme.waterPond || "#3EC4DF");
  waterGrad.addColorStop(1, theme.waterPondDeep || "#1E8EB0");
  ctx.fillStyle = waterGrad;
  ctx.beginPath();
  ctx.moveTo(562, WATER_Y + 4);
  ctx.lineTo(582, POND_FLOOR_Y);
  ctx.lineTo(1418, POND_FLOOR_Y);
  ctx.lineTo(1438, WATER_Y + 4);
  ctx.closePath();
  ctx.fill();

  // Soft animated water sheen ripples (no dark outlines!)
  ctx.strokeStyle = "rgba(220, 249, 255, 0.55)";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  for (let i = 0; i < 11; i++) {
    const rx = 595 + i * 74 + Math.sin(time * 2.2 + i) * 10;
    const ry = WATER_Y + 16 + (i % 3) * 18;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx + 28, ry);
    ctx.stroke();
  }

  // Water surface top line
  ctx.strokeStyle = "#DCF9FF";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(562, WATER_Y + 4);
  for (let wx = 562; wx <= 1438; wx += 28) {
    ctx.lineTo(wx, WATER_Y + 4 + Math.sin(time * 3.4 + wx * 0.04) * 2.2);
  }
  ctx.stroke();

  // Pond floor mud outline
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(560, WATER_Y);
  ctx.lineTo(582, POND_FLOOR_Y);
  ctx.lineTo(1418, POND_FLOOR_Y);
  ctx.lineTo(1440, WATER_Y);
  ctx.stroke();

  // Organic grass edge on left & right banks (gap over the flooded pond!)
  drawOrganicGrassEdge(ctx, -100, 1960, GROUND_Y, theme, 1212, [[560, 1440]]);

  ctx.restore();
}

/**
 * Elevated Sa Đéc Bamboo Trellis standing on submerged bamboo stilts over water!
 * Also draws a sturdy wooden walkway plank beside the trellis so characters stand solidly.
 */
export function drawBambooTrellis(
  ctx,
  leftX,
  rightX,
  time,
  { showBreeze = false } = {}
) {
  ctx.save();
  const stiltXs = [];
  const count = 4;
  for (let i = 0; i < count; i++) {
    stiltXs.push(lerp(leftX + 24, rightX - 24, i / (count - 1)));
  }

  // 1. Submerged stilt portions under water (Rule 2: alpha 0.55 + water ripple ring!)
  for (const sx of stiltXs) {
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = "#5B6A2B";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(sx - 6, WATER_Y + 4, 12, POND_FLOOR_Y - WATER_Y - 4, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Ripple collar where bamboo enters water
    ctx.strokeStyle = "rgba(220, 249, 255, 0.85)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(
      sx,
      WATER_Y + 6,
      14 + Math.sin(time * 3.5 + sx) * 2.5,
      4,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }

  // 2. Above-water bamboo stilts with authentic bamboo node joints
  for (const sx of stiltXs) {
    ctx.fillStyle = "#8C9B44";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
    ctx.beginPath();
    ctx.roundRect(sx - 6.5, DECK_Y + 8, 13, WATER_Y - DECK_Y - 2, 3);
    ctx.fill();
    ctx.stroke();

    // Bamboo node bands
    ctx.strokeStyle = "#5A6626";
    ctx.lineWidth = 2.4;
    for (const ny of [DECK_Y + 28, DECK_Y + 52]) {
      ctx.beginPath();
      ctx.moveTo(sx - 7, ny);
      ctx.lineTo(sx + 7, ny);
      ctx.stroke();
    }
  }

  // Cross-bracing bamboo rail beneath deck
  ctx.fillStyle = "#7D8B3A";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(leftX + 12, DECK_Y + 26, rightX - leftX - 24, 9, 4);
  ctx.fill();
  ctx.stroke();

  // 3. Elevated slatted bamboo deck top
  ctx.fillStyle = "#B9A962";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(leftX, DECK_Y, rightX - leftX, 15, 5);
  ctx.fill();
  ctx.stroke();

  // Bamboo slat grooves
  ctx.strokeStyle = "#7D6E36";
  ctx.lineWidth = 1.8;
  for (let gx = leftX + 20; gx < rightX - 10; gx += 22) {
    ctx.beginPath();
    ctx.moveTo(gx, DECK_Y + 2);
    ctx.lineTo(gx, DECK_Y + 13);
    ctx.stroke();
  }

  // Cooling breeze ribbons sweeping under the elevated deck when highlighted!
  if (showBreeze) {
    ctx.save();
    ctx.strokeStyle = "rgba(225, 245, 254, 0.85)";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const by = DECK_Y + 26 + i * 16;
      const shift = ((time * 95 + i * 65) % (rightX - leftX - 40));
      const bx = leftX + 18 + shift;
      ctx.globalAlpha = Math.sin((shift / (rightX - leftX - 40)) * Math.PI);
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + 26, by - 7, bx + 52, by);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Sturdy Wooden Boardwalk Plank along the pond edge so Ông & Bà stand cleanly beside trellises!
 */
export function drawFarmerBoardwalk(ctx, leftX, rightX) {
  ctx.save();
  // Support posts into pond
  ctx.fillStyle = "#6E4728";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  for (let px = leftX + 24; px <= rightX - 20; px += 95) {
    ctx.beginPath();
    ctx.roundRect(px - 5, WALK_Y + 8, 10, POND_FLOOR_Y - WALK_Y - 8, 2);
    ctx.fill();
    ctx.stroke();
  }
  drawWoodPlanks(ctx, leftX, WALK_Y, rightX - leftX, 13, {
    color: "#A47244",
    vertical: false,
    count: 2,
    grain: true,
  });
  ctx.restore();
}

/**
 * Cute Garden Snail (Ốc sên) & Soil Grub (Sâu đất) stranded at the left mud bank!
 */
export function drawStrandedPests(ctx, x, footY, time, showDefeat = false) {
  ctx.save();
  ctx.translate(x, footY);

  // 1. Cute Garden Snail peeking toward the water
  const inch = Math.sin(time * 2.8) * 3;
  ctx.save();
  ctx.translate(inch, 0);
  // Soft cream body
  ctx.fillStyle = "#EAD5A5";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.ellipse(0, -5, 16, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Eye stalks looking UP toward trellis!
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(11, -9);
  ctx.lineTo(16, -21);
  ctx.moveTo(14, -8);
  ctx.lineTo(20, -19);
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(16, -21, 2.2, 0, Math.PI * 2);
  ctx.arc(20, -19, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // Spiral brown shell
  ctx.fillStyle = "#B56F42";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(-4, -14, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#6E3D20";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(-4, -14, 7, 0.2, Math.PI * 1.65);
  ctx.stroke();
  ctx.restore();

  // 2. Small Green Soil Grub beside snail
  ctx.save();
  ctx.translate(-34, -4);
  const w = Math.sin(time * 4.2) * 2.2;
  for (let s = 0; s < 4; s++) {
    ctx.fillStyle = s % 2 === 0 ? "#9CCC65" : "#8BC34A";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(s * 7, s === 1 || s === 2 ? -w : 0, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Comic red "X" / sweat-drop defeat bubble above snail when highlighted!
  if (showDefeat) {
    const bob = Math.sin(time * 5.5) * 3;
    ctx.save();
    ctx.translate(4, -48 + bob);
    ctx.fillStyle = CREAM_WHITE;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#E53935";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-6, -6);
    ctx.lineTo(6, 6);
    ctx.moveTo(6, -6);
    ctx.lineTo(-6, 6);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Brick Electrical Breaker Pillar (Trụ Cầu Dao Điện) with 2 tactile switches!
 * Left switch = Bà's Trellis, Right switch = Ông's Trellis!
 */
export function drawBreakerPillar(
  ctx,
  time,
  { leftOn = false, rightOn = false } = {}
) {
  const boxY = GROUND_Y - 146;
  ctx.save();
  drawContactShadow(ctx, BREAKER_X, GROUND_Y + 2, 34, 8, 0.22);

  // Brick base pillar using textures.js
  drawBrickSurface(ctx, BREAKER_X - 26, GROUND_Y - 102, 52, 104, {
    baseColor: "#B86646",
    altColor: "#9B4E31",
    brickW: 17,
    brickH: 10,
    radius: 4,
  });

  // Wooden pole rising up to carry overhead wire
  drawWoodPlanks(ctx, BREAKER_X - 6, BULB_Y - 14, 12, GROUND_Y - 102 - (BULB_Y - 14), {
    color: "#7E5231",
    vertical: true,
    count: 1,
    grain: false,
  });

  // Cream Metal Breaker Box mounted at hand height!
  ctx.fillStyle = "#ECE5D5";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(BREAKER_X - 30, boxY, 60, 52, 6);
  ctx.fill();
  ctx.stroke();

  // Status LED glow dots
  ctx.fillStyle = leftOn ? "#FFCA28" : "#78909C";
  ctx.beginPath();
  ctx.arc(BREAKER_X - 13, boxY + 11, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rightOn ? "#FFCA28" : "#78909C";
  ctx.beginPath();
  ctx.arc(BREAKER_X + 13, boxY + 11, 4.2, 0, Math.PI * 2);
  ctx.fill();

  // Dual Breaker Levers (UP = ON, DOWN = OFF)
  drawLever(ctx, BREAKER_X - 13, boxY + 32, leftOn);
  drawLever(ctx, BREAKER_X + 13, boxY + 32, rightOn);

  ctx.restore();
}

function drawLever(ctx, x, y, isOn) {
  ctx.save();
  ctx.translate(x, y);
  // Slot
  ctx.fillStyle = "#455A64";
  ctx.beginPath();
  ctx.roundRect(-5, -12, 10, 24, 3);
  ctx.fill();
  // Tactile handle bar
  const hy = isOn ? -9 : 9;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.fillStyle = isOn ? "#43A047" : "#E53935";
  ctx.beginPath();
  ctx.roundRect(-8.5, hy - 4.5, 17, 9, 4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Overhead Bamboo Poles, Electrical String & Glowing Yellow Garden Bulbs!
 */
export function drawGardenLightString(
  ctx,
  time,
  { leftOn = false, rightOn = false, nightMix = 0 } = {}
) {
  ctx.save();

  // Support bamboo poles at edges of trellises
  for (const px of [608, 982, 1080, 1380]) {
    ctx.fillStyle = "#8C9B44";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(px - 4.5, BULB_Y - 12, 9, DECK_Y - (BULB_Y - 12) + 4, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Sagging power wire from Breaker Pillar across both trellises
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(BREAKER_X, BULB_Y - 8);
  ctx.quadraticCurveTo(558, BULB_Y + 6, 608, BULB_Y - 8);
  ctx.quadraticCurveTo(795, BULB_Y + 12, 982, BULB_Y - 8);
  ctx.quadraticCurveTo(1031, BULB_Y + 6, 1080, BULB_Y - 8);
  ctx.quadraticCurveTo(1230, BULB_Y + 12, 1380, BULB_Y - 8);
  ctx.stroke();

  const leftBulbs = [685, 795, 905];
  const rightBulbs = [1145, 1230, 1315];

  const renderBulb = (bx, isOn) => {
    const by = BULB_Y + 4;
    const sway = Math.sin(time * 2.5 + bx * 0.03) * 0.08;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(sway);

    // Warm golden light cone when bulb is ON!
    if (isOn) {
      const coneAlpha = 0.24 + nightMix * 0.28;
      const coneGrad = ctx.createLinearGradient(0, 10, 0, 175);
      coneGrad.addColorStop(0, `rgba(255, 232, 118, ${coneAlpha})`);
      coneGrad.addColorStop(0.65, `rgba(255, 213, 79, ${coneAlpha * 0.45})`);
      coneGrad.addColorStop(1, "rgba(255, 213, 79, 0)");
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(-10, 12);
      ctx.lineTo(10, 12);
      ctx.lineTo(74, 172);
      ctx.lineTo(-74, 172);
      ctx.closePath();
      ctx.fill();

      // Halo orb around bulb
      const halo = ctx.createRadialGradient(0, 16, 4, 0, 16, 44);
      halo.addColorStop(0, `rgba(255, 245, 157, ${0.7 + nightMix * 0.25})`);
      halo.addColorStop(1, "rgba(255, 245, 157, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 16, 44, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drop cord & lampshade cap
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(0, 8);
    ctx.stroke();

    ctx.fillStyle = "#37474F";
    ctx.beginPath();
    ctx.moveTo(-12, 11);
    ctx.quadraticCurveTo(0, 2, 12, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glass tungsten bulb
    ctx.fillStyle = isOn ? "#FFF59D" : "#CFD8DC";
    ctx.beginPath();
    ctx.arc(0, 17, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  };

  for (const bx of leftBulbs) renderBulb(bx, leftOn);
  for (const bx of rightBulbs) renderBulb(bx, rightOn);

  ctx.restore();
}

/**
 * Iconic Sa Đéc Chrysanthemum Pot across ALL 6 growth stages:
 * "shoots" | "apical" | "branching" | "dome_buds" | "golden_bloom" | "green_only" | "floppy_stalk"
 */
export function drawChrysanthemumPot(
  ctx,
  x,
  baseY,
  stage,
  time,
  {
    scale = 1,
    seed = 1,
    sx = 1,
    sy = 1,
    pinchProgress = 0, // 0..1 flying cut tips in hook
    branchProgress = 1, // 0..1 sprouting 4 side shoots
    budGlow = 0, // 0..1 buds lighting up when breaker shuts off
    windBend = 0, // 0..1 dramatic gust bending floppy stalk
    showSapUp = false,
    showSapSide = false,
  } = {}
) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale * sx, scale * sy);

  drawContactShadow(ctx, 0, 2, 34, 7, 0.2);

  // Terracotta / bamboo woven flower pot (Sa Đéc style)
  ctx.fillStyle = "#C66B3D";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(-28, -38);
  ctx.lineTo(28, -38);
  ctx.lineTo(21, 0);
  ctx.lineTo(-21, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pot rim
  ctx.fillStyle = "#D87D4A";
  ctx.beginPath();
  ctx.roundRect(-32, -45, 64, 10, 4);
  ctx.fill();
  ctx.stroke();

  // Rich soil inside rim
  ctx.fillStyle = "#5D3B22";
  ctx.beginPath();
  ctx.ellipse(0, -42, 26, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const sway = Math.sin(time * 2.5 + seed) * 2.8;

  if (stage === "shoots") {
    // 4 vibrant tender green shoots rising out of pot (tips snap off parabolically when pinched!)
    const stems = [
      { ox: -15, h: 48, dir: -1.1 },
      { ox: -5, h: 58, dir: -0.45 },
      { ox: 6, h: 56, dir: 0.5 },
      { ox: 16, h: 46, dir: 1.15 },
    ];
    for (let i = 0; i < stems.length; i++) {
      const st = stems[i];
      const cutT = clamp((pinchProgress - i * 0.14) * 2.1, 0, 1);
      const cutH = cutT > 0.02 ? st.h * 0.62 : st.h;

      // Remaining lower green stem + side leaves
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(st.ox, -42);
      ctx.quadraticCurveTo(st.ox + sway * 0.4, -42 - cutH * 0.5, st.ox + sway * 0.6, -42 - cutH);
      ctx.stroke();
      ctx.strokeStyle = "#55A646";
      ctx.lineWidth = 3.8;
      ctx.stroke();

      drawLeafPair(ctx, st.ox + sway * 0.3, -42 - cutH * 0.55, 11);

      // Tender top tip (attached if cutT == 0, else flying off parabolically!)
      let tx = st.ox + sway * 0.6;
      let ty = -42 - st.h;
      let rot = 0;
      let alpha = 1;
      if (cutT > 0) {
        tx += st.dir * 68 * cutT;
        ty += -54 * cutT + 145 * cutT * cutT;
        rot = st.dir * 5.2 * cutT;
        alpha = 1 - smoothstep(0.65, 1, cutT);
      }
      if (alpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(tx, ty);
        ctx.rotate(rot);
        ctx.fillStyle = "#8BC34A";
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.ellipse(-5, 0, 6, 9, -0.45, 0, Math.PI * 2);
        ctx.ellipse(5, 0, 6, 9, 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  } else if (stage === "apical") {
    // 1 single tall straight shoot demonstrating apical dominance + upward sap arrows!
    const h = 92;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 8.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -42);
    ctx.quadraticCurveTo(sway * 0.4, -42 - h * 0.5, sway, -42 - h);
    ctx.stroke();
    ctx.strokeStyle = "#55A646";
    ctx.lineWidth = 4.6;
    ctx.stroke();

    drawLeafPair(ctx, sway * 0.25, -66, 13);
    drawLeafPair(ctx, sway * 0.55, -95, 12);

    // Dominant crown tip
    ctx.fillStyle = "#9CCC65";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(sway, -42 - h - 5, 9, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (showSapUp) {
      for (let i = 0; i < 3; i++) {
        const u = (time * 1.4 + i * 0.33) % 1;
        const ay = lerp(-46, -42 - h, u);
        drawUpArrow(ctx, sway * u, ay, "#FFEA00");
      }
    }
  } else if (stage === "branching") {
    // Pinched main stem -> sap arrows split sideways -> 4 side shoots sprout out!
    const bp = EASE_POP_IN(clamp(branchProgress, 0, 1));
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 8.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -42);
    ctx.lineTo(0, -92);
    ctx.stroke();
    ctx.strokeStyle = "#55A646";
    ctx.lineWidth = 4.6;
    ctx.stroke();

    // 4 lush lateral shoots sprouting out from leaf nodes!
    const sideShoots = [
      [-1, -68, -42, -98],
      [1, -68, 42, -98],
      [-1, -86, -34, -124],
      [1, -86, 34, -124],
    ];
    for (const [side, sy0, dx, dy] of sideShoots) {
      const ex = dx * bp + sway * 0.5;
      const ey = lerp(sy0, dy, bp);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(0, sy0);
      ctx.quadraticCurveTo(ex * 0.5, sy0 - 6, ex, ey);
      ctx.stroke();
      ctx.strokeStyle = "#7CB342";
      ctx.lineWidth = 3.5;
      ctx.stroke();

      if (bp > 0.25) {
        ctx.fillStyle = "#9CCC65";
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.ellipse(ex, ey - 3, 9 * bp, 6.5 * bp, side * 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    if (showSapSide) {
      const pulse = (time * 1.35) % 1;
      for (const side of [-1, 1]) {
        const ax = side * lerp(6, 44, pulse);
        const ay = lerp(-86, -112, pulse);
        ctx.fillStyle = "#FFEA00";
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(ax, ay, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  } else if (stage === "dome_buds" || stage === "green_only" || stage === "golden_bloom") {
    // Iconic Giant Round Sa Đéc Cúc Mâm Xôi Cushion Dome!
    const isGolden = stage === "golden_bloom";
    const hasBuds = stage === "dome_buds";
    const domeR = isGolden ? 56 : 52;
    const domeY = -42 - domeR * 0.52;

    // Lush green base cushion
    ctx.fillStyle = isGolden ? "#388E3C" : "#43A047";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
    ctx.beginPath();
    ctx.ellipse(sway * 0.35, domeY, domeR * 1.12, domeR * 0.86, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Organic leafy texture bumps across the dome
    const rng = mulberry32(seed * 97 + (isGolden ? 500 : 100));
    const count = isGolden ? 34 : 24;
    for (let i = 0; i < count; i++) {
      const a = rng() * Math.PI * 2;
      const d = Math.sqrt(rng()) * 0.82;
      const px = sway * 0.35 + Math.cos(a) * domeR * 1.02 * d;
      const py = domeY + Math.sin(a) * domeR * 0.74 * d;

      if (isGolden) {
        // Dense radiant golden chrysanthemum blossoms packing the entire sphere!
        const br = 9.5 + rng() * 4.5;
        ctx.fillStyle = i % 3 === 0 ? "#FFD54F" : i % 3 === 1 ? "#FFCA28" : "#FFB300";
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(px, py, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#FF8F00";
        ctx.beginPath();
        ctx.arc(px, py, br * 0.32, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Lush layered green leaves
        const lr = 8.5 + rng() * 4.5;
        ctx.fillStyle = i % 2 === 0 ? "#66BB6A" : "#4CAF50";
        ctx.strokeStyle = "#2E7D32";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(px, py, lr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Tiny glowing green-gold buds popping evenly across the dome!
        if (hasBuds && i < 18) {
          const br = 3.8 + budGlow * 2.4;
          ctx.fillStyle = budGlow > 0.2 ? "#FFEE58" : "#C5E1A5";
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(px, py - 2, br, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    }
  } else if (stage === "floppy_stalk") {
    // Ông's comic unpinched skinny tall stalk with 3 lonely flowers bending in the wind!
    const bend = (0.14 + windBend * 0.75) * (1 + Math.sin(time * 9) * 0.12);
    const tipX = Math.sin(bend) * 142;
    const tipY = -42 - Math.cos(bend) * 142;

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 7.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -42);
    ctx.quadraticCurveTo(tipX * 0.3, -110, tipX, tipY);
    ctx.stroke();
    ctx.strokeStyle = "#66BB6A";
    ctx.lineWidth = 3.6;
    ctx.stroke();

    // Sparse tiny leaves along skinny stem
    drawLeafPair(ctx, tipX * 0.25, -82, 10);
    drawLeafPair(ctx, tipX * 0.55, -120, 9);

    // 3 lonely little yellow blossoms flopping at the very top!
    for (const [ox, oy] of [
      [-10, -8],
      [8, -12],
      [2, 5],
    ]) {
      ctx.fillStyle = "#FFCA28";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(tipX + ox, tipY + oy, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#F57C00";
      ctx.beginPath();
      ctx.arc(tipX + ox, tipY + oy, 3.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawLeafPair(ctx, x, y, r) {
  ctx.fillStyle = "#66BB6A";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(x - r * 0.8, y, r, r * 0.48, -0.35, 0, Math.PI * 2);
  ctx.ellipse(x + r * 0.8, y, r, r * 0.48, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawUpArrow(ctx, x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(-6, 2);
  ctx.lineTo(-2.5, 2);
  ctx.lineTo(-2.5, 9);
  ctx.lineTo(2.5, 9);
  ctx.lineTo(2.5, 2);
  ctx.lineTo(6, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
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
  ctx.quadraticCurveTo(22, -11, 36, -2);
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
  ctx.quadraticCurveTo(22, 11, 36, 2);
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
  ctx.lineTo(-21, -10);
  ctx.moveTo(-2, 3);
  ctx.lineTo(-21, 10);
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

export function drawTeacup(ctx, hx, hy, time) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.strokeStyle = "rgba(255, 250, 240, 0.72)";
  ctx.lineWidth = 2.0;
  ctx.lineCap = "round";
  const st = Math.sin(time * 4.5) * 3;
  ctx.beginPath();
  ctx.moveTo(-3, -12);
  ctx.quadraticCurveTo(-6 + st, -20, -2, -27);
  ctx.moveTo(4, -12);
  ctx.quadraticCurveTo(7 - st, -19, 3, -25);
  ctx.stroke();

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

export function drawCalendar29Tet(ctx, time, startT, endT) {
  if (time < startT || time > endT) return;
  const enterP = clamp((time - startT) / 0.24, 0, 1);
  const exitP = clamp((time - (endT - 0.16)) / 0.16, 0, 1);
  const sc = exitP > 0 ? 1 - EASE_POP_OUT(exitP) : EASE_POP_IN(enterP);
  if (sc <= 0.01) return;

  ctx.save();
  ctx.translate(122, 345);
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
  ctx.fillText("29", 0, 6);

  ctx.fillStyle = OUTLINE;
  ctx.font = "900 15px 'Arial Rounded MT Bold', Arial, sans-serif";
  ctx.fillText("GIÁP TẾT", 0, 38);

  ctx.restore();
}

export function drawWindGustLines(ctx, x, y, time, intensity = 1) {
  if (intensity <= 0.05) return;
  ctx.save();
  ctx.globalAlpha = 0.72 * intensity;
  ctx.strokeStyle = CREAM_WHITE;
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const u = (time * 1.9 + i * 0.33) % 1;
    const gx = x - 110 + u * 195;
    const gy = y - 105 + i * 32;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + 34, gy - 8, gx + 66, gy);
    ctx.stroke();
  }
  ctx.restore();
}
