import { OUTLINE } from "../theme/palette.js";

export function drawShrimp(ctx, x, y, scale = 1, dir = 1, opts = {}) {
  const { pink = true, hero = false, dead = false, skinny = false, glowingEyes = false, bindle = false, time = 0 } = opts;
  const wiggle = dead ? 0 : skinny ? Math.sin(time * 28) * 0.04 : Math.sin(time * 8 + x * 0.05) * 0.06;
  const shiverX = skinny ? Math.sin(time * 32) * 2.0 : 0;
  const yScale = skinny ? 0.60 : 1.0;

  ctx.save();
  ctx.translate(x + shiverX, y);
  ctx.scale(dir * scale, (dead ? -1 : 1) * scale * yScale);
  ctx.rotate(wiggle);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const bodyCol = dead || skinny ? "#B5BDC2" : hero ? "#FF764F" : pink ? "#E8927C" : "#B8C8C8";
  const tailCol = dead || skinny ? "#8E979C" : hero ? "#E85634" : pink ? "#D9755D" : "#8AA3A8";

  // Antennae
  ctx.beginPath();
  ctx.moveTo(22, -4);
  ctx.quadraticCurveTo(38, -16, 48, -10);
  ctx.moveTo(22, 0);
  ctx.quadraticCurveTo(36, -6, 46, 2);
  ctx.stroke();

  // Legs
  for (let i = -8; i <= 12; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, 7);
    ctx.lineTo(i - 3, 14);
    ctx.stroke();
  }

  // Tail fan
  ctx.fillStyle = tailCol;
  ctx.beginPath();
  ctx.moveTo(-24, 2);
  ctx.lineTo(-36, -6);
  ctx.lineTo(-33, 4);
  ctx.lineTo(-36, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Segmented curved body
  ctx.fillStyle = bodyCol;
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.quadraticCurveTo(6, -12, -24, 2);
  ctx.quadraticCurveTo(-8, 10, 24, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  for (let sx = -12; sx <= 10; sx += 7) {
    ctx.beginPath();
    ctx.moveTo(sx, -4);
    ctx.lineTo(sx - 2, 6);
    ctx.stroke();
  }

  // Eye
  if (glowingEyes) {
    ctx.fillStyle = "#FF2E2E";
    ctx.shadowColor = "#FF2E2E";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(16, -2, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  } else {
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(16, -2, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    if (dead) {
      ctx.font = "bold 7px sans-serif";
      ctx.fillText("x", 14, 0);
    } else {
      ctx.beginPath();
      ctx.arc(16.8, -2, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 4 falling sweat drops + sad drooping eye if skinny
  if (skinny) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(12, -7);
    ctx.lineTo(20, -4);
    ctx.stroke();

    ctx.fillStyle = "#7CE0FF";
    ctx.lineWidth = 1.6;
    for (let s = 0; s < 5; s++) {
      const sy = ((time * 24 + s * 5) % 18);
      const sx = -16 + s * 9;
      ctx.beginPath();
      ctx.arc(sx, -18 + sy, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Clear diagonal wooden carrying pole across shoulder + red polka-dot cloth bundle hanging cleanly under rear tip!
  if (bindle) {
    // 1. Cloth bundle hanging underneath rear tip of pole
    ctx.fillStyle = "#E84A3C";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(-41, -18, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // White polka dots on cloth bundle
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(-45, -21, 2.2, 0, Math.PI * 2);
    ctx.arc(-36, -19, 2.0, 0, Math.PI * 2);
    ctx.arc(-41, -13, 2.1, 0, Math.PI * 2);
    ctx.fill();

    // 2. Bold wooden stick vác chéo vai drawn IN FRONT OF bundle knot so stick is 100% unmistakable!
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 7.2;
    ctx.beginPath();
    ctx.moveTo(10, -4);
    ctx.lineTo(-50, -37);
    ctx.stroke();

    ctx.strokeStyle = "#9C6938";
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(10, -4);
    ctx.lineTo(-50, -37);
    ctx.stroke();

    // 3. Cloth tie knot wrapping around the rear tip of the pole
    ctx.fillStyle = "#E84A3C";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-41, -31, 6, 4, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export function drawCrab(ctx, x, y, scale = 1, time = 0) {
  const bob = Math.sin(time * 5 + x) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";

  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(s * 14, -2 + i * 4);
      ctx.lineTo(s * 24, 2 + i * 5);
      ctx.lineTo(s * 27, 10 + i * 4);
      ctx.stroke();
    }
  }

  ctx.fillStyle = "#E88D48";
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(s * 18, -14, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = "#68A377";
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FFFFFF";
  for (const ex of [-6, 6]) {
    ctx.beginPath();
    ctx.arc(ex, -13, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(ex, -13, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
  }

  ctx.beginPath();
  ctx.arc(0, 1, 5, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

export function drawFish(ctx, x, y, scale = 1, dir = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  ctx.fillStyle = "#B9D2DF";

  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(-24, -7);
  ctx.lineTo(-24, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(9, -2, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawMosquito(ctx, x, y, time, scale = 1.65, tilt = 0) {
  const wing = Math.sin(time * 28 * Math.PI * 2) * 0.55;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";

  // Long dangling legs
  ctx.beginPath();
  ctx.moveTo(-3, 2);
  ctx.lineTo(-8, 9);
  ctx.lineTo(-12, 13);
  ctx.moveTo(0, 3);
  ctx.lineTo(0, 10);
  ctx.lineTo(-2, 14);
  ctx.moveTo(3, 2);
  ctx.lineTo(7, 9);
  ctx.lineTo(10, 12);
  ctx.stroke();

  // Flapping translucent wings
  ctx.fillStyle = "rgba(235, 245, 255, 0.85)";
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.rotate(-0.4 + dir * wing);
    ctx.beginPath();
    ctx.ellipse(-2, -7, 9, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Striped abdomen + thorax + head
  ctx.fillStyle = "#3B3734";
  ctx.beginPath();
  ctx.ellipse(-3, 0, 7.5, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#D4D0C8";
  ctx.fillRect(-5, -2, 2, 4);
  ctx.fillRect(-1, -2, 2, 4);

  ctx.fillStyle = "#231F20";
  ctx.beginPath();
  ctx.arc(5, -1, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Sharp proboscis
  ctx.beginPath();
  ctx.moveTo(7, -1);
  ctx.lineTo(15, 2);
  ctx.stroke();
  ctx.restore();
}

export function drawShrimpMound(ctx, centerX, floorY, time = 0, dumpProgress = 1) {
  // 36 living shrimp & crabs: rain down from UNDER thatched roof eaves (y=558) into tall mound!
  ctx.save();
  for (let i = 0; i < 36; i++) {
    const layer = Math.floor(i / 10);
    const span = 195 - layer * 44;
    const targetX = centerX - span + ((i * 53) % Math.max(24, span * 2));
    const targetY = floorY - 6 - layer * 14 - (i % 3) * 4;

    const pDelay = (i % 7) * 0.06;
    const fallT = Math.max(0, Math.min(1, (dumpProgress - pDelay) / 0.55));
    let x = targetX;
    let y = targetY;
    let rot = (((i * 37) % 10) - 5) * 0.08;

    if (fallT < 1) {
      // Strictly start below raised roof eaves (y=528) so shrimp rain down cleanly inside hut!
      const startY = 528 + (i % 4) * 10;
      const b = fallT < 0.75 ? (fallT / 0.75) * (fallT / 0.75) : 1 - Math.sin(((fallT - 0.75) / 0.25) * Math.PI) * 0.14;
      y = startY + (targetY - startY) * b;
      rot += fallT * 1.6;
    } else {
      // Living Motion: independent phase, freq, burst jump for shrimp, scuttle for crab
      const phase = (i * 1.73) % (Math.PI * 2);
      const freq = 2.6 + (i % 5) * 0.85;
      if (i % 3 === 0) {
        x += Math.sin(time * freq + phase) * 4.5;
      } else {
        rot += Math.sin(time * freq * 2.2 + phase) * 0.24;
        const burst = Math.max(0, Math.sin(time * 1.9 + phase) - 0.55) / 0.45;
        y -= burst * Math.abs(Math.sin(time * 14 + phase)) * 11;
      }
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    if (i % 3 === 0) drawCrab(ctx, 0, 0, 0.72, time + i);
    else drawShrimp(ctx, 0, 0, 0.84, i % 2 === 0 ? 1 : -1, { pink: i % 2 === 0, time });
    ctx.restore();
  }
  ctx.restore();
}

export function drawThoughtBubbleSea(ctx, x, y, scale = 1) {
  // Large screen-space fluffy white cloud (~72% of 720px screen width = ~520px wide!) centered clearly below Top Title
  if (scale <= 0.02) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.2;
  ctx.lineJoin = "round";

  // 2 white thought-trail circles descending toward the Hero shrimp below
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(-36, 152, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-14, 194, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Fluffy scalloped cloud silhouette (~510px wide x ~260px tall)
  const puffs = [
    [-195, 8, 66],
    [-135, -72, 76],
    [-18, -94, 86],
    [115, -76, 78],
    [195, 8, 68],
    [132, 76, 74],
    [0, 88, 78],
    [-128, 76, 74],
  ];
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  for (const [px, py, pr] of puffs) {
    ctx.moveTo(px + pr, py);
    ctx.arc(px, py, pr, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.stroke();

  // Solid white interior fill to cover inner puff strokes
  ctx.beginPath();
  ctx.ellipse(0, 0, 212, 114, 0, 0, Math.PI * 2);
  ctx.fill();

  // Clipped tropical island + palm tree + sun + sea + bold BIỂN
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 206, 108, 0, 0, Math.PI * 2);
  ctx.clip();

  // Bright sky
  ctx.fillStyle = "#8BE0FF";
  ctx.fillRect(-230, -130, 460, 148);
  // Deep tropical ocean
  ctx.fillStyle = "#247CB8";
  ctx.fillRect(-230, 14, 460, 120);
  // Subtle ocean wave highlights
  ctx.strokeStyle = "rgba(255,255,255,0.65)";
  ctx.lineWidth = 3.5;
  for (const [wx, wy] of [
    [-130, 46],
    [95, 38],
    [145, 72],
    [-65, 84],
  ]) {
    ctx.beginPath();
    ctx.arc(wx, wy, 18, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }

  // Golden sun
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.fillStyle = "#FCE078";
  ctx.beginPath();
  ctx.arc(118, -46, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sandy island mound
  ctx.fillStyle = "#F5D27A";
  ctx.beginPath();
  ctx.ellipse(-78, 22, 82, 28, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Curved palm tree trunk
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(-88, 10);
  ctx.quadraticCurveTo(-76, -34, -58, -62);
  ctx.stroke();
  ctx.strokeStyle = "#8F5A34";
  ctx.lineWidth = 6.5;
  ctx.stroke();

  // Lush palm fronds
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.fillStyle = "#52AD4E";
  for (const a of [-2.55, -1.85, -1.05, -0.3, 0.45]) {
    ctx.save();
    ctx.translate(-58, -62);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(26, 0, 28, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Bold crisp BIỂN label
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 9;
  ctx.font = `800 56px "Baloo2Local", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.strokeText("BIỂN", 46, 52);
  ctx.fillText("BIỂN", 46, 52);
  ctx.restore();

  ctx.restore();
}
