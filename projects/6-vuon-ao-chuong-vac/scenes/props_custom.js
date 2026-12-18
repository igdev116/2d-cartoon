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
  easeOutCubic,
  mulberry32,
} from "../../../src/engine/math.js";

// ============================================================================
// UNIFIED NORTHERN VIETNAMESE VAC HOMESTEAD COORDINATES (`GROUND_Y = 740`)
// ============================================================================
export const GARDEN = { x0: 210, x1: 880, pitX: 845 };
export const KITCHEN = { x: 1050, w: 138 };
export const BIOGAS = { x: 1235, y: 902, rx: 104, ry: 60 };
export const PIGSTY = { x: 1445, w: 216, manureX: 1615 };
export const POND = { cx: 1975, x0: 1750, x1: 2200, w: 450, bedY: 948 };
export const HOUSE = { x: 2470, w: 210 };

const SOIL_PEBBLES = (() => {
  const rng = mulberry32(60601);
  const arr = [];
  for (let i = 0; i < 130; i++) {
    arr.push({
      x: -350 + rng() * 3550,
      y: GROUND_Y + 42 + rng() * 980,
      rx: 5 + rng() * 9,
      ry: 3.5 + rng() * 6,
      light: rng() > 0.45,
    });
  }
  return arr;
})();

const POND_STONES = (() => {
  const rng = mulberry32(60619);
  const arr = [];
  for (let i = 0; i < 16; i++) {
    const u = i / 15;
    arr.push({
      x: lerp(POND.x0 - 8, POND.x1 + 8, u) + (rng() - 0.5) * 8,
      y: GROUND_Y - 2 + (rng() - 0.5) * 5,
      rx: 13 + rng() * 6,
      ry: 7 + rng() * 3.5,
      col: rng() > 0.5 ? "#9AA2A8" : "#7F8991",
    });
  }
  return arr;
})();

const NIGHT_STARS = (() => {
  const rng = mulberry32(60888);
  const arr = [];
  for (let i = 0; i < 40; i++) {
    arr.push({
      x: 24 + rng() * (CANVAS_W - 48),
      y: 26 + rng() * 440,
      r: 1.6 + rng() * 2.2,
      phase: rng() * 6.28,
    });
  }
  return arr;
})();

const ALGAE_DOTS = (() => {
  const rng = mulberry32(60412);
  const arr = [];
  for (let i = 0; i < 54; i++) {
    arr.push({
      u: 0.08 + rng() * 0.84,
      v: 0.08 + rng() * 0.78,
      r: 4 + rng() * 5.5,
      phase: rng() * 6.28,
      bright: rng() > 0.4,
    });
  }
  return arr;
})();

const FISH_SWIM_SEEDS = (() => {
  const rng = mulberry32(60777);
  const ySlots = [0.24, 0.68, 0.42, 0.82, 0.54];
  const arr = [];
  for (let i = 0; i < 5; i++) {
    arr.push({
      yFrac: ySlots[i] + (rng() - 0.5) * 0.08,
      ampX: 92 + rng() * 56,
      freqX: 0.52 + rng() * 0.36,
      phaseX: rng() * 6.28,
      phaseY: rng() * 6.28,
      ampY: 7 + rng() * 9,
      scale: i === 0 ? 1.14 : 0.88 + rng() * 0.18,
    });
  }
  return arr;
})();

// ============================================================================
// FISH SPECIES: SILVER CARP (`cá mè`) & GRASS CARP (`cá trắm`)
// ============================================================================
export function drawSilverCarp(ctx, x, y, scale = 1, dir = 1, time = 0, opts = {}) {
  const { verticalGasp = false, openMouth = false, phase = 0 } = opts;
  ctx.save();
  ctx.translate(x, y + Math.sin(time * (verticalGasp ? 7.2 : 3.8) + phase) * 2.5);
  if (verticalGasp) {
    // Nose-up vertical gasping right at pond surface!
    ctx.rotate(-Math.PI * 0.48 + Math.sin(time * 9 + phase) * 0.1);
    ctx.scale(scale, scale);
  } else {
    ctx.scale(dir * scale, scale);
  }
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.1;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const tailWag = Math.sin(time * (verticalGasp ? 16 : 9) + phase) * 3.5;

  // Tail fin
  ctx.fillStyle = "#8BA8B8";
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.lineTo(-30, -10 + tailWag * 0.5);
  ctx.lineTo(-26, 0);
  ctx.lineTo(-30, 10 + tailWag * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dorsal fin
  ctx.fillStyle = "#8BA8B8";
  ctx.beginPath();
  ctx.moveTo(-6, -11);
  ctx.quadraticCurveTo(2, -19, 10, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sleek silver-blue body
  ctx.fillStyle = "#C7DDE8";
  ctx.beginPath();
  ctx.ellipse(0, 0, 21, 12.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = "#90B4C7";
  ctx.fillRect(-24, -14, 48, 10);
  ctx.restore();
  ctx.stroke();

  // Gill arc & subtle scale crescents
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(8, 0, 6.5, Math.PI * 0.65, Math.PI * 1.35);
  ctx.stroke();

  // Wide filter-feeding or gasping mouth
  if (openMouth || verticalGasp) {
    ctx.fillStyle = "#E06D6D";
    ctx.beginPath();
    ctx.ellipse(20, 1, 3.6, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Eye (panicked wide white ring when gasping!)
  if (verticalGasp) {
    ctx.fillStyle = CREAM_WHITE;
    ctx.beginPath();
    ctx.arc(13, -3, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(13.8, -3, 1.6, 0, Math.PI * 2);
    ctx.fill();
    // Oxygen gasp bubbles popping off nose!
    for (let b = 0; b < 2; b++) {
      const bp = (time * 1.8 + phase + b * 0.5) % 1;
      ctx.fillStyle = "rgba(235, 252, 255, 0.92)";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(25 + bp * 16, -2 + (b - 0.5) * 8, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(13, -3, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = CREAM_WHITE;
    ctx.beginPath();
    ctx.arc(13.7, -3.7, 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawGrassCarp(ctx, x, y, scale = 1.28, dir = -1, time = 0, opts = {}) {
  const { eating = false, phase = 0 } = opts;
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 4.2 + phase) * 3.0);
  ctx.scale(dir * scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const tailWag = Math.sin(time * 10 + phase) * 4;
  ctx.fillStyle = "#8C9E54";
  ctx.beginPath();
  ctx.moveTo(-21, 0);
  ctx.lineTo(-34, -12 + tailWag * 0.4);
  ctx.lineTo(-29, 0);
  ctx.lineTo(-34, 12 + tailWag * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Plump olive-gold grass carp body
  ctx.fillStyle = "#B8C774";
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 13.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = "#7D9146";
  ctx.fillRect(-26, -16, 52, 11);
  ctx.restore();
  ctx.stroke();

  // Animated chewing mouth
  const chew = eating ? Math.abs(Math.sin(time * 14)) * 4.5 : 1.0;
  ctx.fillStyle = "#D46E64";
  ctx.beginPath();
  ctx.ellipse(23, 1, 3.2, 2.0 + chew, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(15, -3.5, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = CREAM_WHITE;
  ctx.beginPath();
  ctx.arc(15.8, -4.2, 0.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ============================================================================
// CUTE PLUMP PINK NORTHERN PIG (`lợn`) — happy eating OR sick fever (`dính dịch`)!
// ============================================================================
export function drawCutePig(ctx, x, y, scale = 1, time = 0, opts = {}) {
  const { eating = false, sick = false, phase = 0 } = opts;
  const bob = sick ? Math.sin(time * 12 + phase) * 1.5 : Math.sin(time * (eating ? 10 : 3.2) + phase) * 2.2;
  const blink = !sick && ((time + phase) % 3.8) > 3.65;

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Plump pink pig body + head (shifts visibly pale sickly greenish when feverish!)
  const bodyCol = sick ? "#D2D6C1" : "#FFA8B8";
  const earCol = sick ? "#B3BA9E" : "#F28A9E";

  // Floppy triangular ears (droop visibly downward when sick!)
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 18, sick ? -10 : -16);
    ctx.rotate(side * (sick ? 1.15 : 0.28 + Math.sin(time * 4 + phase) * 0.08));
    ctx.fillStyle = earCol;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(side * 12, -16, side * 14, 2);
    ctx.quadraticCurveTo(side * 6, 8, 0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Round head/shoulders
  ctx.fillStyle = bodyCol;
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = sick ? "rgba(110, 138, 86, 0.28)" : CEL_SHADOW;
  ctx.fillRect(-28, -24, sick ? 56 : 10, sick ? 20 : 50);
  ctx.restore();
  ctx.stroke();

  // Snout
  ctx.fillStyle = sick ? "#C8B8B2" : "#FF8FA6";
  ctx.beginPath();
  ctx.ellipse(0, 5, 11.5, 8.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.ellipse(-4, 5, 1.8, 2.8, 0, 0, Math.PI * 2);
  ctx.ellipse(4, 5, 1.8, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes (X-dizzy + sad downturned mouth + red fever badge when sick!)
  if (sick) {
    ctx.lineWidth = 2.6;
    for (const ex of [-10, 10]) {
      ctx.beginPath();
      ctx.moveTo(ex - 4, -9.5);
      ctx.lineTo(ex + 4, -1.5);
      ctx.moveTo(ex + 4, -9.5);
      ctx.lineTo(ex - 4, -1.5);
      ctx.stroke();
    }
    // Sad trembling frown beneath snout
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 19, 5.5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    // Red fever thermometer & pulsing red "!" alert above head!
    ctx.save();
    ctx.translate(15, 10);
    ctx.rotate(0.42);
    ctx.fillStyle = CREAM_WHITE;
    ctx.fillRect(0, -3.5, 22, 7);
    ctx.strokeRect(0, -3.5, 22, 7);
    ctx.fillStyle = "#E63946";
    ctx.fillRect(2, -1.8, 16, 3.6);
    ctx.restore();

    ctx.fillStyle = "#FF3B30";
    ctx.beginPath();
    ctx.arc(0, -28, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = CREAM_WHITE;
    ctx.font = "900 13px 'Nunito', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("!", 0, -28);
  } else if (eating || blink) {
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(-10, -5, 4.2, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(10, -5, 4.2, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else {
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-10, -6, 3.0, 0, Math.PI * 2);
    ctx.arc(10, -6, 3.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = CREAM_WHITE;
    ctx.beginPath();
    ctx.arc(-9.2, -6.8, 1.0, 0, Math.PI * 2);
    ctx.arc(10.8, -6.8, 1.0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// ============================================================================
// BACKGROUND BAMBOO FENCE + GARDEN CROPS (BANANA, CORNFIELD, LETTUCE, GRASS)
// ============================================================================
export function drawBambooFence(ctx, x0, x1, groundY) {
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.fillStyle = "#CFA05A";
  // Two horizontal rails
  for (const ry of [groundY - 46, groundY - 22]) {
    ctx.fillRect(x0, ry, x1 - x0, 6);
    ctx.strokeRect(x0, ry, x1 - x0, 6);
  }
  // Vertical bamboo posts
  for (let x = x0; x <= x1; x += 62) {
    ctx.fillStyle = "#D9AC66";
    ctx.beginPath();
    ctx.roundRect(x - 4, groundY - 58, 8, 58, 3);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function drawGardenZone(ctx, time, opts = {}) {
  const { cornGrowth = 0.65, mudFertilized = 0, lettuceGlow = 0 } = opts;
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // 1. Lush Banana Tree Clump (`bụi chuối`, x = 315)
  const sway = Math.sin(time * 2.0) * 3.5;
  ctx.save();
  ctx.translate(315, GROUND_Y);
  if (mudFertilized > 0.05) {
    // Rich dark fertile mud ring mounded around roots (`BÙN BÉO ĐẮP GỐC!`)
    ctx.fillStyle = "#3B2B22";
    ctx.beginPath();
    ctx.ellipse(0, 2, 54 * clamp(mudFertilized, 0, 1), 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = "#6BB34A";
  ctx.beginPath();
  ctx.roundRect(-12, -138, 24, 138, 8);
  ctx.fill();
  ctx.stroke();
  // Broad banana fronds
  const fronds = [
    [-0.95, 92, "#499B4E"],
    [-0.42, 102, "#62BD5B"],
    [0.38, 100, "#62BD5B"],
    [0.92, 88, "#499B4E"],
  ];
  for (const [ang, len, col] of fronds) {
    ctx.save();
    ctx.translate(0, -130);
    ctx.rotate(ang + sway * 0.015);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.5, -24, len, -4);
    ctx.quadraticCurveTo(len * 0.5, 18, 0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // 2. Sweet Potato Vines (`dây khoai`, x = 415)
  ctx.save();
  ctx.translate(415, GROUND_Y);
  for (let i = 0; i < 5; i++) {
    const vx = (i - 2) * 18;
    ctx.fillStyle = i % 2 === 0 ? "#4CA852" : "#70C962";
    ctx.beginPath();
    ctx.ellipse(vx, -10 - (i % 2) * 8, 16, 11, (i - 2) * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // 3. Cornfield (`ruộng ngô`, x = 485..715 — grows tall with golden ears when watered!)
  const g = clamp(cornGrowth, 0.45, 1.15);
  const stalks = [492, 546, 600, 654, 708];
  for (let i = 0; i < stalks.length; i++) {
    const sx = stalks[i];
    const h = (112 + (i % 2) * 16) * g;
    const sw = Math.sin(time * 2.4 + i) * 3.2;
    ctx.save();
    ctx.translate(sx, GROUND_Y);
    if (mudFertilized > 0.05) {
      ctx.fillStyle = "#3B2B22";
      ctx.beginPath();
      ctx.ellipse(0, 2, 22 * clamp(mudFertilized, 0, 1), 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Stalk
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 9.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(sw * 0.5, -h * 0.5, sw, -h);
    ctx.stroke();
    ctx.strokeStyle = "#6DC454";
    ctx.lineWidth = 5.0;
    ctx.stroke();

    // Long drooping corn leaves
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    for (const side of [-1, 1]) {
      ctx.fillStyle = "#52AD4E";
      ctx.beginPath();
      ctx.moveTo(sw * 0.5, -h * 0.45);
      ctx.quadraticCurveTo(side * 24, -h * 0.62, side * 34, -h * 0.36);
      ctx.quadraticCurveTo(side * 16, -h * 0.42, sw * 0.5, -h * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Golden corn cobs appearing once cornGrowth > 0.72!
    if (g > 0.7) {
      const cobP = easeOutBack(clamp((g - 0.7) / 0.3, 0, 1), 1.4);
      ctx.save();
      ctx.translate(10 + sw * 0.6, -h * 0.62);
      ctx.rotate(0.45);
      ctx.scale(cobP, cobP);
      ctx.fillStyle = "#FFD13B";
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // 4. Crisp Fresh Lettuce Bed (`luống rau ăn sống`, x = 575..645 — highlighted on warn_raw!)
  for (const lx of [572, 610, 648]) {
    ctx.save();
    ctx.translate(lx, GROUND_Y - 2);
    if (lettuceGlow > 0.05) {
      ctx.fillStyle = `rgba(255, 82, 82, ${(0.34 * lettuceGlow).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(0, -10, 26, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#7CE364";
    ctx.beginPath();
    ctx.arc(-8, -8, 10, 0, Math.PI * 2);
    ctx.arc(8, -8, 10, 0, Math.PI * 2);
    ctx.arc(0, -14, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 5. Lush Grass Tuft (`bụi cỏ voi`, x = 768)
  ctx.save();
  ctx.translate(768, GROUND_Y);
  for (let b = -3; b <= 3; b++) {
    ctx.fillStyle = b % 2 === 0 ? "#5BB84E" : "#78D162";
    ctx.beginPath();
    ctx.moveTo(b * 6 - 3, 0);
    ctx.quadraticCurveTo(b * 9 + Math.sin(time * 3 + b) * 3, -38, b * 12, -52 + Math.abs(b) * 4);
    ctx.quadraticCurveTo(b * 7 + 4, -26, b * 6 + 3, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

// ============================================================================
// NORTHERN THATCHED KITCHEN HUT (`BẾP NẤU CƠM`) + CLAY STOVE & BLUE BIOGAS FLAME
// ============================================================================
export function drawKitchenHut(ctx, time, flameOn = 0) {
  const { x, w } = KITCHEN;
  ctx.save();
  ctx.translate(x, GROUND_Y);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  drawContactShadow(ctx, 0, 2, 74, 8, 0.2);

  // Back shaded interior wall
  ctx.fillStyle = "#B88C5A";
  ctx.fillRect(-w / 2 + 10, -106, w - 20, 106);
  ctx.strokeRect(-w / 2 + 10, -106, w - 20, 106);

  // Wooden corner posts
  ctx.fillStyle = "#8C5A2E";
  for (const px of [-w / 2 + 6, w / 2 - 14]) {
    ctx.fillRect(px, -108, 8, 108);
    ctx.strokeRect(px, -108, 8, 108);
  }

  // Clay cooking stove pedestal
  ctx.fillStyle = "#9E6C47";
  ctx.beginPath();
  ctx.roundRect(-34, -36, 68, 36, 4);
  ctx.fill();
  ctx.stroke();

  // Animated bright electric-blue BIOGAS FLAME right under the pot!
  if (flameOn > 0.05) {
    const fl = clamp(flameOn, 0, 1);
    const flicker = Math.sin(time * 28) * 3.5;
    ctx.save();
    ctx.globalAlpha = fl;
    // Glow halo
    const rg = ctx.createRadialGradient(0, -44, 4, 0, -44, 34);
    rg.addColorStop(0, "rgba(72, 212, 255, 0.85)");
    rg.addColorStop(1, "rgba(72, 212, 255, 0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, -44, 34, 0, Math.PI * 2);
    ctx.fill();
    // Vivid flame tongues
    ctx.fillStyle = "#2CC2FF";
    ctx.beginPath();
    ctx.moveTo(-22, -36);
    ctx.quadraticCurveTo(-14, -56 - flicker, -6, -42);
    ctx.quadraticCurveTo(0, -64 + flicker, 6, -42);
    ctx.quadraticCurveTo(14, -56 - flicker, 22, -36);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#D4F7FF";
    ctx.beginPath();
    ctx.ellipse(0, -41, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Iron rice pot (`nồi cơm`) + lid + rising steam puffs!
  ctx.fillStyle = "#4A525A";
  ctx.beginPath();
  ctx.roundRect(-24, -74, 48, 32, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#707A85";
  ctx.beginPath();
  ctx.ellipse(0, -74, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -82, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (flameOn > 0.35) {
    ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
    ctx.lineWidth = 3.2;
    for (let s = -1; s <= 1; s++) {
      const sp = (time * 0.9 + (s + 1) * 0.33) % 1;
      ctx.save();
      ctx.globalAlpha = (1 - sp) * 0.85;
      ctx.beginPath();
      ctx.moveTo(s * 12, -88 - sp * 32);
      ctx.quadraticCurveTo(s * 12 + Math.sin(time * 5 + s) * 8, -100 - sp * 32, s * 12, -112 - sp * 32);
      ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
  }

  // Golden thatched roof
  ctx.fillStyle = "#E8C15D";
  ctx.beginPath();
  ctx.moveTo(-w / 2 - 14, -102);
  ctx.lineTo(-w / 2 + 12, -152);
  ctx.lineTo(w / 2 - 12, -152);
  ctx.lineTo(w / 2 + 14, -102);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Thatch texture streaks
  ctx.strokeStyle = "#C49A3B";
  ctx.lineWidth = 2.0;
  for (let tx = -w / 2 + 6; tx <= w / 2 - 6; tx += 16) {
    ctx.beginPath();
    ctx.moveTo(tx, -148);
    ctx.lineTo(tx * 1.12, -106);
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// NORTHERN PIGSTY (`CHUỒNG LỢN`) + 2 CUTE PIGS + STEAMING MANURE PILE
// ============================================================================
export function drawPigsty(ctx, time, opts = {}) {
  const { manurePile = 0.75, stinkMix = 0, pigsEating = false, pigsSick = false } = opts;
  const { x, w, manureX } = PIGSTY;

  ctx.save();
  ctx.translate(x, GROUND_Y);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  drawContactShadow(ctx, 0, 2, 114, 9, 0.2);

  // Shaded barn back wall
  ctx.fillStyle = "#9C734C";
  ctx.fillRect(-w / 2 + 12, -112, w - 24, 112);
  ctx.strokeRect(-w / 2 + 12, -112, w - 24, 112);

  // Wooden posts
  ctx.fillStyle = "#7D4F2A";
  for (const px of [-w / 2 + 8, w / 2 - 16]) {
    ctx.fillRect(px, -114, 8, 114);
    ctx.strokeRect(px, -114, 8, 114);
  }

  // Layer 2 (Sandwich): 2 adorable plump pink pigs peeking right behind the brick wall!
  drawCutePig(ctx, -44, -52, 1.04, time, { eating: pigsEating, sick: pigsSick, phase: 0 });
  drawCutePig(ctx, 44, -52, 1.04, time, { eating: pigsEating, sick: pigsSick, phase: 1.9 });

  // Layer 3 (Front): Red-brick half-wall pen
  ctx.fillStyle = "#CC6B4B";
  ctx.fillRect(-w / 2 + 8, -42, w - 16, 42);
  ctx.strokeRect(-w / 2 + 8, -42, w - 16, 42);
  // Crisp brick mortar lines
  ctx.strokeStyle = "#8C422B";
  ctx.lineWidth = 1.8;
  for (const by of [-28, -14]) {
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 9, by);
    ctx.lineTo(w / 2 - 9, by);
    ctx.stroke();
  }
  for (let bx = -w / 2 + 28; bx < w / 2 - 14; bx += 28) {
    ctx.beginPath();
    ctx.moveTo(bx, -42);
    ctx.lineTo(bx, -28);
    ctx.moveTo(bx + 14, -28);
    ctx.lineTo(bx + 14, -14);
    ctx.moveTo(bx, -14);
    ctx.lineTo(bx, 0);
    ctx.stroke();
  }

  // Green feed trough loaded with leafy greens when pigsEating!
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.fillStyle = "#569E4B";
  ctx.beginPath();
  ctx.roundRect(-74, -28, 148, 22, 6);
  ctx.fill();
  ctx.stroke();
  if (pigsEating) {
    ctx.fillStyle = "#7AD65E";
    for (let k = -3; k <= 3; k++) {
      ctx.beginPath();
      ctx.arc(k * 18, -30, 8, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Golden thatched roof
  ctx.fillStyle = "#E8C15D";
  ctx.beginPath();
  ctx.moveTo(-w / 2 - 14, -108);
  ctx.lineTo(-w / 2 + 16, -158);
  ctx.lineTo(w / 2 - 16, -158);
  ctx.lineTo(w / 2 + 14, -108);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#C49A3B";
  ctx.lineWidth = 2.0;
  for (let tx = -w / 2 + 10; tx <= w / 2 - 10; tx += 18) {
    ctx.beginPath();
    ctx.moveTo(tx, -154);
    ctx.lineTo(tx * 1.09, -111);
    ctx.stroke();
  }
  ctx.restore();

  // Steaming Brown Manure Pile right beside Pigsty (`manureX = 1615`)
  if (manurePile > 0.04) {
    const mp = clamp(manurePile, 0, 1.35);
    ctx.save();
    ctx.translate(manureX, GROUND_Y);
    ctx.scale(mp, mp);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
    ctx.fillStyle = "#6B4423";
    ctx.beginPath();
    ctx.moveTo(-48, 2);
    ctx.quadraticCurveTo(-34, -44, 0, -48);
    ctx.quadraticCurveTo(34, -44, 48, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Thick olive-green wavy stink ribbons + tiny buzzing flies (`HÔI CẢ XÓM!`)!
    const waveAlpha = Math.max(0.42, stinkMix);
    if (stinkMix > 0.2) {
      // Soft olive stink haze cloud behind ribbons
      const sg = ctx.createRadialGradient(0, -82, 8, 0, -82, 74);
      sg.addColorStop(0, `rgba(136, 178, 52, ${(0.44 * stinkMix).toFixed(3)})`);
      sg.addColorStop(1, "rgba(136, 178, 52, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, -82, 74, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = stinkMix > 0.25 ? `rgba(116, 168, 42, ${(0.95 * waveAlpha).toFixed(3)})` : "rgba(134, 184, 72, 0.52)";
    ctx.lineWidth = stinkMix > 0.25 ? 5.6 : 2.6;
    const ribXs = stinkMix > 0.25 ? [-30, -10, 12, 32] : [-20, 0, 20];
    for (let r = 0; r < ribXs.length; r++) {
      const wx = ribXs[r];
      const sw = Math.sin(time * 6.2 + r * 1.4) * 11;
      ctx.beginPath();
      ctx.moveTo(wx, -48);
      ctx.bezierCurveTo(wx + sw, -74, wx - sw, -96, wx + sw * 0.6, -118 - stinkMix * 34);
      ctx.stroke();
    }
    // 5 tiny buzzing flies orbiting the stinky manure pile!
    if (stinkMix > 0.25) {
      ctx.fillStyle = OUTLINE;
      for (let f = 0; f < 5; f++) {
        const ang = time * (4.8 + f * 0.7) + f * 1.3;
        const fx = Math.cos(ang) * (28 + (f % 3) * 14);
        const fy = -68 - (f % 3) * 16 + Math.sin(ang * 2) * 9;
        ctx.beginPath();
        ctx.ellipse(fx, fy, 3.2, 2.0, ang, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}

// ============================================================================
// NORTHERN RED-TILED HOUSE ON RAISED EARTH FOUNDATION (`NỀN NHÀ CHO CAO`)
// ============================================================================
export function drawHouseOnRaisedFoundation(ctx, moundHeight = 1.0, houseReveal = 1.0) {
  const { x, w } = HOUSE;
  ctx.save();
  ctx.translate(x, GROUND_Y);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Compacted brown earth foundation mound (`moundHeight: 0 -> 1`, height 0 -> 44px!)
  const mh = 44 * easeOutQuart(clamp(moundHeight, 0, 1));
  if (mh > 2) {
    ctx.fillStyle = "#9C653D";
    ctx.beginPath();
    ctx.moveTo(-w * 0.68, 2);
    ctx.lineTo(-w * 0.56, -mh);
    ctx.lineTo(w * 0.56, -mh);
    ctx.lineTo(w * 0.68, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Fresh grass trim along plinth edge
    ctx.fillStyle = "#76C752";
    ctx.beginPath();
    ctx.roundRect(-w * 0.58, -mh - 6, w * 1.16, 10, 5);
    ctx.fill();
    ctx.stroke();
  }

  // Red-tiled Northern house popping cleanly onto the raised earth foundation!
  if (houseReveal > 0.02) {
    const hs = easeOutBack(clamp(houseReveal, 0, 1), 1.35);
    ctx.save();
    ctx.translate(0, -mh - 4);
    ctx.scale(hs, hs);
    ctx.fillStyle = "#FAF0D9";
    ctx.beginPath();
    ctx.roundRect(-84, -106, 168, 106, 4);
    ctx.fill();
    ctx.stroke();
    // Wooden doors & shutters
    ctx.fillStyle = "#9C6234";
    ctx.fillRect(-58, -72, 42, 72);
    ctx.strokeRect(-58, -72, 42, 72);
    ctx.fillRect(16, -72, 42, 44);
    ctx.strokeRect(16, -72, 42, 44);
    // Warm terracotta tiled roof
    ctx.fillStyle = "#DF5D38";
    ctx.beginPath();
    ctx.moveTo(-104, -102);
    ctx.lineTo(-76, -162);
    ctx.lineTo(76, -162);
    ctx.lineTo(104, -102);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = CEL_SHADOW;
    ctx.fillRect(-108, -122, 216, 22);
    ctx.restore();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// ============================================================================
// UNIFIED CUTAWAY TERRAIN: SOIL + BIOGAS DOME + SETTLING PIT + CUTAWAY POND!
// ============================================================================
export function drawVacCutawayTerrain(ctx, theme, time, opts = {}) {
  const {
    waterLevel = 1.0, // 0 = dry dug earth pit, 0.14 = drained mud pond, 1 = full pond
    algaeLevel = 0.0, // 0..1 bright green algae bloom density
    hypoxiaLevel = 0.0, // 0..1 night/rotting dark oxygen-starved pond
    rotLayer = 0.0, // 0..1 rotting brown manure layer on pond floor
    mudLayer = 0.0, // 0..1 rich glossy black fertile mud (`BÙN BÉO`)
    fishCount = 5,
    fishGasping = false,
    fishOpenMouth = false,
    showGrassCarp = false,
    showFloatingGrass = false,
    biogasActive = 0.0, // 0..1 underground biogas dome + pipes + bacteria + gas flow!
    effluentFlow = 0.0, // 0..1 dark nutrient water flowing into garden settling pit
  } = opts;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const deepBottom = CANVAS_H + 1150;

  // 1. CONTINUOUS EARTH CUTAWAY WITH WARM 3-TONE STRATA (ZERO HARD BLACK EDGES ON PEBBLES)
  const eGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 420);
  eGrad.addColorStop(0, theme.nightMix > 0.35 ? "#6E482E" : "#B07043");
  eGrad.addColorStop(0.6, theme.nightMix > 0.35 ? "#5D3B25" : "#9E6239");
  eGrad.addColorStop(1, theme.nightMix > 0.35 ? "#472C1B" : "#7D4A2B");
  ctx.fillStyle = eGrad;
  ctx.fillRect(-450, GROUND_Y, 3700, deepBottom);

  // Subtle organic earth pebbles (no black ink!)
  for (const pb of SOIL_PEBBLES) {
    ctx.fillStyle = pb.light ? "rgba(218, 174, 134, 0.36)" : "rgba(116, 70, 38, 0.34)";
    ctx.beginPath();
    ctx.ellipse(pb.x, pb.y, pb.rx, pb.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lush top grass strip (interrupted over the dug pond & settling pit!)
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  const strips = [
    [-450, GARDEN.pitX - 42],
    [GARDEN.pitX + 42, POND.x0 + 4],
    [POND.x1 - 4, 3250],
  ];
  for (const [gx0, gx1] of strips) {
    ctx.fillStyle = theme.grass;
    ctx.beginPath();
    ctx.roundRect(gx0, GROUND_Y - 10, gx1 - gx0, 18, 6);
    ctx.fill();
    ctx.stroke();
  }

  // 2. UNDERGROUND BIOGAS DOME & PIPING SYSTEM (`biogasActive > 0.02`)!
  if (biogasActive > 0.02) {
    const ba = clamp(biogasActive, 0, 1);
    ctx.save();
    ctx.globalAlpha = ba;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;

    // A. Gray Inlet Chute from Pigsty (`x=1540, y=GROUND_Y` -> Dome Right `x=1332, y=892`)
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(1545, GROUND_Y - 2);
    ctx.lineTo(1545, 830);
    ctx.lineTo(BIOGAS.x + BIOGAS.rx - 8, 892);
    ctx.stroke();
    ctx.strokeStyle = "#8C959C";
    ctx.lineWidth = 15;
    ctx.stroke();

    // B. Gray Effluent Outlet Pipe from Dome Left (`x=1132, y=926` -> Garden Settling Pit `x=845, y=772`)
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(BIOGAS.x - BIOGAS.rx + 8, 926);
    ctx.lineTo(GARDEN.pitX, 926);
    ctx.lineTo(GARDEN.pitX, GROUND_Y + 26);
    ctx.stroke();
    ctx.strokeStyle = effluentFlow > 0.2 ? "#6EA9BD" : "#8C959C";
    ctx.lineWidth = 13;
    ctx.stroke();

    // Flowing animated effluent droplets inside gray outlet pipe!
    if (effluentFlow > 0.1) {
      ctx.strokeStyle = "#9CE6FF";
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 12]);
      ctx.lineDashOffset = (time * 95) % 22;
      ctx.beginPath();
      ctx.moveTo(BIOGAS.x - BIOGAS.rx + 4, 926);
      ctx.lineTo(GARDEN.pitX, 926);
      ctx.lineTo(GARDEN.pitX, GROUND_Y + 32);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // C. Yellow Biogas Pipe from Dome Top (`x=1235, y=842` -> Kitchen Stove `x=1050, y=714`)!
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(BIOGAS.x, BIOGAS.y - BIOGAS.ry + 4);
    ctx.lineTo(BIOGAS.x, 804);
    ctx.lineTo(KITCHEN.x, 804);
    ctx.lineTo(KITCHEN.x, GROUND_Y - 28);
    ctx.stroke();
    ctx.strokeStyle = "#F5CB42";
    ctx.lineWidth = 11.5;
    ctx.stroke();

    // Flowing glowing methane gas pulses zipping up to the stove!
    ctx.strokeStyle = "#FFF7B8";
    ctx.lineWidth = 4.5;
    ctx.setLineDash([8, 12]);
    ctx.lineDashOffset = (time * 125) % 20;
    ctx.beginPath();
    ctx.moveTo(BIOGAS.x, BIOGAS.y - BIOGAS.ry + 4);
    ctx.lineTo(BIOGAS.x, 804);
    ctx.lineTo(KITCHEN.x, 804);
    ctx.lineTo(KITCHEN.x, GROUND_Y - 28);
    ctx.stroke();
    ctx.setLineDash([]);

    // D. Brick-Lined Underground Domed Biogas Chamber (`BIOGAS`)
    ctx.save();
    ctx.translate(BIOGAS.x, BIOGAS.y);
    ctx.beginPath();
    ctx.ellipse(0, 0, BIOGAS.rx, BIOGAS.ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#593B22";
    ctx.fill();
    ctx.save();
    ctx.clip();
    // Upper golden methane gas zone
    ctx.fillStyle = "#DFB94C";
    ctx.fillRect(-BIOGAS.rx, -BIOGAS.ry, BIOGAS.rx * 2, BIOGAS.ry * 0.92);
    // Lower bubbling anaerobic slurry
    ctx.fillStyle = "#6B4524";
    ctx.fillRect(-BIOGAS.rx, -4, BIOGAS.rx * 2, BIOGAS.ry + 12);

    // Rising yellow gas bubbles inside dome
    ctx.fillStyle = "#FFF199";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    for (let b = 0; b < 6; b++) {
      const bp = (time * 0.8 + b * 0.17) % 1;
      const bx = (b - 2.5) * 28 + Math.sin(time * 5 + b) * 6;
      const by = lerp(6, -BIOGAS.ry + 10, bp);
      ctx.beginPath();
      ctx.arc(bx, by, 4.5 + (b % 2) * 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 7 Adorable colorful anaerobic bacteria chomping manure in the slurry!
    const bactCols = ["#75E08E", "#7AD3FF", "#D194FF", "#FFD15C", "#FF92A8", "#75E08E", "#7AD3FF"];
    for (let i = 0; i < bactCols.length; i++) {
      const bx = -70 + i * 23 + Math.sin(time * 4.5 + i * 1.4) * 7;
      const by = 18 + (i % 2) * 20 + Math.cos(time * 5.2 + i) * 5;
      ctx.fillStyle = bactCols[i];
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(bx, by, 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(bx - 3, by - 2, 1.5, 0, Math.PI * 2);
      ctx.arc(bx + 3, by - 2, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Thick terracotta brick dome ring border
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.ellipse(0, 0, BIOGAS.rx, BIOGAS.ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#C96A44";
    ctx.lineWidth = 7.5;
    ctx.setLineDash([14, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    ctx.restore();
  }

  // 3. GARDEN SETTLING BASIN (`hố nước sau hầm biogas`, x = 845)
  ctx.save();
  ctx.translate(GARDEN.pitX, GROUND_Y);
  ctx.fillStyle = "#5C3A21";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(-38, 0);
  ctx.quadraticCurveTo(-34, 54, 0, 56);
  ctx.quadraticCurveTo(34, 54, 38, 0);
  ctx.closePath();
  ctx.fill();
  if (effluentFlow > 0.05) {
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "#48A6C7";
    ctx.fillRect(-42, lerp(56, 12, clamp(effluentFlow, 0, 1)), 84, 56);
    ctx.restore();
  }
  ctx.stroke();
  ctx.restore();

  // 4. CUTAWAY FISH POND (`AO CÁ`, center x = 1975) — DRY EARTH PIT -> FULL AQUATIC ECOSYSTEM -> DRAINED MUD!
  const tracePondBasin = () => {
    ctx.beginPath();
    ctx.moveTo(POND.x0, GROUND_Y);
    ctx.quadraticCurveTo(POND.x0 + 28, POND.bedY, POND.cx, POND.bedY);
    ctx.quadraticCurveTo(POND.x1 - 28, POND.bedY, POND.x1, GROUND_Y);
    ctx.closePath();
  };

  // Shaded dry earth pit backdrop (visible when dug dry OR drained low!)
  const pitGrad = ctx.createLinearGradient(0, GROUND_Y, 0, POND.bedY);
  pitGrad.addColorStop(0, "#704526");
  pitGrad.addColorStop(1, "#4D2E18");
  ctx.fillStyle = pitGrad;
  tracePondBasin();
  ctx.fill();

  ctx.save();
  tracePondBasin();
  ctx.clip();

  // Water fill inside cutaway basin (`waterLevel: 0 -> 1`)
  const wl = clamp(waterLevel, 0, 1);
  const waterTopY = lerp(POND.bedY, GROUND_Y + 12, wl);
  if (wl > 0.01) {
    const wTop =
      hypoxiaLevel > 0.35
        ? "#2D5244"
        : algaeLevel > 0.35
          ? "#4DA891"
          : theme.nightMix > 0.35
            ? "#2A566E"
            : "#57B9DC";
    const wBot =
      hypoxiaLevel > 0.35
        ? "#1C362C"
        : algaeLevel > 0.35
          ? "#2D7869"
          : theme.nightMix > 0.35
            ? "#1B3B4D"
            : "#3489AE";
    const wGrad = ctx.createLinearGradient(0, waterTopY, 0, POND.bedY);
    wGrad.addColorStop(0, wTop);
    wGrad.addColorStop(1, wBot);
    ctx.fillStyle = wGrad;
    ctx.fillRect(POND.x0 - 10, waterTopY, POND.w + 20, POND.bedY - waterTopY + 20);

    // Shimmering gentle surface wave highlight
    ctx.strokeStyle = "rgba(225, 250, 255, 0.72)";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(POND.x0, waterTopY + 2);
    for (let x = POND.x0; x <= POND.x1; x += 28) {
      ctx.lineTo(x, waterTopY + 2 + Math.sin(x * 0.045 + time * 4) * 2.5);
    }
    ctx.stroke();

    // Floating emerald green algae blooms (`tảo`)
    if (algaeLevel > 0.04) {
      const cnt = Math.round(ALGAE_DOTS.length * clamp(algaeLevel, 0, 1));
      for (let i = 0; i < cnt; i++) {
        const d = ALGAE_DOTS[i];
        const ax = POND.x0 + 28 + d.u * (POND.w - 56) + Math.sin(time * 1.8 + d.phase) * 5;
        const ay = lerp(waterTopY + 14, POND.bedY - 22, d.v) + Math.cos(time * 2.1 + d.phase) * 4;
        ctx.fillStyle = d.bright ? "#6BD95D" : "#44A84E";
        ctx.strokeStyle = "rgba(44, 34, 30, 0.55)";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(ax, ay, d.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Day O2 bubbles rising vs Night O2 arrows pulled downward!
        if (hypoxiaLevel > 0.35 && i % 7 === 0) {
          const bp = (time * 0.7 + d.phase) % 1;
          ctx.fillStyle = "rgba(210, 245, 255, 0.55)";
          ctx.beginPath();
          ctx.arc(ax, ay + bp * 16, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Rotting brown manure layer at pond floor (`Phân thối rữa ngốn ô xy!`)
    if (rotLayer > 0.04) {
      const rh = 34 * clamp(rotLayer, 0, 1);
      ctx.fillStyle = "#59391F";
      ctx.fillRect(POND.x0, POND.bedY - rh, POND.w, rh + 6);
      // Foul rotting bubbles rising from floor
      ctx.fillStyle = "rgba(182, 212, 114, 0.72)";
      for (let b = 0; b < 6; b++) {
        const bp = (time * 0.85 + b * 0.17) % 1;
        ctx.beginPath();
        ctx.arc(POND.x0 + 85 + b * 56, POND.bedY - rh - bp * 75, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Rich Glossy Black Fertile Mud (`BÙN BÉO`) revealed when drained (`tát ao`)!
    if (mudLayer > 0.04) {
      const mh = 42 * clamp(mudLayer, 0, 1);
      ctx.fillStyle = "#2E2521";
      ctx.fillRect(POND.x0, POND.bedY - mh, POND.w, mh + 6);
      ctx.fillStyle = "rgba(185, 210, 215, 0.35)";
      ctx.beginPath();
      ctx.ellipse(POND.cx, POND.bedY - mh + 6, 130, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Floating green grass blades on pond surface for Grass Carp!
    if (showFloatingGrass && wl > 0.5) {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.0;
      for (let g = 0; g < 5; g++) {
        const gx = POND.cx + 24 + g * 24 + Math.sin(time * 3 + g) * 4;
        const gy = waterTopY + 12 + (g % 2) * 8;
        ctx.fillStyle = "#5AC44D";
        ctx.beginPath();
        ctx.ellipse(gx, gy, 18, 5, (g - 2) * 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Living Silver Carp (`cá mè`) — naturally dispersed schooling (mulberry32 seeds, NEVER a straight diagonal line!) OR vertical nose-up gasping!
    if (wl > 0.45 && fishCount > 0) {
      const gaspXs = [1845, 1910, 1975, 2040, 2105];
      for (let i = 0; i < fishCount; i++) {
        const sd = FISH_SWIM_SEEDS[i % FISH_SWIM_SEEDS.length];
        const fx = fishGasping
          ? gaspXs[i % gaspXs.length]
          : POND.cx + Math.sin(time * sd.freqX + sd.phaseX) * sd.ampX;
        const fy = fishGasping
          ? waterTopY + 26 + (i % 2) * 10
          : lerp(waterTopY + 46, POND.bedY - 28, sd.yFrac) + Math.sin(time * 1.9 + sd.phaseY) * sd.ampY;
        const fDir = fishGasping ? 1 : Math.cos(time * sd.freqX + sd.phaseX) >= 0 ? 1 : -1;
        drawSilverCarp(ctx, fx, fy, fishGasping ? 1.12 : sd.scale, fDir, time, {
          verticalGasp: fishGasping,
          openMouth: fishOpenMouth,
          phase: sd.phaseX,
        });
      }
    }

    // Larger Grass Carp (`cá trắm`) chomping floating green grass blades!
    if (showGrassCarp && wl > 0.5) {
      const cx = POND.cx - 28 + Math.sin(time * 2.2) * 28;
      const cy = waterTopY + 34 + Math.sin(time * 3.5) * 6;
      drawGrassCarp(ctx, cx, cy, 1.32, 1, time, { eating: showFloatingGrass });
    }
  }
  ctx.restore();

  // Crisp pond cutaway rim outline
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  tracePondBasin();
  ctx.stroke();

  // Smooth river pebbles lining top rim once pond holds water!
  if (waterLevel > 0.08) {
    const sa = clamp((waterLevel - 0.08) / 0.25, 0, 1);
    ctx.save();
    ctx.globalAlpha = sa;
    for (const st of POND_STONES) {
      ctx.fillStyle = st.col;
      ctx.beginPath();
      ctx.ellipse(st.x, st.y, st.rx, st.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// DYNAMIC ACTION PROPS (SHOVEL + CLODS, WHEELBARROW DUMP, PUMP HOSE, WATERING CAN)
// ============================================================================
export function drawDigShovelAndClods(ctx, ongX, ongY, targetX, targetY, time, mudDark = false, dir = 1, showClods = true) {
  const swing = Math.sin(time * 9.0);
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";

  // Wooden shovel held cleanly in Ông's hands (mirrors cleanly for left/right facing!)
  ctx.save();
  ctx.translate(ongX + dir * 24, ongY - 56 + swing * 10);
  ctx.scale(dir, 1);
  ctx.rotate(0.48 - swing * 0.42);
  ctx.fillStyle = "#C9964D";
  ctx.beginPath();
  ctx.roundRect(-24, -4, 68, 8, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#91A3AD";
  ctx.beginPath();
  ctx.roundRect(40, -11, 24, 22, [4, 10, 10, 4]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = mudDark ? "#2E2521" : "#875332";
  ctx.beginPath();
  ctx.arc(52, -10, 9, Math.PI, 0);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 3 LOW-ARC mud clods tossed strictly BELOW chest height (max apex 34px) directly onto mound / corn roots!
  if (showClods) {
    for (let i = 0; i < 3; i++) {
      const u = (time * 1.35 + i * 0.33) % 1;
      const cx = lerp(ongX + dir * 48, targetX + (i - 1) * 20, u);
      const cy = lerp(ongY - 40, targetY - 4, u) - Math.sin(u * Math.PI) * 34;
      ctx.fillStyle = mudDark ? "#2E2521" : "#875332";
      ctx.beginPath();
      ctx.ellipse(cx, cy, 10.5, 7, u * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawManureWheelbarrow(ctx, x, footY, dumpP, time) {
  const tilt = easeOutQuart(clamp(dumpP, 0, 1)) * 0.72;
  ctx.save();
  ctx.translate(x, footY);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  drawContactShadow(ctx, 18, 2, 42, 7, 0.22);

  // Tilting wheelbarrow tray pivoting around front wheel (`x = 46, y = -16`)
  ctx.save();
  ctx.translate(46, -16);
  ctx.rotate(tilt);

  // Handles & metal bucket
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-76, -24);
  ctx.lineTo(0, 0);
  ctx.stroke();
  ctx.strokeStyle = "#B87A3B";
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.fillStyle = "#7D8B96";
  ctx.beginPath();
  ctx.moveTo(-54, -44);
  ctx.lineTo(14, -44);
  ctx.lineTo(4, -8);
  ctx.lineTo(-42, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Giant overflowing brown manure load inside barrow!
  ctx.fillStyle = "#6B4423";
  ctx.beginPath();
  ctx.arc(-20, -42, 32, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Front wheel
  ctx.fillStyle = "#4A525A";
  ctx.beginPath();
  ctx.arc(46, -16, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#D4A359";
  ctx.beginPath();
  ctx.arc(46, -16, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Massive splashing avalanche of manure pouring straight into the pond!
  if (dumpP > 0.22) {
    const dp = clamp((dumpP - 0.22) / 0.78, 0, 1);
    for (let i = 0; i < 8; i++) {
      const u = (time * 2.2 + i * 0.13) % 1;
      const mx = 52 + u * 85 + (i % 3) * 14;
      const my = -42 + u * u * 88;
      ctx.fillStyle = "#6B4423";
      ctx.beginPath();
      ctx.ellipse(mx, my, 12, 8.5, u * 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Splash plumes off pond water
    ctx.fillStyle = "rgba(130, 210, 130, 0.85)";
    for (let s = 0; s < 4; s++) {
      ctx.beginPath();
      ctx.arc(92 + s * 22, 12 - Math.sin(dp * Math.PI + s) * 28, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawWaterPumpHose(ctx, time, pumpP) {
  if (pumpP <= 0.02) return;
  const p = clamp(pumpP, 0, 1);
  ctx.save();
  ctx.globalAlpha = p;
  ctx.strokeStyle = OUTLINE;
  ctx.lineCap = "round";

  // Blue hose curving cleanly over the right bank into the pond!
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(POND.x1 + 115, GROUND_Y - 2);
  ctx.quadraticCurveTo(POND.x1 + 42, GROUND_Y - 38, POND.x1 - 6, GROUND_Y - 14);
  ctx.stroke();
  ctx.strokeStyle = "#3E9CD9";
  ctx.lineWidth = 9.5;
  ctx.stroke();

  // Sparkling foaming clean water jet blasting straight into the pond!
  ctx.strokeStyle = "#8BE9FF";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(POND.x1 - 8, GROUND_Y - 12);
  ctx.quadraticCurveTo(POND.x1 - 54, GROUND_Y - 6, POND.x1 - 76, GROUND_Y + 26);
  ctx.stroke();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 5;
  ctx.setLineDash([10, 10]);
  ctx.lineDashOffset = -(time * 180) % 20;
  ctx.stroke();
  ctx.setLineDash([]);

  // Foaming aeration bubbles at splash point
  ctx.fillStyle = "rgba(235, 252, 255, 0.9)";
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(POND.x1 - 78 + (i - 2) * 11, GROUND_Y + 24 + Math.sin(time * 18 + i) * 5, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawWateringCanAndDrops(ctx, baX, baY, time) {
  ctx.save();
  ctx.translate(baX - 38, baY - 66);
  ctx.rotate(-0.35 + Math.sin(time * 5) * 0.08);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineJoin = "round";

  // Cute bright blue watering can
  ctx.fillStyle = "#48B5E6";
  ctx.beginPath();
  ctx.roundRect(-14, -14, 30, 26, 5);
  ctx.fill();
  ctx.stroke();
  // Spout pointing left over corn stalks
  ctx.beginPath();
  ctx.moveTo(-14, 4);
  ctx.lineTo(-34, -12);
  ctx.lineTo(-38, -6);
  ctx.lineTo(-14, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Spraying nutrient water droplets!
  ctx.fillStyle = "#8BE9FF";
  for (let d = 0; d < 6; d++) {
    const dp = (time * 1.9 + d * 0.16) % 1;
    ctx.beginPath();
    ctx.arc(-40 - dp * 55, -8 + dp * 68 + (d % 3) * 8, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawFlyingGrassToPond(ctx, ongX, ongY, time, active) {
  if (!active) return;
  // Launch directly from Ông's tossing hand (`ongX + 44, ongY - 102`) in sync with pose "toss" (`7.2 rad/s` = 1.146 cycles/s)!
  const freq = 7.2 / (Math.PI * 2);
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 2; i++) {
    const u = ((time * freq + i * 0.5) % 1 + 1) % 1;
    const gx = lerp(ongX + 44, POND.cx + 38 + i * 24, u);
    const gy = lerp(ongY - 102, GROUND_Y + 16, u) - Math.sin(u * Math.PI) * 68;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(u * 3.8);
    ctx.fillStyle = "#5CC94E";
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export function drawFallingCropsToTrough(ctx, baX, baY, time, active) {
  if (!active) return;
  // Launch directly from Bà's tossing hand (`baX + 44, baY - 100`) in sync with pose "toss"!
  const freq = 7.2 / (Math.PI * 2);
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  const cols = ["#7ED957", "#9CE06E", "#65BD4C"];
  for (let i = 0; i < 3; i++) {
    const u = ((time * freq + i * 0.33) % 1 + 1) % 1;
    const x = lerp(baX + 44, PIGSTY.x + (i - 1) * 24, u);
    const y = lerp(baY - 100, GROUND_Y - 26, u) - Math.sin(u * Math.PI) * 54;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(u * 4.2);
    ctx.fillStyle = cols[i % cols.length];
    ctx.beginPath();
    ctx.roundRect(-12, -7, 24, 14, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export function drawHarvestBasket(ctx, x, footY, scale = 1.0) {
  ctx.save();
  ctx.translate(x, footY);
  ctx.scale(scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  drawContactShadow(ctx, 0, 2, 28, 6, 0.22);
  // Overflowing fish sticking out of bamboo basket!
  drawSilverCarp(ctx, -10, -34, 0.72, 1, 0, { verticalGasp: true });
  drawSilverCarp(ctx, 10, -36, 0.76, -1, 0, { verticalGasp: true });
  ctx.fillStyle = "#D4A054";
  ctx.beginPath();
  ctx.moveTo(-26, -32);
  ctx.lineTo(26, -32);
  ctx.lineTo(20, 0);
  ctx.lineTo(-20, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// ============================================================================
// WEATHER & NIGHT OVERLAYS (STRICT SUN-SYNC PER ANTI_BUGS.MD)
// ============================================================================
export function drawRainCloudsOverlay(ctx, time, rainMix) {
  if (rainMix <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = clamp(rainMix, 0, 1);
  // Soft gray rain clouds across top sky (zero black outline!)
  for (const [cx, cy, s, col] of [
    [135, 88, 1.48, "#6E8091"],
    [370, 68, 1.65, "#607385"],
    [605, 86, 1.52, "#6B7E8F"],
  ]) {
    ctx.save();
    ctx.translate(cx + Math.sin(time * 0.8 + cx) * 12, cy - (1 - rainMix) * 44);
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
  // Falling rain streaks
  ctx.strokeStyle = `rgba(205, 240, 255, ${(0.72 * rainMix).toFixed(3)})`;
  ctx.lineWidth = 2.5;
  ctx.lineCap = "round";
  const rng = mulberry32(62001);
  for (let i = 0; i < 64; i++) {
    const bx = rng() * (CANVAS_W + 160);
    const by = rng() * CANVAS_H;
    const y = ((by + time * (740 + rng() * 200)) % (CANVAS_H + 60)) - 30;
    const x = bx - (y + 30) * 0.16;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5, y + 22);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawNightStarsMoonVAC(ctx, time, nightMix) {
  if (nightMix <= 0.12) return;
  const a = clamp((nightMix - 0.12) / 0.68, 0, 1);
  ctx.save();
  ctx.globalAlpha = a;
  for (const st of NIGHT_STARS) {
    const tw = 0.45 + 0.55 * Math.sin(time * 3.4 + st.phase);
    ctx.fillStyle = `rgba(255, 250, 224, ${(tw * a).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.fill();
  }
  const mx = 620;
  const my = 96;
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

// ============================================================================
// SCREEN-SPACE ANIMATED INFOGRAPHICS (ZERO STATIC POWERPOINT ARROWS!)
// ============================================================================
export function drawXFishSkyIcon(ctx, time, popP) {
  if (popP <= 0.02) return;
  const s = easeOutBack(clamp(popP, 0, 1), 1.45);
  ctx.save();
  ctx.translate(CANVAS_W / 2, 345);
  ctx.scale(s, s);
  ctx.globalAlpha = clamp(popP * 2.5, 0, 1);

  drawSilverCarp(ctx, 0, 0, 2.35, -1, time);

  // Bold crimson red X across fish!
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 17;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-54, -46);
  ctx.lineTo(54, 46);
  ctx.moveTo(54, -46);
  ctx.lineTo(-54, 46);
  ctx.stroke();
  ctx.strokeStyle = "#E8453C";
  ctx.lineWidth = 10.5;
  ctx.stroke();
  ctx.restore();
}

export function drawExpensiveFeedSkyIcon(ctx, time, popP) {
  if (popP <= 0.02) return;
  const s = easeOutBack(clamp(popP, 0, 1), 1.45);
  ctx.save();
  ctx.translate(CANVAS_W / 2 - 40, 360);
  ctx.scale(s, s);
  ctx.globalAlpha = clamp(popP * 2.5, 0, 1);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;

  // Feed sack (`CÁM CÁ`)
  ctx.fillStyle = "#EAD8B1";
  ctx.beginPath();
  ctx.roundRect(-52, -58, 104, 114, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#2C221E";
  ctx.font = "900 28px 'Nunito', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("CÁM", 0, -4);

  // Red $$$ cost tag & winged coins flying right away!
  ctx.fillStyle = "#E84C3D";
  ctx.beginPath();
  ctx.roundRect(14, -74, 88, 38, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FFF5A8";
  ctx.font = "900 22px 'Nunito', sans-serif";
  ctx.fillText("$$$!", 58, -54);

  for (let c = 0; c < 3; c++) {
    const u = (time * 1.1 + c * 0.33) % 1;
    const cx = 75 + u * 110;
    const cy = -24 - u * 64 + Math.sin(u * 10) * 10;
    ctx.save();
    ctx.globalAlpha *= 1 - u;
    ctx.fillStyle = "#FFD13B";
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Live 3-Phase Animated Content for `drawProcessMagnifier` (`food_chain`, 13.63..18.57s):
 * ZERO static PowerPoint arrows!
 * Phase 1 (0.00..0.34): Organic particles bloom into bright pulsing green algae (`tảo`)
 * Phase 2 (0.34..0.67): Cute swimming zooplankton (`sinh vật li ti`) dart in munching the algae
 * Phase 3 (0.67..1.00): Giant wide-mouthed Silver Carp (`cá mè`) glides across filtering them all!
 */
export function drawFoodChainLensContent(ctx, R, time, modeT) {
  const bg = ctx.createRadialGradient(0, -12, 16, 0, 0, R);
  bg.addColorStop(0, "#E4F9FC");
  bg.addColorStop(1, "#7CC6D9");
  ctx.fillStyle = bg;
  ctx.fillRect(-R, -R, R * 2, R * 2);

  // Soft pond mud floor inside lens
  ctx.fillStyle = "#8C5D39";
  ctx.fillRect(-R, R * 0.62, R * 2, R * 0.45);

  const carpSweep = clamp((modeT - 0.66) / 0.3, 0, 1);

  // PHASE 1: Organic specks -> Blooming pulsing emerald green algae (`tảo`)!
  const algaeP = easeOutBack(clamp((modeT - 0.06) / 0.26, 0, 1), 1.4);
  const algaeSpots = [
    [-92, 48, 14],
    [-46, 72, 16],
    [14, 58, 15],
    [76, 66, 14],
    [-68, 6, 13],
    [36, 12, 14],
  ];
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  for (let i = 0; i < algaeSpots.length; i++) {
    const [ax, ay, ar] = algaeSpots[i];
    const shrink = 1 - smoothstep(0.42, 0.85, modeT) * 0.45;
    // Brown manure speck underneath
    ctx.fillStyle = "#7D4E2A";
    ctx.beginPath();
    ctx.arc(ax, ay + 18, 7.5 * shrink, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Blooming bright green algae cluster
    if (algaeP > 0.02) {
      const pulse = 1 + Math.sin(time * 7 + i) * 0.08;
      ctx.fillStyle = i % 2 === 0 ? "#5BD95E" : "#3FB856";
      ctx.beginPath();
      ctx.arc(ax, ay, ar * algaeP * shrink * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // PHASE 2: Cute golden darting zooplankton (`sinh vật li ti`) nibbling the algae!
  const plankP = clamp((modeT - 0.34) / 0.25, 0, 1);
  if (plankP > 0.02) {
    const pe = easeOutCubic(plankP);
    const bugs = [
      { x0: -165, x1: -88, y0: -52, y1: -10, eatenAt: 0.92 },
      { x0: -155, x1: -24, y0: -12, y1: 18, eatenAt: 0.58 },
      { x0: -145, x1: 36, y0: -68, y1: -18, eatenAt: 0.34 },
      { x0: -165, x1: -62, y0: 24, y1: 38, eatenAt: 0.86 },
    ];
    for (let i = 0; i < bugs.length; i++) {
      const b = bugs[i];
      if (carpSweep > b.eatenAt) continue;
      const bx = lerp(b.x0, b.x1, pe) + Math.sin(time * 10 + i * 2) * 7;
      const by = lerp(b.y0, b.y1, pe) + Math.cos(time * 9 + i) * 6;
      ctx.save();
      ctx.translate(bx, by);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(8, -5);
      ctx.lineTo(18, -11);
      ctx.moveTo(8, 5);
      ctx.lineTo(18, 11);
      ctx.moveTo(-11, 0);
      ctx.lineTo(-20, Math.sin(time * 22 + i) * 5);
      ctx.stroke();
      ctx.fillStyle = "#FFD15C";
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(4.5, -2, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // PHASE 3: Giant wide-mouthed Silver Carp (`cá mè`) sweeping smoothly across filtering plankton!
  if (carpSweep > 0.01) {
    const cx = lerp(R + 65, -22, easeOutCubic(carpSweep));
    const cy = -4 + Math.sin(carpSweep * Math.PI * 2) * 10;
    drawSilverCarp(ctx, cx, cy, 3.05, -1, time, { openMouth: true });
    // Filter suction lines right in front of wide-open mouth!
    ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
    ctx.lineWidth = 3.2;
    for (const dy of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.moveTo(cx - 72, cy + dy);
      ctx.lineTo(cx - 98, cy + dy * 1.35);
      ctx.stroke();
    }
  }
}

/**
 * Animated Rotating 3-Node VAC Cycle Diagram (`VƯỜN ↔ CHUỒNG ↔ AO`)
 * Lights up sequentially (`activeNode: 0..2`) AND slams crimson JAM (`KHỰNG LẠI!`) when `jammed = true`!
 */
export function drawVacCycleHUD(ctx, time, opts = {}) {
  const { activeNode = 2, jammed = false, jamPop = 0, groupScale = 1, groupAlpha = 1 } = opts;
  if (groupScale <= 0.02 || groupAlpha <= 0.01) return;

  const cx = CANVAS_W / 2;
  const cy = 428;
  const orbitR = 138;
  const nodeR = 68;

  // 3 vertices: Top = VƯỜN (0), Bottom-Right = CHUỒNG (1), Bottom-Left = AO (2)
  const nodes = [
    { x: 0, y: -orbitR + 12, label: "VƯỜN", bg: "#D7F5CE", ring: "#45A852" },
    { x: orbitR * 0.94, y: orbitR * 0.56, label: "CHUỒNG", bg: "#FFE1E6", ring: "#E06D7C" },
    { x: -orbitR * 0.94, y: orbitR * 0.56, label: "AO", bg: "#D4F2FC", ring: "#3B9ED9" },
  ];

  ctx.save();
  ctx.globalAlpha *= clamp(groupAlpha, 0, 1);
  ctx.translate(cx, cy);
  ctx.scale(groupScale, groupScale);

  // Curved golden animated energy arrows linking VƯỜN -> CHUỒNG -> AO -> VƯỜN!
  const pairs = [
    [0, 1],
    [1, 2],
    [2, 0],
  ];
  for (let p = 0; p < pairs.length; p++) {
    const a = nodes[pairs[p][0]];
    const b = nodes[pairs[p][1]];
    const lit = p <= activeNode;
    const midX = (a.x + b.x) * 0.58;
    const midY = (a.y + b.y) * 0.58;
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 15;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(midX, midY, b.x, b.y);
    ctx.stroke();

    ctx.strokeStyle = jammed ? "#B0423A" : lit ? "#FFCA3A" : "#C7BFA8";
    ctx.lineWidth = 9.5;
    ctx.stroke();
    // Curved golden animated energy arrows + directional arrowheads linking VƯỜN -> CHUỒNG -> AO -> VƯỜN!
    if (!jammed && lit) {
      ctx.strokeStyle = "#FFF8CC";
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 14]);
      ctx.lineDashOffset = -(time * 110) % 24;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // Crisp directional triangle arrowhead midway along curve
    const mx = 0.25 * a.x + 0.5 * midX + 0.25 * b.x;
    const my = 0.25 * a.y + 0.5 * midY + 0.25 * b.y;
    const tang = Math.atan2(b.y - a.y, b.x - a.x);
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(tang);
    ctx.fillStyle = jammed ? "#D93829" : lit ? "#FFCA3A" : "#C7BFA8";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-9, -10);
    ctx.lineTo(-5, 0);
    ctx.lineTo(-9, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // Draw the 3 rich illustrated circular nodes!
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    const lit = i <= activeNode;
    const isJammedPig = jammed && i === 1;
    const pop = lit ? 1 + Math.sin(time * 6 + i) * 0.03 : 0.92;
    const jShake = isJammedPig ? Math.sin(time * 42) * 4.5 : 0;

    ctx.save();
    ctx.translate(n.x + jShake, n.y);
    ctx.scale(pop, pop);

    ctx.fillStyle = isJammedPig ? "#FFCCC7" : n.bg;
    ctx.strokeStyle = isJammedPig ? "#D92B2B" : OUTLINE;
    ctx.lineWidth = isJammedPig ? 6.5 : 4.2;
    ctx.beginPath();
    ctx.arc(0, 0, nodeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Node internal mini-illustration
    if (i === 0) {
      // VƯỜN: mini lush banana/corn icon
      ctx.fillStyle = "#52B84E";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(-18, -16, 22, 10, -0.45, 0, Math.PI * 2);
      ctx.ellipse(18, -16, 22, 10, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFD13B";
      ctx.beginPath();
      ctx.ellipse(0, -14, 9, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (i === 1) {
      // CHUỒNG: mini cute pink pig (switches to sick fever pig when jammed!)
      drawCutePig(ctx, 0, -14, 0.92, time, { sick: isJammedPig });
    } else {
      // AO: mini schooling silver carp
      drawSilverCarp(ctx, -6, -22, 0.92, 1, time);
      drawSilverCarp(ctx, 10, -2, 0.78, -1, time, { phase: 1.5 });
    }

    // Bold label pill at bottom of circle
    ctx.fillStyle = isJammedPig ? "#D92B2B" : n.ring;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-56, 22, 112, 32, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 20px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(n.label, 0, 39);

    // Bold Crimson X lock cleanly over the sick pig icon (leaves CHUỒNG label 100% readable!)
    if (isJammedPig && jamPop > 0.05) {
      const xs = easeOutBack(clamp(jamPop, 0, 1), 1.4);
      ctx.save();
      ctx.translate(0, -14);
      ctx.scale(xs, xs);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 13;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-30, -28);
      ctx.lineTo(30, 28);
      ctx.moveTo(30, -28);
      ctx.lineTo(-30, 28);
      ctx.stroke();
      ctx.strokeStyle = "#FF3B30";
      ctx.lineWidth = 7.5;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();
}
