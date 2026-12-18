import {
  GROUND_Y,
  OUTLINE,
  STROKE_W,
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
  drawWoodenSign,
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
  PADDY,
  SLUICE,
  drawVillageHorizon,
  drawWatchHut,
  drawNorthernPaddyBack,
  drawMidWaterFlowAndSamNet,
  drawNorthernSluiceFront,
  drawPaddyFrontAndCutaway,
  drawHandPlow,
  drawScoopNet,
  drawRuoiBasket,
  drawBlazingSunRays,
  drawHeoMayWind,
  drawRiceBowlMagnifierHUD,
  drawLunarCalendarHUD,
  drawInspectorBadgeHUD,
  drawChemicalThoughtBubble,
  drawRuoiCycleDiagramHUD,
} from "./props_custom.js";

function computeCharacterStates(time, sceneKey, isSpeaking) {
  let ong = {
    x: 415,
    y: GROUND_Y,
    pose: "idle",
    expression: "happy",
    facing: 1,
    isSpeaking,
    hat: false,
    bodyTilt: 0,
    noShadow: false,
    visible: true,
    sleepingOnMat: false,
  };
  let ba = {
    x: 578,
    y: GROUND_Y,
    pose: "idle",
    expression: "happy",
    facing: 1,
    isSpeaking: false,
    visible: true,
  };

  if (sceneKey === "hook_plow") {
    // 0.00..2.65s: Ông walks right carrying wooden plow; 2.81s: Bà steps in blocking him!
    const walkP = clamp(time / 2.45, 0, 1);
    const blockP = clamp((time - 2.81) / 0.34, 0, 1);
    const recoil = blockP > 0 ? easeOutQuart(blockP) : 0;

    ong.x = lerp(415, 504, easeOutCubic(walkP)) - recoil * 36;
    ong.pose = time < 2.45 ? "walk" : blockP > 0 ? "panic" : "idle";
    ong.expression = blockP > 0 ? "panic" : "happy";
    ong.facing = 1;

    const stepIn = clamp((time - 2.55) / 0.32, 0, 1);
    ba.x = lerp(602, 576, easeOutQuart(stepIn));
    ba.facing = 1;
    ba.pose = blockP > 0.05 ? "point_left" : "idle"; // Points LEFT right into Ông's path!
    ba.expression = blockP > 0.05 ? "strain" : "happy";
  } else if (sceneKey === "hook_ruoi") {
    ong.x = 468;
    ong.pose = "idle";
    ong.expression = "happy";
    ong.facing = 1;

    ba.x = 576;
    ba.pose = time < 5.2 ? "point_left" : "idle";
    ba.facing = time < 5.2 ? -1 : 1; // Briefly gestures right toward paddy
    ba.expression = "happy";
  } else if (
    sceneKey === "setup_cutaway" ||
    sceneKey === "setup_burrows" ||
    sceneKey === "mech_shade" ||
    sceneKey === "mech_aerate" ||
    sceneKey === "mech_rice"
  ) {
    // Off-camera during central cutaway focus; positioned solidly on grassy Right Dyke ready for mech_stubble
    ong.x = 1915;
    ong.y = GROUND_Y - 12;
    ong.facing = 1;
    ong.pose = "idle";
    ba.x = 1785;
    ba.y = GROUND_Y;
    ba.facing = 1;
    ba.pose = "idle";
  } else if (sceneKey === "mech_stubble") {
    // 26.18..30.02s: Ông stands solidly on sluice bridge deck cranking gate; Bà stands solidly on grassy Right Dyke!
    const openP = clamp((time - 28.0) / 1.4, 0, 1);
    ong.x = 1915;
    ong.y = GROUND_Y - 12;
    ong.facing = 1;
    ong.pose = openP > 0 && openP < 0.92 ? "crank" : "cheer";
    ong.expression = openP >= 0.92 ? "celebrate" : "happy";

    ba.x = 1785;
    ba.y = GROUND_Y;
    ba.facing = 1;
    ba.pose = openP >= 0.92 ? "clap" : "idle";
  } else if (sceneKey === "mech_calendar" || sceneKey === "mech_emerge") {
    // Safely positioned on Right Dyke (off-frame during wide calendar / center paddy emergence!)
    ong.x = 1915;
    ong.y = GROUND_Y - 12;
    ong.facing = -1;
    ong.pose = sceneKey === "mech_emerge" && time > 35.8 ? "cheer" : "idle";
    ong.expression = sceneKey === "mech_emerge" && time > 35.8 ? "celebrate" : "happy";

    ba.x = 1785;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = sceneKey === "mech_emerge" && time > 36.2 ? "clap" : "idle";
  } else if (sceneKey === "mech_harvest") {
    // 37.69..42.16s: Ông cranks sluice wide open on bridge deck -> celebrates 400-500K/cân harvest beside Bà on dyke!
    const crankP = clamp((time - 37.8) / 0.95, 0, 1);
    ong.x = 1916;
    ong.y = GROUND_Y - 12;
    ong.facing = 1;
    ong.pose = crankP < 0.95 ? "crank" : "cheer";
    ong.expression = crankP >= 0.95 ? "celebrate" : "happy";

    ba.x = 1768;
    ba.y = GROUND_Y;
    ba.facing = 1;
    ba.pose = time > 39.2 ? "clap" : "idle";
    ba.expression = "happy";
  } else if (sceneKey === "twist_strict") {
    // 42.44..46.31s: Bà warns firmly on grassy Right Dyke with Inspector Rươi HUD overhead
    ba.x = 1775;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "point_left"; // Facing -1 + point_left -> points RIGHT sternly at Ông!
    ba.expression = time > 44.5 ? "strain" : "happy";

    ong.x = 1905;
    ong.y = GROUND_Y - 12;
    ong.facing = -1;
    ong.pose = time > 44.8 ? "panic" : "idle";
    ong.expression = time > 44.8 ? "panic" : "happy";
  } else if (sceneKey === "twist_chemical") {
    // 46.29..49.65s: Polluted thought cloud overhead — both Bà & Ông comfortably framed on Right Dyke!
    ba.x = 1755;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "idle";
    ba.expression = "sad";

    ong.x = 1855;
    ong.y = GROUND_Y;
    ong.facing = -1;
    ong.pose = time > 48.2 ? "sad" : "panic";
    ong.expression = time > 48.2 ? "sad" : "panic";
  } else if (sceneKey === "twist_sun") {
    // 49.66..53.59s: Left Bank watch-hut! Ông snoozes flush ON reed mat (y = GROUND_Y + 52) till 51.85s -> bolts up & sprints!
    ba.x = 240;
    ba.facing = 1;
    ba.pose = "idle";
    ba.visible = false;

    if (time < 51.88) {
      // Lying flush directly ON the reed mat with head on straw pillow (ZERO mid-air levitation!)
      ong.x = 456;
      ong.y = GROUND_Y + 54;
      ong.pose = "idle";
      ong.expression = "happy";
      ong.facing = 1;
      ong.bodyTilt = -1.48;
      ong.noShadow = true;
      ong.sleepingOnMat = true;
    } else if (time < 52.38) {
      // Jolts bolt upright in panic as blazing sun blasts down!
      const wakeT = clamp((time - 51.88) / 0.36, 0, 1);
      const wakeP = easeOutBack(wakeT, 1.3);
      ong.x = 456;
      ong.y = lerp(GROUND_Y + 54, GROUND_Y, easeOutQuart(wakeT)) - Math.sin(wakeT * Math.PI) * 26;
      ong.pose = "panic";
      ong.expression = "panic";
      ong.facing = 1;
      ong.bodyTilt = lerp(-1.48, 0, wakeP);
      ong.noShadow = wakeT < 0.7;
    } else {
      // Sprints frantically right carrying bamboo scoop net toward paddy!
      const runP = clamp((time - 52.38) / 1.22, 0, 1);
      ong.x = lerp(456, 865, easeOutCubic(runP));
      ong.y = GROUND_Y;
      ong.pose = "walk";
      ong.expression = "panic";
      ong.facing = 1;
    }
  } else if (sceneKey === "twist_dive") {
    // 53.54..57.41s: Ông arrives on left edge of paddy (x = 595 -> waits on bank edge, or wades to 915? Keep him standing right on bank at x = 605? Wait: camera is at x = 1045..1085!)
    // Let's keep Ông wading knee-deep inside shallow paddy at x = 925 so he is right next to the diving rươi in frame!
    const wadeP = clamp((time - 53.54) / 0.65, 0, 1);
    ong.x = lerp(865, 955, easeOutCubic(wadeP));
    ong.y = lerp(GROUND_Y, PADDY.mudY - 4, easeOutCubic(wadeP));
    ong.noShadow = true;
    ong.facing = 1;

    if (time < 55.35) {
      ong.pose = wadeP < 0.9 ? "walk" : "panic";
      ong.expression = "panic";
    } else if (time < 56.3) {
      // Frantic violent scoop lunge ("ông vớt vội...")
      ong.pose = "cast_net";
      ong.expression = "strain";
    } else {
      // Shocked recoil as rươi splats in net ("vỡ bụng nát bét!")
      ong.pose = "panic";
      ong.expression = "panic";
    }

    // Bà walks smoothly onto Left Bank / shallow edge just left of frame ready for twist_reaction
    ba.x = 765;
    ba.y = PADDY.mudY - 4;
    ba.facing = 1;
    ba.pose = "idle";
    ba.visible = time > 56.5;
  } else if (sceneKey === "twist_reaction") {
    // 57.64..60.83s: Bà shakes head smiling gently beside sheepish Ông holding dripping net
    const stepP = clamp((time - 57.64) / 0.7, 0, 1);
    ba.x = lerp(780, 845, easeOutCubic(stepP));
    ba.y = PADDY.mudY - 4;
    ba.facing = 1;
    ba.pose = stepP < 0.8 ? "idle" : "sad";
    ba.expression = "happy"; // Gentle knowing smile ("cười trừ")

    ong.x = 965;
    ong.y = PADDY.mudY - 4;
    ong.noShadow = true;
    ong.facing = -1;
    ong.pose = "sad";
    ong.expression = "sad";
  } else if (sceneKey === "outro_cycle") {
    // 60.84..65.07s: Wide thriving rice-rươi view — Ông & Bà stand cheerfully on Left Bank!
    ong.x = 535;
    ong.y = GROUND_Y;
    ong.facing = 1;
    ong.pose = "cheer";
    ong.expression = "celebrate";

    ba.x = 450;
    ba.y = GROUND_Y;
    ba.facing = 1;
    ba.pose = "clap";
    ba.expression = "happy";
  } else if (sceneKey === "outro_loop") {
    // 65.34..68.36s: Smoothly return to exact opening pose (Ông at 415 with plow, Bà at 602!)
    const resetP = clamp((time - 65.34) / 1.4, 0, 1);
    ong.x = lerp(510, 415, easeInOutCubic(resetP));
    ong.y = GROUND_Y;
    ong.facing = 1;
    ong.pose = resetP < 0.85 ? "walk" : "idle";
    ong.expression = "happy";

    ba.x = lerp(455, 602, easeInOutCubic(resetP));
    ba.y = GROUND_Y;
    ba.facing = 1;
    ba.pose = "idle";
    ba.expression = "happy";
  }

  return { ong, ba };
}

export function renderScene(ctx, state) {
  const { time, segment, subtitle, isSpeaking, title } = state;
  const sceneKey = segment ? segment.sceneKey : "hook_plow";

  // Dynamic weather & atmospheric light choreography (synchronized Sun + Clouds + Mood Tint!)
  // 1. Cozy twilight/night during twist_sun (49.65..51.82s) until blazing morning sun blasts at 51.85s!
  const nightMix =
    smoothstep(49.65, 50.1, time) * (1 - smoothstep(51.65, 52.0, time)) * 0.62;
  // 2. Autumn heo may overcast during mech_calendar (30.0..33.8s) — hides Sun completely!
  const heoMayMix =
    smoothstep(30.05, 30.6, time) * (1 - smoothstep(33.4, 33.9, time));
  // 3. Blazing hot sun during mech_shade (14.97..18.35s) AND morning wake/dive (51.82..57.4s)!
  const summerSunMix =
    smoothstep(14.95, 15.45, time) * (1 - smoothstep(18.0, 18.4, time));
  const morningBlazeMix =
    smoothstep(51.8, 52.15, time) * (1 - smoothstep(57.1, 57.6, time));
  const blazingSun = Math.max(summerSunMix, morningBlazeMix);

  const theme = getTheme(nightMix);

  // Continuous 1-track camera + targeted comic impact shakes
  const cam = evaluateCameraTrack(time);
  if (time >= 2.82 && time <= 3.16) {
    cam.shake = 5.5 * (1 - (time - 2.82) / 0.34);
  } else if (time >= 56.34 && time <= 56.78) {
    cam.shake = 7.5 * (1 - (time - 56.34) / 0.44);
  }

  // Rice crop lifecycle across the story
  let riceStage = "stubble";
  let riceGrowth = 1.0;
  if (time < 7.75 || time >= 66.2) {
    riceStage = "stubble";
  } else if (time < 22.44) {
    riceStage = "green";
    riceGrowth = easeOutBack(clamp((time - 7.75) / 1.15, 0, 1), 1.25);
    // Extra vigorous lush boost during mech_aerate!
    if (time >= 19.8) {
      riceGrowth = lerp(1.0, 1.12, smoothstep(19.8, 22.1, time));
    }
  } else if (time < 26.18) {
    riceStage = "golden";
    riceGrowth = 1.1;
  } else if (time < 60.84) {
    riceStage = "stubble";
  } else {
    // Outro cycle shows thriving golden-green rice field again!
    riceStage = time > 63.4 ? "golden" : "green";
    riceGrowth = easeOutBack(clamp((time - 60.84) / 0.75, 0, 1), 1.2);
  }

  // Tidal water levels & wooden sluice gate choreography
  let gateOpen = 0;
  let flowDir = 0;
  let paddyWaterY = 752;
  let riverWaterY = 760;

  if (sceneKey === "mech_stubble") {
    gateOpen = clamp((time - 28.05) / 0.55, 0, 1) * 0.88;
    flowDir = -1; // Brackish river tide streams IN to nourish mud!
    riverWaterY = 744;
    paddyWaterY = lerp(758, 744, smoothstep(28.2, 29.9, time));
  } else if (sceneKey === "mech_calendar") {
    gateOpen = 0.2; // Closed tight (strictly < 0.22 -> ZERO flow!)
    paddyWaterY = 744;
    riverWaterY = 746;
  } else if (sceneKey === "mech_emerge") {
    // Tide swells up then ebbs right as rươi surge up!
    const swell = smoothstep(33.84, 34.85, time);
    const ebb = smoothstep(34.95, 37.45, time);
    paddyWaterY = 746 - swell * 10 + ebb * 8;
    riverWaterY = 746 - swell * 12 + ebb * 20;
    gateOpen = 0;
  } else if (sceneKey === "mech_harvest") {
    gateOpen = clamp((time - 37.82) / 0.45, 0, 1);
    flowDir = 1; // Paddy drains OUT through sluice into săm net!
    paddyWaterY = lerp(744, 756, smoothstep(38.0, 42.0, time));
    riverWaterY = 768;
  }

  // Rươi emergence & sun-panic dive progression (staggered crisp mini-burst across 54.05..54.82s!)
  let surfaceRuoiProgress = 0;
  let diveProgress = 0;
  let burrowsEmpty = 0;
  if (time >= 35.2 && time < 42.3) {
    surfaceRuoiProgress = clamp((time - 35.2) / 1.65, 0, 1);
    burrowsEmpty = smoothstep(35.6, 36.8, time);
  } else if (time >= 53.3 && time < 57.6) {
    surfaceRuoiProgress = 1.0;
    diveProgress = clamp((time - 54.1) / 0.72, 0, 1);
    burrowsEmpty = 1 - smoothstep(54.25, 54.85, time);
  }

  const { ong, ba } = computeCharacterStates(time, sceneKey, isSpeaking);

  // ==========================================================================
  // SCREEN-SPACE SKY & CELESTIAL (Sun cleanly hidden during autumn heo may!)
  // ==========================================================================
  drawSkyAndCelestial(ctx, theme, time, cam, { sunAlpha: 1 - heoMayMix });

  // ==========================================================================
  // WORLD SPACE (Unified 2D Northern Rice-Rươi Cutaway)
  // ==========================================================================
  applyCamera(ctx, cam, time);

  // Layer 1: Parallax Hills & Atmospheric Northern Village Bamboo Horizon
  drawHills(ctx, theme, cam);
  drawVillageHorizon(ctx, theme, time);

  // Layer 1C: Cozy Watch-Hut on Left Bank (x = 315)
  drawWatchHut(ctx, 315, GROUND_Y, time, {
    showMat: time >= 49.5 && time <= 54.5,
    snoozing: ong.sleepingOnMat,
    lanternGlow: nightMix * 1.4,
  });

  // Layer 2: Back Bunds, Sluice Back Culvert, Water & BACK Rice Stalks (2.5D Layer 1)
  drawNorthernPaddyBack(ctx, theme, time, {
    riceStage,
    riceGrowth,
    windStrength: 1.0 + heoMayMix * 1.8,
    paddyWaterY,
    riverWaterY,
    muddyWater: sceneKey === "mech_stubble" ? 0.5 : 0,
  });

  // Layer 3: Mid-Water Swimming Rươi, Tidal Stream & Conical Săm Net (2.5D Layer 2)
  const showSamNet = sceneKey === "mech_harvest" || (sceneKey === "twist_strict" && time < 43.5);
  const samFullness = clamp((time - 38.6) / 2.2, 0, 1);
  drawMidWaterFlowAndSamNet(ctx, time, {
    paddyWaterY,
    riverWaterY,
    gateOpen,
    flowDir,
    showSamNet,
    samFullness,
    surfaceRuoiProgress,
    diveProgress,
    sunPanic: sceneKey === "twist_dive" && time >= 53.9,
  });

  // Layer 3B: Sluice Front Gate Planks, Timber Posts & Catwalk Deck
  // (Drawn AFTER streaming rươi so worms pass strictly THROUGH culvert, and BEFORE Ông so he stands cleanly ON TOP of deck!)
  drawNorthernSluiceFront(ctx, theme, time, { gateOpen });

  // Layer 4: Characters (Ông & Bà) + Foreground Props (Plow, Scoop Net, Baskets, Cash)
  if (ba.visible) {
    drawGrandmother(ctx, ba.x, ba.y, time, ba);
  }

  // Harvest woven basket & 400–500K cash stack sitting 100% grounded on grassy Right Dyke cleanly separated from Bà!
  if (sceneKey === "mech_harvest" || sceneKey === "twist_strict") {
    const bPop = easeOutBack(clamp((time - 39.05) / 0.36, 0, 1), 1.45);
    if (bPop > 0.02) {
      drawRuoiBasket(ctx, 1712, GROUND_Y - 12, 1.05 * bPop, {
        time,
        fullness: 1.0,
        label: "RƯƠI TƯƠI",
      });
    }
    if (sceneKey === "mech_harvest" && time >= 40.15) {
      const cashP = easeOutQuart(clamp((time - 40.15) / 0.42, 0, 1));
      drawMoneyStack(ctx, 1844, GROUND_Y - 4, cashP * 0.85, 0);
      drawBanknotes(ctx, time, clamp((time - 40.25) / 1.6, 0, 1));
    }
  }

  // Empty basket beside Bà in twist_reaction
  if (sceneKey === "twist_reaction") {
    drawRuoiBasket(ctx, 888, PADDY.mudY - 12, 0.95, { time, empty: true, label: "TRỐNG!" });
  }

  if (ong.visible) {
    // Cozy small quilt blanket draped flush over snoozing Ông on reed mat!
    drawGrandfather(ctx, ong.x, ong.y, time, ong);
    if (ong.sleepingOnMat) {
      ctx.save();
      ctx.fillStyle = "#5B8FA8";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = STROKE_W;
      ctx.beginPath();
      ctx.roundRect(ong.x - 18, GROUND_Y - 32, 54, 21, 9);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Wooden hand plow carried by Ông in hook_plow & outro_loop (bounces cleanly left of Ông, never covering his face or hut!)
    if (sceneKey === "hook_plow" || (sceneKey === "hook_ruoi" && time < 4.8) || sceneKey === "outro_loop") {
      const blockP = sceneKey === "hook_plow" ? clamp((time - 2.81) / 0.34, 0, 1) : 0;
      const px = ong.x + 22 - easeOutQuart(blockP) * 74;
      const py = ong.y - 46 - Math.sin(blockP * Math.PI) * 22;
      const pang = lerp(-0.14, -0.52, easeOutQuart(blockP));
      drawHandPlow(ctx, px, py, {
        angle: pang,
        scale: 0.9,
        showTag: true,
        crossedOut: blockP > 0.55 || sceneKey === "hook_ruoi",
      });
    }

    // Long bamboo scoop net (vợt rươi) held by Ông in twist_sun, twist_dive & twist_reaction!
    if (
      (sceneKey === "twist_sun" && time >= 52.35) ||
      sceneKey === "twist_dive" ||
      sceneKey === "twist_reaction"
    ) {
      const lunge = sceneKey === "twist_dive" ? clamp((time - 55.45) / 0.32, 0, 1) : 0;
      const splatP = sceneKey === "twist_dive" ? clamp((time - 56.32) / 0.26, 0, 1) : 0;
      const sx = ong.x + (ong.facing === 1 ? 38 + lunge * 24 : -34);
      const sy = ong.y - 68 + lunge * 10;
      const sang =
        sceneKey === "twist_reaction"
          ? 2.65
          : ong.facing === 1
            ? lerp(-0.32, 0.14, easeOutQuart(lunge))
            : 2.5;
      drawScoopNet(ctx, sx, sy, { angle: sang, scale: 1.05, splatP, time });
    }
  }

  // Layer 6: FRONT Rice Clumps (2.5D Layer 3), Translucent Water, 3-Tier Cutaway Earth & Underground Burrows!
  drawPaddyFrontAndCutaway(ctx, theme, time, {
    riceStage,
    riceGrowth,
    windStrength: 1.0 + heoMayMix * 1.8,
    sparkleRice: sceneKey === "mech_rice" || sceneKey === "outro_cycle",
    paddyWaterY,
    riverWaterY,
    coolShadeAura: summerSunMix,
    aerateActive: sceneKey === "mech_aerate",
    sleepingBurrows: sceneKey === "setup_burrows" || sceneKey === "setup_cutaway" || sceneKey === "mech_shade",
    burrowsEmpty,
    burrowTreasureGlow:
      sceneKey === "setup_cutaway" ? smoothstep(9.6, 11.1, time) : 0,
    sunPanicDive: diveProgress,
  });

  // Layer 6B: Surface-breaking rươi highlight pass so emerging/diving worms pop crisply over water surface!
  if (surfaceRuoiProgress > 0.08 && diveProgress < 0.85) {
    drawMidWaterFlowAndSamNet(ctx, time, {
      paddyWaterY,
      riverWaterY,
      gateOpen: 0,
      flowDir: 0,
      showSamNet: false,
      samFullness: 0,
      surfaceRuoiProgress,
      diveProgress,
      sunPanic: sceneKey === "twist_dive" && time >= 53.9,
    });
  }

  // Wooden field sign planted cleanly on Left Bank grass (strictly above subtitle zone, hidden when title matches!)
  if (time >= 4.0 && time < 7.6) {
    drawWoodenSign(ctx, 515, GROUND_Y - 12, "RUỘNG RƯƠI", "wood");
  }

  ctx.restore();

  // ==========================================================================
  // SCREEN-SPACE ATMOSPHERE, MOOD TINTS, HUDS & TYPOGRAPHY
  // ==========================================================================

  // Blazing summer / morning heat rays + warm color grading
  if (blazingSun > 0.02) {
    drawBlazingSunRays(ctx, time, blazingSun);
    applyMoodTint(ctx, "warm", 0.52 * blazingSun);
  }

  // Autumn "gió heo may" wind ribbons, clouds & cool color grading
  if (heoMayMix > 0.02) {
    drawHeoMayWind(ctx, time, heoMayMix);
    applyMoodTint(ctx, "cool", 0.36 * heoMayMix);
  }

  // HUD 1: Rice Bowl Magnifying Glass in mech_rice (22.46..26.16s — Unified Group Exit!)
  if (time >= 22.46 && time <= 26.2) {
    const inP = easeOutBack(clamp((time - 22.46) / 0.34, 0, 1), 1.4);
    const outT = smoothstep(25.84, 26.18, time);
    const gScale = inP * lerp(1.0, 0.86, outT);
    const gAlpha = clamp((time - 22.46) / 0.2, 0, 1) * (1 - outT);
    const modeT = clamp((time - 22.5) / (26.0 - 22.5), 0, 1);

    applyMoodTint(ctx, "hud_dim", 0.78 * gAlpha);
    drawRiceBowlMagnifierHUD(ctx, time, modeT, gScale, gAlpha);
  }

  // HUD 2: Lunar Calendar Card in mech_calendar (30.25..33.78s — Unified Group Exit!)
  if (time >= 30.25 && time <= 33.8) {
    const inP = easeOutBack(clamp((time - 30.25) / 0.32, 0, 1), 1.35);
    const outT = smoothstep(33.42, 33.78, time);
    const gScale = inP * lerp(1.0, 0.86, outT);
    const gAlpha = clamp((time - 30.25) / 0.2, 0, 1) * (1 - outT);
    const prog = clamp((time - 30.3) / (33.5 - 30.3), 0, 1);

    applyMoodTint(ctx, "hud_dim", 0.62 * gAlpha);
    drawLunarCalendarHUD(ctx, time, prog, gScale, gAlpha);
  }

  // HUD 3: Inspector Rươi Medallion Badge in twist_strict (42.5..46.28s — Unified Group Exit!)
  if (time >= 42.5 && time <= 46.3) {
    const inP = easeOutBack(clamp((time - 42.5) / 0.32, 0, 1), 1.45);
    const outT = smoothstep(45.95, 46.28, time);
    const gScale = inP * lerp(1.0, 0.85, outT);
    const gAlpha = clamp((time - 42.5) / 0.2, 0, 1) * (1 - outT);
    const prog = clamp((time - 42.55) / (46.0 - 42.55), 0, 1);

    applyMoodTint(ctx, "hud_dim", 0.65 * gAlpha);
    drawInspectorBadgeHUD(ctx, time, prog, gScale, gAlpha);
  }

  // HUD 4: Polluted Chemical Cloud Thought-Bubble in twist_chemical (46.32..49.64s — Unified Group Exit!)
  if (time >= 46.32 && time <= 49.66) {
    const inP = easeOutBack(clamp((time - 46.32) / 0.32, 0, 1), 1.4);
    const outT = smoothstep(49.3, 49.64, time);
    const gScale = inP * lerp(1.0, 0.86, outT);
    const gAlpha = clamp((time - 46.32) / 0.2, 0, 1) * (1 - outT);
    const prog = clamp((time - 46.35) / (49.35 - 46.35), 0, 1);

    applyMoodTint(ctx, "polluted", 0.55 * gAlpha);
    applyMoodTint(ctx, "hud_dim", 0.55 * gAlpha);
    drawChemicalThoughtBubble(ctx, time, prog, gScale, gAlpha);
  }

  // HUD 5: 4-Node Circular Ecosystem Diagram in outro_cycle (60.84..65.25s — Unified Group Exit!)
  if (time >= 60.84 && time <= 65.28) {
    const inAlpha = smoothstep(60.84, 61.12, time);
    const outT = smoothstep(64.7, 65.25, time);
    const closeAlpha = inAlpha * (1 - outT);
    const closeScale = lerp(1.0, 0.82, easeInOutCubic(outT));

    applyMoodTint(ctx, "hud_dim", 0.44 * closeAlpha);
    // Exact word timestamps: Lúa@60.84, rạ@62.00, rươi@62.90, bùn@63.81
    drawRuoiCycleDiagramHUD(ctx, time, [60.84, 62.0, 62.9, 63.81], closeScale, closeAlpha);
  }

  // Top Kinetic Title & Bottom Subtitle
  if (title && segment) {
    drawKineticTitle(ctx, title, time, segment.end);
  }
  if (subtitle) {
    drawSubtitle(ctx, subtitle);
  }
}
