import { WORLD_W, POND_BED_Y, RIVER_BED_Y, OUTLINE, STROKE_W, CREAM_WHITE } from "../theme/palette.js";
import { mulberry32, easeOutBack, clamp } from "../engine/math.js";

const TREE_SPECS = [
  { x: 735, scale: 0.86, seed: 11, lean: -8, canopyCount: 4 },
  { x: 935, scale: 1.08, seed: 22, lean: 6, canopyCount: 5 },
  { x: 1145, scale: 0.94, seed: 33, lean: -5, canopyCount: 5 },
  { x: 1345, scale: 1.01, seed: 44, lean: 7, canopyCount: 4 },
];

export function drawMangroves(ctx, theme, time, opts) {
  const { chopped = false, chopFall = 0, heatWaves = 0, leafDropProgress = 0, regrow = 0, regrowTime = -1 } = opts;

  for (let idx = 0; idx < TREE_SPECS.length; idx++) {
    const t = TREE_SPECS[idx];
    const localRegrow =
      regrowTime >= 0
        ? easeOutBack(clamp((regrowTime - idx * 0.08) / 0.48, 0, 1), 1.6)
        : regrow;

    if (chopped && localRegrow < 0.05) {
      drawChoppedStump(ctx, t.x, POND_BED_Y, theme, time, heatWaves);
      const localFall = Math.max(0, Math.min(1, (chopFall - idx * 0.1) / 0.72));
      if (localFall > 0 && localFall < 1) {
        const dir = idx % 2 === 0 ? -1 : 1;
        ctx.save();
        ctx.translate(t.x, POND_BED_Y - 165);
        ctx.rotate(dir * localFall * 1.48);
        ctx.globalAlpha = 1 - Math.max(0, (localFall - 0.65) / 0.35);
        drawUpperTree(ctx, t.scale, t.seed, t.lean, t.canopyCount, theme, time);
        ctx.restore();
      }
    } else {
      const s = chopped ? t.scale * localRegrow : t.scale;
      drawSingleMangrove(ctx, t.x, POND_BED_Y, s, t.seed, t.lean, t.canopyCount, theme, time);
    }
  }
}

export function drawMangroveFrontRoots(ctx, theme, opts) {
  const { chopped = false, regrow = 0, regrowTime = -1 } = opts;
  const frontRoots = [-58, -8, 44];
  ctx.save();
  for (let idx = 0; idx < TREE_SPECS.length; idx++) {
    const t = TREE_SPECS[idx];
    const localRegrow =
      regrowTime >= 0
        ? easeOutBack(clamp((regrowTime - idx * 0.08) / 0.48, 0, 1), 1.6)
        : regrow;
    const isStump = chopped && localRegrow < 0.25;
    const s = isStump ? t.scale : chopped ? t.scale * localRegrow : t.scale;
    ctx.save();
    ctx.translate(t.x, POND_BED_Y);
    ctx.scale(s, s);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.fillStyle = theme.mangroveBark;
    for (let i = 0; i < frontRoots.length; i++) {
      const rx = frontRoots[i];
      const startY = isStump ? -156 : -175 - (1 - Math.abs(i - 1)) * 10;
      const midX = rx * 0.92;
      const midY = -125;
      ctx.beginPath();
      ctx.moveTo(-6 + i * 2, startY);
      ctx.quadraticCurveTo(midX, midY, rx, 0);
      ctx.lineTo(rx + 12, 0);
      ctx.quadraticCurveTo(midX + 12, midY, 5 + i * 2, startY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Subtle water tint glaze over lower submerged half
      ctx.save();
      ctx.clip();
      ctx.fillStyle = "rgba(67, 155, 176, 0.28)";
      ctx.fillRect(rx - 30, -135, 80, 140);
      ctx.restore();
    }
    if (isStump) {
      // Short sturdy sawed trunk stub rising above water with clean flat cut top!
      ctx.fillStyle = theme.mangroveBark;
      ctx.fillRect(-13, -182, 26, 30);
      ctx.strokeRect(-13, -182, 26, 30);
      ctx.fillStyle = "#E3B982";
      ctx.beginPath();
      ctx.ellipse(0, -182, 14, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawChoppedStump(ctx, x, bedY, theme, time, heatWaves) {
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.fillStyle = theme.mangroveBark;

  // Back submerged stilt roots matching full mangrove silhouette
  const roots = [-80, -34, 16, 68];
  for (let i = 0; i < roots.length; i++) {
    const rx = roots[i];
    const startY = bedY - 156;
    const midX = x + rx * 0.92;
    const midY = bedY - 125;
    ctx.beginPath();
    ctx.moveTo(x - 8 + i * 2.5, startY);
    ctx.quadraticCurveTo(midX, midY, x + rx, bedY);
    ctx.lineTo(x + rx + 11.5, bedY);
    ctx.quadraticCurveTo(midX + 11.5, midY, x + 5 + i * 2.5, startY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  if (heatWaves > 0.1) {
    ctx.strokeStyle = `rgba(235, 78, 42, ${0.85 * heatWaves})`;
    ctx.lineWidth = 3.5;
    for (let i = -1; i <= 1; i++) {
      const wx = x + i * 36;
      ctx.beginPath();
      for (let dy = 0; dy <= 85; dy += 8) {
        const ox = Math.sin(time * 5.5 + dy * 0.12 + i) * 8;
        if (dy === 0) ctx.moveTo(wx + ox, bedY - 195 - dy);
        else ctx.lineTo(wx + ox, bedY - 195 - dy);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawScallopedCanopy(ctx, cx, cy, w, h, fillColor, leafColor, seed) {
  const rng = mulberry32(seed);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.fillStyle = fillColor;
  ctx.beginPath();
  ctx.moveTo(-w * 0.85, h * 0.25);
  ctx.bezierCurveTo(-w * 1.1, h * 0.1, -w * 0.95, -h * 0.55, -w * 0.45, -h * 0.58);
  ctx.bezierCurveTo(-w * 0.35, -h * 1.02, w * 0.32, -h * 1.05, w * 0.48, -h * 0.6);
  ctx.bezierCurveTo(w * 0.98, -h * 0.55, w * 1.1, h * 0.12, w * 0.82, h * 0.28);
  ctx.bezierCurveTo(w * 0.45, h * 0.52, -w * 0.45, h * 0.52, -w * 0.85, h * 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  for (let c = 0; c < 3; c++) {
    const lx = (-0.42 + c * 0.42) * w + (rng() - 0.5) * 10;
    const ly = -h * 0.18 + (rng() - 0.5) * (h * 0.35);
    const leavesInCluster = 2 + (c % 2);
    for (let l = 0; l < leavesInCluster; l++) {
      const ang = -0.7 + l * 0.75 + (rng() - 0.5) * 0.3;
      drawAlmondLeaf(ctx, lx + l * 4, ly, 12 + rng() * 4, ang, leafColor);
    }
  }
  ctx.restore();
}

function drawAlmondLeaf(ctx, x, y, len, angle, fillColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = fillColor;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.38, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.38, 0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(len * 0.78, 0);
  ctx.stroke();
  ctx.restore();
}

function drawUpperTree(ctx, scale, seed, lean, canopyCount, theme, time) {
  const rng = mulberry32(seed);
  const sway = Math.sin(time * 1.3 + seed) * 2.5;
  ctx.save();
  ctx.scale(scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.fillStyle = theme.mangroveBark;
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.quadraticCurveTo(-9 + lean * 0.3, -78, -8 + lean * 0.6 + sway * 0.25, -143);
  ctx.lineTo(-44 + lean + sway * 0.6, -183);
  ctx.lineTo(-34 + lean + sway * 0.6, -191);
  ctx.lineTo(-2 + lean * 0.6 + sway * 0.3, -153);
  ctx.lineTo(2 + lean * 0.7 + sway * 0.4, -200);
  ctx.lineTo(13 + lean * 0.7 + sway * 0.4, -200);
  ctx.lineTo(9 + lean * 0.6 + sway * 0.3, -156);
  ctx.lineTo(44 + lean + sway * 0.6, -186);
  ctx.lineTo(50 + lean + sway * 0.6, -177);
  ctx.lineTo(11 + lean * 0.6 + sway * 0.25, -140);
  ctx.quadraticCurveTo(10 + lean * 0.3, -78, 12, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.9;
  ctx.fillStyle = theme.mangrovePropagule;
  for (let i = 0; i < 4; i++) {
    const px = -58 + i * 38 + rng() * 14 + lean + sway * 0.5;
    const py = -173 + rng() * 18;
    ctx.beginPath();
    ctx.roundRect(px, py, 5, 29, 2.5);
    ctx.fill();
    ctx.stroke();
  }

  const allCanopies = [
    { cx: -64 + lean + sway, cy: -196, w: 48, h: 29, c: theme.mangroveLeafDark, s: seed + 1 },
    { cx: 62 + lean + sway, cy: -190, w: 50, h: 29, c: theme.mangroveLeafDark, s: seed + 2 },
    { cx: -18 + lean + sway, cy: -233, w: 56, h: 33, c: theme.mangroveLeafMid, s: seed + 3 },
    { cx: 34 + lean + sway, cy: -224, w: 52, h: 31, c: theme.mangroveLeafMid, s: seed + 4 },
    { cx: -2 + lean + sway, cy: -186, w: 46, h: 27, c: theme.mangroveLeafMid, s: seed + 5 },
  ];
  for (let i = 0; i < Math.min(canopyCount, allCanopies.length); i++) {
    const cn = allCanopies[i];
    drawScallopedCanopy(ctx, cn.cx, cn.cy, cn.w, cn.h, cn.c, theme.mangroveLeafLight, cn.s);
  }
  ctx.restore();
}

function drawSingleMangrove(ctx, x, bedY, scale, seed, lean, canopyCount, theme, time) {
  ctx.save();
  ctx.translate(x, bedY);
  ctx.scale(scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const roots = [-84, -58, -32, -8, 16, 44, 72];
  ctx.fillStyle = theme.mangroveBark;
  for (let i = 0; i < roots.length; i++) {
    const rx = roots[i];
    const startY = -175 - (3 - Math.abs(i - 3)) * 11;
    const midX = rx * 0.92;
    const midY = -140;
    ctx.beginPath();
    ctx.moveTo(-7 + i * 1.6, startY);
    ctx.quadraticCurveTo(midX, midY, rx, 0);
    ctx.lineTo(rx + 11.5, 0);
    ctx.quadraticCurveTo(midX + 11.5, midY, 4 + i * 1.6, startY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.translate(x, bedY - 172 * scale);
  drawUpperTree(ctx, scale, seed, lean, canopyCount, theme, time);
  ctx.restore();
}

function drawFallingLeaves(ctx, theme, time, progress) {
  const rng = mulberry32(999);
  ctx.save();
  for (let i = 0; i < 28; i++) {
    const baseX = 680 + rng() * 720;
    const fallT = (progress + i * 0.055) % 1;
    const y = 510 + fallT * 395;
    const x = baseX + Math.sin(time * 3.4 + i * 1.7) * 28;
    const rot = Math.sin(time * 2.8 + i) * 0.9;
    const col = i % 3 === 0 ? "#D8BC4E" : theme.mangroveLeafLight;
    drawAlmondLeaf(ctx, x, y, 16, rot, col);
  }

  // Rich organic fallen-leaf detritus layer on pond mud bed
  for (let i = 0; i < 28; i++) {
    const dx = 690 + i * 26;
    const dy = POND_BED_Y - 7 + Math.sin(i * 2.1) * 5;
    ctx.fillStyle = i % 2 === 0 ? "#6C522E" : "#8F713A";
    ctx.beginPath();
    ctx.ellipse(dx, dy, 12, 4.2, (i % 3 - 1) * 0.18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawPondDetritus(ctx, theme, progress = 0, time = 0) {
  if (progress <= 0.02) return;
  const alpha = Math.min(1, progress * 1.8);
  ctx.save();

  // 20 large spinning green/gold falling mangrove leaves drifting from canopy into pond & detritus!
  const rng = mulberry32(999);
  for (let i = 0; i < 20; i++) {
    const baseX = 720 + rng() * 620;
    const fallT = (progress * 1.25 + i * 0.05) % 1;
    const y = 515 + fallT * 405;
    const x = baseX + Math.sin(time * 3.4 + i * 1.7) * 26;
    const rot = Math.sin(time * 3.0 + i) * 1.1;
    const col = i % 3 === 0 ? "#E6C750" : i % 3 === 1 ? "#87CB64" : "#B89A46";
    drawAlmondLeaf(ctx, x, y, 20, rot, col);
  }

  ctx.globalAlpha = alpha;
  // Dense organic decaying brown/ochre/olive leaf litter carpet on pond mud bed (drawn ABOVE water tint!)
  for (let i = 0; i < 36; i++) {
    const dx = 695 + i * 21 + Math.sin(i * 3.1) * 6;
    const dy = POND_BED_Y - 5 - (i % 3) * 4;
    const col = i % 3 === 0 ? "#6A4C25" : i % 3 === 1 ? "#8E6C34" : "#564322";
    ctx.fillStyle = col;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(dx, dy, 12 + (i % 3) * 2.5, 4.4, ((i % 5) - 2) * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function drawWater(ctx, theme, time, opts) {
  const { pondLevel = 0.55, riverLevel = 0.55 } = opts;
  const pondTop = POND_BED_Y - 60 - pondLevel * 105;
  const riverTop = RIVER_BED_Y - 14 - riverLevel * 170;

  drawWaterBody(ctx, 640, 1490, pondTop, POND_BED_Y, theme.waterPond, theme.waterPondDeep, time, 1, false);
  drawWaterBody(ctx, 1790, WORLD_W + 100, riverTop, RIVER_BED_Y, theme.waterRiver, theme.waterRiverDeep, time, 2, true);
  return { pondTop, riverTop };
}

export function drawWaterfallArc(ctx, theme, time, flowDir, flowStrength, pondTop, riverTop) {
  if (flowStrength <= 0.05 || flowDir === 0) return;

  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;

  if (flowDir > 0) {
    const endY = Math.min(riverTop + 12, 910);
    const grad = ctx.createLinearGradient(1790, 795, 1895, endY);
    grad.addColorStop(0, theme.waterPond);
    grad.addColorStop(1, theme.waterSheen || "#C7EAEB");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(1790, 792);
    ctx.quadraticCurveTo(1868, 802, 1908, endY);
    ctx.lineTo(1830, endY);
    ctx.quadraticCurveTo(1816, 855, 1790, 892);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = theme.waterSheen || "#C7EAEB";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      const p = (time * 2.8 + i * 0.16) % 1;
      const sx = 1796 + p * 74;
      const sy = 805 + p * p * (endY - 800);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 12, sy + 14);
      ctx.stroke();
    }
  } else {
    const endY = Math.min(pondTop + 12, 900);
    const grad = ctx.createLinearGradient(1484, 795, 1385, endY);
    grad.addColorStop(0, theme.waterRiver);
    grad.addColorStop(1, theme.waterSheen || "#C7EAEB");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(1484, 792);
    ctx.quadraticCurveTo(1412, 802, 1378, endY);
    ctx.lineTo(1448, endY);
    ctx.quadraticCurveTo(1460, 855, 1484, 892);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = theme.waterSheen || "#C7EAEB";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    for (let i = 0; i < 5; i++) {
      const p = (time * 2.6 + i * 0.2) % 1;
      const sx = 1478 - p * 66;
      const sy = 805 + p * p * (endY - 800);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - 10, sy + 12);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawRiverFoam(ctx, time, flowDir, flowStrength, pondTop, riverTop) {
  if (flowStrength <= 0.05 || flowDir === 0) return;
  const cx = flowDir > 0 ? 1865 : 1425;
  const surfaceY = flowDir > 0 ? riverTop : pondTop;
  ctx.save();
  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  const count = Math.round(14 * flowStrength);
  for (let i = 0; i < count; i++) {
    const ox = Math.sin(time * 9 + i * 1.7) * 46;
    // Clamp foam strictly ABOVE or AT water surface (never drop onto soil!)
    const oy = -Math.abs(Math.cos(time * 12 + i * 1.3)) * 18;
    const r = 5.5 + (i % 4) * 3.2;
    ctx.beginPath();
    ctx.arc(cx + ox, Math.min(surfaceY + 4, surfaceY + oy), r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawWaterBody(ctx, x1, x2, topY, bedY, colorTop, colorDeep, time, phase, withRipples) {
  ctx.save();
  const grad = ctx.createLinearGradient(0, topY, 0, bedY);
  grad.addColorStop(0, colorTop);
  grad.addColorStop(1, colorDeep);

  ctx.fillStyle = grad;
  ctx.globalAlpha = 0.84;
  ctx.beginPath();
  ctx.moveTo(x1, bedY);
  ctx.lineTo(x1, topY);
  for (let x = x1; x <= x2; x += 24) {
    const wy = topY + Math.sin(x * 0.03 + time * 3.2 + phase) * 3.5;
    ctx.lineTo(x, wy);
  }
  ctx.lineTo(x2, bedY);
  ctx.closePath();
  ctx.fill();

  // Soft depth shadow along bed floor & inner banks
  ctx.save();
  ctx.clip();
  const bedGrad = ctx.createLinearGradient(0, bedY - 36, 0, bedY);
  bedGrad.addColorStop(0, "rgba(18, 42, 52, 0)");
  bedGrad.addColorStop(1, "rgba(18, 42, 52, 0.28)");
  ctx.fillStyle = bedGrad;
  ctx.fillRect(x1, bedY - 36, x2 - x1, 40);
  ctx.restore();

  // Soft bright-aqua surface sheen & ripples (NO black outline!)
  ctx.globalAlpha = 0.72;
  ctx.strokeStyle = "#DCF9FF";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let x = x1 + 6; x <= x2 - 6; x += 24) {
    const wy = topY + 2.5 + Math.sin(x * 0.03 + time * 3.2 + phase) * 3.5;
    if (x === x1 + 6) ctx.moveTo(x, wy);
    else ctx.lineTo(x, wy);
  }
  ctx.stroke();

  if (withRipples) {
    ctx.globalAlpha = 0.68;
    ctx.strokeStyle = "#DCF9FF";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    for (let rx = x1 + 90; rx < x2 - 80; rx += 170) {
      const ry = topY + 34 + ((rx * 13) % 42);
      if (ry < bedY - 18) {
        const shift = Math.sin(time * 2 + rx * 0.02) * 8;
        ctx.beginPath();
        ctx.arc(rx + shift, ry + 10, 18, Math.PI * 1.18, Math.PI * 1.82);
        ctx.stroke();
      }
    }
  }

  // Subtle tonal waterline edge (no harsh pure black stroke on liquid surface)
  ctx.globalAlpha = 0.65;
  ctx.strokeStyle = colorDeep;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let x = x1; x <= x2; x += 24) {
    const wy = topY + Math.sin(x * 0.03 + time * 3.2 + phase) * 3.5;
    if (x === x1) ctx.moveTo(x, wy);
    else ctx.lineTo(x, wy);
  }
  ctx.stroke();
  ctx.restore();
}

function drawFoam(ctx, cx, cy, time, strength) {
  ctx.save();
  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  const count = Math.round(18 * strength);
  for (let i = 0; i < count; i++) {
    const ox = Math.sin(time * 9 + i * 1.7) * 52;
    const oy = -Math.abs(Math.cos(time * 12 + i * 1.3)) * 22 + (i % 3) * 4;
    const r = 6 + (i % 4) * 3.8;
    ctx.beginPath();
    ctx.arc(cx + ox, cy + oy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function drawBoat(ctx, x, riverTopY, time, tilt = 0) {
  const bob = Math.sin(time * 2.4) * 3;
  ctx.save();
  ctx.translate(x, riverTopY + bob);
  ctx.rotate(tilt);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineJoin = "round";

  // Striped bamboo canopy (mui tre kẻ sọc)
  ctx.fillStyle = "#D6B260";
  ctx.beginPath();
  ctx.arc(0, -14, 29, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#8C6330";
  ctx.lineWidth = 2;
  for (const ox of [-16, -5, 6, 17]) {
    ctx.beginPath();
    ctx.moveTo(ox, -14);
    ctx.quadraticCurveTo(ox * 0.7, -34, ox * 0.4, -40);
    ctx.stroke();
  }

  // Blue curved wooden hull + bold red gunwale trim stripe
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.fillStyle = "#3F7FB8";
  ctx.beginPath();
  ctx.moveTo(-76, -18);
  ctx.quadraticCurveTo(0, -10, 76, -18);
  ctx.lineTo(54, 15);
  ctx.quadraticCurveTo(0, 20, -54, 15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#D94E41";
  ctx.beginPath();
  ctx.moveTo(-75, -18);
  ctx.quadraticCurveTo(0, -10, 75, -18);
  ctx.lineTo(72, -10);
  ctx.quadraticCurveTo(0, -3, -72, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
