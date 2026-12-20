import {
  GROUND_Y,
  getTheme,
  applyMoodTint,
  OUTLINE,
  CREAM_WHITE,
} from "../../../src/theme/palette.js";
import {
  clamp,
  lerp,
  smoothstep,
  easeOutBack,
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
  drawStormFlash,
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
  SAND_YARD_CX,
  CHAT_CX,
  PAN_CX,
  TEA_HUT_X,
  drawCoastalSaltFieldBackdrop,
  drawBlackSandYard,
  drawFilterBoxChat,
  drawSaltDryingPanAndTeaHut,
  drawCoastalNeighbor,
} from "./props_custom.js";
import {
  renderMacroBlackSandStage,
  renderMacroFilterBoxStage,
  renderEggFloatSalinityStage,
} from "./cutaway_stages.js";

/**
 * Episode 20 V2: Khoa Học Dân Gian Nghề Làm Muối Phơi Cát Nam Định (58.44s)
 * Upgraded per full visual & animation audit:
 * - Grounded coastal architecture (brick-footed warehouse, rocky breakwater lighthouse), coconut palms & soft casuarinas
 * - Active multi-cycle outdoor animations (push-pull raking + spreading black sand, dual coconut-ladle watering,
 *   elevated top-down basket pouring into chạt lọc, two-phase brine -> scorching sun steam -> salt pyramid)
 * - 3 rebuilt Macro Cutaway stages (24 volcanic grains + 2-hand clock, grounded filter box, true-to-scale Bà dropping egg)
 * - Solid seamless storm cloud silhouette, Ông actually SITTING sipping tea -> panicking & running in downpour
 * - Giant stretched bright blue waterproof tarp pulled by Bà + 2 uncropped coastal neighbors -> Ông CROUCHED beside empty puddle!
 */
export function renderScene(ctx, state) {
  const { time, segment, isSpeaking, title } = state;

  // Dispatch cleanly to the 3 Dedicated Screen-Space Cutaway Stages!
  if (time >= 8.20 && time < 15.30) {
    renderMacroBlackSandStage(ctx, time);
    if (title) drawKineticTitle(ctx, title, time, segment ? segment.end : time + 3);
    return;
  }
  if (time >= 18.55 && time < 25.95) {
    renderMacroFilterBoxStage(ctx, time);
    if (title) drawKineticTitle(ctx, title, time, segment ? segment.end : time + 3);
    return;
  }
  if (time >= 26.00 && time < 32.25) {
    renderEggFloatSalinityStage(ctx, time);
    if (title) drawKineticTitle(ctx, title, time, segment ? segment.end : time + 3);
    return;
  }

  // --- STAGE 1: MAIN OUTDOOR NAM ĐỊNH COASTAL SALT FIELD ---
  const theme = getTheme(0);
  const isStormApproaching = time >= 40.9 && time < 44.9;
  const isDownpour = time >= 44.9 && time < 48.95;
  const overcast = isStormApproaching
    ? smoothstep(40.9, 42.8, time) * 0.72
    : isDownpour
      ? 0.85 * (1 - smoothstep(48.45, 48.95, time))
      : 0;

  const baseCam = evaluateCameraTrack(time);
  const punchMelt = punchZoom(time, 45.45, 0.06, 0.28);
  const cam = {
    ...baseCam,
    zoom: baseCam.zoom + punchMelt,
    shake: time >= 45.35 && time <= 45.85 ? (1 - (time - 45.35) / 0.50) * 8 : 0,
  };

  // --- WORLD STATE & STRICT STATE CONTINUITY ---
  let spreadProgress = 1.0;
  if (time >= 2.05 && time < 4.95) {
    // Black sand actively spreads across bare clay yard as Ông pushes/pulls the rake!
    spreadProgress = lerp(0.24, 1.0, smoothstep(2.15, 4.55, time));
  } else if (time >= 36.85 && time < 40.90) {
    // Reusing clean washed sand: spreads freshly back out across the yard!
    spreadProgress = lerp(0.32, 1.0, smoothstep(37.1, 40.2, time));
  }

  const wetGloss = time >= 5.0 && time < 8.3 ? smoothstep(5.1, 7.2, time) : 0;
  const saltFrosted = time >= 15.3 && time < 36.8 ? 1.0 : 0;

  // Two-phase Zone C pan: `32.3–34.2s` clear brine pooling -> `34.2–36.8s` scorching sun steam & salt crystallizes -> `45.55–47.35s` melts 100%->0% -> stays 0% in `49.0–53.55s`!
  let saltHeight = 1.0;
  let puddleSpread = 0;
  let evapSteam = 0;
  let meltFoam = 0;
  if (time >= 32.3 && time < 34.2) {
    // Phase A: Pouring clear brine — ZERO premature salt pyramid!
    saltHeight = 0;
    puddleSpread = smoothstep(32.5, 34.0, time);
    evapSteam = smoothstep(33.8, 34.2, time) * 0.4;
  } else if (time >= 34.2 && time < 36.85) {
    // Phase B: Scorching sunbeams + evaporation vapor -> snow-white salt pyramid grows via `easeOutBack`!
    const growP = clamp((time - 34.35) / 1.65, 0, 1);
    saltHeight = easeOutBack(growP);
    puddleSpread = 1 - smoothstep(34.35, 35.4, time);
    evapSteam = Math.sin(clamp((time - 34.2) / 2.2, 0, 1) * Math.PI);
  } else if (time >= 44.9 && time < 48.95) {
    // MINI-BURST #2 (`45.8s` tall 86% pyramid hammered by rain -> `46.5s` 36% collapsing stub -> `47.4s` 0% flat salty puddle!)
    const meltP = smoothstep(45.55, 47.35, time);
    saltHeight = 1 - meltP;
    puddleSpread = clamp(0.18 + meltP * 0.82, 0, 1);
    meltFoam = saltHeight > 0.08 ? 1.0 : 0;
  } else if (time >= 48.95 && time < 53.55) {
    // STRICT STATE CONTINUITY: Salt pyramid is 100% GONE — only flat salty puddle remains!
    saltHeight = 0;
    puddleSpread = 1.0;
  } else if (time >= 53.55 && time < 56.5) {
    saltHeight = 0.88;
    puddleSpread = 0;
  } else {
    saltHeight = 1.0;
    puddleSpread = 0;
  }

  // --- 1. SKY & SEAMLESS SOLID STORM CLOUDS (`40.9–48.95s`) ---
  drawSkyAndCelestial(ctx, theme, time, cam, {
    sunAlpha: 1 - overcast,
    overcast,
    birds: overcast < 0.25,
    sunMotes: overcast < 0.25,
  });
  if (overcast > 0.12) {
    drawDramaticStormClouds(ctx, time, overcast, isDownpour);
  }

  // --- 2. WORLD SPACE ---
  ctx.save();
  applyCamera(ctx, cam, time);

  drawHills(ctx, theme, cam);
  drawCoastalSaltFieldBackdrop(ctx, theme, time);

  // 2A. ZONE A — Black Sand Drying Yard (actively spreads & darkens with water!)
  drawBlackSandYard(ctx, time, { spreadProgress, wetGloss, saltFrosted });

  // 2B. ZONE B — Sedge-Lined Brick Filter Box (`chạt lọc`, step-stool shown when pouring from above; brine flows ONLY after `18.5s`!)
  const pouringChat = time >= 15.3 && time < 18.55;
  drawFilterBoxChat(ctx, time, {
    sandFill: pouringChat ? lerp(0.35, 0.96, smoothstep(15.5, 18.2, time)) : 0.86,
    brineFlow: time >= 18.5 && time < 36.8,
    showStepStool: pouringChat,
  });

  // 2C. ZONE C — White Salt Drying Pan & Thatched Tea Shelter
  drawSaltDryingPanAndTeaHut(ctx, time, {
    saltHeight,
    puddleSpread,
    evapSteam,
    meltFoam,
  });

  // 2D. Mandatory Script Cast + GIANT STRETCHED BRIGHT BLUE TARP (`49.0–53.55s`)!
  const tarpScene = time >= 49.0 && time < 53.55;
  const tarpPulling = time >= 49.0 && time < 50.85;
  const tarpCoverP = tarpScene ? smoothstep(49.05, 50.75, time) : 0;

  if (tarpScene) {
    // Saved neighbor white salt mound on the left (`x = 1102`) cleanly covered by the giant blue tarp!
    drawSavedNeighborSaltPile(ctx, 1102, GROUND_Y);

    // Neighbor #1 (left edge of tarp, `1005`) & Neighbor #2 (far-right edge, `1248`) — ALL 3 bodies + giant tarp 100% unobstructed!
    drawCoastalNeighbor(ctx, 1005, GROUND_Y, time, {
      shirt: "#43A047",
      facing: 1,
      armMode: tarpPulling ? "pull_tarp" : "laugh_point",
      targetX: 1038,
      targetY: GROUND_Y - 76 - Math.sin(time * 8) * 6,
      phase: 0,
    });
    drawCoastalNeighbor(ctx, 1248, GROUND_Y, time, {
      shirt: "#1E88E5",
      facing: tarpPulling ? -1 : 1,
      armMode: tarpPulling ? "pull_tarp" : "laugh_point",
      targetX: 1212,
      targetY: GROUND_Y - 78 + Math.sin(time * 8) * 6,
      phase: 1.5,
    });
  }

  // 2E. CHARACTERS (100% Active Multi-Cycle Motion, Seated Tea Ông, Crouched Mourning Ông!)
  const { ong, ba, handAction } = computeOutdoorCharacters(time, isSpeaking);
  drawGrandfather(ctx, ong.x, ong.y, time, ong);

  // Draw GIANT BILLOWING BRIGHT BLUE WATERPROOF TARP right behind Bà so Bà (`1196`) stands 100% UNOBSTRUCTED gripping its right edge!
  if (tarpScene) {
    drawGiantBlueWaterproofTarp(ctx, 1102, GROUND_Y, time, tarpCoverP, tarpPulling);
  }

  drawGrandmother(ctx, ba.x, ba.y, time, ba);

  if (handAction) {
    renderOutdoorHandAction(ctx, handAction, ong, ba, time);
  }

  ctx.restore(); // End World Space

  // --- 3. SCREEN-SPACE HEAVY DOWNPOUR RAIN (`clipY = GROUND_Y`), LIGHTNING & ACT-5 `drawCycleDiagram` ---
  if (isDownpour && overcast >= 0.2) {
    drawRain(ctx, cam, time, {
      intensity: 1.0,
      angleDeg: 14,
      clipY: GROUND_Y,
      count: 118,
      splash: true,
      seed: 2077,
    });
  }
  if (isDownpour) {
    drawStormFlash(ctx, time, [45.15, 46.85], 0.30);
    applyMoodTint(ctx, "cool", 0.22);
  }

  // SIGNATURE ACT-5 `drawCycleDiagram` (`53.55–56.45s`, BIG r=148, font=21, high in clear sky!)
  if (time >= 53.55 && time <= 56.45) {
    const enterP = smoothstep(53.55, 53.80, time);
    const exitP = smoothstep(56.15, 56.45, time);
    let activeCount = 0;
    if (time < 54.30) activeCount = lerp(0.0, 1.0, smoothstep(53.60, 54.15, time));
    else if (time < 55.05) activeCount = lerp(1.0, 2.0, smoothstep(54.30, 54.90, time));
    else activeCount = lerp(2.0, 3.3, smoothstep(55.05, 55.70, time));

    drawCycleDiagram(ctx, 360, 372, 148, {
      activeCount,
      progress: enterP,
      exitProgress: exitP,
      time,
      dimBackdrop: 0.18,
      labelFontSize: 21,
      nodes: [
        { label: "CÁT ĐEN HÚT NẮNG", color: "#544A44", drawIconFn: drawCycleIconBlackSand },
        { label: "CHẠT LỌC NƯỚC TRONG", color: "#26C6DA", drawIconFn: drawCycleIconFilter },
        { label: "TRỨNG NỔI KẾT MUỐI", color: "#FFB300", drawIconFn: drawCycleIconEggSalt },
      ],
    });
  }

  drawForegroundCornerFoliage(ctx, time, cam, {
    style: "tropical",
    alpha: 0.78,
  });

  // --- 4. SLEEK BOTTOM KINETIC HOOK (`y = 1070`, SYNCED VIA `getWordTime`, NO BOTTOM SUBS!) ---
  if (title) {
    drawKineticTitle(ctx, title, time, segment ? segment.end : time + 3);
  }
}

/**
 * Saved white salt mound on neighbor's plot (`x = 1118`) that gets covered cleanly by the giant blue waterproof tarp!
 */
function drawSavedNeighborSaltPile(ctx, cx, groundY) {
  ctx.save();
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx - 72, groundY - 4);
  ctx.quadraticCurveTo(cx, groundY - 96, cx + 72, groundY - 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * GIANT BILLOWING BRIGHT BLUE WATERPROOF TARP (`bạt nhựa xanh dương lớn`)
 * Actively pulled & stretched wide across `x = 1030..1208` covering the entire saved salt mound cleanly!
 */
function drawGiantBlueWaterproofTarp(ctx, cx, groundY, time, coverP, isPulling) {
  const wave = isPulling ? Math.sin(time * 10) * 9 : Math.sin(time * 2.5) * 2;
  const liftY = isPulling ? lerp(44, 6, coverP) : 0;
  const leftX = cx - 86;
  const rightX = cx + 86;
  const topY = groundY - 98 - liftY;
  const botY = groundY - 4 - liftY * 0.55;

  ctx.save();
  // Main vibrant bright blue waterproof tarp sheet spanning wide over the entire salt mound!
  const tarpGrad = ctx.createLinearGradient(leftX, topY, rightX, botY);
  tarpGrad.addColorStop(0, "#1E88E5");
  tarpGrad.addColorStop(0.45, "#42A5F5");
  tarpGrad.addColorStop(1, "#1565C0");
  ctx.fillStyle = tarpGrad;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(leftX, botY + wave * 0.5);
  ctx.quadraticCurveTo(cx - 46, topY + wave, cx, topY - 6);
  ctx.quadraticCurveTo(cx + 46, topY - wave, rightX, botY - wave * 0.5);
  ctx.quadraticCurveTo(cx, botY + 10 + wave * 0.3, leftX, botY + wave * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crisp shiny waterproof plastic ridge highlights & grommet hem stripes!
  ctx.strokeStyle = "rgba(227, 242, 253, 0.72)";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - 50, botY - 12);
  ctx.quadraticCurveTo(cx - 18, topY + 20, cx - 2, topY + 6);
  ctx.moveTo(cx + 48, botY - 14);
  ctx.quadraticCurveTo(cx + 16, topY + 22, cx + 4, topY + 8);
  ctx.stroke();

  // Crisp bright orange tarp border trim so the giant blue sheet pops unmistakably against the blue sea!
  ctx.strokeStyle = "#FFB300";
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.moveTo(leftX + 4, botY + wave * 0.45);
  ctx.quadraticCurveTo(cx, botY + 8 + wave * 0.3, rightX - 4, botY - wave * 0.45);
  ctx.stroke();

  ctx.restore();
}

/**
 * SOLID SEAMLESS CUMULONIMBUS STORM CLOUD SILHOUETTE (`40.9–48.95s`)
 * ZERO translucent Venn overlaps & ZERO missing arc wedges — 1 solid compound shape + deep underside shading + golden lightning!
 */
function drawDramaticStormClouds(ctx, time, intensity, isDownpour) {
  const drift = Math.sin(time * 0.7) * 12;
  const dropIn = lerp(-95, 0, smoothstep(40.9, 42.6, time));
  const y0 = 165 + dropIn;

  const traceCloudBody = () => {
    ctx.beginPath();
    // Seamless multi-lobe storm cloud silhouette using clean closed Bezier contour (100% solid, zero overlapping alpha rings!)
    ctx.moveTo(32 + drift, y0 + 52);
    ctx.bezierCurveTo(18 + drift, y0 - 8, 92 + drift, y0 - 46, 152 + drift, y0 - 22);
    ctx.bezierCurveTo(184 + drift, y0 - 94, 298 + drift, y0 - 112, 362 + drift, y0 - 52);
    ctx.bezierCurveTo(418 + drift, y0 - 108, 536 + drift, y0 - 96, 568 + drift, y0 - 24);
    ctx.bezierCurveTo(632 + drift, y0 - 42, 704 + drift, y0 - 4, 688 + drift, y0 + 52);
    ctx.bezierCurveTo(676 + drift, y0 + 96, 600 + drift, y0 + 106, 540 + drift, y0 + 92);
    ctx.bezierCurveTo(476 + drift, y0 + 114, 396 + drift, y0 + 112, 344 + drift, y0 + 94);
    ctx.bezierCurveTo(280 + drift, y0 + 114, 194 + drift, y0 + 112, 138 + drift, y0 + 92);
    ctx.bezierCurveTo(80 + drift, y0 + 104, 40 + drift, y0 + 90, 32 + drift, y0 + 52);
    ctx.closePath();
  };

  ctx.save();
  // 100% opaque solid storm cloud body (intensity controls entry/exit cleanly without internal circle overlap!)
  ctx.globalAlpha = clamp(intensity * 1.25, 0, 1.0);
  traceCloudBody();
  ctx.fillStyle = "#455A64";
  ctx.fill();

  // Clipped internal rich storm shading (darker brooding rain-belly at bottom + lighter metallic slate ridge at top)
  ctx.save();
  traceCloudBody();
  ctx.clip();
  const bellyGrad = ctx.createLinearGradient(0, y0 - 100, 0, y0 + 115);
  bellyGrad.addColorStop(0, "#607D8B");
  bellyGrad.addColorStop(0.42, "#455A64");
  bellyGrad.addColorStop(1, "#263238");
  ctx.fillStyle = bellyGrad;
  ctx.fillRect(0, y0 - 130, 740, 265);
  ctx.restore();

  traceCloudBody();
  ctx.strokeStyle = "#263238";
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Sharp golden lightning bolt cracking out of brooding underside (`42.8–44.5s` & `45.3–47.0s`)
  const showBolt = (time >= 42.7 && time <= 44.6) || (isDownpour && (Math.sin(time * 12) > 0.1 || (time >= 45.7 && time <= 46.6)));
  if (showBolt) {
    const bx = isDownpour ? 355 : 412;
    ctx.fillStyle = "#FFD54F";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(bx + 12, y0 + 82);
    ctx.lineTo(bx - 16, y0 + 148);
    ctx.lineTo(bx + 4, y0 + 148);
    ctx.lineTo(bx - 22, y0 + 216);
    ctx.lineTo(bx + 32, y0 + 132);
    ctx.lineTo(bx + 10, y0 + 132);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawCycleIconBlackSand(ctx, r) {
  ctx.save();
  ctx.fillStyle = "#FFB300";
  ctx.beginPath();
  ctx.arc(0, -r * 0.34, r * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#463D38";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-r * 0.56, r * 0.42);
  ctx.quadraticCurveTo(0, -r * 0.14, r * 0.56, r * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawCycleIconFilter(ctx, r) {
  ctx.save();
  ctx.fillStyle = "#E8C366";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.fillRect(-r * 0.52, -r * 0.16, r * 1.04, r * 0.22);
  ctx.strokeRect(-r * 0.52, -r * 0.16, r * 1.04, r * 0.22);
  ctx.fillStyle = "#29B6F6";
  ctx.beginPath();
  ctx.ellipse(0, r * 0.32, r * 0.18, r * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawCycleIconEggSalt(ctx, r) {
  ctx.save();
  ctx.fillStyle = "#4FC3F7";
  ctx.fillRect(-r * 0.54, r * 0.10, r * 1.08, r * 0.42);
  ctx.fillStyle = "#F7DFC4";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.08, r * 0.26, r * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function renderOutdoorHandAction(ctx, action, ong, ba, time) {
  const oSh = getOngShoulderPos(ong);
  const bSh = getBaShoulderPos(ba);
  const maxLen = 84;

  if (action.type === "rake_and_scatter_sand") {
    // 1. Ông actively pushes & pulls wooden rake back-and-forth across 3 smooth cycles with flying sand dust specks!
    const cycle = Math.sin(time * 5.2);
    const hx = ong.x - 44 + cycle * 26;
    const hy = GROUND_Y - 62 + Math.abs(cycle) * 6;
    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + hx) * 0.5, oSh.backY + 8, hx + 16, hy - 10, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5, oSh.frontY + 12, hx, hy, oSh.shirtColor, false, maxLen);
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 6.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hx + 24, hy - 22);
    ctx.lineTo(hx - 28 + cycle * 12, GROUND_Y - 6);
    ctx.stroke();
    ctx.strokeStyle = "#A47242";
    ctx.lineWidth = 3.2;
    ctx.stroke();
    const rakeX = hx - 44 + cycle * 12;
    ctx.fillStyle = "#8D5B30";
    ctx.fillRect(rakeX, GROUND_Y - 14, 34, 8);
    ctx.strokeRect(rakeX, GROUND_Y - 14, 34, 8);
    // Tiny kicked-up dark sand flecks around moving rake teeth!
    ctx.fillStyle = "#3E3733";
    for (let k = 0; k < 4; k++) {
      const kp = (time * 3.4 + k * 0.25) % 1;
      ctx.beginPath();
      ctx.arc(rakeX + 6 + k * 8 - kp * 14, GROUND_Y - 12 - Math.sin(kp * Math.PI) * 16, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 2. Bà holds woven bamboo basket (`thúng cát`) tipping fresh black sand down onto yard (ZERO stiff arm on Ông!)
    const tip = Math.sin(time * 4.4) * 0.28;
    const bhx = ba.x - 32;
    const bhy = GROUND_Y - 76 + Math.sin(time * 4.4) * 5;
    drawBentArm(ctx, bSh.backX, bSh.backY, (bSh.backX + bhx) * 0.5, bSh.backY + 8, bhx + 8, bhy - 4, bSh.sleeveColor, true, maxLen);
    drawBentArm(ctx, bSh.frontX, bSh.frontY, (bSh.frontX + bhx) * 0.5, bSh.frontY + 12, bhx - 4, bhy + 4, bSh.sleeveColor, true, maxLen);
    ctx.save();
    ctx.translate(bhx - 10, bhy);
    ctx.rotate(-0.45 + tip);
    ctx.fillStyle = "#D4A854";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#463D38";
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Cascading black sand particles falling from Bà's basket to yard!
    ctx.fillStyle = "#3E3733";
    for (let s = 0; s < 5; s++) {
      const sp = (time * 2.8 + s * 0.2) % 1;
      ctx.beginPath();
      ctx.arc(bhx - 20 - sp * 14 + (s % 2) * 5, lerp(bhy + 8, GROUND_Y - 8, sp), 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (action.type === "dual_water_sand") {
    // BOTH Ông (left) AND Bà (right) swing real coconut watering ladles (`gáo dừa`) pouring sparkling seawater arcs + splashes!
    const cycO = (time * 1.15) % 1;
    const pourO = Math.sin(cycO * Math.PI);
    const ohx = ong.x + 36 + pourO * 16;
    const ohy = GROUND_Y - 78 - pourO * 10;
    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + ohx) * 0.5, oSh.backY + 8, ohx - 10, ohy - 4, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + ohx) * 0.5, oSh.frontY + 12, ohx + 4, ohy + 4, oSh.shirtColor, false, maxLen);
    // Ông's coconut ladle + curved seawater fan + surface splash
    ctx.save();
    ctx.translate(ohx + 12, ohy);
    ctx.rotate(0.45 * pourO);
    ctx.fillStyle = "#8D5B30";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    if (pourO > 0.22) {
      ctx.save();
      ctx.strokeStyle = "#4FC3F7";
      ctx.lineWidth = 6.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ohx + 20, ohy + 4);
      ctx.quadraticCurveTo(ohx + 58, ohy + 12, ohx + 76, GROUND_Y - 8);
      ctx.stroke();
      ctx.restore();
      drawWaterSplash(ctx, ohx + 76, GROUND_Y - 8, cycO, { dir: 1, scale: 0.95, color: "#81D4FA" });
    }

    // Bà's coconut ladle on the right (offset phase so both look super lively & natural!)
    const cycB = (time * 1.15 + 0.48) % 1;
    const pourB = Math.sin(cycB * Math.PI);
    const bhx = ba.x - 36 - pourB * 16;
    const bhy = GROUND_Y - 78 - pourB * 10;
    drawBentArm(ctx, bSh.backX, bSh.backY, (bSh.backX + bhx) * 0.5, bSh.backY + 8, bhx + 10, bhy - 4, bSh.sleeveColor, true, maxLen);
    drawBentArm(ctx, bSh.frontX, bSh.frontY, (bSh.frontX + bhx) * 0.5, bSh.frontY + 12, bhx - 4, bhy + 4, bSh.sleeveColor, true, maxLen);
    ctx.save();
    ctx.translate(bhx - 12, bhy);
    ctx.rotate(-0.45 * pourB);
    ctx.fillStyle = "#8D5B30";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    if (pourB > 0.22) {
      ctx.save();
      ctx.strokeStyle = "#4FC3F7";
      ctx.lineWidth = 6.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(bhx - 20, bhy + 4);
      ctx.quadraticCurveTo(bhx - 58, bhy + 12, bhx - 76, GROUND_Y - 8);
      ctx.stroke();
      ctx.restore();
      drawWaterSplash(ctx, bhx - 76, GROUND_Y - 8, cycB, { dir: -1, scale: 0.95, color: "#81D4FA" });
    }
  } else if (action.type === "pour_basket_into_chat") {
    // Ông stands on wooden step-stool LIFTING woven bamboo basket HIGH ABOVE `chạt lọc` rim & pouring dark salty sand IN!
    const tilt = 0.55 + Math.sin(time * 4.5) * 0.18;
    const hx = CHAT_CX - 66;
    const hy = GROUND_Y - 196 + Math.sin(time * 4.5) * 5;
    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + hx) * 0.5, oSh.backY - 14, hx - 6, hy + 8, oSh.shirtColor, false, 96);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5, oSh.frontY - 10, hx + 6, hy, oSh.shirtColor, false, 96);
    ctx.save();
    ctx.translate(hx + 12, hy - 4);
    ctx.rotate(tilt);
    ctx.fillStyle = "#D4A854";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#463D38";
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Cascading stream of dark salt-frosted sand pouring from basket straight INTO top of `chạt lọc`!
    for (let s = 0; s < 8; s++) {
      const sp = (time * 2.6 + s * 0.14) % 1;
      const px = lerp(hx + 24, CHAT_CX - 18 + (s % 3) * 14, sp);
      const py = lerp(hy + 4, GROUND_Y - 172, sp);
      ctx.fillStyle = s % 3 === 0 ? "#FFFFFF" : "#3E3733";
      ctx.beginPath();
      ctx.arc(px, py, 3.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bà on the right actively smoothing/leveling the sand rim with a wooden paddle (ZERO wall-hugging!)
    const bsw = Math.sin(time * 5.0) * 12;
    const bhx = CHAT_CX + 62 + bsw;
    const bhy = GROUND_Y - 154;
    drawBentArm(ctx, bSh.backX, bSh.backY, (bSh.backX + bhx) * 0.5, bSh.backY - 10, bhx + 8, bhy + 6, bSh.sleeveColor, true, 92);
    drawBentArm(ctx, bSh.frontX, bSh.frontY, (bSh.frontX + bhx) * 0.5, bSh.frontY - 6, bhx, bhy, bSh.sleeveColor, true, 92);
    ctx.save();
    ctx.fillStyle = "#B67C42";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.fillRect(bhx - 22, bhy - 5, 28, 9);
    ctx.strokeRect(bhx - 22, bhy - 5, 28, 9);
    ctx.restore();
  } else if (action.type === "pour_brine_pan") {
    // Bà tipping clear brine bucket filling evaporation pan (`32.3–34.2s`)!
    const bx = ba.x + 36;
    const by = GROUND_Y - 76;
    drawBentArm(ctx, bSh.backX, bSh.backY, (bSh.backX + bx) * 0.5, bSh.backY + 6, bx - 6, by - 4, bSh.sleeveColor, true, maxLen);
    drawBentArm(ctx, bSh.frontX, bSh.frontY, (bSh.frontX + bx) * 0.5, bSh.frontY + 12, bx + 6, by + 4, bSh.sleeveColor, true, maxLen);
    ctx.save();
    ctx.translate(bx + 10, by);
    ctx.rotate(0.95);
    ctx.fillStyle = "#B67C42";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.fillRect(-12, -12, 24, 24);
    ctx.strokeRect(-12, -12, 24, 24);
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = "#80DEEA";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(bx + 20, by + 4);
    ctx.quadraticCurveTo(bx + 36, by + 34, bx + 44, GROUND_Y - 10);
    ctx.stroke();
    ctx.restore();
  } else if (action.type === "sit_sip_tea_smug") {
    // Ông ACTUALLY SITTING on the bamboo stool inside the tea shelter, lifting steaming teacup to lips in smooth sipping cycles!
    const sip = Math.sin(time * 3.2) * 0.5 + 0.5;
    const hx = ong.x - 22 - (1 - sip) * 14;
    const hy = ong.y - 68 - sip * 16;
    // Back arm resting calmly on lap/knee
    drawBentArm(ctx, oSh.backX, oSh.backY, oSh.backX + 12, oSh.backY + 18, oSh.backX + 2, oSh.backY + 34, oSh.shirtColor, false, maxLen);
    // Front arm holding steaming porcelain teacup!
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5 - 6, oSh.frontY + 12, hx, hy, oSh.shirtColor, false, maxLen);
    ctx.save();
    ctx.fillStyle = CREAM_WHITE;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(hx - 12, hy - 10, 20, 16, 4);
    ctx.fill();
    ctx.stroke();
    // Curling hot tea steam wisps!
    ctx.strokeStyle = "rgba(255, 255, 255, 0.88)";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    for (let s = 0; s < 2; s++) {
      const sx = hx - 6 + s * 8;
      const sw = Math.sin(time * 5 + s * 2) * 3;
      ctx.beginPath();
      ctx.moveTo(sx, hy - 14);
      ctx.quadraticCurveTo(sx + sw, hy - 26, sx - sw, hy - 38);
      ctx.stroke();
    }
    ctx.restore();
  } else if (action.type === "pull_tarp_and_crouch_sad") {
    // 1. Bà standing cleanly unobstructed at `1194` pulling the right upper hem of the giant blue waterproof tarp (`49.0–50.85s`)!
    if (action.baPulling) {
      const tug = Math.sin(time * 9) * 6;
      const bhx = 1166;
      const bhy = GROUND_Y - 86 + tug;
      drawBentArm(ctx, bSh.backX, bSh.backY, (bSh.backX + bhx) * 0.5, bSh.backY - 10, bhx - 6, bhy + 4, bSh.sleeveColor, true, 86);
      drawBentArm(ctx, bSh.frontX, bSh.frontY, (bSh.frontX + bhx) * 0.5, bSh.frontY - 6, bhx + 4, bhy, bSh.sleeveColor, true, 86);
    }
    // 2. Ông CROUCHED LOW right beside the empty salty puddle (`crouch_custom`):
    //    one hand propping his chin sorrowfully & the other resting on his knee + floating sigh cloud!
    const sighBob = Math.sin(time * 3.5) * 3;
    const chinX = ong.x - 18;
    const chinY = ong.y - 78 + sighBob;
    const kneeX = ong.x - 24;
    const kneeY = ong.y - 36;
    drawBentArm(ctx, oSh.backX, oSh.backY, oSh.backX - 18, oSh.backY + 18, kneeX, kneeY, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, oSh.frontX - 24, oSh.frontY + 14, chinX, chinY, oSh.shirtColor, false, maxLen);
    // Cute melancholy sigh puff drifting toward empty puddle!
    const sp = (time * 0.9) % 1;
    ctx.save();
    ctx.globalAlpha = 0.78 * (1 - sp);
    ctx.fillStyle = "#E1F5FE";
    ctx.strokeStyle = "#90A4AE";
    ctx.lineWidth = 1.6;
    const sx = ong.x - 42 - sp * 28;
    const sy = ong.y - 84 + sp * 14;
    ctx.beginPath();
    ctx.arc(sx, sy, 6 + sp * 4, 0, Math.PI * 2);
    ctx.arc(sx - 6, sy + 2, 4 + sp * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function computeOutdoorCharacters(time, isSpeaking) {
  let ong = {
    x: PAN_CX - 165,
    y: GROUND_Y,
    pose: "point_right",
    expression: "amazed",
    facing: 1,
    isSpeaking: false,
    hat: false,
    scale: 1.05,
    lookAt: "right",
    popTime: null,
    squashY: 1.0,
    bodyTilt: 0,
    walkSpeed: 1.0,
  };
  let ba = {
    x: PAN_CX - 235,
    y: GROUND_Y,
    pose: "clap",
    expression: "smug",
    facing: 1,
    isSpeaking: false,
    scale: 1.05,
    lookAt: "right",
    popTime: null,
    squashY: 1.0,
    bodyTilt: 0,
    walkSpeed: 1.0,
  };
  let handAction = null;

  if (time < 2.05) {
    // 00A: Hook START — Sparkling white salt pyramid at Zone C (matches Seamless Loop `56.6s+`!)
    ong.x = PAN_CX - 160;
    ong.facing = 1;
    ong.pose = "point_right";
    ong.expression = "amazed";
    ong.lookAt = "right";

    ba.x = PAN_CX - 232;
    ba.facing = 1;
    ba.pose = "clap";
    ba.expression = "smug";
    ba.lookAt = "right";
  } else if (time < 4.95) {
    // 00B: Hook Whip LEFT — Ông push-pull raking black sand outward <-> Bà tipping sand basket!
    ong.x = SAND_YARD_CX + 62 + Math.sin(time * 5.2) * 8;
    ong.facing = -1;
    ong.pose = "custom_arms";
    ong.expression = "happy";
    ong.lookAt = "left";
    ong.bodyTilt = Math.sin(time * 5.2) * 0.06;

    ba.x = SAND_YARD_CX + 158;
    ba.facing = -1;
    ba.pose = "custom_arms";
    ba.expression = "smug";
    ba.lookAt = "left";
    handAction = { type: "rake_and_scatter_sand" };
  } else if (time < 8.20) {
    // 01: ZONE A — BOTH Ông & Bà ladling sparkling seawater onto black sand yard!
    ong.x = SAND_YARD_CX - 132;
    ong.facing = 1;
    ong.pose = "custom_arms";
    ong.expression = "happy";
    ong.lookAt = "right";

    ba.x = SAND_YARD_CX + 132;
    ba.facing = -1;
    ba.pose = "custom_arms";
    ba.expression = "happy";
    ba.lookAt = "left";
    handAction = { type: "dual_water_sand" };
  } else if (time < 18.55) {
    // 04: ZONE B — Ông on wooden step-stool pouring salty sand basket FROM ABOVE into `chạt lọc` <-> Bà smoothing rim!
    ong.x = CHAT_CX - 122;
    ong.y = GROUND_Y - 26;
    ong.facing = 1;
    ong.pose = "custom_arms";
    ong.expression = "strain";
    ong.lookAt = "right";

    ba.x = CHAT_CX + 124;
    ba.facing = -1;
    ba.pose = "custom_arms";
    ba.expression = "happy";
    ba.lookAt = "left";
    handAction = { type: "pour_basket_into_chat" };
  } else if (time < 36.85) {
    // 09: ZONE C — Phase A (`32.3–34.2s`) Bà pours brine -> Phase B (`34.2–36.85s`) scorching sun crystallizes white salt pyramid!
    ba.x = PAN_CX - 165;
    ba.facing = 1;
    ba.pose = time < 34.2 ? "custom_arms" : "clap";
    ba.expression = time >= 35.0 ? "celebrate" : "smug";
    ba.popTime = 35.15;
    ba.lookAt = "right";
    if (time < 34.2) handAction = { type: "pour_brine_pan" };

    ong.x = PAN_CX + 165;
    ong.facing = -1;
    ong.pose = time >= 35.4 ? "point_right" : "idle";
    ong.expression = time >= 35.4 ? "happy" : "amazed";
    ong.headTilt = time >= 35.4 ? Math.sin(time * 5) * 0.07 : 0;
    ong.popTime = 35.25;
    ong.lookAt = "left";
  } else if (time < 40.90) {
    // 10: ZONE A — Reusing washed black sand right back on yard (active pouring + push-pull raking!)
    ong.x = SAND_YARD_CX + 58 + Math.sin(time * 5.6) * 10;
    ong.facing = -1;
    ong.pose = "custom_arms";
    ong.expression = "happy";
    ong.lookAt = "left";
    ong.bodyTilt = Math.sin(time * 5.6) * 0.06;

    ba.x = SAND_YARD_CX + 156;
    ba.facing = -1;
    ba.pose = "custom_arms";
    ba.expression = "happy";
    ba.lookAt = "left";
    handAction = { type: "rake_and_scatter_sand" };
  } else if (time < 44.90) {
    // 11: ZONE C TWIST SETUP — Ông ACTUALLY SITTING on bamboo stool inside Tea Shelter sipping steaming tea <-> Bà frantically waving!
    ong.x = TEA_HUT_X + 26;
    ong.y = GROUND_Y - 12;
    ong.facing = -1;
    ong.pose = "crouch_custom";
    ong.expression = "smug";
    ong.headTilt = Math.sin(time * 3.2) * 0.06;
    ong.lookAt = "left";
    handAction = { type: "sit_sip_tea_smug" };

    ba.x = PAN_CX - 148;
    ba.facing = 1;
    ba.pose = "wave_warn";
    ba.expression = "worried";
    ba.headTilt = Math.sin(time * 10) * 0.11;
    ba.bodyTilt = 0.06 + Math.sin(time * 8) * 0.04;
    ba.lookAt = "right";
  } else if (time < 49.00) {
    // 12: ZONE C DOWNPOUR MELTDOWN — Dynamic 3-beat panic rush (ZERO 4s statue freeze!):
    //     `44.9–45.5s` startled -> `45.5–46.65s` sprints left toward melting salt -> `46.65–48.95s` frantic panic waving!
    const runP = smoothstep(45.45, 46.65, time);
    ong.x = lerp(TEA_HUT_X + 18, PAN_CX + 152, runP);
    ong.y = GROUND_Y;
    ong.facing = -1;
    ong.pose = time >= 45.45 && time < 46.65 ? "run" : "panic";
    ong.expression = "panic";
    ong.popTime = 45.10;
    ong.walkSpeed = 1.45;
    ong.headTilt = Math.sin(time * 12) * 0.08;
    ong.lookAt = "left";

    // Bà facepalms (`44.9–46.4s`), then turns left calling neighbors to bring the blue tarp (`46.4–48.95s`)!
    const callNeighbors = time >= 46.4;
    ba.x = PAN_CX - 168;
    ba.facing = callNeighbors ? -1 : 1;
    ba.pose = callNeighbors ? "wave_warn" : "facepalm";
    ba.expression = callNeighbors ? "worried" : "exasperated";
    ba.lookAt = callNeighbors ? "left" : "right";
  } else if (time < 53.55) {
    // 13: ZONE C GIANT BLUE TARP + CROUCHED MOURNING ÔNG!
    //     `49.0–50.85s`: Bà + 2 neighbors actively pull the giant blue waterproof tarp over saved salt pile!
    //     `50.85–53.55s`: Bà & 2 neighbors laugh (`cover_laugh`) <-> Ông CROUCHED LOW (`crouch_custom`) staring down at empty puddle!
    const baPulling = time < 50.85;
    ba.x = 1194;
    ba.facing = baPulling ? -1 : 1;
    ba.pose = baPulling ? "custom_arms" : "cover_laugh";
    ba.expression = baPulling ? "happy" : "laugh";
    ba.lookAt = baPulling ? "left" : "right";

    ong.x = PAN_CX + 124;
    ong.y = GROUND_Y;
    ong.facing = -1;
    ong.pose = "crouch_custom";
    ong.expression = "sad";
    ong.headTilt = -0.10 + Math.sin(time * 3.5) * 0.04;
    ong.lookAt = "down";
    handAction = { type: "pull_tarp_and_crouch_sad", baPulling };
  } else {
    // 14: Act-5 `drawCycleDiagram` -> SEAMLESS LOOP matching EXACT `00:00` sunny Salt Pyramid!
    ong.x = PAN_CX - 160;
    ong.facing = 1;
    ong.pose = "point_right";
    ong.expression = "happy";
    ong.lookAt = "right";

    ba.x = PAN_CX - 232;
    ba.facing = 1;
    ba.pose = "clap";
    ba.expression = "happy";
    ba.lookAt = "right";
  }

  return { ong, ba, handAction };
}
