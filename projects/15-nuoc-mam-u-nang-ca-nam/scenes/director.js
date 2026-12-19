import {
  CANVAS_W,
  CANVAS_H,
  GROUND_Y,
  getTheme,
  applyMoodTint,
  OUTLINE,
  CREAM_WHITE,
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
  drawHills,
  drawForegroundCornerFoliage,
} from "../../../src/assets/world.js";
import {
  drawMicrobe,
  drawDetailedRock,
} from "../../../src/assets/textures.js";
import {
  drawSplitRatioBar,
  drawProcessMagnifier,
  drawAnimatedCounter,
  drawCycleDiagram,
} from "../../../src/assets/infographics.js";
import {
  drawGrandfather,
  drawGrandmother,
  drawBentArm,
  getOngShoulderPos,
  getBaShoulderPos,
} from "../../../src/assets/characters.js";
import { evaluateCameraTrack } from "./camera.js";
import {
  BARREL_CX,
  BARREL_TOP_Y,
  TAP_X,
  TAP_Y,
  VESSEL_X,
  PLATFORM_DECK_Y,
  PLATFORM_STAND_X,
  DINING_CX,
  drawCoastalGroundAndPier,
  drawSaltWarehouse,
  drawSpoiledFishTable,
  drawGiantFishSauceBarrel,
  drawCoastalDiningTable,
  drawSprintDustTrail,
} from "./props_custom.js";

/**
 * Episode 15 (V2): Nước Mắm Ủ Nắng Cả Năm (60.45s)
 * - Fixes ALL 15 points from feedback-video.md:
 *   1. Sturdy stepped wooden platform on LEFT of barrel (tap & jar on RIGHT 100% unobstructed!)
 *   2. Salt shed stroke bug fixed + crisp yellow bitter brine droplets
 *   3. Real plug pull + glowing amber stream + aroma wisps (`00:07.0–00:10.5`)
 *   4. Ông 2-handed full-size boulder placement synced 1-to-1 with rock pile (`00:24.6–00:28.3`)
 *   5. Ông reaching deep OVER open fish barrel sprinkling salt INTO fish + Bà active `wave_warn` (`00:28.6–00:31.3`)
 *   6. Organic proportional sour froth + ZERO Bà teleport + Ông sprinting off-frame leaving dust clouds (`00:31.6–00:35.3`)
 *   7. Bà holding a REAL wooden ladle pouring real amber liquid onto barrel top (`00:43.6–00:47.3`)
 *   8. Glass NHĨ bottle visibly filling 10%->90% with animated Ông/Bà acting (`00:48.0–00:51.6`)
 *   9. Signature Act-5 `drawCycleDiagram` (`00:52.0–00:55.6`) with 3 custom icon nodes & curved arrows
 *  10. Warm family dinner finale (`00:56.0–01:00.45`): real chopstick dipping, flat-rested chopsticks, warm wave, ZERO stiff V-arm `cheer`!
 */
export function renderScene(ctx, state) {
  const { time, segment, isSpeaking, title } = state;
  const theme = getTheme(0);
  const isFlashback = time >= 28.60 && time < 35.48;

  // Evaluate camera + crisp impact punch-zooms
  const baseCam = evaluateCameraTrack(time);
  const punchRock =
    punchZoom(time, 25.55, 0.035, 0.20) +
    punchZoom(time, 26.55, 0.035, 0.20) +
    punchZoom(time, 27.55, 0.035, 0.20);
  const punchFoam = punchZoom(time, 32.15, 0.065, 0.28);
  const punchNhi = punchZoom(time, 49.65, 0.055, 0.26);
  const foamShake =
    time >= 32.15 && time <= 32.75
      ? (1 - (time - 32.15) / 0.60) * 10
      : 0;

  const cam = {
    ...baseCam,
    zoom: baseCam.zoom + punchRock + punchFoam + punchNhi,
    shake: foamShake,
  };

  // --- BARREL & WORLD STATE TIMELINE ---
  let cutawayOpen = 0;
  if (time >= 11.15 && time <= 14.70) {
    cutawayOpen = smoothstep(11.15, 11.65, time) * (1 - smoothstep(14.35, 14.70, time));
  } else if (time >= 35.60 && time <= 43.75) {
    cutawayOpen = smoothstep(35.60, 36.15, time) * (1 - smoothstep(43.35, 43.75, time));
  }

  let fermentProgress = 0;
  if (time < 11.15) {
    fermentProgress = 1.0;
  } else if (time < 35.60) {
    fermentProgress = 0.0;
  } else if (time < 40.40) {
    fermentProgress = smoothstep(35.80, 40.10, time);
  } else {
    fermentProgress = 1.0;
  }

  // Exact 1-to-1 synced boulder placement during `24.6–28.3s`!
  // Each 1.0s cycle (`24.8, 25.8, 26.8`): Ông hoists rock (0..0.68) and sets it onto bamboo mat (0.68..1.0)!
  let pressRocksCount = 6;
  if (time >= 10.95 && time < 24.55) {
    pressRocksCount = 0;
  } else if (time >= 24.55 && time < 28.45) {
    const cycTime = Math.max(0, time - 24.65);
    const placed = Math.floor(cycTime / 0.92) + (cycTime % 0.92 >= 0.66 ? 1 : 0);
    pressRocksCount = clamp(1 + placed, 1, 6);
  } else if (isFlashback) {
    pressRocksCount = 0;
  }

  const foamProgress =
    time >= 31.70 && time <= 35.45
      ? smoothstep(31.70, 32.35, time) * (1 - smoothstep(35.10, 35.45, time))
      : 0;

  // Tap plug pulled cleanly out (`7.1–11.0s` AND `43.7–51.8s`)!
  let tapOpen = 0;
  let amberStream = 0;
  if (time >= 7.10 && time <= 11.02) {
    tapOpen = smoothstep(7.10, 7.65, time);
    amberStream = smoothstep(7.45, 7.95, time) * (1 - smoothstep(10.72, 11.02, time));
  } else if (time >= 43.70 && time <= 51.85) {
    tapOpen = smoothstep(43.70, 44.15, time);
    amberStream = smoothstep(44.00, 44.45, time) * (1 - smoothstep(51.50, 51.85, time));
  }

  // Rising amber fill inside glass NHĨ bottle (`10% -> 90%` across `48.0–51.4s`)!
  const mamNhiBottle = time >= 47.75 && time <= 52.10;
  const bottleFill = mamNhiBottle ? lerp(0.10, 0.90, smoothstep(48.05, 51.35, time)) : 0.85;

  // Bà's real ladle pouring cycle (`43.8–47.5s`): 2 lively scoop-and-pour arcs peaking cleanly right at 44.5s & 45.8s!
  let recirculatePour = 0;
  if (time >= 43.85 && time <= 47.55) {
    const pCyc = ((time - 43.85) % 1.48) / 1.48;
    recirculatePour = smoothstep(0.06, 0.22, pCyc) * (1 - smoothstep(0.78, 0.94, pCyc));
  }

  const showCaiLuHighlight = time >= 40.80 && time <= 43.45;
  const recirculateArrow = time >= 43.85 && time <= 47.55;
  const ongChopsticksRested = time >= 59.10;

  // --- 1. SKY ---
  drawSkyAndCelestial(ctx, theme, time, cam, {
    sunAlpha: 1,
    overcast: 0,
    birds: true,
    sunMotes: true,
  });

  // --- 2. WORLD SPACE ---
  ctx.save();
  applyCamera(ctx, cam, time);

  // 2A. Distant coastal hills & village ground
  drawHills(ctx, theme, cam);
  drawCoastalGroundAndPier(ctx, theme, time);

  // 2B. Salt Aging Warehouse (`x: 250..426`) — ZERO stray diagonal stroke!
  drawSaltWarehouse(ctx, time, { highlightDrops: time >= 14.4 && time <= 17.8 });

  // 2C. Hook Spoiled Fish Table (`0.0–3.5s` only)
  if (time < 3.60) {
    drawSpoiledFishTable(ctx, time, smoothstep(0.25, 1.40, time));
  }

  // 2D. CENTERPIECE GIANT BANDED HARDWOOD BARREL + LEFT STEPPED WORKING PLATFORM
  drawGiantFishSauceBarrel(ctx, time, {
    cutawayOpen,
    fermentProgress,
    pressRocksCount,
    showBambooMat: time < 11.0 || (time >= 24.55 && !isFlashback),
    foamProgress,
    tapOpen,
    hidePlug: time >= 7.10 && time <= 11.02, // drawn right inside Ông's pulled-back hand!
    amberStream,
    mamNhiBottle,
    bottleFill,
    showCaiLuHighlight,
    recirculatePour,
    recirculateArrow,
    showLeftPlatform: time >= 3.30, // hidden during Hook table close-up so left side is clean!
  });

  // 2E. Warm Coastal Family Dining Table (`DINING_CX = 1325`)
  drawCoastalDiningTable(ctx, time, { ongChopsticksRested });

  // 2F. CHARACTERS (100% Paired Action–Reaction Ông ↔ Bà + lookAt + ZERO teleport!)
  const { ong, ba, handAction, sprintDust } = computeCharacters(time, isSpeaking);

  // Draw swirling dust clouds right BEHIND Ông's sprinting heels (`33.35–35.40s`!)
  drawGrandfather(ctx, ong.x, ong.y, time, ong);
  drawGrandmother(ctx, ba.x, ba.y, time, ba);
  if (sprintDust > 0.02) {
    drawSprintDustTrail(ctx, ong.x, ong.y, time, sprintDust);
  }

  if (handAction) {
    renderCustomHandAction(ctx, handAction, ong, ba, time, tapOpen, recirculatePour);
  }

  ctx.restore(); // End World Space

  // --- 3. SCREEN-SPACE OVERLAYS & INFOGRAPHICS ---
  if (isFlashback) {
    const fbA =
      smoothstep(28.60, 28.95, time) * (1 - smoothstep(35.15, 35.48, time));
    applyMoodTint(ctx, "warm", fbA * 0.22);
    drawFlashbackVignette(ctx, fbA);
  }

  // 3A. Golden 3:1 Ratio Split Bar (`11.20–14.42s`)
  if (time >= 11.20 && time <= 14.42) {
    const p = smoothstep(11.20, 11.95, time) * (1 - smoothstep(14.15, 14.42, time));
    drawSplitRatioBar(ctx, CANVAS_W * 0.5, 295, {
      leftPct: 0.75,
      leftLabel: "3 PHẦN CÁ CƠM",
      rightLabel: "1 PHẦN MUỐI",
      leftColor: "#29B6F6",
      rightColor: "#F5EFE0",
      progress: p,
      width: 520,
    });
  }

  // 3B. Micro-Science Process Magnifier (`17.65–24.45s`)
  if (time >= 17.65 && time <= 24.45) {
    const enterP = smoothstep(17.65, 18.00, time);
    const exitP = smoothstep(24.18, 24.45, time);
    const isEnzymePhase = time >= 20.35;
    drawProcessMagnifier(ctx, CANVAS_W * 0.5, 515, 146, {
      progress: enterP,
      exitProgress: exitP,
      titleTop: isEnzymePhase ? "MEN BỤNG CÁ CHỊU MẶN" : "MUỐI KHÓA VI KHUẨN",
      titleBottom: isEnzymePhase ? "TẠO VỊ NGỌT HẬU" : "KHÔNG THỂ GÂY THỐI!",
      dimBackdrop: 0.26,
      drawContentFn: (mCtx, rad) => drawMicroScienceLens(mCtx, rad, time, isEnzymePhase),
    });
  }

  // 3C. 12-Month Fermentation Counter (`35.75–40.45s`)
  if (time >= 35.75 && time <= 40.45) {
    const p = smoothstep(35.85, 39.85, time);
    drawAnimatedCounter(ctx, CANVAS_W * 0.5, 292, {
      from: 1,
      to: 12,
      progress: p,
      unit: " THÁNG",
      label: "Ủ NẮNG CHÍN CHƯỢP",
      color: "#FFB300",
      decimals: 0,
    });
  }

  // 3D. SIGNATURE ACT-5 CIRCULAR CYCLE DIAGRAM (`52.00–55.78s` — MUỐI → NẮNG → THỜI GIAN!)
  if (time >= 51.95 && time <= 55.82) {
    const enterP = smoothstep(51.95, 52.20, time);
    const exitP = smoothstep(55.45, 55.80, time);
    // Sequential activation matching voice beats: 52.0s (Node 1) -> 53.0s (Node 2) -> 54.1s (Node 3 & close loop!)
    let activeCount = 0;
    if (time < 53.0) {
      activeCount = lerp(0.0, 1.0, smoothstep(52.0, 52.75, time));
    } else if (time < 54.1) {
      activeCount = lerp(1.0, 2.0, smoothstep(53.0, 53.80, time));
    } else {
      activeCount = lerp(2.0, 3.3, smoothstep(54.1, 54.95, time));
    }

    drawCycleDiagram(ctx, 360, 408, 122, {
      activeCount,
      progress: enterP,
      exitProgress: exitP,
      time,
      dimBackdrop: 0.20,
      nodes: [
        {
          label: "MUỐI GIỮ CÁ",
          color: "#29B6F6",
          drawIconFn: drawCycleIconSaltFish,
        },
        {
          label: "NẮNG THỨC MEN",
          color: "#FFB300",
          drawIconFn: drawCycleIconSunEnzyme,
        },
        {
          label: "12 THÁNG → MẮM NHĨ",
          color: "#E65100",
          drawIconFn: drawCycleIconAmberDrop,
        },
      ],
    });
  }

  drawForegroundCornerFoliage(ctx, time, cam, {
    style: "tropical",
    alpha: 0.84,
  });

  // --- 4. TOP KINETIC TITLE / HOOK (NO BOTTOM SUBTITLES!) ---
  if (title) {
    drawKineticTitle(ctx, title, time, segment ? segment.end : time + 3);
  }
}

// --- Custom Crisp Vector Icons for Act-5 `drawCycleDiagram` ---
function drawCycleIconSaltFish(ctx, r) {
  ctx.save();
  // Silver anchovy curve
  ctx.fillStyle = "#5C9EC4";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(2, 6, r * 0.56, r * 0.24, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-r * 0.48, 8);
  ctx.lineTo(-r * 0.74, -1);
  ctx.lineTo(-r * 0.70, 17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Sparkling white cubic salt crystals above fish
  for (const [dx, dy, s] of [[-12, -14, 11], [6, -18, 12], [18, -6, 9]]) {
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(dx - s * 0.5, dy - s * 0.5, s, s, 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawCycleIconSunEnzyme(ctx, r, time) {
  ctx.save();
  // Radiant golden sun with rotating rays + glowing enzyme sparkles
  ctx.strokeStyle = "#FF9800";
  ctx.lineWidth = 3.0;
  ctx.lineCap = "round";
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + time * 0.9;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (r * 0.45), Math.sin(a) * (r * 0.45));
    ctx.lineTo(Math.cos(a) * (r * 0.74), Math.sin(a) * (r * 0.74));
    ctx.stroke();
  }
  ctx.fillStyle = "#FFD54F";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Tiny enzyme sparkles
  ctx.fillStyle = "#FFF59D";
  ctx.beginPath();
  ctx.arc(-5, -4, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCycleIconAmberDrop(ctx, r) {
  ctx.save();
  // Luminous translucent amber Nước Mắm Nhĩ teardrop + mini clock badge!
  ctx.fillStyle = "#D85C0B";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.68);
  ctx.bezierCurveTo(r * 0.54, -r * 0.05, r * 0.52, r * 0.64, 0, r * 0.68);
  ctx.bezierCurveTo(-r * 0.52, r * 0.64, -r * 0.54, -r * 0.05, 0, -r * 0.68);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Golden inner highlight
  ctx.fillStyle = "#FFCA28";
  ctx.beginPath();
  ctx.ellipse(-6, 6, 5.5, 11, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMicroScienceLens(ctx, rad, time, isEnzymePhase) {
  ctx.save();
  const bg = ctx.createRadialGradient(0, 0, 12, 0, 0, rad);
  if (isEnzymePhase) {
    bg.addColorStop(0, "#FFE082");
    bg.addColorStop(0.65, "#E69A28");
    bg.addColorStop(1, "#A6520E");
  } else {
    bg.addColorStop(0, "#E0F7FA");
    bg.addColorStop(0.7, "#80DEEA");
    bg.addColorStop(1, "#268CA0");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(-rad, -rad, rad * 2, rad * 2);

  const crystals = [
    [-78, -46, 18],
    [72, -52, 20],
    [-84, 48, 17],
    [78, 44, 19],
    [0, -82, 16],
    [0, 82, 17],
  ];
  for (let i = 0; i < crystals.length; i++) {
    const [cx, cy, sz] = crystals[i];
    const bob = Math.sin(time * 3.5 + i) * 3;
    ctx.save();
    ctx.translate(cx, cy + bob);
    ctx.rotate(0.25 * (i % 2 ? 1 : -1));
    ctx.fillStyle = CREAM_WHITE;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-sz * 0.5, -sz * 0.5, sz, sz, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(180, 226, 240, 0.55)";
    ctx.fillRect(-sz * 0.1, -sz * 0.4, sz * 0.5, sz * 0.8);
    ctx.restore();
  }

  if (!isEnzymePhase) {
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 4.2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    for (const [mx, my, ph] of [
      [-22, -14, 0],
      [24, -10, 2.1],
      [0, 22, 4.2],
    ]) {
      const jitX = Math.sin(time * 9 + ph) * 4;
      const jitY = Math.cos(time * 8 + ph) * 4;
      drawMicrobe(ctx, mx + jitX, my + jitY, 17, time, {
        type: "bacteria",
        color: "#8E63B5",
        phase: ph,
      });
    }

    ctx.fillStyle = "#FFCA28";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 54, 10, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-14, 54, 28, 22, 4);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = "#B0C9D9";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(-18, 0, 32, 18, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (let d = 0; d < 6; d++) {
      const dp = (time * 1.1 + d * 0.17) % 1;
      const dx = lerp(4, 78, dp);
      const dy = Math.sin(dp * Math.PI * 2 + d) * 28;
      ctx.fillStyle = "#FF8F00";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(dx, dy, 7.5 * (0.7 + 0.4 * Math.sin(dp * Math.PI)), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFF59D";
      ctx.beginPath();
      ctx.arc(dx - 2, dy - 2, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let e = 0; e < 5; e++) {
      const ea = time * 2.8 + (e / 5) * Math.PI * 2;
      const ex = -16 + Math.cos(ea) * 44;
      const ey = Math.sin(ea) * 34;
      ctx.fillStyle = "#FFF176";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(ex, ey, 7.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

function renderCustomHandAction(ctx, action, ong, ba, time, tapOpen, recirculatePour) {
  const oSh = getOngShoulderPos(ong);
  const bSh = getBaShoulderPos(ba);
  const maxLen = 84;

  if (action.type === "pull_tap") {
    // CROUCHED Ông gripping & visibly pulling the carved wooden plug RIGHT OUT of the spout!
    const pull = smoothstep(7.15, 7.80, time);
    const hx = lerp(TAP_X + 16, TAP_X + 54, pull);
    const hy = lerp(TAP_Y, TAP_Y - 12, pull);

    // Carved wooden tap plug visibly gripped inside Ông's pulled-back hand!
    ctx.save();
    ctx.translate(hx - 4, hy);
    ctx.rotate(pull * 0.25);
    ctx.fillStyle = "#C68B4B";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.roundRect(-8, -11, 16, 22, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + hx) * 0.5, oSh.backY + 18, hx + 6, hy - 5, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5, oSh.frontY + 20, hx, hy + 4, oSh.shirtColor, false, maxLen);
  } else if (action.type === "place_press_rocks") {
    // Ông standing on LEFT wooden deck (`PLATFORM_STAND_X = 664`) facing RIGHT (+1):
    // 2 hands holding a FULL-SIZE faceted pressing boulder (`rx=28, ry=16`) lifting over rim and placing DIRECTLY onto bamboo mat!
    const cyc = ((Math.max(0, time - 24.65)) % 0.92) / 0.92;
    const placeP = smoothstep(0.08, 0.66, cyc);
    const liftArc = Math.sin(placeP * Math.PI) * 34;
    const hx = lerp(ong.x + 28, BARREL_CX - 102, placeP);
    const hy = lerp(ong.y - 84, BARREL_TOP_Y - 10, placeP) - liftArc;

    // Only draw boulder in Ông's hands while he is carrying/lowering it (`cyc < 0.68`)!
    if (cyc < 0.68) {
      drawDetailedRock(ctx, hx + 12, hy - 2, 26, 15, 1588 + Math.floor(time), { style: "cliff" });
    }
    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + hx) * 0.5, oSh.backY - 12, hx + 18, hy - 6, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5, oSh.frontY - 6, hx + 2, hy + 4, oSh.shirtColor, false, maxLen);

    // Bà below handing up the next real rock toward the platform!
    const bPass = Math.sin(time * 5.2) * 5;
    const bHx = ba.x + 26;
    const bHy = ba.y - 114 + bPass;
    drawDetailedRock(ctx, bHx + 4, bHy - 8, 22, 13, 1599, { style: "cliff" });
    drawBentArm(ctx, bSh.backX, bSh.backY, bSh.backX + 12, bSh.backY - 12, bHx + 8, bHy - 4, bSh.sleeveColor, true, maxLen);
    drawBentArm(ctx, bSh.frontX, bSh.frontY, bSh.frontX + 18, bSh.frontY - 8, bHx - 4, bHy + 2, bSh.sleeveColor, true, maxLen);
  } else if (action.type === "sprinkle_tiny_salt") {
    // Flashback: Ông on LEFT deck (`x = 678`, facing +1) leaning right so his hand reaches DEEP OVER the open fish rim (`x = 765`)!
    const shake = Math.sin(time * 12) * 5;
    const hx = 762 + shake;
    const hy = BARREL_TOP_Y - 36;
    drawBentArm(ctx, oSh.backX, oSh.backY, oSh.backX - 10, oSh.backY + 18, oSh.backX + 2, oSh.backY + 34, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5, oSh.frontY - 14, hx, hy, oSh.shirtColor, false, 96);

    // Tiny wooden salt spoon held RIGHT ABOVE the open silver fish bed + 3 comedic salt grains falling straight INTO the barrel!
    ctx.save();
    ctx.fillStyle = "#D4A15A";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(hx, hy - 3, 24, 6, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "rgba(44,34,30,0.5)";
    ctx.lineWidth = 1.2;
    for (let g = 0; g < 3; g++) {
      const gp = (time * 2.1 + g * 0.33) % 1;
      ctx.beginPath();
      ctx.arc(hx + 22 + (g - 1) * 6, hy + 4 + gp * 38, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  } else if (action.type === "recirculate_pair") {
    // Ông crouched at RIGHT bottom tap dipping wooden scoop into jar!
    const oDip = Math.sin(time * 3.8) * 6;
    const oHx = VESSEL_X + 4;
    const oHy = GROUND_Y - 56 + oDip;
    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + oHx) * 0.5, oSh.backY + 16, oHx + 6, oHy - 4, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + oHx) * 0.5, oSh.frontY + 18, oHx - 2, oHy + 4, oSh.shirtColor, false, maxLen);
    // Wooden scoop held in Ông's hands at the jar!
    ctx.save();
    ctx.fillStyle = "#B67C42";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(oHx - 6, oHy + 4, 12, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Bà on LEFT wooden platform (`x = 672`, facing +1) gripping a REAL LARGE WOODEN LADLE tilted to pour amber sauce onto barrel top!
    const tilt = lerp(-0.15, 0.58, recirculatePour);
    const bHx = 716;
    const bHy = BARREL_TOP_Y - 34 + recirculatePour * 6;
    drawBentArm(ctx, bSh.backX, bSh.backY, (bSh.backX + bHx) * 0.5, bSh.backY - 10, bHx - 10, bHy - 4, bSh.sleeveColor, true, maxLen);
    drawBentArm(ctx, bSh.frontX, bSh.frontY, (bSh.frontX + bHx) * 0.5, bSh.frontY - 6, bHx + 4, bHy + 4, bSh.sleeveColor, true, maxLen);

    // Clear Wooden Dipping Ladle / Bucket with glowing amber sauce inside tipping right at (724, BARREL_TOP_Y - 26)!
    ctx.save();
    ctx.translate(bHx + 6, bHy + 2);
    ctx.rotate(tilt);
    // Handle
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(12, 0);
    ctx.stroke();
    ctx.strokeStyle = "#A46B35";
    ctx.lineWidth = 3.5;
    ctx.stroke();
    // Wooden bucket/bowl cup filled with glowing amber fish sauce!
    ctx.fillStyle = "#C68B4B";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-2, -6);
    ctx.lineTo(26, -6);
    ctx.lineTo(22, 16);
    ctx.lineTo(2, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#E66A12";
    ctx.beginPath();
    ctx.ellipse(12, -5, 13, 4.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (action.type === "dinner_feast") {
    // WARM FAMILY DINNER FINALE (`56.0–60.45s`):
    // Real chopstick dipping (`56.0–59.1s`) -> Ông lowers chopsticks flat onto bowl & gives a warm friendly 1-hand wave (`59.1–60.45s`)!
    // ZERO stiff V-arm `cheer` pose, ZERO floating chopsticks!
    const ongWaving = time >= 59.10;
    const dipBob = Math.sin(time * 4.8) * 5.5;

    if (ongWaving) {
      // Ông rests back hand comfortably on table/lap and waves warmly with front hand!
      drawBentArm(ctx, oSh.backX, oSh.backY, oSh.backX - 12, oSh.backY + 18, oSh.backX + 4, oSh.backY + 34, oSh.shirtColor, false, maxLen);
      const wv = Math.sin(time * 10) * 11;
      drawBentArm(ctx, oSh.frontX, oSh.frontY, oSh.frontX + 22, oSh.frontY - 12, oSh.frontX + 26 + wv, oSh.frontY - 40, oSh.shirtColor, false, maxLen);
    } else {
      // Ông holds chopsticks directly in his hand dipping crisp greens into the glowing fish-sauce saucer!
      drawBentArm(ctx, oSh.backX, oSh.backY, oSh.backX - 10, oSh.backY + 18, oSh.backX + 4, oSh.backY + 34, oSh.shirtColor, false, maxLen);
      const oTipX = DINING_CX - 34;
      const oTipY = GROUND_Y - 102 + dipBob;
      drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + oTipX) * 0.5, oSh.frontY + 14, oTipX, oTipY, oSh.shirtColor, false, maxLen);

      // Pair of chopsticks anchored right in Ông's hand!
      ctx.save();
      ctx.strokeStyle = "#7D481D";
      ctx.lineWidth = 2.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(oTipX - 6, oTipY - 4);
      ctx.lineTo(DINING_CX - 6, GROUND_Y - 73 + dipBob);
      ctx.moveTo(oTipX - 4, oTipY + 2);
      ctx.lineTo(DINING_CX - 5, GROUND_Y - 71 + dipBob);
      ctx.stroke();
      ctx.fillStyle = "#66BB6A";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(DINING_CX - 6, GROUND_Y - 72 + dipBob, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Bà holds chopsticks directly in her front hand dipping gently & smiling warmly (back hand resting naturally!)
    drawBentArm(ctx, bSh.backX, bSh.backY, bSh.backX + 10, bSh.backY + 18, bSh.backX - 4, bSh.backY + 34, bSh.sleeveColor, true, maxLen);
    const bTipX = DINING_CX + 34;
    const bTipY = GROUND_Y - 102 - dipBob * 0.8;
    drawBentArm(ctx, bSh.frontX, bSh.frontY, (bSh.frontX + bTipX) * 0.5, bSh.frontY + 14, bTipX, bTipY, bSh.sleeveColor, true, maxLen);

    ctx.save();
    ctx.strokeStyle = "#7D481D";
    ctx.lineWidth = 2.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(bTipX + 6, bTipY - 4);
    ctx.lineTo(DINING_CX + 6, GROUND_Y - 73 - dipBob * 0.8);
    ctx.moveTo(bTipX + 4, bTipY + 2);
    ctx.lineTo(DINING_CX + 5, GROUND_Y - 71 - dipBob * 0.8);
    ctx.stroke();
    ctx.fillStyle = "#66BB6A";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(DINING_CX + 6, GROUND_Y - 72 - dipBob * 0.8, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function computeCharacters(time, isSpeaking) {
  let ong = {
    x: 468,
    y: GROUND_Y,
    pose: "hold_nose",
    expression: "panic",
    facing: 1,
    isSpeaking: false,
    hat: false,
    scale: 1.06,
    lookAt: "right",
  };
  let ba = {
    x: 604,
    y: GROUND_Y,
    pose: "hands_on_hips",
    expression: "exasperated",
    facing: -1,
    isSpeaking: false,
    scale: 1.06,
    lookAt: "left",
  };
  let handAction = null;
  let sprintDust = 0;

  if (time < 3.25) {
    // 00: Hook — Spoiled sun-baked fish! Ông holds nose in panic <-> Bà hands_on_hips exasperated!
    ong.x = 468;
    ong.y = GROUND_Y;
    ong.facing = 1;
    ong.pose = "hold_nose";
    ong.expression = "panic";
    ong.lookAt = "right";

    ba.x = 604;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "hands_on_hips";
    ba.expression = "exasperated";
    ba.lookAt = "left";
  } else if (time < 7.05) {
    // 01: Wide reveal — Bà closest to barrel pointing cleanly LEFT, Ông amazed right!
    ba.x = 1138;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "point_right";
    ba.expression = "smug";
    ba.lookAt = "left";
    ba.isSpeaking = isSpeaking;

    ong.x = 1210;
    ong.y = GROUND_Y;
    ong.facing = -1;
    ong.pose = "idle";
    ong.expression = "amazed";
    ong.lookAt = "left";
  } else if (time < 11.05) {
    // 02: Crisp Tap & Jar Close-up — Ông crouched pulling wooden plug out of tap <-> Bà clapping delightedly!
    ong.x = 1152;
    ong.y = GROUND_Y;
    ong.facing = -1;
    ong.pose = "crouch_custom";
    ong.expression = "amazed";
    ong.lookAt = "left";
    handAction = { type: "pull_tap" };

    ba.x = 1236;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "clap";
    ba.expression = "celebrate";
    ba.lookAt = "left";
  } else if (time < 14.48) {
    // 03: Golden 3:1 ratio — Bà pointing cleanly LEFT, Ông tossing silver anchovies!
    ba.x = 1132;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "point_right";
    ba.expression = "smug";
    ba.lookAt = "left";
    ba.isSpeaking = isSpeaking;

    ong.x = 1202;
    ong.y = GROUND_Y;
    ong.facing = -1;
    ong.pose = "toss";
    ong.expression = "happy";
    ong.lookAt = "left";
  } else if (time < 17.65) {
    // 04: Salt aging warehouse close-up (`x = 412`) — Bà pointing cleanly LEFT at salt shed, Ông amazed!
    ba.x = 478;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "point_right";
    ba.expression = "smug";
    ba.lookAt = "left";
    ba.isSpeaking = isSpeaking;

    ong.x = 548;
    ong.y = GROUND_Y;
    ong.facing = -1;
    ong.pose = "idle";
    ong.expression = "amazed";
    ong.lookAt = "left";
  } else if (time < 20.42) {
    // 05: Micro-science magnifier intro
    ba.x = 1134;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "point_right";
    ba.expression = "smug";
    ba.lookAt = "left";

    ong.x = 1204;
    ong.y = GROUND_Y;
    ong.facing = -1;
    ong.pose = "idle";
    ong.expression = "amazed";
    ong.lookAt = "left";
  } else if (time < 24.52) {
    // 06: Close-up #2 on Enzyme Magnifier — characters cleanly offscreen right
    ba.x = 1275;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "idle";
    ong.x = 1345;
    ong.y = GROUND_Y;
    ong.facing = -1;
    ong.pose = "idle";
  } else if (time < 28.58) {
    // 07: Pressing bamboo mat & REAL full-size faceted rocks!
    // Ông stands firmly on LEFT wooden deck placing rocks onto bamboo mat <-> Bà hands rocks up from below!
    ong.x = PLATFORM_STAND_X;
    ong.y = PLATFORM_DECK_Y;
    ong.facing = 1;
    ong.pose = "custom_arms";
    ong.expression = "strain";
    ong.lookAt = "right";
    handAction = { type: "place_press_rocks" };

    ba.x = 576;
    ba.y = GROUND_Y;
    ba.facing = 1;
    ba.pose = "custom_arms";
    ba.expression = "happy";
    ba.lookAt = "up";
  } else if (time < 31.65) {
    // 08: Sepia Flashback — Ông on LEFT deck reaching deep OVER fish rim sprinkling 3 grains <-> Bà active wave_warn below!
    ong.x = 678;
    ong.y = PLATFORM_DECK_Y;
    ong.facing = 1;
    ong.pose = "custom_arms";
    ong.expression = "smug";
    ong.lookAt = "right";
    handAction = { type: "sprinkle_tiny_salt" };

    ba.x = 578;
    ba.y = GROUND_Y;
    ba.facing = 1;
    ba.pose = "wave_warn";
    ba.expression = "exasperated";
    ba.lookAt = "up";
    ba.headTilt = Math.sin(time * 9.5) * 0.10; // lively head-shake warning!
  } else if (time < 35.48) {
    // 09: TWIST PAYOFF — ZERO BÀ TELEPORT! Bà stays on LEFT (`578->648`) holding her nose exasperatedly!
    // Ông panics (`31.65-33.40s`), then SPRINTS RIGHT OFF-FRAME (`33.40-35.35s`, fast acceleration + swirling dust clouds!)
    const baStep = smoothstep(31.65, 32.35, time);
    ba.x = lerp(578, 648, baStep);
    ba.y = GROUND_Y;
    ba.facing = 1;
    ba.pose = "hold_nose";
    ba.expression = "exasperated";
    ba.lookAt = "right";

    if (time < 33.80) {
      ong.x = 1105;
      ong.y = GROUND_Y;
      ong.facing = -1;
      ong.pose = "panic";
      ong.expression = "panic";
      ong.lookAt = "left";
    } else {
      const sp = clamp((time - 33.80) / 1.48, 0, 1);
      const accel = sp * sp;
      ong.x = lerp(1105, 1480, accel);
      ong.y = GROUND_Y;
      ong.facing = 1;
      ong.pose = "walk";
      ong.expression = "panic";
      ong.bodyTilt = 0.28; // dramatic cartoon forward sprint lean!
      ong.lookAt = "right";
      sprintDust = clamp((time - 33.82) / 0.22, 0, 1);
    }
  } else if (time < 40.55) {
    // 10: 12 months sunlit fermentation
    ba.x = 1126;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "point_right";
    ba.expression = "happy";
    ba.lookAt = "left";

    ong.x = 1192;
    ong.y = GROUND_Y;
    ong.facing = -1;
    ong.pose = "idle";
    ong.expression = "amazed";
    ong.lookAt = "left";
  } else if (time < 43.65) {
    // 11: HERO CLOSE-UP #4 (`Cái Lù`, 1.58x) — characters cleanly offscreen right
    ong.x = 1240;
    ong.y = GROUND_Y;
    ong.facing = -1;
    ong.pose = "idle";
    ba.x = 1310;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "idle";
  } else if (time < 47.75) {
    // 12: Recirculating Pull & Pour — Bà on LEFT platform pouring REAL wooden ladle <-> Ông crouched at RIGHT bottom tap!
    ba.x = 672;
    ba.y = PLATFORM_DECK_Y;
    ba.facing = 1;
    ba.pose = "custom_arms";
    ba.expression = "happy";
    ba.lookAt = "right";

    ong.x = 1152;
    ong.y = GROUND_Y;
    ong.facing = -1;
    ong.pose = "crouch_custom";
    ong.expression = "happy";
    ong.lookAt = "left";
    handAction = { type: "recirculate_pair" };
  } else if (time < 52.00) {
    // 13: First Pure Drop — Rising glass NHĨ bottle (`10% -> 90%`)!
    // Dynamic acting (NOT frozen 4s!): Ông shifts from `amazed` -> nodding & sniffing aroma `happy`; Bà proudly points `smug`!
    ba.x = 1164;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "point_right";
    ba.expression = "smug";
    ba.lookAt = "left";

    ong.x = 1236;
    ong.y = GROUND_Y;
    ong.facing = -1;
    ong.pose = "idle";
    ong.expression = time < 49.55 ? "amazed" : "happy";
    ong.headTilt = time >= 49.55 ? Math.sin(time * 5.2) * 0.09 : 0;
    ong.lookAt = "left";
  } else if (time < 55.85) {
    // 14: Act-5 Cycle Diagram Sky Panorama — Ông & Bà strolling peacefully below toward dining table
    const wP = smoothstep(52.1, 55.5, time);
    ong.x = lerp(1152, DINING_CX - 76, wP);
    ong.y = GROUND_Y;
    ong.facing = 1;
    ong.pose = "walk";
    ong.expression = "happy";
    ong.lookAt = "right";

    ba.x = lerp(1218, DINING_CX + 62, wP);
    ba.y = GROUND_Y;
    ba.facing = wP < 0.85 ? 1 : -1;
    ba.pose = "walk";
    ba.expression = "happy";
    ba.lookAt = wP < 0.85 ? "right" : "left";
  } else {
    // 15: Warm Coastal Family Dining Finale — dipping veggies into glowing fish sauce & warm 1-hand wave (ZERO stiff cheer!)
    ong.x = DINING_CX - 76;
    ong.y = GROUND_Y;
    ong.facing = 1;
    ong.pose = "custom_arms";
    ong.expression = "happy";
    ong.headTilt = Math.sin(time * 4.2) * 0.06;
    ong.lookAt = time >= 59.10 ? "camera" : "right";

    ba.x = DINING_CX + 76;
    ba.y = GROUND_Y;
    ba.facing = -1;
    ba.pose = "custom_arms";
    ba.expression = "happy";
    ba.headTilt = Math.sin(time * 4.0 + 0.8) * 0.05;
    ba.lookAt = "left";
    handAction = { type: "dinner_feast" };
  }

  return { ong, ba, handAction, sprintDust };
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
