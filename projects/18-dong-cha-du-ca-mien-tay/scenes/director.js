import {
  CANVAS_W,
  CANVAS_H,
  getTheme,
  applyMoodTint,
  OUTLINE,
} from "../../../src/theme/palette.js";
import {
  clamp,
  lerp,
  smoothstep,
  EASE_IMPACT,
} from "../../../src/engine/math.js";
import { applyCamera, punchZoom } from "../../../src/engine/camera_core.js";
import { drawKineticTitle } from "../../../src/engine/typography.js";
import {
  drawSkyAndCelestial,
  drawHills,
  drawForegroundCornerFoliage,
} from "../../../src/assets/world.js";
import { drawCycleDiagram } from "../../../src/assets/infographics.js";
import { drawWaterSplash } from "../../../src/assets/effects.js";
import { drawFish } from "../../../src/assets/creatures.js";
import {
  drawGrandfather,
  drawGrandmother,
  drawBentArm,
  getOngShoulderPos,
  getBaShoulderPos,
} from "../../../src/assets/characters.js";
import { evaluateCameraTrack } from "./camera.js";
import {
  BANK_Y,
  BANK_EDGE_X,
  RIVER_WATER_Y,
  CHA_CX,
  CHA_LEFT_X,
  CHA_RIGHT_X,
  drawMekongBankAndRiver,
  drawLeafyBranchBundle,
  drawBrushwoodReefAndHyacinth,
  drawRiverEcosystemCreatures,
  drawSurroundNetAndLeadLine,
  drawMekongSampanBack,
  drawMekongSampanFront,
  drawOilLanternWithGlow,
  drawWovenFishBasket,
  drawCrabPinchGag,
} from "./props_custom.js";

/**
 * Episode 18: Nghề Đóng Chà Dử Cá Sông Nước Miền Tây (68.60s)
 * - Ultra-diverse `1-xo-vuong-mien-tay`-style visual variety:
 *   DAY <-> STARRY LANTERN NIGHT (`26.7–34.4s`) <-> MORNING HARVEST <-> SEPIA TWIST <-> GOLDEN SUNSET FINALE!
 * - 5 Living Underwater Species (tép nhỏ, cá con, cá lóc đốm, tôm càng xanh, cá sông bạc + cua kẹp tay!)
 * - 2 Motion Mini-Bursts:
 *   #1 (`44.0s -> 44.5s`): Lifting brushwood onto boat & pinned net bursting with glittering leaping fish!
 *   #2 (`52.5s -> 53.0s`): Unpinned lead line curled up -> ENTIRE fish school darting underneath out to Zone C big river!
 * - Sleek Bottom Kinetic Hooks (`SAFE_ZONE.bottomHookY = 995`) synced strictly via `getWordTime()`!
 */
export function renderScene(ctx, state) {
  const { time, segment, isSpeaking, title } = state;

  // Smooth Day <-> Starry Lantern Night atmosphere (`26.5 -> 34.6s`)
  const nightMix =
    time >= 26.3 && time <= 34.8
      ? smoothstep(26.3, 27.1, time) * (1 - smoothstep(34.1, 34.8, time))
      : 0;
  const theme = getTheme(nightMix);
  const isFlashback = time >= 46.8 && time < 59.05;

  // Camera + crisp impact punch-zooms (`44.45s` fish catch burst & `57.85s` crab pinch!)
  const baseCam = evaluateCameraTrack(time);
  const punchCatch = punchZoom(time, 44.45, 0.05, 0.25);
  const punchCrab = punchZoom(time, 57.85, 0.06, 0.26);
  const crabShake =
    time >= 57.80 && time <= 58.35 ? (1 - (time - 57.80) / 0.55) * 9 : 0;

  const cam = {
    ...baseCam,
    zoom: baseCam.zoom + punchCatch + punchCrab,
    shake: crabShake,
  };

  // --- WORLD STATE & ECOSYSTEM PROGRESSION ---
  const polesDepth = time < 9.1 ? 1.0 : time < 10.6 ? smoothstep(9.2, 10.4, time) : 1.0;

  let twigFrac = 1.0;
  if (time >= 9.1 && time < 13.5) {
    twigFrac = lerp(0.12, 1.0, smoothstep(10.5, 13.0, time));
  } else if (time >= 42.6 && time < 46.8) {
    twigFrac = 1 - smoothstep(42.8, 44.3, time); // lifted onto boat!
  } else if (time >= 50.8 && time < 59.0) {
    twigFrac = 1 - smoothstep(50.8, 52.1, time); // lifted during twist!
  }

  const algaeProgress =
    time < 9.1
      ? 0.9
      : time < 18.2
        ? 0.08
        : time < 21.8
          ? smoothstep(18.5, 21.2, time)
          : 1.0;

  const hyacinthProgress =
    time < 9.1
      ? 1.0
      : time < 13.8
        ? 0.0
        : time < 16.5
          ? smoothstep(14.0, 16.0, time)
          : time >= 42.5 && time < 59.1
            ? 0.0
            : 1.0;

  const shrimpVis = time < 9.1 ? 0.9 : time < 19.8 ? 0.0 : smoothstep(19.8, 21.6, time);
  const bigFishVis = time < 9.1 ? 0.9 : time < 22.6 ? 0.0 : smoothstep(22.6, 24.4, time);
  const approachProgress =
    time < 22.6 ? 1.0 : time < 26.2 ? smoothstep(22.8, 25.8, time) : 1.0;

  const branDrop =
    time >= 27.9 && time <= 34.2
      ? smoothstep(27.9, 28.5, time) * (1 - smoothstep(33.7, 34.2, time))
      : 0;

  // Net & Lead Sinker states (`35.2–55.1s`)
  let netDeploy = 0;
  let netCinch = 0;
  let leadGap = 0;
  if (time >= 35.4 && time < 46.8) {
    netDeploy = smoothstep(35.5, 38.2, time);
    netCinch = time >= 44.0 ? EASE_IMPACT(clamp((time - 44.0) / 0.55, 0, 1)) : 0;
    leadGap = 0;
  } else if (time >= 46.8 && time < 55.1) {
    netDeploy = 1.0;
    leadGap = smoothstep(47.4, 48.6, time);
  }

  // Mini-Burst #1 (`44.0s -> 44.5s`): Silvery fish leaping UP above waterline!
  const catchBurst =
    time >= 44.10 && time < 46.80 ? EASE_IMPACT(clamp((time - 44.10) / 0.45, 0, 1)) : 0;

  // Mini-Burst #2 (`52.5s -> 53.0s`): Entire school bolting underneath unpinned net out to Zone C!
  const escapeProgress =
    time >= 51.95 && time < 59.05 ? clamp((time - 51.95) / 1.55, 0, 1) : 0;

  // Sampan boat position across the river — NEVER overlaps poles (`760..1040`) and NEVER crops bow on edge!
  // Left dock: `<= 632` (`rightBow <= 750 < 760`), Right dock: `>= 1172` (`leftBow >= 1054 > 1040`)!
  let sampanX = 628;
  if (time < 4.5) sampanX = 628;
  else if (time < 9.0) sampanX = 626;
  else if (time < 18.0) sampanX = 630;
  else if (time < 22.4) sampanX = 480; // Cleanly off-frame left during `1.54x` underwater algae/shrimp macro!
  else if (time < 26.6) sampanX = 628;
  else if (time < 34.5) sampanX = 632; // Parked cleanly LEFT of poles during starry night feeding!
  else if (time < 38.8) sampanX = 1172;
  else if (time < 42.3) sampanX = 1420; // Completely off-frame right during Lead Seal macro!
  else if (time < 46.8) sampanX = 1172;
  else if (time < 50.7) sampanX = 1440; // Completely off-frame right during Twist Gap macro (ZERO cropped bow!)
  else if (time < 55.1) sampanX = 1175;
  else if (time < 59.1) sampanX = 1205;
  else if (time < 64.0) sampanX = 795; // Parked away from Zone A bank so Bà releases baby fish straight into OPEN river!
  else sampanX = lerp(1172, 1260, smoothstep(64.2, 68.5, time));

  const charsInBoat = !(time >= 59.05 && time < 63.95);

  // --- 1. SKY (Day Sun <-> Starry Moonlit Night!) ---
  drawSkyAndCelestial(ctx, theme, time, cam, {
    sunAlpha: 1 - nightMix,
    overcast: 0,
    birds: nightMix < 0.3,
    sunMotes: nightMix < 0.3,
  });
  if (nightMix > 0.1) {
    drawNightStarsAndMoon(ctx, time, nightMix);
  }

  // --- 2. WORLD SPACE ---
  ctx.save();
  applyCamera(ctx, cam, time);

  // 2A. Distant hills + Mekong Riverbank Hut & Deep Living River
  drawHills(ctx, theme, cam);
  drawMekongBankAndRiver(ctx, theme, time, { nightMix });

  // 2B. ZONE B — Bamboo Poles, Submerged Brushwood Reef & Floating Water Hyacinth
  drawBrushwoodReefAndHyacinth(ctx, time, {
    polesDepth,
    twigFrac,
    algaeProgress,
    hyacinthProgress,
    showSunShadeRays: time >= 14.0 && time <= 17.6,
    showNoHookBadge: time >= 0.4 && time <= 4.3,
    showCalmFlowOverlay: time >= 18.2 && time <= 22.0,
    showFiveStarHotel: time >= 31.3 && time <= 34.3,
  });

  // 2C. LIVING UNDERWATER ECOSYSTEM (5 Species: tép, cá con, cá lóc, tôm càng xanh, cá bạc!)
  drawRiverEcosystemCreatures(ctx, time, {
    shrimpVis: time >= 55.1 ? 0 : shrimpVis,
    bigFishVis: time >= 55.1 ? 0 : bigFishVis,
    approachProgress,
    branDrop,
    catchBurst,
    netCinch,
    escapeProgress,
  });

  // 2D. Circular Surround Net & Lead Sinker Line (`lưới mùng + dây chì`)
  drawSurroundNetAndLeadLine(ctx, time, {
    deployProgress: netDeploy,
    cinchUp: netCinch,
    leadGap,
    showSealCheck: time >= 39.0 && time <= 42.2,
    showGapWarning: time >= 47.4 && time <= 53.5,
  });

  // Sparkling water bursts when Hook drops branch (`2.9–3.8s`), branch drop (`10.8–13.2s`), Mini-Burst #1 fish leap (`44.1–46.6s`) & baby fish release (`61.8–63.7s`)!
  if (time >= 2.85 && time <= 3.95) {
    const sp = clamp((time - 2.85) / 0.85, 0, 1);
    drawWaterSplash(ctx, 815, RIVER_WATER_Y + 2, sp, { dir: 1, scale: 1.15, color: "#E0F7FA" });
    drawWaterSplash(ctx, 805, RIVER_WATER_Y + 2, sp, { dir: -1, scale: 1.0, color: "#B3E5FC" });
  }
  if (time >= 10.95 && time <= 13.35) {
    const sp = ((time - 10.95) * 1.25) % 1;
    drawWaterSplash(ctx, 825, RIVER_WATER_Y + 2, sp, { dir: 1, scale: 0.95, color: "#E0F7FA" });
  }
  if (time >= 44.15 && time <= 46.65) {
    const sp = ((time - 44.15) * 1.9) % 1;
    drawWaterSplash(ctx, CHA_CX - 55, RIVER_WATER_Y + 2, sp, { dir: -1, scale: 1.35, color: "#FFFFFF" });
    drawWaterSplash(ctx, CHA_CX + 5, RIVER_WATER_Y + 2, (sp + 0.35) % 1, { dir: 1, scale: 1.40, color: "#E0F7FA" });
    drawWaterSplash(ctx, CHA_CX + 58, RIVER_WATER_Y + 2, (sp + 0.68) % 1, { dir: 1, scale: 1.25, color: "#B3E5FC" });
  }
  if (time >= 61.9 && time <= 63.75) {
    const sp = ((time - 61.9) * 1.5) % 1;
    drawWaterSplash(ctx, 598, RIVER_WATER_Y + 2, sp, { dir: 1, scale: 0.85, color: "#E0F7FA" });
  }

  // 2E. Sampan Back Layer (behind seated characters!)
  drawMekongSampanBack(ctx, sampanX, RIVER_WATER_Y, time, {
    hasBranches: time < 13.5 || (time >= 43.0 && time < 46.8) || time >= 64.0,
    hasFishBasket: time >= 44.5 && time < 46.8,
  });

  // 2F. CHARACTERS (100% Action–Reaction, `lookAt`, `popTime`, ZERO static `cheer`!)
  const { ong, ba, handAction } = computeCharacters(time, isSpeaking, sampanX);

  if (charsInBoat) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(sampanX - 145, 360, 290, RIVER_WATER_Y - 2 - 360);
    ctx.clip();
    drawGrandfather(ctx, ong.x, ong.y, time, ong);
    drawGrandmother(ctx, ba.x, ba.y, time, ba);
    ctx.restore();
  } else {
    drawGrandfather(ctx, ong.x, ong.y, time, ong);
    drawGrandmother(ctx, ba.x, ba.y, time, ba);
  }

  if (handAction) {
    renderCustomHandAction(ctx, handAction, ong, ba, time, nightMix);
  }

  // 2G. Sampan Front Hull Gunwale (in front of seated characters!)
  drawMekongSampanFront(ctx, sampanX, RIVER_WATER_Y, time);

  ctx.restore(); // End World Space

  // --- 3. SCREEN-SPACE OVERLAYS & ACT-5 `drawCycleDiagram` ---
  if (isFlashback) {
    const fbA = smoothstep(46.8, 47.2, time) * (1 - smoothstep(58.6, 59.05, time));
    applyMoodTint(ctx, "warm", fbA * 0.28);
    drawFlashbackVignette(ctx, fbA);
  }

  // SIGNATURE ACT-5 `drawCycleDiagram` (`63.90–66.55s` — CHÀ CẢN DÒNG → RONG NUÔI CÁ → CHỪA CÁ NHỎ!)
  if (time >= 63.90 && time <= 66.55) {
    const enterP = smoothstep(63.90, 64.15, time);
    const exitP = smoothstep(66.22, 66.55, time);
    let activeCount = 0;
    if (time < 64.65) {
      activeCount = lerp(0.0, 1.0, smoothstep(63.95, 64.55, time));
    } else if (time < 65.40) {
      activeCount = lerp(1.0, 2.0, smoothstep(64.65, 65.25, time));
    } else {
      activeCount = lerp(2.0, 3.3, smoothstep(65.40, 66.05, time));
    }

    drawCycleDiagram(ctx, 360, 395, 148, {
      activeCount,
      progress: enterP,
      exitProgress: exitP,
      time,
      dimBackdrop: 0.18,
      labelFontSize: 21,
      nodes: [
        {
          label: "CHÀ CẢN DÒNG XIẾT",
          color: "#6D4C41",
          drawIconFn: drawCycleIconTwigs,
        },
        {
          label: "RONG TÉP NUÔI CÁ",
          color: "#26A69A",
          drawIconFn: drawCycleIconAlgaeFish,
        },
        {
          label: "CHỪA CÁ CON GIỮ SÔNG",
          color: "#FFB300",
          drawIconFn: drawCycleIconReleaseFry,
        },
      ],
    });
  }

  drawForegroundCornerFoliage(ctx, time, cam, {
    style: "tropical",
    alpha: nightMix > 0.4 ? 0.55 : 0.80,
  });

  // --- 4. SLEEK BOTTOM KINETIC HOOK (SYNCED VIA `getWordTime`, `y = 995`, NO BOTTOM SUBS!) ---
  if (title) {
    drawKineticTitle(ctx, title, time, segment ? segment.end : time + 3);
  }
}

// --- Custom Crisp Vector Icons for Act-5 `drawCycleDiagram` ---
function drawCycleIconTwigs(ctx, r) {
  ctx.save();
  ctx.strokeStyle = "#6D4C41";
  ctx.lineWidth = 4.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-r * 0.55, r * 0.30);
  ctx.lineTo(r * 0.50, -r * 0.30);
  ctx.moveTo(-r * 0.15, r * 0.08);
  ctx.lineTo(r * 0.32, r * 0.32);
  ctx.stroke();
  ctx.fillStyle = "#558B2F";
  ctx.beginPath();
  ctx.ellipse(-r * 0.10, -r * 0.16, r * 0.24, r * 0.14, -0.4, 0, Math.PI * 2);
  ctx.ellipse(r * 0.34, -r * 0.24, r * 0.22, r * 0.13, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCycleIconAlgaeFish(ctx, r) {
  ctx.save();
  ctx.fillStyle = "#4DD0E1";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.ellipse(r * 0.06, 0, r * 0.44, r * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-r * 0.35, 0);
  ctx.lineTo(-r * 0.60, -r * 0.22);
  ctx.lineTo(-r * 0.60, r * 0.22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(r * 0.28, -r * 0.05, r * 0.07, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCycleIconReleaseFry(ctx, r) {
  ctx.save();
  ctx.strokeStyle = "#29B6F6";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-r * 0.55, r * 0.26);
  ctx.quadraticCurveTo(0, r * 0.04, r * 0.55, r * 0.26);
  ctx.stroke();
  ctx.fillStyle = "#FFB300";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.14, r * 0.32, r * 0.18, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function renderCustomHandAction(ctx, action, ong, ba, time, nightMix) {
  const oSh = getOngShoulderPos(ong);
  const bSh = getBaShoulderPos(ba);
  const maxLen = 82;

  if (action.type === "drop_branch") {
    // Ông tossing leafy bamboo branch cleanly into the reef (`x = 815`) from left-parked boat!
    const p = time < 4.5 ? smoothstep(2.4, 3.05, time) : ((time - 10.6) * 0.95) % 1;
    const hx = ong.x + 36;
    const hy = ong.y - 88 - Math.sin(p * Math.PI) * 18;
    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + hx) * 0.5, oSh.backY - 8, hx - 8, hy - 6, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5, oSh.frontY + 4, hx + 6, hy + 4, oSh.shirtColor, false, maxLen);
    const bx = lerp(hx + 16, 825, p);
    const by = lerp(hy + 4, RIVER_WATER_Y + 6, p * p);
    if (p < 0.95) {
      drawLeafyBranchBundle(ctx, bx, by, 0.85, p * 0.65);
    }
  } else if (action.type === "stake_pole") {
    // REAL POLE-HAMMERING (`00:09.2–00:10.7`): Ông wielding wooden mallet driving bamboo stake into mud!
    const c = ((time - 9.2) * 1.8) % 1;
    const swing = c < 0.35 ? -0.95 : c < 0.6 ? 0.45 : -0.1;
    const hx = ong.x + 38;
    const hy = ong.y - 102 + swing * 24;
    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + hx) * 0.5, oSh.backY - 12, hx - 8, hy - 8, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5, oSh.frontY - 6, hx + 4, hy + 4, oSh.shirtColor, false, maxLen);
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(swing + 0.4);
    ctx.fillStyle = "#8D5B30";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.fillRect(-3.5, -28, 7, 32);
    ctx.strokeRect(-3.5, -28, 7, 32);
    ctx.fillStyle = "#6D4C2D";
    ctx.beginPath();
    ctx.roundRect(-15, -40, 30, 16, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (action.type === "night_lantern") {
    // Starry Night (boat parked cleanly LEFT of poles at `x=632`!): Ông leans right holding glowing oil lantern & sprinkling bran!
    const lx = ong.x + 42;
    const ly = ong.y - 98;
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + lx) * 0.5, oSh.frontY - 8, lx, ly, oSh.shirtColor, false, maxLen);
    drawOilLanternWithGlow(ctx, lx + 12, ly + 10, time, { glowAlpha: Math.max(0.4, nightMix) });

    const sx = ong.x + 30 + Math.sin(time * 7) * 9;
    const sy = ong.y - 76;
    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + sx) * 0.5, oSh.backY + 8, sx, sy, oSh.shirtColor, false, maxLen);
  } else if (action.type === "lift_branches") {
    // REAL SEQUENTIAL BRANCH LIFTING (`00:42.6–00:44.0`): Ông & Bà hoist leafy twigs one-by-one from water onto boat!
    const lp = ((time - 42.6) / 0.48) % 1;
    const liftArc = Math.sin(lp * Math.PI);
    const bx = lerp(CHA_RIGHT_X - 38, ong.x + 12, lp);
    const by = lerp(RIVER_WATER_Y + 26, ong.y - 46, lp) - liftArc * 46;
    drawLeafyBranchBundle(ctx, bx, by, 0.80, -0.35 + lp * 0.45);
    const hx = clamp(bx + 18, ong.x - 56, ong.x + 12);
    const hy = clamp(by, ong.y - 118, ong.y - 54);
    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + hx) * 0.5, oSh.backY - 6, hx - 6, hy - 6, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5, oSh.frontY + 4, hx + 6, hy + 4, oSh.shirtColor, false, maxLen);
  } else if (action.type === "haul_harvest") {
    // Mini-Burst #1 (`44.0s -> 46.8s`): Ông & Bà hauling up the pinned surround net rope!
    const pull = Math.sin(time * 8) * 8;
    const hx = ong.x - 36;
    const hy = ong.y - 82 + pull;
    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + hx) * 0.5, oSh.backY - 4, hx - 6, hy - 8, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5, oSh.frontY + 8, hx + 4, hy + 6, oSh.shirtColor, false, maxLen);
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(CHA_RIGHT_X + 18, RIVER_WATER_Y - 4);
    ctx.stroke();
    ctx.restore();
  } else if (action.type === "crab_pinch") {
    // Close-up #5 (`55.1–59.0s`): Ông's raised LEFT arm SHAKING VIOLENTLY (`sin(t*28)*9`) pulling the pinching crab!
    const shakeY = Math.sin(time * 28) * 9;
    const shakeX = Math.cos(time * 22) * 4;
    const hx = ong.x - 36 + shakeX;
    const hy = ong.y - 116 + shakeY;
    drawBentArm(ctx, oSh.backX, oSh.backY, oSh.backX + 14, oSh.backY + 14, oSh.backX + 18, oSh.backY + 26, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5, oSh.frontY - 12, hx, hy, oSh.shirtColor, false, maxLen);
    drawCrabPinchGag(ctx, hx, hy, time);
  } else if (action.type === "release_fry") {
    // Zone A Bank (`59.1–63.9s`): Bà gently tilting WOVEN BAMBOO BASKET releasing 3 baby fish straight into OPEN RIVER (`x:565..625`)!
    const tipP = smoothstep(61.4, 62.3, time);
    const bx = ba.x + 38;
    const by = BANK_Y - 58;
    drawBentArm(ctx, bSh.backX, bSh.backY, (bSh.backX + bx) * 0.5, bSh.backY + 8, bx - 6, by - 4, bSh.sleeveColor, true, maxLen);
    drawBentArm(ctx, bSh.frontX, bSh.frontY, (bSh.frontX + bx) * 0.5, bSh.frontY + 12, bx + 6, by + 4, bSh.sleeveColor, true, maxLen);

    // Authentic round woven bamboo fish basket (`sọt tre đan nan`) tilting toward river!
    ctx.save();
    ctx.translate(bx + 12, by);
    ctx.rotate(tipP * 0.85);
    drawWovenFishBasket(ctx, 0, 0, 0.92, { hasFish: true });
    ctx.restore();

    if (tipP > 0.25) {
      for (let i = 0; i < 3; i++) {
        const fp = (time * 1.35 + i * 0.33) % 1;
        // Parabolic rainbow arc landing squarely into OPEN RIVER WATER (`x = 595`, well left of boat at `795`!)
        const fx = lerp(bx + 24, 625 + i * 16, fp);
        const fy = lerp(by + 2, RIVER_WATER_Y + 22, fp * fp) - Math.sin(fp * Math.PI) * 34;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate((fp - 0.35) * 1.1);
        drawFish(ctx, 0, 0, 0.54, 1);
        ctx.restore();
      }
    }
  } else if (action.type === "finale_boat") {
    // Warm Sunset Finale (`66.5–68.6s`): Ông poling wooden boat with fresh green branches, Bà waving warmly!
    const push = Math.sin(time * 3.4) * 9;
    const px = ong.x + 28 + push;
    const py = ong.y - 82;
    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + px) * 0.5, oSh.backY - 6, px - 6, py - 12, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + px) * 0.5, oSh.frontY + 8, px + 4, py + 8, oSh.shirtColor, false, maxLen);
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 7.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(px - 16, py - 56);
    ctx.lineTo(px + 28, RIVER_WATER_Y + 24);
    ctx.stroke();
    ctx.strokeStyle = "#B8974A";
    ctx.lineWidth = 3.8;
    ctx.stroke();
    ctx.restore();

    // Bà waving warmly with one hand (ZERO static `cheer`!)
    const wv = Math.sin(time * 9.0) * 10;
    drawBentArm(ctx, bSh.backX, bSh.backY, bSh.backX - 18, bSh.backY - 12, bSh.backX - 24 + wv, bSh.backY - 38, bSh.sleeveColor, true, maxLen);
    drawBentArm(ctx, bSh.frontX, bSh.frontY, bSh.frontX + 8, bSh.frontY + 14, bSh.frontX + 16, bSh.frontY + 28, bSh.sleeveColor, true, maxLen);
  }
}

function computeCharacters(time, isSpeaking, sampanX) {
  const bob = Math.sin(time * 2.8 + sampanX * 0.01) * 3.0;
  const boatFootY = RIVER_WATER_Y + 46 + bob;

  let ong = {
    x: sampanX + 34,
    y: boatFootY,
    pose: "idle",
    expression: "happy",
    facing: 1,
    isSpeaking: false,
    hat: false,
    scale: 1.04,
    lookAt: "right",
    popTime: null,
    squashY: 1.0,
    bodyTilt: 0,
    walkSpeed: 1.0,
  };
  let ba = {
    x: sampanX - 36,
    y: boatFootY,
    pose: "idle",
    expression: "smug",
    facing: 1,
    isSpeaking: false,
    scale: 1.04,
    lookAt: "right",
    popTime: null,
    squashY: 1.0,
    bodyTilt: 0,
    walkSpeed: 1.0,
  };
  let handAction = null;

  if (time < 4.55) {
    // 00: Hook — Ông tossing green branches into river <-> Bà smug clapping!
    ong.pose = "custom_arms";
    ong.expression = "happy";
    ong.popTime = 2.85;
    handAction = { type: "drop_branch" };

    ba.pose = "clap";
    ba.expression = "smug";
    ba.lookAt = "right";
  } else if (time < 9.15) {
    // 01: Wide 3-Zone Panorama — Ông amazed pointing at teeming fish hotel, Bà smiling!
    ong.pose = "point_right";
    ong.expression = "amazed";
    ong.popTime = 5.70;
    ba.pose = "clap";
    ba.expression = "celebrate";
  } else if (time < 18.05) {
    // 02 (`9.2–10.7s` hammering stakes -> `10.7–13.5s` tossing branches) & 03 (`13.5–18.0s` hyacinth)
    if (time < 10.75) {
      ong.pose = "custom_arms";
      ong.expression = "strain";
      ong.bodyTilt = Math.sin(time * 11) * 0.08;
      handAction = { type: "stake_pole" };
    } else if (time < 13.55) {
      ong.pose = "custom_arms";
      ong.expression = "happy";
      handAction = { type: "drop_branch" };
    } else {
      ong.pose = "point_right";
      ong.expression = "happy";
    }
    ba.pose = "reach_help";
    ba.expression = "happy";
  } else if (time < 26.65) {
    // 04 & 05: Underwater Ecosystem Close-ups — Ông & Bà parked cleanly LEFT of poles peering right!
    ong.x = sampanX + 34;
    ong.pose = "idle";
    ong.expression = "amazed";
    ong.lookAt = "right";
    ba.x = sampanX - 36;
    ba.pose = "idle";
    ba.expression = "happy";
    ba.lookAt = "right";
  } else if (time < 34.45) {
    // 06 & 07: Starry Night Lantern Feeding & 5-Star Hotel (boat parked cleanly LEFT of poles, facing RIGHT!)
    ong.x = sampanX + 36;
    ong.facing = 1;
    ong.pose = "custom_arms";
    ong.expression = time >= 31.3 ? "smug" : "happy";
    ong.lookAt = "right";
    handAction = { type: "night_lantern" };

    ba.x = sampanX - 36;
    ba.facing = 1;
    ba.pose = time >= 31.3 ? "clap" : "idle";
    ba.expression = "happy";
    ba.headTilt = Math.sin(time * 4) * 0.06;
    ba.lookAt = "right";
  } else if (time < 46.80) {
    // 08, 09 & 10: Surround Net -> Lead Seal -> Sequential Branch Lifting (`42.6–44.0s`) -> Silvery Catch (`44.0–46.8s`)!
    ong.x = sampanX - 34;
    ong.facing = -1;
    ong.pose = time >= 42.6 ? "custom_arms" : "idle";
    ong.expression = time >= 44.3 ? "celebrate" : "strain";
    ong.popTime = 44.45;
    ong.lookAt = "left";
    if (time >= 42.6 && time < 44.05) handAction = { type: "lift_branches" };
    else if (time >= 44.05) handAction = { type: "haul_harvest" };

    ba.x = sampanX + 36;
    ba.facing = -1;
    ba.pose = time >= 44.3 ? "clap" : "reach_help";
    ba.expression = time >= 44.3 ? "celebrate" : "happy";
    ba.popTime = 44.50;
    ba.lookAt = "left";
  } else if (time < 55.10) {
    // 11 & 12: Twist Sepia — Forgot Lead Line -> Mini-Burst #2 Fish Escape!
    // ZERO static `cheer` on Bà & dynamic frantic panic sway on Ông (never frozen!)
    ong.x = sampanX - 32;
    ong.facing = -1;
    ong.pose = time >= 51.6 ? "panic" : "idle";
    ong.expression = time >= 51.6 ? "panic" : "smug";
    ong.bodyTilt = time >= 51.6 ? Math.sin(time * 16) * 0.11 : 0;
    ong.headTilt = time >= 51.6 ? Math.cos(time * 18) * 0.09 : 0;
    ong.popTime = time >= 53.0 ? 53.05 : 51.85;
    ong.lookAt = "down";

    ba.x = sampanX + 38;
    ba.facing = -1;
    ba.pose = time >= 52.6 ? "facepalm" : "wave_warn";
    ba.expression = time >= 52.6 ? "exasperated" : "worried";
    ba.headTilt = Math.sin(time * 9) * 0.08;
    ba.popTime = 52.65;
    ba.lookAt = "left";
  } else if (time < 59.05) {
    // 13: CLOSE-UP #5 — Dripping Woven Net & Shaking Crab Pinching Ông's Raised LEFT Finger!
    ong.x = sampanX - 32;
    ong.facing = -1;
    ong.pose = "custom_arms";
    ong.expression = "panic";
    ong.bodyTilt = Math.sin(time * 24) * 0.06;
    ong.popTime = time >= 57.7 ? 57.85 : 55.25;
    ong.lookAt = "left";
    handAction = { type: "crab_pinch" };

    ba.x = sampanX + 48;
    ba.facing = -1;
    ba.pose = "cover_laugh";
    ba.expression = "laugh";
    ba.headTilt = Math.sin(time * 8) * 0.07;
    ba.popTime = 57.92;
    ba.lookAt = "left";
  } else if (time < 63.95) {
    // 14: ZONE A Riverbank — Bà laughing & releasing 3 baby fish into OPEN river water (boat parked far right at `795`!)
    ba.x = BANK_EDGE_X - 38;
    ba.y = BANK_Y;
    ba.facing = 1;
    ba.pose = time >= 61.2 ? "custom_arms" : "cover_laugh";
    ba.expression = time >= 61.2 ? "happy" : "laugh";
    ba.lookAt = "right";
    if (time >= 61.2) handAction = { type: "release_fry" };

    ong.x = BANK_EDGE_X - 112;
    ong.y = BANK_Y;
    ong.facing = 1;
    ong.pose = time >= 61.2 ? "idle" : "slump";
    ong.expression = time >= 61.2 ? "happy" : "exhausted";
    ong.headTilt = Math.sin(time * 4.5) * 0.06;
    ong.lookAt = "right";
  } else {
    // 15: Act-5 Cycle Panorama -> Warm Sunset Sampan Finale (ZERO static `cheer`!)
    ong.x = sampanX + 36;
    ong.facing = 1;
    ong.pose = "custom_arms";
    ong.expression = "happy";
    ong.headTilt = Math.sin(time * 3.8) * 0.05;
    ong.lookAt = "camera";

    ba.x = sampanX - 36;
    ba.facing = 1;
    ba.pose = "custom_arms";
    ba.expression = "happy";
    ba.headTilt = Math.sin(time * 4.0 + 0.6) * 0.05;
    ba.lookAt = "camera";
    handAction = { type: "finale_boat" };
  }

  return { ong, ba, handAction };
}

function drawNightStarsAndMoon(ctx, time, nightMix) {
  ctx.save();
  ctx.globalAlpha = nightMix;
  // Crisp glowing golden crescent moon in upper-right sky
  ctx.fillStyle = "#FFF59D";
  ctx.beginPath();
  ctx.arc(592, 138, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#162A4A";
  ctx.beginPath();
  ctx.arc(606, 128, 30, 0, Math.PI * 2);
  ctx.fill();

  // Twinkling stars across starry Mekong night sky
  const stars = [
    [95, 110, 2.8], [185, 165, 2.2], [260, 92, 3.0], [355, 148, 2.4],
    [445, 88, 2.8], [515, 175, 2.2], [135, 235, 2.0], [310, 220, 2.5],
    [475, 245, 2.1], [648, 215, 2.4],
  ];
  for (let i = 0; i < stars.length; i++) {
    const [sx, sy, sr] = stars[i];
    const tw = 0.5 + 0.5 * Math.sin(time * 4.5 + i * 1.3);
    ctx.fillStyle = `rgba(255, 250, 210, ${tw * nightMix})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFlashbackVignette(ctx, alpha) {
  if (alpha <= 0.02) return;
  ctx.save();
  const grad = ctx.createRadialGradient(
    CANVAS_W / 2,
    CANVAS_H / 2,
    CANVAS_W * 0.34,
    CANVAS_W / 2,
    CANVAS_H / 2,
    CANVAS_H * 0.65
  );
  grad.addColorStop(0, "rgba(130, 82, 32, 0)");
  grad.addColorStop(1, `rgba(92, 54, 18, ${0.38 * alpha})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.restore();
}
