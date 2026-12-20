import { evaluateTrack } from "../../../src/engine/camera_core.js";

/**
 * Episode 19 V2: Multi-Stage Rượu Đế -> Hèm Nuôi Heo -> Hầm Biogas (64.76s)
 * - Hook opens squarely on Distillery Stove (`x=835`) -> Whip-Pan right (`1.05s->1.55s`) to Drunk Pigs (`x=1385`)!
 * - Seamless Loop at `63.1s->64.76s` snaps back to EXACT `00:00` Distillery Stove framing (`x=835, zoom=1.18x`)!
 * - Dedicated Cutaway Stages (Kitchen/Jar, Neighbor Fence, Sepia Flashback, Cost Table, Cash/Bottle Table) render crisp full-frame!
 * - Zero locked holds > 4.5s, 5+ Close-up phases (>= 1.44x), balanced 3-Zone outdoor variety!
 */
export const CAMERA_TRACKS = [
  {
    name: "ruou_de_biogas_v2",
    outdoor: true,
    start: 0.0,
    end: 65.5,
    keys: [
      // 00A: Hook START — Distillery Stove (`0.0–1.05s`) -> Whip-Pan RIGHT to Drunk Upside-Down Pigs (`1.05–2.95s`)!
      [0.0, 835, 725, 1.18, "hold"],
      [0.95, 835, 725, 1.18, "hold"],
      [1.52, 1385, 720, 1.24, "whip"],
      [3.05, 1385, 720, 1.24, "hold"],

      // 01 & 02: Dedicated Indoor Kitchen (`3.15–6.45s`) & Neighbor Fence (`6.45–8.95s`) — track smoothly positioned in Zone A
      [3.65, 420, 710, 1.16, "whip"],
      [6.35, 420, 710, 1.16, "hold"],
      [6.90, 480, 710, 1.44, "snap"],
      [8.85, 480, 710, 1.44, "hold"],

      // 03: ZONE B HERO MACRO CLOSE-UP #1 (1.58x!) — Cold-water condenser coil: smiling puffs shiver blue -> crystal drops!
      [9.42, 955, 725, 1.58, "whip"],
      [12.80, 955, 725, 1.58, "hold"],

      // 04 & 05: Dedicated Vintage Sepia Flashback (`12.95–18.75s`) — track parked in Zone A left
      [13.40, 260, 715, 1.16, "whip"],
      [16.50, 260, 715, 1.16, "hold"],
      [17.05, 290, 715, 1.38, "snap"],
      [18.70, 290, 715, 1.38, "hold"],

      // 06: ZONE B — Official GIẤY PHÉP NẤU RƯỢU — DUYỆT! cleanly right of condenser (1.22x)
      [19.25, 965, 715, 1.22, "whip"],
      [21.45, 965, 715, 1.22, "hold"],

      // 07: Dedicated Counter Table — Rice & Wood Cost Deduction + 1 Coin Magnifier (`21.60–24.20s`, 1.46x)
      [21.95, 520, 720, 1.46, "snap"],
      [24.10, 520, 720, 1.46, "hold"],

      // 08: ZONE C — Mini-Burst #1 (`27.0s / 27.5s`) Bà pouring steaming hèm into pig trough (1.16x)
      [24.75, 1385, 725, 1.16, "whip"],
      [28.15, 1385, 725, 1.16, "hold"],

      // 09: Drunk Upside-Down Pigs + Rooster sneaking into trough (`1.36x`)
      [28.70, 1430, 735, 1.36, "snap"],
      [31.55, 1430, 735, 1.36, "hold"],

      // 10: MIDNIGHT ROOSTER ON ROOFTOP (`1.12x`) — Huge full moon + crowing rooster on roof peak + Ông & Bà covering ears!
      [32.12, 1380, 685, 1.12, "snap"],
      [35.30, 1380, 685, 1.12, "hold"],

      // 11: ZONE B — Mini-Burst #2 (`37.6s / 38.1s`) Boiling hèm suitcase vapors + bran & greens falling in (1.26x)
      [35.92, 835, 690, 1.26, "whip"],
      [39.75, 835, 690, 1.26, "hold"],

      // 12: ZONE C — Bike-Pump `LỚN NHƯ THỔI!` Pig Inflation Gag (1.22x -> 1.44x)
      [40.25, 1385, 725, 1.44, "whip"],
      [41.55, 1385, 725, 1.44, "hold"],

      // 13 & 14: Dedicated Cash Mountain vs Sad Bottle Table (`41.65–47.55s`)
      [42.10, 520, 720, 1.18, "whip"],
      [44.25, 520, 720, 1.18, "hold"],
      [44.80, 640, 720, 1.46, "snap"],
      [47.45, 640, 720, 1.46, "hold"],

      // 15: ZONE C MACRO UNDERGROUND BIOGAS PIT (1.62x!) — Falling manure + spiky green bacteria + rising gas bubbles!
      [48.05, 1395, 920, 1.62, "whip"],
      [50.85, 1395, 920, 1.62, "hold"],

      // 16: ZONE B — True Multi-Layer BLUE FLAME inside hearth + Crossed-Out Firewood (1.28x — drops < 1.28x!)
      [51.48, 825, 765, 1.26, "whip"],
      [54.65, 825, 765, 1.26, "hold"],

      // 17A: ZONE C SWINE FEVER & GHOST EMPTY PEN (1.16x) -> 17B: MASKED LIME & ROOSTER BARRIER GATE (1.44x)
      [55.25, 1415, 720, 1.16, "whip"],
      [57.30, 1415, 720, 1.16, "hold"],
      [57.82, 1265, 725, 1.44, "snap"],
      [59.80, 1265, 725, 1.44, "hold"],

      // 18A: Act-5 `drawCycleDiagram` Panorama (0.90x) -> 18B: SEAMLESS LOOP matching EXACT `00:00` (`x=835, z=1.18x`)!
      [60.35, 1110, 665, 0.90, "whip"],
      [62.75, 1110, 665, 0.90, "hold"],
      [63.30, 835, 725, 1.18, "whip"],
      [65.5, 835, 725, 1.18, "hold"],
    ],
  },
];

export function evaluateCameraTrack(time) {
  return evaluateTrack(CAMERA_TRACKS, time);
}
