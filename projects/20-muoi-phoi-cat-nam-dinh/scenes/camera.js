import { evaluateTrack } from "../../../src/engine/camera_core.js";

/**
 * Episode 20 V2: Nghề Làm Muối Phơi Cát Nam Định (58.44s)
 * - Upgraded with 4+ crisp `Hold -> Smooth Snap (1.42x–1.52x)` Emotional Close-Ups:
 *   #1 (`05.1s`): Dual coconut-ladle seawater watering (`1.44x`)
 *   #2 (`42.5s`): Seated smug Ông sipping tea inside shelter vs Bà warning (`1.42x`)
 *   #3 (`45.2s`): Downpour melting white salt pyramid (`1.46x`)
 *   #4 (`51.5s`): Crouched sad Ông mourning empty puddle (`1.44x`) after wide giant-tarp action (`1.00x`)!
 */
export const CAMERA_TRACKS = [
  {
    name: "nam_dinh_sand_salt_field",
    outdoor: true,
    start: 0.0,
    end: 59.5,
    keys: [
      // 00A: Hook START — Sparkling Snow-White Salt Pyramid (1.24x) -> Whip-Pan LEFT to Black Sand Yard!
      [0.0, 1365, 725, 1.24, "hold"],
      [1.75, 1365, 725, 1.24, "hold"],
      [2.38, 415, 725, 1.18, "whip"],
      [4.55, 415, 725, 1.18, "hold"],

      // 01: ZONE A — Close-up #1 (`1.44x`): BOTH Ông & Bà watering black sand with coconut ladles!
      [5.12, 405, 735, 1.44, "snap"],
      [8.10, 405, 735, 1.44, "hold"],

      // 02 & 03: Dedicated Stage 2 Macro Black Sand Solar Oven (`8.20–15.30s`)
      [8.70, 420, 720, 1.16, "snap"],
      [11.60, 420, 720, 1.16, "hold"],
      [12.18, 460, 720, 1.46, "snap"],
      [15.20, 460, 720, 1.46, "hold"],

      // 04: ZONE B — Whip to Sedge-Lined Filter Box (`chạt lọc`): Ông on step-stool pouring salty sand FROM ABOVE! (1.18x)
      [15.80, 915, 715, 1.18, "whip"],
      [18.45, 915, 715, 1.18, "hold"],

      // 05 & 06: Dedicated Stage 3 Macro Filter Box Cutaway (`18.55–25.95s`)
      [19.02, 920, 725, 1.52, "snap"],
      [22.30, 920, 725, 1.52, "hold"],
      [22.88, 920, 715, 1.22, "snap"],
      [25.90, 920, 715, 1.22, "hold"],

      // 07 & 08: Dedicated Stage 4 Macro Egg-Float Salinity Test (`26.00–32.25s`)
      [26.48, 955, 725, 1.46, "snap"],
      [29.30, 955, 725, 1.46, "hold"],
      [29.88, 955, 725, 1.24, "snap"],
      [32.20, 955, 725, 1.24, "hold"],

      // 09: ZONE C — Whip right to Drying Pan: Brine pour -> Scorching Sun Steam & Salt Pyramid! (1.18x -> 1.38x)
      [32.82, 1365, 725, 1.18, "whip"],
      [34.55, 1365, 725, 1.18, "hold"],
      [35.12, 1365, 725, 1.38, "snap"],
      [36.75, 1365, 725, 1.38, "hold"],

      // 10: ZONE A — Whip left to reusing clean washed black sand back on field (1.16x)
      [37.42, 435, 720, 1.16, "whip"],
      [40.65, 435, 720, 1.16, "hold"],

      // 11: ZONE C TWIST SETUP — Wide storm clouds (`1.08x`) -> Close-Up #2 (`1.30x`, x=1425) keeping BOTH warning Bà AND Seated Tea Ông cleanly in frame!
      [41.25, 1370, 715, 1.08, "whip"],
      [42.20, 1370, 715, 1.08, "hold"],
      [42.78, 1425, 728, 1.30, "snap"],
      [44.65, 1425, 728, 1.30, "hold"],

      // 12: ZONE C DOWNPOUR MELTDOWN — Punch-in (`1.44x`, x=1380) onto White Salt Pyramid melting in heavy downpour!
      [45.20, 1380, 722, 1.44, "snap"],
      [48.75, 1380, 722, 1.44, "hold"],

      // 13: ZONE C GIANT TARP & CROUCHED ÔNG — Wide (`1.00x`, `x=1275`) giant blue tarp pull -> Close-Up #4 (`1.34x`, `x=1365`) showing laughing Bà + neighbor & crouched mourning Ông!
      [49.30, 1275, 715, 1.00, "snap"],
      [50.90, 1275, 715, 1.00, "hold"],
      [51.48, 1365, 732, 1.34, "snap"],
      [53.30, 1365, 732, 1.34, "hold"],

      // 14A: Act-5 `drawCycleDiagram` Coastal Panorama (0.90x) -> 14B: SEAMLESS LOOP matching `00:00` (`1365, 1.24x`)!
      [53.92, 920, 675, 0.90, "whip"],
      [56.40, 920, 675, 0.90, "hold"],
      [57.02, 1365, 725, 1.24, "whip"],
      [59.5, 1365, 725, 1.24, "hold"],
    ],
  },
];

export function evaluateCameraTrack(time) {
  return evaluateTrack(CAMERA_TRACKS, time);
}
