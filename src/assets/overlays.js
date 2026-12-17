import { CANVAS_W, CANVAS_H, OUTLINE, STROKE_W } from "../theme/palette.js";
import { mulberry32 } from "../engine/math.js";
import { drawShrimp, drawCrab } from "./creatures.js";

const EYE_RNG = mulberry32(8842);
const ORGANIC_EYES = [];
// Stratified jittered layout: 46 crisp eye pairs densely filling the entire net belly (x=1850..2076, y=800..892)
for (let row = 0; row < 5; row++) {
  const cols = row === 0 || row === 4 ? 8 : 10;
  for (let col = 0; col < cols; col++) {
    const u = (col + 0.18 + EYE_RNG() * 0.64) / cols;
    const v = (row + 0.16 + EYE_RNG() * 0.68) / 5;
    const ex = 1852 + u * 222;
    const ey = 804 + v * 86;
    ORGANIC_EYES.push({ ex, ey, phase: EYE_RNG() * 6.28 });
  }
}

function netSacPath(ctx, bulge, sway, torn, untied, deployProgress = 1, arcY = 0, tailBounceY = 0) {
  const tailX = 1790 + (2075 - 1790) * deployProgress;
  const midX = 1790 + (1925 - 1790) * deployProgress;
  const yOff = arcY + tailBounceY;
  ctx.beginPath();
  ctx.moveTo(1790, 770);
  ctx.quadraticCurveTo(midX, 815 - bulge * 0.65 + arcY * 0.7, tailX + sway, 836 - bulge * 0.45 + yOff);
  if (torn) {
    ctx.lineTo(tailX + 20, 855);
    ctx.lineTo(tailX - 13, 876);
    ctx.lineTo(tailX + 17, 898);
    ctx.lineTo(tailX - 3, 914);
  } else if (untied) {
    ctx.lineTo(tailX + 35 + sway, 832);
    ctx.lineTo(tailX + 37 + sway, 912);
  } else {
    ctx.quadraticCurveTo(tailX + 46 * deployProgress + sway, 874 + yOff, tailX + sway, 906 + bulge * 0.35 + yOff);
  }
  ctx.quadraticCurveTo(midX + 5, 912 + bulge * 0.48 + arcY * 0.4, 1790, 895);
  ctx.closePath();
}

export function drawNetBack(ctx, time, opts = {}) {
  const {
    visible = true,
    fullness = 0.6,
    torn = false,
    untied = false,
    deployProgress = 1,
    arcY = 0,
    tailBounceY = 0,
  } = opts;
  if (!visible || deployProgress <= 0.02) return;
  const bulge = 34 * fullness;
  const sway = Math.sin(time * 3.5) * (fullness > 0.05 ? 3.5 : 1.5);

  ctx.save();
  // Thin golden-yellow net collar rim in Layer 1 (behind waterfall & flowing shrimp)
  ctx.fillStyle = "#D4A34A";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.fillRect(1786, 768, 5.5, 128);
  ctx.strokeRect(1786, 768, 5.5, 128);

  netSacPath(ctx, bulge, sway, torn, untied, deployProgress, arcY, tailBounceY);
  ctx.fillStyle = "rgba(52, 62, 70, 0.56)";
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.stroke();
  ctx.restore();
}

export function drawNetFront(ctx, time, opts = {}) {
  const {
    visible = true,
    fullness = 0.6,
    torn = false,
    untied = false,
    ropeAttached = false,
    ropeStart = { x: 1740, y: 634 },
    pullTension = 0,
    deployProgress = 1,
    arcY = 0,
    tailBounceY = 0,
    postRip = 0,
  } = opts;
  if (!visible || deployProgress <= 0.02) return;

  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const bulge = 34 * fullness;
  const sway = Math.sin(time * 3.5) * (fullness > 0.05 ? 3.5 : 1.5);
  const tailX = 1790 + (2075 - 1790) * deployProgress;

  // Layer 2: Accumulated catch inside tail (NEVER glow eyes here — cone-masked flashlight handles all red eyes!)
  ctx.save();
  netSacPath(ctx, bulge, sway, torn, untied, deployProgress, arcY, tailBounceY);
  ctx.clip();
  const catchCount = fullness < 0.05 ? 0 : Math.max(2, Math.round(fullness * 22));
  for (let i = 0; i < catchCount; i++) {
    const cx = 1895 + (i % 7) * 28 + Math.sin(i * 2.1) * 7;
    const cy = 828 + Math.floor(i / 7) * 22 + Math.sin(time * 6 + i) * 3;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(((i * 1.37) % 1.5) - 0.75);
    if (i % 3 === 0) {
      drawCrab(ctx, 0, 0, 0.72, time + i);
    } else {
      drawShrimp(ctx, 0, 0, 0.85, i % 2 === 0 ? 1 : -1, {
        pink: i % 2 === 0,
        glowingEyes: false,
        time,
      });
    }
    ctx.restore();
  }

  // Layer 3: Front curved mesh crosshatch (NO solid yellow blocking bar!)
  ctx.strokeStyle = "rgba(235, 240, 244, 0.50)";
  ctx.lineWidth = 1.4;
  for (let gx = 1760; gx < 2160; gx += 18) {
    ctx.beginPath();
    ctx.moveTo(gx, 750);
    ctx.quadraticCurveTo(gx + 45, 845 - bulge * 0.25, gx + 90, 940);
    ctx.moveTo(gx + 90, 750);
    ctx.quadraticCurveTo(gx + 45, 845 + bulge * 0.25, gx, 940);
    ctx.stroke();
  }
  ctx.restore();

  // Thin net collar at culvert mouth (open passage, never blocks!)
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1790, 768);
  ctx.lineTo(1790, 776);
  ctx.moveTo(1790, 890);
  ctx.lineTo(1790, 898);
  ctx.stroke();

  // Big red bow tie ONLY when tied & deployed
  if (!torn && !untied && deployProgress > 0.7) {
    drawRedBow(ctx, tailX + 9 + sway, 872 + arcY + tailBounceY, 1.12);
  }

  // Yellow jagged starburst explosion at tear point
  if (torn && postRip < 0.85) {
    const burstScale = 0.6 + postRip * 0.9;
    ctx.save();
    ctx.translate(tailX + 8, 874);
    ctx.scale(burstScale, burstScale);
    ctx.globalAlpha = Math.max(0, 1 - postRip * 1.15);
    ctx.fillStyle = "#FFE24A";
    ctx.strokeStyle = "#FF6A2B";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let k = 0; k < 16; k++) {
      const a = (k * Math.PI) / 8;
      const r = k % 2 === 0 ? 44 : 18;
      if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Single curved Quadratic Bezier wooden pole (avoids lantern); flies cleanly OUT of frame on tear!
  if (ropeAttached) {
    if (!torn) {
      const midX = (ropeStart.x + 2080 + sway) * 0.5;
      const midY = Math.max(765, ropeStart.y + 125 - 24 * pullTension);
      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 10.5;
      ctx.beginPath();
      ctx.moveTo(ropeStart.x, ropeStart.y);
      ctx.quadraticCurveTo(midX, midY, 2080 + sway, 870);
      ctx.stroke();
      ctx.strokeStyle = "#9A6C38";
      ctx.lineWidth = 6.0;
      ctx.stroke();
      ctx.restore();
    } else if (postRip < 0.55) {
      // Snapped pole kicks up-left and tumbles completely out of frame with gravity (ZERO floating stick at 42.0s!)
      const p = postRip / 0.55;
      const px = ropeStart.x - p * 180;
      const py = ropeStart.y - Math.sin(p * Math.PI) * 140 + p * p * 260;
      const ang = -0.8 - p * 3.8;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p * 1.15);
      ctx.translate(px, py);
      ctx.rotate(ang);
      ctx.lineCap = "round";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 10.0;
      ctx.beginPath();
      ctx.moveTo(-55, 0);
      ctx.lineTo(55, 0);
      ctx.stroke();
      ctx.strokeStyle = "#9A6C38";
      ctx.lineWidth = 5.5;
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.restore();
}

function drawRedBow(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#E84A3C";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;

  // 2 long flowing ribbon tails
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(8, 18, 16, 26);
  ctx.lineTo(10, 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(-8, 18, -14, 26);
  ctx.lineTo(-8, 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Left & right bow loops
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-16, -11);
  ctx.lineTo(-16, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(16, -11);
  ctx.lineTo(16, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawFlashlightSpotlight(ctx, originX, originY, targetX, targetY, time, beamOn = true) {
  // When beam is OFF (34.43-35.15s): keep normal crisp moonlit night scene (no 0.86 blackout veil hiding Ông!)
  if (!beamOn) return;

  // Deep night vignette + translucent warm light cone (alpha <= 0.28) + 46 vivid neon-red eyes STRICTLY DOUBLE-CLIPPED inside net & beam!
  const p1x = targetX - 185;
  const p1y = targetY + 155;
  const p2x = targetX + 205;
  const p2y = targetY - 125;

  ctx.save();
  ctx.save();
  ctx.filter = "blur(14px)";
  ctx.fillStyle = "rgba(4, 7, 16, 0.86)";
  ctx.beginPath();
  ctx.rect(-500, -500, 4000, 3000);
  ctx.moveTo(originX, originY);
  ctx.lineTo(p1x, p1y);
  ctx.lineTo(p2x, p2y);
  ctx.closePath();
  ctx.fill("evenodd");

  // Subtle contrast shade inside net so glowing crimson eyes pop intensely
  ctx.filter = "none";
  ctx.save();
  netSacPath(ctx, 34 * 0.98, Math.sin(time * 3.5) * 3.5, false, false, 1);
  ctx.fillStyle = "rgba(8, 12, 22, 0.42)";
  ctx.fill();
  ctx.restore();

  // Translucent warm golden beam (alpha <= 0.28 so it NEVER washes out the net!)
  ctx.filter = "blur(10px)";
  const grad = ctx.createRadialGradient(originX, originY, 12, targetX, targetY, 420);
  grad.addColorStop(0, "rgba(255, 236, 145, 0.28)");
  grad.addColorStop(0.55, "rgba(255, 224, 120, 0.12)");
  grad.addColorStop(1, "rgba(255, 210, 100, 0.0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(originX, originY);
  ctx.lineTo(p1x, p1y);
  ctx.lineTo(p2x, p2y);
  ctx.closePath();
  ctx.fill();
  ctx.filter = "none";
  ctx.restore();

  // DOUBLE-CLIP: (1) inside inset net sac AND (2) strictly inside exact flashlight cone polygon -> ZERO eyes in the dark!
  ctx.save();
  netSacPath(ctx, 34 * 0.98, Math.sin(time * 3.5) * 3.5, false, false, 1);
  ctx.clip();
  ctx.beginPath();
  ctx.rect(1842, 795, 248, 98);
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(originX, originY);
  ctx.lineTo(p1x, p1y);
  ctx.lineTo(p2x, p2y);
  ctx.closePath();
  ctx.clip();

  for (const item of ORGANIC_EYES) {
    const pulse = 0.88 + 0.12 * Math.sin(time * 8 + item.phase);

    // Crisp crimson radial glow around each pair
    const rg = ctx.createRadialGradient(item.ex, item.ey, 1, item.ex, item.ey, 9.5 * pulse);
    rg.addColorStop(0, "rgba(255, 35, 35, 0.78)");
    rg.addColorStop(0.55, "rgba(255, 25, 25, 0.30)");
    rg.addColorStop(1, "rgba(255, 25, 25, 0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(item.ex, item.ey, 9.5 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Sharp paired neon red dots with fine dark rim + tiny specular highlight
    ctx.strokeStyle = "#320000";
    ctx.lineWidth = 1.1;
    for (const dx of [-3.1, 3.1]) {
      ctx.fillStyle = "#FF2A2A";
      ctx.beginPath();
      ctx.arc(item.ex + dx, item.ey, 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FFD6D0";
      ctx.beginPath();
      ctx.arc(item.ex + dx - 0.7, item.ey - 0.7, 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  ctx.restore();
}

export function drawAstronomyCard(ctx, time, progress) {
  // Close cleanly before NƯỚC RÒNG SÁT ĐÁY (progress > 0.50 -> 0)
  const enter = Math.min(1, progress * 5);
  const exit = progress > 0.5 ? Math.max(0, 1 - (progress - 0.5) / 0.1) : 1;
  const s = enter * exit;
  if (s <= 0.02) return;

  ctx.save();
  ctx.translate(CANVAS_W / 2, 390);
  ctx.scale(s, s);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;

  ctx.fillStyle = "#10214A";
  ctx.beginPath();
  ctx.roundRect(-315, -145, 630, 290, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FFFFFF";
  for (let i = 0; i < 24; i++) {
    const sx = -280 + ((i * 73) % 560);
    const sy = -120 + ((i * 41) % 240);
    ctx.beginPath();
    ctx.arc(sx, sy, (i % 2) + 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sun
  ctx.fillStyle = "#FFC933";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-205, 0, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#FFC933";
  ctx.lineWidth = 5;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6 + time * 0.4;
    ctx.beginPath();
    ctx.moveTo(-205 + Math.cos(a) * 62, Math.sin(a) * 62);
    ctx.lineTo(-205 + Math.cos(a) * 76, Math.sin(a) * 76);
    ctx.stroke();
  }

  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(-219, -8, 4.5, 0, Math.PI * 2);
  ctx.arc(-191, -8, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(-205, 2, 14, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Alignment line
  ctx.save();
  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = "rgba(255,210,100,0.65)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-140, 0);
  ctx.lineTo(155, 0);
  ctx.stroke();
  ctx.restore();

  // Earth with strong horizontal tidal bulge stretching toward Sun & Moon (15 & 30)
  const is15 = progress < 0.34;
  const bulgeStretch = 68 + Math.sin(time * 6.5) * 10;
  const bulgeHeight = 40 - Math.sin(time * 6.5) * 4;
  ctx.save();
  ctx.translate(155, 0);
  ctx.fillStyle = "rgba(92, 198, 245, 0.62)";
  ctx.strokeStyle = "#5CC6F5";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, bulgeStretch, bulgeHeight, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#3E8EDE";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#6FB85C";
  ctx.beginPath();
  ctx.ellipse(-12, -8, 15, 10, 0.3, 0, Math.PI * 2);
  ctx.ellipse(14, 12, 12, 8, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  const mx = is15 ? 255 : 20;
  const my = is15 ? -58 : 0;
  ctx.fillStyle = "#FCEFB5";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(mx, my, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 5;
  ctx.font = `800 24px "Baloo2Local", sans-serif`;
  ctx.textAlign = "center";
  const label = is15 ? "15" : "30";
  ctx.strokeText(label, mx, my + 42);
  ctx.fillText(label, mx, my + 42);

  ctx.restore();
}

export function drawMoneyStack(ctx, x, bottomY, heightFrac = 1.0, flyAwayT = 0) {
  const layers = Math.max(2, Math.round(heightFrac * 12));
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  for (const sx of [x - 32, x + 32]) {
    for (let i = 0; i < layers; i++) {
      const y = bottomY - i * 8;
      ctx.fillStyle = "#7FD675";
      ctx.fillRect(sx - 26, y - 8, 52, 10);
      ctx.strokeRect(sx - 26, y - 8, 52, 10);
      ctx.fillStyle = "#4A9E42";
      ctx.fillRect(sx - 8, y - 8, 16, 10);
      ctx.strokeRect(sx - 8, y - 8, 16, 10);
    }
  }
  if (flyAwayT > 0.02 && flyAwayT < 0.98) {
    const topY = bottomY - layers * 8;
    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const bx = x + side * (24 + flyAwayT * (55 + (i % 3) * 28));
      const by = topY - flyAwayT * (75 + (i % 3) * 24);
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(side * flyAwayT * (1.2 + (i % 3) * 0.4));
      ctx.globalAlpha = Math.max(0, 1 - flyAwayT * 0.85);
      ctx.fillStyle = "#85D47A";
      ctx.fillRect(-16, -8, 32, 16);
      ctx.strokeRect(-16, -8, 32, 16);
      ctx.restore();
    }
  }
  ctx.restore();
}

export function drawBanknotes(ctx, time, progress) {
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const bx = 95 + ((i * 58) % 530) + Math.sin(time * 3.8 + i) * 22;
    const by = 210 + ((progress * 560 + i * 48) % 460);
    const rot = Math.sin(time * 5 + i) * 0.55;
    const spinX = Math.cos(time * 7 + i * 1.3);
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(rot);
    ctx.scale(Math.abs(spinX) * 0.7 + 0.3, 1);
    ctx.fillStyle = "#85D47A";
    ctx.fillRect(-20, -10, 40, 20);
    ctx.strokeRect(-20, -10, 40, 20);
    ctx.fillStyle = "#4A9E42";
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawTideArrow(ctx, x, y, dirDown = true, time = 0) {
  const bob = Math.sin(time * 6) * 5;
  ctx.save();
  ctx.translate(x, y + bob);
  if (!dirDown) ctx.scale(1, -1);
  ctx.fillStyle = "#FCE078";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-7, -22);
  ctx.lineTo(7, -22);
  ctx.lineTo(7, 4);
  ctx.lineTo(15, 4);
  ctx.lineTo(0, 24);
  ctx.lineTo(-15, 4);
  ctx.lineTo(-7, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
