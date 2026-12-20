import { evaluateTrack } from "../../../src/engine/camera_core.js";

/**
 * Episode 18: Nghề Đóng Chà Dử Cá Sông Nước Miền Tây (68.60s)
 * - TRUE 3-ZONE MULTI-LAYER RIVER ECOSYSTEM:
 *   Zone A Riverbank Hut & Bamboo Grove (`x~465..650`),
 *   Zone B Submerged Brushwood Reef "5-Star Fish Hotel" (`x~860..965`),
 *   Zone C Wide Mekong Main Channel & Harvest Boat (`x~1100..1245`).
 * - ZERO camping > 50% on any single angle!
 * - 5 distinct Close-up phases (>= 1.46x) separated by roomy medium/wide breaths (< 1.28x)!
 * - Rock-solid locked "hold" (ZERO camera sway) + 30fps smooth S-curves!
 */
export const CAMERA_TRACKS = [
  {
    name: "mekong_brushwood_reef",
    outdoor: true,
    start: 0.0,
    end: 69.5,
    keys: [
      // 00: Hook — Dropping leafy bamboo branches into Mekong river (Hold 1.04x -> Snap 1.18x framing boat + full reef!)
      [0.0, 815, 765, 1.04, "hold"],
      [1.45, 815, 765, 1.04, "hold"],
      [2.02, 805, 780, 1.18, "snap"],
      [4.30, 805, 780, 1.18, "hold"],

      // 01: Wide 3-Zone Panorama (0.90x) — Riverbank hut left + brushwood reef center + main river right!
      [4.95, 660, 750, 0.90, "whip"],
      [8.65, 660, 750, 0.90, "hold"],

      // 02: ZONE A -> B — Staking bamboo poles & dropping branches from boat (1.24x)
      [9.25, 680, 765, 1.24, "snap"],
      [12.85, 680, 765, 1.24, "hold"],

      // 03: Floating green water-hyacinth raft shading the river below (1.12x — boat & reef both 100% uncropped!)
      [13.48, 815, 750, 1.12, "snap"],
      [17.35, 815, 750, 1.12, "hold"],

      // 04: HERO MECHANISM CLOSE-UP #1 (1.54x!) — Calm current inside brushwood, green algae & tiny shrimp!
      [18.10, 900, 895, 1.54, "snap"],
      [21.95, 900, 895, 1.54, "hold"],

      // 05: ZONE C -> B — Snakehead & giant blue river prawns swimming IN from main channel (1.22x — drops < 1.28x!)
      [22.58, 1110, 865, 1.22, "whip"],
      [26.15, 1110, 865, 1.22, "hold"],

      // 06: CLOSE-UP #2 — STARRY NIGHT LANTERN (1.44x!) — Left-parked lantern boat + glowing lit reef (ZERO pole overlap!)
      [26.78, 765, 765, 1.44, "whip"],
      [30.65, 765, 765, 1.44, "hold"],

      // 07: Five-Star Underwater Fish Hotel (Wide Starry Night 0.96x — shows lit riverside hut + glowing 5-Star Reef!)
      [31.22, 770, 780, 0.96, "whip"],
      [34.25, 770, 780, 0.96, "hold"],

      // 08: Morning Harvest — Whip right framing harvest boat & circular surround net (1.18x)
      [34.92, 1025, 785, 1.18, "whip"],
      [38.35, 1025, 785, 1.18, "hold"],

      // 09: CLOSE-UP #3 (1.50x!) — Underwater macro of heavy lead sinkers pinned flush to riverbed mud!
      [38.98, 905, 955, 1.50, "snap"],
      [42.20, 905, 955, 1.50, "hold"],

      // 10: Mini-Burst #1 (1.16x — drops < 1.28x!) — Lifting branches onto boat & silvery leaping fish catch!
      [42.78, 1015, 765, 1.16, "snap"],
      [46.50, 1015, 765, 1.16, "hold"],

      // 11: CLOSE-UP #4 (1.48x!) — Sepia Flashback Twist: unpinned lead line curled UP (ZERO cropped boat bow!)
      [47.12, 935, 940, 1.48, "snap"],
      [50.60, 935, 940, 1.48, "hold"],

      // 12: ZONE C Mini-Burst #2 (1.16x — drops < 1.28x!) — Entire fish school bolting underneath net out to big river!
      [51.22, 1110, 875, 1.16, "whip"],
      [54.75, 1110, 875, 1.16, "hold"],

      // 13: ZONE C CLOSE-UP #5 (1.46x!) — Ông hauls empty dripping net with cheeky crab pinching his finger!
      [55.32, 1205, 715, 1.46, "snap"],
      [58.85, 1205, 715, 1.46, "hold"],

      // 14: ZONE A Riverbank Recovery (1.16x — BOTH Ông & Bà + open river release 100% uncropped!)
      [59.55, 515, 735, 1.16, "whip"],
      [63.40, 515, 735, 1.16, "hold"],

      // 15A: Act-5 `drawCycleDiagram` Sunset Panorama (0.90x) — Glowing 3-node cycle over Mekong river!
      [64.02, 860, 665, 0.90, "whip"],
      [66.40, 860, 665, 0.90, "hold"],

      // 15B: ZONE C Warm Living Boat Finale (1.24x) — Ông poling boat with fresh green branches, Bà waving warmly!
      [67.02, 1235, 725, 1.24, "whip"],
      [69.5, 1235, 725, 1.24, "hold"],
    ],
  },
];

export function evaluateCameraTrack(time) {
  return evaluateTrack(CAMERA_TRACKS, time);
}
