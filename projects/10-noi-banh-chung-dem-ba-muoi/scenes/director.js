import {
  GROUND_Y,
  getTheme,
  applyMoodTint,
} from "../../../src/theme/palette.js";
import {
  clamp,
  lerp,
  smoothstep,
  EASE_POP_IN,
  EASE_POP_OUT,
} from "../../../src/engine/math.js";
import { applyCamera, punchZoom } from "../../../src/engine/camera_core.js";
import { drawKineticTitle } from "../../../src/engine/typography.js";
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
  drawProcessMagnifier,
} from "../../../src/assets/infographics.js";
import { evaluateCameraTrack } from "./camera.js";
import {
  TABLE_X,
  POT_X,
  PRESS_X,
  drawNightStarsMoonTet,
  drawNorthernTetBackdrop,
  drawTetCourtyardTerrain,
  drawTetKitchenForeground,
  drawPorkFatMeltMagnifier,
  drawChlorophyllMagnifier,
  drawColdShockMagnifier,
  drawBanhChungSummaryOverlay,
  drawTetPeachPetals,
} from "./props_custom.js";

function computeCharacterStates(time, sceneKey, isSpeaking) {
  // Default Courtyard Stance flanking Central Cutaway Boiling Hearth (`POT_X = 1105`)
  let ong = {
    x: 985,
    y: GROUND_Y,
    pose: "point_right",
    expression: "happy",
    facing: 1,
    isSpeaking,
    hat: false,
    visible: true,
  };
  let ba = {
    x: 1228,
    y: GROUND_Y,
    pose: "clap",
    expression: "happy",
    facing: -1,
    isSpeaking: false,
    visible: true,
  };

  if (sceneKey === "hook_banh_chung") {
    ong.x = 985;
    ong.pose = "point_right";
    ong.expression = "celebrate";
    ba.x = 1228;
    ba.pose = "clap";
  } else if (sceneKey === "prep_leaves_rice" || sceneKey === "prep_ingredients") {
    ong.x = 678;
    ong.pose = sceneKey === "prep_leaves_rice" ? "think" : "point_right";
    ong.facing = 1;
    ba.x = 838;
    ba.pose = "point_right"; // facing -1 flips point_right cleanly LEFT toward the 3 ingredient bowls!
    ba.facing = -1;
  } else if (sceneKey === "fold_la_dong") {
    // Bà stands right behind Table (`760`) folding emerald `lá dong` with both foreground arms!
    ba.x = 772;
    ba.pose = "custom_arms";
    ba.facing = -1;
    ong.x = 656;
    ong.pose = "idle";
    ong.facing = 1;
  } else if (sceneKey === "pork_fat_melt") {
    ong.x = 668;
    ong.pose = "point_right";
    ba.x = 852;
    ba.pose = "clap";
    ba.facing = -1;
  } else if (sceneKey === "tie_intro") {
    ong.x = 716;
    ong.pose = "point_right";
    ong.expression = "celebrate";
    ba.x = 842;
    ba.pose = "idle";
  } else if (sceneKey === "tie_too_tight") {
    // Tight tie snaps -> filling bursts! Ông clutches head in comedic shock (#1)!
    ong.x = 682;
    ong.pose = time > 30.2 ? "sad" : "idle";
    ong.expression = time > 30.2 ? "panic" : "strain";
    ba.x = 846;
    ba.pose = time > 30.2 ? "sad" : "idle";
    ba.expression = time > 30.2 ? "panic" : "happy";
  } else if (sceneKey === "tie_too_loose") {
    // Soggy mushy cake -> distinct drooping slumped-shoulder disappointment (`slump`)!
    ong.x = 682;
    ong.pose = "slump";
    ong.expression = "sad";
    ba.x = 846;
    ba.pose = "slump";
    ba.expression = "sad";
  } else if (sceneKey === "ba_tie_line_pot") {
    if (time < 39.2) {
      ba.x = 790;
      ba.pose = "clap";
      ba.facing = -1;
      ong.x = 684;
      ong.pose = "idle";
    } else {
      ba.x = 1212;
      ba.pose = "point_left";
      ba.facing = -1;
      ong.x = 995;
      ong.pose = "idle";
    }
  } else if (sceneKey === "boil_night_30" || sceneKey === "chlorophyll_green") {
    ong.x = 985;
    ong.pose = "point_right";
    ba.x = 1226;
    ba.pose = "clap";
  } else if (sceneKey === "ong_doze_burn") {
    // 53.9..55.6s: Ông dozes off slumped beside pot (`Zzz`); 55.6+s: wakes up clutching head in panic (#2)!
    ong.x = 992;
    if (time < 55.6) {
      ong.pose = "slump";
      ong.expression = "sad";
    } else {
      ong.pose = "sad";
      ong.expression = "panic";
    }
    ba.x = 1224;
    ba.pose = time < 55.6 ? "idle" : "sad";
    ba.expression = time < 55.6 ? "happy" : "panic";
  } else if (sceneKey === "cold_water_shock") {
    // 58.3..60.8s: Ông pours icy cold scoop (`hold_tool`); 60.8+s: both slump sad at hardened `lại gạo`!
    ong.x = 1005;
    if (time < 60.8) {
      ong.pose = "hold_tool";
      ong.expression = "happy";
      ba.x = 1220;
      ba.pose = "idle";
    } else {
      ong.pose = "slump";
      ong.expression = "sad";
      ba.x = 1220;
      ba.pose = "slump";
      ba.expression = "sad";
    }
  } else if (sceneKey === "hot_kettle_rule") {
    // Bà stands cleanly right (`1232`) pouring steaming hot kettle with 100% unobstructed face!
    ba.x = 1232;
    ba.pose = "custom_arms";
    ba.facing = -1;
    ong.x = 988;
    ong.pose = "think";
    ong.facing = 1;
  } else if (sceneKey === "wash_sap_shell") {
    // Bright morning! Bà stands behind Washing Tub (`PRESS_X = 1445`) scrubbing sticky resin (`custom_arms`)!
    ba.x = 1445;
    ba.pose = "custom_arms";
    ba.facing = -1;
    ong.x = 1325;
    ong.pose = "idle";
    ong.facing = 1;
  } else if (sceneKey === "stone_press_water") {
    // Ông stands directly BEHIND Heavy Stone Press Bench (`PRESS_X = 1445`) pushing BOTH hands down 20px!
    const pDown = smoothstep(75.8, 78.0, time);
    ong.x = PRESS_X;
    ong.y = GROUND_Y + pDown * 6.5;
    ong.pose = "custom_arms";
    ong.facing = 1;
    ong.expression = time >= 75.7 && time <= 79.4 ? "strain" : "happy";
    ba.x = 1326;
    ba.pose = "idle";
    ba.facing = 1;
  } else if (sceneKey === "firm_chewy_block") {
    ong.x = 1356;
    ong.pose = "point_right";
    ong.expression = "celebrate";
    ba.x = 1534;
    ba.pose = "clap";
    ba.facing = -1;
  } else if (sceneKey === "tet_morning_slice") {
    // Radiant Sáng Mùng Một Tết! Ông `cheer` (#1), Bà `clap`!
    ong.x = 1345;
    ong.pose = "cheer";
    ong.expression = "celebrate";
    ba.x = 1545;
    ba.pose = "clap";
    ba.expression = "celebrate";
    ba.facing = -1;
  } else if (sceneKey === "closing_summary") {
    // Seamless loop gliding right back to Frame 0 positions (`985, 1228`)!
    ong.x = lerp(1345, 985, smoothstep(89.9, 91.5, time));
    ong.pose = time < 95.4 ? "cheer" : "point_right"; // cheer (#2)
    ong.expression = "celebrate";
    ba.x = lerp(1545, 1228, smoothstep(89.9, 91.5, time));
    ba.pose = "clap";
    ba.expression = "happy";
    ba.facing = -1;
  }

  return { ong, ba };
}

export function renderScene(ctx, state) {
  const { time, segment, subtitle, isSpeaking, title } = state;
  const sceneKey = segment ? segment.sceneKey : "hook_banh_chung";

  // 1. NIGHT SKY (`Đêm Ba Mươi`, 42.2..69.6s) + SUNLIT TET MORNING (`70.0+s`) + CAMERA
  const nightMix =
    smoothstep(42.2, 43.2, time) * (1 - smoothstep(69.2, 70.1, time)) * 0.84;
  const theme = getTheme(nightMix);
  const cam = evaluateCameraTrack(time);

  // Snappy micro punch-zooms on key comedic & tactile impact beats!
  cam.zoom +=
    punchZoom(time, 30.2, 0.06, 0.28) +
    punchZoom(time, 55.6, 0.06, 0.28) +
    punchZoom(time, 77.2, 0.06, 0.28) +
    punchZoom(time, 84.65, 0.06, 0.28);

  if (time >= 30.2 && time <= 30.65) {
    cam.shake = Math.max(cam.shake || 0, 5.5);
  }
  if (time >= 55.6 && time <= 56.1) {
    cam.shake = Math.max(cam.shake || 0, 5.0);
  }

  // 2. CONTINUOUS WORLD STATION STATES
  let tableMode = "ingredients";
  let highlightIng = 0;
  if (sceneKey === "prep_ingredients") {
    highlightIng = time < 10.6 ? 1 : time < 12.2 ? 2 : 3;
  } else if (sceneKey === "fold_la_dong" || sceneKey === "pork_fat_melt") {
    tableMode = "folding";
  } else if (sceneKey === "tie_too_tight") {
    tableMode = time > 30.0 ? "burst_tight" : "neat_wrapped";
  } else if (sceneKey === "tie_too_loose") {
    tableMode = "soggy_loose";
  } else if (time >= 36.5) {
    tableMode = "neat_wrapped";
  }

  const potStems = time < 4.9 || time >= 39.2;
  const potCakesCount = time < 4.9 ? 4 : time < 41.2 ? 0 : time < 69.8 ? 4 : 4;
  const potGreenMix = time < 4.9 ? 1.0 : smoothstep(48.8, 52.8, time);
  let potWaterLevel = 0.86;
  if (time >= 4.9 && time < 42.0) {
    potWaterLevel = 0.0;
  } else if (time >= 42.0 && time < 43.6) {
    potWaterLevel = smoothstep(42.0, 43.6, time) * 0.88;
  } else if (time >= 53.9 && time < 58.3) {
    potWaterLevel = lerp(0.86, 0.14, smoothstep(54.0, 55.8, time));
  } else if (time >= 58.3 && time < 63.5) {
    potWaterLevel = lerp(0.14, 0.55, smoothstep(58.5, 60.5, time));
  } else if (time >= 63.5 && time < 69.8) {
    potWaterLevel = lerp(0.55, 0.9, smoothstep(64.2, 67.2, time));
  }

  const potFire =
    time < 4.9
      ? 0.55
      : time < 42.4
        ? 0.0
        : time < 45.2
          ? 1.0
          : time < 69.8
            ? 0.58
            : time >= 89.8
              ? 0.55
              : 0.0;
  const potBurnSmoke =
    smoothstep(55.0, 55.8, time) * (1 - smoothstep(57.5, 58.2, time));
  const kettlePouring = sceneKey === "hot_kettle_rule" && time >= 64.0 && time <= 68.8;
  const coldScoopPouring = sceneKey === "cold_water_shock" && time >= 58.4 && time <= 60.8;

  let pressMode = "sliced_8";
  if (time >= 4.9 && time < 69.8) {
    pressMode = "idle";
  } else if (time >= 69.8 && time < 75.08) {
    pressMode = "washing";
  } else if (time >= 75.08 && time < 80.2) {
    pressMode = "pressing";
  } else if (time >= 80.2 && time < 84.6) {
    pressMode = "firm_block";
  } else {
    pressMode = "sliced_8";
  }

  const pressDownP = smoothstep(75.8, 78.2, time);
  const wheyWaterP =
    smoothstep(77.0, 77.7, time) * (1 - smoothstep(79.6, 80.1, time));
  const revealPopP =
    time < 4.9
      ? 1.0
      : pressMode === "firm_block"
        ? clamp((time - 80.25) / 0.35, 0, 1)
        : clamp((time - 84.65) / 0.35, 0, 1);

  const { ong, ba } = computeCharacterStates(time, sceneKey, isSpeaking);

  // ==========================================================================
  // 3. SCREEN-SPACE SKY & ĐÊM BA MƯƠI STARS/CRESCENT MOON
  // ==========================================================================
  drawSkyAndCelestial(ctx, theme, time, cam, {
    sunAlpha: clamp(1 - nightMix * 1.35, 0, 1),
  });
  drawNightStarsMoonTet(ctx, time, nightMix);

  // ==========================================================================
  // 4. WORLD SPACE (2-LAYER Z-ORDER: HOUSE -> ÔNG & BÀ -> FOREGROUND TABLES/POT/STONE + LOCKED ARMS!)
  // ==========================================================================
  applyCamera(ctx, cam, time);

  drawHills(ctx, theme, cam);
  drawNorthernTetBackdrop(ctx, time, nightMix);
  drawTetCourtyardTerrain(ctx, theme);

  // Brand Mascots standing cleanly BEHIND wrapping table, boiling hearth & stone press bench!
  if (ba.visible) {
    drawGrandmother(ctx, ba.x, ba.y, time, ba);
  }
  if (ong.visible) {
    drawGrandfather(ctx, ong.x, ong.y, time, ong);
  }

  // Sleeping `Zzz` above Ông while dozing beside pot (`53.95..55.55s`)!
  if (sceneKey === "ong_doze_burn" && time < 55.55) {
    ctx.save();
    ctx.font = "900 18px 'Nunito', sans-serif";
    ctx.textAlign = "center";
    for (let z = 0; z < 3; z++) {
      const zp = (time * 0.78 + z * 0.33) % 1;
      ctx.globalAlpha = clamp((1 - zp) * 1.5, 0, 1);
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#2C221E";
      ctx.strokeText("Z", ong.x + 18 + zp * 22, ong.y - 156 - zp * 30);
      ctx.fillStyle = "#FFF2A8";
      ctx.fillText("Z", ong.x + 18 + zp * 22, ong.y - 156 - zp * 30);
    }
    ctx.restore();
  }

  // Foreground Kitchen Stations + Locked Foreground Hands/Tools!
  drawTetKitchenForeground(ctx, time, {
    tableMode,
    highlightIng,
    potStems,
    potCakesCount,
    potGreenMix,
    potWaterLevel,
    potFire,
    potBurnSmoke,
    kettlePouring,
    coldScoopPouring,
    pressMode,
    pressDownP,
    wheyWaterP,
    revealPopP,
    ong,
    ba,
  });

  // Closing 4-Pill Summary Overlay (`89.9..96.8s`)
  const sumStage =
    time >= 89.9 && time <= 96.8
      ? time < 91.0
        ? 1
        : time < 92.2
          ? 2
          : time < 93.4
            ? 3
            : 4
      : 0;
  drawBanhChungSummaryOverlay(ctx, time, sumStage);

  ctx.restore();

  // ==========================================================================
  // 5. SCREEN-SPACE MOOD TINTS, PEACH PETALS & WARRANTED SCIENTIFIC MAGNIFIERS
  // ==========================================================================
  if (potBurnSmoke > 0.1) {
    applyMoodTint(ctx, "danger", 0.22 * potBurnSmoke);
  }
  if (sceneKey === "cold_water_shock" && time > 59.5) {
    applyMoodTint(ctx, "cool", 0.18 * smoothstep(59.5, 60.5, time));
  }
  if (time < 4.5 || time >= 84.6) {
    drawTetPeachPetals(ctx, time, 0.85);
  }

  // Animated Counter on Hook: `0 → 10 TIẾNG` (`0.25..4.6s`) with crisp EASE_POP_IN / EASE_POP_OUT!
  if (time >= 0.25 && time <= 4.7) {
    const p = clamp((time - 0.25) / 1.4, 0, 1);
    const enterSc = EASE_POP_IN(clamp((time - 0.25) / 0.24, 0, 1));
    const exitP = clamp((time - 4.46) / 0.2, 0, 1);
    const exitSc = exitP > 0 ? Math.max(0, 1 - EASE_POP_OUT(exitP)) : 1;
    const sc = enterSc * exitSc;
    if (sc > 0.02) {
      ctx.save();
      ctx.translate(360, 355);
      ctx.scale(sc, sc);
      drawAnimatedCounter(ctx, 0, 0, {
        from: 0,
        to: 10,
        progress: p,
        unit: "TIẾNG",
        label: "LUỘC BÁNH KHÔNG NÁT",
        color: "#FFE055",
      });
      ctx.restore();
    }
  }

  // Magnifier 1: Pork Fat Melting Outward (`19.9..25.85s`)
  if (time >= 19.9 && time <= 25.9) {
    const p = clamp((time - 19.9) / 0.35, 0, 1);
    const ex = smoothstep(25.55, 25.9, time);
    const meltP = clamp((time - 20.6) / 3.2, 0, 1);
    drawProcessMagnifier(ctx, 360, 448, 132, {
      progress: p,
      exitProgress: ex,
      titleTop: "MẶT CẮT BÁNH CHƯNG",
      titleBottom: "MỠ TAN THẤM ĐẬU & NẾP",
      drawContentFn: (c, r) => drawPorkFatMeltMagnifier(c, r, time, meltP),
      dimBackdrop: true,
    });
  }

  // Magnifier 2: Chlorophyll from `Lá Dong` Dyeing Rice Emerald Green (`48.3..53.45s`)
  if (time >= 48.3 && time <= 53.5) {
    const p = clamp((time - 48.3) / 0.35, 0, 1);
    const ex = smoothstep(53.15, 53.5, time);
    const dyeP = clamp((time - 48.8) / 3.0, 0, 1);
    drawProcessMagnifier(ctx, 360, 448, 132, {
      progress: p,
      exitProgress: ex,
      titleTop: "CHẤT XANH LÁ DONG",
      titleBottom: "NHUỘM NẾP TỰ NHIÊN!",
      drawContentFn: (c, r) => drawChlorophyllMagnifier(c, r, time, dyeP),
      dimBackdrop: true,
    });
  }

  // Magnifier 3: Cold Water Shock (`LẠI GẠO` — Hardened Rice Grains, `60.0..63.55s`)
  if (time >= 60.0 && time <= 63.6) {
    const p = clamp((time - 60.0) / 0.32, 0, 1);
    const ex = smoothstep(63.25, 63.6, time);
    const shockP = clamp((time - 60.3) / 1.8, 0, 1);
    drawProcessMagnifier(ctx, 360, 448, 130, {
      progress: p,
      exitProgress: ex,
      titleTop: "GẶP NƯỚC LẠNH",
      titleBottom: "HẠT NẾP CO CỨNG · LẠI GẠO!",
      drawContentFn: (c, r) => drawColdShockMagnifier(c, r, time, shockP),
      dimBackdrop: true,
    });
  }

  // ==========================================================================
  // 6. TOP KINETIC TITLE / HOOK (Bottom subtitles disabled globally!)
  // ==========================================================================
  if (title && segment) {
    drawKineticTitle(ctx, title, time, segment.end);
  }
}
