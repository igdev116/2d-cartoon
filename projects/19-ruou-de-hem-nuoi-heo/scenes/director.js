import {
  CANVAS_W,
  CANVAS_H,
  GROUND_Y,
  getTheme,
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
import { drawBanknotes } from "../../../src/assets/overlays.js";
import {
  drawGrandfather,
  drawGrandmother,
  drawBentArm,
  getOngShoulderPos,
  getBaShoulderPos,
} from "../../../src/assets/characters.js";
import { evaluateCameraTrack } from "./camera.js";
import {
  STILL_STOVE_X,
  JUG_X,
  PIGPEN_CX,
  TROUGH_CX,
  GATE_X,
  drawFarmGroundAndBiogasPit,
  drawDistilleryShedAndStill,
  drawPigpenAndLivestock,
} from "./props_custom.js";
import {
  renderIndoorKitchenStage,
  renderNeighborFenceStage,
  renderSepiaFlashbackStage,
  renderCostDeductionTableStage,
  renderCashVsBottleTableStage,
} from "./cutaway_stages.js";

/**
 * Episode 19 V2: TRUE 6-STAGE MULTI-STAGE REMAKE of `example-videos/6.mp4`!
 * - Stage 1: Main Outdoor Farm (Hook Distillery -> Whip to Drunk Pigs, Macro Condenser, License, Hèm Pour,
 *            Midnight Rooftop Rooster, Suitcase Vapors + Bran/Greens, Bike-Pump Inflation, Macro Biogas Microbes,
 *            True Blue Hearth Flame + Crossed Firewood, Ghost Empty Pen, Masked Bà Lime + Helmeted Rooster Barrier,
 *            Act-5 `drawCycleDiagram` & Exact `00:00` Seamless Loop!)
 * - Stage 2 (`3.15–6.45s`): Dedicated Indoor Kitchen + Rice Tray + Macro Jar (`BỮA 1 -> BỮA 3`)!
 * - Stage 3 (`6.45–8.95s`): Dedicated Neighbor Fence with 3 Expressive Neighbors + Rooster!
 * - Stage 4 (`12.95–18.75s`): Dedicated Vintage Sepia Flashback (`applySepiaFlashback`) + 2 Colonial Soldiers + Conical-Hat Ancestor!
 * - Stage 5 (`21.60–24.20s`): Dedicated Counter Table (`GẠO`/`CỦI` coin deduction + Magnifying Glass on 1 coin)!
 * - Stage 6 (`41.65–47.55s`): Dedicated Counter Table (Bà's Cash Mountain -> Whip-Pan to Ông's Lonely Sad Bottle + `• • •`)!
 * - Sleek Bottom Kinetic Hooks (`SAFE_ZONE.bottomHookY = 1070`, synced strictly via `getWordTime`)!
 */
export function renderScene(ctx, state) {
  const { time, segment, isSpeaking, title } = state;

  // Dispatch cleanly to Dedicated Cutaway Stages (zero background prop collisions!)
  if (time >= 3.15 && time < 6.45) {
    renderIndoorKitchenStage(ctx, time);
    if (title) drawKineticTitle(ctx, title, time, segment ? segment.end : time + 3);
    return;
  }
  if (time >= 6.45 && time < 8.95) {
    renderNeighborFenceStage(ctx, time);
    if (title) drawKineticTitle(ctx, title, time, segment ? segment.end : time + 3);
    return;
  }
  if (time >= 12.95 && time < 18.75) {
    renderSepiaFlashbackStage(ctx, time);
    if (title) drawKineticTitle(ctx, title, time, segment ? segment.end : time + 3);
    return;
  }
  if (time >= 21.60 && time < 24.20) {
    renderCostDeductionTableStage(ctx, time);
    if (title) drawKineticTitle(ctx, title, time, segment ? segment.end : time + 3);
    return;
  }
  if (time >= 41.65 && time < 47.55) {
    renderCashVsBottleTableStage(ctx, time);
    if (time < 44.15) {
      drawBanknotes(ctx, time, smoothstep(41.8, 43.9, time));
    }
    if (title) drawKineticTitle(ctx, title, time, segment ? segment.end : time + 3);
    return;
  }

  // --- STAGE 1: MAIN OUTDOOR FARM ---
  // Midnight sky ONLY during `31.8 -> 35.40s` (strictly turns back to bright day at `35.4s`!)
  const nightMix =
    time >= 31.65 && time <= 35.42
      ? smoothstep(31.65, 32.15, time) * (1 - smoothstep(35.15, 35.42, time))
      : 0;
  const theme = getTheme(nightMix);

  const baseCam = evaluateCameraTrack(time);
  const punchStamp = punchZoom(time, 19.35, 0.05, 0.24);
  const punchCrow = punchZoom(time, 34.30, 0.06, 0.26);
  const punchPump = punchZoom(time, 40.80, 0.05, 0.24);
  const punchFever = punchZoom(time, 55.25, 0.05, 0.24);
  const punchGate = punchZoom(time, 58.60, 0.05, 0.22);

  const cam = {
    ...baseCam,
    zoom: baseCam.zoom + punchStamp + punchCrow + punchPump + punchFever + punchGate,
    shake: time >= 19.32 && time <= 19.62 ? (1 - (time - 19.32) / 0.30) * 7 : 0,
  };

  // --- WORLD STATE & STRICT STATE CONTINUITY ---
  const blueFlame = time >= 52.10;
  const biogasActive = time >= 48.0;
  const openBoilHem = time >= 35.45 && time < 39.95;
  const mixBranGreens = time >= 38.55 && time < 39.95;
  const jugFill =
    time < 9.0 ? 0.55 : time < 12.9 ? lerp(0.12, 0.94, smoothstep(9.6, 12.6, time)) : 0.88;

  // Pig State Continuity:
  // - Hook `0–3.15s`: upside-down drunk (`legs-up + spiral @ eyes`), NO daytime `Zzz`!
  // - `28.4–35.38s`: upside-down drunk + `Zzz` ONLY until `35.35s`!
  // - `39.95–41.65s`: Bike-pump dramatic inflation `0.90 -> 1.38x` (`easeOutBack`)!
  // - `54.75–56.05s`: Swine fever green `sick` pigs!
  // - `56.05–57.35s`: STRICT EMPTY PEN -> `ghost` dashed red silhouettes ONLY!
  let pigState = "normal";
  let pigScale = 0.92;
  let showZzz = false;
  if (time < 3.15) {
    pigState = "drunk";
    showZzz = false;
  } else if (time >= 28.4 && time < 35.38) {
    pigState = "drunk";
    showZzz = time >= 31.8 && time < 35.32;
  } else if (time >= 39.95 && time < 41.65) {
    const infP = easeOutBack(clamp((time - 40.05) / 1.15, 0, 1));
    pigScale = lerp(0.90, 1.36, infP);
    pigState = "normal";
  } else if (time >= 54.75 && time < 56.05) {
    pigState = "sick";
  } else if (time >= 56.05 && time < 57.35) {
    pigState = "ghost"; // TRULY EMPTY PIGPEN (`chuồng trống trơn`)!
  }

  let roosterMode = "idle";
  if (time >= 28.5 && time < 31.8) roosterMode = "peck"; // Actually pecking hèm at the trough!
  else if (time >= 31.8 && time < 35.38) roosterMode = "rooftop_crow"; // Perched on roof ridge under full moon!
  else if (time >= 58.35 && time < 59.95) roosterMode = "guard"; // Wearing green pith helmet on barrier arm!

  const troughFill =
    time >= 24.2 && time < 28.3 ? lerp(0.15, 0.96, smoothstep(26.7, 27.9, time)) : 0.72;
  const limeSpread = time >= 57.35 ? smoothstep(57.35, 58.35, time) : 0;

  // --- 1. SKY ---
  drawSkyAndCelestial(ctx, theme, time, cam, {
    sunAlpha: 1 - nightMix,
    overcast: time >= 54.8 && time < 57.35 ? 0.45 : 0,
    birds: nightMix < 0.3 && !(time >= 54.8 && time < 57.35),
    sunMotes: nightMix < 0.3,
  });
  if (nightMix > 0.1) {
    drawFullMoonAndStars(ctx, time, nightMix);
  }

  // --- 2. WORLD SPACE ---
  ctx.save();
  applyCamera(ctx, cam, time);

  drawHills(ctx, theme, cam);
  drawFarmGroundAndBiogasPit(ctx, theme, time, {
    biogasActive,
    manureDrop: time >= 47.6 && time < 51.0 ? 1 : 0,
    showBacteria: time >= 47.6 && time < 51.5,
  });

  drawDistilleryShedAndStill(ctx, time, {
    blueFlame,
    distillActive: !openBoilHem,
    openBoilHem,
    mixBranGreens,
    jugFill,
    showLicenseScroll: time >= 18.8 && time <= 21.55,
    licenseStampP: smoothstep(19.2, 19.6, time),
    showNoFirewood: time >= 53.1 && time <= 54.75,
  });

  drawPigpenAndLivestock(ctx, time, {
    pigState,
    pigScale,
    showZzz,
    troughFill,
    roosterMode,
    virusActive: time >= 54.75 && time < 57.35,
    limeSpread,
    showBarrierGate: time >= 58.35 && time < 59.95,
  });

  // CHARACTERS (100% Action–Reaction, `lookAt`, `popTime`, ZERO frozen `idle`, ZERO static `cheer`!)
  const { ong, ba, handAction, baMask } = computeOutdoorCharacters(time, isSpeaking);
  drawGrandfather(ctx, ong.x, ong.y, time, ong);
  drawGrandmother(ctx, ba.x, ba.y, time, ba);
  if (baMask) {
    drawBlueFaceMask(ctx, ba.x, ba.y - 124, ba.facing);
  }
  if (handAction) {
    renderOutdoorHandAction(ctx, handAction, ong, ba, time);
  }

  ctx.restore(); // End World Space

  // --- 3. ACT-5 `drawCycleDiagram` (`59.95–62.95s`, BIG r=148, font=21!) ---
  if (time >= 59.95 && time <= 62.95) {
    const enterP = smoothstep(59.95, 60.20, time);
    const exitP = smoothstep(62.65, 62.95, time);
    let activeCount = 0;
    if (time < 60.70) activeCount = lerp(0.0, 1.0, smoothstep(60.00, 60.58, time));
    else if (time < 61.45) activeCount = lerp(1.0, 2.0, smoothstep(60.70, 61.30, time));
    else activeCount = lerp(2.0, 3.3, smoothstep(61.45, 62.15, time));

    drawCycleDiagram(ctx, 360, 405, 148, {
      activeCount,
      progress: enterP,
      exitProgress: exitP,
      time,
      dimBackdrop: 0.18,
      labelFontSize: 21,
      nodes: [
        { label: "RƯỢU RA HÈM", color: "#FF8F00", drawIconFn: drawCycleIconBottle },
        { label: "HÈM NUÔI HEO", color: "#EC407A", drawIconFn: drawCycleIconPig },
        { label: "HEO RA LỬA XANH", color: "#00ACC1", drawIconFn: drawCycleIconBlueFlame },
      ],
    });
  }

  drawForegroundCornerFoliage(ctx, time, cam, {
    style: "tropical",
    alpha: nightMix > 0.4 ? 0.50 : 0.80,
  });

  // --- 4. SLEEK BOTTOM KINETIC HOOK (`y = 1070`, SYNCED VIA `getWordTime`, NO BOTTOM SUBS!) ---
  if (title) {
    drawKineticTitle(ctx, title, time, segment ? segment.end : time + 3);
  }
}

function drawBlueFaceMask(ctx, x, y, facing) {
  ctx.save();
  ctx.translate(x + facing * 6, y);
  ctx.fillStyle = "#81D4FA";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.roundRect(-13, -7, 26, 15, 5);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = CREAM_WHITE;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-13, -2);
  ctx.lineTo(-22, -6);
  ctx.moveTo(13, -2);
  ctx.lineTo(22, -6);
  ctx.stroke();
  ctx.restore();
}

function drawCycleIconBottle(ctx, r) {
  ctx.save();
  ctx.fillStyle = "#B2EBF2";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-r * 0.28, -r * 0.12, r * 0.56, r * 0.62, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(-r * 0.13, -r * 0.46, r * 0.26, r * 0.36);
  ctx.strokeRect(-r * 0.13, -r * 0.46, r * 0.26, r * 0.36);
  ctx.fillStyle = "#C62828";
  ctx.fillRect(-r * 0.14, -r * 0.56, r * 0.28, r * 0.12);
  ctx.strokeRect(-r * 0.14, -r * 0.56, r * 0.28, r * 0.12);
  ctx.restore();
}

function drawCycleIconPig(ctx, r) {
  ctx.save();
  ctx.fillStyle = "#F8A5B8";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, r * 0.04, r * 0.48, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#F48FB1";
  ctx.beginPath();
  ctx.ellipse(0, r * 0.14, r * 0.22, r * 0.15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(-r * 0.16, -r * 0.10, 3, 0, Math.PI * 2);
  ctx.arc(r * 0.16, -r * 0.10, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCycleIconBlueFlame(ctx, r) {
  ctx.save();
  ctx.fillStyle = "#00B0FF";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.55);
  ctx.bezierCurveTo(r * 0.52, -r * 0.05, r * 0.48, r * 0.52, 0, r * 0.52);
  ctx.bezierCurveTo(-r * 0.48, r * 0.52, -r * 0.52, -r * 0.05, 0, -r * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#E0F7FA";
  ctx.beginPath();
  ctx.ellipse(0, r * 0.18, r * 0.18, r * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function renderOutdoorHandAction(ctx, action, ong, ba, time) {
  const oSh = getOngShoulderPos(ong);
  const bSh = getBaShoulderPos(ba);
  const maxLen = 84;

  if (action.type === "tend_still") {
    // Hook `00:00` & Seamless Loop `01:03`: Ông enthusiastically tending steaming distillery stove!
    const hx = STILL_STOVE_X - 42;
    const hy = GROUND_Y - 118 + Math.sin(time * 5) * 6;
    drawBentArm(ctx, oSh.backX, oSh.backY, oSh.backX - 10, oSh.backY + 18, oSh.backX + 2, oSh.backY + 34, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5, oSh.frontY - 4, hx, hy, oSh.shirtColor, false, maxLen);
  } else if (action.type === "pour_hem") {
    // Mini-Burst #1 (`27.0s / 27.5s`): Bà tipping blue bucket pouring thick golden hèm stream straight into trough!
    const tiltP = smoothstep(26.5, 27.5, time);
    const bx = ba.x + 36;
    const by = GROUND_Y - 82;
    drawBentArm(ctx, bSh.backX, bSh.backY, (bSh.backX + bx) * 0.5, bSh.backY + 6, bx - 6, by - 4, bSh.sleeveColor, true, maxLen);
    drawBentArm(ctx, bSh.frontX, bSh.frontY, (bSh.frontX + bx) * 0.5, bSh.frontY + 12, bx + 6, by + 4, bSh.sleeveColor, true, maxLen);

    ctx.save();
    ctx.translate(bx + 12, by);
    ctx.rotate(tiltP * 1.15);
    ctx.fillStyle = "#4FC3F7";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-14, -14);
    ctx.lineTo(14, -14);
    ctx.lineTo(11, 14);
    ctx.lineTo(-11, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (tiltP > 0.22) {
      ctx.save();
      ctx.strokeStyle = "#F3E1A8";
      ctx.lineWidth = 11 * tiltP;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(bx + 22, by + 4);
      ctx.quadraticCurveTo(bx + 36, by + 34, bx + 42, GROUND_Y - 22);
      ctx.stroke();
      ctx.restore();
    }
  } else if (action.type === "cover_ears") {
    // Midnight Rooftop Crow (`31.8–35.35s`): BOTH Ông & Bà raising both hands tightly over their ears in `panic`!
    drawBentArm(ctx, oSh.backX, oSh.backY, oSh.backX - 18, oSh.backY - 12, ong.x - 16, GROUND_Y - 110, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, oSh.frontX + 18, oSh.frontY - 12, ong.x + 16, GROUND_Y - 110, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, bSh.backX, bSh.backY, bSh.backX - 18, bSh.backY - 12, ba.x - 16, GROUND_Y - 108, bSh.sleeveColor, true, maxLen);
    drawBentArm(ctx, bSh.frontX, bSh.frontY, bSh.frontX + 18, bSh.frontY - 12, ba.x + 16, GROUND_Y - 108, bSh.sleeveColor, true, maxLen);
  } else if (action.type === "stir_hem") {
    // Mini-Burst #2 (`37.6s / 38.1s`): Bà stirring boiling hèm cauldron while Ông actively feeds firewood right beside her!
    const st = Math.sin(time * 7) * 14;
    const hx = STILL_STOVE_X - 8 + st;
    const hy = GROUND_Y - 122;
    drawBentArm(ctx, bSh.backX, bSh.backY, bSh.backX - 10, bSh.backY + 16, bSh.backX - 2, bSh.backY + 32, bSh.sleeveColor, true, maxLen);
    drawBentArm(ctx, bSh.frontX, bSh.frontY, (bSh.frontX + hx) * 0.5, bSh.frontY - 6, hx, hy, bSh.sleeveColor, true, maxLen);
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 6.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hx - 6, hy - 14);
    ctx.lineTo(hx + 12, GROUND_Y - 94);
    ctx.stroke();
    ctx.strokeStyle = "#A47242";
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.restore();
  } else if (action.type === "bike_pump") {
    // ICONIC GAG `LỚN NHƯ THỔI!` (`39.95–41.65s`): Ông pumping red bicycle pump inflating the pigs huge!
    const px = ong.x + 42;
    const pumpStroke = Math.abs(Math.sin((time - 40.0) * 6.5)) * 28;
    const handleY = GROUND_Y - 78 + pumpStroke;

    // Red bicycle pump cylinder + hose running right into pigpen!
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(px + 6, GROUND_Y - 8);
    ctx.quadraticCurveTo(px + 48, GROUND_Y - 22, PIGPEN_CX - 115, GROUND_Y - 38);
    ctx.stroke();

    ctx.fillStyle = "#E53935";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.fillRect(px - 6, GROUND_Y - 62, 12, 60);
    ctx.strokeRect(px - 6, GROUND_Y - 62, 12, 60);
    ctx.fillStyle = "#546E7A";
    ctx.fillRect(px - 18, GROUND_Y - 5, 36, 6);
    ctx.strokeRect(px - 18, GROUND_Y - 5, 36, 6);
    // Plunger rod & T-handle moving down-up!
    ctx.fillStyle = "#CFD8DC";
    ctx.fillRect(px - 2.5, handleY, 5, GROUND_Y - 62 - handleY);
    ctx.strokeRect(px - 2.5, handleY, 5, GROUND_Y - 62 - handleY);
    ctx.fillStyle = "#3E2723";
    ctx.beginPath();
    ctx.roundRect(px - 18, handleY - 5, 36, 8, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + px) * 0.5, oSh.backY + 8, px - 10, handleY, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + px) * 0.5, oSh.frontY + 8, px + 10, handleY, oSh.shirtColor, false, maxLen);
  } else if (action.type === "spread_lime") {
    // Masked Bà dusting thick snow-white lime powder across pigpen entrance!
    const sw = Math.sin(time * 10) * 14;
    const hx = ba.x + 38 + sw;
    const hy = GROUND_Y - 66;
    drawBentArm(ctx, bSh.backX, bSh.backY, (bSh.backX + hx) * 0.5, bSh.backY + 10, hx - 12, hy + 4, bSh.sleeveColor, true, maxLen);
    drawBentArm(ctx, bSh.frontX, bSh.frontY, (bSh.frontX + hx) * 0.5, bSh.frontY + 10, hx, hy, bSh.sleeveColor, true, maxLen);
    ctx.save();
    for (let i = 0; i < 8; i++) {
      const p = (time * 2.5 + i * 0.14) % 1;
      ctx.fillStyle = `rgba(255, 255, 255, ${(1 - p) * 0.96})`;
      ctx.beginPath();
      ctx.arc(hx + 10 + p * 42, hy + p * 64, 5 + p * 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function computeOutdoorCharacters(time, isSpeaking) {
  let ong = {
    x: STILL_STOVE_X - 96,
    y: GROUND_Y,
    pose: "custom_arms",
    expression: "happy",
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
    x: STILL_STOVE_X - 168,
    y: GROUND_Y,
    pose: "idle",
    expression: "happy",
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
  let baMask = false;

  if (time < 1.25) {
    // 00A: Hook START — Ông enthusiastically tending steaming distillery stove (matches `01:03` Seamless Loop!)
    ong.x = STILL_STOVE_X - 96;
    ong.facing = 1;
    ong.pose = "custom_arms";
    ong.expression = "happy";
    ong.lookAt = "right";
    handAction = { type: "tend_still" };

    ba.x = STILL_STOVE_X - 168;
    ba.facing = 1;
    ba.pose = "clap";
    ba.expression = "happy";
    ba.lookAt = "right";
  } else if (time < 3.15) {
    // 00B: Hook Whip-Pan RIGHT — Ông bewildered staring at upside-down tipsy pigs <-> Bà `amazed`!
    ong.x = 1236;
    ong.facing = 1;
    ong.pose = "think";
    ong.expression = "amazed";
    ong.popTime = 1.52;
    ong.lookAt = "right";

    ba.x = 1166;
    ba.facing = 1;
    ba.pose = "point_right";
    ba.expression = "amazed";
    ba.lookAt = "right";
  } else if (time < 12.95) {
    // 03: Macro Cold Condenser Coil — Ông cheering happily on far right as glass jug fills!
    ong.x = JUG_X + 78;
    ong.facing = -1;
    ong.pose = "clap";
    ong.expression = "celebrate";
    ong.popTime = 11.4;
    ong.lookAt = "left";

    ba.x = 560; // clean off-frame left
    ba.pose = "idle";
  } else if (time < 21.60) {
    // 06: Official License Scroll (`x=1078`) — Ông beaming proudly pointing right, Bà clapping cleanly left!
    ong.x = 976;
    ong.facing = 1;
    ong.pose = "point_right";
    ong.expression = "smug";
    ong.popTime = 19.35;
    ong.lookAt = "right";

    ba.x = 895;
    ba.facing = 1;
    ba.pose = "clap";
    ba.expression = "celebrate";
    ba.lookAt = "right";
  } else if (time < 28.40) {
    // 08: Mini-Burst #1 (`27.0s / 27.5s`) — Bà pouring golden hèm bucket into pig trough <-> Ông smiling!
    ba.x = TROUGH_CX - 148;
    ba.facing = 1;
    ba.pose = "custom_arms";
    ba.expression = "happy";
    ba.lookAt = "right";
    handAction = { type: "pour_hem" };

    ong.x = TROUGH_CX - 224;
    ong.facing = 1;
    ong.pose = "idle";
    ong.expression = "happy";
    ong.headTilt = Math.sin(time * 4) * 0.06;
    ong.lookAt = "right";
  } else if (time < 31.80) {
    // 09: Drunk Upside-Down Pigs + Rooster Pecking Trough — Ông worried <-> Bà exasperated!
    ong.x = TROUGH_CX - 145;
    ong.facing = 1;
    ong.pose = "think";
    ong.expression = "worried";
    ong.lookAt = "right";

    ba.x = TROUGH_CX - 216;
    ba.facing = 1;
    ba.pose = "hands_on_hips";
    ba.expression = "exasperated";
    ba.lookAt = "right";
  } else if (time < 35.42) {
    // 10: MIDNIGHT ROOFTOP ROOSTER — BOTH Ông & Bà panicking covering their ears (`cover_ears`)!
    ong.x = TROUGH_CX - 142;
    ong.facing = 1;
    ong.pose = "custom_arms";
    ong.expression = "panic";
    ong.popTime = 34.30;
    ong.lookAt = "up";

    ba.x = TROUGH_CX - 216;
    ba.facing = 1;
    ba.pose = "custom_arms";
    ba.expression = "panic";
    ba.popTime = 34.35;
    ba.lookAt = "up";
    handAction = { type: "cover_ears" };
  } else if (time < 39.95) {
    // 11: Mini-Burst #2 (`37.6s / 38.1s`) — Bà stirring boiling hèm cauldron <-> Ông actively helping (`reach_help + amazed`, NEVER frozen `idle`!)
    ba.x = STILL_STOVE_X - 78;
    ba.facing = 1;
    ba.pose = "custom_arms";
    ba.expression = "smug";
    ba.lookAt = "right";
    handAction = { type: "stir_hem" };

    ong.x = STILL_STOVE_X + 102;
    ong.facing = -1;
    ong.pose = "reach_help";
    ong.expression = "amazed";
    ong.headTilt = Math.sin(time * 5) * 0.08;
    ong.popTime = 37.70;
    ong.lookAt = "up";
  } else if (time < 41.65) {
    // 12: BIKE-PUMP `LỚN NHƯ THỔI!` — Ông pumping red bicycle pump inflating the pigs <-> Bà clapping delightedly!
    ong.x = PIGPEN_CX - 185;
    ong.facing = 1;
    ong.pose = "custom_arms";
    ong.expression = "strain";
    ong.squashY = 1 - Math.abs(Math.sin((time - 40.0) * 6.5)) * 0.08;
    ong.lookAt = "right";
    handAction = { type: "bike_pump" };

    ba.x = PIGPEN_CX - 262;
    ba.facing = 1;
    ba.pose = "clap";
    ba.expression = "celebrate";
    ba.lookAt = "right";
  } else if (time < 51.05) {
    // 15: Macro Underground Biogas Pit — Ông & Bà pointing down at green bacteria & rising gas!
    ong.x = PIGPEN_CX - 155;
    ong.facing = 1;
    ong.pose = "point_right";
    ong.expression = "amazed";
    ong.lookAt = "down";

    ba.x = PIGPEN_CX - 228;
    ba.facing = 1;
    ba.pose = "idle";
    ba.expression = "smug";
    ba.lookAt = "down";
  } else if (time < 54.75) {
    // 16: True Blue Biogas Flame inside Brick Hearth + Crossed-Out Firewood!
    ong.x = STILL_STOVE_X - 104;
    ong.facing = 1;
    ong.pose = "point_right";
    ong.expression = "celebrate";
    ong.popTime = 52.50;
    ong.lookAt = "right";

    ba.x = STILL_STOVE_X - 176;
    ba.facing = 1;
    ba.pose = "clap";
    ba.expression = "happy";
    ba.lookAt = "right";
  } else if (time < 57.35) {
    // 17A: Swine Fever -> Empty Ghost Pen — BOTH Ông & Bà panicking!
    ong.x = PIGPEN_CX - 148;
    ong.facing = 1;
    ong.pose = "panic";
    ong.expression = "panic";
    ong.popTime = 56.15;
    ong.lookAt = "right";

    ba.x = PIGPEN_CX - 222;
    ba.facing = 1;
    ba.pose = "wave_warn";
    ba.expression = "worried";
    ba.lookAt = "right";
  } else if (time < 59.95) {
    // 17B: Masked Bà sweeping thick white lime (`57.35–58.35s`) -> Rooster Guard Barrier (`58.35–59.95s`)!
    baMask = true;
    ba.x = time < 58.35 ? PIGPEN_CX - 196 : GATE_X + 120;
    ba.facing = time < 58.35 ? 1 : -1;
    ba.pose = time < 58.35 ? "custom_arms" : "hands_on_hips";
    ba.expression = "smug";
    ba.lookAt = time < 58.35 ? "right" : "left";
    if (time < 58.35) handAction = { type: "spread_lime" };

    ong.x = time < 58.35 ? PIGPEN_CX - 266 : GATE_X + 195;
    ong.facing = time < 58.35 ? 1 : -1;
    ong.pose = "clap";
    ong.expression = "happy";
    ong.lookAt = time < 58.35 ? "right" : "left";
  } else {
    // 18: Act-5 `drawCycleDiagram` -> SEAMLESS LOOP matching EXACT `00:00` Distillery Stove (`x = STILL_STOVE_X - 96`)!
    ong.x = STILL_STOVE_X - 96;
    ong.facing = 1;
    ong.pose = "custom_arms";
    ong.expression = "happy";
    ong.lookAt = "right";
    handAction = { type: "tend_still" };

    ba.x = STILL_STOVE_X - 168;
    ba.facing = 1;
    ba.pose = "clap";
    ba.expression = "happy";
    ba.lookAt = "right";
  }

  return { ong, ba, handAction, baMask };
}

function drawFullMoonAndStars(ctx, time, nightMix) {
  ctx.save();
  ctx.globalAlpha = nightMix;
  // Huge glowing golden full moon for iconic midnight rooster crow!
  ctx.fillStyle = "rgba(255, 245, 157, 0.24)";
  ctx.beginPath();
  ctx.arc(578, 155, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FFF59D";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(578, 155, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const stars = [
    [95, 115, 3.0], [190, 168, 2.4], [275, 95, 3.2], [365, 152, 2.6],
    [455, 92, 3.0], [140, 238, 2.2], [315, 224, 2.8], [485, 225, 2.4],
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
