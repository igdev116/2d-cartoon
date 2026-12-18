import {
  GROUND_Y,
  getTheme,
  applyMoodTint,
} from "../../../src/theme/palette.js";
import {
  clamp,
  lerp,
  smoothstep,
  easeOutBack,
} from "../../../src/engine/math.js";
import { applyCamera } from "../../../src/engine/camera_core.js";
import { drawKineticTitle, drawSubtitle } from "../../../src/engine/typography.js";
import {
  drawSkyAndCelestial,
  drawHills,
} from "../../../src/assets/world.js";
import {
  drawGrandfather,
  drawGrandmother,
} from "../../../src/assets/characters.js";
import {
  drawMoneyStack,
  drawBanknotes,
} from "../../../src/assets/overlays.js";
import { evaluateCameraTrack } from "./camera.js";
import {
  POND,
  ISLAND,
  drawJumpingHookPrawns,
  drawLumberjackWorker,
  drawVisitorCharacter,
  drawHeldCashFan,
  drawShovelAndMudClods,
  drawHoistedLoTrap,
  drawMangroveGrove,
  drawMonkeyBridge,
  drawCaMauCottage,
  drawCaMauWorldCutaway,
  drawNightStarsAndMoon,
  drawSunRaysCaMau,
  drawCoastalStormOverlay,
  drawThermometerHUD,
  drawYieldBarChartHUD,
  drawErosionYearHUD,
  draw12TonsOdometerHUD,
  drawLiveFoodChainMagnifierHUD,
  drawCircularOxygenGaugeHUD,
  drawExportSkyFinale,
} from "./props_custom.js";

function computeCharacterStates(time, sceneKey, isSpeaking) {
  let ong = {
    x: 1915,
    y: GROUND_Y,
    pose: "idle",
    expression: "happy",
    facing: -1,
    isSpeaking,
    hat: false,
    noShadow: false,
    visible: true,
  };
  let ba = {
    x: 2005,
    y: GROUND_Y,
    pose: "idle",
    expression: "happy",
    facing: -1,
    isSpeaking: false,
    visible: true,
  };

  if (sceneKey === "hook_paradox") {
    ong.x = 1915;
    ong.pose = time > 1.85 ? "point_right" : "idle";
    ong.facing = -1; // Points proudly toward the lush mangrove pond!
    ba.x = 2005;
    ba.pose = time > 2.2 ? "clap" : "idle";
    ba.facing = -1;
  } else if (sceneKey === "past_chop") {
    ong.x = 872;
    ong.pose = time > 4.0 && time < 5.05 ? "panic" : "idle";
    ong.expression = time > 4.0 ? "sad" : "happy";
    ong.facing = -1;
    ba.visible = false;
  } else if (sceneKey === "past_hot") {
    if (time < 8.52) {
      // JOYFUL CELEBRATION ("Mấy vụ đầu trúng!") — Ông hoists cash stack overhead!
      ong.x = 1915;
      ong.pose = "hoist";
      ong.expression = "celebrate";
      ong.facing = 1;
      ba.x = 2012;
      ba.pose = "clap";
      ba.expression = "happy";
      ba.facing = -1;
    } else {
      // Scorching sun heat & declining harvests
      ong.x = 1915;
      ong.pose = "sad";
      ong.expression = "sad";
      ong.facing = -1;
      ba.x = 2005;
      ba.pose = "sad";
      ba.expression = "sad";
      ba.facing = -1;
    }
  } else if (sceneKey === "past_erosion") {
    ong.x = 858;
    ong.pose = "panic";
    ong.expression = "panic";
    ong.facing = -1;
    ba.visible = false;
  } else if (sceneKey === "restore_plant") {
    if (time < 18.42) {
      // Ông wading on a grounded shallow mud ledge shoveling mud clods up onto the rising central island!
      ong.x = ISLAND.x + 102;
      ong.y = GROUND_Y + 14;
      ong.pose = "shovel";
      ong.expression = "strain";
      ong.facing = -1;
      ong.noShadow = true;
    } else {
      // Ông climbs onto the freshly built mound planting green mangrove propagules!
      ong.x = ISLAND.x + 54;
      ong.y = GROUND_Y - 14;
      ong.pose = time < 19.25 ? "set_net" : "cheer";
      ong.expression = "happy";
      ong.facing = -1;
    }
    ba.x = 1935;
    ba.pose = "clap";
    ba.facing = -1;
  } else if (
    sceneKey === "mech_roots" ||
    sceneKey === "mech_shade" ||
    sceneKey === "mech_12tons" ||
    sceneKey === "mech_bakhia" ||
    sceneKey === "mech_foodchain"
  ) {
    ong.x = 592;
    ong.pose = sceneKey === "mech_roots" && time > 22.4 ? "cheer" : "idle";
    ong.expression = "happy";
    ong.facing = 1;
    ba.x = 1935;
    ba.pose = "idle";
    ba.facing = -1;
  } else if (sceneKey === "mech_high_tide") {
    ong.x = 612;
    ong.y = GROUND_Y;
    ong.pose = time < 40.9 ? "crank" : "cheer";
    ong.expression = time >= 40.9 ? "celebrate" : "happy";
    ong.facing = 1;
    ba.visible = false;
  } else if (sceneKey === "mech_low_tide") {
    ong.x = 612;
    ong.y = GROUND_Y;
    if (time < 45.98) {
      ong.pose = "set_net";
      ong.expression = "happy";
    } else {
      // Triumphant hoist: Ông lifts the bulging prawn-filled conical Lờ HIGH OVER HIS HEAD!
      ong.pose = "hoist";
      ong.expression = "celebrate";
    }
    ong.facing = -1;
    ba.visible = false;
  } else if (sceneKey === "mech_cockles") {
    ba.x = 1912;
    ba.y = GROUND_Y;
    ba.pose = "cheer";
    ba.expression = "happy";
    ba.facing = -1;

    ong.x = 1995;
    ong.y = GROUND_Y;
    ong.pose = "idle";
    ong.expression = "happy";
    ong.facing = -1;
  } else if (sceneKey === "balance_hypoxia") {
    ong.x = 1915;
    ong.pose = "panic";
    ong.expression = "panic";
    ong.facing = -1;
    ba.x = 1998;
    ba.pose = "sad";
    ba.expression = "sad";
    ba.facing = -1;
  } else if (sceneKey === "balance_ratio") {
    ong.x = 1915;
    ong.pose = "cheer";
    ong.expression = "happy";
    ong.facing = -1;
    ba.x = 1998;
    ba.pose = "clap";
    ba.expression = "happy";
    ba.facing = -1;
  } else if (sceneKey === "value_export") {
    ong.x = 1915;
    ong.y = GROUND_Y;
    ong.pose = "cheer";
    ong.expression = "celebrate";
    ong.facing = 1;

    ba.x = 2005;
    ba.y = GROUND_Y;
    ba.pose = "clap";
    ba.expression = "happy";
    ba.facing = -1;
  } else if (sceneKey === "value_storm") {
    ong.x = 855;
    ong.y = GROUND_Y;
    ong.pose = "point_right";
    ong.facing = -1;
    ong.expression = "happy";
    ba.visible = false;
  } else if (sceneKey === "ending_night") {
    // Ông SITTING comfortably on the wooden monkey bridge at night with legs dangling over water!
    ong.x = 1658;
    ong.y = GROUND_Y - 2;
    ong.pose = "sit_bridge";
    ong.expression = "happy";
    ong.facing = -1;
    ong.noShadow = true;

    ba.x = 1915;
    ba.y = GROUND_Y;
    ba.pose = "idle";
    ba.expression = "happy";
    ba.facing = -1;
  } else if (sceneKey === "ending_proverb") {
    // Bright daylight finale! Ông turns to answer Visitor then points proudly toward the sunlit forest!
    ong.x = 1915;
    ong.y = GROUND_Y;
    ong.facing = time >= 74.1 ? -1 : 1;
    ong.pose = time >= 74.1 ? "point_right" : "idle";
    ong.expression = time >= 74.1 ? "celebrate" : "happy";

    ba.x = 1988;
    ba.y = GROUND_Y;
    ba.pose = time >= 74.1 ? "clap" : "idle";
    ba.expression = "happy";
    ba.facing = time >= 74.1 ? -1 : 1;
  }

  return { ong, ba };
}

export function renderScene(ctx, state) {
  const { time, segment, subtitle, isSpeaking, title } = state;
  const sceneKey = segment ? segment.sceneKey : "hook_paradox";

  // Synchronized Atmosphere, Weather & BRIGHT DAYLIGHT Finale Restoration!
  const stormMix =
    smoothstep(63.22, 63.65, time) * (1 - smoothstep(66.05, 66.55, time));
  // Night lasts ONLY for ending_night (66.35..69.68s) — bright daylight snaps cleanly back by 70.12s!
  const nightMix =
    smoothstep(66.35, 67.25, time) * (1 - smoothstep(69.58, 70.12, time)) * 0.88;
  const sunHeatMix =
    smoothstep(8.5, 9.2, time) * (1 - smoothstep(13.02, 13.4, time));
  const shadeSunMix =
    smoothstep(24.55, 25.0, time) * (1 - smoothstep(27.35, 27.7, time));
  const morningFinaleSun = smoothstep(69.85, 70.5, time) * 0.52;

  const theme = getTheme(nightMix);
  const cam = evaluateCameraTrack(time);

  // Tactile camera impact shakes (axe chop, 3 erosion collapses, SINH THÁI stamp slam, coastal storm)
  if (time >= 3.9 && time <= 4.75) {
    cam.shake = Math.max(cam.shake || 0, 2.2);
  }
  if (
    (time >= 13.6 && time <= 13.95) ||
    (time >= 14.7 && time <= 15.05) ||
    (time >= 15.8 && time <= 16.15)
  ) {
    cam.shake = Math.max(cam.shake || 0, 5.2);
  }
  if (time >= 60.95 && time <= 61.22) {
    cam.shake = Math.max(cam.shake || 0, 7.5);
  }
  if (stormMix > 0.2) {
    cam.shake = Math.max(cam.shake || 0, 3.0 * stormMix);
  }

  // Mangrove & Island Lifecycle (strict physical process — ZERO instant pop!)
  const chopProgress =
    time >= 3.65 && time < 17.5 ? clamp((time - 3.65) / 1.15, 0, 1) : 0;
  const coastalGrowth =
    time < 4.75
      ? 1.0
      : time < 19.65
        ? 0.0
        : clamp((time - 19.7) / 1.45, 0, 1);
  const islandHeight =
    time < 3.5
      ? 1.0
      : time < 17.2
        ? lerp(1.0, 0.0, smoothstep(3.5, 4.7, time))
        : smoothstep(17.22, 18.45, time);
  const propagulesPlanted =
    time >= 18.42 && time < 20.65 ? clamp((time - 18.42) / 0.85, 0, 1) : 0;
  const islandGrowth =
    time < 3.8
      ? 1.0
      : time < 19.65
        ? 0.0
        : clamp((time - 19.7) / 1.5, 0, 1);

  // 3-Stage Shore Erosion Process (`NĂM 1` -> `NĂM 2` -> `NĂM 3`) + Root Restoration & Silt Accretion!
  let erosionStage = 0;
  let erosionChunkT = 1.0;
  let yearPopT = 0;
  let erosionPx = 0;

  if (time >= 13.6 && time < 24.0) {
    if (time < 14.7) {
      erosionStage = 1;
      erosionChunkT = clamp((time - 13.6) / 0.85, 0, 1);
      yearPopT = clamp((time - 13.6) / 0.3, 0, 1);
      erosionPx = lerp(0, 34, smoothstep(13.6, 14.05, time));
    } else if (time < 15.8) {
      erosionStage = 2;
      erosionChunkT = clamp((time - 14.7) / 0.85, 0, 1);
      yearPopT = clamp((time - 14.7) / 0.3, 0, 1);
      erosionPx = lerp(34, 68, smoothstep(14.7, 15.15, time));
    } else if (time < 17.22) {
      erosionStage = 3;
      erosionChunkT = clamp((time - 15.8) / 0.85, 0, 1);
      yearPopT = clamp((time - 15.8) / 0.3, 0, 1);
      erosionPx = lerp(68, 102, smoothstep(15.8, 16.25, time));
    } else {
      erosionStage = 0;
      erosionPx = 102 * (1 - smoothstep(21.1, 23.6, time));
    }
  }

  const siltAccretion =
    smoothstep(20.6, 22.0, time) * (1 - smoothstep(24.0, 24.5, time));

  // Pond water, heat, shade shelter, hypoxia & on-scene split ratio states
  const pondHeat =
    smoothstep(8.7, 10.4, time) * (1 - smoothstep(24.8, 26.2, time));
  const pondHypoxia =
    smoothstep(51.4, 53.5, time) * (1 - smoothstep(55.5, 56.6, time));
  const overgrown =
    smoothstep(51.1, 52.2, time) * (1 - smoothstep(55.5, 56.6, time));
  const shrimpInShade =
    smoothstep(24.8, 26.0, time) * (1 - smoothstep(27.55, 28.0, time));
  const ratioSplitP =
    time >= 55.6 && time <= 58.72
      ? clamp((time - 55.6) / 0.78, 0, 1) * (1 - smoothstep(58.42, 58.72, time))
      : 0;

  // Horizontal culvert tide gates (strict gateOpen >= 0.22 open invariant!)
  let gateOpen = 0;
  let flowDir = 0;
  let seaWaterY = 758;
  let pondWaterY = 752;
  let showLoTrap = false;

  if (sceneKey === "past_chop" && time >= 5.8) {
    gateOpen = clamp((time - 5.8) / 0.4, 0, 1);
    flowDir = 1;
    seaWaterY = 746;
  } else if (sceneKey === "mech_high_tide") {
    gateOpen = clamp((time - 40.45) / 0.42, 0, 1);
    flowDir = 1;
    seaWaterY = 742;
    pondWaterY = 752;
  } else if (sceneKey === "mech_low_tide") {
    gateOpen = clamp((time - 44.55) / 0.42, 0, 1);
    flowDir = time < 45.98 ? -1 : 0;
    seaWaterY = 790;
    pondWaterY = 752;
    // Trap stays in sea mouth until Ông hoists it out overhead at 45.98s (zero duplication!)
    showLoTrap = time >= 44.45 && time < 45.98;
  }

  // Shrimp, Cockles & Detritus progression
  const shrimpCount =
    time < 8.5
      ? 7
      : time < 17.5
        ? Math.max(2, Math.round(lerp(7, 2, smoothstep(9.2, 12.6, time))))
        : time < 25.0
          ? 5
          : 8;
  const cockleCount = time >= 49.55 ? 10 : 0;
  const cockleDropT = clamp((time - 49.55) / 1.25, 0, 1);
  const detritusLevel =
    time < 4.5
      ? 0.65
      : time < 31.2
        ? 0.0
        : smoothstep(31.2, 35.5, time);

  // Sunlit root glow during RỄ GIỮ ĐẤT beat (70.55..71.55s)
  const coastalRootGlow =
    smoothstep(70.45, 70.75, time) * (1 - smoothstep(71.55, 71.95, time));
  const finaleLeafFall =
    smoothstep(69.74, 70.0, time) * (1 - smoothstep(70.65, 71.05, time)) * 0.95;

  const { ong, ba } = computeCharacterStates(time, sceneKey, isSpeaking);

  // ==========================================================================
  // SCREEN-SPACE SKY, SUN & NIGHT STARS/CRESCENT MOON
  // ==========================================================================
  drawSkyAndCelestial(ctx, theme, time, cam, {
    sunAlpha: clamp(1 - Math.max(stormMix * 1.15, nightMix * 1.4), 0, 1),
  });
  drawNightStarsAndMoon(ctx, time, nightMix);

  // ==========================================================================
  // WORLD SPACE (Unified 2D Cà Mau Mangrove Shrimp Cutaway)
  // ==========================================================================
  applyCamera(ctx, cam, time);

  // Layer 1: Parallax Distant Hills & Right-Bank Red-Tiled Southern Cottage
  drawHills(ctx, theme, cam);
  drawCaMauCottage(ctx, 2210, GROUND_Y, nightMix);

  // Layer 2: Cà Mau Cutaway Terrain (Sea, Crashing Waves, Eroding Chunks, Culvert + Timber Posts, Shade Shaft, Prawns, Burrows, Ratio Split!)
  drawCaMauWorldCutaway(ctx, theme, time, {
    erosionPx,
    erosionStage,
    erosionChunkT,
    siltAccretion,
    seaWaterY,
    pondWaterY,
    pondHeat,
    pondHypoxia,
    gateOpen,
    flowDir,
    showLoTrap,
    islandHeight,
    islandRootsUnderwater: islandGrowth,
    shadeShaft: time < 3.8 || time >= 24.6 ? 1.0 : 0.0,
    shrimpInShade,
    detritusLevel,
    excessLeavesBed: pondHypoxia,
    shrimpCount,
    shrimpGasping: sceneKey === "balance_hypoxia" && time > 52.8,
    cockleCount,
    cockleDropT,
    stormWave: stormMix,
    ratioSplitP,
  });

  // Dynamic Hook Jumping Prawns leaping out of open coastal sea water (00:00..00:02.2)!
  drawJumpingHookPrawns(ctx, time, time < 2.2);

  // Layer 3: Coastal Mangrove Shield (Left Dike x = 735) & Central Island Mangrove Grove (x = 1350)!
  drawMangroveGrove(ctx, 735, GROUND_Y, time, {
    count: 3,
    spacing: 62,
    growth: coastalGrowth,
    chopProgress,
    stormBend: stormMix,
    rootGlow: coastalRootGlow,
    seed: 11,
  });

  drawMangroveGrove(ctx, ISLAND.x, GROUND_Y - 8, time, {
    count: 3,
    spacing: 56,
    growth: islandGrowth,
    propagulesPlanted,
    overgrown,
    stormBend: stormMix * 0.45,
    fallingLeaves: Math.max(
      time >= 27.6 && time <= 35.0
        ? smoothstep(27.6, 28.2, time) * (1 - smoothstep(34.5, 35.0, time))
        : 0,
      finaleLeafFall
    ),
    excessFall: pondHypoxia,
    showBaKhia: time >= 31.8 || time < 3.8,
    baKhiaEating: sceneKey === "mech_bakhia",
    baKhiaClicking: sceneKey === "ending_night",
    seed: 22,
  });

  // Layer 4: Wooden Southern Monkey Bridge (`cầu khỉ`) spanning Right Bank -> Central Island!
  if (time >= 20.5 || time < 3.8) {
    drawMonkeyBridge(ctx, GROUND_Y, POND.bedY);
  }

  // Layer 5: Action Props & Secondary Characters (Lumberjack chopping, TRÚNG! cash stacks, Visitor asking BÍ QUYẾT?)
  if (sceneKey === "past_chop" && time >= 3.15 && time <= 5.05) {
    drawLumberjackWorker(ctx, 815, GROUND_Y, time);
  }

  if (sceneKey === "past_hot" && time >= 7.38 && time < 8.52) {
    const flyT = clamp((time - 7.45) / 0.95, 0, 1);
    drawMoneyStack(ctx, 1835, GROUND_Y, 0.95, flyT);
  }

  if (sceneKey === "ending_proverb" && time >= 72.35) {
    drawVisitorCharacter(ctx, 2068, GROUND_Y, time, time >= 72.45 && time < 74.35);
  }

  // Layer 6: Brand Characters (Ông & Bà)
  if (ba.visible) {
    drawGrandmother(ctx, ba.x, ba.y, time, ba);
  }
  if (ong.visible) {
    drawGrandfather(ctx, ong.x, ong.y, time, ong);
  }

  // Layer 7: Foreground Held/Swung Props attached cleanly to Ông's hands!
  if (sceneKey === "past_hot" && time >= 7.38 && time < 8.52) {
    // Crisp fanned cash bundle held high in Ông's raised hoist hands!
    const bounce = Math.sin(time * 8) * 3;
    drawHeldCashFan(ctx, ong.x, ong.y - 160 + bounce, time);
  }

  if (sceneKey === "restore_plant" && time >= 17.18 && time < 18.42) {
    // Shovel + parabolic mud clods flying right from Ông's shovel onto the rising island!
    drawShovelAndMudClods(ctx, ong.x, ong.y, ISLAND.x - 10, GROUND_Y + 4, time, true);
  }

  if (sceneKey === "mech_low_tide" && time >= 45.98) {
    // Bulging dripping conical Lờ overflowing with tiger prawns hoisted HIGH OVER Ông's head!
    const bounce = Math.sin(time * 8) * 3;
    drawHoistedLoTrap(ctx, ong.x, ong.y - 170 + bounce, time, 1.08);
  }

  ctx.restore();

  // ==========================================================================
  // SCREEN-SPACE ATMOSPHERE, WEATHER, MOOD TINTS, ANIMATED HUDS & TYPOGRAPHY
  // ==========================================================================

  // Celebratory banknotes showering across frame during TRÚNG! (`7.38..8.50s`)
  if (sceneKey === "past_hot" && time >= 7.38 && time < 8.52) {
    drawBanknotes(ctx, time, clamp((time - 7.38) / 1.15, 0, 1));
  }

  // Blazing scorching sun rays, soothing shade sun, & warm morning daylight finale rays
  if (sunHeatMix > 0.02) {
    drawSunRaysCaMau(ctx, time, sunHeatMix, true);
    applyMoodTint(ctx, "warm", 0.5 * sunHeatMix);
  } else if (shadeSunMix > 0.02) {
    drawSunRaysCaMau(ctx, time, shadeSunMix * 0.85, false);
    applyMoodTint(ctx, "warm", 0.16 * shadeSunMix);
  } else if (morningFinaleSun > 0.02) {
    drawSunRaysCaMau(ctx, time, morningFinaleSun, false);
    applyMoodTint(ctx, "warm", 0.12 * morningFinaleSun);
  }

  // Coastal storm rain + dark clouds + cool mood grading
  if (stormMix > 0.01) {
    drawCoastalStormOverlay(ctx, time, stormMix);
    applyMoodTint(ctx, "cool", 0.42 * stormMix);
  }

  // HUD A: Blazing Mercury Thermometer (8.55..13.08s) + 3-Bar Declining Yield Chart (10.60..13.08s)!
  if (time >= 8.55 && time <= 13.08) {
    const tIn = easeOutBack(clamp((time - 8.55) / 0.3, 0, 1), 1.35);
    const tOut = smoothstep(12.78, 13.08, time);
    const tScale = tIn * lerp(1.0, 0.86, tOut);
    const tAlpha = clamp((time - 8.55) / 0.2, 0, 1) * (1 - tOut);
    const hotVal = smoothstep(8.6, 10.2, time);

    if (time >= 10.6) {
      const cIn = easeOutBack(clamp((time - 10.6) / 0.32, 0, 1), 1.35);
      const cScale = cIn * lerp(1.0, 0.86, tOut);
      const cAlpha = clamp((time - 10.6) / 0.22, 0, 1) * (1 - tOut);
      const chartP = clamp((time - 10.65) / 1.6, 0, 1);
      applyMoodTint(ctx, "hud_dim", 0.36 * cAlpha);
      drawYieldBarChartHUD(ctx, time, chartP, cScale, cAlpha);
    }
    drawThermometerHUD(ctx, time, hotVal, tScale, tAlpha);
  }

  // HUD B: Erosion Year Badge (`NĂM 1` -> `NĂM 2` -> `NĂM 3`) during past_erosion!
  if (erosionStage > 0) {
    drawErosionYearHUD(ctx, erosionStage, yearPopT);
  }

  // HUD C: Cooling Blue Thermometer (`39°C` -> `27°C`) during mech_shade (`24.6..27.62s`)!
  if (time >= 24.6 && time <= 27.62) {
    const tIn = easeOutBack(clamp((time - 24.6) / 0.3, 0, 1), 1.35);
    const tOut = smoothstep(27.32, 27.62, time);
    const tScale = tIn * lerp(1.0, 0.86, tOut);
    const tAlpha = clamp((time - 24.6) / 0.2, 0, 1) * (1 - tOut);
    const coolVal = lerp(1.0, 0.0, smoothstep(24.75, 26.25, time));
    drawThermometerHUD(ctx, time, coolVal, tScale, tAlpha);
  }

  // HUD D: Giant Animated Odometer Counter (`0 TẤN` -> `12 TẤN LÁ!`, `27.7..31.08s` — Unified Group Exit!)
  if (time >= 27.7 && time <= 31.08) {
    const inP = easeOutBack(clamp((time - 27.7) / 0.34, 0, 1), 1.4);
    const outT = smoothstep(30.76, 31.08, time);
    const gScale = inP * lerp(1.0, 0.86, outT);
    const gAlpha = clamp((time - 27.7) / 0.22, 0, 1) * (1 - outT);
    const odomP = clamp((time - 27.9) / 2.2, 0, 1);
    applyMoodTint(ctx, "hud_dim", 0.34 * gAlpha);
    draw12TonsOdometerHUD(ctx, time, odomP, gScale, gAlpha);
  }

  // HUD E: Live 3-Phase Animated Eating Magnifier (`34.9..39.38s` — ZERO Static Arrows, Unified Group Exit!)
  if (time >= 34.9 && time <= 39.38) {
    const inP = easeOutBack(clamp((time - 34.9) / 0.34, 0, 1), 1.4);
    const outT = smoothstep(39.04, 39.38, time);
    const gScale = inP * lerp(1.0, 0.86, outT);
    const gAlpha = clamp((time - 34.9) / 0.22, 0, 1) * (1 - outT);
    const modeT = clamp((time - 35.0) / 4.0, 0, 1);

    applyMoodTint(ctx, "hud_dim", 0.72 * gAlpha);
    drawLiveFoodChainMagnifierHUD(ctx, time, modeT, gScale, gAlpha);
  }

  // HUD F: Circular Analog Dial Needle `Ô XY` Gauge (`51.15..55.34s` — needle swings hard into crimson red!)
  if (time >= 51.15 && time <= 55.34) {
    const inP = easeOutBack(clamp((time - 51.15) / 0.32, 0, 1), 1.35);
    const outT = smoothstep(55.02, 55.34, time);
    const gScale = inP * lerp(1.0, 0.86, outT);
    const gAlpha = clamp((time - 51.15) / 0.22, 0, 1) * (1 - outT);
    const o2Level = lerp(0.88, 0.1, smoothstep(51.4, 53.9, time));

    if (o2Level < 0.42) {
      applyMoodTint(ctx, "danger", 0.26 * gAlpha);
    }
    applyMoodTint(ctx, "hud_dim", 0.36 * gAlpha);
    drawCircularOxygenGaugeHUD(ctx, time, o2Level, gScale, gAlpha);
  }

  // HUD G: Sky-Clean Export Finale (`X CÁM / X THUỐC` -> spinning `SINH THÁI ✓` stamp -> Cargo Plane, `58.75..63.25s`)!
  if (time >= 58.75 && time <= 63.25) {
    drawExportSkyFinale(ctx, time, time - 58.75);
  }

  // Top Bold Sky-Centered Kinetic Title & Bottom Clean Subtitle
  if (title && segment) {
    drawKineticTitle(ctx, title, time, segment.end);
  }
  if (subtitle) {
    drawSubtitle(ctx, subtitle);
  }
}
