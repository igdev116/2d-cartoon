import { evaluateTrack } from "../../../src/engine/camera_core.js";

/**
 * Episode 14: Cọn Nước Tre Tây Bắc (63.63s)
 * - Rock-solid locked "hold" (ZERO camera sway!) + 30fps smooth S-curves
 * - Roomy comfortable overall framing (0.88x-1.44x) + 2 dedicated Hero Mechanism
 *   Snap Close-ups (1.58x) on the 45° bamboo scoop tube & wooden mortise/rattan hub!
 */
export const CAMERA_TRACKS = [
  {
    name: "tay_bac_bamboo_waterwheel",
    outdoor: true,
    start: 0.0,
    end: 65.0,
    keys: [
      // 00: Hook — Ông hauling heavy water buckets uphill to high terraced rice field (Hold 1.08x -> Snap 1.28x)
      [0.0, 565, 650, 1.08, "hold"],
      [1.35, 565, 650, 1.08, "hold"],
      [1.92, 495, 620, 1.28, "snap"],
      [3.42, 495, 620, 1.28, "hold"],

      // 01: Wide Reveal (0.88x) — Giant bamboo waterwheel pumping water up bamboo aqueduct to rice field!
      [4.12, 740, 645, 0.88, "whip"],
      [8.02, 740, 645, 0.88, "hold"],

      // 02: Northwest Waterwheel Intro (1.14x)
      [8.58, 915, 650, 1.14, "snap"],
      [11.58, 915, 650, 1.14, "hold"],

      // 03: Close-up #1 (1.45x) — Crouched Ông & Bà stacking river boulders to build stone weir!
      [12.14, 735, 735, 1.45, "snap"],
      [15.20, 735, 735, 1.45, "hold"],

      // 04: Rapids pushing bottom bamboo paddles (1.16x — both Ông amazed & Bà smug pointing cleanly inside!)
      [15.76, 945, 725, 1.16, "snap"],
      [19.22, 945, 725, 1.16, "hold"],

      // 05: HERO MECHANISM SNAP CLOSE-UP #2 (1.58x!) — 45° Beveled Bamboo Scoop Tube!
      [19.74, 1045, 645, 1.58, "snap"],
      [23.50, 1045, 645, 1.58, "hold"],

      // 06: Bottom Scoop & Lift (1.26x)
      [24.08, 955, 740, 1.26, "snap"],
      [27.74, 955, 740, 1.26, "hold"],

      // 07: Top Pour into Bamboo Trough -> Rice Terrace (1.20x — roomy view of trough & terrace)
      [28.34, 755, 575, 1.20, "whip"],
      [31.90, 755, 575, 1.20, "hold"],

      // 08: Flashback Close-up #3 (1.45x) — Ông ties tubes straight upright (90°)!
      [32.56, 1055, 655, 1.45, "whip"],
      [36.22, 1055, 655, 1.45, "hold"],

      // 09: Twist Payoff — Delayed dump drenches Ông head-to-toe! (1.26x)
      [36.78, 1060, 685, 1.26, "snap"],
      [40.66, 1060, 685, 1.26, "hold"],

      // 10: Giant 10m Wheel — ZERO iron nails (1.08x)
      [41.24, 945, 650, 1.08, "snap"],
      [44.14, 945, 650, 1.08, "hold"],

      // 11: HERO MECHANISM SNAP CLOSE-UP #4 (1.58x!) — Wooden Mortise Hub & Rattan Lashing!
      [44.64, 915, 685, 1.58, "snap"],
      [48.32, 915, 685, 1.58, "hold"],

      // 12: Storm Flood (1.34x) — Ông wedges heavy wooden lock beam through wheel spokes!
      [48.88, 998, 695, 1.34, "snap"],
      [52.12, 998, 695, 1.34, "hold"],

      // 13: Flood Warning — Wild spinning broken wheel drifting downstream (1.12x, shifted right so BOTH Ông & Bà cleanly framed!)
      [52.78, 968, 665, 1.12, "snap"],
      [55.90, 968, 665, 1.12, "hold"],

      // 14: Bright Sunny Panorama Finale (0.88x) — Full mountain terrace + spinning wheel + Ông & Bà (zero shoulder crop!)
      [56.60, 855, 645, 0.88, "whip"],
      [60.48, 855, 645, 0.88, "hold"],

      // 15: Warm Bankside Tea Toast & Wave (1.24x)
      [61.06, 1132, 685, 1.24, "whip"],
      [65.0, 1132, 685, 1.24, "hold"],
    ],
  },
];

export function evaluateCameraTrack(time) {
  return evaluateTrack(CAMERA_TRACKS, time);
}
