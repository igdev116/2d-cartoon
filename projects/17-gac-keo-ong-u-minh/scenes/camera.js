import { evaluateTrack } from "../../../src/engine/camera_core.js";

/**
 * Episode 17: Nghề Gác Kèo Ong Rừng Tràm U Minh (69.07s)
 * - TRUE 3-ZONE STAGE: Zone A Sunlit Melaleuca Clearing & Carving Yard (`x~360..425`),
 *   Zone B 30° Tilted Branch & Wild Honey Comb (`x~820..925`),
 *   Zone C U Minh Peat Canal & Wooden Sampan (`x~1165..1355`).
 * - ZERO camping > 50% on any single camera angle!
 * - 5 distinct Close-up phases (>= 1.44x) separated by roomy wide/medium breaths (< 1.28x)!
 * - Rock-solid locked "hold" (ZERO camera sway) + 30fps smooth S-curves!
 */
export const CAMERA_TRACKS = [
  {
    name: "u_minh_bee_branch_forest",
    outdoor: true,
    start: 0.0,
    end: 70.0,
    keys: [
      // 00: Hook — 30° tilted branch & giant 1m comb (Hold 1.06x -> Snap 1.28x)
      [0.0, 890, 685, 1.06, "hold"],
      [1.35, 890, 685, 1.06, "hold"],
      [1.92, 890, 695, 1.28, "snap"],
      [4.10, 890, 695, 1.28, "hold"],

      // 01: Wide Forest Reveal (0.94x) — Shows BOTH blooming Zone A left & giant 1m comb Zone B!
      [4.74, 715, 675, 0.94, "whip"],
      [7.35, 715, 675, 0.94, "hold"],

      // 02: ZONE A — Whip left to sunlit Melaleuca clearing (1.16x)
      [8.02, 365, 685, 1.16, "whip"],
      [11.35, 365, 685, 1.16, "hold"],

      // 03: CLOSE-UP #1 (1.46x) — Ông peeling bark smooth off tràm branch, ants sliding off!
      [11.92, 420, 725, 1.46, "snap"],
      [15.45, 420, 725, 1.46, "hold"],

      // 04: ZONE B — Whip back to 30° branch mounting & morning sun angle (1.18x)
      [16.15, 895, 680, 1.18, "whip"],
      [19.95, 895, 680, 1.18, "hold"],

      // 05A: Morning sun warming the honey comb (1.30x)
      [20.52, 915, 665, 1.30, "snap"],
      [23.05, 915, 665, 1.30, "hold"],

      // 05B: HERO MECHANISM SNAP CLOSE-UP #2 (1.54x!) — Tropical rain streaming cleanly off 30° low tip!
      [23.62, 825, 675, 1.54, "snap"],
      [26.35, 825, 675, 1.54, "hold"],

      // 06: Medium — Wild bee swarm building giant comb under tilted kèo (1.16x — drops < 1.28x!)
      [26.92, 895, 685, 1.16, "snap"],
      [30.35, 895, 685, 1.16, "hold"],

      // 07: CLOSE-UP #3 (1.44x) — Two-layer comb cutaway: Golden Honey Cap TOP vs White Brood BOTTOM (ZERO cropped shoulders!)
      [30.92, 910, 695, 1.44, "snap"],
      [34.65, 910, 695, 1.44, "hold"],

      // 08: ZONE C — Whip right to U Minh canal: Ông & Bà paddling sampan with smoking torch (1.16x)
      [35.35, 1340, 715, 1.16, "whip"],
      [38.95, 1340, 715, 1.16, "hold"],

      // 09: ZONE B — Whip to gentle white smoke drifting bees safely aside (1.24x)
      [39.62, 925, 695, 1.24, "whip"],
      [42.75, 925, 695, 1.24, "hold"],

      // 10: CLOSE-UP #4 (1.48x) — Mini-Burst #1: Slicing ONLY golden honey cap, leaving white brood intact!
      [43.30, 920, 685, 1.48, "snap"],
      [46.85, 920, 685, 1.48, "hold"],

      // 11: Sepia Flashback Twist (1.26x — drops < 1.28x!) — Ông sets flat 0° branch & eyes whole comb, Bà wave_warn!
      [47.42, 915, 695, 1.26, "snap"],
      [51.05, 915, 695, 1.26, "hold"],

      // 12: ZONE C CHASE & SPLASH — Whip right tracking Ông sprinting from bees -> TÙM! into canal (1.14x)
      [51.68, 1215, 720, 1.14, "whip"],
      [53.45, 1215, 720, 1.14, "hold"],
      [53.95, 1305, 740, 1.24, "snap"],
      [55.65, 1305, 740, 1.24, "hold"],

      // 13: CLOSE-UP #5 (1.44x) — Bà laughing on canal bank while dripping Ông sports a lily pad on his head!
      [56.22, 1245, 735, 1.44, "snap"],
      [59.75, 1245, 735, 1.44, "hold"],

      // 14: Act-5 `drawCycleDiagram` Sky Panorama (0.90x) — Glowing 3-node cycle over U Minh forest!
      [60.42, 1020, 630, 0.90, "whip"],
      [64.30, 1020, 630, 0.90, "hold"],

      // 15: ZONE C Warm Living Sampan Finale (1.18x -> 1.32x) — Ông poling boat with new kèo, Bà waving with honey jar!
      [64.95, 1345, 725, 1.18, "whip"],
      [66.90, 1345, 725, 1.18, "hold"],
      [67.45, 1358, 720, 1.32, "snap"],
      [70.0, 1358, 720, 1.32, "hold"],
    ],
  },
];

export function evaluateCameraTrack(time) {
  return evaluateTrack(CAMERA_TRACKS, time);
}
