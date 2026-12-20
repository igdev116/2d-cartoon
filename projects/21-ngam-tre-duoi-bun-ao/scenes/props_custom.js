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
  drawBrickSurface,
  drawWoodPlanks,
  drawOrganicGrassEdge,
  drawBackdropBananaAndFoliage,
  drawDetailedRock,
} from "../../../src/assets/textures.js";

export const GROVE_CX = 385;
export const POND_CX = 930;
export const RACK_CX = 1160;
export const HOUSE_CX = 1410;
export const COOP_CX = 1588;

const EARTH_SPECKS = (() => {
  const rng = mulberry32(2101);
  const list = [];
  for (let i = 0; i < 66; i++) {
    list.push({
      x: 40 + rng() * 1760,
      y: GROUND_Y + 34 + rng() * 340,
      rx: 7 + rng() * 14,
      ry: 4 + rng() * 7,
      rot: rng() * Math.PI,
      tone: rng() > 0.5 ? "rgba(44, 30, 18, 0.30)" : "rgba(176, 134, 92, 0.20)",
    });
  }
  return list;
})();

/**
 * Draw tall segmented Vietnamese village bamboo culm with arched feathery leaf tufts!
 */
export function drawBambooCulm(ctx, x, footY, { height = 340, lean = 0, radius = 9, color = "#5B9E44", nodeColor = "#3B6E2A", time = 0, seed = 1, fallAngle = 0 } = {}) {
  const sway = Math.sin(time * 1.9 + seed) * 7;
  ctx.save();
  ctx.translate(x, footY);
  if (fallAngle) ctx.rotate(fallAngle);

  const segs = 7;
  const segH = height / segs;
  let prevX = 0;
  let prevY = 0;

  for (let i = 1; i <= segs; i++) {
    const t = i / segs;
    const nx = lean * t * t + sway * t * t;
    const ny = -i * segH;
    const w = lerp(radius, radius * 0.58, t);

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = w * 2 + 4.4;
    ctx.lineCap = "butt";
    ctx.beginPath();
    ctx.moveTo(prevX, prevY);
    ctx.lineTo(nx, ny);
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.lineWidth = w * 2;
    ctx.beginPath();
    ctx.moveTo(prevX, prevY);
    ctx.lineTo(nx, ny);
    ctx.stroke();

    // Bamboo node ring
    ctx.strokeStyle = nodeColor;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(nx - w - 1, ny);
    ctx.lineTo(nx + w + 1, ny);
    ctx.stroke();

    // Feathery lanceolate bamboo leaf tufts on upper 4 nodes!
    if (i >= 4) {
      const dir = (i + seed) % 2 === 0 ? 1 : -1;
      for (let lf = 0; lf < 3; lf++) {
        const ang = (dir > 0 ? -0.4 : Math.PI + 0.4) + (lf - 1) * 0.32 + Math.sin(time * 2.4 + i + lf) * 0.05;
        const len = 34 + (i % 2) * 10;
        const ex = nx + Math.cos(ang) * len;
        const ey = ny + Math.sin(ang) * len + 10;
        ctx.fillStyle = lf === 1 ? "#6BB64E" : "#4E9438";
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(nx, ny);
        ctx.quadraticCurveTo((nx + ex) * 0.5, (ny + ey) * 0.5 - 7, ex, ey);
        ctx.quadraticCurveTo((nx + ex) * 0.5, (ny + ey) * 0.5 + 7, nx, ny);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    prevX = nx;
    prevY = ny;
  }
  ctx.restore();
}

/**
 * Rural Village Backdrop: Tall Bamboo Groves, Banana Trees (`drawBackdropBananaAndFoliage`),
 * Distant Rice Fields, Deep Cutaway Earth & Mud Pond Basin (`POND_CX = 930`)!
 */
export function drawVillageBambooBackdrop(ctx, theme, time) {
  ctx.save();

  // Warm sunlit distant rice field strip behind homestead (`GROUND_Y - 38 .. GROUND_Y`)
  ctx.fillStyle = "#8BB858";
  ctx.fillRect(-260, GROUND_Y - 32, 2320, 38);

  // Authentic rural Vietnamese flora (Bamboo Groves + Banana Trees — ZERO Christmas pines!)
  drawBackdropBananaAndFoliage(ctx, 185, GROUND_Y - 4, 1.02, 211, time);
  drawBackdropBananaAndFoliage(ctx, 645, GROUND_Y - 4, 0.96, 212, time);
  drawBackdropBananaAndFoliage(ctx, 1255, GROUND_Y - 4, 0.92, 213, time);
  drawBackdropBananaAndFoliage(ctx, 1735, GROUND_Y - 4, 1.05, 214, time);

  // Low rustic village bamboo fence linking zones cleanly along `GROUND_Y`
  ctx.strokeStyle = "#A47242";
  ctx.lineWidth = 3.2;
  for (let fx = 520; fx < 710; fx += 24) {
    ctx.beginPath();
    ctx.moveTo(fx, GROUND_Y);
    ctx.lineTo(fx, GROUND_Y - 42);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(516, GROUND_Y - 30);
  ctx.lineTo(710, GROUND_Y - 30);
  ctx.moveTo(516, GROUND_Y - 14);
  ctx.lineTo(710, GROUND_Y - 14);
  ctx.stroke();

  // Background Tall Bamboo Clump framing Zone A (`GROVE_CX = 385`) reaching high into upper sky!
  drawBambooCulm(ctx, GROVE_CX - 115, GROUND_Y + 2, { height: 390, lean: -28, radius: 9, color: "#4E8E3C", time, seed: 1 });
  drawBambooCulm(ctx, GROVE_CX - 82, GROUND_Y + 2, { height: 420, lean: -14, radius: 10, color: "#589D42", time, seed: 2 });
  drawBambooCulm(ctx, GROVE_CX - 48, GROUND_Y + 2, { height: 375, lean: 12, radius: 9, color: "#498738", time, seed: 3 });
  drawBambooCulm(ctx, GROVE_CX + 58, GROUND_Y + 2, { height: 410, lean: 24, radius: 10, color: "#53973E", time, seed: 4 });
  drawBambooCulm(ctx, GROVE_CX + 96, GROUND_Y + 2, { height: 365, lean: 36, radius: 8.5, color: "#4B8B3A", time, seed: 5 });

  // Deep Rural Earth Cutaway (`GROUND_Y = 860`, dark bottom earth band `y >= 1030` for sleek Bottom Hook `y = 1070`!)
  const soilGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 420);
  soilGrad.addColorStop(0, "#91704E");
  soilGrad.addColorStop(0.28, "#725337");
  soilGrad.addColorStop(0.65, "#4C3420");
  soilGrad.addColorStop(1, "#2D1D11");
  ctx.fillStyle = soilGrad;
  ctx.fillRect(-260, GROUND_Y, 2320, CANVAS_H + 600);

  ctx.fillStyle = "rgba(28, 18, 10, 0.28)";
  ctx.fillRect(-260, GROUND_Y + 172, 2320, 200);

  for (const p of EARTH_SPECKS) {
    // Skip soil specks inside the cutaway mud pond water cavity (`x: 750..1110, y < GROUND_Y + 148`)
    if (p.x > 748 && p.x < 1112 && p.y < GROUND_Y + 152) continue;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.tone;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Organic grass edge with crisp opening for the Mud Pond (`x: 750..1110`)!
  drawOrganicGrassEdge(ctx, -180, 1880, GROUND_Y, theme, 2121, [
    [POND_CX - 178, POND_CX + 178],
  ]);

  drawDetailedRock(ctx, POND_CX - 188, GROUND_Y - 2, 19, 11, 2141, { style: "mossy" });
  drawDetailedRock(ctx, POND_CX + 188, GROUND_Y - 2, 21, 12, 2142, { style: "river" });

  ctx.restore();
}

/**
 * ZONE A (`GROVE_CX = 385`): Hero Mature Winter Bamboo Culm that Ông actively chops (`fallProgress: 0..1`) + Winter Breeze Leaves!
 */
export function drawHeroChoppableBamboo(ctx, time, { chopImpact = 0, fallProgress = 0, showWinterLeaves = false } = {}) {
  ctx.save();
  const baseX = GROVE_CX - 8;
  // Remaining bamboo stump grounded cleanly on `GROUND_Y`
  ctx.fillStyle = "#5B9E44";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(baseX - 10, GROUND_Y - 26, 20, 28, 3);
  ctx.fill();
  ctx.stroke();

  // Falling mature bamboo culm tilting cleanly rightward as Ông finishes chopping!
  const shake = chopImpact > 0 ? Math.sin(time * 42) * 0.05 * chopImpact : 0;
  const fallAng = lerp(0, 1.38, fallProgress * fallProgress) + shake;
  drawBambooCulm(ctx, baseX, GROUND_Y - 24, {
    height: 365,
    lean: 16,
    radius: 10.5,
    color: "#60A646",
    nodeColor: "#3A6B29",
    time,
    seed: 9,
    fallAngle: fallAng,
  });

  // Cool late-winter drifting golden-green bamboo leaves
  if (showWinterLeaves) {
    for (let i = 0; i < 6; i++) {
      const lp = (time * 0.42 + i * 0.19) % 1;
      const lx = GROVE_CX - 140 + lp * 310 + Math.sin(time * 3 + i) * 14;
      const ly = GROUND_Y - 320 + lp * 280;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(time * 2.5 + i);
      ctx.fillStyle = i % 2 === 0 ? "#A5C95A" : "#E0C068";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}

/**
 * ZONE B (`POND_CX = 930`): Deep Cutaway Village Mud Pond (`ao bùn quê`)!
 * - Opaque murky pond water + thick dark silt mud bed at bottom (`y = GROUND_Y + 115..148`)
 * - Tied bamboo raft sinking smoothly (`sinkDepth: 0..1`) weighted down by heavy river stones (`stonesOnRaft: 0..3`)
 * - Animated anaerobic fermentation gas bubbles rising cleanly to surface (`bubblesActive: true`)!
 */
export function drawVillageMudPond(
  ctx,
  time,
  {
    showRaft = true,
    sinkDepth = 0.85, // 0 = floating on water surface, 1 = submerged deep onto dark silt mud bed!
    stonesCount = 3, // 0..3 mossy river rocks holding the bamboo raft down
    bubblesActive = false,
    raftXOffset = 0,
  } = {}
) {
  const cx = POND_CX;
  const leftX = cx - 176;
  const rightX = cx + 176;
  const waterTopY = GROUND_Y + 8;
  const mudTopY = GROUND_Y + 108;
  const pondBotY = GROUND_Y + 148;

  ctx.save();

  // 1. Pond Basin Cutaway Clip Shape
  const tracePond = () => {
    ctx.beginPath();
    ctx.moveTo(leftX, GROUND_Y);
    ctx.quadraticCurveTo(leftX + 18, pondBotY, cx - 120, pondBotY);
    ctx.lineTo(cx + 120, pondBotY);
    ctx.quadraticCurveTo(rightX - 18, pondBotY, rightX, GROUND_Y);
    ctx.closePath();
  };

  tracePond();
  ctx.fillStyle = "#5B422D";
  ctx.fill();

  ctx.save();
  tracePond();
  ctx.clip();

  // Opaque Murky Pond Water Gradient (`waterTopY .. mudTopY`)
  const waterGrad = ctx.createLinearGradient(0, waterTopY, 0, pondBotY);
  waterGrad.addColorStop(0, "#5C8F82");
  waterGrad.addColorStop(0.58, "#3F6B60");
  waterGrad.addColorStop(1, "#2A4740");
  ctx.fillStyle = waterGrad;
  ctx.fillRect(leftX - 10, waterTopY, 372, pondBotY - waterTopY + 10);

  // Thick Dark Organic Silt Mud Layer at Pond Bottom (`mudTopY .. pondBotY`)
  const mudGrad = ctx.createLinearGradient(0, mudTopY, 0, pondBotY);
  mudGrad.addColorStop(0, "#46362B");
  mudGrad.addColorStop(1, "#2B2018");
  ctx.fillStyle = mudGrad;
  ctx.beginPath();
  ctx.moveTo(leftX - 10, mudTopY + 6);
  ctx.quadraticCurveTo(cx - 60, mudTopY - 6, cx, mudTopY + 4);
  ctx.quadraticCurveTo(cx + 70, mudTopY + 10, rightX + 10, mudTopY);
  ctx.lineTo(rightX + 10, pondBotY + 10);
  ctx.lineTo(leftX - 10, pondBotY + 10);
  ctx.closePath();
  ctx.fill();

  // 2. Tied Bamboo Bundle Raft (`bó tre ngâm`) sinking cleanly down onto the mud bed!
  if (showRaft) {
    const ry = lerp(waterTopY + 8, mudTopY + 4, clamp(sinkDepth, 0, 1)) + (sinkDepth < 0.2 ? Math.sin(time * 3.5) * 3 : 0);
    const rx = cx + raftXOffset;
    // Stacked horizontal bamboo culms tied tightly with bamboo ropes
    const stalkCol = sinkDepth > 0.6 && bubblesActive ? "#7D7A48" : "#5B9E44";
    for (const [oy, h] of [[-12, 10], [-2, 11], [9, 10]]) {
      ctx.fillStyle = stalkCol;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.roundRect(rx - 96, ry + oy, 192, h, 4);
      ctx.fill();
      ctx.stroke();
      // Bamboo node joints
      ctx.strokeStyle = "#3A5A28";
      ctx.lineWidth = 1.6;
      for (const nx of [-52, 0, 52]) {
        ctx.beginPath();
        ctx.moveTo(rx + nx, ry + oy);
        ctx.lineTo(rx + nx, ry + oy + h);
        ctx.stroke();
      }
    }
    // Tight brown lashing ropes tying bundle
    ctx.strokeStyle = "#A47242";
    ctx.lineWidth = 4.2;
    for (const bx of [-68, 68]) {
      ctx.beginPath();
      ctx.moveTo(rx + bx, ry - 14);
      ctx.lineTo(rx + bx, ry + 21);
      ctx.stroke();
    }

    // Heavy Mossy River Stones weighting the bamboo raft down into the mud!
    const rockOffsets = [[-54, -18, 2101], [0, -21, 2102], [54, -18, 2103]];
    for (let i = 0; i < Math.min(3, stonesCount); i++) {
      const [ox, oy, sd] = rockOffsets[i];
      drawDetailedRock(ctx, rx + ox, ry + oy, 20, 13, sd, { style: "river", wet: true });
    }
  }

  // 3. Continuous Rising Anaerobic Fermentation Gas Bubbles (`sủi bọt rút đường`)!
  if (bubblesActive) {
    for (let b = 0; b < 14; b++) {
      const bp = (time * 0.72 + b * 0.13) % 1;
      const bx = cx - 96 + ((b * 37) % 192) + Math.sin(time * 4 + b) * 7;
      const by = lerp(mudTopY, waterTopY + 4, bp);
      const br = 3.2 + (b % 3) * 1.8;
      ctx.fillStyle = "rgba(224, 247, 250, 0.78)";
      ctx.strokeStyle = "rgba(38, 50, 56, 0.55)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Shimmering pond water surface highlight & surface bubble rings!
  ctx.strokeStyle = "#B2DFDB";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(leftX + 4, waterTopY);
  ctx.quadraticCurveTo(cx, waterTopY + Math.sin(time * 3) * 3, rightX - 4, waterTopY);
  ctx.stroke();

  if (bubblesActive) {
    for (let r = 0; r < 4; r++) {
      const rp = (time * 1.2 + r * 0.25) % 1;
      const rx = cx - 72 + r * 48;
      ctx.strokeStyle = `rgba(224, 247, 250, ${(0.85 * (1 - rp)).toFixed(3)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(rx, waterTopY + 2, 4 + rp * 18, 1.5 + rp * 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.restore(); // End Pond Clip

  // Clean crisp earth bank contour stroke after clip
  tracePond();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.8;
  ctx.stroke();

  ctx.restore();
}

/**
 * ZONE B-C (`RACK_CX = 1160`): Grounded Shaded Bamboo Drying Rack (`giàn phơi râm`)!
 * Stalks visibly transform from muddy dark-olive (`goldProgress = 0`) to gleaming golden-amber hardened bamboo (`goldProgress = 1`)!
 */
export function drawShadedDryingRack(ctx, time, { showStalks = true, goldProgress = 0.0, sparkle = false } = {}) {
  const cx = RACK_CX;
  ctx.save();

  // Grounded timber posts standing firmly on `GROUND_Y` (ZERO floating!)
  drawWoodPlanks(ctx, cx - 74, GROUND_Y - 146, 10, 148, { color: "#8D5B30", vertical: true, count: 1, grain: false });
  drawWoodPlanks(ctx, cx + 64, GROUND_Y - 146, 10, 148, { color: "#8D5B30", vertical: true, count: 1, grain: false });

  // Palm-thatch shade awning roof overhead (`phơi râm tránh nắng gắt nứt tre!`)
  ctx.fillStyle = "#CFA44C";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(cx - 96, GROUND_Y - 134);
  ctx.lineTo(cx - 64, GROUND_Y - 182);
  ctx.lineTo(cx + 64, GROUND_Y - 182);
  ctx.lineTo(cx + 96, GROUND_Y - 134);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Horizontal rack crossbars holding drying bamboo poles cleanly above ground
  drawWoodPlanks(ctx, cx - 76, GROUND_Y - 66, 152, 9, { color: "#A47242", vertical: false, count: 1, grain: false });
  drawWoodPlanks(ctx, cx - 76, GROUND_Y - 40, 152, 9, { color: "#A47242", vertical: false, count: 1, grain: false });

  if (showStalks) {
    // Smooth color shift from muddy dark olive -> gleaming golden-amber hardened bamboo!
    const r = Math.round(lerp(106, 224, goldProgress));
    const g = Math.round(lerp(104, 174, goldProgress));
    const b = Math.round(lerp(66, 56, goldProgress));
    const stalkColor = `rgb(${r},${g},${b})`;

    for (const oy of [-76, -64, -50, -38]) {
      ctx.fillStyle = stalkColor;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.roundRect(cx - 84, GROUND_Y + oy, 168, 10, 4);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = goldProgress > 0.5 ? "#9E6D18" : "#4A482B";
      ctx.lineWidth = 1.6;
      for (const nx of [-42, 0, 42]) {
        ctx.beginPath();
        ctx.moveTo(cx + nx, GROUND_Y + oy);
        ctx.lineTo(cx + nx, GROUND_Y + oy + 10);
        ctx.stroke();
      }
    }

    // Gleaming metallic hardness sparkles once dried golden-amber!
    if (sparkle && goldProgress > 0.65) {
      for (const [gx, gy, ph] of [[cx - 46, GROUND_Y - 76, 0], [cx + 28, GROUND_Y - 50, 1.7], [cx + 56, GROUND_Y - 74, 3.1]]) {
        const sc = 0.55 + 0.55 * Math.sin(time * 7 + ph);
        ctx.save();
        ctx.translate(gx, gy);
        ctx.scale(sc, sc);
        ctx.fillStyle = "#FFF59D";
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(2.8, -2.8);
        ctx.lineTo(10, 0);
        ctx.lineTo(2.8, 2.8);
        ctx.lineTo(0, 10);
        ctx.lineTo(-2.8, 2.8);
        ctx.lineTo(-10, 0);
        ctx.lineTo(-2.8, -2.8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  ctx.restore();
}

/**
 * ZONE C (`HOUSE_CX = 1410` & `COOP_CX = 1588`):
 * 1. Grounded 100-Year Golden Bamboo-Frame Rural House (solid brick plinth touching `GROUND_Y`!)
 * 2. Grounded Wooden Chicken Coop (`chòi gà`) supporting Raw Green Pole placement, Sawdust Chewing, & Full Roof Collapse (`collapseP: 0..1`)!
 */
export function drawBambooHouseAndChickenCoop(
  ctx,
  time,
  {
    houseGlint = true,
    hasRawGreenPole = false,
    termitesChewing = false,
    collapseP = 0, // 0 = intact coop roof, 1 = 100% collapsed broken green bamboo rubble!
    chickensFleeing = 0, // 0 = peaceful pecking, >0 = scattering away squawking!
  } = {}
) {
  ctx.save();

  // --- 1. STURDY 100-YEAR GOLDEN BAMBOO-FRAME RURAL HOUSE (`HOUSE_CX = 1410`) ---
  const hx = HOUSE_CX;
  // Solid brick foundation plinth planted squarely on `GROUND_Y` (ZERO floating!)
  drawBrickSurface(ctx, hx - 110, GROUND_Y - 24, 220, 26, {
    baseColor: "#9E4B32",
    altColor: "#7F3924",
    brickW: 20,
    brickH: 10,
  });
  // Warm cream plaster house wall grounded cleanly on brick plinth (`GROUND_Y - 176` -> `GROUND_Y - 22`)
  ctx.fillStyle = "#F4E7CC";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.fillRect(hx - 102, GROUND_Y - 176, 204, 154);
  ctx.strokeRect(hx - 102, GROUND_Y - 176, 204, 154);
  // Warm wooden entrance door & shuttered window
  drawWoodPlanks(ctx, hx - 26, GROUND_Y - 116, 52, 92, { color: "#8D5B30", altColor: "#7A4D27", vertical: true, count: 4, grain: true });
  ctx.fillStyle = "#81D4FA";
  ctx.fillRect(hx + 44, GROUND_Y - 128, 38, 38);
  ctx.strokeRect(hx + 44, GROUND_Y - 128, 38, 38);

  // Gleaming Exposed Golden-Amber Soaked Bamboo Pillars & Roof Rafters (`kèo cột tre ngâm vàng óng!`)
  for (const px of [hx - 96, hx - 42, hx + 42, hx + 96]) {
    ctx.fillStyle = "#E0AE38";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.fillRect(px - 6, GROUND_Y - 178, 12, 156);
    ctx.strokeRect(px - 6, GROUND_Y - 178, 12, 156);
    // Bamboo nodes along pillars
    ctx.strokeStyle = "#9E6D18";
    ctx.lineWidth = 1.6;
    for (let ny = GROUND_Y - 150; ny < GROUND_Y - 35; ny += 34) {
      ctx.beginPath();
      ctx.moveTo(px - 6, ny);
      ctx.lineTo(px + 6, ny);
      ctx.stroke();
    }
  }
  // Golden horizontal eave beam right beneath terracotta roof!
  ctx.fillStyle = "#E8B944";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.fillRect(hx - 112, GROUND_Y - 184, 224, 12);
  ctx.strokeRect(hx - 112, GROUND_Y - 184, 224, 12);

  // Traditional red terracotta tiled roof resting squarely atop the golden bamboo beam!
  drawTiledRoof(ctx, hx - 122, GROUND_Y - 262, 244, 82, {
    color: "#C45430",
    shadeColor: "#923B20",
    rows: 4,
    slope: 24,
    ridge: true,
  });

  if (houseGlint) {
    for (const [gx, gy, ph] of [[hx - 96, GROUND_Y - 135, 0], [hx + 96, GROUND_Y - 165, 1.5], [hx, GROUND_Y - 180, 2.8]]) {
      const sc = 0.55 + 0.5 * Math.sin(time * 5.5 + ph);
      ctx.save();
      ctx.translate(gx, gy);
      ctx.scale(sc, sc);
      ctx.fillStyle = "#FFF59D";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(2.5, -2.5);
      ctx.lineTo(10, 0);
      ctx.lineTo(2.5, 2.5);
      ctx.lineTo(0, 10);
      ctx.lineTo(-2.5, 2.5);
      ctx.lineTo(-10, 0);
      ctx.lineTo(-2.5, -2.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // --- 2. WOODEN CHICKEN COOP (`chòi gà`, `COOP_CX = 1588`) — INTACT -> COLLAPSED RUBBLE! ---
  const cx = COOP_CX;
  if (collapseP < 0.92) {
    const dropY = collapseP * 96;
    const tilt = collapseP * 0.28;
    // Coop side wooden posts leaning outward as roof collapses!
    ctx.save();
    ctx.translate(cx - 58, GROUND_Y);
    ctx.rotate(-collapseP * 0.35);
    drawWoodPlanks(ctx, -5, -124, 10, 126, { color: "#8D5B30", vertical: true, count: 1, grain: false });
    ctx.restore();
    ctx.save();
    ctx.translate(cx + 58, GROUND_Y);
    ctx.rotate(collapseP * 0.35);
    drawWoodPlanks(ctx, -5, -124, 10, 126, { color: "#8D5B30", vertical: true, count: 1, grain: false });
    ctx.restore();

    // Low coop bamboo-slat fence
    ctx.strokeStyle = "#A47242";
    ctx.lineWidth = 2.6;
    for (let sx = cx - 50; sx <= cx + 50; sx += 16) {
      ctx.beginPath();
      ctx.moveTo(sx, GROUND_Y);
      ctx.lineTo(sx, GROUND_Y - 46 * (1 - collapseP * 0.6));
      ctx.stroke();
    }

    // Coop Palm-Thatch Roof + Raw Bright-Green UN-SOAKED Bamboo Rafter crashing downward!
    ctx.save();
    ctx.translate(cx, GROUND_Y - 122 + dropY);
    ctx.rotate(tilt);
    if (hasRawGreenPole) {
      // Bright green fresh UN-SOAKED bamboo rafter (`tre tươi`) — visibly cracked & chewed!
      ctx.fillStyle = "#5CC142";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-72, -6, 144, 13, 4);
      ctx.fill();
      ctx.stroke();
      if (termitesChewing || collapseP > 0.05) {
        // Dark termite chew holes & zigzag crack right in middle!
        ctx.fillStyle = "#2C221E";
        for (const hx2 of [-34, -8, 12, 36]) {
          ctx.beginPath();
          ctx.arc(hx2, 0, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = "#2C221E";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-4, -8);
        ctx.lineTo(6, 0);
        ctx.lineTo(-2, 8);
        ctx.stroke();
      }
    }
    // Coop thatch roof
    ctx.fillStyle = "#D4A84E";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-78, -4);
    ctx.lineTo(-50, -44);
    ctx.lineTo(50, -44);
    ctx.lineTo(78, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Active BIG cartoon termites chewing & fine tan sawdust raining straight onto the 2 confused chickens (`46.4–49.4s`)!
    if (termitesChewing && collapseP < 0.25) {
      for (let i = 0; i < 5; i++) {
        const tx = cx - 48 + i * 24 + Math.sin(time * 18 + i) * 3;
        const ty = GROUND_Y - 122 + Math.cos(time * 20 + i) * 3;
        const dirT = i % 2 === 0 ? 1 : -1;
        ctx.save();
        ctx.translate(tx, ty);
        ctx.scale(dirT, 1);
        // Distinct cartoon termite silhouette clearly readable on mobile (`1.55x` close-up!)
        ctx.fillStyle = "#8D4E2A";
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(-6, 1, 8, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#B86B3B";
        ctx.beginPath();
        ctx.arc(5, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Tiny white biting jaws
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(8, 2, 3.5, 4);
        ctx.fillStyle = OUTLINE;
        ctx.beginPath();
        ctx.arc(6.5, -1.5, 1.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Visible golden sawdust particles raining down onto the 2 chickens below!
      ctx.fillStyle = "#F5D78A";
      ctx.strokeStyle = "#A47242";
      ctx.lineWidth = 0.8;
      for (let s = 0; s < 14; s++) {
        const sp = (time * 1.85 + s * 0.11) % 1;
        const sx = cx - 44 + ((s * 17) % 88) + Math.sin(time * 6 + s) * 3;
        const sy = lerp(GROUND_Y - 114, GROUND_Y - 10, sp);
        ctx.beginPath();
        ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  } else {
    // STRICT STATE CONTINUITY (`collapseP >= 0.92`): KEEP TILTED CRACKED GOLDEN THATCH ROOF SLAB ATOP BROKEN GREEN BAMBOO RUBBLE!
    // Broken jagged green bamboo splinters poking out underneath
    const splinters = [
      [-68, -6, -0.35, 62],
      [-14, -14, 0.25, 68],
      [24, -10, -0.38, 58],
      [-36, -20, 0.48, 52],
    ];
    for (const [ox, oy, ang, len] of splinters) {
      ctx.save();
      ctx.translate(cx + ox, GROUND_Y + oy);
      ctx.rotate(ang);
      ctx.fillStyle = "#5CC142";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.0;
      ctx.fillRect(0, -5, len, 10);
      ctx.strokeRect(0, -5, len, 10);
      ctx.restore();
    }
    // Tilted cracked golden-thatch roof panel resting crookedly right atop the collapsed rubble (NEVER vanishes!)
    ctx.save();
    ctx.translate(cx + 8, GROUND_Y - 22);
    ctx.rotate(0.24);
    ctx.fillStyle = "#D4A84E";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-76, 16);
    ctx.lineTo(-48, -22);
    ctx.lineTo(48, -22);
    ctx.lineTo(76, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Jagged fracture crack right across fallen thatch panel
    ctx.strokeStyle = "#8D5B30";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-4, -22);
    ctx.lineTo(6, -4);
    ctx.lineTo(-6, 14);
    ctx.stroke();
    ctx.restore();
  }

  // Dust cloud puff right during roof collapse impact (`0.25 < collapseP < 0.98`)
  if (collapseP > 0.25 && collapseP < 0.98) {
    const dp = (collapseP - 0.25) / 0.73;
    ctx.save();
    ctx.globalAlpha = (1 - dp) * 0.85;
    ctx.fillStyle = "#EFE4CE";
    for (const [ox, oy, r] of [[-58, -14, 24], [0, -28, 32], [58, -14, 26]]) {
      ctx.beginPath();
      ctx.arc(cx + ox * (1 + dp * 0.4), GROUND_Y + oy - dp * 24, r * (0.8 + dp * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Two cute village chickens (`gà mái`) — looking UP puzzled when sawdust falls, then BOTH dashing cleanly RIGHT away from Ông's legs!
  for (let c = 0; c < 2; c++) {
    const fleeX = chickensFleeing > 0 ? (115 + c * 65) * chickensFleeing : 0;
    const chX = cx - 18 + c * 38 + fleeX;
    const hop = chickensFleeing > 0 ? Math.abs(Math.sin(time * 24 + c)) * 16 : 0;
    const dir = chickensFleeing > 0 ? 1 : (c === 0 ? 1 : -1);
    drawCuteChicken(ctx, chX, GROUND_Y - 2 - hop, dir, time + c, chickensFleeing > 0, termitesChewing && collapseP < 0.1);
  }

  ctx.restore();
}

function drawCuteChicken(ctx, x, footY, dir, time, panicked, lookUp = false) {
  ctx.save();
  ctx.translate(x, footY);
  ctx.scale(dir, 1);
  // Legs
  ctx.strokeStyle = "#E68A00";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-3, -10);
  ctx.lineTo(-4, 0);
  ctx.moveTo(4, -10);
  ctx.lineTo(5, 0);
  ctx.stroke();
  // Plump body
  ctx.fillStyle = "#FFF3D6";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.ellipse(0, -16, 13, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Flapping wing when panicked
  if (panicked) {
    ctx.fillStyle = "#FFE0A3";
    ctx.beginPath();
    ctx.ellipse(-2, -22 + Math.sin(time * 32) * 5, 8, 5, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Head tilted up puzzled when sawdust falls!
  ctx.save();
  ctx.translate(10, -24);
  if (lookUp) ctx.rotate(-0.42 + Math.sin(time * 8) * 0.08);
  ctx.fillStyle = "#FFF3D6";
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#E53935";
  ctx.beginPath();
  ctx.arc(0, -8, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FFB300";
  ctx.beginPath();
  ctx.moveTo(6, -1);
  ctx.lineTo(12, 1);
  ctx.lineTo(6, 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(2, -1, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

/**
 * Mandatory Script Cast: Two Village Neighbors (`2 bác hàng xóm đội nón lá`) truly BELLY-LAUGHING (`ôm bụng cười ngặt nghẽo`)!
 * - Torso bouncing rhythmically (`sin(t * 14)`), head leaning back laughing, 1 hand clutching belly + 1 hand pointing!
 */
export function drawVillageNeighbor(ctx, x, footY, time, { shirt = "#43A047", facing = 1, phase = 0 } = {}) {
  const laughBounce = Math.abs(Math.sin(time * 14 + phase)) * 5.5;
  const leanBack = -0.09 - Math.sin(time * 14 + phase) * 0.05;
  ctx.save();
  ctx.translate(x, footY);
  ctx.scale(facing, 1);

  // Legs planted firmly on ground
  ctx.fillStyle = "#37474F";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.fillRect(-12, -44, 10, 44);
  ctx.strokeRect(-12, -44, 10, 44);
  ctx.fillRect(2, -44, 10, 44);
  ctx.strokeRect(2, -44, 10, 44);

  // Animated upper body bouncing & leaning back in hearty belly-laugh!
  ctx.save();
  ctx.translate(0, -44 - laughBounce);
  ctx.rotate(leanBack);

  ctx.fillStyle = shirt;
  ctx.beginPath();
  ctx.roundRect(-18, -52, 36, 54, 10);
  ctx.fill();
  ctx.stroke();

  // Back arm pointing laughingly toward crouched Ông!
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 9.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(14, -40);
  ctx.lineTo(36, -28 + laughBounce * 0.5);
  ctx.stroke();
  ctx.strokeStyle = shirt;
  ctx.lineWidth = 5.2;
  ctx.stroke();
  ctx.fillStyle = "#F5D0B5";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(36, -28 + laughBounce * 0.5, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Front arm bent across stomach CLUTCHING BELLY (`ôm bụng cười`)!
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 9.5;
  ctx.beginPath();
  ctx.moveTo(-14, -40);
  ctx.quadraticCurveTo(-22, -16, 4, -14);
  ctx.stroke();
  ctx.strokeStyle = shirt;
  ctx.lineWidth = 5.2;
  ctx.stroke();
  ctx.fillStyle = "#F5D0B5";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(5, -14, 5.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Laughing head tilted back with curved `^ ^` eyes & wide laughing mouth + Conical Palm Hat (`nón lá`)
  ctx.fillStyle = "#F5D0B5";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, -72, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(-6, -74, 4.2, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(6, -74, 4.2, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.fillStyle = "#C62828";
  ctx.beginPath();
  ctx.arc(1, -65, 6.8, 0, Math.PI);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#E6C778";
  ctx.beginPath();
  ctx.moveTo(-30, -82);
  ctx.lineTo(0, -108);
  ctx.lineTo(30, -82);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}
