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
  drawMicrobe,
  drawDetailedRock,
} from "../../../src/assets/textures.js";

export const STILL_STOVE_X = 785;
export const CONDENSER_X = 932;
export const JUG_X = 1034;
export const PIGPEN_CX = 1425;
export const TROUGH_CX = 1425;
export const BIOGAS_CX = 1395;
export const GATE_X = 1225;

const SOIL_PEBBLES = (() => {
  const rng = mulberry32(1901);
  const list = [];
  for (let i = 0; i < 65; i++) {
    const x = 40 + rng() * 1720;
    const y = GROUND_Y + 26 + rng() * 340;
    if (x > 1280 && x < 1510 && y > 885 && y < 1035) continue;
    list.push({
      x,
      y,
      rx: 7 + rng() * 15,
      ry: 4 + rng() * 7,
      rot: rng() * Math.PI,
      tone: rng() > 0.5 ? "rgba(42, 24, 12, 0.28)" : "rgba(176, 118, 72, 0.22)",
    });
  }
  return list;
})();

/**
 * Draw authentic multi-layered flickering tongue flame INSIDE dark brick arch hearth (ZERO neon dots!)
 */
export function drawHearthFlame(ctx, cx, baseY, time, { blue = false, scale = 1.0 } = {}) {
  const flick = Math.sin(time * 22) * 3.5;
  const sway = Math.cos(time * 15) * 2.5;
  const outerCol = blue ? "#0091EA" : "#FF6D00";
  const midCol = blue ? "#40C4FF" : "#FFAB00";
  const coreCol = blue ? "#E0F7FA" : "#FFF59D";

  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  // Dark arched hearth opening (`clip` keeps flame 100% INSIDE the brick furnace mouth!)
  ctx.beginPath();
  ctx.arc(0, 0, 26, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = "#22130D";
  ctx.fill();
  ctx.save();
  ctx.clip();

  // Outer multi-tongue flame
  const tongues = [
    [-11, 18 + flick * 0.7, 9],
    [0, 25 + flick, 12],
    [11, 17 - flick * 0.6, 9],
  ];
  ctx.fillStyle = outerCol;
  for (const [ox, h, w] of tongues) {
    ctx.beginPath();
    ctx.moveTo(ox - w, 2);
    ctx.quadraticCurveTo(ox - w * 0.5, -h * 0.55, ox + sway * 0.6, -h);
    ctx.quadraticCurveTo(ox + w * 0.5, -h * 0.55, ox + w, 2);
    ctx.closePath();
    ctx.fill();
  }
  // Mid bright flame
  ctx.fillStyle = midCol;
  ctx.beginPath();
  ctx.moveTo(-13, 2);
  ctx.quadraticCurveTo(-6, -12, sway * 0.4, -(19 + flick * 0.7));
  ctx.quadraticCurveTo(6, -12, 13, 2);
  ctx.closePath();
  ctx.fill();
  // Hot incandescent inner core
  ctx.fillStyle = coreCol;
  ctx.beginPath();
  ctx.moveTo(-7, 2);
  ctx.quadraticCurveTo(0, -(11 + flick * 0.4), 7, 2);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
  // Crisp hearth arch outline
  ctx.beginPath();
  ctx.arc(0, 0, 26, Math.PI, Math.PI * 2);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();
}

/**
 * Main Outdoor Farm Ground + Arched Brick Biogas Pit with Spiky Green Bacteria & Falling Manure!
 */
export function drawFarmGroundAndBiogasPit(
  ctx,
  theme,
  time,
  { biogasActive = false, manureDrop = 0, showBacteria = false } = {}
) {
  ctx.save();

  drawBackdropBananaAndFoliage(ctx, 130, GROUND_Y, 0.92, 19, time);
  drawBackdropBananaAndFoliage(ctx, 635, GROUND_Y, 0.86, 28, time);
  drawBackdropBananaAndFoliage(ctx, 1175, GROUND_Y, 0.90, 37, time);
  drawBackdropBananaAndFoliage(ctx, 1630, GROUND_Y, 1.02, 45, time);

  // Wooden village fence across outdoor farm
  ctx.fillStyle = "#B88952";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  for (const [fx0, fx1] of [[650, 1155], [1240, 1620]]) {
    ctx.fillRect(fx0, GROUND_Y - 56, fx1 - fx0, 8);
    ctx.strokeRect(fx0, GROUND_Y - 56, fx1 - fx0, 8);
    ctx.fillRect(fx0, GROUND_Y - 30, fx1 - fx0, 8);
    ctx.strokeRect(fx0, GROUND_Y - 30, fx1 - fx0, 8);
    for (let px = fx0 + 18; px < fx1; px += 52) {
      ctx.fillRect(px, GROUND_Y - 70, 9, 70);
      ctx.strokeRect(px, GROUND_Y - 70, 9, 70);
    }
  }

  // Deep Rich Earth Cutaway (`GROUND_Y = 860`, dark bottom zone for sleek Bottom Hook `y = 1070`!)
  const soilGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 420);
  soilGrad.addColorStop(0, "#8B5836");
  soilGrad.addColorStop(0.32, "#6E4326");
  soilGrad.addColorStop(0.68, "#4E2E18");
  soilGrad.addColorStop(1, "#341E0F");
  ctx.fillStyle = soilGrad;
  ctx.fillRect(-260, GROUND_Y, 2260, CANVAS_H + 600);

  ctx.fillStyle = "rgba(32, 16, 8, 0.25)";
  ctx.fillRect(-260, GROUND_Y + 175, 2260, 190);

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

  // --- UNDERGROUND ARCHED RED-BRICK BIOGAS PIT (`BIOGAS_CX = 1395`, `y: 894..1016`) ---
  const domeX = BIOGAS_CX - 94;
  const domeY = GROUND_Y + 34;
  const domeW = 188;
  const domeH = 122;

  // Underground Gas Pipeline running LEFT from Biogas Dome into Zone B Stove burner!
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(BIOGAS_CX - 65, domeY + 26);
  ctx.lineTo(STILL_STOVE_X, domeY + 26);
  ctx.lineTo(STILL_STOVE_X, GROUND_Y - 4);
  ctx.stroke();

  ctx.strokeStyle = biogasActive ? "#26C6DA" : "#607D8B";
  ctx.lineWidth = 8.5;
  ctx.stroke();

  if (biogasActive) {
    ctx.strokeStyle = "#E0F7FA";
    ctx.lineWidth = 4.2;
    ctx.setLineDash([12, 14]);
    ctx.lineDashOffset = time * 115;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();

  // Arched Red-Brick Biogas Dome (centered cleanly at `BIOGAS_CX, domeY + 58`!)
  drawBrickSurface(ctx, BIOGAS_CX, domeY + 58, domeW, domeH, {
    baseColor: "#B35234",
    altColor: "#923E25",
    arched: true,
    archRx: domeW * 0.5 - 6,
    archRy: 52,
  });

  // Interior cutaway chamber inside Biogas Dome (manure slurry + spiky green bacteria + glowing yellow/cyan gas bubbles!)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(domeX + 14, domeY + domeH - 10);
  ctx.lineTo(domeX + 14, domeY + 58);
  ctx.ellipse(BIOGAS_CX, domeY + 58, domeW * 0.5 - 14, 46, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(domeX + domeW - 14, domeY + domeH - 10);
  ctx.closePath();
  ctx.fillStyle = "#2E2421";
  ctx.fill();
  ctx.clip();

  // Brown organic manure slurry bottom
  ctx.fillStyle = "#5D4037";
  ctx.fillRect(domeX + 10, domeY + 74, domeW - 20, 48);

  if (showBacteria) {
    // Spiky green anaerobic bacteria munching manure releasing methane!
    for (const [bx, by, ph] of [
      [BIOGAS_CX - 46, domeY + 88, 0.2],
      [BIOGAS_CX - 2, domeY + 94, 1.8],
      [BIOGAS_CX + 42, domeY + 86, 3.3],
    ]) {
      drawMicrobe(ctx, bx, by, 10.5, time, { type: "bacteria", color: "#66BB6A", phase: ph });
    }
  }

  if (biogasActive) {
    const gasGrad = ctx.createLinearGradient(0, domeY + 12, 0, domeY + 76);
    gasGrad.addColorStop(0, "rgba(0, 229, 255, 0.52)");
    gasGrad.addColorStop(1, "rgba(255, 238, 88, 0.16)");
    ctx.fillStyle = gasGrad;
    ctx.fillRect(domeX + 10, domeY + 10, domeW - 20, 66);

    for (let i = 0; i < 9; i++) {
      const bp = (time * 1.2 + i * 0.12) % 1;
      const bx = BIOGAS_CX - 54 + ((i * 23) % 108) + Math.sin(time * 4 + i) * 5;
      const by = domeY + 82 - bp * 60;
      ctx.fillStyle = i % 2 === 0 ? "#FFF176" : "#80DEEA";
      ctx.beginPath();
      ctx.arc(bx, by, 4.2 + (i % 2) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Vertical manure chute from pigpen floor straight down into Biogas Pit!
  ctx.fillStyle = "#78909C";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.fillRect(BIOGAS_CX + 38, GROUND_Y - 4, 18, 48);
  ctx.strokeRect(BIOGAS_CX + 38, GROUND_Y - 4, 18, 48);

  if (manureDrop > 0.05) {
    for (let m = 0; m < 2; m++) {
      const mp = (time * 1.5 + m * 0.5) % 1;
      ctx.fillStyle = "#5D4037";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(BIOGAS_CX + 47, GROUND_Y + 4 + mp * 70, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  drawOrganicGrassEdge(ctx, -180, 1780, GROUND_Y, theme, 1919, []);
  drawDetailedRock(ctx, 608, GROUND_Y - 4, 17, 10, 1941, { style: "mossy" });
  drawDetailedRock(ctx, 1185, GROUND_Y - 4, 19, 10, 1942, { style: "mossy" });

  ctx.restore();
}

/**
 * Cute Characterized Steam / Alcohol Vapor Puff (`happy` | `cold` | `suitcase`)!
 */
export function drawVaporPuff(ctx, x, y, time, { mode = "happy", scale = 1.0 } = {}) {
  const shiver = mode === "cold" ? Math.sin(time * 54) * 2.5 : 0;
  ctx.save();
  ctx.translate(x + shiver, y);
  ctx.scale(scale, scale);

  if (mode === "suitcase") {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-12, 6);
    ctx.lineTo(-18, 16);
    ctx.stroke();
    ctx.fillStyle = "#B67338";
    ctx.beginPath();
    ctx.roundRect(-27, 15, 18, 13, 3);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12, 2);
    ctx.lineTo(22, -10 + Math.sin(time * 14) * 4);
    ctx.stroke();
  }

  ctx.fillStyle = mode === "cold" ? "#81D4FA" : CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(-8, 2, 9, 0, Math.PI * 2);
  ctx.arc(8, 2, 9, 0, Math.PI * 2);
  ctx.arc(0, -5, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-8, 2, 7.5, 0, Math.PI * 2);
  ctx.arc(8, 2, 7.5, 0, Math.PI * 2);
  ctx.arc(0, -5, 8.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(-4, -2, 1.8, 0, Math.PI * 2);
  ctx.arc(4, -2, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  if (mode === "cold") {
    ctx.moveTo(-5, 4);
    ctx.lineTo(-2.5, 2.0);
    ctx.lineTo(0, 4);
    ctx.lineTo(2.5, 2.0);
    ctx.lineTo(5, 4);
  } else {
    ctx.arc(0, 1, 3.8, 0.15 * Math.PI, 0.85 * Math.PI);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * ZONE B: Distillery Shed, True Multi-Layer Hearth Flame, Cold-Water Coil, License, Suitcase Vapors & Bran/Greens!
 */
export function drawDistilleryShedAndStill(
  ctx,
  time,
  {
    blueFlame = false,
    distillActive = true,
    openBoilHem = false,
    mixBranGreens = false, // `38.6–39.9s`: tilted CÁM sack + fresh green veggies cascading into pot!
    jugFill = 0.65,
    showLicenseScroll = false,
    licenseStampP = 0,
    showNoFirewood = false, // `53.0–54.7s`: crossed-out firewood bundle sliding away (`KHỎI CỦI!`)
  } = {}
) {
  ctx.save();

  drawWoodPlanks(ctx, 704, GROUND_Y - 235, 13, 235, { color: "#8D5B30", vertical: true, count: 1, grain: false });
  drawWoodPlanks(ctx, 1084, GROUND_Y - 235, 13, 235, { color: "#8D5B30", vertical: true, count: 1, grain: false });

  const traceRoof = () => {
    ctx.beginPath();
    ctx.moveTo(676, GROUND_Y - 224);
    ctx.lineTo(718, GROUND_Y - 294);
    ctx.lineTo(1082, GROUND_Y - 294);
    ctx.lineTo(1124, GROUND_Y - 224);
    ctx.closePath();
  };
  traceRoof();
  ctx.fillStyle = "#D4A84E";
  ctx.fill();
  ctx.save();
  traceRoof();
  ctx.clip();
  ctx.strokeStyle = "#A47B2C";
  ctx.lineWidth = 2.0;
  for (let rx = 696; rx <= 1110; rx += 22) {
    ctx.beginPath();
    ctx.moveTo(rx, GROUND_Y - 294);
    ctx.lineTo(rx - 14, GROUND_Y - 222);
    ctx.stroke();
  }
  ctx.restore();
  traceRoof();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.stroke();

  // Brick Stove with REAL multi-layered flame burning INSIDE the brick arch!
  const sx = STILL_STOVE_X;
  drawBrickSurface(ctx, sx - 48, GROUND_Y - 62, 96, 62, {
    baseColor: "#B54E2E",
    altColor: "#923B20",
    brickW: 20,
    brickH: 11,
  });
  drawHearthFlame(ctx, sx, GROUND_Y, time, { blue: blueFlame, scale: 1.0 });

  // Cauldron Pot (Cutaway Mash Window)
  ctx.fillStyle = "#546E7A";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(sx - 50, GROUND_Y - 134);
  ctx.lineTo(sx + 50, GROUND_Y - 134);
  ctx.quadraticCurveTo(sx + 46, GROUND_Y - 60, sx, GROUND_Y - 60);
  ctx.quadraticCurveTo(sx - 46, GROUND_Y - 60, sx - 50, GROUND_Y - 134);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#EFE4C8";
  ctx.beginPath();
  ctx.roundRect(sx - 38, GROUND_Y - 116, 76, 46, 12);
  ctx.fill();
  ctx.stroke();
  for (let b = 0; b < 4; b++) {
    const bp = (time * 1.9 + b * 0.27) % 1;
    ctx.fillStyle = CREAM_WHITE;
    ctx.beginPath();
    ctx.arc(sx - 24 + b * 16, GROUND_Y - 78 - bp * 30, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  if (openBoilHem) {
    if (mixBranGreens) {
      // `38.6–39.9s`: Tilted CÁM sack pouring golden bran + fresh green chopped veggies falling straight into pot!
      ctx.save();
      ctx.translate(sx + 58, GROUND_Y - 194);
      ctx.rotate(-0.55);
      ctx.fillStyle = "#D4A86A";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-24, -22, 48, 44, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.font = "900 13px 'Arial Rounded MT Bold', Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("CÁM", 0, 5);
      ctx.restore();

      for (let i = 0; i < 8; i++) {
        const p = (time * 2.1 + i * 0.14) % 1;
        const bx = sx + 22 - p * 34 + (i % 3) * 8;
        const by = GROUND_Y - 178 + p * 60;
        ctx.fillStyle = i % 2 === 0 ? "#FFD54F" : "#43A047";
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        if (i % 2 === 0) ctx.arc(bx, by, 4.2, 0, Math.PI * 2);
        else ctx.ellipse(bx, by, 8.5, 4.5, p * 2.5 + i, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else {
      // MINI-BURST #2 (`37.6s / 38.1s`): Smiling alcohol-vapor puffs carrying brown suitcases flying UP!
      for (let i = 0; i < 5; i++) {
        const vp = (time * 0.42 + i * 0.20) % 1;
        const vx = sx + 12 - vp * 110 + Math.sin(time * 3.5 + i * 1.4) * 12;
        const vy = GROUND_Y - 148 - vp * 208;
        drawVaporPuff(ctx, vx, vy, time + i, { mode: "suitcase", scale: 0.98 });
      }
    }
  } else {
    // Copper Distillation Dome Lid + Cold-Water Condenser Tank (`CONDENSER_X = 932`)
    ctx.fillStyle = "#C66B36";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(sx, GROUND_Y - 134, 48, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#7D4E2A";
    ctx.fillRect(CONDENSER_X - 48, GROUND_Y - 148, 96, 148);
    ctx.strokeRect(CONDENSER_X - 48, GROUND_Y - 148, 96, 148);
    ctx.fillStyle = "#81D4FA";
    ctx.fillRect(CONDENSER_X - 40, GROUND_Y - 138, 80, 130);
    ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
    for (const [ix, iy, rot] of [[CONDENSER_X + 24, GROUND_Y - 122, 0.25], [CONDENSER_X - 24, GROUND_Y - 26, -0.3]]) {
      ctx.save();
      ctx.translate(ix, iy + Math.sin(time * 2.5 + ix) * 2.5);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.roundRect(-8, -8, 16, 16, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    const tracePipe = () => {
      ctx.beginPath();
      ctx.moveTo(sx, GROUND_Y - 180);
      ctx.lineTo(CONDENSER_X, GROUND_Y - 180);
      ctx.lineTo(CONDENSER_X, GROUND_Y - 128);
      ctx.lineTo(CONDENSER_X - 26, GROUND_Y - 108);
      ctx.lineTo(CONDENSER_X + 26, GROUND_Y - 86);
      ctx.lineTo(CONDENSER_X - 26, GROUND_Y - 64);
      ctx.lineTo(CONDENSER_X + 26, GROUND_Y - 42);
      ctx.lineTo(JUG_X, GROUND_Y - 36);
    };
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    tracePipe();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 22;
    ctx.stroke();
    tracePipe();
    ctx.strokeStyle = "#F2D3B8";
    ctx.lineWidth = 16;
    ctx.stroke();
    ctx.restore();

    // Clear Glass Wine Jug (`JUG_X = 1034`) filling visibly from 10% -> 95%!
    ctx.fillStyle = "#E0F2F1";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(JUG_X - 20, GROUND_Y - 42, 40, 42, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(128, 222, 234, 0.90)";
    const fh = 32 * clamp(jugFill, 0.1, 0.94);
    ctx.fillRect(JUG_X - 17, GROUND_Y - fh - 3, 34, fh);

    if (distillActive) {
      for (const offset of [0, 0.34, 0.68]) {
        const p = (time * 0.48 + offset) % 1;
        if (p < 0.36) {
          const u = p / 0.36;
          drawVaporPuff(ctx, lerp(sx + 8, CONDENSER_X, u), GROUND_Y - 180, time, { mode: "happy", scale: 0.84 });
        } else if (p < 0.78) {
          const u = (p - 0.36) / 0.42;
          const cy = lerp(GROUND_Y - 122, GROUND_Y - 52, u);
          const cx = CONDENSER_X + Math.sin(u * Math.PI * 3.5) * 20;
          drawVaporPuff(ctx, cx, cy, time, { mode: "cold", scale: 0.82 });
        } else {
          const u = (p - 0.78) / 0.22;
          const dx = lerp(CONDENSER_X + 28, JUG_X, u);
          const dy = lerp(GROUND_Y - 40, GROUND_Y - 14, u);
          ctx.fillStyle = "#E0F7FA";
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.ellipse(dx, dy, 4.8, 7.0, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    }
  }

  // Official License Scroll cleanly to the RIGHT of condenser (ZERO overlap with water tank!)
  if (showLicenseScroll) {
    ctx.save();
    ctx.translate(1078, GROUND_Y - 126);
    ctx.fillStyle = CREAM_WHITE;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.roundRect(-72, -92, 144, 178, 6);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#C8A04A";
    ctx.lineWidth = 2.2;
    ctx.strokeRect(-64, -84, 128, 162);

    ctx.fillStyle = "#C62828";
    ctx.font = "900 17px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("GIẤY PHÉP", 0, -52);
    ctx.fillStyle = OUTLINE;
    ctx.font = "900 16px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.fillText("NẤU RƯỢU", 0, -30);
    ctx.fillStyle = "#BDBDBD";
    for (let l = 0; l < 3; l++) ctx.fillRect(-48, -10 + l * 15, 96, 5);

    if (licenseStampP > 0.05) {
      const sc = lerp(1.8, 1.0, clamp(licenseStampP, 0, 1));
      ctx.save();
      ctx.translate(18, 44);
      ctx.rotate(-0.22);
      ctx.scale(sc, sc);
      ctx.strokeStyle = "#D32F2F";
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#D32F2F";
      ctx.font = "900 13px 'Arial Rounded MT Bold', Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("DUYỆT!", 0, 1);
      ctx.restore();
    }
    ctx.restore();
  }

  // Crossed-out Firewood Bundle (`KHỎI CỦI!`) at `53.0–54.7s`!
  if (showNoFirewood) {
    ctx.save();
    ctx.translate(sx - 110, GROUND_Y - 170);
    ctx.fillStyle = CREAM_WHITE;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Stacked mini firewood logs
    ctx.fillStyle = "#8D5B30";
    ctx.lineWidth = 2.0;
    for (const [lx, ly] of [[-12, 8], [12, 8], [0, -8]]) {
      ctx.beginPath();
      ctx.roundRect(lx - 13, ly - 6, 26, 12, 4);
      ctx.fill();
      ctx.stroke();
    }
    ctx.strokeStyle = "#E53935";
    ctx.lineWidth = 5.4;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.moveTo(-22, -22);
    ctx.lineTo(22, 22);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Expressive Farm Pig supporting 5 states:
 * `"normal" | "drunk" (clearly flipped legs-up + spiral @ eyes + blush!) | "fat" (1.42x chubby!) | "sick" | "ghost" (dashed red empty outline!)`
 */
export function drawFarmPig(ctx, x, footY, time, { state = "normal", scale = 1.0, phase = 0, showZzz = false } = {}) {
  if (state === "ghost") {
    // STRICT STATE CONTINUITY: Pigpen TRULY EMPTY — only dashed red ghost silhouette!
    ctx.save();
    ctx.translate(x, footY - 26);
    ctx.scale(scale, scale);
    ctx.strokeStyle = "rgba(229, 57, 53, 0.78)";
    ctx.fillStyle = "rgba(255, 235, 238, 0.25)";
    ctx.lineWidth = 2.6;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(28, -4, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    return;
  }

  const isDrunk = state === "drunk";
  const isSick = state === "sick";
  const bodyCol = isSick ? "#B5D98E" : "#F8A5B8";

  ctx.save();
  ctx.translate(x, footY);
  ctx.scale(scale, scale);

  if (isDrunk) {
    // Raised clearly ABOVE trough rim & FLIPPED 180° with all 4 pink trotters kicking in the air!
    ctx.translate(0, -48);
    ctx.rotate(Math.PI + Math.sin(time * 4.5 + phase) * 0.08);
    ctx.translate(0, 20);
  }

  // Trotter legs (kicking visibly in the air when upside-down!)
  const kick = isDrunk ? Math.sin(time * 10 + phase) * 4 : 0;
  ctx.fillStyle = isSick ? "#94BA6C" : "#E8879D";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.fillRect(-26, -15 + kick, 10, 17);
  ctx.strokeRect(-26, -15 + kick, 10, 17);
  ctx.fillRect(-12, -14 - kick, 10, 16);
  ctx.strokeRect(-12, -14 - kick, 10, 16);
  ctx.fillRect(10, -14 + kick, 10, 16);
  ctx.strokeRect(10, -14 + kick, 10, 16);
  ctx.fillRect(22, -15 - kick, 10, 17);
  ctx.strokeRect(22, -15 - kick, 10, 17);

  // Curly pigtail
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(-38, -32, 6, 0, Math.PI * 1.6);
  ctx.stroke();

  // Plump round body
  const breathe = Math.sin(time * 4 + phase) * 1.6;
  ctx.fillStyle = bodyCol;
  ctx.beginPath();
  ctx.ellipse(0, -32, 36, 23 + breathe, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Ears & head
  ctx.beginPath();
  ctx.moveTo(16, -46);
  ctx.lineTo(20, -62);
  ctx.lineTo(29, -49);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(28, -36, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Snout
  ctx.fillStyle = isSick ? "#9CC274" : "#F48FB1";
  ctx.beginPath();
  ctx.ellipse(42, -33, 8, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(40, -33, 1.5, 0, Math.PI * 2);
  ctx.arc(44, -33, 1.5, 0, Math.PI * 2);
  ctx.fill();

  if (isSick) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(26, -42);
    ctx.lineTo(32, -36);
    ctx.moveTo(32, -42);
    ctx.lineTo(26, -36);
    ctx.stroke();
  } else if (isDrunk) {
    // Deep rosy drunk blush cheek + dizzy spiral `@` eye!
    ctx.fillStyle = "rgba(255, 64, 96, 0.72)";
    ctx.beginPath();
    ctx.arc(24, -28, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 3.5; a += 0.35) {
      const r = a * 0.55;
      const sx = 29 + Math.cos(a + time * 6) * r;
      const sy = -39 + Math.sin(a + time * 6) * r;
      if (a === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  } else {
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(29, -40, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // ONLY show `Zzz` when explicitly enabled (strictly OFF during daytime!)
  if (isDrunk && showZzz) {
    const zp = (time * 0.9 + phase) % 1;
    ctx.save();
    ctx.fillStyle = "#FFF59D";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.font = "900 18px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.globalAlpha = 1 - zp * 0.7;
    ctx.strokeText("Zzz", x + 12 + zp * 14, footY - 82 - zp * 28);
    ctx.fillText("Zzz", x + 12 + zp * 14, footY - 82 - zp * 28);
    ctx.restore();
  }
}

/**
 * Backyard Rooster (`con gà ăn ké`):
 * - `mode = "idle" | "peck" (pecking trough tipsy!) | "rooftop_crow" (huge Ò Ó O!!! + sound rings) | "guard" (green pith helmet on barrier!)`
 */
export function drawRooster(ctx, x, y, time, { mode = "idle", facing = 1 } = {}) {
  const bob = mode === "rooftop_crow" ? Math.sin(time * 18) * 3 : Math.sin(time * 3) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(facing, 1);

  if (mode === "peck") {
    ctx.rotate(0.45 + Math.sin(time * 12) * 0.18);
  }

  // Tail feathers
  ctx.fillStyle = "#2E7D32";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.ellipse(-18, -22, 13, 6, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Body
  ctx.fillStyle = "#E65100";
  ctx.beginPath();
  ctx.ellipse(0, -16, 17, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = "#FF8F00";
  ctx.beginPath();
  ctx.arc(13, -30, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (mode === "guard") {
    // Iconic green military pith helmet (`mũ cối xanh`) for barrier guard gag!
    ctx.fillStyle = "#558B2F";
    ctx.beginPath();
    ctx.arc(13, -36, 11, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-1, -37, 28, 4.5);
    ctx.strokeRect(-1, -37, 28, 4.5);
    // Stern brow
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(11, -34);
    ctx.lineTo(19, -32);
    ctx.stroke();
  } else {
    ctx.fillStyle = "#D50000";
    ctx.beginPath();
    ctx.arc(12, -40, 4.5, 0, Math.PI * 2);
    ctx.arc(17, -38, 4.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Rosy drunk blush cheek when pecking or crowing at midnight
  if (mode === "peck" || mode === "rooftop_crow") {
    ctx.fillStyle = "rgba(255, 64, 96, 0.72)";
    ctx.beginPath();
    ctx.arc(13, -27, 4.0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Beak
  ctx.fillStyle = "#FFCA28";
  ctx.beginPath();
  ctx.moveTo(21, -31);
  ctx.lineTo(32, mode === "rooftop_crow" ? -37 : -29);
  ctx.lineTo(21, -26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(15, -31, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Giant comic `Ò Ó O!!!` + radiating sound rings on rooftop at midnight!
  if (mode === "rooftop_crow") {
    ctx.save();
    ctx.translate(x + 36, y - 44);
    ctx.strokeStyle = "#FFEE58";
    ctx.lineWidth = 3.2;
    for (let r = 0; r < 3; r++) {
      const rp = (time * 2.4 + r * 0.33) % 1;
      ctx.globalAlpha = 1 - rp;
      ctx.beginPath();
      ctx.arc(0, 0, 14 + rp * 48, -0.75, 0.55);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#FFEE58";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.font = "900 24px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.strokeText("Ò Ó O!!!", 14, -22);
    ctx.fillText("Ò Ó O!!!", 14, -22);
    ctx.restore();
  }
}

/**
 * Conical-Hat Stranger halted at red-white barrier gate (`người lạ miễn vô!`)
 */
function drawSurrenderingStranger(ctx, x, footY, time) {
  const shake = Math.sin(time * 18) * 1.5;
  ctx.save();
  ctx.translate(x + shake, footY);
  // Trousers
  ctx.fillStyle = "#455A64";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.fillRect(-13, -44, 11, 42);
  ctx.strokeRect(-13, -44, 11, 42);
  ctx.fillRect(2, -44, 11, 42);
  ctx.strokeRect(2, -44, 11, 42);
  // Blue shirt torso
  ctx.fillStyle = "#42A5F5";
  ctx.beginPath();
  ctx.roundRect(-18, -98, 36, 56, 10);
  ctx.fill();
  ctx.stroke();
  // Both hands raised high in surrender!
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-16, -86);
  ctx.lineTo(-32, -124);
  ctx.moveTo(16, -86);
  ctx.lineTo(32, -124);
  ctx.stroke();
  ctx.strokeStyle = "#42A5F5";
  ctx.lineWidth = 5.5;
  ctx.stroke();
  ctx.fillStyle = "#F5D0B5";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(-32, -126, 6.5, 0, Math.PI * 2);
  ctx.arc(32, -126, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Surprised face (`O` mouth!)
  ctx.beginPath();
  ctx.arc(0, -118, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(-6, -120, 2.5, 0, Math.PI * 2);
  ctx.arc(6, -120, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -110, 4.5, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Conical palm hat (`nón lá`)
  ctx.fillStyle = "#E6C778";
  ctx.beginPath();
  ctx.moveTo(-29, -128);
  ctx.lineTo(0, -152);
  ctx.lineTo(29, -128);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * ZONE C: Tiled-Roof Pigpen, 3 Pigs (normal/drunk/fat/sick/GHOST!), Rooster (peck/rooftop/helmet guard!), Virus & Barrier Gate!
 */
export function drawPigpenAndLivestock(
  ctx,
  time,
  {
    pigState = "normal",
    pigScale = 0.92,
    showZzz = false,
    troughFill = 0.7,
    roosterMode = "idle", // "idle" | "peck" | "rooftop_crow" | "guard"
    virusActive = false,
    limeSpread = 0,
    showBarrierGate = false, // `58.4–59.85s`: red-white barrier + helmeted rooster + surrendering stranger!
  } = {}
) {
  const px = PIGPEN_CX;
  ctx.save();

  // Tiled-Roof Pigpen Structure
  drawWoodPlanks(ctx, px - 146, GROUND_Y - 196, 13, 196, { color: "#8D5B30", vertical: true, count: 1, grain: false });
  drawWoodPlanks(ctx, px + 133, GROUND_Y - 196, 13, 196, { color: "#8D5B30", vertical: true, count: 1, grain: false });
  drawTiledRoof(ctx, px - 166, GROUND_Y - 258, 332, 68, {
    color: "#C45430",
    shadeColor: "#923B20",
    rows: 4,
    slope: 20,
    ridge: true,
  });

  // 3 Expressive Farm Pigs (or 3 dashed red GHOST silhouettes when `pigState === "ghost"`!)
  drawFarmPig(ctx, px - 78, GROUND_Y - 18, time, { state: pigState, scale: pigScale * 0.96, phase: 0.0, showZzz });
  drawFarmPig(ctx, px + 4, GROUND_Y - 16, time, { state: pigState, scale: pigScale, phase: 1.4, showZzz });
  drawFarmPig(ctx, px + 86, GROUND_Y - 18, time, { state: pigState, scale: pigScale * 0.98, phase: 2.7, showZzz });

  // Stone Feeding Trough
  ctx.fillStyle = "#90A4AE";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(TROUGH_CX - 118, GROUND_Y - 22);
  ctx.lineTo(TROUGH_CX + 118, GROUND_Y - 22);
  ctx.lineTo(TROUGH_CX + 106, GROUND_Y + 2);
  ctx.lineTo(TROUGH_CX - 106, GROUND_Y + 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (troughFill > 0.05) {
    ctx.fillStyle = "#F3E1A8";
    ctx.beginPath();
    ctx.ellipse(TROUGH_CX, GROUND_Y - 21, 108 * clamp(troughFill, 0.2, 1), 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Rooster positioning across story beats!
  if (roosterMode === "peck") {
    drawRooster(ctx, TROUGH_CX + 112, GROUND_Y - 4, time, { mode: "peck", facing: -1 });
  } else if (roosterMode === "rooftop_crow") {
    // Perched proudly right on top of the tiled pigpen roof ridge under the huge full moon!
    drawRooster(ctx, px + 8, GROUND_Y - 258, time, { mode: "rooftop_crow", facing: 1 });
  } else if (roosterMode !== "guard") {
    drawRooster(ctx, px + 148, GROUND_Y, time, { mode: "idle", facing: -1 });
  }

  // Swine Fever Spiky Microbes (`drawMicrobe`)
  if (virusActive) {
    for (const [gx, gy, r, tp, col, ph] of [
      [px - 98, GROUND_Y - 115, 17, "virus", "#9C27B0", 0],
      [px - 18, GROUND_Y - 135, 20, "virus", "#E53935", 1.2],
      [px + 72, GROUND_Y - 118, 18, "virus", "#8E24AA", 2.4],
      [px + 124, GROUND_Y - 78, 15, "bacteria", "#E53935", 3.5],
      [px - 42, GROUND_Y - 72, 16, "virus", "#AB47BC", 4.6],
    ]) {
      drawMicrobe(ctx, gx, gy, r, time, { type: tp, color: col, phase: ph });
    }
  }

  // Thick Snow-White Lime Biosecurity Carpet (`rắc vôi trắng xóa`)
  if (limeSpread > 0.05) {
    ctx.save();
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(px - 115, GROUND_Y + 3, 108 * clamp(limeSpread, 0.1, 1), 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // ICONIC BIOSECURITY BARRIER GATE (`58.4–59.85s`): Striped Barrier + Helmeted Rooster + Surrendering Stranger!
  if (showBarrierGate) {
    const gx = GATE_X;
    // Barrier post + red-white striped crossbar arm
    ctx.fillStyle = "#455A64";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.fillRect(gx + 54, GROUND_Y - 82, 14, 82);
    ctx.strokeRect(gx + 54, GROUND_Y - 82, 14, 82);

    ctx.fillStyle = CREAM_WHITE;
    ctx.fillRect(gx - 68, GROUND_Y - 78, 134, 14);
    ctx.fillStyle = "#E53935";
    for (let sx = gx - 58; sx < gx + 54; sx += 28) {
      ctx.fillRect(sx, GROUND_Y - 78, 14, 14);
    }
    ctx.strokeRect(gx - 68, GROUND_Y - 78, 134, 14);

    // Red "NGƯỜI LẠ MIỄN VÔ!" Sign cleanly raised above barrier post!
    ctx.fillStyle = "#795548";
    ctx.fillRect(gx + 57, GROUND_Y - 160, 8, 82);
    ctx.strokeRect(gx + 57, GROUND_Y - 160, 8, 82);
    ctx.fillStyle = "#E53935";
    ctx.beginPath();
    ctx.roundRect(gx + 4, GROUND_Y - 208, 114, 48, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = CREAM_WHITE;
    ctx.font = "900 15px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("NGƯỜI LẠ", gx + 61, GROUND_Y - 193);
    ctx.fillText("MIỄN VÔ!", gx + 61, GROUND_Y - 175);

    // Stern Rooster in Green Pith Helmet standing guard ON the barrier arm!
    drawRooster(ctx, gx + 2, GROUND_Y - 78, time, { mode: "guard", facing: -1 });

    // Conical-Hat Stranger halted on LEFT raising both hands in surrender!
    drawSurrenderingStranger(ctx, gx - 96, GROUND_Y, time);
  }

  ctx.restore();
}
