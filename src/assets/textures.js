import { OUTLINE, STROKE_W, CEL_SHADOW } from "../theme/palette.js";
import { mulberry32, clamp } from "../engine/math.js";

/**
 * Shared Sunlit Editorial Surface Textures & Organic Detail Helpers (`src/assets/textures.js`).
 * Eliminates flat geometric primitives ("vẽ cho có") while keeping per-episode code compact.
 */

// 1. Sloped Terracotta Fish-Scale Tiled Roof (`drawTiledRoof`)
export function drawTiledRoof(ctx, x, y, w, h, opts = {}) {
  const {
    color = "#D95D39",
    shadeColor = "#B84727",
    highlightColor = "#EB7A54",
    rows = 4,
    slope = 18,
    ridge = true,
  } = opts;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Soft drop shadow directly beneath roof eaves
  ctx.fillStyle = "rgba(44, 34, 30, 0.22)";
  ctx.beginPath();
  ctx.roundRect(x + 4, y + h - 1, w - 8, 8, 3);
  ctx.fill();

  const traceRoof = () => {
    ctx.beginPath();
    ctx.moveTo(x + slope, y);
    ctx.lineTo(x + w - slope, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
  };

  traceRoof();
  ctx.fillStyle = color;
  ctx.fill();

  // Clipped interior fish-scale scalloped tile rows!
  ctx.save();
  traceRoof();
  ctx.clip();

  const rowH = h / Math.max(2, rows);
  const tileW = Math.max(14, Math.min(22, w / 11));
  for (let r = 0; r < rows; r++) {
    const ry = y + r * rowH;
    // Alternating row warmth
    ctx.fillStyle = r % 2 === 0 ? color : shadeColor;
    ctx.fillRect(x - 10, ry, w + 20, rowH + 1);

    // Subtle sunlit upper highlight strip on each tile course
    ctx.fillStyle = highlightColor;
    ctx.globalAlpha = 0.28;
    ctx.fillRect(x - 10, ry, w + 20, rowH * 0.34);
    ctx.globalAlpha = 1.0;

    // Scalloped tile arches along bottom of course
    const shift = (r % 2) * (tileW * 0.5);
    ctx.strokeStyle = "rgba(44, 34, 30, 0.44)";
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    for (let tx = x - tileW + shift; tx <= x + w + tileW; tx += tileW) {
      ctx.moveTo(tx, ry + rowH * 0.15);
      ctx.lineTo(tx, ry + rowH * 0.72);
      ctx.arc(tx + tileW * 0.5, ry + rowH * 0.72, tileW * 0.5, Math.PI, 0, true);
    }
    ctx.stroke();
  }

  // Right-side cel shade for 3D roof pitch depth
  ctx.fillStyle = CEL_SHADOW;
  ctx.fillRect(x + w * 0.68, y, w * 0.35, h);
  ctx.restore();

  // Crisp roof outline
  traceRoof();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.stroke();

  // Raised terracotta ridge beam along top edge
  if (ridge) {
    ctx.fillStyle = shadeColor;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(x + slope - 4, y - 5, w - slope * 2 + 8, 9, 4);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

// 2. Staggered Brick Wall / Stove OR Radial Arched Biogas Brick Ring (`drawBrickSurface`)
export function drawBrickSurface(ctx, x, y, w, h, opts = {}) {
  const {
    baseColor = "#C96545",
    altColor = "#B65436",
    lightColor = "#D97A58",
    mortarColor = "rgba(44, 34, 30, 0.38)",
    brickW = 20,
    brickH = 10,
    radius = 4,
    arched = false,
    archRx = 94,
    archRy = 50,
  } = opts;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (arched) {
    // Individual radial terracotta bricks built around a domed arch (`x, y` = dome center)!
    const count = 16;
    const thick = 11.5;
    for (let i = 0; i < count; i++) {
      const a0 = Math.PI + (i / count) * Math.PI;
      const a1 = Math.PI + ((i + 1) / count) * Math.PI;
      const x0o = x + Math.cos(a0) * (archRx + thick * 0.5);
      const y0o = y + Math.sin(a0) * (archRy + thick * 0.5);
      const x1o = x + Math.cos(a1) * (archRx + thick * 0.5);
      const y1o = y + Math.sin(a1) * (archRy + thick * 0.5);
      const x1i = x + Math.cos(a1) * (archRx - thick * 0.5);
      const y1i = y + Math.sin(a1) * (archRy - thick * 0.5);
      const x0i = x + Math.cos(a0) * (archRx - thick * 0.5);
      const y0i = y + Math.sin(a0) * (archRy - thick * 0.5);

      ctx.fillStyle = i % 3 === 0 ? lightColor : i % 2 === 0 ? baseColor : altColor;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x0o, y0o);
      ctx.lineTo(x1o, y1o);
      ctx.lineTo(x1i, y1i);
      ctx.lineTo(x0i, y0i);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Side vertical masonry piers + flat brick floor beneath dome
    const sideBottom = y + archRy * 0.74;
    for (const side of [-1, 1]) {
      const sx = x + side * archRx - thick * 0.5;
      for (let by = y; by < sideBottom; by += 11) {
        const bh = Math.min(11, sideBottom - by);
        ctx.fillStyle = Math.floor(by / 11) % 2 === 0 ? baseColor : altColor;
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.1;
        ctx.fillRect(sx, by, thick, bh);
        ctx.strokeRect(sx, by, thick, bh);
      }
    }
    // Bottom brick floor course
    const floorBricks = 9;
    const fbW = (archRx * 2 + thick) / floorBricks;
    for (let i = 0; i < floorBricks; i++) {
      ctx.fillStyle = i % 2 === 0 ? altColor : baseColor;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.0;
      ctx.fillRect(x - archRx - thick * 0.5 + i * fbW, sideBottom - 4, fbW, 9);
      ctx.strokeRect(x - archRx - thick * 0.5 + i * fbW, sideBottom - 4, fbW, 9);
    }
    ctx.restore();
    return;
  }

  // Standard rectangular brick wall / stove surface
  const traceRect = () => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
  };
  traceRect();
  ctx.fillStyle = baseColor;
  ctx.fill();

  ctx.save();
  traceRect();
  ctx.clip();

  const rows = Math.ceil(h / brickH);
  for (let r = 0; r < rows; r++) {
    const ry = y + r * brickH;
    const shift = (r % 2) * (brickW * 0.5);
    for (let bx = x - brickW + shift, c = 0; bx < x + w + brickW; bx += brickW, c++) {
      const tone = (r * 3 + c) % 4;
      ctx.fillStyle = tone === 0 ? lightColor : tone === 2 ? altColor : baseColor;
      ctx.fillRect(bx + 0.8, ry + 0.8, brickW - 1.6, brickH - 1.6);
    }
    // Mortar lines
    ctx.strokeStyle = mortarColor;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, ry);
    ctx.lineTo(x + w, ry);
    for (let bx = x - brickW + shift; bx < x + w + brickW; bx += brickW) {
      ctx.moveTo(bx, ry);
      ctx.lineTo(bx, ry + brickH);
    }
    ctx.stroke();
  }

  // Subtle bottom & left cel shadow
  ctx.fillStyle = CEL_SHADOW;
  ctx.fillRect(x, y + h - 8, w, 8);
  ctx.restore();

  traceRect();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.stroke();
  ctx.restore();
}

// 3. Textured Wood Planks (`drawWoodPlanks` — walls, benches, gates, doors)
export function drawWoodPlanks(ctx, x, y, w, h, opts = {}) {
  const {
    color = "#C99252",
    altColor = "#BE8646",
    lightColor = "#D6A162",
    vertical = true,
    count = 6,
    radius = 3,
    grain = true,
  } = opts;

  ctx.save();
  const trace = () => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
  };
  trace();
  ctx.fillStyle = color;
  ctx.fill();

  ctx.save();
  trace();
  ctx.clip();

  const n = Math.max(2, count);
  ctx.strokeStyle = "rgba(44, 34, 30, 0.36)";
  ctx.lineWidth = 1.5;

  if (vertical) {
    const pw = w / n;
    for (let i = 0; i < n; i++) {
      const px = x + i * pw;
      ctx.fillStyle = i % 3 === 0 ? lightColor : i % 2 === 0 ? color : altColor;
      ctx.fillRect(px, y, pw + 0.5, h);
      if (i > 0) {
        ctx.beginPath();
        ctx.moveTo(px, y);
        ctx.lineTo(px, y + h);
        ctx.stroke();
      }
      if (grain) {
        ctx.save();
        ctx.strokeStyle = "rgba(110, 65, 25, 0.22)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(px + pw * 0.38, y + 6);
        ctx.quadraticCurveTo(px + pw * 0.55, y + h * 0.5, px + pw * 0.34, y + h - 6);
        ctx.stroke();
        ctx.restore();
      }
    }
  } else {
    const ph = h / n;
    for (let i = 0; i < n; i++) {
      const py = y + i * ph;
      ctx.fillStyle = i % 3 === 0 ? lightColor : i % 2 === 0 ? color : altColor;
      ctx.fillRect(x, py, w, ph + 0.5);
      if (i > 0) {
        ctx.beginPath();
        ctx.moveTo(x, py);
        ctx.lineTo(x + w, py);
        ctx.stroke();
      }
    }
  }

  ctx.fillStyle = CEL_SHADOW;
  ctx.fillRect(x, y + h - 6, w, 6);
  ctx.restore();

  trace();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = STROKE_W;
  ctx.stroke();
  ctx.restore();
}

// 4. Organic Scalloped Grass Edge + Seeded Grass Tufts (`drawOrganicGrassEdge`)
export function drawOrganicGrassEdge(ctx, startX, endX, groundY, theme, seed = 42, gaps = []) {
  const rng = mulberry32(seed);
  // Compute contiguous solid segments outside any water/ditch gaps
  const sortedGaps = [...gaps].sort((a, b) => a[0] - b[0]);
  const spans = [];
  let cursor = startX;
  for (const [g0, g1] of sortedGaps) {
    if (g0 > cursor) spans.push([cursor, Math.min(g0, endX)]);
    cursor = Math.max(cursor, g1);
  }
  if (cursor < endX) spans.push([cursor, endX]);

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (const [sx, ex] of spans) {
    const segW = ex - sx;
    if (segW < 8) continue;

    // 1. Lush undulating grass turf band (no rigid straight rectangle!)
    const traceTurf = () => {
      ctx.beginPath();
      ctx.moveTo(sx, groundY + 8);
      ctx.lineTo(sx, groundY - 9);
      const step = 36;
      for (let x = sx; x < ex; x += step) {
        const nx = Math.min(ex, x + step);
        const mid = (x + nx) * 0.5;
        const hBump = 2.0 + rng() * 3.8;
        ctx.quadraticCurveTo(mid, groundY - 9 - hBump, nx, groundY - 8.5);
      }
      ctx.lineTo(ex, groundY + 8);
      // Organic slightly wavy soil-grass underside
      for (let x = ex; x > sx; x -= 48) {
        const nx = Math.max(sx, x - 48);
        const mid = (x + nx) * 0.5;
        ctx.quadraticCurveTo(mid, groundY + 11 + rng() * 3.5, nx, groundY + 8);
      }
      ctx.closePath();
    };

    traceTurf();
    ctx.fillStyle = theme.grass || "#86D14D";
    ctx.fill();

    // Soft darker grass lower lip
    ctx.save();
    traceTurf();
    ctx.clip();
    ctx.fillStyle = theme.grassDark || "#5CA836";
    ctx.fillRect(sx - 4, groundY + 1, segW + 8, 16);
    ctx.restore();

    traceTurf();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // 2. Seeded foreground grass tufts sprouting organically along top ridge (no black outline!)
    const tuftRng = mulberry32(seed + Math.round(sx));
    for (let tx = sx + 18; tx < ex - 18; tx += 44 + tuftRng() * 52) {
      const h = 7 + tuftRng() * 7;
      ctx.fillStyle = tuftRng() > 0.4 ? (theme.grass || "#86D14D") : (theme.grassDark || "#5CA836");
      ctx.beginPath();
      ctx.moveTo(tx - 6, groundY - 7);
      ctx.quadraticCurveTo(tx - 9, groundY - 7 - h, tx - 3, groundY - 7 - h * 0.85);
      ctx.quadraticCurveTo(tx, groundY - 7 - h * 1.25, tx + 3, groundY - 7 - h * 0.85);
      ctx.quadraticCurveTo(tx + 9, groundY - 7 - h, tx + 6, groundY - 7);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

// 5. Tall Multi-Layered Tropical Banana Grove & Village Foliage Backdrop (`drawBackdropBananaAndFoliage`)
export function drawBackdropBananaAndFoliage(ctx, x, groundY, scale = 1, seed = 1, time = 0) {
  const rng = mulberry32(seed);
  const sw = Math.sin(time * 1.65 + seed * 1.3) * 0.045;

  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.lineCap = "round";

  // Layer A: Soft distant shrub mound behind banana trunks (no black outline -> clean 2.5D depth)
  ctx.fillStyle = "#4C9C57";
  ctx.beginPath();
  ctx.arc(-34, -46, 44, 0, Math.PI * 2);
  ctx.arc(32, -40, 38, 0, Math.PI * 2);
  ctx.arc(0, -68, 50, 0, Math.PI * 2);
  ctx.fill();

  // Layer B: Tall curved banana trunk pair reaching high behind fence (165-195px tall!)
  const trunkH = 148 + rng() * 26;
  ctx.fillStyle = "#5DA854";
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.quadraticCurveTo(-8, -trunkH * 0.5, -5, -trunkH);
  ctx.lineTo(8, -trunkH);
  ctx.quadraticCurveTo(10, -trunkH * 0.5, 11, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#4B8F45";
  ctx.fillRect(-9, -trunkH, 6, trunkH);

  // Lush sweeping broad banana fronds fanning high into the sky!
  const fronds = [
    { ang: -2.42, len: 108, col: "#44944D", w: 24 },
    { ang: -1.85, len: 118, col: "#5CB859", w: 26 },
    { ang: -1.18, len: 112, col: "#72CC66", w: 25 },
    { ang: -0.52, len: 115, col: "#5CB859", w: 26 },
    { ang: 0.08, len: 98, col: "#44944D", w: 22 },
  ];
  for (let i = 0; i < fronds.length; i++) {
    const f = fronds[i];
    ctx.save();
    ctx.translate(1, -trunkH + 6);
    ctx.rotate(f.ang + sw * (i % 2 === 0 ? 1 : -0.8));
    ctx.fillStyle = f.col;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(f.len * 0.3, -f.w, f.len * 0.78, -f.w * 0.7, f.len, 4);
    ctx.bezierCurveTo(f.len * 0.72, f.w * 0.75, f.len * 0.28, f.w * 0.65, 0, 5);
    ctx.closePath();
    ctx.fill();
    // Delicate pale sunlit midrib vein
    ctx.strokeStyle = "rgba(215, 245, 185, 0.45)";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(4, 2);
    ctx.quadraticCurveTo(f.len * 0.5, -3, f.len * 0.92, 4);
    ctx.stroke();
    ctx.restore();
  }

  // Layer C: Sunlit foreground shrub canopy highlights
  ctx.fillStyle = "#76CF6B";
  ctx.beginPath();
  ctx.arc(-20, -48, 28, Math.PI * 0.95, Math.PI * 2.05);
  ctx.arc(22, -42, 24, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.restore();
}

// 6. Soft Billowing Bezier Organic Odor Waves (`drawOrganicOdorWaves` — NO stiff green onion sticks!)
export function drawOrganicOdorWaves(ctx, x, y, time, opts = {}) {
  const {
    color = "#7AB538",
    count = 3,
    height = 68,
    spread = 46,
    alpha = 0.78,
  } = opts;

  if (alpha <= 0.02) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = "round";

  // Soft misty stink cloud halo
  const grad = ctx.createRadialGradient(0, -height * 0.52, 6, 0, -height * 0.52, spread * 1.45);
  grad.addColorStop(0, `rgba(136, 178, 52, ${(0.34 * alpha).toFixed(3)})`);
  grad.addColorStop(1, "rgba(136, 178, 52, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, -height * 0.52, spread * 1.45, 0, Math.PI * 2);
  ctx.fill();

  // Flowing semi-transparent multi-curve odor ribbons tapering upward
  for (let i = 0; i < count; i++) {
    const ox = (i - (count - 1) * 0.5) * (spread / Math.max(1, count - 1));
    const phase = time * 4.4 + i * 1.75;
    const sw1 = Math.sin(phase) * 13;
    const sw2 = Math.cos(phase * 0.85) * 15;
    const h = height * (0.82 + (i % 2) * 0.22);

    ctx.save();
    ctx.globalAlpha = clamp(alpha * 0.52, 0, 1);
    ctx.strokeStyle = color;
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(ox, 0);
    ctx.bezierCurveTo(ox + sw1, -h * 0.34, ox - sw2, -h * 0.68, ox + sw1 * 0.55, -h);
    ctx.stroke();

    ctx.globalAlpha = clamp(alpha * 0.85, 0, 1);
    ctx.strokeStyle = "#C5E874";
    ctx.lineWidth = 3.0;
    ctx.stroke();

    // Tiny dissolving odor wisp puff at top of wave
    const puffP = (time * 0.85 + i * 0.33) % 1;
    ctx.globalAlpha = (1 - puffP) * alpha * 0.55;
    ctx.fillStyle = "#B8DE64";
    ctx.beginPath();
    ctx.arc(ox + sw1 * 0.55, -h - puffP * 16, 4.5 + puffP * 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// 7. Biological Microbe Helper (`drawMicrobe`: spiky green anaerobic bacteria OR purple capsid virus — ZERO emojis!)
export function drawMicrobe(ctx, x, y, radius, time, opts = {}) {
  const { type = "bacteria", color = null, phase = 0 } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (type === "virus") {
    const rot = time * 1.35 + phase;
    const mainCol = color || "#8C3FD9";
    const spikes = 9;
    ctx.rotate(rot);

    // Radiating club-tipped biological spike proteins
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.0;
    for (let s = 0; s < spikes; s++) {
      const a = (s / spikes) * Math.PI * 2;
      const sx = Math.cos(a) * (radius + 6.5);
      const sy = Math.sin(a) * (radius + 6.5);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (radius - 1), Math.sin(a) * (radius - 1));
      ctx.lineTo(sx, sy);
      ctx.stroke();
      ctx.fillStyle = "#C484FF";
      ctx.beginPath();
      ctx.arc(sx, sy, 3.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Capsid body + cel shadow
    ctx.fillStyle = mainCol;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "rgba(38, 12, 72, 0.32)";
    ctx.beginPath();
    ctx.arc(radius * 0.35, radius * 0.35, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.stroke();

    // Inner viral RNA ring / core
    ctx.strokeStyle = "#E9CCFF";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.48, 0.2, Math.PI * 1.65);
    ctx.stroke();
    ctx.fillStyle = "#FFE066";
    ctx.beginPath();
    ctx.arc(-radius * 0.12, -radius * 0.1, radius * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // `type === "bacteria"`: Biological anaerobic microbe with organic membrane, cilia spikes & cell nucleus!
  const mainCol = color || "#52C258";
  const wobble = Math.sin(time * 5.2 + phase) * 0.12;
  ctx.rotate(wobble + phase * 0.35);

  const rx = radius * 1.28;
  const ry = radius * 0.88;
  const cilia = 10;

  // Fine biological cilia/pili radiating around membrane
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < cilia; i++) {
    const a = (i / cilia) * Math.PI * 2;
    const wave = Math.sin(time * 8 + phase + i) * 1.4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (rx - 1), Math.sin(a) * (ry - 1));
    ctx.lineTo(Math.cos(a) * (rx + 4.2) + wave * 0.4, Math.sin(a) * (ry + 4.2));
    ctx.stroke();
  }

  // Organic capsule/oval cell body
  ctx.fillStyle = mainCol;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = "rgba(25, 80, 32, 0.24)";
  ctx.fillRect(-rx, ry * 0.18, rx * 2, ry);
  ctx.restore();
  ctx.stroke();

  // Translucent inner cytoplasm + distinct biological nucleus & organelles (ZERO smiley eyes!)
  ctx.fillStyle = "rgba(218, 255, 175, 0.55)";
  ctx.beginPath();
  ctx.ellipse(-rx * 0.12, -ry * 0.12, rx * 0.62, ry * 0.52, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#2A7A38";
  ctx.beginPath();
  ctx.ellipse(rx * 0.14, 0, radius * 0.36, radius * 0.28, 0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#D8FF9C";
  ctx.beginPath();
  ctx.arc(-rx * 0.35, -ry * 0.15, Math.max(1.5, radius * 0.15), 0, Math.PI * 2);
  ctx.arc(-rx * 0.12, ry * 0.28, Math.max(1.2, radius * 0.12), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

const ROCK_PALETTES = [
  { base: "#7E8B90", hi: "#A7B4B9", crack: "#515E63" }, // Cool stream slate-gray
  { base: "#8F8579", hi: "#B5ABA0", crack: "#5F574E" }, // Warm earthen sandstone-gray
  { base: "#6B7C7E", hi: "#92A5A7", crack: "#455456" }, // Mossy river-basalt gray-green
];

/**
 * 9. Organic Faceted Natural Rock (`drawDetailedRock`) — NEVER plain ellipses!
 * Generates a deterministic irregular 7-10 vertex polygon with 3-tone rock shading,
 * sunlit top facet, cel shadow, fine surface cracks/speckles, optional moss & wet foam!
 */
export function drawDetailedRock(ctx, x, y, rx, ry, seed = 1, opts = {}) {
  const { style = "river", wet = false, rotation = 0 } = opts;
  const rng = mulberry32(Math.floor(seed * 997 + 13));
  const pal = ROCK_PALETTES[Math.floor(rng() * ROCK_PALETTES.length)];
  const n = 7 + Math.floor(rng() * 4); // 7..10 irregular vertices
  const sharp = style === "cliff" ? 0.28 : 0.19;

  // Build organic irregular rock vertices (slightly broader & flatter underside for weight)
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (rng() - 0.5) * (Math.PI / n) * 0.55;
    const radialJitter = 1 - sharp * 0.5 + rng() * sharp;
    let vx = Math.cos(a) * rx * radialJitter;
    let vy = Math.sin(a) * ry * radialJitter;
    if (vy > ry * 0.45) vy = ry * (0.58 + rng() * 0.28); // grounded stable bottom face
    pts.push([vx, vy]);
  }

  const traceRock = () => {
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const p0 = pts[i];
      const p1 = pts[(i + 1) % pts.length];
      const mx = (p0[0] + p1[0]) * 0.5;
      const my = (p0[1] + p1[1]) * 0.5;
      if (i === 0) {
        const prev = pts[pts.length - 1];
        ctx.moveTo((prev[0] + p0[0]) * 0.5, (prev[1] + p0[1]) * 0.5);
      }
      if (style === "cliff" && i % 2 === 0) {
        // Crisp beveled cliff ridge corner
        ctx.lineTo(p0[0], p0[1]);
        ctx.lineTo(mx, my);
      } else {
        ctx.quadraticCurveTo(p0[0], p0[1], mx, my);
      }
    }
    ctx.closePath();
  };

  ctx.save();
  ctx.translate(x, y);
  if (rotation) ctx.rotate(rotation);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // 1. Base natural rock tone
  traceRock();
  ctx.fillStyle = pal.base;
  ctx.fill();

  // 2. Clipped interior 3-tone facets, cracks, mineral speckles & moss!
  ctx.save();
  traceRock();
  ctx.clip();

  // Sunlit beveled top facet highlight
  ctx.fillStyle = pal.hi;
  ctx.beginPath();
  ctx.moveTo(-rx * 0.85, -ry * 0.15);
  ctx.lineTo(-rx * 0.25, -ry * 1.05);
  ctx.lineTo(rx * 0.65, -ry * 0.92);
  ctx.lineTo(rx * 0.48, -ry * 0.18);
  ctx.lineTo(-rx * 0.18, -ry * 0.04);
  ctx.closePath();
  ctx.fill();

  // Angular cel-shading shadow across lower-right underside
  ctx.fillStyle = CEL_SHADOW;
  ctx.beginPath();
  ctx.moveTo(-rx * 1.1, ry * 0.24);
  ctx.lineTo(-rx * 0.15, ry * 0.12);
  ctx.lineTo(rx * 0.42, -ry * 0.12);
  ctx.lineTo(rx * 1.15, ry * 0.08);
  ctx.lineTo(rx * 1.15, ry * 1.25);
  ctx.lineTo(-rx * 1.15, ry * 1.25);
  ctx.closePath();
  ctx.fill();

  // 1-2 fine rock cracks/veins in darker rock tone (NO harsh black ink!)
  ctx.strokeStyle = pal.crack;
  ctx.lineWidth = Math.max(1.2, Math.min(2.0, rx * 0.065));
  const crackCount = rx >= 14 ? 2 : 1;
  for (let c = 0; c < crackCount; c++) {
    const cx0 = (rng() - 0.5) * rx * 0.85;
    const cy0 = (rng() - 0.5) * ry * 0.65;
    ctx.beginPath();
    ctx.moveTo(cx0, cy0);
    ctx.lineTo(cx0 + (rng() - 0.5) * rx * 0.55, cy0 + (rng() - 0.3) * ry * 0.5);
    ctx.lineTo(cx0 + (rng() - 0.5) * rx * 0.8, cy0 + ry * (0.25 + rng() * 0.35));
    ctx.stroke();
  }

  // Subtle mineral speckles
  ctx.fillStyle = pal.crack;
  ctx.globalAlpha = 0.45;
  for (let d = 0; d < 4; d++) {
    ctx.beginPath();
    ctx.arc((rng() - 0.5) * rx * 1.1, (rng() - 0.5) * ry * 0.9, 1.1 + rng() * 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Natural mossy patches hugging top crest (always on "mossy", occasional on "river")
  if (style === "mossy" || (style === "river" && rng() > 0.5)) {
    const mossShift = (rng() - 0.5) * rx * 0.35;
    ctx.fillStyle = "#5F9E42";
    ctx.beginPath();
    ctx.moveTo(mossShift - rx * 0.58, -ry * 0.32);
    ctx.quadraticCurveTo(mossShift - rx * 0.2, -ry * 1.05, mossShift + rx * 0.25, -ry * 0.98);
    ctx.quadraticCurveTo(mossShift + rx * 0.58, -ry * 0.72, mossShift + rx * 0.45, -ry * 0.34);
    ctx.quadraticCurveTo(mossShift + rx * 0.08, -ry * 0.16, mossShift - rx * 0.58, -ry * 0.32);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#81C752";
    ctx.beginPath();
    ctx.ellipse(mossShift - rx * 0.08, -ry * 0.62, rx * 0.30, ry * 0.16, -0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Wet water sheen along top edge when wet
  if (wet) {
    ctx.strokeStyle = "rgba(232, 249, 255, 0.55)";
    ctx.lineWidth = Math.max(1.8, ry * 0.13);
    ctx.beginPath();
    ctx.moveTo(-rx * 0.42, -ry * 0.52);
    ctx.quadraticCurveTo(-rx * 0.04, -ry * 0.70, rx * 0.32, -ry * 0.46);
    ctx.stroke();
  }
  ctx.restore();

  // 3. Crisp character-consistent outline
  traceRock();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = Math.max(1.8, Math.min(STROKE_W, rx * 0.11));
  ctx.stroke();

  // 4. Delicate white splash foam hugging base where wet rock meets flowing water
  if (wet) {
    ctx.strokeStyle = "rgba(242, 252, 255, 0.86)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.92, ry * 0.58);
    ctx.quadraticCurveTo(-rx * 0.35, ry * 0.86, 0, ry * 0.72);
    ctx.quadraticCurveTo(rx * 0.38, ry * 0.88, rx * 0.94, ry * 0.56);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * 10. Multi-Tier Natural Rock Cluster (`drawRockCluster`)
 * Automatically stacks large angular base boulders -> medium interlocking rocks -> small gap pebbles
 * anchored around center `(x, y)` (where `y` is the bottom base line of the cluster).
 */
export function drawRockCluster(ctx, x, y, width, height, count = 7, seed = 1, opts = {}) {
  const { style = "mossy", wet = false, visibleCount = count } = opts;
  if (visibleCount <= 0 || count <= 0) return;

  const rng = mulberry32(Math.floor(seed * 313 + 7));
  const rocks = [];

  // Tier 1: Large angular base boulders (approx 45% of count, min 2)
  const baseN = Math.max(2, Math.min(count, Math.round(count * 0.45)));
  for (let i = 0; i < baseN; i++) {
    const t = baseN === 1 ? 0.5 : i / (baseN - 1);
    const rx = (width / Math.max(2.2, baseN * 1.45)) * (0.88 + rng() * 0.30);
    const ry = height * (0.24 + rng() * 0.11);
    const px = x - width * 0.38 + t * width * 0.76 + (rng() - 0.5) * 10;
    const py = y - ry * 0.68 - rng() * 3;
    rocks.push({ px, py, rx, ry, rot: (rng() - 0.5) * 0.22, s: seed * 100 + i + 1 });
  }

  // Tier 2: Medium interlocking middle rocks (approx 35% of count)
  const midN = Math.max(0, Math.min(count - baseN, Math.round(count * 0.35)));
  for (let i = 0; i < midN; i++) {
    const t = midN === 1 ? 0.5 : i / (midN - 1);
    const rx = (width / Math.max(2.8, midN * 1.9)) * (0.82 + rng() * 0.30);
    const ry = height * (0.20 + rng() * 0.09);
    const px = x - width * 0.26 + t * width * 0.52 + (rng() - 0.5) * 10;
    const py = y - height * (0.44 + rng() * 0.14);
    rocks.push({ px, py, rx, ry, rot: (rng() - 0.5) * 0.30, s: seed * 100 + 30 + i });
  }

  // Tier 3: Crown boulders & small gap-filling river pebbles (remaining count)
  const topN = Math.max(0, count - baseN - midN);
  for (let i = 0; i < topN; i++) {
    const isPebble = i % 2 === 1;
    const rx = isPebble ? Math.max(8, width * 0.11 + rng() * 5) : Math.max(12, width * 0.17 + rng() * 6);
    const ry = isPebble ? Math.max(6, height * 0.11 + rng() * 4) : Math.max(9, height * 0.17 + rng() * 5);
    const px = x + (rng() - 0.5) * width * (isPebble ? 0.65 : 0.34);
    const py = isPebble ? y - ry * 0.7 - rng() * height * 0.32 : y - height * (0.74 + rng() * 0.14);
    rocks.push({ px, py, rx, ry, rot: (rng() - 0.5) * 0.4, s: seed * 100 + 60 + i });
  }

  const drawN = Math.min(visibleCount, rocks.length);
  for (let i = 0; i < drawN; i++) {
    const r = rocks[i];
    drawDetailedRock(ctx, r.px, r.py, r.rx, r.ry, r.s, {
      style,
      wet,
      rotation: r.rot,
    });
  }
}
