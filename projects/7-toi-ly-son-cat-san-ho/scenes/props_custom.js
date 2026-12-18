import {
  CANVAS_H,
  GROUND_Y,
  OUTLINE,
  STROKE_W,
  CREAM_WHITE,
  CEL_SHADOW,
  drawContactShadow,
  lerpColor,
} from "../../../src/theme/palette.js";
import {
  clamp,
  lerp,
  smoothstep,
  easeOutCubic,
  easeOutBack,
  mulberry32,
} from "../../../src/engine/math.js";

const FONT_FAMILY = '"Baloo2Local", sans-serif';

// Pre-generated organic field layout (deterministic, zero uniform spacing)
function buildGarlicPlants() {
  const rng = mulberry32(707);
  const plants = [];
  // Left ridge: x 782..1058 (6 hero plants)
  for (let i = 0; i < 6; i++) {
    const baseX = 785 + i * 53 + (rng() - 0.5) * 14;
    plants.push({
      ridge: "left",
      x: baseX,
      height: 54 + rng() * 18,
      leafCount: 5 + (rng() > 0.5 ? 1 : 0),
      lean: (rng() - 0.5) * 0.14,
      phase: rng() * Math.PI * 2,
      seed: Math.floor(rng() * 10000),
      isHeroSolo: false,
    });
  }
  // Right ridge: x 1185..1435 (6 hero plants, index 3 at x ~ 1325 is Hero Solo Garlic!)
  for (let i = 0; i < 6; i++) {
    const isHero = i === 3;
    const baseX = isHero ? 1320 : 1182 + i * 48 + (rng() - 0.5) * 12;
    plants.push({
      ridge: "right",
      x: baseX,
      height: isHero ? 68 : 54 + rng() * 16,
      leafCount: isHero ? 6 : 5 + (rng() > 0.45 ? 1 : 0),
      lean: isHero ? 0.02 : (rng() - 0.5) * 0.14,
      phase: rng() * Math.PI * 2,
      seed: Math.floor(rng() * 10000),
      isHeroSolo: isHero,
    });
  }
  return plants;
}

const GARLIC_PLANTS = buildGarlicPlants();

// Pre-generated organic coral formations along seabed (x: 1595..2120)
function buildCorals() {
  const rng = mulberry32(719);
  const corals = [];
  const palette = ["#FF7D5C", "#FFBE4F", "#D17BD6", "#FF93A8", "#5AD2B4"];
  for (let i = 0; i < 16; i++) {
    corals.push({
      x: 1595 + i * 33 + (rng() - 0.5) * 16,
      type: i % 3, // 0: branching, 1: brain dome, 2: fan
      scale: 0.72 + rng() * 0.52,
      color: palette[Math.floor(rng() * palette.length)],
      phase: rng() * Math.PI * 2,
    });
  }
  return corals;
}
const CORAL_REEF = buildCorals();

// Pre-generated deep soil pebbles & basalt mineral flecks
function buildSoilSpecks() {
  const rng = mulberry32(733);
  const pebbles = [];
  for (let i = 0; i < 68; i++) {
    pebbles.push({
      x: 180 + rng() * 2180,
      y: 885 + rng() * 340,
      rx: 7 + rng() * 18,
      ry: 4 + rng() * 8,
      light: rng() > 0.45,
    });
  }
  const minerals = [];
  for (let i = 0; i < 64; i++) {
    minerals.push({
      x: 750 + rng() * 705,
      y: 756 + rng() * 102,
      r: 2.2 + rng() * 3.4,
      gold: rng() > 0.5,
      phase: rng() * Math.PI * 2,
    });
  }
  const sandSpecks = [];
  for (let i = 0; i < 95; i++) {
    sandSpecks.push({
      x: 752 + rng() * 706,
      y: 727 + rng() * 18,
      r: 1.4 + rng() * 2.0,
      col: rng() > 0.65 ? "#F2B8A2" : rng() > 0.35 ? "#D5C8AD" : "#FFFDF6",
    });
  }
  return { pebbles, minerals, sandSpecks };
}
const SOIL_SPECKS = buildSoilSpecks();

/**
 * 1. Lý Sơn Distant Island Backdrop (NO black outlines — pure Sunlit Editorial atmospheric depth!)
 *    Includes Thới Lới dormant volcanic crater mountain (left-center), Tò Vò sea stone arch (right),
 *    and low volcanic dry-stone windbreak walls behind the garlic fields.
 */
export function drawLySonBackdrop(ctx, theme, time, cam, { overcast = 0, windStrength = 0 } = {}) {
  const ox = (cam.x - 1200) * 0.25;
  ctx.save();

  // Distant turquoise sea horizon line visible on the right half
  const seaHorizCol = lerpColor("#6EC9E2", "#6F8EA0", overcast);
  ctx.fillStyle = seaHorizCol;
  ctx.fillRect(1420, GROUND_Y - 12, 1600, 40);

  // Thới Lới Ancient Volcanic Crater Mountain (characteristic flat-topped Lý Sơn cone!)
  const vx = 880 + ox * 0.45;
  const volcanoBack = lerpColor("#8AC9A6", "#7E9C94", overcast);
  const volcanoMid = lerpColor("#64B883", "#64857A", overcast);
  const cliffBasalt = lerpColor("#8A776A", "#6D6865", overcast);

  // Far gentle island ridge
  ctx.fillStyle = volcanoBack;
  ctx.beginPath();
  ctx.moveTo(vx - 720, GROUND_Y + 6);
  ctx.quadraticCurveTo(vx - 420, GROUND_Y - 115, vx - 120, GROUND_Y - 58);
  ctx.quadraticCurveTo(vx + 220, GROUND_Y - 150, vx + 580, GROUND_Y - 35);
  ctx.lineTo(vx + 720, GROUND_Y + 6);
  ctx.closePath();
  ctx.fill();

  // Thới Lới flat-topped volcano silhouette (crater dip on top)
  ctx.fillStyle = volcanoMid;
  ctx.beginPath();
  ctx.moveTo(vx - 260, GROUND_Y + 8);
  ctx.quadraticCurveTo(vx - 155, GROUND_Y - 140, vx - 78, GROUND_Y - 210);
  ctx.quadraticCurveTo(vx - 10, GROUND_Y - 190, vx + 58, GROUND_Y - 212);
  ctx.quadraticCurveTo(vx + 135, GROUND_Y - 138, vx + 265, GROUND_Y + 8);
  ctx.closePath();
  ctx.fill();

  // Subtle sunlit crater cliff strata (no outline)
  ctx.fillStyle = cliffBasalt;
  ctx.beginPath();
  ctx.moveTo(vx - 68, GROUND_Y - 204);
  ctx.quadraticCurveTo(vx - 10, GROUND_Y - 186, vx + 48, GROUND_Y - 205);
  ctx.lineTo(vx + 86, GROUND_Y - 135);
  ctx.quadraticCurveTo(vx + 10, GROUND_Y - 145, vx - 95, GROUND_Y - 125);
  ctx.closePath();
  ctx.fill();

  // Soft coastal hillside bush clusters along mountain base
  ctx.fillStyle = lerpColor("#56AA72", "#557468", overcast);
  for (let i = 0; i < 8; i++) {
    const bx = 260 + i * 165 + Math.sin(i * 2.1) * 28;
    const br = 24 + (i % 3) * 10;
    ctx.beginPath();
    ctx.arc(bx, GROUND_Y - 6, br, Math.PI, 0);
    ctx.fill();
  }

  // Iconic Tò Vò Volcanic Stone Arch on the right ocean horizon (soft silhouette, no outline)
  const archX = 1860 + ox * 0.35;
  const archY = GROUND_Y + 2;
  ctx.fillStyle = lerpColor("#6D7B82", "#56636B", overcast);
  ctx.beginPath();
  ctx.moveTo(archX - 75, archY);
  ctx.quadraticCurveTo(archX - 65, archY - 58, archX - 5, archY - 62);
  ctx.quadraticCurveTo(archX + 58, archY - 56, archX + 74, archY);
  ctx.lineTo(archX + 34, archY);
  ctx.quadraticCurveTo(archX + 26, archY - 34, archX - 2, archY - 36);
  ctx.quadraticCurveTo(archX - 30, archY - 34, archX - 38, archY);
  ctx.closePath();
  ctx.fill();

  // Low Lý Sơn dry-stacked volcanic stone windbreak wall behind the garlic fields (soft background, no heavy outline)
  const wallBase = lerpColor("#9B8E82", "#7C7875", overcast);
  const wallTop = lerpColor("#B6A99C", "#918D89", overcast);
  const rng = mulberry32(741);
  for (let sx = 720; sx < 1455; sx += 26) {
    const h = 26 + rng() * 11;
    const w = 24 + rng() * 8;
    ctx.fillStyle = rng() > 0.45 ? wallBase : wallTop;
    ctx.beginPath();
    ctx.roundRect(sx, GROUND_Y - h, w, h + 4, 6);
    ctx.fill();
  }

  // Subtle coastal wind streaks during gió chướng
  if (windStrength > 0.05) {
    ctx.save();
    ctx.strokeStyle = `rgba(250, 245, 234, ${(0.55 * windStrength).toFixed(3)})`;
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      const cycle = (time * 1.45 + i * 0.41) % 1;
      const wx = lerp(1680, 960, cycle);
      const wy = 515 + i * 32 + Math.sin(time * 5 + i) * 6;
      const len = 65 + (i % 3) * 28;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx - len * 0.5, wy - 10, wx - len, wy + 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

/**
 * 2. Unified Two-Layer Garlic Field + Coastal Bank + Undersea Coral Reef Cutaway
 *    Strictly preserves clean warm deep earth (#7D4A2B) across screenY 910..1060 for subtitles!
 */
export function drawIslandTerrainAndCutaway(ctx, theme, time, opts = {}) {
  const {
    sandCoverLeft = 1, // 0..1 coverage of white coral sand on Left Ridge
    sandCoverRight = 1, // 0..1 coverage of white coral sand on Right Ridge
    leftHeat = 0, // 0..1 hot baked bare red soil intensity
    agedSandLeft = 0, // 0..1 dull tan aged sand before raking
    rakeProgress = 0, // 0..1 old sand scraped rightward into pile
    saltContam = 0, // 0..1 wet salty sand contamination on Right Ridge
    coralDepletion = 0, // 0..1 coral bleaching & dredged pit
    shoreErosion = 0, // 0..1 coastal bank collapsing into waves
    stormWave = 0, // 0..1 choppy high waves
    overcast = 0,
  } = opts;

  const deepBot = CANVAS_H + 920;
  const waterY = 758 - stormWave * 14;
  const seabedY = 862;
  const bankEdgeX = lerp(1556, 1488, shoreErosion);

  ctx.save();

  // --- A. DEEP WARM EARTH BASE (Unified across ENTIRE world width below y = 858 -> clean subtitle backdrop!) ---
  const deepGrad = ctx.createLinearGradient(0, 855, 0, 1280);
  deepGrad.addColorStop(0, "#965A38");
  deepGrad.addColorStop(0.25, "#7D4A2B");
  deepGrad.addColorStop(1, "#663A20");
  ctx.fillStyle = deepGrad;
  ctx.fillRect(-400, 855, 3400, deepBot - 855);

  // Seeded organic warm soil pebbles (NO dark outlines!)
  for (const p of SOIL_SPECKS.pebbles) {
    ctx.fillStyle = p.light ? "rgba(214, 168, 130, 0.22)" : "rgba(88, 49, 25, 0.26)";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- B. LEFT YARD (Washing & Sifting Area x: -400..744) ---
  ctx.fillStyle = "#B57245";
  ctx.fillRect(-400, GROUND_Y, 1144, 125);
  // Sun-bleached coastal yard crust top
  ctx.fillStyle = "#E8DEC8";
  ctx.fillRect(-400, GROUND_Y - 12, 1144, 22);
  ctx.fillStyle = "#D4C6AA";
  ctx.fillRect(-400, GROUND_Y + 6, 1144, 8);

  // --- C. MIDDLE HERO ZONE: TWO-LAYER GARLIC FIELD (x: 740..1470) ---
  // Layer 2 (Bottom): Rich Red Volcanic Basalt Soil (Đất đỏ núi lửa, y: 746..864)
  const basaltTopCol = lerpColor("#B34B32", "#D95628", leftHeat * 0.45);
  const basaltGrad = ctx.createLinearGradient(0, 744, 0, 866);
  basaltGrad.addColorStop(0, basaltTopCol);
  basaltGrad.addColorStop(0.65, "#943A26");
  basaltGrad.addColorStop(1, "#7F3624");
  ctx.fillStyle = basaltGrad;
  ctx.fillRect(740, 744, 730, 122);

  // Soft wavy transition between volcanic basalt and warm deep earth
  ctx.fillStyle = "#7F3624";
  ctx.beginPath();
  ctx.moveTo(740, 862);
  for (let x = 740; x <= 1470; x += 36) {
    ctx.lineTo(x, 864 + Math.sin(x * 0.03) * 5);
  }
  ctx.lineTo(1470, 872);
  ctx.lineTo(740, 872);
  ctx.closePath();
  ctx.fill();

  // Volcanic mineral flecks inside red basalt layer (no outlines)
  for (const m of SOIL_SPECKS.minerals) {
    const twinkle = 0.65 + 0.35 * Math.sin(time * 3.5 + m.phase);
    ctx.fillStyle = m.gold
      ? `rgba(255, 206, 110, ${(0.45 * twinkle).toFixed(2)})`
      : `rgba(235, 112, 74, ${(0.42 * twinkle).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hot baked soil cracks on bare Left Ridge when leftHeat > 0.1
  if (leftHeat > 0.08) {
    ctx.save();
    ctx.globalAlpha = leftHeat * 0.85;
    ctx.strokeStyle = "#6B2214";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      const cx = 780 + i * 52;
      ctx.beginPath();
      ctx.moveTo(cx, 746);
      ctx.lineTo(cx - 6, 760);
      ctx.lineTo(cx + 4, 774);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Center walking path stone border between Left Ridge (748..1090) and Right Ridge (1146..1462)
  ctx.fillStyle = "#C99F78";
  ctx.fillRect(1090, 738, 56, 18);

  // Layer 1 (Top): White Coral Sand Blanket (Cát trắng san hô, y: 724..748 = 24px crisp visual band!)
  const drawSandLayer = (x0, x1, cover, aged, salt, rake) => {
    const span = x1 - x0;
    const effX0 = x0 + span * clamp(rake * 0.72, 0, 0.72);
    const effW = (x1 - effX0) * clamp(cover, 0, 1);
    if (effW < 3) return;

    let topCol = "#FAF5EA";
    let bodyCol = "#EBE1CB";
    if (salt > 0.01) {
      topCol = lerpColor("#FAF5EA", "#C8C2B0", salt);
      bodyCol = lerpColor("#EBE1CB", "#AEAA9A", salt);
    } else if (aged > 0.01) {
      topCol = lerpColor("#FAF5EA", "#D7C9AE", aged);
      bodyCol = lerpColor("#EBE1CB", "#C1B193", aged);
    }

    ctx.save();
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.roundRect(effX0, 724, effW, 24, [9, 9, 3, 3]);
    ctx.fill();

    // Sunlit top highlight strip
    ctx.fillStyle = topCol;
    ctx.beginPath();
    ctx.roundRect(effX0 + 2, 724, Math.max(0, effW - 4), 10, [8, 8, 2, 2]);
    ctx.fill();

    // Subtle coral/shell grain speckles inside sand band
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(effX0, 724, effW, 24, [9, 9, 3, 3]);
    ctx.clip();
    for (const s of SOIL_SPECKS.sandSpecks) {
      if (s.x >= effX0 && s.x <= effX0 + effW) {
        ctx.fillStyle = s.col;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Wet salty crystal patches if contaminated
    if (salt > 0.05) {
      const rngS = mulberry32(811);
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.88 * salt).toFixed(2)})`;
      for (let i = 0; i < 24; i++) {
        const sx = effX0 + 8 + rngS() * Math.max(4, effW - 16);
        const sy = 727 + rngS() * 17;
        ctx.fillRect(sx, sy, 4.5, 4.5);
      }
    }
    ctx.restore();

    // Crisp editorial warm-charcoal top & bottom boundary stroke for cutaway clarity
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(effX0, 724, effW, 24, [9, 9, 3, 3]);
    ctx.stroke();

    // Scraped mound piled at right edge while raking old sand
    if (rake > 0.08) {
      const pileH = 26 * rake;
      ctx.fillStyle = "#C7B89A";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x1 - 55, 726);
      ctx.quadraticCurveTo(x1 - 24, 726 - pileH * 1.4, x1 + 6, 726);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  };

  drawSandLayer(748, 1090, sandCoverLeft, agedSandLeft, 0, rakeProgress);
  drawSandLayer(1146, 1462, sandCoverRight, 0, saltContam, 0);

  // Field perimeter cutaway outline on top ground edge
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(-400, GROUND_Y - 12);
  ctx.lineTo(744, GROUND_Y - 12);
  ctx.lineTo(744, 744);
  ctx.lineTo(1468, 744);
  ctx.stroke();

  // --- D. COASTAL SAND BANK & EROSION CLIFF (x: 1464..bankEdgeX) ---
  ctx.save();
  ctx.fillStyle = "#EADEC7";
  ctx.beginPath();
  ctx.moveTo(1464, 738);
  ctx.lineTo(bankEdgeX, 742);
  // Steep eroded cliff vs gentle natural beach slope
  if (shoreErosion > 0.08) {
    ctx.lineTo(bankEdgeX + 6, 780);
    ctx.quadraticCurveTo(bankEdgeX + 26, 835, 1615, seabedY);
  } else {
    ctx.quadraticCurveTo(1570, 775, 1625, seabedY);
  }
  ctx.lineTo(1464, seabedY + 6);
  ctx.closePath();
  ctx.fill();

  // Sandy under-bank warm shadow
  ctx.fillStyle = "#C7AA82";
  ctx.beginPath();
  ctx.moveTo(1464, 762);
  ctx.lineTo(bankEdgeX - 4, 764);
  ctx.quadraticCurveTo(bankEdgeX + 20, 822, 1608, seabedY + 6);
  ctx.lineTo(1464, seabedY + 6);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(1464, 738);
  ctx.lineTo(bankEdgeX, 742);
  if (shoreErosion > 0.08) {
    ctx.lineTo(bankEdgeX + 6, 780);
    ctx.quadraticCurveTo(bankEdgeX + 26, 835, 1615, seabedY);
  } else {
    ctx.quadraticCurveTo(1570, 775, 1625, seabedY);
  }
  ctx.stroke();
  ctx.restore();

  // --- E. OCEAN FLOOR & SUBMERGED CORAL REEF (x: 1560..2800, y: waterY..seabedY) ---
  // Back ocean water body (before coral & submerged props)
  const waterTopCol = lerpColor("#42C8E2", "#478FA6", overcast);
  const waterBotCol = lerpColor("#1C87AA", "#215970", overcast);
  const waterGrad = ctx.createLinearGradient(0, waterY, 0, seabedY);
  waterGrad.addColorStop(0, waterTopCol);
  waterGrad.addColorStop(1, waterBotCol);
  ctx.fillStyle = waterGrad;
  ctx.beginPath();
  ctx.moveTo(bankEdgeX - 8, waterY);
  for (let x = bankEdgeX; x <= 2650; x += 28) {
    const waveAmp = 4 + stormWave * 11;
    const wy = waterY + Math.sin(x * 0.032 - time * (3.6 + stormWave * 3.8)) * waveAmp;
    ctx.lineTo(x, wy);
  }
  ctx.lineTo(2650, seabedY + 6);
  ctx.lineTo(bankEdgeX - 8, seabedY + 6);
  ctx.closePath();
  ctx.fill();

  // Sandy coral seabed with dredged hollow pit when coralDepletion > 0
  const pitDepth = coralDepletion * 24;
  ctx.fillStyle = lerpColor("#E6D9BE", "#B4A690", coralDepletion);
  ctx.beginPath();
  ctx.moveTo(1560, seabedY - 4);
  ctx.quadraticCurveTo(1715, seabedY - 2 + pitDepth, 1845, seabedY - 3 + pitDepth * 0.7);
  ctx.quadraticCurveTo(2050, seabedY - 6, 2650, seabedY - 2);
  ctx.lineTo(2650, seabedY + 18);
  ctx.lineTo(1560, seabedY + 18);
  ctx.closePath();
  ctx.fill();

  // Coral Reef formations along seabed (bleach & shrink when coralDepletion increases!)
  for (const c of CORAL_REEF) {
    const inPit = c.x > 1630 && c.x < 1890;
    const dep = inPit ? coralDepletion : coralDepletion * 0.55;
    const sc = c.scale * (1 - dep * 0.62);
    if (sc < 0.22) continue;
    const cy = seabedY - 2 + (inPit ? pitDepth * 0.75 : 0);
    const sway = Math.sin(time * 2.2 + c.phase) * 2.5;
    const col = lerpColor(c.color, "#9E9B94", dep * 0.88);

    ctx.save();
    ctx.translate(c.x, cy);
    ctx.scale(sc, sc);
    ctx.fillStyle = col;
    ctx.strokeStyle = "rgba(44, 34, 30, 0.52)";
    ctx.lineWidth = 2.0;
    ctx.lineCap = "round";

    if (c.type === 0) {
      // Branching staghorn coral
      ctx.beginPath();
      ctx.moveTo(-6, 4);
      ctx.quadraticCurveTo(-14 + sway, -24, -18 + sway, -38);
      ctx.quadraticCurveTo(-11 + sway, -42, -8 + sway, -26);
      ctx.quadraticCurveTo(0 + sway, -44, 4 + sway, -46);
      ctx.quadraticCurveTo(11 + sway, -44, 8 + sway, -24);
      ctx.quadraticCurveTo(18 + sway, -34, 22 + sway, -30);
      ctx.quadraticCurveTo(14 + sway, -14, 7, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (c.type === 1) {
      // Rounded brain coral dome
      ctx.beginPath();
      ctx.arc(0, 2, 22, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(250, 245, 234, 0.45)";
      ctx.beginPath();
      ctx.arc(-5, -4, 8, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      // Coral fan + tiny shell beside it
      ctx.beginPath();
      ctx.moveTo(0, 3);
      ctx.bezierCurveTo(-24 + sway, -16, -20 + sway, -36, sway, -38);
      ctx.bezierCurveTo(20 + sway, -36, 24 + sway, -16, 0, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Crushed white coral/shell bits on seabed
  ctx.fillStyle = "rgba(250, 245, 234, 0.72)";
  for (let i = 0; i < 20; i++) {
    const sx = 1605 + i * 26 + Math.sin(i * 4.7) * 8;
    const sy = seabedY + 2 + (i % 3) * 3;
    ctx.beginPath();
    ctx.ellipse(sx, sy, 4.5, 2.3, (i % 4) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Falling eroded sand chunks tumbling into surf during shoreErosion!
  if (shoreErosion > 0.08 && stormWave > 0.2) {
    for (let i = 0; i < 5; i++) {
      const cyc = (time * 1.65 + i * 0.21) % 1;
      const cx = bankEdgeX + 6 + cyc * 32 + (i % 2) * 8;
      const cy = 744 + cyc * cyc * 58;
      const r = (1 - cyc * 0.45) * (6 + (i % 3) * 2.5);
      ctx.fillStyle = "#DECBA8";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * 2B. Front Translucent Water Sheen + Thin Soft Foam Ripples (drawn AFTER submerged props/dredge hull!)
 */
export function drawOceanFrontOverlay(ctx, time, { shoreErosion = 0, stormWave = 0, overcast = 0 } = {}) {
  const waterY = 758 - stormWave * 14;
  const seabedY = 862;
  const bankEdgeX = lerp(1556, 1488, shoreErosion);

  ctx.save();
  // Translucent water glaze so coral & submerged hull read naturally underwater
  ctx.fillStyle = overcast > 0.3 ? "rgba(42, 128, 158, 0.34)" : "rgba(62, 196, 223, 0.30)";
  ctx.beginPath();
  ctx.moveTo(bankEdgeX - 2, waterY);
  for (let x = bankEdgeX; x <= 2650; x += 28) {
    const waveAmp = 4 + stormWave * 11;
    const wy = waterY + Math.sin(x * 0.032 - time * (3.6 + stormWave * 3.8)) * waveAmp;
    ctx.lineTo(x, wy);
  }
  ctx.lineTo(2650, seabedY);
  ctx.lineTo(bankEdgeX - 2, seabedY);
  ctx.closePath();
  ctx.fill();

  // Thin, soft, translucent wave crest glint (alpha <= 0.62 per Anti-Bug Luật 2!)
  ctx.strokeStyle = "rgba(220, 249, 255, 0.60)";
  ctx.lineWidth = stormWave > 0.3 ? 4.2 : 2.8;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let x = bankEdgeX; x <= 2500; x += 20) {
    const waveAmp = 4 + stormWave * 11;
    const wy = waterY + Math.sin(x * 0.032 - time * (3.6 + stormWave * 3.8)) * waveAmp;
    if (x === bankEdgeX) ctx.moveTo(x, wy);
    else ctx.lineTo(x, wy);
  }
  ctx.stroke();

  // Crashing spray droplets right against the eroding sand cliff during storm
  if (stormWave > 0.25) {
    ctx.fillStyle = "rgba(235, 252, 255, 0.62)";
    for (let i = 0; i < 8; i++) {
      const cyc = (time * 2.4 + i * 0.14) % 1;
      const sx = bankEdgeX + 8 - cyc * 18 + Math.sin(i * 3) * 10;
      const sy = waterY - Math.sin(cyc * Math.PI) * (36 * stormWave) - 2;
      ctx.beginPath();
      ctx.arc(sx, sy, (1 - cyc * 0.5) * 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * 3. Organic Seeded Garlic Plants — 2.5D Sandwich Layering ("back" behind characters, "front" hero + underground roots/bulbs)
 */
export function drawGarlicFieldLayer(ctx, time, layer, opts = {}) {
  const {
    leftHeat = 0, // 0..1 heat stress on Left Ridge
    leftCoolGlow = 0, // 0..1 refreshed cool glow on Left Ridge
    mineralGlow = 0, // 0..1 mineral sparkles feeding roots
    bulbGrowth = 1, // 0.78..1.18 bulb plumpness
    wiltRight = 0, // 0..1 salt-burned yellow curled leaves & black roots on Right Ridge
    saltOsmosis = 0, // 0..1 reverse-osmosis water droplets pulled out of roots by salt
    windStrength = 0, // 0..1 coastal gió chướng bending leaves
    soloFocus = 0, // 0..1 Hero Solo Garlic converging nutrients into 1 giant single clove!
    soloHarvested = false, // true when Ông already pulled Hero Solo Garlic out to hold in his hand
  } = opts;

  ctx.save();

  if (layer === "back") {
    // Background row (smaller 0.80x, darker green #45965C — behind Ông/Bà!)
    const rng = mulberry32(755);
    for (let i = 0; i < 14; i++) {
      const isRight = i >= 7;
      const x = isRight ? 1168 + (i - 7) * 44 : 768 + i * 47;
      const wilt = isRight ? wiltRight : 0;
      const h = (38 + rng() * 14) * (1 - wilt * 0.28);
      const col = lerpColor("#45965C", "#B88C34", wilt);
      const sway = Math.sin(time * 2.4 + i) * 3 - windStrength * 14;

      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.0;
      ctx.fillStyle = col;
      for (let b = -1; b <= 1; b++) {
        ctx.beginPath();
        ctx.moveTo(x - 3, 725);
        ctx.quadraticCurveTo(x + b * 9 + sway * 0.5, 725 - h * 0.6, x + b * 14 + sway, 725 - h);
        ctx.quadraticCurveTo(x + b * 6 + sway * 0.5, 725 - h * 0.5, x + 3, 725);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
    return;
  }

  // FOREGROUND HERO PLANTS + UNDERGROUND CUTAWAY BULBS & ROOTS
  for (const p of GARLIC_PLANTS) {
    if (p.isHeroSolo && soloHarvested) continue;

    const isRight = p.ridge === "right";
    const wilt = isRight ? wiltRight : 0;
    const heat = !isRight ? leftHeat : 0;
    const isSoloNow = p.isHeroSolo && soloFocus > 0.05;
    const bulbY = 744;
    const scaleBulb = (p.isHeroSolo ? 1.12 : 0.96) * bulbGrowth;

    ctx.save();

    // --- 1. UNDERGROUND ROOTS (in Red Volcanic Basalt Layer y: 750..836) ---
    const rngR = mulberry32(p.seed);
    const rootColor = isRight
      ? lerpColor("#F2EAD8", "#3B261C", wilt)
      : lerpColor("#F2EAD8", "#D45C3B", heat * 0.85);
    ctx.strokeStyle = rootColor;
    ctx.lineWidth = 2.1;
    ctx.lineCap = "round";

    const rootCount = 6;
    for (let r = 0; r < rootCount; r++) {
      const frac = (r / (rootCount - 1) - 0.5) * 2;
      const rLen = (48 + rngR() * 28) * (1 - wilt * 0.35 - heat * 0.22);
      const rx1 = p.x + frac * 14;
      const rx2 = p.x + frac * (24 + rngR() * 14) + Math.sin(time * 2 + r) * 1.5;
      ctx.beginPath();
      ctx.moveTo(p.x + frac * 6, bulbY + 10);
      ctx.quadraticCurveTo(rx1, bulbY + 14 + rLen * 0.48, rx2, bulbY + 12 + rLen);
      ctx.stroke();
    }

    // Volcanic Mineral sparkles climbing into roots (S03)
    if (!isRight && mineralGlow > 0.05) {
      for (let m = 0; m < 4; m++) {
        const cyc = (time * 1.15 + p.phase + m * 0.26) % 1;
        const mx = p.x + Math.sin(m * 2.4 + p.seed) * 26 * (1 - cyc * 0.75);
        const my = lerp(832, bulbY + 10, cyc);
        ctx.fillStyle = m % 2 === 0 ? "#FFE26A" : "#FF9854";
        ctx.globalAlpha = mineralGlow * Math.sin(cyc * Math.PI);
        ctx.beginPath();
        ctx.arc(mx, my, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Salt Reverse-Osmosis animation: salt crystals pulling blue water droplets OUT of roots! (S10)
    if (isRight && saltOsmosis > 0.05) {
      for (let s = 0; s < 3; s++) {
        const cyc = (time * 1.45 + s * 0.33 + p.phase) % 1;
        const side = s % 2 === 0 ? -1 : 1;
        const wx = p.x + side * lerp(6, 30, cyc);
        const wy = bulbY + 24 + s * 15 - cyc * 8;
        ctx.fillStyle = "#5CE0FF";
        ctx.globalAlpha = saltOsmosis * (1 - cyc * 0.6);
        ctx.beginPath();
        ctx.arc(wx, wy, 3.2, 0, Math.PI * 2);
        ctx.fill();
        // White cubic salt crystal drawing the droplet
        ctx.fillStyle = "#FAF5EA";
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.2;
        ctx.fillRect(p.x + side * 30 - 3, bulbY + 16 + s * 15, 6, 6);
        ctx.strokeRect(p.x + side * 30 - 3, bulbY + 16 + s * 15, 6, 6);
      }
      ctx.globalAlpha = 1;
    }

    // --- 2. GARLIC BULB (sitting cleanly inside white coral sand layer!) ---
    drawGarlicBulbShape(ctx, p.x, bulbY, scaleBulb, {
      solo: isSoloNow ? soloFocus : 0,
      wilt,
      glowing: isSoloNow ? soloFocus : leftCoolGlow * 0.4,
      time,
    });

    // Solo Garlic converging golden sap energy streams (S15!)
    if (isSoloNow && soloFocus > 0.1) {
      ctx.save();
      for (let k = 0; k < 8; k++) {
        const cyc = (time * 1.4 + k * 0.125) % 1;
        const fromLeaf = k < 4;
        const startX = p.x + (k % 2 === 0 ? -1 : 1) * (fromLeaf ? 22 + k * 4 : 26 + (k - 4) * 5);
        const startY = fromLeaf ? 678 - k * 8 : 818 - (k - 4) * 10;
        const gx = lerp(startX, p.x, easeOutCubic(cyc));
        const gy = lerp(startY, bulbY, easeOutCubic(cyc));
        ctx.fillStyle = "#FFE26A";
        ctx.globalAlpha = soloFocus * Math.sin(cyc * Math.PI);
        ctx.beginPath();
        ctx.arc(gx, gy, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // --- 3. ABOVE-GROUND GARLIC LEAVES (Organic swaying blades) ---
    const leafCol =
      wilt > 0.01
        ? lerpColor("#6FD165", "#D69E36", wilt)
        : lerpColor("#6FD165", "#B5A842", heat * 0.65);
    const leafDark =
      wilt > 0.01
        ? lerpColor("#4AA652", "#9E7022", wilt)
        : lerpColor("#4AA652", "#8E7F32", heat * 0.65);
    const sway = Math.sin(time * 2.8 + p.phase) * 4.5 - windStrength * 26;
    const hBase = p.height * (1 - wilt * 0.42 - heat * 0.16);

    for (let l = 0; l < p.leafCount; l++) {
      const frac = l / (p.leafCount - 1) - 0.5;
      const bladeH = hBase * (0.76 + (1 - Math.abs(frac) * 1.2) * 0.3);
      const spread = frac * 34 * (1 - wilt * 0.12);
      const curlDrop = wilt * 36; // Dramatic curled drooping tips when salt-burned!
      const tipX = p.x + spread + sway + p.lean * 28;
      const tipY = 728 - bladeH + curlDrop;

      ctx.fillStyle = l % 2 === 0 ? leafCol : leafDark;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.3;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(p.x - 4, 730);
      ctx.quadraticCurveTo(
        p.x + spread * 0.45 + sway * 0.45,
        728 - bladeH * 0.65 - wilt * 10,
        tipX,
        tipY
      );
      ctx.quadraticCurveTo(
        p.x + spread * 0.35 + sway * 0.45 + 5,
        728 - bladeH * 0.52,
        p.x + 4,
        730
      );
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  ctx.restore();
}

/**
 * Reusable Garlic Bulb shape (multi-clove Lý Sơn ivory bulb OR smooth round single-clove Tỏi Cô Đơn!)
 */
export function drawGarlicBulbShape(ctx, x, y, scale = 1, { solo = 0, wilt = 0, glowing = 0, time = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Soft warm golden glow halo (e.g. Tỏi cô đơn!)
  if (glowing > 0.05) {
    const pulse = 0.85 + 0.15 * Math.sin(time * 7);
    const rad = ctx.createRadialGradient(0, 0, 4, 0, 0, 34 * pulse);
    rad.addColorStop(0, `rgba(255, 226, 106, ${(0.72 * glowing).toFixed(3)})`);
    rad.addColorStop(1, "rgba(255, 226, 106, 0)");
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.arc(0, 0, 34 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  const bodyCol =
    wilt > 0.01
      ? lerpColor("#FAF5EA", "#B7A078", wilt)
      : lerpColor("#FAF5EA", "#FFF2BD", solo * 0.75);
  const shadeCol = lerpColor("#E2D5BE", "#917B54", wilt);

  // Plump teardrop bulb silhouette
  const rx = lerp(16, 19.5, solo);
  const ry = lerp(13.5, 16.5, solo);
  ctx.fillStyle = bodyCol;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W * 0.9;
  ctx.beginPath();
  ctx.moveTo(0, -ry - 5);
  ctx.bezierCurveTo(rx * 0.6, -ry + 2, rx * 1.15, -2, rx * 0.9, ry * 0.65);
  ctx.quadraticCurveTo(0, ry + 4, -rx * 0.9, ry * 0.65);
  ctx.bezierCurveTo(-rx * 1.15, -2, -rx * 0.6, -ry + 2, 0, -ry - 5);
  ctx.closePath();
  ctx.fill();

  // Cel shading crescent on left-bottom
  ctx.save();
  ctx.clip();
  ctx.fillStyle = shadeCol;
  ctx.beginPath();
  ctx.ellipse(-rx * 0.52, 4, rx * 0.55, ry * 1.15, 0.25, 0, Math.PI * 2);
  ctx.fill();
  // Specular glint on solo garlic
  ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
  ctx.beginPath();
  ctx.ellipse(rx * 0.36, -3, 3.8, 6.2, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Re-stroke outline
  ctx.beginPath();
  ctx.moveTo(0, -ry - 5);
  ctx.bezierCurveTo(rx * 0.6, -ry + 2, rx * 1.15, -2, rx * 0.9, ry * 0.65);
  ctx.quadraticCurveTo(0, ry + 4, -rx * 0.9, ry * 0.65);
  ctx.bezierCurveTo(-rx * 1.15, -2, -rx * 0.6, -ry + 2, 0, -ry - 5);
  ctx.closePath();
  ctx.stroke();

  // Multi-clove ribs (fade out completely as `solo -> 1` so Tỏi Cô Đơn is unmistakably ONE unified clove!)
  if (solo < 0.85) {
    ctx.save();
    ctx.globalAlpha = 1 - solo;
    ctx.strokeStyle = "rgba(44, 34, 30, 0.42)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -ry - 1);
    ctx.quadraticCurveTo(-7, 2, -5, ry);
    ctx.moveTo(0, -ry - 1);
    ctx.quadraticCurveTo(7, 2, 5, ry);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * 4. Sunbeams, Shimmering Heat Waves & Sand Sun-Reflection Arrows (S05 & S06)
 */
export function drawSunHeatAndReflection(ctx, time, { heatAmt = 0, reflectAmt = 0 } = {}) {
  ctx.save();
  // S05: Harsh orange heat rays + wavy shimmering heat rising off bare red soil (x: 780..1050)
  if (heatAmt > 0.04) {
    ctx.save();
    ctx.globalAlpha = heatAmt * 0.72;
    // Downward scorching sunbeams
    for (let i = 0; i < 4; i++) {
      const bx = 815 + i * 72;
      const grad = ctx.createLinearGradient(bx + 35, 430, bx, 740);
      grad.addColorStop(0, "rgba(255, 210, 75, 0)");
      grad.addColorStop(0.5, "rgba(255, 165, 65, 0.36)");
      grad.addColorStop(1, "rgba(235, 84, 48, 0.52)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(bx + 25, 430);
      ctx.lineTo(bx + 62, 430);
      ctx.lineTo(bx + 22, 742);
      ctx.lineTo(bx - 18, 742);
      ctx.closePath();
      ctx.fill();
    }
    // Shimmering wavy heat lines rising from baked soil
    ctx.strokeStyle = "rgba(255, 108, 56, 0.80)";
    ctx.lineWidth = 3.0;
    ctx.lineCap = "round";
    for (let i = 0; i < 5; i++) {
      const hx = 795 + i * 62;
      ctx.beginPath();
      for (let dy = 0; dy <= 58; dy += 8) {
        const wx = hx + Math.sin(time * 9 + dy * 0.14 + i) * 6;
        const wy = 738 - dy;
        if (dy === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // S06: Sun rays bouncing cleanly upward off gleaming white coral sand!
  if (reflectAmt > 0.04) {
    ctx.save();
    ctx.globalAlpha = reflectAmt;
    for (let i = 0; i < 3; i++) {
      const rx = 835 + i * 95;
      const bounceP = (time * 1.35 + i * 0.28) % 1;
      // Incoming ray (yellow) hitting sand at (rx, 722)
      ctx.strokeStyle = "rgba(255, 224, 102, 0.85)";
      ctx.lineWidth = 4.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(rx - 44, 595);
      ctx.lineTo(rx, 720);
      ctx.stroke();

      // Bounced upward cool-white reflection arrow!
      const bxEnd = rx + 46 * Math.min(1, bounceP * 1.45);
      const byEnd = 720 - 118 * Math.min(1, bounceP * 1.45);
      ctx.strokeStyle = "#7AE8FF";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(rx, 720);
      ctx.lineTo(bxEnd, byEnd);
      ctx.stroke();

      // Arrowhead tip
      const ang = Math.atan2(byEnd - 720, bxEnd - rx);
      ctx.save();
      ctx.translate(bxEnd, byEnd);
      ctx.rotate(ang);
      ctx.fillStyle = "#7AE8FF";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(-7, -6);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-7, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();
}

/**
 * 5. Rain Streaks + Fast Sand Percolation Drainage Droplets (S07 & S11)
 */
export function drawRainAndPercolation(ctx, time, { rainAmt = 0, xMin = 680, xMax = 1520, drainAmt = 0 } = {}) {
  if (rainAmt <= 0.02 && drainAmt <= 0.02) return;
  ctx.save();

  if (rainAmt > 0.02) {
    ctx.strokeStyle = `rgba(210, 242, 255, ${(0.72 * rainAmt).toFixed(3)})`;
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    for (let i = 0; i < 36; i++) {
      const cyc = (time * 2.1 + i * 0.173) % 1;
      const rx = xMin + ((i * 79) % Math.max(100, xMax - xMin)) - cyc * 45;
      const ry = lerp(320, 726, cyc);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 8, ry + 26);
      ctx.stroke();
    }
  }

  // Animated percolation droplets streaming cleanly through porous white coral sand down to roots!
  if (drainAmt > 0.02) {
    ctx.fillStyle = `rgba(92, 224, 255, ${(0.88 * drainAmt).toFixed(3)})`;
    for (let i = 0; i < 20; i++) {
      const cyc = (time * 1.9 + i * 0.13) % 1;
      const dx = 768 + (i % 10) * 32 + Math.sin(i * 4.1) * 8;
      const dy = lerp(724, 835, cyc);
      ctx.beginPath();
      ctx.ellipse(dx, dy, 2.6, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * 6. Bamboo Carrying Pole + Twin Woven Sand Baskets + Animated Pouring Arc (Hook S00!)
 */
export function drawSandCarryingPole(ctx, x, footY, time, { tiltAmt = 0, pourAmt = 0, facing = -1 } = {}) {
  ctx.save();
  ctx.translate(x, footY - 96);
  const bob = Math.sin(time * 9.5) * 2.5 * (1 - tiltAmt);
  ctx.translate(0, bob);
  ctx.rotate(facing * (0.04 + tiltAmt * 0.42));

  // Curved bamboo yoke across shoulders
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-66, 6);
  ctx.quadraticCurveTo(0, -10, 66, 6);
  ctx.stroke();

  ctx.strokeStyle = "#D4A44C";
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(-66, 6);
  ctx.quadraticCurveTo(0, -10, 66, 6);
  ctx.stroke();

  // Draw twin woven sand baskets suspended on ropes
  const drawBasket = (bx, isPouring) => {
    ctx.save();
    ctx.translate(bx, 8);
    // Ropes
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-14, 46);
    ctx.moveTo(0, 0);
    ctx.lineTo(14, 46);
    ctx.stroke();

    ctx.translate(0, 48);
    if (isPouring) ctx.rotate(facing * 0.65 * pourAmt);

    // Mound of white coral sand overflowing top
    ctx.fillStyle = CREAM_WHITE;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 17, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Woven rattan basket trapezoid
    ctx.fillStyle = "#C98C46";
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.lineTo(20, 0);
    ctx.lineTo(14, 24);
    ctx.lineTo(-14, 24);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = CEL_SHADOW;
    ctx.fillRect(-20, 0, 12, 24);
    ctx.strokeStyle = "rgba(44, 34, 30, 0.35)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-18, 9);
    ctx.lineTo(18, 9);
    ctx.moveTo(-16, 17);
    ctx.lineTo(16, 17);
    ctx.stroke();
    ctx.restore();
    // Re-trace basket trapezoid before stroking perimeter!
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.lineTo(20, 0);
    ctx.lineTo(14, 24);
    ctx.lineTo(-14, 24);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  };

  drawBasket(-60, facing < 0 && pourAmt > 0.05);
  drawBasket(60, facing > 0 && pourAmt > 0.05);
  ctx.restore();

  // Animated cascading stream of white coral sand pouring boldly onto red soil!
  if (pourAmt > 0.05) {
    ctx.save();
    const px = x + facing * 66;
    const py = footY - 46;
    ctx.fillStyle = "#FAF5EA";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    // Wide billowing sand cascade + growing splash mound right at field surface!
    ctx.beginPath();
    ctx.moveTo(px - 6, py);
    ctx.quadraticCurveTo(px + facing * 22, py + 18, px + facing * 38, footY - 8);
    ctx.lineTo(px + facing * 12, footY - 8);
    ctx.quadraticCurveTo(px + facing * 2, py + 22, px - 15, py + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fresh pouring white sand splash heap at base of cascade
    const heapR = 14 + pourAmt * 18;
    ctx.fillStyle = "#FAF5EA";
    ctx.beginPath();
    ctx.arc(px + facing * 26, footY - 6, heapR, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Flying sparkling sand grains
    for (let i = 0; i < 18; i++) {
      const cyc = (time * 3.1 + i * 0.09) % 1;
      const gx = px + facing * (6 + cyc * 44) + Math.sin(i * 5.2) * 10;
      const gy = lerp(py, footY - 8, cyc * cyc);
      ctx.fillStyle = i % 3 === 0 ? "#F2C5AC" : "#FAF5EA";
      ctx.beginPath();
      ctx.arc(gx, gy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

/**
 * 7. Wet Salty Sand Bucket (S09 — Ông rushing from ocean with dripping salty sand!)
 */
export function drawWetSandBucket(ctx, x, y, time, { dumpAmt = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-dumpAmt * 1.35);

  // Metal/plastic coastal bucket filled with wet dark gray-tan sand
  ctx.fillStyle = "#3E8FB8";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(-18, -14);
  ctx.lineTo(18, -14);
  ctx.lineTo(13, 18);
  ctx.lineTo(-13, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Wet sand lump peeking out
  ctx.fillStyle = "#B8B19D";
  ctx.beginPath();
  ctx.arc(0, -14, 15, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  // Dripping wet salty sand clumps splashing onto Right Ridge!
  if (dumpAmt > 0.15) {
    ctx.save();
    for (let i = 0; i < 12; i++) {
      const cyc = (time * 3.0 + i * 0.14) % 1;
      const gx = x - 18 - cyc * 32 + Math.sin(i * 3.7) * 7;
      const gy = y + cyc * cyc * 58;
      ctx.fillStyle = i % 3 === 0 ? "#FAF5EA" : "#B5AEA0";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(gx, gy, i % 3 === 0 ? 3.5 : 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
}

/**
 * 8. Left Yard Sand Washing Station, Wooden Sifter Frame & Garlic Harvest Baskets
 */
export function drawWashingStation(ctx, time, { washProgress = 0, siftProgress = 0, showReuseIcon = 0 } = {}) {
  ctx.save();

  // --- A. Sand Washing Mound (x = 595, y = GROUND_Y - 10) ---
  const mx = 595;
  const my = GROUND_Y - 10;
  drawContactShadow(ctx, mx, my + 2, 74, 11, 0.18);
  const moundCol = lerpColor("#BFB8A4", "#FAF5EA", clamp(washProgress, 0, 1));
  ctx.fillStyle = moundCol;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(mx - 68, my);
  ctx.quadraticCurveTo(mx - 22, my - 56, mx, my - 54);
  ctx.quadraticCurveTo(mx + 28, my - 56, mx + 68, my);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = CEL_SHADOW;
  ctx.beginPath();
  ctx.ellipse(mx - 42, my - 10, 36, 46, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Re-trace sand mound path cleanly before stroking!
  ctx.beginPath();
  ctx.moveTo(mx - 68, my);
  ctx.quadraticCurveTo(mx - 22, my - 56, mx, my - 54);
  ctx.quadraticCurveTo(mx + 28, my - 56, mx + 68, my);
  ctx.closePath();
  ctx.stroke();

  // Salt specks fading out as washProgress rises from 0 -> 1
  if (washProgress < 0.85) {
    const saltAlpha = 1 - washProgress;
    ctx.fillStyle = `rgba(255, 255, 255, ${(0.9 * saltAlpha).toFixed(2)})`;
    ctx.strokeStyle = `rgba(44, 34, 30, ${(0.5 * saltAlpha).toFixed(2)})`;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 8; i++) {
      const sx = mx - 38 + i * 11;
      const sy = my - 12 - (i % 3) * 11 + washProgress * 18;
      ctx.fillRect(sx, sy, 5, 5);
      ctx.strokeRect(sx, sy, 5, 5);
    }
  }

  // Freshwater watering can held near Bà + sparkling freshwater shower spraying onto sand mound!
  if (washProgress > 0.04 && washProgress < 0.99) {
    ctx.save();
    // Cute tilted teal watering can right by Bà's hands (x: 525, y: 662)
    ctx.save();
    ctx.translate(525, 662);
    ctx.rotate(0.45);
    ctx.fillStyle = "#3CB8CE";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-14, -12, 26, 22, 6);
    ctx.fill();
    ctx.stroke();
    // Spout & rose head
    ctx.beginPath();
    ctx.moveTo(10, -4);
    ctx.lineTo(28, -14);
    ctx.lineTo(31, -8);
    ctx.lineTo(12, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Sparkling freshwater spray arcs hitting sand mound (x: 552 -> 595)
    for (let i = 0; i < 20; i++) {
      const cyc = (time * 2.8 + i * 0.075) % 1;
      const wx = lerp(552, mx + (i % 5 - 2) * 15, cyc);
      const wy = lerp(664, my - 34, cyc) - Math.sin(cyc * Math.PI) * 20;
      ctx.fillStyle = i % 2 === 0 ? "#5CE0FF" : "#BDF4FF";
      ctx.beginPath();
      ctx.arc(wx, wy, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Runoff salt drainage puddles beneath mound
    ctx.fillStyle = "rgba(92, 224, 255, 0.55)";
    ctx.beginPath();
    ctx.ellipse(mx + 62, my + 2, 24 * Math.min(1, washProgress * 1.5), 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // --- B. Slanted Wooden Mesh Sifter Frame (x = 435, S14 — Sàng lọc cát cũ xài lại!) ---
  const sx = 435;
  const sy = GROUND_Y - 12;
  const shakeX = siftProgress > 0.05 ? Math.sin(time * 28) * 3.5 * siftProgress : 0;
  drawContactShadow(ctx, sx, sy + 2, 54, 9, 0.18);

  // Clean filtered bright white sand cone growing under the sifter!
  if (siftProgress > 0.04) {
    const ch = 36 * easeOutCubic(clamp(siftProgress, 0, 1));
    ctx.fillStyle = CREAM_WHITE;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(sx - 38, sy);
    ctx.quadraticCurveTo(sx, sy - ch * 1.45, sx + 38, sy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Falling filtered clean white grains
    ctx.fillStyle = "#FAF5EA";
    for (let i = 0; i < 10; i++) {
      const cyc = (time * 3.4 + i * 0.13) % 1;
      const gx = sx - 16 + (i % 5) * 8;
      const gy = lerp(sy - 56, sy - 6, cyc);
      ctx.beginPath();
      ctx.arc(gx, gy, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Wooden sifter legs & slanted mesh screen
  ctx.save();
  ctx.translate(sx + shakeX, sy);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  // Support legs
  ctx.fillStyle = "#A8703D";
  ctx.beginPath();
  ctx.roundRect(-42, -62, 10, 62, 4);
  ctx.roundRect(32, -46, 10, 46, 4);
  ctx.fill();
  ctx.stroke();

  // Slanted wooden frame box with mesh lines
  ctx.save();
  ctx.translate(0, -56);
  ctx.rotate(0.24);
  ctx.fillStyle = "#D19A56";
  ctx.beginPath();
  ctx.roundRect(-46, -16, 92, 32, 6);
  ctx.fill();
  ctx.stroke();
  // Wire mesh grid interior
  ctx.fillStyle = "rgba(250, 245, 234, 0.45)";
  ctx.fillRect(-38, -10, 76, 20);
  ctx.strokeStyle = "rgba(44, 34, 30, 0.50)";
  ctx.lineWidth = 1.3;
  for (let gx = -32; gx <= 32; gx += 8) {
    ctx.beginPath();
    ctx.moveTo(gx, -10);
    ctx.lineTo(gx, 10);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();

  // Animated Green Reuse Circular Icon above sifter during S14!
  if (showReuseIcon > 0.05) {
    const sc = easeOutBack(clamp(showReuseIcon, 0, 1), 1.5);
    ctx.save();
    ctx.translate(sx, sy - 116);
    ctx.scale(sc, sc);
    ctx.rotate(time * 1.4);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0.2, Math.PI * 0.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 22, Math.PI + 0.2, Math.PI * 1.85);
    ctx.stroke();

    ctx.strokeStyle = "#4AC973";
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0.2, Math.PI * 0.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 22, Math.PI + 0.2, Math.PI * 1.85);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * 9. Garlic Harvest Basket (filled with ivory Lý Sơn bulbs — regular or glowing solo garlic!)
 */
export function drawGarlicBasket(ctx, x, footY, { scale = 1, solo = false, time = 0 } = {}) {
  ctx.save();
  ctx.translate(x, footY);
  ctx.scale(scale, scale);
  drawContactShadow(ctx, 0, 2, 34, 7, 0.22);

  // Bulbs mounded inside basket
  const bulbCoords = [
    [-16, -24],
    [0, -28],
    [16, -24],
    [-8, -18],
    [10, -18],
  ];
  for (const [bx, by] of bulbCoords) {
    drawGarlicBulbShape(ctx, bx, by, 0.72, { solo: solo ? 1 : 0, glowing: solo ? 0.85 : 0, time });
  }

  // Woven rattan basket body
  ctx.fillStyle = "#C98C46";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(-30, -22);
  ctx.lineTo(30, -22);
  ctx.lineTo(22, 0);
  ctx.lineTo(-22, 0);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = CEL_SHADOW;
  ctx.fillRect(-30, -22, 16, 22);
  ctx.strokeStyle = "rgba(44, 34, 30, 0.35)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-28, -14);
  ctx.lineTo(28, -14);
  ctx.moveTo(-26, -7);
  ctx.lineTo(26, -7);
  ctx.stroke();
  ctx.restore();
  // Re-trace basket trapezoid cleanly before stroking!
  ctx.beginPath();
  ctx.moveTo(-30, -22);
  ctx.lineTo(30, -22);
  ctx.lineTo(22, 0);
  ctx.lineTo(-22, 0);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

/**
 * 10. Wooden Sand Rake Tool (S12 — Actively scraping old aged sand off Left Ridge!)
 */
export function drawRakeTool(ctx, x, y, pullT) {
  ctx.save();
  const rx = lerp(795, 1030, easeOutCubic(clamp(pullT, 0, 1)));
  ctx.translate(rx, y);
  // Handle tilted diagonally
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-58, -68);
  ctx.lineTo(0, 0);
  ctx.stroke();
  ctx.strokeStyle = "#C68B49";
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(-58, -68);
  ctx.lineTo(0, 0);
  ctx.stroke();

  // Metal rake head & teeth touching sand surface
  ctx.fillStyle = "#6F7B82";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-14, -4, 28, 8, 3);
  ctx.fill();
  ctx.stroke();
  for (let i = -10; i <= 10; i += 5) {
    ctx.beginPath();
    ctx.moveTo(i, 4);
    ctx.lineTo(i - 2, 14);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * 11. Dredge Barge & Suction Hose (S12 & S13 — Vacuuming coral sand from seabed onto shore!)
 *     Drawn BEFORE drawOceanFrontOverlay so lower hull & submerged hose clip naturally underwater!
 */
export function drawDredgeBoatAndPipe(ctx, time, { activeAmt = 0, stormWave = 0 } = {}) {
  if (activeAmt <= 0.02) return;
  const waterY = 758 - stormWave * 14;
  const bx = lerp(2060, 1815, easeOutCubic(clamp(activeAmt, 0, 1)));
  const bob = Math.sin(time * (3.8 + stormWave * 2.5)) * (4 + stormWave * 5);
  const tilt = Math.cos(time * 3.2) * (0.04 + stormWave * 0.06);

  ctx.save();

  // Underwater suction pipe descending from barge to coral seabed pit (x: 1735, y: 866)
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 18;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(bx - 18, waterY + bob - 18);
  ctx.quadraticCurveTo(bx - 64, waterY + 34, 1735, 864);
  ctx.stroke();

  ctx.strokeStyle = "#6D7C86";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(bx - 18, waterY + bob - 18);
  ctx.quadraticCurveTo(bx - 64, waterY + 34, 1735, 864);
  ctx.stroke();

  // Discharge pipe arching from barge onto the coastal shore (x: 1475, y: 734)
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(bx - 42, waterY + bob - 24);
  ctx.quadraticCurveTo((bx + 1485) / 2, waterY - 82, 1485, 734);
  ctx.stroke();

  ctx.strokeStyle = "#8C98A0";
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.moveTo(bx - 42, waterY + bob - 24);
  ctx.quadraticCurveTo((bx + 1485) / 2, waterY - 82, 1485, 734);
  ctx.stroke();

  // Animated sucked sand particles flowing UP suction hose and spraying onto shore!
  ctx.fillStyle = "#FAF5EA";
  for (let i = 0; i < 8; i++) {
    const cyc = (time * 2.4 + i * 0.125) % 1;
    const sx = lerp(1735, bx - 22, cyc) - Math.sin(cyc * Math.PI) * 18;
    const sy = lerp(862, waterY + bob - 18, cyc);
    ctx.beginPath();
    ctx.arc(sx, sy, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 8; i++) {
    const cyc = (time * 2.8 + i * 0.125) % 1;
    const dx = 1485 - cyc * 34 + Math.sin(i * 4.2) * 5;
    const dy = 734 - Math.sin(cyc * Math.PI) * 14 + cyc * 8;
    ctx.beginPath();
    ctx.arc(dx, dy, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Wooden barge hull + pump engine box floating on waves
  ctx.translate(bx, waterY + bob);
  ctx.rotate(tilt);

  // Pump engine box & puffing dark exhaust
  ctx.fillStyle = "#D96643";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.roundRect(-24, -42, 48, 28, 6);
  ctx.fill();
  ctx.stroke();

  // Exhaust chimney & smoke puffs
  ctx.fillStyle = "#4A5258";
  ctx.fillRect(8, -56, 8, 16);
  ctx.strokeRect(8, -56, 8, 16);
  for (let i = 0; i < 3; i++) {
    const cyc = (time * 1.8 + i * 0.33) % 1;
    ctx.fillStyle = `rgba(92, 96, 102, ${(0.55 * (1 - cyc)).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(12 + cyc * 24, -60 - cyc * 32, 6 + cyc * 9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Boat hull (extends slightly below waterY so front ocean overlay naturally submerges keel!)
  ctx.fillStyle = "#9E663C";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(-62, -14);
  ctx.lineTo(62, -14);
  ctx.lineTo(48, 18);
  ctx.lineTo(-48, 18);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = "#7D4E2B";
  ctx.fillRect(-62, 2, 124, 18);
  ctx.restore();
  // Re-trace hull path cleanly before stroking!
  ctx.beginPath();
  ctx.moveTo(-62, -14);
  ctx.lineTo(62, -14);
  ctx.lineTo(48, 18);
  ctx.lineTo(-48, 18);
  ctx.closePath();
  ctx.stroke();

  ctx.restore();
}

/**
 * 12. Animated Dimension Caliper Badge ("~2 PHÂN") next to Close-up Coral Sand Layer (S04)
 */
export function drawSandCaliper(ctx, x, topY, botY, progress) {
  const p = clamp(progress, 0, 1);
  if (p <= 0.02) return;
  const sc = easeOutBack(p, 1.5);
  ctx.save();
  ctx.globalAlpha = clamp(p * 3, 0, 1);

  // Dimension vertical bracket spanning topY..botY
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 10, topY);
  ctx.lineTo(x + 6, topY);
  ctx.moveTo(x, topY);
  ctx.lineTo(x, botY);
  ctx.moveTo(x - 10, botY);
  ctx.lineTo(x + 6, botY);
  ctx.stroke();

  ctx.strokeStyle = "#FFE26A";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(x - 10, topY);
  ctx.lineTo(x + 6, topY);
  ctx.moveTo(x, topY);
  ctx.lineTo(x, botY);
  ctx.moveTo(x - 10, botY);
  ctx.lineTo(x + 6, botY);
  ctx.stroke();

  // Crisp pill badge "~2 PHÂN" cleanly floating above the caliper (never overlapping leaves/feet!)
  ctx.translate(x, topY - 28);
  ctx.scale(sc, sc);
  ctx.fillStyle = "#FFF2C2";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-52, -17, 104, 34, 17);
  ctx.fill();
  ctx.stroke();

  ctx.font = `900 19px ${FONT_FAMILY}`;
  ctx.fillStyle = OUTLINE;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("~2 PHÂN", 0, 1);
  ctx.restore();
}

/**
 * 13. Floating Question Thought Bubble (Hook S01 — "?")
 */
export function drawQuestionBubble(ctx, x, y, progress, time) {
  const p = clamp(progress, 0, 1);
  if (p <= 0.02) return;
  const sc = easeOutBack(p, 1.6);
  const floatY = Math.sin(time * 4.5) * 4;

  ctx.save();
  ctx.translate(x, y + floatY);
  ctx.scale(sc, sc);
  ctx.globalAlpha = clamp(p * 3, 0, 1);

  // Thought trail dots
  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(-22, 34, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-12, 22, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Puffy cloud bubble
  ctx.beginPath();
  ctx.arc(-18, -2, 22, 0, Math.PI * 2);
  ctx.arc(0, -14, 26, 0, Math.PI * 2);
  ctx.arc(20, -2, 22, 0, Math.PI * 2);
  ctx.arc(2, 8, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.roundRect(-36, -32, 74, 56, 26);
  ctx.fill();
  ctx.stroke();

  // Bold orange "?" + tiny glistening salt crystal icon inside
  ctx.font = `900 38px ${FONT_FAMILY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = 5;
  ctx.strokeStyle = OUTLINE;
  ctx.strokeText("?", 1, -3);
  ctx.fillStyle = "#FF784E";
  ctx.fillText("?", 1, -3);

  ctx.restore();
}

/**
 * 14. 3-Phase Live Micro-Process Interior for `drawProcessMagnifier` (S08: Khoáng núi lửa + Vỏ san hô -> Thơm nồng cay dịu!)
 *     Zero static PowerPoint arrows — smooth living animation across 3 phases!
 */
export function drawMicroMineralProcess(ctx, innerR, progress, time) {
  const p = clamp(progress, 0, 1);
  // Warm cream-to-soft-sky background split with gentle volcanic & coral zones
  const bg = ctx.createRadialGradient(0, 0, 10, 0, 0, innerR);
  bg.addColorStop(0, "#FFFDF6");
  bg.addColorStop(0.68, "#F7EBD5");
  bg.addColorStop(1, "#E8D4B4");
  ctx.fillStyle = bg;
  ctx.fillRect(-innerR, -innerR, innerR * 2, innerR * 2);

  // Subtle decorative bottom soil arc
  ctx.fillStyle = "rgba(168, 72, 48, 0.24)";
  ctx.beginPath();
  ctx.arc(0, innerR * 0.92, innerR * 0.95, Math.PI, 0);
  ctx.fill();

  // Phase 1 (0..0.45): Red volcanic mineral nuggets (left) + White coral shell pieces (right) swirl inward!
  const mixP = smoothstep(0.05, 0.55, p);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + time * 1.8;
    const dist = lerp(innerR * 0.62, 16, mixP);
    // Volcanic red-gold mineral orb
    const vx = -lerp(innerR * 0.42, 0, mixP) + Math.cos(a) * dist * 0.42;
    const vy = Math.sin(a) * dist * 0.48 + 10;
    ctx.fillStyle = i % 2 === 0 ? "#D95638" : "#FFAA44";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(vx, vy, 7.5 * (1 - smoothstep(0.58, 0.78, p) * 0.5), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Coral white-pink shell fragment
    const cx = lerp(innerR * 0.42, 0, mixP) + Math.cos(a + 1.1) * dist * 0.42;
    const cy = Math.sin(a + 1.1) * dist * 0.48 - 8;
    ctx.fillStyle = i % 2 === 0 ? "#FAF5EA" : "#FF9B85";
    ctx.beginPath();
    ctx.roundRect(cx - 6, cy - 4, 12, 8, 4);
    ctx.fill();
    ctx.stroke();
  }

  // Phase 2 & 3 (0.35..1.0): Central Hero Lý Sơn Garlic Bulb grows plump and radiates warm aroma rings!
  const bulbP = smoothstep(0.30, 0.72, p);
  if (bulbP > 0.02) {
    const sc = easeOutBack(bulbP, 1.4) * 2.55;
    // Radiating golden fragrance waves in Phase 3
    const aromaP = smoothstep(0.55, 1.0, p);
    if (aromaP > 0.05) {
      for (let r = 0; r < 3; r++) {
        const cyc = (time * 1.1 + r * 0.33) % 1;
        const rad = 32 + cyc * (innerR * 0.62);
        ctx.strokeStyle = `rgba(255, 190, 60, ${((1 - cyc) * 0.75 * aromaP).toFixed(3)})`;
        ctx.lineWidth = 4.5 * (1 - cyc * 0.5);
        ctx.beginPath();
        ctx.arc(0, 4, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Subtle floating golden sparkles
      for (let s = 0; s < 6; s++) {
        const ang = (s / 6) * Math.PI * 2 + time * 1.2;
        const sx = Math.cos(ang) * (innerR * 0.58);
        const sy = Math.sin(ang) * (innerR * 0.54);
        ctx.fillStyle = "#FFE26A";
        ctx.beginPath();
        ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Center bulb with roots
    ctx.save();
    ctx.strokeStyle = "#E8DEC6";
    ctx.lineWidth = 3.0;
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.moveTo(k * 7, 30);
      ctx.quadraticCurveTo(k * 14, 52, k * 19, 68);
      ctx.stroke();
    }
    drawGarlicBulbShape(ctx, 0, 8, sc, { solo: 0, glowing: aromaP * 0.9, time });
    ctx.restore();
  }

  // Crisp mobile-legible mini labels inside the left/right edges while mixing
  if (p < 0.90) {
    const lblA = 1 - smoothstep(0.70, 0.90, p);
    ctx.save();
    ctx.globalAlpha = lblA;
    ctx.font = `900 20px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 5.5;
    ctx.strokeStyle = CREAM_WHITE;

    ctx.strokeText("KHOÁNG ĐỎ", -innerR * 0.44, -innerR * 0.48);
    ctx.fillStyle = "#B33920";
    ctx.fillText("KHOÁNG ĐỎ", -innerR * 0.44, -innerR * 0.48);

    ctx.strokeText("SAN HÔ", innerR * 0.46, -innerR * 0.48);
    ctx.fillStyle = "#1E7894";
    ctx.fillText("SAN HÔ", innerR * 0.46, -innerR * 0.48);
    ctx.restore();
  }
}

/**
 * 15. Clean Cutaway Layer Labels anchored safely ABOVE the bottom Safe Zone (S02 Wide Cutaway)
 */
export function drawTwoLayerCallout(ctx, progress) {
  const p = clamp(progress, 0, 1);
  if (p <= 0.02) return;
  const sc = easeOutBack(p, 1.4);

  const drawTag = (tx, ty, targetY, text, bg) => {
    ctx.save();
    ctx.globalAlpha = clamp(p * 3, 0, 1);
    // Leader line pointing cleanly to the exact cutaway stratum
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(tx, ty + 18);
    ctx.lineTo(tx, targetY);
    ctx.stroke();
    ctx.strokeStyle = CREAM_WHITE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(tx, ty + 18);
    ctx.lineTo(tx, targetY);
    ctx.stroke();

    ctx.fillStyle = "#FFE26A";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(tx, targetY, 6.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pill tag cleanly floating above the field (never near bottom Safe Zone!)
    ctx.translate(tx, ty);
    ctx.scale(sc, sc);
    ctx.font = `900 22px ${FONT_FAMILY}`;
    const w = ctx.measureText(text).width + 34;
    ctx.fillStyle = bg;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -19, w, 38, 19);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 0, 1);
    ctx.restore();
  };

  drawTag(895, 595, 735, "1. CÁT SAN HÔ", "#FAF5EA");
  drawTag(1305, 595, 800, "2. ĐẤT ĐỎ NÚI LỬA", "#FFD6C2");
}

/**
 * 16. Auto-Width Pill Callout Bubble with Downward Pointer (S15 — "1 TÉP DUY NHẤT", zero text overflow!)
 */
export function drawSoloCalloutBadge(ctx, x, y, text, progress) {
  const p = clamp(progress, 0, 1);
  if (p <= 0.02) return;
  const sc = easeOutBack(p, 1.5);

  ctx.save();
  ctx.globalAlpha = clamp(p * 3, 0, 1);
  ctx.translate(x, y);
  ctx.scale(sc, sc);

  ctx.font = `900 20px ${FONT_FAMILY}`;
  const tw = ctx.measureText(text).width;
  const bw = tw + 34;
  const bh = 38;

  // Grounded drop shadow
  ctx.fillStyle = "rgba(44, 34, 30, 0.20)";
  ctx.beginPath();
  ctx.roundRect(-bw / 2, -bh / 2 + 4, bw, bh, bh / 2);
  ctx.fill();

  // Crisp warm gold-cream speech pill + centered downward pointer
  ctx.fillStyle = "#FFF4CC";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-bw / 2, -bh / 2, bw, bh, bh / 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-9, bh / 2 - 2);
  ctx.lineTo(0, bh / 2 + 12);
  ctx.lineTo(9, bh / 2 - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Mask inner pointer seam cleanly
  ctx.fillStyle = "#FFF4CC";
  ctx.fillRect(-7, bh / 2 - 4, 14, 5);

  ctx.fillStyle = OUTLINE;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 1);
  ctx.restore();
}
