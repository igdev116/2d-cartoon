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
  dampedSettle,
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
import { evaluateCameraTrack } from "./camera.js";
import {
  DITCH_1,
  DITCH_2,
  drawOrchardBack,
  drawOrchardFrontCutaway,
  drawOrangeTree,
  drawOrangeFruit,
  drawAntNest,
  drawWeaverAnt,
  drawSkyBridge,
  drawSprayer,
  drawFishBait,
  drawBambooLadder,
  drawWindOilBottle,
  drawFruitBasket,
  drawFightCloud,
  drawRainOverlay,
  drawParabolicMotionLines,
  drawHeroAntBadge,
  drawMagnifyingHUD,
  drawPesticideThoughtBubble,
  drawCycleDiagramHUD,
} from "./props_custom.js";

// Tree positions on the 3 raised beds (liếp cam)
const TREE_1 = { x: 655, groundY: GROUND_Y };
const TREE_2 = { x: 1365, groundY: GROUND_Y };
const TREE_3 = { x: 2175, groundY: GROUND_Y };

function computeCharacterStates(time, sceneKey, isSpeaking) {
  // Default idle state
  let ong = {
    x: 465,
    y: GROUND_Y,
    pose: "idle",
    expression: "happy",
    facing: 1,
    isSpeaking,
    hat: false,
    bodyTilt: 0,
    noShadow: false,
    visible: true,
    inDitch: false,
    isFalling: false,
  };
  let ba = {
    x: 345,
    y: GROUND_Y,
    pose: "idle",
    expression: "happy",
    facing: 1,
    isSpeaking: false,
    visible: true,
  };

  if (sceneKey === "hook_sprayer" || sceneKey === "hook_nest") {
    // 0.00..1.55s: Ông walks happily toward Tree 1 carrying yellow backpack sprayer
    // 1.72..2.15s: Bà dashes in & snatches sprayer! Ông recoils in panic!
    const walkP = clamp(time / 1.48, 0, 1);
    const snatchP = clamp((time - 1.72) / 0.32, 0, 1);
    const recoil = snatchP > 0 ? easeOutQuart(snatchP) : 0;

    ong.x = lerp(418, 492, easeOutCubic(walkP)) - recoil * 18;
    ong.pose = time < 1.48 ? "walk" : snatchP > 0 && time < 3.6 ? "panic" : "idle";
    ong.expression = snatchP > 0 && time < 3.6 ? "panic" : "happy";
    ong.facing = snatchP > 0.25 && time < 3.6 ? -1 : 1;

    const dashP = clamp((time - 1.42) / 0.36, 0, 1);
    ba.x = lerp(338, 396, easeOutQuart(dashP));
    ba.pose = snatchP > 0.1 && time < 3.9 ? "point_left" : "idle";
    ba.facing = snatchP > 0.1 && time < 3.9 ? -1 : 1; // point_left flipped -> points RIGHT at Ông/Tree!
    ba.expression = snatchP > 0.1 && time < 3.4 ? "strain" : "happy";
  } else if (sceneKey === "setup_orchard" || sceneKey === "setup_army") {
    // Watching peacefully from left bed as camera pans wide across orchard
    ong.x = 474;
    ong.pose = "point_right";
    ong.facing = 1;
    ba.x = 396;
    ba.pose = "idle";
    ba.facing = 1;
  } else if (
    sceneKey === "mech_patrol" ||
    sceneKey === "mech_psyllid" ||
    sceneKey === "mech_black_ant" ||
    sceneKey === "mech_shiny_orange"
  ) {
    // While Magnifying HUD is zoomed on Tree 2 canopy, Ông & Bà stroll smoothly off-camera onto Center Bed
    const strollP = clamp((time - 14.5) / 12.0, 0, 1);
    ong.x = lerp(1240, 1625, strollP);
    ong.pose = strollP < 0.98 ? "walk" : "idle";
    ong.facing = 1;
    ba.x = lerp(1185, 1515, strollP);
    ba.pose = "idle";
    ba.facing = 1;
  } else if (sceneKey === "tech_bridge") {
    // 28.42..31.70s: Ông stands near Tree 2 / Ditch 2 stretching Sky-Bridge #2 to Tree 3!
    const castP = clamp((time - 29.45) / 0.42, 0, 1);
    ong.x = 1640;
    ong.facing = 1;
    ong.pose = time < 29.45 ? "windup_net" : castP < 0.85 ? "cast_net" : "cheer";
    ong.expression = castP >= 0.85 ? "celebrate" : "strain";

    ba.x = 1515;
    ba.facing = 1;
    ba.pose = castP >= 0.85 ? "clap" : "idle";
  } else if (sceneKey === "tech_bait") {
    // 31.70..34.85s: Soft rain, Bà hangs fish bait on Tree 2 lower branch while Ông watches happily
    const hangP = clamp((time - 32.75) / 0.55, 0, 1);
    ba.x = 1575;
    ba.facing = -1;
    ba.pose = hangP > 0 && hangP < 1 ? "cheer" : "idle";
    ba.expression = "happy";

    ong.x = 1665;
    ong.facing = -1;
    ong.pose = "idle";
  } else if (sceneKey === "twist_intro") {
    // 34.89..38.68s: Rain clears; Bà wags warning finger; Ông gets cheeky idea and walks toward Tree 3
    ba.x = 1650;
    ba.facing = -1;
    ba.pose = time < 38.0 ? "point_left" : "panic"; // facing -1 + point_left -> points RIGHT at Ông!
    ba.expression = time > 37.2 ? "strain" : "happy";

    const sneakP = clamp((time - 37.6) / 1.4, 0, 1);
    ong.x = lerp(1735, 1990, easeOutCubic(sneakP));
    ong.pose = sneakP > 0 ? "walk" : "idle";
    ong.facing = sneakP > 0 ? 1 : -1;
    ong.expression = "happy";
  } else if (sceneKey === "twist_war") {
    // 38.96..43.55s: Ông walks up beside Tree 3 carrying foreign nest on pole, hangs it, then panics at ant brawl!
    const walkP = clamp((time - 38.96) / 0.65, 0, 1);
    ong.x = lerp(2005, 2065, easeOutCubic(walkP));
    const brawl = time >= 41.75;
    ong.pose = walkP < 0.95 ? "walk" : brawl ? "panic" : "point_right";
    ong.expression = brawl ? "panic" : "happy";
    ong.facing = 1;

    ba.x = 1665;
    ba.facing = 1;
    ba.pose = brawl ? "panic" : "idle";
    ba.expression = brawl ? "panic" : "happy";
  } else if (sceneKey === "twist_pesticide") {
    // 43.50..46.94s: Ông sheepishly imagines spraying pesticide (thought cloud pops overhead!)
    ong.x = 2055;
    ong.facing = -1;
    ong.pose = time > 45.2 ? "panic" : "idle";
    ong.expression = time > 45.2 ? "panic" : "sad";

    ba.x = 1690;
    ba.facing = 1;
    ba.pose = "idle";
  } else if (sceneKey === "twist_harvest") {
    // 46.94..50.93s: Ông approaches ladder then climbs smoothly rung-by-rung along exact bamboo ladder angle!
    ba.x = 1705;
    ba.facing = 1;
    ba.pose = "idle";

    if (time < 47.95) {
      // Approach foot of bamboo ladder cleanly
      const appP = clamp((time - 46.94) / 0.85, 0, 1);
      ong.x = lerp(2055, 2046, easeOutCubic(appP));
      ong.y = GROUND_Y;
      ong.pose = appP < 0.9 ? "walk" : "idle";
      ong.expression = "happy";
      ong.facing = 1;
    } else {
      // Smooth 5-step rung-by-rung progression along exact ladder slope (2050, 742) -> (2102, 582)
      const rawClimb = clamp((time - 47.95) / 1.85, 0, 1);
      const steps = 5;
      const scaled = rawClimb * steps;
      const stepIdx = Math.min(steps - 1, Math.floor(scaled));
      const stepFrac = smoothstep(0.12, 0.88, scaled - stepIdx);
      const u = rawClimb >= 1 ? 1 : (stepIdx + stepFrac) / steps;

      ong.x = lerp(2050, 2102, u);
      ong.y = lerp(GROUND_Y, 582, u);
      ong.pose = rawClimb < 0.98 ? "climb" : "cheer";
      ong.noShadow = u > 0.04;
      ong.expression = "happy";
      ong.facing = 1;
    }
  } else if (sceneKey === "twist_bite") {
    // 50.93..54.66s: Ants swarm -> Ông scrambles off ladder onto bank -> crisp parabolic fall with flailing limbs -> TỦM!
    ba.x = 1705;
    ba.facing = 1;
    ba.pose = time > 52.8 ? "panic" : "idle";
    ba.expression = time > 53.75 ? "happy" : "panic";

    if (time < 52.8) {
      // On ladder top getting swarmed & bitten!
      const shakeX = time > 52.4 ? Math.sin(time * 55) * 5.5 : 0;
      ong.x = 2102 + shakeX;
      ong.y = 582;
      ong.pose = time > 52.15 ? "panic" : "idle";
      ong.noShadow = true;
      ong.expression = time > 51.9 ? "panic" : "happy";
      ong.facing = time > 52.4 ? -1 : 1;
    } else if (time < 53.26) {
      // Quick scramble down & frantic bounce across right bank toward ditch lip (2102 -> 2005)
      const hp = clamp((time - 52.8) / 0.46, 0, 1);
      ong.x = lerp(2102, 2005, hp);
      const baseFoot = lerp(612, GROUND_Y, easeOutCubic(clamp(hp * 1.45, 0, 1)));
      const hopArc = Math.abs(Math.sin(hp * Math.PI * 2.0)) * 38;
      ong.y = baseFoot - hopArc;
      ong.pose = hopArc > 14 ? "fall" : "panic";
      ong.bodyTilt = hopArc > 14 ? -0.18 : 0;
      ong.noShadow = hopArc > 14;
      ong.expression = "panic";
      ong.facing = -1;
    } else if (time < 53.72) {
      // Wide parabolic mid-air launch & plunge cleanly OUT OVER Ditch #2 (2005 -> 1885) with flailing limbs!
      const fp = clamp((time - 53.26) / 0.46, 0, 1);
      ong.x = lerp(2005, 1885, fp);
      ong.y = 735 - 245 * fp + 355 * fp * fp;
      ong.pose = "fall";
      // Dynamic tumbling pitch: tilts back at launch, pitches forward into dive!
      ong.bodyTilt = lerp(-0.34, 0.36, easeInOutCubic(fp));
      ong.noShadow = true;
      ong.isFalling = fp > 0.08 && fp < 0.88;
      ong.expression = "panic";
      ong.facing = -1;
      ong.inDitch = fp > 0.8;
    } else {
      // Submerged waist-deep in Ditch #2 bobbing gently (no floating underwater shadow!)
      const settle = dampedSettle(time - 53.72, 3.4, 4.2) * 24;
      ong.x = 1885;
      ong.y = 858 + settle + Math.sin(time * 4.2) * 3.2;
      ong.pose = "panic";
      ong.noShadow = true;
      ong.expression = "sad";
      ong.facing = -1;
      ong.inDitch = true;
    }
  } else if (sceneKey === "twist_reaction") {
    // 54.70..57.42s: Soaked Ông sheepishly respects proportional ant squad; Bà chuckles on bank holding basket
    ong.x = 1885;
    ong.y = 856 + Math.sin(time * 3.6) * 3.0;
    ong.pose = "idle";
    ong.noShadow = true;
    ong.expression = time > 56.5 ? "happy" : "sad";
    ong.facing = 1;
    ong.inDitch = true;

    ba.x = 1705;
    ba.y = GROUND_Y;
    ba.pose = "clap";
    ba.expression = "happy";
    ba.facing = 1;
  } else if (sceneKey === "outro_cycle") {
    // 57.66..61.63s: Wide thriving orchard — Ông climbs smoothly back onto center bed beside Bà!
    const climbOut = clamp((time - 57.66) / 0.75, 0, 1);
    ong.x = lerp(1755, 1625, easeOutCubic(climbOut));
    ong.y = lerp(780, GROUND_Y, easeOutCubic(climbOut));
    ong.pose = climbOut < 0.9 ? "walk" : "cheer";
    ong.expression = "celebrate";
    ong.facing = -1;
    ong.inDitch = climbOut < 0.25;

    ba.x = 1520;
    ba.y = GROUND_Y;
    ba.pose = "cheer";
    ba.expression = "happy";
    ba.facing = 1;
  } else if (sceneKey === "outro_loop") {
    // 61.69..64.91s: Camera glides left back to Left Bank — Ông & Bà reset seamlessly to opening beat!
    ong.x = 418;
    ong.y = GROUND_Y;
    ong.pose = "idle";
    ong.expression = "happy";
    ong.facing = 1;

    ba.x = 338;
    ba.y = GROUND_Y;
    ba.pose = "idle";
    ba.expression = "happy";
    ba.facing = 1;
  }

  return { ong, ba };
}

export function renderScene(ctx, state) {
  const { time, segment, subtitle, isSpeaking, title } = state;
  const sceneKey = segment ? segment.sceneKey : "hook_sprayer";

  // Subtle cozy monsoon rain overcast ONLY during tech_bait (31.65..35.05s) — Sun fades completely to alpha 0!
  const rainMix =
    smoothstep(31.65, 32.1, time) * (1 - smoothstep(34.55, 35.1, time));
  const theme = getTheme(rainMix * 0.22);

  // Continuous 1-track camera + targeted comic impact shakes
  const cam = evaluateCameraTrack(time);
  if (time >= 1.78 && time <= 2.12) {
    cam.shake = 5.5 * (1 - (time - 1.78) / 0.34);
  } else if (time >= 42.1 && time <= 43.35) {
    cam.shake = 6.5;
  } else if (time >= 53.66 && time <= 54.12) {
    cam.shake = 8.5 * (1 - (time - 53.66) / 0.46);
  }

  const { ong, ba } = computeCharacterStates(time, sceneKey, isSpeaking);

  // ==========================================================================
  // SCREEN-SPACE SKY & SUN (MUST BE DRAWN BEFORE applyCamera; Sun hidden in rain!)
  // ==========================================================================
  drawSkyAndCelestial(ctx, theme, time, cam, { sunAlpha: 1 - rainMix });

  // ==========================================================================
  // WORLD SPACE (Unified 2D Cutaway Orchard)
  // ==========================================================================
  applyCamera(ctx, cam, time);

  // Layer 1: Parallax Distant Hills
  drawHills(ctx, theme, cam);

  // Layer 2: Background Fence, Ditch Back Banks & Ditch Water
  drawOrchardBack(ctx, theme, time);

  // Layer 3: Lush Orange Trees, Nests, Sky-Bridges & Orchard Props
  const isShiny = sceneKey === "mech_shiny_orange" || sceneKey === "outro_cycle" || sceneKey === "hook_nest";
  const tree3Shake = time >= 42.0 && time <= 43.4 ? 6.5 : 0;
  const foreignNestVisible = time >= 40.35 && time <= 43.7;
  const tree3Alert = time >= 51.15 && time <= 54.3;

  // Tree 1 (Left Raised Bed — Hook Tree)
  drawOrangeTree(ctx, TREE_1.x, TREE_1.groundY, time, {
    scale: 1.02,
    seed: 11,
    sparkleFruits: isShiny,
    antCount: 6,
    nests: [
      { dx: 42, dy: -285, scale: 1.08, variant: "home" },
      { dx: -76, dy: -242, scale: 0.85, variant: "home" },
    ],
  });

  // Tree 2 (Center Hero Tree — Army Close-up, Bridge Origin & Fish Bait)
  const heroAntsOut = sceneKey === "setup_army" ? 11 : 7;
  drawOrangeTree(ctx, TREE_2.x, TREE_2.groundY, time, {
    scale: 1.08,
    seed: 22,
    sparkleFruits: isShiny,
    antCount: heroAntsOut,
    showSickPatch: sceneKey === "mech_psyllid",
    nests: [
      { dx: 0, dy: -292, scale: 1.22, variant: "home" },
      { dx: -95, dy: -235, scale: 0.88, variant: "home" },
    ],
  });

  // Tree 3 (Right Raised Bed — Colony War & Harvest Ladder Climax)
  const tree3Nests = [{ dx: 52, dy: -282, scale: 1.1, variant: "home", alert: tree3Alert }];
  if (foreignNestVisible) {
    tree3Nests.push({
      dx: -54,
      dy: -252,
      scale: 1.04,
      variant: "foreign",
      tag: "Ổ LẠ",
      alert: time >= 41.3,
    });
  }
  drawOrangeTree(ctx, TREE_3.x, TREE_3.groundY, time, {
    scale: 1.04,
    seed: 33,
    sparkleFruits: sceneKey === "outro_cycle" || sceneKey === "twist_harvest",
    antCount: tree3Alert ? 9 : 5,
    shake: tree3Shake,
    nests: tree3Nests,
  });

  // Sky-Bridge #1 across Ditch #1 (always present — established in setup_orchard!)
  drawSkyBridge(ctx, TREE_1.x + 115, 502, TREE_2.x - 135, 494, time, {
    buildProgress: 1.0,
    sag: 38,
    antCount: 7,
  });

  // Sky-Bridge #2 across Ditch #2 (built live by Ông at 29.65s in tech_bridge!)
  if (time >= 29.55) {
    const bp = clamp((time - 29.55) / 0.45, 0, 1);
    drawSkyBridge(ctx, TREE_2.x + 135, 498, TREE_3.x - 125, 496, time, {
      buildProgress: bp,
      sag: 36,
      antCount: 7,
      twangTime: time - 29.95,
    });
  }

  // Cute visual cue at start of tech_bridge (28.4..29.5s): weaver ant peeks down trunk at soil & shakes head X
  if (sceneKey === "tech_bridge" && time < 29.55) {
    const ax = TREE_2.x + 32;
    const ay = GROUND_Y - 120;
    drawWeaverAnt(ctx, ax, ay, 1.3, 1, time, { phase: 1.1 });
    // Tiny red X warning badge near soil below ant
    ctx.save();
    ctx.translate(ax + 34, ay + 48);
    ctx.fillStyle = "#FF5252";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(-6, -6);
    ctx.lineTo(6, 6);
    ctx.moveTo(6, -6);
    ctx.lineTo(-6, 6);
    ctx.stroke();
    ctx.restore();
  }

  // Hanging Fish Bait on Tree 2 lower right bough (hung by Bà at 32.95s, scaled up for crisp clarity!)
  if (time >= 32.85) {
    const dp = clamp((time - 32.85) / 0.48, 0, 1);
    const feast = time > 33.4 ? 4 : 0;
    drawFishBait(ctx, TREE_2.x + 104, 548, time, { dropProgress: dp, antsFeasting: feast, scale: 1.38 });
  }

  // Bamboo harvest ladder & forgotten green wind-oil bottle on Right Bed (Tree 3)
  if (time >= 46.8) {
    drawBambooLadder(ctx, 2050, GROUND_Y + 2, 2116, 545);
    const highlightOil = time >= 49.4 && time <= 51.05;
    drawWindOilBottle(ctx, 2005, GROUND_Y - 6, time, highlightOil);
  }

  // Proportional real-scale weaver ant patrol squad on right bank fence + crisp "VỆ SĨ!" callout badge (twist_reaction!)
  if (sceneKey === "twist_reaction") {
    // 4 tiny proportional ants marching guard on right bank bamboo fence top rail
    for (let i = 0; i < 4; i++) {
      const fx = 2048 + i * 24 + Math.sin(time * 2.2 + i) * 3;
      drawWeaverAnt(ctx, fx, GROUND_Y - 62, 0.78, -1, time, { phase: i * 1.1, speed: 12 });
    }
    const popP = easeOutBack(clamp((time - 55.1) / 0.35, 0, 1), 1.45);
    const outP = 1 - easeOutQuart(clamp((time - 57.15) / 0.26, 0, 1));
    drawHeroAntBadge(ctx, 1985, 560, 2060, GROUND_Y - 68, time, popP * outP);
  }

  // Layer 4: Characters (Ông & Bà)
  // Note: Ông is drawn BEFORE drawOrchardFrontCutaway so when ong.inDitch is true he is genuinely waist-deep in water!
  if (ba.visible) {
    drawGrandmother(ctx, ba.x, ba.y, time, ba);
    // Fruit basket held beside Bà during twist_reaction & outro_cycle
    if (sceneKey === "twist_reaction" || sceneKey === "outro_cycle") {
      drawFruitBasket(ctx, ba.x + 36, ba.y - 54, 1.05);
    }
  }

  if (ong.visible) {
    // Sprayer backpack attached behind Ông during hook_sprayer (before snatch) and outro_loop!
    const snatchP = sceneKey === "hook_sprayer" ? clamp((time - 1.72) / 0.3, 0, 1) : 0;
    if ((sceneKey === "hook_sprayer" && snatchP < 0.15) || sceneKey === "outro_loop") {
      drawSprayer(ctx, ong.x - 16, ong.y - 82, { scale: 0.92, angle: -0.08 });
    }

    if (ong.isFalling) {
      drawParabolicMotionLines(ctx, ong.x, ong.y, 1);
    }

    drawGrandfather(ctx, ong.x, ong.y, time, ong);

    // Snatched sprayer flying cleanly to Bà's outer left side (unobstructed character silhouettes!)
    if ((sceneKey === "hook_sprayer" && snatchP >= 0.15) || (sceneKey === "hook_nest" && time < 4.5)) {
      const sp = sceneKey === "hook_sprayer" ? easeOutQuart(snatchP) : 1;
      const sx = lerp(ong.x - 14, ba.x - 58, sp);
      const sy = lerp(ong.y - 84, ba.y - 88, sp) - Math.sin(sp * Math.PI) * 38;
      drawSprayer(ctx, sx, sy, {
        scale: 0.9,
        angle: lerp(-0.08, -0.42, sp),
        crossedOut: false,
      });
    }

    // Bamboo pole carrying foreign nest in twist_war (38.96..40.4s)
    if (sceneKey === "twist_war" && time < 40.42) {
      const liftP = clamp((time - 39.2) / 1.1, 0, 1);
      const px0 = ong.x + 14;
      const py0 = ong.y - 78;
      const px1 = lerp(ong.x + 58, TREE_3.x - 54, easeOutCubic(liftP));
      const py1 = lerp(ong.y - 160, TREE_3.groundY - 252, easeOutCubic(liftP));
      ctx.save();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 7.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(px0, py0);
      ctx.lineTo(px1, py1);
      ctx.stroke();
      ctx.strokeStyle = "#CFA049";
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.restore();
      drawAntNest(ctx, px1, py1 + 14, 0.95, time, { variant: "foreign", tag: "Ổ LẠ" });
    }
  }

  // Layer 5: Live Foreground Action Props (Colony Brawl Cloud, Biting Ant Stream, Floating Orange)
  // Colony fight cloud on Tree 3 in twist_war (41.95..43.55s)
  if (time >= 41.9 && time <= 43.58) {
    const fi = clamp((time - 41.9) / 0.25, 0, 1) * (1 - clamp((time - 43.3) / 0.28, 0, 1));
    drawFightCloud(ctx, TREE_3.x - 2, TREE_3.groundY - 266, time, fi);
  }

  // Furious golden weaver ants trailing cleanly from Tree 3 behind/around Ông (never clumped over face!)
  if (sceneKey === "twist_bite" && time >= 51.85 && time <= 53.62) {
    const swarmP = clamp((time - 51.85) / 0.75, 0, 1);
    const antOffsets = [
      [34, -108], [52, -88], [28, -68], [66, -116], [46, -50], [-36, -92],
    ];
    for (let i = 0; i < antOffsets.length; i++) {
      const st = clamp(swarmP * 1.25 - i * 0.1, 0, 1);
      const [ox, oy] = antOffsets[i];
      const ax = lerp(TREE_3.x + 48, ong.x + ox, easeOutCubic(st));
      const ay = lerp(TREE_3.groundY - 275, ong.y + oy, easeOutCubic(st));
      drawWeaverAnt(ctx, ax, ay, 0.98, -1, time, { angry: true, speed: 28, phase: i * 1.1 });
    }
    // Comic red bite burst icons around Ông's wrists/neck (never covering his eyes!)
    if (time >= 52.55 && time <= 53.48) {
      for (const [bx, by, ph] of [[-28, -90, 0], [26, -82, 1.8]]) {
        const bp = 0.8 + Math.sin(time * 24 + ph) * 0.25;
        ctx.save();
        ctx.translate(ong.x + bx, ong.y + by);
        ctx.scale(bp, bp);
        ctx.fillStyle = "#FF4D42";
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        for (let k = 0; k < 10; k++) {
          const a = (k * Math.PI) / 5;
          const rad = k % 2 === 0 ? 12 : 5;
          if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // Cute floating orange bobbing gently beside soaked Ông in Ditch #2
  if (time >= 53.78 && time <= 57.6) {
    const oy = DITCH_2.waterY - 2 + Math.sin(time * 4.2 + 1.5) * 3;
    drawOrangeFruit(ctx, 1938, oy, 13, time);
  }

  // Layer 6: Foreground Water Rim, Dynamic TỦM! Splash Plume & Deep Cutaway Earth
  const splashState = {
    x: 1885,
    impactT: time >= 53.66 ? time - 53.66 : -1,
    bobRing: ong.inDitch && time >= 53.85,
  };
  drawOrchardFrontCutaway(ctx, theme, time, splashState);

  // Wooden orchard sign planted cleanly on grass top beside Tree 1 (wide brown-soil margin above subtitle!)
  if (time >= 3.0 && (time < 7.0 || time > 11.7)) {
    drawWoodenSign(ctx, 756, GROUND_Y - 12, "VƯỜN CAM", "wood");
  }

  ctx.restore();

  // ==========================================================================
  // SCREEN-SPACE OVERLAYS, MOOD TINT, HUDS & TYPOGRAPHY
  // ==========================================================================

  // Soft monsoon rain + overcast clouds + cool weather mood tint (applyMoodTint "cool", 0.35!)
  if (rainMix > 0.01) {
    drawRainOverlay(ctx, time, rainMix);
    applyMoodTint(ctx, "cool", 0.35 * rainMix);
  }

  // Magnifying Glass HUD (14.32..28.18s) with soft hud_dim backdrop separating HUD from Ông & Bà behind it!
  if (time >= 14.32 && time <= 28.18) {
    const openP = easeOutBack(clamp((time - 14.32) / 0.34, 0, 1), 1.45);
    const closeP = 1 - easeOutQuart(clamp((time - 27.88) / 0.28, 0, 1));
    const hudScale = openP * closeP;
    const dimAlpha = clamp((time - 14.32) / 0.28, 0, 1) * closeP;

    applyMoodTint(ctx, "hud_dim", 0.85 * dimAlpha);

    let hudMode = "patrol";
    let modeT = 0;
    if (time < 18.82) {
      hudMode = "patrol";
      modeT = clamp((time - 14.36) / (18.68 - 14.36), 0, 1);
    } else if (time < 21.74) {
      hudMode = "psyllid";
      modeT = clamp((time - 18.86) / (21.56 - 18.86), 0, 1);
    } else if (time < 24.7) {
      hudMode = "black_ant";
      modeT = clamp((time - 21.78) / (24.46 - 21.78), 0, 1);
    } else {
      hudMode = "shiny_orange";
      modeT = clamp((time - 24.74) / (28.09 - 24.74), 0, 1);
    }
    drawMagnifyingHUD(ctx, time, hudMode, modeT, hudScale);
  }

  // Organic Cloud Thought-Bubble for twist_pesticide (43.52..46.88s)
  if (time >= 43.52 && time <= 46.88) {
    const openP = easeOutBack(clamp((time - 43.52) / 0.32, 0, 1), 1.45);
    const closeP = 1 - easeOutQuart(clamp((time - 46.58) / 0.28, 0, 1));
    const prog = clamp((time - 43.55) / (46.75 - 43.55), 0, 1);
    drawPesticideThoughtBubble(ctx, time, prog, openP * closeP);
  }

  // 4-Node Circular Ecosystem Diagram during outro_cycle with gentle hud_dim & smooth shrink+fade into 01:02!
  if (time >= 57.62 && time <= 61.82) {
    const inAlpha = smoothstep(57.62, 57.92, time);
    const outT = smoothstep(61.25, 61.8, time);
    const closeAlpha = inAlpha * (1 - outT);
    const closeScale = lerp(1.0, 0.82, easeInOutCubic(outT));

    applyMoodTint(ctx, "hud_dim", 0.45 * closeAlpha);
    // Exact word timestamps from timestamps.json: Ông@57.66, bà@58.49, kiến@59.32, cây@60.60
    drawCycleDiagramHUD(ctx, time, [57.66, 58.49, 59.32, 60.35], closeScale, closeAlpha);
  }

  // Top Kinetic Title & Bottom Subtitle
  if (title && segment) {
    drawKineticTitle(ctx, title, time, segment.end);
  }
  if (subtitle) {
    drawSubtitle(ctx, subtitle);
  }
}
