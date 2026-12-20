import { OUTLINE, STROKE_W, CREAM_WHITE, CEL_SHADOW, applyMoodTint, lerpColor } from "../theme/palette.js";
import { clamp, lerp, easeOutExpo, easeOutBack, EASE_POP_IN, EASE_POP_OUT } from "../engine/math.js";

const FONT_FAMILY = '"Baloo2Local", sans-serif';

function drawPillBadge(ctx, cx, cy, text, { bg = CREAM_WHITE, fg = OUTLINE, fontSize = 22, padX = 18, padY = 8 } = {}) {
  if (!text) return;
  ctx.save();
  ctx.font = `800 ${fontSize}px ${FONT_FAMILY}`;
  const tw = ctx.measureText(text).width;
  const bw = tw + padX * 2;
  const bh = fontSize + padY * 2;

  ctx.fillStyle = "rgba(44, 34, 30, 0.20)";
  ctx.beginPath();
  ctx.roundRect(cx - bw / 2, cy - bh / 2 + 4, bw, bh, bh / 2);
  ctx.fill();

  ctx.fillStyle = bg;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, bh / 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, cx, cy + 1);
  ctx.restore();
}

/**
 * 1. Animated Counter Card: smoothly interpolates `from -> to` with easeOutExpo
 *    and executes a tactile 1.0 -> 1.12 -> 1.0 settle bounce upon reaching the target value.
 */
export function drawAnimatedCounter(ctx, x, y, opts = {}) {
  const {
    from = 0,
    to = 12,
    progress = 1,
    unit = "",
    label = "",
    color = "#FFBD38",
    decimals = 0,
  } = opts;
  const p = clamp(progress, 0, 1);
  if (p <= 0.005) return;

  const enterScale = easeOutBack(clamp(p / 0.25, 0, 1), 1.6);
  const valP = easeOutExpo(clamp(p / 0.85, 0, 1));
  const curVal = lerp(from, to, valP);
  const formatted = decimals > 0 ? curVal.toFixed(decimals) : String(Math.round(curVal));
  const mainText = unit ? `${formatted} ${unit}` : formatted;

  // Tactile settle pop right as counter lands on target (p: 0.82 -> 1.0)
  let landPop = 1;
  if (p > 0.82) {
    const u = clamp((p - 0.82) / 0.18, 0, 1);
    landPop = 1 + 0.12 * Math.sin(u * Math.PI);
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(enterScale * landPop, enterScale * landPop);
  ctx.globalAlpha = clamp(p * 4, 0, 1);

  ctx.font = `900 50px ${FONT_FAMILY}`;
  const mainW = ctx.measureText(mainText).width;
  ctx.font = `800 20px ${FONT_FAMILY}`;
  const labelW = label ? ctx.measureText(label).width : 0;

  const boxW = Math.max(210, Math.max(mainW + 54, labelW + 44));
  const hasLabel = Boolean(label);
  const headerH = hasLabel ? 36 : 0;
  const bodyH = 74;
  const boxH = headerH + bodyH;

  // Grounded card shadow
  ctx.fillStyle = "rgba(44, 34, 30, 0.22)";
  ctx.beginPath();
  ctx.roundRect(-boxW / 2, -boxH / 2 + 6, boxW, boxH, 18);
  ctx.fill();

  // Main rounded card body
  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W + 0.4;
  ctx.beginPath();
  ctx.roundRect(-boxW / 2, -boxH / 2, boxW, boxH, 18);
  ctx.fill();

  if (hasLabel) {
    ctx.save();
    ctx.clip();
    ctx.fillStyle = color;
    ctx.fillRect(-boxW / 2, -boxH / 2, boxW, headerH);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
    ctx.beginPath();
    ctx.moveTo(-boxW / 2, -boxH / 2 + headerH);
    ctx.lineTo(boxW / 2, -boxH / 2 + headerH);
    ctx.stroke();
    ctx.restore();
  }

  // Re-stroke clean card perimeter
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W + 0.4;
  ctx.beginPath();
  ctx.roundRect(-boxW / 2, -boxH / 2, boxW, boxH, 18);
  ctx.stroke();

  if (hasLabel) {
    ctx.font = `800 20px ${FONT_FAMILY}`;
    ctx.fillStyle = OUTLINE;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 0, -boxH / 2 + headerH / 2 + 1);
  }

  // Bold animated counter number
  const numY = -boxH / 2 + headerH + bodyH / 2 + 2;
  ctx.font = `900 50px ${FONT_FAMILY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.lineWidth = 7.5;
  ctx.strokeStyle = OUTLINE;
  ctx.strokeText(mainText, 0, numY);
  ctx.fillStyle = color;
  ctx.fillText(mainText, 0, numY);
  ctx.restore();
}

/**
 * 2. Animated Bar Chart Race: bars grow staggered upward from baseline via easeOutBack,
 *    with optional per-bar peak iconFn(ctx, cx, cy, scale) and animated trend arrow.
 */
export function drawBarChartRace(ctx, x, y, opts = {}) {
  const { bars = [], progress = 1, width = 420, height = 220, trendArrow = true } = opts;
  const p = clamp(progress, 0, 1);
  if (p <= 0.005 || bars.length === 0) return;

  const enterScale = easeOutBack(clamp(p / 0.2, 0, 1), 1.4);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(enterScale, enterScale);
  ctx.globalAlpha = clamp(p * 4, 0, 1);

  // Soft translucent warm backing card
  const padX = 28;
  const padTop = 34;
  const padBot = 46;
  ctx.fillStyle = "rgba(44, 34, 30, 0.18)";
  ctx.beginPath();
  ctx.roundRect(-width / 2, -height / 2 + 6, width, height, 20);
  ctx.fill();

  ctx.fillStyle = "rgba(250, 245, 234, 0.94)";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(-width / 2, -height / 2, width, height, 20);
  ctx.fill();
  ctx.stroke();

  const innerW = width - padX * 2;
  const innerH = height - padTop - padBot;
  const baseY = height / 2 - padBot;
  const count = bars.length;
  const slotW = innerW / count;
  const barW = Math.min(72, slotW * 0.56);
  const globalMax = Math.max(1e-5, ...bars.map((b) => Number(b.maxValue ?? b.value ?? 1)));

  // Baseline axis
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-width / 2 + 18, baseY);
  ctx.lineTo(width / 2 - 18, baseY);
  ctx.stroke();

  const peaks = [];
  for (let i = 0; i < count; i++) {
    const b = bars[i];
    const startP = 0.08 + i * 0.15;
    const localP = clamp((p - startP) / 0.42, 0, 1);
    const grow = localP > 0 ? easeOutBack(localP, 1.45) : 0;
    const maxV = Number(b.maxValue ?? globalMax);
    const frac = clamp(Number(b.value || 0) / Math.max(1e-5, maxV), 0, 1);
    const barH = Math.max(0, innerH * frac * grow);
    const cx = -innerW / 2 + slotW * (i + 0.5);
    const topY = baseY - barH;
    peaks.push({ x: cx, y: topY, grow });

    if (barH > 2) {
      ctx.save();
      ctx.fillStyle = b.color || "#599D62";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = STROKE_W;
      ctx.beginPath();
      ctx.roundRect(cx - barW / 2, topY, barW, barH, [10, 10, 0, 0]);
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = CEL_SHADOW;
      ctx.fillRect(cx - barW / 2, topY, barW * 0.28, barH);
      ctx.restore();
      ctx.beginPath();
      ctx.roundRect(cx - barW / 2, topY, barW, barH, [10, 10, 0, 0]);
      ctx.stroke();
      ctx.restore();
    }

    if (typeof b.iconFn === "function" && grow > 0.15) {
      ctx.save();
      b.iconFn(ctx, cx, topY - 18, Math.min(1, grow));
      ctx.restore();
    }

    // Bold mobile-legible label under baseline
    if (b.label) {
      ctx.font = `800 20px ${FONT_FAMILY}`;
      ctx.fillStyle = OUTLINE;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(b.label, cx, baseY + 22);
    }
  }

  // Animated Trend Arrow sweeping cleanly over the bar tops
  if (trendArrow && peaks.length >= 2) {
    const arrowP = clamp((p - 0.45) / 0.45, 0, 1);
    if (arrowP > 0.02) {
      const firstVal = Number(bars[0].value || 0);
      const lastVal = Number(bars[bars.length - 1].value || 0);
      const isUp = lastVal >= firstVal;
      const arrowCol = isUp ? "#3B9B63" : "#E65A40";
      const startPt = { x: peaks[0].x, y: peaks[0].y - 16 };
      const endPt = { x: peaks[peaks.length - 1].x, y: peaks[peaks.length - 1].y - 16 };
      const curX = lerp(startPt.x, endPt.x, easeOutExpo(arrowP));
      const curY = lerp(startPt.y, endPt.y, easeOutExpo(arrowP));
      const ang = Math.atan2(endPt.y - startPt.y, endPt.x - startPt.x);

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 9.5;
      ctx.beginPath();
      ctx.moveTo(startPt.x, startPt.y);
      ctx.lineTo(curX, curY);
      ctx.stroke();

      ctx.strokeStyle = arrowCol;
      ctx.lineWidth = 5.2;
      ctx.beginPath();
      ctx.moveTo(startPt.x, startPt.y);
      ctx.lineTo(curX, curY);
      ctx.stroke();

      // Arrowhead
      ctx.translate(curX, curY);
      ctx.rotate(ang);
      ctx.fillStyle = arrowCol;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(-8, -9);
      ctx.lineTo(-5, 0);
      ctx.lineTo(-8, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.restore();
}

/**
 * 3. Semicircular Dial Gauge (Red / Amber / Green) with danger-zone needle jitter & pulsing warning rim.
 */
export function drawDialGauge(ctx, x, y, opts = {}) {
  const { value = 0.5, dangerZone = 0.3, label = "Ô XY", radius = 68, time = 0 } = opts;
  const v = clamp(value, 0, 1);
  const dz = clamp(dangerZone, 0.1, 0.55);
  const inDanger = v <= dz;
  const pulse = inDanger ? 0.5 + 0.5 * Math.sin(time * 14) : 0;

  ctx.save();
  ctx.translate(x, y);

  // Pulsing red alert halo in danger zone
  if (inDanger) {
    ctx.save();
    ctx.strokeStyle = `rgba(235, 68, 54, ${(0.35 + 0.55 * pulse).toFixed(3)})`;
    ctx.lineWidth = 8 + pulse * 4;
    ctx.beginPath();
    ctx.arc(0, 0, radius + 12, Math.PI, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Backing semicircle plate
  ctx.fillStyle = "rgba(44, 34, 30, 0.22)";
  ctx.beginPath();
  ctx.arc(0, 5, radius + 10, Math.PI, 0);
  ctx.lineTo(radius + 10, 17);
  ctx.lineTo(-radius - 10, 17);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = inDanger ? "#D93829" : OUTLINE;
  ctx.lineWidth = STROKE_W + (inDanger ? 1.0 : 0.3);
  ctx.beginPath();
  ctx.arc(0, 0, radius + 10, Math.PI, 0);
  ctx.lineTo(radius + 10, 12);
  ctx.lineTo(-radius - 10, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3 colored zone arcs (Red -> Amber -> Green)
  const midZone = Math.max(dz + 0.22, 0.62);
  const zones = [
    { a0: Math.PI, a1: Math.PI + Math.PI * dz, col: "#E64E38" },
    { a0: Math.PI + Math.PI * dz, a1: Math.PI + Math.PI * midZone, col: "#FFBD38" },
    { a0: Math.PI + Math.PI * midZone, a1: Math.PI * 2, col: "#45B562" },
  ];
  const arcR = radius - 11;
  ctx.lineWidth = 17;
  ctx.lineCap = "butt";
  for (const z of zones) {
    ctx.strokeStyle = z.col;
    ctx.beginPath();
    ctx.arc(0, 0, arcR, z.a0, z.a1);
    ctx.stroke();
  }

  // Crisp arc dividers & inner rim
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(0, 0, arcR + 8.5, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, arcR - 8.5, Math.PI, 0);
  ctx.stroke();

  // Animated needle with subtle danger-zone tremor
  const jitter = inDanger ? Math.sin(time * 38) * 0.055 : 0;
  const needleAngle = Math.PI + clamp(v + jitter, 0, 1) * Math.PI;
  const needleLen = radius - 12;
  ctx.save();
  ctx.rotate(needleAngle);
  ctx.fillStyle = inDanger ? "#D93829" : OUTLINE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-6, -4.5);
  ctx.lineTo(needleLen, 0);
  ctx.lineTo(-6, 4.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Center pivot cap
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = CREAM_WHITE;
  ctx.beginPath();
  ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
  ctx.fill();

  if (label) {
    drawPillBadge(ctx, 0, 26, label, {
      bg: inDanger ? "#FFE1DC" : CREAM_WHITE,
      fg: inDanger ? "#B82519" : OUTLINE,
      fontSize: 20,
      padX: 16,
      padY: 5,
    });
  }
  ctx.restore();
}

/**
 * 4. Animated Thermometer: liquid rises smoothly with level (0..1), shifting from cool blue -> orange -> red,
 *    radiating pulsing heat waves when level > 0.75.
 */
export function drawThermometer(ctx, x, y, opts = {}) {
  const { level = 0.5, height = 140, label = "", time = 0 } = opts;
  const lv = clamp(level, 0, 1);
  const isHot = lv > 0.75;
  const liquidCol =
    lv < 0.5 ? lerpColor("#3EC4DF", "#FFBD38", lv * 2) : lerpColor("#FFBD38", "#E64E38", (lv - 0.5) * 2);

  const tubeW = 24;
  const bulbR = 24;
  const tubeTop = -height / 2;
  const bulbCy = height / 2 - bulbR;
  const tubeBottom = bulbCy - 4;
  const fillMaxH = tubeBottom - (tubeTop + 12);
  const fillH = fillMaxH * lv;

  ctx.save();
  ctx.translate(x, y);

  // Radiating heat rays when overheating (level > 0.75)
  if (isHot) {
    const pulse = 0.55 + 0.45 * Math.sin(time * 11);
    ctx.save();
    ctx.strokeStyle = `rgba(235, 92, 52, ${(0.55 + 0.35 * pulse).toFixed(3)})`;
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI * 0.85 + (i / 5) * Math.PI * 0.7;
      const r0 = 20 + pulse * 4;
      const r1 = 33 + pulse * 6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, tubeTop + 12 + Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r1, tubeTop + 12 + Math.sin(a) * r1);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Soft shadow behind thermometer
  ctx.fillStyle = "rgba(44, 34, 30, 0.20)";
  ctx.beginPath();
  ctx.roundRect(-tubeW / 2 + 3, tubeTop + 4, tubeW, tubeBottom - tubeTop + 10, tubeW / 2);
  ctx.arc(3, bulbCy + 4, bulbR, 0, Math.PI * 2);
  ctx.fill();

  // Outer cream glass body
  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W + 0.4;
  ctx.beginPath();
  ctx.roundRect(-tubeW / 2, tubeTop, tubeW, tubeBottom - tubeTop + 12, tubeW / 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, bulbCy, bulbR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Seamless interior white masking over bulb-tube junction
  ctx.fillStyle = CREAM_WHITE;
  ctx.fillRect(-tubeW / 2 + 2.5, tubeBottom - 10, tubeW - 5, 18);

  // Rising colored mercury column + bulb core
  ctx.fillStyle = liquidCol;
  ctx.beginPath();
  ctx.arc(0, bulbCy, bulbR - 6.5, 0, Math.PI * 2);
  ctx.fill();
  if (fillH > 1) {
    ctx.beginPath();
    ctx.roundRect(-tubeW / 2 + 6, tubeBottom - fillH, tubeW - 12, fillH + 8, 6);
    ctx.fill();
  }

  // Glass specular highlight & tick marks
  ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
  ctx.beginPath();
  ctx.arc(-7, bulbCy - 6, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.lineCap = "round";
  for (let i = 1; i <= 4; i++) {
    const ty = tubeBottom - (fillMaxH * i) / 5;
    ctx.beginPath();
    ctx.moveTo(tubeW / 2 - 2, ty);
    ctx.lineTo(tubeW / 2 + 6, ty);
    ctx.stroke();
  }

  if (label) {
    drawPillBadge(ctx, 0, bulbCy + bulbR + 24, label, {
      bg: isHot ? "#FFE1DC" : CREAM_WHITE,
      fg: isHot ? "#B82519" : OUTLINE,
      fontSize: 19,
      padX: 14,
      padY: 4,
    });
  }
  ctx.restore();
}

/**
 * 5. Impact Stamp Badge: slams down (`scale 2.3 -> 1.0` via easeOutExpo over progress 0..0.28)
 *    with radial shockwave & soft dust puffs right at impact!
 */
export function drawStampBadge(ctx, x, y, opts = {}) {
  const { text = "SINH THÁI ✓", subtext = "", progress = 1, color = "#3B9B63", angleDeg = -10 } = opts;
  const p = clamp(progress, 0, 1);
  if (p <= 0.005) return;

  const slamP = clamp(p / 0.28, 0, 1);
  const scale = lerp(2.3, 1.0, easeOutExpo(slamP));
  const alpha = clamp(slamP * 2.2, 0, 1);

  ctx.save();
  ctx.translate(x, y);

  // Impact shockwave ring & dust puffs right after stamp lands (p: 0.22 -> 0.70)
  if (p >= 0.22 && p <= 0.72) {
    const ip = (p - 0.22) / 0.50;
    const waveAlpha = (1 - ip) * 0.55;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = waveAlpha;
    ctx.lineWidth = Math.max(1.5, 6 * (1 - ip));
    ctx.beginPath();
    ctx.ellipse(0, 0, 95 + ip * 85, 42 + ip * 44, (angleDeg * Math.PI) / 180, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = CREAM_WHITE;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const dist = 72 + ip * 58;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * dist, Math.sin(a) * dist * 0.55, (1 - ip) * 10 + 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  ctx.font = `900 34px ${FONT_FAMILY}`;
  const mainW = ctx.measureText(text).width;
  ctx.font = `800 18px ${FONT_FAMILY}`;
  const subW = subtext ? ctx.measureText(subtext).width : 0;

  const w = Math.max(210, Math.max(mainW, subW) + 52);
  const h = subtext ? 88 : 66;

  // Soft crisp ink plate + double stamp border
  ctx.fillStyle = "rgba(250, 245, 234, 0.94)";
  ctx.strokeStyle = color;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 14);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = color;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 9);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.font = `900 34px ${FONT_FAMILY}`;
  ctx.fillText(text, 0, subtext ? -11 : 1);

  if (subtext) {
    ctx.font = `800 18px ${FONT_FAMILY}`;
    ctx.fillStyle = OUTLINE;
    ctx.fillText(subtext, 0, 21);
  }
  ctx.restore();
}

/**
 * 6. Split Ratio Bar: smoothly expands horizontally from center outward with animated % readouts.
 */
export function drawSplitRatioBar(ctx, x, y, opts = {}) {
  const {
    leftPct = 0.58,
    leftLabel = "",
    rightLabel = "",
    leftColor = "#45965C",
    rightColor = "#3EC4DF",
    progress = 1,
    width = 460,
  } = opts;
  const p = clamp(progress, 0, 1);
  if (p <= 0.005) return;

  const openP = easeOutExpo(p);
  const curW = Math.max(24, width * openP);
  const barH = 44;
  const lp = clamp(leftPct, 0.08, 0.92);
  const leftW = curW * lp;
  const rightW = curW - leftW;
  const splitX = -curW / 2 + leftW;

  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = clamp(p * 3.5, 0, 1);

  // Soft drop shadow
  ctx.fillStyle = "rgba(44, 34, 30, 0.22)";
  ctx.beginPath();
  ctx.roundRect(-curW / 2, -barH / 2 + 5, curW, barH, barH / 2);
  ctx.fill();

  // Clip both colored halves inside clean rounded pill
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-curW / 2, -barH / 2, curW, barH, barH / 2);
  ctx.clip();

  ctx.fillStyle = leftColor;
  ctx.fillRect(-curW / 2, -barH / 2, leftW, barH);
  ctx.fillStyle = rightColor;
  ctx.fillRect(splitX, -barH / 2, rightW, barH);

  // Soft top sheen
  ctx.fillStyle = "rgba(255, 255, 255, 0.20)";
  ctx.fillRect(-curW / 2, -barH / 2, curW, barH * 0.36);

  // Crisp divider bar
  ctx.strokeStyle = CREAM_WHITE;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(splitX, -barH / 2);
  ctx.lineTo(splitX, barH / 2);
  ctx.stroke();
  ctx.restore();

  // Outer warm-charcoal outline
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W + 0.4;
  ctx.beginPath();
  ctx.roundRect(-curW / 2, -barH / 2, curW, barH, barH / 2);
  ctx.stroke();

  // Animated % text inside each half + crisp top labels (appear smoothly once openP > 0.4)
  if (openP > 0.35) {
    const textAlpha = clamp((openP - 0.35) / 0.4, 0, 1);
    const lPctNum = Math.round(lp * 100 * openP);
    const rPctNum = Math.max(0, Math.round(100 * openP) - lPctNum);

    ctx.save();
    ctx.globalAlpha *= textAlpha;
    ctx.font = `900 24px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 5;
    ctx.strokeStyle = OUTLINE;
    ctx.fillStyle = CREAM_WHITE;

    const lx = -curW / 2 + leftW / 2;
    const rx = splitX + rightW / 2;
    ctx.strokeText(`${lPctNum}%`, lx, 1);
    ctx.fillText(`${lPctNum}%`, lx, 1);
    ctx.strokeText(`${rPctNum}%`, rx, 1);
    ctx.fillText(`${rPctNum}%`, rx, 1);

    if (leftLabel) {
      drawPillBadge(ctx, lx, -barH / 2 - 24, leftLabel, { bg: CREAM_WHITE, fg: OUTLINE, fontSize: 19, padX: 14, padY: 4 });
    }
    if (rightLabel) {
      drawPillBadge(ctx, rx, -barH / 2 - 24, rightLabel, { bg: CREAM_WHITE, fg: OUTLINE, fontSize: 19, padX: 14, padY: 4 });
    }
    ctx.restore();
  }
  ctx.restore();
}

/**
 * 7. Process Magnifier (Mobile-Legible + Unified Group Exit):
 *    Automatically applies `hud_dim` behind the lens, renders rim + handle + clipped live process content
 *    + top/bottom pill labels inside ONE single transform so nothing drifts apart during entrance/exit!
 */
export function drawProcessMagnifier(ctx, x, y, radius, opts = {}) {
  const {
    progress = 1,
    exitProgress = 0,
    titleTop = "",
    titleBottom = "",
    drawContentFn = null,
    dimBackdrop = true,
  } = opts;
  const pIn = clamp(progress, 0, 1);
  const pOut = clamp(exitProgress, 0, 1);
  const enterS = EASE_POP_IN(pIn);
  const exitS = pOut > 0 ? Math.max(0, 1 - EASE_POP_OUT(pOut)) : 1;
  const scale = enterS * exitS;
  const alpha = clamp(pIn * 3.0, 0, 1) * clamp(1 - pOut * 1.15, 0, 1);
  if (alpha <= 0.01 || scale <= 0.02) return;

  if (dimBackdrop) {
    applyMoodTint(ctx, "hud_dim", alpha);
  }

  const innerR = Math.max(16, radius - 10);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Diagonal wooden/brass magnifier handle (bottom-right 42 deg)
  ctx.save();
  ctx.rotate(0.74);
  ctx.fillStyle = "rgba(44, 34, 30, 0.25)";
  ctx.beginPath();
  ctx.roundRect(radius - 2, -13 + 5, 92, 26, 13);
  ctx.fill();

  ctx.fillStyle = "#B87A3E";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W + 0.6;
  ctx.beginPath();
  ctx.roundRect(radius - 2, -13, 92, 26, 13);
  ctx.fill();
  ctx.stroke();

  // Brass collar ferrule
  ctx.fillStyle = "#E8B948";
  ctx.beginPath();
  ctx.roundRect(radius - 4, -15, 22, 30, 6);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Lens outer shadow
  ctx.fillStyle = "rgba(44, 34, 30, 0.26)";
  ctx.beginPath();
  ctx.arc(0, 7, radius + 3, 0, Math.PI * 2);
  ctx.fill();

  // Lens warm cream backing
  ctx.fillStyle = CREAM_WHITE;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  // Clipped live animated process interior (`drawContentFn(ctx, innerR)`)
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, innerR, 0, Math.PI * 2);
  ctx.clip();
  if (typeof drawContentFn === "function") {
    drawContentFn(ctx, innerR);
  }
  // Soft glass reflection arc across upper-left lens
  ctx.strokeStyle = "rgba(255, 255, 255, 0.48)";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0, 0, innerR - 14, Math.PI * 1.12, Math.PI * 1.44);
  ctx.stroke();
  ctx.restore();

  // Bold metallic-gold outer lens rim
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 4, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#E8B948";
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 4, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp inner glass rim line
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.arc(0, 0, innerR, 0, Math.PI * 2);
  ctx.stroke();

  // Mobile-legible top & bottom pill labels LOCKED inside unified magnifier transform!
  if (titleTop) {
    drawPillBadge(ctx, 0, -radius - 4, titleTop, { bg: CREAM_WHITE, fg: OUTLINE, fontSize: 22, padX: 20, padY: 7 });
  }
  if (titleBottom) {
    drawPillBadge(ctx, 0, radius + 6, titleBottom, { bg: "#FFF2C2", fg: OUTLINE, fontSize: 22, padX: 20, padY: 7 });
  }

  ctx.restore();
}

/**
 * 8. Circular Process / Lifecycle Diagram (`drawCycleDiagram`)
 * Signature Act-5 summary graphic: 3-4 circular icon nodes connected by smooth curved arc arrows
 * with glowing traveling light beads, sequential `EASE_POP_IN`, and unified `EASE_POP_OUT` exit!
 */
export function drawCycleDiagram(ctx, cx, cy, radius = 135, opts = {}) {
  const {
    nodes = [],
    activeCount = nodes.length,
    progress = 1,
    exitProgress = 0,
    time = 0,
    dimBackdrop = true,
  } = opts;

  const n = nodes.length;
  if (n < 2) return;
  const pEnter = clamp(progress, 0, 1);
  const pExit = clamp(exitProgress, 0, 1);
  if (pEnter <= 0.005 || pExit >= 0.995) return;

  const groupScale = pExit > 0.005 ? Math.max(0.001, 1 - EASE_POP_OUT(pExit)) : 1;
  const groupAlpha = clamp(pEnter * 3.5, 0, 1) * (1 - clamp((pExit - 0.65) / 0.35, 0, 1));

  if (dimBackdrop) {
    const dimLevel = typeof dimBackdrop === "number" ? dimBackdrop : 0.22;
    applyMoodTint(ctx, "hud_dim", dimLevel * groupAlpha);
  }

  const nodeR = Math.max(42, Math.min(54, radius * 0.36));
  const arcPad = Math.asin(clamp((nodeR + 14) / Math.max(radius, nodeR + 18), 0.15, 0.72));
  const stepAng = (Math.PI * 2) / n;

  // Compute node positions starting at 12 o'clock (-PI/2) moving clockwise
  const nodePos = [];
  for (let i = 0; i < n; i++) {
    const ang = -Math.PI * 0.5 + i * stepAng;
    nodePos.push({
      ang,
      x: Math.cos(ang) * radius,
      y: Math.sin(ang) * radius,
    });
  }

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(groupScale, groupScale);
  ctx.globalAlpha = groupAlpha;

  // Soft subtle circular halo backing behind the cycle ring
  ctx.save();
  ctx.strokeStyle = "rgba(255, 248, 225, 0.38)";
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 1. Curved Arc Arrows connecting Node i -> Node (i+1)%n with traveling glowing light orbs!
  for (let i = 0; i < n; i++) {
    // Arrow i sweeps out right after Node i appears (smoothly from activeCount = i+0.25 -> i+0.95)
    const arrowP = clamp((activeCount - (i + 0.22)) / 0.65, 0, 1);
    if (arrowP <= 0.02) continue;

    const a0 = nodePos[i].ang + arcPad;
    const a1Full = nodePos[i].ang + stepAng - arcPad;
    if (a1Full <= a0 + 0.08) continue;
    const a1 = lerp(a0, a1Full, easeOutExpo(arrowP));
    const col = nodes[i].color || "#FFB300";

    ctx.save();
    ctx.lineCap = "round";
    // Crisp dark outline casing
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 12.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius, a0, a1);
    ctx.stroke();

    // Vibrant golden/node-colored inner arc
    ctx.strokeStyle = col;
    ctx.lineWidth = 7.0;
    ctx.beginPath();
    ctx.arc(0, 0, radius, a0, a1);
    ctx.stroke();

    // Crisp filled triangular arrowhead aligned tangent to arc end
    const tipX = Math.cos(a1) * radius;
    const tipY = Math.sin(a1) * radius;
    const tangent = a1 + Math.PI * 0.5;
    ctx.save();
    ctx.translate(tipX, tipY);
    ctx.rotate(tangent);
    ctx.fillStyle = col;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.lineTo(-9, -9.5);
    ctx.lineTo(-5, 0);
    ctx.lineTo(-9, 9.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Traveling glowing light orb gliding smoothly along active curved arc!
    if (arrowP > 0.75) {
      const orbT = (time * 0.85 + i * 0.33) % 1;
      const orbA = lerp(a0 + 0.06, a1 - 0.08, orbT);
      const ox = Math.cos(orbA) * radius;
      const oy = Math.sin(orbA) * radius;
      ctx.fillStyle = "#FFFDE7";
      ctx.beginPath();
      ctx.arc(ox, oy, 5.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. Circular Icon Nodes popping in sequentially with EASE_POP_IN!
  for (let i = 0; i < n; i++) {
    const nodeP = clamp((activeCount - i) / 0.42, 0, 1);
    if (nodeP <= 0.01) continue;

    const sc = Math.max(0.01, EASE_POP_IN(nodeP));
    const { x, y } = nodePos[i];
    const nd = nodes[i];
    const col = nd.color || "#FFB300";

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);

    // Soft node drop shadow
    ctx.fillStyle = "rgba(44, 34, 30, 0.24)";
    ctx.beginPath();
    ctx.arc(0, 6, nodeR + 2, 0, Math.PI * 2);
    ctx.fill();

    // Colored ring + warm cream circle backing
    ctx.fillStyle = col;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W + 0.5;
    ctx.beginPath();
    ctx.arc(0, 0, nodeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = CREAM_WHITE;
    ctx.beginPath();
    ctx.arc(0, 0, nodeR - 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Clipped custom illustration icon inside node circle
    if (typeof nd.drawIconFn === "function") {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, nodeR - 8, 0, Math.PI * 2);
      ctx.clip();
      nd.drawIconFn(ctx, nodeR - 10, time);
      ctx.restore();
    }

    // Crisp label pill below node, horizontally clamped inside safe 720px bounds!
    if (nd.label) {
      const lblSize = opts.labelFontSize || 21;
      ctx.font = `800 ${lblSize}px ${FONT_FAMILY}`;
      const halfW = ctx.measureText(nd.label).width * 0.5 + 16;
      const worldX = cx + x;
      let shiftX = 0;
      if (worldX - halfW < 20) shiftX = 20 - (worldX - halfW);
      if (worldX + halfW > 700) shiftX = 700 - (worldX + halfW);
      drawPillBadge(ctx, shiftX, nodeR + 18, nd.label, {
        bg: CREAM_WHITE,
        fg: OUTLINE,
        fontSize: lblSize,
        padX: 14,
        padY: 6,
      });
    }

    ctx.restore();
  }

  ctx.restore();
}
