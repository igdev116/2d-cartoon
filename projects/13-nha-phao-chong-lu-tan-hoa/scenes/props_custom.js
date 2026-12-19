import {
  OUTLINE,
  STROKE_W,
  CREAM_WHITE,
  GROUND_Y,
  CANVAS_H,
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
  drawWoodPlanks,
  drawOrganicGrassEdge,
} from "../../../src/assets/textures.js";
import { drawWaterSplash } from "../../../src/assets/effects.js";

export const CLIFF_SHELTER_X = 258;
export const CLIFF_LEDGE_Y = 636;
export const BRICK_HOUSE_X = 560;
export const POLE_X = 708;
export const FLOAT_X = 930;
export const PIG_HOUSE_X = 1195;
export const CAVE_X = 1388;

const PEBBLES = (() => {
  const rng = mulberry32(1301);
  const list = [];
  for (let i = 0; i < 62; i++) {
    list.push({
      x: 120 + rng() * 1480,
      y: GROUND_Y + 34 + rng() * 380,
      rx: 7 + rng() * 15,
      ry: 4 + rng() * 8.5,
      rot: rng() * Math.PI,
      tone: rng() > 0.5 ? "rgba(74, 46, 26, 0.34)" : "rgba(182, 148, 112, 0.32)",
    });
  }
  return list;
})();

// Deterministic varied village of 600+ floating houses (different sizes, roof colors, bob phases!)
const DISTANT_HOUSES = (() => {
  const rng = mulberry32(60013);
  const roofColors = ["#8E9DA8", "#5C8FA3", "#A46B5C", "#78909C", "#6E8E7E"];
  const wallColors = ["#D4A36A", "#C8955C", "#DDB17B", "#BD8A54"];
  const list = [];
  const xs = [465, 575, 675, 760, 860, 1025, 1110, 1285, 1375, 1475, 635, 1075, 1335];
  for (let i = 0; i < xs.length; i++) {
    const isNear = i >= 10;
    list.push({
      x: xs[i] + (rng() - 0.5) * 28,
      depthY: isNear ? 68 + rng() * 24 : 18 + rng() * 38,
      sc: isNear ? 0.54 + rng() * 0.08 : 0.36 + rng() * 0.11,
      roof: roofColors[Math.floor(rng() * roofColors.length)],
      wall: wallColors[Math.floor(rng() * wallColors.length)],
      phase: rng() * Math.PI * 2,
      bobAmp: 2.2 + rng() * 2.2,
    });
  }
  return list;
})();

/**
 * Narrow Dark Limestone Drainage Cave ("HANG THOÁT NƯỚC") with cascading rocky cliff streams
 * swirling and backing up into a flooded pool at the bottleneck!
 */
export function drawDrainageCave(ctx, time, { runoffIntensity = 0 } = {}) {
  ctx.save();
  ctx.translate(CAVE_X, GROUND_Y);

  // Rugged faceted limestone cliff base housing the narrow cave mouth
  ctx.fillStyle = "#6C7A6F";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(-88, 6);
  ctx.lineTo(-76, -68);
  ctx.lineTo(-42, -118);
  ctx.lineTo(12, -134);
  ctx.lineTo(66, -98);
  ctx.lineTo(94, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sunlit/shaded limestone rock facets (no heavy ink)
  ctx.fillStyle = "#859487";
  ctx.beginPath();
  ctx.moveTo(-76, -68);
  ctx.lineTo(-42, -118);
  ctx.lineTo(12, -134);
  ctx.lineTo(-10, -56);
  ctx.closePath();
  ctx.fill();

  // Clinging green shrubs on limestone ledges
  ctx.fillStyle = "#488E56";
  ctx.beginPath();
  ctx.arc(-52, -98, 16, 0, Math.PI * 2);
  ctx.arc(-34, -106, 13, 0, Math.PI * 2);
  ctx.arc(46, -88, 15, 0, Math.PI * 2);
  ctx.fill();

  // Tiny dark cave opening (dramatic bottleneck!)
  ctx.fillStyle = "#19201E";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(-26, 4);
  ctx.quadraticCurveTo(-22, -46, 0, -50);
  ctx.quadraticCurveTo(22, -46, 26, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cascading turbulent flood streams pouring off both rock walls & swirling/backing up at cave!
  if (runoffIntensity > 0.04) {
    const ri = clamp(runoffIntensity, 0, 1);
    ctx.save();
    ctx.globalAlpha = ri;

    // Left & right mountain waterfall runoff cascades pouring toward cave
    for (const side of [-1, 1]) {
      ctx.strokeStyle = "rgba(110, 178, 188, 0.85)";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(side * 155, -210);
      ctx.bezierCurveTo(side * 102, -125, side * 66, -75, side * 26, -16);
      ctx.stroke();

      ctx.strokeStyle = "rgba(232, 248, 252, 0.75)";
      ctx.lineWidth = 3.2;
      ctx.setLineDash([14, 12]);
      ctx.lineDashOffset = -time * 135;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Backed-up rising muddy pool swirling right outside the narrow cave mouth!
    const poolH = 12 + ri * 26;
    ctx.fillStyle = "rgba(104, 136, 118, 0.84)";
    ctx.beginPath();
    ctx.moveTo(-260, 4);
    ctx.lineTo(-260, -poolH * 0.55);
    ctx.quadraticCurveTo(-90, -poolH - Math.sin(time * 5) * 4, 24, -poolH * 0.72);
    ctx.lineTo(24, 4);
    ctx.closePath();
    ctx.fill();

    // Swirling white vortex rings right at the bottleneck opening!
    ctx.strokeStyle = "rgba(242, 250, 248, 0.86)";
    ctx.lineWidth = 2.6;
    for (let v = 0; v < 3; v++) {
      const a0 = time * 5.2 + v * 2.1;
      ctx.beginPath();
      ctx.ellipse(-10, -poolH * 0.45, 22 - v * 5, 7 - v * 1.5, 0, a0, a0 + 2.4);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Rugged Craggy Left Mountainside Slope & Blue Rain Tarp Shelter (NO flat concrete trapezoid!)
 */
export function drawLeftMountainShelter(ctx, time, { showTarp = true } = {}) {
  ctx.save();

  // Main jagged rocky limestone slope rising organically to CLIFF_LEDGE_Y = 636
  ctx.fillStyle = "#7D7364";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(-90, GROUND_Y + 26);
  ctx.lineTo(-90, 310);
  ctx.lineTo(35, 420);
  ctx.lineTo(95, 530);
  ctx.lineTo(148, CLIFF_LEDGE_Y);
  ctx.lineTo(354, CLIFF_LEDGE_Y);
  // Jagged craggy boulder steps descending toward valley floor
  ctx.lineTo(378, CLIFF_LEDGE_Y + 42);
  ctx.lineTo(395, CLIFF_LEDGE_Y + 86);
  ctx.lineTo(426, CLIFF_LEDGE_Y + 132);
  ctx.lineTo(442, CLIFF_LEDGE_Y + 178);
  ctx.lineTo(466, GROUND_Y + 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Layered sunlit rock shelves & diagonal geological fissures (breaks up flat surface!)
  ctx.fillStyle = "#978B79";
  ctx.beginPath();
  ctx.moveTo(148, CLIFF_LEDGE_Y + 14);
  ctx.lineTo(354, CLIFF_LEDGE_Y + 14);
  ctx.lineTo(374, CLIFF_LEDGE_Y + 58);
  ctx.lineTo(295, CLIFF_LEDGE_Y + 88);
  ctx.lineTo(190, CLIFF_LEDGE_Y + 65);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#62594C";
  ctx.beginPath();
  ctx.moveTo(354, CLIFF_LEDGE_Y + 14);
  ctx.lineTo(395, CLIFF_LEDGE_Y + 86);
  ctx.lineTo(442, CLIFF_LEDGE_Y + 178);
  ctx.lineTo(466, GROUND_Y + 6);
  ctx.lineTo(345, GROUND_Y + 6);
  ctx.lineTo(322, CLIFF_LEDGE_Y + 110);
  ctx.closePath();
  ctx.fill();

  // Crisp rocky crack lines
  ctx.strokeStyle = "rgba(44, 34, 30, 0.36)";
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(175, CLIFF_LEDGE_Y + 72);
  ctx.lineTo(235, CLIFF_LEDGE_Y + 110);
  ctx.lineTo(212, CLIFF_LEDGE_Y + 165);
  ctx.moveTo(302, CLIFF_LEDGE_Y + 95);
  ctx.lineTo(358, CLIFF_LEDGE_Y + 138);
  ctx.lineTo(340, CLIFF_LEDGE_Y + 195);
  ctx.stroke();

  // Clinging mossy boulders & hillside shrubs along the rocky face
  for (const [bx, by, r] of [
    [364, CLIFF_LEDGE_Y + 34, 15],
    [398, CLIFF_LEDGE_Y + 96, 17],
    [432, CLIFF_LEDGE_Y + 158, 16],
    [225, CLIFF_LEDGE_Y + 135, 14],
  ]) {
    ctx.fillStyle = "#4B8F4E";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(bx, by, r, Math.PI, Math.PI * 2);
    ctx.arc(bx + r * 0.7, by + 2, r * 0.72, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Lush organic grass cap on the mountain ledge terrace
  ctx.fillStyle = "#6BBF4A";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(142, CLIFF_LEDGE_Y);
  ctx.lineTo(358, CLIFF_LEDGE_Y);
  ctx.lineTo(366, CLIFF_LEDGE_Y + 16);
  for (let gx = 344; gx >= 146; gx -= 22) {
    ctx.lineTo(gx, CLIFF_LEDGE_Y + (gx % 44 === 0 ? 22 : 14));
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  drawPalmTree(ctx, 165, CLIFF_LEDGE_Y + 2, time, 0.78);
  drawPalmTree(ctx, 344, CLIFF_LEDGE_Y + 2, time + 1.2, 0.72);

  // Blue rain tarp shelter
  if (showTarp) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(188, CLIFF_LEDGE_Y);
    ctx.lineTo(188, CLIFF_LEDGE_Y - 122);
    ctx.moveTo(324, CLIFF_LEDGE_Y);
    ctx.lineTo(324, CLIFF_LEDGE_Y - 116);
    ctx.stroke();

    const flap = Math.sin(time * 7) * 3.5;
    ctx.fillStyle = "#3B8CC4";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
    ctx.beginPath();
    ctx.moveTo(176, CLIFF_LEDGE_Y - 116 + flap);
    ctx.lineTo(256, CLIFF_LEDGE_Y - 154);
    ctx.lineTo(336, CLIFF_LEDGE_Y - 112 - flap);
    ctx.lineTo(256, CLIFF_LEDGE_Y - 134);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export function drawPalmTree(ctx, x, footY, time, scale = 1) {
  ctx.save();
  ctx.translate(x, footY);
  ctx.scale(scale, scale);
  const sway = Math.sin(time * 2.1 + x * 0.02) * 5;

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(sway * 0.4, -75, sway, -152);
  ctx.stroke();
  ctx.strokeStyle = "#8C6342";
  ctx.lineWidth = 9;
  ctx.stroke();

  const fronds = [-2.5, -1.9, -1.2, -0.5, 0.2, 0.8];
  for (let i = 0; i < fronds.length; i++) {
    const a = fronds[i] + Math.sin(time * 2.5 + i) * 0.06;
    ctx.save();
    ctx.translate(sway, -152);
    ctx.rotate(a);
    ctx.fillStyle = i % 2 === 0 ? "#4CAF50" : "#3E9142";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(32, -16, 62, 6);
    ctx.quadraticCurveTo(30, 4, 0, 0);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export function drawGroundVillageElements(ctx, time) {
  ctx.save();

  drawPalmTree(ctx, 468, GROUND_Y, time, 0.94);
  drawPalmTree(ctx, 762, GROUND_Y, time + 0.8, 0.92);
  drawPalmTree(ctx, 1110, GROUND_Y, time + 1.5, 0.88);

  // Golden Straw Haystack
  ctx.fillStyle = "#E6BD53";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(775, GROUND_Y);
  ctx.quadraticCurveTo(796, GROUND_Y - 70, 816, GROUND_Y - 76);
  ctx.quadraticCurveTo(836, GROUND_Y - 70, 855, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cream Brick & Red-Tiled House at BRICK_HOUSE_X = 560
  const hw = 176;
  const hh = 112;
  const hx = BRICK_HOUSE_X - hw / 2;
  const hy = GROUND_Y - hh;

  ctx.fillStyle = "#F3ECD9";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(hx, hy, hw, hh, 3);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#5B8E7D";
  ctx.beginPath();
  ctx.roundRect(hx + 22, hy + 42, 42, 70, [4, 4, 0, 0]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#6F4E37";
  ctx.beginPath();
  ctx.roundRect(hx + 94, hy + 42, 54, 40, 3);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#3E2723";
  ctx.lineWidth = 2.2;
  for (let bx = hx + 108; bx < hx + 144; bx += 12) {
    ctx.beginPath();
    ctx.moveTo(bx, hy + 42);
    ctx.lineTo(bx, hy + 82);
    ctx.stroke();
  }

  drawTiledRoof(ctx, hx - 16, hy - 68, hw + 32, 76, {
    color: "#C84B31",
    shadeColor: "#983320",
    rows: 4,
    slope: 20,
    ridge: true,
  });

  // Tall Concrete Utility Pole (CỘT ĐIỆN) at POLE_X = 708
  const poleTopY = GROUND_Y - 222;
  ctx.fillStyle = "#B0BEC5";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(POLE_X - 7, GROUND_Y + 2);
  ctx.lineTo(POLE_X - 4.5, poleTopY);
  ctx.lineTo(POLE_X + 4.5, poleTopY);
  ctx.lineTo(POLE_X + 7, GROUND_Y + 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#78909C";
  ctx.beginPath();
  ctx.roundRect(POLE_X - 28, poleTopY + 16, 56, 7, 2);
  ctx.roundRect(POLE_X - 22, poleTopY + 34, 44, 6, 2);
  ctx.fill();
  ctx.stroke();

  for (const ix of [-22, 0, 22]) {
    ctx.fillStyle = CREAM_WHITE;
    ctx.beginPath();
    ctx.arc(POLE_X + ix, poleTopY + 13, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(44, 34, 30, 0.55)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(POLE_X - 22, poleTopY + 13);
  ctx.quadraticCurveTo(POLE_X - 105, poleTopY + 42, BRICK_HOUSE_X + 60, hy - 14);
  ctx.stroke();

  ctx.restore();
}

/**
 * Diverse Fleet of 600+ Tân Hóa Floating Houses (varied sizes, roof colors, out-of-phase bob, water reflections!)
 */
export function drawDistantFloatingVillage(ctx, waterTopY, time, alpha = 1) {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const lakeTopY = waterTopY - 128;
  const lakeGrad = ctx.createLinearGradient(0, lakeTopY, 0, waterTopY);
  lakeGrad.addColorStop(0, "rgba(134, 206, 218, 0.78)");
  lakeGrad.addColorStop(1, "rgba(66, 190, 212, 0.50)");
  ctx.fillStyle = lakeGrad;
  ctx.fillRect(340, lakeTopY, 1280, waterTopY - lakeTopY + 12);

  // Shimmering water ripples across valley lake
  ctx.strokeStyle = "rgba(255,255,255,0.48)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const rx = 400 + i * 105 + Math.sin(time * 1.9 + i) * 10;
    const ry = lakeTopY + 22 + (i % 4) * 26;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx + 36, ry);
    ctx.stroke();
  }

  for (const m of DISTANT_HOUSES) {
    const bob = Math.sin(time * 2.4 + m.phase) * m.bobAmp;
    const hy = lakeTopY + m.depthY + bob;

    ctx.save();
    ctx.translate(m.x, hy);
    ctx.scale(m.sc, m.sc);

    // Soft shimmering water reflection underneath each floating house!
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = "#5D4037";
    ctx.beginPath();
    ctx.ellipse(0, 24, 56, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Ripple ring at waterline
    ctx.strokeStyle = "rgba(244, 252, 255, 0.75)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-68, 17);
    ctx.lineTo(68, 17);
    ctx.stroke();

    // Thin steel guide poles
    ctx.strokeStyle = "#546E7A";
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-64, 24);
    ctx.lineTo(-64, -118);
    ctx.moveTo(64, 24);
    ctx.lineTo(64, -118);
    ctx.stroke();

    // Orange floating drums
    ctx.fillStyle = "#EF6C00";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.fillRect(-58, 0, 116, 16);
    ctx.strokeRect(-58, 0, 116, 16);

    // Varied wooden cabin wall
    ctx.fillStyle = m.wall;
    ctx.fillRect(-54, -64, 108, 64);
    ctx.strokeRect(-54, -64, 108, 64);
    ctx.fillStyle = "#5D4037";
    ctx.fillRect(10, -48, 28, 24);

    // Varied roof color (teal-blue / grey / aged terracotta)
    ctx.fillStyle = m.roof;
    ctx.beginPath();
    ctx.moveTo(-64, -62);
    ctx.lineTo(-44, -92);
    ctx.lineTo(44, -92);
    ctx.lineTo(64, -62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  ctx.restore();
}

/**
 * 4 Tall Steel Guide Poles with Staggered Slam Animation + Underground Concrete Foundations + Dirt Burst!
 */
export function drawGuidePoles(
  ctx,
  cx,
  halfW,
  poleBaseTime,
  time,
  layer = "back",
  alwaysInstalled = false
) {
  // Staggered slam order: back-left (0.00s), back-right (0.10s), front-left (0.20s), front-right (0.30s)
  const specs =
    layer === "back"
      ? [
          { px: cx - halfW + 18, delay: 0.0 },
          { px: cx + halfW - 18, delay: 0.10 },
        ]
      : [
          { px: cx - halfW - 6, delay: 0.20 },
          { px: cx + halfW + 6, delay: 0.30 },
        ];

  ctx.save();
  for (const s of specs) {
    const rawP = alwaysInstalled
      ? 1
      : clamp((time - (poleBaseTime + s.delay)) / 0.22, 0, 1);
    if (rawP <= 0.005) continue;

    const slamP = EASE_IMPACT(rawP);
    // Pole drives DOWN dramatically from sky into underground concrete foundation!
    const topY = lerp(180, 430, slamP);
    const botY = lerp(640, GROUND_Y + 42, slamP);

    // Underground poured concrete foundation pier once driven into GROUND_Y!
    if (slamP > 0.78) {
      const fAlpha = smoothstep(0.78, 1.0, slamP);
      ctx.save();
      ctx.globalAlpha = fAlpha;
      ctx.fillStyle = "#9AA4A8";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(s.px - 15, GROUND_Y + 4, 30, 44, 4);
      ctx.fill();
      ctx.stroke();
      // Concrete aggregate speckles
      ctx.fillStyle = "rgba(44, 34, 30, 0.28)";
      ctx.fillRect(s.px - 9, GROUND_Y + 14, 4, 4);
      ctx.fillRect(s.px + 4, GROUND_Y + 26, 5, 4);
      ctx.fillRect(s.px - 5, GROUND_Y + 35, 4, 3);
      // Small earth mound collar right at surface
      ctx.fillStyle = "#7D5230";
      ctx.beginPath();
      ctx.ellipse(s.px, GROUND_Y + 4, 20, 6, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Steel pipe body
    ctx.fillStyle = layer === "back" ? "#78909C" : "#90A4AE";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.roundRect(s.px - 4.8, topY, 9.6, botY - topY, 2);
    ctx.fill();
    ctx.stroke();

    // Metallic highlight stripe along pole
    ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
    ctx.fillRect(s.px - 2.2, topY + 6, 2.2, Math.max(0, botY - topY - 16));

    // Pole top cap
    ctx.fillStyle = "#546E7A";
    ctx.beginPath();
    ctx.roundRect(s.px - 7.5, topY - 4, 15, 7, 2);
    ctx.fill();
    ctx.stroke();

    // Earth-dust burst right when each steel pole impacts GROUND_Y!
    if (!alwaysInstalled) {
      const impactDt = time - (poleBaseTime + s.delay + 0.16);
      if (impactDt >= 0 && impactDt <= 0.45) {
        drawWaterSplash(ctx, s.px, GROUND_Y + 2, impactDt / 0.45, {
          dir: 1,
          scale: 0.72,
          color: "#B68A5C",
        });
        drawWaterSplash(ctx, s.px, GROUND_Y + 2, impactDt / 0.45, {
          dir: -1,
          scale: 0.72,
          color: "#9A6E44",
        });
      }
    }
  }
  ctx.restore();
}

/**
 * Hero Tân Hóa Wooden Floating House on Sealed Orange Drums!
 * Now includes animated Window Bà (nods, lifts bowl / waves hand!) and upward buoyancy arrows!
 */
export function drawFloatingHouseBack(
  ctx,
  cx,
  deckY,
  time,
  {
    showDrums = true,
    drumCount = 8,
    showSmoke = true,
    baWindowMode = "none", // "none" | "cook_bowl" | "wave"
    showBuoyancyArrows = false,
    showVerticalArrows = false,
    houseTilt = 0,
  } = {}
) {
  const w = 224;
  const h = 114;
  const left = -w / 2;
  const roofY = -h;

  ctx.save();
  ctx.translate(cx, deckY);
  ctx.rotate(houseTilt);

  // 1. Sealed Orange Floating Drums underneath wooden floor
  if (showDrums && drumCount > 0) {
    const drumW = (w - 16) / 8;
    for (let i = 0; i < Math.min(8, drumCount); i++) {
      const dx = left + 8 + i * drumW;
      ctx.fillStyle = i % 2 === 0 ? "#F47B25" : "#E86A17";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(dx + 1, 12, drumW - 2, 26, 4);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "rgba(44, 34, 30, 0.35)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(dx + 3, 21);
      ctx.lineTo(dx + drumW - 3, 21);
      ctx.moveTo(dx + 3, 30);
      ctx.lineTo(dx + drumW - 3, 30);
      ctx.stroke();

      ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
      ctx.fillRect(dx + 4, 14, 4, 21);
    }

    // Subtle golden upward buoyancy force arrows + rising air bubbles under drums (36-40.8s!)
    if (showBuoyancyArrows) {
      const pulse = Math.sin(time * 6) * 4;
      for (const ax of [-72, 0, 72]) {
        ctx.fillStyle = "#FFEA00";
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(ax, 44 + pulse);
        ctx.lineTo(ax - 9, 57 + pulse);
        ctx.lineTo(ax - 4, 57 + pulse);
        ctx.lineTo(ax - 4, 70 + pulse);
        ctx.lineTo(ax + 4, 70 + pulse);
        ctx.lineTo(ax + 4, 57 + pulse);
        ctx.lineTo(ax + 9, 57 + pulse);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  // 2. Heavy Wooden Floor Deck
  drawWoodPlanks(ctx, left - 8, 0, w + 16, 14, {
    color: "#B47A46",
    vertical: false,
    count: 2,
    grain: true,
  });

  // 3. Cabin Walls (Left open cooking porch + Right enclosed room)
  drawWoodPlanks(ctx, left + 4, roofY, 114, h, {
    color: "#A47244",
    vertical: false,
    count: 8,
    grain: true,
  });
  drawWoodPlanks(ctx, left + 118, roofY, 102, h, {
    color: "#D9A86C",
    vertical: false,
    count: 8,
    grain: true,
  });

  // Right Window cutout with LIVELY animated Bà (nodding, lifting bowl, or waving hand!)
  const winX = left + 136;
  const winY = roofY + 30;
  ctx.fillStyle = "#4A3121";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(winX, winY, 64, 48, 3);
  ctx.fill();
  ctx.stroke();

  if (baWindowMode !== "none") {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(winX + 2, winY + 2, 60, 44, 2);
    ctx.clip();

    const bob = Math.sin(time * 3.2) * 2.0;
    const headNod = Math.sin(time * 4.5) * 0.08;
    const blink = (time % 3.5) > 3.36;

    // Shoulders (Áo Bà Ba coral)
    ctx.fillStyle = "#E06B58";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(winX + 30, winY + 48 + bob, 21, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Animated nodding head
    ctx.save();
    ctx.translate(winX + 30, winY + 24 + bob);
    ctx.rotate(headNod);
    ctx.fillStyle = "#E0DBD2";
    ctx.beginPath();
    ctx.ellipse(0, -14, 9, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#F7C9A5";
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#EAE6DF";
    ctx.beginPath();
    ctx.arc(0, -2, 14.5, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
    ctx.stroke();

    if (blink) {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.lineTo(-3, 0);
      ctx.moveTo(3, 0);
      ctx.lineTo(7, 0);
      ctx.stroke();
    } else {
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(-5, 0, 2.2, 0, Math.PI * 2);
      ctx.arc(5, 0, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 4, 4.8, 0.14 * Math.PI, 0.86 * Math.PI);
    ctx.stroke();
    ctx.restore();

    // Animated hand gesture inside/out of window!
    if (baWindowMode === "wave") {
      const waveA = Math.sin(time * 9.5) * 0.35;
      ctx.save();
      ctx.translate(winX + 51, winY + 34 + bob);
      ctx.rotate(waveA);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 8.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.lineTo(2, -10);
      ctx.stroke();
      ctx.strokeStyle = "#E06B58";
      ctx.lineWidth = 4.8;
      ctx.stroke();
      ctx.fillStyle = "#F7C9A5";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(2, -13, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (baWindowMode === "cook_bowl") {
      // Holding a steaming warm rice bowl!
      const lift = Math.sin(time * 4.2) * 2.5;
      ctx.fillStyle = CREAM_WHITE;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.arc(winX + 14, winY + 38 + lift, 8.5, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#F7C9A5";
      ctx.beginPath();
      ctx.arc(winX + 14, winY + 42 + lift, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  // Window wooden sill
  ctx.fillStyle = "#8C5A34";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(winX - 4, winY + 46, 72, 7, 2);
  ctx.fill();
  ctx.stroke();

  // 4. Corrugated Galvanized Metal Roof + Chimney Smoke
  ctx.fillStyle = "#B8C4CC";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(left - 14, roofY + 6);
  ctx.lineTo(left + 18, roofY - 40);
  ctx.lineTo(left + w - 18, roofY - 40);
  ctx.lineTo(left + w + 14, roofY + 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "rgba(44, 56, 66, 0.32)";
  ctx.lineWidth = 2.0;
  for (let rx = left + 16; rx <= left + w - 16; rx += 16) {
    ctx.beginPath();
    ctx.moveTo(rx, roofY - 38);
    ctx.lineTo(rx + rx * 0.08, roofY + 4);
    ctx.stroke();
  }

  ctx.fillStyle = "#8E9DA8";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(left + 16, roofY - 44, w - 32, 8, 3);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#607D8B";
  ctx.beginPath();
  ctx.roundRect(-26, roofY - 68, 13, 30, 2);
  ctx.fill();
  ctx.stroke();

  if (showSmoke) {
    for (let s = 0; s < 5; s++) {
      const u = (time * 0.62 + s * 0.2) % 1;
      const sx = -20 + Math.sin(time * 3.0 + s * 1.4) * 9 + u * 14;
      const sy = roofY - 74 - u * 60;
      const sr = 7 + u * 14;
      ctx.save();
      ctx.globalAlpha = (1 - u) * 0.84;
      ctx.fillStyle = CREAM_WHITE;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  if (showVerticalArrows) {
    const bob = Math.sin(time * 5.2) * 9;
    drawVerticalGuideArrow(ctx, left - 36, roofY + 30 + bob, -1);
    drawVerticalGuideArrow(ctx, left + w + 36, roofY + 30 - bob, 1);
  }

  ctx.restore();
}

function drawVerticalGuideArrow(ctx, x, y, dir) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#FFCA28";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, dir * 24);
  ctx.lineTo(-14, dir * 6);
  ctx.lineTo(-6, dir * 6);
  ctx.lineTo(-6, -dir * 20);
  ctx.lineTo(6, -dir * 20);
  ctx.lineTo(6, dir * 6);
  ctx.lineTo(14, dir * 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Front Layer of Floating House: Lively Stove + Steaming Pot + DETAILED Bolted Sliding Steel Collars!
 * Designed to look crisp & mechanical in the dedicated 1.58x Hero Mechanism Snap Close-up!
 */
export function drawFloatingHouseFront(
  ctx,
  cx,
  deckY,
  time,
  {
    showStove = true,
    showCollars = true,
    collarGlint = 0, // 0..1 locking flash & glide sparks during 45.5-48.0s Close-up!
    houseTilt = 0,
  } = {}
) {
  const halfW = 112;
  ctx.save();
  ctx.translate(cx, deckY);
  ctx.rotate(houseTilt);

  if (showStove) {
    const sx = -18;
    ctx.fillStyle = "#B86B4B";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(sx - 16, -24, 32, 24, 4);
    ctx.fill();
    ctx.stroke();

    // Lively dancing flame
    const fl = Math.sin(time * 22) * 3.0;
    ctx.fillStyle = "#FF5722";
    ctx.beginPath();
    ctx.moveTo(sx - 9, -5);
    ctx.quadraticCurveTo(sx, -25 + fl, sx + 9, -5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FFEA00";
    ctx.beginPath();
    ctx.moveTo(sx - 4.5, -5);
    ctx.quadraticCurveTo(sx, -18 - fl, sx + 4.5, -5);
    ctx.closePath();
    ctx.fill();

    // Steaming aluminum pot
    ctx.fillStyle = "#CFD8DC";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(sx - 17, -44, 34, 21, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#B0BEC5";
    ctx.beginPath();
    ctx.roundRect(sx - 19, -49, 38, 6, 3);
    ctx.fill();
    ctx.stroke();

    // Curling warm cooking steam
    ctx.strokeStyle = "rgba(255, 252, 244, 0.85)";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    for (let k = -1; k <= 1; k++) {
      const wave = Math.sin(time * 6 + k * 1.4) * 3.5;
      ctx.beginPath();
      ctx.moveTo(sx + k * 6, -53);
      ctx.quadraticCurveTo(sx + k * 6 + wave, -65, sx + k * 6 - wave, -78);
      ctx.stroke();
    }
  }

  // DETAILED BOLTED STEEL SLIDING COLLARS (Hero Mechanism!)
  if (showCollars) {
    for (const side of [-1, 1]) {
      const rx = side * (halfW + 6);
      // Heavy welded steel gusset plate connecting floor beam -> collar ring
      ctx.fillStyle = "#E6A200";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(side < 0 ? rx + 6 : rx - 20, -2, 14, 18, 2);
      ctx.fill();
      ctx.stroke();

      // Main cylindrical golden-steel sliding collar sleeve hugging the vertical steel pole
      ctx.fillStyle = "#FFCA28";
      ctx.beginPath();
      ctx.roundRect(rx - 13, -7, 26, 28, 5);
      ctx.fill();
      ctx.stroke();

      // Upper & lower steel flange rims + 2 crisp hex bolts!
      ctx.fillStyle = "#FFD54F";
      ctx.fillRect(rx - 12, -5, 24, 5);
      ctx.fillRect(rx - 12, 14, 24, 5);

      ctx.fillStyle = "#546E7A";
      for (const by of [-1, 14]) {
        ctx.beginPath();
        ctx.arc(rx - 7, by, 2.3, 0, Math.PI * 2);
        ctx.arc(rx + 7, by, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Metallic lock glint starburst & subtle vertical glide streak during Hero Close-up!
      if (collarGlint > 0.05 && side > 0) {
        ctx.save();
        ctx.globalAlpha = clamp(collarGlint, 0, 1);
        ctx.strokeStyle = "#FFF59D";
        ctx.lineWidth = 3.0;
        ctx.lineCap = "round";
        for (let r = 0; r < 6; r++) {
          const a = (r / 6) * Math.PI * 2 + time * 2;
          ctx.beginPath();
          ctx.moveTo(rx + Math.cos(a) * 16, 7 + Math.sin(a) * 16);
          ctx.lineTo(rx + Math.cos(a) * 28, 7 + Math.sin(a) * 28);
          ctx.stroke();
        }
        // Subtle vertical friction/motion guide lines hugging pole
        ctx.strokeStyle = "rgba(255, 245, 157, 0.72)";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(rx - 16, -24);
        ctx.lineTo(rx - 16, -44);
        ctx.moveTo(rx + 16, 28);
        ctx.lineTo(rx + 16, 48);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  ctx.restore();
}

/**
 * Separate Mini Floating House for ANIMATED Pig (wiggling ears/snout) & 2 Pecking Hens!
 */
export function drawPigChickenFloatingHouse(ctx, cx, deckY, time) {
  const w = 160;
  const h = 92;
  const left = cx - w / 2;
  const roofY = deckY - h;

  ctx.save();

  drawGuidePoles(ctx, cx, w / 2, 0, time, "back", true);

  const drumW = (w - 12) / 6;
  for (let i = 0; i < 6; i++) {
    const dx = left + 6 + i * drumW;
    ctx.fillStyle = i % 2 === 0 ? "#F47B25" : "#E86A17";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.roundRect(dx + 1, deckY + 11, drumW - 2, 22, 4);
    ctx.fill();
    ctx.stroke();
  }

  drawWoodPlanks(ctx, left - 6, deckY, w + 12, 12, {
    color: "#B47A46",
    vertical: false,
    count: 2,
    grain: true,
  });

  drawWoodPlanks(ctx, left + 4, roofY, 78, h, {
    color: "#9E6D42",
    vertical: false,
    count: 6,
    grain: true,
  });
  drawWoodPlanks(ctx, left + 82, roofY, 74, h, {
    color: "#D9A86C",
    vertical: false,
    count: 6,
    grain: true,
  });

  // Scattered golden grain dots on coop floor + 2 Hens pecking out-of-phase!
  ctx.fillStyle = "#FFCA28";
  for (const gx of [left + 38, left + 44, left + 50]) {
    ctx.beginPath();
    ctx.arc(gx, deckY - 2, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  drawAnimatedHen(ctx, left + 26, deckY, time, "#C66B2D", 1, 0.0);
  drawAnimatedHen(ctx, left + 62, deckY, time, CREAM_WHITE, -1, 1.9);

  // Cute Animated Pink Pig (ears twitching, snout breathing!)
  const wx = left + 93;
  const wy = roofY + 24;
  ctx.fillStyle = "#4A3121";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(wx, wy, 52, 44, 4);
  ctx.fill();
  ctx.stroke();

  const pb = Math.sin(time * 3.8) * 2.0;
  const earTwitch = Math.sin(time * 8.5) * 0.18;
  const snoutSc = 1 + Math.sin(time * 5.2) * 0.08;
  ctx.save();
  ctx.translate(wx + 26, wy + 24 + pb);

  // Twitching ears
  ctx.fillStyle = "#F48FB1";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.1;
  ctx.save();
  ctx.translate(-13, -13);
  ctx.rotate(-0.45 + earTwitch);
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(13, -13);
  ctx.rotate(0.45 - earTwitch);
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Chubby pink head
  ctx.fillStyle = "#F8BBD0";
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Breathing wiggling snout
  ctx.save();
  ctx.translate(0, 4);
  ctx.scale(snoutSc, snoutSc);
  ctx.fillStyle = "#F48FB1";
  ctx.beginPath();
  ctx.ellipse(0, 0, 8.5, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(-3, 0, 1.6, 0, Math.PI * 2);
  ctx.arc(3, 0, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.arc(-7, -4, 3.2, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(7, -4, 3.2, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.restore();

  // Metal roof
  ctx.fillStyle = "#B8C4CC";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(left - 10, roofY + 5);
  ctx.lineTo(left + 14, roofY - 30);
  ctx.lineTo(left + w - 14, roofY - 30);
  ctx.lineTo(left + w + 10, roofY + 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  drawGuidePoles(ctx, cx, w / 2, 0, time, "front", true);
  for (const side of [-1, 1]) {
    const rx = cx + side * (w / 2 + 6);
    ctx.fillStyle = "#FFCA28";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.roundRect(rx - 8, deckY - 2, 16, 15, 3);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawAnimatedHen(ctx, x, footY, time, bodyColor, dir, phase) {
  ctx.save();
  // Distinct pecking cycle: leans forward down toward grain & snaps back up!
  const peckCycle = Math.max(0, Math.sin(time * 4.6 + phase));
  const peckRot = Math.pow(peckCycle, 3) * 0.52;
  ctx.translate(x, footY);
  ctx.scale(dir, 1);

  // Planted feet
  ctx.strokeStyle = "#E68A00";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-3, 0);
  ctx.lineTo(-3, -7);
  ctx.moveTo(3, 0);
  ctx.lineTo(3, -7);
  ctx.stroke();

  // Pivoting pecking body + head
  ctx.translate(0, -10);
  ctx.rotate(peckRot);

  ctx.fillStyle = bodyColor;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.ellipse(0, -4, 13, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(10, -12, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#E53935";
  ctx.beginPath();
  ctx.arc(9, -20, 3.5, 0, Math.PI * 2);
  ctx.arc(13, -19, 3.0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FFCA28";
  ctx.beginPath();
  ctx.moveTo(16, -13);
  ctx.lineTo(22, -11);
  ctx.lineTo(16, -9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(12, -13, 1.7, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Rough Early Wooden Raft + Crashing Foam Wave Slamming Its Left Edge (Cause -> Effect!)
 */
export function drawPitchingWoodRaft(ctx, cx, waterY, tiltRad, waveImpactP, time) {
  ctx.save();
  ctx.translate(cx, waterY);
  ctx.rotate(tiltRad);

  for (let i = -3; i <= 3; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#8D5B34" : "#7A4C2A";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.roundRect(i * 22 - 11, -10, 22, 22, 8);
    ctx.fill();
    ctx.stroke();
  }
  ctx.strokeStyle = "#E6C78B";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-76, 0);
  ctx.lineTo(76, 0);
  ctx.stroke();
  ctx.restore();

  // Direct physical CAUSE: large curling white-capped wave slamming left edge of raft!
  if (waveImpactP > 0.02 && waveImpactP < 0.98) {
    const wx = lerp(cx - 195, cx - 58, smoothstep(0, 0.55, waveImpactP));
    const waveAlpha = 1 - smoothstep(0.68, 0.98, waveImpactP);
    ctx.save();
    ctx.globalAlpha = waveAlpha;
    ctx.fillStyle = "rgba(86, 152, 148, 0.90)";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(wx - 58, waterY + 14);
    ctx.quadraticCurveTo(wx - 10, waterY - 46, wx + 32, waterY - 26);
    ctx.quadraticCurveTo(wx + 12, waterY - 12, wx + 22, waterY + 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Foamy white crest curling over top of wave
    ctx.fillStyle = "#F0FAFF";
    ctx.beginPath();
    ctx.ellipse(wx + 14, waterY - 24, 18, 9, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Dramatic splash burst right on impact!
    if (waveImpactP > 0.35) {
      drawWaterSplash(ctx, cx - 64, waterY - 8, (waveImpactP - 0.35) / 0.65, {
        dir: 1,
        scale: 1.25,
        color: "#EBF9FF",
      });
    }
  }
}

/**
 * REAL Detailed Drifting Belongings during 2010 Flood (ZERO plain ovals!):
 * 1) Tied golden rice sack, 2) Shiny aluminum basin/pot, 3) Wooden stool, 4) Bundled straw sheaf!
 */
export function drawDriftingBelongings(ctx, waterTopY, time) {
  ctx.save();
  const baseShift = (time - 21.0) * 34;

  // 1. Tied Yellow Rice Sack (Bao lúa buộc túm)
  const x1 = 445 + ((baseShift + 30) % 340);
  const y1 = waterTopY + Math.sin(time * 4.2) * 5;
  ctx.save();
  ctx.translate(x1, y1);
  ctx.rotate(Math.sin(time * 3.1) * 0.22);
  ctx.fillStyle = "#E8CE8E";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.roundRect(-20, -14, 40, 26, 10);
  ctx.fill();
  ctx.stroke();
  // Tied top gather + red cord
  ctx.beginPath();
  ctx.moveTo(-7, -14);
  ctx.lineTo(-11, -24);
  ctx.lineTo(11, -24);
  ctx.lineTo(7, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#C62828";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-9, -14);
  ctx.lineTo(9, -14);
  ctx.stroke();
  ctx.restore();

  // 2. Shiny Aluminum Basin / Pot (Thau/nồi nhôm)
  const x2 = 445 + ((baseShift + 135) % 340);
  const y2 = waterTopY + Math.sin(time * 4.6 + 1.4) * 5;
  ctx.save();
  ctx.translate(x2, y2);
  ctx.rotate(Math.sin(time * 3.5 + 1) * 0.25);
  ctx.fillStyle = "#CFD8DC";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(-22, -10);
  ctx.lineTo(22, -10);
  ctx.lineTo(15, 7);
  ctx.lineTo(-15, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ECEFF1";
  ctx.beginPath();
  ctx.roundRect(-24, -14, 48, 5, 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 3. Wooden Stool / Chair (Ghế gỗ trôi nghiêng)
  const x3 = 445 + ((baseShift + 235) % 340);
  const y3 = waterTopY + Math.sin(time * 4.0 + 2.8) * 5;
  ctx.save();
  ctx.translate(x3, y3);
  ctx.rotate(-0.32 + Math.sin(time * 2.8) * 0.18);
  ctx.fillStyle = "#A46B3C";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-18, -12, 36, 7, 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#7D4E2A";
  ctx.fillRect(-14, -5, 5, 16);
  ctx.strokeRect(-14, -5, 5, 16);
  ctx.fillRect(9, -5, 5, 16);
  ctx.strokeRect(9, -5, 5, 16);
  ctx.restore();

  // 4. Tied Golden Straw Sheaf (Bó rơm vàng)
  const x4 = 445 + ((baseShift + 305) % 340);
  const y4 = waterTopY + Math.sin(time * 3.8 + 4.1) * 4;
  ctx.save();
  ctx.translate(x4, y4);
  ctx.rotate(0.18 + Math.sin(time * 2.5) * 0.14);
  ctx.fillStyle = "#E6BD53";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-22, -9);
  ctx.lineTo(0, -5);
  ctx.lineTo(22, -10);
  ctx.lineTo(18, 9);
  ctx.lineTo(0, 5);
  ctx.lineTo(-18, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#8D5B34";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(0, 6);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

export function drawValleyEarth(ctx, theme, time) {
  ctx.save();
  const soilGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 460);
  soilGrad.addColorStop(0, "#8B5A34");
  soilGrad.addColorStop(0.32, "#734625");
  soilGrad.addColorStop(0.7, "#5A351B");
  soilGrad.addColorStop(1, "#412411");
  ctx.fillStyle = soilGrad;
  ctx.fillRect(-140, GROUND_Y, 2150, CANVAS_H + 800);

  ctx.fillStyle = "rgba(54, 30, 14, 0.22)";
  ctx.beginPath();
  ctx.moveTo(-140, GROUND_Y + 86);
  ctx.bezierCurveTo(420, GROUND_Y + 68, 980, GROUND_Y + 105, 2000, GROUND_Y + 82);
  ctx.lineTo(2000, GROUND_Y + 210);
  ctx.bezierCurveTo(1060, GROUND_Y + 230, 440, GROUND_Y + 190, -140, GROUND_Y + 216);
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

  drawOrganicGrassEdge(ctx, 360, 1520, GROUND_Y, theme, 1313, []);

  for (const [wx, wy, dir] of [
    [520, GROUND_Y + 95, 1],
    [890, GROUND_Y + 125, -1],
    [1210, GROUND_Y + 98, 1],
  ]) {
    ctx.save();
    ctx.translate(wx + Math.sin(time * 0.5 + wx) * 16, wy);
    ctx.scale(dir, 1);
    const w = Math.sin(time * 3.0 + wx) * 3.5;
    ctx.strokeStyle = "rgba(44, 24, 14, 0.42)";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-16, 2);
    ctx.bezierCurveTo(-6, -5 + w, 6, 7 - w, 16, 0);
    ctx.stroke();
    ctx.strokeStyle = "#E49A8E";
    ctx.lineWidth = 5.2;
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export function drawEurekaBubble(ctx, x, y, time, startT, endT) {
  if (time < startT || time > endT) return;
  const inP = clamp((time - startT) / 0.26, 0, 1);
  const outP = clamp((time - (endT - 0.16)) / 0.16, 0, 1);
  const sc = outP > 0 ? 1 - EASE_POP_OUT(outP) : EASE_POP_IN(inP);
  if (sc <= 0.01) return;

  ctx.save();
  ctx.save();
  ctx.translate(x - 62, y + 66);
  ctx.scale(sc, sc);
  ctx.fillStyle = "#FFEA00";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, -10, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#78909C";
  ctx.fillRect(-5, 2, 10, 7);
  ctx.strokeRect(-5, 2, 10, 7);
  ctx.strokeStyle = "#FFCA28";
  ctx.lineWidth = 2.6;
  for (let r = 0; r < 6; r++) {
    const a = -Math.PI + (r / 5) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 18, -10 + Math.sin(a) * 18);
    ctx.lineTo(Math.cos(a) * 26, -10 + Math.sin(a) * 26);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(x - 36, y + 48, 6 * sc, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x - 20, y + 32, 10 * sc, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.translate(x + 48, y - 14);
  ctx.scale(sc, sc);
  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 86, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const bob = Math.sin(time * 4.2) * 5;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 82, 58, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "#4FC3F7";
  ctx.fillRect(-90, 12, 180, 56);

  ctx.fillStyle = "#F47B25";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.8;
  ctx.fillRect(-46, 6 + bob, 66, 10);
  ctx.strokeRect(-46, 6 + bob, 66, 10);
  ctx.fillStyle = "#D9A86C";
  ctx.fillRect(-42, -26 + bob, 58, 32);
  ctx.strokeRect(-42, -26 + bob, 58, 32);
  ctx.fillStyle = "#B0BEC5";
  ctx.beginPath();
  ctx.moveTo(-48, -26 + bob);
  ctx.lineTo(-34, -42 + bob);
  ctx.lineTo(8, -42 + bob);
  ctx.lineTo(22, -26 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  drawVerticalGuideArrow(ctx, 48, -4 + bob * 0.6, -1);
  ctx.restore();

  ctx.restore();
}

export function drawWindStreaks(ctx, cx, cy, time, alpha = 1) {
  if (alpha <= 0.05) return;
  ctx.save();
  ctx.globalAlpha = 0.72 * alpha;
  ctx.strokeStyle = CREAM_WHITE;
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const u = (time * 2.2 + i * 0.27) % 1;
    const gx = cx - 180 + u * 310;
    const gy = cy - 110 + i * 38;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + 40, gy - 8, gx + 80, gy);
    ctx.stroke();
  }
  ctx.restore();
}
