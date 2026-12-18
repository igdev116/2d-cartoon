import {
  CANVAS_W,
  CANVAS_H,
  GROUND_Y,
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
  easeOutQuart,
  easeOutCubic,
  mulberry32,
} from "../../../src/engine/math.js";
import { drawBentArm, getOngHandPos } from "../../../src/assets/characters.js";
import {
  drawTiledRoof,
  drawBrickSurface,
  drawWoodPlanks,
  drawOrganicGrassEdge,
  drawBackdropBananaAndFoliage,
} from "../../../src/assets/textures.js";

// ============================================================================
// COMPRESSED SOUTHERN TET COURTYARD + WILD APRICOT FOREST (`x = 460..1680`)
// ============================================================================
export const FOREST_X = 590;
export const TREE_X = 1080;
export const HOUSE_X = 1445;

const SOIL_PEBBLES = (() => {
  const rng = mulberry32(90901);
  const arr = [];
  for (let i = 0; i < 120; i++) {
    arr.push({
      x: 100 + rng() * 2200,
      y: GROUND_Y + 40 + rng() * 980,
      rx: 5 + rng() * 9,
      ry: 3.5 + rng() * 5.5,
      light: rng() > 0.45,
    });
  }
  return arr;
})();

// Deterministic sculpted 7-branch apricot canopy layout (relative to TREE_X, GROUND_Y)
const TREE_BRANCHES = [
  // [startX, startY, ctrlX, ctrlY, endX, endY, baseW, nodes]
  { sx: -6, sy: -96, cx: -64, cy: -116, ex: -124, ey: -158, w: 12, nodes: 5 },
  { sx: -4, sy: -114, cx: -52, cy: -166, ex: -94, ey: -222, w: 11, nodes: 5 },
  { sx: -2, sy: -126, cx: -22, cy: -188, ex: -38, ey: -252, w: 10, nodes: 5 },
  { sx: 0, sy: -128, cx: 4, cy: -195, ex: 12, ey: -264, w: 10, nodes: 5 },
  { sx: 4, sy: -122, cx: 46, cy: -180, ex: 86, ey: -234, w: 11, nodes: 5 },
  { sx: 8, sy: -108, cx: 74, cy: -140, ex: 132, ey: -178, w: 12, nodes: 5 },
  { sx: 6, sy: -90, cx: 68, cy: -102, ex: 120, ey: -122, w: 10, nodes: 4 },
];

function evalQuad(sx, sy, cx, cy, ex, ey, t) {
  const mt = 1 - t;
  return {
    x: mt * mt * sx + 2 * mt * t * cx + t * t * ex,
    y: mt * mt * sy + 2 * mt * t * cy + t * t * ey,
    tx: 2 * mt * (cx - sx) + 2 * t * (ex - cx),
    ty: 2 * mt * (cy - sy) + 2 * t * (ey - cy),
  };
}

// ============================================================================
// 1. CUTAWAY SOIL + ORGANIC GRASS + ROOT NETWORK WITH ANIMATED SAP FLOW!
// ============================================================================
export function drawTetGardenTerrain(ctx, theme, time, opts = {}) {
  const { sapMode = "none", soilWetP = 0 } = opts;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // 3-tone warm cutaway earth
  const eGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 420);
  eGrad.addColorStop(0, "#B07043");
  eGrad.addColorStop(0.58, "#9B6038");
  eGrad.addColorStop(1, "#7D4A2B");
  ctx.fillStyle = eGrad;
  ctx.fillRect(0, GROUND_Y, 2600, CANVAS_H + 1100);

  // Subtle moist darker soil pocket under apricot tree when heavily watered!
  if (soilWetP > 0.04) {
    ctx.save();
    ctx.globalAlpha = clamp(soilWetP, 0, 1) * 0.45;
    const wg = ctx.createRadialGradient(TREE_X, GROUND_Y + 35, 16, TREE_X, GROUND_Y + 60, 145);
    wg.addColorStop(0, "#3D2412");
    wg.addColorStop(1, "rgba(61, 36, 18, 0)");
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.ellipse(TREE_X, GROUND_Y + 62, 145, 88, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const pb of SOIL_PEBBLES) {
    ctx.fillStyle = pb.light ? "rgba(218, 174, 134, 0.36)" : "rgba(116, 70, 38, 0.34)";
    ctx.beginPath();
    ctx.ellipse(pb.x, pb.y, pb.rx, pb.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Deep underground root network of Hero Apricot Tree (`TREE_X = 1080`)
  const roots = [
    [-12, 6, -56, 48, -118, 118, 9],
    [-6, 10, -28, 66, -56, 142, 8],
    [0, 12, -4, 78, -6, 152, 8],
    [6, 10, 34, 68, 62, 138, 8],
    [12, 6, 62, 46, 122, 112, 9],
  ];
  ctx.save();
  ctx.translate(TREE_X, GROUND_Y);
  for (let i = 0; i < roots.length; i++) {
    const [sx, sy, cx, cy, ex, ey, rw] = roots[i];
    ctx.strokeStyle = "#6E4323";
    ctx.lineWidth = rw;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.stroke();

    ctx.strokeStyle = "#8C5830";
    ctx.lineWidth = rw * 0.52;
    ctx.stroke();

    // Animated glowing water + nutrient sap beads traveling UP from upper roots into trunk (clear of bottom subtitle!)
    if (sapMode !== "none") {
      const col = sapMode === "to_buds" ? "#FFE45E" : "#6EE6FF";
      const spd = sapMode === "to_buds" ? 1.35 : 0.95;
      for (let b = 0; b < 3; b++) {
        const u = 0.66 * (1 - ((time * spd + i * 0.19 + b * 0.33) % 1));
        const pt = evalQuad(sx, sy, cx, cy, ex, ey, u);
        ctx.fillStyle = col;
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, sapMode === "to_buds" ? 5.6 : 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  }
  ctx.restore();

  // Undulating scalloped organic grass edge (`drawOrganicGrassEdge`)!
  drawOrganicGrassEdge(ctx, 0, 2600, GROUND_Y, theme, 909, []);
  ctx.restore();
}

// ============================================================================
// 2. SOUTHERN TET VILLAGE BACKDROP (TALL BANANAS + TILED BRICK HOUSE + CÂU ĐỐI ĐỎ)
// ============================================================================
export function drawTetVillageBackdrop(ctx, time) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Tall lush multi-layered tropical banana palms & village foliage (`drawBackdropBananaAndFoliage`)
  for (const [gx, sc, sd] of [
    [355, 1.05, 101],
    [825, 1.12, 202],
    [1250, 1.02, 303],
    [1640, 1.15, 404],
  ]) {
    drawBackdropBananaAndFoliage(ctx, gx, GROUND_Y, sc, sd, time);
  }

  // Warm bamboo courtyard fence spanning home yard (`840..1760`)
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.fillStyle = "#CFA05A";
  for (const ry of [GROUND_Y - 46, GROUND_Y - 22]) {
    ctx.fillRect(840, ry, 920, 6);
    ctx.strokeRect(840, ry, 920, 6);
  }
  for (let fx = 840; fx <= 1760; fx += 58) {
    ctx.fillStyle = "#D9AC66";
    ctx.beginPath();
    ctx.roundRect(fx - 4, GROUND_Y - 58, 8, 58, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Traditional Southern Tet Brick House (`HOUSE_X = 1445`) with Tiled Roof, Wood Doors & Red Tet Couplets!
  const hw = 248;
  const hx = HOUSE_X;
  drawContactShadow(ctx, hx, GROUND_Y + 2, hw * 0.52, 9, 0.22);

  // Masonry brick house wall (`drawBrickSurface`)
  drawBrickSurface(ctx, hx - hw / 2 + 10, GROUND_Y - 148, hw - 20, 148, {
    baseColor: "#EAD6B5",
    altColor: "#DEC59E",
    lightColor: "#F4E4C8",
    brickW: 24,
    brickH: 12,
    radius: 3,
  });

  // Sturdy wooden veranda pillars (`drawWoodPlanks`)
  for (const px of [hx - hw / 2 + 6, hx + hw / 2 - 16]) {
    drawWoodPlanks(ctx, px, GROUND_Y - 150, 10, 150, {
      color: "#8C582B",
      altColor: "#7A4B23",
      lightColor: "#9F6836",
      vertical: true,
      count: 2,
      radius: 2,
    });
  }

  // Wooden double entrance door (`drawWoodPlanks`)
  drawWoodPlanks(ctx, hx - 34, GROUND_Y - 102, 68, 102, {
    color: "#A66A36",
    altColor: "#965D2C",
    lightColor: "#B87A44",
    vertical: true,
    count: 4,
    radius: 3,
  });
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(hx, GROUND_Y - 102);
  ctx.lineTo(hx, GROUND_Y);
  ctx.stroke();

  // Festive Red Tet Couplets (`câu đối đỏ`) flanking doorway!
  for (const dx of [-52, 40]) {
    ctx.fillStyle = "#D93829";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(hx + dx, GROUND_Y - 114, 14, 68, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFD859";
    for (let k = 0; k < 4; k++) {
      ctx.fillRect(hx + dx + 3.5, GROUND_Y - 106 + k * 14, 7, 6);
    }
  }

  // Warm swinging red Tet lantern hanging beneath front eaves!
  const lSw = Math.sin(time * 2.8) * 3.5;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(hx, GROUND_Y - 144);
  ctx.lineTo(hx + lSw, GROUND_Y - 128);
  ctx.stroke();
  ctx.fillStyle = "#E83F2E";
  ctx.beginPath();
  ctx.ellipse(hx + lSw, GROUND_Y - 120, 12, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FFD13B";
  ctx.fillRect(hx + lSw - 5, GROUND_Y - 131, 10, 3);
  ctx.fillRect(hx + lSw - 5, GROUND_Y - 111, 10, 3);

  // Red fish-scale tiled roof (`drawTiledRoof`)
  drawTiledRoof(ctx, hx - hw / 2 - 14, GROUND_Y - 202, hw + 28, 56, {
    color: "#D95A36",
    shadeColor: "#B54324",
    highlightColor: "#EE7A54",
    rows: 4,
    slope: 22,
    ridge: true,
  });
  ctx.restore();
}

// ============================================================================
// 3. WILD APRICOT FOREST (`FOREST_X = 590` — "Mai ngoài rừng tự rụng mùa khô")
// ============================================================================
export function drawWildForestGrove(ctx, time, dryBloomP = 0) {
  ctx.save();
  ctx.translate(FOREST_X, GROUND_Y);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Soft forest backdrop trees (no black outline on far canopies -> clean 2.5D depth)
  const bgTrees = [
    [-125, 195, 62, "#3F8E4D"],
    [-68, 220, 74, "#4BA356"],
    [82, 205, 66, "#449650"],
    [136, 178, 54, "#3B8548"],
  ];
  for (const [tx, th, r, col] of bgTrees) {
    ctx.fillStyle = "#70482A";
    ctx.fillRect(tx - 10, -th * 0.55, 20, th * 0.55);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(tx, -th * 0.68, r, 0, Math.PI * 2);
    ctx.arc(tx - r * 0.55, -th * 0.52, r * 0.68, 0, Math.PI * 2);
    ctx.arc(tx + r * 0.55, -th * 0.54, r * 0.64, 0, Math.PI * 2);
    ctx.fill();
  }

  // Central Wild Apricot Tree shedding dry-season leaves & blooming unevenly!
  drawContactShadow(ctx, 0, 2, 52, 8, 0.22);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.fillStyle = "#7D4E2B";
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.quadraticCurveTo(-10, -56, -8, -108);
  ctx.lineTo(8, -108);
  ctx.quadraticCurveTo(10, -56, 14, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const wildBoughs = [
    [-6, -92, -55, -118, -94, -150],
    [-2, -104, -36, -158, -58, -202],
    [2, -106, 2, -165, 6, -214],
    [6, -102, 44, -152, 72, -196],
    [8, -90, 58, -112, 98, -142],
  ];
  const shedP = clamp(dryBloomP, 0, 1);
  for (let i = 0; i < wildBoughs.length; i++) {
    const [sx, sy, cx, cy, ex, ey] = wildBoughs[i];
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.stroke();
    ctx.strokeStyle = "#8C5830";
    ctx.lineWidth = 7;
    ctx.stroke();

    for (let n = 1; n <= 4; n++) {
      const pt = evalQuad(sx, sy, cx, cy, ex, ey, n / 4.2);
      if (shedP < 0.65) {
        // Dry olive-yellow autumn leaves still clinging before drop
        ctx.save();
        ctx.translate(pt.x, pt.y + shedP * 10);
        ctx.rotate((i - 2) * 0.35 + n * 0.2);
        ctx.fillStyle = "#B8B54A";
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(0, 0, 11 * (1 - shedP * 0.7), 5.5 * (1 - shedP * 0.7), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      if (shedP > 0.35) {
        const bp = clamp((shedP - 0.35) / 0.65, 0, 1);
        drawApricotBlossom(ctx, pt.x, pt.y, 10.5 * bp, 5, false);
      }
    }
  }

  // Dry fallen leaves around forest floor
  ctx.fillStyle = "#B89844";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  for (let d = 0; d < 12; d++) {
    const lx = -78 + d * 14 + Math.sin(d * 3.1) * 5;
    const ly = -2 + (d % 3) * 2.5;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 8, 3.6, (d % 2 ? 0.2 : -0.2), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// 4. BOTANICAL BLOSSOM HELPER (5-PETAL OR 12-PETAL GOLDEN APRICOT FLOWER!)
// ============================================================================
export function drawApricotBlossom(ctx, x, y, r = 12, petals = 5, wilted = false) {
  if (r <= 1.2) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = Math.max(1.4, r * 0.14);

  const outerFill = wilted ? "#D6B06A" : "#FFD438";
  const innerFill = wilted ? "#C79E58" : "#FFE66D";

  if (petals > 5) {
    // Back layered ring of petals for lush multi-petal (`mai nhiều cánh`)
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = outerFill;
      ctx.beginPath();
      ctx.ellipse(r * 0.56, 0, r * 0.5, r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    // Front offset petal ring
    for (let i = 0; i < 6; i++) {
      const a = ((i + 0.5) / 6) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = innerFill;
      ctx.beginPath();
      ctx.ellipse(r * 0.38, 0, r * 0.38, r * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // Classic iconic 5-petal golden Southern apricot blossom!
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = i % 2 === 0 ? outerFill : innerFill;
      ctx.beginPath();
      ctx.ellipse(r * 0.52, 0, r * 0.48, r * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // Warm orange-amber stamen center
  ctx.fillStyle = wilted ? "#8C6332" : "#F27C22";
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// ============================================================================
// 5. HERO SCULPTED YELLOW APRICOT TREE (`CÂY MAI VÀNG`, `TREE_X = 1080`)
// ============================================================================
export function drawHeroApricotTree(ctx, time, opts = {}) {
  const {
    leafMix = 1.0, // 0..1 green leaf coverage
    wiltMix = 0.0, // 0..1 drooping olive-yellow dry leaves
    budStage = "dormant", // "none" | "dormant" | "sleep_zzz" | "swollen" | "silk"
    bloomMix = 0.0, // 0..1 golden 5-petal Tet blossoms
    wiltedFlowerMix = 0.0,
    sapMode = "none", // "none" | "to_leaves" | "to_buds"
    fallingLeavesP = 0.0,
    fallingPetalsP = 0.0,
    groundLeavesMix = 0.0,
    prunedMix = 0.0,
    newShootsMix = 0.0,
    swayScale = 1.0,
  } = opts;

  const wind = Math.sin(time * 2.1) * 2.2 * swayScale;

  ctx.save();
  ctx.translate(TREE_X, GROUND_Y);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  drawContactShadow(ctx, 0, 3, 78, 10, 0.24);

  // Sculpted gnarled apricot trunk with cel-shaded bark
  const traceTrunk = () => {
    ctx.beginPath();
    ctx.moveTo(-26, -6);
    ctx.quadraticCurveTo(-17, -52, -15, -104);
    ctx.quadraticCurveTo(-14, -124, -8, -134);
    ctx.lineTo(10, -134);
    ctx.quadraticCurveTo(14, -118, 16, -98);
    ctx.quadraticCurveTo(18, -50, 28, -6);
    ctx.closePath();
  };
  ctx.fillStyle = "#85522C";
  traceTrunk();
  ctx.fill();
  ctx.save();
  traceTrunk();
  ctx.clip();
  ctx.fillStyle = CEL_SHADOW;
  ctx.fillRect(-30, -140, 24, 140);
  // Subtle organic bark grooves
  ctx.strokeStyle = "rgba(56, 30, 14, 0.36)";
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-4, -18);
  ctx.quadraticCurveTo(-8, -64, -2, -112);
  ctx.moveTo(8, -22);
  ctx.quadraticCurveTo(11, -68, 5, -106);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  traceTrunk();
  ctx.stroke();

  // Animated sap flowing UP inside trunk when sapMode active!
  if (sapMode !== "none") {
    const col = sapMode === "to_buds" ? "#FFE45E" : "#6EE6FF";
    for (let s = 0; s < 4; s++) {
      const u = (time * 1.15 + s * 0.25) % 1;
      const sx = (s % 2 === 0 ? -4 : 5) + Math.sin(u * 6) * 2;
      const sy = lerp(-12, -124, u);
      ctx.fillStyle = col;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(sx, sy, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // 7 Organic Spreading Curved Boughs + Leaves, Buds, Green Silk Husks & Blossoms!
  for (let b = 0; b < TREE_BRANCHES.length; b++) {
    const br = TREE_BRANCHES[b];
    const trim = 1 - prunedMix * 0.18;
    const ex = lerp(br.sx, br.ex, trim) + wind * (b % 2 === 0 ? 1 : 0.7);
    const ey = lerp(br.sy, br.ey, trim);
    const cx = lerp(br.sx, br.cx, trim) + wind * 0.4;
    const cy = lerp(br.sy, br.cy, trim);

    // Branch body
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = br.w + 4.5;
    ctx.beginPath();
    ctx.moveTo(br.sx, br.sy);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.stroke();
    ctx.strokeStyle = "#8C5830";
    ctx.lineWidth = br.w;
    ctx.stroke();

    // Animated sap beads running along each bough!
    if (sapMode !== "none") {
      const col = sapMode === "to_buds" ? "#FFE45E" : "#6EE6FF";
      for (let p = 0; p < 2; p++) {
        const u = (time * 1.1 + b * 0.14 + p * 0.5) % 1;
        const pt = evalQuad(br.sx, br.sy, cx, cy, ex, ey, u);
        ctx.fillStyle = col;
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, sapMode === "to_buds" ? 4.8 : 4.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Nodes along branch: leaves + axil buds + golden blossoms
    for (let n = 1; n <= br.nodes; n++) {
      const u = (n + 0.15) / (br.nodes + 0.3);
      const pt = evalQuad(br.sx, br.sy, cx, cy, ex, ey, u);
      const side = n % 2 === 0 ? 1 : -1;
      const baseAng = Math.atan2(pt.ty, pt.tx) + side * 0.75;

      // A. Lush Multi-Leaf Botanical Clusters (`leafMix` — dramatic contrast vs leafless plucked tree!)
      const thresh = (n * 0.16 + b * 0.07) % 0.9;
      if (leafMix > thresh) {
        const lScale = clamp((leafMix - thresh) / 0.25, 0, 1);
        const droop = wiltMix * 0.62;
        const lr = Math.round(lerp(78, 178, wiltMix));
        const lg = Math.round(lerp(186, 170, wiltMix));
        const lb = Math.round(lerp(62, 58, wiltMix));
        const subLeaves = [
          { angOff: 0, len: 31, wid: 11.5, bright: 0 },
          { angOff: side * 0.42, len: 26, wid: 9.8, bright: 16 },
          { angOff: -side * 0.35, len: 22, wid: 8.6, bright: -10 },
        ];
        for (const sl of subLeaves) {
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(baseAng + sl.angOff + droop * (side > 0 ? 1 : -1));
          ctx.scale(lScale, lScale);
          ctx.fillStyle = `rgb(${clamp(lr + sl.bright, 0, 255)},${clamp(lg + sl.bright, 0, 255)},${lb})`;
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(sl.len * 0.48, -sl.wid, sl.len, 0);
          ctx.quadraticCurveTo(sl.len * 0.48, sl.wid, 0, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = "rgba(44, 34, 30, 0.32)";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(2, 0);
          ctx.lineTo(sl.len * 0.82, 0);
          ctx.stroke();
          ctx.restore();
        }
      }

      // B. Tender Lime-Green New Shoots (`newShootsMix` after post-Tet fertilizing!)
      if (newShootsMix > 0.05) {
        const ns = easeOutBack(clamp(newShootsMix, 0, 1), 1.4);
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(baseAng);
        ctx.scale(ns, ns);
        ctx.fillStyle = "#98E858";
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(8, -6, 16, 0);
        ctx.quadraticCurveTo(8, 6, 0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // C. Axil Buds (`vỏ trấu` brown peppercorn -> swollen -> vivid `vỏ lụa xanh` green silk!)
      if (budStage !== "none" && bloomMix < 0.72) {
        const isSilk = budStage === "silk";
        const isSwollen = budStage === "swollen";
        const brRad = isSilk ? 6.4 : isSwollen ? 6.0 : 4.2;
        ctx.save();
        ctx.translate(pt.x + Math.cos(baseAng) * 5, pt.y + Math.sin(baseAng) * 5);
        ctx.fillStyle = isSilk ? "#7BE052" : isSwollen ? "#9E783E" : "#7D5A30";
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.ellipse(0, 0, brRad * 1.15, brRad * 0.85, baseAng, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (isSilk) {
          ctx.fillStyle = "#DCFFB8";
          ctx.beginPath();
          ctx.arc(-1.5, -1.5, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // D. Golden 5-Petal Apricot Blossoms (`bloomMix` / post-Tet `wiltedFlowerMix`)!
      const effBloom = Math.max(bloomMix, wiltedFlowerMix);
      if (effBloom > 0.05) {
        const bPop = easeOutBack(clamp((effBloom - (n * 0.07)) / 0.55, 0, 1), 1.45);
        if (bPop > 0.05) {
          const flR = (11.5 + ((b + n) % 3) * 1.6) * bPop;
          drawApricotBlossom(
            ctx,
            pt.x + Math.cos(baseAng) * 6,
            pt.y + Math.sin(baseAng) * 6,
            flR,
            5,
            wiltedFlowerMix > bloomMix
          );
        }
      }
    }
  }

  // Sleeping `Zzz` above dormant buds during `sap_feeds_leaves` ("nụ cứ ngủ hoài")!
  if (budStage === "sleep_zzz") {
    ctx.font = "900 18px 'Nunito', sans-serif";
    ctx.textAlign = "center";
    for (let z = 0; z < 3; z++) {
      const zp = (time * 0.72 + z * 0.33) % 1;
      ctx.save();
      ctx.globalAlpha = clamp((1 - zp) * 1.5, 0, 1);
      ctx.lineWidth = 4;
      ctx.strokeStyle = OUTLINE;
      ctx.strokeText("Z", 64 + zp * 24, -182 - zp * 34);
      ctx.fillStyle = "#FFF2A8";
      ctx.fillText("Z", 64 + zp * 24, -182 - zp * 34);
      ctx.restore();
    }
  }

  // Low Red-Brick Planter Curb around apricot trunk (`drawBrickSurface`)!
  drawBrickSurface(ctx, -64, -22, 128, 22, {
    baseColor: "#C96141",
    altColor: "#B34F32",
    lightColor: "#DB7554",
    brickW: 20,
    brickH: 10,
    radius: 5,
  });

  // Fallen green/olive leaves accumulated around planter base
  if (groundLeavesMix > 0.05) {
    ctx.save();
    ctx.globalAlpha = clamp(groundLeavesMix, 0, 1);
    ctx.fillStyle = "#77B84A";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.6;
    for (let g = 0; g < 16; g++) {
      const lx = -115 + g * 15 + Math.sin(g * 2.4) * 5;
      const ly = -2 + (g % 3) * 2.5;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 8.5, 4.0, (g % 2 ? 0.25 : -0.25), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Fluttering falling green leaves (`fallingLeavesP`)!
  if (fallingLeavesP > 0.05) {
    ctx.save();
    ctx.globalAlpha = clamp(fallingLeavesP, 0, 1);
    ctx.fillStyle = "#6DC44E";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    for (let f = 0; f < 9; f++) {
      const u = (time * 0.72 + f * 0.13) % 1;
      const fx = -105 + f * 26 + Math.sin(u * 8 + f) * 18;
      const fy = lerp(-215, -6, u);
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(u * 5 + f);
      ctx.beginPath();
      ctx.ellipse(0, 0, 9.5, 4.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Festive drifting golden blossom petals (`fallingPetalsP` on Tet morning!)
  if (fallingPetalsP > 0.05) {
    ctx.save();
    ctx.globalAlpha = clamp(fallingPetalsP, 0, 1);
    ctx.fillStyle = "#FFE055";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.4;
    for (let p = 0; p < 10; p++) {
      const u = (time * 0.52 + p * 0.11) % 1;
      const px = -125 + p * 28 + Math.sin(u * 6 + p * 2) * 24;
      const py = lerp(-245, -10, u);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(u * 4 + p);
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.2, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// 6. FOREGROUND HAND-HELD PROPS & ACTION OVERLAYS (LOCKED TO HANDS!)
// ============================================================================

// Action: Bà delicately holding branch with left hand & flicking single leaf stem backward with right hand!
export function drawBaPluckingOverlay(ctx, ba, time, active) {
  if (!active || !ba || ba.pose !== "custom_arms") return;
  const BA_SHIRT = "#E06B58";
  const flick = Math.sin(time * 9.5);
  const shY = ba.y - 93;
  // Target branch point on right lower bough of hero tree (`TREE_X + 108, GROUND_Y - 118`)
  const holdX = ba.x - 36;
  const holdY = ba.y - 116;
  const pluckX = ba.x - 24 + flick * 9;
  const pluckY = ba.y - 102 - Math.abs(flick) * 6;

  ctx.save();
  // Left hand steadying the branch gently
  drawBentArm(ctx, ba.x - 14, shY, ba.x - 28, shY - 12, holdX, holdY, BA_SHIRT, true);
  // Right hand flicking single leaf stem backward!
  drawBentArm(ctx, ba.x + 14, shY, ba.x + 2, shY - 2, pluckX, pluckY, BA_SHIRT, true);

  // Highlight leaf being gently plucked backward from right hand!
  ctx.save();
  ctx.translate(pluckX - 6, pluckY - 3);
  ctx.rotate(-0.4 + flick * 0.5);
  ctx.fillStyle = "#76D452";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-8, -7, -18, 0);
  ctx.quadraticCurveTo(-8, 7, 0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

// Prop: Green Watering Can locked onto Ông's `getOngHandPos(ong)` (pouring OR crossed-out no-water!)
export function drawWateringCanProp(ctx, ong, time, opts = {}) {
  const { pouring = false, crossedOut = false } = opts;
  if (!ong) return;
  const hand = getOngHandPos(ong);
  const f = ong.facing || 1;
  const tilt = pouring ? (0.48 + Math.sin(time * 6) * 0.06) * f : 0;

  ctx.save();
  ctx.translate(hand.x, hand.y + 4);
  ctx.rotate(tilt);
  ctx.scale(f, 1);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Top handle arch
  ctx.beginPath();
  ctx.arc(0, -4, 13, Math.PI, 0);
  ctx.stroke();
  // Spout pointing right toward apricot planter
  ctx.fillStyle = "#4AB86C";
  ctx.beginPath();
  ctx.moveTo(14, 14);
  ctx.lineTo(38, -2);
  ctx.lineTo(41, 6);
  ctx.lineTo(14, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Sprinkler rose head
  ctx.fillStyle = "#F5C242";
  ctx.beginPath();
  ctx.ellipse(41, 2, 5, 9, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Rounded green watering can body
  ctx.fillStyle = "#4AB86C";
  ctx.beginPath();
  ctx.roundRect(-16, -2, 32, 28, 7);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = CEL_SHADOW;
  ctx.fillRect(-16, 16, 34, 12);
  ctx.restore();
  ctx.stroke();

  // Sparkling curved water streams pouring onto apricot roots!
  if (pouring) {
    ctx.strokeStyle = "#5AD4FA";
    ctx.lineWidth = 3.4;
    for (let s = 0; s < 4; s++) {
      const sp = (time * 3.0 + s * 0.25) % 1;
      ctx.beginPath();
      ctx.moveTo(45, -2 + s * 3);
      ctx.quadraticCurveTo(64 + s * 3, 18, 72 + s * 6, 48 + sp * 10);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Crisp red-circle no-watering icon floating cleanly above watering can spout (100% clear of Ông's face!)
  if (crossedOut) {
    ctx.save();
    ctx.translate(hand.x + 34 * f, hand.y - 34);
    ctx.fillStyle = "rgba(255, 250, 240, 0.92)";
    ctx.strokeStyle = "#E63946";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Blue water drop inside
    ctx.fillStyle = "#47C3EE";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.quadraticCurveTo(-9, 1, 0, 10);
    ctx.quadraticCurveTo(9, 1, 0, -11);
    ctx.fill();
    ctx.stroke();
    // Bold red prohibition slash
    ctx.strokeStyle = "#E63946";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-14, -14);
    ctx.lineTo(14, 14);
    ctx.stroke();
    ctx.restore();
  }
}

// Prop: Animated Pruning Shears (`kéo tỉa cành`) locked onto Ông's `getOngHandPos(ong)`!
export function drawPruningShearsProp(ctx, ong, time) {
  if (!ong) return;
  const hand = getOngHandPos(ong);
  const f = ong.facing || 1;
  const snip = Math.abs(Math.sin(time * 11)) * 0.38;

  ctx.save();
  ctx.translate(hand.x, hand.y);
  ctx.scale(f, 1);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";

  // Top & bottom scissor blades snipping open/shut!
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.rotate(dir * (0.06 + snip));
    ctx.fillStyle = "#B8C7D1";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(28, dir * 4);
    ctx.lineTo(22, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Red shear handle grip
    ctx.fillStyle = "#E84A3C";
    ctx.beginPath();
    ctx.roundRect(-16, dir > 0 ? 1 : -8, 17, 7, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = "#FFD13B";
  ctx.beginPath();
  ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// Prop: Fertilizer pellets scattered cleanly from Ông's hand onto apricot planter soil (`69.8–71.9s`)!
export function drawFertilizerTossProp(ctx, ong, time) {
  if (!ong) return;
  const hand = getOngHandPos(ong);
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;

  // Small terracotta fertilizer scoop bowl in Ông's hand
  ctx.fillStyle = "#B86E43";
  ctx.beginPath();
  ctx.arc(hand.x, hand.y + 4, 11, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Organic brown-gold fertilizer granules arcing onto planter soil (`TREE_X = 1080`)!
  for (let i = 0; i < 6; i++) {
    const u = (time * 1.9 + i * 0.17) % 1;
    const gx = lerp(hand.x + 8, TREE_X - 24 + i * 10, u);
    const gy = lerp(hand.y, GROUND_Y - 22, u) - Math.sin(u * Math.PI) * 34;
    ctx.fillStyle = i % 2 === 0 ? "#7A5230" : "#E8C468";
    ctx.beginPath();
    ctx.arc(gx, gy, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// 7. WEATHER EFFECTS (HOT HEAT SHIMMER & COLD FALLING RAIN)
// ============================================================================
export function drawColdRain(ctx, time, intensity) {
  if (intensity <= 0.04) return;
  ctx.save();
  ctx.globalAlpha = clamp(intensity, 0, 1) * 0.72;
  ctx.strokeStyle = "#BFE8FF";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  for (let i = 0; i < 42; i++) {
    const u = (time * 1.65 + i * 0.17) % 1;
    const rx = ((i * 73) % (CANVAS_W + 120)) - 40 - u * 70;
    const ry = u * (CANVAS_H - 220);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 9, ry + 26);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawHeatShimmer(ctx, time, intensity) {
  if (intensity <= 0.04) return;
  ctx.save();
  ctx.globalAlpha = clamp(intensity, 0, 1) * 0.55;
  ctx.strokeStyle = "#FF8C3B";
  ctx.lineWidth = 3.8;
  ctx.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const x = 150 + i * 145;
    const sw = Math.sin(time * 7 + i * 1.5) * 14;
    ctx.beginPath();
    ctx.moveTo(x, 660);
    ctx.bezierCurveTo(x + sw, 590, x - sw, 520, x + sw * 0.6, 450);
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// 8. SCREEN-SPACE STORYTELLING CARDS, CALENDAR & MICROSCOPE CONTENT
// ============================================================================
export function drawTetCalendarCard(ctx, x, y, dayNum, monthText, popP, opts = {}) {
  if (popP <= 0.02) return;
  const { accent = "#D93829", subBadge = "" } = opts;
  const s = easeOutBack(clamp(popP, 0, 1), 1.45);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha = clamp(popP * 2.5, 0, 1);

  // Grounded shadow
  ctx.fillStyle = "rgba(44, 34, 30, 0.24)";
  ctx.beginPath();
  ctx.roundRect(-72, -74 + 6, 144, 152, 16);
  ctx.fill();

  // Cream calendar body
  ctx.fillStyle = CREAM_WHITE;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(-72, -74, 144, 152, 16);
  ctx.fill();

  // Festive red/accent header bar
  ctx.save();
  ctx.clip();
  ctx.fillStyle = accent;
  ctx.fillRect(-72, -74, 144, 44);
  ctx.restore();
  ctx.stroke();

  // Binding rings at top
  ctx.fillStyle = "#FFD13B";
  for (const rx of [-36, 36]) {
    ctx.beginPath();
    ctx.roundRect(rx - 6, -84, 12, 20, 5);
    ctx.fill();
    ctx.stroke();
  }

  // Month label in header
  ctx.fillStyle = "#FFF7CC";
  ctx.font = "900 19px 'Baloo2Local', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(monthText, 0, -50);

  // Big bold day number
  ctx.fillStyle = accent;
  ctx.font = "900 56px 'Baloo2Local', sans-serif";
  ctx.fillText(dayNum, 0, 20);

  if (subBadge) {
    ctx.fillStyle = OUTLINE;
    ctx.font = "800 17px 'Baloo2Local', sans-serif";
    ctx.fillText(subBadge, 0, 58);
  }
  ctx.restore();
}

export function drawWeatherRuleCards(ctx, time, pHot, pCold) {
  ctx.save();
  const drawCard = (cx, cy, p, bg, headBg, title, sub, isHot) => {
    if (p <= 0.02) return;
    const s = easeOutBack(clamp(p, 0, 1), 1.45);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.globalAlpha = clamp(p * 2.5, 0, 1);

    ctx.fillStyle = "rgba(44, 34, 30, 0.22)";
    ctx.beginPath();
    ctx.roundRect(-142, -104 + 6, 284, 208, 22);
    ctx.fill();

    ctx.fillStyle = bg;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.roundRect(-142, -104, 284, 208, 22);
    ctx.fill();
    ctx.stroke();

    // Animated weather icon
    if (isHot) {
      ctx.save();
      ctx.translate(0, -40);
      ctx.rotate(time * 0.7);
      ctx.strokeStyle = "#FF8C2B";
      ctx.lineWidth = 4.0;
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 32, Math.sin(a) * 32);
        ctx.lineTo(Math.cos(a) * 44, Math.sin(a) * 44);
        ctx.stroke();
      }
      ctx.fillStyle = "#FF9E3B";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(0, -46);
      ctx.fillStyle = "#8C9EAD";
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.arc(-20, 6, 20, 0, Math.PI * 2);
      ctx.arc(20, 6, 18, 0, Math.PI * 2);
      ctx.arc(0, -8, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#8C9EAD";
      ctx.fillRect(-20, -2, 40, 24);
      ctx.strokeStyle = "#3BA8E8";
      ctx.lineWidth = 3.4;
      for (const rx of [-18, 0, 18]) {
        const dy = (time * 32 + rx) % 12;
        ctx.beginPath();
        ctx.moveTo(rx, 24 + dy);
        ctx.lineTo(rx - 5, 36 + dy);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.fillStyle = OUTLINE;
    ctx.font = "900 32px 'Baloo2Local', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title, 0, 34);

    ctx.fillStyle = headBg;
    ctx.font = "900 30px 'Baloo2Local', sans-serif";
    ctx.fillText(sub, 0, 74);
    ctx.restore();
  };

  drawCard(198, 420, pHot, "#FFF6E6", "#E04832", "NẮNG NÓNG", "→ LẶT TRỄ", true);
  drawCard(522, 420, pCold, "#EDF7FF", "#2884C9", "MƯA LẠNH", "→ LẶT SỚM", false);
  ctx.restore();
}

// Compact warning inset ("Không tuốt cả nắm — gãy nụ mất hoa!")
export function drawNoStripWarningCard(ctx, time, popP) {
  if (popP <= 0.02) return;
  const s = easeOutBack(clamp(popP, 0, 1), 1.45);
  ctx.save();
  ctx.translate(185, 420);
  ctx.scale(s, s);
  ctx.globalAlpha = clamp(popP * 2.5, 0, 1);

  ctx.fillStyle = "rgba(44, 34, 30, 0.24)";
  ctx.beginPath();
  ctx.roundRect(-124, -76 + 6, 248, 152, 20);
  ctx.fill();

  ctx.fillStyle = "#FFF4F2";
  ctx.strokeStyle = "#E03E36";
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.roundRect(-124, -76, 248, 152, 20);
  ctx.fill();
  ctx.stroke();

  // Horizontal twig with snapped buds tumbling off!
  ctx.strokeStyle = "#7D4E2B";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-88, -12);
  ctx.lineTo(88, -12);
  ctx.stroke();

  const drop = (time * 1.6) % 1;
  ctx.fillStyle = "#7D5A30";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2;
  for (const bx of [-36, 4, 44]) {
    ctx.beginPath();
    ctx.ellipse(bx, -16 + drop * 44, 7.5, 5.5, drop * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Red prohibition X across top-right corner
  ctx.strokeStyle = "#E03E36";
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(-26, -44);
  ctx.lineTo(26, 8);
  ctx.moveTo(26, -44);
  ctx.lineTo(-26, 8);
  ctx.stroke();

  ctx.fillStyle = "#C92A2A";
  ctx.font = "900 24px 'Baloo2Local', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("KHÔNG TUỐT NẮM!", 0, 48);
  ctx.restore();
}

// Microscope 1 Content: Dormant peppercorn bud wrapped in brown husk (`vỏ trấu`) nestled in leaf axil!
export function drawBudAxilMagnifierContent(ctx, r, time) {
  ctx.save();
  ctx.lineCap = "round";
  // Diagonal brown apricot twig
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(-r, 26);
  ctx.lineTo(r, -2);
  ctx.stroke();
  ctx.strokeStyle = "#8C5830";
  ctx.lineWidth = 15;
  ctx.stroke();

  // Lush green apricot leaf sprouting from node
  ctx.save();
  ctx.translate(-8, 12);
  ctx.rotate(-0.62 + Math.sin(time * 2.5) * 0.04);
  ctx.fillStyle = "#62C44B";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(42, -46, 98, -6);
  ctx.quadraticCurveTo(46, 36, 0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(44, 34, 30, 0.36)";
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(6, -1);
  ctx.lineTo(82, -5);
  ctx.stroke();
  ctx.restore();

  // Tiny peppercorn bud nestled right inside the leaf axil, wrapped in layered brown husk (`vỏ trấu`)!
  const pulse = 1 + Math.sin(time * 4) * 0.06;
  ctx.save();
  ctx.translate(-8, -4);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = "#8A6232";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.ellipse(0, -10, 17, 23, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Layered brown husk scales (`vỏ trấu`)
  ctx.strokeStyle = "#523718";
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.arc(0, -2, 13, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -12, 11, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

// Microscope 2 Content: 3-Phase Bud Swell -> Brown Husk (`vỏ trấu`) Splits Open -> Vivid `VỎ LỤA XANH`!
export function drawSilkHuskMagnifierContent(ctx, r, time, phaseP) {
  const p = clamp(phaseP, 0, 1);
  const splitP = smoothstep(0.28, 0.72, p);
  const swell = lerp(0.85, 1.24, easeOutBack(clamp(p * 1.25, 0, 1), 1.3));

  ctx.save();
  ctx.lineCap = "round";
  // Bare apricot twig
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(-r, 34);
  ctx.lineTo(r, 24);
  ctx.stroke();
  ctx.strokeStyle = "#8C5830";
  ctx.lineWidth = 14;
  ctx.stroke();

  ctx.save();
  ctx.translate(0, 18);
  ctx.scale(swell, swell);

  // Vivid striated green silk bud (`VỎ LỤA XANH`) emerging boldly!
  ctx.fillStyle = "#6CD64A";
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(0, -26, 26, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = "#95EE6E";
  ctx.beginPath();
  ctx.ellipse(-8, -30, 14, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(42, 108, 28, 0.5)";
  ctx.lineWidth = 2.0;
  for (const sx of [-11, 0, 11]) {
    ctx.beginPath();
    ctx.moveTo(sx, -62);
    ctx.quadraticCurveTo(sx * 1.2, -26, sx * 0.7, 10);
    ctx.stroke();
  }
  ctx.restore();
  ctx.stroke();

  // 2 Brown Husk Halves (`vỏ trấu`) peeling outward and popping off!
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.globalAlpha = clamp(1 - smoothstep(0.68, 0.98, p), 0, 1);
    ctx.translate(side * splitP * 34, -10 + splitP * 26);
    ctx.rotate(side * splitP * 1.05);
    ctx.fillStyle = "#8A6232";
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.quadraticCurveTo(side * 24, -14, side * 14, 12);
    ctx.lineTo(0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}

// Microscope 3 Content: 5-Petal Apricot vs 12-Petal Apricot Comparison!
export function drawPetalCompareMagnifierContent(ctx, r, time) {
  ctx.save();
  // Soft vertical divider
  ctx.strokeStyle = "rgba(44, 34, 30, 0.22)";
  ctx.lineWidth = 2.4;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(0, -r + 22);
  ctx.lineTo(0, r - 22);
  ctx.stroke();
  ctx.setLineDash([]);

  const pulse = 1 + Math.sin(time * 4) * 0.04;
  // Left: Classic 5-petal apricot blossom
  ctx.save();
  ctx.translate(-56, -12);
  ctx.scale(pulse, pulse);
  drawApricotBlossom(ctx, 0, 0, 38, 5, false);
  ctx.restore();

  // Right: Lush 12-petal multi-layered apricot blossom
  ctx.save();
  ctx.translate(56, -12);
  ctx.scale(pulse, pulse);
  drawApricotBlossom(ctx, 0, 0, 42, 12, false);
  ctx.restore();

  ctx.font = "900 20px 'Baloo2Local', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#2E7D32";
  ctx.fillText("5 CÁNH", -56, 48);
  ctx.font = "800 16px 'Baloo2Local', sans-serif";
  ctx.fillText("NỞ NHANH", -56, 70);

  ctx.font = "900 20px 'Baloo2Local', sans-serif";
  ctx.fillStyle = "#D94826";
  ctx.fillText("12 CÁNH", 56, 48);
  ctx.font = "800 16px 'Baloo2Local', sans-serif";
  ctx.fillText("SỚM 1 TUẦN", 56, 70);
  ctx.restore();
}

// Summary World-Anchored Cycle Pills around Hero Apricot Tree (`76.66–81.16s`)!
export function drawApricotCycleOverlay(ctx, time, stage) {
  if (stage <= 0) return;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const drawPill = (cx, cy, txt, bg, show) => {
    if (!show) return;
    ctx.save();
    ctx.font = "900 20px 'Baloo2Local', sans-serif";
    const w = ctx.measureText(txt).width + 26;
    ctx.fillStyle = bg;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, cy - 18, w, 36, 13);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#2C221E";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(txt, cx, cy + 1);
    ctx.restore();
  };

  // Golden curved cycle arc framing the apricot tree cleanly!
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(TREE_X, GROUND_Y - 145, 168, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();
  ctx.strokeStyle = "#FFE066";
  ctx.lineWidth = 8.5;
  ctx.stroke();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 3.2;
  ctx.setLineDash([10, 12]);
  ctx.lineDashOffset = -(time * 120) % 22;
  ctx.stroke();
  ctx.setLineDash([]);

  drawPill(TREE_X - 155, GROUND_Y - 215, "LÁ NUÔI CÂY", "#C8F5A4", stage >= 1);
  drawPill(TREE_X, GROUND_Y - 315, "LẶT LÁ · DỒN NỤ", "#FFF1A8", stage >= 2);
  drawPill(TREE_X + 155, GROUND_Y - 215, "NHÌN TRỜI", "#BCEFFF", stage >= 3);
  ctx.restore();
}
