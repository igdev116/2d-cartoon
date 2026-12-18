import { evaluateTrack } from "../../../src/engine/camera_core.js";

/**
 * Episode 10: Bí Mật Nồi Bánh Chưng Đêm Ba Mươi Tết (`97.646s`)
 * Snappy Cubic Hold → Snap (`0.42s–0.54s`) + 5 Distinct Close-Up Phases (`1.54x–1.88x`) + Seamless Loop!
 * Compressed Northern Tet Courtyard (`TABLE_X=760`, `POT_X=1105`, `PRESS_X=1445`)
 */
export const CAMERA_TRACKS = [
  {
    name: "banh_chung_tet_master",
    outdoor: true,
    start: 0.0,
    end: 99.0,
    keys: [
      // Seg 00: hook_banh_chung (0.00 -> 4.86) — Wide Tet Courtyard -> Hold -> Snap onto steaming cutaway pot!
      [0.0, 1105, 628, 0.94, "hold"],
      [1.3, 1105, 628, 0.94, "hold"],
      [1.74, 1118, 630, 1.18, "snap"],
      [3.9, 1118, 630, 1.18, "hold"],
      [4.32, 1105, 632, 1.32, "snap"],

      // Seg 01: prep_leaves_rice (5.30 -> 8.50) — Whip-pan left to Wooden Wrapping Table (`760`) -> Snap Close-Up Phase #1!
      [5.1, 1105, 632, 1.32, "hold"],
      [5.58, 765, 640, 1.38, "whip"],
      [7.6, 765, 640, 1.38, "hold"],
      [8.02, 760, 644, 1.56, "snap"],

      // Seg 02: prep_ingredients (9.00 -> 13.88) — Crisp Hold->Snap rhythm on 3 ingredient bowls!
      [9.0, 760, 644, 1.56, "hold"],
      [9.42, 760, 648, 1.74, "snap"],
      [11.4, 760, 648, 1.74, "hold"],
      [11.82, 766, 648, 1.6, "snap"],
      [13.4, 766, 648, 1.6, "hold"],
      [13.82, 762, 650, 1.74, "snap"],

      // Seg 03: fold_la_dong (14.56 -> 19.44) — True Close-up (1.86x) on Bà folding emerald `lá dong`!
      [14.56, 762, 650, 1.74, "hold"],
      [14.98, 762, 650, 1.86, "snap"],
      [17.0, 762, 650, 1.86, "hold"],
      [17.42, 762, 650, 1.68, "snap"],

      // Seg 04: pork_fat_melt (19.84 -> 25.86) — Magnifier 1 -> breathe out `< 1.32`!
      [19.7, 762, 650, 1.68, "hold"],
      [20.12, 760, 632, 1.48, "snap"],
      [22.4, 760, 632, 1.48, "hold"],
      [22.84, 760, 632, 1.64, "snap"],
      [25.2, 760, 632, 1.64, "hold"],
      [25.64, 760, 636, 1.24, "snap"],

      // Seg 05-06: tie_intro + tie_too_tight (26.43 -> 33.03) — Snap Close-Up Phase #2 (1.80x) on snapped tie!
      [28.4, 760, 636, 1.24, "hold"],
      [28.82, 765, 648, 1.8, "snap"],
      [30.9, 765, 648, 1.8, "hold"],
      [31.32, 765, 648, 1.64, "snap"],

      // Seg 07: tie_too_loose (33.50 -> 36.51) — Close-up on soggy flattened loose cake!
      [33.4, 765, 648, 1.64, "hold"],
      [33.82, 765, 646, 1.5, "snap"],
      [36.0, 765, 646, 1.5, "hold"],
      [36.42, 765, 648, 1.72, "snap"],

      // Seg 08: ba_tie_line_pot (36.51 -> 42.02) — Whip-pan right to brick hearth -> breathe out for Đêm Ba Mươi!
      [38.8, 765, 648, 1.72, "hold"],
      [39.3, 1105, 644, 1.58, "whip"],
      [41.6, 1105, 644, 1.58, "hold"],
      [42.08, 1105, 630, 1.16, "snap"],

      // Seg 09: boil_night_30 (42.02 -> 47.58) — Starry Đêm Ba Mươi Wide-Med -> Snap Close-Up Phase #3!
      [44.6, 1105, 630, 1.16, "hold"],
      [45.04, 1105, 634, 1.36, "snap"],
      [47.8, 1105, 634, 1.36, "hold"],
      [48.24, 1105, 634, 1.54, "snap"],

      // Seg 10: chlorophyll_green (48.23 -> 53.44) — Magnifier 2: Natural chlorophyll dyeing rice emerald green!
      [50.6, 1105, 634, 1.54, "hold"],
      [51.02, 1105, 634, 1.7, "snap"],
      [53.4, 1105, 634, 1.7, "hold"],
      [53.84, 1085, 642, 1.56, "snap"],

      // Seg 11: ong_doze_burn (53.92 -> 57.64) — Snap-in right as Ông wakes up to burn smoke!
      [55.4, 1085, 642, 1.56, "hold"],
      [55.82, 1095, 640, 1.72, "snap"],
      [57.9, 1095, 640, 1.72, "hold"],
      [58.34, 1092, 638, 1.54, "snap"],

      // Seg 12: cold_water_shock (58.30 -> 63.52) — Magnifier 3: Cold water thermal shock (`LẠI GẠO`)!
      [60.6, 1092, 638, 1.54, "hold"],
      [61.04, 1105, 634, 1.68, "snap"],
      [63.3, 1105, 634, 1.68, "hold"],
      [63.76, 1128, 642, 1.52, "snap"],

      // Seg 13: hot_kettle_rule (63.47 -> 69.18) — Bà pouring hot kettle -> Sunrise Whip-pan right (`< 1.32`)!
      [66.2, 1128, 642, 1.52, "hold"],
      [66.64, 1128, 642, 1.68, "snap"],
      [69.2, 1128, 642, 1.68, "hold"],
      [69.7, 1445, 646, 1.26, "whip"],

      // Seg 14: wash_sap_shell (69.81 -> 74.62) — Snap Close-Up Phase #4 on Washing Tub -> Snap-Zoom (`1.56 -> 1.88`)!
      [71.4, 1445, 646, 1.26, "hold"],
      [71.84, 1445, 648, 1.56, "snap"],
      [74.88, 1445, 648, 1.56, "hold"],
      [75.34, 1445, 654, 1.88, "snap"],

      // Seg 15: stone_press_water (75.08 -> 79.96) — TRUE CLOSE-UP (1.88x) Ông pushing stone -> breathe out `< 1.32`!
      [77.4, 1445, 654, 1.88, "hold"],
      [77.82, 1445, 654, 1.72, "snap"],
      [79.9, 1445, 654, 1.72, "hold"],
      [80.34, 1445, 646, 1.28, "snap"],

      // Seg 16: firm_chewy_block (80.54 -> 84.10) — Snap Close-Up Phase #5 on gleaming square emerald bánh chưng!
      [81.8, 1445, 646, 1.28, "hold"],
      [82.24, 1445, 646, 1.68, "snap"],
      [84.5, 1445, 646, 1.68, "hold"],
      [84.92, 1445, 644, 1.54, "snap"],

      // Seg 17: tet_morning_slice (84.62 -> 89.55) — Sáng mùng một slicing 8 triangles -> Whip-pan to Wide Summary!
      [87.1, 1445, 644, 1.54, "hold"],
      [87.54, 1435, 636, 1.36, "snap"],
      [89.7, 1435, 636, 1.36, "hold"],
      [90.24, 1105, 626, 0.96, "whip"],

      // Seg 18: closing_summary (89.88 -> 97.65) — Wide Tet Courtyard summary -> Seamless snap back to Frame 0!
      [93.1, 1105, 626, 0.96, "hold"],
      [93.54, 1105, 628, 1.12, "snap"],
      [96.3, 1105, 628, 1.12, "hold"],
      [96.76, 1105, 628, 0.94, "snap"],
      [99.0, 1105, 628, 0.94, "hold"],
    ],
  },
];

export function evaluateCameraTrack(time) {
  return evaluateTrack(CAMERA_TRACKS, time);
}
