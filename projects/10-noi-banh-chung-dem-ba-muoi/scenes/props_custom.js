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
  EASE_POP_IN,
  EASE_POP_OUT,
  mulberry32,
} from "../../../src/engine/math.js";
import { drawBentArm, getOngHandPos } from "../../../src/assets/characters.js";
import {
  drawTiledRoof,
  drawBrickSurface,
  drawWoodPlanks,
  drawOrganicGrassEdge,
  drawBackdropBananaAndFoliage,
  drawOrganicOdorWaves,
} from "../../../src/assets/textures.js";

// ============================================================================
// COMPRESSED NORTHERN TET BÁNH CHƯNG COURTYARD (`x = 560..1640`, 1080px!)
// ============================================================================
export const TABLE_X = 760;
export const POT_X = 1105;
export const PRESS_X = 1445;

const SOIL_PEBBLES = (() => {
  const rng = mulberry32(10101);
  const arr = [];
  for (let i = 0; i < 120; i++) {
    arr.push({
      x: 100 + rng() * 2200,
      y: GROUND_Y + 40 + rng() * 980,
      rx: 5 + rng() * 8.5,
      ry: 3.5 + rng() * 5.5,
      light: rng() > 0.45,
    });
  }
  return arr;
})();

const TET_NIGHT_STARS = (() => {
  const rng = mulberry32(10303);
  const arr = [];
  for (let i = 0; i < 36; i++) {
    arr.push({
      x: 24 + rng() * (CANVAS_W - 48),
      y: 22 + rng() * 410,
      r: 1.6 + rng() * 2.1,
      phase: rng() * 6.28,
    });
  }
  return arr;
})();

// ============================================================================
// 1. NIGHT SKY STARS & TRUE 2-ARC VECTOR CRESCENT MOON (`Đêm Ba Mươi`)
// ============================================================================
export function drawNightStarsMoonTet(ctx, time, nightMix) {
  if (nightMix <= 0.1) return;
  const a = clamp((nightMix - 0.1) / 0.55, 0, 1);
  ctx.save();
  ctx.globalAlpha = a;
  for (const st of TET_NIGHT_STARS) {
    const tw = 0.45 + 0.55 * Math.sin(time * 3.8 + st.phase);
    ctx.fillStyle = `rgba(255, 250, 224, ${(tw * a).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.fill();
  }
  const mx = 612;
  const my = 96;
  const mg = ctx.createRadialGradient(mx, my, 16, mx, my, 80);
  mg.addColorStop(0, "rgba(255, 240, 168, 0.36)");
  mg.addColorStop(1, "rgba(255, 240, 168, 0)");
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.arc(mx, my, 80, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(mx, my);
  ctx.rotate(-0.32);
  ctx.fillStyle = "#FCE98B";
  ctx.beginPath();
  ctx.arc(0, 0, 30, -0.72 * Math.PI, 0.72 * Math.PI, false);
  const tipX = Math.cos(-0.72 * Math.PI) * 30;
  const tipY = Math.sin(-0.72 * Math.PI) * 30;
  ctx.quadraticCurveTo(24, 0, tipX, tipY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

// ============================================================================
// 2. NORTHERN TET COURTYARD BACKDROP (TILED BRICK HOUSE + PEACH BLOSSOMS + BANANA GROVES)
// ============================================================================
export function drawNorthernTetBackdrop(ctx, time, nightMix = 0) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Tall lush banana groves & village shrubs framing both flanks (`drawBackdropBananaAndFoliage`)
  for (const [gx, sc, sd] of [
    [520, 1.15, 11],
    [645, 0.98, 22],
    [1560, 1.05, 33],
    [1705, 1.16, 44],
  ]) {
    drawBackdropBananaAndFoliage(ctx, gx, GROUND_Y, sc, sd, time);
  }

  // Warm Northern bamboo fence
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.fillStyle = "#CFA05A";
  for (const ry of [GROUND_Y - 46, GROUND_Y - 22]) {
    ctx.fillRect(420, ry, 1440, 6);
    ctx.strokeRect(420, ry, 1440, 6);
  }
  for (let fx = 420; fx <= 1860; fx += 58) {
    ctx.fillStyle = "#D9AC66";
    ctx.beginPath();
    ctx.roundRect(fx - 4, GROUND_Y - 58, 8, 58, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Traditional Northern 3-Bay Brick Village House centered warmly behind the courtyard (`POT_X = 1105`)!
  const hw = 430;
  const hx = POT_X;
  drawContactShadow(ctx, hx, GROUND_Y + 2, hw * 0.51, 9, 0.2);

  // Masonry brick wall (`drawBrickSurface`)
  drawBrickSurface(ctx, hx - hw / 2 + 12, GROUND_Y - 162, hw - 24, 162, {
    baseColor: "#E8D4B2",
    altColor: "#DAC29C",
    lightColor: "#F2E2C4",
    brickW: 26,
    brickH: 13,
    radius: 3,
  });

  // Sturdy wooden veranda pillars (`drawWoodPlanks`)
  for (const px of [hx - hw / 2 + 8, hx - 74, hx + 64, hx + hw / 2 - 18]) {
    drawWoodPlanks(ctx, px, GROUND_Y - 164, 10, 164, {
      color: "#855028",
      altColor: "#754420",
      lightColor: "#985E32",
      vertical: true,
      count: 2,
      radius: 2,
    });
  }

  // Central Wooden Double Door (`drawWoodPlanks`)
  drawWoodPlanks(ctx, hx - 52, GROUND_Y - 114, 104, 114, {
    color: "#9E6332",
    altColor: "#8D5628",
    lightColor: "#B07340",
    vertical: true,
    count: 6,
    radius: 3,
  });

  // Warm glowing side windows at night!
  for (const wx of [hx - 142, hx + 142]) {
    ctx.fillStyle = "#855028";
    ctx.fillRect(wx - 24, GROUND_Y - 118, 48, 44);
    ctx.strokeRect(wx - 24, GROUND_Y - 118, 48, 44);
    ctx.fillStyle = nightMix > 0.35 ? "#FFD86B" : "#BCE6FA";
    ctx.fillRect(wx - 20, GROUND_Y - 114, 40, 36);
    ctx.strokeRect(wx - 20, GROUND_Y - 114, 40, 36);
    ctx.beginPath();
    ctx.moveTo(wx, GROUND_Y - 114);
    ctx.lineTo(wx, GROUND_Y - 78);
    ctx.moveTo(wx - 20, GROUND_Y - 96);
    ctx.lineTo(wx + 20, GROUND_Y - 96);
    ctx.stroke();
  }

  // Festive Red Tet Couplets (`câu đối đỏ`) on veranda pillars!
  for (const dx of [-73, 65]) {
    ctx.fillStyle = "#D93829";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(hx + dx, GROUND_Y - 134, 12, 74, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFD859";
    for (let k = 0; k < 4; k++) {
      ctx.fillRect(hx + dx + 3, GROUND_Y - 125 + k * 15, 6, 6);
    }
  }

  // Swinging Red Tet Lantern with warm golden glow halo at night!
  const lSw = Math.sin(time * 2.5) * 3.5;
  if (nightMix > 0.25) {
    const lg = ctx.createRadialGradient(hx + lSw, GROUND_Y - 134, 6, hx + lSw, GROUND_Y - 134, 88);
    lg.addColorStop(0, `rgba(255, 198, 72, ${(0.55 * nightMix).toFixed(3)})`);
    lg.addColorStop(1, "rgba(255, 198, 72, 0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(hx + lSw, GROUND_Y - 134, 88, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(hx, GROUND_Y - 158);
  ctx.lineTo(hx + lSw, GROUND_Y - 142);
  ctx.stroke();
  ctx.fillStyle = "#E83F2E";
  ctx.beginPath();
  ctx.ellipse(hx + lSw, GROUND_Y - 134, 13, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FFD13B";
  ctx.fillRect(hx + lSw - 5, GROUND_Y - 145, 10, 3);
  ctx.fillRect(hx + lSw - 5, GROUND_Y - 124, 10, 3);

  // Red Fish-Scale Terracotta Tiled Roof (`drawTiledRoof`)
  drawTiledRoof(ctx, hx - hw / 2 - 18, GROUND_Y - 224, hw + 36, 64, {
    color: "#D95A36",
    shadeColor: "#B34222",
    highlightColor: "#EE7D56",
    rows: 4,
    slope: 28,
    ridge: true,
  });

  // Festive Northern Pink Peach Blossom Tree (`cây đào phai`) blooming right beside the house eaves (`x = 1368`)!
  ctx.save();
  ctx.translate(1365, GROUND_Y);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(4, -75, 14, -145);
  ctx.moveTo(6, -98);
  ctx.quadraticCurveTo(-24, -134, -44, -162);
  ctx.moveTo(10, -112);
  ctx.quadraticCurveTo(38, -142, 62, -166);
  ctx.stroke();
  ctx.strokeStyle = "#7D4E2B";
  ctx.lineWidth = 5.5;
  ctx.stroke();

  const blossoms = [
    [-44, -162], [-28, -144], [-14, -158], [6, -150], [18, -168],
    [34, -148], [52, -160], [64, -168], [26, -126], [-32, -126],
  ];
  for (let i = 0; i < blossoms.length; i++) {
    const [bx, by] = blossoms[i];
    const sw = Math.sin(time * 2.4 + i) * 1.8;
    ctx.fillStyle = i % 2 === 0 ? "#FF9CB8" : "#FFB8CE";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(bx + sw, by, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFE066";
    ctx.beginPath();
    ctx.arc(bx + sw, by, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

// ============================================================================
// 3. CUTAWAY EARTH & ORGANIC GRASS TURF
// ============================================================================
export function drawTetCourtyardTerrain(ctx, theme) {
  ctx.save();
  const eGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 420);
  eGrad.addColorStop(0, theme.nightMix > 0.35 ? "#6E482E" : "#B07043");
  eGrad.addColorStop(0.6, theme.nightMix > 0.35 ? "#5D3B25" : "#9E6239");
  eGrad.addColorStop(1, theme.nightMix > 0.35 ? "#472C1B" : "#7D4A2B");
  ctx.fillStyle = eGrad;
  ctx.fillRect(0, GROUND_Y, 2600, CANVAS_H + 1100);

  for (const pb of SOIL_PEBBLES) {
    ctx.fillStyle = pb.light ? "rgba(218, 174, 134, 0.36)" : "rgba(116, 70, 38, 0.34)";
    ctx.beginPath();
    ctx.ellipse(pb.x, pb.y, pb.rx, pb.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  drawOrganicGrassEdge(ctx, 0, 2600, GROUND_Y, theme, 1010, []);
  ctx.restore();
}

// ============================================================================
// 4. ICONIC BÁNH CHƯNG HELPER (WRAPPED / BURST / SOGGY / UNWRAPPED / 8-SLICE!)
// ============================================================================
export function drawBanhChung(ctx, x, y, size = 44, mode = "wrapped", time = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const h = size * 0.5;

  if (mode === "wrapped") {
    // Glossy emerald-green folded `lá dong` square cake with 4 neat golden `lạt giang` ties!
    ctx.fillStyle = "#3FA64C";
    ctx.beginPath();
    ctx.roundRect(-h, -h, size, size, 6);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "#2E8A3B";
    ctx.fillRect(-h, h * 0.35, size, h);
    // Subtle leaf diagonal fold crease
    ctx.strokeStyle = "rgba(20, 68, 28, 0.36)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-h, -h);
    ctx.lineTo(h, h);
    ctx.stroke();
    ctx.restore();
    ctx.stroke();

    // 4 neat golden bamboo ties (`lạt giang`)
    ctx.strokeStyle = "#F5D77A";
    ctx.lineWidth = 3.2;
    for (const off of [-h * 0.36, h * 0.36]) {
      ctx.beginPath();
      ctx.moveTo(off, -h);
      ctx.lineTo(off, h);
      ctx.moveTo(-h, off);
      ctx.lineTo(h, off);
      ctx.stroke();
    }
  } else if (mode === "burst_tight") {
    // Swollen over-tight cake with SNAPPED bamboo ties & mung beans / pork bursting out!
    const vib = Math.sin(time * 22) * 1.5;
    ctx.translate(vib, 0);
    ctx.fillStyle = "#3FA64C";
    ctx.beginPath();
    ctx.roundRect(-h * 1.12, -h * 1.08, size * 1.12, size * 1.08, 12);
    ctx.fill();
    ctx.stroke();
    // Bursting white rice + golden mung beans + pink pork spilling out top crack!
    ctx.fillStyle = "#FFFDF5";
    ctx.beginPath();
    ctx.arc(0, -h * 0.88, h * 0.52, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFD24A";
    ctx.beginPath();
    ctx.arc(-8, -h * 1.02, 7.5, 0, Math.PI * 2);
    ctx.arc(9, -h * 0.96, 8.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#E87A64";
    ctx.beginPath();
    ctx.roundRect(-5, -h * 1.18, 12, 8, 3);
    ctx.fill();
    ctx.stroke();
    // Snapped dangling yellow bamboo tie ends!
    ctx.strokeStyle = "#F5D77A";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-h * 1.1, -4);
    ctx.quadraticCurveTo(-h * 1.45, -16, -h * 1.32, -26);
    ctx.moveTo(h * 1.1, 4);
    ctx.quadraticCurveTo(h * 1.48, -10, h * 1.38, -22);
    ctx.stroke();
  } else if (mode === "soggy_loose") {
    // Flattened drooping waterlogged mushy cake sitting in a watery puddle!
    ctx.fillStyle = "rgba(110, 198, 232, 0.55)";
    ctx.beginPath();
    ctx.ellipse(0, h * 0.58, h * 1.48, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5B9E56";
    ctx.beginPath();
    ctx.moveTo(-h * 1.25, h * 0.55);
    ctx.quadraticCurveTo(-h * 1.1, -h * 0.35, 0, -h * 0.25);
    ctx.quadraticCurveTo(h * 1.1, -h * 0.35, h * 1.25, h * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Loose drooping crooked ties
    ctx.strokeStyle = "#E6CA72";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-h * 0.5, -h * 0.22);
    ctx.quadraticCurveTo(-h * 0.2, h * 0.2, -h * 0.4, h * 0.54);
    ctx.moveTo(h * 0.5, -h * 0.22);
    ctx.quadraticCurveTo(h * 0.2, h * 0.2, h * 0.4, h * 0.54);
    ctx.stroke();
  } else if (mode === "unwrapped_green" || mode === "sliced_8") {
    // Festive red-rimmed white porcelain plate
    ctx.fillStyle = CREAM_WHITE;
    ctx.beginPath();
    ctx.ellipse(0, h * 0.65, h * 1.45, h * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#D93829";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(0, h * 0.65, h * 1.22, h * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Lush emerald-green sticky-rice square block (`dẻo rền xanh mướt`)!
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.fillStyle = "#7AD665";
    ctx.beginPath();
    ctx.roundRect(-h, -h * 0.85, size, size * 0.92, 6);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "#5AB84A";
    ctx.fillRect(-h, h * 0.25, size, h);
    ctx.fillStyle = "rgba(232, 255, 200, 0.45)";
    ctx.fillRect(-h + 4, -h * 0.8, size - 8, 6);
    ctx.restore();
    ctx.stroke();

    if (mode === "sliced_8") {
      // Golden mung bean & savory pork belly center visible through crisp 8-triangle bamboo cuts!
      ctx.fillStyle = "#FFD859";
      ctx.beginPath();
      ctx.roundRect(-h * 0.46, -h * 0.42, size * 0.46, size * 0.42, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#D96B4F";
      ctx.beginPath();
      ctx.roundRect(-h * 0.2, -h * 0.22, size * 0.2, size * 0.2, 3);
      ctx.fill();
      ctx.stroke();

      // 4 crisp golden bamboo-tie slice lines dividing square into 8 perfect triangles!
      ctx.strokeStyle = "#3E2A1E";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-h, -h * 0.85);
      ctx.lineTo(h, h * 0.92 - h * 0.85);
      ctx.moveTo(h, -h * 0.85);
      ctx.lineTo(-h, h * 0.92 - h * 0.85);
      ctx.moveTo(0, -h * 0.85);
      ctx.lineTo(0, h * 0.92 - h * 0.85);
      ctx.moveTo(-h, -h * 0.39);
      ctx.lineTo(h, -h * 0.39);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// ============================================================================
// 5. FOREGROUND WORKSTATIONS (DRAWN IN FRONT OF ÔNG & BÀ + LOCKED FOREGROUND ARMS!)
// ============================================================================
export function drawTetKitchenForeground(ctx, time, opts = {}) {
  const {
    tableMode = "ingredients", // "ingredients" | "folding" | "burst_tight" | "soggy_loose" | "neat_wrapped"
    highlightIng = 0, // 0 none | 1 rice | 2 beans | 3 pork
    potStems = false,
    potCakesCount = 0,
    potGreenMix = 0,
    potWaterLevel = 0,
    potFire = 0, // 0 off | 0.5 simmer | 1.0 roaring
    potBurnSmoke = 0,
    kettlePouring = false,
    coldScoopPouring = false,
    pressMode = "idle", // "idle" | "washing" | "pressing" | "firm_block" | "sliced_8"
    pressDownP = 0,
    wheyWaterP = 0,
    revealPopP = 1,
    ong = null,
    ba = null,
  } = opts;

  const ONG_SHIRT = "#FFCA3A";
  const BA_SHIRT = "#E06B58";

  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // ------------------------------------------------------------------------
  // STATION A: WOODEN WRAPPING TABLE (`TABLE_X = 760`, `drawWoodPlanks`)
  // ------------------------------------------------------------------------
  ctx.save();
  ctx.translate(TABLE_X, GROUND_Y);
  drawWoodPlanks(ctx, -96, -54, 192, 14, { color: "#C99252", altColor: "#BA8344", vertical: false, count: 2, radius: 4 });
  drawWoodPlanks(ctx, -84, -40, 12, 40, { color: "#9C6530", altColor: "#8A5626", vertical: true, count: 2, radius: 2 });
  drawWoodPlanks(ctx, 72, -40, 12, 40, { color: "#9C6530", altColor: "#8A5626", vertical: true, count: 2, radius: 2 });

  // Always show stacked emerald `lá dong` on left edge of table
  ctx.fillStyle = "#3BA34A";
  for (let l = 0; l < 3; l++) {
    ctx.beginPath();
    ctx.ellipse(-66 + l * 4, -58 - l * 3, 22, 7.5, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  if (tableMode === "ingredients") {
    // 3 Ingredient bowls: Soaked White Sticky Rice, Steamed Golden Mung Beans, Peppered Pork Belly!
    const bowls = [
      { x: -34, fill: "#FFFDF5", bowl: "#5B9BD5", idx: 1, dots: false },
      { x: 18, fill: "#FFD44A", bowl: "#D97A4A", idx: 2, dots: false },
      { x: 66, fill: "#E87A64", bowl: "#FAF5EA", idx: 3, dots: true },
    ];
    for (const b of bowls) {
      const pop = highlightIng === b.idx ? 1.18 + Math.sin(time * 8) * 0.05 : 1.0;
      ctx.save();
      ctx.translate(b.x, -54);
      ctx.scale(pop, pop);
      ctx.fillStyle = b.fill;
      ctx.beginPath();
      ctx.arc(0, -14, 18, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      if (b.dots) {
        // White fat stripe + black pepper specks on pork belly!
        ctx.fillStyle = "#FFF4EB";
        ctx.fillRect(-12, -22, 24, 4);
        ctx.fillStyle = OUTLINE;
        for (const [px, py] of [[-6, -24], [4, -26], [8, -19], [-2, -18]]) {
          ctx.beginPath();
          ctx.arc(px, py, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.fillStyle = b.bowl;
      ctx.beginPath();
      ctx.moveTo(-20, -14);
      ctx.lineTo(20, -14);
      ctx.lineTo(14, 0);
      ctx.lineTo(-14, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else if (tableMode === "folding") {
    // Square open `lá dong` with bright green inner surface embracing snowy white sticky rice!
    ctx.fillStyle = "#2FA846";
    ctx.beginPath();
    ctx.roundRect(-24, -84, 72, 30, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFFDF5";
    ctx.beginPath();
    ctx.roundRect(-12, -78, 48, 18, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFD859";
    ctx.beginPath();
    ctx.roundRect(2, -74, 20, 10, 3);
    ctx.fill();
    ctx.stroke();
  } else if (tableMode === "burst_tight") {
    drawBanhChung(ctx, 10, -78, 46, "burst_tight", time);
  } else if (tableMode === "soggy_loose") {
    drawBanhChung(ctx, 10, -76, 46, "soggy_loose", time);
  } else if (tableMode === "neat_wrapped") {
    drawBanhChung(ctx, -16, -74, 40, "wrapped", time);
    drawBanhChung(ctx, 32, -74, 40, "wrapped", time);
  }
  ctx.restore();

  // Foreground Bà arms folding `lá dong` right on top of Table (`14.56..19.44s`)!
  if (tableMode === "folding" && ba && ba.pose === "custom_arms") {
    const fold = Math.sin(time * 7.5) * 7;
    const shY = ba.y - 93;
    drawBentArm(ctx, ba.x - 16, shY, ba.x - 32, shY + 18, TABLE_X - 8 + fold, GROUND_Y - 72, BA_SHIRT, true);
    drawBentArm(ctx, ba.x + 16, shY, ba.x + 32, shY + 18, TABLE_X + 34 - fold, GROUND_Y - 72, BA_SHIRT, true);
  }

  // ------------------------------------------------------------------------
  // STATION B: STAGGERED RED-BRICK HEARTH & CUTAWAY BOILING CAULDRON (`POT_X = 1105`)
  // ------------------------------------------------------------------------
  ctx.save();
  ctx.translate(POT_X, GROUND_Y);

  // Brick fire hearth (`drawBrickSurface`)
  drawBrickSurface(ctx, -64, -50, 128, 50, {
    baseColor: "#C96141",
    altColor: "#B04C2E",
    lightColor: "#DC7655",
    brickW: 21,
    brickH: 11,
    radius: 5,
  });

  // Hearth firebox opening
  ctx.fillStyle = "#2A201C";
  ctx.beginPath();
  ctx.arc(0, 0, 28, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Animated Firewood Flames (roaring vs gentle simmering embers!)
  if (potFire > 0.05) {
    const fl = clamp(potFire, 0, 1);
    const flick = Math.sin(time * 24) * 4 * fl;
    ctx.fillStyle = "#7D4822";
    ctx.fillRect(-20, -7, 40, 7);
    ctx.fillStyle = "#FF6224";
    ctx.beginPath();
    ctx.moveTo(-22 * fl, -4);
    ctx.quadraticCurveTo(-10 * fl, -34 * fl - flick, 0, -18 * fl);
    ctx.quadraticCurveTo(10 * fl, -38 * fl + flick, 22 * fl, -4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FFE055";
    ctx.beginPath();
    ctx.ellipse(0, -9 * fl, 11 * fl, 6 * fl, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Giant Iron Boiling Cauldron (`-134 .. -46`)
  ctx.fillStyle = "#3E464D";
  ctx.beginPath();
  ctx.roundRect(-62, -134, 124, 88, [6, 6, 18, 18]);
  ctx.fill();
  ctx.stroke();
  // Rolled pot rim & side iron handles
  ctx.fillStyle = "#525D66";
  ctx.beginPath();
  ctx.roundRect(-68, -140, 136, 10, 4);
  ctx.fill();
  ctx.stroke();

  // CRYSTAL-CLEAR FRONT CUTAWAY WINDOW showing stems, cakes & boiling water level!
  const traceWin = () => {
    ctx.beginPath();
    ctx.roundRect(-52, -126, 104, 72, [4, 4, 12, 12]);
  };
  ctx.save();
  traceWin();
  ctx.fillStyle = "#283036";
  ctx.fill();
  ctx.clip();

  // Boiling water fill (`potWaterLevel 0..1`)
  if (potWaterLevel > 0.03) {
    const wh = clamp(potWaterLevel, 0, 1) * 68;
    const wy = -54 - wh;
    const wGrad = ctx.createLinearGradient(0, wy, 0, -54);
    wGrad.addColorStop(0, coldScoopPouring ? "#8BE3FF" : "#5EC9E8");
    wGrad.addColorStop(1, "#3092B8");
    ctx.fillStyle = wGrad;
    ctx.fillRect(-54, wy, 108, wh + 4);

    // Simmering boiling bubbles
    if (potFire > 0.2) {
      ctx.fillStyle = "rgba(235, 252, 255, 0.8)";
      for (let b = 0; b < 7; b++) {
        const bp = (time * (1.2 + potFire) + b * 0.15) % 1;
        ctx.beginPath();
        ctx.arc(-40 + b * 13, lerp(-58, wy + 5, bp), 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Green `lá dong` stems lined neatly across bottom of pot (`cuống lá chống cháy`)!
  if (potStems) {
    ctx.fillStyle = "#5EC24A";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    for (let s = 0; s < 5; s++) {
      ctx.beginPath();
      ctx.roundRect(-48 + s * 20, -61, 18, 6, 3);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Stacked Bánh Chưng submerged inside cutaway pot!
  if (potCakesCount > 0) {
    const spots = [[-24, -76], [24, -76], [-24, -104], [24, -104]];
    for (let i = 0; i < Math.min(potCakesCount, spots.length); i++) {
      const [cx, cy] = spots[i];
      ctx.save();
      drawBanhChung(ctx, cx, cy, 32, "wrapped", time);
      if (potGreenMix > 0.1) {
        // Emerald chlorophyll glow tint as leaves dye the cakes!
        ctx.fillStyle = `rgba(92, 224, 96, ${(0.32 * potGreenMix).toFixed(3)})`;
        ctx.beginPath();
        ctx.roundRect(cx - 16, cy - 16, 32, 32, 5);
        ctx.fill();
      }
      ctx.restore();
    }
  }
  ctx.restore();
  traceWin();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Rising warm cooking steam OR dark charcoal burnt smoke (`potBurnSmoke`)!
  if (potBurnSmoke > 0.1) {
    ctx.save();
    ctx.globalAlpha = clamp(potBurnSmoke, 0, 1);
    for (let s = 0; s < 7; s++) {
      const sp = (time * 0.85 + s * 0.14) % 1;
      const sx = -32 + (s % 5) * 16 + Math.sin(time * 5 + s) * 10;
      const sy = -142 - sp * 88;
      ctx.fillStyle = s % 2 === 0 ? "rgba(42, 38, 36, 0.84)" : "rgba(74, 68, 64, 0.78)";
      ctx.strokeStyle = "rgba(25, 22, 20, 0.5)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(sx, sy, 9 + sp * 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  } else if (potFire > 0.2 && potWaterLevel > 0.15) {
    for (let s = 0; s < 5; s++) {
      const sp = (time * 0.85 + s * 0.2) % 1;
      ctx.save();
      ctx.globalAlpha = (1 - sp) * 0.72;
      ctx.fillStyle = CREAM_WHITE;
      ctx.strokeStyle = "rgba(44, 34, 30, 0.28)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(-28 + s * 14 + Math.sin(time * 4 + s) * 6, -146 - sp * 52, 5.5 + sp * 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // Side Hot Water Kettle resting on warm brick trivet beside hearth (unless Bà is pouring it!)
  if (!kettlePouring) {
    ctx.fillStyle = "#B8C4CC";
    ctx.beginPath();
    ctx.roundRect(76, -34, 34, 28, 8);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(93, -34, 11, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(76, -22);
    ctx.lineTo(66, -32);
    ctx.stroke();
  }
  ctx.restore();

  // Active Pouring: Bà pouring steaming Hot Kettle into Pot (`63.5..69.2s` — 100% clear of Bà's face!)
  if (kettlePouring && ba && ba.pose === "custom_arms") {
    const shY = ba.y - 93;
    const kx = POT_X + 66;
    const ky = GROUND_Y - 138;
    ctx.save();
    // Steaming hot water arc pouring into pot!
    ctx.strokeStyle = "#8CE6FF";
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(kx - 25, ky + 4);
    ctx.quadraticCurveTo(POT_X + 18, ky + 10, POT_X + 8, GROUND_Y - 130);
    ctx.stroke();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2.4;
    ctx.stroke();
    // Tilted aluminum kettle
    ctx.save();
    ctx.translate(kx, ky);
    ctx.rotate(-0.46);
    ctx.fillStyle = "#C4CFD6";
    ctx.beginPath();
    ctx.roundRect(-17, -14, 34, 28, 8);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-17, -4);
    ctx.lineTo(-28, -14);
    ctx.stroke();
    ctx.restore();
    // Bà's arm gripping kettle handle cleanly in front of chest!
    drawBentArm(ctx, ba.x - 15, shY, (ba.x + kx) * 0.5, shY - 6, kx + 15, ky - 2, BA_SHIRT, true);
    drawBentArm(ctx, ba.x + 14, shY, ba.x + 22, shY + 18, ba.x + 12, shY + 32, BA_SHIRT, true);
    ctx.restore();
  }

  // Active Pouring: Ông pouring icy Cold-Water Scoop into Pot (`58.3..61.0s`)!
  if (coldScoopPouring && ong) {
    const hand = getOngHandPos(ong);
    ctx.save();
    ctx.strokeStyle = "#54C4FA";
    ctx.lineWidth = 6.0;
    ctx.beginPath();
    ctx.moveTo(hand.x + 24, hand.y - 4);
    ctx.quadraticCurveTo(POT_X - 24, hand.y + 4, POT_X - 10, GROUND_Y - 134);
    ctx.stroke();
    ctx.fillStyle = "#4AB8E8";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(hand.x + 14, hand.y - 4, 14, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // ------------------------------------------------------------------------
  // STATION C: WASHING TUB, HEAVY STONE PRESS BENCH & TET SLICING TABLE (`PRESS_X = 1445`)
  // ------------------------------------------------------------------------
  ctx.save();
  ctx.translate(PRESS_X, GROUND_Y);
  drawWoodPlanks(ctx, -64, -44, 128, 12, { color: "#C48A4B", altColor: "#B37A3E", vertical: false, count: 2, radius: 4 });
  drawWoodPlanks(ctx, -54, -32, 10, 32, { color: "#965E2C", altColor: "#845022", vertical: true, count: 2, radius: 2 });
  drawWoodPlanks(ctx, 44, -32, 10, 32, { color: "#965E2C", altColor: "#845022", vertical: true, count: 2, radius: 2 });

  let stoneTopWorldY = GROUND_Y - 118;

  if (pressMode === "washing") {
    // Wooden tub of clean rinsing water + splashing droplets washing sticky leaf resin off bánh chưng!
    ctx.fillStyle = "#B57B42";
    ctx.beginPath();
    ctx.moveTo(-48, -74);
    ctx.lineTo(48, -74);
    ctx.lineTo(40, -44);
    ctx.lineTo(-40, -44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#76D8F8";
    ctx.beginPath();
    ctx.ellipse(0, -74, 44, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawBanhChung(ctx, 0, -78 + Math.sin(time * 10) * 3, 38, "wrapped", time);
    // Clean water splash droplets!
    ctx.fillStyle = "#B8F2FF";
    for (let d = 0; d < 5; d++) {
      const dp = (time * 2.5 + d * 0.2) % 1;
      const dx = (d - 2) * 18;
      ctx.beginPath();
      ctx.arc(dx, -86 - Math.sin(dp * Math.PI) * 24, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (pressMode === "pressing") {
    // Heavy Stone Press (`75.1..80.0s`) — Full 20px vertical drop + 2 clear water jets squirting out both sides!
    const dropPx = clamp(pressDownP, 0, 1) * 20;
    const stackH = 38 - dropPx * 0.65;
    const plankY = -44 - stackH - 9;
    const stoneY = plankY - 26;
    stoneTopWorldY = GROUND_Y + stoneY;

    // 2 stacked Bánh Chưng compressing visibly beneath wooden plank!
    ctx.fillStyle = "#3BA64C";
    ctx.beginPath();
    ctx.roundRect(-34, -44 - stackH, 68, stackH, 5);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#F5D77A";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-14, -44 - stackH);
    ctx.lineTo(-14, -44);
    ctx.moveTo(14, -44 - stackH);
    ctx.lineTo(14, -44);
    ctx.stroke();

    // Thick wooden pressing plank
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
    drawWoodPlanks(ctx, -46, plankY, 92, 9.5, { color: "#A86C34", altColor: "#945B28", vertical: false, count: 1, radius: 3 });

    // Heavy rounded grey pressing stone (`56x26`)!
    ctx.fillStyle = "#7D8991";
    ctx.beginPath();
    ctx.roundRect(-28, stoneY, 56, 26, 10);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "rgba(44, 54, 62, 0.26)";
    ctx.fillRect(-30, stoneY + 14, 60, 14);
    ctx.restore();
    ctx.stroke();

    // 2 Crisp Clear Excess-Water Streams squirting out BOTH sides of pressed cakes!
    if (wheyWaterP > 0.05) {
      ctx.save();
      ctx.globalAlpha = clamp(wheyWaterP, 0, 1);
      for (const side of [-1, 1]) {
        ctx.strokeStyle = "#8CE2FF";
        ctx.lineWidth = 5.0;
        ctx.beginPath();
        ctx.moveTo(side * 34, -50);
        ctx.quadraticCurveTo(side * 52, -46, side * 56, -18);
        ctx.stroke();
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2.0;
        ctx.setLineDash([6, 6]);
        ctx.lineDashOffset = -(time * 120) % 12;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }
  } else if (pressMode === "firm_block" || pressMode === "sliced_8") {
    const sc = easeOutBack(clamp(revealPopP, 0, 1), 1.5);
    ctx.save();
    ctx.translate(0, -68);
    ctx.scale(sc, sc);
    drawBanhChung(ctx, 0, 0, 56, pressMode === "sliced_8" ? "sliced_8" : "unwrapped_green", time);
    // 3 Crisp Golden Sparkles around the gleaming Tet Bánh Chưng!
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
    drawStar(-42, -24, 9 * pulse);
    drawStar(42, -28, 10 * (1.7 - pulse));
    drawStar(0, -46, 8 * pulse);
    ctx.restore();
  }
  ctx.restore();

  // Foreground Ông BOTH Hands Pressing Heavy Stone (`75.1..80.0s`)!
  if (pressMode === "pressing" && ong && ong.pose === "custom_arms") {
    const shY = ong.y - 96;
    const handY = stoneTopWorldY + 5;
    drawBentArm(ctx, ong.x - 18, shY, ong.x - 42, handY - 14, PRESS_X - 18, handY, ONG_SHIRT, false);
    drawBentArm(ctx, ong.x + 18, shY, ong.x + 42, handY - 14, PRESS_X + 18, handY, ONG_SHIRT, false);
  }

  // Foreground Bà Hands Scrubbing Bánh Chưng in Washing Tub (`69.8..74.6s`)!
  if (pressMode === "washing" && ba && ba.pose === "custom_arms") {
    const scrub = Math.sin(time * 11) * 7;
    const shY = ba.y - 93;
    drawBentArm(ctx, ba.x - 16, shY, ba.x - 32, shY + 14, PRESS_X - 12 + scrub, GROUND_Y - 78, BA_SHIRT, true);
    drawBentArm(ctx, ba.x + 16, shY, ba.x + 32, shY + 14, PRESS_X + 14 - scrub, GROUND_Y - 78, BA_SHIRT, true);
  }

  ctx.restore();
}

// ============================================================================
// 6. THREE SCIENTIFIC MAGNIFIER CONTENT RENDERERS (100% WARRANTED!)
// ============================================================================

// Magnifier 1: Pork Fat Melting Outward into Mung Beans & Rice (`19.84..25.86s`)
export function drawPorkFatMeltMagnifier(ctx, r, time, meltP) {
  const mp = clamp(meltP, 0, 1);
  ctx.save();
  // Outer emerald `lá dong` square border
  ctx.fillStyle = "#3BA34A";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(-86, -86, 172, 172, 14);
  ctx.fill();
  ctx.stroke();

  // White sticky rice layer (warms to rich creamy gold as pork fat melts outward!)
  const rCol = `rgb(${Math.round(lerp(255, 255, mp))},${Math.round(lerp(253, 244, mp))},${Math.round(lerp(245, 204, mp))})`;
  ctx.fillStyle = rCol;
  ctx.beginPath();
  ctx.roundRect(-72, -72, 144, 144, 10);
  ctx.fill();
  ctx.stroke();

  // Golden steamed mung bean layer
  ctx.fillStyle = "#FFD64F";
  ctx.beginPath();
  ctx.roundRect(-48, -48, 96, 96, 8);
  ctx.fill();
  ctx.stroke();

  // Savory pork belly center strip (lean meat + glossy white fat band)
  ctx.fillStyle = "#D9664C";
  ctx.beginPath();
  ctx.roundRect(-28, -20, 56, 40, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FFF4E0";
  ctx.fillRect(-26, -6, 52, 12);

  // Glowing golden fat droplets radiating outward from pork center into beans & rice!
  ctx.fillStyle = "#FFE055";
  ctx.strokeStyle = "#C78A1C";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const u = (time * 0.75 + i * 0.12) % 1;
    const dist = lerp(22, 66, u * mp);
    ctx.save();
    ctx.globalAlpha = (1 - u * 0.5) * mp;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * dist, Math.sin(a) * dist, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// Magnifier 2: Natural Chlorophyll from `Lá Dong` Dyeing Sticky Rice Emerald Green (`48.23..53.44s`)
export function drawChlorophyllMagnifier(ctx, r, time, dyeP) {
  const dp = clamp(dyeP, 0, 1);
  ctx.save();
  // Left emerald `lá dong` wall
  ctx.fillStyle = "#2E9E44";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.0;
  ctx.fillRect(-r, -r, r * 0.62, r * 2);
  ctx.strokeRect(-r, -r, r * 0.62, r * 2);

  // Right grid of plump sticky rice grains transitioning from snowy white -> emerald green!
  for (let row = -2; row <= 2; row++) {
    for (let col = 0; col < 3; col++) {
      const gx = -r * 0.15 + col * 36;
      const gy = row * 28 + (col % 2) * 12;
      const wave = clamp(dp * 1.4 - col * 0.32, 0, 1);
      const gr = Math.round(lerp(252, 118, wave));
      const gg = Math.round(lerp(250, 214, wave));
      const gb = Math.round(lerp(238, 102, wave));
      ctx.fillStyle = `rgb(${gr},${gg},${gb})`;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(gx, gy, 14, 9.5, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Glowing green chlorophyll molecules flowing right out of `lá dong` into rice grains!
  ctx.fillStyle = "#62E85A";
  ctx.strokeStyle = "#1E6B2C";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 6; i++) {
    const u = (time * 0.9 + i * 0.16) % 1;
    const cx = lerp(-r * 0.42, r * 0.55, u);
    const cy = -65 + i * 26 + Math.sin(u * 8 + i) * 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// Magnifier 3: Cold Water Thermal Shock (`LẠI GẠO` — Hardened Chalky Rice Grains, `58.30..63.52s`)
export function drawColdShockMagnifier(ctx, r, time, shockP) {
  const sp = clamp(shockP, 0, 1);
  ctx.save();
  // Icy cold splash halo
  ctx.fillStyle = `rgba(130, 218, 255, ${(0.38 * sp).toFixed(3)})`;
  ctx.fillRect(-r, -r, r * 2, r * 2);

  // Sticky rice grains shrinking & hardening with jagged crack lines!
  for (let i = 0; i < 6; i++) {
    const gx = -56 + (i % 3) * 56;
    const gy = -24 + Math.floor(i / 3) * 56;
    const shrink = lerp(1.08, 0.78, sp);
    ctx.save();
    ctx.translate(gx, gy);
    ctx.scale(shrink, shrink);
    ctx.fillStyle = sp > 0.35 ? "#D8EEF7" : "#FFFDF5";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 14, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (sp > 0.35) {
      // Hardened chalky core & crack lines (`sượng cứng!`)
      ctx.strokeStyle = "#3E84B8";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-8, -5);
      ctx.lineTo(0, 2);
      ctx.lineTo(9, -4);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Falling icy-blue water droplets from top
  ctx.fillStyle = "#54C4FA";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.8;
  for (let d = 0; d < 4; d++) {
    const u = (time * 1.8 + d * 0.25) % 1;
    ctx.beginPath();
    ctx.ellipse(-60 + d * 40, lerp(-r + 12, r - 20, u), 4.5, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// 7. CLOSING SUMMARY CYCLE PILLS OVER NORTHERN TET COURTYARD (`89.88..97.4s`)
//    Clamped 2x2 Grid centered cleanly on `POT_X` (`1105 ± 130`) -> ZERO edge clipping!
// ============================================================================
export function drawBanhChungSummaryOverlay(ctx, time, stage) {
  if (stage <= 0) return;
  ctx.save();
  const pills = [
    { cx: POT_X - 130, cy: GROUND_Y - 294, txt: "LÁ NHUỘM XANH", bg: "#B8F2A0", tStart: 89.9, show: stage >= 1 },
    { cx: POT_X + 130, cy: GROUND_Y - 294, txt: "MỠ GIỮ MỀM", bg: "#FFF1A8", tStart: 91.0, show: stage >= 2 },
    { cx: POT_X - 130, cy: GROUND_Y - 246, txt: "LỬA CANH ĐỀU", bg: "#FFCE9E", tStart: 92.2, show: stage >= 3 },
    { cx: POT_X + 130, cy: GROUND_Y - 246, txt: "ĐÁ ÉP RỀN", bg: "#BCEFFF", tStart: 93.4, show: stage >= 4 },
  ];

  const exitP = clamp((time - 96.5) / 0.22, 0, 1);
  const exitScale = exitP > 0 ? Math.max(0, 1 - EASE_POP_OUT(exitP)) : 1;

  for (const p of pills) {
    if (!p.show) continue;
    const enterP = clamp((time - p.tStart) / 0.26, 0, 1);
    const sc = EASE_POP_IN(enterP) * exitScale;
    if (sc <= 0.02) continue;

    ctx.save();
    ctx.translate(p.cx, p.cy);
    ctx.scale(sc, sc);
    ctx.font = "900 19px 'Baloo2Local', sans-serif";
    const w = Math.min(220, ctx.measureText(p.txt).width + 26);
    ctx.fillStyle = p.bg;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -18, w, 36, 13);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#2C221E";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(p.txt, 0, 1, w - 16);
    ctx.restore();
  }
  ctx.restore();
}

// Floating festive pink peach petals on Sáng Mùng Một Tết!
export function drawTetPeachPetals(ctx, time, intensity) {
  if (intensity <= 0.04) return;
  ctx.save();
  ctx.globalAlpha = clamp(intensity, 0, 1);
  ctx.fillStyle = "#FFA8C2";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 12; i++) {
    const u = (time * 0.42 + i * 0.09) % 1;
    const px = 40 + ((i * 89) % (CANVAS_W - 80)) + Math.sin(u * 6 + i) * 26;
    const py = u * (CANVAS_H - 260);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(u * 5 + i);
    ctx.beginPath();
    ctx.ellipse(0, 0, 6.5, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
