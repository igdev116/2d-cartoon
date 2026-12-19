import { evaluateTrack } from "../../../src/engine/camera_core.js";

/**
 * Episode 15 (V2): Nước Mắm Ủ Nắng Cả Năm (60.45s)
 * - Dynamic varied angles: Hook table, Wide village, 1.36x Tap & Jar close-up, Salt warehouse,
 *   Micro-science magnifier, Left-platform stone pressing & salt sprinkle, Sprint payoff,
 *   1.58x Cái Lù hero close-up, 1.48x Rising NHĨ bottle fill, Act-5 Cycle Diagram sky, Warm meal!
 * - Rock-solid locked "hold" (ZERO camera sway!) + 30fps butter-smooth S-curves!
 */
export const CAMERA_TRACKS = [
  {
    name: "phu_quoc_fish_sauce_barrel",
    outdoor: true,
    start: 0.0,
    end: 61.5,
    keys: [
      // 00: Hook — Spoiled naked fish table under blazing sun (Hold 1.12x -> Snap 1.36x)
      [0.0, 535, 675, 1.12, "hold"],
      [1.22, 535, 675, 1.12, "hold"],
      [1.80, 535, 685, 1.36, "snap"],
      [3.10, 535, 685, 1.36, "hold"],

      // 01: Wide Reveal (0.90x) — Giant banded hardwood barrel & coastal village!
      [3.76, 865, 650, 0.90, "whip"],
      [6.92, 865, 650, 0.90, "hold"],

      // 02: Crisp Tap & Jar Close-up (1.36x) — Ông pulls wooden plug -> glowing amber stream & aroma!
      [7.48, 1118, 742, 1.36, "snap"],
      [10.90, 1118, 742, 1.36, "hold"],

      // 03: Cutaway 3:1 Ratio (1.16x) — 3 parts anchovies : 1 part sea salt!
      [11.48, 938, 655, 1.16, "snap"],
      [14.36, 938, 655, 1.16, "hold"],

      // 04: CLOSE-UP #1 (1.45x) — Coastal Salt Aging Warehouse (`Ủ 1 NĂM`, draining bitter drops!)
      [15.02, 412, 695, 1.45, "whip"],
      [17.48, 412, 695, 1.45, "hold"],

      // 05: Barrel + Micro-science magnifier intro (1.20x)
      [18.14, 925, 655, 1.20, "whip"],
      [20.22, 925, 655, 1.20, "hold"],

      // 06: CLOSE-UP #2 (1.46x) — Fish-belly enzymes turning protein into savory amber drops!
      [20.78, 876, 655, 1.46, "snap"],
      [24.38, 876, 655, 1.46, "hold"],

      // 07: Left Platform + Barrel Rim (1.22x) — Ông placing real boulders onto bamboo mat, Bà handing stones below!
      [24.98, 775, 608, 1.22, "snap"],
      [28.28, 775, 608, 1.22, "hold"],

      // 08: CLOSE-UP #3 (1.44x) — Sepia Flashback: Ông on platform sprinkling 3 grains INTO open fish barrel!
      [28.84, 748, 635, 1.44, "snap"],
      [31.48, 748, 635, 1.44, "hold"],

      // 09: Twist Payoff (1.10x) — Organic sour foam erupts; Bà stays on LEFT (no teleport!), Ông sprints right off-frame!
      [32.04, 928, 655, 1.10, "snap"],
      [35.38, 928, 655, 1.10, "hold"],

      // 10A & 10B: 12 Months Sunlit Fermentation (0.98x -> 1.16x so hold <= 2.4s!)
      [35.96, 895, 640, 0.98, "snap"],
      [37.92, 895, 640, 0.98, "hold"],
      [38.48, 925, 665, 1.16, "snap"],
      [40.42, 925, 665, 1.16, "hold"],

      // 11: HERO MECHANISM SNAP CLOSE-UP #4 (1.58x!) — Cái Lù natural rice-husk & pebble filter!
      [40.96, 938, 765, 1.58, "snap"],
      [43.48, 938, 765, 1.58, "hold"],

      // 12: Recirculating Pull & Pour (1.04x) — BOTH Bà pouring real wooden ladle on LEFT & Ông drawing bottom tap on RIGHT!
      [44.08, 892, 652, 1.04, "whip"],
      [47.55, 892, 652, 1.04, "hold"],

      // 13: CLOSE-UP #5 (1.48x!) — Wooden tap filling clear glass NHĨ bottle (`10% -> 90%`), Ông sniffing happily & Bà proud!
      [48.12, 1138, 750, 1.48, "snap"],
      [51.72, 1138, 750, 1.48, "hold"],

      // 14: Act-5 Cycle Diagram Sky Panorama (0.90x) — Open sunlit sky showcasing `drawCycleDiagram`!
      [52.32, 945, 615, 0.90, "whip"],
      [55.62, 945, 615, 0.90, "hold"],

      // 15: Warm Coastal Family Dining Finale (1.22x -> Snap 1.36x) — Dipping chopsticks into glowing fish sauce & warm wave!
      [56.28, 1325, 705, 1.22, "whip"],
      [58.45, 1325, 705, 1.22, "hold"],
      [59.02, 1325, 695, 1.36, "snap"],
      [61.5, 1325, 695, 1.36, "hold"],
    ],
  },
];

export function evaluateCameraTrack(time) {
  return evaluateTrack(CAMERA_TRACKS, time);
}
