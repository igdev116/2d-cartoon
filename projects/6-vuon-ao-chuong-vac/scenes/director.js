import {
  CANVAS_W,
  GROUND_Y,
  getTheme,
  applyMoodTint,
} from "../../../src/theme/palette.js";
import {
  clamp,
  lerp,
  smoothstep,
  easeOutBack,
  easeInOutCubic,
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
  drawDialGauge,
  drawStampBadge,
  drawProcessMagnifier,
} from "../../../src/assets/infographics.js";
import { evaluateCameraTrack } from "./camera.js";
import {
  HOUSE,
  drawBambooFence,
  drawGardenZone,
  drawKitchenHut,
  drawPigsty,
  drawHouseOnRaisedFoundation,
  drawVacCutawayTerrain,
  drawDigShovelAndClods,
  drawManureWheelbarrow,
  drawWaterPumpHose,
  drawWateringCanAndDrops,
  drawFlyingGrassToPond,
  drawFallingCropsToTrough,
  drawHarvestBasket,
  drawRainCloudsOverlay,
  drawNightStarsMoonVAC,
  drawXFishSkyIcon,
  drawExpensiveFeedSkyIcon,
  drawFoodChainLensContent,
  drawVacCycleHUD,
} from "./props_custom.js";

function computeCharacterStates(time, sceneKey, isSpeaking) {
  let ong = {
    x: 2212,
    y: GROUND_Y,
    pose: "idle",
    expression: "happy",
    facing: 1,
    isSpeaking,
    hat: false,
    visible: true,
  };
  let ba = {
    x: 2492,
    y: GROUND_Y,
    pose: "idle",
    expression: "happy",
    facing: -1,
    isSpeaking: false,
    visible: true,
  };

  if (sceneKey === "hook_dig") {
    // Ông digs right at pit edge throwing low-arc dirt to plinth (2362); Bà stands safely FAR RIGHT (2492) — ZERO dirt near Bà's face!
    ong.x = 2232;
    ong.pose = "shovel";
    ong.expression = "strain";
    ong.facing = 1;
    ba.x = 2492;
    ba.pose = time > 2.3 ? "clap" : "idle";
    ba.facing = -1;
  } else if (sceneKey === "rain_pond") {
    // Ông stays smiling HAPPY/CELEBRATE when rain fills pit and fish are stocked!
    ong.x = 2225;
    ong.pose = time >= 6.8 ? "toss" : "idle";
    ong.expression = time >= 6.8 ? "celebrate" : "happy";
    ong.facing = -1;
    ba.x = 2480;
    ba.pose = time >= 6.9 ? "clap" : "idle";
    ba.facing = -1;
  } else if (sceneKey === "feed_cost") {
    ong.x = 2225;
    ong.pose = "sad";
    ong.expression = "sad";
    ong.facing = -1;
    ba.visible = false;
  } else if (sceneKey === "pig_manure") {
    ong.x = lerp(1640, 1735, smoothstep(13.0, 14.8, time));
    ong.pose = time > 13.0 && time < 14.6 ? "walk" : "point_right";
    ong.facing = time < 12.9 ? -1 : 1;
    ba.visible = false;
  } else if (sceneKey === "food_chain") {
    ong.x = 1715;
    ong.pose = "point_right";
    ong.expression = "happy";
    ong.facing = 1;
    ba.visible = false;
  } else if (sceneKey === "greedy_dump") {
    ong.x = 1678;
    ong.pose = time > 21.15 ? "set_net" : "cheer";
    ong.expression = "celebrate";
    ong.facing = 1;
    ba.visible = false;
  } else if (sceneKey === "fish_gasp") {
    // Kept cleanly off the tight 1.48x pond close-up edge (appears fully unclipped in night_algae!)
    ong.x = 2310;
    ong.pose = "panic";
    ong.expression = "panic";
    ong.facing = -1;
    ba.visible = false;
  } else if (sceneKey === "night_algae" || sceneKey === "rot_deplete") {
    // Standing tightly at pond bank (x=2212) with cam.x=2048 -> 70-100px right margin, FULL Ông unclipped!
    ong.x = 2212;
    ong.pose = "panic";
    ong.expression = "panic";
    ong.facing = -1;
    ba.visible = false;
  } else if (sceneKey === "rescue_pump") {
    ong.x = 2235;
    ong.pose = time < 35.1 ? "crank" : "cheer";
    ong.expression = time >= 35.1 ? "celebrate" : "happy";
    ong.facing = -1;
    ba.visible = false;
  } else if (sceneKey === "biogas_in") {
    // Item 3: Ông holds his nose disgustedly (`hold_nose` + `sad`) over thick green stink cloud — NEVER `cheer`!
    ong.x = 1690;
    ong.pose = time < 40.0 ? "hold_nose" : "idle";
    ong.expression = time < 40.0 ? "sad" : "happy";
    ong.facing = -1;
    ba.x = 1555;
    ba.pose = time > 39.2 ? "point_left" : "idle";
    ba.facing = -1;
  } else if (sceneKey === "biogas_stove") {
    ong.x = 1285;
    ong.pose = "point_right";
    ong.expression = "celebrate";
    ong.facing = -1;
    ba.x = 1152;
    ba.pose = "clap";
    ba.expression = "happy";
    ba.facing = -1;
  } else if (sceneKey === "water_corn") {
    ong.visible = false;
    ba.x = lerp(895, 762, smoothstep(46.5, 48.2, time));
    ba.pose = time < 48.2 ? "idle" : "point_left";
    ba.expression = "happy";
    // drawGrandmother with facing: 1 + pose: "point_left" grips the blue watering can cleanly!
    ba.facing = time < 48.2 ? -1 : 1;
  } else if (sceneKey === "warn_raw") {
    ong.visible = false;
    ba.x = 695;
    ba.pose = "panic";
    ba.expression = "panic";
    ba.facing = -1;
  } else if (sceneKey === "grass_carp") {
    // Item 3: Dynamic rhythmic `toss` motion synced right to grass bundles leaving Ông's hand!
    ong.x = 1712;
    ong.pose = time >= 53.5 ? "toss" : "idle";
    ong.expression = "happy";
    ong.facing = 1;
    ba.x = 762;
    ba.pose = "clap";
    ba.facing = 1;
  } else if (sceneKey === "drain_mud") {
    if (time < 60.45) {
      // Item 3: Active scooping/shoveling pose facing drained pond mud (NOT static cheer!)
      ong.x = 2258;
      ong.pose = "shovel";
      ong.expression = "happy";
      ong.facing = -1;
      ba.visible = false;
    } else {
      // Item 2: Ông tossing low-arc black mud clods directly onto corn stalk bases; Bà safely behind him!
      ong.x = 450;
      ong.pose = "shovel";
      ong.expression = "happy";
      ong.facing = 1;
      ba.x = 360;
      ba.pose = "clap";
      ba.facing = 1;
    }
  } else if (sceneKey === "back_to_pig") {
    // Item 3: Bà rhythmically tossing banana stalks & potato vines straight from her hand into pig trough!
    ong.visible = false;
    ba.x = 1300;
    ba.pose = "toss";
    ba.expression = "happy";
    ba.facing = 1;
  } else if (sceneKey === "vac_cycle") {
    ong.x = 1315;
    ong.pose = "point_right";
    ong.facing = 1;
    ba.x = 1585;
    ba.pose = "clap";
    ba.facing = -1;
  } else if (sceneKey === "not_auto") {
    if (time < 71.75) {
      // Item 4: Full Ông unclipped at pond edge (x=2212, cam.x=2048) inspecting pond every morning!
      ong.x = 2212;
      ong.pose = "point_right";
      ong.expression = "happy";
      ong.facing = -1;
      ba.visible = false;
    } else {
      ong.x = 1615;
      ong.pose = "panic";
      ong.expression = "panic";
      ong.facing = -1;
      ba.x = 1300;
      ba.pose = "panic";
      ba.expression = "panic";
      ba.facing = 1;
    }
  } else if (sceneKey === "seamless_loop") {
    // Matches Frame 0 cleanly: Ông digging low dirt clods at 2232, Bà safely at 2492!
    ong.x = 2232;
    ong.pose = time > 76.1 ? "shovel" : "point_right";
    ong.expression = time > 76.1 ? "strain" : "happy";
    ong.facing = 1;
    ba.x = 2492;
    ba.pose = "clap";
    ba.facing = -1;
  }

  return { ong, ba };
}

export function renderScene(ctx, state) {
  const { time, segment, subtitle, isSpeaking, title } = state;
  const sceneKey = segment ? segment.sceneKey : "hook_dig";

  // 1. WEATHER, DAY/NIGHT CYCLE & TACTILE CAMERA SHAKES (synced to natural-pace 77.714s!)
  const rainMix =
    smoothstep(5.15, 5.65, time) * (1 - smoothstep(6.75, 7.25, time));
  // Item 4: Bright daylight during "ban ngày tảo nhả ô xy" (25.44..27.55s) -> Starry Night kicks in RIGHT at "nhưng ban đêm" (27.60s)!
  const nightMix =
    smoothstep(27.5, 28.2, time) * (1 - smoothstep(32.8, 33.35, time)) * 0.88;
  const theme = getTheme(nightMix);
  const cam = evaluateCameraTrack(time);

  // Tactile impact shakes
  if (time >= 21.3 && time <= 22.3) {
    cam.shake = Math.max(cam.shake || 0, 6.5);
  }
  if (time >= 50.18 && time <= 50.45) {
    cam.shake = Math.max(cam.shake || 0, 7.2);
  }
  if (time >= 72.15 && time <= 72.6) {
    cam.shake = Math.max(cam.shake || 0, 7.0);
  }

  // 2. CONTINUOUS WORLD LIFECYCLE STATES
  const loopBack = smoothstep(75.85, 76.55, time);
  const moundHeight =
    time < 4.05 ? smoothstep(0.15, 3.75, time) : lerp(1.0, 0.25, loopBack);
  const houseReveal =
    time < 4.05 ? 0.0 : smoothstep(4.1, 4.85, time) * (1 - loopBack);

  let waterLevel = 1.0;
  if (time < 5.3) {
    waterLevel = 0.0;
  } else if (time < 7.05) {
    waterLevel = smoothstep(5.3, 6.95, time);
  } else if (time >= 57.9 && time < 62.65) {
    waterLevel = lerp(1.0, 0.14, smoothstep(57.9, 59.1, time));
  } else if (time >= 62.65 && time < 63.6) {
    waterLevel = lerp(0.14, 1.0, smoothstep(62.65, 63.5, time));
  } else if (time >= 75.85) {
    waterLevel = 1.0 - loopBack;
  }

  const algaeLevel =
    time < 13.8
      ? 0.0
      : time < 21.0
        ? smoothstep(13.8, 16.8, time) * 0.6
        : time < 33.8
          ? lerp(0.6, 1.0, smoothstep(21.0, 22.2, time))
          : time < 36.7
            ? lerp(1.0, 0.28, smoothstep(33.8, 36.2, time))
            : time >= 55.6 && time < 58.1
              ? 0.48
              : 0.22;

  const hypoxiaLevel =
    smoothstep(22.2, 23.2, time) * (1 - smoothstep(33.8, 35.5, time));
  const rotLayer =
    smoothstep(21.6, 22.9, time) * (1 - smoothstep(34.0, 35.8, time));
  const mudLayer =
    smoothstep(58.0, 59.0, time) * (1 - smoothstep(62.6, 63.2, time));

  const fishCount = time < 7.15 || time >= 75.95 ? 0 : 5;
  const fishGasping = time >= 22.95 && time < 33.9;
  const fishOpenMouth = sceneKey === "food_chain";
  const showGrassCarp = time >= 53.6 && time < 58.0;
  const showFloatingGrass = time >= 54.0 && time < 57.9;

  const biogasActive = smoothstep(39.2, 40.3, time) * (1 - loopBack);
  const flameOn = smoothstep(42.2, 43.0, time) * (1 - loopBack);
  const effluentFlow = smoothstep(44.8, 45.9, time) * (1 - loopBack);

  const manurePile =
    time < 39.6
      ? time > 36.9
        ? lerp(0.82, 1.28, smoothstep(36.9, 38.6, time))
        : 0.82
      : lerp(1.28, 0.18, smoothstep(39.6, 40.9, time));
  const stinkMix =
    smoothstep(37.4, 38.4, time) * (1 - smoothstep(39.8, 40.8, time));

  const cornGrowth =
    time < 47.5
      ? 0.62
      : lerp(0.62, 1.12, smoothstep(47.5, 49.9, time));
  const mudFertilized = smoothstep(60.5, 61.8, time) * (1 - loopBack);
  const lettuceGlow =
    smoothstep(50.1, 50.35, time) * (1 - smoothstep(51.8, 52.05, time));

  const pigsEating = sceneKey === "back_to_pig";
  // Item 5: Clearly sick fever pigs right when `lợn mà dính dịch` hits (71.75..74.15s)!
  const pigsSick = sceneKey === "not_auto" && time >= 71.75;

  const { ong, ba } = computeCharacterStates(time, sceneKey, isSpeaking);

  // ==========================================================================
  // SCREEN-SPACE SKY, SUN, RAIN OVERCAST & NIGHT STARS
  // ==========================================================================
  drawSkyAndCelestial(ctx, theme, time, cam, {
    sunAlpha: clamp(1 - Math.max(rainMix * 1.15, nightMix * 1.4), 0, 1),
    overcast: rainMix,
  });
  drawNightStarsMoonVAC(ctx, time, nightMix);

  // ==========================================================================
  // WORLD SPACE (Unified 2D Northern VAC Cutaway Homestead)
  // ==========================================================================
  applyCamera(ctx, cam, time);

  // Layer 1: Parallax Hills & Continuous Background Bamboo Fence
  drawHills(ctx, theme, cam);
  drawBambooFence(ctx, 180, 2720, GROUND_Y);

  // Layer 2: Garden Crops, Thatched Kitchen, Pigsty (with Pigs), Raised Foundation House
  drawGardenZone(ctx, time, { cornGrowth, mudFertilized, lettuceGlow });
  drawKitchenHut(ctx, time, flameOn);
  drawPigsty(ctx, time, { manurePile, stinkMix, pigsEating, pigsSick });
  drawHouseOnRaisedFoundation(ctx, moundHeight, houseReveal);

  // Layer 3: Unified Cutaway Soil + Underground Biogas Dome + Settling Pit + Cutaway Fish Pond!
  drawVacCutawayTerrain(ctx, theme, time, {
    waterLevel,
    algaeLevel,
    hypoxiaLevel,
    rotLayer,
    mudLayer,
    fishCount,
    fishGasping,
    fishOpenMouth,
    showGrassCarp,
    showFloatingGrass,
    biogasActive,
    effluentFlow,
  });

  // Layer 4: World Action Props behind/beside characters
  if (sceneKey === "drain_mud" && time < 60.45) {
    drawHarvestBasket(ctx, 2322, GROUND_Y, 1.05);
  }
  if (sceneKey === "rescue_pump") {
    const pumpP =
      clamp((time - 33.4) / 0.4, 0, 1) * (1 - smoothstep(36.5, 36.88, time));
    drawWaterPumpHose(ctx, time, pumpP);
  }
  drawFlyingGrassToPond(ctx, ong.x, ong.y, time, sceneKey === "grass_carp" && time >= 53.5);
  drawFallingCropsToTrough(ctx, ba.x, ba.y, time, sceneKey === "back_to_pig");

  // Layer 5: Brand Mascots (Ông & Bà)
  if (ba.visible) {
    drawGrandmother(ctx, ba.x, ba.y, time, ba);
  }
  if (ong.visible) {
    drawGrandfather(ctx, ong.x, ong.y, time, ong);
  }

  // Layer 6: Foreground Hand-Attached Action Props!
  if (sceneKey === "hook_dig" || (sceneKey === "seamless_loop" && time > 76.1)) {
    // Low-arc dirt clods land cleanly on mound base (HOUSE.x - 108 = 2362) — 130px clear of Bà at 2492!
    drawDigShovelAndClods(ctx, ong.x, ong.y, HOUSE.x - 108, GROUND_Y - 6, time, false, 1, true);
  }
  if (sceneKey === "drain_mud") {
    if (time < 60.45) {
      // Ông actively scooping rich dark mud at drained pond bank (left-facing shovel!)
      drawDigShovelAndClods(ctx, ong.x, ong.y, 2170, GROUND_Y + 60, time, true, -1, false);
    } else {
      // Low-arc dark mud clods landing directly onto corn stalk bases (`x=555, y=GROUND_Y-2`)!
      drawDigShovelAndClods(ctx, ong.x, ong.y, 555, GROUND_Y - 2, time, true, 1, true);
    }
  }
  if (sceneKey === "greedy_dump") {
    const dumpP = clamp((time - 21.15) / 0.95, 0, 1);
    drawManureWheelbarrow(ctx, 1715, GROUND_Y, dumpP, time);
  }
  if (sceneKey === "water_corn" && time >= 48.15) {
    drawWateringCanAndDrops(ctx, ba.x, ba.y, time);
  }

  ctx.restore();

  // ==========================================================================
  // SCREEN-SPACE WEATHER, MOOD TINTS, ANIMATED INFOGRAPHICS & TYPOGRAPHY
  // ==========================================================================
  if (rainMix > 0.02) {
    drawRainCloudsOverlay(ctx, time, rainMix);
    applyMoodTint(ctx, "cool", 0.28 * rainMix);
  }

  // Sky-clean X-Fish Icon during hook_dig (`0.90..2.45s`)
  if (time >= 0.9 && time <= 2.45) {
    const p =
      clamp((time - 0.9) / 0.28, 0, 1) * (1 - smoothstep(2.15, 2.45, time));
    drawXFishSkyIcon(ctx, time, p);
  }

  // Expensive Feed Sack + Flying Coins during feed_cost (`8.60..10.68s`)
  if (time >= 8.6 && time <= 10.68) {
    const p =
      clamp((time - 8.6) / 0.3, 0, 1) * (1 - smoothstep(10.38, 10.68, time));
    drawExpensiveFeedSkyIcon(ctx, time, p);
  }

  // Shared HUD 1: Live 3-Phase Process Magnifier (`food_chain`, 15.35..20.28s — ZERO static arrows!)
  if (time >= 15.35 && time <= 20.28) {
    const inP = clamp((time - 15.35) / 0.36, 0, 1);
    const outP = smoothstep(19.9, 20.28, time);
    const modeT = clamp((time - 15.45) / 4.45, 0, 1);
    const bottomLabel =
      modeT < 0.34
        ? "1. PHÂN NUÔI TẢO XANH"
        : modeT < 0.66
          ? "2. SINH VẬT LI TI ĂN TẢO"
          : "3. CÁ MÈ HÁ MIỆNG LỌC HẾT!";
    drawProcessMagnifier(ctx, CANVAS_W / 2, 510, 194, {
      progress: inP,
      exitProgress: outP,
      titleTop: "TRONG AO CÁ MÈ",
      titleBottom: bottomLabel,
      drawContentFn: (c, R) => drawFoodChainLensContent(c, R, time, modeT),
      dimBackdrop: true,
    });
  }

  // Shared HUD 2: Semicircular `Ô XY` Dial Gauge (`22.90..36.85s` — drops red, heals to green!)
  if (time >= 22.9 && time <= 36.85) {
    const inP = easeOutBack(clamp((time - 22.9) / 0.32, 0, 1), 1.35);
    const outP = smoothstep(36.5, 36.85, time);
    const alpha = clamp((time - 22.9) / 0.2, 0, 1) * (1 - outP);
    const scale = inP * lerp(1.0, 0.86, outP);

    let o2Val = 0.22;
    if (time < 25.45) {
      o2Val = lerp(0.84, 0.22, smoothstep(23.0, 24.6, time));
    } else if (time < 27.55) {
      // Daytime algae briefly ticks up slightly before night crashes it!
      o2Val = lerp(0.22, 0.42, smoothstep(25.6, 27.1, time));
    } else if (time < 33.05) {
      o2Val = lerp(0.42, 0.06, smoothstep(27.6, 32.0, time));
    } else {
      o2Val = lerp(0.08, 0.88, easeInOutCubic(smoothstep(33.4, 36.1, time)));
    }

    if (o2Val <= 0.3) {
      applyMoodTint(ctx, "danger", 0.22 * alpha);
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(CANVAS_W / 2, 308);
    ctx.scale(scale, scale);
    drawDialGauge(ctx, 0, 0, {
      value: o2Val,
      dangerZone: 0.32,
      label: "Ô XY",
      radius: 74,
      time,
    });
    ctx.restore();
  }

  // Shared HUD 3: Slamming Warning Stamp `KHÔNG TƯỚI RAU ĂN SỐNG!` (`warn_raw`, 50.12..52.02s)
  if (time >= 50.12 && time <= 52.02) {
    const p = clamp((time - 50.12) / 0.9, 0, 1);
    const outA = 1 - smoothstep(51.76, 52.02, time);
    applyMoodTint(ctx, "danger", 0.18 * outA);
    ctx.save();
    ctx.globalAlpha = outA;
    drawStampBadge(ctx, CANVAS_W / 2, 345, {
      text: "KHÔNG TƯỚI",
      subtext: "RAU ĂN SỐNG!",
      progress: p,
      color: "#D93829",
      angleDeg: -8,
    });
    ctx.restore();
  }

  // HUD 4: Animated Rotating 3-Node VAC Cycle (`vac_cycle` 65.98..68.48s AND crimson JAM `not_auto` 71.75..74.10s)!
  const inVacIntro = time >= 65.98 && time <= 68.48;
  const inVacJam = time >= 71.75 && time <= 74.1;
  if (inVacIntro || inVacJam) {
    const t0 = inVacIntro ? 65.98 : 71.75;
    const t1 = inVacIntro ? 68.48 : 74.1;
    const inP = easeOutBack(clamp((time - t0) / 0.3, 0, 1), 1.35);
    const outP = smoothstep(t1 - 0.32, t1, time);
    const gScale = inP * lerp(1.0, 0.86, outP);
    const gAlpha = clamp((time - t0) / 0.2, 0, 1) * (1 - outP);

    const activeNode = inVacIntro
      ? time < 66.75
        ? 0
        : time < 67.55
          ? 1
          : 2
      : 2;
    const jamPop = inVacJam ? clamp((time - 71.95) / 0.35, 0, 1) : 0;

    if (inVacJam) {
      // Item 5: Clear dramatic crimson danger tint (0.35) matching sick fever pigs!
      applyMoodTint(ctx, "danger", 0.35 * gAlpha);
    }
    applyMoodTint(ctx, "hud_dim", 0.54 * gAlpha);
    drawVacCycleHUD(ctx, time, {
      activeNode,
      jammed: inVacJam,
      jamPop,
      groupScale: gScale,
      groupAlpha: gAlpha,
    });
  }

  // Top Bold Sky-Centered Kinetic Title & Bottom Clean Subtitle
  if (title && segment) {
    drawKineticTitle(ctx, title, time, segment.end);
  }
  if (subtitle) {
    drawSubtitle(ctx, subtitle);
  }
}
