import {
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
  easeOutBack,
} from "../../../src/engine/math.js";
import { applyCamera, punchZoom } from "../../../src/engine/camera_core.js";
import { drawKineticTitle } from "../../../src/engine/typography.js";
import {
  drawSkyAndCelestial,
  drawHills,
  drawForegroundCornerFoliage,
} from "../../../src/assets/world.js";
import { drawCycleDiagram } from "../../../src/assets/infographics.js";
import { drawWaterSplash } from "../../../src/assets/effects.js";
import { drawDetailedRock } from "../../../src/assets/textures.js";
import {
  drawGrandfather,
  drawGrandmother,
  drawBentArm,
  getOngShoulderPos,
  getBaShoulderPos,
} from "../../../src/assets/characters.js";
import { evaluateCameraTrack } from "./camera.js";
import {
  GROVE_CX,
  POND_CX,
  RACK_CX,
  HOUSE_CX,
  COOP_CX,
  drawVillageBambooBackdrop,
  drawHeroChoppableBamboo,
  drawVillageMudPond,
  drawShadedDryingRack,
  drawBambooHouseAndChickenCoop,
  drawVillageNeighbor,
} from "./props_custom.js";
import {
  renderMacroBambooBacteriaStage,
  renderMacroTermiteBreakTeethStage,
} from "./cutaway_stages.js";

/**
 * Episode 21: Kỹ Thuật Ngâm Tre Dưới Đáy Ao Bùn Chống Mối Mọt (61.31s)
 * Built from Day 1 with Motion-Preview + Adversarial Critic rules:
 * - Zero floating buildings, authentic rural Vietnamese bamboo & banana flora
 * - Active continuous multi-cycle motion on EVERY beat (ZERO statue freezes > 1.5s!)
 * - Exact verb-to-pose matching (chopping bamboo, pushing & stone-weighting raft, scrubbing/rinsing golden stalks,
 *   carrying raw green pole onto coop roof, roof collapsing into rubble, Ông CROUCHED low amid rubble + 2 neighbors laughing!)
 * - 2 High-Impact Dedicated Screen-Space Cutaways:
 *   Stage 2 (`14.20–22.05s`): Macro Cross-Section Inside Bamboo Tube (Bacteria devouring sugar `100% -> 0%`)
 *   Stage 3 (`31.50–36.25s`): Macro Termite Tooth-Break Comedy Gag (Mini-Burst #1: `33.7s / 34.2s`)
 */
export function renderScene(ctx, state) {
  const { time, segment, isSpeaking, title } = state;

  // Dispatch cleanly to the 2 Dedicated Screen-Space Cutaway Stages!
  if (time >= 14.20 && time < 22.05) {
    renderMacroBambooBacteriaStage(ctx, time);
    if (title) drawKineticTitle(ctx, title, time, segment ? segment.end : time + 3);
    return;
  }
  if (time >= 31.50 && time < 36.25) {
    renderMacroTermiteBreakTeethStage(ctx, time);
    if (title) drawKineticTitle(ctx, title, time, segment ? segment.end : time + 3);
    return;
  }

  // --- STAGE 1: MAIN OUTDOOR RURAL VILLAGE BAMBOO GROVE, MUD POND & HOMESTEAD ---
  const theme = getTheme(0);
  const baseCam = evaluateCameraTrack(time);
  const punchCrash = punchZoom(time, 49.55, 0.07, 0.30);
  const cam = {
    ...baseCam,
    zoom: baseCam.zoom + punchCrash,
    shake: time >= 49.45 && time <= 50.05 ? (1 - (time - 49.45) / 0.60) * 10 : 0,
  };

  // --- WORLD STATE & STRICT STATE CONTINUITY ---
  // Zone A Bamboo chopping (`4.7–9.3s`)
  const chopImpact = time >= 5.2 && time < 7.4 ? Math.max(0, Math.sin((time - 5.2) * 5.2)) : 0;
  const fallProgress = time >= 7.2 && time < 9.5 ? smoothstep(7.2, 8.75, time) : time >= 9.5 && time < 56.3 ? 1.0 : 0;

  // Zone B Mud Pond raft sinking & bubbling
  let showRaft = true;
  let sinkDepth = 0.88;
  let stonesCount = 3;
  let bubblesActive = false;
  let raftXOffset = 0;

  if (time >= 2.1 && time < 4.5) {
    // Hook whip to pond: Ông presses green bamboo raft down gently with pole — ZERO premature stones!
    sinkDepth = lerp(0.05, 0.72, smoothstep(2.55, 4.15, time));
    stonesCount = 0;
    bubblesActive = time >= 3.2;
  } else if (time >= 9.6 && time < 14.2) {
    // Pushing tied bundle into pond (`9.7–10.55s`), then throwing 3 real parabolic `drawDetailedRock` stones (`10.6–13.15s`)!
    raftXOffset = lerp(-62, 0, smoothstep(9.70, 10.55, time));
    stonesCount = time < 11.35 ? 0 : time < 12.15 ? 1 : time < 12.95 ? 2 : 3;
    sinkDepth = lerp(0.04, 0.96, smoothstep(11.30, 13.45, time));
    bubblesActive = time >= 12.4;
  } else if (time >= 22.05 && time < 26.4) {
    // Months passing: raft deep in mud bed, continuous fermentation gas bubbles rising!
    sinkDepth = 0.96;
    stonesCount = 3;
    bubblesActive = true;
  } else if (time >= 26.4 && time < 56.3) {
    // Already hauled out onto the shaded drying rack!
    showRaft = false;
  }

  // Zone B-C Shaded Drying Rack transformation (`26.4–31.5s`: muddy dark olive -> gleaming golden-amber!)
  const showRackStalks = time >= 26.4 && time < 56.3;
  const goldProgress = time < 26.4 ? 0 : smoothstep(28.0, 30.8, time);

  // Zone C Chicken Coop raw green bamboo twist & collapse (`41.0–55.8s`, synced right to `"sập"` at `49.68s`!)
  const hasRawGreenPole = time >= 43.25 && time < 56.25;
  const termitesChewing = time >= 46.42 && time < 49.65;
  let collapseP = 0;
  let chickensFleeing = 0;
  if (time >= 49.38 && time < 50.95) {
    // MINI-BURST #2 (`49.3s` cracking intact -> `49.8s` mid-crash rubble + dust + chickens scattering right on `"sập"`!)
    collapseP = smoothstep(49.38, 50.10, time);
    chickensFleeing = smoothstep(49.40, 50.75, time);
  } else if (time >= 50.95 && time < 56.25) {
    // STRICT STATE CONTINUITY: Coop remains 100% collapsed broken green rubble!
    collapseP = 1.0;
    chickensFleeing = 1.0;
  }

  // --- 1. SKY (accelerated time-lapse drift during `22.15–26.25s` 4-month soaking!) ---
  const skyTime = time >= 22.15 && time <= 26.35 ? time + (time - 22.15) * 4.5 : time;
  drawSkyAndCelestial(ctx, theme, skyTime, cam, {
    sunAlpha: 1.0,
    overcast: 0,
    birds: true,
    sunMotes: true,
  });

  // --- 2. WORLD SPACE ---
  ctx.save();
  applyCamera(ctx, cam, time);

  drawHills(ctx, theme, cam);
  drawVillageBambooBackdrop(ctx, theme, time);

  // 2A. ZONE A — Hero Choppable Mature Winter Bamboo
  drawHeroChoppableBamboo(ctx, time, {
    chopImpact,
    fallProgress,
    showWinterLeaves: time >= 4.6 && time < 9.5,
  });

  // 2B. ZONE B — Deep Cutaway Village Mud Pond (`ao bùn quê`)
  drawVillageMudPond(ctx, time, {
    showRaft,
    sinkDepth,
    stonesCount,
    bubblesActive,
    raftXOffset,
  });

  // Natural water splashes synchronized EXACTLY with each thrown rock landing (`11.35s`, `12.15s`, `12.95s`) & hook push (`2.85s`)!
  const splashEvents = [
    { t: 2.85, x: POND_CX - 22 },
    { t: 11.35, x: POND_CX - 54 },
    { t: 12.15, x: POND_CX },
    { t: 12.95, x: POND_CX + 54 },
  ];
  for (const ev of splashEvents) {
    if (time >= ev.t && time <= ev.t + 0.62) {
      const sp = (time - ev.t) / 0.62;
      drawWaterSplash(ctx, ev.x - 10, GROUND_Y + 8, sp, { dir: -1, scale: 1.25, color: "#E0F7FA" });
      drawWaterSplash(ctx, ev.x + 10, GROUND_Y + 8, sp, { dir: 1, scale: 1.25, color: "#B2EBF2" });
    }
  }

  // 2C. ZONE B-C — Shaded Bamboo Drying Rack (`giàn phơi râm`)
  drawShadedDryingRack(ctx, time, {
    showStalks: showRackStalks,
    goldProgress,
    sparkle: time >= 29.3 && time < 31.5,
  });

  // 2D. ZONE C — Sturdy 100-Yr Bamboo House & Chicken Coop
  drawBambooHouseAndChickenCoop(ctx, time, {
    houseGlint: time < 4.5 || (time >= 36.2 && time < 41.0) || time >= 56.2,
    hasRawGreenPole,
    termitesChewing,
    collapseP,
    chickensFleeing,
  });

  // 2E. Mandatory Script Cast: 2 Village Neighbors (`2 bác hàng xóm đội nón lá`) laughing beside Bà (`51.0–56.1s`)!
  if (time >= 51.0 && time < 56.1) {
    drawVillageNeighbor(ctx, 1298, GROUND_Y, time, { shirt: "#43A047", facing: 1, phase: 0 });
    drawVillageNeighbor(ctx, 1436, GROUND_Y, time, { shirt: "#1E88E5", facing: 1, phase: 1.6 });
  }

  // 2F. CHARACTERS (100% Active Multi-Cycle Motion, ZERO Statue Freezes!)
  const { ong, ba, handAction } = computeOutdoorCharacters(time, isSpeaking);
  drawGrandfather(ctx, ong.x, ong.y, time, ong);
  drawGrandmother(ctx, ba.x, ba.y, time, ba);

  if (handAction) {
    renderOutdoorHandAction(ctx, handAction, ong, ba, time);
  }

  ctx.restore(); // End World Space

  // --- 3. SCREEN-SPACE HUD OVERLAYS (`THÁNG 1 -> THÁNG 4` with crisp pulse ring on month flip & ACT-5 `drawCycleDiagram`) ---
  if (time >= 22.15 && time <= 26.25) {
    const rawM = smoothstep(22.25, 25.65, time) * 3.85;
    const monthIdx = Math.min(4, 1 + Math.floor(rawM));
    const flipFrac = rawM - Math.floor(rawM);
    const flipPulse = 1 + Math.sin(clamp(flipFrac / 0.25, 0, 1) * Math.PI) * 0.08;
    const pop = easeOutBack(clamp((time - 22.15) / 0.30, 0, 1)) * flipPulse;
    ctx.save();
    ctx.translate(360, 235);
    // Expanding golden time-lapse pulse ring on each month flip!
    if (flipFrac < 0.45) {
      ctx.strokeStyle = `rgba(255, 213, 79, ${(0.85 * (1 - flipFrac / 0.45)).toFixed(3)})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-148 - flipFrac * 42, -42 - flipFrac * 24, 296 + flipFrac * 84, 84 + flipFrac * 48, 22);
      ctx.stroke();
    }
    ctx.scale(pop, pop);
    ctx.fillStyle = CREAM_WHITE;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-148, -42, 296, 84, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#D84315";
    ctx.fillRect(-146, -40, 292, 24);
    ctx.fillStyle = CREAM_WHITE;
    ctx.font = "900 16px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("NGÂM DƯỚI BÙN KÍN GIÓ", 0, -28);
    ctx.fillStyle = OUTLINE;
    ctx.font = "900 28px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.fillText(`THÁNG ${monthIdx} • SỦI BỌT`, 0, 14);
    ctx.restore();
  }

  // Subtle comic danger flash right on coop roof collapse (`49.4–50.15s`)
  if (time >= 49.4 && time <= 50.15) {
    const flash = Math.sin(((time - 49.4) / 0.75) * Math.PI);
    applyMoodTint(ctx, "danger", 0.16 * flash);
  }

  // SIGNATURE ACT-5 `drawCycleDiagram` (`56.30–59.45s`, BIG r=148, font=21, high in clear sky!)
  if (time >= 56.30 && time <= 59.45) {
    const enterP = smoothstep(56.30, 56.55, time);
    const exitP = smoothstep(59.15, 59.45, time);
    let activeCount = 0;
    if (time < 57.15) activeCount = lerp(0.0, 1.0, smoothstep(56.35, 57.00, time));
    else if (time < 58.00) activeCount = lerp(1.0, 2.0, smoothstep(57.15, 57.85, time));
    else activeCount = lerp(2.0, 3.3, smoothstep(58.00, 58.75, time));

    drawCycleDiagram(ctx, 360, 372, 148, {
      activeCount,
      progress: enterP,
      exitProgress: exitP,
      time,
      dimBackdrop: 0.18,
      labelFontSize: 21,
      nodes: [
        { label: "CHẶT TRE GIÀ", color: "#5B9E44", drawIconFn: drawCycleIconBamboo },
        { label: "NGÂM BÙN RÚT ĐƯỜNG", color: "#3F6B60", drawIconFn: drawCycleIconMudBubbles },
        { label: "PHƠI CỨNG TRĂM NĂM", color: "#E0AE38", drawIconFn: drawCycleIconGoldenBeam },
      ],
    });
  }

  drawForegroundCornerFoliage(ctx, time, cam, {
    style: "tropical",
    alpha: 0.78,
  });

  // --- 4. SLEEK BOTTOM KINETIC HOOK (`y = 1070`, SYNCED VIA `getWordTime`, NO BOTTOM SUBS!) ---
  if (title) {
    drawKineticTitle(ctx, title, time, segment ? segment.end : time + 3);
  }
}

function drawCycleIconBamboo(ctx, r) {
  ctx.save();
  ctx.fillStyle = "#5B9E44";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.fillRect(-r * 0.16, -r * 0.52, r * 0.32, r * 1.04);
  ctx.strokeRect(-r * 0.16, -r * 0.52, r * 0.32, r * 1.04);
  ctx.beginPath();
  ctx.moveTo(-r * 0.22, -r * 0.10);
  ctx.lineTo(r * 0.22, -r * 0.10);
  ctx.moveTo(-r * 0.22, r * 0.24);
  ctx.lineTo(r * 0.22, r * 0.24);
  ctx.stroke();
  ctx.restore();
}

function drawCycleIconMudBubbles(ctx, r) {
  ctx.save();
  ctx.fillStyle = "#3F6B60";
  ctx.beginPath();
  ctx.arc(0, r * 0.12, r * 0.44, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#80DEEA";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.8;
  for (const [ox, oy, br] of [[-12, -8, 6], [8, -16, 8], [14, 2, 5]]) {
    ctx.beginPath();
    ctx.arc(ox * (r / 42), oy * (r / 42), br * (r / 42), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawCycleIconGoldenBeam(ctx, r) {
  ctx.save();
  ctx.fillStyle = "#E0AE38";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-r * 0.52, -r * 0.18, r * 1.04, r * 0.36, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FFF59D";
  ctx.beginPath();
  ctx.arc(r * 0.22, -r * 0.26, r * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function renderOutdoorHandAction(ctx, action, ong, ba, time) {
  const oSh = getOngShoulderPos(ong);
  const bSh = getBaShoulderPos(ba);
  const maxLen = 84;

  if (action.type === "push_raft_pond") {
    // Ông & Bà actively pushing/pressing the bamboo bundle down into the mud pond with bamboo poles!
    const push = Math.sin(time * 5.8) * 14;
    const ohx = ong.x + 36 + push * 0.5;
    const ohy = GROUND_Y - 70 + push * 0.4;
    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + ohx) * 0.5, oSh.backY + 8, ohx - 8, ohy - 6, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + ohx) * 0.5, oSh.frontY + 12, ohx + 4, ohy + 4, oSh.shirtColor, false, maxLen);
    // Bamboo pushing pole dipping into water
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 8.0;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(ohx - 10, ohy - 22);
    ctx.lineTo(POND_CX - 40, GROUND_Y + 38 + push * 0.5);
    ctx.stroke();
    ctx.strokeStyle = "#C8A658";
    ctx.lineWidth = 4.2;
    ctx.stroke();
    ctx.restore();
  } else if (action.type === "chop_bamboo") {
    // Ông swinging village machete (`dao rựa`) striking EXACTLY at cut notch (`GROVE_CX - 8, GROUND_Y - 26`) + Bà holding coiled bamboo tie-rope!
    const swing = Math.sin((time - 4.8) * 5.8);
    const hx = ong.x + 30 + swing * 20;
    const hy = GROUND_Y - 62 - swing * 22;
    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + hx) * 0.5, oSh.backY + 8, hx - 10, hy + 4, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5, oSh.frontY + 10, hx, hy, oSh.shirtColor, false, maxLen);
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(-0.45 + swing * 0.72);
    ctx.fillStyle = "#8D5B30";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.fillRect(-4, -8, 12, 16);
    ctx.strokeRect(-4, -8, 12, 16);
    ctx.fillStyle = "#CFD8DC";
    ctx.beginPath();
    ctx.moveTo(8, -6);
    ctx.lineTo(44, -10);
    ctx.quadraticCurveTo(50, 0, 42, 8);
    ctx.lineTo(8, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    // Flying green bamboo chips right at the cut notch!
    if (swing > 0.25 && time < 7.4) {
      ctx.fillStyle = "#A5D6A7";
      for (let c = 0; c < 5; c++) {
        const cp = (time * 4.8 + c * 0.21) % 1;
        ctx.beginPath();
        ctx.arc(GROVE_CX - 8 + (c - 2) * 18 * cp, GROUND_Y - 30 - Math.sin(cp * Math.PI) * 32, 3.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Bà holding a real coiled brown bamboo tie-rope (`cuộn dây lạt`) ready to bundle the cut bamboo (ZERO hand on Ông's shoulder!)
    const bhx = ba.x + 24;
    const bhy = GROUND_Y - 68 + Math.sin(time * 4) * 3;
    drawBentArm(ctx, bSh.backX, bSh.backY, (bSh.backX + bhx) * 0.5, bSh.backY + 8, bhx - 6, bhy - 4, bSh.sleeveColor, true, maxLen);
    drawBentArm(ctx, bSh.frontX, bSh.frontY, (bSh.frontX + bhx) * 0.5, bSh.frontY + 12, bhx + 4, bhy + 4, bSh.sleeveColor, true, maxLen);
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.arc(bhx + 6, bhy + 4, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#C89B54";
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.restore();
  } else if (action.type === "heave_stones_pond") {
    // 3 REAL PARABOLIC `drawDetailedRock` THROWS (`10.60–11.35`, `11.40–12.15`, `12.20–12.95`) — ZERO frozen oval rock!
    const throwSpecs = [
      { t0: 10.60, t1: 11.35, tx: POND_CX - 54, seed: 2101 },
      { t0: 11.40, t1: 12.15, tx: POND_CX, seed: 2102 },
      { t0: 12.20, t1: 12.95, tx: POND_CX + 54, seed: 2103 },
    ];
    let activeThrow = null;
    for (const ts of throwSpecs) {
      if (time >= ts.t0 && time <= ts.t1) {
        activeThrow = ts;
        break;
      }
    }
    if (activeThrow) {
      const p = (time - activeThrow.t0) / (activeThrow.t1 - activeThrow.t0);
      const releaseP = 0.36;
      if (p < releaseP) {
        // Anticipation windup lifting real `drawDetailedRock` back & up!
        const wp = p / releaseP;
        const ohx = ong.x + lerp(-12, 34, wp);
        const ohy = GROUND_Y - lerp(104, 92, wp);
        drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + ohx) * 0.5, oSh.backY - 6, ohx - 8, ohy - 4, oSh.shirtColor, false, maxLen);
        drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + ohx) * 0.5, oSh.frontY - 4, ohx + 4, ohy + 2, oSh.shirtColor, false, maxLen);
        drawDetailedRock(ctx, ohx + 6, ohy - 4, 18, 12, activeThrow.seed, { style: "river" });
      } else {
        // Follow-through arm swing + real parabolic `drawDetailedRock` arcing straight onto the bamboo raft!
        const fp = (p - releaseP) / (1 - releaseP);
        const ohx = ong.x + lerp(40, 26, fp);
        const ohy = GROUND_Y - lerp(88, 66, fp);
        drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + ohx) * 0.5, oSh.backY + 8, ohx - 8, ohy - 4, oSh.shirtColor, false, maxLen);
        drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + ohx) * 0.5, oSh.frontY + 10, ohx + 4, ohy + 2, oSh.shirtColor, false, maxLen);
        const rx = lerp(ong.x + 42, activeThrow.tx, fp);
        const ry = lerp(GROUND_Y - 92, GROUND_Y + 12, fp) - Math.sin(fp * Math.PI) * 92;
        drawDetailedRock(ctx, rx, ry, 19, 13, activeThrow.seed, { style: "river", rotation: fp * 2.5 });
      }
    } else if (time < 10.60) {
      // Pushing bundle into pond before stone throwing
      const ohx = ong.x + 36;
      const ohy = GROUND_Y - 76;
      drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + ohx) * 0.5, oSh.backY + 8, ohx - 8, ohy - 4, oSh.shirtColor, false, maxLen);
      drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + ohx) * 0.5, oSh.frontY + 12, ohx + 4, ohy + 4, oSh.shirtColor, false, maxLen);
    }

    // Bà on right bank pressing the bamboo bundle down with a REAL bamboo pushing pole!
    const pushB = Math.sin(time * 5.2) * 10;
    const bhx = ba.x - 36;
    const bhy = GROUND_Y - 76 + pushB * 0.5;
    drawBentArm(ctx, bSh.backX, bSh.backY, (bSh.backX + bhx) * 0.5, bSh.backY + 8, bhx + 8, bhy - 4, bSh.sleeveColor, true, maxLen);
    drawBentArm(ctx, bSh.frontX, bSh.frontY, (bSh.frontX + bhx) * 0.5, bSh.frontY + 12, bhx - 4, bhy + 4, bSh.sleeveColor, true, maxLen);
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 7.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(bhx + 10, bhy - 18);
    ctx.lineTo(POND_CX + 46, GROUND_Y + 34 + pushB * 0.4);
    ctx.stroke();
    ctx.strokeStyle = "#C8A658";
    ctx.lineWidth = 4.0;
    ctx.stroke();
    ctx.restore();
  } else if (action.type === "tap_sturdy_pillar") {
    // Ông actively knocking/testing the gleaming golden bamboo house pillar (`36.8–39.5s`) with sparkle impact rings!
    const knock = Math.sin(time * 8.5);
    const hx = HOUSE_CX - 102 + Math.max(0, knock) * 8;
    const hy = GROUND_Y - 94;
    drawBentArm(ctx, oSh.backX, oSh.backY, oSh.backX - 10, oSh.backY + 18, oSh.backX - 4, oSh.backY + 34, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5, oSh.frontY + 8, hx, hy, oSh.shirtColor, false, maxLen);
    if (knock > 0.35) {
      ctx.save();
      ctx.strokeStyle = "#FFD54F";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(HOUSE_CX - 96, hy, 12 + knock * 10, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
      ctx.restore();
    }
  } else if (action.type === "rinse_and_dry_stalks") {
    // 26.5–28.35s: Ông actively dips & splashes rinse water DIRECTLY ONTO the bamboo stalks (`RACK_CX - 18`) + splash droplets;
    // 28.35–31.5s: Ông puts bucket down & taps/knocks the gleaming golden bamboo stalks in amazement!
    if (time < 28.35) {
      const cyc = (time * 1.4) % 1;
      const splash = Math.sin(cyc * Math.PI);
      const ohx = ong.x + 38 + splash * 14;
      const ohy = GROUND_Y - 94 - splash * 10;
      drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + ohx) * 0.5, oSh.backY + 8, ohx - 8, ohy - 4, oSh.shirtColor, false, maxLen);
      drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + ohx) * 0.5, oSh.frontY + 12, ohx + 6, ohy + 4, oSh.shirtColor, false, maxLen);
      ctx.save();
      ctx.translate(ohx + 12, ohy);
      ctx.rotate(0.45 + 0.55 * splash);
      ctx.fillStyle = "#B67C42";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.0;
      ctx.fillRect(-10, -10, 20, 20);
      ctx.strokeRect(-10, -10, 20, 20);
      ctx.restore();
      if (splash > 0.25) {
        const hitX = RACK_CX - 26 + Math.sin(time * 3) * 18;
        ctx.save();
        ctx.strokeStyle = "#4FC3F7";
        ctx.lineWidth = 6.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ohx + 18, ohy + 4);
        ctx.quadraticCurveTo((ohx + 18 + hitX) * 0.5 + 12, ohy + 6, hitX, GROUND_Y - 70);
        ctx.stroke();
        ctx.restore();
        drawWaterSplash(ctx, hitX, GROUND_Y - 70, cyc, { dir: 1, scale: 0.9, color: "#E0F7FA" });
      }
    } else {
      // Ông knocking/tapping the golden hardened bamboo stalk (`CỘC! CỘC!`) with sparkle impact rings!
      const knock = Math.sin(time * 9.0);
      const ohx = RACK_CX - 66 + Math.max(0, knock) * 10;
      const ohy = GROUND_Y - 76 - Math.max(0, knock) * 8;
      drawBentArm(ctx, oSh.backX, oSh.backY, oSh.backX - 10, oSh.backY + 18, oSh.backX - 4, oSh.backY + 34, oSh.shirtColor, false, maxLen);
      drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + ohx) * 0.5, oSh.frontY + 8, ohx, ohy, oSh.shirtColor, false, maxLen);
      if (knock > 0.35) {
        ctx.save();
        ctx.strokeStyle = "#FFD54F";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(RACK_CX - 56, GROUND_Y - 72, 10 + knock * 10, -Math.PI * 0.7, Math.PI * 0.2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Bà actively wiping/polishing back and forth along the drying bamboo stalks with a clean cloth (`26.5–29.4s`), then smiling smug!
    if (time < 29.4) {
      const rub = Math.sin(time * 9.5) * 26;
      const bhx = RACK_CX + 46 + rub;
      const bhy = GROUND_Y - 74 + Math.cos(time * 9.5) * 4;
      drawBentArm(ctx, bSh.backX, bSh.backY, (bSh.backX + bhx) * 0.5, bSh.backY + 8, bhx + 8, bhy - 4, bSh.sleeveColor, true, 92);
      drawBentArm(ctx, bSh.frontX, bSh.frontY, (bSh.frontX + bhx) * 0.5, bSh.frontY + 12, bhx - 4, bhy + 4, bSh.sleeveColor, true, 92);
      ctx.fillStyle = CREAM_WHITE;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(bhx - 4, bhy + 2, 11, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (action.type === "carry_raw_green_pole") {
    // Impatient Ông carries bright-green UN-SOAKED bamboo pole cleanly OVER HIS SHOULDER (behind neck, NEVER piercing face/chest!),
    // then lifts it smoothly with BOTH hands (`42.2–43.35s`) straight onto the chicken coop roof!
    const hoistP = smoothstep(42.25, 43.30, time);
    const hx = ong.x + lerp(14, 34, hoistP);
    const hy = lerp(GROUND_Y - 116, GROUND_Y - 138, hoistP);
    drawBentArm(ctx, oSh.backX, oSh.backY, (oSh.backX + hx) * 0.5, oSh.backY - 14, hx - 12, hy + 4, oSh.shirtColor, false, maxLen);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5, oSh.frontY - 12, hx + 8, hy, oSh.shirtColor, false, maxLen);
    if (time < 43.32) {
      ctx.save();
      ctx.translate(hx + 8, hy - 14);
      ctx.rotate(lerp(-0.22, 0.02, hoistP));
      ctx.fillStyle = "#5CC142";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-62, -6, 124, 12, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else if (action.type === "crouch_sad_rubble") {
    // Ông CROUCHED LOW (`crouch_custom`) with quivering sighing shoulders, holding a broken green bamboo splinter in one hand & propping his head sorrowfully!
    const sigh = Math.sin(time * 4.5) * 4;
    const chinX = ong.x - 16;
    const chinY = ong.y - 80 + sigh;
    const stickX = ong.x - 28;
    const stickY = ong.y - 34 + sigh * 0.4;
    drawBentArm(ctx, oSh.backX, oSh.backY, oSh.backX - 18, oSh.backY + 16, stickX, stickY, oSh.shirtColor, false, maxLen);
    // Broken green bamboo splinter held in Ông's mourning hand!
    ctx.save();
    ctx.translate(stickX, stickY);
    ctx.rotate(-0.45 + Math.sin(time * 3.5) * 0.06);
    ctx.fillStyle = "#5CC142";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    ctx.fillRect(-18, -4, 38, 8);
    ctx.strokeRect(-18, -4, 38, 8);
    ctx.restore();

    drawBentArm(ctx, oSh.frontX, oSh.frontY, oSh.frontX - 24, oSh.frontY + 12, chinX, chinY, oSh.shirtColor, false, maxLen);
    // Melancholy blue sigh puff drifting upward from crouched Ông!
    const sp = (time * 0.95) % 1;
    ctx.save();
    ctx.globalAlpha = 0.80 * (1 - sp);
    ctx.fillStyle = "#E1F5FE";
    ctx.strokeStyle = "#90A4AE";
    ctx.lineWidth = 1.6;
    const sx = ong.x - 38 - sp * 26;
    const sy = ong.y - 84 - sp * 18;
    ctx.beginPath();
    ctx.arc(sx, sy, 6 + sp * 4, 0, Math.PI * 2);
    ctx.arc(sx - 6, sy + 2, 4 + sp * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function computeOutdoorCharacters(time, isSpeaking) {
  let ong = {
    x: HOUSE_CX - 148,
    y: GROUND_Y,
    pose: "point_right",
    expression: "amazed",
    facing: 1,
    isSpeaking: false,
    hat: false,
    scale: 1.05,
    lookAt: "right",
    popTime: null,
    squashY: 1.0,
    bodyTilt: 0,
    walkSpeed: 1.0,
  };
  let ba = {
    x: HOUSE_CX - 220,
    y: GROUND_Y,
    pose: "clap",
    expression: "smug",
    facing: 1,
    isSpeaking: false,
    scale: 1.05,
    lookAt: "right",
    popTime: null,
    squashY: 1.0,
    bodyTilt: 0,
    walkSpeed: 1.0,
  };
  let handAction = null;

  if (time < 2.15) {
    // 00A: Hook START — Admiring gleaming 100-year golden bamboo house (matches Seamless Loop `60.0s+`!)
    ong.x = HOUSE_CX - 148;
    ong.facing = 1;
    ong.pose = "point_right";
    ong.expression = "amazed";
    ong.lookAt = "right";

    ba.x = HOUSE_CX - 220;
    ba.facing = 1;
    ba.pose = "clap";
    ba.expression = "smug";
    ba.lookAt = "right";
  } else if (time < 4.55) {
    // 00B: Hook Whip LEFT — Ông pushing green bamboo raft down into village mud pond <-> Bà smug pointing!
    ong.x = POND_CX - 210;
    ong.facing = 1;
    ong.pose = "custom_arms";
    ong.expression = "strain";
    ong.lookAt = "right";
    handAction = { type: "push_raft_pond" };

    ba.x = POND_CX + 210;
    ba.facing = -1;
    ba.pose = "point_left";
    ba.expression = "smug";
    ba.lookAt = "left";
  } else if (time < 9.55) {
    // 01: ZONE A — Ông swinging machete chopping exact bamboo notch <-> Bà standing safely on LEFT holding coiled bamboo tie-rope!
    ong.x = GROVE_CX - 62;
    ong.facing = 1;
    ong.pose = "custom_arms";
    ong.expression = time < 7.3 ? "strain" : "happy";
    ong.bodyTilt = time < 7.3 ? Math.sin(time * 5.8) * 0.08 : 0;
    ong.lookAt = "right";

    ba.x = GROVE_CX - 152;
    ba.facing = 1;
    ba.pose = time < 7.3 ? "custom_arms" : "clap";
    ba.expression = "happy";
    ba.lookAt = "right";
    handAction = { type: "chop_bamboo" };
  } else if (time < 14.20) {
    // 02: ZONE B — Ông throwing 3 real parabolic `drawDetailedRock` stones (`10.6–13.0s`), then brushing hands & nodding `happy`!
    const doneThrowing = time >= 13.05;
    ong.x = POND_CX - 208;
    ong.facing = 1;
    ong.pose = doneThrowing ? "clap" : "custom_arms";
    ong.expression = doneThrowing ? "happy" : "strain";
    ong.lookAt = "right";

    ba.x = POND_CX + 208;
    ba.facing = -1;
    ba.pose = "custom_arms";
    ba.expression = "happy";
    ba.lookAt = "left";
    handAction = { type: "heave_stones_pond" };
  } else if (time < 26.45) {
    // 05: ZONE B — 4-month soaking micro-beats (ZERO 4s freeze!): `22.1–24.0s` pointing amazed -> `24.0–26.4s` hands_on_hips nodding happily!
    const midBeat = time >= 24.05;
    ong.x = POND_CX - 208;
    ong.facing = 1;
    ong.pose = midBeat ? "hands_on_hips" : "point_right";
    ong.expression = midBeat ? "happy" : "amazed";
    ong.headTilt = Math.sin(time * 4.6) * 0.08;
    ong.lookAt = "right";

    ba.x = POND_CX + 208;
    ba.facing = -1;
    ba.pose = midBeat ? "hands_on_hips" : "clap";
    ba.expression = "smug";
    ba.headTilt = Math.sin(time * 4.8 + 0.8) * 0.08;
    ba.lookAt = "left";
  } else if (time < 31.50) {
    // 06: ZONE B-C — Active rinsing onto stalks & scrubbing (`26.5–28.35s`) -> knocking golden hardened bamboo (`28.35–31.5s`)!
    ong.x = RACK_CX - 114;
    ong.facing = 1;
    ong.pose = "custom_arms";
    ong.expression = time >= 28.4 ? "amazed" : "happy";
    ong.headTilt = time >= 28.4 ? Math.sin(time * 5.2) * 0.07 : 0;
    ong.lookAt = "right";

    ba.x = RACK_CX + 112;
    ba.facing = -1;
    ba.pose = time < 29.4 ? "custom_arms" : "clap";
    ba.expression = time >= 29.4 ? "smug" : "happy";
    ba.headTilt = time >= 29.4 ? Math.sin(time * 5.0) * 0.08 : 0;
    ba.lookAt = "left";
    handAction = { type: "rinse_and_dry_stalks" };
  } else if (time < 40.90) {
    // 08: ZONE C — Ông knocks golden house pillar (`36.8–39.2s`) & chats joyfully with Bà (`39.2–40.9s`, ZERO static hold!)
    const stepIn = smoothstep(36.6, 37.3, time);
    ong.x = lerp(HOUSE_CX - 154, HOUSE_CX - 134, stepIn);
    ong.facing = time >= 39.4 ? -1 : 1;
    ong.pose = time < 39.2 ? "custom_arms" : "clap";
    ong.expression = "celebrate";
    ong.headTilt = Math.sin(time * 5.0) * 0.08;
    ong.lookAt = time >= 39.4 ? "left" : "right";
    if (time < 39.2) handAction = { type: "tap_sturdy_pillar" };

    ba.x = HOUSE_CX - 216;
    ba.facing = 1;
    ba.pose = time >= 39.0 ? "point_right" : "clap";
    ba.expression = "happy";
    ba.headTilt = Math.sin(time * 4.5 + 1.0) * 0.08;
    ba.lookAt = "right";
  } else if (time < 46.20) {
    // 09: ZONE C TWIST SETUP — Ông carries raw green bamboo cleanly on shoulder & places on coop roof;
    //     LAYERED BÀ REACTIONS: `41.0–43.3s` `wave_warn` -> `43.3–46.2s` `hands_on_hips + exasperated` shaking head (ZERO 8s freeze!)
    const walkP = smoothstep(41.1, 42.4, time);
    ong.x = lerp(HOUSE_CX + 45, COOP_CX - 62, walkP);
    ong.facing = 1;
    ong.pose = time < 43.32 ? "custom_arms" : time < 44.85 ? "point_right" : "hands_on_hips";
    ong.expression = "smug";
    ong.headTilt = Math.sin(time * 5.2) * 0.07;
    ong.walkSpeed = time < 42.4 ? 1.25 : 0;
    ong.lookAt = "right";
    if (time < 43.32) handAction = { type: "carry_raw_green_pole" };

    ba.x = HOUSE_CX - 42;
    ba.facing = 1;
    ba.pose = time < 43.35 ? "wave_warn" : "hands_on_hips";
    ba.expression = time < 43.35 ? "worried" : "exasperated";
    ba.headTilt = time < 43.35 ? Math.sin(time * 10) * 0.11 : Math.sin(time * 6) * 0.10;
    ba.lookAt = "right";
  } else if (time < 50.95) {
    // 10: ZONE C TWIST COLLAPSE — `46.4–49.38s` Bà points urgently UP at termites (`point_right + worried`) -> `49.38s+` `facepalm`!
    const leapP = smoothstep(49.40, 50.15, time);
    ong.x = lerp(COOP_CX - 76, COOP_CX - 122, leapP);
    ong.facing = 1;
    ong.pose = time < 49.38 ? "point_right" : "panic";
    ong.expression = time < 49.38 ? "worried" : "panic";
    ong.popTime = 49.45;
    ong.headTilt = Math.sin(time * 12) * 0.08;
    ong.lookAt = "right";

    ba.x = HOUSE_CX - 48;
    ba.facing = 1;
    ba.pose = time < 49.38 ? "point_right" : "facepalm";
    ba.expression = time < 49.38 ? "worried" : "exasperated";
    ba.lookAt = "right";
  } else if (time < 56.15) {
    // 11: ZONE C LAUGH & CROUCH — Bà + 2 neighbors actively belly-laughing (`sin(t*14)`) <-> Ông crouched shivering & holding splinter!
    ba.x = 1368;
    ba.facing = 1;
    ba.pose = "cover_laugh";
    ba.expression = "laugh";
    ba.bodyTilt = -0.05 - Math.sin(time * 14) * 0.05;
    ba.lookAt = "right";

    ong.x = COOP_CX - 12;
    ong.y = GROUND_Y;
    ong.facing = -1;
    ong.pose = "crouch_custom";
    ong.expression = "sad";
    ong.headTilt = -0.10 + Math.sin(time * 4.5) * 0.05;
    ong.bodyTilt = Math.sin(time * 4.5) * 0.03;
    ong.lookAt = "down";
    handAction = { type: "crouch_sad_rubble" };
  } else {
    // 12: Act-5 `drawCycleDiagram` -> SEAMLESS LOOP matching EXACT `00:00` sturdy bamboo house!
    ong.x = HOUSE_CX - 148;
    ong.facing = 1;
    ong.pose = "point_right";
    ong.expression = "happy";
    ong.lookAt = "right";

    ba.x = HOUSE_CX - 220;
    ba.facing = 1;
    ba.pose = "clap";
    ba.expression = "happy";
    ba.lookAt = "right";
  }

  return { ong, ba, handAction };
}
