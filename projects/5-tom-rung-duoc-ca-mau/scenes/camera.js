import { evaluateTrack } from "../../../src/engine/camera_core.js";

/**
 * Dynamic multi-scale outdoor camera choreography for Episode 5
 * (Upgraded per feedback.md: ZERO static holds > 3.0s, active Hook pan,
 * constant Wide 0.80x <-> Action Mid 1.25x <-> Micro Close-up 1.78x rhythm,
 * and bright daylight finale!).
 */
export const CAMERA_TRACKS = [
  {
    name: "camau_mangrove_dynamic",
    outdoor: true,
    start: 0.0,
    end: 77.0,
    keys: [
      // Seg 00: hook_paradox (0.00 -> 3.06) — Dynamic Hook Pan: jumping shrimp by sea -> fast pan to Ông & Bà by cottage!
      [0.0, 460, 635, 1.18],
      [1.15, 535, 635, 1.22],
      [2.35, 1965, 625, 1.22],
      [3.05, 1940, 625, 1.2],
      // Seg 01: past_chop (3.09 -> 7.34) — Close-mid axe chopping coastal mangroves -> pull out digging & culvert flood!
      [3.95, 745, 610, 1.28],
      [4.95, 770, 615, 1.22],
      [5.85, 960, 630, 0.94],
      [7.2, 1140, 635, 0.9],
      // Seg 02: past_hot (7.38 -> 13.07) — Close-up joyful TRÚNG! with cash -> pull to center pond thermometer & 3-bar chart!
      [7.7, 1965, 615, 1.52],
      [8.35, 1960, 615, 1.56],
      [9.15, 1345, 635, 1.06],
      [10.85, 1345, 640, 1.02],
      [12.95, 1345, 645, 1.06],
      // Seg 03: past_erosion (13.25 -> 17.14) — Close-mid left shore: waves slice off NĂM 1 -> NĂM 2 -> NĂM 3 chunks!
      [13.9, 610, 630, 1.32],
      [15.6, 635, 632, 1.36],
      [17.05, 650, 632, 1.32],
      // Seg 04: restore_plant (17.18 -> 19.71) — Action close-up on Ông with shovel tossing mud -> planting propagules!
      [17.75, 1345, 655, 1.48],
      [18.8, 1350, 640, 1.42],
      [19.65, 1340, 635, 1.34],
      // Seg 05: mech_roots (19.71 -> 24.36) — Glide left: organic spider roots lock shore & trap golden silt!
      [20.6, 735, 630, 1.32],
      [22.7, 755, 625, 1.26],
      [24.3, 775, 625, 1.2],
      // Seg 06: mech_shade (24.58 -> 27.66) — Center pond shade shaft filled with sheltering prawns + cool thermometer!
      [25.35, 1350, 650, 1.22],
      [27.55, 1350, 655, 1.26],
      // Seg 07: mech_12tons (27.66 -> 31.08) — Pull slightly for big animated 0 -> 12 TẤN counter + golden leaf shower!
      [28.5, 1350, 620, 1.04],
      [30.95, 1350, 625, 1.08],
      // Seg 08: mech_bakhia (31.13 -> 34.84) — MICRO CLOSE-UP (1.78x) on spider roots: ba khía shredding yellow leaves!
      [32.1, 1350, 685, 1.74],
      [34.7, 1350, 690, 1.8],
      // Seg 09: mech_foodchain (34.90 -> 39.38) — Medium behind live 3-phase animated Magnifying Glass!
      [35.7, 1350, 660, 1.2],
      [39.2, 1310, 655, 1.14],
      // Seg 10: mech_high_tide (39.45 -> 43.49) — Action Mid on culvert: MỞ CỐNG high tide brings baby shrimp!
      [40.3, 735, 630, 1.24],
      [43.35, 745, 632, 1.26],
      // Seg 11: mech_low_tide (43.61 -> 47.96) — Sea mouth Lờ trap -> Close-up Ông hoisting bulging Lờ overhead!
      [44.65, 575, 635, 1.24],
      [46.25, 605, 620, 1.48],
      [47.85, 615, 618, 1.52],
      // Seg 12: mech_cockles (48.00 -> 51.04) — Wide pond + Right Bank: Bà drops crabs & RẢI SÒ HUYẾT!
      [48.9, 1620, 635, 0.85],
      [50.95, 1660, 635, 0.87],
      // Seg 13: balance_hypoxia (51.11 -> 55.34) — Mid on island & surface: circular Ô XY dial red + vertical gasping prawns!
      [52.1, 1350, 635, 1.14],
      [55.2, 1350, 640, 1.18],
      // Seg 14: balance_ratio (55.41 -> 58.68) — Wide shot with sliding on-scene RỪNG (>50%) | MƯƠNG split divider!
      [56.2, 1365, 615, 0.84],
      [58.55, 1410, 615, 0.86],
      // Seg 15: value_export (58.75 -> 63.22) — Right bank sky-clean X CÁM / X THUỐC + spinning SINH THÁI stamp + cargo plane!
      [59.5, 1995, 615, 1.08],
      [61.3, 2005, 610, 1.12],
      [63.1, 1985, 605, 1.08],
      // Seg 16: value_storm (63.27 -> 66.30) — Wide coastal mangrove shield breaking towering storm waves!
      [64.1, 770, 615, 0.96],
      [66.2, 800, 615, 0.98],
      // Seg 17: ending_night (66.35 -> 69.68) — Starry indigo night: Ông SITTING on monkey bridge + radial lách cách!
      [67.2, 1565, 630, 1.14],
      [69.55, 1555, 630, 1.16],
      // Seg 18: ending_proverb (69.74 -> 76.30) — BRIGHT DAYLIGHT RESTORED! 3 dynamic beats -> Visitor asks BÍ QUYẾT? -> Ông points to forest!
      [70.15, 1350, 645, 1.38],
      [71.05, 760, 630, 1.32],
      [71.95, 1965, 625, 1.24],
      [73.05, 2010, 622, 1.28],
      [74.65, 1705, 612, 0.8],
      [77.0, 1675, 612, 0.78],
    ],
  },
];

export function evaluateCameraTrack(time) {
  return evaluateTrack(CAMERA_TRACKS, time);
}
