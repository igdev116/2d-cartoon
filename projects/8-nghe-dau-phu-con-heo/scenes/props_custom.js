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
import { drawBentArm } from "../../../src/assets/characters.js";
import {
  drawTiledRoof,
  drawBrickSurface,
  drawWoodPlanks,
  drawOrganicGrassEdge,
  drawBackdropBananaAndFoliage,
  drawOrganicOdorWaves,
  drawMicrobe,
} from "../../../src/assets/textures.js";

// ============================================================================
// COMPRESSED NORTHERN TOFU WORKSHOP + PIGPENS + BIOGAS + DITCH COORDINATES
// (World Compression: Main loop x=670..1458 fits 100% cleanly inside 1 Wide shot!)
// ============================================================================
export const TOFU_HUT = { x: 815, w: 290, cauldronX: 724, grinderX: 818, pressX: 906, okaraX: 978 };
export const YARD = { potX: 1082 };
export const PIGPEN_1 = { x: 1330, w: 256 };
export const PIGPEN_2 = { x: 1614, w: 240 };
export const BIOGAS = { x: 1345, y: 852, rx: 94, ry: 50 };
export const DITCH = { cx: 1930, x0: 1800, x1: 2060, w: 260, bedY: 932 };

const SOIL_PEBBLES = (() => {
  const rng = mulberry32(80801);
  const arr = [];
  for (let i = 0; i < 130; i++) {
    arr.push({
      x: 100 + rng() * 2500,
      y: GROUND_Y + 42 + rng() * 980,
      rx: 5 + rng() * 9,
      ry: 3.5 + rng() * 6,
      light: rng() > 0.45,
    });
  }
  return arr;
})();

const DAWN_STARS = (() => {
  const rng = mulberry32(80303);
  const arr = [];
  for (let i = 0; i < 34; i++) {
    arr.push({
      x: 24 + rng() * (CANVAS_W - 48),
      y: 24 + rng() * 410,
      r: 1.6 + rng() * 2.1,
      phase: rng() * 6.28,
    });
  }
  return arr;
})();

// ============================================================================
// LUSH VILLAGE FOLIAGE & BAMBOO FENCE (ZERO BARE EMPTY FENCE!)
// ============================================================================
export function drawVillageBackdrop(ctx, time) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Tall, lush multi-layered tropical banana palms & village shrubs rising high behind fence!
  const groves = [
    { x: 540, s: 1.15, seed: 11 },
    { x: 665, s: 0.96, seed: 22 },
    { x: 1030, s: 1.08, seed: 33 },
    { x: 1155, s: 0.94, seed: 44 },
    { x: 1495, s: 1.12, seed: 55 },
    { x: 1755, s: 1.02, seed: 66 },
    { x: 2095, s: 1.14, seed: 77 },
  ];
  for (const g of groves) {
    drawBackdropBananaAndFoliage(ctx, g.x, GROUND_Y, g.s, g.seed, time);
  }

  // Warm Northern bamboo fence
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.fillStyle = "#CFA05A";
  for (const ry of [GROUND_Y - 46, GROUND_Y - 22]) {
    ctx.fillRect(360, ry, 1820, 6);
    ctx.strokeRect(360, ry, 1820, 6);
  }
  for (let x = 360; x <= 2180; x += 58) {
    ctx.fillStyle = "#D9AC66";
    ctx.beginPath();
    ctx.roundRect(x - 4, GROUND_Y - 58, 8, 58, 3);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// EXPRESSIVE PIG: `happy` | `poisoned` (upside-down green X-eyes!) | `inflate` (1.0->1.44x!) | `dying` (ghost fade!)
// ============================================================================
export function drawExpressivePig(ctx, x, y, scale = 1, time = 0, opts = {}) {
  const { mode = "happy", inflateP = 0, ghostP = 0, phase = 0 } = opts;
  const isPoisoned = mode === "poisoned";
  const isDying = mode === "dying";
  const isInflate = mode === "inflate";

  const inflateScale = isInflate ? lerp(1.0, 1.54, easeOutBack(clamp(inflateP, 0, 1), 1.45)) : 1.0;
  const s = scale * inflateScale;
  const sy = isInflate ? s * lerp(1.0, 1.12, clamp(inflateP, 0, 1)) : s;
  const bob = isPoisoned || isDying ? Math.sin(time * 16 + phase) * 1.8 : Math.sin(time * 4.2 + phase) * 2.0;
  const blink = !isPoisoned && !isDying && ((time + phase) % 3.7) > 3.56;

  // When dying (swine fever): smoothly dissolves into faint dashed ghost outline!
  if (isDying && ghostP > 0.55) {
    const fade = clamp(1 - (ghostP - 0.55) / 0.45, 0, 1);
    if (fade <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = fade * 0.65;
    ctx.translate(x, y - (ghostP - 0.55) * 24);
    ctx.scale(s, s);
    ctx.strokeStyle = "#8C7A8F";
    ctx.lineWidth = 2.4;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.ellipse(-10, 6, 32, 20, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(x, y + bob - (isInflate ? inflateP * 12 : 0));
  // Flip collapsed upside-down on back when poisoned by raw okara!
  if (isPoisoned) {
    ctx.translate(0, 8);
    ctx.rotate(Math.PI + Math.sin(time * 8 + phase) * 0.08);
  }
  ctx.scale(s, sy);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const bodyCol = isPoisoned || isDying ? "#8FD474" : "#FFA8B8";
  const earCol = isPoisoned || isDying ? "#6DB85A" : "#F28A9E";

  // Little hooves poking up visibly when collapsed upside-down!
  if (isPoisoned) {
    ctx.fillStyle = "#5B8F4C";
    for (const hx of [-28, -8, 12]) {
      ctx.beginPath();
      ctx.roundRect(hx - 4, 20, 8, 13, 3);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Plump pig torso
  ctx.fillStyle = bodyCol;
  ctx.beginPath();
  ctx.ellipse(-16, 8, 28, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = isPoisoned || isDying ? "rgba(62, 120, 48, 0.28)" : CEL_SHADOW;
  ctx.fillRect(-46, 10, 60, 22);
  ctx.restore();
  ctx.stroke();

  // Curly tail
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(-45, 4, 4.5, 0.2, Math.PI * 1.65);
  ctx.stroke();
  ctx.lineWidth = STROKE_W;

  // Floppy ears (droop when sick/poisoned)
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(10 + side * 13, isPoisoned || isDying ? -10 : -15);
    ctx.rotate(side * (isPoisoned || isDying ? 1.1 : 0.25 + Math.sin(time * 4 + phase) * 0.08));
    ctx.fillStyle = earCol;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(side * 9, -13, side * 11, 2);
    ctx.quadraticCurveTo(side * 4, 6, 0, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Round head
  ctx.fillStyle = bodyCol;
  ctx.beginPath();
  ctx.ellipse(11, 1, 21, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Snout
  ctx.fillStyle = isPoisoned || isDying ? "#7EC267" : "#FF8AA3";
  ctx.beginPath();
  ctx.ellipse(19, 4, 9.5, 6.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.ellipse(16, 4, 1.5, 2.4, 0, 0, Math.PI * 2);
  ctx.ellipse(22, 4, 1.5, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes: Bold X eyes + pink lolling tongue for poisoned/dying!
  if (isPoisoned || isDying) {
    ctx.lineWidth = 2.5;
    for (const ex of [5, 18]) {
      ctx.beginPath();
      ctx.moveTo(ex - 3.6, -8.5);
      ctx.lineTo(ex + 3.6, -1.5);
      ctx.moveTo(ex + 3.6, -8.5);
      ctx.lineTo(ex - 3.6, -1.5);
      ctx.stroke();
    }
    // Pink dizzy tongue sticking out!
    ctx.fillStyle = "#FF6B8B";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(14, 14, 4.5, 6.2, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (blink || isInflate) {
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(5.5, -5, 3.6, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(18, -5, 3.6, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else {
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(5.5, -5.5, 2.7, 0, Math.PI * 2);
    ctx.arc(18, -5.5, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = CREAM_WHITE;
    ctx.beginPath();
    ctx.arc(6.3, -6.3, 0.9, 0, Math.PI * 2);
    ctx.arc(18.8, -6.3, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ============================================================================
// NORTHERN TOFU WORKSHOP — TWO-LAYER Z-ORDER (`Backdrop` behind Ông & Bà, `Foreground` + locked hands in front!)
// ============================================================================
export function drawTofuWorkshopBackdrop(ctx, time, opts = {}) {
  const {
    roosterSleep = false,
    okaraPile = 0.65,
    okaraRot = 0,
  } = opts;

  const { x, w, okaraX } = TOFU_HUT;

  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  drawContactShadow(ctx, x, GROUND_Y + 2, w * 0.52, 10, 0.2);

  // Back workshop wall: textured rustic vertical wood wainscoting + warm plaster upper wall!
  ctx.fillStyle = "#EFE2C6";
  ctx.fillRect(x - w / 2 + 10, GROUND_Y - 140, w - 20, 140);
  ctx.strokeRect(x - w / 2 + 10, GROUND_Y - 140, w - 20, 140);
  drawWoodPlanks(ctx, x - w / 2 + 10, GROUND_Y - 62, w - 20, 62, {
    color: "#CCA068",
    altColor: "#BE915A",
    lightColor: "#D8AE76",
    vertical: true,
    count: 13,
    radius: 0,
  });

  // Wooden lattice window
  ctx.fillStyle = "#8C582B";
  ctx.fillRect(x - 18, GROUND_Y - 110, 46, 42);
  ctx.strokeRect(x - 18, GROUND_Y - 110, 46, 42);
  ctx.fillStyle = roosterSleep ? "#3B5278" : "#B8E6FA";
  ctx.fillRect(x - 14, GROUND_Y - 106, 38, 34);
  ctx.strokeRect(x - 14, GROUND_Y - 106, 38, 34);
  ctx.beginPath();
  ctx.moveTo(x + 5, GROUND_Y - 106);
  ctx.lineTo(x + 5, GROUND_Y - 72);
  ctx.moveTo(x - 14, GROUND_Y - 89);
  ctx.lineTo(x + 24, GROUND_Y - 89);
  ctx.stroke();

  // Sturdy wooden posts with vertical grain
  for (const px of [x - w / 2 + 5, x + w / 2 - 16]) {
    drawWoodPlanks(ctx, px, GROUND_Y - 142, 11, 142, {
      color: "#8C582B",
      altColor: "#7C4C24",
      lightColor: "#9D6636",
      vertical: true,
      count: 2,
      radius: 2,
    });
  }

  // Thick, lush layered organic golden thatched roof with scalloped straw eaves & drop shadow!
  ctx.fillStyle = "rgba(44, 34, 30, 0.20)";
  ctx.fillRect(x - w / 2 - 6, GROUND_Y - 134, w + 12, 9);

  const traceThatch = () => {
    ctx.beginPath();
    ctx.moveTo(x - w / 2 - 18, GROUND_Y - 132);
    ctx.lineTo(x - w / 2 + 22, GROUND_Y - 194);
    ctx.lineTo(x + w / 2 - 22, GROUND_Y - 194);
    ctx.lineTo(x + w / 2 + 18, GROUND_Y - 132);
    // Scalloped organic straw fringe along bottom eaves!
    for (let sx = x + w / 2 + 18; sx > x - w / 2 - 18; sx -= 24) {
      const nx = Math.max(x - w / 2 - 18, sx - 24);
      ctx.quadraticCurveTo((sx + nx) * 0.5, GROUND_Y - 125, nx, GROUND_Y - 132);
    }
    ctx.closePath();
  };
  traceThatch();
  ctx.fillStyle = "#E8C15D";
  ctx.fill();

  ctx.save();
  traceThatch();
  ctx.clip();
  // Layered thatch tiers with warm golden-amber depth
  ctx.fillStyle = "#DFB44D";
  ctx.fillRect(x - w / 2 - 20, GROUND_Y - 164, w + 40, 18);
  ctx.fillStyle = "#D4A640";
  ctx.fillRect(x - w / 2 - 20, GROUND_Y - 146, w + 40, 22);
  // Organic fanned curved straw bundles (NOT rigid uniform vertical lines!)
  ctx.strokeStyle = "rgba(148, 102, 28, 0.48)";
  ctx.lineWidth = 2.0;
  for (let tx = x - w / 2 + 8, idx = 0; tx <= x + w / 2 - 8; tx += 15, idx++) {
    const lean = ((tx - x) / (w * 0.5)) * 18;
    const jitter = ((idx * 7) % 5) - 2;
    ctx.beginPath();
    ctx.moveTo(tx, GROUND_Y - 190 + (idx % 2) * 5);
    ctx.quadraticCurveTo(tx + lean * 0.5 + jitter, GROUND_Y - 160, tx + lean, GROUND_Y - 132);
    ctx.stroke();
  }
  ctx.restore();
  traceThatch();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.stroke();
  // Top ridge cap bundle
  ctx.fillStyle = "#C99A36";
  ctx.beginPath();
  ctx.roundRect(x - w / 2 + 18, GROUND_Y - 199, w - 36, 9, 4.5);
  ctx.fill();
  ctx.stroke();

  // Roof Rooster: PEACEFULLY ASLEEP with `Zzz` when `roosterSleep = true` ("Gà chưa gáy!"), else cute awake perch!
  ctx.save();
  ctx.translate(x + 76, GROUND_Y - 190);
  ctx.fillStyle = "#D94C32";
  ctx.beginPath();
  ctx.ellipse(0, roosterSleep ? -10 : -14, 18, roosterSleep ? 10 : 12, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#3E6B47";
  ctx.beginPath();
  ctx.moveTo(-16, -14);
  ctx.quadraticCurveTo(-30, -28, -22, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.save();
  ctx.translate(13, roosterSleep ? -14 : -24);
  ctx.fillStyle = "#E65A3E";
  ctx.beginPath();
  ctx.arc(0, 0, 9.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FF3B30";
  ctx.beginPath();
  ctx.arc(-2, -9.5, 4, 0, Math.PI * 2);
  ctx.arc(4, -8.5, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FFD13B";
  ctx.beginPath();
  ctx.moveTo(8, -1);
  ctx.lineTo(15, 2);
  ctx.lineTo(8, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (roosterSleep) {
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(2, 0, 3, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.font = "900 18px 'Nunito', sans-serif";
    ctx.textAlign = "center";
    for (let z = 0; z < 3; z++) {
      const zp = (time * 0.75 + z * 0.33) % 1;
      ctx.save();
      ctx.globalAlpha = clamp((1 - zp) * 1.5, 0, 1);
      ctx.lineWidth = 4;
      ctx.strokeStyle = OUTLINE;
      ctx.strokeText("Z", 18 + zp * 26, -14 - zp * 34);
      ctx.fillStyle = "#FFF1A8";
      ctx.fillText("Z", 18 + zp * 26, -14 - zp * 34);
      ctx.restore();
    }
  } else {
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(2, -1, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();

  // --- STATION D: OKARA PILE RIGHT AGAINST WORKSHOP WALL (`okaraX = 978`) — ROTS FROM CREAM -> MOLDY OLIVE GREEN! ---
  if (okaraPile > 0.04) {
    const op = clamp(okaraPile, 0, 1.25);
    const rot = clamp(okaraRot, 0, 1);
    const r = Math.round(lerp(246, 138, rot));
    const g = Math.round(lerp(237, 158, rot));
    const b = Math.round(lerp(202, 71, rot));
    ctx.save();
    ctx.translate(okaraX, GROUND_Y);
    ctx.scale(op, op);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
    ctx.beginPath();
    ctx.moveTo(-38, 2);
    ctx.quadraticCurveTo(-28, -36, 0, -42);
    ctx.quadraticCurveTo(28, -36, 38, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (rot > 0.15) {
      drawOrganicOdorWaves(ctx, 0, -40, time, {
        color: "#7BB336",
        count: 3,
        height: 70,
        spread: 42,
        alpha: 0.85 * rot,
      });
      ctx.fillStyle = OUTLINE;
      for (let f = 0; f < 3; f++) {
        const ang = time * (5.2 + f * 0.8) + f * 2.1;
        ctx.beginPath();
        ctx.ellipse(Math.cos(ang) * (24 + f * 9), -62 - f * 14 + Math.sin(ang * 2) * 8, 3.2, 2.0, ang, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawTofuWorkshopForeground(ctx, time, opts = {}) {
  const {
    grinding = false,
    firewoodOn = 0,
    blueFlameOn = 0,
    strainBagP = 0,
    redLadleP = 0,
    pourTiltRad = 0,
    pourStreamP = 0,
    curdleP = 0,
    vigorousBoil = 0,
    pressMoldP = 0,
    pressDownP = 0,
    wheyStreamP = 0,
    tofuRevealP = 1,
    showTofuSlabs = true,
    ong = null,
    ba = null,
  } = opts;

  const { cauldronX, grinderX, pressX } = TOFU_HUT;
  const ONG_SHIRT = "#FFCA3A";
  const BA_SHIRT = "#E06B58";

  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // ========================================================================
  // STATION A: BRICK STOVE + IRON CAULDRON + HANGING BAG / RED LADLE / CURDS
  // ========================================================================
  ctx.save();
  ctx.translate(cauldronX, GROUND_Y);

  // Staggered red-brick stove masonry base (`drawBrickSurface`)!
  drawBrickSurface(ctx, -38, -46, 76, 46, {
    baseColor: "#C96545",
    altColor: "#B35234",
    lightColor: "#DC7A59",
    brickW: 19,
    brickH: 10,
    radius: 5,
  });
  ctx.fillStyle = "#2E2420";
  ctx.beginPath();
  ctx.arc(0, 0, 20, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (blueFlameOn > 0.05) {
    const fl = clamp(blueFlameOn, 0, 1);
    const flicker = Math.sin(time * 28) * 3.5;
    ctx.save();
    ctx.globalAlpha = fl;
    const bg = ctx.createRadialGradient(0, -18, 4, 0, -18, 36);
    bg.addColorStop(0, "rgba(54, 210, 255, 0.88)");
    bg.addColorStop(1, "rgba(54, 210, 255, 0)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(0, -18, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#24C4FF";
    ctx.beginPath();
    ctx.moveTo(-19, -2);
    ctx.quadraticCurveTo(-11, -26 - flicker, -4, -12);
    ctx.quadraticCurveTo(0, -35 + flicker, 5, -12);
    ctx.quadraticCurveTo(12, -26 - flicker, 19, -2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#DCF8FF";
    ctx.beginPath();
    ctx.ellipse(0, -6, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (firewoodOn > 0.05) {
    const flicker = Math.sin(time * 22) * 3.5;
    ctx.fillStyle = "#8C522B";
    ctx.fillRect(-15, -6, 30, 6);
    ctx.fillStyle = "#FF6B2B";
    ctx.beginPath();
    ctx.moveTo(-14, -4);
    ctx.quadraticCurveTo(-5, -30 - flicker, 0, -16);
    ctx.quadraticCurveTo(7, -33 + flicker, 14, -4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FFE055";
    ctx.beginPath();
    ctx.ellipse(0, -8, 8.5, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Wide iron cauldron
  ctx.fillStyle = "#3E464D";
  ctx.beginPath();
  ctx.moveTo(-42, -78);
  ctx.lineTo(42, -78);
  ctx.quadraticCurveTo(38, -42, 0, -42);
  ctx.quadraticCurveTo(-38, -42, -42, -78);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Creamy soy milk surface
  ctx.fillStyle = "#FFFDF5";
  ctx.beginPath();
  ctx.ellipse(0, -78, 38, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Milk ripples & foam when straining or pouring sour starter!
  if (strainBagP > 0.1 || pourStreamP > 0.1) {
    ctx.save();
    ctx.strokeStyle = "rgba(180, 165, 130, 0.65)";
    ctx.lineWidth = 1.6;
    for (let r = 0; r < 2; r++) {
      const rp = (time * 2.6 + r * 0.5) % 1;
      ctx.globalAlpha = (1 - rp) * 0.85;
      ctx.beginPath();
      ctx.ellipse(0, -78, 8 + rp * 26, 2.2 + rp * 5.2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Soft billowing irregular tofu curd patches (`óc đậu đông lại!` — ZERO uniform marbles!)
  if (curdleP > 0.04) {
    const cp = clamp(curdleP, 0, 1);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, -78, 36.5, 8.8, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "#F5EDD2";
    ctx.fillRect(-38, -88, 76, 20);
    // Soft wavy overlapping organic curd islands spreading from center!
    const patches = [
      { cx: -2, cy: -78, rx: 16 * cp, ry: 5.2 * cp, rot: -0.06 },
      { cx: -18, cy: -77, rx: 13 * cp, ry: 4.5 * cp, rot: 0.1 },
      { cx: 17, cy: -77.5, rx: 14 * cp, ry: 4.6 * cp, rot: -0.08 },
      { cx: 5, cy: -73.5, rx: 15 * cp, ry: 4.0 * cp, rot: 0.05 },
    ];
    for (let i = 0; i < patches.length; i++) {
      const pt = patches[i];
      if (pt.rx < 1.5) continue;
      ctx.save();
      ctx.translate(pt.cx, pt.cy);
      ctx.rotate(pt.rot);
      ctx.fillStyle = "#FFFDF8";
      ctx.strokeStyle = "rgba(145, 128, 96, 0.72)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-pt.rx, 0);
      ctx.bezierCurveTo(-pt.rx * 0.9, -pt.ry * 1.25, -pt.rx * 0.2, -pt.ry * 0.9, 0, -pt.ry * 1.15);
      ctx.bezierCurveTo(pt.rx * 0.3, -pt.ry * 1.2, pt.rx * 0.95, -pt.ry * 0.8, pt.rx, 0.5);
      ctx.bezierCurveTo(pt.rx * 0.85, pt.ry * 1.15, pt.rx * 0.15, pt.ry * 0.9, -pt.rx * 0.15, pt.ry * 1.05);
      ctx.bezierCurveTo(-pt.rx * 0.65, pt.ry * 1.1, -pt.rx * 0.95, pt.ry * 0.65, -pt.rx, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    // Soft glossy white curd crest slightly billowing above rim!
    ctx.save();
    ctx.globalAlpha = cp;
    ctx.fillStyle = "#FFFDF8";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-26 * cp, -78);
    ctx.bezierCurveTo(-19 * cp, -87 * cp - 10 * (1 - cp), -8 * cp, -86, -1, -83);
    ctx.bezierCurveTo(7 * cp, -88, 19 * cp, -86, 25 * cp, -78);
    ctx.quadraticCurveTo(0, -73, -26 * cp, -78);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Vigorous boiling white soy foam bubbles (`Nấu chính nồi đậu sáng mai!`)
  if (vigorousBoil > 0.1) {
    ctx.fillStyle = "#FFFDF5";
    ctx.lineWidth = 1.8;
    for (let b = 0; b < 6; b++) {
      const bp = (time * 2.2 + b * 0.17) % 1;
      const bx = (b - 2.5) * 12;
      const by = -80 - bp * 20;
      ctx.beginPath();
      ctx.arc(bx, by, 4 + Math.sin(bp * Math.PI) * 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.lineWidth = STROKE_W;
  }

  // Rising warm steam clouds
  if (firewoodOn > 0.2 || blueFlameOn > 0.2) {
    const cnt = vigorousBoil > 0.2 ? 6 : 4;
    for (let s = 0; s < cnt; s++) {
      const sp = (time * 0.95 + s / cnt) % 1;
      ctx.save();
      ctx.globalAlpha = (1 - sp) * 0.72;
      ctx.fillStyle = CREAM_WHITE;
      ctx.strokeStyle = "rgba(44, 34, 30, 0.32)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(-18 + (s % 4) * 12 + Math.sin(time * 4 + s) * 5, -90 - sp * 42, 4.5 + sp * 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();

  // --- ACTION 2 (WORLD SPACE): HANGING CLOTH STRAINING BAG (`04.5-06.0s`) + BÀ'S SQUEEZING ARMS ---
  if (strainBagP > 0.04 && ba) {
    const sq = Math.sin(time * 14.0);
    const pressBob = sq * 4.5;
    const neckX = cauldronX + 2;
    const neckY = GROUND_Y - 135 + pressBob;
    const bagSx = 1.0 - sq * 0.2;
    const bagSy = 1.0 + sq * 0.14;

    ctx.save();
    ctx.globalAlpha = clamp(strainBagP, 0, 1);

    // 1. Multiple soy milk jets & droplets pouring straight DOWN from bottom of hanging bag into cauldron!
    const bagBotY = neckY + 37 * bagSy;
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 3.2 + Math.max(0, sq) * 1.4;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(neckX + dx, bagBotY - 2);
      ctx.lineTo(neckX + dx * 1.15, GROUND_Y - 78);
      ctx.stroke();
    }
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    for (let d = 0; d < 5; d++) {
      const dp = (time * 3.1 + d * 0.2) % 1;
      const dx = (d - 2) * 7.5;
      const dy = lerp(bagBotY, GROUND_Y - 79, dp);
      ctx.beginPath();
      ctx.ellipse(neckX + dx, dy, 2.6, 4.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 2. Cream cloth straining bag HANGING DOWNWARD from gathered top neck!
    ctx.save();
    ctx.translate(neckX, neckY);
    // Bunched top cloth ruffle peeking just above Bà's top hand
    ctx.fillStyle = "#F5EED8";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(-10, -10);
    ctx.quadraticCurveTo(0, -13, 10, -10);
    ctx.lineTo(4, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Plump teardrop cloth sack hanging DOWNWARD with real `scaleX/scaleY` squeeze!
    ctx.scale(bagSx, bagSy);
    ctx.fillStyle = "#F9F3E1";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
    ctx.beginPath();
    ctx.moveTo(-4.5, 0);
    ctx.bezierCurveTo(-18, 12, -23, 30, -11, 38);
    ctx.quadraticCurveTo(0, 42, 11, 38);
    ctx.bezierCurveTo(23, 30, 18, 12, 4.5, 0);
    ctx.closePath();
    ctx.fill();
    // Cel shadow + squeeze crease lines on hanging cloth
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "rgba(182, 162, 126, 0.34)";
    ctx.fillRect(-26, 22, 52, 22);
    ctx.restore();
    ctx.stroke();

    ctx.strokeStyle = "rgba(140, 120, 88, 0.55)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-3, 5);
    ctx.quadraticCurveTo(-8, 19, -5, 31);
    ctx.moveTo(3, 5);
    ctx.quadraticCurveTo(8, 19, 5, 31);
    ctx.stroke();
    ctx.restore();

    // 3. Bà's TWO foreground long-sleeve arms LOCKED onto the bag (top hand clasps neck, lower hand squeezes belly!)
    const shTopX = ba.x - 14;
    const shBotX = ba.x + 12;
    const shY = ba.y - 93;
    // Upper arm holding gathered top neck (`neckX + 4, neckY`)
    drawBentArm(ctx, shTopX, shY, neckX + 24, shY - 22, neckX + 4, neckY, BA_SHIRT, true);
    // Lower arm wrapping around side of bag actively squeezing (`neckX + 13 - sq*3.5, neckY + 22`)
    drawBentArm(ctx, shBotX, shY, ba.x - 4, shY + 14, neckX + 13 - sq * 3.5, neckY + 22, BA_SHIRT, true);
    ctx.restore();
  }

  // --- ACTION 3 (WORLD SPACE): RED LADLE TILTING 0° -> -48° + PALE-YELLOW SOUR STREAM + BÀ'S ARM ---
  if (redLadleP > 0.04 && ba) {
    const bowlX = cauldronX + 4;
    const bowlY = GROUND_Y - 106;
    const handleLen = 38;
    const gripX = bowlX + Math.cos(pourTiltRad) * handleLen;
    const gripY = bowlY + Math.sin(pourTiltRad) * handleLen;
    // Exact rotated left pouring lip of red ladle bowl!
    const lipX = bowlX + Math.cos(pourTiltRad) * (-15);
    const lipY = bowlY + Math.sin(pourTiltRad) * (-15);

    ctx.save();
    ctx.globalAlpha = clamp(redLadleP, 0, 1);

    // 1. Continuous pale-yellow sour starter stream pouring from tilted ladle lip straight into cauldron!
    if (pourStreamP > 0.04) {
      ctx.save();
      ctx.globalAlpha *= clamp(pourStreamP, 0, 1);
      ctx.strokeStyle = "#E8C64A";
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.moveTo(lipX, lipY);
      ctx.quadraticCurveTo(lipX - 6, (lipY + GROUND_Y - 78) * 0.5, cauldronX - 2, GROUND_Y - 78);
      ctx.stroke();
      ctx.strokeStyle = "#FFF5B8";
      ctx.lineWidth = 3.2;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -(time * 130) % 14;
      ctx.stroke();
      ctx.setLineDash([]);
      // Gentle golden splash highlight where stream meets soy milk!
      ctx.fillStyle = "#FFF4B2";
      ctx.beginPath();
      ctx.ellipse(cauldronX - 2, GROUND_Y - 78, 8 + Math.sin(time * 18) * 2, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Red ladle bowl & wooden handle rotated cleanly around bowl center
    ctx.save();
    ctx.translate(bowlX, bowlY);
    ctx.rotate(pourTiltRad);
    // Wooden handle extending right to Bà's hand
    ctx.fillStyle = "#B87A3B";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(10, -3.5, 42, 7, 3.5);
    ctx.fill();
    ctx.stroke();
    // Pale-yellow sour starter liquid inside ladle bowl
    ctx.fillStyle = "#F5DF76";
    ctx.beginPath();
    ctx.ellipse(0, 1, 13, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    // Vivid red ladle bowl
    ctx.fillStyle = "#E8453C";
    ctx.lineWidth = STROKE_W;
    ctx.beginPath();
    ctx.arc(0, 0, 15.5, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 3. Bà's foreground arm firmly gripping the red ladle handle at `(gripX, gripY)` (100% clear of Bà's face!)
    const shFrontX = ba.x - 15;
    const shBackX = ba.x + 15;
    const shY = ba.y - 93;
    // Resting support arm gently curved at waist
    drawBentArm(ctx, shBackX, shY, ba.x + 24, shY + 18, ba.x + 12, shY + 32, BA_SHIRT, true);
    // Active pouring arm reaching forward from shoulder cleanly onto ladle handle grip!
    drawBentArm(ctx, shFrontX, shY, (shFrontX + gripX) * 0.5 + 4, shY + 8, gripX, gripY, BA_SHIRT, true);
    ctx.restore();
  }

  // ========================================================================
  // STATION B: TRADITIONAL STONE SOY GRINDER (`grinderX = 818`) + CATCH BASIN + ORBITING CRANK
  // ========================================================================
  const millAng = grinding ? time * 8.0 : 0.4;
  const crankOrbitX = Math.cos(millAng) * 14;
  const crankOrbitY = Math.sin(millAng) * 4.8;
  const knobWorldX = grinderX + crankOrbitX;
  const knobWorldY = GROUND_Y - 92 + crankOrbitY;

  ctx.save();
  ctx.translate(grinderX, GROUND_Y);

  // Catch basin (`chậu hứng sữa đậu`) tucked beside left spout!
  ctx.fillStyle = "#A4693E";
  ctx.beginPath();
  ctx.moveTo(-54, -18);
  ctx.lineTo(-22, -18);
  ctx.lineTo(-26, 0);
  ctx.lineTo(-50, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FFFDF5";
  ctx.beginPath();
  ctx.ellipse(-38, -18, 15, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Wooden grinder stand
  ctx.fillStyle = "#B87E46";
  ctx.fillRect(-24, -34, 48, 8);
  ctx.strokeRect(-24, -34, 48, 8);
  ctx.fillRect(-18, -26, 7, 26);
  ctx.strokeRect(-18, -26, 7, 26);
  ctx.fillRect(11, -26, 7, 26);
  ctx.strokeRect(11, -26, 7, 26);

  // Lower stationary millstone + spout lip on left
  ctx.fillStyle = "#9BA6AD";
  ctx.beginPath();
  ctx.roundRect(-23, -53, 46, 19, 5);
  ctx.fill();
  ctx.stroke();
  // Small stone spout channel guiding milk left into catch basin
  ctx.fillStyle = "#8C98A0";
  ctx.beginPath();
  ctx.moveTo(-22, -50);
  ctx.lineTo(-33, -46);
  ctx.lineTo(-22, -42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Upper rotating millstone with animated spinning vertical grooves!
  ctx.fillStyle = "#B5C0C6";
  ctx.beginPath();
  ctx.roundRect(-20, -70, 40, 18, 5);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = "rgba(70, 82, 92, 0.45)";
  ctx.lineWidth = 2.0;
  const grooveShift = ((millAng * 6) % 10 + 10) % 10;
  for (let gx = -24 + grooveShift; gx <= 24; gx += 10) {
    ctx.beginPath();
    ctx.moveTo(gx, -70);
    ctx.lineTo(gx, -52);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(-20, -70, 40, 18, 5);
  ctx.stroke();

  // White soy-milk stream pouring cleanly from millstone groove spout into catch basin!
  if (grinding) {
    ctx.strokeStyle = "#FFFDF5";
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-30, -47);
    ctx.quadraticCurveTo(-39, -35, -38, -18);
    ctx.stroke();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-32.5, -46);
    ctx.quadraticCurveTo(-41.5, -35, -40.5, -18);
    ctx.stroke();
    // Creamy splash droplets in catch basin!
    ctx.fillStyle = "#FFFFFF";
    const sp = Math.abs(Math.sin(time * 16));
    ctx.beginPath();
    ctx.arc(-43, -21 - sp * 4, 2.2, 0, Math.PI * 2);
    ctx.arc(-33, -21 - (1 - sp) * 4, 2.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
  }

  // Orbiting vertical wooden crank handle!
  ctx.fillStyle = "#A86C34";
  ctx.beginPath();
  ctx.roundRect(crankOrbitX - 3.8, -96 + crankOrbitY, 7.6, 30, 3.5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // --- ACTION 1 (WORLD SPACE): ÔNG'S FOREGROUND ARM LOCKED DIRECTLY ONTO GRINDER CRANK KNOB (`03.16-04.45s`) ---
  // Rigging guard: ONLY attach when Ông is standing right at the stone grinder in `custom_arms` pose (ZERO rubber arm)!
  if (grinding && ong && ong.pose === "custom_arms" && Math.abs(ong.x - grinderX) < 90) {
    const shFrontX = ong.x - 16;
    const shBackX = ong.x + 15;
    const shY = ong.y - 96;
    // Far/support arm resting calmly near waist
    drawBentArm(ctx, shBackX, shY, ong.x + 25, shY + 18, ong.x + 14, shY + 34, ONG_SHIRT, false);
    // Active cranking arm gripping `(knobWorldX, knobWorldY)` smoothly around the full 360° ellipse!
    const elbowX = (shFrontX + knobWorldX) * 0.5 + 8;
    const elbowY = shY + 18 + crankOrbitY * 0.4;
    drawBentArm(ctx, shFrontX, shY, elbowX, elbowY, knobWorldX, knobWorldY, ONG_SHIRT, false);
  }

  // ========================================================================
  // STATION C: WOODEN TOFU PRESS BENCH + SLATTED MOLD + STONE + BOTH HANDS PRESSING + WHEY + TOFU STACK!
  // ========================================================================
  ctx.save();
  ctx.translate(pressX, GROUND_Y);

  // Sturdy wooden tofu press bench
  ctx.fillStyle = "#C48A4B";
  ctx.fillRect(-42, -42, 84, 10);
  ctx.strokeRect(-42, -42, 84, 10);
  ctx.fillRect(-35, -32, 8, 32);
  ctx.strokeRect(-35, -32, 8, 32);
  ctx.fillRect(27, -32, 8, 32);
  ctx.strokeRect(27, -32, 8, 32);

  let stoneTopWorldY = GROUND_Y - 108;

  if (pressMoldP > 0.04) {
    const dropPx = clamp(pressDownP, 0, 1) * 20; // Full 20px physical vertical drop!
    const curdH = 34 - dropPx; // Cream cloth-wrapped curd visibly compresses 34px -> 14px!
    const lidTopY = -42 - curdH - 8;
    const stoneTopY = lidTopY - 24;
    stoneTopWorldY = GROUND_Y + stoneTopY;

    ctx.save();
    ctx.globalAlpha = clamp(pressMoldP, 0, 1);

    // 1. Soft cream cloth-wrapped tofu curd INSIDE open-sided slatted wooden mold!
    ctx.fillStyle = "#FAF4E4";
    ctx.beginPath();
    ctx.roundRect(-28, -42 - curdH, 56, curdH, 4);
    ctx.fill();
    ctx.stroke();

    // 2. Open-sided slatted wooden mold frame (corner posts + horizontal slats with open side drain gaps!)
    ctx.fillStyle = "#D49B56";
    // Left & right corner posts
    ctx.fillRect(-33, -80, 7, 38);
    ctx.strokeRect(-33, -80, 7, 38);
    ctx.fillRect(26, -80, 7, 38);
    ctx.strokeRect(26, -80, 7, 38);
    // 2 horizontal wooden front slats (leaving visible gaps so cloth curd shows through!)
    ctx.fillStyle = "#DFAC6A";
    ctx.fillRect(-31, -54, 62, 8);
    ctx.strokeRect(-31, -54, 62, 8);
    ctx.fillRect(-31, -72, 62, 7);
    ctx.strokeRect(-31, -72, 62, 7);

    // 3. Flat wooden pressing lid descending inside mold (`lidTopY`)
    ctx.fillStyle = "#9C622E";
    ctx.beginPath();
    ctx.roundRect(-34, lidTopY, 68, 8.5, 3);
    ctx.fill();
    ctx.stroke();

    // 4. Heavy rounded grey pressing stone (`48x24`) sitting solidly on lid!
    ctx.fillStyle = "#7D8991";
    ctx.beginPath();
    ctx.roundRect(-24, stoneTopY, 48, 24, 9);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "rgba(44, 54, 62, 0.25)";
    ctx.fillRect(-26, stoneTopY + 13, 52, 13);
    ctx.restore();
    ctx.stroke();

    // 5. Clear whey water streams spurting from BOTH side drain slots of wooden mold (`08.3-08.8s`)!
    if (wheyStreamP > 0.04) {
      ctx.save();
      ctx.globalAlpha *= clamp(wheyStreamP, 0, 1);
      for (const side of [-1, 1]) {
        // Upper & lower whey jets squirting from open side drain gaps onto bench & dripping off!
        ctx.strokeStyle = "#8CE2FF";
        ctx.lineWidth = 5.2;
        ctx.beginPath();
        ctx.moveTo(side * 28, -48);
        ctx.quadraticCurveTo(side * 42, -46, side * 44, -22);
        ctx.stroke();
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2.0;
        ctx.setLineDash([6, 6]);
        ctx.lineDashOffset = -(time * 120) % 12;
        ctx.stroke();
        ctx.setLineDash([]);

        // Second lower drip jet off bench edge + splash droplets!
        ctx.strokeStyle = "#AEEBFF";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(side * 30, -43);
        ctx.quadraticCurveTo(side * 48, -38, side * 48, -6);
        ctx.stroke();

        ctx.fillStyle = "#D4F6FF";
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.4;
        for (let d = 0; d < 2; d++) {
          const dp = (time * 3.0 + d * 0.5) % 1;
          ctx.beginPath();
          ctx.ellipse(side * (43 + d * 5), lerp(-38, -4, dp), 2.4, 4.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Subtle downward pressure effort chevrons above stone while pushing down!
    if (pressDownP > 0.08 && pressDownP < 0.94) {
      ctx.strokeStyle = "#FF7547";
      ctx.lineWidth = 2.4;
      for (const cx of [-34, 34]) {
        const dy = ((time * 36) % 10);
        ctx.beginPath();
        ctx.moveTo(cx - 4, stoneTopY - 12 + dy);
        ctx.lineTo(cx, stoneTopY - 7 + dy);
        ctx.lineTo(cx + 4, stoneTopY - 12 + dy);
        ctx.stroke();
      }
    }
    ctx.restore();
  } else if (showTofuSlabs && tofuRevealP > 0.04) {
    // Gleaming snowy-white square tofu block stack popping up with `easeOutBack` + 3 sparkle stars!
    const sc = easeOutBack(clamp(tofuRevealP, 0, 1), 1.55);
    ctx.save();
    ctx.translate(0, -42);
    ctx.scale(sc, sc);
    const slabs = [
      [-23, -13], [-1, -13], [21, -13],
      [-12, -26], [10, -26],
      [-1, -39],
    ];
    for (const [bx, by] of slabs) {
      // Crisp white tofu block with subtle cream depth & top sheen
      ctx.fillStyle = "#FFFDF8";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(bx - 10, by, 20, 13, 2.5);
      ctx.fill();
      ctx.fillStyle = "#F0E9D5";
      ctx.fillRect(bx - 9, by + 9.5, 18, 2.8);
      ctx.stroke();
      // Subtle glossy highlight line on top edge
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(bx - 6, by + 3);
      ctx.lineTo(bx + 5, by + 3);
      ctx.stroke();
    }
    // 3 crisp golden-white 4-point sparkle stars around freshly revealed tofu stack!
    if (tofuRevealP > 0.45 && time >= 8.85 && time <= 10.4) {
      const drawStar = (sx, sy, r) => {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.fillStyle = "#FFF6B8";
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const rad = k % 2 === 0 ? r : r * 0.34;
          const a = (k * Math.PI) / 4;
          if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };
      const pulse = 0.85 + 0.25 * Math.sin(time * 12);
      drawStar(-32, -34, 8.5 * pulse);
      drawStar(30, -38, 9.5 * (1.7 - pulse));
      drawStar(2, -52, 7.5 * pulse);
    }
    ctx.restore();
  }
  ctx.restore();

  // --- ACTION 4 (WORLD SPACE): ÔNG'S BOTH FOREGROUND HANDS PUSHING STRAIGHT DOWN ON HEAVY STONE (`07.7-08.85s`) ---
  if (pressMoldP > 0.04 && ong && ong.pose === "custom_arms") {
    const shY = ong.y - 96;
    const handY = stoneTopWorldY + 4;
    // Left arm pushing down on left shoulder of heavy grey stone!
    drawBentArm(ctx, ong.x - 18, shY, ong.x - 40, handY - 14, pressX - 15, handY, ONG_SHIRT, false);
    // Right arm pushing down on right shoulder of heavy grey stone!
    drawBentArm(ctx, ong.x + 18, shY, ong.x + 40, handY - 14, pressX + 15, handY, ONG_SHIRT, false);
  }

  ctx.restore();
}

// ============================================================================
// HAND-HELD SCOOP POURING RAW OKARA DIRECTLY INTO PIG TROUGH (`18.4..20.2s`) — REALISTIC PROPORTION!
// ============================================================================
export function drawHandScoopOkara(ctx, baX, baY, troughX, time, active) {
  if (!active) return;
  const tilt = 0.28 + Math.sin(time * 8.5) * 0.2;
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";

  // Compact realistic wooden scoop locked directly onto Bà's forward hand (`baX + 34, baY - 80`)!
  ctx.save();
  ctx.translate(baX + 34, baY - 80);
  ctx.rotate(tilt);
  // Short proportional wooden handle (32px, never a giant pole poking across pen!)
  ctx.fillStyle = "#C9964D";
  ctx.beginPath();
  ctx.roundRect(-10, -3.5, 34, 7, 3.5);
  ctx.fill();
  ctx.stroke();
  // Compact metal scoop bucket
  ctx.fillStyle = "#91A3AD";
  ctx.beginPath();
  ctx.roundRect(21, -9, 19, 18, [3, 8, 8, 3]);
  ctx.fill();
  ctx.stroke();
  // Raw creamy okara heaped inside scoop
  ctx.fillStyle = "#F5E9BA";
  ctx.beginPath();
  ctx.arc(31, -8, 8, Math.PI, 0);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Cascading raw okara lumps falling cleanly from scoop tip into trough left rim!
  for (let i = 0; i < 4; i++) {
    const u = (time * 2.0 + i * 0.25) % 1;
    const ox = lerp(baX + 68, troughX + (i - 1.5) * 11, u);
    const oy = lerp(baY - 64, GROUND_Y - 22, u * u);
    ctx.fillStyle = "#F5E9BA";
    ctx.beginPath();
    ctx.ellipse(ox, oy, 7.5, 5.5, u * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// COURTYARD FEED POT WITH TILTED `CÁM` SACK & FRESH GREEN VEGGIE LEAVES (`22.7..24.8s`)!
// ============================================================================
export function drawFeedCookingPot(ctx, time, activeP) {
  if (activeP <= 0.02) return;
  const s = easeOutBack(clamp(activeP, 0, 1), 1.35);
  ctx.save();
  ctx.translate(YARD.potX, GROUND_Y);
  ctx.scale(s, s);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;

  drawContactShadow(ctx, 0, 2, 46, 7, 0.22);

  // Warm cooking hearth fire
  ctx.fillStyle = "#FF6B2B";
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.quadraticCurveTo(0, -28 - Math.sin(time * 20) * 4, 22, 0);
  ctx.closePath();
  ctx.fill();

  // Wide iron feed cauldron
  ctx.fillStyle = "#3E464D";
  ctx.beginPath();
  ctx.moveTo(-42, -48);
  ctx.lineTo(42, -48);
  ctx.quadraticCurveTo(38, -10, 0, -10);
  ctx.quadraticCurveTo(-38, -10, -42, -48);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#F5DF98";
  ctx.beginPath();
  ctx.ellipse(0, -48, 38, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tilted `CÁM` bran sack on upper-left pouring golden grain granules into pot!
  ctx.save();
  ctx.translate(-34, -108);
  ctx.rotate(0.55 + Math.sin(time * 7) * 0.08);
  ctx.fillStyle = "#E8D2A2";
  ctx.beginPath();
  ctx.roundRect(-24, -28, 48, 56, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#6B4423";
  ctx.font = "900 16px 'Nunito', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("CÁM", 0, 2);
  ctx.restore();

  // Golden bran pellets pouring straight from sack mouth into pot!
  ctx.fillStyle = "#F5C242";
  for (let g = 0; g < 5; g++) {
    const u = (time * 2.1 + g * 0.2) % 1;
    ctx.beginPath();
    ctx.arc(lerp(-14, -4 + (g - 2) * 5, u), lerp(-88, -48, u), 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Crisp fresh green veggie leaves (`lá rau xanh`) tumbling from upper-right into pot!
  for (let l = 0; l < 3; l++) {
    const u = (time * 1.45 + l * 0.33) % 1;
    ctx.save();
    ctx.translate(lerp(36, 10 + (l - 1) * 12, u), lerp(-114, -48, u));
    ctx.rotate(u * 4 + l);
    ctx.fillStyle = "#59C94F";
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// ============================================================================
// RED-TILED NORTHERN PIGPEN (`CHUỒNG HEO`) — SOFT BEZIER STINK WAVES + MANURE + EMPTY STATES!
// ============================================================================
export function drawPigpen(ctx, centerX, w, time, opts = {}) {
  const {
    revealP = 1.0,
    pigMode = "happy", // "happy" | "poisoned" | "inflate" | "dying" | "empty_sold" | "empty_fever"
    inflateP = 0,
    ghostP = 0,
    manurePile = 0.0,
    stinkMix = 0.0,
  } = opts;
  if (revealP <= 0.02) return;
  const s = easeOutBack(clamp(revealP, 0, 1), 1.35);

  ctx.save();
  ctx.translate(centerX, GROUND_Y);
  ctx.scale(s, s);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  drawContactShadow(ctx, 0, 2, w * 0.52, 9, 0.2);

  // Textured rustic masonry brick back wall (`drawBrickSurface`)!
  drawBrickSurface(ctx, -w / 2 + 10, -96, w - 20, 96, {
    baseColor: "#D6B792",
    altColor: "#C6A47E",
    lightColor: "#E2C6A4",
    brickW: 22,
    brickH: 11,
    radius: 2,
  });

  // Sturdy wooden support posts with grain (`drawWoodPlanks`)
  for (const px of [-w / 2 + 5, w / 2 - 15]) {
    drawWoodPlanks(ctx, px, -134, 10, 134, {
      color: "#8C582B",
      altColor: "#7A4B23",
      lightColor: "#9E6737",
      vertical: true,
      count: 2,
      radius: 2,
    });
  }

  // Layer 2: Pigs OR Empty pen!
  if (pigMode === "empty_fever") {
    ctx.save();
    ctx.strokeStyle = "rgba(250, 245, 234, 0.72)";
    ctx.lineWidth = 1.8;
    const wx = w / 2 - 16;
    const wy = -122;
    for (const [dx, dy] of [[-40, 0], [-34, 20], [-20, 34], [0, 40]]) {
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + dx, wy + dy);
      ctx.stroke();
    }
    for (const r of [14, 25, 36]) {
      ctx.beginPath();
      ctx.arc(wx, wy, r, Math.PI * 0.5, Math.PI);
      ctx.stroke();
    }
    ctx.restore();
  } else if (pigMode !== "empty_sold") {
    drawExpressivePig(ctx, -56, -38, 0.9, time, { mode: pigMode, inflateP, ghostP, phase: 0 });
    drawExpressivePig(ctx, 2, -38, 0.92, time, { mode: pigMode, inflateP, ghostP, phase: 1.7 });
    drawExpressivePig(ctx, 60, -38, 0.9, time, { mode: pigMode, inflateP, ghostP, phase: 3.1 });
  }

  // Layer 3: Metal feed trough
  ctx.fillStyle = "#919DA6";
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 16, -22, w - 32, 22, 6);
  ctx.fill();
  ctx.stroke();

  // Rich brown manure mounds beneath pen + SOFT S-CURVE BEZIER STINK WAVES (ZERO straight bars!)
  if (manurePile > 0.05) {
    const mp = clamp(manurePile, 0, 1.25);
    ctx.save();
    ctx.fillStyle = "#694121";
    for (const mx of [-48, 14, 76]) {
      ctx.beginPath();
      ctx.moveTo(mx - 32 * mp, 2);
      ctx.quadraticCurveTo(mx, -42 * mp, mx + 32 * mp, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    if (stinkMix > 0.15) {
      drawOrganicOdorWaves(ctx, 10, -34, time, {
        color: "#7BB336",
        count: 3,
        height: 82,
        spread: 105,
        alpha: 0.85 * stinkMix,
      });
    }
    ctx.restore();
  }

  // Fish-scale terracotta tiled roof (`drawTiledRoof`) with ridge beam & eaves drop shadow!
  drawTiledRoof(ctx, -w / 2 - 14, -170, w + 28, 44, {
    color: "#D95D39",
    shadeColor: "#B64526",
    highlightColor: "#EE7D57",
    rows: 4,
    slope: 18,
    ridge: true,
  });
  ctx.restore();
}

// ============================================================================
// SPIKY PURPLE BIOLOGICAL SWINE-FEVER VIRUS SWARM (`51.4..53.2s`)!
// ============================================================================
export function drawPurpleViruses(ctx, centerX, time, activeP) {
  if (activeP <= 0.02) return;
  const a = clamp(activeP, 0, 1);
  ctx.save();
  ctx.globalAlpha = a;

  const viruses = [
    [-95, -135, 13, 0.0],
    [-40, -155, 15, 0.9],
    [25, -145, 14, 1.8],
    [88, -130, 12, 2.7],
    [-65, -82, 14, 3.6],
    [0, -95, 16, 4.5],
    [62, -78, 13, 5.4],
  ];
  for (let i = 0; i < viruses.length; i++) {
    const [ox, oy, r, ph] = viruses[i];
    const vx = centerX + ox + Math.sin(time * 5.2 + ph) * 14;
    const vy = GROUND_Y + oy + Math.cos(time * 4.6 + ph) * 10 + (1 - a) * -45;
    drawMicrobe(ctx, vx, vy, r, time, { type: "virus", color: "#8C3FD9", phase: ph });
  }
  ctx.restore();
}

// ============================================================================
// VISITING GRANDSON WORKER (`CON CHÁU VỀ`) & BAMBOO TOFU SHOULDER POLE
// ============================================================================
export function drawGrandsonWorker(ctx, x, footY, time, digging = true) {
  const dig = digging ? Math.sin(time * 9.0) : 0;
  ctx.save();
  ctx.translate(x, footY);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  drawContactShadow(ctx, 0, 1, 24, 6, 0.22);

  ctx.fillStyle = "#3E4A59";
  ctx.beginPath();
  ctx.roundRect(-13, -48, 11, 44, 4);
  ctx.roundRect(2, -48, 11, 44, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#8C6540";
  ctx.beginPath();
  ctx.roundRect(-19, -98, 38, 54, 15);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = CEL_SHADOW;
  ctx.fillRect(-20, -100, 12, 58);
  ctx.restore();
  ctx.stroke();

  ctx.fillStyle = "#F7C9A5";
  ctx.fillRect(-5, -108, 10, 12);
  ctx.strokeRect(-5, -108, 10, 12);
  ctx.beginPath();
  ctx.arc(0, -124, 18.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(-6, -124, 2.4, 0, Math.PI * 2);
  ctx.arc(6, -124, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -117, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  ctx.fillStyle = "#E8CE82";
  ctx.beginPath();
  ctx.moveTo(-29, -133);
  ctx.lineTo(0, -158);
  ctx.lineTo(29, -133);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.translate(16, -86);
  ctx.rotate(0.42 - dig * 0.48);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 11.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(24, 14);
  ctx.stroke();
  ctx.strokeStyle = "#8C6540";
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.fillStyle = "#C9964D";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(14, 10, 56, 7, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#91A3AD";
  ctx.beginPath();
  ctx.roundRect(66, 4, 20, 18, [3, 8, 8, 3]);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

export function drawTofuShoulderPole(ctx, ongX, ongY, time) {
  const sway = Math.sin(time * 9) * 3.5;
  ctx.save();
  ctx.translate(ongX, ongY - 96);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 10.5;
  ctx.beginPath();
  ctx.moveTo(-72, 8 + sway * 0.5);
  ctx.quadraticCurveTo(0, -10, 72, 8 - sway * 0.5);
  ctx.stroke();
  ctx.strokeStyle = "#D4A359";
  ctx.lineWidth = 5.5;
  ctx.stroke();

  ctx.strokeStyle = OUTLINE;
  for (const [bx, byOff] of [[-68, sway * 0.5], [68, -sway * 0.5]]) {
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(bx, 8 + byOff);
    ctx.lineTo(bx - 16, 44 + byOff);
    ctx.moveTo(bx, 8 + byOff);
    ctx.lineTo(bx + 16, 44 + byOff);
    ctx.stroke();

    ctx.lineWidth = STROKE_W;
    ctx.fillStyle = "#FFFDF8";
    for (const [tx, ty] of [[-12, 34], [2, 34], [-6, 23]]) {
      ctx.beginPath();
      ctx.roundRect(bx + tx, ty + byOff, 14, 11, 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "#CFA05A";
    ctx.beginPath();
    ctx.moveTo(bx - 22, 44 + byOff);
    ctx.lineTo(bx + 22, 44 + byOff);
    ctx.lineTo(bx + 16, 62 + byOff);
    ctx.lineTo(bx - 16, 62 + byOff);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// UNIFIED CUTAWAY SOIL + SINGLE CLEAN BIOGAS PIPE + DROPPING MANURE + DEAD FISH IN BLACK DITCH!
// ============================================================================
export function drawTofuWorkshopTerrain(ctx, theme, time, opts = {}) {
  const {
    biogasDigP = 0.0, // 0..1 physical top-down excavation reveal synced to shovel!
    biogasFadeOut = 1.0, // 1..0 clean exit at final loop
    diggingActive = false,
    manureDropping = 0.0,
    gasFlowActive = 0.0,
    ditchPolluted = 0.0,
    manureRunoff = 0.0,
  } = opts;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const deepBottom = CANVAS_H + 1150;

  // 1. Warm 3-tone Cutaway Earth
  const eGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 420);
  eGrad.addColorStop(0, theme.nightMix > 0.35 ? "#6E482E" : "#B07043");
  eGrad.addColorStop(0.6, theme.nightMix > 0.35 ? "#5D3B25" : "#9E6239");
  eGrad.addColorStop(1, theme.nightMix > 0.35 ? "#472C1B" : "#7D4A2B");
  ctx.fillStyle = eGrad;
  ctx.fillRect(0, GROUND_Y, 2750, deepBottom);

  for (const pb of SOIL_PEBBLES) {
    ctx.fillStyle = pb.light ? "rgba(218, 174, 134, 0.36)" : "rgba(116, 70, 38, 0.34)";
    ctx.beginPath();
    ctx.ellipse(pb.x, pb.y, pb.rx, pb.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Organic scalloped grass turf edge (`drawOrganicGrassEdge` — ZERO straight flat cut!)
  drawOrganicGrassEdge(ctx, 0, 2750, GROUND_Y, theme, 808, [[DITCH.x0 + 4, DITCH.x1 - 4]]);

  // 2. VILLAGE DITCH CUTAWAY (`con mương`) — WITH 2 TILTED BELLY-UP X-EYE DEAD FISH!
  const traceDitch = () => {
    ctx.beginPath();
    ctx.moveTo(DITCH.x0, GROUND_Y);
    ctx.quadraticCurveTo(DITCH.x0 + 24, DITCH.bedY, DITCH.cx, DITCH.bedY);
    ctx.quadraticCurveTo(DITCH.x1 - 24, DITCH.bedY, DITCH.x1, GROUND_Y);
    ctx.closePath();
  };
  ctx.save();
  traceDitch();
  ctx.clip();
  const dp = clamp(ditchPolluted, 0, 1);
  const wGrad = ctx.createLinearGradient(0, GROUND_Y + 14, 0, DITCH.bedY);
  wGrad.addColorStop(0, dp > 0.35 ? "#2B2E25" : "#57B9DC");
  wGrad.addColorStop(1, dp > 0.35 ? "#171A15" : "#3489AE");
  ctx.fillStyle = wGrad;
  ctx.fillRect(DITCH.x0 - 8, GROUND_Y + 14, DITCH.w + 16, DITCH.bedY - GROUND_Y);

  if (dp > 0.35) {
    // Toxic bubbles
    ctx.fillStyle = "rgba(136, 174, 62, 0.72)";
    for (let b = 0; b < 5; b++) {
      const bp = (time * 1.1 + b * 0.2) % 1;
      ctx.beginPath();
      ctx.arc(DITCH.x0 + 36 + b * 46, lerp(DITCH.bedY - 22, GROUND_Y + 26, bp), 5.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // 2 Pale TILTED Belly-Up Dead Fish with prominent curved bellies & bold X eyes!
    for (const [fx, dir, ph, tilt] of [[DITCH.cx - 48, 1, 0, -0.34], [DITCH.cx + 44, -1, 1.8, -0.28]]) {
      const bob = Math.sin(time * 2.8 + ph) * 2.5;
      ctx.save();
      ctx.translate(fx, GROUND_Y + 24 + bob);
      ctx.scale(dir, -1); // Belly UP!
      ctx.rotate(tilt); // Visibly tilted dead floating angle!
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      // Drooping dorsal fin pointing DOWN into dark water
      ctx.fillStyle = "#9BAAB2";
      ctx.beginPath();
      ctx.moveTo(-6, -9);
      ctx.lineTo(4, -17);
      ctx.lineTo(10, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Pale bloated belly body
      ctx.fillStyle = "#DCE6EB";
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.clip();
      // Bright pale floating belly highlight (top in flipped coords -> visually on top surface!)
      ctx.fillStyle = "#F5FAFC";
      ctx.beginPath();
      ctx.ellipse(2, 6, 18, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.stroke();
      // Forked tail fin
      ctx.fillStyle = "#B6C5CC";
      ctx.beginPath();
      ctx.moveTo(-20, 0);
      ctx.lineTo(-32, -10);
      ctx.lineTo(-27, 0);
      ctx.lineTo(-32, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Bold crisp X dead eye!
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(8, -5);
      ctx.lineTo(15, 2);
      ctx.moveTo(15, -5);
      ctx.lineTo(8, 2);
      ctx.stroke();
      // Open gasping mouth
      ctx.beginPath();
      ctx.arc(20, 1, 3.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  } else {
    ctx.strokeStyle = "rgba(225, 250, 255, 0.75)";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(DITCH.x0, GROUND_Y + 18);
    for (let x = DITCH.x0; x <= DITCH.x1; x += 26) {
      ctx.lineTo(x, GROUND_Y + 18 + Math.sin(x * 0.05 + time * 4) * 2.5);
    }
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  traceDitch();
  ctx.stroke();

  // Organic winding dark wastewater stream & mud puddles flowing from pigpen into Ditch (ZERO plank look!)
  if (manureRunoff > 0.05) {
    ctx.save();
    ctx.globalAlpha = clamp(manureRunoff, 0, 1);
    const wave = Math.sin(time * 5.0) * 3;
    // Soft pooling dark sludge along grass bank
    ctx.fillStyle = "rgba(62, 40, 20, 0.78)";
    ctx.beginPath();
    ctx.ellipse(1715, GROUND_Y + 7, 34, 6.5, 0.06, 0, Math.PI * 2);
    ctx.ellipse(1772, GROUND_Y + 11, 28, 7.0, 0.14, 0, Math.PI * 2);
    ctx.fill();
    // Winding multi-layered organic liquid trickle pouring over ditch rim (NO harsh black outline!)
    ctx.strokeStyle = "#4D3219";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(PIGPEN_2.x + 56, GROUND_Y + 5);
    ctx.bezierCurveTo(1725, GROUND_Y + 12 + wave, 1770, GROUND_Y + 4 - wave, DITCH.x0 + 22, GROUND_Y + 26);
    ctx.stroke();
    ctx.strokeStyle = "#2E2114";
    ctx.lineWidth = 6.5;
    ctx.setLineDash([10, 9]);
    ctx.lineDashOffset = -(time * 95) % 19;
    ctx.stroke();
    ctx.setLineDash([]);
    // Dripping sludge droplets falling into black ditch surface
    ctx.fillStyle = "#3A2614";
    for (let d = 0; d < 3; d++) {
      const dp2 = (time * 2.1 + d * 0.33) % 1;
      ctx.beginPath();
      ctx.ellipse(DITCH.x0 + 18 + d * 7, lerp(GROUND_Y + 14, GROUND_Y + 34, dp2), 3.4, 5.0, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 3. REAL SHOVEL-DUG UNDERGROUND BIOGAS DOME (Top-down `ctx.clip()` pit excavation + Radial Red Bricks + Spiky Green Microbes!)
  if (biogasDigP > 0.02 && biogasFadeOut > 0.02) {
    const dig = easeOutQuart(clamp(biogasDigP, 0, 1));
    const pitDepth = dig * (BIOGAS.y + BIOGAS.ry * 0.85 - (GROUND_Y - 12));

    ctx.save();
    ctx.globalAlpha = clamp(biogasFadeOut, 0, 1);

    // Clip underground cavity progressively downward from GROUND_Y as grandson digs!
    ctx.save();
    if (dig < 0.99) {
      ctx.beginPath();
      ctx.rect(680, GROUND_Y - 18, 920, pitDepth + 14);
      ctx.clip();
    }

    // Dark freshly-excavated soil cavity outline behind dome
    ctx.fillStyle = "#4A2D18";
    ctx.beginPath();
    ctx.ellipse(BIOGAS.x, BIOGAS.y + 4, BIOGAS.rx + 18, BIOGAS.ry + 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // A. Right Sloping Gray Inlet Chute from Pigpen (`1456, GROUND_Y` -> Dome Right)
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(1456, GROUND_Y - 2);
    ctx.lineTo(BIOGAS.x + BIOGAS.rx - 10, BIOGAS.y - 6);
    ctx.stroke();
    ctx.strokeStyle = "#8C959C";
    ctx.lineWidth = 15;
    ctx.stroke();

    // Distinct brown manure pellets falling straight DOWN inlet chute into dome!
    if (manureDropping > 0.05) {
      ctx.fillStyle = "#6B4121";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      for (let m = 0; m < 4; m++) {
        const u = (time * 1.15 + m * 0.25) % 1;
        const mx = lerp(1455, BIOGAS.x + BIOGAS.rx - 18, u);
        const my = lerp(GROUND_Y + 6, BIOGAS.y + 8, u);
        ctx.beginPath();
        ctx.ellipse(mx, my, 8.5, 6.2, u * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // B. ONE SINGLE CLEAN CYAN GAS PIPE (`Dome Left -> Tofu Stove`)!
    if (dig > 0.55) {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 19;
      ctx.beginPath();
      ctx.moveTo(BIOGAS.x - BIOGAS.rx + 10, BIOGAS.y - 24);
      ctx.lineTo(TOFU_HUT.cauldronX, BIOGAS.y - 24);
      ctx.lineTo(TOFU_HUT.cauldronX, GROUND_Y - 12);
      ctx.stroke();
      ctx.strokeStyle = gasFlowActive > 0.1 ? "#3CBEE6" : "#80949E";
      ctx.lineWidth = 12;
      ctx.stroke();

      if (gasFlowActive > 0.1) {
        ctx.strokeStyle = "#E0FAFF";
        ctx.lineWidth = 4.6;
        ctx.setLineDash([12, 14]);
        ctx.lineDashOffset = (time * 165) % 26;
        ctx.beginPath();
        ctx.moveTo(BIOGAS.x - BIOGAS.rx + 10, BIOGAS.y - 24);
        ctx.lineTo(TOFU_HUT.cauldronX, BIOGAS.y - 24);
        ctx.lineTo(TOFU_HUT.cauldronX, GROUND_Y - 12);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // C. Domed Brick Biogas Chamber (`BIOGAS`) with Individual Radial Red Bricks + Biological Green Microbes!
    ctx.save();
    ctx.translate(BIOGAS.x, BIOGAS.y);
    const traceDome = () => {
      ctx.beginPath();
      ctx.moveTo(-BIOGAS.rx, BIOGAS.ry * 0.72);
      ctx.lineTo(-BIOGAS.rx, -4);
      ctx.quadraticCurveTo(-BIOGAS.rx, -BIOGAS.ry, 0, -BIOGAS.ry);
      ctx.quadraticCurveTo(BIOGAS.rx, -BIOGAS.ry, BIOGAS.rx, -4);
      ctx.lineTo(BIOGAS.rx, BIOGAS.ry * 0.72);
      ctx.closePath();
    };
    traceDome();
    ctx.fillStyle = "#5E3D22";
    ctx.fill();

    ctx.save();
    traceDome();
    ctx.clip();
    // Methane golden gas dome headspace
    ctx.fillStyle = "#EBC85B";
    ctx.fillRect(-BIOGAS.rx, -BIOGAS.ry, BIOGAS.rx * 2, BIOGAS.ry * 0.92);
    // Manure slurry layer at bottom
    ctx.fillStyle = "#5C3A1D";
    ctx.fillRect(-BIOGAS.rx, -6, BIOGAS.rx * 2, BIOGAS.ry);

    // Rising golden methane gas bubbles!
    ctx.fillStyle = "#FFF7BD";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    for (let b = 0; b < 7; b++) {
      const bp = (time * 0.9 + b * 0.14) % 1;
      const bx = (b - 3) * 24 + Math.sin(time * 5 + b) * 5;
      const by = lerp(2, -BIOGAS.ry + 12, bp);
      ctx.beginPath();
      ctx.arc(bx, by, 4.0 + (b % 2) * 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 7 Biological Spiky Green Anaerobic Microbes (`drawMicrobe` — ZERO pastel smiley emojis!)
    const bacColors = ["#52C45A", "#6CD656", "#3FAF58", "#7BE060", "#49B854", "#63CF5C", "#42AD52"];
    for (let i = 0; i < bacColors.length; i++) {
      const bx = -72 + i * 24 + Math.sin(time * 4.5 + i * 1.4) * 5;
      const by = 12 + (i % 2) * 14 + Math.cos(time * 4.8 + i) * 3.5;
      drawMicrobe(ctx, bx, by, 7.6, time, { type: "bacteria", color: bacColors[i], phase: i * 1.1 });
    }
    ctx.restore();
    ctx.restore();

    // Individual radial terracotta bricks built around the dome arch (`drawBrickSurface arched: true`)!
    drawBrickSurface(ctx, BIOGAS.x, BIOGAS.y, 0, 0, {
      baseColor: "#C95D3E",
      altColor: "#B04A2E",
      lightColor: "#DC7252",
      arched: true,
      archRx: BIOGAS.rx,
      archRy: BIOGAS.ry,
    });

    ctx.restore(); // end excavation clip

    // Flying brown dirt clods tossed up by grandson's shovel while actively digging!
    if (diggingActive && dig < 0.96) {
      ctx.save();
      ctx.fillStyle = "#7D4A2B";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.0;
      // Growing excavated soil mound right beside pit rim
      const moundH = 14 + dig * 22;
      ctx.beginPath();
      ctx.moveTo(1505, GROUND_Y + 2);
      ctx.quadraticCurveTo(1542, GROUND_Y - moundH, 1582, GROUND_Y + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Flying clods arcing out from pit toward mound!
      for (let c = 0; c < 4; c++) {
        const u = (time * 2.2 + c * 0.25) % 1;
        const cx = lerp(1468, 1532 + c * 10, u);
        const cy = lerp(GROUND_Y - 6, GROUND_Y - 10, u) - Math.sin(u * Math.PI) * (42 + c * 8);
        ctx.beginPath();
        ctx.ellipse(cx, cy, 6.2, 4.4, u * 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();
}

// ============================================================================
// GOLD COINS BURST + COIN PILE AT FEET (ZERO OVERLAP WITH FACES!)
// ============================================================================
export function drawGoldCoinsBurst(ctx, cx, cy, time, active) {
  if (!active) return;
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 6; i++) {
    const u = (time * 0.95 + i * 0.17) % 1;
    const x = cx + (i - 2.5) * 42 + Math.sin(u * 8 + i) * 8;
    const y = cy - u * 105;
    ctx.save();
    ctx.globalAlpha = clamp((1 - u) * 1.6, 0, 1);
    ctx.translate(x, y);
    ctx.fillStyle = "#FFD13B";
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#8C5418";
    ctx.font = "900 15px 'Nunito', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("đ", 0, 1);
    ctx.restore();
  }
  ctx.restore();
}

export function drawGoldCoinPileAtFeet(ctx, cx, groundY, buildP, fadeOutA, time, sourceX = 1330) {
  if (buildP <= 0.02 || fadeOutA <= 0.02) return;
  const p = easeOutBack(clamp(buildP, 0, 1), 1.25);
  ctx.save();
  ctx.globalAlpha = clamp(fadeOutA, 0, 1);
  ctx.translate(cx, groundY);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;

  // Stable monotonically growing golden coin pyramid at Ông & Bà's feet (NEVER shrinks while coins fall!)
  const rows = [
    [-42, -8], [-21, -8], [0, -8], [21, -8], [42, -8],
    [-31, -24], [-10, -24], [11, -24], [32, -24],
    [-20, -40], [0, -40], [20, -40],
    [-10, -54], [10, -54],
  ];
  const cnt = Math.round(rows.length * clamp(buildP * 1.25, 0, 1));
  for (let i = 0; i < cnt; i++) {
    const [rx, ry] = rows[i];
    ctx.fillStyle = i % 2 === 0 ? "#FFD13B" : "#F5B82E";
    ctx.beginPath();
    ctx.arc(rx, ry, 11.5 * Math.min(1, p), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#8C5418";
    ctx.font = "900 12px 'Nunito', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("đ", rx, ry + 1);
  }

  // Sparkling gold coins arcing cleanly OUT of the sold empty pen onto the stable pile at Ông & Bà's feet!
  if (fadeOutA > 0.85) {
    const startDx = sourceX - cx;
    for (let f = 0; f < 4; f++) {
      const u = (time * 1.45 + f * 0.25) % 1;
      const fx = lerp(startDx + (f - 1.5) * 16, (f - 1.5) * 14, u);
      const fy = lerp(-68, -42, u) - Math.sin(u * Math.PI) * (72 + (f % 2) * 18);
      ctx.fillStyle = "#FFD13B";
      ctx.beginPath();
      ctx.arc(fx, fy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#8C5418";
      ctx.font = "900 11px 'Nunito', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("đ", fx, fy + 1);
    }
  }
  ctx.restore();
}

// ============================================================================
// CLOSED-LOOP WORLD OVERLAY: SINGLE CLEAN PIPE (ZERO DUPLICATE OVERLAPPING BLUE LINE!)
// ============================================================================
export function drawClosedLoopWorldOverlay(ctx, time, stage) {
  if (stage <= 0) return;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const drawLabelPill = (cx, cy, txt, bg) => {
    ctx.save();
    ctx.font = "900 22px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
    const w = ctx.measureText(txt).width + 32;
    ctx.fillStyle = bg;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, cy - 20, w, 40, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#2C221E";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(txt, cx, cy + 1);
    ctx.restore();
  };

  // Stage >= 1: Golden Upper Arc `BÃ ĐẬU` (Tofu Workshop -> Pigpen 1!)
  if (stage >= 1) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(915, GROUND_Y - 186);
    ctx.quadraticCurveTo(1125, GROUND_Y - 275, 1320, GROUND_Y - 176);
    ctx.stroke();
    ctx.strokeStyle = "#FFE066";
    ctx.lineWidth = 13;
    ctx.stroke();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 4.5;
    ctx.setLineDash([12, 14]);
    ctx.lineDashOffset = -(time * 140) % 26;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#FFE066";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(1334, GROUND_Y - 166);
    ctx.lineTo(1302, GROUND_Y - 190);
    ctx.lineTo(1296, GROUND_Y - 160);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawLabelPill(1122, GROUND_Y - 238, "BÃ ĐẬU", "#FFF1A8");
  }

  // Stage >= 2: Amber Chute `PHÂN` (Pigpen 1 -> Biogas Dome!)
  if (stage >= 2) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(1425, GROUND_Y - 30);
    ctx.quadraticCurveTo(1480, GROUND_Y + 38, 1448, BIOGAS.y - 16);
    ctx.stroke();
    ctx.strokeStyle = "#F0A848";
    ctx.lineWidth = 10;
    ctx.stroke();
    drawLabelPill(1434, GROUND_Y + 32, "PHÂN", "#FFE0A8");
  }

  // Stage >= 3: Clean `KHÍ ĐỐT` pill + bright upward arrowhead directly ON the ONE existing cyan underground pipe!
  if (stage >= 3) {
    ctx.fillStyle = "#38C8F5";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(TOFU_HUT.cauldronX, GROUND_Y + 4);
    ctx.lineTo(TOFU_HUT.cauldronX - 15, GROUND_Y + 32);
    ctx.lineTo(TOFU_HUT.cauldronX + 15, GROUND_Y + 32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawLabelPill(990, BIOGAS.y - 24, "KHÍ ĐỐT", "#BCEFFF");
  }
  ctx.restore();
}

// ============================================================================
// SCREEN-SPACE GAGS: 6-COIN DEDUCTION (`00:10-00:13`), GIANT `?` BUBBLE (`00:43-00:44`), NIGHT STARS/MOON (`00:03`)
// ============================================================================
export function drawSixCoinsDeductionGag(ctx, time, localT, outAlpha) {
  if (outAlpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = clamp(outAlpha, 0, 1);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.0;
  ctx.lineCap = "round";

  const drawCoin = (cx, cy, r = 24) => {
    ctx.fillStyle = "#FFD13B";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#8C5418";
    ctx.font = `900 ${Math.round(r * 1.05)}px 'Nunito', sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("đ", cx, cy + 1);
  };

  const drawTag = (cx, cy, label, bg, pop) => {
    if (pop <= 0.02) return;
    const s = easeOutBack(clamp(pop, 0, 1), 1.4);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.fillStyle = bg;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-84, -24, 168, 48, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 23px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 0, 1);
    ctx.restore();
  };

  // Left coral `TIỀN ĐẬU` & Right amber `TIỀN CỦI` deduction tags!
  const pDau = clamp((localT - 0.65) / 0.35, 0, 1);
  const pCui = clamp((localT - 1.35) / 0.35, 0, 1);
  drawTag(168, 300, "TIỀN ĐẬU", "#E85A4A", pDau);
  drawTag(552, 300, "TIỀN CỦI", "#E89A32", pCui);

  // 6 Gold Coins starting neatly in a row (`y = 390`) -> 3 fly into TIỀN ĐẬU, 2 fly into TIỀN CỦI, 1 lonely coin bounces down!
  const rowXs = [155, 237, 319, 401, 483, 565];
  const appearP = easeOutBack(clamp(localT / 0.35, 0, 1), 1.4);

  for (let i = 0; i < 6; i++) {
    let x = rowXs[i];
    let y = 395;
    let alpha = 1.0;
    let coinR = 23;

    if (i < 3) {
      // Coins 0, 1, 2 zip swiftly into 3 neat docked slots right under left `TIỀN ĐẬU` tag (`-3`)!
      const tFly = clamp((localT - (0.8 + i * 0.14)) / 0.38, 0, 1);
      if (tFly > 0) {
        const e = easeOutCubic(tFly);
        x = lerp(rowXs[i], 130 + i * 38, e);
        y = lerp(395, 346, e) - Math.sin(e * Math.PI) * 28;
        coinR = lerp(23, 17, e);
        alpha = lerp(1.0, 0.72, e);
      }
    } else if (i < 5) {
      // Coins 3, 4 zip swiftly into 2 neat docked slots right under right `TIỀN CỦI` tag (`-2`)!
      const tFly = clamp((localT - (1.5 + (i - 3) * 0.16)) / 0.38, 0, 1);
      if (tFly > 0) {
        const e = easeOutCubic(tFly);
        x = lerp(rowXs[i], 532 + (i - 3) * 40, e);
        y = lerp(395, 346, e) - Math.sin(e * Math.PI) * 28;
        coinR = lerp(23, 17, e);
        alpha = lerp(1.0, 0.72, e);
      }
    } else {
      // Coin 5 — THE ONE LONELY SURVIVING COIN slides center & drops with a sad little keng bounce!
      const tDrop = clamp((localT - 2.05) / 0.55, 0, 1);
      x = lerp(rowXs[5], CANVAS_W / 2, easeOutCubic(tDrop));
      const bounce = Math.abs(Math.sin(tDrop * Math.PI * 2.5)) * (1 - tDrop) * 28;
      y = lerp(395, 442, easeOutQuart(tDrop)) - bounce;
      coinR = localT > 2.2 ? 27 : 23;
    }

    if (alpha > 0.02) {
      ctx.save();
      ctx.globalAlpha *= alpha;
      ctx.translate(x, y);
      ctx.scale(appearP, appearP);
      drawCoin(0, 0, coinR);
      ctx.restore();
    }
  }
  ctx.restore();
}

export function drawQuestionThoughtBubble(ctx, time, popP) {
  if (popP <= 0.02) return;
  const s = easeOutBack(clamp(popP, 0, 1), 1.55);
  const bob = Math.sin(time * 9) * 5;
  ctx.save();
  ctx.translate(CANVAS_W / 2, 330 + bob);
  ctx.scale(s, s);
  ctx.globalAlpha = clamp(popP * 2.4, 0, 1);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.8;

  // Fluffy comic thought cloud
  ctx.fillStyle = CREAM_WHITE;
  ctx.beginPath();
  ctx.arc(-44, 6, 36, 0, Math.PI * 2);
  ctx.arc(44, 6, 36, 0, Math.PI * 2);
  ctx.arc(0, -18, 46, 0, Math.PI * 2);
  ctx.arc(0, 18, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = CREAM_WHITE;
  ctx.beginPath();
  ctx.ellipse(0, 4, 66, 36, 0, 0, Math.PI * 2);
  ctx.fill();

  // Giant bold golden `?`!
  ctx.font = "900 84px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = 10;
  ctx.strokeStyle = OUTLINE;
  ctx.strokeText("?", 0, 6);
  ctx.fillStyle = "#FFD13B";
  ctx.fillText("?", 0, 6);
  ctx.restore();
}

export function drawNightStarsMoonTofu(ctx, time, nightMix) {
  if (nightMix <= 0.1) return;
  const a = clamp((nightMix - 0.1) / 0.6, 0, 1);
  ctx.save();
  ctx.globalAlpha = a;
  for (const st of DAWN_STARS) {
    const tw = 0.45 + 0.55 * Math.sin(time * 3.8 + st.phase);
    ctx.fillStyle = `rgba(255, 250, 224, ${(tw * a).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.fill();
  }
  const mx = 618;
  const my = 96;
  const mg = ctx.createRadialGradient(mx, my, 18, mx, my, 82);
  mg.addColorStop(0, "rgba(255, 240, 168, 0.34)");
  mg.addColorStop(1, "rgba(255, 240, 168, 0)");
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.arc(mx, my, 82, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(mx, my);
  ctx.rotate(-0.32);
  ctx.fillStyle = "#FCE98B";
  ctx.beginPath();
  ctx.arc(0, 0, 32, -0.72 * Math.PI, 0.72 * Math.PI, false);
  const tipX = Math.cos(-0.72 * Math.PI) * 32;
  const tipY = Math.sin(-0.72 * Math.PI) * 32;
  ctx.quadraticCurveTo(26, 0, tipX, tipY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.restore();
}
