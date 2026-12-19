import {
  CANVAS_W,
  CANVAS_H,
  GROUND_Y,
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
import {
  drawRain,
  drawWaterSplash,
} from "../../../src/assets/effects.js";
import {
  drawGrandfather,
  drawGrandmother,
  drawBentArm,
  getOngShoulderPos,
  getBaShoulderPos,
} from "../../../src/assets/characters.js";
import { evaluateCameraTrack } from "./camera.js";
import {
  KEO_CX,
  POST_L_X,
  POST_R_X,
  CANAL_START_X,
  CANAL_WATER_Y,
  BENCH_CX,
  drawUMinhForestAndCanal,
  drawCarvingBenchAndClearing,
  drawTiltedBeeBranchAndComb,
  drawSampanBack,
  drawSampanFront,
  drawSmokingTorch,
  drawWovenHoneyBasket,
  drawHoneyJar,
} from "./props_custom.js";

/**
 * Episode 17: Nghề Gác Kèo Ong Rừng Tràm U Minh (69.07s)
 * - TRUE 3-ZONE STAGE (Zone A Sunlit Clearing & Bench, Zone B 30° Bee Branch, Zone C U Minh Canal & Sampan)
 * - 2 Motion Mini-Bursts:
 *   #1 (`44.1s -> 44.5s`): Curved knife slicing ONLY golden honey cap cleanly into basket while white brood stays intact!
 *   #2 (`53.4s -> 53.9s`): Furious bee swarm chasing sprinting Ông (`pose: "run"`) -> giant `TÙM!` canal splash!
 * - Act-5 `drawCycleDiagram` + Warm Living U Minh Sampan Finale (ZERO static `cheer`!)
 */
export function renderScene(ctx, state) {
  const { time, segment, isSpeaking, title } = state;
  const theme = getTheme(0);

  const isFlashback = time >= 47.15 && time < 55.85;
  const isHeroRain = time >= 23.35 && time <= 26.45;
  const isTwistRain = time >= 51.35 && time <= 55.20;
  const rainActive = isHeroRain || isTwistRain;
  const overcast = isHeroRain
    ? 0.58 * smoothstep(23.35, 23.85, time) * (1 - smoothstep(26.10, 26.45, time))
    : isTwistRain
      ? 0.60 * smoothstep(51.35, 51.80, time) * (1 - smoothstep(54.75, 55.20, time))
      : 0;

  // Camera + crisp impact punch-zooms (`44.32s` honey slice & `53.80s` canal splash!)
  const baseCam = evaluateCameraTrack(time);
  const punchSlice = punchZoom(time, 44.32, 0.04, 0.22);
  const punchSplash = punchZoom(time, 53.80, 0.06, 0.28);
  const splashShake =
    time >= 53.78 && time <= 54.30 ? (1 - (time - 53.78) / 0.52) * 10 : 0;

  const cam = {
    ...baseCam,
    zoom: baseCam.zoom + punchSlice + punchSplash,
    shake: splashShake,
  };

  // --- WORLD STATE & 3-PHASE PHYSICS ---
  const peelProgress =
    time < 11.7 ? 0.20 : time < 16.0 ? smoothstep(12.0, 15.4, time) : 0.92;

  // Comb visibility & growth across acts
  let combGrowth = 1.0;
  if (time >= 7.45 && time < 26.55) {
    // During clearing/carving/angle-mounting/rain-test show comb neatly for rain check (`20.5–26.5s`), hidden while mounting (`16.0–20.4s`)
    combGrowth = time >= 16.0 && time < 20.5 ? 0.0 : time >= 20.5 ? 0.86 : 1.0;
  } else if (time >= 26.55 && time < 30.25) {
    combGrowth = lerp(0.15, 1.0, smoothstep(26.65, 29.75, time));
  }

  // Mini-Burst #1 (`44.1s -> 44.5s`): 3-Phase Golden Honey Cap Slice!
  // `44.1s`: Anticipation (`honeyCutProgress = 0`), `44.22..44.82s`: crisp detachment & fall into Bà's basket (mid-air drop visible at `44.5s`!)
  let honeyCutProgress = 0;
  if (time >= 44.22 && time < 47.20) {
    honeyCutProgress = EASE_IMPACT(clamp((time - 44.22) / 0.60, 0, 1));
  }

  const smokeDrift =
    time >= 39.5 && time < 47.2
      ? smoothstep(39.7, 41.2, time) * (1 - smoothstep(46.6, 47.2, time))
      : 0;

  const angryChase =
    time >= 51.85 && time < 55.45
      ? smoothstep(51.85, 53.75, time)
      : 0;

  const flatMode = time >= 47.20 && time < 55.85;

  // Zone C Wooden Sampan horizontal glide
  let sampanX = 1365;
  if (time >= 35.1 && time < 39.5) {
    sampanX = lerp(1465, 1315, smoothstep(35.3, 38.9, time));
  } else if (time >= 64.6) {
    sampanX = lerp(1320, 1395, smoothstep(64.8, 69.0, time));
  }
  const showSampan = time < 51.0 || time >= 60.0;
  const ongInSampan = (time >= 35.1 && time < 39.5) || time >= 64.65;
  const ongSplashedInCanal = time >= 53.80 && time < 56.10;

  // --- 1. SKY ---
  drawSkyAndCelestial(ctx, theme, time, cam, {
    sunAlpha: rainActive ? 0.25 : 1.0,
    overcast,
    birds: !rainActive,
    sunMotes: !rainActive,
  });

  // --- 2. WORLD SPACE ---
  ctx.save();
  applyCamera(ctx, cam, time);

  // 2A. Distant green hills + U Minh Melaleuca forest & amber peat canal
  drawHills(ctx, theme, cam);
  drawUMinhForestAndCanal(ctx, theme, time, {
    sunShafts: (time >= 7.5 && time < 16.0) || (time >= 20.5 && time < 23.4),
  });

  // 2B. ZONE A — Carving Sawhorse Bench & Bark-Peeling Branch
  drawCarvingBenchAndClearing(ctx, time, { peelProgress });

  // 2C. ZONE B — 30° Tilted Melaleuca Branch (`kèo ong`) & Giant 1m Wild Honey Comb
  drawTiltedBeeBranchAndComb(ctx, time, {
    flatMode,
    combGrowth,
    honeyCutProgress,
    rainRunoff: rainActive,
    smokeDrift,
    angryChase,
    showNoBoxBadge: time >= 0.4 && time <= 4.05,
    showMeterRuler: time >= 4.5 && time <= 7.35,
    showAngleArc: time >= 16.4 && time <= 20.4,
    showTwoLayerLabels: time >= 30.9 && time <= 34.95,
    showSunWarmGlow: time >= 20.5 && time < 23.4,
  });

  // 2D. ZONE C — Sampan Back Layer (behind seated characters in boat!)
  if (showSampan) {
    drawSampanBack(ctx, sampanX, CANAL_WATER_Y, time, {
      hasNewBranch: time >= 64.65,
      hasHoneyJar: time >= 64.65,
    });
  }

  // 2E. CHARACTERS (100% Action–Reaction, `lookAt`, `popTime`, `pose: "run"` sprint, ZERO static `cheer`!)
  const { ong, ba, handAction } = computeCharacters(time, isSpeaking, sampanX);

  if (ongSplashedInCanal) {
    // Mini-Burst #2 (`53.9s`): Giant parabolic water burst `TÙM!` + Ông bobbing wet in U Minh canal!
    const spP = clamp((time - 53.76) / 0.85, 0, 1);
    if (spP < 0.98) {
      drawWaterSplash(ctx, 1314, CANAL_WATER_Y + 4, spP, { dir: 1, scale: 1.95, color: "#FFFFFF" });
      drawWaterSplash(ctx, 1296, CANAL_WATER_Y + 4, spP, { dir: -1, scale: 1.85, color: "#E0F7FA" });
      drawWaterSplash(ctx, 1306, CANAL_WATER_Y + 2, clamp(spP * 1.15, 0, 1), { dir: 1, scale: 1.45, color: "#B3E5FC" });
    }
    // Clip Ông cleanly at canal waterline so he's genuinely IN the water!
    ctx.save();
    ctx.beginPath();
    ctx.rect(1210, 500, 320, CANAL_WATER_Y + 6 - 500);
    ctx.clip();
    drawGrandfather(ctx, ong.x, ong.y, time, ong);
    ctx.restore();
    // Comic "TÙM!" starburst cleanly above Ông's panicked head (`53.80–54.85s`)!
    if (time >= 53.80 && time <= 54.85) {
      drawTumStarburst(ctx, 1308, CANAL_WATER_Y - 134, time);
    }
  } else if (ongInSampan) {
    // Clip feet slightly inside sampan hull for crisp 2.5D boat seating!
    ctx.save();
    ctx.beginPath();
    ctx.rect(sampanX - 140, 500, 280, CANAL_WATER_Y - 4 - 500);
    ctx.clip();
    drawGrandfather(ctx, ong.x, ong.y, time, ong);
    drawGrandmother(ctx, ba.x, ba.y, time, ba);
    ctx.restore();
  } else {
    drawGrandfather(ctx, ong.x, ong.y, time, ong);
  }

  // Funny green lily pad perched on dripping Ông's head when he climbs onto bank (`56.1–60.2s`)!
  if (time >= 56.1 && time < 60.25) {
    drawLilyPadHat(ctx, ong.x, ong.y - 146, time);
  }

  // Dust clouds kicking up behind Ông's sprinting heels during bee chase (`52.4–53.75s`)!
  if (time >= 52.35 && time < 53.78) {
    drawSprintDustClouds(ctx, ong.x - 26, GROUND_Y - 6, time);
  }

  if (!ongInSampan) {
    drawGrandmother(ctx, ba.x, ba.y, time, ba);
  }

  if (handAction) {
    renderCustomHandAction(ctx, handAction, ong, ba, time, honeyCutProgress);
  }

  // 2F. ZONE C — Sampan Front Gunwale (drawn IN FRONT of seated Ông & Bà!)
  if (showSampan) {
    drawSampanFront(ctx, sampanX, CANAL_WATER_Y, time);
  }

  // 2G. Rain (`drawRain` with strict `clipY = GROUND_Y`, ONLY when `overcast >= 0.2`!)
  if (overcast >= 0.2) {
    drawRain(ctx, cam, time, {
      intensity: isTwistRain ? 1.0 : 0.96,
      angleDeg: 14,
      clipY: GROUND_Y,
      count: 84,
      splash: true,
      seed: 177,
    });
  }

  ctx.restore(); // End World Space

  // --- 3. SCREEN-SPACE OVERLAYS & ACT-5 `drawCycleDiagram` ---
  if (isFlashback) {
    const fbA = smoothstep(47.15, 47.50, time) * (1 - smoothstep(55.45, 55.85, time));
    applyMoodTint(ctx, "warm", fbA * 0.28);
    drawFlashbackVignette(ctx, fbA);
  }

  // SIGNATURE ACT-5 `drawCycleDiagram` (`60.35–64.55s` — HOA TRÀM → KÈO NGHIÊNG 30° → CHỪA TÀNG NHỘNG!)
  if (time >= 60.35 && time <= 64.55) {
    const enterP = smoothstep(60.35, 60.62, time);
    const exitP = smoothstep(64.22, 64.55, time);
    let activeCount = 0;
    if (time < 61.55) {
      activeCount = lerp(0.0, 1.0, smoothstep(60.40, 61.20, time));
    } else if (time < 62.75) {
      activeCount = lerp(1.0, 2.0, smoothstep(61.55, 62.35, time));
    } else {
      activeCount = lerp(2.0, 3.3, smoothstep(62.75, 63.65, time));
    }

    drawCycleDiagram(ctx, 360, 405, 122, {
      activeCount,
      progress: enterP,
      exitProgress: exitP,
      time,
      dimBackdrop: 0.18,
      nodes: [
        {
          label: "RỪNG TRÀM NUÔI HOA",
          color: "#43A047",
          drawIconFn: drawCycleIconBlossom,
        },
        {
          label: "KÈO 30° CHE MƯA",
          color: "#F9A825",
          drawIconFn: drawCycleIconTiltedBranch,
        },
        {
          label: "CHỪA NHỘNG GIỮ ONG",
          color: "#FB8C00",
          drawIconFn: drawCycleIconCombKeep,
        },
      ],
    });
  }

  drawForegroundCornerFoliage(ctx, time, cam, {
    style: "tropical",
    alpha: 0.82,
  });

  // --- 4. TOP KINETIC TITLE / HOOK (NO BOTTOM SUBTITLES!) ---
  if (title) {
    drawKineticTitle(ctx, title, time, segment ? segment.end : time + 3);
  }
}

// --- Custom Crisp Vector Icons for Act-5 `drawCycleDiagram` ---
function drawCycleIconBlossom(ctx, r) {
  ctx.save();
  ctx.fillStyle = "#43A047";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.ellipse(-r * 0.24, r * 0.18, r * 0.28, r * 0.14, -0.5, 0, Math.PI * 2);
  ctx.ellipse(r * 0.24, r * 0.18, r * 0.28, r * 0.14, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FAF5EA";
  for (const [ox, oy] of [[0, -r * 0.22], [-r * 0.22, -r * 0.04], [r * 0.22, -r * 0.04]]) {
    ctx.beginPath();
    ctx.arc(ox, oy, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = "#FFB300";
  ctx.beginPath();
  ctx.arc(0, -r * 0.10, r * 0.13, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCycleIconTiltedBranch(ctx, r) {
  ctx.save();
  ctx.rotate(-0.52);
  ctx.fillStyle = "#E8C587";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-r * 0.62, -r * 0.12, r * 1.24, r * 0.24, 5);
  ctx.fill();
  ctx.stroke();
  // Golden honey comb tucked safely underneath
  ctx.fillStyle = "#FFB300";
  ctx.beginPath();
  ctx.arc(0, r * 0.12, r * 0.30, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  // Raindrop sliding off left low side
  ctx.fillStyle = "#29B6F6";
  ctx.beginPath();
  ctx.arc(-r * 0.48, r * 0.34, r * 0.12, 0, Math.PI * 2);
  ctx.fill();
}

function drawCycleIconCombKeep(ctx, r) {
  ctx.save();
  ctx.fillStyle = "#F3E5C2";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, -r * 0.05, r * 0.52, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FFB300";
  ctx.beginPath();
  ctx.roundRect(-r * 0.50, -r * 0.36, r * 1.0, r * 0.30, 5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function renderCustomHandAction(ctx, action, ong, ba, time, honeyCutProgress) {
  const oSh = getOngShoulderPos(ong);
  const bSh = getBaShoulderPos(ba);
  const maxLen = 84;

  if (action.type === "peel_bark") {
    // 3-phase curved forest machete (`rựa`) stripping bark smooth along the bench branch!
    const c = ((((time - 11.8) % 1.45) + 1.45) % 1.45) / 1.45;
    const p = c < 0.22 ? 0 : c < 0.48 ? EASE_IMPACT((c - 0.22) / 0.26) : 1 - smoothstep(0.75, 1.0, c);
    const hx = lerp(BENCH_CX + 20, BENCH_CX - 34, p);
    const hy = GROUND_Y - 82 + Math.sin(p * Math.PI) * 5;
    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + hx) * 0.5, oSh.backY + 12, hx + 14, hy + 2, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5, oSh.frontY + 12, hx, hy, oSh.shirtColor, false, maxLen);
    // Curved steel machete blade resting right on branch top!
    ctx.save();
    ctx.translate(hx, hy);
    ctx.fillStyle = "#CFD8DC";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-34, 4);
    ctx.quadraticCurveTo(-40, -4, -26, -8);
    ctx.lineTo(0, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (action.type === "mount_keo") {
    // Ông lifting high end of the 30° kèo squarely onto the right Y-fork (`POST_R_X = 992, y = 626`)!
    const hx = POST_R_X + 6;
    const hy = 648;
    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + hx) * 0.5, oSh.backY - 18, hx - 8, hy - 6, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5, oSh.frontY - 14, hx + 4, hy + 4, oSh.shirtColor, false, maxLen);
  } else if (action.type === "paddle_boat") {
    // Ông paddling wooden oar smoothly into the U Minh canal, Bà holding smoking `bó con cúi` in bow!
    const stroke = Math.sin(time * 4.5);
    const hx = ong.x - 24 + stroke * 14;
    const hy = ong.y - 72 + Math.cos(time * 4.5) * 6;
    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + hx) * 0.5, oSh.backY + 8, hx + 8, hy - 10, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5, oSh.frontY + 12, hx - 4, hy + 8, oSh.shirtColor, false, maxLen);
    // Wooden paddle blade dipping into canal water
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hx + 10, hy - 22);
    ctx.lineTo(hx - 24 - stroke * 12, CANAL_WATER_Y + 8);
    ctx.stroke();
    ctx.strokeStyle = "#A47242";
    ctx.lineWidth = 3.6;
    ctx.stroke();
    ctx.restore();

    // Bà holding smoking `bó con cúi` cleanly in front of her!
    const bx = ba.x - 32;
    const by = ba.y - 78;
    drawBentArm(ctx, bSh.backX, bSh.backY, bSh.backX + 10, bSh.backY + 14, bSh.backX + 4, bSh.backY + 26, bSh.sleeveColor, true, maxLen);
    drawBentArm(ctx, bSh.frontX, bSh.frontY, (bSh.frontX + bx) * 0.5, bSh.frontY + 8, bx, by, bSh.sleeveColor, true, maxLen);
    drawSmokingTorch(ctx, bx - 6, by, time, { angle: -0.45, smokeIntensity: 0.75 });
  } else if (action.type === "smoke_bees") {
    // Ông holding smoking `bó con cúi` gently puffing white smoke up toward comb <-> Bà holding woven honey basket!
    const sway = Math.sin(time * 3.8) * 9;
    const tx = ong.x - 42 + sway;
    const ty = GROUND_Y - 122;
    drawBentArm(ctx, oSh.backX, oSh.backY, oSh.backX + 12, oSh.backY + 18, oSh.backX + 6, oSh.backY + 34, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + tx) * 0.5, oSh.frontY - 6, tx, ty, oSh.shirtColor, false, maxLen);
    drawSmokingTorch(ctx, tx - 4, ty - 2, time, { angle: -0.65, smokeIntensity: 1.0 });

    const bx = ba.x - 30;
    const by = GROUND_Y - 76;
    drawBentArm(ctx, bSh.backX, bSh.backY, (bSh.backX + bx) * 0.5, bSh.backY + 12, bx - 6, by - 4, bSh.sleeveColor, true, maxLen);
    drawBentArm(ctx, bSh.frontX, bSh.frontY, (bSh.frontX + bx) * 0.5, bSh.frontY + 14, bx + 6, by + 2, bSh.sleeveColor, true, maxLen);
    drawWovenHoneyBasket(ctx, bx - 4, by + 6, { filled: false });
  } else if (action.type === "cut_honey") {
    // MINI-BURST #1 (`44.1s -> 44.5s`): Ông slicing ONLY golden honey cap cleanly into Bà's woven basket!
    const kx = lerp(KEO_CX + 58, KEO_CX - 18, honeyCutProgress);
    const ky = lerp(708, 732, honeyCutProgress);
    drawBentArm(ctx, oSh.backX, oSh.backY, oSh.backX + 12, oSh.backY + 18, oSh.backX + 6, oSh.backY + 34, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + kx) * 0.5, oSh.frontY - 4, kx, ky, oSh.shirtColor, false, maxLen);
    // Gleaming curved honey knife cutting right along the golden honey seam!
    ctx.save();
    ctx.translate(kx, ky);
    ctx.fillStyle = "#ECEFF1";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-32, 6);
    ctx.lineTo(-28, -5);
    ctx.lineTo(0, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Bà holding woven basket right underneath catching the golden honey chunk!
    const bx = ba.x - 34;
    const by = GROUND_Y - 74;
    drawBentArm(ctx, bSh.backX, bSh.backY, (bSh.backX + bx) * 0.5, bSh.backY + 12, bx - 6, by - 4, bSh.sleeveColor, true, maxLen);
    drawBentArm(ctx, bSh.frontX, bSh.frontY, (bSh.frontX + bx) * 0.5, bSh.frontY + 14, bx + 6, by + 2, bSh.sleeveColor, true, maxLen);
    drawWovenHoneyBasket(ctx, bx - 4, by + 6, { filled: honeyCutProgress > 0.72 });
  } else if (action.type === "greedy_cut") {
    // Twist setup (`47.2–51.0s`): Ông smugly raising knife at flat 0° comb eyeing the ENTIRE comb!
    const kx = ong.x - 40;
    const ky = GROUND_Y - 122 + Math.sin(time * 5) * 6;
    drawBentArm(ctx, oSh.backX, oSh.backY, oSh.backX + 12, oSh.backY + 18, oSh.backX + 6, oSh.backY + 34, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + kx) * 0.5, oSh.frontY - 6, kx, ky, oSh.shirtColor, false, maxLen);
    ctx.save();
    ctx.translate(kx, ky);
    ctx.fillStyle = "#CFD8DC";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-30, -8);
    ctx.lineTo(-26, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (action.type === "finale_boat") {
    // Warm Living U Minh Sampan Finale (`64.65–69.07s` — ZERO static `cheer`!):
    // Ông poling (`chống xuồng`) with long bamboo pole + Bà lifting golden honey jar & waving warmly!
    const polePush = Math.sin(time * 3.4) * 10;
    const px = ong.x + 28 + polePush;
    const py = ong.y - 84;
    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + px) * 0.5, oSh.backY - 6, px - 6, py - 14, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + px) * 0.5, oSh.frontY + 8, px + 4, py + 8, oSh.shirtColor, false, maxLen);
    // Long bamboo punt pole planted into U Minh canal bed
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 7.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(px - 18, py - 58);
    ctx.lineTo(px + 28, CANAL_WATER_Y + 24);
    ctx.stroke();
    ctx.strokeStyle = "#B8974A";
    ctx.lineWidth = 4.0;
    ctx.stroke();
    ctx.restore();

    // Bà waving warmly with one hand & holding golden jar of U Minh honey with the other!
    const wv = Math.sin(time * 8.5) * 10;
    drawBentArm(ctx, bSh.backX, bSh.backY, bSh.backX - 16, bSh.backY - 12, bSh.backX - 22 + wv, bSh.backY - 38, bSh.sleeveColor, true, maxLen);
    const jx = ba.x + 24;
    const jy = ba.y - 76;
    drawBentArm(ctx, bSh.frontX, bSh.frontY, (bSh.frontX + jx) * 0.5, bSh.frontY + 10, jx, jy, bSh.sleeveColor, true, maxLen);
    drawHoneyJar(ctx, jx + 4, jy - 4, 0.92);
  }
}

function computeCharacters(time, isSpeaking, sampanX) {
  let ong = {
    x: 1095,
    y: GROUND_Y,
    pose: "idle",
    expression: "amazed",
    facing: -1,
    isSpeaking: false,
    hat: false,
    scale: 1.06,
    lookAt: "left",
    popTime: null,
    squashY: 1.0,
    bodyTilt: 0,
    walkSpeed: 1.0,
  };
  let ba = {
    x: 1022,
    y: GROUND_Y,
    pose: "point_right",
    expression: "smug",
    facing: -1,
    isSpeaking: false,
    scale: 1.06,
    lookAt: "left",
    popTime: null,
    squashY: 1.0,
    bodyTilt: 0,
    walkSpeed: 1.0,
  };
  let handAction = null;

  if (time < 4.35) {
    // 00: Hook — Bà closest to 30° kèo pointing cleanly LEFT (zero arm overlap!), Ông amazed right!
    ba.x = 1030;
    ba.facing = -1;
    ba.pose = "point_right";
    ba.expression = "smug";
    ba.lookAt = "left";
    ba.isSpeaking = isSpeaking;

    ong.x = 1102;
    ong.facing = -1;
    ong.pose = "idle";
    ong.expression = "amazed";
    ong.popTime = 1.92;
    ong.lookAt = "left";
  } else if (time < 7.45) {
    // 01: Wide Forest Reveal — Ông pointing proudly at 1m comb, Bà clapping!
    ong.x = 690;
    ong.facing = 1;
    ong.pose = "point_right";
    ong.expression = "happy";
    ong.lookAt = "right";

    ba.x = 612;
    ba.facing = 1;
    ba.pose = "clap";
    ba.expression = "celebrate";
    ba.lookAt = "right";
  } else if (time < 11.65) {
    // 02: ZONE A Sunlit Clearing — Bà pointing up at golden morning sunbeams, Ông admiring!
    ba.x = 345;
    ba.facing = -1;
    ba.pose = "point_right";
    ba.expression = "smug";
    ba.lookAt = "left";

    ong.x = 425;
    ong.facing = -1;
    ong.pose = "think";
    ong.expression = "happy";
    ong.popTime = 8.20;
    ong.lookAt = "up";
  } else if (time < 15.95) {
    // 03: ZONE A Close-up #1 — Ông peeling Melaleuca bark smooth on bench <-> Bà reach_help steadying end!
    const c = ((((time - 11.8) % 1.45) + 1.45) % 1.45) / 1.45;
    ong.x = BENCH_CX + 56;
    ong.facing = -1;
    ong.pose = "custom_arms";
    ong.expression = c >= 0.22 && c <= 0.50 ? "strain" : "happy";
    ong.bodyTilt = c >= 0.22 && c <= 0.50 ? -0.09 : 0.02;
    ong.squashY = c >= 0.22 && c <= 0.50 ? 0.93 : 1.0;
    ong.lookAt = "left";
    handAction = { type: "peel_bark" };

    ba.x = BENCH_CX - 102;
    ba.facing = 1;
    ba.pose = "reach_help";
    ba.expression = "happy";
    ba.lookAt = "right";
  } else if (time < 20.50) {
    // 04: ZONE B — Ông lifting high end of 30° kèo onto tall fork <-> Bà on LEFT guiding 30° angle (ZERO arm overlap!)
    ong.x = POST_R_X + 36;
    ong.facing = -1;
    ong.pose = "custom_arms";
    ong.expression = "strain";
    ong.lookAt = "left";
    handAction = { type: "mount_keo" };

    ba.x = POST_L_X - 72;
    ba.facing = 1;
    ba.pose = "point_right";
    ba.expression = "smug";
    ba.lookAt = "right";
  } else if (time < 26.55) {
    // 05: Sun warmth (`20.5–23.3s`) & Hero Macro Rain Runoff (`23.35–26.5s`, characters step back right so ZERO half-cropping!)
    const inMacro = time >= 23.35;
    ong.x = inMacro ? 1140 : 1036;
    ong.facing = -1;
    ong.pose = "idle";
    ong.expression = inMacro ? "amazed" : "happy";
    ong.popTime = 23.75;
    ong.lookAt = "left";

    ba.x = inMacro ? 1205 : 1106;
    ba.facing = -1;
    ba.pose = inMacro ? "point_right" : "idle";
    ba.expression = "smug";
    ba.lookAt = "left";
  } else if (time < 35.10) {
    // 06 & 07: Giant Comb Growth & Two-Layer Cutaway — BOTH Ông & Bà 100% uncropped!
    ong.x = 1020;
    ong.facing = -1;
    ong.pose = "idle";
    ong.expression = "amazed";
    ong.popTime = 27.1;
    ong.lookAt = "left";

    ba.x = 1086;
    ba.facing = -1;
    ba.pose = time < 30.7 ? "clap" : "idle";
    ba.expression = "happy";
    ba.headTilt = Math.sin(time * 4.2) * 0.06;
    ba.lookAt = "left";
  } else if (time < 39.50) {
    // 08: ZONE C — Ông & Bà paddling wooden sampan smoothly into U Minh clearing!
    const bob = Math.sin(time * 2.8) * 3.0;
    ong.x = sampanX + 38;
    ong.y = CANAL_WATER_Y + 46 + bob;
    ong.facing = -1;
    ong.pose = "custom_arms";
    ong.expression = "happy";
    ong.lookAt = "left";

    ba.x = sampanX - 36;
    ba.y = CANAL_WATER_Y + 46 + bob;
    ba.facing = -1;
    ba.pose = "custom_arms";
    ba.expression = "happy";
    ba.lookAt = "left";
    handAction = { type: "paddle_boat" };
  } else if (time < 43.05) {
    // 09: ZONE B — Ông puffing gentle white smoke with `bó con cúi` <-> Bà holding honey basket!
    ong.x = 1018;
    ong.facing = -1;
    ong.pose = "custom_arms";
    ong.expression = "happy";
    ong.lookAt = "left";

    ba.x = 1094;
    ba.facing = -1;
    ba.pose = "custom_arms";
    ba.expression = "happy";
    ba.lookAt = "left";
    handAction = { type: "smoke_bees" };
  } else if (time < 47.18) {
    // 10: CLOSE-UP #4 (Mini-Burst #1: `44.1s -> 44.5s`) — Ông slicing ONLY golden honey cap cleanly!
    ong.x = 1002;
    ong.facing = -1;
    ong.pose = "custom_arms";
    ong.expression = time >= 44.2 && time < 44.8 ? "strain" : "happy";
    ong.bodyTilt = time >= 44.2 && time < 44.8 ? -0.08 : 0.0;
    ong.lookAt = "left";

    ba.x = 1074;
    ba.facing = -1;
    ba.pose = "custom_arms";
    ba.expression = time >= 44.5 ? "celebrate" : "happy";
    ba.popTime = 44.55;
    ba.lookAt = "left";
    handAction = { type: "cut_honey" };
  } else if (time < 51.35) {
    // 11: Sepia Twist Setup — Ông smugly setting flat 0° branch eyeing whole comb <-> Bà `wave_warn + exasperated`!
    ong.x = 1022;
    ong.facing = -1;
    ong.pose = "custom_arms";
    ong.expression = "smug";
    ong.lookAt = "left";
    handAction = { type: "greedy_cut" };

    ba.x = 1106;
    ba.facing = -1;
    ba.pose = "wave_warn";
    ba.expression = "exasperated";
    ba.headTilt = Math.sin(time * 9.5) * 0.09;
    ba.lookAt = "left";
  } else if (time < 56.10) {
    // 12: MINI-BURST #2 (`53.4s -> 53.9s`) — Bees chase Ông FULL SPRINT (`pose: "run"`) -> TÙM! into canal!
    if (time < 53.80) {
      const sp = smoothstep(52.05, 53.78, time);
      ong.x = lerp(995, 1300, sp);
      // Parabolic jump arc right off the canal bank at `53.35–53.80s`!
      const leapP = clamp((time - 53.25) / 0.55, 0, 1);
      ong.y = GROUND_Y - Math.sin(leapP * Math.PI) * 72 + leapP * leapP * 28;
      ong.facing = 1;
      ong.pose = "run";
      ong.expression = "panic";
      ong.bodyTilt = 0.18;
      ong.lookAt = "right";
    } else {
      // Bobbing soaking wet in U Minh canal!
      ong.x = 1308;
      ong.y = CANAL_WATER_Y + 92 + Math.sin(time * 7) * 5;
      ong.facing = -1;
      ong.pose = "panic";
      ong.expression = "panic";
      ong.popTime = 53.82;
      ong.lookAt = "left";
    }

    ba.x = 1138;
    ba.facing = 1;
    ba.pose = time >= 53.85 ? "cover_laugh" : "panic";
    ba.expression = time >= 53.85 ? "laugh" : "worried";
    ba.popTime = 53.90;
    ba.lookAt = "right";
  } else if (time < 60.35) {
    // 13: CLOSE-UP #5 — Bà laughing uncontrollably (`cover_laugh`) on bank <-> wet exhausted Ông with lily pad on head!
    ba.x = 1152;
    ba.facing = 1;
    ba.pose = "cover_laugh";
    ba.expression = "laugh";
    ba.headTilt = Math.sin(time * 7.5) * 0.08;
    ba.lookAt = "right";

    ong.x = 1236;
    ong.y = GROUND_Y;
    ong.facing = -1;
    ong.pose = "slump";
    ong.expression = "exhausted";
    ong.popTime = 56.15;
    ong.lookAt = "left";
  } else if (time < 64.65) {
    // 14: Act-5 Cycle Diagram Panorama — Ông & Bà strolling cheerfully (`walkSpeed` tapered) toward sampan dock!
    const wP = smoothstep(60.45, 64.20, time);
    const spd = Math.sin(wP * Math.PI);
    ong.x = lerp(1030, 1175, wP);
    ong.facing = 1;
    ong.pose = spd > 0.08 ? "walk" : "idle";
    ong.walkSpeed = spd * 1.15;
    ong.expression = "happy";
    ong.lookAt = "right";

    ba.x = lerp(960, 1110, wP);
    ba.facing = 1;
    ba.pose = spd > 0.08 ? "walk" : "idle";
    ba.walkSpeed = spd * 1.15;
    ba.expression = "happy";
    ba.lookAt = "right";
  } else {
    // 15: Warm Living U Minh Sampan Finale — Ông poling boat with new kèo, Bà lifting golden honey jar & waving warmly!
    const bob = Math.sin(time * 2.8) * 3.0;
    ong.x = sampanX + 38;
    ong.y = CANAL_WATER_Y + 46 + bob;
    ong.facing = 1;
    ong.pose = "custom_arms";
    ong.expression = "happy";
    ong.headTilt = Math.sin(time * 3.8) * 0.05;
    ong.lookAt = "camera";

    ba.x = sampanX - 38;
    ba.y = CANAL_WATER_Y + 46 + bob;
    ba.facing = 1;
    ba.pose = "custom_arms";
    ba.expression = "happy";
    ba.headTilt = Math.sin(time * 4.2 + 0.6) * 0.06;
    ba.lookAt = "camera";
    handAction = { type: "finale_boat" };
  }

  return { ong, ba, handAction };
}

function drawTumStarburst(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  const st = 0.94 + Math.sin(time * 22) * 0.10;
  ctx.scale(st, st);
  ctx.fillStyle = "#FFCA28";
  ctx.strokeStyle = "#D84315";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  for (let p = 0; p < 12; p++) {
    const a = (p / 12) * Math.PI * 2;
    const r = p % 2 === 0 ? 36 : 16;
    if (p === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.font = "900 18px 'Arial Rounded MT Bold', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("TÙM!", 0, 1);
  ctx.restore();
}

function drawLilyPadHat(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 4) * 2);
  ctx.rotate(-0.12);
  ctx.fillStyle = "#558B2F";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 9, 0, 0.25, Math.PI * 1.9);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawSprintDustClouds(ctx, x, y, time) {
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const p = (time * 3.8 + i * 0.26) % 1;
    ctx.fillStyle = `rgba(245, 236, 220, ${(1 - p) * 0.85})`;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x - p * 46, y - p * 16 - (i % 2) * 8, 7 + p * 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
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
