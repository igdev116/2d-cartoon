import { evaluateTrack } from "../../../src/engine/camera_core.js";

/**
 * Unified 1-track continuous outdoor camera choreography for Episode 3
 * ("Ruộng lúa rươi miền Bắc: muốn hốt bạc, cả năm chỉ cấy một vụ").
 * Zero hard-cuts, zero static holds > 3.0s, Wide <-> Mid <-> Close-up rhythm,
 * bottom subtitle strip (y: 910..1060) always framed over clean warm cutaway earth,
 * and seamless loop returning to exact opening framing (500, 625, 1.20).
 */
export const CAMERA_TRACKS = [
  {
    name: "ruoi_paddy_continuous",
    outdoor: true,
    start: 0.0,
    end: 69.0,
    keys: [
      // Seg 00: hook_plow (0.00 -> 3.86) — Ông marches with plow, Bà blocks at bund!
      [0.0, 500, 625, 1.2],
      [2.1, 535, 620, 1.24],
      [3.15, 555, 615, 1.32],
      [3.86, 565, 615, 1.28],
      // Seg 01: hook_ruoi (3.96 -> 7.70) — Pull back to Northern riverside paddy
      [4.95, 860, 610, 0.92],
      [6.95, 1080, 615, 0.88],
      [7.72, 1140, 620, 0.86],
      // Seg 02: setup_cutaway (7.75 -> 11.35) — Green rice above, golden treasure underground!
      [9.45, 1210, 645, 0.94],
      [11.2, 1240, 700, 1.18],
      // Seg 03: setup_burrows (11.35 -> 14.97) — Close-up on cozy underground rươi & cáy burrows
      [12.45, 1255, 725, 1.38],
      [14.85, 1275, 730, 1.44],
      // Seg 04: mech_shade (14.97 -> 18.35) — Summer sun blocked by lush green rice canopy
      [15.65, 1250, 645, 1.12],
      [18.2, 1235, 655, 1.16],
      // Seg 05: mech_aerate (18.35 -> 22.44) — Push slightly into roots + burrowing rươi/cáy
      [19.55, 1270, 695, 1.28],
      [22.3, 1295, 685, 1.32],
      // Seg 06: mech_rice (22.44 -> 26.18) — Golden ripe rice + Magnifying HUD bowl of clean rice
      [23.25, 1340, 625, 1.1],
      [26.05, 1390, 620, 1.14],
      // Seg 07: mech_stubble (26.18 -> 30.02) — Harvested stubble, glide right to sluice dyke!
      [27.45, 1620, 630, 0.96],
      [29.85, 1875, 640, 1.06],
      // Seg 08: mech_calendar (30.02 -> 33.75) — Autumn heo may wind + Lunar Calendar HUD (zero edge-clipped chars!)
      [30.95, 1280, 610, 0.96],
      [33.6, 1260, 610, 0.98],
      // Seg 09: mech_emerge (33.84 -> 37.52) — Tide ebbs & red/green rươi surge up across center paddy!
      [34.95, 1285, 665, 1.24],
      [37.45, 1345, 658, 1.26],
      // Seg 10: mech_harvest (37.69 -> 42.16) — Open sluice, săm net & grounded baskets + 400-500K cash!
      [38.55, 1895, 638, 1.04],
      [40.65, 1935, 632, 1.08],
      [42.15, 1915, 632, 1.08],
      // Seg 11: twist_strict (42.44 -> 46.31) — Bà warns Ông on dyke with Inspector Rươi HUD
      [43.35, 1825, 622, 1.12],
      [46.1, 1810, 622, 1.15],
      // Seg 12: twist_chemical (46.29 -> 49.65) — Cloud thought-bubble with both Ông & Bà comfortably framed!
      [47.15, 1795, 625, 1.12],
      [49.45, 1785, 625, 1.14],
      // Seg 13: twist_sun (49.66 -> 53.59) — Pan left to watch-hut: Ông oversleeps till blazing sun!
      [50.45, 480, 625, 1.18],
      [52.15, 515, 620, 1.22],
      [53.45, 860, 635, 1.14],
      // Seg 14: twist_dive (53.54 -> 57.41) — Blazing sun: rươi dive into mud, Ông splats scoop!
      [54.25, 1045, 665, 1.26],
      [55.65, 1085, 655, 1.28],
      [57.3, 1065, 655, 1.3],
      // Seg 15: twist_reaction (57.64 -> 60.83) — Bà chuckles gently beside sheepish Ông
      [58.45, 970, 635, 1.16],
      [60.65, 935, 635, 1.12],
      // Seg 16: outro_cycle (60.84 -> 65.07) — Grand wide rice-rươi view below 4-node cycle diagram!
      [61.65, 1240, 505, 0.78],
      [64.85, 1170, 510, 0.8],
      // Seg 17: outro_loop (65.34 -> 68.36) — Seamless glide left back to exact opening shot!
      [66.55, 760, 610, 0.98],
      [68.05, 500, 625, 1.2],
      [69.0, 500, 625, 1.2],
    ],
  },
];

export function evaluateCameraTrack(time) {
  return evaluateTrack(CAMERA_TRACKS, time);
}
