import { evaluateTrack } from "../../../src/engine/camera_core.js";

/**
 * Episode 16: Giếng Đá Ong Xếp Chay Không Xi Măng (60.68s)
 * - TRUE 3-ZONE STAGE: Zone A Left Quarry (`x~355..490`), Zone B Center Deep Well (`x~815..945`),
 *   Zone C Right Ancient Courtyard (`x~1255..1375`) — ZERO camping > 50% on any single angle!
 * - 5 distinct Close-up phases (>= 1.42x) separated by roomy medium/wide breaths (< 1.28x)!
 * - Rock-solid locked "hold" (ZERO camera sway) + 30fps smooth S-curves!
 */
export const CAMERA_TRACKS = [
  {
    name: "xu_doai_laterite_well",
    outdoor: true,
    start: 0.0,
    end: 61.5,
    keys: [
      // 00: Hook — Deep dry-stacked well cutaway (Hold 1.04x -> Snap 1.28x)
      [0.0, 930, 815, 1.04, "hold"],
      [1.22, 930, 815, 1.04, "hold"],
      [1.80, 930, 845, 1.28, "snap"],
      [3.42, 930, 845, 1.28, "hold"],

      // 01: Wide Reveal (0.90x) — Century-old well + village courtyard, hauling cool bucket!
      [4.06, 990, 720, 0.90, "whip"],
      [7.48, 990, 720, 0.90, "hold"],

      // 02: ZONE A — Whip left to Xu Doai red laterite quarry hill (1.16x)
      [8.16, 395, 705, 1.16, "whip"],
      [9.78, 395, 705, 1.16, "hold"],

      // 03: CLOSE-UP #1 (1.46x) — Ông slicing soft clay-red laterite block with real spade!
      [10.34, 345, 745, 1.46, "snap"],
      [14.00, 345, 745, 1.46, "hold"],

      // 04: Sun & Wind Iron Hardening Yard (1.24x — centered on moved drying yard `x:492..636`!)
      [14.58, 558, 725, 1.24, "snap"],
      [18.18, 558, 725, 1.24, "hold"],

      // 05: ZONE B — Whip back to well dry-stacking interlocking ring (1.14x)
      [18.88, 920, 775, 1.14, "whip"],
      [22.40, 920, 775, 1.14, "hold"],

      // 06: HERO MECHANISM SNAP CLOSE-UP #2 (1.48x!) — Left porous honeycomb wall & seepage veins (100% open sky behind Top Title!)
      [22.96, 855, 895, 1.48, "snap"],
      [26.25, 855, 895, 1.48, "hold"],

      // 07: Bottom Sand & Faceted Gravel Natural Filter (1.22x — both Ông & Bà 100% uncropped, clean sky behind Top Title!)
      [26.82, 935, 915, 1.22, "snap"],
      [29.10, 935, 915, 1.22, "hold"],

      // 08: CLOSE-UP #3 (1.44x) — Sepia Flashback: Ông secretly plastering grey cement wall, Bà wave_warn!
      [29.75, 945, 805, 1.44, "snap"],
      [33.25, 945, 805, 1.44, "hold"],

      // 09: Twist Payoff (1.14x) — Bucket hits dry cement floor CLUNK! (drops < 1.28x!)
      [33.85, 935, 910, 1.14, "snap"],
      [37.65, 935, 910, 1.14, "hold"],

      // 10: CLOSE-UP #4 (1.46x) — Ông chipping cement off while Bà laughs, water veins rush back!
      [38.28, 950, 800, 1.46, "snap"],
      [41.60, 950, 800, 1.46, "hold"],

      // 11: Deep Earth Thermal Cross-Section (1.02x — shows 38°C sun vs 20°C deep water!)
      [42.20, 900, 870, 1.02, "snap"],
      [45.85, 900, 870, 1.02, "hold"],

      // 12: ZONE C — CLOSE-UP #5 (1.46x) — Stone water basin: Summer cool splash -> Winter warm steam!
      [46.55, 1322, 735, 1.46, "whip"],
      [50.15, 1322, 735, 1.46, "hold"],

      // 13: Act-5 Cycle Diagram Sky Panorama (0.90x) — `drawCycleDiagram` shining over village!
      [50.80, 1095, 645, 0.90, "whip"],
      [53.75, 1095, 645, 0.90, "hold"],

      // 14: ZONE C — Ancient Courtyard Tea Table (1.16x)
      [54.40, 1365, 715, 1.16, "whip"],
      [57.85, 1365, 715, 1.16, "hold"],

      // 15: Warm Tea Clink & Friendly Wave Finale (1.34x)
      [58.42, 1378, 708, 1.34, "snap"],
      [61.5, 1378, 708, 1.34, "hold"],
    ],
  },
];

export function evaluateCameraTrack(time) {
  return evaluateTrack(CAMERA_TRACKS, time);
}
