import { evaluateTrack } from "../../../src/engine/camera_core.js";

/**
 * Episode 9: Lặt Lá Mai Nở Đúng Sáng Mùng Một Tết (`85.394s`)
 * Compressed Southern Tet Courtyard (`FOREST_X=590`, `TREE_X=1080`, `HOUSE_X=1445`)
 * High Screen Occupancy (`1.06x` Wide) + 6 True Close-Ups (`1.64x–1.88x`) + Seamless Loop!
 */
export const CAMERA_TRACKS = [
  {
    name: "apricot_tet_master",
    outdoor: true,
    start: 0.0,
    end: 87.0,
    keys: [
      // Seg 00: hook_pluck_leaves (0.00 -> 4.46) — Sunny Tet yard Wide -> push onto apricot tree shedding leaves!
      [0.0, 1185, 622, 1.06],
      [2.2, 1110, 620, 1.24],
      [4.35, 1080, 616, 1.38],
      // Seg 01: forest_dry_season (5.08 -> 9.18) — Smooth pan left to wild dry-season forest grove!
      [5.2, 605, 618, 1.12],
      [7.25, 590, 616, 1.28],
      [9.1, 615, 618, 1.16],
      // Seg 02: bud_in_axil (9.76 -> 14.26) — Return to courtyard & zoom in with Bud-in-Axil Magnifier!
      [10.2, 1080, 612, 1.44],
      [12.3, 1080, 608, 1.66],
      [14.2, 1080, 610, 1.52],
      // Seg 03: sap_feeds_leaves (15.00 -> 19.34) — Cutaway root-to-canopy push tracking blue sap!
      [15.3, 1080, 682, 1.46],
      [17.4, 1080, 646, 1.64],
      [19.25, 1080, 624, 1.36],
      // Seg 04: check_calendar (19.66 -> 22.19) — Medium frame on Ông thinking beside 15 Tháng Chạp calendar!
      [20.1, 1065, 622, 1.22],
      [22.0, 1065, 622, 1.36],
      // Seg 05: stop_watering (22.19 -> 26.34) — Close-Med on Ông lowering crossed-out watering can + wilting leaves!
      [23.3, 1030, 636, 1.52],
      [26.15, 1045, 634, 1.36],
      // Seg 06: pluck_carefully (26.96 -> 31.28) — TRUE CLOSE-UP (1.78x -> 1.84x) Bà delicately twisting single leaf stems!
      [27.5, 1142, 638, 1.78],
      [29.3, 1142, 638, 1.84],
      [30.2, 1104, 634, 1.62],
      [31.1, 1104, 634, 1.62],
      // Seg 07: water_heavily_sap (31.86 -> 35.51) — Ông watering roots heavily -> golden sap rushing to buds!
      [32.4, 1040, 654, 1.46],
      [35.2, 1065, 632, 1.64],
      // Seg 08: green_silk_husk (36.00 -> 39.42) — Close-up with Silk Husk 3-phase Magnifier!
      [36.5, 1080, 614, 1.48],
      [39.2, 1080, 610, 1.7],
      // Seg 09: seven_days_bloom (40.10 -> 42.26) — 0 -> 7 NGÀY counter + buds bursting golden!
      [40.5, 1080, 616, 1.38],
      [42.2, 1080, 614, 1.54],
      // Seg 10: hot_early_bloom (42.86 -> 47.04) — Blazing heat thermometer + early bloom on 26 Tết!
      [43.4, 1090, 622, 1.36],
      [46.8, 1085, 620, 1.52],
      // Seg 11: cold_rain_late (47.34 -> 50.63) — Grey overcast rain + cold thermometer + slumped Ông Bà!
      [47.8, 1080, 624, 1.24],
      [50.5, 1080, 622, 1.38],
      // Seg 12: adjust_weather (51.24 -> 55.16) — Sunny vs Rain rule cards!
      [51.8, 1080, 616, 1.16],
      [55.0, 1080, 616, 1.3],
      // Seg 13: big_bud_day20 (55.82 -> 60.43) — TRUE CLOSE-UP (1.62x -> 1.76x) Ông inspecting plump buds + Day 20 calendar!
      [56.5, 1040, 632, 1.62],
      [60.1, 1045, 630, 1.76],
      // Seg 14: multi_petal_early (60.44 -> 64.43) — 5-petal vs 12-petal Magnifier comparison!
      [61.0, 1080, 612, 1.48],
      [64.1, 1080, 610, 1.64],
      // Seg 15: tet_morning_gold (64.38 -> 67.33) — Glorious golden Tet morning hero swell!
      [64.8, 1138, 622, 1.12],
      [67.2, 1110, 620, 1.3],
      // Seg 16: post_tet_prune (67.94 -> 71.88) — TRUE CLOSE-UP (1.76x -> 1.60x) Ông pruning shears -> scattering fertilizer!
      [68.4, 1030, 638, 1.76],
      [71.6, 1045, 640, 1.6],
      // Seg 17: new_leaves_cycle (72.42 -> 76.21) — Lush new foliage & dormant buds returning!
      [73.0, 1080, 624, 1.28],
      [76.0, 1080, 622, 1.44],
      // Seg 18: summary_rule (76.66 -> 81.16) — Wide courtyard framing entire cycle arc!
      [77.2, 1148, 616, 0.98],
      [81.0, 1132, 618, 1.14],
      // Seg 19: loop_calendar (81.78 -> 85.39) — Seamless glide right back to exact Frame 0 (`1185, 622, 1.06x`)!
      [82.6, 1175, 622, 1.28],
      [84.7, 1185, 622, 1.06],
      [87.0, 1185, 622, 1.06],
    ],
  },
];

export function evaluateCameraTrack(time) {
  return evaluateTrack(CAMERA_TRACKS, time);
}
