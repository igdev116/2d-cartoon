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
  easeOutCubic,
  easeOutQuart,
} from "../../../src/engine/math.js";
import { applyCamera } from "../../../src/engine/camera_core.js";
import { drawKineticTitle, drawSubtitle } from "../../../src/engine/typography.js";
import { drawSkyAndCelestial, drawWoodenSign } from "../../../src/assets/world.js";
import {
  drawGrandfather,
  drawGrandmother,
  getOngHandPos,
} from "../../../src/assets/characters.js";
import { drawBanknotes } from "../../../src/assets/overlays.js";
import {
  drawAnimatedCounter,
  drawDialGauge,
  drawThermometer,
  drawStampBadge,
  drawProcessMagnifier,
} from "../../../src/assets/infographics.js";
import { evaluateCameraTrack } from "./camera.js";
import {
  drawLySonBackdrop,
  drawIslandTerrainAndCutaway,
  drawOceanFrontOverlay,
  drawGarlicFieldLayer,
  drawGarlicBulbShape,
  drawSunHeatAndReflection,
  drawRainAndPercolation,
  drawSandCarryingPole,
  drawWetSandBucket,
  drawWashingStation,
  drawGarlicBasket,
  drawRakeTool,
  drawDredgeBoatAndPipe,
  drawSandCaliper,
  drawQuestionBubble,
  drawMicroMineralProcess,
  drawTwoLayerCallout,
  drawSoloCalloutBadge,
} from "./props_custom.js";

/**
 * Episode 7 Director — Tỏi Lý Sơn: Trồng tỏi hai tầng đất đỏ núi lửa & cát san hô
 */
const SCENE_STORY_ARC = {
  "hook_cat_bien": "hook",
  "hook_nghich_ly": "paradox",
  "ruong_hai_tang": "wide_cutaway",
  "tang_dat_do": "basalt_layer",
  "tang_cat_san_ho": "coral_sand_layer",
  "dat_tran_nong_ham": "heat_stress",
  "cat_phan_nang": "sun_reflect",
  "mua_thoat_nuoc": "rain_drain",
  "huong_vi_khoang_chat": "magnifier",
  "ong_do_cat_man": "salt_mistake",
  "re_chay_vang_rui": "salt_burn",
  "ba_rua_man": "wash_salt",
  "thay_cat_moi_vu": "old_dredge",
  "can_san_ho_cam_hut": "erosion_ban",
  "tai_su_dung_cat": "sift_reuse",
  "toi_co_don_hinh_thanh": "solo_garlic",
  "ong_ngo_ngang_ba_cuoi": "payoff_twist",
  "ket_vong_lap": "finale",
};

export function renderScene(ctx, state) {
  const { time, segment, subtitle, isSpeaking, title } = state;
  const sceneKey = segment ? segment.sceneKey : "hook_cat_bien";
  const arcMode = SCENE_STORY_ARC[sceneKey] || "hook";
  const theme = getTheme(0); // Full sunlit coastal daytime palette (weather uses overcast + moodTint)

  // 1. Evaluate smooth continuous camera + targeted impact shakes
  const cam = evaluateCameraTrack(time);
  if (time >= 37.70 && time <= 38.18) {
    cam.shake = 6.5 * (1 - (time - 37.70) / 0.48); // Root burn shock
  } else if (time >= 50.45 && time <= 51.35) {
    cam.shake = 4.2 * Math.sin(((time - 50.45) / 0.90) * Math.PI); // Storm wave slamming bank
  } else if (time >= 51.98 && time <= 52.34) {
    cam.shake = 10.5 * (1 - (time - 51.98) / 0.36); // "CẤM HÚT CÁT!" stamp slam CỘP!
  }

  // 2. Synchronized Weather & Sky Overcast (NEVER sunny while raining or storming!)
  const rainField =
    smoothstep(25.25, 25.75, time) * (1 - smoothstep(28.80, 29.38, time));
  const rainWash =
    smoothstep(40.85, 41.35, time) * (1 - smoothstep(44.15, 44.78, time));
  const seaStorm =
    smoothstep(49.00, 49.85, time) * (1 - smoothstep(52.95, 53.65, time));
  const overcast = clamp(
    Math.max(rainField * 0.72, rainWash * 0.56, seaStorm * 0.80),
    0,
    0.85
  );
  const sunAlpha = clamp(1 - overcast * 1.15, 0, 1);

  // Coastal gió chướng breeze strength (S15)
  const windStrength =
    smoothstep(56.60, 57.15, time) * (1 - smoothstep(59.75, 60.45, time));

  // 3. Continuous Process State Parameters (Zero pop-in!)
  // Left Ridge sand cover: bare red soil before Ông pours (0.0 -> 1.0 at 3.45..4.45s), bare for heat test (17.35..22.15), sweeps back on (22.15..23.35)
  let sandCoverLeft = 1;
  if (time < 3.45) {
    sandCoverLeft = 0.0;
  } else if (time < 4.45) {
    sandCoverLeft = easeOutQuart((time - 3.45) / 1.0);
  } else if (time >= 17.35 && time < 17.75) {
    sandCoverLeft = lerp(1.0, 0.0, smoothstep(17.35, 17.75, time));
  } else if (time >= 17.75 && time < 22.15) {
    sandCoverLeft = 0.0;
  } else if (time >= 22.15 && time < 23.35) {
    sandCoverLeft = easeOutQuart((time - 22.15) / 1.20);
  }

  const leftHeat =
    smoothstep(17.90, 19.80, time) * (1 - smoothstep(22.25, 23.25, time));
  const reflectAmt =
    smoothstep(22.55, 23.25, time) * (1 - smoothstep(24.90, 25.35, time));
  const mineralGlow =
    smoothstep(11.30, 12.10, time) * (1 - smoothstep(13.85, 14.35, time));
  const bulbGrowth =
    time >= 25.49 && time <= 29.40
      ? lerp(0.84, 1.16, easeOutCubic(clamp((time - 26.20) / 2.25, 0, 1)))
      : 1.0;

  // Right Ridge salty sand disaster (S09–S10) — cleanly resets while camera is off at Washing Station (41–56s)
  const saltContam =
    time < 41.40
      ? smoothstep(34.75, 35.65, time)
      : 0;
  const saltOsmosis =
    time < 40.90
      ? smoothstep(36.85, 37.55, time) * (1 - smoothstep(40.15, 40.70, time))
      : 0;
  const wiltRight =
    time < 41.40
      ? smoothstep(37.45, 39.65, time)
      : 0;

  // Washing station & sifter states (S11 & S14)
  const washProgress =
    time < 40.80
      ? 0
      : time < 44.80
        ? clamp((time - 41.30) / 2.85, 0, 1)
        : 1;
  const siftProgress =
    time >= 53.35 && time <= 56.85
      ? clamp((time - 53.45) / 2.50, 0, 1)
      : time > 56.85
        ? 1
        : 0;
  const showReuseIcon =
    smoothstep(54.20, 54.65, time) * (1 - smoothstep(56.10, 56.55, time));

  // Historical raking & sea sand dredging -> coral depletion & shoreline erosion (S12–S13)
  const agedSandLeft =
    smoothstep(44.80, 45.35, time) * (1 - smoothstep(49.20, 49.80, time));
  const rakeProgress =
    time >= 45.80 && time <= 49.50
      ? clamp((time - 45.80) / 1.65, 0, 0.92)
      : 0;
  const dredgeActive =
    smoothstep(46.20, 47.25, time) * (1 - smoothstep(52.45, 53.35, time));
  const coralDepletion =
    smoothstep(47.20, 50.25, time) * (1 - smoothstep(54.20, 56.50, time));
  const shoreErosion =
    smoothstep(49.60, 51.65, time) * (1 - smoothstep(54.50, 57.00, time));

  // Solo Garlic Hero Formation (S15) & Harvested in Ông's hand (S16)
  const soloFocus =
    smoothstep(57.20, 59.10, time) * (1 - smoothstep(60.20, 60.45, time));
  const soloHarvested = time >= 60.20 && time <= 65.50;

  // 4. Compute Continuous Ông & Bà Positions, Poses & Expressions
  let ong = { visible: true, x: 1125, y: GROUND_Y, pose: "idle", expression: "happy", facing: -1, hat: false };
  let ba = { visible: true, x: 1188, y: GROUND_Y, pose: "idle", expression: "happy", facing: -1 };
  let showCarryingPole = false;
  let poleTilt = 0;
  let polePour = 0;
  let showWetBucket = false;
  let bucketDump = 0;
  let ongHoldingSolo = false;

  if (time < 4.55) {
    // S00 Hook: Ông walks from beach to garlic field carrying twin baskets of white coral sand, then pours!
    const walkP = clamp(time / 3.25, 0, 1);
    ong.x = lerp(1510, 1122, easeOutCubic(walkP));
    ong.facing = -1;
    ong.pose = walkP < 0.98 ? "walk" : "toss";
    ong.expression = "happy";
    showCarryingPole = true;
    poleTilt = smoothstep(3.25, 3.60, time);
    polePour = smoothstep(3.45, 3.72, time) * (1 - smoothstep(4.32, 4.55, time));
    ba.x = 1252;
    ba.facing = -1;
    ba.pose = "point_left";
  } else if (time < 8.00) {
    // S01 Nghịch lý: Ông looks puzzled next to sand pile
    ong.x = 1122;
    ong.facing = -1;
    ong.pose = "idle";
    ong.expression = "strain";
    ba.x = 1240;
    ba.facing = -1;
    ba.pose = "idle";
  } else if (time < 33.15) {
    // S02–S08 Explanation: Ông & Bà stand warmly on the center path between the two ridges
    const s04Shift = smoothstep(14.30, 14.90, time) * (1 - smoothstep(17.15, 17.65, time));
    ong.x = 1112 + s04Shift * 42;
    ong.facing = 1;
    ong.pose = time > 18.2 && time < 22.0 ? "panic" : "point_right";
    ong.expression = time > 18.2 && time < 22.0 ? "strain" : "happy";
    ba.x = 1172 + s04Shift * 44;
    ba.facing = -1;
    ba.pose = time > 22.4 && time < 25.0 ? "cheer" : "idle";
  } else if (time < 40.65) {
    // S09–S10 Twist #1: Ông rushes from beach with dripping wet salty sand bucket -> dumps -> PANIC!
    const rushP = clamp((time - 33.25) / 1.55, 0, 1);
    const stepBackP = smoothstep(36.75, 37.35, time);
    ong.x = lerp(1515, 1385, easeOutCubic(rushP)) + stepBackP * 28;
    ong.facing = -1;
    if (rushP < 0.96) {
      ong.pose = "walk";
      ong.expression = "happy";
      showWetBucket = true;
    } else if (time < 36.75) {
      ong.pose = "toss";
      ong.expression = "happy";
      showWetBucket = true;
      bucketDump = smoothstep(34.72, 35.25, time);
    } else {
      ong.pose = "panic";
      ong.expression = "panic";
    }
    ba.x = 1125;
    ba.facing = 1;
    ba.pose = time > 37.5 ? "sad" : "idle";
    ba.expression = time > 37.5 ? "sad" : "happy";
  } else if (time < 44.85) {
    // S11 Washing Station: Bà calmly rinses salt off sand mound; Ông stands sheepishly listening
    ong.x = 390;
    ong.facing = 1;
    ong.pose = "idle";
    ong.expression = "sad";
    ba.x = 492;
    ba.facing = 1;
    ba.pose = "toss";
    ba.expression = "happy";
  } else if (time < 53.30) {
    // S12–S13 Historical dredging & erosion: Ông & Bà watch anxiously from field edge
    ong.x = 1110;
    ong.facing = 1;
    ong.pose = time > 49.5 ? "panic" : "idle";
    ong.expression = time > 49.5 ? "panic" : "strain";
    ba.x = 1425;
    ba.facing = 1;
    ba.pose = time > 49.8 ? "panic" : "point_left";
    ba.expression = time > 49.8 ? "panic" : "sad";
  } else if (time < 56.65) {
    // S14 Sifting & Reusing Old Sand at Washing Station: Ông & Bà work happily together!
    ong.x = 365;
    ong.facing = 1;
    ong.pose = "crank";
    ong.expression = "happy";
    ba.x = 515;
    ba.facing = -1;
    ba.pose = "clap";
    ba.expression = "happy";
  } else if (time < 60.20) {
    // S15 Close-up on Solo Garlic: characters step cleanly aside with breathing room
    ong.x = 1142;
    ong.facing = 1;
    ong.pose = "idle";
    ba.x = 1485;
    ba.facing = -1;
    ba.pose = "idle";
  } else if (time < 65.45) {
    // S16 Twist Payoff: Ông holds solo garlic looking sad -> Bà laughs -> Ông celebrates!
    ong.x = 1192;
    ong.facing = 1;
    ongHoldingSolo = true;
    const reveal = time >= 61.50;
    ong.pose = reveal ? "cheer" : "sad";
    ong.expression = reveal ? "celebrate" : "sad";
    ba.x = 1320;
    ba.facing = -1;
    ba.pose = reveal ? "cheer" : "point_left";
    ba.expression = reveal ? "celebrate" : "happy";
  } else {
    // S17 Sunny Wide Finale: Ông & Bà standing side-by-side smiling & waving by Lý Sơn garlic baskets!
    const settleP = smoothstep(65.50, 66.80, time);
    ong.x = lerp(1192, 1112, settleP);
    ong.facing = 1;
    ong.pose = time > 67.2 ? "cheer" : "walk";
    ong.expression = "celebrate";
    ba.x = lerp(1320, 1185, settleP);
    ba.facing = -1;
    ba.pose = time > 66.9 ? "clap" : "idle";
    ba.expression = "celebrate";
  }

  // ==================== LAYER 1: SKY & CELESTIAL ====================
  drawSkyAndCelestial(ctx, theme, time, cam, { sunAlpha, overcast });

  // ==================== LAYER 2: WORLD-SPACE UNIFIED ISLAND ====================
  applyCamera(ctx, cam, time);

  // Distant Lý Sơn landmarks (Thới Lới Volcano, Tò Vò Arch, stone windbreak wall — NO outlines)
  drawLySonBackdrop(ctx, theme, time, cam, { overcast, windStrength });

  // Unified Two-Layer Garlic Field Cutaway + Coastal Bank + Undersea Coral Reef
  drawIslandTerrainAndCutaway(ctx, theme, time, {
    sandCoverLeft,
    sandCoverRight: 1,
    leftHeat,
    agedSandLeft,
    rakeProgress,
    saltContam,
    coralDepletion,
    shoreErosion,
    stormWave: seaStorm,
    overcast,
  });

  // Dredge boat & suction pipe (drawn BEFORE front translucent ocean overlay for submerged clipping!)
  drawDredgeBoatAndPipe(ctx, time, { activeAmt: dredgeActive, stormWave: seaStorm });

  // Front translucent ocean glaze & soft foam ripples
  drawOceanFrontOverlay(ctx, time, { shoreErosion, stormWave: seaStorm, overcast });

  // Left Yard Washing Station, Wooden Sifter & Lý Sơn Wooden Sign (clean separation, zero overlap!)
  drawWashingStation(ctx, time, { washProgress, siftProgress, showReuseIcon });
  drawWoodenSign(ctx, 688, GROUND_Y - 12, "LÝ SƠN", "wood");
  drawGarlicBasket(ctx, 345, GROUND_Y - 12, { scale: 0.95, solo: false, time });

  // 2.5D SANDWICH LAYER A: Back row of darker smaller garlic leaves (behind characters!)
  drawGarlicFieldLayer(ctx, time, "back", { wiltRight, windStrength });

  // 2.5D SANDWICH LAYER B: Characters & Active Action Tools
  if (ba.visible) {
    drawGrandmother(ctx, ba.x, ba.y, time, {
      pose: ba.pose,
      expression: ba.expression,
      facing: ba.facing,
      isSpeaking: false,
    });
  }
  if (ong.visible) {
    drawGrandfather(ctx, ong.x, ong.y, time, {
      pose: ong.pose,
      expression: ong.expression,
      facing: ong.facing,
      isSpeaking: isSpeaking && time < 10,
      hat: ong.hat,
    });
  }

  // Carrying pole & cascading white coral sand stream (Hook S00)
  if (showCarryingPole) {
    drawSandCarryingPole(ctx, ong.x, ong.y, time, {
      tiltAmt: poleTilt,
      pourAmt: polePour,
      facing: ong.facing,
    });
  }

  // Wet salty sand bucket in Ông's hand (S09)
  if (showWetBucket) {
    const hand = getOngHandPos(ong);
    drawWetSandBucket(ctx, hand.x - 10, hand.y + 4, time, { dumpAmt: bucketDump });
  }

  // Solo Garlic bulb held in Ông's hand + Bà's glowing basket of Tỏi Cô Đơn (S16)
  if (ongHoldingSolo) {
    const hand = getOngHandPos(ong);
    const isReveal = time >= 61.50;
    drawGarlicBulbShape(ctx, hand.x + 8, hand.y - 6, isReveal ? 1.28 : 1.15, {
      solo: 1,
      glowing: isReveal ? 1.0 : 0.25,
      time,
    });
    drawGarlicBasket(ctx, 1258, GROUND_Y - 2, { scale: 1.05, solo: true, time });
  }
  // Finale festive baskets flanking Ông & Bà (S17)
  if (time >= 65.50) {
    drawGarlicBasket(ctx, 1052, GROUND_Y - 2, { scale: 0.98, solo: false, time });
    drawGarlicBasket(ctx, 1245, GROUND_Y - 2, { scale: 1.05, solo: true, time });
  }

  // Wooden rake actively scraping aged sand off Left Ridge (S12)
  if (time >= 45.75 && time <= 47.65) {
    drawRakeTool(ctx, 820, 725, (time - 45.75) / 1.65);
  }

  // 2.5D SANDWICH LAYER C: Front hero garlic plants + underground bulbs & roots
  drawGarlicFieldLayer(ctx, time, "front", {
    leftHeat,
    leftCoolGlow: reflectAmt,
    mineralGlow,
    bulbGrowth,
    wiltRight,
    saltOsmosis,
    windStrength,
    soloFocus,
    soloHarvested,
  });

  // World-space environmental FX & compact anchored badges (strictly above bottom Safe Zone!)
  drawSunHeatAndReflection(ctx, time, { heatAmt: leftHeat, reflectAmt });
  drawRainAndPercolation(ctx, time, {
    rainAmt: rainField,
    xMin: 720,
    xMax: 1500,
    drainAmt: rainField,
  });
  drawRainAndPercolation(ctx, time, {
    rainAmt: rainWash,
    xMin: 340,
    xMax: 740,
    drainAmt: 0,
  });

  // S01 Thought bubble "?" next to Ông
  if (time >= 4.95 && time <= 7.65) {
    const pIn = clamp((time - 4.95) / 0.35, 0, 1);
    const pOut = 1 - smoothstep(7.25, 7.65, time);
    drawQuestionBubble(ctx, ong.x - 52, ong.y - 165, pIn * pOut, time);
  }

  // S02 Wide Cutaway Two-Layer Callout Pills (floating above field at y = 622, far above Safe Zone!)
  if (time >= 8.20 && time <= 10.85) {
    const p = clamp((time - 8.20) / 0.38, 0, 1) * (1 - smoothstep(10.50, 10.85, time));
    drawTwoLayerCallout(ctx, p);
  }

  // S04 Close-up Dimension Caliper "~2 PHÂN" right next to coral sand stratum
  if (time >= 15.10 && time <= 17.30) {
    const p = clamp((time - 15.10) / 0.35, 0, 1) * (1 - smoothstep(17.00, 17.30, time));
    drawSandCaliper(ctx, 1094, 724, 748, p);
  }

  // S15 Solo Garlic Auto-Width Callout Pill ("1 TÉP DUY NHẤT") cleanly above hero solo plant
  if (time >= 58.15 && time <= 60.00) {
    const p = clamp((time - 58.15) / 0.30, 0, 1) * (1 - smoothstep(59.65, 60.00, time));
    drawSoloCalloutBadge(ctx, 1320, 622, "1 TÉP DUY NHẤT", p);
  }

  ctx.restore(); // End world camera transform

  // ==================== LAYER 3: COLOR GRADING MOOD TINTS ====================
  if (leftHeat > 0.05) {
    applyMoodTint(ctx, "warm", leftHeat * 0.85);
  } else if (rainField > 0.05 || rainWash > 0.05) {
    applyMoodTint(ctx, "cool", Math.max(rainField, rainWash) * 0.75);
  } else if (saltOsmosis > 0.05) {
    applyMoodTint(ctx, "danger", saltOsmosis * 0.85);
  } else if (agedSandLeft > 0.05 && seaStorm < 0.15) {
    applyMoodTint(ctx, "warm", agedSandLeft * 0.55); // Subtle nostalgic flashback tint
  } else if (seaStorm > 0.05) {
    applyMoodTint(ctx, "danger", seaStorm * 0.85);
  }

  // ==================== LAYER 4: SCREEN-SPACE ANIMATED INFOGRAPHICS ====================
  // Infographic #1: Animated Thermometer (S05 overheating red -> S06 cooled cyan-green!)
  if (time >= 17.90 && time <= 25.20) {
    const pIn = clamp((time - 17.90) / 0.35, 0, 1);
    const pOut = smoothstep(24.85, 25.20, time);
    const alpha = pIn * (1 - pOut);
    if (alpha > 0.01) {
      let lv = 0.45;
      if (time < 22.25) {
        lv = lerp(0.45, 0.94, easeOutCubic(clamp((time - 18.00) / 2.20, 0, 1)));
      } else {
        lv = lerp(0.94, 0.24, easeOutCubic(clamp((time - 22.30) / 1.45, 0, 1)));
      }
      ctx.save();
      ctx.globalAlpha = alpha;
      const sc = lerp(0.85, 1.0, pIn) * (1 - 0.12 * pOut);
      ctx.translate(114, 405);
      ctx.scale(sc, sc);
      drawThermometer(ctx, 0, 0, {
        level: lv,
        height: 155,
        label: lv > 0.65 ? "NÓNG HẦM" : "MÁT RƯỢI",
        time,
      });
      ctx.restore();
    }
  }

  // Infographic #2: 3-Phase Process Magnifier (S08: Volcanic Mineral + Coral Shell -> Aromatic Garlic!)
  if (time >= 29.42 && time <= 32.92) {
    const pIn = clamp((time - 29.42) / 0.42, 0, 1);
    const pOut = smoothstep(32.55, 32.92, time);
    const procP = clamp((time - 29.55) / 2.85, 0, 1);
    drawProcessMagnifier(ctx, CANVAS_W / 2, 475, 174, {
      progress: pIn,
      exitProgress: pOut,
      titleTop: "KHOÁNG + SAN HÔ",
      titleBottom: "THƠM NỒNG · CAY DỊU",
      drawContentFn: (c, innerR) => drawMicroMineralProcess(c, innerR, procP, time),
      dimBackdrop: true,
    });
  }

  // Infographic #3: Semicircular Dial Gauge (S10 Salt Danger -> S11 Freshwater Safe!)
  if (time >= 36.95 && time <= 44.45) {
    const pIn = clamp((time - 36.95) / 0.35, 0, 1);
    const pOut = smoothstep(44.10, 44.45, time);
    const alpha = pIn * (1 - pOut);
    if (alpha > 0.01) {
      let dialVal = 0.85;
      if (time < 40.80) {
        dialVal = lerp(0.85, 0.10, easeOutQuart(clamp((time - 37.05) / 1.25, 0, 1)));
      } else {
        dialVal = lerp(0.10, 0.88, easeOutCubic(clamp((time - 41.45) / 2.30, 0, 1)));
      }
      ctx.save();
      ctx.globalAlpha = alpha;
      const sc = lerp(0.85, 1.0, pIn) * (1 - 0.12 * pOut);
      ctx.translate(572, 345);
      ctx.scale(sc, sc);
      drawDialGauge(ctx, 0, 0, {
        value: dialVal,
        dangerZone: 0.34,
        label: dialVal <= 0.34 ? "QUÁ MẶN!" : "ĐỦ NGỌT",
        radius: 64,
        time,
      });
      ctx.restore();
    }
  }

  // Infographic #4: Impact Stamp Badge "CẤM HÚT CÁT!" (S13 — Slams down CỘP! right on voice cue!)
  if (time >= 51.88 && time <= 53.35) {
    const p = clamp((time - 51.88) / 0.90, 0, 1);
    const pOut = smoothstep(53.02, 53.35, time);
    ctx.save();
    ctx.globalAlpha = 1 - pOut;
    ctx.translate(CANVAS_W / 2, 365);
    ctx.scale(1.12 * (1 - 0.12 * pOut), 1.12 * (1 - 0.12 * pOut));
    drawStampBadge(ctx, 0, 0, {
      text: "CẤM HÚT CÁT!",
      subtext: "BẢO VỆ RẠN SAN HÔ",
      progress: p,
      color: "#D93829",
      angleDeg: -8,
    });
    ctx.restore();
  }

  // Infographic #5: Animated Value Counter ("5 X — GIÁ TỎI CÔ ĐƠN") + Banknotes (S16 Payoff!)
  if (time >= 62.35 && time <= 65.28) {
    const p = clamp((time - 62.35) / 1.40, 0, 1);
    const pOut = smoothstep(64.95, 65.28, time);
    drawBanknotes(ctx, time, clamp((time - 62.10) / 2.80, 0, 1) * (1 - pOut));
    ctx.save();
    ctx.globalAlpha = 1 - pOut;
    ctx.translate(515, 335);
    ctx.scale(1 - 0.12 * pOut, 1 - 0.12 * pOut);
    drawAnimatedCounter(ctx, 0, 0, {
      from: 1,
      to: 5,
      progress: p,
      unit: "X",
      label: "GIÁ TỎI CÔ ĐƠN",
      color: "#FFB82E",
    });
    ctx.restore();
  }

  // ==================== LAYER 5: TOP KINETIC TITLE & BOTTOM SUBTITLE ====================
  if (title) {
    drawKineticTitle(ctx, title, time, segment ? segment.end : time + 1);
  }
  if (subtitle) {
    drawSubtitle(ctx, subtitle);
  }
}
