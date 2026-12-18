import {
  GROUND_Y,
  getTheme,
  applyMoodTint,
} from "../../../src/theme/palette.js";
import {
  clamp,
  lerp,
  smoothstep,
  easeOutQuart,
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
  PIGPEN_1,
  PIGPEN_2,
  drawVillageBackdrop,
  drawTofuWorkshopBackdrop,
  drawTofuWorkshopForeground,
  drawHandScoopOkara,
  drawFeedCookingPot,
  drawPigpen,
  drawPurpleViruses,
  drawGrandsonWorker,
  drawTofuShoulderPole,
  drawTofuWorkshopTerrain,
  drawGoldCoinsBurst,
  drawGoldCoinPileAtFeet,
  drawClosedLoopWorldOverlay,
  drawSixCoinsDeductionGag,
  drawQuestionThoughtBubble,
  drawNightStarsMoonTofu,
} from "./props_custom.js";

function computeCharacterStates(time, sceneKey, isSpeaking) {
  // Default Hook formation: Bà stands LEFT (1018), Ông stands RIGHT (1105, closer to pigpen!)
  // -> Ông points cleanly RIGHT toward the pigs without EVER crossing Bà's head!
  let ong = {
    x: 1105,
    y: GROUND_Y,
    pose: "idle",
    expression: "happy",
    facing: 1,
    isSpeaking,
    hat: false,
    visible: true,
  };
  let ba = {
    x: 1018,
    y: GROUND_Y,
    pose: "idle",
    expression: "happy",
    facing: 1,
    isSpeaking: false,
    visible: true,
  };

  if (sceneKey === "hook_pig") {
    ba.x = 1018;
    ba.pose = time > 1.3 ? "clap" : "idle";
    ba.facing = 1;
    ong.x = 1105;
    ong.pose = time > 0.7 ? "point_right" : "idle";
    ong.facing = 1;
  } else if (sceneKey === "grind_boil" || sceneKey === "curdle_press") {
    if (time < 4.45) {
      // Action 1 (`03.0-04.45s`): Ông behind/beside stone grinder gripping orbiting wooden crank! Bà calmly watching left!
      ong.x = 862;
      ong.pose = "custom_arms";
      ong.facing = -1;
      ong.expression = "happy";
      ba.x = 758;
      ba.pose = "idle";
      ba.facing = 1;
      ba.expression = "happy";
    } else if (time < 6.08) {
      // Action 2 (`04.45-06.08s`): Ông IMMEDIATELY drops arm to `idle` nodding warmly at Bà; Bà grips hanging straining bag!
      ong.x = 856;
      ong.pose = "idle";
      ong.facing = -1;
      ong.expression = "happy";
      ba.x = 772;
      ba.pose = "custom_arms";
      ba.facing = -1;
      ba.expression = "happy";
    } else if (time < 7.68) {
      // Action 3 (`06.08-07.68s`): Bà stands cleanly right (`794`) tilting red ladle 0° -> -48° so arm stays 100% clear of face!
      ba.x = lerp(772, 794, smoothstep(6.05, 6.28, time));
      ba.pose = "custom_arms";
      ba.facing = -1;
      ba.expression = time >= 7.0 ? "celebrate" : "happy";
      ong.x = lerp(862, 906, smoothstep(7.32, 7.68, time));
      ong.pose = "idle";
      ong.facing = -1;
      ong.expression = "happy";
    } else if (time < 8.88) {
      // Action 4A-B (`07.68-08.88s`): Ông stands directly BEHIND wooden press bench pushing BOTH hands 20px down onto heavy stone!
      const pressDown = smoothstep(7.85, 8.55, time);
      ong.x = 906;
      ong.y = GROUND_Y + pressDown * 6.5;
      ong.pose = "custom_arms";
      ong.facing = 1;
      ong.expression = time >= 7.82 && time <= 8.75 ? "strain" : "happy";
      ba.x = 778;
      ba.pose = "idle";
      ba.facing = 1;
      ba.expression = "happy";
    } else {
      // Action 4C (`08.88-09.86s`): Mold retracts -> gleaming square tofu stack pops up -> Ông beams pointing proudly!
      ong.x = lerp(906, 956, smoothstep(8.88, 9.18, time));
      ong.y = GROUND_Y;
      ong.pose = "point_right"; // facing -1 flips point_right cleanly LEFT onto the gleaming tofu stack!
      ong.facing = -1;
      ong.expression = "celebrate";
      ba.x = 778;
      ba.pose = "clap";
      ba.facing = 1;
      ba.expression = "happy";
    }
  } else if (sceneKey === "thin_margin") {
    // Item 6: 10.0..11.18s ("Nhưng gánh ra chợ bán" — 6 coins appear): confident happy Ông carrying tofu pole & smiling Bà!
    // From 11.18s onward (coins fly off into TIỀN ĐẬU & TIỀN CỦI): BOTH Ông & Bà drop into dismay clutching heads!
    if (time < 11.18) {
      ong.x = lerp(990, 1028, smoothstep(10.0, 11.15, time));
      ong.pose = "walk";
      ong.expression = "happy";
      ong.facing = 1;
      ba.x = 1122;
      ba.pose = "clap";
      ba.expression = "happy";
      ba.facing = -1;
    } else {
      // Dejected slumped-shoulder posture (`slump` — totally distinct from `panic` head-clutch!)
      ong.x = 1020;
      ong.pose = "slump";
      ong.expression = "sad";
      ong.facing = 1;
      ba.x = 1122;
      ba.pose = "slump";
      ba.expression = "sad";
      ba.facing = -1;
    }
  } else if (sceneKey === "okara_pile") {
    // Item 5: BOTH Ông AND Bà inside the 1.56x close-up frame holding their noses squinting at rotting green okara!
    ong.x = 1048;
    ong.pose = time > 15.2 ? "hold_nose" : "point_right";
    ong.expression = time > 15.2 ? "panic" : "sad";
    ong.facing = -1;
    ba.x = 1122;
    ba.pose = time > 15.3 ? "hold_nose" : "sad";
    ba.expression = time > 15.3 ? "sad" : "sad";
    ba.facing = -1;
  } else if (sceneKey === "raw_bellyache") {
    if (time < 20.15) {
      // Compact realistic scoop locked to Bà's forward hand right at Pigpen 1 left edge!
      ba.x = 1184;
      ba.pose = "hold_tool";
      ba.facing = 1;
      ong.x = 1085;
      ong.pose = "idle";
      ong.facing = 1;
    } else {
      // Item 6: BOTH Ông & Bà CLUTCHING THEIR HEADS IN TERROR (`pose: "sad"` + `expression: "panic"`, ZERO V-arms!)
      ba.x = 1176;
      ba.pose = "sad";
      ba.expression = "panic";
      ba.facing = 1;
      ong.x = 1484;
      ong.pose = "sad";
      ong.expression = "panic";
      ong.facing = -1;
    }
  } else if (sceneKey === "cook_mix") {
    // Zoom close-up on Courtyard Feed Pot (`1082`) with `CÁM` sack & fresh green veggies!
    ong.x = 1004;
    ong.pose = "point_right";
    ong.facing = 1;
    ba.x = 1160;
    ba.pose = "point_left";
    ba.facing = 1;
  } else if (sceneKey === "pigs_profit") {
    // 25.0..26.5s: Ông & Bà cleanly flanking huge inflated pigs; 26.5+s: Both stand left cheering as gold arcs into mound at feet (`1262`, ZERO face overlap!)
    ong.x = time >= 26.5 ? 1106 : 1158;
    ong.pose = time >= 26.5 ? "cheer" : "point_right";
    ong.expression = "celebrate";
    ong.facing = 1;
    ba.x = time >= 26.5 ? 1178 : 1492;
    ba.pose = "clap";
    ba.expression = "happy";
    ba.facing = time >= 26.5 ? 1 : -1;
  } else if (sceneKey === "greedy_expand") {
    ong.x = 1165;
    ong.pose = "point_right";
    ong.expression = "celebrate";
    ong.facing = 1;
    ba.visible = false;
  } else if (sceneKey === "manure_ditch") {
    ong.x = 1766;
    ong.pose = "hold_nose";
    ong.expression = "sad";
    ong.facing = 1;
    ba.visible = false;
  } else if (sceneKey === "kids_dig_biogas") {
    ong.x = 1168;
    ong.pose = "point_right";
    ong.facing = 1;
    ba.x = 1232;
    ba.pose = "clap";
    ba.facing = 1;
  } else if (sceneKey === "biogas_bacteria") {
    // Tight 1.60x underground dome close-up — keep edges 100% clean!
    ong.visible = false;
    ba.visible = false;
  } else if (sceneKey === "blue_flame") {
    ba.x = 788;
    ba.pose = "clap";
    ba.expression = "happy";
    ba.facing = -1;
    ong.x = 868;
    ong.pose = "point_right";
    ong.expression = "celebrate";
    ong.facing = -1;
  } else if (sceneKey === "cook_tomorrow") {
    if (time < 44.65) {
      // Item 9: "Mà lửa đó nấu gì?" — BOTH Ông & Bà scratching heads thinking under giant golden `?`!
      ba.x = 790;
      ba.pose = "think";
      ba.expression = "happy";
      ba.facing = -1;
      ong.x = 870;
      ong.pose = "think";
      ong.expression = "happy";
      ong.facing = -1;
    } else {
      // "Nấu chính nồi đậu sáng mai!" — Both cheering joyfully beside vigorously boiling morning cauldron!
      ba.x = 790;
      ba.pose = "clap";
      ba.expression = "happy";
      ba.facing = -1;
      ong.x = 870;
      ong.pose = "cheer";
      ong.expression = "celebrate";
      ong.facing = -1;
    }
  } else if (sceneKey === "closed_loop" || sceneKey === "zero_waste") {
    ba.x = 1025;
    ba.pose = "clap";
    ba.expression = "happy";
    ba.facing = 1;
    ong.x = 1108;
    ong.pose = "point_right";
    ong.expression = "celebrate";
    ong.facing = 1;
  } else if (sceneKey === "swine_fever") {
    // Item 11: BOTH Ông & Bà CLUTCHING HEADS in panic as purple viruses empty the pigpen!
    ong.x = 1168;
    ong.pose = "sad";
    ong.expression = "panic";
    ong.facing = 1;
    ba.x = 1488;
    ba.pose = "sad";
    ba.expression = "panic";
    ba.facing = -1;
  } else if (sceneKey === "carry_tofu") {
    // Bright sunlit daylight! Ông walks across yard carrying tofu shoulder pole while Pigpen STAYS EMPTY!
    ong.x = lerp(1025, 1148, smoothstep(53.95, 56.1, time));
    ong.pose = "walk";
    ong.expression = "happy";
    ong.facing = 1;
    ba.x = 950;
    ba.pose = "clap";
    ba.expression = "celebrate";
    ba.facing = 1;
  } else if (sceneKey === "final_wisdom") {
    // Seamless loop gliding right back to exact Frame 0 positions (Bà=1018, Ông=1105)!
    ong.x = lerp(1148, 1105, smoothstep(56.4, 58.5, time));
    ong.pose = time < 57.6 ? "walk" : "idle";
    ong.expression = "happy";
    ong.facing = 1;
    ba.x = lerp(950, 1018, smoothstep(56.4, 58.5, time));
    ba.pose = "idle";
    ba.expression = "happy";
    ba.facing = 1;
  }

  return { ong, ba };
}

export function renderScene(ctx, state) {
  const { time, segment, subtitle, isSpeaking, title } = state;
  const sceneKey = segment ? segment.sceneKey : "hook_pig";

  // 1. PRE-DAWN NIGHT SKY ("Gà chưa gáy!" 2.75..4.65s) + CAMERA TRACK & IMPACT SHAKES
  const nightMix =
    smoothstep(2.7, 3.05, time) * (1 - smoothstep(4.2, 4.75, time)) * 0.82;
  const theme = getTheme(nightMix);
  const cam = evaluateCameraTrack(time);

  if (time >= 20.6 && time <= 21.1) {
    cam.shake = Math.max(cam.shake || 0, 5.5);
  }
  if (time >= 51.6 && time <= 52.1) {
    cam.shake = Math.max(cam.shake || 0, 6.0);
  }

  // 2. CONTINUOUS PROP-DRIVEN WORLD STATES
  const roosterSleep = time >= 2.7 && time < 4.55;
  // Strictly lock `grinding` to `grind_boil` (`3.16+`) when Ông is actually standing beside the stone grinder (ZERO rubber arm!)
  const grinding = sceneKey === "grind_boil" && time >= 3.16 && time < 4.45;
  const blueFlameOn = smoothstep(41.0, 41.55, time);
  const firewoodOn = time >= 4.45 && time < 41.2 ? 1.0 - blueFlameOn : 0.0;
  const strainBagP =
    smoothstep(4.45, 4.62, time) * (1 - smoothstep(5.96, 6.1, time));
  const redLadleP =
    smoothstep(6.08, 6.22, time) * (1 - smoothstep(7.52, 7.68, time));
  const pourTiltRad =
    -0.84 *
    smoothstep(6.25, 6.62, time) *
    (1 - 0.72 * smoothstep(7.02, 7.45, time));
  const pourStreamP =
    smoothstep(6.26, 6.38, time) * (1 - smoothstep(6.98, 7.12, time));
  const curdleP =
    smoothstep(6.96, 7.48, time) * (1 - smoothstep(9.8, 10.2, time));
  const pressMoldP =
    smoothstep(7.65, 7.78, time) * (1 - smoothstep(8.8, 8.92, time));
  const pressDownP = smoothstep(7.85, 8.55, time);
  const wheyStreamP =
    smoothstep(8.3, 8.46, time) * (1 - smoothstep(8.76, 8.88, time));
  const tofuRevealP =
    time < 3.0 ? 1.0 : clamp((time - 8.9) / 0.34, 0, 1);
  const showTofuSlabs = time < 3.0 || time >= 8.9;
  const vigorousBoil = smoothstep(44.65, 45.0, time) * (1 - smoothstep(46.2, 46.5, time));

  const okaraPile =
    time < 14.3
      ? 0.48
      : time < 22.8
        ? lerp(0.48, 1.2, smoothstep(14.3, 15.5, time))
        : lerp(1.2, 0.35, smoothstep(22.8, 24.4, time));
  const okaraRot =
    smoothstep(15.2, 16.5, time) * (1 - smoothstep(18.5, 19.3, time));

  const feedPotP =
    smoothstep(22.65, 23.05, time) * (1 - smoothstep(24.75, 25.1, time));

  // Pigpen State Machine (100% logical continuity — sold = empty, swine fever = virus -> dying -> empty THROUGH 57.0s!)
  let pigMode = "happy";
  let inflateP = 0;
  let ghostP = 0;
  if (time >= 20.15 && time < 22.65) {
    pigMode = "poisoned"; // Vivid toxic green, X eyes, flipped upside-down!
  } else if (time >= 25.0 && time < 26.5) {
    pigMode = "inflate"; // Inflating visibly 1.0 -> 1.44x!
    inflateP = clamp((time - 25.05) / 1.05, 0, 1);
  } else if (time >= 26.5 && time < 28.55) {
    pigMode = "empty_sold"; // SOLD! Clean empty pen while coins pile at feet!
  } else if (time >= 51.45 && time < 53.05) {
    pigMode = "dying"; // Green X-eyed pigs dissolving into dashed ghosts!
    ghostP = clamp((time - 51.55) / 1.45, 0, 1);
  } else if (time >= 53.05 && time < 53.95) {
    pigMode = "empty_fever"; // Stark empty pen with cobweb!
  } else if (time >= 53.95 && time < 57.15) {
    // Item 11: STRICTLY EMPTY pen throughout 54..57s while Ông carries tofu shoulder pole!
    pigMode = "empty_sold";
  }

  const pen2Reveal =
    time >= 28.6 && time < 42.0
      ? clamp((time - 28.6) / 0.55, 0, 1)
      : time >= 42.0
        ? 1 - smoothstep(42.0, 43.0, time)
        : 0;

  const manurePile =
    time >= 29.65 && time < 36.8
      ? smoothstep(29.65, 31.0, time) * (1 - smoothstep(35.8, 36.8, time)) * 1.18
      : 0;
  const manureStink =
    smoothstep(30.3, 31.3, time) * (1 - smoothstep(35.6, 36.5, time));
  const ditchPolluted =
    smoothstep(31.5, 32.3, time) * (1 - smoothstep(36.4, 37.8, time));
  const manureRunoff =
    smoothstep(30.9, 31.9, time) * (1 - smoothstep(35.8, 36.8, time));

  const biogasDigP = smoothstep(33.25, 35.65, time);
  const biogasFadeOut = 1 - smoothstep(57.2, 58.4, time);
  const diggingActive = sceneKey === "kids_dig_biogas";
  const manureDropping = smoothstep(35.8, 36.3, time) * (1 - smoothstep(39.4, 39.8, time));
  const gasFlowActive = smoothstep(39.4, 40.3, time) * (1 - smoothstep(57.2, 58.4, time));

  const closedLoopStage =
    time >= 46.5 && time <= 51.35
      ? time < 47.4
        ? 1
        : time < 48.2
          ? 2
          : 3
      : 0;

  const virusP =
    smoothstep(51.4, 51.75, time) * (1 - smoothstep(52.85, 53.35, time));
  // Monotonically growing coin mound at feet (NEVER shrinks to 3 coins while coins still fall!)
  const coinPileBuildP = smoothstep(26.52, 27.45, time);
  const coinPileFadeOutA = 1 - smoothstep(28.32, 28.58, time);

  const { ong, ba } = computeCharacterStates(time, sceneKey, isSpeaking);

  // ==========================================================================
  // SCREEN-SPACE SKY, SUN & PRE-DAWN NIGHT STARS/CRESCENT MOON (`00:03`)
  // ==========================================================================
  drawSkyAndCelestial(ctx, theme, time, cam, {
    sunAlpha: clamp(1 - nightMix * 1.35, 0, 1),
  });
  drawNightStarsMoonTofu(ctx, time, nightMix);

  // ==========================================================================
  // WORLD SPACE (Compressed Northern Tofu Workshop + Pigpens + Biogas + Ditch)
  // ==========================================================================
  applyCamera(ctx, cam, time);

  // Layer 1: Parallax Hills & Lush Village Banana/Shrub Backdrop + Bamboo Fence
  drawHills(ctx, theme, cam);
  drawVillageBackdrop(ctx, time);

  // Layer 2: Unified Cutaway Soil + Shovel-Dug Brick Biogas Pit + Single Clean Pipe + Black Ditch with Tilted Dead Fish
  drawTofuWorkshopTerrain(ctx, theme, time, {
    biogasDigP,
    biogasFadeOut,
    diggingActive,
    manureDropping,
    gasFlowActive,
    ditchPolluted,
    manureRunoff,
  });

  // Layer 3A: Tofu Workshop Backdrop (wall, roof, sleeping rooster, okara pile — BEHIND Ông & Bà!)
  drawTofuWorkshopBackdrop(ctx, time, {
    roosterSleep,
    okaraPile,
    okaraRot,
  });
  drawFeedCookingPot(ctx, time, feedPotP);
  drawPigpen(ctx, PIGPEN_1.x, PIGPEN_1.w, time, {
    revealP: 1.0,
    pigMode,
    inflateP,
    ghostP,
    manurePile,
    stinkMix: manureStink,
  });
  drawPigpen(ctx, PIGPEN_2.x, PIGPEN_2.w, time, {
    revealP: pen2Reveal,
    pigMode: pigMode === "dying" || pigMode === "empty_fever" ? "empty_fever" : pigMode,
    inflateP,
    ghostP,
    manurePile: manurePile * 0.9,
    stinkMix: manureStink,
  });

  // Layer 4: Secondary Character (Grandson digging Biogas) & Purple Swine-Fever Virus Swarm!
  if (sceneKey === "kids_dig_biogas") {
    drawGrandsonWorker(ctx, 1488, GROUND_Y, time, true);
  }
  drawPurpleViruses(ctx, PIGPEN_1.x, time, virusP);

  // Layer 5: Brand Mascots (Ông & Bà standing cleanly BEHIND kitchen stove/grinder/press bench!)
  if (ba.visible) {
    drawGrandmother(ctx, ba.x, ba.y, time, ba);
  }
  if (ong.visible) {
    drawGrandfather(ctx, ong.x, ong.y, time, ong);
  }

  // Layer 5B: Tofu Workshop Foreground Stations + Locked Foreground Hands/Tools IN FRONT of Ông & Bà!
  drawTofuWorkshopForeground(ctx, time, {
    grinding,
    firewoodOn,
    blueFlameOn,
    strainBagP,
    redLadleP,
    pourTiltRad,
    pourStreamP,
    curdleP,
    vigorousBoil,
    pressMoldP,
    pressDownP,
    wheyStreamP,
    tofuRevealP,
    showTofuSlabs,
    ong,
    ba,
  });

  // Layer 6: Hand-Held Props, Stable Feet Coin Mound & Hook Coins (ZERO face overlap!)
  if (sceneKey === "raw_bellyache" && time < 20.15) {
    drawHandScoopOkara(ctx, ba.x, ba.y, PIGPEN_1.x - 86, time, true);
  }
  if (sceneKey === "carry_tofu" || (sceneKey === "thin_margin" && time < 11.18)) {
    drawTofuShoulderPole(ctx, ong.x, ong.y, time);
  }
  if (coinPileBuildP > 0.02 && coinPileFadeOutA > 0.02) {
    drawGoldCoinPileAtFeet(ctx, 1262, GROUND_Y, coinPileBuildP, coinPileFadeOutA, time, PIGPEN_1.x + 28);
  }
  drawGoldCoinsBurst(
    ctx,
    PIGPEN_1.x,
    GROUND_Y - 125,
    time,
    sceneKey === "hook_pig" && time > 0.75
  );

  // Layer 7: World-Anchored Closed-Loop Arrows (`BÃ ĐẬU -> PHÂN -> KHÍ ĐỐT`, ONE single cyan pipe!)
  drawClosedLoopWorldOverlay(ctx, time, closedLoopStage);

  ctx.restore();

  // ==========================================================================
  // SCREEN-SPACE MOOD TINTS, PROP-DRIVEN GAGS & BOLD KINETIC TYPOGRAPHY
  // (ZERO duplicate `drawStampBadge` repeating Top Titles!)
  // ==========================================================================
  if (ditchPolluted > 0.1 || manureStink > 0.25) {
    applyMoodTint(ctx, "polluted", 0.26 * Math.max(ditchPolluted, manureStink));
  }
  if (sceneKey === "raw_bellyache" && time >= 20.3) {
    applyMoodTint(ctx, "danger", 0.18 * smoothstep(20.3, 20.8, time));
  }
  if (sceneKey === "swine_fever") {
    applyMoodTint(ctx, "danger", 0.28 * smoothstep(51.4, 51.9, time));
  }

  // Comedy Gag 1: 6-Gold-Coin Deduction (`thin_margin`, 10.34..14.00s — replaces dry 3-bar chart!)
  if (time >= 10.34 && time <= 14.02) {
    const outA = 1 - smoothstep(13.7, 14.02, time);
    drawSixCoinsDeductionGag(ctx, time, time - 10.34, outA);
  }

  // Comedy Gag 2: Giant Bouncing Golden `?` Bubble (`cook_tomorrow`, 43.55..44.75s — "Mà lửa đó nấu gì?")
  if (time >= 43.55 && time <= 44.78) {
    const popP =
      clamp((time - 43.55) / 0.28, 0, 1) * (1 - smoothstep(44.5, 44.78, time));
    drawQuestionThoughtBubble(ctx, time, popP);
  }

  // Top Bold Sky-Centered Kinetic Title & Bottom Clean Subtitle
  if (title && segment) {
    drawKineticTitle(ctx, title, time, segment.end);
  }
  if (subtitle) {
    drawSubtitle(ctx, subtitle);
  }
}
