import {
  GROUND_Y,
  getTheme,
  applyMoodTint,
} from "../../../src/theme/palette.js";
import {
  clamp,
  lerp,
  smoothstep,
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
  drawAnimatedCounter,
  drawThermometer,
  drawProcessMagnifier,
} from "../../../src/assets/infographics.js";
import { evaluateCameraTrack } from "./camera.js";
import {
  TREE_X,
  drawTetGardenTerrain,
  drawTetVillageBackdrop,
  drawWildForestGrove,
  drawHeroApricotTree,
  drawBaPluckingOverlay,
  drawWateringCanProp,
  drawPruningShearsProp,
  drawFertilizerTossProp,
  drawColdRain,
  drawHeatShimmer,
  drawTetCalendarCard,
  drawWeatherRuleCards,
  drawNoStripWarningCard,
  drawBudAxilMagnifierContent,
  drawSilkHuskMagnifierContent,
  drawPetalCompareMagnifierContent,
  drawApricotCycleOverlay,
} from "./props_custom.js";

function computeCharacterStates(time, sceneKey, isSpeaking) {
  // Default Southern Tet Courtyard stance flanking Hero Apricot Tree (`TREE_X = 1080`)
  let ong = {
    x: 928,
    y: GROUND_Y,
    pose: "point_right",
    expression: "happy",
    facing: 1,
    isSpeaking,
    hat: false,
    visible: true,
  };
  let ba = {
    x: 1236,
    y: GROUND_Y,
    pose: "clap",
    expression: "happy",
    facing: -1,
    isSpeaking: false,
    visible: true,
  };

  if (sceneKey === "hook_pluck_leaves") {
    ong.x = 928;
    ong.pose = time < 2.2 ? "point_right" : "idle";
    ong.expression = time < 2.2 ? "celebrate" : "happy";
    ba.x = 1236;
    ba.pose = time < 2.2 ? "clap" : "point_left";
    ba.facing = -1;
  } else if (sceneKey === "forest_dry_season") {
    // Wild forest pan left — keep Ông & Bà back at home courtyard (clean wild landscape!)
    ong.x = 928;
    ong.pose = "idle";
    ba.x = 1236;
    ba.pose = "idle";
  } else if (sceneKey === "bud_in_axil") {
    ong.x = 932;
    ong.pose = "point_right";
    ba.x = 1230;
    ba.pose = "idle";
  } else if (sceneKey === "sap_feeds_leaves") {
    ong.x = 930;
    ong.pose = "point_right";
    ba.x = 1232;
    ba.pose = "think";
  } else if (sceneKey === "check_calendar") {
    ong.x = 948;
    ong.pose = "think";
    ong.expression = "happy";
    ba.x = 1218;
    ba.pose = "idle";
  } else if (sceneKey === "stop_watering") {
    // Ông holds green watering can with red prohibition icon above it!
    ong.x = 964;
    ong.pose = "hold_tool";
    ong.expression = "happy";
    ong.facing = 1;
    ba.x = 1228;
    ba.pose = "idle";
  } else if (sceneKey === "pluck_carefully") {
    if (time < 29.35) {
      // Action: Bà stands close to right bough using `custom_arms`; Ông stays cleanly left of close-up frame (ZERO half-cut!)
      ba.x = 1196;
      ba.pose = "custom_arms";
      ba.facing = -1;
      ba.expression = "happy";
      ong.x = 892;
      ong.pose = "idle";
      ong.facing = 1;
    } else {
      // Warning: "không tuốt cả nắm, gãy nụ là mất hoa!" -> Ông steps cleanly inside frame clutching head (#1)
      ba.x = 1196;
      ba.pose = "idle";
      ba.facing = -1;
      ong.x = 965;
      ong.pose = "sad";
      ong.expression = "panic";
      ong.facing = 1;
    }
  } else if (sceneKey === "water_heavily_sap") {
    // Ông steps close holding tilted green watering can showering planter roots!
    ong.x = 972;
    ong.pose = "hold_tool";
    ong.expression = "happy";
    ong.facing = 1;
    ba.x = 1224;
    ba.pose = "clap";
    ba.facing = -1;
  } else if (sceneKey === "green_silk_husk") {
    ong.x = 936;
    ong.pose = "point_right";
    ong.expression = "celebrate";
    ba.x = 1224;
    ba.pose = "clap";
  } else if (sceneKey === "seven_days_bloom") {
    ong.x = 938;
    ong.pose = "point_right";
    ong.expression = "celebrate";
    ba.x = 1224;
    ba.pose = "clap";
  } else if (sceneKey === "hot_early_bloom") {
    // Blazing hot sun causes early bloom before Tet (`26 TẾT`) -> Head-clutch shock (#2)
    ong.x = 936;
    ong.pose = "sad";
    ong.expression = "panic";
    ba.x = 1226;
    ba.pose = "sad";
    ba.expression = "panic";
  } else if (sceneKey === "cold_rain_late") {
    // Prolonged cold rain -> Distinct drooping slumped-shoulder disappointment (`slump`, ZERO panic repetition!)
    ong.x = 936;
    ong.pose = "slump";
    ong.expression = "sad";
    ba.x = 1226;
    ba.pose = "slump";
    ba.expression = "sad";
  } else if (sceneKey === "adjust_weather") {
    ong.x = 932;
    ong.pose = "think";
    ong.expression = "happy";
    ba.x = 1230;
    ba.pose = "idle";
  } else if (sceneKey === "big_bud_day20") {
    // Ông stands close inspecting plump ready bud (`think`) beside `20 THÁNG CHẠP` calendar!
    ong.x = 976;
    ong.pose = "think";
    ong.expression = "happy";
    ba.x = 1224;
    ba.pose = "idle";
  } else if (sceneKey === "multi_petal_early") {
    ong.x = 936;
    ong.pose = "point_right";
    ba.x = 1224;
    ba.pose = "point_left";
  } else if (sceneKey === "tet_morning_gold") {
    // Glorious Golden Tet Morning! Ông `cheer` (#1), Bà `clap`!
    ong.x = 932;
    ong.pose = "cheer";
    ong.expression = "celebrate";
    ba.x = 1228;
    ba.pose = "clap";
    ba.expression = "celebrate";
  } else if (sceneKey === "post_tet_prune") {
    // 67.94..69.80: Ông snips faded blossoms with shears (`hold_tool`); 69.80..71.88: Ông scatters fertilizer pellets!
    ong.x = 974;
    ong.pose = "hold_tool";
    ong.expression = "happy";
    ong.facing = 1;
    ba.x = 1224;
    ba.pose = "idle";
  } else if (sceneKey === "new_leaves_cycle") {
    ong.x = 938;
    ong.pose = "point_right";
    ong.expression = "happy";
    ba.x = 1222;
    ba.pose = "clap";
  } else if (sceneKey === "summary_rule") {
    // Warm closing cheer (#2)
    ong.x = 930;
    ong.pose = "cheer";
    ong.expression = "celebrate";
    ba.x = 1232;
    ba.pose = "clap";
    ba.expression = "happy";
  } else if (sceneKey === "loop_calendar") {
    // Seamless loop gliding cleanly back to exact Frame 0 poses (`point_right` + `clap`)!
    ong.x = 928;
    ong.pose = time < 83.4 ? "think" : "point_right";
    ong.expression = time < 83.4 ? "happy" : "celebrate";
    ba.x = 1236;
    ba.pose = "clap";
    ba.expression = "happy";
  }

  return { ong, ba };
}

export function renderScene(ctx, state) {
  const { time, segment, subtitle, isSpeaking, title } = state;
  const sceneKey = segment ? segment.sceneKey : "hook_pluck_leaves";

  // 1. WEATHER, SKY OVERCAST & CAMERA TRACK
  const hotMix =
    smoothstep(42.9, 43.6, time) * (1 - smoothstep(46.8, 47.3, time));
  const coldRainMix =
    smoothstep(47.3, 47.85, time) * (1 - smoothstep(50.6, 51.15, time));
  const theme = getTheme(0);
  const cam = evaluateCameraTrack(time);

  if (time >= 29.45 && time <= 29.9) {
    cam.shake = Math.max(cam.shake || 0, 5.0);
  }
  if (time >= 43.6 && time <= 44.0) {
    cam.shake = Math.max(cam.shake || 0, 4.5);
  }

  // 2. CONTINUOUS STATE-CONTINUITY APRICOT TREE MACHINE (ZERO illogical state jumps!)
  let leafMix = 1.0;
  let wiltMix = 0.0;
  let budStage = "dormant";
  let bloomMix = 0.0;
  let wiltedFlowerMix = 0.0;
  let sapMode = "none";
  let fallingLeavesP = 0.0;
  let fallingPetalsP = 0.0;
  let groundLeavesMix = 0.0;
  let prunedMix = 0.0;
  let newShootsMix = 0.0;
  let soilWetP = 0.0;

  if (time < 2.3) {
    // Hook Part A: Bright golden Tet morning tree (matches Seamless Loop Frame End!)
    leafMix = 0.0;
    budStage = "none";
    bloomMix = 1.0;
    fallingPetalsP = 0.85;
  } else if (time < 4.8) {
    // Hook Part B: Rewinds to leafy tree shedding leaves cleanly!
    const u = smoothstep(2.3, 4.3, time);
    bloomMix = 1 - smoothstep(2.3, 2.8, time);
    leafMix = lerp(1.0, 0.12, u);
    fallingLeavesP = smoothstep(2.4, 2.9, time);
    groundLeavesMix = u;
  } else if (time < 14.8) {
    // Month 12: Lush leafy tree with dormant brown peppercorn buds hiding in leaf axils
    leafMix = 1.0;
    budStage = "dormant";
  } else if (time < 19.6) {
    // Sap flowing from roots straight up to green leaves; dormant buds sleeping `Zzz`!
    leafMix = 1.0;
    budStage = "sleep_zzz";
    sapMode = "to_leaves";
  } else if (time < 22.2) {
    // Checking calendar (15 Tháng Chạp)
    leafMix = 1.0;
    budStage = "dormant";
  } else if (time < 26.8) {
    // Stopping water 1-2 days -> green leaves visibly wilt & droop!
    leafMix = 1.0;
    wiltMix = smoothstep(22.6, 25.4, time);
    budStage = "dormant";
  } else if (time < 31.6) {
    // Bà delicately plucks wilted leaves off branch (`1.0 -> 0.0`) leaving intact dormant buds!
    const pl = smoothstep(27.0, 29.4, time);
    leafMix = 1 - pl;
    wiltMix = 0.8;
    budStage = "dormant";
    fallingLeavesP = smoothstep(27.0, 27.4, time) * (1 - smoothstep(29.3, 29.8, time));
    groundLeavesMix = pl;
  } else if (time < 35.8) {
    // Bare leafless tree! Ông waters heavily -> golden sap surges UP roots straight into buds!
    leafMix = 0.0;
    budStage = "swollen";
    sapMode = "to_buds";
    groundLeavesMix = 0.85;
    soilWetP = smoothstep(32.2, 34.0, time);
  } else if (time < 40.0) {
    // Buds swell & pop brown husks revealing vivid green `VỎ LỤA XANH`!
    leafMix = 0.0;
    budStage = time > 37.3 ? "silk" : "swollen";
    groundLeavesMix = 0.7;
    soilWetP = 0.7;
  } else if (time < 42.7) {
    // 7-day countdown: green silk buds burst into golden blossoms!
    leafMix = 0.0;
    budStage = "silk";
    bloomMix = smoothstep(40.2, 42.1, time) * 0.92;
    groundLeavesMix = 0.6;
  } else if (time < 47.2) {
    // Hot weather -> runs fast & blooms fully BEFORE Tet (`26 TẾT`)!
    leafMix = 0.0;
    budStage = "silk";
    bloomMix = smoothstep(43.2, 45.2, time);
    fallingPetalsP = smoothstep(45.0, 46.2, time) * 0.6;
  } else if (time < 51.0) {
    // Prolonged cold rain -> buds freeze tightly shut past Tet (`MÙNG 5`)!
    leafMix = 0.0;
    budStage = "silk";
    bloomMix = 0.0;
  } else if (time < 55.6) {
    // Weather rule comparison (leafless green silk buds waiting!)
    leafMix = 0.0;
    budStage = "silk";
  } else if (time < 64.35) {
    // Inspecting big plump buds (Day 20) & comparing 5 vs 12 petals
    leafMix = 0.0;
    budStage = "swollen";
    bloomMix = time > 61.5 ? 0.35 : 0.0;
  } else if (time < 67.8) {
    // Sáng mùng một: ENTIRE tree explodes into radiant golden blossoms with ZERO leaves!
    leafMix = 0.0;
    budStage = "none";
    bloomMix = smoothstep(64.35, 65.2, time);
    fallingPetalsP = 0.95;
  } else if (time < 72.2) {
    // Post-Tet: blossoms fade & get pruned (`67.9..69.8`), then fertilizer triggers tender lime shoots (`69.8..72.2`)!
    leafMix = 0.0;
    budStage = "none";
    const cutP = smoothstep(68.2, 69.7, time);
    wiltedFlowerMix = 1 - cutP;
    prunedMix = cutP;
    newShootsMix = smoothstep(70.2, 71.8, time);
  } else if (time < 76.5) {
    // Lush new green foliage regrows all year -> new dormant buds appear in leaf axils!
    const regrow = smoothstep(72.4, 74.6, time);
    leafMix = regrow;
    newShootsMix = 1 - regrow;
    budStage = time > 74.4 ? "dormant" : "none";
  } else if (time < 81.6) {
    // Summary cycle rule: rich leafy-to-golden showcase!
    const trans = smoothstep(78.2, 80.2, time);
    leafMix = 1 - trans;
    budStage = trans < 0.6 ? "dormant" : "silk";
    bloomMix = smoothstep(79.6, 81.2, time) * 0.85;
  } else {
    // Final loop: smoothly returns to exact Frame 0 radiant golden Tet tree!
    leafMix = 0.0;
    budStage = "none";
    bloomMix = 1.0;
    fallingPetalsP = 0.85;
  }

  const dryForestP = smoothstep(5.4, 8.6, time);
  const { ong, ba } = computeCharacterStates(time, sceneKey, isSpeaking);

  // ==========================================================================
  // 3. SCREEN-SPACE SKY (OVERCAST HIDES SUN WHEN RAINING PER LAW 1!)
  // ==========================================================================
  drawSkyAndCelestial(ctx, theme, time, cam, {
    sunAlpha: clamp(1 - coldRainMix * 1.2, 0, 1),
    overcast: coldRainMix * 0.92,
  });

  // ==========================================================================
  // 4. WORLD SPACE (WILD FOREST + SOUTHERN TET COURTYARD + HERO APRICOT TREE)
  // ==========================================================================
  applyCamera(ctx, cam, time);

  drawHills(ctx, theme, cam);
  drawTetVillageBackdrop(ctx, time);
  drawWildForestGrove(ctx, time, dryForestP);
  drawTetGardenTerrain(ctx, theme, time, { sapMode, soilWetP });

  // Hero Apricot Tree (`TREE_X = 1080`)
  drawHeroApricotTree(ctx, time, {
    leafMix,
    wiltMix,
    budStage,
    bloomMix,
    wiltedFlowerMix,
    sapMode,
    fallingLeavesP,
    fallingPetalsP,
    groundLeavesMix,
    prunedMix,
    newShootsMix,
  });

  // Mascots (Ông & Bà)
  if (ba.visible) {
    drawGrandmother(ctx, ba.x, ba.y, time, ba);
  }
  if (ong.visible) {
    drawGrandfather(ctx, ong.x, ong.y, time, ong);
  }

  // Foreground Hand-Locked Props & Two-Hand Plucking Action!
  if (sceneKey === "pluck_carefully" && time < 29.35) {
    drawBaPluckingOverlay(ctx, ba, time, true);
  }
  if (sceneKey === "stop_watering") {
    drawWateringCanProp(ctx, ong, time, { pouring: false, crossedOut: true });
  }
  if (sceneKey === "water_heavily_sap") {
    drawWateringCanProp(ctx, ong, time, { pouring: true, crossedOut: false });
  }
  if (sceneKey === "post_tet_prune") {
    if (time < 69.8) {
      drawPruningShearsProp(ctx, ong, time);
    } else {
      drawFertilizerTossProp(ctx, ong, time);
    }
  }

  // Summary World-Anchored Cycle Arc (`76.66..81.16s`)
  const cycleStage =
    time >= 76.7 && time <= 81.2
      ? time < 78.0
        ? 1
        : time < 79.4
          ? 2
          : 3
      : 0;
  drawApricotCycleOverlay(ctx, time, cycleStage);

  ctx.restore();

  // ==========================================================================
  // 5. SCREEN-SPACE MOOD TINTS, WEATHER & WARRANTED INFOGRAPHICS
  // ==========================================================================
  if (hotMix > 0.05) {
    applyMoodTint(ctx, "warm", 0.24 * hotMix);
    drawHeatShimmer(ctx, time, hotMix);
  }
  if (coldRainMix > 0.05) {
    applyMoodTint(ctx, "cool", 0.24 * coldRainMix);
    drawColdRain(ctx, time, coldRainMix);
  }

  // Microscope 1: Peppercorn Bud in Leaf Axil (`9.76..14.26s`)
  if (time >= 9.8 && time <= 14.3) {
    const p = clamp((time - 9.8) / 0.35, 0, 1);
    const ex = smoothstep(13.9, 14.3, time);
    drawProcessMagnifier(ctx, 360, 448, 128, {
      progress: p,
      exitProgress: ex,
      titleTop: "NỤ Ở NÁCH LÁ",
      titleBottom: "CỠ HẠT TIÊU · BỌC VỎ TRẤU",
      drawContentFn: (c, r) => drawBudAxilMagnifierContent(c, r, time),
      dimBackdrop: true,
    });
  }

  // Calendar 1: `15 THÁNG CHẠP` (`19.66..22.2s`)
  if (time >= 19.7 && time <= 22.25) {
    const pop = clamp((time - 19.7) / 0.28, 0, 1) * (1 - smoothstep(21.95, 22.25, time));
    drawTetCalendarCard(ctx, 560, 390, "15", "THÁNG CHẠP", pop, { subBadge: "LẶT LÁ" });
  }

  // Warning Card: "Không tuốt cả nắm — gãy nụ mất hoa!" (`29.35..31.3s`)
  if (time >= 29.35 && time <= 31.35) {
    const pop = clamp((time - 29.35) / 0.25, 0, 1) * (1 - smoothstep(31.05, 31.35, time));
    drawNoStripWarningCard(ctx, time, pop);
  }

  // Microscope 2: 3-Phase Husk Splitting -> Vivid `VỎ LỤA XANH` (`36.00..39.42s`)
  if (time >= 36.05 && time <= 39.5) {
    const p = clamp((time - 36.05) / 0.32, 0, 1);
    const ex = smoothstep(39.15, 39.5, time);
    const phaseP = clamp((time - 36.3) / 2.2, 0, 1);
    drawProcessMagnifier(ctx, 360, 448, 132, {
      progress: p,
      exitProgress: ex,
      titleTop: "BUNG VỎ TRẤU",
      titleBottom: "LỘ VỎ LỤA XANH!",
      drawContentFn: (c, r) => drawSilkHuskMagnifierContent(c, r, time, phaseP),
      dimBackdrop: true,
    });
  }

  // Animated Counter: `0 → 7 NGÀY` (`40.10..42.3s`)
  if (time >= 40.1 && time <= 42.35) {
    const p = clamp((time - 40.1) / 1.4, 0, 1);
    const fade = 1 - smoothstep(42.05, 42.35, time);
    ctx.save();
    ctx.globalAlpha = fade;
    drawAnimatedCounter(ctx, 360, 385, {
      from: 0,
      to: 7,
      progress: p,
      unit: "NGÀY",
      label: "BUNG VỎ LỤA → NỞ HOA",
      color: "#FFE055",
    });
    ctx.restore();
  }

  // Hot Early Bloom: Rising Red Thermometer + `26 TẾT` Calendar (`42.9..47.1s`)
  if (time >= 43.0 && time <= 47.1) {
    const pop = clamp((time - 43.0) / 0.3, 0, 1) * (1 - smoothstep(46.75, 47.1, time));
    ctx.save();
    ctx.globalAlpha = pop;
    drawThermometer(ctx, 135, 435, {
      level: lerp(0.48, 0.96, smoothstep(43.1, 45.0, time)),
      height: 150,
      label: "NẮNG NÓNG",
      time,
    });
    ctx.restore();
    drawTetCalendarCard(ctx, 565, 390, "26", "THÁNG CHẠP", pop, {
      accent: "#E04832",
      subBadge: "NỞ SỚM!",
    });
  }

  // Cold Rain Late: Dropping Blue Thermometer + `MÙNG 5` Calendar (`47.35..50.7s`)
  if (time >= 47.4 && time <= 50.7) {
    const pop = clamp((time - 47.4) / 0.3, 0, 1) * (1 - smoothstep(50.35, 50.7, time));
    ctx.save();
    ctx.globalAlpha = pop;
    drawThermometer(ctx, 135, 435, {
      level: lerp(0.45, 0.14, smoothstep(47.5, 49.2, time)),
      height: 150,
      label: "MƯA LẠNH",
      time,
    });
    ctx.restore();
    drawTetCalendarCard(ctx, 565, 390, "05", "MÙNG TẾT", pop, {
      accent: "#2884C9",
      subBadge: "NỞ TRỄ!",
    });
  }

  // Side-by-side Weather Rule Cards (`51.24..55.2s`): `NẮNG NÓNG -> LẶT TRỄ | MƯA LẠNH -> LẶT SỚM`
  if (time >= 51.25 && time <= 55.25) {
    const outA = 1 - smoothstep(54.9, 55.25, time);
    const pHot = clamp((time - 51.3) / 0.35, 0, 1) * outA;
    const pCold = clamp((time - 52.8) / 0.35, 0, 1) * outA;
    drawWeatherRuleCards(ctx, time, pHot, pCold);
  }

  // Calendar 2: `20 THÁNG CHẠP` when buds are already big (`55.82..60.45s`)
  if (time >= 56.5 && time <= 60.45) {
    const pop = clamp((time - 56.5) / 0.3, 0, 1) * (1 - smoothstep(60.15, 60.45, time));
    drawTetCalendarCard(ctx, 565, 390, "20", "THÁNG CHẠP", pop, {
      accent: "#D97724",
      subBadge: "NỤ TO SẴN",
    });
  }

  // Microscope 3: 5-Petal vs 12-Petal Comparison (`60.45..64.45s`)
  if (time >= 60.5 && time <= 64.45) {
    const p = clamp((time - 60.5) / 0.32, 0, 1);
    const ex = smoothstep(64.1, 64.45, time);
    drawProcessMagnifier(ctx, 360, 448, 134, {
      progress: p,
      exitProgress: ex,
      titleTop: "MAI 5 CÁNH · MAI NHIỀU CÁNH",
      titleBottom: "NHIỀU CÁNH LẶT SỚM 1 TUẦN",
      drawContentFn: (c, r) => drawPetalCompareMagnifierContent(c, r, time),
      dimBackdrop: true,
    });
  }

  // Closing Calendar: `MÙNG 1 TẾT` (`81.8..85.3s`)
  if (time >= 81.8 && time <= 85.35) {
    const pop = clamp((time - 81.8) / 0.32, 0, 1) * (1 - smoothstep(84.8, 85.35, time));
    drawTetCalendarCard(ctx, 565, 385, "01", "MÙNG TẾT", pop, {
      accent: "#D93829",
      subBadge: "CANH LỊCH",
    });
  }

  // ==========================================================================
  // 6. TOP KINETIC TITLE & BOTTOM CLEAN SUBTITLE
  // ==========================================================================
  if (title && segment) {
    drawKineticTitle(ctx, title, time, segment.end);
  }
  if (subtitle) {
    drawSubtitle(ctx, subtitle);
  }
}
