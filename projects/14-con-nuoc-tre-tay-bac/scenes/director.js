import {
  CANVAS_W,
  CANVAS_H,
  GROUND_Y,
  getTheme,
  applyMoodTint,
  OUTLINE,
} from "../../../src/theme/palette.js";
import {
  clamp,
  lerp,
  smoothstep,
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
  drawWaterSplash,
  drawLimestoneMountains,
} from "../../../src/assets/effects.js";
import {
  drawGrandfather,
  drawGrandmother,
  drawBentArm,
  getOngShoulderPos,
  getBaShoulderPos,
} from "../../../src/assets/characters.js";
import {
  drawDetailedRock,
  drawRockCluster,
} from "../../../src/assets/textures.js";
import { evaluateCameraTrack } from "./camera.js";
import {
  TERRACE_Y,
  STREAM_Y,
  STREAM_BED_Y,
  WEIR_X,
  WHEEL_X,
  WHEEL_CY,
  WHEEL_R,
  drawTerracedHillAndHut,
  drawStreamBedAndEarth,
  drawStoneWeir,
  drawBambooAqueduct,
  drawGiantWaterwheel,
  drawWaterYoke,
  drawDrenchStream,
  drawTeacup,
} from "./props_custom.js";

/**
 * Episode 14: Cọn Nước Tre Tây Bắc (63.63s)
 * - Uses shared src/assets/effects.js (`drawLimestoneMountains`, `drawDynamicWaterSurface`,
 *   `drawWaterSplash`, `drawRain` clipped strictly at `clipY`, `drawStormFlash`)
 * - Uses `pose: "crouch_custom"` for stacking stone weir boulders (ZERO rubber arms!)
 * - 2 dedicated 1.58x Hero Mechanism Snap Close-ups: 45° bamboo scoop tube & wooden mortise/rattan hub!
 * - ZERO bottom subtitles, rock-solid locked "hold", 30fps butter-smooth S-curves!
 */
export function renderScene(ctx, state) {
  const { time, segment, isSpeaking, title } = state;

  // --- STRICT WEATHER SYNC (Storm rain ONLY during flood beats 48.6-55.8s!) ---
  const isFloodStorm = time >= 48.55 && time <= 56.15;
  const stormBlend = isFloodStorm
    ? smoothstep(48.55, 49.35, time) * (1 - smoothstep(55.45, 56.15, time))
    : 0;
  const overcast = stormBlend * 0.90;
  const rainIntensity = stormBlend * 0.92;
  const sunAlpha = overcast > 0.35 ? 0 : clamp(1 - overcast * 1.4, 0, 1);
  const theme = getTheme(0);

  const isFlashback = time >= 32.0 && time < 40.86;

  // Evaluate camera + crisp impact punch-zooms
  const baseCam = evaluateCameraTrack(time);
  const punchSplash = punchZoom(time, 38.08, 0.06, 0.28);
  const punchSnap = punchZoom(time, 54.12, 0.075, 0.30);
  const floodShake =
    time >= 54.08 && time <= 54.68
      ? (1 - (time - 54.08) / 0.60) * 12
      : 0;

  const cam = {
    ...baseCam,
    zoom: baseCam.zoom + punchSplash + punchSnap,
    shake: floodShake,
  };

  // --- STREAM & WATERWHEEL PHYSICS ---
  // Stone weir is HIDDEN before 11.85s so building the weir at 11.85-14.95s is a true animated reveal!
  const stoneCount =
    time < 11.85
      ? 0
      : time < 15.15
        ? Math.min(7, Math.floor(clamp((time - 11.85) / 3.05, 0, 1) * 7.8))
        : 7;

  // Water mode & level (calm before weir is built -> ramps into strong rapids -> flood surge!)
  let waterMode = "rapids";
  let streamTopY = STREAM_Y;
  if (time >= 11.5 && time < 13.6) {
    waterMode = "calm";
    streamTopY = STREAM_Y + 8;
  } else if (isFloodStorm) {
    waterMode = "flood";
    streamTopY = STREAM_Y - lerp(0, 34, stormBlend);
  } else {
    waterMode = "rapids";
    streamTopY = STREAM_Y;
  }

  // Smooth animated wooden lock beam sliding into spokes (`49.45->50.45s`), held (`50.45->52.15s`), pulled out (`52.15->52.45s`)!
  const lockBeamSlide =
    time >= 49.45 && time <= 52.48
      ? smoothstep(49.45, 50.45, time) * (1 - smoothstep(52.15, 52.45, time))
      : 0;
  const lockedBeam = lockBeamSlide >= 0.92;

  // Flood breakage STAYS broken through 56.05s (NEVER self-heals!) + broken wheel tilts & drifts downstream!
  const isFloodBroken = time >= 53.30 && time <= 56.05;
  const snappingP = isFloodBroken ? clamp((time - 53.30) / 1.15, 0, 1) : 0;
  const driftP = isFloodBroken ? smoothstep(54.05, 55.95, time) : 0;

  // Counter-clockwise wheel rotation
  let wheelAngle = -time * 0.72;
  if (time >= 50.45 && time <= 52.20) {
    wheelAngle = -50.45 * 0.72; // dead stopped by wooden beam!
  } else if (time > 52.20 && time <= 56.05) {
    wheelAngle = -50.45 * 0.72 - (time - 52.20) * 4.1; // wild dangerous flood spin!
  } else if (time >= 19.6 && time <= 23.8) {
    // Gentle slow motion during 45° Hero Mechanism Close-up so viewer reads the tube clearly!
    wheelAngle = -19.6 * 0.72 - (time - 19.6) * 0.22;
  } else if (isFlashback && time >= 37.4) {
    // Crisp steady rhythm during 90° straight-tube drench so each passing tube dumps a wave!
    wheelAngle = -37.4 * 0.72 - (time - 37.4) * 0.80;
  }

  const tubeMode = isFlashback ? "straight" : "angled";
  const pouringActive = !lockedBeam && !isFlashback && snappingP < 0.08;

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

  // 2A. Jagged Northwest Karst Limestone Mountains (`src/assets/effects.js`)
  drawLimestoneMountains(ctx, theme, cam, {
    seed: 14,
    peaks: 6,
    baseY: GROUND_Y + 14,
  });

  // 2B. High Terraced Rice Hill + Northwest Stilt House
  drawTerracedHillAndHut(ctx, time, { paddyWater: 1 });

  // 2C. Carved Rocky Stream Gorge & Cutaway Earth
  drawStreamBedAndEarth(ctx, theme, time);

  // 2D. Stacked Stone Weir in the Stream (revealed after Hook bucket-hauling!)
  const wheelReveal = smoothstep(3.40, 3.88, time);
  if (wheelReveal > 0.02) {
    ctx.save();
    ctx.globalAlpha = wheelReveal;
    drawStoneWeir(ctx, stoneCount);

    // 2E. Elevated Split-Bamboo Aqueduct running from Top of Wheel -> High Rice Terrace!
    drawBambooAqueduct(ctx, time, { flowStrength: pouringActive ? 1 : 0 });

    // 2F. Giant 10m Bamboo Waterwheel!
    drawGiantWaterwheel(ctx, wheelAngle, time, {
      tubeMode,
      showAngleGuide: time >= 20.0 && time <= 23.6,
      showStraight90Guide: time >= 32.5 && time <= 36.6,
      showNoNailBadge: time >= 41.2 && time <= 44.2,
      showHubHighlight: time >= 44.6 && time <= 48.3,
      lockBeamSlide,
      snappingProgress: snappingP,
      driftProgress: driftP,
      pouringActive,
    });
    ctx.restore();
  }

  // 2G. Dynamic Mountain Stream Rapids / Flood (`src/assets/effects.js`) — cleanly clipped to carved rocky gorge!
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(632, GROUND_Y - 120);
  ctx.lineTo(1146, GROUND_Y - 120);
  ctx.lineTo(1138, GROUND_Y);
  ctx.lineTo(1110, STREAM_BED_Y);
  ctx.lineTo(668, STREAM_BED_Y);
  ctx.lineTo(640, GROUND_Y);
  ctx.closePath();
  ctx.clip();
  drawDynamicWaterSurface(ctx, 636, 1142, streamTopY, STREAM_BED_Y, time, {
    mode: waterMode,
    waveAmp: waterMode === "flood" ? 10 : waterMode === "rapids" ? 6.5 : 3.2,
    flowSpeed: waterMode === "flood" ? 210 : waterMode === "rapids" ? 155 : 55,
    foam: true,
  });
  ctx.restore();

  // Paddle impact water splashes right where oncoming rapids hit bottom bamboo paddles!
  if (wheelReveal > 0.5 && !lockedBeam) {
    const pSp = (time * 2.8) % 1;
    drawWaterSplash(ctx, WHEEL_X - 24, streamTopY - 2, pSp, {
      dir: 1,
      scale: waterMode === "flood" ? 1.15 : 0.72,
      color: waterMode === "flood" ? "#E8E2CE" : "#E6F7FF",
    });
  }

  // 2H. CHARACTER CHOREOGRAPHY (Ông & Bà)
  const { ong, ba, handAction, carryYoke } = computeCharacters(time, isSpeaking);
  drawGrandfather(ctx, ong.x, ong.y, time, ong);
  drawGrandmother(ctx, ba.x, ba.y, time, ba);

  // Carrying Yoke & 2 Sloshing Buckets in Hook (0-3.5s)
  if (carryYoke) {
    drawWaterYoke(ctx, ong.x, ong.y - 102, time);
  }

  // Foreground Articulated Hands (`crouch_custom` passing/tossing stones, sliding lock beam, tea toast!)
  if (handAction) {
    renderCustomHandAction(ctx, handAction, ong, ba, time, lockBeamSlide);
  }

  // Rhythmic Wave-by-Wave Drench soaking Ông during Straight-Tube Flashback (`37.45-40.86s`)!
  if (time >= 37.45 && time <= 40.86) {
    drawDrenchStream(
      ctx,
      ong.x,
      ong.y,
      wheelAngle,
      clamp((time - 37.45) / 3.35, 0, 1),
      time
    );
  }

  ctx.restore(); // End World Space

  // --- 3. SHARED WEATHER EFFECTS (`effects.js`: strictly clipped at streamTopY/GROUND_Y!) ---
  if (rainIntensity > 0.02) {
    drawRain(ctx, cam, time, {
      intensity: rainIntensity,
      angleDeg: 15,
      clipY: Math.min(streamTopY, GROUND_Y),
      count: 60,
      splash: true,
      seed: 1409,
    });
  }
  drawStormFlash(ctx, time, [49.95, 53.92], 0.28);

  if (isFlashback) {
    const fbA =
      smoothstep(32.0, 32.35, time) * (1 - smoothstep(40.5, 40.85, time));
    applyMoodTint(ctx, "warm", fbA * 0.22);
    drawFlashbackVignette(ctx, fbA);
  } else if (stormBlend > 0.1) {
    applyMoodTint(ctx, "cool", stormBlend * 0.22);
  }

  drawForegroundCornerFoliage(ctx, time, cam, {
    style: "tropical",
    alpha: overcast > 0.5 ? 0.55 : 0.85,
  });

  // --- 4. TOP KINETIC TITLE / HOOK (NO BOTTOM SUBTITLES!) ---
  if (title) {
    drawKineticTitle(ctx, title, time, segment ? segment.end : time + 3);
  }
}

function renderCustomHandAction(ctx, action, ong, ba, time, lockBeamSlide = 0) {
  const oSh = getOngShoulderPos(ong);
  const bSh = getBaShoulderPos(ba);
  const maxLen = 84;

  if (action.type === "stack_stones_crouch") {
    // 2-PERSON CROUCHED COORDINATION on solid rocky-grassy left bank!
    // Shore stockpile behind Bà -> Bà passes stone to Ông -> Ông tosses stone along parabola into weir!
    drawRockCluster(ctx, 548, GROUND_Y + 2, 56, 24, 5, 1499, { style: "river" });

    const cycDur = 0.56;
    const rawCyc = Math.max(0, (time - 11.82) / cycDur);
    const cycIdx = Math.floor(rawCyc);
    const p = rawCyc - cycIdx; // 0..1 per boulder

    // Bà picking from shore pile & passing stone rightward to Ông
    const baPassP = smoothstep(0.0, 0.55, p);
    const baHx = lerp(ba.x - 16, ba.x + 28, baPassP);
    const baHy = lerp(GROUND_Y - 12, GROUND_Y - 26, Math.sin(baPassP * Math.PI));

    if (p < 0.58) {
      drawDetailedRock(ctx, baHx + 4, baHy, 11, 8, 500 + cycIdx * 7, { style: "river" });
    }
    drawBentArm(ctx, bSh.backX, bSh.backY, (bSh.backX + baHx) * 0.5, bSh.backY + 18, baHx + 6, baHy - 3, bSh.sleeveColor, true, maxLen);
    drawBentArm(ctx, bSh.frontX, bSh.frontY, (bSh.frontX + baHx) * 0.5, bSh.frontY + 20, baHx, baHy + 4, bSh.sleeveColor, true, maxLen);

    // Ông swinging & tossing each faceted rock along a real parabolic arc into the stream weir!
    const swingP = clamp(p / 0.42, 0, 1);
    const ongHx = lerp(ong.x + 8, ong.x + 38, Math.sin(swingP * Math.PI * 0.5));
    const ongHy = lerp(GROUND_Y - 20, GROUND_Y - 36, Math.sin(swingP * Math.PI));

    if (p < 0.42) {
      // Rock gripped in Ông's hands ready to toss
      drawDetailedRock(ctx, ongHx + 6, ongHy, 14, 10, 600 + cycIdx * 11, { style: "mossy" });
    } else if (p < 0.86) {
      // Parabolic flight of rock landing into the growing stone weir!
      const flyT = clamp((p - 0.42) / 0.44, 0, 1);
      const rx = lerp(ong.x + 42, WEIR_X + 2 + ((cycIdx % 3) - 1) * 18, flyT);
      const ry = lerp(GROUND_Y - 34, STREAM_Y + 6, flyT) - Math.sin(flyT * Math.PI) * 34;
      drawDetailedRock(ctx, rx, ry, 14, 10, 600 + cycIdx * 11, { style: "mossy", rotation: flyT * 2.2 });
    } else {
      // Crisp splash as stone plops into the stream weir!
      const spT = clamp((p - 0.84) / 0.16, 0, 1);
      drawWaterSplash(ctx, WEIR_X + 2 + ((cycIdx % 3) - 1) * 18, STREAM_Y - 2, spT, {
        dir: 1,
        scale: 0.72,
        color: "#E0F7FA",
      });
    }

    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + ongHx) * 0.5 - 2, oSh.backY + 18, ongHx + 5, ongHy - 5, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + ongHx) * 0.5, oSh.frontY + 20, ongHx + 2, ongHy + 4, oSh.shirtColor, false, maxLen);
  } else if (action.type === "lock_beam") {
    // Ông smoothly pushing & gripping the heavy wooden lock beam sliding horizontally into the spokes!
    const hx = lerp(ong.x - 16, 1068, lockBeamSlide);
    const hy = lerp(GROUND_Y - 94, 761, lockBeamSlide);
    drawBentArm(
      ctx,
      oSh.backX,
      oSh.backY,
      (oSh.backX + hx) * 0.5,
      oSh.backY + 12,
      hx - 14,
      hy - 6,
      oSh.shirtColor,
      false,
      maxLen
    );
    drawBentArm(
      ctx,
      oSh.frontX,
      oSh.frontY,
      (oSh.frontX + hx) * 0.5 + 4,
      oSh.frontY + 16,
      hx + 8,
      hy + 4,
      oSh.shirtColor,
      false,
      maxLen
    );
  } else if (action.type === "tea_toast") {
    // Warm Northwest Bankside Finale: Ông & Bà clink steaming teacups & wave warmly!
    const clinkP = smoothstep(60.6, 61.6, time);
    const wavePhase = time >= 61.8;
    const midX = (ong.x + ba.x) * 0.5;
    const cupY = GROUND_Y - 122 + Math.sin(time * 3.2) * 3;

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

function computeCharacters(time, isSpeaking) {
  let ong = {
    x: 495,
    y: TERRACE_Y,
    pose: "walk",
    expression: "exhausted",
    facing: -1,
    isSpeaking: false,
    hat: true,
    scale: 1.05,
    lookAt: "left",
  };
  let ba = {
    x: 412,
    y: TERRACE_Y,
    pose: "reach_help",
    expression: "worried",
    facing: 1,
    isSpeaking: false,
    scale: 1.05,
    lookAt: "right",
  };
  let handAction = null;
  let carryYoke = false;

  if (time < 3.50) {
    // 00: Hook — Ông exhausted hauling heavy water buckets uphill <-> Bà worried leaning forward offering handkerchief!
    const haulP = smoothstep(0.0, 3.1, time);
    ong.x = lerp(572, 488, haulP);
    ong.y = lerp(716, TERRACE_Y, haulP);
    ong.facing = -1;
    ong.pose = "walk";
    ong.expression = "exhausted";
    ong.lookAt = "left";
    ong.bodyTilt = -0.14;
    carryYoke = true;

    ba.x = 408;
    ba.y = TERRACE_Y;
    ba.facing = 1;
    ba.pose = "reach_help";
    ba.expression = time < 2.0 ? "worried" : "happy";
    ba.lookAt = "right";
  } else if (time < 11.69) {
    // 01 & 02: Bà stands on the RIGHT edge pointing cleanly to giant wheel (ZERO overlap across Ông!), Ông amazed on LEFT!
    ong.x = 426;
    ong.y = TERRACE_Y;
    ong.facing = 1;
    ong.pose = "idle";
    ong.expression = "amazed";
    ong.lookAt = "right";

    ba.x = 502;
    ba.y = TERRACE_Y;
    ba.facing = 1;
    ba.pose = "point_right";
    ba.expression = "smug";
    ba.lookAt = "right";
    ba.isSpeaking = isSpeaking;
  } else if (time < 15.30) {
    // 03: CROUCHED 2-person stone weir building on SOLID rocky-grassy left bank ledge!
    ong.x = 648;
    ong.y = GROUND_Y;
    ong.facing = 1;
    ong.pose = "crouch_custom";
    ong.expression = "strain";
    ong.lookAt = "right";
    handAction = { type: "stack_stones_crouch" };

    ba.x = 588;
    ba.y = GROUND_Y;
    ba.facing = 1;
    ba.pose = "crouch_custom";
    ba.expression = "happy";
    ba.lookAt = "right";
  } else if (time < 19.45) {
    // 04: Rapids pushing paddles — Bà closer to wheel pointing cleanly LEFT (ZERO overlap across Ông!), Ông amazed beside her!
    ba.x = 1148;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "point_right"; // facing -1 -> points LEFT toward wheel!
    ba.expression = "smug";
    ba.lookAt = "left";
    ba.isSpeaking = isSpeaking;

    ong.x = 1222;
    ong.y = GROUND_Y;
    ong.facing = -1;
    ong.pose = "idle";
    ong.expression = "amazed";
    ong.lookAt = "left";
  } else if (time < 23.75) {
    // 05: HERO CLOSE-UP #1 (45° beveled tube!) — Ông happy nodding eagerly observing 45° angle!
    ong.x = 1172;
    ong.y = GROUND_Y;
    ong.facing = -1;
    ong.pose = "idle";
    ong.expression = "happy";
    ong.lookAt = "left";
    ong.headTilt = Math.sin(time * 4.5) * 0.08;

    ba.x = 1345;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "idle";
    ba.lookAt = "left";
  } else if (time < 31.99) {
    // 06 & 07: Bottom scoop & Top pour — Ông crouches eagerly watching tubes scoop underwater!
    ong.x = 1162;
    ong.y = GROUND_Y;
    ong.facing = -1;
    ong.pose = "crouch";
    ong.expression = "amazed";
    ong.lookAt = "down";

    ba.x = 1345;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "idle";
    ba.lookAt = "left";
  } else if (time < 40.86) {
    // 08 & 09: Flashback 90° Mistake -> Ông smug <-> Bà exasperated (hands_on_hips/wave_warn) -> Ông drenched <-> Bà cover_laugh!
    ong.x = 1126;
    ong.y = GROUND_Y;
    ong.facing = -1;
    ba.x = 1226;
    ba.y = GROUND_Y;
    ba.facing = -1;

    if (time < 37.45) {
      ong.pose = "point_right";
      ong.expression = "smug";
      ong.lookAt = "left";
      ba.pose = time < 35.2 ? "hands_on_hips" : "wave_warn";
      ba.expression = "exasperated";
      ba.lookAt = "left";
    } else {
      ong.pose = "panic";
      ong.expression = "panic";
      ong.lookAt = "up";
      ba.pose = "cover_laugh";
      ba.expression = "laugh";
      ba.lookAt = "left";
    }
  } else if (time < 44.30) {
    // 10: Giant 10m Wheel — ZERO iron nails (Bà closer to wheel pointing cleanly LEFT, ZERO overlap across Ông!)
    ba.x = 1148;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "point_right";
    ba.expression = "smug";
    ba.lookAt = "left";
    ba.isSpeaking = isSpeaking;

    ong.x = 1222;
    ong.y = GROUND_Y;
    ong.facing = -1;
    ong.pose = "idle";
    ong.expression = "amazed";
    ong.lookAt = "left";
  } else if (time < 48.55) {
    // 11: HERO CLOSE-UP #2 (Wooden Mortise Hub & Rattan Lashing) — characters cleanly offscreen right!
    ong.x = 1215;
    ong.y = GROUND_Y;
    ong.facing = -1;
    ong.pose = "idle";
    ong.lookAt = "left";
    ba.x = 1295;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "idle";
    ba.lookAt = "left";
  } else if (time < 52.35) {
    // 12: Storm Flood — Ông leans in sliding wooden lock beam into spokes <-> Bà wave_warn + worried!
    ong.x = 1128;
    ong.y = GROUND_Y;
    ong.facing = -1;
    ong.pose = "custom_arms";
    ong.expression = "strain";
    ong.lookAt = "left";
    handAction = { type: "lock_beam" };

    ba.x = 1216;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "wave_warn";
    ba.expression = "worried";
    ba.lookAt = "left";
  } else if (time < 56.10) {
    // 13: Flood Warning — Wheel permanently broken & drifting downstream! Ông panic <-> Bà wave_warn + worried (BOTH cleanly inside frame!)
    ong.x = 1142;
    ong.y = GROUND_Y;
    ong.facing = -1;
    ong.pose = "panic";
    ong.expression = "panic";
    ong.lookAt = "left";

    ba.x = 1218;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "wave_warn";
    ba.expression = "worried";
    ba.lookAt = "left";
  } else {
    // 14 & 15: Warm Bankside Finale — Ông & Bà clink steaming teacups looking warmly at each other & wave!
    ong.x = 1140;
    ong.y = GROUND_Y;
    ong.facing = 1;
    ong.pose = "custom_arms";
    ong.expression = time >= 60.6 ? "celebrate" : "happy";
    ong.lookAt = "right";

    ba.x = 1228;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "custom_arms";
    ba.expression = time >= 60.6 ? "celebrate" : "happy";
    ba.lookAt = "left";
    handAction = { type: "tea_toast" };
  }

  return { ong, ba, handAction, carryYoke };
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
