import {
  CANVAS_W,
  CANVAS_H,
  OUTLINE,
  STROKE_W,
  CREAM_WHITE,
  CEL_SHADOW,
} from "../../../src/theme/palette.js";
import {
  clamp,
  lerp,
  smoothstep,
  easeOutBack,
  mulberry32,
} from "../../../src/engine/math.js";
import {
  drawBrickSurface,
  drawWoodPlanks,
} from "../../../src/assets/textures.js";
import { drawWaterSplash } from "../../../src/assets/effects.js";
import { drawThermometer } from "../../../src/assets/infographics.js";
import { drawGrandmother, getBaShoulderPos } from "../../../src/assets/characters.js";

/**
 * Clean dark bottom soil frame (`y >= 945`) for all Dedicated Screen-Space Cutaway Stages
 * so sleek Bottom Kinetic Hook (`y = 1070`) pops clearly without colliding with stage art!
 */
function drawCutawayBottomBand(ctx, floorY = 945) {
  const g = ctx.createLinearGradient(0, floorY, 0, CANVAS_H);
  g.addColorStop(0, "#6E4D32");
  g.addColorStop(0.45, "#4E3420");
  g.addColorStop(1, "#2D1D10");
  ctx.fillStyle = g;
  ctx.fillRect(0, floorY, CANVAS_W, CANVAS_H - floorY);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.lineTo(CANVAS_W, floorY);
  ctx.stroke();
}

// Precomputed dense bed of 24 irregular volcanic-grey black sand grains (`mulberry32`) — NOT 5 giant boulders!
const MACRO_SAND_GRAINS = (() => {
  const rng = mulberry32(2088);
  const list = [];
  for (let row = 0; row < 4; row++) {
    const count = row % 2 === 0 ? 7 : 6;
    for (let col = 0; col < count; col++) {
      const gx = 48 + (col + (row % 2 === 0 ? 0 : 0.45)) * 102 + (rng() - 0.5) * 26;
      const gy = 716 + row * 56 + (rng() - 0.5) * 18;
      const rx = 32 + rng() * 18;
      const ry = 22 + rng() * 12;
      const verts = [];
      const sides = 7;
      for (let v = 0; v < sides; v++) {
        const ang = (v / sides) * Math.PI * 2 + (rng() - 0.5) * 0.25;
        const radScale = 0.80 + rng() * 0.34;
        verts.push([Math.cos(ang) * rx * radScale, Math.sin(ang) * ry * radScale]);
      }
      const crystals = [];
      const cCount = 9 + Math.floor(rng() * 5);
      for (let c = 0; c < cCount; c++) {
        const ang = rng() * Math.PI * 2;
        const dist = rng() * 0.78;
        crystals.push({
          ox: Math.cos(ang) * rx * dist,
          oy: Math.sin(ang) * ry * dist,
          sz: 4.5 + rng() * 5.2,
          rot: rng() * Math.PI,
          delay: rng() * 0.65,
        });
      }
      const tones = ["#4A433E", "#3F3834", "#554D47", "#38322E"];
      list.push({
        gx,
        gy,
        rx,
        ry,
        verts,
        crystals,
        fill: tones[Math.floor(rng() * tones.length)],
        hl: "rgba(255, 248, 232, 0.14)",
      });
    }
  }
  return list;
})();

/**
 * STAGE 2 (`8.20–15.30s`): MACRO BLACK SAND SOLAR OVEN & PROGRESSIVE SALT CRYSTAL COATING!
 * - Rimless radiant sun (ZERO black outline!) + soft golden heat halo + slanted sun rays
 * - Dense bed of 24 irregular volcanic-grey black sand grains
 * - `8.20–11.75s`: 40°C thermometer + winged droplets rocketing up `×2 SPEED` + heat shimmer waves
 * - `11.75–15.30s`: Real 2-hand coastal clock (`8:00 -> 14:00`) + white salt crystals growing `0% -> 100%` over every grain!
 */
export function renderMacroBlackSandStage(ctx, time) {
  const floorY = 945;
  const crystalPhase = time >= 11.75;
  ctx.save();

  // Warm blazing sunlit sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, "#FFCA7A");
  sky.addColorStop(0.45, "#FFE2B6");
  sky.addColorStop(1, "#FFF8E1");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, floorY);

  // Soft RIMLESS radiant sun orb (ZERO black outline!) + glowing solar aura + slanted beams!
  const sunX = 582;
  const sunY = 172;
  const sunHalo = ctx.createRadialGradient(sunX, sunY, 32, sunX, sunY, 165);
  sunHalo.addColorStop(0, "rgba(255, 241, 118, 0.95)");
  sunHalo.addColorStop(0.38, "rgba(255, 193, 7, 0.55)");
  sunHalo.addColorStop(0.72, "rgba(255, 167, 38, 0.18)");
  sunHalo.addColorStop(1, "rgba(255, 167, 38, 0)");
  ctx.fillStyle = sunHalo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 165, 0, Math.PI * 2);
  ctx.fill();

  const sunCore = ctx.createRadialGradient(sunX - 10, sunY - 10, 8, sunX, sunY, 56);
  sunCore.addColorStop(0, "#FFFDE7");
  sunCore.addColorStop(0.55, "#FFD54F");
  sunCore.addColorStop(1, "#FFA726");
  ctx.fillStyle = sunCore;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 56, 0, Math.PI * 2);
  ctx.fill();

  const rayGrad = ctx.createLinearGradient(560, 210, 260, 700);
  rayGrad.addColorStop(0, "rgba(255, 213, 79, 0.36)");
  rayGrad.addColorStop(1, "rgba(255, 138, 101, 0.06)");
  ctx.fillStyle = rayGrad;
  for (let i = 0; i < 3; i++) {
    const rx = 105 + i * 168;
    ctx.beginPath();
    ctx.moveTo(rx + 215, 215);
    ctx.lineTo(rx + 285, 215);
    ctx.lineTo(rx + 75, 705);
    ctx.lineTo(rx, 705);
    ctx.closePath();
    ctx.fill();
  }

  // Deep compacted dark volcanic sand bed underneath (`y: 685..945`)
  ctx.fillStyle = "#2E2824";
  ctx.fillRect(0, 685, CANVAS_W, floorY - 685);

  // Pulsing warm orange solar heat-absorption glow radiating up from black sand!
  const heatPulse = 0.28 + 0.08 * Math.sin(time * 5);
  const heatGlow = ctx.createRadialGradient(360, 725, 45, 360, 725, 350);
  heatGlow.addColorStop(0, `rgba(255, 112, 67, ${heatPulse})`);
  heatGlow.addColorStop(1, "rgba(255, 112, 67, 0)");
  ctx.fillStyle = heatGlow;
  ctx.fillRect(0, 460, CANVAS_W, 485);

  // Subtle wavy rising heat shimmer trails right above the hot black sand
  ctx.strokeStyle = "rgba(255, 138, 101, 0.42)";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  for (let h = 0; h < 6; h++) {
    const hx = 95 + h * 108;
    const hp = (time * 0.75 + h * 0.19) % 1;
    const hy = 678 - hp * 110;
    const sw = Math.sin(time * 7 + h) * 7;
    ctx.beginPath();
    ctx.moveTo(hx, hy + 26);
    ctx.quadraticCurveTo(hx + sw, hy + 13, hx - sw, hy);
    ctx.stroke();
  }

  // Progressive salt crystal growth (`0%` at `11.80s` -> `100%` by `14.55s`!)
  const crystalProgress = crystalPhase ? smoothstep(11.80, 14.55, time) : 0;

  // Draw all 24 irregular black volcanic sand grains + organically growing white cubic salt crust!
  for (const g of MACRO_SAND_GRAINS) {
    ctx.save();
    ctx.translate(g.gx, g.gy);
    ctx.fillStyle = g.fill;
    ctx.strokeStyle = "#231D1A";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < g.verts.length; i++) {
      const [vx, vy] = g.verts[i];
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft top facet highlight
    ctx.fillStyle = g.hl;
    ctx.beginPath();
    ctx.ellipse(-g.rx * 0.18, -g.ry * 0.25, g.rx * 0.48, g.ry * 0.30, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Progressive glistening frost veil + individual cubic white salt crystals sprouting across grain surface!
    if (crystalProgress > 0.02) {
      // Soft powdery white frost coat thickening smoothly on upper half of grain
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.34 * crystalProgress).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(0, -g.ry * 0.16, g.rx * 0.76, g.ry * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();

      for (const c of g.crystals) {
        const localP = clamp((crystalProgress - c.delay * 0.55) / 0.45, 0, 1);
        if (localP <= 0.02) continue;
        const sc = easeOutBack(localP);
        const sz = c.sz * sc;
        ctx.save();
        ctx.translate(c.ox, c.oy);
        ctx.rotate(c.rot);
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#90A4AE";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.roundRect(-sz * 0.5, -sz * 0.5, sz, sz, 1.4);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  // Twinkling 4-point star sparkles dancing across crystallized salt bed (`12.8–15.3s`)
  if (crystalProgress > 0.35) {
    for (const [sx, sy, ph] of [[150, 725, 0], [340, 710, 1.4], [525, 735, 2.7], [255, 810, 0.9], [465, 825, 2.1]]) {
      const sp = (0.45 + 0.55 * Math.sin(time * 7 + ph)) * crystalProgress;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(sp, sp);
      ctx.fillStyle = "#FFF9C4";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(2.6, -2.6);
      ctx.lineTo(10, 0);
      ctx.lineTo(2.6, 2.6);
      ctx.lineTo(0, 10);
      ctx.lineTo(-2.6, 2.6);
      ctx.lineTo(-10, 0);
      ctx.lineTo(-2.6, -2.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  if (!crystalPhase) {
    // `8.20–11.75s`: Thermometer rising (`0.55 -> 0.94`) + `BỐC HƠI ×2!` badge + 6 winged droplets!
    const thermLvl = lerp(0.58, 0.94, smoothstep(8.35, 10.6, time));
    drawThermometer(ctx, 115, 385, { level: thermLvl, height: 175, label: "CÁT 40°C", time });

    ctx.fillStyle = "#FFCA28";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.roundRect(245, 225, 225, 58, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.font = "900 28px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("BỐC HƠI ×2!", 358, 255);

    for (let i = 0; i < 6; i++) {
      const dp = (time * 0.96 + i * 0.17) % 1;
      const dx = 185 + i * 78 + Math.sin(time * 6 + i) * 14;
      const dy = 672 - dp * 365;
      drawEvaporatingDrop(ctx, dx, dy, time + i);
    }
  } else {
    // `11.75–15.30s`: Real 2-Hand Coastal Clock with 12 Hour Ticks ticking smoothly from `8:00` -> `14:00`!
    const clockP = smoothstep(11.80, 14.60, time);
    const totalHours = lerp(8.0, 14.0, clockP);
    const dispHour = Math.floor(totalHours);
    const dispMin = Math.floor((totalHours - dispHour) * 60);
    const minStr = dispMin < 30 ? "00" : "30";

    const cx = 142;
    const cy = 264;
    const cr = 58;
    ctx.fillStyle = CREAM_WHITE;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 12 crisp hour tick marks!
    for (let t = 0; t < 12; t++) {
      const a = (t / 12) * Math.PI * 2 - Math.PI * 0.5;
      const inner = t % 3 === 0 ? cr - 13 : cr - 8;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = t % 3 === 0 ? 3.0 : 1.8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.lineTo(cx + Math.cos(a) * (cr - 4), cy + Math.sin(a) * (cr - 4));
      ctx.stroke();
    }

    // Hour hand (short thick) rotating smoothly from 8 -> 2 (14:00)
    const hourAng = (totalHours / 12) * Math.PI * 2 - Math.PI * 0.5;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 5.0;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(hourAng) * 28, cy + Math.sin(hourAng) * 28);
    ctx.stroke();

    // Minute hand (long crisp crimson) spinning 6 full turns as hours tick!
    const minAng = ((totalHours * 60) / 60) * Math.PI * 2 - Math.PI * 0.5;
    ctx.strokeStyle = "#D84315";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(minAng) * 42, cy + Math.sin(minAng) * 42);
    ctx.stroke();

    // Center pin
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Wide crisp status pill (`8:00 -> 14:00 • CÁT ÁO MUỐI`)
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.roundRect(222, 232, 348, 62, 15);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.font = "900 25px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${dispHour}:${minStr} • CÁT ÁO MUỐI`, 396, 264);
  }

  drawCutawayBottomBand(ctx, floorY);
  ctx.restore();
}

function drawEvaporatingDrop(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  const flap = Math.sin(time * 28) * 0.45;
  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.8;
  ctx.save();
  ctx.rotate(-0.4 + flap);
  ctx.beginPath();
  ctx.ellipse(-18, 0, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.rotate(0.4 - flap);
  ctx.beginPath();
  ctx.ellipse(18, 0, 12, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "#4FC3F7";
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.bezierCurveTo(18, 2, 16, 20, 0, 20);
  ctx.bezierCurveTo(-16, 20, -18, 2, 0, -20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(-5, 4, 2.2, 0, Math.PI * 2);
  ctx.arc(5, 4, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * STAGE 3 (`18.55–25.95s`): GROUNDED MACRO FILTER BOX (`CHẠT LỌC LÓT CÓI`) CROSS-SECTION!
 * - Sturdy timber support legs planted firmly on `floorY = 945` (ZERO floating box!)
 * - Active seawater stream spraying down from bamboo spout into salty black sand -> dissolving white salt sparkles
 *   -> sparkling turquoise super-brine streaming through golden cross-woven sedge mat into rising brine basin (`15% -> 85%`)!
 * - Agitated mud/sand grains tumbling gently & blocked 100% ABOVE the sedge mat (NEVER frozen!).
 */
export function renderMacroFilterBoxStage(ctx, time) {
  const floorY = 945;
  ctx.save();

  // Clean sunlit coastal workshop backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, floorY);
  bg.addColorStop(0, "#81D4FA");
  bg.addColorStop(0.55, "#E1F5FE");
  bg.addColorStop(1, "#F5EFE0");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CANVAS_W, floorY);

  // GROUNDED Sturdy Timber Support Legs & Crossbeam holding the brick filter box solidly to `floorY = 945`!
  drawWoodPlanks(ctx, 118, 635, 36, floorY - 635, { color: "#8D5B30", altColor: "#794D27", vertical: true, count: 2, grain: true });
  drawWoodPlanks(ctx, 566, 635, 36, floorY - 635, { color: "#8D5B30", altColor: "#794D27", vertical: true, count: 2, grain: true });
  drawWoodPlanks(ctx, 100, 636, 520, 22, { color: "#A47242", altColor: "#8D5B30", vertical: false, count: 1, grain: true });

  // Huge Macro Brick Filter Box (`x: 110..610`, `y: 230..642`) resting squarely on the timber crossbeam!
  drawBrickSurface(ctx, 110, 230, 500, 412, {
    baseColor: "#B35436",
    altColor: "#924026",
    brickW: 28,
    brickH: 14,
  });

  // Interior Cutaway Chamber (`x: 148..572`, `y: 250..616`)
  ctx.fillStyle = "#3E2A20";
  ctx.fillRect(148, 250, 424, 366);

  // 1. TOP LAYER (`y: 292..484`): Wet Salt-Coated Black Sand + Active Seawater Pouring & Percolating!
  ctx.fillStyle = "#4A413B";
  ctx.fillRect(148, 294, 424, 190);

  // Active tilted bamboo seawater pipe pouring continuous glistening water stream onto sand bed!
  ctx.save();
  ctx.fillStyle = "#4FC3F7";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(184, 118, 46, 178, 12);
  ctx.fill();
  ctx.stroke();
  // Animated downward flow highlights inside seawater stream
  ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  for (let s = 0; s < 4; s++) {
    const sy = 128 + ((time * 180 + s * 44) % 155);
    ctx.beginPath();
    ctx.moveTo(207, sy);
    ctx.lineTo(207, sy + 18);
    ctx.stroke();
  }
  // Wooden spout collar
  ctx.fillStyle = "#B67C42";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(172, 90, 70, 32, 8);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Horizontal spreading seawater splash foam across top of black sand + downward percolating cyan brine rivulets!
  ctx.fillStyle = "rgba(79, 195, 247, 0.52)";
  ctx.fillRect(148, 286, 424, 16);
  ctx.strokeStyle = "rgba(128, 222, 234, 0.65)";
  ctx.lineWidth = 5.0;
  ctx.lineCap = "round";
  for (let r = 0; r < 5; r++) {
    const rx = 190 + r * 84;
    const shift = Math.sin(time * 5 + r) * 8;
    ctx.beginPath();
    ctx.moveTo(rx, 302);
    ctx.quadraticCurveTo(rx + shift, 392, rx - shift * 0.5, 480);
    ctx.stroke();
  }

  // Dissolving sparkling white salt particles riding downward through the sand with the water!
  ctx.fillStyle = "#FFFFFF";
  for (let d = 0; d < 12; d++) {
    const dp = (time * 1.15 + d * 0.13) % 1;
    const dx = 175 + ((d * 67) % 370);
    const dy = 304 + dp * 172;
    ctx.beginPath();
    ctx.arc(dx, dy, 3.4 * (1 - dp * 0.35), 0, Math.PI * 2);
    ctx.fill();
  }

  // Active agitated black sand grains & mud lumps jostling under the water wash & blocked 100% ABOVE the sedge mat!
  const mudBlocked = time >= 22.35;
  const grains = [
    [215, 362, 0.0],
    [305, 424, 1.1],
    [395, 358, 2.2],
    [495, 418, 3.3],
    [262, 452, 4.1],
    [445, 450, 5.0],
  ];
  for (let i = 0; i < grains.length; i++) {
    const [gx, gy, ph] = grains[i];
    // Continuous active jostling under pouring water (NEVER frozen!)
    const jiggleX = Math.sin(time * 6.5 + ph) * 6;
    const bounceY = Math.abs(Math.sin(time * (mudBlocked ? 7.8 : 4.5) + ph)) * (mudBlocked ? 13 : 6);
    const rot = Math.sin(time * 5 + ph) * 0.16;
    ctx.save();
    ctx.translate(gx + jiggleX, gy - bounceY);
    ctx.rotate(rot);
    ctx.fillStyle = "#2E2825";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Grumpy blocked eyes!
    ctx.fillStyle = CREAM_WHITE;
    ctx.beginPath();
    ctx.arc(-7, -3, 3.2, 0, Math.PI * 2);
    ctx.arc(7, -3, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = CREAM_WHITE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-11, -10);
    ctx.lineTo(-3, -6);
    ctx.moveTo(11, -10);
    ctx.lineTo(3, -6);
    ctx.stroke();
    ctx.restore();
  }

  // 2. MIDDLE TIGHT CROSS-WOVEN GOLDEN SEDGE MAT (`LỚP CÓI LỌC SẠCH`, `y: 482..516`)!
  ctx.fillStyle = "#E8C366";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.fillRect(148, 482, 424, 34);
  ctx.strokeRect(148, 482, 424, 34);
  ctx.strokeStyle = "#A47A26";
  ctx.lineWidth = 2.0;
  for (let wx = 162; wx < 566; wx += 18) {
    ctx.beginPath();
    ctx.moveTo(wx, 484);
    ctx.lineTo(wx + 12, 514);
    ctx.moveTo(wx + 12, 484);
    ctx.lineTo(wx, 514);
    ctx.stroke();
  }

  ctx.fillStyle = "#FFF8E1";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(268, 483, 184, 32, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.font = "900 17px 'Arial Rounded MT Bold', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("LỚP CÓI LỌC SẠCH", 360, 500);

  // 3. BOTTOM CLEAN CHAMBER + SPARKLING SUPER-BRINE STREAMS FILLING COLLECTION BASIN (`15% -> 88%`)!
  ctx.fillStyle = "#29465B";
  ctx.fillRect(148, 516, 424, 100);

  // Lower Sunken Brine Collection Basin resting squarely on `floorY = 945` between the timber legs!
  const fillP = smoothstep(18.65, 25.4, time);
  const basinTop = 735;
  const basinH = 205;
  ctx.fillStyle = "#E0F7FA";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.roundRect(175, basinTop, 370, basinH, 14);
  ctx.fill();
  ctx.stroke();

  const bh = 178 * clamp(0.16 + fillP * 0.74, 0.16, 0.90);
  const waterSurfaceY = 934 - bh;
  ctx.fillStyle = "#26C6DA";
  ctx.fillRect(182, waterSurfaceY, 356, bh);
  // Crisp shimmering surface wave on rising brine
  ctx.strokeStyle = "#E0F7FA";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(186, waterSurfaceY + 2);
  ctx.quadraticCurveTo(360, waterSurfaceY + Math.sin(time * 6) * 4, 534, waterSurfaceY + 2);
  ctx.stroke();

  // Continuous pouring cyan super-brine drops & splashes falling right onto rising brine surface!
  for (let i = 0; i < 6; i++) {
    const dp = (time * 1.65 + i * 0.17) % 1;
    const dx = 205 + i * 62;
    const dy = lerp(522, waterSurfaceY, dp);
    ctx.fillStyle = "#80DEEA";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(dx, dy, 6.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (dp > 0.86) {
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(dx, waterSurfaceY + 2, 12 * (dp - 0.84) * 5, 3, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(200, 845, 320, 48, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.font = "900 21px 'Arial Rounded MT Bold', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("NƯỚC CHẠT TRONG VẮT", 360, 870);

  if (mudBlocked) {
    ctx.fillStyle = "#43A047";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.roundRect(280, 134, 344, 58, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = CREAM_WHITE;
    ctx.font = "900 23px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✓ CHẶN SẠCH CÁT BÙN!", 452, 164);
  }

  drawCutawayBottomBand(ctx, floorY);
  ctx.restore();
}

/**
 * Helper: Draw proportionally scaled Áo Bà Ba arm for Behind-Counter Medium Close-Up (`scale ~ 2.25`)
 * so Bà's REAL hand holds the fresh chicken egg right over the brine tank, winds up, and drops it!
 */
function drawScaledBaArm(ctx, sx, sy, ex, ey, hx, hy, openFingers = false) {
  // Anatomical clamp for scale=2.35 so Bà's arm ALWAYS stays natural & never stretches like rubber!
  const maxLen = 158;
  const dx = hx - sx;
  const dy = hy - sy;
  const d = Math.hypot(dx, dy);
  if (d > maxLen && d > 1e-3) {
    const r = maxLen / d;
    hx = sx + dx * r;
    hy = sy + dy * r;
    ex = sx + (ex - sx) * r;
    ey = sy + (ey - sy) * r;
  }
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.quadraticCurveTo(ex, ey, hx, hy);
  ctx.stroke();
  ctx.strokeStyle = "#E06B58";
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.quadraticCurveTo(ex, ey, hx, hy);
  ctx.stroke();
  ctx.fillStyle = "#F7C9A5";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(hx, hy, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (openFingers) {
    ctx.beginPath();
    ctx.arc(hx - 9, hy + 10, 5.5, 0, Math.PI * 2);
    ctx.arc(hx + 9, hy + 10, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * STAGE 4 (`26.00–32.25s`): REBUILT MACRO EGG-FLOAT SALINITY PHYSICS GAG!
 * - Cozy sunlit coastal kitchen with window + sunbeams + wooden spice/salt jar shelf (depth & warmth!)
 * - TRUE-TO-SCALE Bà (`scale = 2.25`) standing BEHIND wooden counter (`tableY = 768`) — ZERO doll-on-table bug!
 * - True 3-Phase Hand Action:
 *   1. `26.00–27.45s`: Bà's hand DIRECTLY holds egg over tank, dips slightly, and opens fingers to drop it!
 *   2. `27.45–28.65s`: Egg plunges into brine -> huge white splash + rising bubbles -> elastic spring float UP!
 *   3. `28.65–32.25s`: Egg wears sunglasses & bobs continuously (`sin(t * 4.4)`); Bà nods proudly & points to crossed-out meter!
 */
export function renderEggFloatSalinityStage(ctx, time) {
  const tableY = 768;
  ctx.save();

  // 1. Warm Sunlit Coastal Kitchen Wall (plaster cream + subtle horizontal wainscoting + sunlit window & wooden shelf!)
  const wallGrad = ctx.createLinearGradient(0, 0, 0, tableY);
  wallGrad.addColorStop(0, "#F6E7C8");
  wallGrad.addColorStop(1, "#E8D2A6");
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, CANVAS_W, tableY);

  // Sunlit coastal wooden window in upper-left (`x: 42..268`, `y: 120..365`) showing bright sky + diagonal sunbeam!
  ctx.fillStyle = "#81D4FA";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.0;
  ctx.fillRect(46, 128, 210, 224);
  ctx.strokeRect(46, 128, 210, 224);
  // Fluffy white cloud outside window
  ctx.fillStyle = CREAM_WHITE;
  ctx.beginPath();
  ctx.arc(125, 200, 26, 0, Math.PI * 2);
  ctx.arc(154, 195, 30, 0, Math.PI * 2);
  ctx.arc(182, 204, 22, 0, Math.PI * 2);
  ctx.fill();
  // Window wooden mullions & frame
  ctx.strokeStyle = "#8D5B30";
  ctx.lineWidth = 10;
  ctx.strokeRect(46, 128, 210, 224);
  ctx.beginPath();
  ctx.moveTo(151, 128);
  ctx.lineTo(151, 352);
  ctx.moveTo(46, 240);
  ctx.lineTo(256, 240);
  ctx.stroke();

  // Soft diagonal sunlit beam casting warm coastal atmosphere across kitchen
  ctx.fillStyle = "rgba(255, 249, 196, 0.24)";
  ctx.beginPath();
  ctx.moveTo(46, 352);
  ctx.lineTo(256, 128);
  ctx.lineTo(540, tableY);
  ctx.lineTo(180, tableY);
  ctx.closePath();
  ctx.fill();

  // Wooden kitchen wall shelf on upper-right (`x: 430..680`, `y: 355`) with ceramic salt jars!
  drawWoodPlanks(ctx, 430, 355, 250, 18, { color: "#A47242", altColor: "#8D5B30", vertical: false, count: 1, grain: true });
  for (const [jx, col] of [[478, "#CFD8DC"], [542, "#BCAAA4"], [612, "#D7CCC8"]]) {
    ctx.fillStyle = col;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(jx - 20, 294, 40, 61, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#8D5B30";
    ctx.fillRect(jx - 16, 286, 32, 10);
    ctx.strokeRect(jx - 16, 286, 32, 10);
  }

  // 2. TRUE-TO-SCALE BÀ (`scale = 2.35`) standing naturally BEHIND the wooden counter (`footY = tableY + 122`)!
  const dropPhase = time < 27.45;
  const pointMeterPhase = time >= 30.15;
  const ba = {
    x: 214,
    y: tableY + 122,
    pose: dropPhase ? "custom_arms" : pointMeterPhase ? "point_right" : "clap",
    expression: time >= 28.55 ? (pointMeterPhase ? "smug" : "celebrate") : "happy",
    facing: 1,
    scale: 2.35,
    lookAt: "right",
    headTilt: time >= 28.55 ? Math.sin(time * 5.2) * 0.08 : 0.04,
    noShadow: true,
  };
  drawGrandmother(ctx, ba.x, ba.y, time, ba);

  // 3. Wooden Counter Table drawn IN FRONT of Bà's lower body so she genuinely stands BEHIND the counter!
  drawWoodPlanks(ctx, 0, tableY, CANVAS_W, 180, { color: "#A47242", altColor: "#926236", vertical: false, count: 3, grain: true });
  drawCutawayBottomBand(ctx, 945);

  // 4. Proportional Clear Glass Brine Basin sitting cleanly ON the counter (`bx = 460`, `y: 566..782`)!
  const bx = 460;
  const tankTop = 566;
  const waterTopY = 626;
  ctx.fillStyle = "rgba(42, 26, 14, 0.24)";
  ctx.beginPath();
  ctx.ellipse(bx, 784, 128, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(224, 247, 250, 0.45)";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.roundRect(bx - 126, tankTop, 252, 218, 20);
  ctx.fill();
  ctx.stroke();

  // Shimmering turquoise super-brine inside tank
  ctx.fillStyle = "rgba(38, 198, 218, 0.74)";
  ctx.beginPath();
  ctx.roundRect(bx - 118, waterTopY, 236, 150, 14);
  ctx.fill();
  ctx.strokeStyle = "#E0F7FA";
  ctx.lineWidth = 4.0;
  ctx.beginPath();
  ctx.moveTo(bx - 112, waterTopY + 4);
  ctx.quadraticCurveTo(bx, waterTopY + 4 + Math.sin(time * 5) * 3, bx + 112, waterTopY + 4);
  ctx.stroke();

  // 5. TRUE 3-PHASE HAND-HELD DROP -> PLUNGE & SPLASH -> SUNGLASSES BUOY BOBBING!
  let eggX = bx - 36;
  let eggY = 548;
  let eggRot = 0;
  let floatingHappy = false;

  if (time < 27.45) {
    // Phase 1 (`26.00–27.45s`): Bà's proportional arm reaches naturally to hold the egg right over the water rim!
    const windup = time >= 27.05 ? Math.sin(((time - 27.05) / 0.40) * Math.PI) * 14 : Math.sin(time * 3.5) * 4;
    eggX = bx - 40;
    eggY = 550 + windup;
    eggRot = -0.08;
  } else if (time < 28.02) {
    // Phase 2A (`27.45–28.02s`): Gravity drop straight into brine tank (`27.9s` right at deep splash impact!)
    const p = clamp((time - 27.45) / 0.57, 0, 1);
    eggX = lerp(bx - 40, bx - 16, p);
    eggY = lerp(550, waterTopY + 62, p * p);
    eggRot = p * 0.22;
  } else if (time < 28.52) {
    // Phase 2B (`28.02–28.52s`): Elastic buoyancy rebound springing right UP to surface!
    const p = easeOutBack(clamp((time - 28.02) / 0.48, 0, 1));
    eggX = lerp(bx - 16, bx, p);
    eggY = lerp(waterTopY + 62, waterTopY + 2, p);
    floatingHappy = p > 0.48;
  } else {
    // Phase 3 (`28.52–32.25s`): Continuously bobbing & rocking proudly wearing sunglasses!
    eggX = bx + Math.sin(time * 2.4) * 6;
    eggY = waterTopY + 2 + Math.sin(time * 4.4) * 8;
    eggRot = Math.sin(time * 3.2) * 0.16;
    floatingHappy = true;
  }

  // Draw Bà's proportional coral Áo Bà Ba arm holding & releasing the egg cleanly (`26.00–27.82s`)!
  if (time < 27.82) {
    const sh = getBaShoulderPos(ba);
    const releaseLift = time >= 27.45 ? smoothstep(27.45, 27.78, time) * 20 : 0;
    const handX = time < 27.45 ? eggX - 24 : bx - 68;
    const handY = (time < 27.45 ? eggY - 6 : 542) - releaseLift;
    drawScaledBaArm(ctx, sh.frontX, sh.frontY, (sh.frontX + handX) * 0.5 + 8, sh.frontY + 14, handX, handY, time >= 27.45);
  }

  // Big splash burst & rising underwater bubbles (`27.72–28.48s` — PEAKING dramatically at `27.9s`!)
  if (time >= 27.72 && time <= 28.48) {
    const sp = clamp((time - 27.72) / 0.76, 0, 1);
    drawWaterSplash(ctx, eggX - 16, waterTopY + 4, sp, { dir: -1, scale: 2.0, color: "#FFFFFF" });
    drawWaterSplash(ctx, eggX + 16, waterTopY + 4, sp, { dir: 1, scale: 2.0, color: "#E0F7FA" });
    // Crisp white splash crown plumes so impact reads instantaneously!
    ctx.save();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 4.0;
    ctx.lineCap = "round";
    for (const [ox, oy, ex2, ey2] of [
      [-34, 0, -64, -46],
      [-14, -2, -30, -62],
      [14, -2, 30, -62],
      [34, 0, 64, -46],
    ]) {
      ctx.beginPath();
      ctx.moveTo(eggX + ox, waterTopY + oy);
      ctx.lineTo(eggX + ex2, waterTopY + ey2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    for (let b = 0; b < 5; b++) {
      const bp = (sp * 1.4 + b * 0.18) % 1;
      ctx.beginPath();
      ctx.arc(eggX - 28 + b * 14, waterTopY + 76 - bp * 68, 4.5 * (1 - bp * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Draw Cute Personified Chicken Egg (`trứng gà tươi`)!
  ctx.save();
  ctx.translate(eggX, eggY);
  ctx.rotate(eggRot);
  ctx.fillStyle = "#F7DFC4";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 43, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (floatingHappy) {
    // Cool black sunglasses & big proud grin!
    ctx.fillStyle = "#263238";
    ctx.fillRect(-24, -15, 20, 13);
    ctx.fillRect(4, -15, 20, 13);
    ctx.fillRect(-4, -11, 8, 4);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 6, 11, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  } else {
    // Surprised wide eyes while held / plunging!
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-10, -5, 4.0, 0, Math.PI * 2);
    ctx.arc(10, -5, 4.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 10, 6, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Gentle expanding surface rings while egg bobs happily on top (`28.65–32.25s`)
  if (floatingHappy) {
    const rp = (time * 1.1) % 1;
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.85 * (1 - rp)).toFixed(3)})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(eggX, waterTopY + 12, 34 + rp * 52, 6 + rp * 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // `✓ NỔI = ĐẠT CHUẨN!` Green Badge (`28.68–32.25s`)
  if (time >= 28.68) {
    const bp = easeOutBack(clamp((time - 28.68) / 0.25, 0, 1));
    ctx.save();
    ctx.translate(456, 212);
    ctx.scale(bp, bp);
    ctx.fillStyle = "#43A047";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-165, -34, 330, 68, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = CREAM_WHITE;
    ctx.font = "900 26px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✓ NỔI = ĐẠT CHUẨN!", 0, 2);
    ctx.restore();
  }

  // Crossed-out digital salinity meter (`30.05–32.25s`, right as Bà points to it!)
  if (time >= 30.05) {
    const mp = easeOutBack(clamp((time - 30.05) / 0.28, 0, 1));
    ctx.save();
    ctx.translate(612, 438);
    ctx.scale(mp, mp);
    ctx.fillStyle = CREAM_WHITE;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#546E7A";
    ctx.beginPath();
    ctx.roundRect(-18, -28, 36, 56, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#80DEEA";
    ctx.fillRect(-12, -20, 24, 16);
    ctx.strokeStyle = "#E53935";
    ctx.lineWidth = 6.0;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.moveTo(-30, -30);
    ctx.lineTo(30, 30);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}
