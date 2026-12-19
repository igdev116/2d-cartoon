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
  getOngHandPos,
  getOngShoulderPos,
  getBaShoulderPos,
} from "../../../src/assets/characters.js";
import {
  drawProcessMagnifier,
  drawDialGauge,
} from "../../../src/assets/infographics.js";
import { evaluateCameraTrack } from "./camera.js";
import {
  VALVE_X,
  HERO_X,
  RIGHT_X,
  BED_TOP_Y,
  drawFieldBackdrop,
  drawFallingMaiPetals,
  drawPollinationBees,
  drawIrrigationValve,
  drawCutawaySoilAndBeds,
  drawWatermelonVine,
  drawMelonFlower,
  drawStrawNest,
  drawWatermelon,
  drawCrackedWatermelon,
  drawExtraBabyMelons,
  drawFiveTinyMelons,
  drawGardenShears,
  drawWateringCan,
  drawBlandMelonSlice,
  drawTeacup,
  drawNutrientFlowArrows,
  drawRotateGuide,
  drawKnockRipples,
  drawPollinationDetail,
  drawCalendar28Tet,
} from "./props_custom.js";

/**
 * Episode 11 (V2 Living World & Real Hand Contact Upgrade):
 * - GROUND_Y = 860 + DEFAULT_CHAR_SCALE = 1.18 -> lush full framing!
 * - Automatic Living Micro-Drift + Living Idle Rig + Ambient bees/birds/petals/earthworms
 * - Real articulated hand contact (`custom_arms`/`sit_custom` + `drawBentArm`) on ALL 6 hero verbs:
 *   1. Snipping baby melons (4.6s)
 *   2. Dabbing male flower onto female flower (12-15s)
 *   3. Tucking straw nest & rotating melon with both hands (32-38s)
 *   4. Gripping & cranking red valve wheel shut as stream retracts (39-41.5s)
 *   5. Double-knocking BỘP BỘP directly onto elastic rind (57.05s & 57.36s)
 *   6. Clinking Tet teacups & waving under falling Mai petals (61-67.2s)
 * - Radial Iris Clip cutaway (42-45s) -> 100% opaque ruby red, ZERO muddy brown!
 * - Extended camera shake + startled backward recoil hop on 54.08s crack!
 */
export function renderScene(ctx, state) {
  const { time, segment, isSpeaking, title } = state;

  const dawnMix =
    smoothstep(10.8, 11.4, time) * (1 - smoothstep(15.2, 15.8, time));
  const theme = getTheme(dawnMix * 0.22);

  // Evaluate Hold (Living Micro-Drift) -> Snap camera + impacts
  const baseCam = evaluateCameraTrack(time);
  const punchSnip = punchZoom(time, 4.66, 0.075, 0.28);
  const punchCrack = punchZoom(time, 54.08, 0.095, 0.34);
  // Extended dramatic camera shake on 54.08s BỤP crack!
  const crackShake =
    time >= 54.06 && time <= 54.78
      ? Math.pow(1 - (time - 54.06) / 0.72, 1.4) * 18
      : 0;

  const cam = {
    ...baseCam,
    zoom: baseCam.zoom + punchSnip + punchCrack,
    shake: crackShake,
  };

  // --- WORLD STATE DERIVATIONS ---
  const showHookExtras = time < 6.45;
  const hookSnipProgress = clamp((time - 4.58) / 1.45, 0, 1);

  let heroRadius = 22;
  if (time < 15.6) {
    heroRadius = 22;
  } else if (time < 20.5) {
    heroRadius = lerp(22, 29, smoothstep(15.6, 19.2, time));
  } else if (time < 23.8) {
    heroRadius = lerp(29, 43, smoothstep(20.6, 23.4, time));
  } else if (time < 34.8) {
    heroRadius = lerp(43, 50, smoothstep(30.2, 34.4, time));
  } else if (time < 41.8) {
    heroRadius = lerp(50, 55, smoothstep(34.8, 38.2, time));
  } else {
    heroRadius = lerp(55, 60, smoothstep(42.0, 45.4, time));
  }

  const nestProgress = time >= 31.85 ? clamp((time - 31.85) / 0.65, 0, 1) : 0;
  const heroHarvested = time >= 58.95;

  // Rotation beat (34.8 - 38.2s): 2 clear hand-driven turn phases
  const rotateT = clamp((time - 35.3) / 2.6, 0, 1);
  const paleSpotAlpha =
    time >= 30.2 && time < 38.2
      ? time < 36.2
        ? 0.92
        : lerp(0.92, 0.0, smoothstep(0.35, 0.98, rotateT))
      : 0;
  const paleSpotAngle = lerp(1.38, -0.58, rotateT);

  // Valve cranks shut smoothly between 39.6s and 41.4s -> water stream visibly shrinks to 0!
  const valveTurnP = clamp((time - 39.55) / 1.8, 0, 1);
  const valveClosed = time >= 41.35;
  const flowStrength = 1 - smoothstep(0.15, 0.98, valveTurnP);
  const lastDropP =
    time >= 41.35 && time <= 41.98 ? (time - 41.35) / 0.63 : -1;

  const heroDryness = smoothstep(41.3, 43.2, time);
  const heroWaterUp =
    smoothstep(20.8, 21.5, time) * (1 - smoothstep(23.2, 23.7, time));
  const heroSugarUp =
    smoothstep(42.1, 42.8, time) * (1 - smoothstep(45.2, 45.7, time));

  const isFlashback5 = time >= 23.5 && time < 30.25;
  const rightDryness =
    time >= 45.4 && time < 50.0
      ? smoothstep(45.4, 46.2, time)
      : time >= 50.0
        ? 1 - smoothstep(50.0, 51.0, time)
        : 0;
  const rightFloodSurge =
    smoothstep(50.2, 51.5, time) * (1 - smoothstep(54.3, 55.6, time));
  const rightCracked = time >= 54.08;
  const rightBurstP = rightCracked ? clamp((time - 54.08) / 1.15, 0, 1) : 0;

  let altarScale = 0;
  if (time >= 7.4 && time <= 11.1) {
    const inP = clamp((time - 7.4) / 0.26, 0, 1);
    const outP = clamp((time - 10.85) / 0.22, 0, 1);
    altarScale = outP > 0 ? 1 - EASE_POP_OUT(outP) : EASE_POP_IN(inP);
  } else if (time >= 58.95) {
    altarScale = EASE_POP_IN(clamp((time - 58.95) / 0.30, 0, 1));
  }

  // Hero Melon vertical anchor for direct hand contact
  const nestLift = nestProgress > 0.01 ? 9 * nestProgress : 0;
  const heroY = BED_TOP_Y - heroRadius + 4 - nestLift;

  // --- 1. LIVING SKY, BIRDS, MOTES & TALLER HILLS ---
  drawSkyAndCelestial(ctx, theme, time, cam, {
    sunAlpha: 1,
    overcast: 0,
    birds: true,
    sunMotes: true,
  });
  drawHills(ctx, theme, cam);

  // --- 2. WORLD SPACE LAYER ---
  ctx.save();
  applyCamera(ctx, cam, time);

  // 2A. Backdrop: banana trees, Mai Vàng tree, bunting, field hut + Tet lantern + altar pair
  drawFieldBackdrop(ctx, theme, time, {
    showAltarMelons: altarScale > 0.02,
    altarScale,
  });

  // 2B. Living Cutaway Earth (strata, earthworms, deeper roots, moisture veins, beds)
  drawCutawaySoilAndBeds(ctx, theme, time, {
    heroDryness,
    rightDryness,
    heroWaterUp,
    heroSugarUp,
    rightFloodSurge,
  });

  // 2C. Brick Irrigation Standpipe & Red Valve
  drawIrrigationValve(ctx, time, {
    valveClosed,
    turnAngle: valveTurnP * Math.PI * 3.0,
    flowStrength,
    lastDropProgress: lastDropP,
  });

  // 2D. Watermelon Vines + buzzing bees around morning blossoms
  const showFlowers = time >= 10.8 && time < 15.7;
  const pollenP = clamp((time - 12.0) / 3.0, 0, 1);
  drawWatermelonVine(ctx, HERO_X, BED_TOP_Y, 210, time, {
    showFlowers,
    pollenProgress: pollenP,
    seed: 11,
  });
  drawWatermelonVine(ctx, RIGHT_X, BED_TOP_Y, 130, time, {
    showFlowers: false,
    seed: 29,
  });
  if (showFlowers) {
    drawPollinationBees(ctx, HERO_X, BED_TOP_Y, time, 1);
  }

  // 2E. Straw Nest under Hero Melon
  if (nestProgress > 0.01) {
    drawStrawNest(ctx, HERO_X, BED_TOP_Y - 2, nestProgress);
  }

  // 2F. CHARACTER CHOREOGRAPHY (Living Rig + Recoil Hop + Custom Hand Contact!)
  const { ong, ba, handAction, canObj, blandSlice } = computeCharacters(
    time,
    isSpeaking
  );

  drawGrandfather(ctx, ong.x, ong.y, time, ong);
  drawGrandmother(ctx, ba.x, ba.y, time, ba);

  // Ông's foreground attached hand props (watering can / bland slice)
  if (canObj) {
    const hand = getOngHandPos(ong);
    drawWateringCan(ctx, hand.x, hand.y, ong.facing, canObj.pour, time);
  }
  if (blandSlice) {
    const hand = getOngHandPos(ong);
    drawBlandMelonSlice(ctx, hand.x, hand.y);
  }

  // 2G. FOREGROUND FRUITS (drawn BEFORE foreground custom hands so hands touch the melon/valve!)
  if (showHookExtras) {
    drawExtraBabyMelons(ctx, HERO_X, BED_TOP_Y, hookSnipProgress, time);
  }

  if (!heroHarvested) {
    let sx = 1;
    let sy = 1;
    if (time >= 22.3 && time <= 23.4) {
      const sq = squashStretch((time - 22.3) / 0.8, 0.13);
      sx = sq.sx;
      sy = sq.sy;
    } else if (time >= 57.05 && time <= 57.34) {
      // Vivid elastic bounce on Knock #1!
      const sq = squashStretch((time - 57.05) / 0.28, 0.16);
      sx = sq.sx;
      sy = sq.sy;
    } else if (time >= 57.36 && time <= 57.78) {
      // Vivid elastic bounce on Knock #2!
      const sq = squashStretch((time - 57.36) / 0.34, 0.16);
      sx = sq.sx;
      sy = sq.sy;
    }

    // CRISP IRIS CUTAWAY (pop-in & pop-out radius — ZERO muddy brown alpha fade!)
    let cutawayIris = 0;
    if (time >= 42.35 && time <= 45.60) {
      const inP = clamp((time - 42.35) / 0.30, 0, 1);
      const outP = clamp((time - 45.36) / 0.22, 0, 1);
      cutawayIris = outP > 0 ? 1 - EASE_POP_OUT(outP) : EASE_POP_IN(inP);
    }
    const sweetness = smoothstep(42.4, 44.9, time);

    drawWatermelon(ctx, HERO_X, heroY, heroRadius, {
      rotation: rotateT * 2.5,
      paleSpotAlpha,
      paleSpotAngle,
      cutawayIris,
      sweetness,
      tStem: time >= 58.45,
      glossy: true,
      sx,
      sy,
      time,
    });

    if (time >= 16.4 && time <= 19.35) {
      const ringIn = EASE_POP_IN(clamp((time - 16.4) / 0.24, 0, 1));
      const ringOut = clamp((time - 19.15) / 0.18, 0, 1);
      const rSc = ringOut > 0 ? 1 - EASE_POP_OUT(ringOut) : ringIn;
      ctx.save();
      ctx.translate(HERO_X, heroY);
      ctx.scale(rSc, rSc);
      ctx.strokeStyle = "#FFCA28";
      ctx.lineWidth = 4.5;
      ctx.setLineDash([10, 7]);
      ctx.lineDashOffset = -time * 34;
      ctx.beginPath();
      ctx.arc(0, 0, heroRadius + 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (time >= 20.4 && time <= 23.55) {
      const arrowP =
        smoothstep(20.4, 20.9, time) * (1 - smoothstep(23.1, 23.55, time));
      drawNutrientFlowArrows(ctx, HERO_X, heroY, arrowP, time);
    }

    if (time >= 35.1 && time <= 38.1) {
      const rotAlpha =
        smoothstep(35.1, 35.4, time) * (1 - smoothstep(37.7, 38.1, time));
      drawRotateGuide(ctx, HERO_X, heroY, heroRadius, time, rotAlpha);
    }

    drawKnockRipples(ctx, HERO_X, heroY - heroRadius + 4, 57.05, time, true);
    drawKnockRipples(ctx, HERO_X, heroY - heroRadius + 4, 57.36, time, true);
  }

  // Right Bed Fruits
  if (isFlashback5) {
    drawFiveTinyMelons(ctx, RIGHT_X, BED_TOP_Y, time);
  } else if (time >= 45.0) {
    if (!rightCracked) {
      const strain = smoothstep(51.8, 54.06, time);
      const swellR = lerp(52, 65, strain * strain);
      drawWatermelon(ctx, RIGHT_X, BED_TOP_Y - swellR + 4, swellR, {
        glossy: true,
        strain,
        sx: 1 + strain * 0.09 * Math.sin(time * 34),
        sy: 1 - strain * 0.07 * Math.sin(time * 34),
        time,
      });
    } else {
      drawCrackedWatermelon(ctx, RIGHT_X, BED_TOP_Y - 48, 55, rightBurstP, time);
    }
  }

  // 2H. REAL FOREGROUND ARTICULATED HANDS (`custom_arms`/`sit_custom` + `drawBentArm`)
  // Drawn ON TOP of fruits/valve so fingers physically touch & manipulate every prop!
  if (handAction) {
    renderCustomHandAction(ctx, handAction, ong, ba, heroY, heroRadius, time, valveTurnP);
  }

  // 2I. Festive falling golden Mai petals during Altar & Finale (58.9s - 67.3s)!
  if (time >= 58.9) {
    const petalAlpha = smoothstep(58.9, 59.6, time);
    drawFallingMaiPetals(ctx, 425, GROUND_Y, time, petalAlpha);
  }

  ctx.restore(); // End World Space

  // --- 3. ATMOSPHERE / MOOD TINT & PARALLAX CORNER FOLIAGE ---
  if (dawnMix > 0.05) {
    applyMoodTint(ctx, "warm", dawnMix * 0.14);
  }
  if (isFlashback5) {
    const fbAlpha =
      smoothstep(23.55, 24.0, time) * (1 - smoothstep(29.85, 30.22, time));
    applyMoodTint(ctx, "warm", fbAlpha * 0.22);
    drawFlashbackVignette(ctx, fbAlpha);
  }
  if (time >= 54.05 && time <= 55.65) {
    const shockA =
      smoothstep(54.05, 54.15, time) * (1 - smoothstep(54.8, 55.65, time));
    applyMoodTint(ctx, "danger", shockA * 0.20);
  }

  // Parallax foreground corner foliage (Tet Mai blossom sprig in top-left corner, safely clear of Top Title!)
  drawForegroundCornerFoliage(ctx, time, cam, {
    style: "mai",
    alpha: 0.90,
  });

  // --- 4. SCREEN-SPACE HUD / INFOGRAPHICS (Microscope & Brix Gauge ONLY — NO static ending pills!) ---
  if (time >= 11.95 && time <= 15.28) {
    const inP = clamp((time - 11.95) / 0.28, 0, 1);
    const outP = clamp((time - 15.08) / 0.18, 0, 1);
    drawProcessMagnifier(ctx, CANVAS_W / 2, 398, 124, {
      progress: inP,
      exitProgress: outP,
      titleTop: "THỤ PHẤN TỜ MỜ SÁNG",
      titleBottom: "ĐẬU TRÁI CÙNG NGÀY",
      dimBackdrop: true,
      drawContentFn: (c, r) => drawPollinationDetail(c, r, time),
    });
  }

  if (time >= 42.15 && time <= 45.58) {
    const inP = clamp((time - 42.15) / 0.26, 0, 1);
    const outP = clamp((time - 45.38) / 0.18, 0, 1);
    const sc = outP > 0 ? 1 - EASE_POP_OUT(outP) : EASE_POP_IN(inP);
    if (sc > 0.01) {
      const sweetVal = lerp(0.24, 0.94, smoothstep(42.3, 45.1, time));
      ctx.save();
      ctx.translate(565, 405);
      ctx.scale(sc, sc);
      drawDialGauge(ctx, 0, 0, {
        value: sweetVal,
        dangerZone: 0.99,
        label: "ĐỘ NGỌT",
        radius: 74,
        time,
      });
      ctx.restore();
    }
  }

  drawCalendar28Tet(ctx, time, 45.75, 48.75);

  // --- 5. TOP KINETIC TITLE / HOOK (NO BOTTOM SUBTITLES!) ---
  if (title) {
    drawKineticTitle(ctx, title, time, segment ? segment.end : time + 3);
  }
}

/**
 * Draws articulated foreground arms (`drawBentArm`) touching & operating props directly!
 */
function renderCustomHandAction(
  ctx,
  action,
  ong,
  ba,
  heroY,
  heroRadius,
  time,
  valveTurnP
) {
  const bSh = getBaShoulderPos(ba);
  const oSh = getOngShoulderPos(ong);
  const maxLen = 92; // scaled naturally for 1.18x characters!

  if (action.type === "ba_snip") {
    // Bà actively reaches forward & snaps garden shears in rhythm with falling buds!
    const snipWave = Math.sin((time - 4.55) * 16);
    const reachX = HERO_X + 46 + snipWave * 10;
    const reachY = BED_TOP_Y - 34 + Math.cos((time - 4.55) * 16) * 8;
    // Back stabilizing arm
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
    // Front reaching shears arm
    drawBentArm(
      ctx,
      bSh.frontX,
      bSh.frontY,
      (bSh.frontX + reachX) * 0.5,
      (bSh.frontY + reachY) * 0.5 + 12,
      reachX,
      reachY,
      bSh.sleeveColor,
      true,
      maxLen
    );
    drawGardenShears(ctx, reachX, reachY, ba.facing, Math.abs(snipWave));
  } else if (action.type === "ba_pollinate") {
    // Bà crouches & gently dabs a picked yellow MALE flower onto the FEMALE blossom!
    const dab = Math.sin(time * 5.2);
    const flowerX = HERO_X + 14 + dab * 10;
    const flowerY = BED_TOP_Y - 40 + Math.abs(dab) * 12;
    drawBentArm(
      ctx,
      bSh.backX,
      bSh.backY,
      bSh.backX - 10,
      bSh.backY + 22,
      bSh.backX - 24,
      bSh.backY + 34,
      bSh.sleeveColor,
      true,
      maxLen
    );
    drawBentArm(
      ctx,
      bSh.frontX,
      bSh.frontY,
      (bSh.frontX + flowerX) * 0.5 + 8,
      (bSh.frontY + flowerY) * 0.5 + 10,
      flowerX,
      flowerY,
      bSh.sleeveColor,
      true,
      maxLen
    );
    // Picked yellow male flower right in Bà's fingertips!
    drawMelonFlower(ctx, flowerX - 10, flowerY + 4, 12, false);
  } else if (action.type === "ba_straw") {
    // Bà tucks golden straw sheaf cleanly underneath the Hero Melon!
    const tuck = Math.sin(time * 6.5) * 8;
    const hx = HERO_X + 38 + tuck;
    const hy = BED_TOP_Y - 12;
    drawBentArm(
      ctx,
      bSh.backX,
      bSh.backY,
      bSh.backX - 12,
      bSh.backY + 22,
      hx + 10,
      hy - 6,
      bSh.sleeveColor,
      true,
      maxLen
    );
    drawBentArm(
      ctx,
      bSh.frontX,
      bSh.frontY,
      (bSh.frontX + hx) * 0.5,
      (bSh.frontY + hy) * 0.5 + 8,
      hx,
      hy,
      bSh.sleeveColor,
      true,
      maxLen
    );
    // Small bundle of golden straw in Bà's hand while tucking
    if (time < 33.4) {
      ctx.save();
      ctx.strokeStyle = "#F5D26E";
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      for (let k = -2; k <= 2; k++) {
        ctx.beginPath();
        ctx.moveTo(hx - 18, hy + k * 3);
        ctx.lineTo(hx + 8, hy + k * 2 - 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (action.type === "ba_rotate") {
    // Bà places BOTH palms directly onto the striped melon rind and rolls it gently!
    const push = Math.sin(time * 4.4);
    const h1x = HERO_X + heroRadius * 0.62;
    const h1y = heroY - 14 + push * 12;
    const h2x = HERO_X + heroRadius * 0.78;
    const h2y = heroY + 10 - push * 10;
    drawBentArm(
      ctx,
      bSh.backX,
      bSh.backY,
      (bSh.backX + h1x) * 0.5,
      (bSh.backY + h1y) * 0.5 + 8,
      h1x,
      h1y,
      bSh.sleeveColor,
      true,
      maxLen
    );
    drawBentArm(
      ctx,
      bSh.frontX,
      bSh.frontY,
      (bSh.frontX + h2x) * 0.5,
      (bSh.frontY + h2y) * 0.5 + 10,
      h2x,
      h2y,
      bSh.sleeveColor,
      true,
      maxLen
    );
  } else if (action.type === "ba_valve") {
    // Bà grips BOTH sides of the red valve wheel and visibly cranks it shut!
    const wheelY = GROUND_Y - 128;
    const ang = valveTurnP * Math.PI * 3.0;
    const h1x = VALVE_X + Math.cos(ang) * 18;
    const h1y = wheelY + Math.sin(ang) * 18;
    const h2x = VALVE_X + Math.cos(ang + Math.PI) * 18;
    const h2y = wheelY + Math.sin(ang + Math.PI) * 18;
    drawBentArm(
      ctx,
      bSh.backX,
      bSh.backY,
      (bSh.backX + h1x) * 0.5,
      (bSh.backY + h1y) * 0.5 + 10,
      h1x,
      h1y,
      bSh.sleeveColor,
      true,
      maxLen
    );
    drawBentArm(
      ctx,
      bSh.frontX,
      bSh.frontY,
      (bSh.frontX + h2x) * 0.5,
      (bSh.frontY + h2y) * 0.5 + 12,
      h2x,
      h2y,
      bSh.sleeveColor,
      true,
      maxLen
    );
  } else if (action.type === "ba_knock") {
    // Bà physically taps down twice (57.05s & 57.36s) right on top of the ripe Hero Melon!
    const topY = heroY - heroRadius + 2;
    let tapLift = 26;
    for (const kt of [57.05, 57.36]) {
      const dt = time - kt;
      if (dt >= -0.14 && dt <= 0.16) {
        // Quick downward tap strike hitting rind at dt = 0!
        tapLift = Math.abs(dt) * 175;
      }
    }
    const hx = HERO_X + 18;
    const hy = topY - clamp(tapLift, 0, 28);
    // Support hand resting on knee
    drawBentArm(
      ctx,
      bSh.backX,
      bSh.backY,
      bSh.backX - 10,
      bSh.backY + 24,
      bSh.backX - 20,
      bSh.backY + 36,
      bSh.sleeveColor,
      true,
      maxLen
    );
    // Knocking hand tapping right onto the top rind!
    drawBentArm(
      ctx,
      bSh.frontX,
      bSh.frontY,
      (bSh.frontX + hx) * 0.5 + 10,
      Math.min(bSh.frontY, hy) - 10,
      hx,
      hy,
      bSh.sleeveColor,
      true,
      maxLen
    );
  } else if (action.type === "tet_toast") {
    // Heartwarming Finale: Ông & Bà clink steaming Tet teacups, then wave warmly!
    const clinkP = smoothstep(61.5, 62.6, time);
    const wavePhase = time >= 64.8;
    const midX = (ong.x + ba.x) * 0.5;
    const cupY = GROUND_Y - 122 + Math.sin(time * 3.2) * 3;

    // Ông's back arm waves warmly at the end, front arm raises teacup to clink!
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

    // Bà's front arm raises teacup to clink, back arm waves warmly!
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

    // Warm golden clink sparkle when teacups meet!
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

/**
 * Character State Machine (Living Rig + Natural Walking + Real Hand Contact)
 */
function computeCharacters(time, isSpeaking) {
  let ong = {
    x: 698,
    y: GROUND_Y,
    pose: "idle",
    expression: "happy",
    facing: 1,
    isSpeaking: false,
    hat: false,
  };
  let ba = {
    x: 1020,
    y: GROUND_Y,
    pose: "idle",
    expression: "happy",
    facing: -1,
    isSpeaking: false,
  };
  let handAction = null;
  let canObj = null;
  let blandSlice = false;

  if (time < 3.78) {
    // 00: Hook — Ông points then cheers #1; Bà walks in briskly!
    ong.x = 698;
    ong.pose = time < 1.85 ? "point_right" : "cheer";
    ong.expression = time < 1.85 ? "happy" : "celebrate";
    const walkP = smoothstep(2.3, 3.72, time);
    ba.x = lerp(1110, 976, walkP);
    ba.pose = walkP > 0.02 && walkP < 0.96 ? "walk" : "idle";
  } else if (time < 6.83) {
    // 01: Hook Snip — Bà reaches forward actively snapping shears; Ông recoils in panic #1!
    const shockP = smoothstep(4.64, 5.05, time);
    ong.x = lerp(732, 712, shockP);
    ong.pose = time < 4.64 ? "idle" : "panic";
    ong.expression = time < 4.64 ? "happy" : "panic";
    ba.x = 972;
    ba.pose = "custom_arms";
    handAction = { type: "ba_snip" };
  } else if (time < 11.04) {
    // 02: Unified Cutaway — Ông ponders, Bà gestures forward toward the Hero Melon
    ong.x = 698;
    ong.pose = "think";
    ba.x = 1015;
    ba.pose = "point_right"; // forward arm flips to left when facing = -1!
    ba.isSpeaking = isSpeaking;
  } else if (time < 15.64) {
    // 03: Dawn Pollination — Bà crouches & dabs male flower onto female flower!
    ong.x = 735;
    ong.pose = "idle";
    ba.x = 958;
    ba.pose = "sit_custom";
    handAction = { type: "ba_pollinate" };
  } else if (time < 19.47) {
    // 04: Select mid-vine Hero Melon — Bà points directly at the chosen melon!
    ong.x = 732;
    ong.pose = "think";
    ba.x = 980;
    ba.pose = "point_right";
    ba.isSpeaking = isSpeaking;
  } else if (time < 23.57) {
    // 05: Nutrient focus — Bà claps delighted
    ong.x = 716;
    ong.pose = "idle";
    ba.x = 990;
    ba.pose = "clap";
  } else if (time < 27.09) {
    // 06: Flashback — Ông sneaks 5 melons on Right Bed
    ong.x = 1126;
    ong.facing = 1;
    ong.pose = "think";
    ba.x = 985;
    ba.facing = 1;
    ba.pose = "idle";
  } else if (time < 30.21) {
    // 07: Flashback Payoff — Tiny bland melon slice!
    ong.x = 1132;
    ong.facing = 1;
    ong.pose = "hold_tool";
    ong.expression = "sad";
    blandSlice = true;
    ba.x = 985;
    ba.facing = 1;
    ba.pose = "idle";
  } else if (time < 34.78) {
    // 08: Straw Nest — Bà sits & physically tucks golden straw under Hero Melon!
    ong.x = 720;
    ong.facing = 1;
    ong.pose = "idle";
    ba.x = 972;
    ba.facing = -1;
    ba.pose = "sit_custom";
    handAction = { type: "ba_straw" };
  } else if (time < 38.23) {
    // 09: Rotate Melon — Bà places BOTH hands on melon & physically turns it!
    ong.x = 720;
    ong.pose = "idle";
    ba.x = 974;
    ba.facing = -1;
    ba.pose = "sit_custom";
    handAction = { type: "ba_rotate" };
  } else if (time < 41.81) {
    // 10: Valve Shutoff — Bà walks up, grips red wheel with BOTH hands & cranks it shut!
    const baWalk = smoothstep(38.25, 39.35, time);
    ba.x = lerp(745, VALVE_X + 68, baWalk);
    ba.facing = -1;
    if (baWalk < 0.96) {
      ba.pose = "walk";
    } else {
      ba.pose = "custom_arms";
      handAction = { type: "ba_valve" };
    }
    ong.x = 762;
    ong.facing = -1;
    ong.pose = "think";
  } else if (time < 45.61) {
    // 11: Sugar concentrates -> Crisp ruby iris interior; Bà points directly at ruby melon!
    ong.x = 726;
    ong.facing = 1;
    ong.pose = "idle";
    ba.x = 995;
    ba.facing = -1;
    ba.pose = "point_right";
    ba.isSpeaking = isSpeaking;
  } else if (time < 51.50) {
    // 12: 28 Tết — Ông walks to Right Bed & secretly pours heavy watering can!
    const walkP = smoothstep(46.2, 49.0, time);
    ong.x = lerp(1055, 1152, walkP);
    ong.facing = 1;
    ong.pose = walkP > 0.02 && walkP < 0.96 ? "walk" : "hold_tool";
    const pourP = smoothstep(49.35, 50.15, time);
    canObj = { pour: pourP };
    ba.x = 930;
    ba.facing = -1;
    ba.pose = "idle";
  } else if (time < 56.05) {
    // 13: Water surge -> BỤP! Melon splits -> Ông RECOILS BACKWARD + STARTLED HOP!
    const recoilP = smoothstep(54.08, 54.48, time);
    const hop =
      time >= 54.08 && time <= 54.48
        ? Math.sin(((time - 54.08) / 0.40) * Math.PI) * 32
        : 0;
    ong.x = lerp(1152, 1106, recoilP);
    ong.y = GROUND_Y - hop;
    ong.facing = 1;
    if (time < 54.08) {
      ong.pose = "hold_tool";
      ong.expression = "strain";
      canObj = { pour: 0.05 };
    } else {
      ong.pose = "panic";
      ong.expression = "panic";
      ong.bodyTilt = -0.14 * (1 - smoothstep(54.5, 55.4, time));
    }
    ba.x = 930;
    ba.facing = 1;
    ba.pose = "idle";
  } else if (time < 58.95) {
    // 14a: Bà physically taps BỘP BỘP onto elastic melon rind, then snips T-stem!
    ong.x = 720;
    ong.facing = 1;
    ong.pose = "idle";
    ba.x = 968;
    ba.facing = -1;
    if (time < 58.35) {
      ba.pose = "sit_custom";
      handAction = { type: "ba_knock" };
    } else {
      ba.pose = "custom_arms";
      handAction = { type: "ba_snip" };
    }
  } else if (time < 61.02) {
    // 14b: Harvested Tet pair gleams on red altar table!
    ong.x = 342;
    ong.facing = 1;
    ong.pose = "point_right";
    ong.expression = "celebrate";
    ba.x = 528;
    ba.facing = -1;
    ba.pose = "clap";
    ba.expression = "happy";
  } else {
    // 15 & 16: Heartwarming Tet Finale — Flanking the gleaming Tet Altar pair, Ông Bà clink teacups & wave!
    const gatherP = smoothstep(61.02, 61.65, time);
    ong.x = lerp(340, 354, gatherP);
    ong.facing = 1;
    ong.pose = "custom_arms";
    ong.expression = time >= 64.8 ? "celebrate" : "happy";

    ba.x = lerp(526, 496, gatherP);
    ba.facing = -1;
    ba.pose = "custom_arms";
    ba.expression = time >= 64.8 ? "celebrate" : "happy";
    handAction = { type: "tet_toast" };
  }

  return { ong, ba, handAction, canObj, blandSlice };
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
