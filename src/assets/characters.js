import { OUTLINE, STROKE_W, CREAM_WHITE, CEL_SHADOW, drawContactShadow } from "../theme/palette.js";

// Iconic Brand Mascot Colors ("Ông Bà Mình" — Sunlit Editorial, ZERO accessories)
const SKIN = "#F7C9A5";
const SKIN_SHADE = "#E6B28B";
const CHEEK_BLUSH = "rgba(255, 124, 112, 0.34)";

// Ông: Sunny-gold camp-collar beach shirt + clean navy shorts + simple sandals
const ONG_SHIRT = "#FFCA3A";
const ONG_LEAF_TEAL = "#2CA58D";
const ONG_LEAF_WARM = "#F3B022";
const ONG_SHORTS = "#3C5E8A";
const ONG_SANDAL = "#D96B4F";

// Bà: Traditional Vietnamese Áo Bà Ba (bright warm coral-terracotta) + soft dark trousers + simple sandals
const BA_AO_BA_BA = "#E06B58";
const BA_PANTS = "#383C44";
const BA_SANDAL = "#9E6B47";

function drawFaceExpression(
  ctx,
  expression,
  blink,
  isSpeaking,
  time,
  offsetX = 2.5,
  lookAt = "camera",
  facing = 1
) {
  // Convert world-space lookAt ("left"|"right"|"up"|"down"|"camera") into local flipped coordinates
  const lookX =
    lookAt === "right" ? facing * 2.5 : lookAt === "left" ? -facing * 2.5 : 0;
  const lookY = lookAt === "down" ? 2.2 : lookAt === "up" ? -2.2 : 0;
  // Subtle facial-feature shift (<= 1.4px) amplifies eye-line readability in medium shots
  const faceShiftX = offsetX + lookX * 0.45;

  ctx.save();
  ctx.translate(faceShiftX, lookY * 0.35);

  // Soft rosy cheeks (no outline; brighter warm blush when laughing!)
  ctx.fillStyle =
    expression === "laugh" ? "rgba(255, 108, 96, 0.50)" : CHEEK_BLUSH;
  ctx.beginPath();
  ctx.ellipse(-11.5, 4.0, expression === "laugh" ? 4.8 : 4.0, expression === "laugh" ? 3.0 : 2.5, 0, 0, Math.PI * 2);
  ctx.ellipse(11.5, 4.0, expression === "laugh" ? 4.8 : 4.0, expression === "laugh" ? 3.0 : 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = OUTLINE;
  ctx.lineCap = "round";

  // Brows (well inside forehead, zero overlap with hair)
  ctx.lineWidth = 2.1;
  if (expression === "panic" || expression === "sad" || expression === "worried") {
    // Inner brows pitched UP toward center (anxious / compassionate worried look)
    ctx.beginPath();
    ctx.moveTo(-10.2, -9.8);
    ctx.lineTo(-3.8, -13.2);
    ctx.moveTo(10.2, -9.8);
    ctx.lineTo(3.8, -13.2);
    ctx.stroke();
  } else if (expression === "strain") {
    ctx.beginPath();
    ctx.moveTo(-10, -12.8);
    ctx.lineTo(-4, -9.5);
    ctx.moveTo(10, -12.8);
    ctx.lineTo(4, -9.5);
    ctx.stroke();
  } else if (expression === "exhausted") {
    // Droopy outer brows showing heavy fatigue
    ctx.beginPath();
    ctx.moveTo(-10.5, -9.4);
    ctx.lineTo(-4.0, -12.2);
    ctx.moveTo(10.5, -9.4);
    ctx.lineTo(4.0, -12.2);
    ctx.stroke();
  } else if (expression === "exasperated") {
    // Flat furrowed disapproving brows
    ctx.beginPath();
    ctx.moveTo(-10.5, -10.5);
    ctx.lineTo(-3.5, -9.4);
    ctx.moveTo(10.5, -10.5);
    ctx.lineTo(3.5, -9.4);
    ctx.stroke();
  } else if (expression === "amazed") {
    // High raised surprised arches
    ctx.beginPath();
    ctx.arc(-6.8, -11.8, 4.8, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(6.8, -11.8, 4.8, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  } else if (expression === "smug") {
    // Clean balanced confident raised brows (never lopsided/crooked)
    ctx.beginPath();
    ctx.arc(-6.8, -11.0, 4.6, Math.PI * 1.14, Math.PI * 1.86);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(6.8, -11.0, 4.6, Math.PI * 1.14, Math.PI * 1.86);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(-6.8, -10.5, 4.4, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(6.8, -10.5, 4.4, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }

  // Eyes (with lookAt pupil offset!)
  ctx.lineWidth = STROKE_W;
  if (expression === "panic") {
    for (const ex of [-6.8, 6.8]) {
      ctx.fillStyle = CREAM_WHITE;
      ctx.beginPath();
      ctx.arc(ex, -3, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(ex + lookX * 0.7, -3 + lookY * 0.65, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (expression === "amazed") {
    // Wide sparkly eyes with bright star highlights!
    for (const ex of [-6.8, 6.8]) {
      ctx.fillStyle = CREAM_WHITE;
      ctx.beginPath();
      ctx.arc(ex, -3.2, 4.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(ex + lookX * 0.65, -3.2 + lookY * 0.6, 2.7, 0, Math.PI * 2);
      ctx.fill();
      // Twin lively sparkles
      ctx.fillStyle = CREAM_WHITE;
      ctx.beginPath();
      ctx.arc(ex + lookX * 0.65 + 1.1, -4.4 + lookY * 0.5, 1.25, 0, Math.PI * 2);
      ctx.arc(ex + lookX * 0.65 - 1.1, -2.0 + lookY * 0.5, 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (expression === "laugh") {
    // Happy curved "^ ^" laughing eyes!
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(-6.8, -1.0, 4.2, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(6.8, -1.0, 4.2, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  } else if (expression === "exhausted") {
    // Squinted exhausted tired eyes + subtle under-eye line
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-10.2, -3.8);
    ctx.quadraticCurveTo(-6.8, -1.2, -3.5, -3.5);
    ctx.moveTo(3.5, -3.5);
    ctx.quadraticCurveTo(6.8, -1.2, 10.2, -3.8);
    ctx.stroke();
    ctx.strokeStyle = "rgba(110, 74, 58, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(-6.8, -0.5, 3.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(6.8, -0.5, 3.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.strokeStyle = OUTLINE;
  } else if (expression === "exasperated") {
    // Half-lidded deadpan eyes looking toward lookAt!
    for (const ex of [-6.8, 6.8]) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(ex, -2.6, 3.8, 0, Math.PI);
      ctx.closePath();
      ctx.fillStyle = CREAM_WHITE;
      ctx.fill();
      ctx.clip();
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(ex + lookX * 0.7, -2.2 + lookY * 0.5, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(ex - 4.2, -2.8);
      ctx.lineTo(ex + 4.2, -2.8);
      ctx.stroke();
    }
  } else if (expression === "smug") {
    // Confident slightly narrowed eyes with lively sparkle
    for (const ex of [-6.8, 6.8]) {
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.ellipse(ex + lookX * 0.65, -2.6 + lookY * 0.4, 3.5, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = CREAM_WHITE;
      ctx.beginPath();
      ctx.arc(ex + lookX * 0.65 + 1.0, -3.4 + lookY * 0.4, 0.95, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (expression === "strain") {
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-9.5, -5.5);
    ctx.lineTo(-4, -2.5);
    ctx.lineTo(-9.5, 0);
    ctx.moveTo(9.5, -5.5);
    ctx.lineTo(4, -2.5);
    ctx.lineTo(9.5, 0);
    ctx.stroke();
  } else if (blink) {
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-10, -3);
    ctx.lineTo(-3.5, -3);
    ctx.moveTo(3.5, -3);
    ctx.lineTo(10, -3);
    ctx.stroke();
  } else {
    // Standard / happy / worried / sad / celebrate eyes with lookAt pupil direction!
    const px = lookX * 0.65;
    const py = lookY * 0.55;
    const rEye = expression === "worried" ? 3.8 : 3.4;
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-6.8 + px, -3 + py, rEye, 0, Math.PI * 2);
    ctx.arc(6.8 + px, -3 + py, rEye, 0, Math.PI * 2);
    ctx.fill();
    // Lively eye sparkle
    ctx.fillStyle = CREAM_WHITE;
    ctx.beginPath();
    ctx.arc(-5.7 + px, -4.1 + py, 1.15, 0, Math.PI * 2);
    ctx.arc(7.9 + px, -4.1 + py, 1.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mouth
  ctx.lineWidth = 2.4;
  if (expression === "panic") {
    ctx.fillStyle = "#B54141";
    ctx.beginPath();
    ctx.ellipse(0, 8.2, 4.8, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expression === "exhausted") {
    // Panting open mouth pulsing gently with tired breathing
    const pant = 3.8 + Math.sin(time * 9.5) * 1.1;
    ctx.fillStyle = "#B54141";
    ctx.beginPath();
    ctx.ellipse(0, 8.2, 5.2, pant, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#F08A8A";
    ctx.beginPath();
    ctx.ellipse(0, 10.2, 3.0, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (expression === "worried") {
    // Soft worried pursed/anxious mouth
    ctx.beginPath();
    ctx.moveTo(-5.5, 9.6);
    ctx.quadraticCurveTo(0, 6.2, 5.5, 9.6);
    ctx.stroke();
  } else if (expression === "exasperated") {
    // Flat slightly slanted exasperated mouth
    ctx.beginPath();
    ctx.moveTo(-5.8, 8.6);
    ctx.quadraticCurveTo(0, 7.6, 5.8, 9.2);
    ctx.stroke();
  } else if (expression === "amazed") {
    // Cute impressed small "o" mouth
    ctx.fillStyle = "#B54141";
    ctx.beginPath();
    ctx.ellipse(0, 8.2, 3.2, 3.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expression === "smug") {
    // Clean balanced confident smile (NO crooked mouth!)
    ctx.beginPath();
    ctx.arc(0, 5.0, 6.8, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.stroke();
  } else if (expression === "laugh") {
    // Wide cheerful open laugh mouth!
    const bounce = Math.sin(time * 16) * 0.8;
    ctx.fillStyle = "#B54141";
    ctx.beginPath();
    ctx.arc(0, 4.4 + bounce * 0.4, 8.4, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = CREAM_WHITE;
    ctx.fillRect(-5.8, 4.9 + bounce * 0.4, 11.6, 2.5);
  } else if (expression === "strain") {
    ctx.fillStyle = CREAM_WHITE;
    ctx.beginPath();
    ctx.roundRect(-6.5, 5, 13, 5.8, 3);
    ctx.fill();
    ctx.stroke();
  } else if (expression === "sad") {
    ctx.beginPath();
    ctx.arc(0, 11.8, 6.4, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (expression === "celebrate") {
    ctx.fillStyle = "#B54141";
    ctx.beginPath();
    ctx.arc(0, 4.5, 7.8, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = CREAM_WHITE;
    ctx.fillRect(-5.4, 5, 10.8, 2.4);
  } else if (isSpeaking && Math.sin(time * 18) > 0.1) {
    ctx.fillStyle = "#B54141";
    ctx.beginPath();
    ctx.ellipse(0, 7.6, 4.8, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, 5.5, 6.6, 0.14 * Math.PI, 0.86 * Math.PI);
    ctx.stroke();
  }

  // Sweat drops for panic / strain / exhausted!
  if (expression === "panic" || expression === "strain" || expression === "exhausted") {
    const dropY = (time * (expression === "exhausted" ? 24 : 30)) % 12;
    ctx.fillStyle = "#6EDBFF";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-16, -13 + dropY);
    ctx.quadraticCurveTo(-19.5, -5.5 + dropY, -16, -3.5 + dropY);
    ctx.quadraticCurveTo(-12.5, -5.5 + dropY, -16, -13 + dropY);
    ctx.fill();
    ctx.stroke();
    if (expression === "exhausted") {
      const dropY2 = ((time * 24) + 6) % 12;
      ctx.beginPath();
      ctx.moveTo(16.5, -11 + dropY2);
      ctx.quadraticCurveTo(14.0, -5.5 + dropY2, 16.5, -4.0 + dropY2);
      ctx.quadraticCurveTo(19.0, -5.5 + dropY2, 16.5, -11 + dropY2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawNeck(ctx, yTop, yBottom) {
  ctx.save();
  ctx.fillStyle = SKIN_SHADE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(-6.2, yTop, 12.4, yBottom - yTop, 4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Large, smooth, clean tropical leaf silhouette (zero noisy tiny dots!).
 */
function drawLargeTropicalLeaf(ctx, x, y, scale, rot, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.bezierCurveTo(-14, 6, -15, -10, 0, -20);
  ctx.bezierCurveTo(15, -10, 14, 6, 0, 14);
  ctx.closePath();
  ctx.fill();
  // Subtle clean tonal center vein (no black ink)
  ctx.strokeStyle = "rgba(255, 245, 210, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.lineTo(0, -14);
  ctx.moveTo(0, 3);
  ctx.lineTo(-6, -2);
  ctx.moveTo(0, -3);
  ctx.lineTo(6, -8);
  ctx.stroke();
  ctx.restore();
}

function drawSimpleSandal(ctx, x, y, w, h, strapColor) {
  ctx.save();
  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4.5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = strapColor;
  ctx.beginPath();
  ctx.roundRect(x + 3.5, y + 1, w - 7, h * 0.48, 2.5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw an articulated curved arm (shoulder -> elbow -> hand) with seamless rounded sleeve.
 * Used for both short-sleeve (Ông) and long-sleeve áo bà ba (Bà)!
 */
export function drawBentArm(ctx, sx, sy, ex, ey, hx, hy, sleeveColor, longSleeve = false, maxArmLen = 64) {
  // Rigging Safety Clamp: prevent anatomical rubber-arm stretching across the screen!
  const dx = hx - sx;
  const dy = hy - sy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxArmLen && dist > 1e-3) {
    const ratio = maxArmLen / dist;
    hx = sx + dx * ratio;
    hy = sy + dy * ratio;
    ex = sx + (ex - sx) * ratio;
    ey = sy + (ey - sy) * ratio;
  }

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const limbColor = longSleeve ? sleeveColor : SKIN;
  // Outer outline pass
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 14.5;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.quadraticCurveTo(ex, ey, hx, hy);
  ctx.stroke();

  // Inner fill pass
  ctx.strokeStyle = limbColor;
  ctx.lineWidth = 9.4;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.quadraticCurveTo(ex, ey, hx, hy);
  ctx.stroke();

  // Short-sleeve cuff near shoulder (for Ông's short-sleeve shirt)
  if (!longSleeve) {
    const ang = Math.atan2(ey - sy, ex - sx) - Math.PI / 2;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(ang);
    ctx.fillStyle = sleeveColor;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
    ctx.beginPath();
    ctx.roundRect(-7.2, -6.5, 14.4, 19, 7.2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Friendly round hand at tip
  ctx.fillStyle = SKIN;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.arc(hx, hy, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Seamless straight-ish swinging arm anchored at rounded shoulder pivot (for idle, walk, point, crank).
 */
function drawSwingArm(ctx, sx, sy, angle, sleeveColor, longSleeve = false) {
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(angle);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (longSleeve) {
    // Full smooth long sleeve for Áo Bà Ba
    ctx.fillStyle = sleeveColor;
    ctx.beginPath();
    ctx.roundRect(-6.4, -6.5, 12.8, 42, 6.4);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = CEL_SHADOW;
    ctx.fillRect(-7, -7, 4.5, 44);
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(-6.4, -6.5, 12.8, 42, 6.4);
    ctx.stroke();

    ctx.fillStyle = SKIN;
    ctx.beginPath();
    ctx.arc(0, 38.5, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Short-sleeve forearm + hand + rounded short sleeve cap
    ctx.fillStyle = SKIN;
    ctx.beginPath();
    ctx.roundRect(-5, 10, 10, 27, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = SKIN;
    ctx.beginPath();
    ctx.arc(0, 38.5, 6.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = sleeveColor;
    ctx.beginPath();
    ctx.roundRect(-7.2, -7, 14.4, 21.5, 7.2);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = CEL_SHADOW;
    ctx.fillRect(-8, -8, 5, 24);
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(-7.2, -7, 14.4, 21.5, 7.2);
    ctx.stroke();
  }
  ctx.restore();
}

export const DEFAULT_CHAR_SCALE = 1.18;

/**
 * Volume-preserving character squash-stretch + damped reaction pop (`popTime` trigger, `squashY` weight).
 * Anchored at `footY` so sandals stay firmly planted on ground!
 */
function computeCharSquash(time, popTime = null, squashY = 1.0) {
  let sy = Math.max(0.78, Math.min(1.22, squashY));
  let hopY = 0;
  if (popTime != null) {
    const dt = time - popTime;
    if (dt >= 0 && dt <= 0.32) {
      const u = dt / 0.32;
      const decay = Math.exp(-5.5 * u);
      const wave = Math.sin(u * Math.PI * 2.5) * 0.11 * decay;
      sy *= 1 + wave;
      hopY = -Math.sin(Math.min(1, u * 1.45) * Math.PI) * 7.5 * (1 - u * 0.6);
    }
  }
  const sx = 1 / Math.sqrt(Math.max(0.65, sy));
  return { sx, sy, hopY };
}

export function getOngHandPos(ong) {
  // Exact world coordinates of Ông's forward gripping hand (`hold_tool` vs `pull_rope`)
  const f = ong.facing || 1;
  const sc = ong.scale ?? DEFAULT_CHAR_SCALE;
  if (ong.pose === "hold_tool") {
    return { x: ong.x + 36 * f * sc, y: ong.y - 82 * sc };
  }
  return { x: ong.x + 28 * f * sc, y: ong.y - 88 * sc };
}

export function getBaHandPos(ba) {
  // Exact world coordinates of Bà's forward gripping hand (`hold_tool`, shears, ladle, bag...)
  const f = ba.facing || 1;
  const sc = ba.scale ?? DEFAULT_CHAR_SCALE;
  const isSit = ba.pose === "sit_sort" || ba.pose === "sit_panic";
  const sitDy = isSit ? 38 * sc : 0;
  return { x: ba.x + 34 * f * sc, y: ba.y - 80 * sc + sitDy };
}

export function getOngShoulderPos(ong) {
  const f = ong.facing || 1;
  const sc = ong.scale ?? DEFAULT_CHAR_SCALE;
  const isCrouch = ong.pose === "crouch" || ong.pose === "crouch_custom";
  const crouchDx = isCrouch ? 10 * f * sc : 0;
  const crouchDy = isCrouch ? 38 * sc : 0;
  return {
    backX: ong.x + crouchDx - 16 * f * sc,
    backY: ong.y - 96 * sc + crouchDy,
    frontX: ong.x + crouchDx + 16 * f * sc,
    frontY: ong.y - 96 * sc + crouchDy,
    shirtColor: ONG_SHIRT,
    scale: sc,
  };
}

export function getBaShoulderPos(ba) {
  const f = ba.facing || 1;
  const sc = ba.scale ?? DEFAULT_CHAR_SCALE;
  const isSit = ba.pose === "sit_sort" || ba.pose === "sit_panic" || ba.pose === "sit_custom";
  const isCrouch = ba.pose === "crouch" || ba.pose === "crouch_custom";
  const shiftDx = isSit ? -5 * f * sc : isCrouch ? 9 * f * sc : 0;
  const shiftDy = isSit || isCrouch ? 38 * sc : 0;
  return {
    backX: ba.x + shiftDx - 15 * f * sc,
    backY: ba.y - 93 * sc + shiftDy,
    frontX: ba.x + shiftDx + 15 * f * sc,
    frontY: ba.y - 93 * sc + shiftDy,
    sleeveColor: BA_AO_BA_BA,
    scale: sc,
  };
}

export function drawGrandfather(ctx, x, footY, time, opts = {}) {
  const {
    pose = "idle",
    expression = "happy",
    facing = 1,
    isSpeaking = false,
    hat = false,
    bodyTilt = 0,
    noShadow = false,
    scale = DEFAULT_CHAR_SCALE,
    headTilt = null,
    lookAt = "camera",
    popTime = null,
    squashY = 1.0,
    walkSpeed = 1.0,
  } = opts;
  const laughShake = pose === "cover_laugh" ? Math.sin(time * 16) * 2.2 : 0;
  const breath = Math.sin(time * 2.9) * 2.4 + laughShake;
  const blink = (time % 3.4) > 3.26;
  const idleSway = Math.sin(time * 2.9) * 0.055;
  const effHeadTilt =
    headTilt != null
      ? headTilt
      : pose === "facepalm"
        ? Math.sin(time * 6.5) * 0.09
        : pose === "hands_on_hips"
          ? 0.08 + Math.sin(time * 2.6) * 0.03
          : isSpeaking
            ? Math.sin(time * 8.2) * 0.055
            : Math.sin(time * 1.7) * 0.028;
  const lean =
    pose === "pull_rope"
      ? -0.31 // -18° clean backward brace!
      : pose === "run"
        ? 0.24
        : pose === "windup_net"
          ? -0.18
          : pose === "cast_net"
            ? 0.22
            : pose === "set_net"
              ? 0.18
              : pose === "climb"
                ? 0.16
                : pose === "shovel"
                  ? 0.18 + Math.sin(time * 9) * 0.1
                  : pose === "flashlight"
                    ? 0.14
                    : pose === "reach_help"
                      ? 0.14
                      : pose === "crouch" || pose === "crouch_custom"
                        ? 0.24
                        : Math.sin(time * 1.45) * 0.014;
  const wSpd = Math.max(0, Math.min(1.6, walkSpeed));
  const walkBob =
    pose === "run"
      ? -Math.abs(Math.sin(time * 24)) * 9.5
      : pose === "walk"
        ? -Math.abs(Math.sin(time * 14)) * 4.5 * Math.min(1, wSpd)
        : 0;
  const { sx: sqX, sy: sqY, hopY } = computeCharSquash(time, popTime, squashY);

  // Soft warm-charcoal ground contact shadow (skipped when airborne, climbing, sitting on bridge, or submerged)
  if (!noShadow && pose !== "fall" && pose !== "climb" && pose !== "sit_bridge") {
    drawContactShadow(ctx, x, footY + 1, (pose === "pull_rope" ? 34 : 26) * scale * sqX, 7 * scale, 0.22);
  }

  ctx.save();
  ctx.translate(x, footY + (walkBob + hopY) * scale);
  ctx.scale(facing * scale * sqX, scale * sqY);
  if (bodyTilt) {
    ctx.translate(0, -76);
    ctx.rotate(bodyTilt);
    ctx.translate(0, 76);
  }
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // 1. Legs: Clean Navy Shorts + Calves + Simple Sandals
  if (pose === "pull_rope") {
    // Rear anchor leg planted back
    ctx.save();
    ctx.translate(-10, -52);
    ctx.rotate(0.24);
    ctx.fillStyle = SKIN_SHADE;
    ctx.beginPath();
    ctx.roundRect(-4.5, 18, 9, 29, 4.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ONG_SHORTS;
    ctx.beginPath();
    ctx.roundRect(-8.5, -2, 17, 28, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Front braced leg stepped firmly forward with slight knee bend!
    ctx.save();
    ctx.fillStyle = SKIN;
    ctx.beginPath();
    ctx.moveTo(14, -32);
    ctx.lineTo(24, -28);
    ctx.lineTo(22, -6);
    ctx.lineTo(13, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = ONG_SHORTS;
    ctx.beginPath();
    ctx.moveTo(0, -54);
    ctx.lineTo(15, -52);
    ctx.lineTo(25, -28);
    ctx.lineTo(10, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    drawSimpleSandal(ctx, -29, -10, 17.5, 9.5, ONG_SANDAL);
    drawSimpleSandal(ctx, 11, -10, 18.5, 9.5, ONG_SANDAL);
  } else if (pose === "climb") {
    // Alternating rung-stepping climbing legs (one knee raised onto upper rung, other pressing lower rung)
    const step = Math.sin(time * 9.0);
    for (const [lx, lift, isBack] of [
      [-6, Math.max(0, step), true],
      [6, Math.max(0, -step), false],
    ]) {
      ctx.save();
      ctx.translate(lx, -52);
      const hipAng = -0.12 - lift * 0.62;
      const kneeAng = 0.22 + lift * 0.95;
      ctx.rotate(hipAng);
      ctx.fillStyle = ONG_SHORTS;
      ctx.beginPath();
      ctx.roundRect(-8, -2, 16, 25, 5);
      ctx.fill();
      if (isBack) {
        ctx.save();
        ctx.clip();
        ctx.fillStyle = CEL_SHADOW;
        ctx.fillRect(-10, -4, 20, 30);
        ctx.restore();
      }
      ctx.stroke();
      ctx.translate(0, 21);
      ctx.rotate(kneeAng);
      ctx.fillStyle = isBack ? SKIN_SHADE : SKIN;
      ctx.beginPath();
      ctx.roundRect(-4.5, 0, 9, 24, 4.5);
      ctx.fill();
      ctx.stroke();
      drawSimpleSandal(ctx, -6, 20, 17, 9, ONG_SANDAL);
      ctx.restore();
    }
  } else if (pose === "fall") {
    // Frantic mid-air kicking & tucked knees (parabolic fall comedy physics!)
    const kickA = Math.sin(time * 24);
    const kickB = Math.sin(time * 24 + Math.PI * 0.85);
    for (const [lx, hipA, kneeA, isBack] of [
      [-7, -0.45 + kickA * 0.42, 0.72 + kickA * 0.35, true],
      [7, -0.35 + kickB * 0.48, 0.85 - kickB * 0.32, false],
    ]) {
      ctx.save();
      ctx.translate(lx, -52);
      ctx.rotate(hipA);
      ctx.fillStyle = ONG_SHORTS;
      ctx.beginPath();
      ctx.roundRect(-8, -2, 16, 25, 5);
      ctx.fill();
      if (isBack) {
        ctx.save();
        ctx.clip();
        ctx.fillStyle = CEL_SHADOW;
        ctx.fillRect(-10, -4, 20, 30);
        ctx.restore();
      }
      ctx.stroke();
      ctx.translate(0, 20);
      ctx.rotate(kneeA);
      ctx.fillStyle = isBack ? SKIN_SHADE : SKIN;
      ctx.beginPath();
      ctx.roundRect(-4.5, 0, 9, 24, 4.5);
      ctx.fill();
      ctx.stroke();
      drawSimpleSandal(ctx, -6, 20, 17, 9, ONG_SANDAL);
      ctx.restore();
    }
  } else if (pose === "sit_bridge") {
    // Relaxed seated posture right on a wooden bridge/deck with legs gently swinging over the water!
    const swingA = Math.sin(time * 2.2) * 0.14;
    const swingB = Math.sin(time * 2.2 + 1.4) * 0.14;
    // Lower pelvis cleanly onto bridge deck (footY = bridge plank top)
    ctx.translate(0, 36);
    for (const [lx, sw, isBack] of [[-7, swingA, true], [7, swingB, false]]) {
      ctx.save();
      ctx.translate(lx, -42);
      ctx.fillStyle = ONG_SHORTS;
      ctx.beginPath();
      ctx.roundRect(-8, -4, 18, 22, 6);
      ctx.fill();
      ctx.stroke();
      // Dangling calf & sandal hanging below bridge plank
      ctx.translate(4, 12);
      ctx.rotate(sw);
      ctx.fillStyle = isBack ? SKIN_SHADE : SKIN;
      ctx.beginPath();
      ctx.roundRect(-4.5, 0, 9, 26, 4.5);
      ctx.fill();
      ctx.stroke();
      drawSimpleSandal(ctx, -6, 22, 17, 9, ONG_SANDAL);
      ctx.restore();
    }
  } else if (pose === "crouch" || pose === "crouch_custom") {
    // Natural low crouching squat for ground-level / under-floor tasks (ZERO rubber arms!)
    ctx.fillStyle = ONG_SHORTS;
    ctx.beginPath();
    ctx.moveTo(-12, -26);
    ctx.quadraticCurveTo(12, -30, 18, -20);
    ctx.lineTo(14, -10);
    ctx.lineTo(-14, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawSimpleSandal(ctx, 4, -9.5, 16, 9, ONG_SANDAL);

    ctx.fillStyle = ONG_SHORTS;
    ctx.beginPath();
    ctx.moveTo(-18, -24);
    ctx.quadraticCurveTo(4, -28, 10, -18);
    ctx.lineTo(4, -8);
    ctx.lineTo(-18, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawSimpleSandal(ctx, -14, -9.5, 17, 9, ONG_SANDAL);

    ctx.translate(4, 38);
  } else if (pose === "run") {
    // High-energy cartoon sprint legs with bent knees & wide stride!
    const runPh = Math.sin(time * 24);
    for (const [lx, hipA, kneeA, isBack] of [
      [-6, runPh * 0.68, 0.35 + Math.max(0, -runPh) * 0.75, true],
      [6, -runPh * 0.68, 0.35 + Math.max(0, runPh) * 0.75, false],
    ]) {
      ctx.save();
      ctx.translate(lx, -52);
      ctx.rotate(hipA);
      ctx.fillStyle = ONG_SHORTS;
      ctx.beginPath();
      ctx.roundRect(-8, -2, 16, 24, 5);
      ctx.fill();
      if (isBack) {
        ctx.save();
        ctx.clip();
        ctx.fillStyle = CEL_SHADOW;
        ctx.fillRect(-10, -4, 20, 28);
        ctx.restore();
      }
      ctx.stroke();
      ctx.translate(0, 19);
      ctx.rotate(kneeA);
      ctx.fillStyle = isBack ? SKIN_SHADE : SKIN;
      ctx.beginPath();
      ctx.roundRect(-4.5, 0, 9, 24, 4.5);
      ctx.fill();
      ctx.stroke();
      drawSimpleSandal(ctx, -6, 20, 17, 9, ONG_SANDAL);
      ctx.restore();
    }
  } else if (pose === "walk") {
    const stride = Math.sin(time * 14) * 0.40 * Math.min(1.2, wSpd);
    for (const [lx, ang, isBack] of [
      [-6, stride, true],
      [6, -stride, false],
    ]) {
      ctx.save();
      ctx.translate(lx, -52);
      ctx.rotate(ang);
      ctx.fillStyle = isBack ? SKIN_SHADE : SKIN;
      ctx.beginPath();
      ctx.roundRect(-4.5, 17, 9, 27, 4.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = ONG_SHORTS;
      ctx.beginPath();
      ctx.roundRect(-8, -2, 16, 26, 5);
      ctx.fill();
      if (isBack) {
        ctx.save();
        ctx.clip();
        ctx.fillStyle = CEL_SHADOW;
        ctx.fillRect(-10, -4, 20, 30);
        ctx.restore();
      }
      ctx.stroke();
      drawSimpleSandal(ctx, -7, 40, 17, 9, ONG_SANDAL);
      ctx.restore();
    }
  } else {
    for (const lx of [-9.5, 9.5]) {
      ctx.fillStyle = SKIN;
      ctx.beginPath();
      ctx.roundRect(lx - 4.5, -34, 9, 28, 4.5);
      ctx.fill();
      ctx.stroke();
    }
    drawSimpleSandal(ctx, -18.5, -10, 17, 9.5, ONG_SANDAL);
    drawSimpleSandal(ctx, 1.5, -10, 17, 9.5, ONG_SANDAL);

    // Clean navy shorts matching soft pear waist
    const traceShorts = () => {
      ctx.beginPath();
      ctx.moveTo(-20, -56);
      ctx.lineTo(20, -56);
      ctx.lineTo(20.5, -26);
      ctx.lineTo(3, -26);
      ctx.lineTo(0, -35);
      ctx.lineTo(-3, -26);
      ctx.lineTo(-20.5, -26);
      ctx.closePath();
    };
    ctx.fillStyle = ONG_SHORTS;
    traceShorts();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = CEL_SHADOW;
    ctx.fillRect(-23, -58, 13, 36);
    ctx.restore();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
    traceShorts();
    ctx.stroke();
  }

  // 2. Upper Body: Soft Bean/Pear Silhouette Sunny-Gold Camp-Collar Beach Shirt
  ctx.save();
  ctx.translate(0, -54 + breath * 0.6);
  ctx.rotate(lean);
  ctx.translate(0, 54);

  // Back arm drawn BEFORE torso on forward two-handed poses (pull_rope, windup, cast, set)
  if (pose === "pull_rope") {
    const tug = Math.sin(time * 9) * 1.5;
    // Far/left arm reaching cleanly FORWARD alongside right arm onto rope axis!
    drawBentArm(ctx, 12, -96, 26, -86 + tug, 40, -84 + tug, ONG_SHIRT, false);
  } else if (pose === "reach_help") {
    // Partner Reaction: leaning forward with both hands reaching out to assist / offer towel!
    const bob = Math.sin(time * 5.2) * 2.4;
    drawBentArm(ctx, -16, -96, 6, -86, 28, -94 + bob, ONG_SHIRT, false);
    drawBentArm(ctx, 16, -96, 30, -88, 44, -90 - bob, ONG_SHIRT, false);
  } else if (pose === "cover_laugh") {
    // Partner Reaction: 1 hand covering laughing mouth, 1 hand hugging belly!
    const sh = Math.sin(time * 16) * 2.0;
    drawBentArm(ctx, -18, -96, -24, -76, -4, -72 + sh, ONG_SHIRT, false);
    drawBentArm(ctx, 18, -96, 30, -104, 11, -120 + sh, ONG_SHIRT, false);
  } else if (pose === "facepalm") {
    // Partner Reaction: 1 hand slapped to forehead shaking head in exasperation!
    const sh = Math.sin(time * 6.5) * 2.5;
    drawBentArm(ctx, -18, -96, -28, -76, -16, -62, ONG_SHIRT, false);
    drawBentArm(ctx, 18, -96, 34, -112, 14 + sh, -138, ONG_SHIRT, false);
  } else if (pose === "hands_on_hips") {
    // Partner Reaction: both hands firmly planted on hips lecturing/advising!
    drawBentArm(ctx, -18, -96, -34, -78, -19, -62, ONG_SHIRT, false);
    drawBentArm(ctx, 18, -96, 34, -78, 19, -62, ONG_SHIRT, false);
  } else if (pose === "wave_warn") {
    // Partner Reaction: frantic side-to-side warning wave trying to stop partner!
    const wv = Math.sin(time * 14) * 10;
    drawBentArm(ctx, -18, -96, -30, -104, -32 - wv * 0.6, -124, ONG_SHIRT, false);
    drawBentArm(ctx, 18, -96, 34, -102, 42 + wv, -120, ONG_SHIRT, false);
  } else if (pose === "run") {
    // Bent-elbow vigorous cartoon pumping sprint arms!
    const p = Math.sin(time * 24);
    drawBentArm(ctx, -16, -96, -24 + p * 18, -76, -8 + p * 28, -86 - p * 12, ONG_SHIRT, false);
    drawBentArm(ctx, 16, -96, 12 - p * 18, -76, 28 - p * 26, -88 + p * 12, ONG_SHIRT, false);
  } else if (pose === "windup_net") {
    drawSwingArm(ctx, -16, -96, -0.35, ONG_SHIRT, false);
  } else if (pose === "cast_net") {
    drawSwingArm(ctx, -16, -96, -1.25, ONG_SHIRT, false);
  } else if (pose === "set_net") {
    drawSwingArm(ctx, -16, -96, -0.55, ONG_SHIRT, false);
  }

  // Soft Bean / Pear Torso Silhouette (sloped shoulders, cozy gently rounded belly/hips!)
  const traceShirt = () => {
    ctx.beginPath();
    ctx.moveTo(-14, -108);
    ctx.quadraticCurveTo(0, -110, 14, -108);
    ctx.bezierCurveTo(22, -106, 26, -86, 24.5, -62);
    ctx.quadraticCurveTo(24, -52, 14, -51.5);
    ctx.quadraticCurveTo(0, -50.5, -14, -51.5);
    ctx.quadraticCurveTo(-24, -52, -24.5, -62);
    ctx.bezierCurveTo(-26, -86, -22, -106, -14, -108);
    ctx.closePath();
  };

  ctx.fillStyle = ONG_SHIRT;
  traceShirt();
  ctx.fill();

  // Clip 2-3 large clean tropical leaf motifs + cel-shading inside shirt
  ctx.save();
  ctx.clip();
  drawLargeTropicalLeaf(ctx, -16, -65, 1.05, -0.45, ONG_LEAF_TEAL);
  drawLargeTropicalLeaf(ctx, 18, -74, 0.95, 0.52, ONG_LEAF_WARM);
  drawLargeTropicalLeaf(ctx, 14, -54, 0.78, 0.85, ONG_LEAF_TEAL);

  // Subtle center placket & 3 tiny cream buttons
  ctx.strokeStyle = "rgba(182, 124, 14, 0.42)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(2.5, -92);
  ctx.lineTo(2.5, -51);
  ctx.stroke();
  ctx.fillStyle = CREAM_WHITE;
  for (const by of [-83, -71, -59]) {
    ctx.beginPath();
    ctx.arc(5.5, by, 2.0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2-tone cel shading along shaded back & lower hem
  ctx.fillStyle = CEL_SHADOW;
  ctx.fillRect(-28, -112, 15, 66);
  ctx.fillRect(-28, -60, 56, 12);
  ctx.restore();

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  traceShirt();
  ctx.stroke();

  // Open Camp-Collar V-neck (shifted subtly +2px for 3/4 feel)
  ctx.fillStyle = CREAM_WHITE;
  ctx.beginPath();
  ctx.moveTo(-8, -108.5);
  ctx.lineTo(2, -92);
  ctx.lineTo(11, -108.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = ONG_SHIRT;
  // Left lapel
  ctx.beginPath();
  ctx.moveTo(-8, -108.5);
  ctx.lineTo(-14.5, -99);
  ctx.lineTo(-4.5, -94);
  ctx.lineTo(2, -92);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Right lapel
  ctx.beginPath();
  ctx.moveTo(11, -108.5);
  ctx.lineTo(17, -99);
  ctx.lineTo(7.5, -94);
  ctx.lineTo(2, -92);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Front Arm(s) — natural bent elbows for panic/cheer/sad/pull_rope/crouch!
  if (pose === "custom_arms" || pose === "crouch_custom") {
    // Foreground custom articulated arms drawn over stations/tools by scene prop layer
  } else if (pose === "crouch") {
    const work = Math.sin(time * 6.5) * 3.5;
    drawBentArm(ctx, -14, -94, 4, -76, 22, -62 + work, ONG_SHIRT, false);
    drawBentArm(ctx, 16, -94, 28, -78, 36, -64 - work, ONG_SHIRT, false);
  } else if (pose === "pull_rope") {
    const tug = Math.sin(time * 9) * 1.5;
    // Near arm ALSO reaching firmly FORWARD along same rope axis!
    drawBentArm(ctx, -14, -95, 10, -76 + tug, 30, -82 + tug, ONG_SHIRT, false);
  } else if (pose === "sit_bridge") {
    // Calm resting hands on bridge deck/lap while soaking in the evening breeze
    drawBentArm(ctx, -18, -94, -26, -70, -14, -52, ONG_SHIRT, false);
    drawBentArm(ctx, 18, -94, 26, -70, 14, -52, ONG_SHIRT, false);
  } else if (pose === "shovel") {
    // Rhythmic two-handed digging/scooping motion!
    const dig = Math.sin(time * 9.0);
    drawBentArm(ctx, -16, -96, 6, -80 + dig * 10, 26, -68 + dig * 16, ONG_SHIRT, false);
    drawBentArm(ctx, 16, -96, 26, -78 + dig * 8, 34, -58 + dig * 14, ONG_SHIRT, false);
  } else if (pose === "toss") {
    // Rhythmic forward throwing motion synced to tossed bundles leaving the hand!
    const sw = Math.sin(time * 7.2);
    drawBentArm(ctx, -16, -96, -24, -78, -14, -64, ONG_SHIRT, false);
    drawBentArm(ctx, 16, -96, 24 + sw * 10, -90 - sw * 12, 34 + sw * 16, -104 - sw * 22, ONG_SHIRT, false);
  } else if (pose === "hold_nose") {
    // Disgusted nose-pinch with one hand & waving stink away with the other!
    const wave = Math.sin(time * 12) * 10;
    drawBentArm(ctx, -16, -96, -34, -106, -36 + wave, -124, ONG_SHIRT, false);
    drawBentArm(ctx, 16, -96, 26, -110, 6, -124, ONG_SHIRT, false);
  } else if (pose === "think") {
    // Curious head-scratching / hand-on-chin pondering pose ("?" gag!)
    const scr = Math.sin(time * 9) * 3;
    drawBentArm(ctx, -16, -96, -26, -74, -10, -68, ONG_SHIRT, false);
    drawBentArm(ctx, 16, -96, 36, -116, 20 + scr, -142, ONG_SHIRT, false);
  } else if (pose === "hold_tool") {
    // Forward gripping hand locked to `getOngHandPos(ong)` (`+36*facing, -82`) for attaching any episode tool!
    drawBentArm(ctx, -16, -96, -24, -76, -16, -62, ONG_SHIRT, false);
    drawBentArm(ctx, 16, -96, 26, -86, 36, -82, ONG_SHIRT, false);
  } else if (pose === "hoist") {
    // Triumphant two-handed overhead lift holding prize high above head!
    const bounce = Math.sin(time * 8) * 3;
    drawBentArm(ctx, -18, -96, -34, -120, -24, -156 + bounce, ONG_SHIRT, false);
    drawBentArm(ctx, 18, -96, 34, -120, 24, -156 + bounce, ONG_SHIRT, false);
  } else if (pose === "climb") {
    // Alternating climbing hands reaching forward & up onto bamboo ladder rungs
    const reach = Math.sin(time * 9.0) * 16;
    drawBentArm(ctx, -16, -96, 8, -108 - reach * 0.5, 24, -122 - reach, ONG_SHIRT, false);
    drawBentArm(ctx, 14, -96, 28, -94 + reach * 0.5, 32, -108 + reach, ONG_SHIRT, false);
  } else if (pose === "fall") {
    // Wildly windmilling flailing panic arms in mid-air!
    const f1 = Math.sin(time * 26) * 14;
    const f2 = Math.cos(time * 24) * 14;
    drawBentArm(ctx, -18, -96, -38, -110 + f1 * 0.5, -44, -138 + f1, ONG_SHIRT, false);
    drawBentArm(ctx, 18, -96, 40, -104 + f2 * 0.5, 48, -132 - f2, ONG_SHIRT, false);
  } else if (pose === "panic" || pose === "cheer") {
    const wave = Math.sin(time * (pose === "panic" ? 13 : 8)) * 4;
    // Softly curved elbows raised naturally (never stiff straight sticks!)
    drawBentArm(ctx, -18, -96, -34, -104, -39, -128 + wave, ONG_SHIRT, false);
    drawBentArm(ctx, 18, -96, 34, -104, 39, -128 - wave, ONG_SHIRT, false);
  } else if (pose === "sad") {
    drawBentArm(ctx, -18, -96, -33, -114, -21, -133, ONG_SHIRT, false);
    drawBentArm(ctx, 18, -96, 33, -114, 21, -133, ONG_SHIRT, false);
  } else if (pose === "slump") {
    // Distinct dejected slumped-shoulder posture (arms drooping low & inward — never repeats head-clutch!)
    const sigh = Math.sin(time * 3.0) * 1.6;
    drawBentArm(ctx, -18, -94 + sigh, -24, -74 + sigh, -14, -56 + sigh, ONG_SHIRT, false);
    drawBentArm(ctx, 18, -94 + sigh, 24, -74 + sigh, 14, -56 + sigh, ONG_SHIRT, false);
  } else if (pose === "reach_help") {
    // Partner Reaction: leaning forward with both hands reaching out to assist / offer towel!
    const bob = Math.sin(time * 5.2) * 2.4;
    drawBentArm(ctx, -16, -96, 6, -86, 28, -94 + bob, ONG_SHIRT, false);
    drawBentArm(ctx, 16, -96, 30, -88, 44, -90 - bob, ONG_SHIRT, false);
  } else if (pose === "cover_laugh") {
    // Partner Reaction: 1 hand covering laughing mouth, 1 hand hugging belly!
    const sh = Math.sin(time * 16) * 2.0;
    drawBentArm(ctx, -18, -96, -24, -76, -4, -72 + sh, ONG_SHIRT, false);
    drawBentArm(ctx, 18, -96, 30, -104, 11, -120 + sh, ONG_SHIRT, false);
  } else if (pose === "facepalm") {
    // Partner Reaction: 1 hand slapped to forehead shaking head in exasperation!
    const sh = Math.sin(time * 6.5) * 2.5;
    drawBentArm(ctx, -18, -96, -28, -76, -16, -62, ONG_SHIRT, false);
    drawBentArm(ctx, 18, -96, 34, -112, 14 + sh, -138, ONG_SHIRT, false);
  } else if (pose === "hands_on_hips") {
    // Partner Reaction: both hands firmly planted on hips lecturing/advising!
    drawBentArm(ctx, -18, -96, -34, -78, -19, -62, ONG_SHIRT, false);
    drawBentArm(ctx, 18, -96, 34, -78, 19, -62, ONG_SHIRT, false);
  } else if (pose === "wave_warn") {
    // Partner Reaction: frantic side-to-side warning wave trying to stop partner!
    const wv = Math.sin(time * 14) * 10;
    drawBentArm(ctx, -18, -96, -30, -104, -32 - wv * 0.6, -124, ONG_SHIRT, false);
    drawBentArm(ctx, 18, -96, 34, -102, 42 + wv, -120, ONG_SHIRT, false);
  } else if (pose === "run") {
    // Bent-elbow vigorous cartoon pumping sprint arms!
    const p = Math.sin(time * 24);
    drawBentArm(ctx, -16, -96, -24 + p * 18, -76, -8 + p * 28, -86 - p * 12, ONG_SHIRT, false);
    drawBentArm(ctx, 16, -96, 12 - p * 18, -76, 28 - p * 26, -88 + p * 12, ONG_SHIRT, false);
  } else if (pose === "windup_net") {
    drawSwingArm(ctx, 18, -96, -0.62, ONG_SHIRT, false);
  } else if (pose === "cast_net") {
    drawSwingArm(ctx, 18, -96, -1.55, ONG_SHIRT, false);
  } else if (pose === "set_net") {
    drawSwingArm(ctx, 18, -96, -0.82, ONG_SHIRT, false);
  } else {
    let leftAngle = 0.15 + idleSway;
    let rightAngle = -0.15 - idleSway;
    if (pose === "crank") {
      leftAngle = 0.2;
      rightAngle = -1.6 + Math.sin(time * 6) * 0.35;
    } else if (pose === "point_right") {
      leftAngle = 0.16 + idleSway * 0.6;
      rightAngle = -1.45 + Math.sin(time * 4.5) * 0.05;
    } else if (pose === "flashlight") {
      leftAngle = 0.2;
      rightAngle = -0.95;
    } else if (pose === "walk") {
      const sw = Math.sin(time * 14) * 0.42 * Math.min(1.2, wSpd);
      leftAngle = 0.12 + sw;
      rightAngle = -0.12 - sw;
    } else if (pose === "hat_plant") {
      leftAngle = 2.1;
      rightAngle = -0.5;
    }
    drawSwingArm(ctx, -19, -96, leftAngle, ONG_SHIRT, false);
    drawSwingArm(ctx, 19, -96, rightAngle, ONG_SHIRT, false);
  }

  // Optional pose props (net bundle / flashlight)
  if (pose === "windup_net") {
    ctx.save();
    ctx.fillStyle = "#48525A";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(28, -74, 18, 12, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "rgba(235,240,244,0.55)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(15, -75);
    ctx.lineTo(40, -72);
    ctx.moveTo(18, -68);
    ctx.lineTo(38, -79);
    ctx.stroke();
    ctx.restore();
  }

  if (pose === "flashlight") {
    ctx.save();
    ctx.translate(19, -96);
    ctx.rotate(-0.95);
    ctx.fillStyle = "#E05A47";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
    ctx.fillRect(-6.5, 34, 13, 24);
    ctx.strokeRect(-6.5, 34, 13, 24);
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(-9.5, 54, 19, 10.5);
    ctx.strokeRect(-9.5, 54, 19, 10.5);
    ctx.fillStyle = "#FFE680";
    ctx.fillRect(-7.5, 64, 15, 4);
    ctx.restore();
  }

  // 3. Connected Neck
  drawNeck(ctx, -121, -106);

  // 4. Head + Ears + 2 Plump Fluffy Side Hair Puffs (clean margin from 3/4 face!)
  ctx.translate(0, -133 + breath * 0.45);
  ctx.rotate(effHeadTilt);
  ctx.fillStyle = SKIN;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  for (const ex of [-21.5, 21.5]) {
    ctx.beginPath();
    ctx.arc(ex, 1, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = CEL_SHADOW;
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.arc(0, 0, 20, Math.PI * 0.35, Math.PI * 1.15);
  ctx.stroke();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.stroke();

  // Friendly bald crown + 2 plump fluffy rounded silver puffs cleanly OUTSIDE eyes/brows
  for (const s of [-1, 1]) {
    const traceTuft = () => {
      ctx.beginPath();
      ctx.moveTo(s * 18.8, -1.5);
      ctx.bezierCurveTo(s * 25.0, -0.5, s * 27.6, -5.8, s * 25.2, -10.4);
      ctx.bezierCurveTo(s * 26.0, -16.8, s * 21.0, -21.2, s * 15.8, -19.2);
      ctx.bezierCurveTo(s * 13.0, -18.0, s * 13.4, -13.6, s * 16.4, -11.4);
      ctx.bezierCurveTo(s * 16.2, -7.0, s * 16.6, -2.6, s * 18.8, -1.5);
      ctx.closePath();
    };
    ctx.fillStyle = "#EAE6DF";
    traceTuft();
    ctx.fill();
    if (s === -1) {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = CEL_SHADOW;
      ctx.fillRect(-29, -22, 10, 24);
      ctx.restore();
    }
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
    traceTuft();
    ctx.stroke();
  }

  drawFaceExpression(ctx, expression, blink, isSpeaking, time, 2.4, lookAt, facing);

  if (hat) {
    ctx.fillStyle = "#F2CA6B";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
    ctx.beginPath();
    ctx.moveTo(-34, -14);
    ctx.lineTo(0, -39);
    ctx.lineTo(34, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#E06B58";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-19, -22);
    ctx.lineTo(19, -22);
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

export function drawGrandmother(ctx, x, footY, time, opts = {}) {
  const {
    pose = "idle",
    expression = "happy",
    facing = 1,
    isSpeaking = false,
    scale = DEFAULT_CHAR_SCALE,
    bodyTilt = 0,
    headTilt = null,
    noShadow = false,
    lookAt = "camera",
    popTime = null,
    squashY = 1.0,
    walkSpeed = 1.0,
  } = opts;
  const laughShake = pose === "cover_laugh" ? Math.sin(time * 16) * 2.2 : 0;
  const breath = Math.sin(time * 3.0 + 1.1) * 2.2 + laughShake;
  const blink = ((time + 1.2) % 3.6) > 3.46;
  const idleSway = Math.sin(time * 3.0 + 1.1) * 0.055;
  const effHeadTilt =
    headTilt != null
      ? headTilt
      : pose === "facepalm"
        ? Math.sin(time * 6.5) * 0.09
        : pose === "hands_on_hips"
          ? 0.09 + Math.sin(time * 2.8) * 0.03
          : isSpeaking
            ? Math.sin(time * 8.0 + 0.6) * 0.052
            : Math.sin(time * 1.65 + 0.9) * 0.026;
  const isSitting = pose === "sit_sort" || pose === "sit_panic" || pose === "sit_custom";
  const isCrouch = pose === "crouch" || pose === "crouch_custom";
  const wSpd = Math.max(0, Math.min(1.6, walkSpeed));
  const walkBob =
    pose === "run"
      ? -Math.abs(Math.sin(time * 23)) * 8.5
      : pose === "walk"
        ? -Math.abs(Math.sin(time * 13)) * 3.8 * Math.min(1, wSpd)
        : 0;
  const { sx: sqX, sy: sqY, hopY } = computeCharSquash(time, popTime, squashY);

  // Soft warm-charcoal ground contact shadow
  if (!noShadow) {
    drawContactShadow(ctx, x, footY + 1, (isSitting || isCrouch ? 32 : 24) * scale * sqX, 6.8 * scale, 0.22);
  }

  ctx.save();
  ctx.translate(x, footY + (walkBob + hopY) * scale);
  ctx.scale(facing * scale * sqX, scale * sqY);
  if (bodyTilt) {
    ctx.translate(0, -72);
    ctx.rotate(bodyTilt);
    ctx.translate(0, 72);
  }
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // 1. Legs: Traditional Soft Loose Dark Trousers + Simple Sandals
  if (isSitting) {
    // Low wooden stool positioned slightly behind hips for natural 3/4 seated sorting pose!
    ctx.fillStyle = "#D49B4E";
    ctx.fillRect(-24, -18, 34, 7);
    ctx.strokeRect(-24, -18, 34, 7);
    ctx.fillStyle = "#96672E";
    ctx.fillRect(-20, -11, 5.5, 11);
    ctx.strokeRect(-20, -11, 5.5, 11);
    ctx.fillRect(0, -11, 5.5, 11);
    ctx.strokeRect(0, -11, 5.5, 11);

    // 3/4 Seated legs neatly folded together toward the FRONT (+x)!
    // Back/far leg tucked slightly ahead
    ctx.fillStyle = "#2C3037";
    ctx.beginPath();
    ctx.moveTo(-6, -24);
    ctx.quadraticCurveTo(14, -26, 20, -18);
    ctx.lineTo(23, -6);
    ctx.lineTo(11, -6);
    ctx.lineTo(9, -15);
    ctx.lineTo(-8, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawSimpleSandal(ctx, 12, -8.5, 15, 8, BA_SANDAL);

    // Near folded leg neatly aligned in front
    ctx.fillStyle = BA_PANTS;
    ctx.beginPath();
    ctx.moveTo(-14, -25);
    ctx.quadraticCurveTo(6, -27, 13, -18);
    ctx.lineTo(15, -5);
    ctx.lineTo(2, -5);
    ctx.lineTo(1, -15);
    ctx.lineTo(-16, -13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawSimpleSandal(ctx, 2, -8, 15, 8, BA_SANDAL);

    // Lower upper body cleanly onto stool (head stays ~38px lower, well below mosquito net rail!)
    ctx.translate(-5, 38);
  } else if (isCrouch) {
    // Natural low crouching squat without stool for ground-level tasks (ZERO rubber arms!)
    ctx.fillStyle = "#2C3037";
    ctx.beginPath();
    ctx.moveTo(-8, -24);
    ctx.quadraticCurveTo(13, -27, 19, -18);
    ctx.lineTo(20, -6);
    ctx.lineTo(8, -6);
    ctx.lineTo(-10, -13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawSimpleSandal(ctx, 8, -8.5, 15, 8, BA_SANDAL);

    ctx.fillStyle = BA_PANTS;
    ctx.beginPath();
    ctx.moveTo(-16, -24);
    ctx.quadraticCurveTo(4, -27, 12, -18);
    ctx.lineTo(10, -6);
    ctx.lineTo(-16, -9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawSimpleSandal(ctx, -10, -8.5, 15, 8, BA_SANDAL);

    ctx.translate(4, 38);
  } else if (pose === "run") {
    // Brisk cartoon sprint trousers & sandals for Bà!
    const runPh = Math.sin(time * 23) * 0.62;
    for (const [ang, isBack] of [
      [-runPh, true],
      [runPh, false],
    ]) {
      ctx.save();
      ctx.translate(0, -52);
      ctx.rotate(ang);
      ctx.fillStyle = isBack ? "#2B2F36" : BA_PANTS;
      ctx.beginPath();
      ctx.roundRect(-8.5, -2, 17, 44, 6);
      ctx.fill();
      ctx.stroke();
      drawSimpleSandal(ctx, -6, 37, 15, 8.5, BA_SANDAL);
      ctx.restore();
    }
  } else if (pose === "walk") {
    // Striding trousers + sandals when Bà walks (tapered by walkSpeed — ZERO foot sliding!)
    const stride = Math.sin(time * 13) * 0.34 * Math.min(1.2, wSpd);
    for (const [ang, isBack] of [
      [-stride, true],
      [stride, false],
    ]) {
      ctx.save();
      ctx.translate(0, -52);
      ctx.rotate(ang);
      ctx.fillStyle = isBack ? "#2B2F36" : BA_PANTS;
      ctx.beginPath();
      ctx.roundRect(-8.5, -2, 17, 45, 6);
      ctx.fill();
      ctx.stroke();
      drawSimpleSandal(ctx, -6, 38, 15, 8.5, BA_SANDAL);
      ctx.restore();
    }
  } else {
    // Simple sandals peeking cleanly beneath soft flowing trousers
    drawSimpleSandal(ctx, -16, -9, 15, 8.5, BA_SANDAL);
    drawSimpleSandal(ctx, 1, -9, 15, 8.5, BA_SANDAL);

    // Soft flowing traditional dark trousers (gentle wide drape, never stiff narrow tubes!)
    const tracePants = () => {
      ctx.beginPath();
      ctx.moveTo(-16, -55);
      ctx.lineTo(16, -55);
      ctx.bezierCurveTo(19, -38, 19.5, -20, 18.5, -7);
      ctx.lineTo(2.5, -7);
      ctx.lineTo(0, -34);
      ctx.lineTo(-2.5, -7);
      ctx.lineTo(-18.5, -7);
      ctx.bezierCurveTo(-19.5, -20, -19, -38, -16, -55);
      ctx.closePath();
    };
    ctx.fillStyle = BA_PANTS;
    tracePants();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "rgba(0, 0, 0, 0.20)";
    ctx.fillRect(-22, -56, 13, 52);
    ctx.restore();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
    tracePants();
    ctx.stroke();
  }

  // 2. Upper Body: Traditional Vietnamese Áo Bà Ba (sloped shoulders, rounded split hem, 2 pockets, petite ~95%)
  ctx.save();
  ctx.translate(0, breath * 0.5);
  if ((isSitting && pose === "sit_sort") || isCrouch || pose === "reach_help" || pose === "run") {
    ctx.translate(0, -54);
    ctx.rotate(isCrouch ? 0.22 : pose === "run" ? 0.20 : pose === "reach_help" ? 0.14 : 0.18);
    ctx.translate(0, 54);
  }

  // Back arm drawn BEFORE torso on sit_sort so both hands reach cleanly FORWARD toward items!
  if (pose === "sit_sort") {
    const pick = Math.sin(time * 7) * 2.8;
    drawBentArm(ctx, 12, -92, 26, -77, 36, -61 + pick, BA_AO_BA_BA, true);
  }

  // Soft Petite Bean/Pear Áo Bà Ba Silhouette with gentle rounded bottom flaps
  const traceAoBaBa = () => {
    ctx.beginPath();
    ctx.moveTo(-12.5, -104);
    ctx.quadraticCurveTo(0, -106, 12.5, -104);
    ctx.bezierCurveTo(19.5, -102, 23, -82, 22.5, -56);
    // Gentle rounded Áo Bà Ba hem curve (slight split contour at bottom)
    ctx.quadraticCurveTo(22, -46, 12, -46);
    ctx.quadraticCurveTo(0, -48.5, -12, -46);
    ctx.quadraticCurveTo(-22, -46, -22.5, -56);
    ctx.bezierCurveTo(-23, -82, -19.5, -102, -12.5, -104);
    ctx.closePath();
  };

  ctx.fillStyle = BA_AO_BA_BA;
  traceAoBaBa();
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Soft 2-tone cel shading along back & bottom hem
  ctx.fillStyle = CEL_SHADOW;
  ctx.fillRect(-26, -108, 13, 66);
  ctx.fillRect(-26, -54, 52, 12);
  ctx.restore();

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  traceAoBaBa();
  ctx.stroke();

  // Traditional Áo Bà Ba details: clean round collar rim, vertical placket + 4 cream buttons, 2 rounded lower pockets!
  ctx.save();
  // Round collar rim
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(1.5, -104, 8.5, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();

  // Slim center button line (shifted +2px for 3/4 feel)
  ctx.strokeStyle = "rgba(92, 34, 24, 0.45)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(2, -96);
  ctx.lineTo(2, -48);
  ctx.stroke();

  // 4 small cream buttons
  ctx.fillStyle = CREAM_WHITE;
  for (const by of [-90, -80, -70, -60]) {
    ctx.beginPath();
    ctx.arc(2, by, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2 iconic small rounded Áo Bà Ba lower pockets
  ctx.strokeStyle = "rgba(70, 26, 20, 0.55)";
  ctx.lineWidth = 1.7;
  for (const px of [-15.5, 7.5]) {
    ctx.beginPath();
    ctx.moveTo(px, -61);
    ctx.lineTo(px + 9.5, -61);
    ctx.lineTo(px + 9.5, -54.5);
    ctx.quadraticCurveTo(px + 4.75, -50.5, px, -54.5);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();

  // Front Arm(s) — FIXED clap, sit_sort, sit_custom, crouch, crouch_custom, panic, cheer, sad, walk!
  if (pose === "custom_arms" || pose === "sit_custom" || pose === "crouch_custom") {
    // Foreground custom articulated arms drawn over stations/tools by scene prop layer
  } else if (pose === "crouch") {
    const work = Math.sin(time * 6.5 + 0.5) * 3.5;
    drawBentArm(ctx, -13, -92, 5, -74, 22, -60 + work, BA_AO_BA_BA, true);
    drawBentArm(ctx, 15, -92, 26, -76, 34, -62 - work, BA_AO_BA_BA, true);
  } else if (pose === "run") {
    const p = Math.sin(time * 23);
    drawBentArm(ctx, -15, -93, -22 + p * 16, -74, -6 + p * 24, -84 - p * 10, BA_AO_BA_BA, true);
    drawBentArm(ctx, 15, -93, 12 - p * 16, -74, 26 - p * 22, -86 + p * 10, BA_AO_BA_BA, true);
  } else if (pose === "walk") {
    const sw = Math.sin(time * 13) * 0.38 * Math.min(1.2, wSpd);
    drawSwingArm(ctx, -17, -93, 0.14 + sw, BA_AO_BA_BA, true);
    drawSwingArm(ctx, 17, -93, -0.14 - sw, BA_AO_BA_BA, true);
  } else if (pose === "clap") {
    // 2 hands pressed TOGETHER right in front of chest + cheerful clap sparks!
    const cl = Math.abs(Math.sin(time * 12)) * 3.5;
    drawBentArm(ctx, -16, -93, -24, -74, -4.5 - cl, -77, BA_AO_BA_BA, true);
    drawBentArm(ctx, 16, -93, 24, -74, 6.5 + cl, -77, BA_AO_BA_BA, true);

    // 3 lively clap-impact sparks above hands
    ctx.save();
    ctx.strokeStyle = "#FFBD38";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    for (const [ax, ay, bx, by] of [
      [-4, -88, -8, -94],
      [1, -89, 1, -96],
      [6, -88, 10, -94],
    ]) {
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    }
    ctx.restore();
  } else if (pose === "sit_sort") {
    const pick = Math.cos(time * 7) * 2.8;
    // Near hand ALSO reaching cleanly FORWARD sorting items ahead of knees!
    drawBentArm(ctx, -12, -91, 6, -72, 26, -59 + pick, BA_AO_BA_BA, true);
  } else if (pose === "cheer" || pose === "panic" || pose === "sit_panic") {
    const wave = Math.sin(time * (pose === "cheer" ? 7.5 : 14)) * 4;
    drawBentArm(ctx, -16, -93, -31, -100, -36, -123 + wave, BA_AO_BA_BA, true);
    drawBentArm(ctx, 16, -93, 31, -100, 36, -123 - wave, BA_AO_BA_BA, true);
  } else if (pose === "sad") {
    drawBentArm(ctx, -16, -93, -30, -110, -19, -128, BA_AO_BA_BA, true);
    drawBentArm(ctx, 16, -93, 30, -110, 19, -128, BA_AO_BA_BA, true);
  } else if (pose === "slump") {
    // Distinct dejected slumped-shoulder posture (arms drooping low & inward — never repeats head-clutch!)
    const sigh = Math.sin(time * 3.0 + 0.6) * 1.5;
    drawBentArm(ctx, -16, -91 + sigh, -22, -72 + sigh, -12, -55 + sigh, BA_AO_BA_BA, true);
    drawBentArm(ctx, 16, -91 + sigh, 22, -72 + sigh, 12, -55 + sigh, BA_AO_BA_BA, true);
  } else if (pose === "point_left") {
    drawSwingArm(ctx, -17, -93, 1.45 + Math.sin(time * 4.5) * 0.05, BA_AO_BA_BA, true);
    drawSwingArm(ctx, 17, -93, -0.18 - idleSway * 0.6, BA_AO_BA_BA, true);
  } else if (pose === "point_right") {
    drawSwingArm(ctx, -17, -93, 0.18 + idleSway * 0.6, BA_AO_BA_BA, true);
    drawSwingArm(ctx, 17, -93, -1.45 - Math.sin(time * 4.5) * 0.05, BA_AO_BA_BA, true);
  } else if (pose === "hold_tool") {
    // Forward gripping hand locked to `getBaHandPos(ba)` (`+34*facing, -80`) for attaching any episode prop!
    drawBentArm(ctx, -16, -93, -22, -74, -14, -60, BA_AO_BA_BA, true);
    drawBentArm(ctx, 16, -93, 24, -84, 34, -80, BA_AO_BA_BA, true);
  } else if (pose === "toss") {
    // Rhythmic forward tossing arm motion synced to veggies/greens flying into trough!
    const sw = Math.sin(time * 7.2);
    drawBentArm(ctx, -16, -93, -24, -76, -14, -62, BA_AO_BA_BA, true);
    drawBentArm(ctx, 16, -93, 24 + sw * 10, -88 - sw * 12, 34 + sw * 16, -102 - sw * 20, BA_AO_BA_BA, true);
  } else if (pose === "hold_nose") {
    // Disgusted nose-pinch with one hand & waving stink away with the other!
    const wave = Math.sin(time * 12) * 9;
    drawBentArm(ctx, -16, -93, -32, -104, -34 + wave, -121, BA_AO_BA_BA, true);
    drawBentArm(ctx, 16, -93, 24, -108, 6, -122, BA_AO_BA_BA, true);
  } else if (pose === "think") {
    // Curious hand-on-chin / head-scratching pondering pose ("?" gag!)
    const scr = Math.sin(time * 9) * 2.5;
    drawBentArm(ctx, -16, -93, -24, -72, -10, -68, BA_AO_BA_BA, true);
    drawBentArm(ctx, 16, -93, 34, -114, 18 + scr, -138, BA_AO_BA_BA, true);
  } else if (pose === "reach_help") {
    // Partner Reaction: leaning forward reaching out to help / holding warm cloth to wipe sweat!
    const bob = Math.sin(time * 5.4) * 2.4;
    drawBentArm(ctx, -14, -93, 6, -84, 26, -91 + bob, BA_AO_BA_BA, true);
    drawBentArm(ctx, 15, -93, 28, -86, 42, -88 - bob, BA_AO_BA_BA, true);
    // Soft folded cream handkerchief/towel held in Bà's outstretched front hand!
    ctx.save();
    ctx.fillStyle = "#FFF8E1";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(38, -94 - bob, 14, 12, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (pose === "cover_laugh") {
    // Partner Reaction: 1 hand covering mouth laughing warmly, 1 hand hugging belly!
    const sh = Math.sin(time * 16) * 2.0;
    drawBentArm(ctx, -16, -93, -22, -74, -4, -70 + sh, BA_AO_BA_BA, true);
    drawBentArm(ctx, 16, -93, 28, -100, 10, -115 + sh, BA_AO_BA_BA, true);
  } else if (pose === "facepalm") {
    // Partner Reaction: 1 hand slapped on forehead shaking head!
    const sh = Math.sin(time * 6.5) * 2.5;
    drawBentArm(ctx, -16, -93, -26, -74, -15, -60, BA_AO_BA_BA, true);
    drawBentArm(ctx, 16, -93, 32, -108, 12 + sh, -132, BA_AO_BA_BA, true);
  } else if (pose === "hands_on_hips") {
    // Partner Reaction: 2 hands planted firmly on hips advising/scolding!
    drawBentArm(ctx, -16, -93, -31, -76, -17, -60, BA_AO_BA_BA, true);
    drawBentArm(ctx, 16, -93, 31, -76, 17, -60, BA_AO_BA_BA, true);
  } else if (pose === "wave_warn") {
    // Partner Reaction: frantic warning wave trying to stop partner!
    const wv = Math.sin(time * 14) * 9;
    drawBentArm(ctx, -16, -93, -26, -98, -28 - wv * 0.5, -118, BA_AO_BA_BA, true);
    drawBentArm(ctx, 16, -93, 30, -98, 38 + wv, -114, BA_AO_BA_BA, true);
  } else if (pose === "sort") {
    const pick = Math.sin(time * 7) * 2.5;
    drawBentArm(ctx, -14, -92, -6, -73, 10, -64 + pick, BA_AO_BA_BA, true);
    drawBentArm(ctx, 15, -92, 22, -74, 24, -62 - pick, BA_AO_BA_BA, true);
  } else {
    drawSwingArm(ctx, -17, -93, 0.16 + idleSway, BA_AO_BA_BA, true);
    drawSwingArm(ctx, 17, -93, -0.16 - idleSway, BA_AO_BA_BA, true);
  }

  // 3. Connected Neck
  drawNeck(ctx, -116, -102);

  // 4. Head + Soft Natural Silver Hair & Cozy Bun (thin dark brown hair tie, ZERO accessories)
  ctx.translate(0, -127 + breath * 0.45);
  ctx.rotate(effHeadTilt);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;

  // Plump soft silver hair bun nestled behind crown
  ctx.fillStyle = "#E0DBD2";
  ctx.beginPath();
  ctx.ellipse(-1, -24.5, 11.0, 8.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Slim muted brown hair tie band around bun base
  ctx.strokeStyle = "#6E4B3A";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-8.5, -19);
  ctx.quadraticCurveTo(-1, -17.5, 6.5, -19);
  ctx.stroke();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;

  // Ears
  ctx.fillStyle = SKIN;
  for (const ex of [-19.5, 19.5]) {
    ctx.beginPath();
    ctx.arc(ex, 2.5, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Head circle (slightly petite ~95% radius 20) + soft cel crescent
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = CEL_SHADOW;
  ctx.lineWidth = 8.0;
  ctx.beginPath();
  ctx.arc(0, 0, 18, Math.PI * 0.35, Math.PI * 1.15);
  ctx.stroke();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.stroke();

  // Natural full grandma hair with soft center-parted curtain bangs framing temples
  const traceBaHair = () => {
    ctx.beginPath();
    ctx.moveTo(-20, 2.5);
    ctx.bezierCurveTo(-24.5, -8, -19.5, -23.5, 0, -23.5);
    ctx.bezierCurveTo(19.5, -23.5, 24.5, -8, 20, 2.5);
    ctx.quadraticCurveTo(17.5, -7, 13.8, -11.5);
    ctx.quadraticCurveTo(7.5, -14, 1.5, -16.8);
    ctx.quadraticCurveTo(-7, -14, -13.8, -11.5);
    ctx.quadraticCurveTo(-17.5, -7, -20, 2.5);
    ctx.closePath();
  };
  ctx.fillStyle = "#EAE6DF";
  traceBaHair();
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = CEL_SHADOW;
  ctx.fillRect(-25, -25, 10, 29);
  ctx.strokeStyle = "#CFC9BE";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-1, -22.5);
  ctx.quadraticCurveTo(-11, -19, -18.5, -7);
  ctx.moveTo(2.5, -22.5);
  ctx.quadraticCurveTo(12, -19, 18.5, -7);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  traceBaHair();
  ctx.stroke();

  drawFaceExpression(ctx, expression, blink, isSpeaking, time, 2.2, lookAt, facing);

  ctx.restore();
  ctx.restore();
}
