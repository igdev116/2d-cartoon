import { evaluateTrack } from "../../../src/engine/camera_core.js";

/**
 * Episode 11 (V2.2 Comfortable Roomy Zoom + Butter-Smooth 30fps Camera):
 * - Rock-solid locked framing during "hold" (ZERO camera sway/jitter!)
 * - Comfortable framing with DEFAULT_CHAR_SCALE = 1.18:
 *   Wide: 0.90x-1.02x | Medium: 1.14x-1.26x | Close-up: 1.44x-1.56x (never cramped!)
 * - 30fps judder-free S-curves: Snap (0.52s-0.58s), Whip (0.65s-0.70s)
 */
export const CAMERA_TRACKS = [
  {
    name: "tet_watermelon_field_v2_roomy",
    outdoor: true,
    start: 0.0,
    end: 68.0,
    keys: [
      // 00: Hook 10 baby buds (Wide 0.98x -> Medium 1.16x on Ông cheering)
      [0.0, 870, 620, 0.98, "hold"],
      [1.76, 870, 620, 0.98, "hold"],
      [2.32, 815, 645, 1.16, "snap"],
      [3.62, 815, 645, 1.16, "hold"],

      // 01: Close-up #1 (1.46x) — Bà snips 9 baby buds, both Ông & Bà clearly framed!
      [4.18, 875, 680, 1.46, "snap"],
      [6.68, 875, 680, 1.46, "hold"],

      // 02: Unified Cutaway Wide (0.88x) — Full Tet Hut + Mai + Valve + Hero Bed + Roots
      [7.36, 700, 720, 0.88, "whip"],
      [10.88, 700, 720, 0.88, "hold"],

      // 03: Dawn Pollination (1.32x) — Roomy view of Bà dabbing flowers + bees + magnifier
      [11.48, 875, 660, 1.32, "snap"],
      [15.40, 875, 660, 1.32, "hold"],

      // 04: Close-up #2 (1.52x) — Selecting the mid-vine thick-stem Hero Melon
      [15.96, 875, 695, 1.52, "snap"],
      [19.28, 875, 695, 1.52, "hold"],

      // 05: Nutrient Cutaway (1.12x) — Deep roots + rising blue water + sunlight arrows
      [19.86, 875, 775, 1.12, "snap"],
      [23.36, 875, 775, 1.12, "hold"],

      // 06: Flashback Ông keeps 5 fruits on Right Bed (1.16x)
      [24.04, 1255, 650, 1.16, "whip"],
      [26.88, 1255, 650, 1.16, "hold"],

      // 07: Close-up #3 (1.48x) — Tiny pale bland melon slice in Ông's hand!
      [27.44, 1235, 680, 1.48, "snap"],
      [30.04, 1235, 680, 1.48, "hold"],

      // 08: Medium-Close (1.36x) — Bà's hands tuck golden straw nest under Hero Melon
      [30.72, 875, 685, 1.36, "whip"],
      [34.60, 875, 685, 1.36, "hold"],

      // 09: Close-up #4 (1.56x) — Bà's hands physically rotate melon into sunlight!
      [35.16, 875, 700, 1.56, "snap"],
      [38.06, 875, 700, 1.56, "hold"],

      // 10: Close-up #5 (1.46x) — Bà grips & cranks red irrigation valve shut!
      [38.72, 625, 675, 1.46, "whip"],
      [41.64, 625, 675, 1.46, "hold"],

      // 11: Sugar Concentration Cutaway (1.28x) — Iris ruby interior + golden root sugar + Brix gauge
      [42.28, 875, 745, 1.28, "whip"],
      [45.44, 875, 745, 1.28, "hold"],

      // 12a: 28 Tết — Ông spots parched soil on Right Bed (1.12x)
      [46.12, 1235, 680, 1.12, "whip"],
      [48.88, 1235, 680, 1.12, "hold"],

      // 12b: Ông secretly pours heavy watering can (1.30x, showing soak into roots)
      [49.44, 1255, 735, 1.30, "snap"],
      [51.34, 1255, 735, 1.30, "hold"],

      // 13: Close-up #6 (1.54x) — Water surge -> BỤP! Splits wide open + Ông recoils!
      [51.90, 1245, 745, 1.54, "snap"],
      [55.56, 1245, 745, 1.54, "hold"],

      // 14a: Close-up #7 (1.50x) — Bà's hand taps BỘP BỘP onto elastic melon rind!
      [56.24, 875, 695, 1.50, "whip"],
      [58.38, 875, 695, 1.50, "hold"],

      // 14b: Harvest & Tet Altar Reveal at Hut (1.20x)
      [59.08, 445, 650, 1.20, "whip"],
      [60.88, 445, 650, 1.20, "hold"],

      // 15: Warm Tet Finale — Full blooming Mai Vàng tree & Hut (1.04x)
      [61.50, 435, 635, 1.04, "snap"],
      [64.58, 435, 635, 1.04, "hold"],

      // 16: Cozy festive push-in (1.24x) — Clinking tea & waving warmly
      [65.18, 442, 655, 1.24, "snap"],
      [68.0, 442, 655, 1.24, "hold"],
    ],
  },
];

export function evaluateCameraTrack(time) {
  return evaluateTrack(CAMERA_TRACKS, time);
}
