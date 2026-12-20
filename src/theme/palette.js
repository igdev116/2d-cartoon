export const CANVAS_W = 720;
export const CANVAS_H = 1280;
export const WORLD_W = 2600;
export const GROUND_Y = 860;
export const POND_BED_Y = 1040;
export const RIVER_BED_Y = 1060;

export const SAFE_ZONE = {
  topTitleY: 178,
  bottomHookY: 1070,
  bottomSubtitleY: 1070,
  leftPad: 44,
  rightPad: 620,
};

// Modern Sunlit Editorial line & shading tokens
export const OUTLINE = "#2C221E";
export const STROKE_W = 2.7;
export const CREAM_WHITE = "#FAF5EA";
export const CONTACT_SHADOW = "rgba(44, 34, 30, 0.20)";
export const CEL_SHADOW = "rgba(44, 34, 30, 0.13)";

export const PALETTE_DAY = {
  // 3-stop sunlit sky (bright cerulean -> clear aqua -> warm cream horizon)
  skyTop: "#64C5F0",
  skyMid: "#AEE5FA",
  skyHorizon: "#F7F5E8",
  skyBottom: "#F7F5E8",
  celestial: "#FFE066",
  cloud: "#FFFCF5",

  // 2-layer vibrant atmospheric hills (no black outline)
  hillBack: "#9AD9B5",
  hillFront: "#65C184",

  // 2-tone lively vegetation & warm sunlit accents
  foliageBack: "#45965C",
  foliageFront: "#6FD165",
  accentGold: "#FFBD38",
  accentCoral: "#FF7547",
  grass: "#86D14D",
  grassDark: "#5CA836",

  // 3-layer warm terracotta cutaway soil (bright & inviting, dark enough at bottom for crisp white subs)
  soilTop: "#8C5636",
  soilMid: "#B57245",
  soilDeep: "#7D4A2B",
  soilBlotchDark: "#995D36",
  soilBlotchLight: "#C9895B",
  soilWall: "#6E442A",
  pebbleLight: "#D6A882",
  pebbleDark: "#8F5A38",

  // Sparkling turquoise-cerulean water
  waterPond: "#3EC4DF",
  waterPondDeep: "#1E8EB0",
  waterRiver: "#3EC4DF",
  waterRiverDeep: "#1E8EB0",
  waterMurky: "#9C7E56",
  waterSheen: "#DCF9FF",

  // Structures & Mangrove Pack (harmonized bright sunlit editorial)
  concreteLight: "#D9D4C9",
  concreteDark: "#857E75",
  wood: "#D49B4E",
  woodDark: "#96672E",
  mangroveLeafLight: "#7DD662",
  mangroveLeafMid: "#5BC05A",
  mangroveLeafDark: "#3F944A",
  mangrovePropagule: "#9CD452",
  mangroveBark: "#9E5E3A",
  hutRoof: "#DFB256",
  hutRoofDark: "#B28636",
  creamWhite: "#FAF5EA",
};

export const PALETTE_NIGHT = {
  // Crisp luminous indigo night (modern & lively, not muddy grey)
  skyTop: "#3A547A",
  skyMid: "#5B789E",
  skyHorizon: "#7E97B5",
  skyBottom: "#7E97B5",
  celestial: "#FFF3B0",
  cloud: "#A4B6CC",

  hillBack: "#597E78",
  hillFront: "#3E6B5C",

  foliageBack: "#2E5F47",
  foliageFront: "#468256",
  accentGold: "#D9A33E",
  accentCoral: "#D66640",
  grass: "#588A46",
  grassDark: "#3C6630",

  soilTop: "#633D26",
  soilMid: "#7E4E30",
  soilDeep: "#52301C",
  soilBlotchDark: "#6A4025",
  soilBlotchLight: "#96613E",
  soilWall: "#4E301D",
  pebbleLight: "#997358",
  pebbleDark: "#694128",

  waterPond: "#2E8EAD",
  waterPondDeep: "#1A5F7A",
  waterRiver: "#2E8EAD",
  waterRiverDeep: "#1A5F7A",
  waterMurky: "#6E583D",
  waterSheen: "#9CD5E3",

  concreteLight: "#A8A39B",
  concreteDark: "#645F59",
  wood: "#A6773C",
  woodDark: "#734F24",
  mangroveLeafLight: "#58914B",
  mangroveLeafMid: "#437D47",
  mangroveLeafDark: "#2E6036",
  mangrovePropagule: "#749E44",
  mangroveBark: "#78462C",
  hutRoof: "#AD8B43",
  hutRoofDark: "#87692E",
  creamWhite: "#D6D1C7",
};

export function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function lerpColor(hexA, hexB, t) {
  const k = Math.max(0, Math.min(1, t));
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const r = Math.round(r1 + (r2 - r1) * k);
  const g = Math.round(g1 + (g2 - g1) * k);
  const b = Math.round(b1 + (b2 - b1) * k);
  return `rgb(${r},${g},${b})`;
}

export function getTheme(nightMix) {
  const out = {};
  for (const key of Object.keys(PALETTE_DAY)) {
    out[key] = lerpColor(PALETTE_DAY[key], PALETTE_NIGHT[key], nightMix);
  }
  out.nightMix = nightMix;
  return out;
}

/**
 * Draw a soft warm-charcoal ground contact shadow ellipse beneath characters or grounded props.
 */
export function drawContactShadow(ctx, x, y, rx, ry = rx * 0.28, alpha = 0.20) {
  ctx.save();
  ctx.fillStyle = `rgba(44, 34, 30, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Apply subtle screen-space mood color grading or HUD backdrop dimming.
 * mood: "warm" | "danger" | "polluted" | "cool" | "hud_dim"
 */
export function applyMoodTint(ctx, mood, intensity = 1) {
  const k = Math.max(0, Math.min(1, intensity));
  if (k <= 0.005 || !mood) return;
  ctx.save();
  if (mood === "warm") {
    ctx.fillStyle = `rgba(255, 175, 72, ${(0.15 * k).toFixed(3)})`;
  } else if (mood === "danger" || mood === "polluted") {
    ctx.fillStyle = `rgba(68, 58, 48, ${(0.22 * k).toFixed(3)})`;
  } else if (mood === "cool") {
    ctx.fillStyle = `rgba(40, 74, 108, ${(0.18 * k).toFixed(3)})`;
  } else if (mood === "hud_dim") {
    ctx.fillStyle = `rgba(20, 28, 34, ${(0.28 * k).toFixed(3)})`;
  } else {
    ctx.restore();
    return;
  }
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.restore();
}
