import { evaluateTrack } from "../../../src/engine/camera_core.js";

/**
 * Episode 13 (V2): Nhà Phao Chống Lũ Tân Hóa (Quảng Bình Cũ) — 64.44s
 * - Rock-solid locked "hold" (ZERO sway!) + 30fps butter-smooth S-curve transitions
 * - Comfortable roomy framing overall (0.88x-1.48x) + ONE dedicated Hero Mechanism
 *   Snap Close-up (1.58x at 45.5-48.0s) directly onto the bolted steel sliding collar!
 */
export const CAMERA_TRACKS = [
  {
    name: "tan_hoa_floating_village_v2",
    outdoor: true,
    start: 0.0,
    end: 66.0,
    keys: [
      // 00a: Hook — Flooded village roofs & utility pole, floating house riding calmly
      [0.0, 825, 585, 1.02, "hold"],
      [1.82, 825, 585, 1.02, "hold"],
      // 00b: Close-up #1 (1.46x) — Ông actively stirring steaming rice pot, Bà nodding in window!
      [2.38, 925, 575, 1.46, "snap"],
      [4.52, 925, 575, 1.46, "hold"],

      // 01: Wide Valley Intro (0.88x) — Jagged Tân Hóa karst mountains + dry village + 4 poles
      [5.20, 840, 645, 0.88, "whip"],
      [7.15, 840, 645, 0.88, "hold"],

      // 02: Karst Mountains & Narrow Cave Swirling Runoff (1.16x)
      [7.82, 1190, 650, 1.16, "whip"],
      [10.82, 1190, 650, 1.16, "hold"],

      // 03: Old Days — Ông & Bà carrying rice sack scrambling UP mountain cliff into blue tarp (1.22x)
      [11.50, 340, 625, 1.22, "whip"],
      [13.45, 340, 625, 1.22, "hold"],
      [14.00, 305, 555, 1.34, "snap"],
      [15.60, 305, 555, 1.34, "hold"],

      // 04a: Historic 2010 Storm Flood rising over red tiled roof (1.22x)
      [16.26, 610, 645, 1.22, "whip"],
      [18.35, 610, 645, 1.22, "hold"],
      // 04b: Close-up #2 (1.48x) — Muddy alluvial flood submerging concrete utility pole!
      [18.90, 668, 635, 1.48, "snap"],
      [20.88, 668, 635, 1.48, "hold"],

      // 05: Real drifting belongings (rice sack, basin, stool, straw) & sad family on cliff (1.18x)
      [21.46, 465, 605, 1.18, "snap"],
      [24.55, 465, 605, 1.18, "hold"],

      // 06: Close-up #3 (1.48x) — Eureka! Lightbulb + Floating House thought bubble!
      [25.10, 305, 540, 1.48, "snap"],
      [28.16, 305, 540, 1.48, "hold"],

      // 07: Early Wood Raft slammed by big curling wave (1.28x)
      [28.86, 930, 665, 1.28, "whip"],
      [32.56, 930, 665, 1.28, "hold"],

      // 08: Close-up #4 (1.50x) — Crouched Ông & Bà sliding orange drums under wooden floor!
      [33.10, 930, 720, 1.50, "snap"],
      [36.06, 930, 720, 1.50, "hold"],

      // 09: Smooth Buoyancy Rise (1.14x) — Drums lift house cleanly (ZERO rain, sunny!)
      [36.62, 910, 605, 1.14, "snap"],
      [40.72, 910, 605, 1.14, "hold"],

      // 10: Twist #2 — Fast rapids current yanks house +142px sideways! (1.26x)
      [41.26, 1020, 600, 1.26, "snap"],
      [43.62, 1020, 600, 1.26, "hold"],

      // 11a: 4 Steel Poles slam down sequentially into concrete foundations (1.18x)
      [44.14, 930, 645, 1.18, "snap"],
      [45.10, 930, 645, 1.18, "hold"],

      // 11b: HERO MECHANISM SNAP CLOSE-UP #5 (1.60x, 0.45s!) — Centered directly on Bolted Steel Sliding Collar!
      [45.55, 1042, 668, 1.60, "snap"],
      [48.10, 1042, 668, 1.60, "hold"],

      // 12: Guided Up & Down Demo (1.06x) — Big vertical slide (±105px) along 4 steel rails!
      [48.66, 925, 625, 1.06, "snap"],
      [52.30, 925, 625, 1.06, "hold"],

      // 13a: 600+ Varied Floating Village Fleet across valley lake (1.16x)
      [52.96, 1065, 585, 1.16, "whip"],
      [55.10, 1065, 585, 1.16, "hold"],

      // 13b: Close-up #6 (1.46x) — Animated pig & pecking hens in their own mini floating house!
      [55.64, 1185, 590, 1.46, "snap"],
      [57.58, 1185, 590, 1.46, "hold"],

      // 14: Peaceful Living with Floods Wide (0.94x) — Diverse floating village + reflections + Bà waving!
      [58.26, 975, 595, 0.94, "whip"],
      [61.65, 975, 595, 0.94, "hold"],

      // 15: Warm Finale Push-in (1.28x) — Ông & Bà waving warmly beside steaming rice pot & pig/hens!
      [62.20, 965, 585, 1.28, "snap"],
      [66.0, 965, 585, 1.28, "hold"],
    ],
  },
];

export function evaluateCameraTrack(time) {
  return evaluateTrack(CAMERA_TRACKS, time);
}
