import {
  CANVAS_W,
  CANVAS_H,
  OUTLINE,
  STROKE_W,
  CREAM_WHITE,
  CEL_SHADOW,
  drawContactShadow,
} from "../../../src/theme/palette.js";
import {
  clamp,
  lerp,
  smoothstep,
  easeOutBack,
} from "../../../src/engine/math.js";
import {
  drawWoodPlanks,
  drawBrickSurface,
  drawOrganicOdorWaves,
  drawMicrobe,
} from "../../../src/assets/textures.js";
import { applySepiaFlashback } from "../../../src/assets/effects.js";
import {
  drawGrandfather,
  drawGrandmother,
  drawBentArm,
  getOngShoulderPos,
  getBaShoulderPos,
} from "../../../src/assets/characters.js";
import { drawHearthFlame, drawRooster } from "./props_custom.js";

/**
 * Helper: Dark cozy earth floor band at bottom (`y >= 980`) so sleek Bottom Kinetic Hook (`y = 1070`) pops cleanly!
 */
function drawStageBottomSoilBand(ctx, floorY = 935) {
  const g = ctx.createLinearGradient(0, floorY, 0, CANVAS_H);
  g.addColorStop(0, "#6E4326");
  g.addColorStop(0.45, "#4E2E18");
  g.addColorStop(1, "#301B0D");
  ctx.fillStyle = g;
  ctx.fillRect(0, floorY, CANVAS_W, CANVAS_H - floorY);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.lineTo(CANVAS_W, floorY);
  ctx.stroke();
}

/**
 * STAGE 2 (`3.15–6.45s`): DEDICATED INDOOR WOODEN KITCHEN + RICE TRAY + MACRO FERMENTATION JAR (`BỮA 1 -> BỮA 3`)!
 */
export function renderIndoorKitchenStage(ctx, time) {
  const floorY = 925;
  ctx.save();

  // Warm vertical wooden kitchen wall boards + horizontal beam
  drawWoodPlanks(ctx, 0, 0, CANVAS_W, floorY, {
    color: "#E8CB92",
    altColor: "#DFBE80",
    vertical: true,
    count: 14,
    grain: true,
  });
  ctx.fillStyle = "#B6884C";
  ctx.fillRect(0, 320, CANVAS_W, 18);
  ctx.fillRect(0, 620, CANVAS_W, 18);
  drawStageBottomSoilBand(ctx, floorY);

  // Hanging white garlic bunches on left beam
  for (let i = 0; i < 3; i++) {
    const gx = 78 + i * 52;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(gx, 338);
    ctx.lineTo(gx, 376);
    ctx.stroke();
    ctx.fillStyle = "#F5EFF8";
    ctx.beginPath();
    ctx.arc(gx - 9, 384, 13, 0, Math.PI * 2);
    ctx.arc(gx + 9, 384, 13, 0, Math.PI * 2);
    ctx.arc(gx, 376, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Square Kitchen Window cycling Sun <-> Moon during `BỮA 1 -> BỮA 3`!
  const dayPhase = time >= 5.05 ? ((time - 5.05) * 1.45) % 1 : 0.1;
  const isWinNight = time >= 5.05 && dayPhase > 0.45 && dayPhase < 0.82;
  ctx.fillStyle = isWinNight ? "#1E355E" : "#81D4FA";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 5;
  ctx.fillRect(510, 355, 152, 148);
  ctx.strokeRect(510, 355, 152, 148);
  ctx.fillStyle = isWinNight ? "#FFF59D" : "#FFD54F";
  ctx.beginPath();
  ctx.arc(586, 412, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (time < 4.18) {
    // Beat 2A (`3.15–4.18s`): Bà opening steaming cast-iron rice pot on indoor brick hearth!
    const stX = 395;
    drawBrickSurface(ctx, stX - 74, floorY - 102, 148, 102, {
      baseColor: "#B95232",
      altColor: "#943E22",
      brickW: 26,
      brickH: 14,
    });
    drawHearthFlame(ctx, stX, floorY, time, { blue: false, scale: 1.35 });

    // Large cast-iron rice pot + lifting lid + rising white steam puffs
    ctx.fillStyle = "#546E7A";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(stX - 88, floorY - 180);
    ctx.lineTo(stX + 88, floorY - 180);
    ctx.quadraticCurveTo(stX + 78, floorY - 100, stX, floorY - 100);
    ctx.quadraticCurveTo(stX - 78, floorY - 100, stX - 88, floorY - 180);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = CREAM_WHITE;
    ctx.beginPath();
    ctx.ellipse(stX, floorY - 180, 78, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft rising white steam circles
    for (let s = 0; s < 5; s++) {
      const sp = (time * 1.1 + s * 0.22) % 1;
      ctx.fillStyle = `rgba(255, 252, 245, ${(1 - sp) * 0.72})`;
      ctx.strokeStyle = `rgba(44, 34, 30, ${(1 - sp) * 0.32})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(stX + Math.sin(time * 4 + s) * 22, floorY - 200 - sp * 155, 14 + sp * 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Hinged lid raised up
    ctx.save();
    ctx.translate(stX + 86, floorY - 182);
    ctx.rotate(0.75);
    ctx.fillStyle = "#78909C";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(-86, 0, 86, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    const ba = { x: 185, y: floorY, pose: "point_right", expression: "happy", facing: 1, scale: 1.48, lookAt: "right" };
    drawGrandmother(ctx, ba.x, ba.y, time, ba);
  } else if (time < 5.08) {
    // Beat 2B (`4.18–5.08s`): Big woven bamboo rice tray (`nong cơm trắng`) + Ông sprinkling lively white yeast microbes!
    const ong = { x: 165, y: floorY, pose: "custom_arms", expression: "happy", facing: 1, scale: 1.42, lookAt: "right" };
    drawGrandfather(ctx, ong.x, ong.y, time, ong);

    // Wide wooden table + round woven bamboo tray heaped with fluffy white cooked rice
    drawWoodPlanks(ctx, 250, floorY - 155, 430, 26, { color: "#A47242", vertical: false, count: 2, grain: true });
    drawWoodPlanks(ctx, 285, floorY - 130, 24, 130, { color: "#8D5B30", vertical: true, count: 1, grain: false });
    drawWoodPlanks(ctx, 625, floorY - 130, 24, 130, { color: "#8D5B30", vertical: true, count: 1, grain: false });

    ctx.fillStyle = "#D4A45A";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.ellipse(465, floorY - 165, 175, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = CREAM_WHITE;
    ctx.beginPath();
    ctx.ellipse(465, floorY - 176, 152, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const oSh = getOngShoulderPos(ong);
    const hx = 345 + Math.sin(time * 12) * 18;
    const hy = floorY - 265;
    drawBentArm(ctx, oSh.backX, oSh.backY, oSh.backX + 18, oSh.backY + 18, oSh.backX + 26, oSh.backY + 42, oSh.shirtColor, false, 110);
    drawBentArm(ctx, oSh.frontX, oSh.frontY, (oSh.frontX + hx) * 0.5, oSh.frontY - 12, hx, hy, oSh.shirtColor, false, 125);

    // Falling cute white yeast powder & tiny yeast microbes!
    for (let i = 0; i < 12; i++) {
      const yp = (time * 2.2 + i * 0.11) % 1;
      const yx = 340 + ((i * 29) % 210);
      const yy = floorY - 255 + yp * 85;
      ctx.fillStyle = "#FFF9C4";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(yx, yy, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    // Beat 2C (`5.08–6.45s`): MACRO CUTAWAY TERRACOTTA FERMENTATION JAR (62% of frame!) + `BỮA 1 -> BỮA 3` counter!
    const jx = 360;
    const jy = floorY;
    ctx.fillStyle = "#A3522E";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(jx - 115, jy - 415);
    ctx.bezierCurveTo(jx - 215, jy - 300, jx - 205, jy - 80, jx - 125, jy);
    ctx.lineTo(jx + 125, jy);
    ctx.bezierCurveTo(jx + 205, jy - 80, jx + 215, jy - 300, jx + 115, jy - 415);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Terracotta jar rim & woven cloth lid
    ctx.fillStyle = "#7D3C1E";
    ctx.beginPath();
    ctx.ellipse(jx, jy - 415, 118, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Huge Macro Cutaway Interior showing Rice + Active Bubbling Yeast Microbes!
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(jx, jy - 195, 138, 152, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#4A2C1D";
    ctx.fill();
    ctx.clip();
    // Fermenting rice mash
    ctx.fillStyle = "#F5E9C8";
    ctx.fillRect(jx - 150, jy - 210, 300, 180);
    // Cute active fermenting yeast microbes & rising golden alcohol bubbles!
    for (const [mx, my, ph] of [
      [jx - 65, jy - 140, 0],
      [jx + 10, jy - 125, 1.5],
      [jx + 70, jy - 155, 2.8],
      [jx - 25, jy - 185, 4.1],
    ]) {
      drawMicrobe(ctx, mx, my, 18, time, { type: "bacteria", color: "#FFD54F", phase: ph });
    }
    for (let b = 0; b < 8; b++) {
      const bp = (time * 1.4 + b * 0.14) % 1;
      ctx.fillStyle = "#FFF59D";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(jx - 85 + b * 24, jy - 185 - bp * 125, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(jx, jy - 195, 138, 152, 0, 0, Math.PI * 2);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Crisp Day Counter Badge: `BỮA 1` -> `BỮA 2` -> `BỮA 3`!
    const dayIdx = time < 5.50 ? 1 : time < 5.95 ? 2 : 3;
    ctx.fillStyle = "#FFCA28";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(235, 225, 250, 62, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.font = "900 32px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`Ủ KHẠP: BỮA ${dayIdx}`, 360, 257);
  }

  ctx.restore();
}

/**
 * STAGE 3 (`6.45–8.95s`): DEDICATED NEIGHBOR FENCE STAGE — 3 Expressive Neighbors + Rooster Sniffing Golden Aroma!
 */
export function renderNeighborFenceStage(ctx, time) {
  const floorY = 915;
  ctx.save();

  // Sunlit sky & soft green village hills
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, "#64C5F0");
  sky.addColorStop(0.65, "#B8E8FA");
  sky.addColorStop(1, "#F7F5E8");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, floorY);

  ctx.fillStyle = "#76C784";
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.quadraticCurveTo(220, 640, 480, 740);
  ctx.quadraticCurveTo(620, 680, CANVAS_W, 735);
  ctx.lineTo(CANVAS_W, floorY);
  ctx.closePath();
  ctx.fill();
  drawStageBottomSoilBand(ctx, floorY);

  // 3 Mandatory Script Cast Neighbors peeking rapturously over the fence sniffing!
  const neighbors = [
    { x: 165, shirt: "#4CAF50", hat: "non_la", glasses: false, ph: 0 },
    { x: 355, shirt: "#42A5F5", hat: "none", glasses: true, ph: 1.2 },
    { x: 545, shirt: "#AB47BC", hat: "bun", glasses: false, ph: 2.4 },
  ];
  for (const nb of neighbors) {
    const sniff = Math.sin(time * 5 + nb.ph) * 5;
    ctx.save();
    ctx.translate(nb.x, 760 + sniff);
    // Torso behind fence
    ctx.fillStyle = nb.shirt;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-42, -55, 84, 145, 22);
    ctx.fill();
    ctx.stroke();
    // Head tilted back blissfully sniffing!
    ctx.fillStyle = "#F5D0B5";
    ctx.beginPath();
    ctx.arc(0, -96, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Hair / Hat
    if (nb.hat === "non_la") {
      ctx.fillStyle = "#E6C778";
      ctx.beginPath();
      ctx.moveTo(-58, -112);
      ctx.lineTo(0, -162);
      ctx.lineTo(58, -112);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (nb.hat === "bun") {
      ctx.fillStyle = "#4E342E";
      ctx.beginPath();
      ctx.arc(0, -142, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -104, 41, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = "#4E342E";
      ctx.beginPath();
      ctx.arc(0, -106, 41, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Blissful closed happy eyes `^ ^` + rosy cheeks + wide smile!
    ctx.fillStyle = "rgba(255, 112, 128, 0.45)";
    ctx.beginPath();
    ctx.arc(-20, -86, 8, 0, Math.PI * 2);
    ctx.arc(20, -86, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(-14, -98, 8, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(14, -98, 8, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    if (nb.glasses) {
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-14, -98, 12, 0, Math.PI * 2);
      ctx.arc(14, -98, 12, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, -80, 10, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  // Foreground Wooden Fence + Backyard Chicken perched sniffing too!
  ctx.fillStyle = "#B88952";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.fillRect(0, 742, CANVAS_W, 24);
  ctx.strokeRect(0, 742, CANVAS_W, 24);
  ctx.fillRect(0, 822, CANVAS_W, 24);
  ctx.strokeRect(0, 822, CANVAS_W, 24);
  for (let fx = 36; fx < CANVAS_W; fx += 92) {
    ctx.fillRect(fx, 718, 22, floorY - 718);
    ctx.strokeRect(fx, 718, 22, floorY - 718);
  }
  drawRooster(ctx, 648, 742, time, { mode: "idle", facing: -1 });

  // Swirling Golden Fragrant Aroma Ribbons drifting across ALL 3 neighbors' noses!
  drawOrganicOdorWaves(ctx, 360, 620, time, {
    color: "#FFD54F",
    count: 5,
    height: 175,
    spread: 260,
    alpha: 0.88,
  });

  ctx.restore();
}

/**
 * STAGE 4 (`12.95–18.75s`): DEDICATED VINTAGE SEPIA FLASHBACK — 2 Colonial Soldiers (`lính Tây`) Chasing Conical-Hat Ancestor (`Ông Cố`)!
 */
export function renderSepiaFlashbackStage(ctx, time) {
  const floorY = 900;
  ctx.save();

  // Soft overcast vintage backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, floorY);
  bg.addColorStop(0, "#C9B996");
  bg.addColorStop(1, "#EAE0C8");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CANVAS_W, floorY);
  drawStageBottomSoilBand(ctx, floorY);

  // Back tall `cỏ đế` reed grass clump on LEFT (`x: 20..265`)
  drawVintageReedGrass(ctx, 25, 255, floorY, time, false);

  if (time < 15.35) {
    // 4A (`12.95–15.35s`): Conical-Hat Ancestor hugging copper pot sprinting left -> 2 Mustached Colonial Soldiers chasing with batons!
    const p = smoothstep(13.0, 15.25, time);
    const ancX = lerp(420, 145, p);
    drawAncestorFarmer(ctx, ancX, floorY, time, { running: true, holdingPot: true });
    drawColonialSoldier(ctx, ancX + 175, floorY, time, { running: true, confused: false });
    drawColonialSoldier(ctx, ancX + 268, floorY, time + 0.35, { running: true, confused: false });
  } else if (time < 16.95) {
    // 4B (`15.35–16.95s`): Ancestor hidden deep inside reeds (ONLY 2 darting cartoon eyes peeking out!) while 2 Soldiers halt scratching heads `? ?`!
    drawColonialSoldier(ctx, 415, floorY, time, { running: false, confused: true });
    drawColonialSoldier(ctx, 545, floorY, time + 0.4, { running: false, confused: true });
  } else {
    // 4C (`16.95–18.75s`): Soldiers gone -> Ancestor pops up proudly out of `cỏ đế` reeds hoisting glowing bottle of `RƯỢU ĐẾ`!
    drawAncestorFarmer(ctx, 165, floorY, time, { running: false, holdingBottle: true });
    // Crisp vintage wooden plaque cleanly centered in open right sky (ZERO clipping!)
    ctx.fillStyle = "#D4A15A";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(350, 560, 275, 92, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.font = "900 42px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("RƯỢU ĐẾ!", 488, 608);
  }

  // Front reed grass blades overlapping hiding Ancestor!
  drawVintageReedGrass(ctx, 35, 245, floorY, time, true);

  // Peeking darting cartoon eyes INSIDE the dark reed shadow at `15.35–16.95s`!
  if (time >= 15.35 && time < 16.95) {
    const look = Math.sin(time * 7) * 5;
    ctx.fillStyle = CREAM_WHITE;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(135, floorY - 120, 13, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(168, floorY - 120, 13, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(138 + look, floorY - 120, 4.5, 0, Math.PI * 2);
    ctx.arc(171 + look, floorY - 120, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Authentic Vintage Sepia Wash + Vignette + Flickering Film Scratches!
  applySepiaFlashback(ctx, time, 1.0);
  ctx.restore();
}

function drawVintageReedGrass(ctx, x0, x1, floorY, time, front) {
  const step = front ? 26 : 22;
  for (let rx = x0; rx <= x1; rx += step) {
    const h = (front ? 175 : 245) + ((rx * 13) % 55);
    const sway = Math.sin(time * 2.5 + rx * 0.04) * 8;
    ctx.fillStyle = front ? "#5E8B47" : "#436B33";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(rx - 10, floorY + 4);
    ctx.quadraticCurveTo(rx + sway * 0.4, floorY - h * 0.5, rx + sway, floorY - h);
    ctx.quadraticCurveTo(rx + 10 + sway * 0.4, floorY - h * 0.5, rx + 11, floorY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (!front && (rx % 44 < 22)) {
      ctx.fillStyle = "#F0E5CA";
      ctx.beginPath();
      ctx.ellipse(rx + sway, floorY - h - 12, 7, 22, sway * 0.02, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
}

function drawAncestorFarmer(ctx, x, footY, time, { running = false, holdingPot = false, holdingBottle = false } = {}) {
  const step = running ? Math.sin(time * 18) * 18 : 0;
  ctx.save();
  ctx.translate(x, footY - Math.abs(step) * 0.3);
  // Brown traditional `áo bà ba` & dark trousers
  ctx.fillStyle = "#3E2723";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.8;
  ctx.fillRect(-16 - step * 0.4, -56, 13, 56);
  ctx.strokeRect(-16 - step * 0.4, -56, 13, 56);
  ctx.fillRect(4 + step * 0.4, -56, 13, 56);
  ctx.strokeRect(4 + step * 0.4, -56, 13, 56);

  ctx.fillStyle = "#8D5B34";
  ctx.beginPath();
  ctx.roundRect(-24, -124, 48, 72, 12);
  ctx.fill();
  ctx.stroke();

  // Head + wispy white ancestor beard + Conical Palm Hat (`nón lá`)!
  ctx.fillStyle = "#F5D0B5";
  ctx.beginPath();
  ctx.arc(0, -150, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = CREAM_WHITE;
  ctx.beginPath();
  ctx.moveTo(-10, -128);
  ctx.lineTo(0, -108);
  ctx.lineTo(10, -128);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(-8, -152, 3, 0, Math.PI * 2);
  ctx.arc(8, -152, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#DFC174";
  ctx.beginPath();
  ctx.moveTo(-42, -162);
  ctx.lineTo(0, -196);
  ctx.lineTo(42, -162);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (holdingPot) {
    ctx.fillStyle = "#C66B36";
    ctx.beginPath();
    ctx.ellipse(-30, -96, 26, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  if (holdingBottle) {
    ctx.fillStyle = "#E0F7FA";
    ctx.beginPath();
    ctx.roundRect(26, -158, 22, 38, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#D32F2F";
    ctx.fillRect(31, -172, 12, 14);
    ctx.strokeRect(31, -172, 12, 14);
  }
  ctx.restore();
}

function drawColonialSoldier(ctx, x, footY, time, { running = true, confused = false } = {}) {
  const step = running ? Math.sin(time * 18) * 16 : 0;
  ctx.save();
  ctx.translate(x, footY - Math.abs(step) * 0.25);
  // Khaki uniform + dark boots
  ctx.fillStyle = "#A18862";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.8;
  ctx.fillRect(-16 - step * 0.4, -62, 14, 62);
  ctx.strokeRect(-16 - step * 0.4, -62, 14, 62);
  ctx.fillRect(4 + step * 0.4, -62, 14, 62);
  ctx.strokeRect(4 + step * 0.4, -62, 14, 62);

  ctx.fillStyle = "#B89E74";
  ctx.beginPath();
  ctx.roundRect(-25, -134, 50, 76, 10);
  ctx.fill();
  ctx.stroke();

  // Wooden baton held forward when chasing!
  if (running) {
    ctx.fillStyle = "#5D4037";
    ctx.beginPath();
    ctx.roundRect(-62, -112, 42, 10, 4);
    ctx.fill();
    ctx.stroke();
  }

  // Head + curly handlebar mustache + iconic white colonial pith helmet!
  ctx.fillStyle = "#F5D0B5";
  ctx.beginPath();
  ctx.arc(0, -158, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#4E342E";
  ctx.beginPath();
  ctx.ellipse(-7, -148, 8, 4, -0.2, 0, Math.PI * 2);
  ctx.ellipse(7, -148, 8, 4, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(-8, -160, 2.8, 0, Math.PI * 2);
  ctx.arc(8, -160, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // White pith helmet (`mũ cối trắng`)
  ctx.fillStyle = "#FAF5EA";
  ctx.beginPath();
  ctx.arc(0, -172, 26, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(-34, -174, 68, 8);
  ctx.strokeRect(-34, -174, 68, 8);

  if (confused) {
    ctx.fillStyle = "#FFEE58";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.font = "900 44px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.strokeText("?", 0, -225 + Math.sin(time * 8) * 5);
    ctx.fillText("?", 0, -225 + Math.sin(time * 8) * 5);
  }
  ctx.restore();
}

/**
 * STAGE 5 (`21.60–24.20s`): DEDICATED COUNTER TABLE — Coins Flying into `GẠO` & `CỦI` + Magnifying Glass on 1 Solitary Coin!
 */
export function renderCostDeductionTableStage(ctx, time) {
  const tableY = 760;
  ctx.save();

  drawWoodPlanks(ctx, 0, 0, CANVAS_W, 930, { color: "#E6C994", altColor: "#DCBC82", vertical: true, count: 14, grain: true });
  drawStageBottomSoilBand(ctx, 930);

  // Ông slumping sadly behind wooden counter table (raised clearly above magnifying glass!)
  const ong = { x: 360, y: tableY + 62, pose: "slump", expression: "sad", facing: 1, scale: 1.52, lookAt: "down" };
  drawGrandfather(ctx, ong.x, ong.y, time, ong);

  // Foreground Wooden Counter Table
  drawWoodPlanks(ctx, 0, tableY, CANVAS_W, 172, { color: "#A47242", altColor: "#926236", vertical: false, count: 4, grain: true });

  // Left: Bulging `GẠO` Sack (`x = 128`)
  ctx.fillStyle = "#E6D2A6";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(52, tableY - 96, 152, 138, 28);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.font = "900 30px 'Arial Rounded MT Bold', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("GẠO", 128, tableY - 18);

  // Right: Tied `CỦI` Firewood Bundle (`x = 592`)
  ctx.fillStyle = "#8D5B30";
  for (const [ox, oy] of [[-38, 12], [0, 12], [38, 12], [-20, -22], [20, -22], [0, -56]]) {
    ctx.beginPath();
    ctx.roundRect(592 + ox - 28, tableY + oy - 16, 56, 30, 8);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = "#FFCA28";
  ctx.beginPath();
  ctx.roundRect(538, tableY - 36, 108, 38, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.font = "900 24px 'Arial Rounded MT Bold', Arial, sans-serif";
  ctx.fillText("CỦI", 592, tableY - 10);

  // Coins flying out from center (`360`) into `GẠO` (left) & `CỦI` (right) during `21.7–23.0s`!
  const flyP = smoothstep(21.75, 22.95, time);
  if (flyP < 0.98) {
    for (let i = 0; i < 6; i++) {
      const targetX = i % 2 === 0 ? 128 : 592;
      const cx = lerp(360 + (i - 2.5) * 14, targetX, flyP);
      const cy = lerp(tableY + 18, tableY - 35, flyP) - Math.sin(flyP * Math.PI) * 90;
      drawGoldCoin(ctx, cx, cy, 18);
    }
  }

  // Solitary TINY Leftover Coin (`360, tableY + 28`) + Crisp Magnifying Glass zooming in (`23.0–24.2s`)!
  drawGoldCoin(ctx, 360, tableY + 28, 11);
  if (time >= 22.95) {
    const mp = easeOutBack(clamp((time - 22.95) / 0.35, 0, 1));
    ctx.save();
    ctx.translate(360, tableY + 26);
    ctx.scale(mp, mp);
    // Magnifying handle
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(46, 46);
    ctx.lineTo(92, 92);
    ctx.stroke();
    ctx.strokeStyle = "#8D5B30";
    ctx.lineWidth = 8;
    ctx.stroke();
    // Glass lens highlighting tiny coin!
    ctx.fillStyle = "rgba(224, 247, 250, 0.36)";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawGoldCoin(ctx, 0, 0, 14);
    ctx.restore();
  }

  ctx.restore();
}

function drawGoldCoin(ctx, x, y, r) {
  ctx.save();
  ctx.fillStyle = "#FFD54F";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#B26A00";
  ctx.font = `900 ${Math.round(r * 1.1)}px 'Arial Rounded MT Bold', Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("đ", x, y + 1);
  ctx.restore();
}

/**
 * STAGE 6 (`41.65–47.55s`): DEDICATED COUNTER TABLE — Bà's Cash Mountain (`41.65–44.35s`) Smooth Pan -> Ông's Sad Bottle & `• • •` (`44.35–47.55s`)!
 */
export function renderCashVsBottleTableStage(ctx, time) {
  const tableY = 745;
  // Smooth whip-pan right across indoor table (`0 -> -720px`) between `44.15s` and `44.80s`!
  const panX = lerp(0, -720, smoothstep(44.15, 44.80, time));

  ctx.save();
  drawWoodPlanks(ctx, 0, 0, CANVAS_W, 930, { color: "#E6C994", altColor: "#DCBC82", vertical: true, count: 14, grain: true });
  drawStageBottomSoilBand(ctx, 930);

  ctx.save();
  ctx.translate(panX, 0);

  // LEFT HALF (`x: 0..720`): Bà beaming cleanly ABOVE her towering mountain of green cash bundles!
  const ba = { x: 360, y: tableY + 52, pose: "clap", expression: "celebrate", facing: 1, scale: 1.56, lookAt: "camera" };
  drawGrandmother(ctx, ba.x, ba.y, time, ba);

  // RIGHT HALF (`x: 720..1440`): Ông sitting clearly left (`x=990`) staring silently at the lonely sad bottle (`x=1155`)!
  const ong = { x: 990, y: tableY + 62, pose: "slump", expression: "sad", facing: 1, scale: 1.56, lookAt: "right" };
  drawGrandfather(ctx, ong.x, ong.y, time, ong);

  // Long continuous wooden counter table spanning both halves (`0..1440`)
  drawWoodPlanks(ctx, 0, tableY, 1440, 185, { color: "#A47242", altColor: "#926236", vertical: false, count: 4, grain: true });

  // Towering Green Cash Stacks piling up right in front of Bà (`x: 110..610`)!
  const cols = [
    [155, 5], [250, 6], [360, 6], [470, 6], [565, 5],
  ];
  for (const [cx, count] of cols) {
    for (let k = 0; k < count; k++) {
      const by = tableY + 52 - k * 24;
      ctx.fillStyle = "#66BB6A";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 46, by - 14, 92, 24, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFD54F";
      ctx.fillRect(cx - 12, by - 14, 24, 24);
      ctx.strokeRect(cx - 12, by - 14, 24, 24);
    }
  }

  // RIGHT HALF PROPS (`bx = 1155`): 1 Lonely Glass Wine Bottle with Hand-Drawn SAD FACE `:-(` + 1 Tiny Coin + `•  •  •`!
  const bx = 1155;
  const by = tableY + 56;
  ctx.fillStyle = "#E0F7FA";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(bx - 30, by - 72, 60, 86, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(bx - 13, by - 108, 26, 38);
  ctx.strokeRect(bx - 13, by - 108, 26, 38);
  ctx.fillStyle = "#D32F2F";
  ctx.fillRect(bx - 15, by - 122, 30, 16);
  ctx.strokeRect(bx - 15, by - 122, 30, 16);
  // Hand-drawn sad face `:-(` right on the lonely wine bottle!
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(bx - 11, by - 36, 3.5, 0, Math.PI * 2);
  ctx.arc(bx + 11, by - 36, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(bx, by - 16, 10, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  // 1 solitary coin next to sad bottle
  drawGoldCoin(ctx, bx + 68, by + 2, 13);

  // Three silent ellipsis dots `•  •  •` popping one-by-one above Ông's slumped head!
  for (let d = 0; d < 3; d++) {
    const dt = 45.15 + d * 0.55;
    if (time >= dt) {
      const sc = easeOutBack(clamp((time - dt) / 0.25, 0, 1));
      ctx.save();
      ctx.translate(940 + d * 50, 485);
      ctx.scale(sc, sc);
      ctx.fillStyle = CREAM_WHITE;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.restore();
  ctx.restore();
}
