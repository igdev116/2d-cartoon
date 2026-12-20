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
  drawDetailedRock,
} from "../../../src/assets/textures.js";

export const SAND_YARD_CX = 405;
export const CHAT_CX = 920;
export const PAN_CX = 1365;
export const TEA_HUT_X = 1585;

const EARTH_SPECKS = (() => {
  const rng = mulberry32(2001);
  const list = [];
  for (let i = 0; i < 66; i++) {
    list.push({
      x: 40 + rng() * 1720,
      y: GROUND_Y + 26 + rng() * 340,
      rx: 7 + rng() * 15,
      ry: 4 + rng() * 7,
      rot: rng() * Math.PI,
      tone: rng() > 0.5 ? "rgba(44, 30, 18, 0.30)" : "rgba(176, 134, 92, 0.22)",
    });
  }
  return list;
})();

/**
 * Authentic leaning Coastal Coconut Palm (`cây dừa biển`) — curved ringed trunk + swaying feathery fronds reaching high into sky!
 */
function drawCoastalCoconutPalm(ctx, x, footY, { scale = 1, lean = 1, seed = 1, time = 0 } = {}) {
  const sway = Math.sin(time * 1.8 + seed) * 6 * scale;
  const h = 345 * scale;
  const topX = x + lean * 68 * scale + sway;
  const topY = footY - h;
  const midX = x + lean * 24 * scale + sway * 0.4;
  const midY = footY - h * 0.52;

  ctx.save();
  // Curved palm trunk (tapered organic silhouette)
  ctx.fillStyle = "#8D6E63";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(x - 11 * scale, footY + 4);
  ctx.quadraticCurveTo(midX - 8 * scale, midY, topX - 5 * scale, topY);
  ctx.lineTo(topX + 5 * scale, topY);
  ctx.quadraticCurveTo(midX + 9 * scale, midY, x + 13 * scale, footY + 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Horizontal trunk growth rings
  ctx.strokeStyle = "#5D4037";
  ctx.lineWidth = 1.8;
  for (let r = 1; r <= 7; r++) {
    const t = r / 8;
    const rx = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * midX + t * t * topX;
    const ry = (1 - t) * (1 - t) * footY + 2 * (1 - t) * t * midY + t * t * topY;
    const rw = lerp(10, 5, t) * scale;
    ctx.beginPath();
    ctx.moveTo(rx - rw, ry);
    ctx.lineTo(rx + rw, ry - 2);
    ctx.stroke();
  }

  // Sweeping feathery coconut palm fronds fanning gracefully into upper sky!
  const fronds = [
    { ang: -2.65, len: 122, droop: 46, col: "#3D8348" },
    { ang: -2.05, len: 112, droop: 30, col: "#4C9956" },
    { ang: -1.20, len: 108, droop: 28, col: "#57A860" },
    { ang: -0.45, len: 124, droop: 48, col: "#448F4E" },
    { ang: 0.18, len: 102, droop: 52, col: "#377641" },
    { ang: -3.05, len: 98, droop: 54, col: "#377641" },
  ];
  for (let i = 0; i < fronds.length; i++) {
    const f = fronds[i];
    const w = Math.sin(time * 2.1 + seed + i * 0.7) * 0.05;
    const a = f.ang + w;
    const ex = topX + Math.cos(a) * f.len * scale;
    const ey = topY + Math.sin(a) * f.len * scale + f.droop * scale;
    const cx1 = topX + Math.cos(a) * f.len * 0.55 * scale;
    const cy1 = topY + Math.sin(a) * f.len * 0.55 * scale - 18 * scale;

    ctx.fillStyle = f.col;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(cx1, cy1 - 14 * scale, ex, ey);
    ctx.quadraticCurveTo(cx1, cy1 + 18 * scale, topX, topY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Cluster of 3 green coastal coconuts right beneath crown
  ctx.fillStyle = "#689F38";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  for (const [ox, oy] of [[-7, 8], [7, 9], [0, 14]]) {
    ctx.beginPath();
    ctx.arc(topX + ox * scale, topY + oy * scale, 7.5 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Soft multi-layered feathery Coastal Casuarina Windbreak (`rặng phi lao tán mềm nhiều lớp`) — ZERO Christmas triangles!
 */
function drawSoftCasuarinaTree(ctx, x, footY, scale = 1, seed = 1, time = 0) {
  const sway = Math.sin(time * 1.6 + seed) * 5 * scale;
  const h = 315 * scale;
  ctx.save();
  // Organic slender coastal trunk
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 10 * scale;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, footY + 4);
  ctx.quadraticCurveTo(x + sway * 0.35, footY - h * 0.5, x + sway, footY - h * 0.88);
  ctx.stroke();
  ctx.strokeStyle = "#795548";
  ctx.lineWidth = 6 * scale;
  ctx.stroke();

  // Soft billowing layered foliage puffs (organic rounded wind-swept canopy!)
  const clusters = [
    { ox: -28, oy: -0.48, rx: 46, ry: 34, col: "#3D7E4E" },
    { ox: 26, oy: -0.52, rx: 48, ry: 34, col: "#448A56" },
    { ox: 0, oy: -0.62, rx: 56, ry: 40, col: "#4E9860" },
    { ox: -22, oy: -0.76, rx: 42, ry: 32, col: "#57A368" },
    { ox: 20, oy: -0.78, rx: 40, ry: 30, col: "#529D64" },
    { ox: 2, oy: -0.92, rx: 42, ry: 34, col: "#62B072" },
  ];
  for (const c of clusters) {
    const cx = x + c.ox * scale + sway * (-c.oy);
    const cy = footY + h * c.oy;
    ctx.fillStyle = c.col;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(cx, cy, c.rx * scale, c.ry * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Coastal Nam Định Salt Field Skyline:
 * - Distant turquoise East Sea + horizon sailboats cleanly positioned AWAY from characters
 * - Red-and-White Lighthouse grounded solidly on a rocky breakwater island (ZERO floating!)
 * - Salt Warehouse grounded solidly down to `GROUND_Y` with brick foundation plinth (ZERO floating!)
 * - Tall Coastal Coconut Palms & Soft Layered Casuarina Trees (ZERO Christmas triangles!)
 */
export function drawCoastalSaltFieldBackdrop(ctx, theme, time) {
  ctx.save();

  // 1. Distant turquoise East Sea horizon band (`y: GROUND_Y - 118 .. GROUND_Y`)
  const seaGrad = ctx.createLinearGradient(0, GROUND_Y - 118, 0, GROUND_Y);
  seaGrad.addColorStop(0, "#4FC3F7");
  seaGrad.addColorStop(1, "#29B6F6");
  ctx.fillStyle = seaGrad;
  ctx.fillRect(-260, GROUND_Y - 118, 2260, 122);

  // Subtle sunlit ocean wave glints
  ctx.strokeStyle = "rgba(255, 252, 240, 0.45)";
  ctx.lineWidth = 2.5;
  ctx.lineCap = "round";
  for (let i = 0; i < 14; i++) {
    const wx = 80 + i * 125 + Math.sin(time * 2 + i) * 14;
    const wy = GROUND_Y - 88 + (i % 3) * 24;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + 38, wy);
    ctx.stroke();
  }

  // Distant coastal sailboats positioned SAFELY away from any character hands (ZERO tangent collisions!)
  for (const [bx0, by0] of [[105, GROUND_Y - 112], [1005, GROUND_Y - 110]]) {
    const bx = bx0 + Math.sin(time * 0.65 + bx0) * 6;
    ctx.fillStyle = "#8D5B30";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(bx - 16, by0);
    ctx.lineTo(bx + 16, by0);
    ctx.lineTo(bx + 11, by0 + 7);
    ctx.lineTo(bx - 11, by0 + 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = CREAM_WHITE;
    ctx.beginPath();
    ctx.moveTo(bx - 2, by0 - 2);
    ctx.lineTo(bx - 2, by0 - 30);
    ctx.lineTo(bx + 12, by0 - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 2. Iconic Nam Định Red-and-White Striped Lighthouse grounded SOLIDLY on a Rocky Breakwater Island (`x = 670`)!
  const lx = 670;
  const ly = GROUND_Y - 76;
  // Rocky breakwater jetty island rising cleanly out of the ocean water!
  ctx.fillStyle = "#6D7B84";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(lx - 66, ly + 18);
  ctx.quadraticCurveTo(lx - 48, ly - 10, lx, ly - 6);
  ctx.quadraticCurveTo(lx + 48, ly - 10, lx + 68, ly + 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  drawDetailedRock(ctx, lx - 38, ly + 10, 22, 12, 2091, { style: "cliff" });
  drawDetailedRock(ctx, lx + 34, ly + 11, 24, 13, 2092, { style: "cliff" });
  // White foaming sea waves lapping against the breakwater rocks
  ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(lx - 74, ly + 19);
  ctx.quadraticCurveTo(lx, ly + 14 + Math.sin(time * 3) * 2, lx + 74, ly + 19);
  ctx.stroke();

  // Lighthouse concrete base plinth + striped tower
  ctx.fillStyle = "#CFD8DC";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.fillRect(lx - 32, ly - 12, 64, 18);
  ctx.strokeRect(lx - 32, ly - 12, 64, 18);

  ctx.fillStyle = CREAM_WHITE;
  ctx.beginPath();
  ctx.moveTo(lx - 26, ly - 10);
  ctx.lineTo(lx - 15, ly - 182);
  ctx.lineTo(lx + 15, ly - 182);
  ctx.lineTo(lx + 26, ly - 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#E53935";
  ctx.fillRect(lx - 21, ly - 74, 42, 32);
  ctx.fillRect(lx - 17, ly - 144, 34, 30);
  ctx.stroke();
  ctx.fillStyle = "#FFD54F";
  ctx.fillRect(lx - 13, ly - 208, 26, 26);
  ctx.strokeRect(lx - 13, ly - 208, 26, 26);
  ctx.fillStyle = "#E53935";
  ctx.beginPath();
  ctx.arc(lx, ly - 208, 16, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3. Coastal Salt Warehouse (`kho muối mái ngói`, `x = 1090..1246`) — GROUNDED SOLIDLY TO `GROUND_Y` (ZERO floating!)
  // Brick foundation plinth sitting squarely on the coastal grass/soil dike
  drawBrickSurface(ctx, 1094, GROUND_Y - 26, 152, 30, {
    baseColor: "#9E4B32",
    altColor: "#7F3924",
    brickW: 20,
    brickH: 10,
  });
  // Timber walls resting squarely on the brick plinth (`GROUND_Y - 178` down to `GROUND_Y - 24`)
  drawWoodPlanks(ctx, 1102, GROUND_Y - 178, 136, 154, {
    color: "#E6D2A8",
    altColor: "#DAC496",
    vertical: true,
    count: 7,
    grain: true,
  });
  // Wooden warehouse door & small coastal shutter window for authentic detail
  ctx.fillStyle = "#8D5B30";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.fillRect(1148, GROUND_Y - 106, 44, 80);
  ctx.strokeRect(1148, GROUND_Y - 106, 44, 80);
  drawTiledRoof(ctx, 1084, GROUND_Y - 248, 172, 76, {
    color: "#C45430",
    shadeColor: "#923B20",
    rows: 4,
    slope: 22,
    ridge: true,
  });

  // 4. Authentic Coastal Flora (Coconut Palms + Soft Layered Casuarina Windbreaks — ZERO Christmas triangles!)
  drawCoastalCoconutPalm(ctx, 162, GROUND_Y - 6, { scale: 1.06, lean: 1, seed: 11, time });
  drawSoftCasuarinaTree(ctx, 248, GROUND_Y - 8, 0.86, 12, time);
  drawCoastalCoconutPalm(ctx, 608, GROUND_Y - 6, { scale: 0.96, lean: -0.9, seed: 13, time });
  drawSoftCasuarinaTree(ctx, 1045, GROUND_Y - 8, 0.88, 14, time);
  drawCoastalCoconutPalm(ctx, 1682, GROUND_Y - 6, { scale: 1.08, lean: -1, seed: 15, time });

  // 5. Coastal Salt-Field Earth Cutaway (`GROUND_Y = 860`, deep dark band at `y >= 1030` for sleek Bottom Hook `y = 1070`!)
  const soilGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 420);
  soilGrad.addColorStop(0, "#967452");
  soilGrad.addColorStop(0.28, "#745538");
  soilGrad.addColorStop(0.65, "#4E3622");
  soilGrad.addColorStop(1, "#302012");
  ctx.fillStyle = soilGrad;
  ctx.fillRect(-260, GROUND_Y, 2260, CANVAS_H + 600);

  ctx.fillStyle = "rgba(28, 18, 10, 0.28)";
  ctx.fillRect(-260, GROUND_Y + 170, 2260, 200);

  for (const p of EARTH_SPECKS) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.tone;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Organic grass dike edging with clean openings for Zone A black sand bed & Zone C white salt drying pan!
  drawOrganicGrassEdge(ctx, -180, 1820, GROUND_Y, theme, 2020, [
    [SAND_YARD_CX - 175, SAND_YARD_CX + 175],
    [PAN_CX - 150, PAN_CX + 150],
  ]);

  drawDetailedRock(ctx, SAND_YARD_CX - 186, GROUND_Y - 4, 18, 10, 2041, { style: "mossy" });
  drawDetailedRock(ctx, PAN_CX - 160, GROUND_Y - 4, 19, 10, 2042, { style: "river" });

  ctx.restore();
}

/**
 * ZONE A (`SAND_YARD_CX = 405`): Wide Dark Volcanic-Grey Coastal Black Sand Drying Yard (`bãi cát đen`)!
 * - `spreadProgress` (`0..1`): black sand spreads smoothly outward across bare pale yard as Ông pushes/pulls the rake!
 * - `wetGloss` (`0..1`): darkens & glistens as BOTH Ông & Bà ladle seawater across the sand!
 */
export function drawBlackSandYard(
  ctx,
  time,
  { spreadProgress = 1.0, wetGloss = 0, saltFrosted = 0 } = {}
) {
  const cx = SAND_YARD_CX;
  ctx.save();

  // Bare dry compacted coastal clay yard base underneath
  ctx.fillStyle = "#B89A78";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(cx - 172, GROUND_Y - 12, 344, 24, 9);
  ctx.fill();
  ctx.stroke();

  // Spread dark black sand layer expanding dynamically with `spreadProgress`!
  const spreadW = 340 * clamp(spreadProgress, 0.18, 1.0);
  ctx.fillStyle = wetGloss > 0.2 ? "#3A3330" : "#544A44";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(cx - 170, GROUND_Y - 12, spreadW, 23, 8);
  ctx.fill();
  ctx.stroke();

  // Wet seawater shimmer gloss across dark sand when watering!
  if (wetGloss > 0.05) {
    ctx.fillStyle = `rgba(79, 195, 247, ${0.46 * wetGloss})`;
    ctx.beginPath();
    ctx.roundRect(cx - 160, GROUND_Y - 8, (spreadW - 18), 14, 6);
    ctx.fill();
  }

  // Sparkling salt frost / dark sand texture specks across spread area
  const rng = mulberry32(2055);
  for (let i = 0; i < 44; i++) {
    const sx = cx - 156 + rng() * Math.max(40, spreadW - 24);
    const sy = GROUND_Y - 7 + rng() * 14;
    ctx.fillStyle = saltFrosted > 0.25 && i % 2 === 0 ? "#FFFFFF" : "#2D2724";
    ctx.beginPath();
    ctx.arc(sx, sy, saltFrosted > 0.25 && i % 2 === 0 ? 2.4 : 2.0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Side mound of black sand on the left (shrinks slightly as it gets raked out!)
  const pileH = lerp(62, 42, clamp(spreadProgress, 0, 1));
  ctx.fillStyle = "#463D38";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx - 164, GROUND_Y - 10);
  ctx.quadraticCurveTo(cx - 118, GROUND_Y - pileH, cx - 68, GROUND_Y - 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Small seawater irrigation ditch on left (`x: 155..222`)
  ctx.fillStyle = "#29B6F6";
  ctx.beginPath();
  ctx.roundRect(cx - 245, GROUND_Y - 4, 66, 22, 6);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * ZONE B (`CHAT_CX = 920`): Authentic Nam Định Sedge-Lined Brick Filter Box (`chạt lọc lót cói`)
 * + Wooden Step-Stool on Left so Ông pours salty sand FROM ABOVE into the open mouth!
 */
export function drawFilterBoxChat(
  ctx,
  time,
  { sandFill = 0.85, brineFlow = false, showStepStool = false } = {}
) {
  const cx = CHAT_CX;
  ctx.save();

  // Optional low wooden step-stool on left (`cx - 148 .. cx - 96`) so Ông stands elevated to pour from ABOVE!
  if (showStepStool) {
    drawWoodPlanks(ctx, cx - 152, GROUND_Y - 26, 60, 10, { color: "#B67C42", vertical: false, count: 1, grain: false });
    drawWoodPlanks(ctx, cx - 144, GROUND_Y - 16, 10, 18, { color: "#8D5B30", vertical: true, count: 1, grain: false });
    drawWoodPlanks(ctx, cx - 110, GROUND_Y - 16, 10, 18, { color: "#8D5B30", vertical: true, count: 1, grain: false });
  }

  // Sunken brick brine collection basin underneath (`x: cx-60..cx+60`)
  drawBrickSurface(ctx, cx - 60, GROUND_Y - 24, 120, 42, {
    baseColor: "#9E4B32",
    altColor: "#7E3924",
    brickW: 18,
    brickH: 10,
  });
  ctx.fillStyle = "#4DD0E1";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(cx - 50, GROUND_Y - 18, 100, 26, 4);
  ctx.fill();
  ctx.stroke();

  // Sturdy wooden support legs standing firmly on `GROUND_Y`
  drawWoodPlanks(ctx, cx - 76, GROUND_Y - 92, 14, 94, { color: "#8D5B30", vertical: true, count: 1, grain: false });
  drawWoodPlanks(ctx, cx + 62, GROUND_Y - 92, 14, 94, { color: "#8D5B30", vertical: true, count: 1, grain: false });

  // Main brick-and-timber filtering hopper (`chạt lọc`)
  drawBrickSurface(ctx, cx - 84, GROUND_Y - 162, 168, 76, {
    baseColor: "#B55638",
    altColor: "#944228",
    brickW: 20,
    brickH: 11,
  });

  // Golden woven sedge mat (`chiếu cói sạch`) visible along upper rim
  ctx.fillStyle = "#E4C16B";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.fillRect(cx - 76, GROUND_Y - 166, 152, 9);
  ctx.strokeRect(cx - 76, GROUND_Y - 166, 152, 9);

  // Mound of salty black sand heaped inside the filter box (grows dynamically `0.35 -> 0.95`!)
  if (sandFill > 0.08) {
    const h = 44 * clamp(sandFill, 0.12, 1.0);
    ctx.fillStyle = "#4A413C";
    ctx.beginPath();
    ctx.moveTo(cx - 70, GROUND_Y - 166);
    ctx.quadraticCurveTo(cx, GROUND_Y - 166 - h, cx + 70, GROUND_Y - 166);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    for (const [ox, oy] of [[-32, -10], [-8, -22], [18, -16], [38, -8], [2, -8]]) {
      ctx.beginPath();
      ctx.arc(cx + ox, GROUND_Y - 166 + oy * sandFill, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Bamboo drain spout pouring crystal-clear `nước chạt` ONLY after watering (`brineFlow === true`)!
  ctx.fillStyle = "#C8A658";
  ctx.fillRect(cx - 8, GROUND_Y - 86, 16, 18);
  ctx.strokeRect(cx - 8, GROUND_Y - 86, 16, 18);
  if (brineFlow) {
    ctx.strokeStyle = "#80DEEA";
    ctx.lineWidth = 6.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx, GROUND_Y - 68);
    ctx.lineTo(cx, GROUND_Y - 16);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * ZONE C (`PAN_CX = 1365`, `TEA_HUT_X = 1585`):
 * - Thatched Tea Shelter with real Bamboo Tea Table + Teapot + Sitting Stool (so Ông really SITS!)
 * - Lime-Cement Evaporation Pan with Brine Shimmer, Solar Evaporation Steam, Sparkling White Salt Pyramid & Melting Salt Foam!
 */
export function drawSaltDryingPanAndTeaHut(
  ctx,
  time,
  {
    saltHeight = 1.0,
    puddleSpread = 0,
    evapSteam = 0, // `34.2–36.2s`: rising white solar evaporation vapor wisps + sunbeams!
    meltFoam = 0, // `45.4–47.4s`: splashing white foam & salt melt rivulets under downpour!
  } = {}
) {
  const cx = PAN_CX;
  ctx.save();

  // 1. Thatched Coastal Tea Shelter (`chòi uống trà`, `TEA_HUT_X = 1585`)
  const hx = TEA_HUT_X;
  drawWoodPlanks(ctx, hx - 62, GROUND_Y - 164, 11, 166, { color: "#8D5B30", vertical: true, count: 1, grain: false });
  drawWoodPlanks(ctx, hx + 52, GROUND_Y - 164, 11, 166, { color: "#8D5B30", vertical: true, count: 1, grain: false });
  // Palm-thatch roof
  ctx.fillStyle = "#D4A84E";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(hx - 82, GROUND_Y - 154);
  ctx.lineTo(hx - 50, GROUND_Y - 210);
  ctx.lineTo(hx + 52, GROUND_Y - 210);
  ctx.lineTo(hx + 84, GROUND_Y - 154);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Low bamboo tea table (left side of shelter) + teapot
  drawWoodPlanks(ctx, hx - 46, GROUND_Y - 46, 54, 10, { color: "#C8A658", vertical: false, count: 1, grain: false });
  drawWoodPlanks(ctx, hx - 40, GROUND_Y - 36, 8, 36, { color: "#9C7B3C", vertical: true, count: 1, grain: false });
  drawWoodPlanks(ctx, hx - 6, GROUND_Y - 36, 8, 36, { color: "#9C7B3C", vertical: true, count: 1, grain: false });
  ctx.fillStyle = "#8C5230";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.ellipse(hx - 19, GROUND_Y - 56, 12, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Low bamboo sitting stool on the right side of shelter (`hx + 22`) so Ông sits comfortably!
  drawWoodPlanks(ctx, hx + 8, GROUND_Y - 34, 38, 9, { color: "#B67C42", vertical: false, count: 1, grain: false });
  drawWoodPlanks(ctx, hx + 12, GROUND_Y - 25, 7, 25, { color: "#8D5B30", vertical: true, count: 1, grain: false });
  drawWoodPlanks(ctx, hx + 35, GROUND_Y - 25, 7, 25, { color: "#8D5B30", vertical: true, count: 1, grain: false });

  // 2. Smooth Lime-Cement Evaporation Pan (`ô phơi muối`, `cx - 146 .. cx + 146`)
  ctx.fillStyle = "#CFD8DC";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(cx - 146, GROUND_Y - 14, 292, 24, 7);
  ctx.fill();
  ctx.stroke();

  // Glistening clear brine / melted salty puddle covering pan!
  if (puddleSpread > 0.04) {
    ctx.fillStyle = "rgba(79, 195, 247, 0.78)";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(cx, GROUND_Y - 8, 130 * clamp(puddleSpread, 0.15, 1), 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.80)";
    ctx.lineWidth = 2.0;
    const r = 18 + ((time * 32) % 36);
    ctx.beginPath();
    ctx.ellipse(cx - 16, GROUND_Y - 8, r, r * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Rising white solar evaporation steam wisps & full-height sunbeam shaft (`34.2–36.2s`!)
  if (evapSteam > 0.05) {
    ctx.save();
    // Slanted warm golden sunlight beam reaching seamlessly from upper sun down onto the pan!
    const sunBeam = ctx.createLinearGradient(cx + 220, GROUND_Y - 760, cx, GROUND_Y - 12);
    sunBeam.addColorStop(0, `rgba(255, 238, 88, ${0.34 * evapSteam})`);
    sunBeam.addColorStop(1, `rgba(255, 238, 88, ${0.06 * evapSteam})`);
    ctx.fillStyle = sunBeam;
    ctx.beginPath();
    ctx.moveTo(cx + 120, GROUND_Y - 760);
    ctx.lineTo(cx + 310, GROUND_Y - 760);
    ctx.lineTo(cx + 110, GROUND_Y - 10);
    ctx.lineTo(cx - 110, GROUND_Y - 10);
    ctx.closePath();
    ctx.fill();

    // Wavy rising white evaporation vapor trails!
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.82 * evapSteam})`;
    ctx.lineWidth = 3.6;
    ctx.lineCap = "round";
    for (let i = 0; i < 5; i++) {
      const vx = cx - 80 + i * 40;
      const p = (time * 0.95 + i * 0.21) % 1;
      const vy = GROUND_Y - 26 - p * 125;
      const w = Math.sin(time * 6 + i * 1.4) * 8;
      ctx.beginPath();
      ctx.moveTo(vx, vy + 28);
      ctx.quadraticCurveTo(vx + w, vy + 14, vx - w * 0.7, vy);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. SPARKLING SNOW-WHITE SALT PYRAMID (grows `0 -> 1`, MELTS `1 -> 0` in downpour — STRICT STATE CONTINUITY!)
  if (saltHeight > 0.04) {
    const h = 114 * clamp(saltHeight, 0, 1);
    const w = 118 * (0.45 + 0.55 * clamp(saltHeight, 0, 1));
    const tracePyr = () => {
      ctx.beginPath();
      ctx.moveTo(cx - w, GROUND_Y - 10);
      ctx.quadraticCurveTo(cx - w * 0.35, GROUND_Y - 10 - h * 0.85, cx, GROUND_Y - 10 - h);
      ctx.quadraticCurveTo(cx + w * 0.35, GROUND_Y - 10 - h * 0.85, cx + w, GROUND_Y - 10);
      ctx.closePath();
    };
    tracePyr();
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.save();
    tracePyr();
    ctx.clip();
    ctx.fillStyle = "#DCEEF5";
    ctx.beginPath();
    ctx.moveTo(cx, GROUND_Y - 10 - h);
    ctx.lineTo(cx + w + 10, GROUND_Y - 10);
    ctx.lineTo(cx + 12, GROUND_Y - 10);
    ctx.closePath();
    ctx.fill();
    // Subtle sculpted salt slope facets
    ctx.strokeStyle = "rgba(144, 184, 204, 0.55)";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(cx - 8, GROUND_Y - 10 - h * 0.85);
    ctx.lineTo(cx - w * 0.45, GROUND_Y - 12);
    ctx.moveTo(cx + 6, GROUND_Y - 10 - h * 0.75);
    ctx.lineTo(cx + w * 0.52, GROUND_Y - 12);
    ctx.stroke();
    ctx.restore();
    tracePyr();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Sparkling 4-point star glints on snow-white pyramid when sunny!
    if (saltHeight > 0.65 && puddleSpread < 0.3) {
      for (const [gx, gy, ph] of [[cx - 28, GROUND_Y - 10 - h * 0.52, 0], [cx + 18, GROUND_Y - 10 - h * 0.72, 1.5]]) {
        const sc = 0.6 + 0.5 * Math.sin(time * 6 + ph);
        ctx.save();
        ctx.translate(gx, gy);
        ctx.scale(sc, sc);
        ctx.fillStyle = "#FFF59D";
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -11);
        ctx.lineTo(3, -3);
        ctx.lineTo(11, 0);
        ctx.lineTo(3, 3);
        ctx.lineTo(0, 11);
        ctx.lineTo(-3, 3);
        ctx.lineTo(-11, 0);
        ctx.lineTo(-3, -3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    // Active white salt-melt splashes & dissolving foam bubbles around base when hammered by rain (`45.4–47.4s`)!
    if (meltFoam > 0.05) {
      ctx.save();
      ctx.fillStyle = "rgba(255, 255, 255, 0.90)";
      ctx.strokeStyle = "#81D4FA";
      ctx.lineWidth = 1.8;
      for (let m = 0; m < 8; m++) {
        const mp = (time * 3.2 + m * 0.31) % 1;
        const side = m % 2 === 0 ? -1 : 1;
        const fx = cx + side * (22 + m * 12 + mp * 26);
        const fy = GROUND_Y - 14 - Math.sin(mp * Math.PI) * 26;
        ctx.beginPath();
        ctx.arc(fx, fy, 4.5 * (1 - mp * 0.5), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  ctx.restore();
}

/**
 * Mandatory Script Cast: Coastal Salt-Farmer Neighbor (`bác hàng xóm diêm dân đội nón lá`)
 * Supports active `pull_tarp` (reaching cleanly to stretch the giant blue tarp) & `laugh_point`!
 */
export function drawCoastalNeighbor(
  ctx,
  x,
  footY,
  time,
  { shirt = "#43A047", facing = 1, armMode = "laugh_point", targetX = null, targetY = null, phase = 0 } = {}
) {
  const bob = Math.sin(time * (armMode === "pull_tarp" ? 7.5 : 10) + phase) * 3;
  ctx.save();
  ctx.translate(x, footY + bob);
  ctx.scale(facing, 1);

  // Dark trousers
  ctx.fillStyle = "#37474F";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.fillRect(-12, -44, 10, 44);
  ctx.strokeRect(-12, -44, 10, 44);
  ctx.fillRect(2, -44, 10, 44);
  ctx.strokeRect(2, -44, 10, 44);

  // Long-sleeve salt farmer shirt
  ctx.fillStyle = shirt;
  ctx.beginPath();
  ctx.roundRect(-18, -96, 36, 54, 10);
  ctx.fill();
  ctx.stroke();

  // Dynamic arm (`pull_tarp` gripping raised tarp edge vs `laugh_point` pointing toward Ông!)
  let hx = 36;
  let hy = -72 + bob;
  if (armMode === "pull_tarp" && targetX != null && targetY != null) {
    hx = clamp((targetX - x) * facing, -48, 48);
    hy = clamp(targetY - (footY + bob), -116, -42);
  }
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(12, -84);
  ctx.lineTo(hx, hy);
  ctx.stroke();
  ctx.strokeStyle = shirt;
  ctx.lineWidth = 5.5;
  ctx.stroke();
  ctx.fillStyle = "#F5D0B5";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(hx, hy, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head + expression + Conical Palm Hat (`nón lá`)
  ctx.fillStyle = "#F5D0B5";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, -116, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (armMode === "pull_tarp") {
    // Focused determined eyes while pulling tarp quickly!
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-6, -118, 2.8, 0, Math.PI * 2);
    ctx.arc(6, -118, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(1, -108, 4.5, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  } else {
    // Joyful laughing `^ ^` eyes & open laughing mouth!
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(-6, -118, 4, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(6, -118, 4, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.fillStyle = "#C62828";
    ctx.beginPath();
    ctx.arc(1, -108, 5.8, 0, Math.PI);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = "#E6C778";
  ctx.beginPath();
  ctx.moveTo(-30, -126);
  ctx.lineTo(0, -152);
  ctx.lineTo(30, -126);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}
