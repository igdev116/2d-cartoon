import {
  CANVAS_W,
  CANVAS_H,
  GROUND_Y,
  OUTLINE,
  STROKE_W,
  CREAM_WHITE,
  CEL_SHADOW,
  drawContactShadow,
} from "../../../src/theme/palette.js";
import {
  clamp,
  lerp,
  smoothstep,
  easeOutBack,
  easeOutQuart,
  easeOutExpo,
  easeOutCubic,
  mulberry32,
} from "../../../src/engine/math.js";

// Unified Cà Mau World Coordinates
export const DIKE = { x0: 520, x1: 900 };
export const CULVERT = { x0: 545, x1: 904, yTop: 778, yBot: 814 };
export const POND = { x0: 900, x1: 1850, bedY: 946 };
export const ISLAND = { x: 1350, w: 236 };
export const RIGHT_BANK_X = 1850;

const SHELL_SPECKS = (() => {
  const rng = mulberry32(50501);
  const arr = [];
  for (let i = 0; i < 66; i++) {
    arr.push({
      x: -700 + rng() * 4100,
      y: GROUND_Y + 292 + (rng() - 0.5) * 38,
      r: 4.5 + rng() * 3.5,
      rot: (rng() - 0.5) * 0.6,
    });
  }
  return arr;
})();

const MUD_BLOTCHES = (() => {
  const rng = mulberry32(50519);
  const arr = [];
  for (let i = 0; i < 120; i++) {
    arr.push({
      x: -800 + rng() * 4200,
      y: GROUND_Y + 60 + rng() * 880,
      rx: 16 + rng() * 34,
      ry: 6 + rng() * 12,
      dark: rng() > 0.45,
    });
  }
  return arr;
})();

const FALLING_MANGROVE_LEAVES = (() => {
  const rng = mulberry32(51203);
  const arr = [];
  for (let i = 0; i < 30; i++) {
    arr.push({
      ox: (rng() - 0.5) * 215,
      speed: 0.3 + rng() * 0.22,
      sway: 14 + rng() * 18,
      phase: rng() * 6.28,
      yellow: rng() > 0.2,
      len: 10 + rng() * 5,
    });
  }
  return arr;
})();

const NIGHT_STARS = (() => {
  const rng = mulberry32(58801);
  const arr = [];
  for (let i = 0; i < 38; i++) {
    arr.push({
      x: 30 + rng() * (CANVAS_W - 60),
      y: 26 + rng() * 460,
      r: 1.6 + rng() * 2.2,
      phase: rng() * 6.28,
    });
  }
  return arr;
})();

/**
 * Striped Cà Mau Tiger Prawn (`tôm sú`) — supports vertical head-up gasping (`verticalGasp: true`)!
 */
export function drawTigerPrawn(ctx, x, y, scale = 1, dir = 1, time = 0, opts = {}) {
  const { gasping = false, verticalGasp = false, baby = false, phase = 0, angleOverride = null } = opts;
  const s = scale * (baby ? 0.68 : 1.0);
  ctx.save();
  ctx.translate(x, y + Math.sin(time * (verticalGasp ? 7.5 : 4.5) + phase) * 2.4);
  if (verticalGasp) {
    // Rotate vertically nose-up gasping right at water surface!
    ctx.rotate(-Math.PI * 0.46 + Math.sin(time * 8 + phase) * 0.12);
    ctx.scale(s, s);
  } else {
    ctx.scale(dir * s, s);
    if (angleOverride != null) ctx.rotate(angleOverride);
    else if (gasping) ctx.rotate(-0.42);
  }
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Sweeping antennae
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(14, -2);
  ctx.quadraticCurveTo(26, -12, 34, -8);
  ctx.moveTo(14, 1);
  ctx.quadraticCurveTo(24, -4, 31, 4);
  ctx.stroke();

  // Paddling swimmerets
  for (let i = 0; i < 4; i++) {
    const kick = Math.sin(time * 16 + phase + i) * 2;
    ctx.beginPath();
    ctx.moveTo(-10 + i * 5, 4);
    ctx.lineTo(-12 + i * 5 + kick, 9);
    ctx.stroke();
  }

  // Fan tail
  ctx.lineWidth = 1.9;
  ctx.fillStyle = "#5F8399";
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(-25, -6);
  ctx.lineTo(-23, 0);
  ctx.lineTo(-25, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Curved segmented tiger prawn body
  ctx.fillStyle = "#90B4C7";
  ctx.beginPath();
  ctx.moveTo(-17, 0);
  ctx.quadraticCurveTo(-2, -10, 15, -3);
  ctx.quadraticCurveTo(18, 2, 13, 5);
  ctx.quadraticCurveTo(-2, 1, -17, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Iconic dark stripes
  ctx.strokeStyle = "#395261";
  ctx.lineWidth = 2.2;
  for (const sx of [-9, -3, 3, 8]) {
    ctx.beginPath();
    ctx.moveTo(sx, -5.5);
    ctx.lineTo(sx - 1.5, 2.2);
    ctx.stroke();
  }

  // Eye (panicked wide white ring when gasping!)
  if (verticalGasp) {
    ctx.fillStyle = CREAM_WHITE;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(12, -1.5, 3.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(12.6, -1.5, 1.3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(12, -1.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gasping oxygen bubbles popping off nose!
  if (gasping || verticalGasp) {
    for (let b = 0; b < 2; b++) {
      const bp = (time * 1.6 + phase + b * 0.5) % 1;
      ctx.fillStyle = "rgba(235, 250, 255, 0.9)";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(18 + bp * 16, -2 + (b - 0.5) * 6, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Dynamic Hook Jumping Prawns leaping out of shimmering coastal waves (`00:00–00:02`)!
 */
export function drawJumpingHookPrawns(ctx, time, active) {
  if (!active) return;
  // Positioned strictly over the open shimmering coastal sea water (x < DIKE.x0 = 520)!
  const leaps = [
    { x0: 215, x1: 355, y0: 760, h: 122, offset: 0.08 },
    { x0: 325, x1: 475, y0: 756, h: 146, offset: 0.44 },
    { x0: 265, x1: 420, y0: 762, h: 108, offset: 0.76 },
  ];
  ctx.save();
  for (let i = 0; i < leaps.length; i++) {
    const lp = leaps[i];
    const u = ((time * 0.85 + lp.offset) % 1 + 1) % 1;
    if (u > 0.88) continue;
    const t = u / 0.88;
    const px = lerp(lp.x0, lp.x1, t);
    const py = lp.y0 - Math.sin(t * Math.PI) * lp.h;
    const dy = -Math.cos(t * Math.PI) * lp.h;
    const dx = lp.x1 - lp.x0;
    const ang = Math.atan2(dy, dx);

    // Subtle splash droplets at launch/landing
    if (t < 0.25 || t > 0.78) {
      ctx.fillStyle = "rgba(235, 252, 255, 0.85)";
      for (const ox of [-14, 0, 14]) {
        ctx.beginPath();
        ctx.arc(px + ox, lp.y0 - 4, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawTigerPrawn(ctx, px, py, 1.32, 1, time, { angleOverride: ang, phase: i * 1.4 });
  }
  ctx.restore();
}

/**
 * Adorable Cà Mau `ba khía` mangrove crab with animated shredding pincers & golden leaf shreds!
 */
export function drawBaKhia(ctx, x, y, scale = 1, time = 0, opts = {}) {
  const { clicking = false, eatingLeaf = false, phase = 0 } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (let i = 0; i < 3; i++) {
    const w = Math.sin(time * 10 + phase + i * 1.7) * 2;
    ctx.beginPath();
    ctx.moveTo(-7, -1 + i * 3);
    ctx.lineTo(-14, 3 + i * 3 + w);
    ctx.moveTo(7, -1 + i * 3);
    ctx.lineTo(14, 3 + i * 3 - w);
    ctx.stroke();
  }

  const snap = (clicking || eatingLeaf) ? Math.sin(time * 24 + phase) * 0.38 : Math.sin(time * 4 + phase) * 0.1;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 9, -3);
    ctx.rotate(side * (0.25 + snap));
    ctx.fillStyle = "#E8923C";
    ctx.beginPath();
    ctx.arc(side * 3, -6, 5.4, 0.3, Math.PI * 1.85);
    ctx.lineTo(side * 3, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = "#599E5C";
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 7.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  for (const ex of [-4, 4]) {
    ctx.fillStyle = CREAM_WHITE;
    ctx.beginPath();
    ctx.arc(ex, -5.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(ex, -5.5, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Yellow leaf gripped in pincers + live falling shredded flakes (`CẮN VỤN!`)!
  if (eatingLeaf) {
    ctx.fillStyle = "#F0C946";
    ctx.beginPath();
    ctx.ellipse(0, -11, 10.5, 4.6, Math.sin(time * 16) * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let f = 0; f < 4; f++) {
      const fp = (time * 1.3 + phase + f * 0.25) % 1;
      ctx.fillStyle = "#E6BA3C";
      ctx.beginPath();
      ctx.arc((f - 1.5) * 6, -4 + fp * 36, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawBloodCockle(ctx, x, y, scale = 1, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#A84A3E";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(0, 4, 12, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 1.5;
  for (const ang of [-0.55, -0.2, 0.2, 0.55]) {
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(Math.sin(ang) * 11, 4 - Math.cos(ang) * 11);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Brand-style Lumberjack Worker swinging an axe chopping coastal mangroves (`00:03–00:05`)!
 * Follows strict brand proportions (neck, rounded joints, OUTLINE, cel-shading, contact shadow).
 */
export function drawLumberjackWorker(ctx, x, footY, time) {
  const swing = Math.sin(time * 14.5);
  ctx.save();
  ctx.translate(x, footY);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  drawContactShadow(ctx, 0, 1, 24, 6, 0.22);

  // Legs
  ctx.fillStyle = "#3E4752";
  ctx.beginPath();
  ctx.roundRect(-14, -42, 11, 36, 4);
  ctx.roundRect(3, -42, 11, 36, 4);
  ctx.fill();
  ctx.stroke();

  // Orange vest torso
  ctx.fillStyle = "#E8823A";
  ctx.beginPath();
  ctx.roundRect(-18, -90, 36, 52, 14);
  ctx.fill();
  ctx.stroke();

  // Neck + rounded head
  ctx.fillStyle = "#F7C9A5";
  ctx.fillRect(-5, -99, 10, 11);
  ctx.strokeRect(-5, -99, 10, 11);
  ctx.beginPath();
  ctx.arc(0, -114, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Conical leaf hat
  ctx.fillStyle = "#DFC178";
  ctx.beginPath();
  ctx.moveTo(-26, -121);
  ctx.lineTo(0, -142);
  ctx.lineTo(26, -121);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Swinging arm + steel axe chopping leftward!
  ctx.save();
  ctx.translate(-12, -82);
  ctx.rotate(-0.6 + swing * 0.95);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-26, -12);
  ctx.stroke();
  ctx.strokeStyle = "#F7C9A5";
  ctx.lineWidth = 6.5;
  ctx.stroke();

  // Wooden axe handle & shining steel blade
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-22, -6);
  ctx.lineTo(-42, -38);
  ctx.stroke();
  ctx.strokeStyle = "#B87A3B";
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = "#C8D6DF";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-36, -34);
  ctx.lineTo(-54, -28);
  ctx.quadraticCurveTo(-56, -42, -44, -48);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * Brand-style Young Neighbor / Visitor Character asking "BÍ QUYẾT?" in the bright daylight finale (`01:12–01:15`)!
 */
export function drawVisitorCharacter(ctx, x, footY, time, showQuestion = true) {
  const breath = Math.sin(time * 2.8) * 1.2;
  ctx.save();
  ctx.translate(x, footY);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  drawContactShadow(ctx, 0, 1, 24, 6, 0.22);

  // Dark denim jeans + sneakers
  ctx.fillStyle = "#3E5470";
  ctx.beginPath();
  ctx.roundRect(-13, -48, 11, 42, 4);
  ctx.roundRect(2, -48, 11, 42, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = CREAM_WHITE;
  ctx.beginPath();
  ctx.roundRect(-16, -9, 16, 9, 4);
  ctx.roundRect(1, -9, 16, 9, 4);
  ctx.fill();
  ctx.stroke();

  // Fresh teal polo shirt + neck
  ctx.save();
  ctx.translate(0, breath * 0.5);
  ctx.fillStyle = "#3BA89A";
  ctx.beginPath();
  ctx.roundRect(-19, -98, 38, 54, 15);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = CEL_SHADOW;
  ctx.fillRect(-20, -100, 12, 58);
  ctx.restore();
  ctx.stroke();

  // Curious raised questioning hand pointing left
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-16, -86);
  ctx.quadraticCurveTo(-32, -82, -38, -98);
  ctx.stroke();
  ctx.strokeStyle = "#F7C9A5";
  ctx.lineWidth = 7.5;
  ctx.stroke();
  ctx.fillStyle = "#F7C9A5";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(-38, -100, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Neck + rounded head
  ctx.fillStyle = "#F7C9A5";
  ctx.fillRect(-5, -108, 10, 12);
  ctx.strokeRect(-5, -108, 10, 12);
  ctx.beginPath();
  ctx.arc(0, -125, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Neat dark hair + friendly round glasses + curious expression
  ctx.fillStyle = "#342A26";
  ctx.beginPath();
  ctx.arc(0, -129, 19.5, Math.PI * 0.95, Math.PI * 2.05);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glasses & eyes
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(-7, -124, 5.5, 0, Math.PI * 2);
  ctx.arc(6, -124, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(-7.5, -124, 2.0, 0, Math.PI * 2);
  ctx.arc(5.5, -124, 2.0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-1, -115, 4.2, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();

  // Comic "?" speech bubble popping cleanly above head!
  if (showQuestion) {
    const pop = 1 + Math.sin(time * 7) * 0.06;
    ctx.save();
    ctx.translate(4, -178);
    ctx.scale(pop, pop);
    ctx.fillStyle = CREAM_WHITE;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-58, -22, 116, 40, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#D94832";
    ctx.font = "900 19px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("BÍ QUYẾT?", 0, -1);
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}

export function drawHeldCashFan(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = "round";
  const angles = [-0.48, -0.24, 0, 0.24, 0.48];
  for (let i = 0; i < angles.length; i++) {
    ctx.save();
    ctx.rotate(angles[i] + Math.sin(time * 8 + i) * 0.03);
    ctx.fillStyle = i % 2 === 0 ? "#7FD675" : "#6BC463";
    ctx.beginPath();
    ctx.roundRect(-14, -46, 28, 52, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#3E8C38";
    ctx.beginPath();
    ctx.arc(0, -24, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Golden currency wrapper band across base of cash fan
  ctx.fillStyle = "#FFE055";
  ctx.beginPath();
  ctx.roundRect(-22, -8, 44, 14, 4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Wooden-handle shovel + grounded mud ledge + parabolic flying mud clods for Ông building the central mound (`ĐẮP LÍP`, `00:17–00:18`)!
 */
export function drawShovelAndMudClods(ctx, ongX, ongY, moundX, moundY, time, digActive) {
  if (!digActive) return;
  const swing = Math.sin(time * 9.0);
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";

  // Small shallow mud ledge & water ripple grounding Ông's sandals cleanly in pond mud!
  ctx.fillStyle = "#7D4E30";
  ctx.beginPath();
  ctx.ellipse(ongX, ongY + 4, 34, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(215, 246, 255, 0.72)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(ongX, ongY + 6, 44 + Math.sin(time * 6) * 4, 12, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;

  // Wooden shovel held in Ông's hands swinging toward the growing mud mound
  ctx.save();
  ctx.translate(ongX - 24, ongY - 66 + swing * 12);
  ctx.rotate(-0.45 + swing * 0.48);
  ctx.fillStyle = "#C9964D";
  ctx.beginPath();
  ctx.roundRect(-42, -4, 68, 8, 4);
  ctx.fill();
  ctx.stroke();
  // Steel shovel scoop blade loaded with dark mud!
  ctx.fillStyle = "#8EA0AB";
  ctx.beginPath();
  ctx.roundRect(-62, -11, 24, 22, [10, 4, 4, 10]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#7D4E30";
  ctx.beginPath();
  ctx.arc(-52, -10, 9, Math.PI, 0);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 3 parabolic mud clods arcing from Ông's shovel directly onto the growing central mound!
  for (let i = 0; i < 3; i++) {
    const u = (time * 1.45 + i * 0.33) % 1;
    const cx = lerp(ongX - 58, moundX + (i - 1) * 28, u);
    const cy = lerp(ongY - 62, moundY - 14, u) - Math.sin(u * Math.PI) * 74;
    ctx.fillStyle = "#7A4C2E";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 10, 7, u * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Bulging dripping conical bamboo `lờ` trap overflowing with wriggling prawns hoisted HIGH OVER Ông's head (`00:46`)!
 */
export function drawHoistedLoTrap(ctx, x, y, time, scale = 1.0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";

  // Plump horizontal conical bamboo-mesh trap brimming with prawns
  ctx.fillStyle = "rgba(246, 232, 198, 0.72)";
  ctx.beginPath();
  ctx.moveTo(-58, -16);
  ctx.quadraticCurveTo(0, -34, 58, -14);
  ctx.quadraticCurveTo(70, 0, 58, 14);
  ctx.quadraticCurveTo(0, 34, -58, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 5 lively wriggling tiger prawns visible inside!
  const spots = [[-28, -4, 1], [-8, 8, -1], [14, -6, 1], [32, 4, -1], [4, -12, 1]];
  for (let i = 0; i < spots.length; i++) {
    drawTigerPrawn(ctx, spots[i][0], spots[i][1], 0.82, spots[i][2], time, { phase: i * 1.5 });
  }

  // Bamboo hoops over front
  ctx.strokeStyle = "#A87B42";
  ctx.lineWidth = 2.4;
  for (const rx of [-32, 0, 32]) {
    ctx.beginPath();
    ctx.moveTo(rx, -24);
    ctx.lineTo(rx, 24);
    ctx.stroke();
  }

  // Dripping sparkling water droplets falling off trap!
  ctx.fillStyle = "#8BE9FF";
  for (let d = 0; d < 4; d++) {
    const dp = (time * 1.8 + d * 0.25) % 1;
    ctx.beginPath();
    ctx.arc(-34 + d * 24, 24 + dp * 26, 3.2 * (1 - dp * 0.4), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Mangrove grove with organic spider stilt roots, live chop-fall, multi-directional `lách cách!`, & golden glow!
 */
export function drawMangroveGrove(ctx, x, groundY, time, opts = {}) {
  const {
    count = 3,
    spacing = 56,
    growth = 1.0,
    chopProgress = 0.0,
    propagulesPlanted = 0.0,
    overgrown = 0.0,
    stormBend = 0.0,
    fallingLeaves = 0.0,
    excessFall = 0.0,
    showBaKhia = false,
    baKhiaEating = false,
    baKhiaClicking = false,
    rootGlow = 0.0,
    seed = 1,
  } = opts;

  ctx.save();
  ctx.translate(x, groundY);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (propagulesPlanted > 0.02 && growth < 0.25) {
    const pp = easeOutBack(clamp(propagulesPlanted, 0, 1), 1.45);
    for (let i = 0; i < count + 2; i++) {
      const px = (i - (count + 1) / 2) * 34;
      ctx.save();
      ctx.translate(px, 2);
      ctx.scale(pp, pp);
      ctx.fillStyle = "#88C94B";
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.quadraticCurveTo(-5, -24, 0, -46);
      ctx.quadraticCurveTo(5, -24, 4, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#5EB84C";
      ctx.beginPath();
      ctx.ellipse(-6, -44, 7.5, 3.5, -0.5, 0, Math.PI * 2);
      ctx.ellipse(6, -44, 7.5, 3.5, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  if (growth <= 0.02) {
    ctx.restore();
    return;
  }

  const g = easeOutBack(clamp(growth, 0, 1), 1.25);

  for (let t = 0; t < count; t++) {
    const tx = (t - (count - 1) / 2) * spacing;
    const h = (195 + (t % 2) * 20) * Math.min(1.06, g);
    const fallAngle = chopProgress > 0 ? -Math.PI * 0.48 * easeOutQuart(clamp(chopProgress * 1.25 - t * 0.14, 0, 1)) : 0;
    const windSway = Math.sin(time * 2.1 + seed + t) * 3.5 + stormBend * 26;

    if (chopProgress > 0.05) {
      ctx.fillStyle = "#8C5432";
      for (const rx of [-18, 0, 18]) {
        ctx.beginPath();
        ctx.roundRect(tx + rx - 3, -12, 6, 16, 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    if (chopProgress >= 0.96) continue;

    ctx.save();
    ctx.translate(tx, 0);
    ctx.rotate(fallAngle);
    ctx.globalAlpha = chopProgress > 0.75 ? clamp(1 - (chopProgress - 0.75) / 0.21, 0, 1) : 1;

    // Optional warm golden root glow (`RỄ GIỮ ĐẤT` beat!)
    if (rootGlow > 0.05) {
      const rg = ctx.createRadialGradient(0, -34, 8, 0, -34, 72);
      rg.addColorStop(0, `rgba(255, 232, 118, ${(0.55 * rootGlow).toFixed(3)})`);
      rg.addColorStop(1, "rgba(255, 232, 118, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(0, -34, 72, 0, Math.PI * 2);
      ctx.fill();
    }

    // Organic spider stilt roots (thick curved stilts!)
    const rootSpread = [[-48, -88], [-32, -104], [-15, -94], [15, -94], [32, -104], [48, -88]];
    for (const [rx, ry] of rootSpread) {
      const srx = rx * Math.min(1, g);
      const sry = ry * Math.min(1, g);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 9.5;
      ctx.beginPath();
      ctx.moveTo(0, sry);
      ctx.quadraticCurveTo(srx * 0.92, sry * 0.65, srx, 6);
      ctx.stroke();
      ctx.strokeStyle = rootGlow > 0.3 ? "#C48342" : "#945935";
      ctx.lineWidth = 4.6;
      ctx.stroke();
    }

    // Trunk
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
    ctx.fillStyle = "#945935";
    ctx.beginPath();
    ctx.moveTo(-7, -80 * Math.min(1, g));
    ctx.lineTo(-6 + windSway * 0.5, -h + 32);
    ctx.lineTo(6 + windSway * 0.5, -h + 32);
    ctx.lineTo(7, -80 * Math.min(1, g));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Canopy
    const ov = 1 + overgrown * 0.42;
    ctx.save();
    ctx.translate(windSway, -h + 14);
    ctx.fillStyle = overgrown > 0.4 ? "#2E6D3B" : "#4CA652";
    ctx.beginPath();
    ctx.ellipse(-28 * ov, 4, 34 * ov, 24 * ov, -0.15, 0, Math.PI * 2);
    ctx.ellipse(28 * ov, 4, 34 * ov, 24 * ov, 0.15, 0, Math.PI * 2);
    ctx.ellipse(0, -14 * ov, 42 * ov, 28 * ov, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = overgrown > 0.4 ? "#428C4D" : "#7FD166";
    ctx.beginPath();
    ctx.arc(-18 * ov, -16 * ov, 22 * ov, Math.PI * 1.05, Math.PI * 1.95);
    ctx.arc(16 * ov, -14 * ov, 20 * ov, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();

    ctx.strokeStyle = "#7FC44E";
    ctx.lineWidth = 3.0;
    for (const px of [-24, 4, 26]) {
      ctx.beginPath();
      ctx.moveTo(px, 20);
      ctx.lineTo(px, 34);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  // Ba khía crabs in spider roots + MULTI-DIRECTIONAL radial "lách cách!" bursts at night!
  if (showBaKhia && growth > 0.7 && chopProgress <= 0.01) {
    drawBaKhia(ctx, -24, -14, 1.12, time, { eatingLeaf: baKhiaEating, clicking: baKhiaClicking, phase: 0 });
    drawBaKhia(ctx, 26, -24, 1.0, time, { eatingLeaf: baKhiaEating, clicking: baKhiaClicking, phase: 1.8 });
    if (baKhiaEating) {
      drawBaKhia(ctx, 2, -6, 0.96, time, { eatingLeaf: true, phase: 3.3 });
    }

    if (baKhiaClicking) {
      const calls = [
        { x: -64, y: -74, txt: "lách!", ang: -0.22, ph: 0 },
        { x: 58, y: -88, txt: "cách!", ang: 0.2, ph: 1.5 },
        { x: -8, y: -116, txt: "lách cách!", ang: -0.06, ph: 3.0 },
      ];
      for (const c of calls) {
        const pop = 0.88 + Math.sin(time * 10 + c.ph) * 0.14;
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.ang);
        ctx.scale(pop, pop);
        ctx.font = "900 22px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
        ctx.textAlign = "center";
        ctx.lineWidth = 5.2;
        ctx.strokeStyle = OUTLINE;
        ctx.strokeText(c.txt, 0, 0);
        ctx.fillStyle = "#FFF1A8";
        ctx.fillText(c.txt, 0, 0);
        ctx.restore();
      }
    }
  }

  // Falling yellow mangrove leaves
  const leafIntensity = Math.max(fallingLeaves, excessFall);
  if (leafIntensity > 0.03 && chopProgress <= 0.01) {
    const cnt = excessFall > 0.3 ? FALLING_MANGROVE_LEAVES.length : 16;
    ctx.save();
    ctx.globalAlpha = clamp(leafIntensity, 0, 1);
    for (let i = 0; i < cnt; i++) {
      const lf = FALLING_MANGROVE_LEAVES[i];
      const p = (time * lf.speed + lf.phase) % 1;
      const lx = lf.ox + Math.sin(p * 7 + lf.phase) * lf.sway;
      const ly = lerp(-185, 65, p);
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(p * 5 + lf.phase);
      ctx.fillStyle = lf.yellow ? "#F2C94C" : "#78C95B";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, lf.len, lf.len * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  ctx.restore();
}

export function drawMonkeyBridge(ctx, groundY, bedY) {
  const xL = 1455;
  const xR = 1855;
  const yL = groundY - 4;
  const yR = groundY + 4;

  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.fillStyle = "#A8743E";
  for (const sx of [1510, 1655, 1795]) {
    const topY = lerp(yL, yR, (sx - xL) / (xR - xL)) - 42;
    ctx.fillRect(sx - 4, topY, 8, bedY - topY);
    ctx.strokeRect(sx - 4, topY, 8, bedY - topY);
  }

  ctx.fillStyle = "#D4A359";
  ctx.beginPath();
  ctx.moveTo(xL, yL - 6);
  ctx.lineTo(xR, yR - 6);
  ctx.lineTo(xR, yR + 4);
  ctx.lineTo(xL, yL + 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#C9964D";
  ctx.beginPath();
  ctx.moveTo(xL + 12, yL - 44);
  ctx.lineTo(xR - 12, yR - 42);
  ctx.lineTo(xR - 12, yR - 35);
  ctx.lineTo(xL + 12, yL - 37);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawCaMauCottage(ctx, x, groundY, lanternGlow = 0) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  drawContactShadow(ctx, 0, 2, 112, 10, 0.22);

  ctx.fillStyle = "#F5E8CE";
  ctx.beginPath();
  ctx.roundRect(-86, -108, 172, 108, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#9C6434";
  ctx.fillRect(-66, -72, 46, 72);
  ctx.strokeRect(-66, -72, 46, 72);
  ctx.fillRect(14, -72, 46, 72);
  ctx.strokeRect(14, -72, 46, 72);
  if (lanternGlow > 0.15) {
    ctx.fillStyle = `rgba(255, 228, 130, ${(0.85 * lanternGlow).toFixed(3)})`;
    ctx.fillRect(-58, -62, 30, 28);
    ctx.fillRect(22, -62, 30, 28);
  }

  ctx.fillStyle = "#DC623A";
  ctx.beginPath();
  ctx.moveTo(-108, -104);
  ctx.lineTo(-82, -162);
  ctx.lineTo(82, -162);
  ctx.lineTo(108, -104);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = CEL_SHADOW;
  ctx.fillRect(-110, -124, 220, 24);
  ctx.restore();
  ctx.stroke();

  ctx.restore();
}

/**
 * Full Cà Mau Unified Cutaway Terrain — upgraded with:
 * - Organic curved crisscrossing underwater spider roots (NO stiff parallel sticks!)
 * - Real fracturing shore chunks falling into the sea on NĂM 1 -> 2 -> 3 + exposed crab burrow!
 * - Rebounding white foam + settling golden silt (`phù sa`) when coastal roots lock the shore!
 * - Rich trapezoidal cool underwater shade zone where prawns visibly cluster!
 * - Vertical head-up gasping prawns right at surface during hypoxia!
 * - Sturdy timber framing posts around the horizontal culvert pipe!
 * - On-scene sliding split-ratio divider (`RỪNG (>50%) | MƯƠNG`)!
 */
export function drawCaMauWorldCutaway(ctx, theme, time, opts = {}) {
  const {
    erosionPx = 0,
    erosionStage = 0, // 0, 1, 2, 3 (falling mud chunk animation!)
    erosionChunkT = 1.0,
    siltAccretion = 0.0, // 0..1 golden silt particles settling on coastal roots!
    seaWaterY = 758,
    pondWaterY = 752,
    pondHeat = 0,
    pondHypoxia = 0,
    gateOpen = 0,
    flowDir = 0,
    showLoTrap = false,
    islandHeight = 1.0,
    islandRootsUnderwater = 1.0,
    shadeShaft = 1.0,
    shrimpInShade = 0.0, // 0..1 prawns visibly swim & cluster inside trapezoidal shade zone!
    detritusLevel = 0.5,
    excessLeavesBed = 0.0,
    shrimpCount = 8,
    shrimpGasping = false,
    cockleCount = 0,
    cockleDropT = 1.0,
    stormWave = 0.0,
    ratioSplitP = 0.0, // 0..1 on-scene sliding RỪNG (>50%) | MƯƠNG divider!
  } = opts;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const dikeLeftX = DIKE.x0 + erosionPx;
  const deepBottom = CANVAS_H + 1150;

  // 1. SEA WATER ON FAR LEFT
  const seaGrad = ctx.createLinearGradient(0, seaWaterY - 25, 0, POND.bedY + 40);
  seaGrad.addColorStop(0, stormWave > 0.3 ? "#2F86AD" : theme.waterRiver);
  seaGrad.addColorStop(1, theme.waterRiverDeep);
  ctx.fillStyle = seaGrad;
  ctx.beginPath();
  ctx.moveTo(-700, seaWaterY);
  for (let x = -700; x <= dikeLeftX + 45; x += 28) {
    const amp = 4 + stormWave * 22 + (erosionStage > 0 ? 9 : 0);
    ctx.lineTo(x, seaWaterY + Math.sin(x * 0.032 - time * (3.4 + stormWave * 4.5)) * amp);
  }
  ctx.lineTo(dikeLeftX + 45, POND.bedY + 60);
  ctx.lineTo(-700, POND.bedY + 60);
  ctx.closePath();
  ctx.fill();

  // Dynamic crashing wave + rebounding foam spray on erosion / storm / root-blocking!
  if (stormWave > 0.1 || erosionStage > 0 || siltAccretion > 0.1) {
    const wAmp = Math.max(stormWave, erosionStage > 0 ? 0.78 : 0.45);
    const wx = dikeLeftX - 16 - Math.abs(Math.sin(time * 3.0)) * 34;
    const wy = seaWaterY - 12 * wAmp;
    ctx.fillStyle = "#5BC4E6";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
    ctx.beginPath();
    ctx.moveTo(wx - 76, seaWaterY + 12);
    ctx.quadraticCurveTo(wx - 22, wy - 58 * wAmp, wx + 24, wy - 34 * wAmp);
    ctx.quadraticCurveTo(wx + 4, wy - 12 * wAmp, wx + 20, seaWaterY + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // White foam spray rebounding outward!
    ctx.fillStyle = "rgba(245, 252, 255, 0.88)";
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(wx + 12 + i * 9 - siltAccretion * 18, wy - 16 * wAmp + (i % 2) * 14, 9 * wAmp, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Real fracturing earth chunk plunging cleanly into the sea during past_erosion!
  if (erosionStage > 0 && erosionChunkT < 0.95) {
    const drop = easeOutQuart(clamp(erosionChunkT, 0, 1));
    const cx = dikeLeftX - 48 - drop * 38;
    const cy = lerp(GROUND_Y + 26, POND.bedY - 18, drop * drop);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-drop * 1.05);
    ctx.fillStyle = "#8C5836";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
    ctx.beginPath();
    ctx.moveTo(-30, -32);
    ctx.lineTo(24, -26);
    ctx.lineTo(30, 28);
    ctx.lineTo(-22, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Crumbling mud pebbles breaking off the falling shore chunk!
    for (const [px, py, pr] of [[-38, -10, 7], [34, -18, 6], [-18, -42, 6]]) {
      ctx.beginPath();
      ctx.arc(px - drop * 12, py - drop * 16, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    // Exposed tumbling ba khía crab startled as its burrow falls into the sea!
    if (erosionStage >= 2) {
      drawBaKhia(ctx, cx - 10, cy - 28, 1.05, time, { clicking: true });
    }
  }

  // Golden silt particles (`phù sa`) drifting in and packing along the restored coastal dike!
  if (siltAccretion > 0.04) {
    ctx.fillStyle = `rgba(235, 194, 94, ${(0.88 * siltAccretion).toFixed(3)})`;
    for (let i = 0; i < 16; i++) {
      const p = (time * 0.55 + i * 0.19) % 1;
      const sx = lerp(dikeLeftX - 110, dikeLeftX + 18, easeOutCubic(p));
      const sy = seaWaterY + 18 + (i % 5) * 20 + Math.sin(p * 6 + i) * 6;
      ctx.beginPath();
      ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2. DEEP SQUARE SHRIMP POND WATER
  const pondTopCol =
    pondHypoxia > 0.35
      ? "#475E42"
      : pondHeat > 0.35
        ? "#848F47"
        : theme.nightMix > 0.35
          ? "#345C73"
          : "#56A5C2";
  const pondBotCol =
    pondHypoxia > 0.35
      ? "#2E3F2C"
      : pondHeat > 0.35
        ? "#677138"
        : theme.nightMix > 0.35
          ? "#234052"
          : "#3E7D96";
  const pGrad = ctx.createLinearGradient(0, pondWaterY, 0, POND.bedY);
  pGrad.addColorStop(0, pondTopCol);
  pGrad.addColorStop(1, pondBotCol);
  ctx.fillStyle = pGrad;
  ctx.fillRect(POND.x0 - 4, pondWaterY, POND.x1 - POND.x0 + 8, POND.bedY - pondWaterY + 8);

  // Rich Trapezoidal Cool Underwater Shade Zone cast from canopy straight down to pond floor!
  if (shadeShaft > 0.04 && islandRootsUnderwater > 0.3) {
    const sg = ctx.createLinearGradient(0, pondWaterY, 0, POND.bedY);
    sg.addColorStop(0, `rgba(24, 62, 82, ${(0.44 * shadeShaft).toFixed(3)})`);
    sg.addColorStop(1, `rgba(24, 62, 82, ${(0.24 * shadeShaft).toFixed(3)})`);
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(ISLAND.x - 102, pondWaterY);
    ctx.lineTo(ISLAND.x + 102, pondWaterY);
    ctx.lineTo(ISLAND.x + 158, POND.bedY);
    ctx.lineTo(ISLAND.x - 158, POND.bedY);
    ctx.closePath();
    ctx.fill();
  }

  // ORGANIC INTERTWINED CURVED UNDERWATER SPIDER ROOTS (NO stiff parallel vertical sticks!)
  if (islandRootsUnderwater > 0.05) {
    const rGrow = easeOutQuart(clamp(islandRootsUnderwater, 0, 1));
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = "#4A3224";
    ctx.lineCap = "round";
    const curves = [
      [-86, -42, -135, 118, 7],
      [-54, -92, -68, 152, 6.5],
      [-28, 18, -44, 166, 6],
      [-10, -52, 24, 156, 7],
      [14, 54, -18, 164, 6.5],
      [38, -8, 68, 148, 6.5],
      [64, 98, 42, 134, 6],
      [84, 58, 132, 115, 7],
    ];
    for (const [x0, cx, x1, dy, lw] of curves) {
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(ISLAND.x + x0, pondWaterY + 2);
      ctx.quadraticCurveTo(ISLAND.x + cx, pondWaterY + dy * 0.52 * rGrow, ISLAND.x + x1, pondWaterY + dy * rGrow);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Golden leaf detritus bed OR thick dark rotting leaves along pond floor
  if (detritusLevel > 0.03 || excessLeavesBed > 0.03) {
    const dH = 8 * detritusLevel + 26 * excessLeavesBed;
    ctx.fillStyle = excessLeavesBed > 0.35 ? "#4C3E20" : "#CFA64A";
    ctx.fillRect(POND.x0, POND.bedY - dH, POND.x1 - POND.x0, dH + 4);
  }

  // Ribbed Blood Cockles (`sò huyết`) lined along pond floor
  if (cockleCount > 0) {
    const cXs = [955, 1025, 1095, 1170, 1255, 1465, 1555, 1645, 1735, 1805];
    for (let i = 0; i < Math.min(cockleCount, cXs.length); i++) {
      const drop = easeOutQuart(clamp(cockleDropT * 1.4 - i * 0.06, 0, 1));
      const cy = lerp(pondWaterY + 20, POND.bedY - 9, drop);
      drawBloodCockle(ctx, cXs[i], cy, 0.98, i % 2 === 0 ? -0.1 : 0.1);
    }
  }

  // Living Striped Tiger Prawns (cluster snugly inside shade shaft OR rotate VERTICALLY nose-up gasping in clear open water!)
  const gaspXs = [1095, 1175, 1255, 1345, 1435, 1525, 1590, 1665];
  for (let i = 0; i < shrimpCount; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const span = POND.x1 - POND.x0 - 180;
    const roamX = POND.x0 + 90 + (((i * 128 + time * (26 + (i % 3) * 8) * dir) % span) + span) % span;
    const shadeX = ISLAND.x + ((i - (shrimpCount - 1) / 2) * 34) + Math.sin(time * 2.2 + i) * 14;
    const sx = shrimpGasping ? gaspXs[i % gaspXs.length] : lerp(roamX, shadeX, smoothstep(0, 1, shrimpInShade));
    const sy = shrimpGasping
      ? pondWaterY + 22 + (i % 2) * 10
      : POND.bedY - 22 - (i % 3) * 24;
    drawTigerPrawn(ctx, sx, sy, shrimpGasping ? 1.16 : 1.08, dir, time, {
      verticalGasp: shrimpGasping,
      phase: i * 1.3,
    });
  }

  // On-scene sliding split-ratio divider (`RỪNG (>50%) | MƯƠNG (<50%)`) directly across the pond!
  if (ratioSplitP > 0.02) {
    const rp = easeOutQuart(clamp(ratioSplitP, 0, 1));
    const splitX = lerp(POND.x0, POND.x0 + (POND.x1 - POND.x0) * 0.58, rp);
    ctx.save();
    ctx.globalAlpha = rp;
    // Forest zone highlight tint (Left 58%)
    ctx.fillStyle = "rgba(104, 214, 108, 0.24)";
    ctx.fillRect(POND.x0, pondWaterY - 220, splitX - POND.x0, POND.bedY - pondWaterY + 220);
    // Open water channel tint (Right 42%)
    ctx.fillStyle = "rgba(88, 200, 238, 0.18)";
    ctx.fillRect(splitX, pondWaterY - 220, POND.x1 - splitX, POND.bedY - pondWaterY + 220);
    // Bold vertical dashed split line
    ctx.strokeStyle = "#FFE055";
    ctx.lineWidth = 5;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.moveTo(splitX, pondWaterY - 210);
    ctx.lineTo(splitX, POND.bedY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Bold floating zone pills directly over each half!
    const drawZonePill = (cx, cy, label, bg) => {
      ctx.font = "900 22px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
      const w = ctx.measureText(label).width + 36;
      ctx.fillStyle = bg;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(cx - w / 2, cy - 22, w, 44, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, cx, cy + 1);
    };
    drawZonePill((POND.x0 + splitX) * 0.5, pondWaterY - 175, "RỪNG (>50%)", "#3D9E4A");
    drawZonePill((splitX + POND.x1) * 0.5, pondWaterY - 175, "MƯƠNG (<50%)", "#2C8AB5");
    ctx.restore();
  }

  // 3. STRATIFIED WAVY CÀ MAU CUTAWAY EARTH + RICH WINDING BA KHÍA BURROWS ON BOTH BANKS!
  const traceEarth = () => {
    ctx.beginPath();
    ctx.moveTo(-700, POND.bedY + 40);
    ctx.lineTo(dikeLeftX - 65, POND.bedY + 20);
    ctx.lineTo(dikeLeftX, GROUND_Y);
    ctx.lineTo(DIKE.x1, GROUND_Y);
    ctx.lineTo(POND.x0 + 18, POND.bedY);
    ctx.lineTo(POND.x1 - 18, POND.bedY);
    ctx.lineTo(RIGHT_BANK_X, GROUND_Y);
    ctx.lineTo(3600, GROUND_Y);
    ctx.lineTo(3600, deepBottom);
    ctx.lineTo(-700, deepBottom);
    ctx.closePath();
  };

  const eGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 420);
  eGrad.addColorStop(0, theme.nightMix > 0.35 ? "#6E4A32" : "#9E6A44");
  eGrad.addColorStop(0.65, theme.nightMix > 0.35 ? "#5F3E29" : "#8F5D3A");
  eGrad.addColorStop(1, theme.nightMix > 0.35 ? "#4C3120" : "#6D442B");
  ctx.fillStyle = eGrad;
  traceEarth();
  ctx.fill();

  ctx.save();
  traceEarth();
  ctx.clip();

  const drawStratum = (y0, h, col) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-700, y0);
    for (let x = -700; x <= 3600; x += 150) ctx.lineTo(x, y0 + Math.sin(x * 0.0085) * 11);
    for (let x = 3600; x >= -700; x -= 150) ctx.lineTo(x, y0 + h + Math.sin(x * 0.0085 + 0.7) * 11);
    ctx.closePath();
    ctx.fill();
  };
  drawStratum(GROUND_Y + 225, 48, theme.nightMix > 0.35 ? "#4F3422" : "#7A4D30");
  drawStratum(GROUND_Y + 318, 46, theme.nightMix > 0.35 ? "#7C726B" : "#B8ABA0");

  for (const b of MUD_BLOTCHES) {
    ctx.fillStyle = b.dark ? "#6A4228" : "#B57D53";
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.ellipse(b.x, b.y, b.rx, b.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.75;
  ctx.fillStyle = CREAM_WHITE;
  for (const sh of SHELL_SPECKS) {
    ctx.save();
    ctx.translate(sh.x, sh.y + Math.sin(sh.x * 0.0085) * 10);
    ctx.rotate(sh.rot);
    ctx.beginPath();
    ctx.arc(0, 0, sh.r, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1.0;

  // Winding living ba khía crab burrows on BOTH Left Dike AND Right Bank!
  const burrows = [
    [605, 112, -16],
    [742, 128, 22],
    [1905, 122, -16],
    [2035, 142, 24],
    [2175, 118, -14],
    [2310, 126, 18],
  ];
  for (const [bx, bd, curve] of burrows) {
    if (bx < dikeLeftX + 18 && bx < 900) continue; // Eroded away when shore collapses!
    ctx.strokeStyle = "#4A2E1D";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(bx, GROUND_Y - 2);
    ctx.quadraticCurveTo(bx + curve, GROUND_Y + bd * 0.52, bx + curve * 0.55, GROUND_Y + bd);
    ctx.stroke();
    drawBaKhia(ctx, bx + curve * 0.52, GROUND_Y + bd * 0.68, 0.78, time, { phase: bx });
  }
  ctx.restore();

  // Terrain outline + grass caps
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(dikeLeftX - 65, POND.bedY + 20);
  ctx.lineTo(dikeLeftX, GROUND_Y);
  ctx.lineTo(DIKE.x1, GROUND_Y);
  ctx.lineTo(POND.x0 + 18, POND.bedY);
  ctx.lineTo(POND.x1 - 18, POND.bedY);
  ctx.lineTo(RIGHT_BANK_X, GROUND_Y);
  ctx.lineTo(3600, GROUND_Y);
  ctx.stroke();

  for (const [gx0, gx1] of [[dikeLeftX, DIKE.x1], [RIGHT_BANK_X, 3600]]) {
    ctx.fillStyle = theme.grass;
    ctx.beginPath();
    ctx.roundRect(gx0, GROUND_Y - 10, gx1 - gx0, 18, 7);
    ctx.fill();
    ctx.stroke();
  }

  // Central Raised Mud Island (`Líp Đước Giữa Vuông` — grows vertically as Ông shovels mud clods onto it!)
  if (islandHeight > 0.02) {
    const ih = 28 * easeOutBack(clamp(islandHeight, 0, 1), 1.2);
    const iw = ISLAND.w * (0.45 + 0.55 * clamp(islandHeight, 0, 1));
    ctx.fillStyle = "#8C5836";
    ctx.beginPath();
    ctx.moveTo(ISLAND.x - iw / 2, pondWaterY + 12);
    ctx.quadraticCurveTo(ISLAND.x, pondWaterY - ih - 8, ISLAND.x + iw / 2, pondWaterY + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 4. HORIZONTAL CULVERT PIPE WITH STURDY WOODEN SLUICE POSTS!
  const pipeX0 = Math.max(dikeLeftX - 4, CULVERT.x0);
  ctx.fillStyle = "#3E434A";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.fillRect(pipeX0, CULVERT.yTop, CULVERT.x1 - pipeX0, CULVERT.yBot - CULVERT.yTop);
  ctx.strokeRect(pipeX0, CULVERT.yTop, CULVERT.x1 - pipeX0, CULVERT.yBot - CULVERT.yTop);

  // Sturdy wooden sluice frame posts planted on both ends of culvert!
  ctx.fillStyle = "#9C6534";
  for (const px of [pipeX0 - 4, CULVERT.x1 - 6]) {
    ctx.beginPath();
    ctx.roundRect(px, GROUND_Y - 26, 10, 118, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Conical bamboo-mesh LỜ trap outside culvert mouth (`mech_low_tide`)
  if (showLoTrap) {
    const lx0 = pipeX0 - 154;
    const lx1 = pipeX0 + 2;
    const ly = (CULVERT.yTop + CULVERT.yBot) * 0.5;
    ctx.fillStyle = "rgba(248, 238, 212, 0.52)";
    ctx.beginPath();
    ctx.moveTo(lx1, ly - 24);
    ctx.quadraticCurveTo((lx0 + lx1) * 0.5, ly - 30, lx0, ly - 8);
    ctx.quadraticCurveTo(lx0 - 12, ly, lx0, ly + 8);
    ctx.quadraticCurveTo((lx0 + lx1) * 0.5, ly + 30, lx1, ly + 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#A87B42";
    ctx.lineWidth = 2.2;
    for (const u of [0.25, 0.5, 0.75]) {
      const rx = lerp(lx0, lx1, u);
      ctx.beginPath();
      ctx.moveTo(rx, ly - 20);
      ctx.lineTo(rx, ly + 20);
      ctx.stroke();
    }
    for (let k = 0; k < 4; k++) {
      drawTigerPrawn(ctx, lx0 + 26 + k * 20, ly + ((k % 2) * 10 - 5), 0.82, -1, time, { phase: k * 1.4 });
    }
  }

  // Continuous tidal stream & shrimp flow through culvert (strict gateOpen >= 0.22 invariant!)
  if (gateOpen >= 0.22 && flowDir !== 0) {
    const str = clamp((gateOpen - 0.22) / 0.78, 0, 1);
    const cy = (CULVERT.yTop + CULVERT.yBot) * 0.5;
    ctx.strokeStyle = `rgba(175, 240, 255, ${(0.75 * str).toFixed(3)})`;
    ctx.lineWidth = 4.5;
    ctx.setLineDash([14, 12]);
    ctx.lineDashOffset = -(time * 150 * flowDir) % 26;
    ctx.beginPath();
    ctx.moveTo(pipeX0 - 38, cy);
    ctx.lineTo(CULVERT.x1 + 38, cy);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < 6; i++) {
      const u = ((time * 0.54 + i / 6) % 1 + 1) % 1;
      const sx = flowDir > 0 ? lerp(pipeX0 - 30, CULVERT.x1 + 35, u) : lerp(CULVERT.x1 + 30, pipeX0 - 95, u);
      const sy = cy + Math.sin(u * 9 + i) * 5;
      drawTigerPrawn(ctx, sx, sy, flowDir > 0 ? 0.88 : 1.04, flowDir, time, {
        baby: flowDir > 0,
        phase: i * 1.6,
      });
    }
  }

  // Vertical sluice board at sea mouth
  const gateLift = easeOutBack(clamp(gateOpen, 0, 1), 1.2) * 46;
  ctx.fillStyle = "#CFA052";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(pipeX0 - 13, CULVERT.yTop - 6 - gateLift, 13, 48, 3);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Starry Indigo Night Sky + Glowing Crescent Moon (ending_night only — transitions cleanly back to bright daylight at 69.74s!).
 */
export function drawNightStarsAndMoon(ctx, time, nightMix) {
  if (nightMix <= 0.12) return;
  const a = clamp((nightMix - 0.12) / 0.7, 0, 1);
  ctx.save();
  ctx.globalAlpha = a;

  for (const st of NIGHT_STARS) {
    const tw = 0.45 + 0.55 * Math.sin(time * 3.2 + st.phase);
    ctx.fillStyle = `rgba(255, 250, 224, ${(tw * a).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.fill();
  }

  const mx = 626;
  const my = 96;
  const mg = ctx.createRadialGradient(mx, my, 18, mx, my, 86);
  mg.addColorStop(0, "rgba(255, 240, 168, 0.34)");
  mg.addColorStop(1, "rgba(255, 240, 168, 0)");
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.arc(mx, my, 86, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#FCE98B";
  ctx.beginPath();
  ctx.arc(mx, my, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3E556B";
  ctx.beginPath();
  ctx.arc(mx - 14, my - 6, 30, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawSunRaysCaMau(ctx, time, intensity, scorching = false) {
  if (intensity <= 0.02) return;
  ctx.save();
  // Scorching orange sun overlay on top-right when baking pond!
  if (scorching) {
    ctx.fillStyle = `rgba(255, 118, 42, ${(0.85 * intensity).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(642, 92, 37, 0, Math.PI * 2);
    ctx.fill();
  }
  const g = ctx.createLinearGradient(640, 80, 180, 760);
  g.addColorStop(0, scorching ? `rgba(255, 158, 64, ${(0.42 * intensity).toFixed(3)})` : `rgba(255, 226, 114, ${(0.34 * intensity).toFixed(3)})`);
  g.addColorStop(0.65, `rgba(255, 200, 76, ${(0.16 * intensity).toFixed(3)})`);
  g.addColorStop(1, "rgba(255, 200, 76, 0)");
  ctx.fillStyle = g;
  for (const [x1, x2] of [[100, 235], [300, 445], [500, 650]]) {
    ctx.beginPath();
    ctx.moveTo(655, 65);
    ctx.lineTo(x1, 750);
    ctx.lineTo(x2, 750);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawCoastalStormOverlay(ctx, time, stormMix) {
  if (stormMix <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(stormMix * 0.92, 0, 0.92);
  for (const [cx, cy, s, col] of [
    [125, 76, 1.52, "#596E82"],
    [365, 58, 1.68, "#4E6378"],
    [620, 78, 1.6, "#566C80"],
  ]) {
    ctx.save();
    ctx.translate(cx + Math.sin(time * 0.7 + cx) * 16, cy - (1 - stormMix) * 48);
    ctx.scale(s, s);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-64, 20);
    ctx.bezierCurveTo(-72, 18, -70, -6, -46, -10);
    ctx.bezierCurveTo(-36, -34, 4, -36, 18, -14);
    ctx.bezierCurveTo(44, -18, 66, -2, 60, 20);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = `rgba(216, 242, 255, ${(0.68 * stormMix).toFixed(3)})`;
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  const rng = mulberry32(5771);
  for (let i = 0; i < 72; i++) {
    const bx = rng() * (CANVAS_W + 320);
    const by = rng() * CANVAS_H;
    const y = (by + time * (760 + rng() * 220)) % (CANVAS_H + 80) - 40;
    const x = bx - (y + 40) * 0.54;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 14, y + 26);
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// SCREEN-SPACE ANIMATED INFOGRAPHICS & HUDS (ZERO STATIC SLIDES!)
// ============================================================================

function drawHudPill(ctx, cx, cy, text, bg = CREAM_WHITE, textColor = "#2C221E") {
  ctx.save();
  ctx.font = "900 21px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
  const w = Math.max(195, ctx.measureText(text).width + 40);
  const h = 42;
  ctx.fillStyle = bg;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = textColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, cx, cy + 1);
  ctx.restore();
}

/**
 * Animated Mercury Thermometer HUD (`tempVal`: 0 = cool blue 26°C, 1 = scorching red 39°C)!
 */
export function drawThermometerHUD(ctx, time, tempVal, groupScale, groupAlpha) {
  if (groupScale <= 0.02 || groupAlpha <= 0.01) return;
  const cx = 618;
  const cy = 415;
  const isHot = tempVal > 0.55;
  const fillCol = isHot ? "#EE4B3E" : "#3BC4E8";

  ctx.save();
  ctx.globalAlpha *= clamp(groupAlpha, 0, 1);
  ctx.translate(cx, cy);
  ctx.scale(groupScale, groupScale);

  // Outer cream thermometer capsule
  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(-20, -108, 40, 152, 20);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 56, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rising/falling mercury column
  const mercH = lerp(28, 128, clamp(tempVal, 0, 1));
  ctx.fillStyle = fillCol;
  ctx.beginPath();
  ctx.roundRect(-10, 46 - mercH, 20, mercH + 10, 10);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 56, 21, 0, Math.PI * 2);
  ctx.fill();

  // Crisp temperature badge
  const deg = Math.round(lerp(27, 39, clamp(tempVal, 0, 1)));
  ctx.fillStyle = isHot ? "#FFE0DC" : "#D6F5FF";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-38, -148, 76, 32, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = isHot ? "#C92A2A" : "#1B6B8A";
  ctx.font = "900 20px 'Nunito', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`${deg}°C`, 0, -131);

  ctx.restore();
}

/**
 * Animated 3-Bar Declining Yield Chart (`VỤ 1` tall green -> `VỤ 2` yellow -> `VỤ 3` short red)
 * with striped tiger prawns perched right on top of each bar (`00:11`)!
 */
export function drawYieldBarChartHUD(ctx, time, progress, groupScale, groupAlpha) {
  if (groupScale <= 0.02 || groupAlpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(groupAlpha, 0, 1);
  ctx.translate(CANVAS_W / 2 - 22, 410);
  ctx.scale(groupScale, groupScale);

  // Cream card
  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.roundRect(-215, -135, 430, 265, 22);
  ctx.fill();
  ctx.stroke();

  const bars = [
    { x: -125, h: 155, col: "#57C262", label: "VỤ 1", prawns: 3, t0: 0.0 },
    { x: 0, h: 98, col: "#F5C242", label: "VỤ 2", prawns: 2, t0: 0.25 },
    { x: 125, h: 42, col: "#E85046", label: "VỤ 3", prawns: 1, t0: 0.5 },
  ];
  const baseY = 82;

  // Baseline axis
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-185, baseY);
  ctx.lineTo(185, baseY);
  ctx.stroke();

  for (const b of bars) {
    const bp = easeOutBack(clamp((progress - b.t0) / 0.34, 0, 1), 1.35);
    if (bp <= 0.02) continue;
    const bh = b.h * bp;
    ctx.fillStyle = b.col;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.roundRect(b.x - 42, baseY - bh, 84, bh, [10, 10, 0, 0]);
    ctx.fill();
    ctx.stroke();

    // Striped tiger prawns perched cleanly atop each bar!
    for (let k = 0; k < b.prawns; k++) {
      drawTigerPrawn(ctx, b.x + (k - (b.prawns - 1) / 2) * 26, baseY - bh - 16, 0.92, 1, time, { phase: k + b.x });
    }

    ctx.fillStyle = "#2C221E";
    ctx.font = "900 22px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(b.label, b.x, baseY + 28);
  }

  // Red downward trend arrow across top of bars
  if (progress > 0.65) {
    ctx.strokeStyle = "#D93829";
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-125, -104);
    ctx.lineTo(120, 4);
    ctx.stroke();
    ctx.fillStyle = "#D93829";
    ctx.beginPath();
    ctx.moveTo(132, 10);
    ctx.lineTo(106, 12);
    ctx.lineTo(116, -8);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Animated `NĂM 1 → NĂM 2 → NĂM 3` Erosion Counter badge (`00:13–00:16`)!
 */
export function drawErosionYearHUD(ctx, yearNum, popT) {
  if (yearNum <= 0) return;
  const s = easeOutBack(clamp(popT, 0, 1), 1.55);
  ctx.save();
  ctx.translate(CANVAS_W / 2, 282);
  ctx.scale(s, s);
  ctx.fillStyle = "#FF5252";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.roundRect(-108, -32, 216, 64, 20);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 34px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`NĂM ${yearNum}`, 0, 2);
  ctx.restore();
}

/**
 * Giant Animated Odometer Counter (`0 TẤN → 12 TẤN LÁ!`) via easeOutExpo (`00:28–00:31`)!
 */
export function draw12TonsOdometerHUD(ctx, time, progress, groupScale, groupAlpha) {
  if (groupScale <= 0.02 || groupAlpha <= 0.01) return;
  const val = Math.min(12, Math.round(12 * easeOutExpo(clamp(progress, 0, 1))));
  ctx.save();
  ctx.globalAlpha *= clamp(groupAlpha, 0, 1);
  ctx.translate(CANVAS_W / 2, 315);
  ctx.scale(groupScale, groupScale);

  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.roundRect(-228, -90, 456, 178, 26);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#4DA852";
  ctx.beginPath();
  ctx.roundRect(-228, -90, 456, 52, [26, 26, 0, 0]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FFFDF5";
  ctx.font = "900 24px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("1 MẪU ĐƯỚC · 1 NĂM", 0, -64);

  const bump = val === 12 ? 1 + Math.sin(time * 8) * 0.035 : 1.0;
  ctx.save();
  ctx.translate(0, 24);
  ctx.scale(bump, bump);
  ctx.font = "900 72px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
  ctx.lineWidth = 8.5;
  ctx.strokeStyle = OUTLINE;
  ctx.strokeText(`${val} TẤN LÁ!`, 0, 0);
  ctx.fillStyle = "#FFC93C";
  ctx.fillText(`${val} TẤN LÁ!`, 0, 0);
  ctx.restore();

  ctx.restore();
}

/**
 * LIVE 3-PHASE ANIMATED EATING MAGNIFIER HUD (ZERO STATIC POWERPOINT ARROWS!) — `00:35–00:39`:
 * Phase 1 (0.0..0.34): Glowing green bacteria sprout directly over sunken golden leaf shreds!
 * Phase 2 (0.34..0.68): Cute swimming zooplankton (`con li ti` with antennae & tails) swim in nibbling the leaf shreds!
 * Phase 3 (0.68..1.0): Giant striped tiger prawn swims smoothly right across the lens gulping the plankton!
 */
export function drawLiveFoodChainMagnifierHUD(ctx, time, modeT, groupScale, groupAlpha) {
  if (groupScale <= 0.02 || groupAlpha <= 0.01) return;
  const cx = CANVAS_W / 2;
  const cy = 515;
  const R = 202;

  ctx.save();
  ctx.globalAlpha *= clamp(groupAlpha, 0, 1);
  ctx.translate(cx, cy);
  ctx.scale(groupScale, groupScale);

  // Wooden/brass handle
  ctx.save();
  ctx.rotate(0.76);
  ctx.fillStyle = "#B87A3B";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.roundRect(R - 6, -17, 118, 34, 15);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#E6B03C";
  ctx.fillRect(R - 4, -19, 24, 38);
  ctx.strokeRect(R - 4, -19, 24, 38);
  ctx.restore();

  // Underwater teal lens backdrop
  const bg = ctx.createRadialGradient(0, -10, 18, 0, 0, R);
  bg.addColorStop(0, "#E4F8FC");
  bg.addColorStop(1, "#8BCAD9");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, R - 10, 0, Math.PI * 2);
  ctx.clip();

  // Soft mud bed at bottom of lens
  ctx.fillStyle = "#91623D";
  ctx.fillRect(-R, 112, R * 2, 100);

  // Leaf shreds resting on lens bottom (shrink slightly as con li ti nibble them!)
  const eatShrink = 1 - smoothstep(0.45, 0.85, modeT) * 0.45;
  const shreds = [[-85, 96, 0.2], [-16, 102, -0.15], [56, 98, 0.25]];
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  for (let i = 0; i < shreds.length; i++) {
    const [sx, sy, sr] = shreds[i];
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(sr);
    ctx.scale(eatShrink, eatShrink);
    ctx.fillStyle = "#D9A83E";
    ctx.beginPath();
    ctx.ellipse(0, 0, 38, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // PHASE 1: Glowing green bacteria dots blooming directly onto leaf shreds!
    const bactP = easeOutBack(clamp((modeT - 0.08) / 0.24, 0, 1), 1.4);
    if (bactP > 0.02) {
      ctx.fillStyle = "#42DE96";
      for (const [bx, by] of [[-18, -8], [0, -12], [18, -6], [-8, 6], [12, 7]]) {
        ctx.beginPath();
        ctx.arc(bx, by, 5.5 * bactP, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // PHASE 2: Cute swimming zooplankton (`con li ti` with antennae & wiggling tails!) darting in to nibble!
  const plankIn = clamp((modeT - 0.34) / 0.26, 0, 1);
  const prawnStrike = clamp((modeT - 0.68) / 0.28, 0, 1);
  if (plankIn > 0.02) {
    const pe = easeOutCubic(plankIn);
    const critters = [
      { x0: -175, x1: -64, y0: -48, y1: 54, eatenAt: 0.35 },
      { x0: -165, x1: -6, y0: 14, y1: 62, eatenAt: 0.6 },
      { x0: -155, x1: 42, y0: -78, y1: 38, eatenAt: 0.82 },
      { x0: -185, x1: -102, y0: 12, y1: 32, eatenAt: 0.94 },
    ];
    for (let i = 0; i < critters.length; i++) {
      const c = critters[i];
      if (prawnStrike > c.eatenAt) continue; // Gulped cleanly by the tiger prawn!
      const px = lerp(c.x0, c.x1, pe) + Math.sin(time * 9 + i * 2) * 8;
      const py = lerp(c.y0, c.y1, pe) + Math.cos(time * 8 + i) * 7;
      ctx.save();
      ctx.translate(px, py);
      // Tiny cute swimming antennae & tail
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(8, -5);
      ctx.lineTo(18, -12);
      ctx.moveTo(8, 5);
      ctx.lineTo(18, 12);
      ctx.moveTo(-12, 0);
      ctx.lineTo(-22, Math.sin(time * 22 + i) * 5);
      ctx.stroke();
      // Plump translucent golden copepod body
      ctx.fillStyle = "#FFD15C";
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(5, -2, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // PHASE 3: Giant detailed striped tiger prawn lunging smoothly right-to-left snapping up the plankton!
  if (prawnStrike > 0.01) {
    const px = lerp(225, -45, easeOutCubic(prawnStrike));
    const py = 38 + Math.sin(prawnStrike * Math.PI * 2) * 14;
    drawTigerPrawn(ctx, px, py, 3.1, -1, time);
    // Cute chomp sparkle right in front of prawn mouth!
    if (prawnStrike > 0.25 && prawnStrike < 0.9) {
      ctx.fillStyle = "#FFF5B2";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(px - 44, py - 6, 8 + Math.sin(time * 24) * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore();

  // Brass bezel
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#E8B43C";
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.stroke();

  const phaseLabel =
    modeT < 0.36 ? "1. VI KHUẨN BÁM VỤN LÁ" : modeT < 0.68 ? "2. CON LI TI BƠI TỚI ĂN MÙN" : "3. TÔM ĐỚP GỌN CON LI TI!";
  drawHudPill(ctx, 0, -R + 10, "DƯỚI ĐÁY MƯƠNG", CREAM_WHITE);
  drawHudPill(ctx, 0, R - 10, phaseLabel, "#FFE58F");

  ctx.restore();
}

/**
 * Circular Analog Dial Needle `Ô XY` Gauge HUD (`00:51–00:55`) — needle swings hard into crimson red!
 */
export function drawCircularOxygenGaugeHUD(ctx, time, o2Level, groupScale, groupAlpha) {
  if (groupScale <= 0.02 || groupAlpha <= 0.01) return;
  const cx = CANVAS_W / 2;
  const cy = 320;
  const R = 86;

  ctx.save();
  ctx.globalAlpha *= clamp(groupAlpha, 0, 1);
  ctx.translate(cx, cy);
  ctx.scale(groupScale, groupScale);

  // Cream dial plate
  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.0;
  ctx.beginPath();
  ctx.arc(0, 0, R + 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Semicircular colored zones (Left Red Danger | Mid Yellow | Right Green Safe)
  const zones = [
    [Math.PI, Math.PI * 1.35, "#E84C42"],
    [Math.PI * 1.35, Math.PI * 1.65, "#F5C242"],
    [Math.PI * 1.65, Math.PI * 2.0, "#4DC968"],
  ];
  for (const [a0, a1, col] of zones) {
    ctx.strokeStyle = col;
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(0, 8, R - 16, a0, a1);
    ctx.stroke();
  }

  // Dial title
  const isDanger = o2Level < 0.42;
  ctx.fillStyle = isDanger ? "#C92A2A" : "#1F6E38";
  ctx.font = "900 28px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Ô XY", 0, 56);

  // Rotating needle (`o2Level: 0 -> PI left red, 1 -> 2*PI right green` + frantic tremble in red!)
  const tremble = isDanger ? Math.sin(time * 32) * 0.05 : 0;
  const ang = lerp(Math.PI * 1.08, Math.PI * 1.92, clamp(o2Level, 0, 1)) + tremble;
  ctx.save();
  ctx.translate(0, 8);
  ctx.rotate(ang);
  ctx.fillStyle = "#2C221E";
  ctx.beginPath();
  ctx.moveTo(-10, -5);
  ctx.lineTo(R - 18, 0);
  ctx.lineTo(-10, 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#FFE055";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * Sky-Clean Export Finale Overlay (`00:59–01:03`):
 * 1. Sky-placed crisp `X CÁM` & `X THUỐC` icons (zero earth clutter!)
 * 2. Spinning Green Round Stamp `SINH THÁI ✓` slamming down `scale 2.2 -> 1.0` (`CỘP!`)
 * 3. Vector Cargo Airplane carrying a wooden shrimp export crate flying smoothly across sky (`ĐI NƯỚC NGOÀI!`)!
 */
export function drawExportSkyFinale(ctx, time, localT) {
  // Phase 1 (0.0..1.9s): Sky-clean X CÁM & X THUỐC icons
  const noP = easeOutBack(clamp(localT / 0.3, 0, 1), 1.4) * (1 - smoothstep(1.9, 2.25, localT));
  if (noP > 0.02) {
    ctx.save();
    ctx.globalAlpha = clamp(noP, 0, 1);
    // X CÁM left sky
    ctx.save();
    ctx.translate(215, 360);
    ctx.scale(noP, noP);
    ctx.fillStyle = "#EADAB8";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-48, -56, 96, 110, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#2C221E";
    ctx.font = "900 26px 'Nunito', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("CÁM", 0, 4);
    ctx.strokeStyle = "#E63946";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-48, -50);
    ctx.lineTo(48, 50);
    ctx.moveTo(48, -50);
    ctx.lineTo(-48, 50);
    ctx.stroke();
    ctx.restore();

    // X THUỐC right sky
    ctx.save();
    ctx.translate(505, 360);
    ctx.scale(noP, noP);
    ctx.fillStyle = "#A4DEF7";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-44, -48, 88, 106, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = CREAM_WHITE;
    ctx.beginPath();
    ctx.roundRect(-20, -66, 40, 18, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#2C221E";
    ctx.font = "900 22px 'Nunito', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("THUỐC", 0, 6);
    ctx.strokeStyle = "#E63946";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-46, -48);
    ctx.lineTo(46, 48);
    ctx.moveTo(46, -48);
    ctx.lineTo(-46, 48);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // Phase 2 (1.9..3.6s): Spinning Green Round Stamp "SINH THÁI ✓" slamming down (scale 2.2 -> 1.0 CỘP!)
  const stampIn = clamp((localT - 2.0) / 0.24, 0, 1);
  const stampOut = 1 - smoothstep(3.15, 3.45, localT);
  if (stampIn > 0.01 && stampOut > 0.02) {
    const s = lerp(2.25, 1.0, easeOutQuart(stampIn)) * lerp(0.86, 1.0, stampOut);
    const rot = lerp(-0.55, -0.22, easeOutQuart(stampIn));
    ctx.save();
    ctx.globalAlpha = clamp(stampIn * 2.5, 0, 1) * stampOut;
    ctx.translate(CANVAS_W / 2, 375);
    ctx.rotate(rot);
    ctx.scale(s, s);

    // Classic green official circular certification stamp!
    ctx.fillStyle = "rgba(235, 255, 240, 0.94)";
    ctx.strokeStyle = "#1E824C";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 118, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.lineWidth = 3.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 102, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "#1E824C";
    ctx.font = "900 32px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SINH THÁI", 0, -24);

    // Bold checkmark ✓
    ctx.strokeStyle = "#1E824C";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-28, 22);
    ctx.lineTo(-4, 46);
    ctx.lineTo(38, 4);
    ctx.stroke();
    ctx.restore();
  }

  // Phase 3 (3.05..4.55s): Cargo Airplane carrying wooden shrimp export crate flying across sky!
  const planeP = clamp((localT - 3.05) / 1.45, 0, 1);
  if (planeP > 0.01 && planeP < 0.99) {
    const px = lerp(-130, CANVAS_W + 140, planeP);
    const py = 372 - Math.sin(planeP * Math.PI) * 58;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-0.08);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.0;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // White contrail behind plane
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-78, 2);
    ctx.lineTo(-175, 16);
    ctx.stroke();

    // Airplane fuselage
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.0;
    ctx.fillStyle = CREAM_WHITE;
    ctx.beginPath();
    ctx.ellipse(0, 0, 82, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Tail fin
    ctx.fillStyle = "#3B9ED9";
    ctx.beginPath();
    ctx.moveTo(-64, -10);
    ctx.lineTo(-86, -44);
    ctx.lineTo(-48, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Cockpit windshield & blue wing
    ctx.fillStyle = "#6AD2F5";
    ctx.beginPath();
    ctx.arc(54, -5, 11, Math.PI * 1.1, Math.PI * 1.9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#48A6DE";
    ctx.beginPath();
    ctx.moveTo(-16, 4);
    ctx.lineTo(24, 4);
    ctx.lineTo(-12, 34);
    ctx.lineTo(-34, 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wooden Export Shrimp Crate slung underneath!
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-18, 22);
    ctx.lineTo(-24, 44);
    ctx.moveTo(22, 22);
    ctx.lineTo(28, 44);
    ctx.stroke();
    ctx.fillStyle = "#D4A054";
    ctx.beginPath();
    ctx.roundRect(-36, 42, 76, 44, 6);
    ctx.fill();
    ctx.stroke();
    drawTigerPrawn(ctx, 2, 64, 0.95, 1, time);
    ctx.restore();
  }
}
