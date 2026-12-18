import { evaluateTrack } from "../../../src/engine/camera_core.js";

/**
 * Unified 1-track continuous outdoor camera choreography for Episode 4
 * ("Ở Tây Nguyên, muốn vườn tiêu bền hai chục năm, ông bà lại đi trồng cây rừng").
 * Styled after ex1.mp4's documentary cutaway cadence:
 * Zero hard-cuts, alternating Wide <-> Mid <-> Deep-Root Close-up pacing,
 * bottom subtitle strip (y: 910..1060) always framed cleanly on deep basalt earth!
 */
export const CAMERA_TRACKS = [
  {
    name: "tay_nguyen_pepper_continuous",
    outdoor: true,
    start: 0.0,
    end: 68.5,
    keys: [
      // Seg 00: hook_paradox (0.00 -> 4.07) — Lush living muồng đen + pepper grove wide-mid
      [0.0, 960, 585, 0.94],
      [2.2, 1040, 575, 0.98],
      [4.0, 1090, 580, 0.96],
      // Seg 01: past_concrete (4.14 -> 7.73) — Flashback: bare cracked red earth + concrete pillars
      [5.2, 1140, 610, 0.9],
      [7.6, 1140, 605, 0.94],
      // Seg 02: past_collapse (7.73 -> 11.26) — Push in: hot sun baking concrete & shriveling roots
      [8.9, 1140, 615, 1.14],
      [11.2, 1140, 645, 1.24],
      // Seg 03: past_disease (11.31 -> 15.20) — Monsoon flood & Phytophthora root-rot collapse
      [12.7, 1140, 655, 1.18],
      [15.1, 1100, 625, 1.02],
      // Seg 04: restore_plant (15.36 -> 19.22) — Ông replaces concrete with living muồng đen!
      [16.6, 1120, 600, 0.96],
      [19.1, 1140, 595, 1.04],
      // Seg 05: mech_taproot (19.29 -> 23.59) — Deep cutaway zoom on taproot drilling into aquifer (clear sky above canopy for title!)
      [20.4, 1140, 755, 1.24],
      [23.4, 1140, 762, 1.28],
      // Seg 06: mech_shade (23.66 -> 27.51) — Rise up to feathery muồng canopy shading glossy vine
      [24.9, 1140, 560, 1.08],
      [27.4, 1140, 575, 1.12],
      // Seg 07: mech_mulch (27.51 -> 31.06) — Fluttering leaves -> nitrogen mulch + earthworms!
      [28.8, 1140, 695, 1.26],
      [30.9, 1140, 705, 1.3],
      // Seg 08: mech_microbe (31.04 -> 34.20) — Magnifying HUD: beneficial microbes chase fungus!
      [32.1, 1140, 655, 1.16],
      [34.1, 1180, 645, 1.14],
      // Seg 09: mech_grass (34.28 -> 37.66) — Bà tends lush low emerald grass cover on red basalt
      [35.4, 1340, 625, 1.06],
      [37.5, 1300, 620, 1.04],
      // Seg 10: balance_risk (37.73 -> 41.31) — Overgrown dark canopy + Light/Humidity Gauge HUD
      [38.8, 1140, 560, 0.98],
      [41.2, 1170, 565, 1.0],
      // Seg 11: balance_wrong_cut (41.38 -> 44.55) — Glide right to Pillar #5 bald-cut shock demo!
      [42.5, 1740, 590, 1.18],
      [44.4, 1740, 595, 1.22],
      // Seg 12: balance_prune (44.62 -> 48.11) — Glide cleanly to hero Pillar #3: Ông prunes leaving crown!
      [45.5, 1140, 545, 1.08],
      [47.0, 1140, 535, 1.12],
      [48.0, 1140, 545, 1.08],
      // Seg 13: balance_return (48.31 -> 51.61) — Pruned branches drop down to mulch & nourish roots!
      [49.5, 1140, 665, 1.2],
      [51.5, 1180, 655, 1.16],
      // Seg 14: value_export (51.79 -> 55.26) — Crossed-out pesticide + ruby pepper baskets + export!
      [52.8, 1440, 615, 1.08],
      [55.1, 1480, 610, 1.12],
      // Seg 15: value_storm (55.26 -> 58.68) — Wide highland windbreak shielding garden from storm!
      [56.2, 1280, 585, 0.84],
      [58.5, 1340, 585, 0.86],
      // Seg 16: ending_poetic (58.75 -> 62.06) — Warm dusk pan right to veranda cottage tea & crickets!
      [59.8, 2035, 610, 1.14],
      [62.0, 2015, 605, 1.1],
      // Seg 17: ending_proverb (62.11 -> 67.87) — Serene golden-dusk wide pull showcasing living grove!
      [63.8, 1720, 575, 0.88],
      [66.2, 1560, 560, 0.82],
      [68.5, 1520, 558, 0.82],
    ],
  },
];

export function evaluateCameraTrack(time) {
  return evaluateTrack(CAMERA_TRACKS, time);
}
