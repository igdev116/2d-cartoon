import { evaluateTrack } from "../../../src/engine/camera_core.js";

/**
 * Episode 21: Kỹ Thuật Ngâm Tre Dưới Đáy Ao Bùn Chống Mối Mọt (61.31s)
 * - Balanced 3-Zone Outdoor Rural Village:
 *   Zone A Bamboo Grove (`x ~ 385`),
 *   Zone B Mud Pond & Shaded Drying Rack (`x ~ 930..1125`),
 *   Zone C 100-Yr Bamboo House & Chicken Coop (`x ~ 1410..1585`).
 * - 4+ Smooth Emotional Close-Ups (`>= 1.42x`), ZERO locked holds > 4.5s, Seamless Loop matching `00:00`!
 */
export const CAMERA_TRACKS = [
  {
    name: "village_bamboo_mud_pond",
    outdoor: true,
    start: 0.0,
    end: 62.5,
    keys: [
      // 00A: Hook START — Sturdy 100-Year Golden Bamboo House (`1410, 1.24x`) -> Whip-Pan LEFT to Mud Pond (`930`)!
      [0.0, 1410, 725, 1.24, "hold"],
      [1.85, 1410, 725, 1.24, "hold"],
      [2.48, 930, 725, 1.16, "whip"],
      [4.40, 930, 725, 1.16, "hold"],

      // 01: ZONE A — Close-Up #1 (`1.44x`): Chopping mature winter bamboo culm in tall grove!
      [5.05, 385, 725, 1.44, "whip"],
      [7.15, 385, 725, 1.44, "hold"],
      [7.72, 415, 720, 1.24, "snap"],
      [9.35, 415, 720, 1.24, "hold"],

      // 02: ZONE B — Whip right to Mud Pond: tying bundle, pushing in & weighting down with heavy river stones (`1.20x`)
      [9.95, 930, 735, 1.20, "whip"],
      [11.80, 930, 735, 1.20, "hold"],
      [12.35, 930, 745, 1.38, "snap"],
      [14.10, 930, 745, 1.38, "hold"],

      // 03 & 04: Dedicated Stage 2 Macro Inside Bamboo Tube (`14.20–22.05s`)
      [14.70, 930, 735, 1.18, "snap"],
      [18.10, 930, 735, 1.18, "hold"],
      [18.68, 930, 735, 1.46, "snap"],
      [22.00, 930, 735, 1.46, "hold"],

      // 05: ZONE B — Pond bubbling over months (`THÁNG 1 -> THÁNG 4`): establish (`1.24x`) -> Close-Up #2 (`1.44x`)!
      [22.58, 930, 740, 1.24, "snap"],
      [24.00, 930, 740, 1.24, "hold"],
      [24.55, 930, 748, 1.44, "snap"],
      [26.15, 930, 748, 1.44, "hold"],

      // 06: ZONE B-C — Whip right to Shaded Bamboo Drying Rack: rinsing & drying muddy poles to gleaming gold (`1.24x`)
      [26.80, 1135, 725, 1.24, "whip"],
      [29.10, 1135, 725, 1.24, "hold"],
      [29.68, 1145, 730, 1.44, "snap"],
      [31.40, 1145, 730, 1.44, "hold"],

      // 07: Dedicated Stage 3 Macro Termite Tooth-Break Comedy Gag (`31.50–36.25s`, Mini-Burst #1!)
      [32.00, 1145, 725, 1.18, "snap"],
      [33.80, 1145, 725, 1.18, "hold"],
      [34.35, 1145, 725, 1.46, "snap"],
      [36.20, 1145, 725, 1.46, "hold"],

      // 08: ZONE C — Establish Sturdy 100-Yr Bamboo House (`1.18x`) -> Snap Close-Up (`1.38x`) on golden bamboo pillars & rafters!
      [36.75, 1410, 720, 1.18, "whip"],
      [37.45, 1410, 720, 1.18, "hold"],
      [38.02, 1395, 720, 1.38, "snap"],
      [40.65, 1395, 720, 1.38, "hold"],

      // 09: ZONE C TWIST SETUP — Ông carries green pole (`1.20x`) -> snaps onto coop roof & exasperated Bà (`1.34x`)!
      [41.25, 1505, 725, 1.20, "snap"],
      [43.25, 1505, 725, 1.20, "hold"],
      [43.80, 1525, 728, 1.34, "snap"],
      [46.05, 1525, 728, 1.34, "hold"],

      // 10A: BIG SNAP CLOSE-UP (`1.55x`, `0.48s`) right onto chicken coop rafter showing big termites hollowing pole + sawdust!
      [46.53, 1578, 765, 1.55, "snap"],
      [48.95, 1578, 765, 1.55, "hold"],
      // 10B: Snap back to Medium (`1.20x`) right as coop roof collapses & chickens dash out cleanly!
      [49.42, 1535, 725, 1.20, "snap"],
      [50.85, 1535, 725, 1.20, "hold"],

      // 11: ZONE C LAUGH & CROUCH — Crisp `Hold (1.04x)` -> `0.55s Smooth Snap (1.36x)` -> `Hold` (ZERO 4.5s slow drift!)
      [51.35, 1465, 718, 1.04, "snap"],
      [53.05, 1465, 718, 1.04, "hold"],
      [53.60, 1495, 732, 1.36, "snap"],
      [56.00, 1495, 732, 1.36, "hold"],

      // 12A: Act-5 `drawCycleDiagram` Village Panorama (`0.90x`) -> 12B: SEAMLESS LOOP matching `00:00` (`1410, 1.24x`)!
      [56.62, 960, 675, 0.90, "whip"],
      [59.35, 960, 675, 0.90, "hold"],
      [60.00, 1410, 725, 1.24, "whip"],
      [62.5, 1410, 725, 1.24, "hold"],
    ],
  },
];

export function evaluateCameraTrack(time) {
  return evaluateTrack(CAMERA_TRACKS, time);
}
