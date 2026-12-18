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
  easeOutBack,
  easeOutQuart,
  dampedSettle,
  mulberry32,
} from "../../../src/engine/math.js";

// 5 Highland Pepper Pillar x-coordinates across the Tây Nguyên red-basalt plateau
export const PILLARS = [560, 840, 1140, 1440, 1740];

// Pre-seeded organic basalt soil blotches & pebbles (NO black outlines — Sunlit Editorial!)
const BASALT_BLOTCHES = (() => {
  const rng = mulberry32(40401);
  const arr = [];
  for (let i = 0; i < 155; i++) {
    arr.push({
      x: -900 + rng() * 4400,
      y: GROUND_Y + 46 + rng() * 900,
      rx: 20 + rng() * 48,
      ry: 8 + rng() * 17,
      dark: rng() > 0.45,
    });
  }
  return arr;
})();

const BASALT_PEBBLES = (() => {
  const rng = mulberry32(40409);
  const arr = [];
  for (let i = 0; i < 90; i++) {
    arr.push({
      x: -850 + rng() * 4300,
      y: GROUND_Y + 135 + rng() * 760,
      rx: 5 + rng() * 8.5,
      ry: 3.5 + rng() * 5,
      rot: (rng() - 0.5) * 0.9,
      light: rng() > 0.45,
    });
  }
  return arr;
})();

const GRASS_BLADES = (() => {
  const rng = mulberry32(41103);
  const arr = [];
  for (let x = -300; x < 2600; x += 26 + rng() * 20) {
    arr.push({
      x,
      h: 11 + rng() * 11,
      lean: (rng() - 0.5) * 7,
      phase: rng() * 6.28,
      hasFlower: rng() > 0.84,
    });
  }
  return arr;
})();

const FALLING_LEAVES = (() => {
  const rng = mulberry32(42207);
  const arr = [];
  for (let i = 0; i < 24; i++) {
    arr.push({
      ox: (rng() - 0.5) * 185,
      speed: 0.34 + rng() * 0.22,
      swayAmp: 14 + rng() * 18,
      phase: rng() * 6.28,
      gold: rng() > 0.32,
      size: 6.5 + rng() * 3.5,
    });
  }
  return arr;
})();

/**
 * Layer 1B: Soft distant Tây Nguyên rolling basalt hills & subtle pine/forest horizon (NO black outlines!).
 */
export function drawHighlandHorizon(ctx, theme, time, windBend = 0) {
  ctx.save();
  const sway = Math.sin(time * 1.5) * 2.5 + windBend * 8;
  // Soft distant plateau forest silhouettes
  const col = theme.nightMix > 0.35 ? "#3A5448" : "#6FB37A";
  ctx.fillStyle = col;
  const trees = [120, 195, 280, 410, 1890, 1970, 2320, 2410, 2500];
  for (let i = 0; i < trees.length; i++) {
    const tx = trees[i];
    const th = 72 + (i % 3) * 24;
    ctx.beginPath();
    ctx.moveTo(tx - 26, GROUND_Y + 4);
    ctx.quadraticCurveTo(tx - 16 + sway * 0.4, GROUND_Y - th * 0.6, tx + sway, GROUND_Y - th);
    ctx.quadraticCurveTo(tx + 16 + sway * 0.4, GROUND_Y - th * 0.6, tx + 26, GROUND_Y + 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Stratified Tây Nguyên Red-Basalt Cutaway Earth (directly inspired by ex1.mp4's wavy geological layers!)
 * Renders 3 lush volcanic red-basalt strata + underground moisture aquifer band + optional cracks / puddles / earthworms!
 * ZERO black outlines inside earth layers so white subtitle pops ultra-clean at bottom!
 */
export function drawBasaltCutaway(ctx, theme, time, opts = {}) {
  const {
    grassCoverage = 1.0, // 0 = bare cracked red basalt, 1 = lush emerald grass carpet
    crackAmount = 0.0, // 0..1 dry cracks in bare soil
    floodWaterlog = 0.0, // 0..1 stagnant rainwater puddles in past_disease
    aquiferGlow = 0.0, // 0..1 luminous cool blue groundwater stratum in mech_taproot
    mulchAmount = 0.0, // 0..1 rich dark organic nitrogen mulch under pillars
    earthwormsActive = 0.0, // 0..1 wriggling pink earthworms aerating red basalt!
    microbeGlow = 0.0, // 0..1 glowing green beneficial microbes around roots!
    rootRotActive = 0.0, // 0..1 purple Phytophthora fungus swarming concrete roots!
    pillarStates = [], // [{ x, mode, taprootDepth, healthyRoots, rotRoots, prunedMulch }]
  } = opts;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const deepBottom = CANVAS_H + 1150;

  // Base 3-tier volcanic red-basalt gradient (#A84B32 -> #94442D -> #663222 deep subtitle zone)
  const earthGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 340);
  earthGrad.addColorStop(0, theme.nightMix > 0.35 ? "#7C3B2B" : "#A84B32");
  earthGrad.addColorStop(0.52, theme.nightMix > 0.35 ? "#6E3526" : "#94442D");
  earthGrad.addColorStop(1, theme.nightMix > 0.35 ? "#4C251B" : "#663222");
  ctx.fillStyle = earthGrad;
  ctx.fillRect(-1200, GROUND_Y, 5000, deepBottom - GROUND_Y);

  // Wavy geological strata bands (exact ex1.mp4 visual richness, zero black outlines!)
  const drawWavyStratum = (yCenter, thickness, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(-1200, yCenter);
    for (let x = -1200; x <= 3800; x += 140) {
      ctx.lineTo(x, yCenter + Math.sin(x * 0.009) * 10);
    }
    for (let x = 3800; x >= -1200; x -= 140) {
      ctx.lineTo(x, yCenter + thickness + Math.sin(x * 0.009 + 0.8) * 10);
    }
    ctx.closePath();
    ctx.fill();
  };

  // Band 1: Rich dark clay-humus wavy band
  drawWavyStratum(GROUND_Y + 95, 58, theme.nightMix > 0.35 ? "#5D2C1F" : "#7E3A25");
  // Band 2: Pale mineral / deep groundwater aquifer stratum (glows cool blue when muồng taproots drink!)
  const aqCol =
    aquiferGlow > 0.05
      ? `rgba(88, 178, 212, ${(0.38 + 0.34 * aquiferGlow).toFixed(3)})`
      : theme.nightMix > 0.35
        ? "rgba(130, 96, 78, 0.45)"
        : "rgba(186, 134, 102, 0.42)";
  drawWavyStratum(GROUND_Y + 186, 46, aqCol);

  // Soft tonal volcanic soil blotches & pebbles (ZERO black outlines!)
  for (const b of BASALT_BLOTCHES) {
    ctx.fillStyle = b.dark ? "#6E3220" : "#BC6345";
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.ellipse(b.x, b.y, b.rx, b.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.48;
  for (const p of BASALT_PEBBLES) {
    ctx.fillStyle = p.light ? "#CFA082" : "#7A3A26";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.rx, p.ry, p.rot, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1.0;

  // Stagnant underground waterlogging pool during past_disease ("Mưa dầm úng nước")!
  if (floodWaterlog > 0.02) {
    const fg = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 96);
    fg.addColorStop(0, `rgba(76, 136, 168, ${(0.68 * floodWaterlog).toFixed(3)})`);
    fg.addColorStop(1, "rgba(76, 136, 168, 0)");
    ctx.fillStyle = fg;
    ctx.fillRect(360, GROUND_Y, 1580, 96);
  }

  // Subterranean root systems for all 5 pillars (taproots + shallow pepper roots + moisture bubbles + fungus!)
  for (const ps of pillarStates) {
    const px = ps.x;

    // A. Deep Muồng Đen Taproot (`rễ cọc ăn sâu`) drilling down into groundwater aquifer!
    if (ps.taprootDepth > 0.02) {
      const depth = 212 * easeOutQuart(clamp(ps.taprootDepth, 0, 1));
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(px, GROUND_Y + 2);
      ctx.quadraticCurveTo(px - 8, GROUND_Y + depth * 0.45, px + 4, GROUND_Y + depth);
      ctx.stroke();

      ctx.strokeStyle = "#8B5733";
      ctx.lineWidth = 7.5;
      ctx.stroke();

      // Lateral deep root forks anchoring into the aquifer band!
      const forks = [
        [0.36, -42, 26],
        [0.44, 46, 30],
        [0.68, -54, 34],
        [0.74, 52, 32],
        [0.92, -32, 22],
        [0.95, 34, 24],
      ];
      for (const [frac, dx, dy] of forks) {
        if (ps.taprootDepth < frac) continue;
        const fGrow = clamp((ps.taprootDepth - frac) / 0.25, 0, 1);
        const sy = GROUND_Y + depth * frac;
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 7.2;
        ctx.beginPath();
        ctx.moveTo(px, sy);
        ctx.quadraticCurveTo(px + dx * 0.5 * fGrow, sy + dy * 0.35 * fGrow, px + dx * fGrow, sy + dy * fGrow);
        ctx.stroke();
        ctx.strokeStyle = "#9C663E";
        ctx.lineWidth = 3.8;
        ctx.stroke();
      }

      // Luminous blue water droplets traveling UP/DOWN along taproot in mech_taproot!
      if (aquiferGlow > 0.05) {
        for (let k = 0; k < 5; k++) {
          const bp = (time * 0.62 + k * 0.2) % 1;
          const by = lerp(GROUND_Y + 205, GROUND_Y + 34, bp);
          const bx = px + Math.sin(bp * 8 + k) * 14;
          ctx.save();
          ctx.globalAlpha = Math.sin(bp * Math.PI) * aquiferGlow * 0.92;
          ctx.fillStyle = "#8BE9FF";
          ctx.beginPath();
          ctx.arc(bx, by, 5.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    // B. Shallow fibrous pepper roots right under topsoil (GROUND_Y + 8 .. +78)
    if (ps.healthyRoots > 0.02 || ps.rotRoots > 0.02) {
      const rootCol = ps.rotRoots > 0.35 ? "#5A3D4C" : "#C99A64";
      const rSpan = 58 * Math.max(ps.healthyRoots, ps.rotRoots);
      ctx.strokeStyle = rootCol;
      ctx.lineWidth = 3.2;
      for (const [dx, dy] of [[-52, 34], [-34, 58], [-18, 68], [20, 66], [38, 54], [54, 32]]) {
        ctx.beginPath();
        ctx.moveTo(px + (dx > 0 ? 12 : -12), GROUND_Y + 6);
        ctx.quadraticCurveTo(px + dx * 0.6, GROUND_Y + dy * 0.5, px + dx * (rSpan / 58), GROUND_Y + dy);
        ctx.stroke();
      }
    }

    // C. Purple Phytophthora root-rot fungus clusters attacking shallow roots!
    if (rootRotActive > 0.04 && ps.rotRoots > 0.2) {
      const sp = easeOutBack(clamp(rootRotActive, 0, 1), 1.3);
      for (const [fx, fy, ph] of [[-40, 38, 0], [-16, 62, 1.4], [24, 56, 2.7], [46, 36, 4.1]]) {
        const pulse = 1 + Math.sin(time * 8 + ph) * 0.14;
        ctx.save();
        ctx.translate(px + fx, GROUND_Y + fy);
        ctx.scale(sp * pulse, sp * pulse);
        ctx.fillStyle = "#7D3C98";
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#C39BD3";
        ctx.beginPath();
        ctx.arc(-2, -2, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // D. Glowing emerald-teal beneficial microbes pulsing around healthy pepper roots!
    if (microbeGlow > 0.04 && ps.healthyRoots > 0.2) {
      for (let m = 0; m < 8; m++) {
        const ang = time * 1.4 + (m * Math.PI * 2) / 8;
        const mx = px + Math.cos(ang) * (24 + (m % 3) * 14);
        const my = GROUND_Y + 42 + Math.sin(ang) * 18;
        ctx.save();
        ctx.globalAlpha = microbeGlow * (0.65 + 0.35 * Math.sin(time * 6 + m));
        ctx.fillStyle = "#5CF2C2";
        ctx.beginPath();
        ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // E. Cute pink earthworms (`giun đất`) aerating red basalt tunnels in mech_mulch!
    if (earthwormsActive > 0.04 && Math.abs(px - 1140) < 350) {
      for (const [wx, wy, dir, ph] of [[-62, 74, 1, 0], [58, 92, -1, 1.9], [-24, 128, 1, 3.6]]) {
        const up = easeOutQuart(clamp(earthwormsActive, 0, 1));
        const cx = px + wx + Math.sin(time * 3 + ph) * 8;
        const cy = GROUND_Y + wy + (1 - up) * 35;
        // Soft burrow pore behind worm
        ctx.fillStyle = "#5B2A1B";
        ctx.beginPath();
        ctx.ellipse(cx, cy, 18, 7, 0.2 * dir, 0, Math.PI * 2);
        ctx.fill();
        // Segmented cute pink earthworm
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 8.5;
        ctx.beginPath();
        ctx.moveTo(cx - 12 * dir, cy + 2);
        ctx.quadraticCurveTo(cx, cy - 5 + Math.sin(time * 9 + ph) * 3, cx + 12 * dir, cy - 1);
        ctx.stroke();
        ctx.strokeStyle = "#F48FB1";
        ctx.lineWidth = 4.6;
        ctx.stroke();
      }
    }
  }

  // Dry surface crack fissures in bare cracked red earth (past_concrete / past_collapse!)
  if (crackAmount > 0.04) {
    ctx.strokeStyle = `rgba(68, 28, 18, ${(0.82 * crackAmount).toFixed(3)})`;
    ctx.lineWidth = 2.6;
    for (let x = 420; x <= 1860; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 2);
      ctx.lineTo(x - 10, GROUND_Y + 24 * crackAmount);
      ctx.lineTo(x + 6, GROUND_Y + 42 * crackAmount);
      ctx.stroke();
    }
  }

  // Crisp ground line
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(-1200, GROUND_Y);
  ctx.lineTo(3800, GROUND_Y);
  ctx.stroke();

  // Lush low grass cover carpet (scales smoothly 0 -> 1 via grassCoverage!)
  if (grassCoverage > 0.03) {
    const gc = easeOutQuart(clamp(grassCoverage, 0, 1));
    ctx.fillStyle = theme.grass;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = STROKE_W;
    ctx.beginPath();
    ctx.roundRect(-1200, GROUND_Y - 12 * gc, 5000, 20 * gc, 8);
    ctx.fill();
    ctx.stroke();

    // Organic swaying grass tufts & tiny white wildflower dots
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.9;
    for (const g of GRASS_BLADES) {
      const sway = Math.sin(time * 2.2 + g.phase) * 2.4;
      const gh = g.h * gc;
      ctx.beginPath();
      ctx.moveTo(g.x, GROUND_Y - 10 * gc);
      ctx.quadraticCurveTo(g.x + g.lean * 0.6 + sway, GROUND_Y - 10 * gc - gh * 0.5, g.x + g.lean + sway, GROUND_Y - 10 * gc - gh);
      ctx.stroke();
      if (g.hasFlower && gc > 0.7) {
        ctx.fillStyle = "#FFF7CC";
        ctx.beginPath();
        ctx.arc(g.x + g.lean + sway, GROUND_Y - 10 * gc - gh - 2, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Rich organic dark-brown mulch collar around pillar bases (mech_mulch & balance_return!)
  for (const ps of pillarStates) {
    const mTotal = clamp(mulchAmount + (ps.prunedMulch || 0), 0, 1.25);
    if (mTotal > 0.04) {
      const mw = 58 * Math.min(1.15, mTotal);
      const mh = 15 * Math.min(1.2, mTotal);
      ctx.fillStyle = "#6B4423";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(ps.x, GROUND_Y - 2, mw, mh, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Scattered green-gold fallen leaflets on top of mulch pile
      for (const [lx, ly, col] of [[-26, -6, "#D4B644"], [0, -9, "#78B84E"], [24, -5, "#C99F38"]]) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(ps.x + lx * Math.min(1, mTotal), GROUND_Y + ly * Math.min(1, mTotal), 8, 3.8, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Shallow rainwater puddles on surface during past_disease flood
  if (floodWaterlog > 0.04) {
    ctx.fillStyle = `rgba(94, 168, 204, ${(0.72 * floodWaterlog).toFixed(3)})`;
    for (const px of PILLARS) {
      ctx.beginPath();
      ctx.ellipse(px, GROUND_Y + 1, 74 * floodWaterlog, 8 * floodWaterlog, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * Draw a grey stark Concrete Pillar (`trụ bê tông`) with baking heat glow & wilting pepper vine (Act 2!).
 */
export function drawConcretePillar(ctx, x, groundY, time, opts = {}) {
  const {
    vineHealth = 1.0, // 1 = lush with berries, 0 = dead yellow-brown wilt
    heatBake = 0.0, // 0..1 hot sun orange glow + heat shimmer waves!
    berryLoad = 1.0,
    sinkOut = 0.0, // 0..1 animates down when Ông replaces with living trees
  } = opts;

  if (sinkOut >= 0.99) return;
  const h = 235 * (1 - easeOutQuart(clamp(sinkOut, 0, 1)));

  ctx.save();
  ctx.translate(x, groundY);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  drawContactShadow(ctx, 0, 2, 34, 7, 0.22 * (1 - sinkOut));

  // Stark rectangular concrete post (warms orange-red when sun-baked!)
  ctx.fillStyle = heatBake > 0.2 ? "#C8A99A" : "#B6B8BA";
  ctx.beginPath();
  ctx.roundRect(-17, -h, 34, h + 2, 4);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = heatBake > 0.2 ? "rgba(255, 108, 56, 0.35)" : CEL_SHADOW;
  ctx.fillRect(-18, -h, 13, h + 4);
  ctx.restore();
  ctx.stroke();

  // Rising squiggly heat shimmer waves when concrete bakes hot ("nắng nung trụ nóng rát")!
  if (heatBake > 0.15) {
    ctx.strokeStyle = `rgba(255, 112, 58, ${(0.72 * heatBake).toFixed(3)})`;
    ctx.lineWidth = 2.6;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      for (let y = -45; y >= -h + 15; y -= 18) {
        const sx = side * 34 + Math.sin(y * 0.12 - time * 9) * 5;
        if (y === -45) ctx.moveTo(sx, y);
        else ctx.lineTo(sx, y);
      }
      ctx.stroke();
    }
  }

  // Pepper vine wrapping concrete post (shifts from green -> wilted yellow-brown -> drooping dead!)
  const droop = (1 - vineHealth) * 26;
  const leafCol = vineHealth > 0.6 ? "#55A650" : vineHealth > 0.25 ? "#C7B24A" : "#8F6F42";
  const leafDark = vineHealth > 0.6 ? "#3A7A3B" : vineHealth > 0.25 ? "#9C8932" : "#6B4F2B";

  if (h > 60) {
    const tiers = 5;
    for (let i = 0; i < tiers; i++) {
      const ty = -38 - i * ((h - 62) / tiers) + droop * (i / tiers);
      const r = lerp(34, 24, i / tiers) * (0.65 + 0.35 * vineHealth);
      ctx.fillStyle = i % 2 === 0 ? leafCol : leafDark;
      ctx.beginPath();
      ctx.ellipse(-18 + (i % 2) * 8, ty, r, r * 0.62, -0.25 + (1 - vineHealth) * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(18 - (i % 2) * 8, ty - 6, r * 0.92, r * 0.58, 0.25 - (1 - vineHealth) * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Peppercorn clusters when flourishing in early seasons
      if (berryLoad > 0.2 && vineHealth > 0.5) {
        ctx.fillStyle = "#E84A3C";
        for (const [bx, by] of [[-24, ty + 6], [22, ty + 2]]) {
          ctx.beginPath();
          ctx.arc(bx, by, 4.2, 0, Math.PI * 2);
          ctx.arc(bx + 4, by + 6, 4.0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    }
  }

  ctx.restore();
}

/**
 * Draw a living Muồng Đen tree wrapped in glossy dark-green pepper vines & ruby-red peppercorn clusters!
 * Supports: "healthy" | "overgrown" | "pruned" (2 clean side crown arms!) | "bald_shock" (chopped dead!)
 */
export function drawLivingPepperPillar(ctx, x, groundY, time, opts = {}) {
  const {
    growth = 1.0, // 0..1 tree sapling -> full height
    vineClimb = 1.0, // 0..1 glossy pepper vine wrapping trunk
    canopyMode = "healthy", // "healthy" | "overgrown" | "pruned" | "bald_shock"
    ripeBerries = 0.85,
    windBend = 0.0, // storm wind sway (-1..1)
    fallingLeaves = 0.0, // 0..1 fluttering leaflets dropping to mulch!
    darkFungusSpots = 0.0, // 0..1 damp fungal spots when overgrown
    seed = 1,
  } = opts;

  if (growth <= 0.02) return;
  const g = easeOutBack(clamp(growth, 0, 1), 1.25);
  const trunkH = 265 * Math.min(1.05, g);
  const sway = Math.sin(time * 2.0 + seed) * 4 + windBend * 22;

  ctx.save();
  ctx.translate(x, groundY);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  drawContactShadow(ctx, 0, 2, 46 * Math.min(1, g), 8, 0.22);

  // 1. Living Muồng Đen Trunk with rough textured bark + forked top crown arms
  const isDead = canopyMode === "bald_shock";
  ctx.fillStyle = isDead ? "#8A827C" : "#7F5234";
  ctx.beginPath();
  ctx.moveTo(-20 * Math.min(1, g), 4);
  ctx.quadraticCurveTo(-15 + sway * 0.25, -trunkH * 0.5, -13 + sway * 0.65, -trunkH);
  ctx.lineTo(13 + sway * 0.65, -trunkH);
  ctx.quadraticCurveTo(15 + sway * 0.25, -trunkH * 0.5, 20 * Math.min(1, g), 4);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = CEL_SHADOW;
  ctx.fillRect(-24, -trunkH - 4, 18, trunkH + 10);
  ctx.restore();
  ctx.stroke();

  // Rough bark lines ("bám vỏ nhám")
  ctx.strokeStyle = isDead ? "#5E5854" : "#56341E";
  ctx.lineWidth = 1.9;
  for (let by = -28; by > -trunkH + 30; by -= 38) {
    ctx.beginPath();
    ctx.moveTo(-4 + sway * (-by / trunkH) * 0.4, by);
    ctx.lineTo(-2 + sway * (-by / trunkH) * 0.4, by - 16);
    ctx.stroke();
  }

  // Forked crown branches (unless bald_shock chopped flat!)
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  if (!isDead && g > 0.5) {
    ctx.fillStyle = "#7F5234";
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 4 + sway * 0.65, -trunkH + 22);
      ctx.quadraticCurveTo(side * 36 + sway * 0.85, -trunkH - 12, side * 56 + sway, -trunkH - 36);
      ctx.lineTo(side * 44 + sway, -trunkH - 44);
      ctx.quadraticCurveTo(side * 24 + sway * 0.8, -trunkH - 22, side * 2 + sway * 0.65, -trunkH + 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (isDead) {
    // Stark pale saw-cut flat stump top ("tỉa cụt sát thân!")
    ctx.fillStyle = "#D4C6B4";
    ctx.beginPath();
    ctx.ellipse(sway * 0.65, -trunkH, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 2. Lush Glossy Pepper Vine Wrapping Trunk (with ruby-red & emerald peppercorn spikes!)
  if (vineClimb > 0.04 && g > 0.45) {
    const vH = (trunkH - 44) * clamp(vineClimb, 0, 1);
    const vSteps = 6;
    const vineMain = isDead ? "#A6944B" : darkFungusSpots > 0.4 ? "#3E6B42" : "#449E48";
    const vineHi = isDead ? "#C4B264" : "#6FD165";

    for (let i = 0; i < vSteps; i++) {
      const frac = i / (vSteps - 1);
      const vy = -28 - frac * vH;
      if (vy < -trunkH + 28) continue;
      const vx = sway * (-vy / trunkH) * 0.55;
      const rad = lerp(38, 28, frac) * (isDead ? 0.82 : 1.0);

      // Left & right heart-shaped pepper vine foliage lobes
      ctx.fillStyle = i % 2 === 0 ? vineMain : vineHi;
      ctx.beginPath();
      ctx.ellipse(vx - 19, vy, rad * 0.72, rad * 0.52, -0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(vx + 19, vy - 5, rad * 0.7, rad * 0.5, 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Central leafy puff wrapping trunk
      ctx.fillStyle = vineMain;
      ctx.beginPath();
      ctx.ellipse(vx, vy - 2, rad * 0.55, rad * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Drooping glossy peppercorn spikes (green -> ruby-red ripe berries!)
      if (!isDead && ripeBerries > 0.1 && i >= 1 && i <= 4) {
        const berryCol = ripeBerries > 0.55 ? "#E63E32" : "#80CC4C";
        for (const side of [-1, 1]) {
          const bx = vx + side * 24;
          const by = vy + 6;
          ctx.fillStyle = berryCol;
          for (let b = 0; b < 3; b++) {
            ctx.beginPath();
            ctx.arc(bx + (b % 2) * 3 * side, by + b * 5.2, 3.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
      }

      // Damp fungal spots when canopy is overgrown!
      if (darkFungusSpots > 0.1 && i % 2 === 1) {
        ctx.fillStyle = `rgba(125, 60, 152, ${(0.82 * darkFungusSpots).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(vx - 12, vy, 6, 0, Math.PI * 2);
        ctx.arc(vx + 15, vy - 4, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 3. Feathery Muồng Đen Crown Canopy (morphs cleanly between healthy / overgrown / pruned / bald_shock!)
  if (!isDead && g > 0.45) {
    ctx.save();
    ctx.translate(sway, -trunkH - 22);

    if (canopyMode === "pruned") {
      // CLEANLY PRUNED: 2 airy organic sunlit side crown clusters ("chừa ngọn cho nắng lọt xuống!")
      const arms = [
        [-88, -14, 28, "#3E8748"],
        [88, -14, 28, "#3E8748"],
        [-62, -26, 38, "#52A854"],
        [62, -26, 38, "#52A854"],
        [-42, -38, 25, "#78CC66"],
        [42, -38, 25, "#78CC66"],
      ];
      for (const [cx, cy, r, col] of arms) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Subtle yellow muồng blossom hints on pruned arms
      ctx.fillStyle = "#FFE055";
      for (const [fx, fy] of [[-72, -38], [72, -38]]) {
        ctx.beginPath();
        ctx.arc(fx, fy, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else {
      const ov = canopyMode === "overgrown" ? 1.48 : 1.0;
      const cBack = canopyMode === "overgrown" ? "#2E6135" : "#3E8748";
      const cMid = canopyMode === "overgrown" ? "#3B7A41" : "#59B056";
      const cTop = canopyMode === "overgrown" ? "#4F9452" : "#88D66E";

      const lobes = [
        [-78 * ov, -16, 48 * ov, cBack],
        [78 * ov, -16, 48 * ov, cBack],
        [-42 * ov, -52 * ov, 54 * ov, cMid],
        [42 * ov, -52 * ov, 54 * ov, cMid],
        [0, -68 * ov, 58 * ov, cMid],
        [0, -24, 62 * ov, cMid],
      ];
      for (const [cx, cy, r, col] of lobes) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Sunlit canopy highlight arcs
      ctx.fillStyle = cTop;
      for (const [hx, hy, hr] of [[-40 * ov, -56 * ov, 36 * ov], [0, -72 * ov, 42 * ov], [40 * ov, -56 * ov, 36 * ov]]) {
        ctx.beginPath();
        ctx.arc(hx, hy, hr, Math.PI * 1.08, Math.PI * 1.95);
        ctx.fill();
      }
      // Delicate sunny-yellow muồng đen blossom clusters (signature Cassia siamea look!)
      if (canopyMode === "healthy") {
        ctx.fillStyle = "#FFE055";
        for (const [fx, fy] of [[-58, -48], [-12, -88], [46, -64], [74, -28]]) {
          ctx.beginPath();
          ctx.arc(fx, fy, 7, 0, Math.PI * 2);
          ctx.arc(fx + 7, fy - 4, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  // 4. Fluttering golden-green muồng leaflets falling down to form mulch (mech_mulch — ex1.mp4 frame_004 magic!)
  if (fallingLeaves > 0.04) {
    ctx.save();
    ctx.globalAlpha = clamp(fallingLeaves, 0, 1);
    for (const lf of FALLING_LEAVES) {
      const p = (time * lf.speed + lf.phase) % 1;
      const lx = lf.ox + Math.sin(p * 7 + lf.phase) * lf.swayAmp + sway * (1 - p);
      const ly = lerp(-trunkH - 18, -6, p);
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(p * 5 + lf.phase);
      ctx.fillStyle = lf.gold ? "#ECC74B" : "#78C95B";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, lf.size, lf.size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Bold red shock X over bald-cut dead stump in balance_wrong_cut!
  if (isDead) {
    ctx.save();
    ctx.translate(sway * 0.65, -trunkH - 42);
    ctx.strokeStyle = "#E63946";
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(-24, -24);
    ctx.lineTo(24, 24);
    ctx.moveTo(24, -24);
    ctx.lineTo(-24, 24);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Falling pruned green branches dropping with true gravity from muồng canopy onto the base mulch collar!
 * Used for the 3-frame mini-burst in balance_return (`48.6s -> 48.85s -> 49.1s`)!
 */
export function drawFallingPrunedBranches(ctx, pillarX, groundY, dropProgress) {
  if (dropProgress <= 0.01 || dropProgress >= 1.0) return;
  const branches = [
    { x0: pillarX - 68, y0: groundY - 295, x1: pillarX - 38, y1: groundY - 8, rot0: -0.4, rot1: 0.15, delay: 0.0 },
    { x0: pillarX + 66, y0: groundY - 285, x1: pillarX + 36, y1: groundY - 8, rot0: 0.5, rot1: -0.18, delay: 0.08 },
    { x0: pillarX - 18, y0: groundY - 315, x1: pillarX - 4, y1: groundY - 12, rot0: -0.2, rot1: 0.08, delay: 0.14 },
  ];

  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";

  for (const b of branches) {
    const t = clamp((dropProgress - b.delay) / (1 - b.delay), 0, 1);
    if (t <= 0) continue;
    // True parabolic gravity acceleration (t^2 vertical drop!)
    const bx = lerp(b.x0, b.x1, t);
    const by = lerp(b.y0, b.y1, t * t);
    const rot = lerp(b.rot0, b.rot1, t);

    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(rot);
    // Woody twig + 4 lush green compound leaflets
    ctx.strokeStyle = "#7F5234";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.lineTo(24, 0);
    ctx.stroke();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.fillStyle = "#68BD55";
    for (const [lx, ly] of [[-14, -9], [-12, 9], [6, -10], [10, 9], [22, -2]]) {
      ctx.beginPath();
      ctx.ellipse(lx, ly, 12, 6, lx > 0 ? -0.25 : 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Wooden pruning ladder & long-handle loppers for Ông during balance_prune!
 */
export function drawWoodenLadder(ctx, baseX, baseY, topX, topY) {
  ctx.save();
  ctx.lineCap = "round";
  const dx = topX - baseX;
  const dy = topY - baseY;
  const len = Math.hypot(dx, dy);
  const nx = (-dy / len) * 15;
  const ny = (dx / len) * 15;

  for (let i = 1; i <= 7; i++) {
    const t = i / 7.6;
    const rx = lerp(baseX, topX, t);
    const ry = lerp(baseY, topY, t);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 8.0;
    ctx.beginPath();
    ctx.moveTo(rx - nx, ry - ny);
    ctx.lineTo(rx + nx, ry + ny);
    ctx.stroke();
    ctx.strokeStyle = "#DEB15B";
    ctx.lineWidth = 4.0;
    ctx.stroke();
  }
  for (const s of [-1, 1]) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 9.5;
    ctx.beginPath();
    ctx.moveTo(baseX + nx * s, baseY + ny * s);
    ctx.lineTo(topX + nx * s, topY + ny * s);
    ctx.stroke();
    ctx.strokeStyle = "#C9964D";
    ctx.lineWidth = 5.0;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Cozy Tây Nguyên Wooden Veranda Cottage (`nhà gỗ hiên trà`) at x = 2120 for poetic dusk ending!
 */
export function drawVerandaCottage(ctx, x, groundY, time, opts = {}) {
  const { lanternGlow = 0, teaSteam = false, cricketsActive = false } = opts;
  ctx.save();
  ctx.translate(x, groundY);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  drawContactShadow(ctx, 0, 3, 138, 12, 0.24);

  // Warm wooden timber cottage body
  ctx.fillStyle = "#B57B45";
  ctx.beginPath();
  ctx.roundRect(-98, -148, 196, 136, 6);
  ctx.fill();
  ctx.stroke();

  // Soft interior eaves shadow
  ctx.fillStyle = "rgba(44, 34, 30, 0.18)";
  ctx.fillRect(-96, -146, 192, 26);

  // Warm glowing shuttered window on right wall
  ctx.fillStyle = lanternGlow > 0.2 ? "#FFE694" : "#8C5D34";
  ctx.fillRect(24, -108, 46, 42);
  ctx.strokeRect(24, -108, 46, 42);
  ctx.beginPath();
  ctx.moveTo(47, -108);
  ctx.lineTo(47, -66);
  ctx.moveTo(24, -87);
  ctx.lineTo(70, -87);
  ctx.stroke();

  // Raised wooden veranda deck extending left for Ông & Bà's evening tea!
  ctx.fillStyle = "#9C6535";
  ctx.beginPath();
  ctx.roundRect(-152, -16, 262, 16, 4);
  ctx.fill();
  ctx.stroke();
  // Veranda wooden post
  ctx.fillStyle = "#8C562C";
  ctx.beginPath();
  ctx.roundRect(-146, -150, 11, 136, 3);
  ctx.fill();
  ctx.stroke();

  // Broad pitched terracotta-tile Tây Nguyên roof
  ctx.fillStyle = "#C95A3E";
  ctx.beginPath();
  ctx.moveTo(-168, -142);
  ctx.lineTo(-22, -218);
  ctx.lineTo(122, -142);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = CEL_SHADOW;
  ctx.fillRect(-170, -162, 295, 24);
  ctx.restore();
  ctx.stroke();

  // Hanging warm dusk veranda lantern
  if (lanternGlow > 0.04) {
    const lg = ctx.createRadialGradient(-105, -108, 8, -105, -108, 115);
    lg.addColorStop(0, `rgba(255, 224, 125, ${(0.58 * lanternGlow).toFixed(3)})`);
    lg.addColorStop(1, "rgba(255, 224, 125, 0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(-105, -108, 115, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(-105, -142);
  ctx.lineTo(-105, -118);
  ctx.stroke();
  ctx.fillStyle = lanternGlow > 0.15 ? "#FFE885" : "#E8C674";
  ctx.beginPath();
  ctx.roundRect(-114, -118, 18, 22, 5);
  ctx.fill();
  ctx.stroke();

  // Low wooden highland tea table + steaming ceramic teapot on veranda!
  ctx.fillStyle = "#8A562C";
  ctx.fillRect(-124, -46, 48, 8);
  ctx.strokeRect(-124, -46, 48, 8);
  ctx.fillRect(-118, -38, 6, 22);
  ctx.strokeRect(-118, -38, 6, 22);
  ctx.fillRect(-88, -38, 6, 22);
  ctx.strokeRect(-88, -38, 6, 22);

  // Teapot
  ctx.fillStyle = "#A8523A";
  ctx.beginPath();
  ctx.arc(-100, -56, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-109, -58);
  ctx.lineTo(-116, -63);
  ctx.stroke();

  if (teaSteam) {
    ctx.strokeStyle = "rgba(255, 248, 225, 0.72)";
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 2; i++) {
      const sy = -70 - ((time * 22 + i * 12) % 18);
      ctx.beginPath();
      ctx.moveTo(-100 + i * 6, -66);
      ctx.quadraticCurveTo(-104 + i * 6, sy + 8, -98 + i * 6, sy);
      ctx.stroke();
    }
  }

  // Cute crickets in grass + gentle drifting golden musical notes ("nghe dế kêu dưới tán xanh")!
  if (cricketsActive) {
    for (let i = 0; i < 3; i++) {
      const np = (time * 0.72 + i * 0.33) % 1;
      const nx = -185 - i * 32 + Math.sin(time * 3 + i) * 8;
      const ny = -24 - np * 68;
      ctx.save();
      ctx.globalAlpha = Math.sin(np * Math.PI);
      ctx.fillStyle = "#FFE680";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.2;
      ctx.font = "900 22px sans-serif";
      ctx.textAlign = "center";
      ctx.strokeText("♪", nx, ny);
      ctx.fillText("♪", nx, ny);
      ctx.restore();
    }
    // Floating dusk fireflies!
    for (let f = 0; f < 6; f++) {
      const fx = -240 + f * 52 + Math.sin(time * 1.8 + f * 2) * 18;
      const fy = -58 - (f % 3) * 34 + Math.cos(time * 2.1 + f) * 14;
      const glow = 0.45 + 0.55 * Math.sin(time * 5 + f * 1.7);
      ctx.save();
      ctx.globalAlpha = glow;
      ctx.fillStyle = "#FFF07C";
      ctx.beginPath();
      ctx.arc(fx, fy, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
}

/**
 * Crisp ex1.mp4-style World Props for value_export:
 * Crossed-out pesticide bottle ("ÍT THUỐC SÂU") + brimming ruby-red peppercorn basket + golden Export badge!
 */
export function drawPepperExportProps(ctx, baseX, groundY, time, popP) {
  if (popP <= 0.02) return;
  const s = easeOutBack(clamp(popP, 0, 1), 1.4);

  // 1. Brimming bamboo basket of ruby-red & glossy black peppercorns grounded on grass!
  ctx.save();
  ctx.translate(baseX - 66, groundY - 12);
  ctx.scale(s, s);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  drawContactShadow(ctx, 0, 14, 34, 7, 0.22);

  // Mound of detailed ruby-red & glossy black peppercorns (NO flat circles!)
  const berries = [
    [-16, -20, "#E63E32"], [-6, -24, "#D92B2B"], [6, -24, "#E63E32"], [16, -20, "#3D322E"],
    [-11, -15, "#3D322E"], [0, -18, "#E63E32"], [11, -15, "#E63E32"], [0, -29, "#F25042"],
  ];
  for (const [bx, by, col] of berries) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(bx, by, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.beginPath();
    ctx.arc(bx - 1.8, by - 1.8, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Woven trapezoid basket
  ctx.fillStyle = "#CFA052";
  ctx.beginPath();
  ctx.moveTo(-30, -14);
  ctx.lineTo(30, -14);
  ctx.lineTo(21, 14);
  ctx.lineTo(-21, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#E4B86A";
  ctx.beginPath();
  ctx.roundRect(-33, -18, 66, 8, 4);
  ctx.fill();
  ctx.stroke();

  // Wooden "TIÊU ĐỎ" label
  ctx.fillStyle = "#FFF7DC";
  ctx.beginPath();
  ctx.roundRect(-32, -6, 64, 18, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#B82214";
  ctx.font = "900 12px 'Nunito', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("TIÊU ĐỎ", 0, 3.5);
  ctx.restore();

  // 2. Crisp crossed-out blue chemical pesticide bottle (exact ex1.mp4 frame_007 visual signature!)
  ctx.save();
  ctx.translate(baseX + 76, groundY - 125);
  ctx.scale(s, s);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.fillStyle = "#9ED8F5";
  ctx.beginPath();
  ctx.roundRect(-28, -36, 56, 74, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = CREAM_WHITE;
  ctx.beginPath();
  ctx.roundRect(-14, -48, 28, 13, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#2C221E";
  ctx.font = "900 14px 'Nunito', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("THUỐC", 0, 2);

  // Bold crimson X
  ctx.strokeStyle = "#E63946";
  ctx.lineWidth = 8.0;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-34, -36);
  ctx.lineTo(34, 36);
  ctx.moveTo(34, -36);
  ctx.lineTo(-34, 36);
  ctx.stroke();
  ctx.restore();

  // 3. Golden Export Stamp Badge ("XUẤT KHẨU ✓")
  if (popP > 0.35) {
    const ep = easeOutBack(clamp((popP - 0.35) / 0.4, 0, 1), 1.45);
    ctx.save();
    ctx.translate(baseX - 66, groundY - 132);
    ctx.scale(ep, ep);
    ctx.fillStyle = "#FFE57F";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.roundRect(-64, -22, 128, 44, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#246B33";
    ctx.font = "900 17px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("XUẤT KHẨU ✓", 0, 1);
    ctx.restore();
  }
}

/**
 * Screen-space Blazing Sun Rays (warm golden, zero outline) & Soft Filtered Pruned Sunbeams!
 */
export function drawSunRaysOverlay(ctx, time, intensity, filtered = false) {
  if (intensity <= 0.02) return;
  ctx.save();
  const pulse = 0.88 + Math.sin(time * 5.0) * 0.12;
  const g = ctx.createLinearGradient(640, 80, 190, 760);
  g.addColorStop(0, `rgba(255, 228, 118, ${((filtered ? 0.24 : 0.34) * intensity * pulse).toFixed(3)})`);
  g.addColorStop(0.65, `rgba(255, 204, 84, ${((filtered ? 0.10 : 0.14) * intensity * pulse).toFixed(3)})`);
  g.addColorStop(1, "rgba(255, 204, 84, 0)");

  ctx.fillStyle = g;
  const bands = filtered
    ? [[655, 65, 270, 740, 355, 740], [655, 65, 420, 740, 505, 740]]
    : [[660, 60, 110, 740, 235, 740], [660, 60, 310, 740, 445, 740], [660, 60, 510, 740, 655, 740]];
  for (const [sx, sy, x1, y1, x2, y2] of bands) {
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Screen-space Overcast Monsoon Rain & Highland Storm Wind Ribbons (strictly hides Sun via sunAlpha: 0!).
 */
export function drawHighlandWeatherOverlay(ctx, time, rainMix, stormMix = 0) {
  const active = Math.max(rainMix, stormMix);
  if (active <= 0.01) return;
  ctx.save();

  // Overcast grey-slate highland rain clouds blanketing top sky (NO black outlines!)
  ctx.save();
  ctx.globalAlpha = clamp(active * 0.9, 0, 0.9);
  for (const [cx, cy, s, col] of [
    [125, 76, 1.45, "#6E8296"],
    [365, 60, 1.62, "#62778C"],
    [620, 78, 1.56, "#697E92"],
  ]) {
    ctx.save();
    ctx.translate(cx + Math.sin(time * 0.6 + cx) * 16, cy - (1 - active) * 48);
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
  ctx.restore();

  // Slanted rain streaks (steeper & faster during storm!)
  ctx.strokeStyle = `rgba(214, 240, 255, ${(0.64 * active).toFixed(3)})`;
  ctx.lineWidth = stormMix > 0.3 ? 2.5 : 2.0;
  ctx.lineCap = "round";
  const rng = mulberry32(4881);
  const slant = stormMix > 0.3 ? 0.55 : 0.22;
  for (let i = 0; i < (stormMix > 0.3 ? 78 : 58); i++) {
    const bx = rng() * (CANVAS_W + 320);
    const by = rng() * CANVAS_H;
    const spd = (stormMix > 0.3 ? 760 : 540) + rng() * 240;
    const y = (by + time * spd) % (CANVAS_H + 80) - 40;
    const x = bx - (y + 40) * slant;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 24 * slant, y + 26);
    ctx.stroke();
  }

  // Sweeping storm wind ribbons during value_storm!
  if (stormMix > 0.04) {
    ctx.strokeStyle = `rgba(240, 250, 255, ${(0.58 * stormMix).toFixed(3)})`;
    ctx.lineWidth = 4.6;
    for (let i = 0; i < 4; i++) {
      const wy = 240 + i * 135;
      const wx = ((time * (420 + i * 50) + i * 210) % (CANVAS_W + 400)) - 220;
      ctx.beginPath();
      ctx.moveTo(wx - 150, wy);
      ctx.bezierCurveTo(wx - 60, wy - 18, wx + 20, wy + 18, wx + 120, wy - 4);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// ============================================================================
// SCREEN-SPACE SCIENTIFIC HUDS (Bold 21px mobile labels + Unified Group Exit!)
// ============================================================================

function drawHudPill(ctx, cx, cy, text, bg = CREAM_WHITE, textColor = "#2C221E") {
  ctx.save();
  ctx.font = "900 21px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
  const w = Math.max(195, ctx.measureText(text).width + 42);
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
 * Magnifying Glass HUD for mech_microbe ("Vi sinh vật có lợi sinh sôi quanh rễ, đánh đuổi nấm hại tiêu!").
 */
export function drawMicrobeMagnifierHUD(ctx, time, modeT, groupScale, groupAlpha) {
  if (groupScale <= 0.02 || groupAlpha <= 0.01) return;
  const cx = CANVAS_W / 2;
  const cy = 515;
  const R = 196;

  ctx.save();
  ctx.globalAlpha *= clamp(groupAlpha, 0, 1);
  ctx.translate(cx, cy);
  ctx.scale(groupScale, groupScale);

  // Handle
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

  // Warm basalt-cream interior inside magnifying glass
  ctx.fillStyle = "#F5E8D6";
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, R - 10, 0, Math.PI * 2);
  ctx.clip();

  // Zoomed golden pepper root cutting cleanly across lower center
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 26;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-200, 32);
  ctx.quadraticCurveTo(0, -10, 200, 40);
  ctx.stroke();
  ctx.strokeStyle = "#C99658";
  ctx.lineWidth = 19;
  ctx.stroke();

  const chase = easeOutQuart(clamp((modeT - 0.44) / 0.68, 0, 1));

  // Purple frowning root-rot fungi fleeing across lens right edge!
  const fungi = [
    [lerp(42, 168, chase), -16 - chase * 22, 22],
    [lerp(92, 205, chase), 24 - chase * 10, 19],
    [lerp(66, 185, chase), -54 - chase * 24, 17],
  ];
  for (let i = 0; i < fungi.length; i++) {
    const [fx, fy, fr] = fungi[i];
    ctx.save();
    ctx.translate(fx, fy + Math.sin(time * 12 + i) * 4);
    ctx.fillStyle = "#884EA0";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, fr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Panicked white eyes
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(-6, -2, 4.5, 0, Math.PI * 2);
    ctx.arc(6, -2, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-5, -2, 2.0, 0, Math.PI * 2);
    ctx.arc(7, -2, 2.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Hero emerald-teal glowing beneficial microbes charging left-to-right!
  const heroes = [
    [lerp(-120, -8, easeOutBack(clamp(modeT * 1.4, 0, 1), 1.3)), -18, 24],
    [lerp(-145, -52, easeOutQuart(clamp(modeT * 1.3, 0, 1))), 34, 21],
    [lerp(-115, 22, easeOutQuart(clamp((modeT - 0.1) * 1.3, 0, 1))), -62, 19],
  ];
  for (let i = 0; i < heroes.length; i++) {
    const [hx, hy, hr] = heroes[i];
    ctx.save();
    ctx.translate(hx, hy + Math.sin(time * 7 + i * 2) * 5);
    // Soft protective green glow
    ctx.fillStyle = "rgba(82, 232, 178, 0.35)";
    ctx.beginPath();
    ctx.arc(0, 0, hr * 1.4, 0, Math.PI * 2);
    ctx.fill();
    // Cute plump microbe body
    ctx.fillStyle = "#3AD49D";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, hr * 1.15, hr * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Determined happy eyes + smile
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(-6, -2, 2.6, 0, Math.PI * 2);
    ctx.arc(6, -2, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 3, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();

  // Golden brass bezel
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

  drawHudPill(ctx, 0, -R + 10, "VI SINH VẬT CÓ LỢI");
  drawHudPill(ctx, 0, R - 10, modeT > 0.42 ? "ĐÁNH ĐUỔI NẤM HẠI!" : "BẢO VỆ RỄ TIÊU", "#C9F9E6", "#165C40");

  ctx.restore();
}

/**
 * ex1.mp4-style Scientific Equilibrium Meter HUD (`ÁNH SÁNG · TÁN MUỒNG`):
 * Needle swings from red "QUÁ RẬM (ẨM NẤM)" -> green "VỪA ĐỦ ✓" when Ông prunes cleanly!
 */
export function drawLightBalanceGaugeHUD(ctx, time, lightVal, groupScale, groupAlpha) {
  if (groupScale <= 0.02 || groupAlpha <= 0.01) return;
  const cx = CANVAS_W / 2;
  const cy = 264;
  const barW = 460;
  const barH = 34;

  ctx.save();
  ctx.globalAlpha *= clamp(groupAlpha, 0, 1);
  ctx.translate(cx, cy);
  ctx.scale(groupScale, groupScale);

  // Cream card backdrop
  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(-barW / 2 - 28, -56, barW + 56, 118, 20);
  ctx.fill();
  ctx.stroke();

  // Title label
  const isOk = lightVal >= 0.38 && lightVal <= 0.68;
  const titleText =
    lightVal < 0.38
      ? "ÁNH SÁNG: THIẾU NẮNG · ẨM SINH NẤM!"
      : lightVal > 0.68
        ? "TỈA CỤT: NẮNG GẮT · MUỒNG SỐC CHẾT!"
        : "ÁNH SÁNG: VỪA ĐỦ · NẮNG LỌT ĐỀU ✓";
  ctx.fillStyle = isOk ? "#1F6E38" : "#C92A2A";
  ctx.font = "900 20px 'Nunito', 'Arial Rounded MT Bold', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(titleText, 0, -30);

  // 3-zone equilibrium bar (Red Too Dark | Green Sweet Spot | Red Bald Shock)
  const x0 = -barW / 2;
  ctx.fillStyle = "#E85D54";
  ctx.beginPath();
  ctx.roundRect(x0, -6, barW * 0.35, barH, [12, 0, 0, 12]);
  ctx.fill();
  ctx.fillStyle = "#5BC968";
  ctx.fillRect(x0 + barW * 0.35, -6, barW * 0.3, barH);
  ctx.fillStyle = "#E85D54";
  ctx.beginPath();
  ctx.roundRect(x0 + barW * 0.65, -6, barW * 0.35, barH, [0, 12, 12, 0]);
  ctx.fill();

  // Outer bar border
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.roundRect(x0, -6, barW, barH, 12);
  ctx.stroke();

  // Zone sub-labels
  ctx.fillStyle = "#2C221E";
  ctx.font = "800 15px 'Nunito', sans-serif";
  ctx.fillText("QUÁ RẬM", x0 + barW * 0.175, 44);
  ctx.fillStyle = "#1F6E38";
  ctx.fillText("VỪA ĐỦ ✓", 0, 44);
  ctx.fillStyle = "#2C221E";
  ctx.fillText("TỈA CỤT", x0 + barW * 0.825, 44);

  // Animated pointer triangle sliding cleanly along bar!
  const px = x0 + barW * clamp(lightVal, 0.06, 0.94);
  ctx.fillStyle = "#FFE055";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(px, -16);
  ctx.lineTo(px - 13, 34);
  ctx.lineTo(px + 13, 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Poetic 3-Part Proverb Banner for ending_proverb ("Cây giữ đất, lá nuôi tiêu, tiêu nuôi người")!
 */
export function drawProverbPillsHUD(ctx, time, revealTimes, fadeAlpha = 1) {
  if (fadeAlpha <= 0.02) return;
  const items = [
    { text: "1. CÂY GIỮ ĐẤT", y: 222, bg: "#D7F5B8", t0: revealTimes[0] },
    { text: "2. LÁ NUÔI TIÊU", y: 278, bg: "#FFEBA8", t0: revealTimes[1] },
    { text: "3. TIÊU NUÔI NGƯỜI", y: 334, bg: "#FFD6CC", t0: revealTimes[2] },
  ];
  ctx.save();
  ctx.globalAlpha *= clamp(fadeAlpha, 0, 1);
  for (const it of items) {
    const p = clamp((time - it.t0) / 0.3, 0, 1);
    if (p <= 0.01) continue;
    const s = easeOutBack(p, 1.45);
    ctx.save();
    ctx.translate(CANVAS_W / 2, it.y);
    ctx.scale(s, s);
    drawHudPill(ctx, 0, 0, it.text, it.bg, "#2C221E");
    ctx.restore();
  }
  ctx.restore();
}
