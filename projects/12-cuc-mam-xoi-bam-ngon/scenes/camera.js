import { evaluateTrack } from "../../../src/engine/camera_core.js";

/**
 * Episode 12: Cúc Mâm Xôi Sa Đéc — Bấm Cụt Hết Đọt Non (66.93s)
 * - Rock-solid locked "hold" (ZERO camera sway!)
 * - 30fps judder-free S-curves: Snap (0.52s-0.58s), Whip (0.64s-0.72s)
 * - Comfortable roomy framing with GROUND_Y = 860 & DEFAULT_CHAR_SCALE = 1.18:
 *   Wide 0.88x-1.02x | Medium 1.12x-1.36x | Close-up 1.44x-1.54x (7 distinct close-ups!)
 */
export const CAMERA_TRACKS = [
  {
    name: "sadec_chrysanthemum_garden",
    outdoor: true,
    start: 0.0,
    end: 68.0,
    keys: [
      // 00: Hook green shoots (Wide 0.98x -> Medium 1.18x on Ông cheering)
      [0.0, 795, 620, 0.98, "hold"],
      [1.72, 795, 620, 0.98, "hold"],
      [2.28, 745, 645, 1.18, "snap"],
      [3.88, 745, 645, 1.18, "hold"],

      // 01: Close-up #1 (1.48x) — Bà snips shoot tips with shears; Ông panics!
      [4.44, 805, 675, 1.48, "snap"],
      [7.12, 805, 675, 1.48, "hold"],

      // 02: Unified Cutaway Wide (0.88x) — Sa Đéc Hut + Mai + Breaker + Trellis over Water
      [7.80, 675, 670, 0.88, "whip"],
      [10.58, 675, 670, 0.88, "hold"],

      // 03: Bamboo Trellis over Flooded Water (1.16x)
      [11.16, 785, 695, 1.16, "snap"],
      [14.38, 785, 695, 1.16, "hold"],

      // 04a: Cool breeze flowing under elevated bamboo trellis (1.30x)
      [14.94, 765, 705, 1.30, "snap"],
      [16.66, 765, 705, 1.30, "hold"],

      // 04b: Close-up #2 (1.50x) — Stranded snail & soil grub defeated at water edge!
      [17.22, 615, 715, 1.50, "snap"],
      [19.22, 615, 715, 1.50, "hold"],

      // 05: Close-up #3 (1.52x) — Sap shooting straight up main shoot -> Bà pinches -> branches out!
      [19.82, 795, 685, 1.52, "whip"],
      [23.22, 795, 685, 1.52, "hold"],
      // Slight punch-shift during branch-out so camera never locks > 4.5s!
      [23.78, 805, 665, 1.38, "snap"],
      [27.45, 805, 665, 1.38, "hold"],

      // 07: Spherical dome with 100 buds across Bà's trellis (1.14x)
      [28.02, 795, 650, 1.14, "snap"],
      [31.78, 795, 650, 1.14, "hold"],

      // 08: Flashback Ông skips pinching on Right Trellis (1.16x)
      [32.46, 1225, 655, 1.16, "whip"],
      [34.22, 1225, 655, 1.16, "hold"],

      // 09: Close-up #4 (1.46x) — Skinny tall 3-flower stalk bending wildly in wind!
      [34.78, 1220, 665, 1.46, "snap"],
      [38.48, 1220, 665, 1.46, "hold"],

      // 10: Dusk reveal — String of yellow garden bulbs across both trellises (Wide 0.92x)
      [39.18, 920, 625, 0.92, "whip"],
      [42.20, 920, 625, 0.92, "hold"],

      // 11: Night Lights ON — Bà flips breaker UP -> warm golden light cones (1.28x)
      [42.86, 650, 655, 1.28, "whip"],
      [46.56, 650, 655, 1.28, "hold"],

      // 12a: Close-up #5 (1.48x) — Bà pulls breaker lever DOWN (lights OFF!)
      [47.14, 575, 675, 1.48, "snap"],
      [49.02, 575, 675, 1.48, "hold"],

      // 12b: Starry night garden reveal (1.14x) — Whole trellis pops with synchronized buds!
      [49.64, 815, 655, 1.14, "whip"],
      [51.02, 815, 655, 1.14, "hold"],

      // 13: Close-up #6 (1.48x) — Ông sneaks back to breaker & flips right lights back ON!
      [51.68, 565, 675, 1.48, "whip"],
      [54.22, 565, 675, 1.48, "hold"],

      // 14a: 29 Tết Morning — Bà's trellis explodes into golden spherical domes! (1.12x)
      [54.90, 795, 655, 1.12, "whip"],
      [57.28, 795, 655, 1.12, "hold"],

      // 14b: Close-up #7 (1.48x) — Ông's trellis is 100% green leaves, ZERO flowers! Ông panic #2!
      [57.94, 1225, 675, 1.48, "whip"],
      [59.75, 1225, 675, 1.48, "hold"],

      // 15: Warm Tet Finale Wide (0.96x) — Sunlit Sa Đéc garden hut + golden Cúc Mâm Xôi + Mai Vàng
      [60.45, 455, 635, 0.96, "whip"],
      [63.95, 455, 635, 0.96, "hold"],

      // 16: Cozy Tet Toast Push-in (1.24x) — Ông Bà centered cleanly between golden domes!
      [64.52, 365, 655, 1.24, "snap"],
      [68.0, 365, 655, 1.24, "hold"],
    ],
  },
];

export function evaluateCameraTrack(time) {
  return evaluateTrack(CAMERA_TRACKS, time);
}
