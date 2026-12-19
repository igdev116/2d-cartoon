import {
  GROUND_Y,
  getTheme,
  applyMoodTint,
  OUTLINE,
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
  drawForegroundCornerFoliage,
} from "../../../src/assets/world.js";
import {
  drawRain,
  drawStormFlash,
  drawDynamicWaterSurface,
  drawLimestoneMountains,
} from "../../../src/assets/effects.js";
import {
  drawGrandfather,
  drawGrandmother,
  drawBentArm,
  getOngShoulderPos,
  getBaShoulderPos,
} from "../../../src/assets/characters.js";
import { evaluateCameraTrack } from "./camera.js";
import {
  CLIFF_SHELTER_X,
  CLIFF_LEDGE_Y,
  FLOAT_X,
  PIG_HOUSE_X,
  drawDrainageCave,
  drawLeftMountainShelter,
  drawGroundVillageElements,
  drawDistantFloatingVillage,
  drawGuidePoles,
  drawFloatingHouseBack,
  drawFloatingHouseFront,
  drawPigChickenFloatingHouse,
  drawPitchingWoodRaft,
  drawDriftingBelongings,
  drawValleyEarth,
  drawEurekaBubble,
  drawWindStreaks,
} from "./props_custom.js";

/**
 * Episode 13 (V2 Studio Polish): Nhà Phao Chống Lũ Tân Hóa (Quảng Bình Cũ)
 * - Uses shared src/assets/effects.js (`drawRain` with clipY, `drawStormFlash`,
 *   `drawDynamicWaterSurface`, `drawWaterSplash`, `drawLimestoneMountains`)
 * - Uses new `crouch_custom` pose for ground-level drum sliding -> ZERO rubber arms!
 * - Dedicated 1.58x Hero Mechanism Snap Close-up directly on the bolted steel sliding collar!
 * - Zero rain under sunny sky (rain strictly 0 from 28.0s onward!)
 */
export function renderScene(ctx, state) {
  const { time, segment, title } = state;

  // --- STRICT WEATHER SYNCHRONIZATION (ZERO rain during sunny scenes!) ---
  let rainIntensity = 0;
  let overcast = 0;
  if (time < 4.55) {
    // Hook: calm post-rain bright flood
    overcast = 0.18;
    rainIntensity = 0;
  } else if (time < 7.8) {
    // Sunny Tân Hóa intro
    overcast = 0;
    rainIntensity = 0;
  } else if (time < 24.8) {
    // Heavy storm & 2010 flood: overcast 0.90+, sunAlpha = 0, full organic rain!
    overcast = smoothstep(7.8, 9.2, time) * 0.94;
    rainIntensity = smoothstep(8.0, 9.6, time);
  } else if (time < 28.0) {
    // Rain tapers out cleanly as Eureka moment breaks through!
    overcast = lerp(0.94, 0.25, smoothstep(24.8, 26.8, time));
    rainIntensity = lerp(0.75, 0.0, smoothstep(24.8, 26.4, time));
  } else {
    // 28.0s -> end: Bright clear sky (ZERO rain!)
    overcast = 0;
    rainIntensity = 0;
  }

  const theme = getTheme(0);
  const sunAlpha = overcast > 0.35 ? 0 : clamp(1 - overcast * 1.4, 0, 1);

  const baseCam = evaluateCameraTrack(time);
  const punch2010 = punchZoom(time, 19.55, 0.06, 0.30);

  // Staggered 4-pole slam micro-shakes (43.95s, 44.05s, 44.15s, 44.25s)
  let poleShake = 0;
  for (const pt of [44.08, 44.18, 44.28, 44.38]) {
    const dt = time - pt;
    if (dt >= 0 && dt <= 0.16) {
      poleShake = Math.max(poleShake, (1 - dt / 0.16) * 5.5);
    }
  }
  const cam = {
    ...baseCam,
    zoom: baseCam.zoom + punch2010,
    shake: poleShake,
  };

  // --- DYNAMIC FLOODWATER HEIGHT & MODE ---
  let floodH = 0;
  let waterMode = "calm";
  if (time < 4.55) {
    floodH = 198 + Math.sin(time * 2.2) * 3;
    waterMode = "calm";
  } else if (time < 10.8) {
    floodH = 0;
  } else if (time < 16.0) {
    floodH = lerp(0, 122, smoothstep(11.4, 15.6, time));
    waterMode = "flood";
  } else if (time < 24.7) {
    floodH = lerp(122, 240, smoothstep(16.4, 20.3, time));
    waterMode = "flood";
  } else if (time < 28.25) {
    floodH = 185;
    waterMode = "flood";
  } else if (time < 32.68) {
    floodH = 116 + Math.sin(time * 4.8) * 6;
    waterMode = "rapids";
  } else if (time < 36.15) {
    floodH = 0;
  } else if (time < 40.9) {
    floodH = lerp(0, 188, smoothstep(36.2, 39.6, time));
    waterMode = "flood";
  } else if (time < 43.86) {
    floodH = 192;
    waterMode = "rapids"; // Surging rapids sweeping house sideways!
  } else if (time < 45.45) {
    floodH = 176;
    waterMode = "flood";
  } else if (time < 48.35) {
    // Gentle up-down glide right inside the 1.58x Hero Mechanism Close-up!
    floodH = 176 + Math.sin((time - 45.9) * 3.0) * 28;
    waterMode = "calm";
  } else if (time < 52.6) {
    // Dramatic ±105px vertical slide demo along the 4 steel rails!
    const cycle = Math.sin((time - 48.6) * 1.65);
    floodH = 148 + cycle * 96;
    waterMode = "flood";
  } else if (time < 57.6) {
    floodH = 194 + Math.sin(time * 2.0) * 3;
    waterMode = "calm";
  } else {
    floodH = 178 + Math.sin((time - 57.6) * 1.35) * 34;
    waterMode = "calm";
  }

  const waterTopY = GROUND_Y - floodH;

  // --- FLOATING HOUSE STATES ---
  const showMainFloat = time < 10.8 || time >= 32.68;
  const showWoodRaft = time >= 28.26 && time < 32.68;
  const showDrums = time < 10.8 || time >= 33.1;
  const drumCount =
    time >= 32.68 && time < 36.0
      ? Math.min(8, Math.floor(clamp((time - 33.0) / 2.25, 0, 1) * 9))
      : 8;

  const polesAlwaysInstalled = time < 10.8;
  const polesSlamStart = 43.92;
  const showPoles = polesAlwaysInstalled || time >= polesSlamStart;
  const showCollars = polesAlwaysInstalled || time >= 45.25;
  const collarGlint =
    time >= 45.55 && time <= 48.05
      ? smoothstep(45.55, 45.95, time) * (1 - smoothstep(47.65, 48.05, time))
      : 0;

  // Fast dangerous sideways sweep (+142px + slight lean!) during Twist #2 (41.0-43.8s)
  let houseDriftX = 0;
  let houseTilt = 0;
  if (time >= 40.95 && time < 43.86) {
    const sweep = smoothstep(41.02, 42.95, time);
    const resetBack = 1 - smoothstep(43.52, 43.86, time);
    houseDriftX = lerp(0, 142, sweep) * resetBack;
    houseTilt = Math.sin(time * 7.5) * 0.04 + 0.065 * sweep * resetBack;
  }

  const floatHouseX = FLOAT_X + houseDriftX;
  const floatDeckY = Math.min(GROUND_Y - 38, waterTopY - 22);
  const pigDeckY = Math.min(GROUND_Y - 34, waterTopY - 20);
  const showPigHouse = time >= 52.8;
  const villageFleetAlpha =
    time >= 52.8 ? smoothstep(52.8, 53.6, time) : 0;

  // --- 1. SKY (Synced Weather!) ---
  drawSkyAndCelestial(ctx, theme, time, cam, {
    sunAlpha,
    overcast,
    birds: overcast < 0.35,
    sunMotes: overcast < 0.25,
  });

  // --- 2. WORLD SPACE ---
  ctx.save();
  applyCamera(ctx, cam, time);

  // 2A. Jagged Faceted Karst Limestone Mountains (`src/assets/effects.js`) + Swirling Cave Bottleneck
  drawLimestoneMountains(ctx, theme, cam, {
    seed: 13,
    peaks: 6,
    baseY: GROUND_Y + 12,
  });
  drawDrainageCave(ctx, time, {
    runoffIntensity:
      time >= 8.2 && time <= 11.4
        ? smoothstep(8.2, 9.1, time) * (1 - smoothstep(10.8, 11.4, time))
        : 0,
  });

  // 2B. Diverse Fleet of 600+ Floating Houses with water reflections
  drawDistantFloatingVillage(ctx, waterTopY, time, villageFleetAlpha);

  // 2C. Ground-Level Village Houses, Palm Trees, Haystack & Utility Pole
  drawGroundVillageElements(ctx, time);

  // 2D. Cutaway Earth with pebbles & earthworms
  drawValleyEarth(ctx, theme, time);

  // 2E. DYNAMIC FLOODWATER OVERLAY (`src/assets/effects.js`: alluvial flood/rapids/calm!)
  drawDynamicWaterSurface(ctx, 250, 1580, waterTopY, GROUND_Y, time, {
    mode: waterMode,
    waveAmp: waterMode === "rapids" ? 10 : waterMode === "flood" ? 7 : 3.5,
    flowSpeed: waterMode === "rapids" ? 185 : waterMode === "flood" ? 125 : 40,
    foam: true,
  });

  // Real Detailed Drifting Belongings during 2010 flood loss (21.0-24.8s!)
  if (time >= 21.0 && time <= 24.8) {
    drawDriftingBelongings(ctx, waterTopY, time);
  }

  // 2F. Rugged Craggy Left Mountainside Slope & Blue Rain Tarp Shelter (hugs water seamlessly!)
  drawLeftMountainShelter(ctx, time, { showTarp: true });

  // 2G. FLOATING HOUSES & WAVE-SLAMMED RAFT
  if (showMainFloat) {
    if (showPoles) {
      drawGuidePoles(ctx, FLOAT_X, 112, polesSlamStart, time, "back", polesAlwaysInstalled);
    }
    const baWinMode =
      time < 4.6 ? "cook_bowl" : time >= 52.8 ? "wave" : "none";
    drawFloatingHouseBack(ctx, floatHouseX, floatDeckY, time, {
      showDrums,
      drumCount,
      showSmoke: time < 4.6 || time >= 52.8,
      baWindowMode: baWinMode,
      showBuoyancyArrows: time >= 36.4 && time <= 40.7,
      showVerticalArrows: time >= 48.5 && time <= 52.5,
      houseTilt,
    });
  }

  if (showPigHouse) {
    drawPigChickenFloatingHouse(ctx, PIG_HOUSE_X, pigDeckY, time);
  }

  // Big Curling Wave slamming Wooden Raft during Twist #1 (28.3-32.7s)!
  let raftTilt = 0;
  if (showWoodRaft) {
    const waveImpactP = clamp((time - 30.0) / 1.85, 0, 1);
    const waveForce = smoothstep(30.25, 30.9, time);
    raftTilt = Math.sin(time * 5.6) * (0.05 + waveForce * 0.40);
    drawPitchingWoodRaft(ctx, FLOAT_X, waterTopY, raftTilt, waveImpactP, time);
  }

  // Wind streaks during Twist #2 fast sideways drift (41.0-43.5s)
  if (time >= 41.0 && time <= 43.5) {
    drawWindStreaks(ctx, floatHouseX, floatDeckY - 40, time, 0.9);
  }

  // 2H. CHARACTER CHOREOGRAPHY (Ông & Bà — including climbing slope & crouched drum install!)
  const { ong, ba, handAction, carrySack } = computeCharacters(
    time,
    floatHouseX,
    floatDeckY,
    waterTopY,
    raftTilt,
    houseTilt
  );

  if (ong.visible !== false) {
    drawGrandfather(ctx, ong.x, ong.y, time, ong);
  }
  if (ba.visible !== false) {
    drawGrandmother(ctx, ba.x, ba.y, time, ba);
  }

  // Yellow rice bundle carried by Ông while scrambling up the mountain slope (11.0-13.5s)!
  if (carrySack) {
    ctx.save();
    ctx.translate(ong.x - 16, ong.y - 68);
    ctx.rotate(-0.22);
    ctx.fillStyle = "#E8CE8E";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-15, -12, 30, 22, 8);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 2I. Front Floating House Layer (Lively Stove, Bolted Sliding Collars & Front Poles!)
  if (showMainFloat) {
    drawFloatingHouseFront(ctx, floatHouseX, floatDeckY, time, {
      showStove: time < 4.6 || time >= 52.8,
      showCollars,
      collarGlint,
      houseTilt,
    });
    if (showPoles) {
      drawGuidePoles(ctx, FLOAT_X, 112, polesSlamStart, time, "front", polesAlwaysInstalled);
    }
  }

  // 2J. Foreground Articulated Hands (Crouched drum slide with bent elbows + cooking ladle + panic grip!)
  if (handAction) {
    renderCustomHandAction(ctx, handAction, ong, ba, floatHouseX, floatDeckY, time);
  }

  // 2K. Eureka Lightbulb & Thought Bubble
  drawEurekaBubble(ctx, CLIFF_SHELTER_X + 20, CLIFF_LEDGE_Y - 190, time, 24.8, 28.2);

  ctx.restore(); // End World Space

  // --- 3. SHARED WEATHER EFFECTS (`src/assets/effects.js`: strictly clipped at waterTopY / GROUND_Y!) ---
  if (rainIntensity > 0.02) {
    drawRain(ctx, cam, time, {
      intensity: rainIntensity,
      angleDeg: 14,
      clipY: Math.min(waterTopY, GROUND_Y),
      count: 60,
      splash: true,
      seed: 1307,
    });
  }
  // 2 brief dramatic storm lightning flashes during 2010 flood (17.55s & 19.48s)
  drawStormFlash(ctx, time, [17.55, 19.48], 0.28);

  if (time >= 14.5 && time <= 24.7) {
    applyMoodTint(ctx, "cool", 0.22);
  }

  drawForegroundCornerFoliage(ctx, time, cam, {
    style: "tropical",
    alpha: overcast > 0.5 ? 0.55 : 0.84,
  });

  // --- 4. TOP KINETIC TITLE / HOOK (NO BOTTOM SUBTITLES!) ---
  if (title) {
    drawKineticTitle(ctx, title, time, segment ? segment.end : time + 3);
  }
}

function renderCustomHandAction(ctx, action, ong, ba, floatX, deckY, time) {
  const oSh = getOngShoulderPos(ong);
  const bSh = getBaShoulderPos(ba);
  const maxLen = 78;

  if (action.type === "ong_cook_stir") {
    // Visible rhythmic stirring motion over steaming pot!
    const stir = Math.sin(time * 6.5) * 10;
    const potX = floatX - 18 + stir * 0.45;
    const potY = deckY - 56 + Math.cos(time * 6.5) * 4;
    drawBentArm(
      ctx,
      oSh.backX,
      oSh.backY,
      oSh.backX - 10,
      oSh.backY + 18,
      oSh.backX + 4,
      oSh.backY + 30,
      oSh.shirtColor,
      false,
      maxLen
    );
    drawBentArm(
      ctx,
      oSh.frontX,
      oSh.frontY,
      (oSh.frontX + potX) * 0.5,
      (oSh.frontY + potY) * 0.5 + 12,
      potX,
      potY,
      oSh.shirtColor,
      false,
      maxLen
    );
    // Wooden cooking ladle dipping into steaming pot
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(potX - 5, potY - 14);
    ctx.lineTo(potX + 5, potY + 13);
    ctx.stroke();
    ctx.restore();
  } else if (action.type === "install_drums_crouch") {
    // CROUCHED low-height drum pushing with natural BENT ELBOWS (ZERO rubber arms!)
    // Each drum visibly slides in from outside under the floor with easeOutBack settle!
    const cycle = (time - 32.85) / 0.82;
    const frac = clamp(cycle - Math.floor(cycle), 0, 1);
    const slide = easeOutBack(clamp(frac * 1.25, 0, 1), 1.2);

    // Left drum rolling in from Ông's crouched hands!
    const drumLX = lerp(floatX - 134, floatX - 104, slide);
    const drumY = GROUND_Y - 14;
    ctx.save();
    ctx.fillStyle = "#F47B25";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(drumLX - 12, drumY - 12, 24, 24, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Ông crouched bent elbow pushing drum left -> right
    const ohx = drumLX - 12;
    const ohy = drumY - 2;
    drawBentArm(
      ctx,
      oSh.backX,
      oSh.backY,
      (oSh.backX + ohx) * 0.5 - 6,
      oSh.backY + 18,
      ohx,
      ohy - 6,
      oSh.shirtColor,
      false,
      maxLen
    );
    drawBentArm(
      ctx,
      oSh.frontX,
      oSh.frontY,
      (oSh.frontX + ohx) * 0.5 - 4,
      oSh.frontY + 22,
      ohx,
      ohy + 2,
      oSh.shirtColor,
      false,
      maxLen
    );

    // Right drum rolling in from Bà's crouched hands!
    const drumRX = lerp(floatX + 134, floatX + 104, slide);
    ctx.save();
    ctx.fillStyle = "#E86A17";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(drumRX - 12, drumY - 12, 24, 24, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    const bhx = drumRX + 12;
    const bhy = drumY - 2;
    drawBentArm(
      ctx,
      bSh.backX,
      bSh.backY,
      (bSh.backX + bhx) * 0.5 + 6,
      bSh.backY + 18,
      bhx,
      bhy - 6,
      bSh.sleeveColor,
      true,
      maxLen
    );
    drawBentArm(
      ctx,
      bSh.frontX,
      bSh.frontY,
      (bSh.frontX + bhx) * 0.5 + 4,
      bSh.frontY + 22,
      bhx,
      bhy + 2,
      bSh.sleeveColor,
      true,
      maxLen
    );
  } else if (action.type === "ong_grab_post") {
    // Ông grabs tightly onto the right porch wall/post while house drifts rapidly in rapids!
    const postX = floatX - 10;
    const postY = deckY - 58;
    drawBentArm(
      ctx,
      oSh.backX,
      oSh.backY,
      oSh.backX - 18,
      oSh.backY - 14,
      oSh.backX - 24,
      oSh.backY - 32,
      oSh.shirtColor,
      false,
      maxLen
    );
    drawBentArm(
      ctx,
      oSh.frontX,
      oSh.frontY,
      (oSh.frontX + postX) * 0.5,
      oSh.frontY + 8,
      postX,
      postY,
      oSh.shirtColor,
      false,
      maxLen
    );
  }
}

function computeCharacters(time, floatX, deckY, waterTopY, raftTilt, houseTilt) {
  let ong = {
    x: floatX - 66,
    y: deckY + 2,
    pose: "idle",
    expression: "happy",
    facing: 1,
    isSpeaking: false,
    hat: true,
    scale: 0.78,
    visible: true,
    noShadow: true,
  };
  let ba = {
    x: floatX + 60,
    y: deckY + 2,
    pose: "idle",
    expression: "happy",
    facing: -1,
    isSpeaking: false,
    scale: 0.78,
    visible: false,
    noShadow: true,
  };
  let handAction = null;
  let carrySack = false;

  if (time < 4.65) {
    // 00: Hook — Ông actively stirs steaming pot; Bà nods with bowl in window!
    ong.x = floatX - 64;
    ong.y = deckY + 2;
    ong.pose = "custom_arms";
    ong.expression = "happy";
    handAction = { type: "ong_cook_stir" };
    ba.visible = false;
  } else if (time < 10.94) {
    // 01 & 02: Sunny Tân Hóa intro — standing beside dry floating house
    ong.x = floatX - 155;
    ong.y = GROUND_Y;
    ong.scale = 1.05;
    ong.noShadow = false;
    ong.pose = "point_right";
    ba.visible = true;
    ba.x = floatX + 152;
    ba.y = GROUND_Y;
    ba.scale = 1.05;
    ba.noShadow = false;
    ba.pose = "idle";
  } else if (time < 13.75) {
    // 03a: ACTING THE PROCESS — Ông & Bà carry rice bundle scrambling UP the mountain cliff!
    const climbP = smoothstep(11.15, 13.55, time);
    ong.x = lerp(432, CLIFF_SHELTER_X + 26, climbP);
    ong.y = lerp(GROUND_Y - 12, CLIFF_LEDGE_Y + 2, climbP);
    ong.scale = 0.88;
    ong.facing = -1;
    ong.bodyTilt = -0.18; // Leaning forward scrambling uphill!
    ong.pose = "walk";
    ong.expression = "strain";
    carrySack = true;

    ba.visible = true;
    ba.x = lerp(468, CLIFF_SHELTER_X - 24, climbP);
    ba.y = lerp(GROUND_Y - 6, CLIFF_LEDGE_Y + 2, climbP);
    ba.scale = 0.88;
    ba.facing = -1;
    ba.pose = "walk";
    ba.expression = "sad";
  } else if (time < 24.75) {
    // 03b, 04, 05: Sheltering under blue rain tarp looking down at the 2010 flood
    ong.x = CLIFF_SHELTER_X + 26;
    ong.y = CLIFF_LEDGE_Y + 2;
    ong.scale = 0.88;
    ong.facing = 1;
    ong.pose = time < 19.5 ? "think" : "slump";
    ong.expression = "sad";
    ba.visible = true;
    ba.x = CLIFF_SHELTER_X - 24;
    ba.y = CLIFF_LEDGE_Y + 2;
    ba.scale = 0.88;
    ba.facing = 1;
    ba.pose = "slump";
    ba.expression = "sad";
  } else if (time < 28.26) {
    // 06: Eureka! Ông points up excitedly as lightbulb & floating-house bubble pop!
    ong.x = CLIFF_SHELTER_X + 26;
    ong.y = CLIFF_LEDGE_Y + 2;
    ong.scale = 0.88;
    ong.facing = 1;
    ong.pose = "cheer";
    ong.expression = "celebrate";
    ba.visible = true;
    ba.x = CLIFF_SHELTER_X - 26;
    ba.y = CLIFF_LEDGE_Y + 2;
    ba.scale = 0.88;
    ba.facing = 1;
    ba.pose = "clap";
  } else if (time < 32.68) {
    // 07: Early Wood Raft Twist #1 — Slammed by curling wave -> Ông panic #1!
    ong.x = FLOAT_X + Math.sin(raftTilt) * 14;
    ong.y = waterTopY - 8;
    ong.scale = 0.96;
    ong.bodyTilt = raftTilt * 0.95;
    ong.pose = time < 30.2 ? "idle" : "panic";
    ong.expression = time < 30.2 ? "strain" : "panic";
    ba.visible = false;
  } else if (time < 36.15) {
    // 08: CROUCHED Drum Installation — ZERO rubber arms! Knees bent, elbows bent!
    ong.x = FLOAT_X - 160;
    ong.y = GROUND_Y;
    ong.scale = 0.98;
    ong.noShadow = false;
    ong.facing = 1;
    ong.pose = "crouch_custom";
    ong.expression = "happy";
    ba.visible = true;
    ba.x = FLOAT_X + 160;
    ba.y = GROUND_Y;
    ba.scale = 0.98;
    ba.noShadow = false;
    ba.facing = -1;
    ba.pose = "crouch_custom";
    ba.expression = "happy";
    handAction = { type: "install_drums_crouch" };
  } else if (time < 40.92) {
    // 09: Smooth Buoyancy — Ông points happily toward floating drums (NOT frozen cheer!)
    ong.x = floatX - 62;
    ong.y = deckY + 2;
    ong.scale = 0.78;
    ong.pose = "point_right";
    ong.expression = "happy";
    ba.visible = false;
  } else if (time < 43.86) {
    // 10: Twist #2 — Fast rapids sweep house +142px sideways -> Ông panic #2 gripping porch post!
    ong.x = floatX - 62;
    ong.y = deckY + 2;
    ong.scale = 0.78;
    ong.bodyTilt = houseTilt * 1.4;
    ong.pose = "custom_arms";
    ong.expression = "panic";
    handAction = { type: "ong_grab_post" };
    ba.visible = false;
  } else if (time < 52.80) {
    // 11 & 12: Poles slam & bolted collar locks -> Ông calmly points/waves as house glides up & down!
    ong.x = floatX - 62;
    ong.y = deckY + 2;
    ong.scale = 0.78;
    ong.pose = time < 48.5 ? "point_right" : "cheer";
    ong.expression = time < 48.5 ? "happy" : "celebrate";
    ba.visible = false;
  } else {
    // 13, 14, 15: 600+ Diverse Village + Animated Pig/Hens + Warm Finale (Bà waving in window!)
    ong.x = floatX - 64;
    ong.y = deckY + 2;
    ong.scale = 0.78;
    if (time < 61.5) {
      ong.pose = "custom_arms";
      ong.expression = "happy";
      handAction = { type: "ong_cook_stir" };
    } else {
      ong.pose = "cheer";
      ong.expression = "celebrate";
    }
    ba.visible = false; // Bà is animated waving cheerfully in the right window!
  }

  return { ong, ba, handAction, carrySack };
}
