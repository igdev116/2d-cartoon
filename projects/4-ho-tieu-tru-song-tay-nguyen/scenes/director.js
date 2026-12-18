import {
  GROUND_Y,
  getTheme,
  applyMoodTint,
} from "../../../src/theme/palette.js";
import {
  clamp,
  lerp,
  smoothstep,
  easeOutCubic,
  easeOutQuart,
  easeInOutCubic,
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
import { evaluateCameraTrack } from "./camera.js";
import {
  PILLARS,
  drawHighlandHorizon,
  drawBasaltCutaway,
  drawConcretePillar,
  drawLivingPepperPillar,
  drawFallingPrunedBranches,
  drawWoodenLadder,
  drawVerandaCottage,
  drawPepperExportProps,
  drawSunRaysOverlay,
  drawHighlandWeatherOverlay,
  drawMicrobeMagnifierHUD,
  drawLightBalanceGaugeHUD,
  drawProverbPillsHUD,
} from "./props_custom.js";

function computeCharacterStates(time, sceneKey, isSpeaking) {
  let ong = {
    x: 960,
    y: GROUND_Y,
    pose: "point_right",
    expression: "happy",
    facing: 1,
    isSpeaking,
    hat: false,
    noShadow: false,
    visible: true,
  };
  let ba = {
    x: 875,
    y: GROUND_Y,
    pose: "idle",
    expression: "happy",
    facing: 1,
    isSpeaking: false,
    visible: true,
  };

  if (sceneKey === "hook_paradox") {
    ong.x = 1015;
    ong.pose = time > 2.6 ? "point_right" : "idle";
    ong.facing = 1;
    ba.x = 930;
    ba.pose = time > 3.1 ? "clap" : "idle";
    ba.facing = 1;
  } else if (
    sceneKey === "past_concrete" ||
    sceneKey === "past_collapse" ||
    sceneKey === "past_disease"
  ) {
    // Watching the past concrete collapse with worried/sad expressions from left side
    ong.x = 955;
    ong.pose = sceneKey === "past_disease" ? "sad" : "idle";
    ong.expression = sceneKey === "past_concrete" ? "happy" : "sad";
    ong.facing = 1;

    ba.x = 870;
    ba.pose = sceneKey === "past_disease" ? "sad" : "idle";
    ba.expression = sceneKey === "past_concrete" ? "happy" : "sad";
    ba.facing = 1;
  } else if (sceneKey === "restore_plant") {
    // 15.36..19.22s: Ông walks energetically across the row planting living muồng đen saplings!
    const walkP = clamp((time - 15.4) / 3.2, 0, 1);
    ong.x = lerp(940, 1265, easeOutCubic(walkP));
    ong.pose = walkP < 0.92 ? "walk" : "cheer";
    ong.expression = walkP >= 0.92 ? "celebrate" : "happy";
    ong.facing = 1;

    ba.x = 985;
    ba.pose = time > 17.5 ? "clap" : "idle";
    ba.facing = 1;
  } else if (
    sceneKey === "mech_taproot" ||
    sceneKey === "mech_shade" ||
    sceneKey === "mech_mulch" ||
    sceneKey === "mech_microbe"
  ) {
    // Stepped neatly beside Pillar #4 so Pillar #3 deep cutaway stays 100% crisp & unobstructed!
    ong.x = 1280;
    ong.pose = "idle";
    ong.facing = -1;
    ba.x = 1355;
    ba.pose = "idle";
    ba.facing = -1;
  } else if (sceneKey === "mech_grass") {
    // 34.28..37.66s: Bà walks gracefully along base tending the lush emerald grass carpet!
    const walkP = clamp((time - 34.5) / 2.2, 0, 1);
    ba.x = lerp(1355, 1265, easeOutCubic(walkP));
    ba.pose = walkP < 0.85 ? "point_left" : "cheer";
    ba.facing = 1;
    ba.expression = "happy";

    ong.x = 1385;
    ong.pose = "idle";
    ong.facing = -1;
  } else if (sceneKey === "balance_risk") {
    ong.x = 1005;
    ong.pose = "panic";
    ong.expression = "panic";
    ong.facing = 1;

    ba.x = 1270;
    ba.pose = "idle";
    ba.expression = "sad";
    ba.facing = -1;
  } else if (sceneKey === "balance_wrong_cut") {
    // Looking dismayed beside the bald-cut Pillar #5 demo (`x = 1740`)
    ong.x = 1615;
    ong.pose = "sad";
    ong.expression = "sad";
    ong.facing = 1;

    ba.x = 1540;
    ba.pose = "panic";
    ba.expression = "panic";
    ba.facing = 1;
  } else if (sceneKey === "balance_prune") {
    // 44.62..48.11s: Ông smoothly climbs wooden ladder rung-by-rung against Pillar #3 (`x = 1140`) and prunes cleanly!
    const climbP = clamp((time - 44.7) / 0.85, 0, 1);
    const steps = 4;
    const sc = climbP * steps;
    const u = climbP >= 1 ? 1 : (Math.floor(sc) + smoothstep(0.12, 0.88, sc - Math.floor(sc))) / steps;

    ong.x = lerp(1035, 1074, u);
    ong.y = lerp(GROUND_Y, 558, u);
    ong.pose = climbP < 0.95 ? "climb" : time < 46.6 ? "point_right" : "cheer";
    ong.expression = time >= 46.6 ? "celebrate" : "happy";
    ong.facing = 1;
    ong.noShadow = u > 0.05;

    ba.x = 1245;
    ba.y = GROUND_Y;
    ba.pose = time >= 46.8 ? "clap" : "idle";
    ba.facing = -1;
  } else if (sceneKey === "balance_return") {
    // Ông climbs smoothly back down to watch pruned branches mulch the roots!
    const downP = clamp((time - 48.31) / 0.72, 0, 1);
    ong.x = lerp(1074, 1020, easeOutCubic(downP));
    ong.y = lerp(558, GROUND_Y, easeOutCubic(downP));
    ong.pose = downP < 0.9 ? "climb" : "point_right";
    ong.noShadow = downP < 0.85;
    ong.facing = 1;

    ba.x = 1245;
    ba.y = GROUND_Y;
    ba.pose = "idle";
    ba.facing = -1;
  } else if (sceneKey === "value_export") {
    // Beside overflowing ruby pepper baskets & crossed-out pesticide bottle near Pillar #4 (`x = 1440`)
    ong.x = 1475;
    ong.y = GROUND_Y;
    ong.pose = "cheer";
    ong.expression = "celebrate";
    ong.facing = -1;

    ba.x = 1395;
    ba.y = GROUND_Y;
    ba.pose = "clap";
    ba.expression = "happy";
    ba.facing = 1;
  } else if (sceneKey === "value_storm") {
    // Watching confidently from safe veranda edge as living windbreak braces against highland storm!
    ong.x = 1865;
    ong.y = GROUND_Y;
    ong.pose = "point_right";
    ong.facing = -1; // Points LEFT toward windbreak row standing tall!
    ong.expression = "happy";

    ba.x = 1935;
    ba.y = GROUND_Y;
    ba.pose = "idle";
    ba.facing = -1;
  } else if (sceneKey === "ending_poetic") {
    // 58.75..62.06s: Peaceful evening tea on wooden veranda deck (`y = GROUND_Y - 16`)!
    ong.x = 1972;
    ong.y = GROUND_Y - 16;
    ong.pose = "idle";
    ong.expression = "happy";
    ong.facing = 1;

    ba.x = 2056;
    ba.y = GROUND_Y - 16;
    ba.pose = "sit_sort"; // Seated cozily at low highland tea table!
    ba.expression = "happy";
    ba.facing = -1;
  } else if (sceneKey === "ending_proverb") {
    // 62.11..67.87s: Ông steps gently out from veranda & points proudly UP toward the lush muồng đen canopy!
    const stepP = clamp((time - 62.4) / 1.4, 0, 1);
    ong.x = lerp(1945, 1850, easeOutCubic(stepP));
    ong.y = GROUND_Y;
    ong.facing = -1; // Facing left toward the living grove!
    ong.pose = time > 65.5 ? "point_right" : stepP < 0.9 ? "walk" : "idle";
    ong.expression = "happy";

    ba.x = 1935;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = time > 65.6 ? "clap" : "idle";
    ba.expression = "happy";
  }

  return { ong, ba };
}

export function renderScene(ctx, state) {
  const { time, segment, subtitle, isSpeaking, title } = state;
  const sceneKey = segment ? segment.sceneKey : "hook_paradox";

  // Synchronized Weather, Time-of-Day & Mood Choreography (strict anti_bugs weather sync!)
  const pastRainMix =
    smoothstep(11.25, 11.7, time) * (1 - smoothstep(14.85, 15.35, time));
  const pruneRainMix =
    smoothstep(44.55, 45.0, time) * (1 - smoothstep(46.75, 47.25, time));
  const stormMix =
    smoothstep(55.2, 55.65, time) * (1 - smoothstep(58.35, 58.85, time));
  const anyRain = Math.max(pastRainMix, pruneRainMix, stormMix);

  // Serene warm Tây Nguyên twilight dusk in ending_poetic & ending_proverb (`58.75..67.87s`)!
  const duskMix = smoothstep(58.75, 59.85, time) * 0.54;
  const theme = getTheme(duskMix);

  // Blazing hot sun during past_collapse (`8.4..11.25s`), mech_shade (`23.6..27.4s`), & filtered sun after prune (`47.1..51.5s`)
  const pastHeatMix =
    smoothstep(8.35, 8.95, time) * (1 - smoothstep(10.95, 11.35, time));
  const shadeSunMix =
    smoothstep(23.6, 24.1, time) * (1 - smoothstep(27.1, 27.55, time));
  const filteredSunMix =
    smoothstep(47.05, 47.55, time) * (1 - smoothstep(51.1, 51.65, time));

  const cam = evaluateCameraTrack(time);
  if (stormMix > 0.25) {
    cam.shake = 2.6 * stormMix;
  }

  // Timeline state variables across the 5 ecological chapters on ONE unified land!
  const isPastConcrete = time >= 4.1 && time < 16.4;
  const concreteSink = clamp((time - 15.2) / 0.95, 0, 1);
  const vinePastHealth =
    time < 8.4 ? 1.0 : time < 11.3 ? lerp(1.0, 0.42, smoothstep(8.4, 11.1, time)) : lerp(0.42, 0.04, smoothstep(11.3, 14.2, time));
  const rootRotActive =
    smoothstep(11.6, 12.6, time) * (1 - smoothstep(15.2, 16.0, time));

  const grassCoverage =
    time < 4.08
      ? 1.0
      : time < 34.4
        ? lerp(1.0, 0.0, smoothstep(4.1, 5.2, time))
        : smoothstep(34.5, 36.6, time);
  const crackAmount =
    smoothstep(5.4, 7.0, time) * (1 - smoothstep(34.6, 36.2, time));

  const aquiferGlow =
    smoothstep(19.3, 20.4, time) * (1 - smoothstep(23.2, 23.8, time));
  const mulchAmount = smoothstep(27.6, 30.2, time);
  const earthwormsActive =
    smoothstep(28.9, 29.8, time) * (1 - smoothstep(31.2, 31.8, time));
  const microbeGlow =
    smoothstep(31.0, 31.8, time) * (1 - smoothstep(34.2, 34.9, time));

  const windBend = stormMix * (0.78 + Math.sin(time * 9.5) * 0.22);

  // Build per-pillar state array for both subterranean cutaway AND above-ground trees!
  const pillarStates = PILLARS.map((px, idx) => {
    const isHero = idx === 2; // Pillar #3 (`x = 1140`)
    const isRightDemo = idx === 4; // Pillar #5 (`x = 1740`)

    let livingGrowth = 1.0;
    let taprootDepth = 1.0;
    let vineClimb = 1.0;
    let canopyMode = "healthy";
    let darkFungusSpots = 0;
    let prunedMulch = 0;

    if (time < 4.1) {
      livingGrowth = 1.0;
      taprootDepth = 1.0;
      vineClimb = 1.0;
    } else if (time < 15.5) {
      livingGrowth = 0;
      taprootDepth = 0;
      vineClimb = 0;
    } else if (time < 19.3) {
      livingGrowth = clamp((time - (15.55 + idx * 0.22)) / 0.85, 0, 1);
      taprootDepth = clamp((time - (16.4 + idx * 0.2)) / 1.2, 0, 1) * 0.35;
      vineClimb = clamp((time - 17.6) / 1.4, 0, 0.35);
    } else {
      livingGrowth = 1.0;
      taprootDepth = isHero
        ? lerp(0.35, 1.0, smoothstep(19.35, 22.0, time))
        : lerp(0.35, 1.0, smoothstep(19.6, 22.6, time));
      vineClimb = lerp(0.35, 1.0, smoothstep(23.6, 26.8, time));

      // Equilibrium & Pruning chapters (37.7..51.7s)
      if (time >= 37.73 && time < 45.95) {
        canopyMode = "overgrown";
        darkFungusSpots = smoothstep(38.6, 40.8, time) * (1 - smoothstep(45.2, 45.9, time));
      }
      if (isRightDemo && time >= 41.38 && time < 51.6) {
        canopyMode = "bald_shock";
      }
      if (time >= 45.95 && (!isRightDemo || time >= 51.6)) {
        canopyMode = time < 52.0 ? "pruned" : "healthy";
      }
      if (isHero && time >= 49.05) {
        prunedMulch = smoothstep(49.05, 50.4, time) * 0.85;
      }
    }

    return {
      x: px,
      idx,
      livingGrowth,
      taprootDepth,
      vineClimb,
      canopyMode,
      darkFungusSpots,
      prunedMulch,
      healthyRoots: time < 4.1 || time >= 16.5 ? 1.0 : 0.0,
      rotRoots: isPastConcrete ? 1.0 : 0.0,
    };
  });

  const { ong, ba } = computeCharacterStates(time, sceneKey, isSpeaking);

  // ==========================================================================
  // SCREEN-SPACE SKY & CELESTIAL (Sun strictly hidden during rain/storm!)
  // ==========================================================================
  drawSkyAndCelestial(ctx, theme, time, cam, { sunAlpha: clamp(1 - anyRain * 1.15, 0, 1) });

  // ==========================================================================
  // WORLD SPACE (Unified 2D Tây Nguyên Red-Basalt Highland Cutaway)
  // ==========================================================================
  applyCamera(ctx, cam, time);

  // Layer 1: Atmospheric Highland Hills & Distant Forest Horizon (NO outlines)
  drawHills(ctx, theme, cam);
  drawHighlandHorizon(ctx, theme, time, windBend);

  // Layer 2: Cozy Tây Nguyên Wooden Veranda Cottage on Right Highland Rise (`x = 2090`)
  drawVerandaCottage(ctx, 2090, GROUND_Y, time, {
    lanternGlow: duskMix * 1.75,
    teaSteam: time >= 58.7,
    cricketsActive: time >= 59.5,
  });

  // Layer 3: Stratified Red-Basalt Earth Cutaway, Roots, Groundwater Aquifer, Earthworms & Grass!
  drawBasaltCutaway(ctx, theme, time, {
    grassCoverage,
    crackAmount,
    floodWaterlog: pastRainMix,
    aquiferGlow,
    mulchAmount,
    earthwormsActive,
    microbeGlow,
    rootRotActive,
    pillarStates,
  });

  // Layer 4: 5 Pillar Stations (Concrete Pillars in Act 2 -> Living Muồng Đen & Pepper Vines!)
  for (const ps of pillarStates) {
    if (isPastConcrete) {
      drawConcretePillar(ctx, ps.x, GROUND_Y, time, {
        vineHealth: vinePastHealth,
        heatBake: pastHeatMix,
        berryLoad: time >= 7.5 && time <= 9.6 ? 1.0 : 0.25,
        sinkOut: concreteSink,
      });
    }
    if (ps.livingGrowth > 0.02) {
      drawLivingPepperPillar(ctx, ps.x, GROUND_Y, time, {
        growth: ps.livingGrowth,
        vineClimb: ps.vineClimb,
        canopyMode: ps.canopyMode,
        ripeBerries: time >= 51.5 || time < 4.1 ? 1.0 : 0.45,
        windBend,
        fallingLeaves:
          ps.idx === 2 && time >= 27.5 && time <= 31.2
            ? smoothstep(27.5, 28.0, time) * (1 - smoothstep(30.7, 31.2, time))
            : 0,
        darkFungusSpots: ps.darkFungusSpots,
        seed: ps.idx + 11,
      });
    }
  }

  // Wooden pruning ladder leaning against hero Pillar #3 during balance_prune & balance_return!
  if (time >= 44.55 && time <= 51.4) {
    drawWoodenLadder(ctx, 1030, GROUND_Y + 2, 1094, 520);
  }

  // Gravity-driven falling pruned branches mini-burst in balance_return (`48.42..49.42s`)!
  if (time >= 48.42 && time <= 49.45) {
    const dropP = clamp((time - 48.42) / 0.92, 0, 1);
    drawFallingPrunedBranches(ctx, 1140, GROUND_Y, dropP);
  }

  // World-anchored Export & Crossed-Out Pesticide Props in value_export (`51.79..55.26s` — ex1.mp4 signature!)
  if (time >= 51.75 && time <= 55.35) {
    const popP = clamp((time - 51.75) / 0.4, 0, 1) * (1 - clamp((time - 55.05) / 0.3, 0, 1));
    drawPepperExportProps(ctx, 1440, GROUND_Y, time, popP);
  }

  // Layer 5: Brand Characters (Ông & Bà)
  if (ba.visible) {
    drawGrandmother(ctx, ba.x, ba.y, time, ba);
  }
  if (ong.visible) {
    drawGrandfather(ctx, ong.x, ong.y, time, ong);
  }

  ctx.restore();

  // ==========================================================================
  // SCREEN-SPACE ATMOSPHERE, WEATHER, MOOD TINTS, HUDS & TYPOGRAPHY
  // ==========================================================================

  // Warm sun rays (blazing in past_collapse / mech_shade, soft filtered after pruning!)
  if (pastHeatMix > 0.02) {
    drawSunRaysOverlay(ctx, time, pastHeatMix, false);
    applyMoodTint(ctx, "warm", 0.52 * pastHeatMix);
  } else if (shadeSunMix > 0.02) {
    drawSunRaysOverlay(ctx, time, shadeSunMix, false);
    applyMoodTint(ctx, "warm", 0.25 * shadeSunMix);
  } else if (filteredSunMix > 0.02) {
    drawSunRaysOverlay(ctx, time, filteredSunMix, true);
    applyMoodTint(ctx, "warm", 0.22 * filteredSunMix);
  }

  // Monsoon rain / storm clouds & wind ribbons + synchronized cool/danger mood grading!
  if (anyRain > 0.01) {
    drawHighlandWeatherOverlay(ctx, time, Math.max(pastRainMix, pruneRainMix), stormMix);
    applyMoodTint(ctx, "cool", 0.36 * anyRain);
    if (pastRainMix > 0.1) {
      applyMoodTint(ctx, "danger", 0.32 * pastRainMix);
    }
  }

  // Subtle warm golden sunset wash in poetic dusk finale!
  if (duskMix > 0.05) {
    applyMoodTint(ctx, "warm", 0.28 * (duskMix / 0.54));
  }

  // HUD 1: Microbe Magnifying Glass in mech_microbe (`31.04..34.22s` — Unified Group Exit!)
  if (time >= 31.04 && time <= 34.25) {
    const inP = easeOutBack(clamp((time - 31.04) / 0.34, 0, 1), 1.4);
    const outT = smoothstep(33.9, 34.24, time);
    const gScale = inP * lerp(1.0, 0.86, outT);
    const gAlpha = clamp((time - 31.04) / 0.2, 0, 1) * (1 - outT);
    const modeT = clamp((time - 31.08) / (34.0 - 31.08), 0, 1);

    applyMoodTint(ctx, "hud_dim", 0.78 * gAlpha);
    drawMicrobeMagnifierHUD(ctx, time, modeT, gScale, gAlpha);
  }

  // HUD 2: ex1.mp4-style Scientific Equilibrium Gauge (`ÁNH SÁNG · TÁN MUỒNG`) spanning balance_risk -> balance_prune!
  if (time >= 37.75 && time <= 48.22) {
    const inP = easeOutBack(clamp((time - 37.75) / 0.32, 0, 1), 1.35);
    const outT = smoothstep(47.88, 48.22, time);
    const gScale = inP * lerp(1.0, 0.86, outT);
    const gAlpha = clamp((time - 37.75) / 0.22, 0, 1) * (1 - outT);

    // Smooth needle: Red Too Dark (0.14) -> Red Bald Cut (0.86) -> Green Sweet Spot (0.50 right as Ông prunes!)
    let lightVal = 0.14;
    if (time < 41.35) {
      lightVal = lerp(0.45, 0.14, smoothstep(37.9, 39.2, time));
    } else if (time < 44.55) {
      lightVal = lerp(0.14, 0.86, smoothstep(41.45, 42.6, time));
    } else {
      lightVal = lerp(0.86, 0.5, easeInOutCubic(smoothstep(44.7, 46.05, time)));
    }

    if (time < 44.55) {
      applyMoodTint(ctx, "danger", 0.24 * gAlpha);
    }
    applyMoodTint(ctx, "hud_dim", 0.42 * gAlpha);
    drawLightBalanceGaugeHUD(ctx, time, lightVal, gScale, gAlpha);
  }

  // HUD 3: Poetic 3-Part Proverb Banner in ending_proverb (`62.11..67.6s` — exact timestamps!)
  if (time >= 62.1 && time <= 67.6) {
    const fadeOut = 1 - smoothstep(66.9, 67.55, time);
    drawProverbPillsHUD(ctx, time, [62.11, 62.99, 63.8], fadeOut);
  }

  // Top Kinetic Title & Bottom Subtitle
  if (title && segment) {
    drawKineticTitle(ctx, title, time, segment.end);
  }
  if (subtitle) {
    drawSubtitle(ctx, subtitle);
  }
}
