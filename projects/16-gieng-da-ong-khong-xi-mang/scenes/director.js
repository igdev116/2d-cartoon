import {
  CANVAS_W,
  CANVAS_H,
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
  EASE_IMPACT,
} from "../../../src/engine/math.js";
import { applyCamera, punchZoom } from "../../../src/engine/camera_core.js";
import { drawKineticTitle } from "../../../src/engine/typography.js";
import {
  drawSkyAndCelestial,
  drawHills,
  drawForegroundCornerFoliage,
} from "../../../src/assets/world.js";
import {
  drawThermometer,
  drawCycleDiagram,
} from "../../../src/assets/infographics.js";
import {
  drawGrandfather,
  drawGrandmother,
  drawBentArm,
  getOngShoulderPos,
  getBaShoulderPos,
} from "../../../src/assets/characters.js";
import { evaluateCameraTrack } from "./camera.js";
import {
  WELL_CX,
  WELL_LEFT_X,
  WELL_RIGHT_X,
  WELL_CURB_TOP_Y,
  WELL_BED_Y,
  PULLEY_Y,
  BASIN_X,
  TEA_TABLE_X,
  drawLateriteBlock,
  drawXuDoaiGroundAndBackdrop,
  drawLateriteQuarryAndYard,
  drawDeepLateriteWell,
  drawAncientCourtyardAndHouse,
  drawCeramicTeacup,
} from "./props_custom.js";

/**
 * Episode 16: Giếng Đá Ong Xếp Chay Không Xi Măng Xứ Đoài (60.68s)
 * Built from Day 1 with ALL upgraded Visual Direction + Animation Core rules:
 * - True 3-Zone Stage (`Zone A` Quarry, `Zone B` Deep Well, `Zone C` Ancient Courtyard)
 * - 3-Phase Beat-Synced Animations (`Anticipation -> EASE_IMPACT -> Settle+Hold`)
 * - Secondary Body Weight (`bodyTilt`, `squashY`, `popTime`, `walkSpeed`) & 100% Action-Reaction + `lookAt`
 * - Hero Mechanism Snap Close-up (`1.58x`) on Porous Honeycomb Laterite Wall
 * - Signature Act-5 `drawCycleDiagram` + Warm Courtyard Tea Finale (ZERO static `cheer`!)
 */
export function renderScene(ctx, state) {
  const { time, segment, isSpeaking, title } = state;
  const theme = getTheme(0);
  const isFlashback = time >= 29.15 && time < 38.00;
  const isWinterBeat = time >= 48.35 && time <= 50.25;

  // Evaluate camera + crisp 3-phase impact punch-zooms
  const baseCam = evaluateCameraTrack(time);
  const punchSlice = punchZoom(time, 11.72, 0.04, 0.22);
  const punchClunk = punchZoom(time, 35.35, 0.07, 0.28);
  const clunkShake =
    time >= 35.32 && time <= 35.85 ? (1 - (time - 35.32) / 0.53) * 11 : 0;

  const cam = {
    ...baseCam,
    zoom: baseCam.zoom + punchSlice + punchClunk,
    shake: clunkShake,
  };

  // --- WORLD STATE & 3-PHASE PHYSICS ---
  // Zone A: 3-phase spade slicing (`10.0–14.1s`: aligned so `11.4s` = raised Anticipation, `11.8s` = downward EASE_IMPACT + separated slab!)
  let cutSliceProgress = 0;
  if (time >= 10.1 && time <= 14.1) {
    const c = ((((time - 11.18) % 1.60) + 1.60) % 1.60) / 1.60;
    if (c < 0.22) cutSliceProgress = 0; // Anticipation lift (`11.40s` -> c=0.14!)
    else if (c < 0.38) cutSliceProgress = EASE_IMPACT((c - 0.22) / 0.16); // Crisp downward slice!
    else if (c < 0.84) cutSliceProgress = 1.0; // Settle + Hold (`11.80s` -> c=0.39 -> cleanly separated slab!)
    else cutSliceProgress = 1 - smoothstep(0.84, 1.0, c);
  }
  const sunHardenProgress =
    time < 14.1 ? 0.12 : time < 18.2 ? smoothstep(14.3, 17.4, time) : 1.0;
  const hammerCycle = ((((time - 15.88) % 0.85) + 0.85) % 0.85) / 0.85;
  const showHammerSpark =
    time >= 15.9 && time <= 17.9 && hammerCycle >= 0.30 && hammerCycle <= 0.56;

  // Zone B: Well water, cement twist, pulley & bucket physics!
  let cementProgress = 0;
  let chippingProgress = 0;
  let waterLevel = 0.78;
  let veinFlow = 1.0;
  if (time >= 29.5 && time < 33.9) {
    cementProgress = smoothstep(29.8, 32.8, time);
    veinFlow = 1 - smoothstep(30.4, 32.4, time);
    waterLevel = lerp(0.78, 0.0, smoothstep(31.2, 33.6, time));
  } else if (time >= 33.9 && time < 38.05) {
    cementProgress = 1.0;
    veinFlow = 0.0;
    waterLevel = 0.0; // Bone-dry well!
  } else if (time >= 38.05 && time < 41.6) {
    chippingProgress = smoothstep(38.2, 38.6, time) * (1 - smoothstep(40.4, 41.0, time));
    cementProgress = 1 - smoothstep(38.4, 40.5, time);
    veinFlow = smoothstep(39.2, 40.4, time);
    waterLevel = lerp(0.0, 0.80, smoothstep(39.4, 41.3, time));
  }

  // Real bucket vertical motion & synced pulley wheel rotation!
  let bucketY = 740;
  let bucketFull = true;
  let showClunkImpact = false;
  if (time < 3.55) {
    bucketY = 748;
  } else if (time < 7.4) {
    // Hauling cool sparkling bucket UP from shaft (`960 -> 735`)!
    const haulP = smoothstep(3.7, 6.6, time);
    bucketY = lerp(955, 735, haulP);
  } else if (time >= 33.95 && time < 38.05) {
    // Fast gravity drop (`34.15 -> 35.35s`) slamming dry stone floor at `WELL_BED_Y - 62 = 1110`!
    const dropP = clamp((time - 34.15) / 1.20, 0, 1);
    bucketY = lerp(745, WELL_BED_Y - 62, dropP * dropP);
    bucketFull = false;
    showClunkImpact = time >= 35.32;
  } else {
    bucketY = 745;
  }
  const pulleyAngle = (bucketY - 740) * 0.055;

  // Zone C seasonal atmosphere (`46.4–48.3s` scorching summer -> `48.35–50.25s` crisp winter!)
  const seasonMode =
    time >= 46.4 && time < 48.35
      ? "summer"
      : isWinterBeat
        ? "winter"
        : "normal";
  const ongCupRested = time >= 59.30;

  // --- 1. SKY ---
  drawSkyAndCelestial(ctx, theme, time, cam, {
    sunAlpha: isWinterBeat ? 0.35 : 1.0,
    overcast: isWinterBeat ? 0.38 : 0,
    birds: !isWinterBeat,
    sunMotes: !isWinterBeat,
  });

  // --- 2. WORLD SPACE ---
  ctx.save();
  applyCamera(ctx, cam, time);

  // 2A. Distant green midland hills & stratified red-ochre Xu Doai ground
  drawHills(ctx, theme, cam);
  drawXuDoaiGroundAndBackdrop(ctx, theme, time);

  // 2B. ZONE A — Red Laterite Quarry & Sun-Hardening Drying Yard
  drawLateriteQuarryAndYard(ctx, time, {
    cutSliceProgress,
    sunHardenProgress,
    showHammerSpark,
  });

  // 2C. ZONE B — Deep Dry-Stacked Laterite Well Cutaway
  drawDeepLateriteWell(ctx, time, {
    waterLevel,
    veinFlow,
    cementProgress,
    chippingProgress,
    bucketY,
    bucketFull,
    showClunkImpact,
    showNoCementBadge: time >= 0.3 && time <= 3.45,
    showPoreHighlight: time >= 23.0 && time <= 26.35,
    stackedRings: time >= 18.7 && time < 22.3 ? Math.min(6, 2 + Math.floor((time - 18.8) * 1.4)) : 6,
    pulleyAngle,
  });

  // 2D. ZONE C — Ancient Đường Lâm 3-Bay House, Stone Water Basin & Bamboo Tea Table
  drawAncientCourtyardAndHouse(ctx, time, {
    seasonMode,
    ongCupRested,
  });

  // 2E. CHARACTERS (100% Action–Reaction, popTime bounce, squashY weight, walkSpeed!)
  const { ong, ba, handAction } = computeCharacters(time, isSpeaking);
  drawGrandfather(ctx, ong.x, ong.y, time, ong);
  drawGrandmother(ctx, ba.x, ba.y, time, ba);

  if (handAction) {
    renderCustomHandAction(ctx, handAction, ong, ba, time, cutSliceProgress);
  }

  ctx.restore(); // End World Space

  // --- 3. SCREEN-SPACE OVERLAYS & INFOGRAPHICS ---
  if (isFlashback) {
    const fbA = smoothstep(29.15, 29.50, time) * (1 - smoothstep(37.65, 38.00, time));
    applyMoodTint(ctx, "warm", fbA * 0.34);
    drawFlashbackVignette(ctx, fbA);
  } else if (seasonMode === "summer") {
    applyMoodTint(ctx, "warm", 0.16);
  } else if (seasonMode === "winter") {
    applyMoodTint(ctx, "cool", 0.24);
  }

  // 3A. Deep Earth Thermal Insulation Thermometers (`41.85–45.85s` — 38°C Sun vs 20°C Deep Well!)
  if (time >= 41.85 && time <= 45.85) {
    const p = smoothstep(41.85, 42.35, time) * (1 - smoothstep(45.55, 45.85, time));
    ctx.save();
    ctx.globalAlpha = p;
    drawThermometer(ctx, 138, 415, {
      level: 0.88,
      height: 155,
      label: "MẶT ĐẤT 38°C",
      time,
    });
    drawThermometer(ctx, 582, 745, {
      level: 0.34,
      height: 155,
      label: "ĐÁY GIẾNG 20°C",
      time,
    });
    ctx.restore();
  }

  // 3B. SIGNATURE ACT-5 `drawCycleDiagram` (`50.25–53.85s` — ĐÁ ONG → LỖ XỐP → LÒNG ĐẤT!)
  if (time >= 50.20 && time <= 53.90) {
    const enterP = smoothstep(50.20, 50.45, time);
    const exitP = smoothstep(53.52, 53.88, time);
    let activeCount = 0;
    if (time < 51.35) {
      activeCount = lerp(0.0, 1.0, smoothstep(50.25, 51.05, time));
    } else if (time < 52.45) {
      activeCount = lerp(1.0, 2.0, smoothstep(51.35, 52.15, time));
    } else {
      activeCount = lerp(2.0, 3.3, smoothstep(52.45, 53.30, time));
    }

    drawCycleDiagram(ctx, 360, 410, 122, {
      activeCount,
      progress: enterP,
      exitProgress: exitP,
      time,
      dimBackdrop: 0.20,
      nodes: [
        {
          label: "ĐÁ ONG GIỮ THÀNH",
          color: "#C65A2E",
          drawIconFn: drawCycleIconLaterite,
        },
        {
          label: "LỖ XỐP LỌC NƯỚC",
          color: "#29B6F6",
          drawIconFn: drawCycleIconPorousFilter,
        },
        {
          label: "LÒNG ĐẤT GIỮ MÁT",
          color: "#43A047",
          drawIconFn: drawCycleIconThermalWater,
        },
      ],
    });
  }

  drawForegroundCornerFoliage(ctx, time, cam, {
    style: "tropical",
    alpha: 0.84,
  });

  // --- 4. TOP KINETIC TITLE / HOOK (NO BOTTOM SUBTITLES!) ---
  if (title) {
    drawKineticTitle(ctx, title, time, segment ? segment.end : time + 3);
  }
}

// --- Custom Crisp Vector Icons for Act-5 `drawCycleDiagram` ---
function drawCycleIconLaterite(ctx, r) {
  ctx.save();
  drawLateriteBlock(ctx, -r * 0.62, -r * 0.48, r * 0.60, r * 0.42, 901, { hardness: 1, pores: 4 });
  drawLateriteBlock(ctx, r * 0.04, -r * 0.48, r * 0.60, r * 0.42, 902, { hardness: 1, pores: 4 });
  drawLateriteBlock(ctx, -r * 0.30, r * 0.04, r * 0.64, r * 0.42, 903, { hardness: 1, pores: 5 });
  ctx.restore();
}

function drawCycleIconPorousFilter(ctx, r) {
  ctx.save();
  // Muddy drop left -> honeycomb bar -> sparkling clear blue drop right!
  ctx.fillStyle = "#8D6E63";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(-r * 0.45, 0, r * 0.20, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawLateriteBlock(ctx, -r * 0.14, -r * 0.48, r * 0.28, r * 0.96, 905, { hardness: 1, pores: 5 });

  ctx.fillStyle = "#29B6F6";
  ctx.beginPath();
  ctx.moveTo(r * 0.46, -r * 0.34);
  ctx.bezierCurveTo(r * 0.72, 0, r * 0.70, r * 0.36, r * 0.46, r * 0.36);
  ctx.bezierCurveTo(r * 0.22, r * 0.36, r * 0.20, 0, r * 0.46, -r * 0.34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawCycleIconThermalWater(ctx, r) {
  ctx.save();
  // Cool blue wave + green earth insulation arch above!
  ctx.fillStyle = "#66BB6A";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, r * 0.12, r * 0.66, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#29B6F6";
  ctx.beginPath();
  ctx.roundRect(-r * 0.56, r * 0.12, r * 1.12, r * 0.44, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#E0F7FA";
  ctx.beginPath();
  ctx.ellipse(-r * 0.15, r * 0.28, r * 0.24, r * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function renderCustomHandAction(ctx, action, ong, ba, time, cutSliceProgress) {
  const oSh = getOngShoulderPos(ong);
  const bSh = getBaShoulderPos(ba);
  const maxLen = 84;

  if (action.type === "pull_pulley") {
    // Ông pulling braided rope hand-over-hand on right side of well pulley!
    const pull = Math.sin(time * 6.5) * 14;
    const rx = WELL_RIGHT_X + 26;
    const ry = WELL_CURB_TOP_Y - 10 + pull;
    // Rope segment from pulley wheel down to Ông's pulling hands
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(WELL_CX + 16, PULLEY_Y + 14);
    ctx.lineTo(rx, ry + 10);
    ctx.stroke();
    ctx.strokeStyle = "#D9B36C";
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();

    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + rx) * 0.5, oSh.backY - 8, rx, ry - 10, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + rx) * 0.5, oSh.frontY + 10, rx + 2, ry + 12, oSh.shirtColor, false, maxLen);
  } else if (action.type === "spade_cut") {
    // 3-PHASE SPADE SLICE: Raised high in Anticipation (`11.4s`) -> Plunges cleanly down separating slab (`11.8s`)!
    const bladeX = 304 + cutSliceProgress * 10;
    const bladeY = lerp(GROUND_Y - 118, GROUND_Y - 62, cutSliceProgress);
    const gripX = bladeX + 34;
    const gripY = bladeY - 66;

    // Iron spade shaft & flat cutting blade!
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(gripX + 10, gripY - 22);
    ctx.lineTo(bladeX, bladeY);
    ctx.stroke();
    ctx.strokeStyle = "#A47242";
    ctx.lineWidth = 4.6;
    ctx.stroke();

    ctx.fillStyle = "#90A4AE";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(bladeX - 10, bladeY - 4, 20, 26, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + gripX) * 0.5, oSh.backY - 12, gripX + 8, gripY - 16, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + gripX) * 0.5, oSh.frontY + 4, gripX - 2, gripY + 8, oSh.shirtColor, false, maxLen);
  } else if (action.type === "hammer_test") {
    // 3-PHASE HAMMER TAP: Strikes top hardened block (`x:548, y:GROUND_Y-82`) right at `16.2s` -> *KENG!* spark!
    const c = ((((time - 15.88) % 0.85) + 0.85) % 0.85) / 0.85;
    const swing = c < 0.26 ? -0.95 : c < 0.56 ? 0.55 : -0.15;
    const hx = ong.x + 56;
    const hy = GROUND_Y - 102 + swing * 24;
    drawBentArm(ctx, oSh.backX, oSh.backY, oSh.backX - 10, oSh.backY + 18, oSh.backX + 2, oSh.backY + 34, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5, oSh.frontY - 10, hx, hy, oSh.shirtColor, false, maxLen);
    // Wooden hammer striking right onto top laterite block!
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(swing + 0.55);
    ctx.fillStyle = "#9C693B";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.fillRect(-3.5, -28, 7, 32);
    ctx.strokeRect(-3.5, -28, 7, 32);
    ctx.fillStyle = "#607D8B";
    ctx.beginPath();
    ctx.roundRect(-14, -36, 28, 13, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (action.type === "dry_stack_stone") {
    // CROUCHED Ông placing interlocking red laterite stone onto well ring!
    const c = ((time - 18.8) % 1.15) / 1.15;
    const p = c < 0.25 ? 0 : c < 0.65 ? EASE_IMPACT((c - 0.25) / 0.40) : 1;
    const hx = lerp(ong.x - 16, WELL_RIGHT_X + 10, p);
    const hy = lerp(GROUND_Y - 58, WELL_CURB_TOP_Y - 6, p) - Math.sin(p * Math.PI) * 20;
    if (c < 0.72) {
      drawLateriteBlock(ctx, hx - 24, hy - 14, 44, 28, 1699, { hardness: 1, pores: 5 });
    }
    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + hx) * 0.5, oSh.backY + 14, hx - 8, hy - 6, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5, oSh.frontY + 16, hx + 8, hy + 4, oSh.shirtColor, false, maxLen);
  } else if (action.type === "plaster_cement") {
    // Flashback: Ông crouched holding mason's trowel plastering thick grey cement over well wall!
    const sw = Math.sin(time * 9) * 14;
    const hx = WELL_RIGHT_X + 8;
    const hy = WELL_CURB_TOP_Y + 34 + sw;
    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + hx) * 0.5, oSh.backY + 14, hx + 16, hy + 14, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5, oSh.frontY + 12, hx, hy, oSh.shirtColor, false, maxLen);
    // Steel mason's trowel with grey cement dollop!
    ctx.save();
    ctx.fillStyle = "#B0BEC5";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx - 24, hy - 9);
    ctx.lineTo(hx - 24, hy + 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (action.type === "chip_cement") {
    // Ông crouched chipping off grey cement with real steel chisel & wooden hammer + impact spark!
    const strike = Math.sin(time * 16) * 8;
    const hx = WELL_RIGHT_X + 10;
    const hy = WELL_CURB_TOP_Y + 40;
    const hammerX = hx + 22 + strike;
    const hammerY = hy - 18 + strike;
    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + hx) * 0.5, oSh.backY + 12, hx + 4, hy + 4, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hammerX) * 0.5, oSh.frontY + 4, hammerX, hammerY, oSh.shirtColor, false, maxLen);

    // Steel chisel angled into cement edge + hammer head striking it!
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 6.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hx - 14, hy + 6);
    ctx.lineTo(hx + 10, hy - 2);
    ctx.stroke();
    ctx.strokeStyle = "#CFD8DC";
    ctx.lineWidth = 3.0;
    ctx.stroke();

    ctx.translate(hammerX, hammerY);
    ctx.rotate(-0.65 + strike * 0.04);
    ctx.fillStyle = "#9C693B";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.fillRect(-3, -20, 6, 24);
    ctx.strokeRect(-3, -20, 6, 24);
    ctx.fillStyle = "#607D8B";
    ctx.beginPath();
    ctx.roundRect(-11, -26, 22, 10, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Impact spark at chisel tip!
    if (strike < 2) {
      ctx.save();
      ctx.strokeStyle = "#FFEA00";
      ctx.lineWidth = 2.8;
      for (let a = 0; a < 5; a++) {
        const ang = (a / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(hx - 14 + Math.cos(ang) * 4, hy + 6 + Math.sin(ang) * 4);
        ctx.lineTo(hx - 14 + Math.cos(ang) * 14, hy + 6 + Math.sin(ang) * 14);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (action.type === "season_basin") {
    // Zone C stone basin: Summer cool face splash (`46.4–48.35s`) -> Winter warming hands over warm steam (`48.35–50.25s`)!
    const isWinter = time >= 48.35;
    const hx = BASIN_X + 18;
    const hy = isWinter ? GROUND_Y - 82 + Math.sin(time * 5) * 4 : GROUND_Y - 102 + Math.sin(time * 9) * 10;
    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + hx) * 0.5, oSh.backY + 10, hx - 6, hy - 4, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5, oSh.frontY + 14, hx + 6, hy + 4, oSh.shirtColor, false, maxLen);
  } else if (action.type === "tea_finale") {
    // Warm Village Courtyard Tea Finale (`54.1–60.68s`):
    // Clinking steaming green-tea cups -> Ông rests his cup flat onto table (`59.3s`) & waves warmly (ZERO static `cheer`!)
    const ongWaving = time >= 59.30;
    const clinkP = smoothstep(57.8, 58.6, time);
    const midX = TEA_TABLE_X;
    const cupY = GROUND_Y - 108 + Math.sin(time * 3.5) * 3;

    if (ongWaving) {
      drawBentArm(ctx, oSh.backX, oSh.backY, oSh.backX - 10, oSh.backY + 18, oSh.backX + 4, oSh.backY + 34, oSh.shirtColor, false, maxLen);
      const wv = Math.sin(time * 10) * 11;
      drawBentArm(ctx, oSh.frontX, oSh.frontY, oSh.frontX + 20, oSh.frontY - 12, oSh.frontX + 24 + wv, oSh.frontY - 40, oSh.shirtColor, false, maxLen);
    } else {
      const oCupX = lerp(ong.x + 30, midX - 14, clinkP);
      drawBentArm(ctx, oSh.backX, oSh.backY, oSh.backX - 10, oSh.backY + 18, oSh.backX + 4, oSh.backY + 34, oSh.shirtColor, false, maxLen);
      drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + oCupX) * 0.5, oSh.frontY + 12, oCupX, cupY, oSh.shirtColor, false, maxLen);
      drawCeramicTeacup(ctx, oCupX, cupY - 4, time);
    }

    const bCupX = lerp(ba.x - 30, midX + 14, clinkP);
    drawBentArm(ctx, bSh.backX, bSh.backY, bSh.backX + 10, bSh.backY + 18, bSh.backX - 4, bSh.backY + 34, bSh.sleeveColor, true, maxLen);
    drawBentArm(ctx, bSh.frontX, bSh.frontY, (bSh.frontX + bCupX) * 0.5, bSh.frontY + 12, bCupX, cupY, bSh.sleeveColor, true, maxLen);
    drawCeramicTeacup(ctx, bCupX, cupY - 4, time + 0.4);
  }
}

function computeCharacters(time, isSpeaking) {
  let ong = {
    x: 1126,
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
    x: 1054,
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

  if (time < 3.55) {
    // 00: Hook — Bà closest to well pointing cleanly LEFT (zero arm overlap!), Ông amazed right!
    ba.x = 1052;
    ba.facing = -1;
    ba.pose = "point_right";
    ba.expression = "smug";
    ba.lookAt = "left";
    ba.isSpeaking = isSpeaking;

    ong.x = 1124;
    ong.facing = -1;
    ong.pose = "idle";
    ong.expression = "amazed";
    ong.popTime = 1.80;
    ong.lookAt = "left";
  } else if (time < 7.55) {
    // 01: Wide village reveal — Ông hauling cool wooden bucket up pulley <-> Bà clapping delightedly!
    ong.x = 1058;
    ong.facing = -1;
    ong.pose = "custom_arms";
    ong.expression = "happy";
    ong.bodyTilt = Math.sin(time * 6.5) * 0.06;
    ong.lookAt = "left";
    handAction = { type: "pull_pulley" };

    ba.x = 1138;
    ba.facing = -1;
    ba.pose = "clap";
    ba.expression = "celebrate";
    ba.lookAt = "left";
  } else if (time < 9.85) {
    // 02: ZONE A Quarry Intro — Bà closest to red laterite hill pointing LEFT, Ông amazed right!
    ba.x = 420;
    ba.facing = -1;
    ba.pose = "point_right";
    ba.expression = "smug";
    ba.lookAt = "left";
    ba.isSpeaking = isSpeaking;

    ong.x = 492;
    ong.facing = -1;
    ong.pose = "idle";
    ong.expression = "amazed";
    ong.popTime = 8.20;
    ong.lookAt = "left";
  } else if (time < 14.12) {
    // 03: ZONE A Close-up #1 — Ông slicing soft laterite block with 3-phase body weight (`ba.x = 456` cleanly left of drying yard!)
    const c = ((((time - 11.18) % 1.60) + 1.60) % 1.60) / 1.60;
    ong.x = 392;
    ong.facing = -1;
    ong.pose = "custom_arms";
    ong.expression = c >= 0.22 && c <= 0.45 ? "strain" : "happy";
    ong.bodyTilt = c >= 0.22 && c <= 0.45 ? -0.10 : 0.03;
    ong.squashY = c >= 0.22 && c <= 0.45 ? 0.92 : 1.0;
    ong.lookAt = "left";
    handAction = { type: "spade_cut" };

    ba.x = 456;
    ba.facing = -1;
    ba.pose = "idle";
    ba.expression = "happy";
    ba.headTilt = Math.sin(time * 4.5) * 0.06;
    ba.lookAt = "left";
  } else if (time < 18.45) {
    // 04: ZONE A Sun-Hardening Drying Yard (`x:492..636`) — Ông hammering hardened stone <-> Bà smug pointing from right!
    ong.x = 468;
    ong.facing = 1;
    ong.pose = "custom_arms";
    ong.expression = time >= 16.15 ? "amazed" : "happy";
    ong.popTime = 16.20;
    ong.lookAt = "right";
    handAction = { type: "hammer_test" };

    ba.x = 672;
    ba.facing = -1;
    ba.pose = "point_right";
    ba.expression = "smug";
    ba.lookAt = "left";
    ba.isSpeaking = isSpeaking;
  } else if (time < 22.85) {
    // 05: ZONE B Dry-Stacking Interlocking Well Ring — crouched Ông placing blocks <-> Bà reach_help!
    ong.x = 1044;
    ong.facing = -1;
    ong.pose = "crouch_custom";
    ong.expression = "strain";
    ong.lookAt = "left";
    handAction = { type: "dry_stack_stone" };

    ba.x = 1138;
    ba.facing = -1;
    ba.pose = "reach_help";
    ba.expression = "happy";
    ba.lookAt = "left";
  } else if (time < 29.15) {
    // 06 & 07: Hero Close-up #2 (Porous Wall) & Bottom Sand/Gravel Filter — BOTH characters 100% uncropped!
    ong.x = 1052;
    ong.facing = -1;
    ong.pose = "idle";
    ong.expression = "amazed";
    ong.lookAt = "left";
    ba.x = 1126;
    ba.facing = -1;
    ba.pose = "idle";
    ba.expression = "smug";
    ba.lookAt = "left";
  } else if (time < 33.85) {
    // 08: Sepia Flashback — Ông secretly plastering grey cement wall <-> Bà active wave_warn exasperated!
    ong.x = 1046;
    ong.facing = -1;
    ong.pose = "crouch_custom";
    ong.expression = "smug";
    ong.lookAt = "left";
    handAction = { type: "plaster_cement" };

    ba.x = 1128;
    ba.facing = -1;
    ba.pose = "wave_warn";
    ba.expression = "exasperated";
    ba.headTilt = Math.sin(time * 9.0) * 0.09;
    ba.lookAt = "left";
  } else if (time < 38.05) {
    // 09: Twist Payoff — Bucket hits dry floor CLUNK! Ông jumps in panic (`popTime: 35.35`) <-> Bà hands_on_hips!
    ong.x = 1048;
    ong.facing = -1;
    ong.pose = time >= 35.32 ? "panic" : "idle";
    ong.expression = time >= 35.32 ? "panic" : "smug";
    ong.popTime = 35.32;
    ong.lookAt = "down";

    ba.x = 1132;
    ba.facing = -1;
    ba.pose = time >= 35.32 ? "cover_laugh" : "hands_on_hips";
    ba.expression = time >= 35.32 ? "laugh" : "exasperated";
    ba.popTime = 35.38;
    ba.lookAt = "left";
  } else if (time < 41.68) {
    // 10: Chipping cement off -> Ông crouched exhausted chipping <-> Bà cover_laugh!
    ong.x = 1046;
    ong.facing = -1;
    ong.pose = "crouch_custom";
    ong.expression = "exhausted";
    ong.lookAt = "left";
    handAction = { type: "chip_cement" };

    ba.x = 1132;
    ba.facing = -1;
    ba.pose = "cover_laugh";
    ba.expression = "laugh";
    ba.lookAt = "left";
  } else if (time < 46.25) {
    // 11: Deep Earth Thermal Cross-Section — Bà closest to well pointing LEFT, Ông amazed right!
    ba.x = 1052;
    ba.facing = -1;
    ba.pose = "point_right";
    ba.expression = "smug";
    ba.lookAt = "left";

    ong.x = 1124;
    ong.facing = -1;
    ong.pose = "idle";
    ong.expression = "amazed";
    ong.lookAt = "left";
  } else if (time < 50.25) {
    // 12: ZONE C Stone Basin Close-up — Summer cool splash (`46.4–48.35s`) -> Winter warm hands (`48.35–50.25s`)!
    ong.x = BASIN_X + 74;
    ong.facing = -1;
    ong.pose = "custom_arms";
    ong.expression = time < 48.35 ? "celebrate" : "happy";
    ong.popTime = time < 48.35 ? 47.25 : 48.45;
    ong.lookAt = "left";
    handAction = { type: "season_basin" };

    ba.x = BASIN_X + 148;
    ba.facing = -1;
    ba.pose = "idle";
    ba.expression = "happy";
    ba.headTilt = Math.sin(time * 4.5) * 0.06;
    ba.lookAt = "left";
  } else if (time < 54.05) {
    // 13: Act-5 Cycle Diagram Sky Panorama — Ông & Bà strolling calmly to Zone C tea table (`walkSpeed` tapered!)
    const wP = smoothstep(50.35, 53.70, time);
    const spd = Math.sin(wP * Math.PI); // smoothly accelerates & decelerates -> ZERO foot sliding!
    ong.x = lerp(1165, TEA_TABLE_X - 72, wP);
    ong.facing = 1;
    ong.pose = spd > 0.08 ? "walk" : "idle";
    ong.walkSpeed = spd * 1.15;
    ong.expression = "happy";
    ong.lookAt = "right";

    ba.x = lerp(1240, TEA_TABLE_X + 72, wP);
    ba.facing = wP < 0.85 ? 1 : -1;
    ba.pose = spd > 0.08 ? "walk" : "idle";
    ba.walkSpeed = spd * 1.15;
    ba.expression = "happy";
    ba.lookAt = wP < 0.85 ? "right" : "left";
  } else {
    // 14 & 15: Warm Village Courtyard Tea Finale — clinking cups, Ông rests cup flat & waves warmly!
    ong.x = TEA_TABLE_X - 72;
    ong.facing = 1;
    ong.pose = "custom_arms";
    ong.expression = "happy";
    ong.headTilt = Math.sin(time * 4.0) * 0.06;
    ong.lookAt = time >= 59.30 ? "camera" : "right";

    ba.x = TEA_TABLE_X + 72;
    ba.facing = -1;
    ba.pose = "custom_arms";
    ba.expression = "happy";
    ba.headTilt = Math.sin(time * 3.8 + 0.7) * 0.05;
    ba.lookAt = "left";
    handAction = { type: "tea_finale" };
  }

  return { ong, ba, handAction };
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
