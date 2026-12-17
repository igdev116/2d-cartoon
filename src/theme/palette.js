export const CANVAS_W = 720;
export const CANVAS_H = 1280;
export const WORLD_W = 2600;
export const GROUND_Y = 740;
export const POND_BED_Y = 930;
export const RIVER_BED_Y = 950;

export const SAFE_ZONE = {
  topTitleY: 178,
  bottomSubtitleY: 965,
  leftPad: 44,
  rightPad: 620,
};

export const OUTLINE = "#231F20";
export const STROKE_W = 2.8;

export const PALETTE_DAY = {
  skyTop: "#A7DAF4",
  skyBottom: "#CBE9F8",
  celestial: "#FCE078",
  cloud: "#FFFFFF",
  hillBack: "#96C7A3",
  hillFront: "#68A87A",
  grass: "#92C852",
  grassDark: "#6FA63B",
  soilTop: "#9E5E33",
  soilMid: "#AD6B3B",
  soilBlotchDark: "#94572C",
  soilBlotchLight: "#BD7B4A",
  soilWall: "#6E4A32",
  pebbleLight: "#C9BFB6",
  pebbleDark: "#8E8076",
  waterPond: "#58B4DF",
  waterPondDeep: "#3C9AC7",
  waterRiver: "#58B4DF",
  waterRiverDeep: "#3C9AC7",
  concreteLight: "#C7C5BE",
  concreteDark: "#6E6C68",
  wood: "#C9964D",
  woodDark: "#8F6534",
  mangroveLeafLight: "#87CB64",
  mangroveLeafMid: "#57A652",
  mangroveLeafDark: "#3F8745",
  mangrovePropagule: "#99C952",
  mangroveBark: "#9A5B37",
  hutRoof: "#CCA856",
  hutRoofDark: "#A68438",
};

export const PALETTE_NIGHT = {
  skyTop: "#4B647D",
  skyBottom: "#6E8194",
  celestial: "#FCEFB5",
  cloud: "#8E9BA8",
  hillBack: "#5B7864",
  hillFront: "#42614E",
  grass: "#587D3A",
  grassDark: "#41612A",
  soilTop: "#7A4928",
  soilMid: "#8D5630",
  soilBlotchDark: "#784624",
  soilBlotchLight: "#9E633B",
  soilWall: "#543826",
  pebbleLight: "#A1978F",
  pebbleDark: "#70645C",
  waterPond: "#3E92B8",
  waterPondDeep: "#2B6D8C",
  waterRiver: "#3E92B8",
  waterRiverDeep: "#2B6D8C",
  concreteLight: "#9E9D97",
  concreteDark: "#545350",
  wood: "#9E753C",
  woodDark: "#6E4E28",
  mangroveLeafLight: "#618F4C",
  mangroveLeafMid: "#3E733C",
  mangroveLeafDark: "#2C5930",
  mangrovePropagule: "#71943D",
  mangroveBark: "#704228",
  hutRoof: "#9B7E3E",
  hutRoofDark: "#7D622E",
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
