import {
  OUTLINE,
  STROKE_W,
  CREAM_WHITE,
  CEL_SHADOW,
  CANVAS_H,
  drawContactShadow,
} from "../../../src/theme/palette.js";
import {
  clamp,
  lerp,
  smoothstep,
  mulberry32,
} from "../../../src/engine/math.js";
import {
  drawTiledRoof,
  drawWoodPlanks,
  drawOrganicGrassEdge,
  drawBackdropBananaAndFoliage,
  drawDetailedRock,
  drawRockCluster,
} from "../../../src/assets/textures.js";
import {
  drawDynamicWaterSurface,
  drawWaterSplash,
} from "../../../src/assets/effects.js";
import {
  drawShrimp,
  drawFish,
  drawCrab,
} from "../../../src/assets/creatures.js";

export const BANK_Y = 712;
export const BANK_EDGE_X = 515;
export const RIVER_WATER_Y = 742;
export const RIVER_BED_Y = 1042;
export const CHA_CX = 900;
export const CHA_LEFT_X = 760;
export const CHA_RIGHT_X = 1040;

const MUD_PEBBLES = (() => {
  const rng = mulberry32(1801);
  const list = [];
  for (let i = 0; i < 60; i++) {
    list.push({
      x: 40 + rng() * 1720,
      y: RIVER_BED_Y + 20 + rng() * 240,
      rx: 8 + rng() * 16,
      ry: 4 + rng() * 7,
      rot: rng() * Math.PI,
      tone: rng() > 0.5 ? "rgba(32, 20, 12, 0.34)" : "rgba(116, 86, 56, 0.24)",
    });
  }
  return list;
})();

const SUBMERGED_TWIGS = (() => {
  const rng = mulberry32(1808);
  const list = [];
  for (let i = 0; i < 16; i++) {
    const x0 = CHA_LEFT_X + 24 + rng() * (CHA_RIGHT_X - CHA_LEFT_X - 48);
    const y0 = RIVER_BED_Y - 12 - rng() * 115;
    const len = 70 + rng() * 75;
    const ang = -Math.PI + 0.35 + rng() * (Math.PI - 0.7);
    list.push({ x0, y0, len, ang, seed: 1820 + i });
  }
  return list;
})();

/**
 * Draw Mekong Riverbank (Zone A Hut & Bamboo Grove) + Deep Living River Cutaway (Zones B & C)
 */
export function drawMekongBankAndRiver(ctx, theme, time, { nightMix = 0 } = {}) {
  ctx.save();

  // 1. Lush Bamboo Grove & River Palms on Zone A Bank (`x: 140..470`)
  drawBackdropBananaAndFoliage(ctx, 185, BANK_Y, 0.96, 18, time);
  drawBackdropBananaAndFoliage(ctx, 435, BANK_Y, 0.80, 29, time);
  drawBambooClump(ctx, 255, BANK_Y, time, 1811);

  // 2. Rustic Mekong Riverside Hut (`x: 270..418`) with warm glowing lantern window at night!
  const hx = 272;
  const hw = 148;
  drawWoodPlanks(ctx, hx + 10, BANK_Y - 118, hw - 20, 118, {
    color: "#A47242",
    altColor: "#926236",
    vertical: true,
    count: 7,
    grain: true,
  });
  // Hut window — glows warm amber when nightMix > 0.2!
  ctx.fillStyle = nightMix > 0.2 ? "#FFD54F" : "#4E342E";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(hx + 52, BANK_Y - 82, 44, 38, 4);
  ctx.fill();
  ctx.stroke();
  if (nightMix > 0.2) {
    const wg = ctx.createRadialGradient(hx + 74, BANK_Y - 63, 8, hx + 74, BANK_Y - 63, 66);
    wg.addColorStop(0, `rgba(255, 213, 79, ${0.42 * nightMix})`);
    wg.addColorStop(1, "rgba(255, 213, 79, 0)");
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(hx + 74, BANK_Y - 63, 66, 0, Math.PI * 2);
    ctx.fill();
  }
  drawTiledRoof(ctx, hx - 14, BANK_Y - 174, hw + 28, 62, {
    color: "#B96432",
    shadeColor: "#8C4720",
    rows: 4,
    slope: 18,
    ridge: true,
  });

  // Stacked spare leafy branches on Zone A bank ready to load onto sampan
  drawLeafyBranchBundle(ctx, 445, BANK_Y - 12, 0.88, 0.08);

  // 3. Deep River Water Volume (`x: BANK_EDGE_X - 20 .. 1950`, `RIVER_WATER_Y..RIVER_BED_Y`)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(BANK_EDGE_X - 24, RIVER_WATER_Y - 18);
  ctx.lineTo(1950, RIVER_WATER_Y - 18);
  ctx.lineTo(1950, RIVER_BED_Y + 12);
  ctx.lineTo(BANK_EDGE_X + 65, RIVER_BED_Y + 12);
  ctx.quadraticCurveTo(BANK_EDGE_X + 8, RIVER_BED_Y - 24, BANK_EDGE_X - 24, RIVER_WATER_Y - 18);
  ctx.closePath();
  ctx.clip();

  // Opaque Mekong River water body so distant hills NEVER bleed through underwater!
  const waterBase = ctx.createLinearGradient(0, RIVER_WATER_Y, 0, RIVER_BED_Y);
  waterBase.addColorStop(0, "#59B8CC");
  waterBase.addColorStop(0.55, "#338EA8");
  waterBase.addColorStop(1, "#1F647A");
  ctx.fillStyle = waterBase;
  ctx.fillRect(BANK_EDGE_X - 30, RIVER_WATER_Y - 2, 1980, RIVER_BED_Y - RIVER_WATER_Y + 24);

  drawDynamicWaterSurface(ctx, BANK_EDGE_X - 30, 1950, RIVER_WATER_Y, RIVER_BED_Y + 16, time, {
    mode: "calm",
    waveAmp: 4.5,
    flowSpeed: 64,
    foam: true,
  });

  // Nighttime deep luminous indigo river overlay (`nightMix`)
  if (nightMix > 0.02) {
    ctx.fillStyle = `rgba(12, 28, 56, ${0.56 * nightMix})`;
    ctx.fillRect(BANK_EDGE_X - 30, RIVER_WATER_Y - 18, 1500, RIVER_BED_Y - RIVER_WATER_Y + 40);
  }

  // Animated main-channel current ribbons sweeping RIGHT -> LEFT (`x > 1060`) & calming inside chà!
  ctx.strokeStyle = nightMix > 0.4 ? "rgba(144, 202, 249, 0.24)" : "rgba(224, 247, 250, 0.36)";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.setLineDash([24, 20]);
  ctx.lineDashOffset = time * 130;
  for (const cy of [810, 885, 960]) {
    ctx.beginPath();
    ctx.moveTo(1620, cy);
    ctx.lineTo(1065, cy);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();

  // 4. Zone A Riverbank Slope & Deep Dark Silt Riverbed Floor (`y >= RIVER_BED_Y = 1042`)
  const traceEarth = () => {
    ctx.beginPath();
    ctx.moveTo(-260, BANK_Y);
    ctx.lineTo(BANK_EDGE_X, BANK_Y);
    ctx.quadraticCurveTo(BANK_EDGE_X + 35, RIVER_BED_Y - 16, BANK_EDGE_X + 88, RIVER_BED_Y);
    ctx.lineTo(1950, RIVER_BED_Y);
    ctx.lineTo(1950, CANVAS_H + 500);
    ctx.lineTo(-260, CANVAS_H + 500);
    ctx.closePath();
  };
  traceEarth();
  const mudGrad = ctx.createLinearGradient(0, BANK_Y, 0, RIVER_BED_Y + 260);
  mudGrad.addColorStop(0, "#755537");
  mudGrad.addColorStop(0.55, "#593E26");
  mudGrad.addColorStop(1, "#3A2616");
  ctx.fillStyle = mudGrad;
  ctx.fill();

  // Subtle submerged riverbed silt strata & pebbles (clean dark band at bottom for sleek Bottom Hook!)
  ctx.fillStyle = "rgba(28, 16, 8, 0.28)";
  ctx.fillRect(-260, RIVER_BED_Y + 46, 2240, 220);
  for (const p of MUD_PEBBLES) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.tone;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  traceEarth();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.stroke();

  // Organic lush grass on Zone A bank + mossy rocks anchoring slope & riverbed stones (`drawDetailedRock`!)
  drawOrganicGrassEdge(ctx, -180, BANK_EDGE_X + 4, BANK_Y, theme, 1818, []);
  drawRockCluster(ctx, BANK_EDGE_X - 18, BANK_Y + 2, 56, 24, 4, 1822, { style: "mossy", wet: true });
  for (const [rx, ry, rrx, rry, s] of [
    [680, RIVER_BED_Y - 2, 22, 10, 1841],
    [820, RIVER_BED_Y + 1, 19, 9, 1842],
    [990, RIVER_BED_Y - 1, 24, 11, 1843],
    [1175, RIVER_BED_Y + 1, 20, 9, 1844],
  ]) {
    drawDetailedRock(ctx, rx, ry, rrx, rry, s, { style: "river" });
  }

  ctx.restore();
}

function drawBambooClump(ctx, x, footY, time, seed) {
  const sway = Math.sin(time * 1.8 + seed) * 5;
  ctx.save();
  for (const [ox, h] of [[-18, 220], [0, 255], [16, 205]]) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x + ox, footY + 2);
    ctx.quadraticCurveTo(x + ox + sway * 0.4, footY - h * 0.5, x + ox + sway, footY - h);
    ctx.stroke();
    ctx.strokeStyle = "#689F38";
    ctx.lineWidth = 5.5;
    ctx.stroke();
    // Bamboo leaf tufts
    ctx.fillStyle = "#558B2F";
    ctx.beginPath();
    ctx.ellipse(x + ox + sway - 14, footY - h + 8, 18, 6, -0.4, 0, Math.PI * 2);
    ctx.ellipse(x + ox + sway + 14, footY - h + 4, 18, 6, 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawLeafyBranchBundle(ctx, x, y, scale = 1, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  // Forked brown twigs
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-42, 6);
  ctx.lineTo(42, -6);
  ctx.moveTo(-12, 2);
  ctx.lineTo(18, -22);
  ctx.moveTo(4, 0);
  ctx.lineTo(30, 14);
  ctx.stroke();
  ctx.strokeStyle = "#8D5B30";
  ctx.lineWidth = 3.5;
  ctx.stroke();
  // Lush green leaves clustered along twigs
  ctx.fillStyle = "#558B2F";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.8;
  for (const [lx, ly, r] of [[-24, -4, 11], [0, -14, 13], [22, -16, 12], [28, 6, 11], [-4, 10, 10]]) {
    ctx.beginPath();
    ctx.ellipse(lx, ly, r, r * 0.62, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * ZONE B (`CHA_CX = 900`): Bamboo Stakes, Submerged Brushwood Reef, Algae & Floating Water Hyacinth Raft!
 */
export function drawBrushwoodReefAndHyacinth(
  ctx,
  time,
  {
    polesDepth = 1.0, // 0..1 bamboo poles staked into riverbed
    twigFrac = 1.0, // 0..1 fraction of submerged branches present (reduces as Ông lifts branches!)
    algaeProgress = 1.0, // 0..1 lush green algae & moss clinging to submerged twigs
    hyacinthProgress = 1.0, // 0..1 green floating water-hyacinth raft with purple blossoms
    showSunShadeRays = false, // 00:14–00:17 sunlit rays blocked cleanly on top of hyacinth leaves!
    showNoHookBadge = false,
    showCalmFlowOverlay = false,
    showFiveStarHotel = false,
  } = {}
) {
  ctx.save();

  // 1. Deep Cool Emerald-Teal Shade Column beneath floating Water Hyacinth (`00:14–00:17` visibly shaded!)
  if (hyacinthProgress > 0.2) {
    ctx.save();
    const shadeGrad = ctx.createLinearGradient(0, RIVER_WATER_Y, 0, RIVER_BED_Y);
    shadeGrad.addColorStop(0, `rgba(8, 44, 62, ${(showSunShadeRays ? 0.44 : 0.28) * hyacinthProgress})`);
    shadeGrad.addColorStop(1, `rgba(8, 44, 62, ${(showSunShadeRays ? 0.24 : 0.14) * hyacinthProgress})`);
    ctx.fillStyle = shadeGrad;
    ctx.beginPath();
    ctx.moveTo(CHA_LEFT_X + 4, RIVER_WATER_Y + 4);
    ctx.lineTo(CHA_RIGHT_X - 4, RIVER_WATER_Y + 4);
    ctx.lineTo(CHA_RIGHT_X + 18, RIVER_BED_Y);
    ctx.lineTo(CHA_LEFT_X - 18, RIVER_BED_Y);
    ctx.closePath();
    ctx.fill();

    // 3 slanted golden sunbeams stopping squarely on top of the green hyacinth leaves!
    if (showSunShadeRays) {
      const rayGrad = ctx.createLinearGradient(CHA_RIGHT_X + 60, 480, CHA_CX, RIVER_WATER_Y - 10);
      rayGrad.addColorStop(0, "rgba(255, 243, 160, 0.38)");
      rayGrad.addColorStop(1, "rgba(255, 243, 160, 0.14)");
      ctx.fillStyle = rayGrad;
      for (let i = 0; i < 3; i++) {
        const bx = CHA_LEFT_X + 40 + i * 76;
        ctx.beginPath();
        ctx.moveTo(bx + 115, 430);
        ctx.lineTo(bx + 158, 430);
        ctx.lineTo(bx + 36, RIVER_WATER_Y - 12);
        ctx.lineTo(bx - 6, RIVER_WATER_Y - 12);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // 2. Four Sturdy Bamboo Stakes (`cọc tre`) driven firmly into riverbed mud!
  if (polesDepth > 0.05) {
    for (const px of [CHA_LEFT_X, CHA_LEFT_X + 86, CHA_RIGHT_X - 86, CHA_RIGHT_X]) {
      const topY = lerp(520, 668, polesDepth);
      const botY = lerp(740, RIVER_BED_Y + 18, polesDepth);
      ctx.fillStyle = "#9E9D24";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(px - 6, topY, 12, botY - topY, 3);
      ctx.fill();
      ctx.stroke();
      // Bamboo node rings
      ctx.strokeStyle = "#556B2F";
      ctx.lineWidth = 2.0;
      for (let ny = topY + 34; ny < botY - 20; ny += 46) {
        ctx.beginPath();
        ctx.moveTo(px - 6, ny);
        ctx.lineTo(px + 6, ny);
        ctx.stroke();
      }
    }
  }

  // 3. Submerged Brushwood Maze (`đống chà`) + Growing Green Algae Tufts (`rong rêu`)!
  const visibleTwigs = Math.round(SUBMERGED_TWIGS.length * clamp(twigFrac, 0, 1));
  for (let i = 0; i < visibleTwigs; i++) {
    const tw = SUBMERGED_TWIGS[i];
    const sway = Math.sin(time * 2.2 + tw.seed) * 3;
    const x1 = tw.x0 + Math.cos(tw.ang) * tw.len + sway;
    const y1 = tw.y0 + Math.sin(tw.ang) * tw.len * 0.55;
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 8.0;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(tw.x0, tw.y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.strokeStyle = "#6D4C2D";
    ctx.lineWidth = 4.4;
    ctx.stroke();

    // Lush green underwater algae & moss clinging to twigs!
    if (algaeProgress > 0.1) {
      const mx = (tw.x0 + x1) * 0.5;
      const my = (tw.y0 + y1) * 0.5;
      ctx.fillStyle = `rgba(102, 187, 106, ${0.86 * algaeProgress})`;
      ctx.beginPath();
      ctx.ellipse(mx, my, 12 * algaeProgress, 6 * algaeProgress, tw.ang, 0, Math.PI * 2);
      ctx.ellipse(x1, y1, 9 * algaeProgress, 5 * algaeProgress, tw.ang + 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 4. Floating Water Hyacinth Raft (`bè lục bình xanh + hoa tím!`) bobbing smoothly on `RIVER_WATER_Y`
  if (hyacinthProgress > 0.05) {
    const count = Math.round(9 * clamp(hyacinthProgress, 0, 1));
    for (let i = 0; i < count; i++) {
      const hx = CHA_LEFT_X + 20 + i * 30;
      const bob = Math.sin(time * 2.8 + i * 0.9) * 2.5;
      ctx.save();
      ctx.translate(hx, RIVER_WATER_Y - 2 + bob);
      // Submerged dark feathery hyacinth roots dangling into water!
      ctx.strokeStyle = "rgba(46, 36, 28, 0.55)";
      ctx.lineWidth = 1.6;
      for (const rx of [-7, 0, 7]) {
        ctx.beginPath();
        ctx.moveTo(rx, 4);
        ctx.quadraticCurveTo(rx - 4, 20, rx + 2, 34);
        ctx.stroke();
      }
      // Round glossy green water-hyacinth leaves
      ctx.fillStyle = i % 2 === 0 ? "#43A047" : "#558B2F";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(-8, -4, 13, 9, -0.35, 0, Math.PI * 2);
      ctx.ellipse(8, -4, 13, 9, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Signature purple Mekong water-hyacinth blossom spike!
      if (i % 3 === 1) {
        ctx.fillStyle = "#BA68C8";
        ctx.beginPath();
        ctx.ellipse(0, -18, 6, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#FFEE58";
        ctx.beginPath();
        ctx.arc(0, -19, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // 5. Educational Overlays (Hook No-Fishing-Hook badge in open sky right, Calm-Flow indicator, 5-Star Underwater Hotel!)
  if (showNoHookBadge) {
    ctx.save();
    ctx.translate(CHA_RIGHT_X - 18, 604);
    ctx.fillStyle = CREAM_WHITE;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Mini fishing hook icon
    ctx.strokeStyle = "#455A64";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(4, -16);
    ctx.lineTo(4, 8);
    ctx.arc(-4, 8, 8, 0, Math.PI);
    ctx.stroke();
    // Red prohibition slash
    ctx.strokeStyle = "#E53935";
    ctx.lineWidth = 5.0;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.moveTo(-21, -21);
    ctx.lineTo(21, 21);
    ctx.stroke();
    ctx.restore();
  }

  if (showCalmFlowOverlay) {
    // Crisp underwater tag cleanly spaced below sampan hull!
    ctx.save();
    ctx.fillStyle = "#80DEEA";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(CHA_CX - 66, 788, 132, 28, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.font = "900 14px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("NƯỚC ÊM • RONG RÊU", CHA_CX, 803);
    ctx.restore();
  }

  if (showFiveStarHotel) {
    // Glowing golden "★★★★★ KHÁCH SẠN CÁ" sign raised cleanly into open starry sky (`y = 538`, well above heads!)
    ctx.save();
    const bob = Math.sin(time * 3.5) * 3;
    ctx.translate(CHA_CX, 538 + bob);
    ctx.fillStyle = "#FFCA28";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.roundRect(-98, -28, 196, 56, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#D84315";
    ctx.font = "900 19px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("★ ★ ★ ★ ★", 0, -9);
    ctx.fillStyle = OUTLINE;
    ctx.font = "900 16px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.fillText("KHÁCH SẠN CÁ", 0, 12);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Custom Spotted Mekong Snakehead (`cá lóc`) & Giant Blue-Clawed River Prawn (`tôm càng xanh`)!
 */
function drawSnakehead(ctx, x, y, scale = 1, dir = -1, time = 0) {
  const wiggle = Math.sin(time * 9 + x * 0.05) * 0.08;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * scale, scale);
  ctx.rotate(wiggle);
  // Tail fin
  ctx.fillStyle = "#4E6E52";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(-42, -11);
  ctx.lineTo(-40, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Long sleek torpedo snakehead body
  ctx.fillStyle = "#5D7A58";
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Pale belly + dark mottled stripes
  ctx.fillStyle = "#D7CCC8";
  ctx.beginPath();
  ctx.ellipse(2, 5, 22, 5, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = "#2E4632";
  for (const sx of [-14, -4, 6, 15]) {
    ctx.beginPath();
    ctx.ellipse(sx, -4, 3.5, 5, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Eye
  ctx.fillStyle = CREAM_WHITE;
  ctx.beginPath();
  ctx.arc(20, -2, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(21, -2, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGiantPrawn(ctx, x, y, scale = 1, dir = -1, time = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * scale, scale);
  // Iconic long turquoise-blue pincers (`càng xanh`)!
  const pinch = Math.sin(time * 6 + x) * 3;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 5.0;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(14, 2);
  ctx.lineTo(36, -4 + pinch);
  ctx.moveTo(14, 4);
  ctx.lineTo(35, 8 - pinch);
  ctx.stroke();
  ctx.strokeStyle = "#00ACC1";
  ctx.lineWidth = 2.6;
  ctx.stroke();
  // Segmented blue-grey prawn body
  ctx.fillStyle = "#4DD0E1";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 8, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Fan tail
  ctx.beginPath();
  ctx.moveTo(-16, 2);
  ctx.lineTo(-27, -5);
  ctx.lineTo(-25, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Whisker antennae & eye
  ctx.strokeStyle = "#26C6DA";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(15, -3);
  ctx.quadraticCurveTo(28, -16, 38, -14);
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(12, -2, 2.0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Render ALL 5 Living Underwater Species reacting physically to every story beat!
 */
export function drawRiverEcosystemCreatures(
  ctx,
  time,
  {
    shrimpVis = 1.0, // tiny river shrimp (`tép`) & fry (`cá con`)
    bigFishVis = 1.0, // snakeheads, river fish & giant blue prawns
    approachProgress = 1.0, // 0 = swimming in from Zone C (`x=1320`) -> 1 = nestled inside chà!
    branDrop = 0, // 0..1 golden toasted bran falling from night lantern boat
    catchBurst = 0, // 0..1 Mini-Burst #1: lively staggered parabolic leaping fish INSIDE cinched net!
    netCinch = 0, // 0..1 keeps ALL tiny shrimp & fry safely inside the rising net pocket!
    escapeProgress = 0, // 0..1 Mini-Burst #2: entire school bolting RIGHT underneath unpinned net hem!
  } = {}
) {
  ctx.save();

  // Golden toasted rice bran (`cám rang`) sprinkling gently down into night reef!
  if (branDrop > 0.05) {
    ctx.fillStyle = "#FFE082";
    for (let i = 0; i < 16; i++) {
      const p = (time * 0.7 + i * 0.07) % 1;
      const bx = CHA_CX - 64 + ((i * 29) % 128) + Math.sin(time * 3 + i) * 5;
      const by = RIVER_WATER_Y + 8 + p * 210;
      ctx.globalAlpha = (1 - p * 0.7) * branDrop;
      ctx.beginPath();
      ctx.arc(bx, by, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // 1. Tiny River Shrimp (`tép nhỏ`) & Baby Fry (`cá con`) — stay cleanly INSIDE net when netCinch rises!
  if (shrimpVis > 0.05 && escapeProgress < 0.85) {
    for (let i = 0; i < 6; i++) {
      const ox = Math.sin(time * 2.2 + i * 1.3) * (netCinch > 0.1 ? 14 : 28);
      const oy = Math.cos(time * 1.9 + i * 1.7) * (netCinch > 0.1 ? 6 : 14);
      let sx = CHA_LEFT_X + 48 + i * 38 + ox;
      let sy = 845 + (i % 3) * 48 + oy;
      if (netCinch > 0.02) {
        sy = lerp(sy, RIVER_WATER_Y + 18 + (i % 2) * 14, netCinch);
      }
      if (escapeProgress > 0.02) {
        sx += escapeProgress * 390;
        sy = lerp(sy, RIVER_BED_Y - 26, clamp(escapeProgress * 2.2, 0, 1));
      }
      if (i % 2 === 0) {
        drawShrimp(ctx, sx, sy, 0.56, escapeProgress > 0.02 ? 1 : i % 4 === 0 ? 1 : -1, { pink: false, time });
      } else {
        drawFish(ctx, sx, sy, 0.52, escapeProgress > 0.02 ? 1 : -1);
      }
    }
  }

  // 2. Big Fish (`cá lóc`, silvery river fish, `tôm càng xanh`) — lively staggered parabolic leaps INSIDE net!
  if (bigFishVis > 0.05) {
    const residents = [
      { type: "snakehead", homeX: CHA_CX - 55, homeY: 880, startX: 1265, dir: -1, sc: 0.96 },
      { type: "prawn", homeX: CHA_CX + 28, homeY: 982, startX: 1310, dir: -1, sc: 0.94 },
      { type: "fish", homeX: CHA_CX + 52, homeY: 838, startX: 1230, dir: -1, sc: 0.92 },
      { type: "snakehead", homeX: CHA_CX + 12, homeY: 925, startX: 1345, dir: 1, sc: 0.88 },
      { type: "prawn", homeX: CHA_CX - 62, homeY: 992, startX: 1280, dir: 1, sc: 0.86 },
      { type: "fish", homeX: CHA_CX - 18, homeY: 825, startX: 1295, dir: -1, sc: 0.88 },
    ];

    for (let i = 0; i < residents.length; i++) {
      const r = residents[i];
      const bobX = Math.sin(time * 2.0 + i * 1.4) * 20;
      const bobY = Math.cos(time * 2.4 + i * 1.1) * 10;
      let fx = lerp(r.startX, r.homeX, approachProgress) + bobX;
      let fy = r.homeY + bobY;
      let dir = approachProgress < 0.92 ? -1 : r.dir;
      let leapRot = 0;

      if (catchBurst > 0.02) {
        // MINI-BURST #1 (`44.1s -> 46.5s`): Staggered parabolic leaps with ±35° body pitch INSIDE net mouth!
        const lp = (time * 2.4 + i * 0.29) % 1;
        const arc = Math.sin(lp * Math.PI);
        fx = CHA_CX - 86 + i * 34 + Math.cos(lp * Math.PI) * 10 * (i % 2 === 0 ? -1 : 1);
        fy = lerp(r.homeY, RIVER_WATER_Y + 6 - arc * 64, catchBurst);
        dir = i % 2 === 0 ? 1 : -1;
        leapRot = (0.5 - lp) * 1.18 * catchBurst * dir; // ±34° dynamic jump pitch!
      } else if (escapeProgress > 0.02) {
        // MINI-BURST #2 (`52.5s -> 53.0s`): Funneling DOWN to gaping bottom right hole (`x=1056, y=1010`) -> bolting RIGHT!
        const ep = clamp(escapeProgress * 1.15 - i * 0.04, 0, 1);
        if (ep < 0.35) {
          const u = ep / 0.35;
          fx = lerp(r.homeX, CHA_RIGHT_X + 18, u);
          fy = lerp(r.homeY, RIVER_BED_Y - 28 + (i % 2) * 10, u);
        } else {
          const u = (ep - 0.35) / 0.65;
          fx = lerp(CHA_RIGHT_X + 18, 1460 + i * 26, u);
          fy = lerp(RIVER_BED_Y - 28, 850 + (i % 3) * 58, u);
        }
        dir = 1;
      }

      ctx.save();
      ctx.translate(fx, fy);
      if (leapRot) ctx.rotate(leapRot);
      if (r.type === "snakehead") drawSnakehead(ctx, 0, 0, r.sc, dir, time);
      else if (r.type === "prawn") drawGiantPrawn(ctx, 0, 0, r.sc, dir, time);
      else drawFish(ctx, 0, 0, r.sc, dir);
      ctx.restore();
    }
  }

  ctx.restore();
}

/**
 * Circular Surround Curtain Net (`lưới mùng`) & Bottom Lead Sinker Chain (`dây chì`)!
 * - `leadGap = 0`: pinned 100% flush to `RIVER_BED_Y = 1042` (sealed!)
 * - `leadGap = 1`: right hem curls UP `68px` revealing red `"KHE HỞ ĐÁY!"` escape gap!
 */
export function drawSurroundNetAndLeadLine(
  ctx,
  time,
  {
    deployProgress = 1.0, // 0..1 curtain net dropping from surface down to riverbed
    cinchUp = 0, // 0..1 hauling net up at harvest
    leadGap = 0, // 0 = pinned flush, 1 = unpinned lifted gap on right bottom!
    showSealCheck = false,
    showGapWarning = false,
  } = {}
) {
  if (deployProgress <= 0.02) return;
  const leftX = CHA_LEFT_X - 18;
  const rightX = CHA_RIGHT_X + 18;
  const topY = RIVER_WATER_Y - 4;
  const botBaseY = lerp(RIVER_WATER_Y + 20, RIVER_BED_Y - cinchUp * 255, deployProgress);
  const gapLift = leadGap * 68;

  ctx.save();

  // Translucent cyan-green fine curtain mesh
  ctx.beginPath();
  ctx.moveTo(leftX, topY);
  ctx.lineTo(rightX, topY);
  ctx.lineTo(rightX, botBaseY - gapLift);
  ctx.quadraticCurveTo((leftX + rightX) * 0.5 + 48, botBaseY - gapLift * 0.55, leftX, botBaseY);
  ctx.closePath();
  ctx.fillStyle = "rgba(77, 208, 225, 0.20)";
  ctx.fill();

  // Diagonal net mesh weave lines clipped cleanly inside net curtain
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = "rgba(0, 131, 143, 0.38)";
  ctx.lineWidth = 1.4;
  for (let gx = leftX - 240; gx < rightX + 240; gx += 20) {
    ctx.beginPath();
    ctx.moveTo(gx, topY);
    ctx.lineTo(gx + 140, botBaseY + 20);
    ctx.moveTo(gx + 140, topY);
    ctx.lineTo(gx, botBaseY + 20);
    ctx.stroke();
  }
  ctx.restore();

  // Re-trace clean outer net border
  ctx.beginPath();
  ctx.moveTo(leftX, topY);
  ctx.lineTo(rightX, topY);
  ctx.lineTo(rightX, botBaseY - gapLift);
  ctx.quadraticCurveTo((leftX + rightX) * 0.5 + 48, botBaseY - gapLift * 0.55, leftX, botBaseY);
  ctx.closePath();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Floating yellow-orange cork buoys along top waterline
  for (let bx = leftX + 14; bx <= rightX - 10; bx += 36) {
    ctx.fillStyle = "#FF8F00";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(bx, topY, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Heavy Grey Lead Sinker Weights (`dây chì`) along bottom hem!
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    const lx = lerp(leftX, rightX, u);
    const ly = lerp(botBaseY, botBaseY - gapLift, u * u);
    ctx.fillStyle = "#546E7A";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 6.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Green Seal Confirmation Badge (`39.0–42.2s` Close-up #3!)
  if (showSealCheck) {
    ctx.fillStyle = "#66BB6A";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(CHA_CX - 76, RIVER_BED_Y - 58, 152, 30, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.font = "900 14px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✓ DÂY CHÌ KÍN ĐÁY", CHA_CX, RIVER_BED_Y - 42);
  }

  // Flashing Red Bottom Gap Warning (`47.2–53.8s` Twist!)
  if (showGapWarning && leadGap > 0.4) {
    const gx = rightX - 42;
    const gy = RIVER_BED_Y - 28;
    const pulse = 0.85 + Math.sin(time * 12) * 0.15;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = "#FF1744";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(gx - 34, gy);
    ctx.lineTo(gx + 34, gy);
    ctx.lineTo(gx + 22, gy - 10);
    ctx.moveTo(gx + 34, gy);
    ctx.lineTo(gx + 22, gy + 10);
    ctx.stroke();

    ctx.fillStyle = "#FF5252";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(gx - 68, gy - 50, 128, 28, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = CREAM_WHITE;
    ctx.font = "900 14px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("KHE HỞ ĐÁY!", gx - 4, gy - 35);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Southern Mekong Sampan (`xuồng ba lá`) Back & Front layers + Warm Oil Lantern (`đèn dầu`)!
 */
export function drawMekongSampanBack(ctx, x, waterY, time, { hasBranches = false, hasFishBasket = false } = {}) {
  const bob = Math.sin(time * 2.8 + x * 0.01) * 3.0;
  ctx.save();
  ctx.translate(x, waterY + bob);
  ctx.fillStyle = "#5D3A1A";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-116, -15);
  ctx.quadraticCurveTo(0, -7, 116, -15);
  ctx.lineTo(96, 8);
  ctx.lineTo(-96, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (hasBranches) {
    drawLeafyBranchBundle(ctx, -45, -22, 0.78, -0.14);
  }
  if (hasFishBasket) {
    drawWovenFishBasket(ctx, 0, -22, 0.92, { hasFish: true });
  }
  ctx.restore();
}

export function drawMekongSampanFront(ctx, x, waterY, time) {
  const bob = Math.sin(time * 2.8 + x * 0.01) * 3.0;
  ctx.save();
  ctx.translate(x, waterY + bob);
  const traceHull = () => {
    ctx.beginPath();
    ctx.moveTo(-122, -13);
    ctx.quadraticCurveTo(0, -3, 122, -13);
    ctx.quadraticCurveTo(98, 19, 68, 23);
    ctx.lineTo(-68, 23);
    ctx.quadraticCurveTo(-98, 19, -122, -13);
    ctx.closePath();
  };
  traceHull();
  ctx.fillStyle = "#9C6634";
  ctx.fill();
  ctx.save();
  traceHull();
  ctx.clip();
  ctx.fillStyle = "#B87E46";
  ctx.fillRect(-124, -15, 248, 14);
  ctx.fillStyle = CEL_SHADOW;
  ctx.fillRect(-124, 8, 248, 18);
  ctx.restore();
  traceHull();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 250, 235, 0.72)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-84, 23);
  ctx.quadraticCurveTo(0, 27, 84, 23);
  ctx.stroke();
  ctx.restore();
}

/**
 * Glowing Mekong Oil Lantern (`đèn dầu`) casting a golden warm cone onto night water!
 */
export function drawOilLanternWithGlow(ctx, x, y, time, { glowAlpha = 1.0 } = {}) {
  const flicker = 0.92 + Math.sin(time * 18) * 0.08;
  ctx.save();
  if (glowAlpha > 0.05) {
    // Warm golden cone shining down onto dark river surface
    const cone = ctx.createRadialGradient(x, y, 10, x, y + 70, 220);
    cone.addColorStop(0, `rgba(255, 224, 102, ${0.46 * glowAlpha * flicker})`);
    cone.addColorStop(0.55, `rgba(255, 193, 7, ${0.18 * glowAlpha * flicker})`);
    cone.addColorStop(1, "rgba(255, 193, 7, 0)");
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.arc(x, y + 35, 215, 0, Math.PI * 2);
    ctx.fill();
  }
  // Lantern glass chimney & warm flame
  ctx.fillStyle = "#FFE082";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.roundRect(x - 9, y - 14, 18, 22, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FF6D00";
  ctx.beginPath();
  ctx.ellipse(x, y - 2, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Metal cap & base
  ctx.fillStyle = "#5D4037";
  ctx.fillRect(x - 11, y - 18, 22, 5);
  ctx.strokeRect(x - 11, y - 18, 22, 5);
  ctx.fillRect(x - 11, y + 8, 22, 6);
  ctx.strokeRect(x - 11, y + 8, 22, 6);
  ctx.restore();
}

/**
 * Authentic Rounded Woven Bamboo Fish Basket (`sọt tre đan nan`) with bamboo rim, weave texture & fish peeking out!
 */
export function drawWovenFishBasket(ctx, x, y, scale = 1, { hasFish = true } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const traceBody = () => {
    ctx.beginPath();
    ctx.moveTo(-24, -10);
    ctx.lineTo(24, -10);
    ctx.quadraticCurveTo(21, 16, 12, 18);
    ctx.lineTo(-12, 18);
    ctx.quadraticCurveTo(-21, 16, -24, -10);
    ctx.closePath();
  };
  traceBody();
  ctx.fillStyle = "#C89552";
  ctx.fill();

  // Diagonal woven bamboo lattice texture clipped cleanly inside basket body!
  ctx.save();
  traceBody();
  ctx.clip();
  ctx.strokeStyle = "#8D5E2A";
  ctx.lineWidth = 1.6;
  for (let gx = -32; gx <= 32; gx += 8) {
    ctx.beginPath();
    ctx.moveTo(gx, -12);
    ctx.lineTo(gx + 14, 20);
    ctx.moveTo(gx + 14, -12);
    ctx.lineTo(gx, 20);
    ctx.stroke();
  }
  ctx.restore();
  traceBody();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Rounded dark interior opening & bamboo rim lip
  ctx.fillStyle = "#5D3A1A";
  ctx.beginPath();
  ctx.ellipse(0, -10, 24, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Silvery fish peeking playfully out of the round basket rim!
  if (hasFish) {
    ctx.fillStyle = "#CFD8DC";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(-7, -13, 12, 5.2, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#B0BEC5";
    ctx.beginPath();
    ctx.ellipse(8, -14, 11, 4.8, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Dripping Woven Mesh Empty Net + Violently Shaking Crab Clamped onto Ông's Raised LEFT Hand (`55.1–59.0s`!)
 */
export function drawCrabPinchGag(ctx, handX, handY, time) {
  ctx.save();
  // Softly draped EMPTY WOVEN MESH NET (`lưới mắt cáo`) with cross-hatch weave & dripping droplets!
  const sway = Math.sin(time * 8) * 6;
  const traceEmptyNet = () => {
    ctx.beginPath();
    ctx.moveTo(handX - 24, handY + 22);
    ctx.lineTo(handX + 12, handY + 22);
    ctx.quadraticCurveTo(handX + 8 + sway, handY + 78, handX - 8 + sway * 1.4, handY + 114);
    ctx.quadraticCurveTo(handX - 32 + sway, handY + 86, handX - 24, handY + 22);
    ctx.closePath();
  };
  traceEmptyNet();
  ctx.fillStyle = "rgba(77, 208, 225, 0.28)";
  ctx.fill();
  ctx.save();
  traceEmptyNet();
  ctx.clip();
  ctx.strokeStyle = "rgba(0, 121, 136, 0.55)";
  ctx.lineWidth = 1.4;
  for (let gx = handX - 48; gx <= handX + 36; gx += 10) {
    ctx.beginPath();
    ctx.moveTo(gx, handY + 16);
    ctx.lineTo(gx + 34, handY + 120);
    ctx.moveTo(gx + 34, handY + 16);
    ctx.lineTo(gx, handY + 120);
    ctx.stroke();
  }
  ctx.restore();
  traceEmptyNet();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Dripping water drops falling from empty net tip!
  for (let d = 0; d < 2; d++) {
    const dp = (time * 1.8 + d * 0.5) % 1;
    ctx.fillStyle = "#4FC3F7";
    ctx.beginPath();
    ctx.ellipse(handX - 8 + sway + d * 10, handY + 116 + dp * 38, 2.8, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cheeky Red River Crab clamped squarely onto Ông's violently shaking finger!
  const jiggle = Math.sin(time * 28) * 3.5;
  drawCrab(ctx, handX - 10, handY - 6 + jiggle, 0.96, time);

  // Larger Comic "Á! KẸP!" Starburst — text fits 100% snugly INSIDE with energetic shake!
  ctx.translate(handX - 52, handY - 56 + Math.sin(time * 26) * 3);
  const st = 0.96 + Math.sin(time * 22) * 0.09;
  ctx.scale(st, st);
  ctx.fillStyle = "#FFCA28";
  ctx.strokeStyle = "#D84315";
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  for (let p = 0; p < 12; p++) {
    const a = (p / 12) * Math.PI * 2;
    const r = p % 2 === 0 ? 48 : 29;
    if (p === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.font = "900 15px 'Arial Rounded MT Bold', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Á! KẸP!", 0, 1);
  ctx.restore();
}
