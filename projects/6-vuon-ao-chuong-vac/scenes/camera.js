import { evaluateTrack } from "../../../src/engine/camera_core.js";

/**
 * Dynamic multi-scale outdoor camera choreography for Episode 6 (Natural-Pace 77.714s VAC Homestead)
 * Upgraded per feedback.md:
 * - 5 distinct smooth zoom-ins (`1.24x` hook dig, `1.52x` wheelbarrow dump -> `1.48x` gasping fish,
 *   `1.40x` biogas blue flame, `1.54x` raw veggie warning, `1.28x` pig fever crisis)
 * - Generous right-margin framing so Ông is NEVER clipped at frame edges
 * - Invisible seamless loop returning cleanly to exact Frame 0 (`2110, 632, 1.12x`)!
 */
export const CAMERA_TRACKS = [
  {
    name: "vac_homestead_natural",
    outdoor: true,
    start: 0.0,
    end: 78.2,
    keys: [
      // Seg 00: hook_dig (0.00 -> 4.03) — Zoom 1.24x on Ông shoveling low earth clods to build house mound!
      [0.0, 2110, 632, 1.12],
      [1.35, 2245, 628, 1.24],
      [3.35, 2320, 620, 1.16],
      [4.25, 2290, 618, 1.1],
      // Seg 01: rain_pond (4.52 -> 8.08) — Rain clouds fill dug pit -> Ông happily releases fish!
      [5.2, 2020, 624, 1.04],
      [6.85, 2005, 630, 1.16],
      [8.05, 2015, 630, 1.22],
      // Seg 02: feed_cost (8.56 -> 10.67) — Close-Mid Ông lamenting expensive fish feed!
      [9.1, 2215, 620, 1.38],
      [10.6, 2195, 622, 1.34],
      // Seg 03: pig_manure (11.34 -> 15.37) — Pan to Pigsty & manure -> glide back to pond!
      [12.0, 1485, 620, 1.24],
      [13.45, 1555, 622, 1.2],
      [15.1, 1915, 634, 1.12],
      // Seg 04: food_chain (15.32 -> 20.28) — Smooth push-in behind live 3-phase Process Magnifier!
      [16.1, 1975, 646, 1.04],
      [18.1, 1975, 650, 1.22],
      [20.1, 1935, 648, 1.32],
      // Seg 05: greedy_dump (20.74 -> 22.49) — ZOOM CLOSE-UP (1.52x) Ông dumping entire wheelbarrow into pond!
      [21.1, 1790, 634, 1.44],
      [22.35, 1805, 636, 1.52],
      // Seg 06: fish_gasp (22.90 -> 25.44) — ZOOM CLOSE-UP (1.48x) on 5 vertical nose-up gasping fish!
      [23.45, 1975, 650, 1.46],
      [25.3, 1975, 652, 1.48],
      // Seg 07: night_algae (25.44 -> 29.60) — Day -> Starry Night + FULL Ông unclipped on right bank!
      [26.1, 2048, 636, 1.18],
      [29.4, 2048, 638, 1.22],
      // Seg 08: rot_deplete (29.60 -> 33.07) — Push-in (1.36x) before dawn keeping FULL Ông unclipped!
      [30.6, 2048, 652, 1.32],
      [32.85, 2048, 654, 1.36],
      // Seg 09: rescue_pump (33.02 -> 36.89) — Bright daylight rescue: blue hose pumping fresh oxygenated water!
      [33.9, 2065, 630, 1.18],
      [36.6, 2050, 630, 1.22],
      // Seg 10: biogas_in (36.84 -> 41.15) — Pan to Pigsty thick stink cloud + Bà channeling waste into dome!
      [37.9, 1525, 632, 1.24],
      [39.6, 1465, 648, 1.16],
      [40.95, 1345, 678, 1.16],
      // Seg 11: biogas_stove (41.10 -> 44.81) — ZOOM (1.40x) keeping BOTH blue stove flame AND full brick dome cleanly ABOVE subtitle strip!
      [42.0, 1160, 775, 1.36],
      [44.65, 1145, 775, 1.4],
      // Seg 12: water_corn (44.76 -> 50.12) — Glide left along effluent pipe to Settling Pit & Bà watering Cornfield!
      [46.0, 885, 656, 1.14],
      [48.0, 645, 622, 1.18],
      [49.95, 625, 622, 1.22],
      // Seg 13: warn_raw (50.12 -> 52.01) — WARNING CLOSE-UP (1.54x) on fresh lettuce bed & slamming red stamp!
      [50.6, 610, 632, 1.5],
      [51.9, 610, 632, 1.54],
      // Seg 14: grass_carp (52.01 -> 57.93) — Lush garden grass -> Ông tossing grass from hand to Grass Carp!
      [53.0, 760, 625, 1.2],
      [54.6, 1955, 646, 1.12],
      [57.6, 1965, 650, 1.28],
      // Seg 15: drain_mud (57.88 -> 61.93) — Wide drained pond black mud + Ông shoveling -> Corn roots fertilized!
      [58.6, 2060, 638, 0.98],
      [60.2, 2065, 642, 1.16],
      [61.0, 515, 622, 1.14],
      [62.1, 505, 622, 1.18],
      // Seg 16: back_to_pig (62.66 -> 65.54) — Bà rhythmically tossing banana stalks & vines into pig trough!
      [63.5, 1435, 622, 1.24],
      [65.4, 1445, 622, 1.28],
      // Seg 17: vac_cycle (65.98 -> 68.44) — WIDE establishing homestead behind animated 3-node VAC Cycle!
      [66.6, 1365, 612, 0.82],
      [68.3, 1385, 612, 0.84],
      // Seg 18: not_auto (68.82 -> 73.98) — Full Ông tending pond -> Zoom 1.28x sick fever pigs + crimson jam!
      [70.1, 2048, 626, 1.18],
      [72.0, 1455, 624, 1.24],
      [73.8, 1455, 622, 1.28],
      // Seg 19: seamless_loop (74.50 -> 77.71) — Bright daylight homestead -> seamless loop back to Frame 0 (2110, 632, 1.12x)!
      [75.1, 1740, 610, 0.8],
      [76.55, 2110, 632, 1.12],
      [78.2, 2110, 632, 1.12],
    ],
  },
];

export function evaluateCameraTrack(time) {
  return evaluateTrack(CAMERA_TRACKS, time);
}
