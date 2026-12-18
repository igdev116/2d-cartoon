import { evaluateTrack } from "../../../src/engine/camera_core.js";

/**
 * Compressed World + Boosted Screen Occupancy + 6 True Close-Up Zooms (`1.62x - 1.88x`) for Episode 8 (`59.246s`)
 */
export const CAMERA_TRACKS = [
  {
    name: "tofu_textured_closeup",
    outdoor: true,
    start: 0.0,
    end: 60.0,
    keys: [
      // Seg 00: hook_pig (0.00 -> 2.62) — Richer Wide-Mid (0.98x -> 1.22x) framing Workshop + Pigpen + tall banana foliage!
      [0.0, 1065, 640, 0.98],
      [1.0, 1082, 642, 1.04],
      [2.55, 1182, 642, 1.22],
      // Seg 01-02: grind_boil & curdle_press (3.16 -> 9.86) — True close-ups: 1.58x grinder -> 1.72x cauldron -> 1.88x stone press!
      [3.25, 826, 654, 1.58],
      [4.35, 822, 654, 1.58],
      [4.75, 756, 662, 1.7],
      [6.2, 758, 664, 1.72],
      [7.55, 758, 664, 1.72],
      [7.95, 906, 666, 1.86],
      [8.8, 906, 666, 1.88],
      [9.55, 922, 664, 1.72],
      // Seg 03: thin_margin (10.34 -> 14.00) — Fuller framing for 6-Coin Gag & slumped Ông Bà!
      [10.75, 1068, 636, 1.08],
      [13.85, 1068, 636, 1.24],
      // Seg 04: okara_pile (14.48 -> 17.86) — Close-up (1.66x) moldy green okara + BOTH Ông & Bà holding noses!
      [15.05, 1046, 650, 1.56],
      [16.65, 1048, 652, 1.66],
      [17.8, 1055, 650, 1.58],
      // Seg 05: raw_bellyache (18.42 -> 22.26) — Bà compact scoop -> Close-up (1.62x) toxic green upside-down pigs!
      [19.1, 1245, 644, 1.38],
      [20.75, 1330, 648, 1.56],
      [22.15, 1330, 648, 1.62],
      // Seg 06: cook_mix (22.70 -> 24.77) — Close-up (1.66x) Courtyard pot with `CÁM` sack & green veggies!
      [23.35, 1085, 648, 1.62],
      [24.65, 1095, 648, 1.66],
      // Seg 07: pigs_profit (25.03 -> 28.12) — TRUE CLOSE-UP (1.56x) 3 huge inflated pigs -> Stable gold coin mound at feet!
      [25.65, 1326, 654, 1.56],
      [26.8, 1248, 642, 1.28],
      [28.15, 1248, 642, 1.3],
      // Seg 08: greedy_expand (28.62 -> 29.67) — Pull Wide as tiled 2nd Pigpen pops up!
      [29.2, 1475, 630, 1.0],
      // Seg 09: manure_ditch (29.69 -> 33.02) — Pan right across brown manure -> Black Ditch with 2 tilted belly-up X-eye fish!
      [30.55, 1580, 644, 1.22],
      [32.3, 1842, 656, 1.38],
      // Seg 10: kids_dig_biogas (33.09 -> 35.84) — Grandson actively shoveling dirt clods opening underground pit!
      [33.85, 1412, 672, 1.28],
      [35.65, 1365, 706, 1.42],
      // Seg 11: biogas_bacteria (35.84 -> 39.39) — TRUE CLOSE-UP (1.78x) inside Red-Brick Biogas Dome + spiky green microbes!
      [36.6, 1345, 762, 1.74],
      [39.2, 1345, 762, 1.78],
      // Seg 12: blue_flame (39.51 -> 43.09) — Close-up (1.66x) tracking left along SINGLE cyan pipe to electric-blue flame!
      [40.6, 1020, 742, 1.56],
      [41.85, 765, 718, 1.68],
      [43.0, 765, 712, 1.64],
      // Seg 13: cook_tomorrow (43.56 -> 46.00) — `?` head-scratching gag -> bubbling morning tofu celebration!
      [43.8, 812, 650, 1.46],
      [45.85, 785, 648, 1.54],
      // Seg 14-15: closed_loop + zero_waste (46.50 -> 51.33) — Fuller CLEAN WIDE (0.82x -> 0.94x) framing ENTIRE loop!
      [47.15, 1075, 660, 0.82],
      [51.15, 1085, 658, 0.94],
      // Seg 16: swine_fever (51.42 -> 53.88) — Zoom (1.34x -> 1.40x) spiky purple viruses & dissolving pigs (sub below dome!)
      [52.05, 1330, 674, 1.34],
      [53.7, 1330, 674, 1.4],
      // Seg 17: carry_tofu (53.93 -> 56.25) — Bright sunlit daylight! Ông carrying tofu pole past STRICTLY EMPTY pigpen!
      [54.6, 1145, 664, 1.18],
      [56.2, 1165, 662, 1.24],
      // Seg 18: final_wisdom (56.38 -> 59.25) — Seamless loop right back to exact Frame 0 (`1065, 640, 0.98x`)!
      [57.3, 1110, 648, 1.1],
      [58.7, 1065, 640, 0.98],
      [60.0, 1065, 640, 0.98],
    ],
  },
];

export function evaluateCameraTrack(time) {
  return evaluateTrack(CAMERA_TRACKS, time);
}
