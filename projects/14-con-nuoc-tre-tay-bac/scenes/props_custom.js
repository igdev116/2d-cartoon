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
import { drawWaterSplash } from "../../../src/assets/effects.js";

export const TERRACE_Y = 626;
export const STREAM_Y = GROUND_Y; // 860
export const STREAM_BED_Y = GROUND_Y + 86; // 946
export const WEIR_X = 748;
export const WHEEL_X = 915;
export const WHEEL_CY = 716;
export const WHEEL_R = 166;
export const TROUGH_X = 858;
export const TROUGH_Y = 554;

const PEBBLES = (() => {
  const rng = mulberry32(1401);
  const list = [];
  for (let i = 0; i < 65; i++) {
    list.push({
      x: 80 + rng() * 1550,
      y: STREAM_BED_Y + 18 + rng() * 340,
      rx: 7 + rng() * 16,
      ry: 4 + rng() * 8.5,
      rot: rng() * Math.PI,
      tone: rng() > 0.5 ? "rgba(74, 46, 26, 0.34)" : "rgba(176, 146, 114, 0.30)",
    });
  }
  return list;
})();

/**
 * Left High Terraced Rice Hillside + Traditional Northwest Wooden Stilt House (Nhà sàn Tây Bắc)
 */
export function drawTerracedHillAndHut(ctx, time, { paddyWater = 1 } = {}) {
  ctx.save();

  // Back tropical/bamboo foliage crowning the left ridge & far right bank
  drawBackdropBananaAndFoliage(ctx, 132, TERRACE_Y + 4, 0.85, 14, time);
  drawBackdropBananaAndFoliage(ctx, 1365, GROUND_Y, 1.05, 28, time);

  // Layered Terraced Earth Hillside descending naturally from TERRACE_Y (626) to stream bank (860)
  // Top terrace (x: -80..540, y: 626), Mid terrace (540..615, y: 718), Lower bank (615..665, y: 860)
  ctx.fillStyle = "#7D5836";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(-90, GROUND_Y + 20);
  ctx.lineTo(-90, TERRACE_Y);
  ctx.lineTo(542, TERRACE_Y);
  ctx.quadraticCurveTo(560, TERRACE_Y + 42, 566, 718);
  ctx.lineTo(618, 718);
  ctx.quadraticCurveTo(638, 785, 654, GROUND_Y + 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm sunlit earthen contour facets & rocky boulders embedded in the hill slope
  ctx.fillStyle = "#956D46";
  ctx.beginPath();
  ctx.moveTo(180, TERRACE_Y + 16);
  ctx.lineTo(536, TERRACE_Y + 16);
  ctx.lineTo(558, 714);
  ctx.lineTo(295, 738);
  ctx.closePath();
  ctx.fill();

  // Natural faceted mossy rocks embedded along the terraced hillside slope (ZERO plain ovals!)
  drawDetailedRock(ctx, 550, 676, 18, 12, 141, { style: "cliff", rotation: 0.14 });
  drawDetailedRock(ctx, 598, 756, 22, 14, 142, { style: "mossy", rotation: -0.12 });
  drawDetailedRock(ctx, 626, 814, 19, 13, 143, { style: "mossy", rotation: 0.18 });
  drawDetailedRock(ctx, 578, 792, 13, 9, 144, { style: "cliff", rotation: -0.22 });

  // Lush Grass Terrace Bunds
  ctx.fillStyle = "#6BBF4A";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(-90, TERRACE_Y - 2, 636, 16, 6);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(540, 714, 82, 14, 5);
  ctx.fill();
  ctx.stroke();

  // Traditional Northwest Timber Stilt House (Nhà sàn gỗ Tây Bắc) at x = 165..345 on top terrace
  const hx = 172;
  const floorY = TERRACE_Y - 46;
  // Wooden stilts
  for (const sx of [hx + 14, hx + 68, hx + 122, hx + 164]) {
    drawWoodPlanks(ctx, sx, floorY, 10, 48, { color: "#6E472B", vertical: true, count: 1, grain: false });
  }
  // Timber floor & plank walls
  drawWoodPlanks(ctx, hx, floorY - 6, 182, 12, { color: "#9C693D", vertical: false, count: 2, grain: true });
  drawWoodPlanks(ctx, hx + 12, floorY - 96, 158, 90, { color: "#C69058", vertical: true, count: 8, grain: true });
  // Cozy open window
  ctx.fillStyle = "#4A3121";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(hx + 98, floorY - 68, 46, 36, 3);
  ctx.fill();
  ctx.stroke();
  // Warm terracotta/thatch roof
  drawTiledRoof(ctx, hx - 12, floorY - 158, 206, 68, {
    color: "#B9643C",
    shadeColor: "#8C4525",
    rows: 4,
    slope: 20,
    ridge: true,
  });

  // High Terraced Rice Paddy (x: 360..536, y: TERRACE_Y) with sparkling irrigation water & lush golden-green shoots!
  if (paddyWater > 0.05) {
    ctx.fillStyle = "rgba(66, 194, 224, 0.78)";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(362, TERRACE_Y - 10, 174, 11, 4);
    ctx.fill();
    ctx.stroke();
  }

  // Lush swaying Northwest rice paddy clusters (thick outlined stalks + golden grain tips!)
  const drawRiceCluster = (cx, baseY, h, phase) => {
    const sw = Math.sin(time * 3.0 + phase) * 4.0;
    for (const [dx, tipDx, col] of [
      [-6, -12, "#558B2F"],
      [0, 1, "#7CB342"],
      [6, 12, "#689F38"],
    ]) {
      // Dark outline pass so stalks pop cleanly against green karst hills
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 5.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx + dx * 0.4, baseY);
      ctx.quadraticCurveTo(cx + dx + sw * 0.5, baseY - h * 0.58, cx + tipDx + sw, baseY - h);
      ctx.stroke();

      ctx.strokeStyle = col;
      ctx.lineWidth = 3.0;
      ctx.stroke();

      // Golden ripening rice grain ear at tip
      ctx.fillStyle = "#E6C245";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx + tipDx + sw, baseY - h - 2, 4.5, 2.4, dx * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  };

  for (let i = 0; i < 9; i++) {
    drawRiceCluster(376 + i * 19, TERRACE_Y - 4, 34 + (i % 2) * 5, i * 0.65);
  }
  for (let i = 0; i < 4; i++) {
    drawRiceCluster(554 + i * 16, 714, 26 + (i % 2) * 4, i * 0.9 + 2);
  }

  ctx.restore();
}

/**
 * Cutaway Stream Gorge & Rocky Earth Floor (`GROUND_Y = 860`, stream bed `946`)
 */
export function drawStreamBedAndEarth(ctx, theme, time) {
  ctx.save();

  const soilGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 460);
  soilGrad.addColorStop(0, "#8B5A34");
  soilGrad.addColorStop(0.32, "#734625");
  soilGrad.addColorStop(0.7, "#5A351B");
  soilGrad.addColorStop(1, "#412411");
  ctx.fillStyle = soilGrad;
  ctx.fillRect(-140, GROUND_Y, 2150, CANVAS_H + 800);

  // Carved rocky stream channel cavity (x: 640..1130, floor: STREAM_BED_Y = 946)
  ctx.fillStyle = "#5B4A38";
  ctx.beginPath();
  ctx.moveTo(640, GROUND_Y);
  ctx.lineTo(668, STREAM_BED_Y);
  ctx.lineTo(1110, STREAM_BED_Y);
  ctx.lineTo(1138, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Natural varied riverbed stones along stream bed (NEVER plain ovals!)
  drawDetailedRock(ctx, 704, STREAM_BED_Y - 5, 22, 10, 201, { style: "river", wet: false, rotation: -0.05 });
  drawDetailedRock(ctx, 828, STREAM_BED_Y - 6, 26, 11, 202, { style: "mossy", wet: false, rotation: 0.08 });
  drawDetailedRock(ctx, 970, STREAM_BED_Y - 5, 24, 10, 203, { style: "river", wet: false, rotation: -0.09 });
  drawDetailedRock(ctx, 1062, STREAM_BED_Y - 5, 20, 9, 204, { style: "river", wet: false, rotation: 0.06 });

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

  // Stream bank outline
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(640, GROUND_Y);
  ctx.lineTo(668, STREAM_BED_Y);
  ctx.lineTo(1110, STREAM_BED_Y);
  ctx.lineTo(1138, GROUND_Y);
  ctx.stroke();

  // Solid rocky + grassy LEFT shoreline ledge (x: 548..678, y: GROUND_Y) so Ông & Bà crouch firmly on real bank!
  ctx.fillStyle = "#6F4E30";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(540, GROUND_Y + 34);
  ctx.lineTo(548, GROUND_Y);
  ctx.lineTo(668, GROUND_Y);
  ctx.lineTo(682, GROUND_Y + 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  drawOrganicGrassEdge(ctx, 544, 672, GROUND_Y, theme, 1412, []);
  drawRockCluster(ctx, 646, GROUND_Y + 14, 72, 26, 4, 1415, { style: "mossy", wet: true });

  // Organic grassy right stream bank (x: 1132..1650)
  drawOrganicGrassEdge(ctx, 1130, 1680, GROUND_Y, theme, 1414, []);
  drawRockCluster(ctx, 1152, GROUND_Y + 12, 48, 22, 3, 1418, { style: "mossy", wet: true });

  ctx.restore();
}

/**
 * Stacked River Boulder Stone Weir (Đập xếp đá dồn nước xiết!) at WEIR_X = 748
 * Built from natural faceted multi-tier rocks (`drawRockCluster`) with moss & white water foam!
 */
export function drawStoneWeir(ctx, stoneCount = 7) {
  if (stoneCount <= 0) return;
  drawRockCluster(ctx, WEIR_X + 6, STREAM_BED_Y - 2, 112, 66, 7, 1407, {
    style: "mossy",
    wet: true,
    visibleCount: stoneCount,
  });
}

/**
 * Elevated Split-Bamboo Catch Trough & Long Aqueduct leading straight to the High Rice Terrace!
 */
export function drawBambooAqueduct(ctx, time, { flowStrength = 1 } = {}) {
  ctx.save();

  // Tall bamboo X-cradle support stilts holding the aqueduct pipe above the slope
  for (const [sx, topY, botY] of [
    [846, TROUGH_Y + 14, STREAM_BED_Y - 4],
    [702, 582, STREAM_BED_Y - 6],
    [575, 606, 720],
  ]) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(sx - 12, botY);
    ctx.lineTo(sx + 6, topY);
    ctx.moveTo(sx + 12, botY);
    ctx.lineTo(sx - 6, topY);
    ctx.stroke();

    ctx.strokeStyle = "#8C9B44";
    ctx.lineWidth = 5.2;
    ctx.stroke();
  }

  // Long sloping split-bamboo aqueduct channel from TROUGH_X (858, 554) -> Rice Terrace (465, 616)
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 18;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(TROUGH_X + 26, TROUGH_Y);
  ctx.lineTo(465, TERRACE_Y - 12);
  ctx.stroke();

  ctx.strokeStyle = "#B5A55B";
  ctx.lineWidth = 12.5;
  ctx.stroke();

  // Sparkling blue water flowing inside the split bamboo aqueduct!
  if (flowStrength > 0.08) {
    ctx.strokeStyle = "#4FC3F7";
    ctx.lineWidth = 6.5 * clamp(flowStrength, 0, 1);
    ctx.beginPath();
    ctx.moveTo(TROUGH_X + 20, TROUGH_Y - 2);
    ctx.lineTo(465, TERRACE_Y - 14);
    ctx.stroke();

    ctx.strokeStyle = "rgba(244, 252, 255, 0.85)";
    ctx.lineWidth = 2.4;
    ctx.setLineDash([12, 14]);
    ctx.lineDashOffset = time * 115; // flows RIGHT -> LEFT into the rice field!
    ctx.beginPath();
    ctx.moveTo(TROUGH_X + 20, TROUGH_Y - 3);
    ctx.lineTo(465, TERRACE_Y - 15);
    ctx.stroke();
    ctx.setLineDash([]);

    // Pouring waterfall arc emptying out of aqueduct straight into the rice terrace paddy!
    ctx.strokeStyle = "#4FC3F7";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(465, TERRACE_Y - 14);
    ctx.quadraticCurveTo(448, TERRACE_Y - 12, 444, TERRACE_Y - 2);
    ctx.stroke();

    const spCycle = (time * 2.4) % 1;
    drawWaterSplash(ctx, 444, TERRACE_Y - 4, spCycle, {
      dir: -1,
      scale: 0.55,
      color: "#DCF9FF",
    });
  }

  // Wide split-bamboo catch hopper right beside the top of the wheel!
  ctx.fillStyle = "#C4B464";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(TROUGH_X - 8, TROUGH_Y - 10, 52, 19, 6);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * GIANT 10m NORTHWEST BAMBOO WATERWHEEL (CỌN NƯỚC TÂY BẮC) — Hero Centerpiece!
 * - Counter-clockwise rotation driven by LEFT -> RIGHT rapids hitting bottom bamboo paddles!
 * - 12 beveled bamboo scoop tubes (`tubeMode = "angled"` 45° vs `"straight"` 90° flashback!)
 * - Concrete/stone riverbed footings under twin A-frame wooden axle supports!
 * - Wooden mortise-and-tenon hub + criss-crossed rattan lashing (ZERO iron nails!)
 * - Optional wooden flood-lock beam wedged through spokes (`lockedBeam = true`)
 * - Optional snapping spokes burst during flood warning (`snappingProgress > 0`)
 */
export function drawGiantWaterwheel(
  ctx,
  wheelAngle,
  time,
  {
    tubeMode = "angled", // "angled" (45°) | "straight" (90° flashback!)
    showAngleGuide = false, // 45° golden protractor during Hero Close-up #1
    showStraight90Guide = false, // 90° red/gold right-angle guide during Flashback!
    showNoNailBadge = false, // crossed-out iron nail badge during 41-44s
    showHubHighlight = false, // sparkling rattan/mortise highlight during Hero Close-up #2
    lockBeamSlide = 0, // 0..1 smooth animated wooden lock beam sliding into spokes!
    snappingProgress = 0, // 0..1 spokes flying off in wild flood (STAYS broken until flood ends!)
    driftProgress = 0, // 0..1 whole broken wheel tilting & drifting downstream in flood!
    pouringActive = true,
  } = {}
) {
  ctx.save();
  // Whole wheel + A-frame tilts and drifts downstream when shattered by flood (`54.0-56.0s`)!
  if (driftProgress > 0.005) {
    ctx.translate(WHEEL_X + driftProgress * 66, WHEEL_CY + driftProgress * 22);
    ctx.rotate(driftProgress * 0.24);
    ctx.translate(-WHEEL_X, -WHEEL_CY);
  }

  // 1. Back A-Frame Wooden Axle Support + Stone Footing in Riverbed
  drawAFrameSupport(ctx, WHEEL_X - 14, WHEEL_CY, STREAM_BED_Y, "#7A5230");

  // 2. Rotating Bamboo Wheel Assembly
  ctx.save();
  ctx.translate(WHEEL_X, WHEEL_CY);
  ctx.rotate(wheelAngle);

  const spokeCount = 12;

  // 12 Radiating Bamboo Spokes (nan tre)
  for (let i = 0; i < spokeCount; i++) {
    // Progressive permanent breakage during flood warning: 6 spokes snap off & STAY broken!
    const breakOrder = { 1: 0.12, 4: 0.22, 7: 0.34, 10: 0.46, 2: 0.60, 8: 0.72 };
    const isSnapped = breakOrder[i] != null && snappingProgress >= breakOrder[i];
    const a = (i / spokeCount) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);

    if (isSnapped) {
      // Jagged broken bamboo stub near hub
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 8.2;
      ctx.lineCap = "butt";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(44 + (i % 3) * 14, 0);
      ctx.stroke();
      ctx.strokeStyle = "#D4C072";
      ctx.lineWidth = 4.4;
      ctx.stroke();
      ctx.restore();
      continue;
    }

    // Outer bamboo spoke
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 8.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(WHEEL_R + 12, 0);
    ctx.stroke();

    ctx.strokeStyle = i % 2 === 0 ? "#B5A558" : "#9E9046";
    ctx.lineWidth = 4.4;
    ctx.stroke();

    // Woven bamboo paddle fin (phên tre đón nước) at rim tip!
    ctx.fillStyle = "#C9B664";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.roundRect(WHEEL_R - 14, -13, 28, 26, 3);
    ctx.fill();
    ctx.stroke();
    // Woven weave lines
    ctx.strokeStyle = "#7D6E34";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(WHEEL_R - 10, -5);
    ctx.lineTo(WHEEL_R + 10, -5);
    ctx.moveTo(WHEEL_R - 10, 5);
    ctx.lineTo(WHEEL_R + 10, 5);
    ctx.stroke();

    ctx.restore();
  }

  // Twin Concentric Bamboo Rim Hoops (vành cọn — shattering into broken arcs during flood!)
  for (const r of [WHEEL_R, WHEEL_R - 22]) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 9.5;
    ctx.beginPath();
    if (snappingProgress >= 0.55) {
      ctx.arc(0, 0, r, 0.72, Math.PI * 1.42);
    } else if (snappingProgress >= 0.15) {
      ctx.arc(0, 0, r, 0.35, Math.PI * 1.72);
    } else {
      ctx.arc(0, 0, r, 0, Math.PI * 2);
    }
    ctx.stroke();

    ctx.strokeStyle = r === WHEEL_R ? "#C8B868" : "#A8994D";
    ctx.lineWidth = 5.0;
    ctx.stroke();
  }

  // 12 Bamboo Scoop Tubes (45° beveled angled vs TRUE 90° radial perpendicular straight!)
  for (let i = 0; i < spokeCount; i++) {
    // Hide tubes attached to snapped rim sectors during flood break!
    if (snappingProgress >= 0.25 && (i === 1 || i === 4 || i === 7 || i === 10)) continue;
    if (snappingProgress >= 0.60 && (i === 0 || i === 11)) continue;

    const a = (i / spokeCount) * Math.PI * 2 + Math.PI / 12;
    const worldA = (((a + wheelAngle) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const holdsWater =
      pouringActive &&
      ((worldA >= 0 && worldA <= Math.PI * 0.56) || worldA >= Math.PI * 1.46);

    ctx.save();
    ctx.rotate(a);
    ctx.translate(WHEEL_R - 11, 0);

    if (tubeMode === "straight") {
      // TRUE 90° PERPENDICULAR RADIAL MOUNT (sticking rigidly straight out at 90° to the rim!)
      ctx.rotate(Math.PI * 0.5);
      ctx.fillStyle = "#95AA4A";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.roundRect(-8, -26, 16, 42, 2); // Rigid flat-cut upright 90° bamboo tube!
      ctx.fill();
      ctx.stroke();

      // Water trapped past top peak in wrong 90° tubes
      ctx.fillStyle = "#4FC3F7";
      ctx.beginPath();
      ctx.ellipse(0, -24, 6.5, 3.0, 0, 0, Math.PI * 2);
      ctx.fill();

      // Criss-cross rattan lashing
      ctx.strokeStyle = "#E6A832";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-9, -2);
      ctx.lineTo(9, 4);
      ctx.moveTo(-9, 7);
      ctx.lineTo(9, 13);
      ctx.stroke();
    } else {
      // 45° FORWARD-ANGLED BEVELED SCOOP TUBE (the authentic Northwest design!)
      ctx.rotate(-Math.PI * 0.25);

      ctx.fillStyle = "#8DA147";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-7.5, 16);
      ctx.lineTo(7.5, 16);
      ctx.lineTo(7.5, -16);
      ctx.lineTo(-7.5, -23); // crisp 45° beveled open mouth!
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (holdsWater) {
        ctx.fillStyle = "#4FC3F7";
        ctx.beginPath();
        ctx.ellipse(0, -16, 6.2, 4.2, -0.35, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = "#E6A832";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-8.5, -4);
      ctx.lineTo(8.5, 2);
      ctx.moveTo(-8.5, 5);
      ctx.lineTo(8.5, 11);
      ctx.stroke();
    }

    ctx.restore();
  }

  // Detailed Central Wooden Mortise-and-Tenon Hub + Criss-Crossed Rattan Binding!
  ctx.fillStyle = "#8C5A34";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.arc(0, 0, 31, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hardwood mortise peg squares + notched wooden wedges (chốt mộng gỗ)
  ctx.fillStyle = "#C68D53";
  ctx.beginPath();
  ctx.roundRect(-13, -13, 26, 26, 4);
  ctx.fill();
  ctx.stroke();

  // Criss-crossed woven golden rattan cords (dây mây) wrapping the mortise!
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 5.6;
  for (let k = 0; k < 4; k++) {
    const ka = (k / 4) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ka) * -28, Math.sin(ka) * -28);
    ctx.lineTo(Math.cos(ka) * 28, Math.sin(ka) * 28);
    ctx.stroke();
  }
  ctx.strokeStyle = "#F0BA42";
  ctx.lineWidth = 3.2;
  for (let k = 0; k < 4; k++) {
    const ka = (k / 4) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ka) * -28, Math.sin(ka) * -28);
    ctx.lineTo(Math.cos(ka) * 28, Math.sin(ka) * 28);
    ctx.stroke();
  }
  // Center wooden dowel pin (chốt gỗ cứng — không đinh sắt!)
  ctx.fillStyle = "#5D3A20";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore(); // End rotating wheel

  // 3. Front A-Frame Wooden Axle Support + Stone Footing in Riverbed
  drawAFrameSupport(ctx, WHEEL_X + 12, WHEEL_CY, STREAM_BED_Y, "#9C693D");

  // 4. Pouring Waterfall Arc at Top of Wheel (12 o'clock -> Catch Trough at TROUGH_X, TROUGH_Y!)
  if (pouringActive && tubeMode === "angled" && lockBeamSlide < 0.7 && snappingProgress < 0.1) {
    ctx.save();
    ctx.strokeStyle = "#4FC3F7";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(WHEEL_X - 8, WHEEL_CY - WHEEL_R + 6);
    ctx.quadraticCurveTo(WHEEL_X - 36, WHEEL_CY - WHEEL_R - 8, TROUGH_X + 18, TROUGH_Y - 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(244, 252, 255, 0.85)";
    ctx.lineWidth = 3.2;
    ctx.setLineDash([8, 10]);
    ctx.lineDashOffset = time * 120;
    ctx.stroke();
    ctx.setLineDash([]);

    const topSplash = (time * 3.0) % 1;
    drawWaterSplash(ctx, TROUGH_X + 18, TROUGH_Y - 4, topSplash, {
      dir: -1,
      scale: 0.62,
      color: "#E0F7FA",
    });
    ctx.restore();
  }

  // 5. Heavy Wooden Flood-Lock Beam sliding smoothly into spokes right from Ông's hands (`49.4-52.5s`)!
  if (lockBeamSlide > 0.02) {
    ctx.save();
    const bx = lerp(1098, 1008, lockBeamSlide);
    const by = lerp(765, 753, lockBeamSlide);
    ctx.translate(bx, by);
    ctx.rotate(lerp(0.06, 0.14, lockBeamSlide));
    drawWoodPlanks(ctx, -84, -11, 168, 22, {
      color: "#7E4E29",
      vertical: false,
      count: 2,
      grain: true,
    });
    ctx.restore();
  }

  // 6. Wild Speed Arcs + Continuous Flying Broken Bamboo Spokes & Impact Star (`53.3-56.0s`)!
  if (snappingProgress > 0.06) {
    // Looping burst progress so flying splinters stay vivid through 55.8s!
    const fly = clamp((snappingProgress - 0.08) / 0.92, 0, 1);

    // Swirling white motion-blur speed arcs around wildly spinning rim!
    ctx.save();
    ctx.translate(WHEEL_X, WHEEL_CY);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.82)";
    ctx.lineWidth = 4.6;
    ctx.lineCap = "round";
    for (let s = 0; s < 3; s++) {
      const sa = -time * 5.6 + s * 2.1;
      ctx.beginPath();
      ctx.arc(0, 0, WHEEL_R + 18 + s * 9, sa, sa + 1.15);
      ctx.stroke();
    }
    ctx.restore();

    // Comic yellow-orange CRACK impact star burst pulsing at break zone!
    const sx = WHEEL_X + 76;
    const sy = WHEEL_CY - 122;
    ctx.save();
    ctx.translate(sx, sy);
    const stSc = 0.95 + Math.sin(time * 24) * 0.16;
    ctx.scale(stSc, stSc);
    ctx.fillStyle = "#FFCA28";
    ctx.strokeStyle = "#D84315";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let p = 0; p < 12; p++) {
      const ang = (p / 12) * Math.PI * 2;
      const rad = p % 2 === 0 ? 34 : 15;
      if (p === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Flying broken bamboo spokes & wooden paddle chunks (2 staggered bursts so 54.4s & 55.0s both pop!)
    for (const [vx, vy, vr, len, phase] of [
      [155, -145, 5.4, 86, 0.0],
      [-130, -165, -6.2, 82, 0.08],
      [95, -205, 4.9, 76, 0.22],
      [-85, -135, -4.5, 72, 0.35],
      [130, -175, 5.8, 68, 0.50],
    ]) {
      const localFly = ((fly * 1.45 + phase) % 1.0);
      const localA = 1 - smoothstep(0.78, 1.0, localFly);
      ctx.save();
      ctx.globalAlpha = localA;
      ctx.translate(
        WHEEL_X + vx * localFly,
        WHEEL_CY - 48 + vy * localFly + 185 * localFly * localFly
      );
      ctx.rotate(vr * localFly);
      ctx.fillStyle = "#C8B868";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(-len * 0.5, -5.5, len, 11, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // 7B. FLASHBACK OVERLAY: Red/Amber 90° Perpendicular Right-Angle Guide (`32.5-36.6s`)!
  if (showStraight90Guide) {
    const gx = WHEEL_X + WHEEL_R - 18;
    const gy = WHEEL_CY - 64;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.strokeStyle = "#FF5252";
    ctx.lineWidth = 4.2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    // Vertical tangent rim reference + horizontal perpendicular 90° tube axis!
    ctx.moveTo(0, 38);
    ctx.lineTo(0, -48);
    ctx.moveTo(0, 0);
    ctx.lineTo(66, 0);
    ctx.stroke();
    ctx.setLineDash([]);
    // Crisp right-angle square symbol `∟`!
    ctx.strokeStyle = "#FFEA00";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(18, -18);
    ctx.lineTo(18, 0);
    ctx.stroke();

    // Bold 90° warning badge
    ctx.fillStyle = "#FF5252";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(26, -46, 62, 32, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = CREAM_WHITE;
    ctx.font = "900 20px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("90°", 57, -30);
    ctx.restore();
  }

  // 7. HERO CLOSE-UP #1 OVERLAY: Crisp Golden 45° Angle Protractor right beside the beveled scoop tube!
  if (showAngleGuide) {
    const gx = WHEEL_X + WHEEL_R - 4;
    const gy = WHEEL_CY - 38;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.strokeStyle = "#FFEA00";
    ctx.lineWidth = 4.2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(64, 0);
    ctx.moveTo(0, 0);
    ctx.lineTo(48, -48);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(0, 0, 42, -Math.PI * 0.25, 0);
    ctx.stroke();

    // Crisp larger 45° callout badge
    ctx.fillStyle = "#FFCA28";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(38, -42, 62, 32, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.font = "900 20px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("45°", 69, -26);
    ctx.restore();
  }

  // 8. HERO CLOSE-UP #2 OVERLAY: Sparkling highlight on Wooden Mortise & Rattan Hub!
  if (showHubHighlight) {
    ctx.save();
    ctx.translate(WHEEL_X, WHEEL_CY);
    ctx.strokeStyle = "#FFEA00";
    ctx.lineWidth = 4.2;
    ctx.setLineDash([9, 6]);
    ctx.lineDashOffset = -time * 30;
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 4 crisp golden sparkle ticks emphasizing tight rattan lashing & hardwood mortise
    ctx.strokeStyle = "#FFF176";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    for (let s = 0; s < 4; s++) {
      const sa = Math.PI * 0.25 + (s * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(sa) * 54, Math.sin(sa) * 54);
      ctx.lineTo(Math.cos(sa) * 68, Math.sin(sa) * 68);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 9. Crossed-Out Rusty Iron Nail Icon (`41.2-44.2s`: ZERO iron nails!)
  if (showNoNailBadge) {
    ctx.save();
    ctx.translate(WHEEL_X + 150, WHEEL_CY - 125);
    ctx.fillStyle = CREAM_WHITE;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Iron nail silhouette
    ctx.fillStyle = "#78909C";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.1;
    ctx.fillRect(-13, -16, 26, 7);
    ctx.strokeRect(-13, -16, 26, 7);
    ctx.beginPath();
    ctx.moveTo(-4, -9);
    ctx.lineTo(4, -9);
    ctx.lineTo(0, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Red prohibition slash
    ctx.strokeStyle = "#E53935";
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.moveTo(-21, -21);
    ctx.lineTo(21, 21);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawAFrameSupport(ctx, x, hubY, bedY, color) {
  ctx.save();
  // Stone riverbed footing pier (Rule 2: never floating legs!)
  ctx.fillStyle = "#8C958E";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(x - 56, bedY - 10, 112, 22, 6);
  ctx.fill();
  ctx.stroke();

  // Twin angled hardwood A-frame legs
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 42, bedY - 4);
  ctx.lineTo(x, hubY);
  ctx.lineTo(x + 42, bedY - 4);
  ctx.stroke();

  ctx.strokeStyle = color;
  ctx.lineWidth = 8.5;
  ctx.stroke();
  ctx.restore();
}

/**
 * Carrying Yoke & 2 Sloshing Wooden Water Buckets (Hook: Ông hauling water uphill!)
 */
export function drawWaterYoke(ctx, x, shoulderY, time) {
  const bob = Math.sin(time * 10) * 3.5;
  ctx.save();
  ctx.translate(x, shoulderY + bob);
  ctx.rotate(-0.18);

  // Curved bamboo shoulder pole (đòn gánh)
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 8.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-54, 8);
  ctx.quadraticCurveTo(0, -10, 54, 8);
  ctx.stroke();
  ctx.strokeStyle = "#C4A85B";
  ctx.lineWidth = 4.5;
  ctx.stroke();

  // 2 hanging wooden buckets sloshing water
  for (const bx of [-48, 48]) {
    const sw = Math.sin(time * 10 + bx) * 0.14;
    ctx.save();
    ctx.translate(bx, 8);
    ctx.rotate(sw);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 22);
    ctx.stroke();

    ctx.fillStyle = "#B68052";
    ctx.beginPath();
    ctx.moveTo(-13, 22);
    ctx.lineTo(13, 22);
    ctx.lineTo(10, 44);
    ctx.lineTo(-10, 44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sloshing blue water top + animated spilling droplets!
    ctx.fillStyle = "#4FC3F7";
    ctx.beginPath();
    ctx.ellipse(0, 23, 11, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    const dropP = (time * 3.5 + (bx > 0 ? 0.5 : 0)) % 1;
    ctx.fillStyle = "#81D4FA";
    ctx.beginPath();
    ctx.arc(Math.sin(sw * 6) * 9, 17 - dropP * 9 + dropP * dropP * 14, 2.8 * (1 - dropP * 0.5), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Rhythmic Wave-by-Wave Delayed Waterfall Dump (`ào – ào – ào` synced to each passing 90° tube!)
 * NEVER hangs as a static hose in mid-air!
 */
export function drawDrenchStream(ctx, ongX, ongY, wheelAngle, progress, time) {
  if (progress <= 0.01 || progress >= 0.99) return;
  const masterAlpha = smoothstep(0, 0.08, progress) * (1 - smoothstep(0.90, 1, progress));

  // Sync each splash wave cleanly to every passing bamboo tube (~1.45 waves/sec!)
  const waveCycle = (((-wheelAngle * 12) / (Math.PI * 2) + 0.15) % 1 + 1) % 1;

  // Source at 1 o'clock on the wheel rim -> target right on Ông's head!
  const x0 = WHEEL_X + 76;
  const y0 = WHEEL_CY - WHEEL_R + 24;
  const cx = ongX - 18;
  const cy = ongY - 198;
  const x1 = ongX;
  const y1 = ongY - 148;

  const evalQuad = (t) => {
    const u = 1 - t;
    return [
      u * u * x0 + 2 * u * t * cx + t * t * x1,
      u * u * y0 + 2 * u * t * cy + t * t * y1,
    ];
  };

  ctx.save();
  ctx.globalAlpha = masterAlpha;

  // Phase 1 (0.00 -> 0.72): Fresh discrete gush travels along the parabola from tube mouth -> Ông's head!
  if (waveCycle < 0.74) {
    const headT = clamp(waveCycle / 0.42, 0, 1);
    const tailT = clamp((waveCycle - 0.24) / 0.50, 0, 1);
    if (headT > tailT + 0.03) {
      const steps = 14;
      ctx.strokeStyle = "#29B6F6";
      ctx.lineWidth = 14.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const tt = lerp(tailT, headT, i / steps);
        const [px, py] = evalQuad(tt);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.strokeStyle = "rgba(240, 252, 255, 0.88)";
      ctx.lineWidth = 5.0;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const tt = lerp(tailT, headT, i / steps);
        const [px, py] = evalQuad(tt);
        if (i === 0) ctx.moveTo(px, py - 2);
        else ctx.lineTo(px, py - 2);
      }
      ctx.stroke();
    }
  }

  // Phase 2 (0.34 -> 0.96): Impact splash explosion + dripping water beads right off Ông's hat & shoulders!
  if (waveCycle >= 0.34) {
    const hitP = clamp((waveCycle - 0.34) / 0.62, 0, 1);
    drawWaterSplash(ctx, ongX, ongY - 148, hitP, { dir: 1, scale: 1.05, color: "#B3E5FC" });
    drawWaterSplash(ctx, ongX, ongY - 148, hitP, { dir: -1, scale: 1.05, color: "#E1F5FE" });

    // Dripping water streams running off Ông's drenched clothes
    ctx.fillStyle = "#4FC3F7";
    for (let d = 0; d < 5; d++) {
      const dp = (hitP + d * 0.17) % 1;
      const dx = ongX + (d - 2) * 14;
      const dy = ongY - 135 + dp * 110;
      ctx.beginPath();
      ctx.ellipse(dx, dy, 2.8, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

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
