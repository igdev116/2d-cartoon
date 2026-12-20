import {
  CANVAS_W,
  CANVAS_H,
  OUTLINE,
  STROKE_W,
  CREAM_WHITE,
} from "../../../src/theme/palette.js";
import {
  clamp,
  lerp,
  smoothstep,
  easeOutBack,
  mulberry32,
} from "../../../src/engine/math.js";
import {
  drawWoodPlanks,
  drawMicrobe,
} from "../../../src/assets/textures.js";

/**
 * Clean dark bottom soil frame (`y >= 945`) for all Dedicated Screen-Space Cutaway Stages
 * so sleek Bottom Kinetic Hook (`y = 1070`) pops clearly without touching artwork!
 */
function drawCutawayBottomBand(ctx, floorY = 945) {
  const g = ctx.createLinearGradient(0, floorY, 0, CANVAS_H);
  g.addColorStop(0, "#6E4D32");
  g.addColorStop(0.45, "#4E3420");
  g.addColorStop(1, "#2D1D10");
  ctx.fillStyle = g;
  ctx.fillRect(0, floorY, CANVAS_W, CANVAS_H - floorY);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.lineTo(CANVAS_W, floorY);
  ctx.stroke();
}

// Precomputed 14 sweet white starch/sugar cubes packed inside the macro bamboo fibers!
const SUGAR_CUBES = (() => {
  const rng = mulberry32(2177);
  const list = [];
  for (let i = 0; i < 14; i++) {
    list.push({
      x: 118 + (i % 7) * 80 + (rng() - 0.5) * 18,
      y: 448 + Math.floor(i / 7) * 108 + (rng() - 0.5) * 16,
      rot: (rng() - 0.5) * 0.5,
      eatOrder: i / 14,
    });
  }
  return list;
})();

/**
 * STAGE 2 (`14.20–22.05s`): MACRO CROSS-SECTION INSIDE SUNKEN BAMBOO FIBER TUBE UNDER POND MUD!
 * - `14.20–18.45s`: Cute smiling anaerobic mud bacteria (`drawMicrobe`) swim from dark pond silt INTO the hollow bamboo pores!
 * - `18.45–22.05s`: Bacteria actively chomp & devour all glowing white sugar/starch cubes (`ĐƯỜNG TRONG TRE: 100% -> 0%`)
 *   while fermentation gas bubbles rise & bamboo wall hardens golden-brown!
 */
export function renderMacroBambooBacteriaStage(ctx, time) {
  const floorY = 945;
  ctx.save();

  // 1. Deep Murky Underwater Pond & Dark Silt Mud Environment (`0..945`)
  const waterGrad = ctx.createLinearGradient(0, 0, 0, floorY);
  waterGrad.addColorStop(0, "#35665B");
  waterGrad.addColorStop(0.55, "#234740");
  waterGrad.addColorStop(1, "#2A1F18");
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, 0, CANVAS_W, floorY);

  // Soft underwater light caustics near top
  ctx.fillStyle = "rgba(178, 223, 219, 0.12)";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(110 + i * 210, 0);
    ctx.lineTo(185 + i * 210, 0);
    ctx.lineTo(120 + i * 210, 320);
    ctx.lineTo(45 + i * 210, 320);
    ctx.closePath();
    ctx.fill();
  }

  // Dark anaerobic mud bed wrapping cleanly beneath the giant bamboo culm (`y: 675..945`)
  const mudGrad = ctx.createLinearGradient(0, 675, 0, floorY);
  mudGrad.addColorStop(0, "#4A392C");
  mudGrad.addColorStop(1, "#291E16");
  ctx.fillStyle = mudGrad;
  ctx.beginPath();
  ctx.moveTo(0, 700);
  ctx.quadraticCurveTo(180, 668, 360, 696);
  ctx.quadraticCurveTo(540, 720, CANVAS_W, 682);
  ctx.lineTo(CANVAS_W, floorY);
  ctx.lineTo(0, floorY);
  ctx.closePath();
  ctx.fill();

  // Sugar eating progression reaches EXACT 0% cleanly before `20.8s` (`21.0s` QA frame shows `0%`!)
  const eatP = smoothstep(18.15, 20.65, time);
  const sugarPct = eatP >= 0.985 ? 0 : Math.round((1 - eatP) * 100);

  // 2. GIANT CUTAWAY HOLLOW BAMBOO TUBE (`x: 42..678`, `y: 368..692`)!
  const wallR = Math.round(lerp(92, 186, eatP));
  const wallG = Math.round(lerp(156, 142, eatP));
  const wallB = Math.round(lerp(72, 54, eatP));
  ctx.fillStyle = `rgb(${wallR},${wallG},${wallB})`;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.0;
  ctx.beginPath();
  ctx.roundRect(42, 368, 636, 324, 34);
  ctx.fill();
  ctx.stroke();

  // Inner cutaway hollow bamboo fiber chamber (`x: 72..648`, `y: 404..656`)
  ctx.fillStyle = "#F5E7C6";
  ctx.beginPath();
  ctx.roundRect(72, 404, 576, 252, 22);
  ctx.fill();
  ctx.stroke();

  // Subtle horizontal bamboo vascular fiber striations inside cutaway wall
  ctx.strokeStyle = "rgba(164, 124, 66, 0.28)";
  ctx.lineWidth = 2.0;
  for (let fy = 434; fy < 646; fy += 24) {
    ctx.beginPath();
    ctx.moveTo(82, fy);
    ctx.lineTo(638, fy);
    ctx.stroke();
  }

  // Visible bamboo entry pores on top & bottom walls showing where tiny bacteria slip in!
  ctx.fillStyle = "#2A4740";
  for (const px of [155, 360, 565]) {
    ctx.fillRect(px - 18, 366, 36, 42);
    ctx.fillRect(px - 18, 652, 36, 42);
  }

  // 3. GLOWING WHITE SUGAR / STARCH CUBES (`TINH BỘT & ĐƯỜNG NGỌT`) — progressively eaten `100% -> 0%`!
  for (const c of SUGAR_CUBES) {
    const vanish = smoothstep(c.eatOrder * 0.85, c.eatOrder * 0.85 + 0.18, eatP);
    const sc = 1 - vanish;
    if (sc <= 0.04) continue;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.scale(sc, sc);
    // Warm sweet golden glow behind cube
    ctx.fillStyle = "rgba(255, 224, 130, 0.45)";
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    // Isometric white sugar cube
    ctx.fillStyle = "#FFFDF6";
    ctx.strokeStyle = "#8D6E63";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-16, -16, 32, 32, 6);
    ctx.fill();
    ctx.stroke();
    // Cute tiny sparkle dot
    ctx.fillStyle = "#FFD54F";
    ctx.beginPath();
    ctx.arc(-6, -6, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 4. CUTE ANAEROBIC MUD BACTERIA (`vi khuẩn yếm khí`) SWIMMING IN & ACTIVELY CHOMPING SUGAR!
  const swimInP = smoothstep(14.35, 17.6, time);
  const bugs = [
    { sx: 155, sy: 760, tx: 175, ty: 470, col: "#66BB6A", ph: 0 },
    { sx: 360, sy: 775, tx: 335, ty: 545, col: "#4DD0E1", ph: 1.4 },
    { sx: 565, sy: 765, tx: 525, ty: 485, col: "#81C784", ph: 2.7 },
    { sx: 155, sy: 265, tx: 255, ty: 580, col: "#26A69A", ph: 3.9 },
    { sx: 565, sy: 270, tx: 465, ty: 585, col: "#4DB6AC", ph: 5.1 },
  ];
  for (let i = 0; i < bugs.length; i++) {
    const b = bugs[i];
    const patrolX = eatP > 0.02 ? Math.sin(time * 4.5 + b.ph) * 48 : Math.sin(time * 2.5 + b.ph) * 12;
    const patrolY = eatP > 0.02 ? Math.cos(time * 3.8 + b.ph) * 28 : Math.cos(time * 2.5 + b.ph) * 8;
    const bx = lerp(b.sx, b.tx, swimInP) + patrolX;
    const by = lerp(b.sy, b.ty, swimInP) + patrolY;
    drawMicrobe(ctx, bx, by, 23, time, { type: "bacteria", color: b.col, phase: b.ph });
    // Tiny cute white chef toque hat on helpful bacteria while feasting!
    if (eatP > 0.05) {
      ctx.save();
      ctx.translate(bx, by - 25);
      ctx.fillStyle = CREAM_WHITE;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(-6, -4, 7, 0, Math.PI * 2);
      ctx.arc(6, -4, 7, 0, Math.PI * 2);
      ctx.arc(0, -8, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-10, -2, 20, 6);
      ctx.strokeRect(-10, -2, 20, 6);
      ctx.restore();
    }
  }

  // Rising fermentation gas bubbles escaping through upper bamboo pores (`18.4–22.05s`)!
  for (let i = 0; i < 9; i++) {
    const bp = (time * 0.85 + i * 0.14) % 1;
    const bx = 135 + ((i * 78) % 450) + Math.sin(time * 5 + i) * 10;
    const by = lerp(415, 70, bp);
    ctx.fillStyle = "rgba(224, 247, 250, 0.72)";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(bx, by, 6 + (i % 3) * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 5. LIVE PROGRESS HUD BAR AT TOP (`ĐƯỜNG TRONG TRE: 100% -> 0%`)!
  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(118, 128, 484, 108, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = OUTLINE;
  ctx.font = "900 24px 'Arial Rounded MT Bold', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`TINH BỘT & ĐƯỜNG TRONG TRE: ${sugarPct}%`, 360, 160);

  // Smooth depleting sugar bar
  ctx.fillStyle = "#E0E0E0";
  ctx.beginPath();
  ctx.roundRect(156, 188, 408, 28, 10);
  ctx.fill();
  ctx.stroke();

  const barW = Math.max(0, 402 * (sugarPct / 100));
  if (barW > 4) {
    ctx.fillStyle = sugarPct > 35 ? "#FFB300" : "#66BB6A";
    ctx.beginPath();
    ctx.roundRect(159, 191, barW, 22, 8);
    ctx.fill();
  }

  // Crisp bottom label explaining the cross-section clearly (wide box, ZERO overflow!)
  ctx.fillStyle = "#FFF8E1";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(96, 770, 528, 52, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.font = "900 21px 'Arial Rounded MT Bold', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(sugarPct === 0 ? "✓ SẠCH ĐƯỜNG • THỚ TRE CỨNG ĐANH!" : "MẶT CẮT THỚ TRE DƯỚI ĐÁY BÙN", 360, 797);

  drawCutawayBottomBand(ctx, floorY);
  ctx.restore();
}

/**
 * Helper: Cartoon Mischievous Termite (`con mối mọt`) wearing white dinner bib — supports `charge`, `bite_crack`, & `flee_flag`!
 */
function drawCartoonTermite(ctx, x, y, time, { scale = 1, dir = 1, mode = "charge", phase = 0 } = {}) {
  const flutter = Math.sin(time * 34 + phase) * 0.35;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * scale, scale);

  // Translucent fluttering wings
  ctx.fillStyle = "rgba(255, 252, 240, 0.82)";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.save();
  ctx.rotate(-0.45 + flutter);
  ctx.beginPath();
  ctx.ellipse(-18, -22, 24, 9, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Plump segmented amber-brown termite abdomen & thorax
  ctx.fillStyle = "#8D4E2A";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(-26, 4, 24, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#A45B32";
  ctx.beginPath();
  ctx.ellipse(2, 2, 16, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute white dinner bib tied around neck when charging in for a feast!
  if (mode !== "flee_flag") {
    ctx.fillStyle = CREAM_WHITE;
    ctx.beginPath();
    ctx.moveTo(8, 10);
    ctx.lineTo(24, 10);
    ctx.lineTo(22, 28);
    ctx.lineTo(10, 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Head + antennae + big expressive comic eyes!
  ctx.fillStyle = "#B86B3B";
  ctx.beginPath();
  ctx.arc(24, -2, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Antennae
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(28, -16);
  ctx.quadraticCurveTo(36, -28, 44, -24);
  ctx.stroke();

  if (mode === "bite_crack") {
    // Swirling dizzy `X` shocked eyes + gap-toothed jaw ache!
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(22, -10);
    ctx.lineTo(30, -2);
    ctx.moveTo(30, -10);
    ctx.lineTo(22, -2);
    ctx.stroke();
    // Open shocked gap-tooth mouth
    ctx.fillStyle = "#C62828";
    ctx.beginPath();
    ctx.arc(32, 6, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (mode === "flee_flag") {
    // Panicked wide eyes + waving white surrender flag!
    ctx.fillStyle = CREAM_WHITE;
    ctx.beginPath();
    ctx.arc(26, -6, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(28, -6, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // Little white surrender flag held on stick!
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-4, -8);
    ctx.lineTo(-14, -48);
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(-38, -48, 24, 18);
    ctx.strokeRect(-38, -48, 24, 18);
  } else {
    // Eager greedy eyes + giant gleaming chomping teeth + tiny fork!
    ctx.fillStyle = CREAM_WHITE;
    ctx.beginPath();
    ctx.arc(27, -6, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(29, -6, 2.6, 0, Math.PI * 2);
    ctx.fill();
    // Giant eager buck teeth!
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(34, 4, 8, 9);
    ctx.strokeRect(34, 4, 8, 9);
  }
  ctx.restore();
}

/**
 * STAGE 3 (`31.50–36.25s`): MACRO TERMITE TOOTH-BREAK COMEDY GAG (Mini-Burst #1: `33.7s` impact -> `34.2s` flying teeth + `GÃY RĂNG!`)!
 * - Grounded wooden sawhorses standing firmly on `floorY = 945` supporting a GIANT gleaming golden-amber soaked bamboo beam!
 * - 3 bib-wearing termites charge in -> CHOMP -> metallic sparks + shattered teeth popping upward -> waving white flags fleeing!
 */
export function renderMacroTermiteBreakTeethStage(ctx, time) {
  const floorY = 945;
  ctx.save();

  // Warm sunlit rural workshop interior wall
  const bg = ctx.createLinearGradient(0, 0, 0, floorY);
  bg.addColorStop(0, "#FFF3D6");
  bg.addColorStop(0.65, "#F2DFB6");
  bg.addColorStop(1, "#DEC392");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CANVAS_W, floorY);

  // Grounded Sturdy Sawhorse Legs supporting the giant golden bamboo beam cleanly down to `floorY = 945`!
  drawWoodPlanks(ctx, 130, 710, 32, floorY - 710, { color: "#8D5B30", altColor: "#794D27", vertical: true, count: 2, grain: true });
  drawWoodPlanks(ctx, 558, 710, 32, floorY - 710, { color: "#8D5B30", altColor: "#794D27", vertical: true, count: 2, grain: true });

  // GIANT GLEAMING GOLDEN-AMBER SOAKED BAMBOO BEAM (`x: 34..686`, `y: 595..725`, metallic sheen!)
  const beamY = 598;
  const beamH = 128;
  const beamGrad = ctx.createLinearGradient(0, beamY, 0, beamY + beamH);
  beamGrad.addColorStop(0, "#FFE082");
  beamGrad.addColorStop(0.32, "#E8B038");
  beamGrad.addColorStop(0.75, "#C78A22");
  beamGrad.addColorStop(1, "#9E6A14");
  ctx.fillStyle = beamGrad;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.roundRect(34, beamY, 652, beamH, 22);
  ctx.fill();
  ctx.stroke();

  // Crisp glossy specular streak + authentic hardened bamboo node ridges!
  ctx.fillStyle = "rgba(255, 253, 231, 0.45)";
  ctx.beginPath();
  ctx.roundRect(54, beamY + 14, 612, 22, 10);
  ctx.fill();
  for (const nx of [215, 485]) {
    ctx.fillStyle = "#A87018";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.0;
    ctx.fillRect(nx - 8, beamY - 4, 16, beamH + 8);
    ctx.strokeRect(nx - 8, beamY - 4, 16, beamH + 8);
  }

  // Crisp beam badge right below beam
  ctx.fillStyle = "#FFF8E1";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(190, 775, 340, 52, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.font = "900 23px 'Arial Rounded MT Bold', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("TRE NGÂM • CỨNG NHƯ SẮT!", 360, 802);

  // 3-PHASE COMEDY TIMELINE (Mini-Burst #1: `33.7s` CLANG bite impact -> `34.2s` shattered teeth -> `34.35s+` ALL 3 turn heads outward & flee!)
  const impactT = 33.65;
  const fleeT = 34.35;

  if (time < impactT) {
    // Phase 1 (`31.50–33.65s`): 3 eager bib-wearing termites swoop down hungrily toward the golden bamboo!
    const p = smoothstep(31.55, impactT, time);
    const t1x = lerp(125, 336, p);
    const t1y = lerp(245, beamY - 22, p) + Math.sin(time * 9) * 10 * (1 - p);
    drawCartoonTermite(ctx, t1x, t1y, time, { scale: 1.55, dir: 1, mode: "charge", phase: 0 });
    drawCartoonTermite(ctx, lerp(62, 200, p), lerp(320, 415, p) + Math.sin(time * 8 + 1) * 12, time, { scale: 1.15, dir: 1, mode: "charge", phase: 1.5 });
    drawCartoonTermite(ctx, lerp(640, 535, p), lerp(285, 420, p) + Math.cos(time * 8 + 2) * 12, time, { scale: 1.15, dir: -1, mode: "charge", phase: 3.0 });
  } else if (time < fleeT) {
    // Phase 2 (`33.65–34.35s`): CLANG IMPACT + SHATTERED WHITE TEETH FLYING + `CẠCH! GÃY RĂNG!` STARBURST!
    const p = clamp((time - impactT) / (fleeT - impactT), 0, 1);
    const recoilX = 336 - easeOutBack(p) * 58;
    const recoilY = beamY - 24 - Math.sin(p * Math.PI) * 86;
    drawCartoonTermite(ctx, recoilX, recoilY, time, { scale: 1.58, dir: 1, mode: "bite_crack", phase: 0 });
    drawCartoonTermite(ctx, 195 - p * 22, 410 - p * 24, time, { scale: 1.12, dir: 1, mode: "bite_crack", phase: 1.5 });
    drawCartoonTermite(ctx, 540 + p * 24, 415 - p * 22, time, { scale: 1.12, dir: -1, mode: "bite_crack", phase: 3.0 });

    // Metallic CLANG impact star sparks right at contact point (`366, beamY`)!
    ctx.save();
    ctx.translate(366, beamY);
    const spSc = easeOutBack(clamp(p * 2.2, 0, 1));
    ctx.scale(spSc, spSc);
    ctx.fillStyle = "#FFD54F";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const rad = i % 2 === 0 ? 52 : 22;
      if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 4 Shattered white cartoon teeth popping high into the air!
    for (let t = 0; t < 4; t++) {
      const tx = 365 + (t - 1.5) * 48 * p;
      const ty = beamY - 12 - Math.sin(clamp(p * 1.1, 0, 1) * Math.PI) * (135 + t * 18);
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(p * 6 + t);
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-8, -10, 16, 20, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Comic `"CẠCH! GÃY RĂNG!"` impact badge popping brightly at upper center with generous padding!
    const bp = easeOutBack(clamp((time - 33.80) / 0.24, 0, 1));
    if (bp > 0.05) {
      ctx.save();
      ctx.translate(360, 225);
      ctx.scale(bp, bp);
      ctx.fillStyle = "#FF5252";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.roundRect(-174, -36, 348, 72, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = CREAM_WHITE;
      ctx.font = "900 29px 'Arial Rounded MT Bold', Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("CẠCH! GÃY RĂNG!", 0, 2);
      ctx.restore();
    }
  } else {
    // Phase 3 (`34.35–36.25s`): Left 2 termites FLIPPED (`dir: -1`, heads clearly facing LEFT!) & right termite (`dir: 1`, head facing RIGHT!) waving white surrender flags zooming straight out!
    const p = smoothstep(fleeT, 36.15, time);
    drawCartoonTermite(ctx, lerp(300, -110, p), lerp(448, 225, p), time, { scale: 1.42, dir: -1, mode: "flee_flag", phase: 0 });
    drawCartoonTermite(ctx, lerp(215, -145, p), lerp(360, 155, p), time, { scale: 1.12, dir: -1, mode: "flee_flag", phase: 1.5 });
    drawCartoonTermite(ctx, lerp(515, 845, p), lerp(395, 185, p), time, { scale: 1.12, dir: 1, mode: "flee_flag", phase: 3.0 });

    ctx.fillStyle = "#43A047";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(175, 196, 370, 64, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = CREAM_WHITE;
    ctx.font = "900 28px 'Arial Rounded MT Bold', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✓ BỎ CHẠY MẤT DÉP!", 360, 229);
  }

  drawCutawayBottomBand(ctx, floorY);
  ctx.restore();
}
