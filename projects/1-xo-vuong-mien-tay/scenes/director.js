import { POND_BED_Y, RIVER_BED_Y, OUTLINE, getTheme } from "../../../src/theme/palette.js";
import { lerp, easeInOutCubic, easeOutBack, easeOutExpo, easeOutQuart, clamp } from "../../../src/engine/math.js";
import { applyCamera } from "../../../src/engine/camera_core.js";
import { evaluateCameraTrack } from "./camera.js";
import { getWordTime } from "../../../src/engine/timeline_core.js";
import { drawKineticTitle, drawSubtitle } from "../../../src/engine/typography.js";
import { drawSkyAndCelestial, drawHills, drawBankAndWalls, drawSoilForeground, drawSluiceGateBack, drawSluiceFrameFront, drawHutBack, drawHutFront, drawWoodenSign } from "../../../src/assets/world.js";
import { drawMangroves, drawMangroveFrontRoots, drawPondDetritus, drawWater, drawWaterfallArc, drawRiverFoam, drawBoat } from "../../../src/assets/nature.js";
import { drawGrandfather, drawGrandmother, getOngHandPos } from "../../../src/assets/characters.js";
import { drawShrimp, drawCrab, drawFish, drawMosquito, drawShrimpMound, drawThoughtBubbleSea } from "../../../src/assets/creatures.js";
import { drawNetBack, drawNetFront, drawFlashlightSpotlight, drawAstronomyCard, drawMoneyStack, drawBanknotes, drawTideArrow } from "../../../src/assets/overlays.js";

export function renderScene(ctx, state) {
  const { time, segment, segProgress, subtitle, isSpeaking, title } = state;
  const key = segment.sceneKey;
  const t = easeInOutCubic(segProgress);
  const segEndSec = segment.renderEndFrame / 30;

  let cam = evaluateCameraTrack(time);
  let nightMix = 0;
  let pondLevel = 0.55;
  let riverLevel = 0.55;
  let gateOpen = 0;
  let crankAngle = 0;
  let flowDir = 0; // -1 river->pond, +1 pond->river
  let flowStrength = 0;
  let lanternGlow = 0;
  let boatTilt = 0;
  let boatX = 2050;
  let foamScale = 1;

  let net = {
    visible: false,
    fullness: 0.6,
    torn: false,
    untied: false,
    glowingEyes: false,
    ropeAttached: false,
    ropeStart: { x: 1740, y: 634 },
    pullTension: 0,
    deployProgress: 1,
    arcY: 0,
    tailBounceY: 0,
    postRip: 0,
  };
  let hut = {
    showNet: false,
    netDrop: 1,
    netSettle: 0,
    showBaskets: false,
    basketLeftVisible: false,
    basketRightVisible: false,
    basketLeftScale: 1,
    basketRightScale: 1,
    lanternGlow: 0,
  };
  let trees = { chopped: false, chopFall: 0, heatWaves: 0, leafDropProgress: 0, regrow: 0, regrowTime: -1 };

  let ong = { visible: true, x: 1545, y: 722, pose: "idle", expression: "happy", facing: 1, hat: false };
  let ba = { visible: false, x: 260, y: 680, pose: "idle", expression: "happy", facing: 1 };

  let zoneSign = null;
  let showAstronomy = false;
  let moneyStack = null;
  let showBanknotes = false;
  let showFlashlight = false;
  let flashlightBeamOn = false;
  let showMosquitoes = false;
  let seaDreamScale = 0;
  let showQuestionMark = false;
  let shrimpHitNet = false;
  let skinnyShrimp = false;
  let tideArrows = null;
  let culvertCreatures = null;
  let unifiedFlowCount = 0;

  switch (key) {
    case "hook_night_sluice": {
      nightMix = 1;
      lanternGlow = 1;
      boatX = 2115;
      const tOpen = getWordTime(segment, "mở", 0.38);
      const isOpening = time >= tOpen;
      const openFrac = isOpening ? easeOutBack(clamp((time - tOpen) / 0.38, 0, 1), 1.35) : 0;
      cam.shake = openFrac * 0.9;
      gateOpen = clamp(openFrac, 0, 1.05) * 0.95;
      flowDir = 1;
      flowStrength = clamp(openFrac * 1.1, 0, 1);
      riverLevel = 0.14;
      pondLevel = 0.68;
      net = {
        visible: true,
        fullness: isOpening ? lerp(0.0, 0.9, clamp((time - tOpen - 0.15) / 2.0, 0, 1)) : 0,
        torn: false,
        untied: false,
        glowingEyes: false,
        ropeAttached: false,
        ropeStart: { x: 0, y: 0 },
        pullTension: 0,
        deployProgress: 1,
        arcY: 0,
        tailBounceY: 0,
        postRip: 0,
      };
      ong = { visible: true, x: 1545, y: 722, pose: isOpening ? "crank" : "idle", expression: "happy", facing: 1, hat: false };
      crankAngle = openFrac * 8.0;
      if (openFrac > 0.15) {
        unifiedFlowCount = 10;
      }
      break;
    }

    case "intro_vuong": {
      nightMix = 0;
      zoneSign = { x: 690, y: 660, text: "VUÔNG", style: "bubble_cream" };
      ba = { visible: true, x: 330, y: 680, pose: "cheer", expression: "celebrate", facing: 1 };
      ong = { visible: true, x: 1545, y: 722, pose: "idle", expression: "happy", facing: -1, hat: false };
      break;
    }

    case "layout_overview": {
      const tSong = getWordTime(segment, "sông", 0.52);
      const tCong = getWordTime(segment, "cống", 0.78);
      if (time >= tSong - 0.15 && time < 7.80) {
        zoneSign = { x: 2030, y: 690, text: "SÔNG", style: "bubble_blue" };
      } else if (time >= 8.35) {
        zoneSign = { x: 1648, y: 525, text: "CỐNG", style: "yellow_arrow" };
      }
      // Smoothly pre-rise river right at the very end into high_tide (9.15 -> 9.52)
      const preRise = clamp((time - 9.15) / 0.45, 0, 1);
      riverLevel = lerp(0.55, 0.68, preRise);
      pondLevel = lerp(0.55, 0.36, preRise);
      ba = { visible: true, x: 330, y: 680, pose: "idle", expression: "happy", facing: 1 };
      ong = { visible: true, x: 1545, y: 722, pose: "point_right", expression: "happy", facing: 1, hat: false };
      break;
    }

    case "high_tide": {
      riverLevel = lerp(0.68, 0.98, clamp(t * 1.25, 0, 1));
      pondLevel = lerp(0.36, 0.24, clamp(t * 1.2, 0, 1));
      ong = { visible: true, x: 1545, y: 722, pose: "idle", expression: "happy", facing: 1, hat: false };
      break;
    }

    case "open_sluice_in": {
      // Snappy 0.38s ease_out_back gate lift!
      const elapsed = time - segment.start;
      gateOpen = clamp(easeOutBack(clamp(elapsed / 0.38, 0, 1), 1.35), 0, 1.05) * 0.95;
      cam.shake = gateOpen >= 0.6 ? 1.1 : 0;
      riverLevel = 0.95;
      pondLevel = lerp(0.24, 0.74, t);
      crankAngle = t * 9;
      flowDir = -1;
      flowStrength = gateOpen >= 0.6 ? 0.95 : 0;
      foamScale = 0; // Suppress giant white foam blob overlapping left mangrove roots
      ong = { visible: true, x: 1545, y: 722, pose: "crank", expression: "happy", facing: 1, hat: false };
      if (gateOpen >= 0.6) {
        culvertCreatures = (cctx) => drawCulvertFlowCreatures(cctx, time, -1, 8);
      }
      break;
    }

    case "mangrove_leaves": {
      const closeT = clamp((time - segment.start) / 0.72, 0, 1);
      gateOpen = lerp(0.95, 0, closeT);
      crankAngle = -closeT * 6;
      ong = {
        visible: true,
        x: 1545,
        y: 722,
        pose: closeT < 1 ? "crank" : "idle",
        expression: "happy",
        facing: 1,
        hat: false,
      };
      if (time >= segment.start + 0.6) {
        trees.leafDropProgress = clamp((time - (segment.start + 0.6)) / Math.max(0.5, segment.end - (segment.start + 0.6)), 0, 1);
      }
      pondLevel = 0.74;
      riverLevel = lerp(0.95, 0.72, clamp(t * 1.2, 0, 1));
      break;
    }

    case "astronomy_tide": {
      showAstronomy = time >= 19.35 && time <= 22.12;
      // Smoothly drain river from high (0.72) down to mud bed (0.03) across 22.15s -> 23.45s!
      const drainT = clamp((time - 22.15) / 1.30, 0, 1);
      riverLevel = lerp(0.72, 0.03, easeInOutCubic(drainT));
      boatTilt = lerp(0, -0.18, easeInOutCubic(drainT));
      if (time >= 22.05 && time <= 23.65) {
        tideArrows = { x: 1920, y: 755, dirDown: true };
      }
      // Smooth dusk onset starting at 23.55s as camera pans back to Cống!
      nightMix = clamp((time - 23.55) / 1.10, 0, 0.45);
      lanternGlow = nightMix;
      pondLevel = 0.72;
      break;
    }

    case "night_set_net": {
      nightMix = lerp(0.45, 1, clamp((time - segment.start) / 0.9, 0, 1));
      lanternGlow = nightMix;
      const tCastStart = 25.00;
      const tCastEnd = 25.42;
      const tWalkStart = 25.55;
      const tWalkEnd = 26.55;
      const tKeo = getWordTime(segment, "kéo", 0.72);

      // 3-phase snappy net cast: Windup (0%) -> Snappy Cast (0.42s easeOutQuart + arc) -> Soft settle bounce + Smooth walk!
      let deployProgress = 0;
      let arcY = 0;
      let tailBounceY = 0;
      let ongX = 1715;
      let ongPose = "windup_net";
      let ongFacing = 1;

      if (time < tCastStart) {
        deployProgress = 0;
        ongPose = "windup_net";
      } else if (time < tCastEnd) {
        const u = clamp((time - tCastStart) / (tCastEnd - tCastStart), 0, 1);
        deployProgress = easeOutQuart(u);
        arcY = -28 * Math.sin(Math.PI * u);
        ongPose = "cast_net";
      } else {
        deployProgress = 1;
        const v = clamp((time - tCastEnd) / 0.65, 0, 1);
        tailBounceY = Math.sin(2.5 * 2 * Math.PI * v) * Math.exp(-6 * v) * 10;
        if (time < tWalkStart) {
          ongPose = "cast_net";
        } else if (time < tWalkEnd) {
          const walkT = clamp((time - tWalkStart) / (tWalkEnd - tWalkStart), 0, 1);
          ongX = lerp(1715, 1545, easeInOutCubic(walkT));
          ongPose = "walk";
          ongFacing = -1;
        } else {
          ongX = 1545;
          ongFacing = 1;
          ongPose = time >= tKeo ? "crank" : "idle";
        }
      }

      const liftFrac = time >= tKeo ? easeOutBack(clamp((time - tKeo) / 0.38, 0, 1), 1.35) : 0;
      riverLevel = 0.03; // Keep low ebb-tide river level!
      pondLevel = 0.72;
      gateOpen = clamp(liftFrac, 0, 1.05) * 0.88;
      crankAngle = liftFrac * 7;
      flowDir = 1;
      flowStrength = gateOpen >= 0.22 ? clamp(gateOpen * 1.1, 0, 1) : 0;
      if (flowStrength > 0.1) unifiedFlowCount = 6;
      net = {
        visible: deployProgress > 0.02,
        fullness: 0,
        torn: false,
        untied: false,
        glowingEyes: false,
        ropeAttached: false,
        ropeStart: { x: 0, y: 0 },
        pullTension: 0,
        deployProgress,
        arcY,
        tailBounceY,
        postRip: 0,
      };
      ong = {
        visible: true,
        x: ongX,
        y: 722,
        pose: ongPose,
        expression: "happy",
        facing: ongFacing,
        hat: false,
      };
      break;
    }

    case "night_water_rush": {
      nightMix = 1;
      lanternGlow = 1;
      cam.shake = 2.2;
      riverLevel = 0.03;
      pondLevel = 0.65;
      gateOpen = 0.95;
      flowDir = 1;
      flowStrength = 1.0;
      net = {
        visible: true,
        fullness: lerp(0.25, 0.98, t),
        torn: false,
        untied: false,
        glowingEyes: false,
        ropeAttached: false,
        ropeStart: { x: 0, y: 0 },
        pullTension: 0,
        deployProgress: 1,
        postRip: 0,
      };
      ong = { visible: true, x: 1545, y: 722, pose: "cheer", expression: "celebrate", facing: 1, hat: false };
      unifiedFlowCount = 12;
      break;
    }

    case "forgot_tie_tail": {
      nightMix = 1;
      lanternGlow = 1;
      const tUntie = getWordTime(segment, "cột", 0.25);
      const isUntied = time >= tUntie;
      cam.shake = 1.3;
      riverLevel = 0.03;
      gateOpen = 0.95;
      flowDir = 1;
      flowStrength = 0.9;
      net = {
        visible: true,
        fullness: 0.45,
        torn: false,
        untied: isUntied,
        glowingEyes: false,
        ropeAttached: false,
        ropeStart: { x: 0, y: 0 },
        pullTension: 0,
        deployProgress: 1,
        postRip: 0,
      };
      ong = { visible: true, x: 1555, y: 722, pose: "panic", expression: "panic", facing: 1, hat: false };
      unifiedFlowCount = 8;
      break;
    }

    case "flashlight_eyes": {
      nightMix = 1;
      lanternGlow = 0.45;
      riverLevel = 0.03;
      gateOpen = 0.8;
      flowDir = 1;
      flowStrength = 0.04; // Half hour later: calm trickle, no heavy white foam
      foamScale = 0;
      showFlashlight = true;
      // Beam clicks ON right at "rọi đèn xuống" (35.15s) -> ZERO eyes glowing at 34.5s!
      flashlightBeamOn = time >= 35.15;
      net = {
        visible: true,
        fullness: 0.98,
        torn: false,
        untied: false,
        glowingEyes: false,
        ropeAttached: false,
        ropeStart: { x: 0, y: 0 },
        pullTension: 0,
        deployProgress: 1,
        arcY: 0,
        tailBounceY: 0,
        postRip: 0,
      };
      // Stand at x=1665 so full Ông + flashlight are visible at 34.5s AND 100% cleanly off-screen left at 37.5s zoom!
      ong = { visible: true, x: 1665, y: 722, pose: "flashlight", expression: "happy", facing: 1, hat: false };
      break;
    }

    case "pull_heavy_net": {
      nightMix = 1;
      lanternGlow = 1;
      const tRip = 41.30;
      const isTorn = time >= tRip;
      const postRip = isTorn ? clamp((time - tRip) / 0.70, 0, 1) : 0;
      cam.shake = isTorn ? 10 * (1 - postRip) : 5.5;
      riverLevel = 0.14;
      gateOpen = 0.85;
      flowDir = 1;
      flowStrength = 0.4;
      // Stand solidly on the right grassy bank BESIDE the sluice frame (x=1722, leaning strongly BACKWARD!)
      ong = {
        visible: true,
        x: 1722,
        y: 722,
        pose: isTorn ? "panic" : "pull_rope",
        expression: isTorn ? "panic" : "strain",
        facing: 1,
        hat: false,
      };
      net = {
        visible: true,
        fullness: isTorn ? 0.65 : 1.0,
        torn: isTorn,
        untied: false,
        glowingEyes: false,
        ropeAttached: true,
        ropeStart: getOngHandPos(ong),
        pullTension: clamp(t * 1.4, 0, 1),
        deployProgress: 1,
        arcY: 0,
        tailBounceY: 0,
        postRip,
      };
      break;
    }

    case "hut_sort_mosquito": {
      nightMix = 0.92;
      const tMosq = getWordTime(segment, "muỗi", 0.25);
      const tNet = getWordTime(segment, "giăng", 0.6);
      const netDrop = time >= tNet ? easeOutQuart(clamp((time - tNet) / 0.28, 0, 1)) : 0;
      const netSettle = time >= tNet + 0.28 ? clamp((time - (tNet + 0.28)) / 0.45, 0, 1) : 0;
      const netImpactShake = time >= tNet + 0.25 && time < tNet + 0.50 ? 3.5 : 0;
      hut = {
        showNet: time >= tNet,
        netDrop,
        netSettle,
        showBaskets: false,
        basketLeftVisible: false,
        basketRightVisible: false,
        basketLeftScale: 1,
        basketRightScale: 1,
        lanternGlow: 1,
      };
      cam.shake = netImpactShake;
      ong.visible = false;
      // Bà sits sorting at 42.66-44.20 AND sits happily sorting inside net at 45.80-46.70; jumps up swatting ONLY at 44.20-45.80!
      const isSwatting = time >= tMosq - 0.24 && time < tNet + 0.18;
      ba = {
        visible: true,
        x: 330 + (isSwatting ? Math.sin(time * 28) * 4 : 0),
        y: 680,
        pose: isSwatting ? "panic" : "sit_sort",
        expression: isSwatting ? "panic" : "happy",
        facing: 1,
      };
      showMosquitoes = time >= tMosq - 0.55;
      break;
    }

    case "hut_eat_sell": {
      nightMix = 0;
      const tBan = getWordTime(segment, "bự", 0.50);
      const tDrop = segment.end - 0.12;
      const showRight = time >= tBan;
      const dropHands = time >= tDrop;
      const basketLeftScale = easeOutBack(clamp((time - segment.start) / 0.28, 0, 1), 1.5);
      const basketRightScale = showRight ? easeOutBack(clamp((time - tBan) / 0.28, 0, 1), 1.5) : 0;
      hut = {
        showNet: false,
        netDrop: 0,
        netSettle: 0,
        showBaskets: true,
        basketLeftVisible: true,
        basketRightVisible: showRight,
        basketLeftScale,
        basketRightScale,
        lanternGlow: 0,
      };
      ba = {
        visible: true,
        x: 255,
        y: 680,
        pose: !showRight && !dropHands ? "point_left" : "idle",
        expression: "happy",
        facing: 1,
      };
      ong = {
        visible: true,
        x: 398,
        y: 680,
        pose: showRight && !dropHands ? "point_right" : "idle",
        expression: "happy",
        facing: 1,
        hat: false,
      };
      break;
    }

    case "money_reward": {
      nightMix = 0;
      const tFail = getWordTime(segment, "thất", 0.62);
      const isFail = time >= tFail;
      const growT = easeOutExpo(clamp((time - segment.start) / 0.35, 0, 1));
      const shrinkT = isFail ? easeOutQuart(clamp((time - tFail) / 0.25, 0, 1)) : 0;
      hut = {
        showNet: false,
        netDrop: 0,
        netSettle: 0,
        showBaskets: true,
        basketLeftVisible: true,
        basketRightVisible: true,
        basketLeftScale: 1,
        basketRightScale: 1,
        lanternGlow: 0,
      };
      moneyStack = {
        heightFrac: isFail ? lerp(1.0, 0.16, shrinkT) : lerp(0.15, 1.0, growT),
        flyAwayT: shrinkT,
      };
      ba = {
        visible: true,
        x: 245,
        y: 680,
        pose: isFail ? "sad" : "clap",
        expression: isFail ? "sad" : "celebrate",
        facing: 1,
      };
      ong = {
        visible: true,
        x: 415,
        y: 680,
        pose: isFail ? "sad" : "cheer",
        expression: isFail ? "sad" : "celebrate",
        facing: -1,
        hat: false,
      };
      showBanknotes = !isFail;
      break;
    }

    case "why_shrimp_leave": {
      nightMix = 0;
      pondLevel = 0.65;
      ong.visible = false;
      showQuestionMark = true;
      break;
    }

    case "shrimp_dream_sea": {
      const tSwimStart = 55.45;
      const tHit = 56.95;
      // Snappy easeOutBack screen-space BIỂN cloud (53.96 -> 55.48s)
      const enterB = easeOutBack(clamp((time - segment.start) / 0.34, 0, 1), 1.5);
      const exitB = time > 55.25 ? clamp((55.52 - time) / 0.27, 0, 1) : 1;
      seaDreamScale = enterB * exitB;
      // Smooth continuous sky transition from Day -> Night across 55.5s -> 56.5s!
      nightMix = clamp((time - 55.5) / 1.0, 0, 1);
      lanternGlow = nightMix;
      shrimpHitNet = time >= tHit;
      if (time >= tHit) {
        const punch = Math.max(0, 1 - (time - tHit) / 0.35) * 0.20;
        cam.zoom *= 1 + punch * 0.6;
        if (time < tHit + 0.18) cam.shake = 4;
      }
      pondLevel = 0.65;
      riverLevel = 0.22;
      // Sluice gate WIDE OPEN HIGH ABOVE culvert water channel so Hero shrimp swims cleanly through!
      gateOpen = 1.05;
      flowDir = 1;
      flowStrength = 0.78;
      foamScale = 0.34; // Delicate small foam so Hero shrimp is 100% unobstructed!
      net = {
        visible: true,
        fullness: 0.26,
        torn: false,
        untied: false,
        glowingEyes: false,
        ropeAttached: false,
        ropeStart: { x: 0, y: 0 },
        pullTension: 0,
        deployProgress: 1,
        arcY: 0,
        tailBounceY: 0,
        postRip: 0,
      };
      ong = { visible: true, x: 1545, y: 722, pose: "idle", expression: "happy", facing: 1, hat: false };
      break;
    }

    case "cut_mangroves_bad": {
      // Smoothly transition from Night (shrimp_dream_sea) back to Day across 57.79s -> 58.35s!
      nightMix = lerp(1, 0, clamp((time - segment.start) / 0.56, 0, 1));
      lanternGlow = nightMix;
      const tSkinny = getWordTime(segment, "tôm", 0.50);
      const tRegrow = 61.85;
      if (time < tSkinny) {
        const fallT = clamp((time - segment.start) / 1.1, 0, 1);
        cam.shake = fallT > 0.7 && fallT < 0.95 ? 2.5 : 0;
        trees = { chopped: true, chopFall: fallT, heatWaves: 0.4, leafDropProgress: 0, regrow: 0, regrowTime: -1 };
        ba = { visible: true, x: 855, y: 722, pose: "sad", expression: "sad", facing: 1 };
        ong = { visible: true, x: 1385, y: 722, pose: "sad", expression: "sad", facing: -1, hat: false };
      } else if (time < tRegrow) {
        trees = { chopped: true, chopFall: 1, heatWaves: 1, leafDropProgress: 0, regrow: 0, regrowTime: -1 };
        skinnyShrimp = true;
        ong = { visible: true, x: 1385, y: 722, pose: "sad", expression: "sad", facing: -1, hat: false };
      } else {
        const regTime = Math.max(0, time - tRegrow);
        trees = { chopped: true, chopFall: 1, heatWaves: 0, leafDropProgress: 0, regrow: 1, regrowTime: regTime };
        ba = { visible: true, x: 855, y: 722, pose: "cheer", expression: "celebrate", facing: 1 };
        ong = { visible: true, x: 1385, y: 722, pose: "cheer", expression: "celebrate", facing: -1, hat: false };
      }
      break;
    }

    case "ecosystem_harmony": {
      const tTrang = Math.min(getWordTime(segment, "trăng", 0.62), 65.0);
      // Smooth dusk -> starry night starting slightly before tTrang as camera glides from River to Cống!
      nightMix = clamp((time - (tTrang - 0.35)) / 0.85, 0, 0.95);
      lanternGlow = nightMix;
      pondLevel = 0.7;
      riverLevel = 0.6;
      ong = { visible: true, x: 1480, y: 722, pose: "cheer", expression: "celebrate", facing: 1, hat: false };
      break;
    }

    case "outro_question": {
      nightMix = 0.95;
      lanternGlow = 0.95;
      pondLevel = 0.68;
      riverLevel = 0.58;
      ong = { visible: true, x: 1480, y: 722, pose: "cheer", expression: "celebrate", facing: 1, hat: false };
      break;
    }
  }

  // Global physics invariant: closed gate NEVER leaks water or creatures!
  if (gateOpen < 0.22) {
    flowStrength = 0;
    unifiedFlowCount = 0;
    culvertCreatures = null;
  }

  const theme = getTheme(nightMix);

  drawSkyAndCelestial(ctx, theme, time, cam);

  applyCamera(ctx, cam, time);

  drawHills(ctx, theme, cam);
  drawBankAndWalls(ctx, theme);
  drawMangroves(ctx, theme, time, trees);

  drawHutBack(ctx, theme, hut);

  if (zoneSign) {
    drawWoodenSign(ctx, zoneSign.x, zoneSign.y, zoneSign.text, zoneSign.style || "wood");
  }

  const { pondTop, riverTop } = drawWater(ctx, theme, time, { pondLevel, riverLevel });
  drawBoat(ctx, boatX, riverTop, time, boatTilt + Math.sin(time * 2.2) * 0.044);

  drawSoilForeground(ctx, theme);

  drawSluiceGateBack(ctx, theme, {
    lanternGlow,
    pondLevel,
    riverLevel,
    flowDir,
    flowStrength,
    highTideIndicator: key === "high_tide",
    culvertCreatures,
    time,
  });

  // 3-Layer Unified Net & Flow Pipeline:
  // Layer 1: Net Back + Waterfall Arc
  drawNetBack(ctx, time, net);
  drawWaterfallArc(ctx, theme, time, flowDir, flowStrength, pondTop, riverTop);

  // Layer 2: Continuous Flow Entities + Pond Detritus & Falling Leaves + Pond/Hut Creatures (ALL BEHIND Sluice Frame Posts!)
  if (unifiedFlowCount > 0) {
    drawUnifiedFlowEntities(ctx, time, unifiedFlowCount);
  }
  drawPondDetritus(ctx, theme, trees.leafDropProgress, time);
  drawWorldCreatures(ctx, key, t, time, {
    skinnyShrimp,
    shrimpHitNet,
    showQuestionMark,
    showMosquitoes,
    hut,
    segment,
    netTorn: net.torn,
  });

  // Hero shrimp in shrimp_dream_sea while swimming through pond/open sluice (sx < 1790 -> BEHIND sluice posts!)
  let heroShrimpX = 1060;
  if (key === "shrimp_dream_sea") {
    if (time < 55.45) {
      heroShrimpX = 1060;
    } else if (time < 56.15) {
      heroShrimpX = lerp(1060, 1645, easeInOutCubic(clamp((time - 55.45) / 0.70, 0, 1)));
    } else {
      heroShrimpX = lerp(1645, 1935, easeInOutCubic(clamp((time - 56.15) / 0.80, 0, 1)));
    }
    if (heroShrimpX < 1790) {
      drawShrimp(ctx, heroShrimpX, 822, 2.2, 1, { hero: true, bindle: true, time });
    }
  }

  // Sluice Front Frame (concrete slabs, wooden plank, 2 vertical concrete posts, crank) ALWAYS ABOVE ALL FLOW CREATURES!
  drawSluiceFrameFront(ctx, theme, {
    gateOpen,
    crankAngle,
  });

  // Front 2.5D Mangrove stilt roots in front of pond water & creatures
  drawMangroveFrontRoots(ctx, theme, trees);

  // Characters
  if (ba.visible) {
    drawGrandmother(ctx, ba.x, ba.y, time, {
      pose: ba.pose,
      expression: ba.expression,
      facing: ba.facing,
      isSpeaking,
    });
  }
  if (ong.visible) {
    drawGrandfather(ctx, ong.x, ong.y, time, {
      pose: ong.pose,
      expression: ong.expression,
      facing: ong.facing,
      isSpeaking,
      hat: ong.hat,
    });
  }

  // Layer 3: Net Front + River Foam (clamped above soil) + Hut Front (mosquito net & baskets IN FRONT!)
  drawNetFront(ctx, time, net);
  drawRiverFoam(ctx, time, flowDir, flowStrength * foamScale, pondTop, riverTop);
  if (key === "shrimp_dream_sea" && heroShrimpX >= 1790) {
    // Draw Hero shrimp + wooden carrying stick + bindle + Ủa?! ABOVE net & foam so it pops immediately!
    drawShrimp(ctx, heroShrimpX, 820, 2.2, 1, { hero: true, bindle: true, time });
    if (shrimpHitNet) {
      ctx.save();
      ctx.fillStyle = "#FF6A4D";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 6.5;
      ctx.font = `800 44px "Baloo2Local", sans-serif`;
      ctx.textAlign = "center";
      ctx.strokeText("Ủa?!", heroShrimpX, 722);
      ctx.fillText("Ủa?!", heroShrimpX, 722);
      ctx.restore();
    }
  }
  drawHutFront(ctx, { ...hut, time });
  if (moneyStack) {
    drawMoneyStack(ctx, 330, 680, moneyStack.heightFrac, moneyStack.flyAwayT || 0);
  }

  if (showFlashlight) {
    drawFlashlightSpotlight(ctx, 1722, 646, 1975, 852, time, flashlightBeamOn);
  }

  if (tideArrows) {
    drawTideArrow(ctx, tideArrows.x, tideArrows.y, tideArrows.dirDown, time);
    drawTideArrow(ctx, tideArrows.x + 95, tideArrows.y, tideArrows.dirDown, time + 0.5);
  }

  ctx.restore();

  // Screen-space overlays (always crisp 70-75% screen width, never occluded by trees/camera!)
  if (seaDreamScale > 0.02) {
    drawThoughtBubbleSea(ctx, 360, 488, seaDreamScale);
  }
  if (showAstronomy) {
    drawAstronomyCard(ctx, time, segProgress);
  }
  if (showBanknotes) {
    drawBanknotes(ctx, time, segProgress);
  }

  drawKineticTitle(ctx, title, time, segEndSec);
  drawSubtitle(ctx, subtitle);
}

function drawUnifiedFlowEntities(ctx, time, count) {
  // Continuous 3-phase flow across x = 1520 -> 2030 with ZERO clip at x=1790!
  for (let i = 0; i < count; i++) {
    const p = (time * 0.72 + i / count) % 1;
    let x, y, rot;
    if (p < 0.48) {
      // Phase 1: Inside culvert swimming right
      const lp = p / 0.48;
      x = lerp(1520, 1785, lp);
      y = 812 + (i % 3) * 22 + Math.sin(time * 7 + i) * 3;
      rot = 0.05;
    } else if (p < 0.78) {
      // Phase 2: Crossing open sluice mouth & sliding down curved waterfall arc
      const lp = (p - 0.48) / 0.30;
      x = lerp(1785, 1915, lp);
      y = 816 + lp * lp * 46 + (i % 2) * 14;
      rot = 0.48; // +27 deg slide tilt
    } else {
      // Phase 3: Settling into teardrop tail at random angles
      const lp = (p - 0.78) / 0.22;
      x = lerp(1915, 2030, lp);
      y = 855 + Math.sin(i * 2.1) * 18;
      rot = ((i % 5) - 2) * 0.25;
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    if (i % 3 === 0) drawCrab(ctx, 0, 0, 0.74, time + i);
    else drawShrimp(ctx, 0, 0, 0.88, 1, { pink: i % 2 === 0, time });
    ctx.restore();
  }
}

function drawCulvertFlowCreatures(ctx, time, flowDir, count) {
  for (let i = 0; i < count; i++) {
    const p = (time * 0.85 + i / count) % 1;
    const x = flowDir > 0 ? lerp(1490, 1790, p) : lerp(1790, 1490, p);
    const y = 808 + (i % 3) * 26 + Math.sin(time * 7 + i) * 4;
    if (i % 3 === 0) drawCrab(ctx, x, y, 0.78, time + i);
    else drawShrimp(ctx, x, y, 0.9, flowDir, { pink: i % 2 === 0, time });
  }
}

function drawWorldCreatures(ctx, key, t, time, flags) {
  const { skinnyShrimp, showSeaDream, shrimpHitNet, showQuestionMark, showMosquitoes, hut, segment, netTorn } = flags;

  if (skinnyShrimp) {
    drawShrimp(ctx, 1020, 845, 2.05, 1, { skinny: true, time });
    drawCrab(ctx, 900, 910, 0.85, time);
  } else if (key === "open_sluice_in") {
    for (let i = 0; i < 6; i++) {
      const p = (time * 0.75 + i * 0.16) % 1;
      const rx = lerp(1465, 1220, p);
      const ry = 820 + (i % 3) * 24;
      if (i % 3 === 0) drawCrab(ctx, rx, ry, 0.82, time + i);
      else drawShrimp(ctx, rx, ry, 0.92, -1, { pink: i % 2 === 0, time });
    }
  } else if (key === "mangrove_leaves") {
    drawShrimp(ctx, 790 + Math.sin(time * 2) * 14, 882, 1.0, 1, { pink: true, time });
    drawShrimp(ctx, 945 + Math.cos(time * 2) * 14, 868, 0.95, -1, { pink: false, time });
    drawShrimp(ctx, 1085 + Math.sin(time * 1.8) * 12, 888, 0.96, 1, { pink: true, time });
    drawShrimp(ctx, 1205 + Math.cos(time * 1.9) * 10, 875, 0.92, -1, { pink: false, time });
    drawCrab(ctx, 855, 910, 0.9, time);
    drawCrab(ctx, 1145, 910, 0.9, time + 1);
    drawFish(ctx, 915 + Math.sin(time * 2.2) * 18, 838, 1.0, 1);
    drawFish(ctx, 1030 + Math.cos(time * 2.0) * 15, 845, 0.95, -1);
  } else if (key === "forgot_tie_tail") {
    for (let i = 0; i < 24; i++) {
      const p = (time * 0.95 + i * 0.041) % 1;
      const ex = lerp(2030, 2170, p);
      const ey = 885 + Math.sin(i * 2.3 + p * 6) * 22;
      if (i % 3 === 0) drawCrab(ctx, ex, ey, 0.88, time + i);
      else drawShrimp(ctx, ex, ey, 0.95, 1, { pink: i % 2 === 0, time });
    }
  } else if (key === "pull_heavy_net" && netTorn) {
    for (let i = 0; i < 26; i++) {
      const p = (time * 1.1 + i * 0.038) % 1;
      const ex = lerp(2025, 2180, p);
      const ey = 885 + Math.sin(i * 1.9 + p * 5) * 22;
      if (i % 3 === 0) drawCrab(ctx, ex, ey, 0.88, time + i);
      else drawShrimp(ctx, ex, ey, 0.95, 1, { pink: i % 2 === 0, time });
    }
  } else if (key === "why_shrimp_leave") {
    drawShrimp(ctx, 1060, 835, 1.85, 1, { pink: true, time });
    drawCrab(ctx, 840, 908, 0.9, time);
    drawFish(ctx, 940 + Math.sin(time * 1.6) * 20, 810, 1.0, 1);
  } else if (key === "shrimp_dream_sea") {
    // Handled above foam in Layer 3
  } else {
    drawShrimp(ctx, 880 + Math.sin(time * 1.6) * 28, 830 + Math.cos(time * 2.1) * 5, 1.0, Math.cos(time * 1.6) >= 0 ? 1 : -1, { pink: true, time });
    drawShrimp(ctx, 1180 + Math.cos(time * 1.4) * 26, 855 + Math.sin(time * 1.9) * 5, 0.95, Math.sin(time * 1.4) >= 0 ? -1 : 1, { pink: false, time });
    drawCrab(ctx, 790 + Math.sin(time * 2.2) * 6, 908, 0.9, time);
    drawCrab(ctx, 1270 + Math.cos(time * 2.0) * 6, 908, 0.9, time + 1.5);
    drawFish(ctx, 990 + Math.sin(time * 1.8) * 38, 815 + Math.sin(time * 2.5) * 4, 1.0, Math.cos(time * 1.8) >= 0 ? 1 : -1);
  }

  if (showQuestionMark) {
    ctx.save();
    ctx.fillStyle = "#FCE078";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 7;
    ctx.font = `800 58px "Baloo2Local", sans-serif`;
    ctx.textAlign = "center";
    ctx.strokeText("?", 1060, 760);
    ctx.fillText("?", 1060, 760);
    ctx.restore();
  }

  // Only show floor shrimp mound during hut_sort_mosquito (cleared once sorted into NHÀ ĂN / BÁN baskets!)
  if (key === "hut_sort_mosquito") {
    const dumpT = clamp((time - segment.start) / 0.75, 0, 1);
    drawShrimpMound(ctx, 330, 678, time, dumpT);
  }

  if (showMosquitoes) {
    const netClosed = hut.showNet && hut.netDrop > 0.5;
    for (let i = 0; i < 12; i++) {
      const p1 = i * 1.37;
      const p2 = i * 2.11;
      const w1 = 2.6 + (i % 4) * 0.7;
      const w2 = 3.1 + (i % 3) * 0.8;
      let mx, my, tilt;
      if (netClosed) {
        // Swarm chaotically outside left/right edges, bumping & bouncing off net!
        const isLeft = i % 2 === 0;
        const baseX = isLeft ? 105 : 555;
        const bounce = Math.abs(Math.sin(time * 4.5 + p1)) * (isLeft ? -26 : 26);
        mx = baseX + bounce + Math.sin(time * w1 + p1) * 14;
        my = 560 + (i % 6) * 20 + Math.cos(time * w2 + p2) * 14;
        tilt = isLeft ? 0.25 : -0.25;
      } else {
        // Organic scattered entry positions from all directions (ZERO horizontal or diagonal row!)
        const SCATTER = [
          [95, 290], [540, 240], [210, 410], [455, 360],
          [135, 470], [345, 225], [575, 445], [275, 315],
          [495, 295], [165, 245], [405, 455], [240, 210],
        ];
        const tMosqStart = getWordTime(segment, "muỗi", 0.25) - 0.55;
        const delay = ((i * 3) % 5) * 0.08;
        const swoop = clamp((time - (tMosqStart + delay)) / 0.72, 0, 1);
        const [startX, startY] = SCATTER[i % SCATTER.length];
        const targetX = 330 + Math.sin(time * w1 + p1) * (125 + (i % 3) * 35);
        const targetY = 530 + ((i * 41) % 105) + Math.cos(time * w2 + p2) * 28;
        mx = lerp(startX, targetX, easeInOutCubic(swoop));
        my = lerp(startY, targetY, easeInOutCubic(swoop));
        if (Math.abs(mx - 330) < 44 && Math.abs(my - 572) < 40) {
          mx += mx >= 330 ? 50 : -50;
        }
        tilt = Math.cos(time * w1 + p1) * 0.42 + (i % 2 === 0 ? 0.18 : -0.18);
      }
      drawMosquito(ctx, mx, my, time + i, 1.65, tilt);
    }
  }
}
