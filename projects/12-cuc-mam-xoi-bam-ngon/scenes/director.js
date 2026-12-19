import {
  CANVAS_W,
  CANVAS_H,
  GROUND_Y,
  getTheme,
  applyMoodTint,
} from "../../../src/theme/palette.js";
import {
  clamp,
  lerp,
  smoothstep,
  EASE_POP_IN,
  EASE_POP_OUT,
  squashStretch,
} from "../../../src/engine/math.js";
import { applyCamera, punchZoom } from "../../../src/engine/camera_core.js";
import { drawKineticTitle } from "../../../src/engine/typography.js";
import {
  drawSkyAndCelestial,
  drawHills,
  drawForegroundCornerFoliage,
} from "../../../src/assets/world.js";
import {
  drawGrandfather,
  drawGrandmother,
  drawBentArm,
  getOngShoulderPos,
  getBaShoulderPos,
} from "../../../src/assets/characters.js";
import { evaluateCameraTrack } from "./camera.js";
import {
  BREAKER_X,
  TRELLIS_A_X,
  TRELLIS_B_X,
  DECK_Y,
  WALK_Y,
  drawGardenBackdrop,
  drawFallingMaiPetals,
  drawFloodedPondAndGround,
  drawBambooTrellis,
  drawFarmerBoardwalk,
  drawStrandedPests,
  drawBreakerPillar,
  drawGardenLightString,
  drawChrysanthemumPot,
  drawGardenShears,
  drawTeacup,
  drawCalendar29Tet,
  drawWindGustLines,
} from "./props_custom.js";

/**
 * Episode 12: Cúc Mâm Xôi Sa Đéc — Bấm Cụt Hết Đọt Non
 * - Rock-solid locked "hold" + 30fps butter-smooth S-curve transitions + roomy zoom!
 * - Zero bottom subtitles (Top Kinetic Title / Hook ONLY)
 * - Real articulated hand contact (`custom_arms` + `drawBentArm`) on ALL hero verbs
 * - Warm sunlit Tet Finale with steaming teacups & falling Mai petals (NO static text pills!)
 */
export function renderScene(ctx, state) {
  const { time, segment, isSpeaking, title } = state;

  // Smooth Day -> Night (42.3-54.3s) -> Bright 29 Tết Morning (54.4s+)
  const nightMix =
    smoothstep(39.4, 42.6, time) * (1 - smoothstep(54.15, 54.65, time));
  const theme = getTheme(nightMix * 0.88);

  const baseCam = evaluateCameraTrack(time);
  const punchPinch = punchZoom(time, 4.86, 0.06, 0.28);
  const punchBranch = punchZoom(time, 23.68, 0.055, 0.28);
  const punchGreen = punchZoom(time, 58.25, 0.065, 0.30);

  const cam = {
    ...baseCam,
    zoom: baseCam.zoom + punchPinch + punchBranch + punchGreen,
    shake:
      time >= 58.22 && time <= 58.72
        ? (1 - (time - 58.22) / 0.5) * 10
        : 0,
  };

  // --- WORLD STATE DERIVATIONS (Air-tight State Continuity) ---
  const isFlashback = time >= 32.1 && time < 38.62;
  const hookPinchP = clamp((time - 4.78) / 1.45, 0, 1);

  // Breaker & Night Light states
  let lightsLeft = false;
  let lightsRight = false;
  if (time >= 43.45 && time < 48.35) {
    lightsLeft = true;
    lightsRight = true;
  } else if (time >= 53.05 && time < 54.45) {
    // Ông sneaks ONLY the right circuit back ON!
    lightsLeft = false;
    lightsRight = true;
  }

  // Porch Golden Cúc Mâm Xôi preview (7.6-10.7s) & permanent Tet Finale (59.8s+)
  let porchScale = 0;
  if (time >= 7.6 && time <= 10.7) {
    const inP = clamp((time - 7.6) / 0.26, 0, 1);
    const outP = clamp((time - 10.48) / 0.20, 0, 1);
    porchScale = outP > 0 ? 1 - EASE_POP_OUT(outP) : EASE_POP_IN(inP);
  } else if (time >= 59.8) {
    porchScale = EASE_POP_IN(clamp((time - 59.8) / 0.30, 0, 1));
  }

  // Determine Bà's Trellis stage across the season
  let trellisAStage = "shoots";
  let branchP = 0;
  let budGlow = 0;
  if (time < 19.6) {
    trellisAStage = "shoots";
  } else if (time < 23.62) {
    trellisAStage = "apical";
  } else if (time < 28.2) {
    trellisAStage = "branching";
    branchP = clamp((time - 23.62) / 1.4, 0, 1);
  } else if (time < 54.45) {
    trellisAStage = "dome_buds";
    budGlow = smoothstep(49.2, 50.8, time);
  } else {
    // 29 Tết -> Full dazzling golden Sa Đéc Cúc Mâm Xôi domes!
    trellisAStage = "golden_bloom";
  }

  // Determine Ông's Right Trellis stage
  let trellisBStage = "dome_buds";
  let windBend = 0;
  if (isFlashback) {
    trellisBStage = time < 34.4 ? "apical" : "floppy_stalk";
    windBend = smoothstep(37.25, 38.05, time);
  } else if (time < 28.2) {
    trellisBStage = "shoots";
  } else if (time >= 54.45) {
    // 29 Tết Twist: Because Ông turned his lights back ON, his trellis stays 100% green leaves!
    trellisBStage = "green_only";
  }

  // --- 1. LIVING SKY, BIRDS, MOTES & TALLER HILLS ---
  drawSkyAndCelestial(ctx, theme, time, cam, {
    sunAlpha: 1,
    overcast: 0,
    birds: nightMix < 0.3,
    sunMotes: nightMix < 0.3,
  });
  drawHills(ctx, theme, cam);

  // --- 2. WORLD SPACE LAYER ---
  ctx.save();
  applyCamera(ctx, cam, time);

  // 2A. Sa Đéc Garden Hut, Mai Vàng tree, bunting & porch display
  drawGardenBackdrop(ctx, theme, time, {
    showPorchGolden: porchScale > 0.02,
    porchScale,
    nightMix,
  });

  // 2B. Flooded Pond & Cutaway Soil
  drawFloodedPondAndGround(ctx, theme, time);

  // 2C. Elevated Bamboo Trellises over Water
  const showBreeze = time >= 14.5 && time <= 19.3;
  drawBambooTrellis(ctx, 610, 980, time, { showBreeze });
  drawBambooTrellis(ctx, 1080, 1380, time, { showBreeze: false });

  // 2D. Farmer Boardwalk & Brick Electrical Breaker Pillar
  drawFarmerBoardwalk(ctx, 560, 1410);
  drawBreakerPillar(ctx, time, { leftOn: lightsLeft, rightOn: lightsRight });

  // 2E. Stranded Snail & Soil Grub on left mud bank
  drawStrandedPests(ctx, 554, GROUND_Y, time, time >= 16.5 && time <= 19.35);

  // 2F. POTTED CHRYSANTHEMUMS ON BOTH TRELLISES (drawn BEFORE foreground boardwalk characters -> ZERO pot-blocking-face!)
  // Bà's Trellis (3 pots nicely grouped: 710, Hero 795, 880)
  const potAPos = [710, TRELLIS_A_X, 880];
  for (let i = 0; i < potAPos.length; i++) {
    const isHero = i === 1;
    let pStage = trellisAStage;
    if (!isHero && (trellisAStage === "apical" || trellisAStage === "branching")) {
      pStage = "shoots";
    }
    let sx = 1;
    let sy = 1;
    if (isHero && time >= 25.0 && time <= 26.2) {
      const sq = squashStretch((time - 25.0) / 0.85, 0.12);
      sx = sq.sx;
      sy = sq.sy;
    } else if (time >= 54.5 && time <= 55.5) {
      const sq = squashStretch((time - 54.5) / 0.75, 0.11);
      sx = sq.sx;
      sy = sq.sy;
    }

    drawChrysanthemumPot(ctx, potAPos[i], DECK_Y + 3, pStage, time, {
      scale: isHero ? 1.04 : 0.90,
      seed: 10 + i * 7,
      sx,
      sy,
      pinchProgress: isHero ? hookPinchP : time < 19.6 ? hookPinchP * 0.95 : 1,
      branchProgress: branchP,
      budGlow,
      showSapUp: isHero && time >= 20.1 && time < 23.6,
      showSapSide: isHero && time >= 24.1 && time < 27.5,
    });
  }

  // Ông's Right Trellis (3 pots nicely grouped: 1152, Hero 1230, 1308)
  const potBPos = [1152, TRELLIS_B_X, 1308];
  for (let i = 0; i < potBPos.length; i++) {
    const isCenter = i === 1;
    if (isFlashback && !isCenter) continue;
    drawChrysanthemumPot(ctx, potBPos[i], DECK_Y + 3, trellisBStage, time, {
      scale: isCenter ? 1.03 : 0.90,
      seed: 40 + i * 9,
      windBend: isCenter ? windBend : 0,
    });
  }

  // Wind gust lines during Flashback floppy stalk beat
  if (isFlashback && windBend > 0.05) {
    drawWindGustLines(ctx, TRELLIS_B_X, DECK_Y, time, windBend);
  }

  // 2G. CHARACTER CHOREOGRAPHY (Standing cleanly on the front boardwalk, flanking the pots!)
  const { ong, ba, handAction } = computeCharacters(time, isSpeaking);
  drawGrandfather(ctx, ong.x, ong.y, time, ong);
  drawGrandmother(ctx, ba.x, ba.y, time, ba);

  // 2H. Overhead Yellow Garden Lights & Warm Night Cones (drawn over plants!)
  drawGardenLightString(ctx, time, {
    leftOn: lightsLeft,
    rightOn: lightsRight,
    nightMix,
  });

  // 2I. REAL FOREGROUND ARTICULATED HANDS (`custom_arms` + `drawBentArm`)
  if (handAction) {
    renderCustomHandAction(ctx, handAction, ong, ba, time, lightsLeft, lightsRight);
  }

  // 2J. Falling golden Mai petals during 29 Tết & Finale (60.0s+)
  if (time >= 60.0) {
    drawFallingMaiPetals(ctx, 415, GROUND_Y, time, smoothstep(60.0, 60.8, time));
  }

  ctx.restore(); // End World Space

  // --- 3. ATMOSPHERE / FLASHBACK TINT & PARALLAX CORNER FOLIAGE ---
  if (isFlashback) {
    const fbA =
      smoothstep(32.15, 32.5, time) * (1 - smoothstep(38.25, 38.6, time));
    applyMoodTint(ctx, "warm", fbA * 0.22);
    drawFlashbackVignette(ctx, fbA);
  }

  drawForegroundCornerFoliage(ctx, time, cam, {
    style: "mai",
    alpha: nightMix > 0.4 ? 0.45 : 0.90,
  });

  // --- 4. SCREEN-SPACE CALENDAR BADGE ("29 GIÁP TẾT") ---
  drawCalendar29Tet(ctx, time, 54.45, 57.35);

  // --- 5. TOP KINETIC TITLE / HOOK (NO BOTTOM SUBTITLES!) ---
  if (title) {
    drawKineticTitle(ctx, title, time, segment ? segment.end : time + 3);
  }
}

function renderCustomHandAction(
  ctx,
  action,
  ong,
  ba,
  time,
  lightsLeft,
  lightsRight
) {
  const bSh = getBaShoulderPos(ba);
  const oSh = getOngShoulderPos(ong);
  const maxLen = 92;

  if (action.type === "ba_snip") {
    const snipWave = Math.sin((time - action.startT) * 15);
    const hx = TRELLIS_A_X + 28 + snipWave * 10;
    const hy = DECK_Y - 76 + Math.cos((time - action.startT) * 15) * 7;
    drawBentArm(
      ctx,
      bSh.backX,
      bSh.backY,
      bSh.backX + 12,
      bSh.backY + 26,
      bSh.backX - 4,
      bSh.backY + 42,
      bSh.sleeveColor,
      true,
      maxLen
    );
    drawBentArm(
      ctx,
      bSh.frontX,
      bSh.frontY,
      (bSh.frontX + hx) * 0.5,
      (bSh.frontY + hy) * 0.5 + 12,
      hx,
      hy,
      bSh.sleeveColor,
      true,
      maxLen
    );
    drawGardenShears(ctx, hx, hy, ba.facing, Math.abs(snipWave));
  } else if (action.type === "ba_breaker") {
    // Bà reaches right onto the breaker switch levers at BREAKER_X!
    const leverY = GROUND_Y - 146 + 32 + (lightsLeft ? -9 : 9);
    const hx = BREAKER_X + 6;
    drawBentArm(
      ctx,
      bSh.backX,
      bSh.backY,
      bSh.backX + 14,
      bSh.backY + 26,
      bSh.backX - 2,
      bSh.backY + 42,
      bSh.sleeveColor,
      true,
      maxLen
    );
    drawBentArm(
      ctx,
      bSh.frontX,
      bSh.frontY,
      (bSh.frontX + hx) * 0.5,
      (bSh.frontY + leverY) * 0.5 + 10,
      hx,
      leverY,
      bSh.sleeveColor,
      true,
      maxLen
    );
  } else if (action.type === "ong_breaker") {
    // Ông sneaks his hand right onto the RIGHT breaker lever and flips it UP!
    const leverY = GROUND_Y - 146 + 32 + (lightsRight ? -9 : 9);
    const hx = BREAKER_X + 13;
    drawBentArm(
      ctx,
      oSh.backX,
      oSh.backY,
      oSh.backX + 14,
      oSh.backY + 26,
      oSh.backX - 2,
      oSh.backY + 42,
      oSh.shirtColor,
      false,
      maxLen
    );
    drawBentArm(
      ctx,
      oSh.frontX,
      oSh.frontY,
      (oSh.frontX + hx) * 0.5,
      (oSh.frontY + leverY) * 0.5 + 10,
      hx,
      leverY,
      oSh.shirtColor,
      false,
      maxLen
    );
  } else if (action.type === "tet_toast") {
    // Warm Sa Đéc Tet Finale: Ông & Bà clink steaming teacups & wave warmly!
    const clinkP = smoothstep(61.2, 62.3, time);
    const wavePhase = time >= 64.1;
    const midX = (ong.x + ba.x) * 0.5;
    const cupY = GROUND_Y - 122 + Math.sin(time * 3.2) * 3;

    const ongCupX = lerp(ong.x + 34, midX - 11, clinkP);
    drawBentArm(
      ctx,
      oSh.backX,
      oSh.backY,
      oSh.backX - 20,
      oSh.backY - (wavePhase ? 18 : -22),
      oSh.backX - (wavePhase ? 30 + Math.sin(time * 9) * 10 : 8),
      oSh.backY - (wavePhase ? 46 : -40),
      oSh.shirtColor,
      false,
      maxLen
    );
    drawBentArm(
      ctx,
      oSh.frontX,
      oSh.frontY,
      (oSh.frontX + ongCupX) * 0.5,
      oSh.frontY + 14,
      ongCupX,
      cupY,
      oSh.shirtColor,
      false,
      maxLen
    );
    drawTeacup(ctx, ongCupX, cupY - 5, time);

    const baCupX = lerp(ba.x - 34, midX + 11, clinkP);
    drawBentArm(
      ctx,
      bSh.backX,
      bSh.backY,
      bSh.backX + 20,
      bSh.backY - (wavePhase ? 18 : -22),
      bSh.backX + (wavePhase ? 30 + Math.cos(time * 9) * 10 : 8),
      bSh.backY - (wavePhase ? 46 : -40),
      bSh.sleeveColor,
      true,
      maxLen
    );
    drawBentArm(
      ctx,
      bSh.frontX,
      bSh.frontY,
      (bSh.frontX + baCupX) * 0.5,
      bSh.frontY + 14,
      baCupX,
      cupY,
      bSh.sleeveColor,
      true,
      maxLen
    );
    drawTeacup(ctx, baCupX, cupY - 5, time + 0.5);

    if (clinkP > 0.85) {
      const sp = 0.65 + Math.sin(time * 8) * 0.35;
      ctx.save();
      ctx.globalAlpha = sp;
      ctx.strokeStyle = "#FFCA28";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      for (const [dx, dy] of [
        [-10, -24],
        [0, -30],
        [10, -24],
      ]) {
        ctx.beginPath();
        ctx.moveTo(midX + dx * 0.4, cupY + dy * 0.5);
        ctx.lineTo(midX + dx, cupY + dy);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}

function computeCharacters(time, isSpeaking) {
  let ong = {
    x: 635,
    y: WALK_Y,
    pose: "idle",
    expression: "happy",
    facing: 1,
    isSpeaking: false,
    hat: false,
  };
  let ba = {
    x: 965,
    y: WALK_Y,
    pose: "idle",
    expression: "happy",
    facing: -1,
    isSpeaking: false,
  };
  let handAction = null;

  if (time < 4.04) {
    // 00: Hook — Ông cheers #1 cleanly beside pot 1; Bà walks in cleanly on right!
    ong.x = 626;
    ong.pose = time < 1.95 ? "point_right" : "cheer";
    ong.expression = time < 1.95 ? "happy" : "celebrate";
    const walkP = smoothstep(2.4, 3.95, time);
    ba.x = lerp(1035, 956, walkP);
    ba.pose = walkP > 0.02 && walkP < 0.96 ? "walk" : "idle";
  } else if (time < 7.50) {
    // 01: Hook Pinch — Bà actively snips tender tips with shears; Ông recoils in panic #1!
    const shockP = smoothstep(4.85, 5.25, time);
    ong.x = lerp(632, 610, shockP);
    ong.pose = time < 4.85 ? "idle" : "panic";
    ong.expression = time < 4.85 ? "happy" : "panic";
    ba.x = 946;
    ba.pose = "custom_arms";
    handAction = { type: "ba_snip", startT: 4.55 };
  } else if (time < 14.46) {
    // 02 & 03: Sa Đéc Wide & Trellis over water
    ong.x = 622;
    ong.pose = "think";
    ba.x = 968;
    ba.pose = "point_right";
    ba.isSpeaking = isSpeaking;
  } else if (time < 19.60) {
    // 04: Breeze & stranded snail — Ông stands cleanly right of snail pointing down!
    ong.x = 640;
    ong.facing = -1;
    ong.pose = "point_right";
    ba.x = 962;
    ba.facing = -1;
    ba.pose = "clap";
  } else if (time < 23.30) {
    // 05: Apical shoot straight up
    ong.x = 632;
    ong.facing = 1;
    ong.pose = "think";
    ba.x = 954;
    ba.facing = -1;
    ba.pose = "point_right";
    ba.isSpeaking = isSpeaking;
  } else if (time < 27.60) {
    // 06: Bà pinches main shoot -> sap diverts sideways into 4 branches!
    ong.x = 632;
    ong.facing = 1;
    ong.pose = "idle";
    ba.x = 944;
    ba.facing = -1;
    if (time < 25.0) {
      ba.pose = "custom_arms";
      handAction = { type: "ba_snip", startT: 23.3 };
    } else {
      ba.pose = "clap";
    }
  } else if (time < 32.10) {
    // 07: Spherical dome with 100 buds (cleanly outside big dome edges!)
    ong.x = 616;
    ong.facing = 1;
    ong.pose = "idle";
    ba.x = 974;
    ba.facing = -1;
    ba.pose = "point_right";
    ba.isSpeaking = isSpeaking;
  } else if (time < 34.40) {
    // 08: Flashback — Ông sneaks 1 unpinched pot on Right Trellis
    ong.x = 1104;
    ong.facing = 1;
    ong.pose = "think";
    ba.x = 940;
    ba.facing = 1;
    ba.pose = "idle";
  } else if (time < 38.62) {
    // 09: Flashback Payoff — Tall floppy 3-flower stalk! Ông slump + sad!
    ong.x = 1106;
    ong.facing = 1;
    ong.pose = "slump";
    ong.expression = "sad";
    ba.x = 940;
    ba.facing = 1;
    ba.pose = "idle";
  } else if (time < 42.30) {
    // 10: Dusk reveal of yellow bulb string
    ong.x = 626;
    ong.facing = 1;
    ong.pose = "think";
    ba.x = 576;
    ba.facing = 1;
    ba.pose = "idle";
  } else if (time < 46.66) {
    // 11: Night falls — Bà flips breaker UP; Ông stands cleanly between breaker & trellis!
    ba.x = 576;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "custom_arms";
    handAction = { type: "ba_breaker" };
    ong.x = 640;
    ong.y = WALK_Y;
    ong.facing = 1;
    ong.pose = "idle";
  } else if (time < 51.06) {
    // 12: On schedule — Bà pulls breaker DOWN (lights OFF!) -> buds pop!
    ba.x = 576;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "custom_arms";
    handAction = { type: "ba_breaker" };
    ong.x = 636;
    ong.y = WALK_Y;
    ong.facing = 1;
    ong.pose = "clap";
  } else if (time < 54.40) {
    // 13: Ông tiptoes to breaker pillar & sneaks RIGHT lights back ON!
    const walkP = smoothstep(51.1, 52.35, time);
    ong.x = lerp(642, 578, walkP);
    ong.y = GROUND_Y;
    ong.facing = -1;
    if (walkP < 0.96) {
      ong.pose = "walk";
    } else {
      ong.pose = "custom_arms";
      handAction = { type: "ong_breaker" };
    }
    ba.x = 340;
    ba.y = GROUND_Y;
    ba.facing = 1;
    ba.pose = "idle";
  } else if (time < 57.45) {
    // 14a: 29 Tết Morning — Bà stands cleanly left of her glowing golden spheres!
    ba.x = 614;
    ba.y = WALK_Y;
    ba.facing = 1;
    ba.pose = "clap";
    ba.expression = "celebrate";
    ong.x = 1058;
    ong.y = WALK_Y;
    ong.facing = 1;
    ong.pose = "think";
  } else if (time < 59.95) {
    // 14b: Ông stands cleanly left of his ALL-GREEN pots in panic #2!
    const hop =
      time >= 58.25 && time <= 58.65
        ? Math.sin(((time - 58.25) / 0.40) * Math.PI) * 26
        : 0;
    ong.x = 1054;
    ong.y = WALK_Y - hop;
    ong.facing = 1;
    ong.pose = "panic";
    ong.expression = "panic";
    ba.x = 614;
    ba.y = WALK_Y;
    ba.facing = 1;
    ba.pose = "idle";
  } else {
    // 15 & 16: Heartwarming Sa Đéc Tet Finale — Centered cleanly between golden porch domes!
    ong.x = 304;
    ong.y = GROUND_Y;
    ong.facing = 1;
    ong.pose = "custom_arms";
    ong.expression = time >= 64.1 ? "celebrate" : "happy";

    ba.x = 408;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "custom_arms";
    ba.expression = time >= 64.1 ? "celebrate" : "happy";
    handAction = { type: "tet_toast" };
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
