import { evaluateTrack } from "../../../src/engine/camera_core.js";

/**
 * Unified 1-track continuous outdoor camera choreography for Episode 2
 * ("Vườn cam miền Tây: muốn sạch sâu, ông bà lại rước kiến vàng").
 * Zero hard cuts, continuous Wide <-> Mid <-> Close-up pacing,
 * and seamless loop returning to exact opening framing (455, 620, 1.18).
 */
export const CAMERA_TRACKS = [
  {
    name: "orchard_continuous",
    outdoor: true,
    start: 0.0,
    end: 65.5,
    keys: [
      // Hồi 1: Hook — Ông carrying sprayer toward Tree 1, Bà snatches it
      [0.0, 455, 620, 1.18],
      [1.65, 445, 615, 1.28],
      [2.75, 470, 610, 1.22],
      // Hook Nest — Glide to glossy oranges & woven weaver-ant nest on Tree 1 (camY raised so subtitle sits cleanly on pure brown soil!)
      [3.7, 625, 608, 1.36],
      [5.75, 685, 586, 1.42],
      [6.95, 700, 582, 1.44],
      // Hồi 2: Unified Wide Orchard Cutaway (Tree 1 + Ditch 1 + Sky-Bridge 1 + Tree 2)
      [7.45, 1015, 615, 0.78],
      [10.2, 1135, 595, 0.84],
      [11.65, 1210, 575, 0.92],
      // Setup Army — Tight close-up on hero leaf nest on Tree 2
      [12.2, 1365, 465, 1.66],
      [13.95, 1365, 455, 1.78],
      // Hồi 3: Mechanism & Micro Magnifying HUD over Tree 2
      [14.55, 1380, 505, 1.24],
      [17.2, 1395, 510, 1.28],
      [19.2, 1420, 515, 1.3],
      [21.8, 1325, 535, 1.32],
      [24.5, 1355, 535, 1.42],
      [27.8, 1385, 540, 1.36],
      // Tech Bridge — Ông builds Sky-Bridge #2 across Ditch #2 (Tree 2 -> Tree 3)
      [28.5, 1610, 610, 1.04],
      [30.35, 1755, 565, 0.94],
      [31.55, 1730, 570, 0.98],
      // Tech Bait — Gentle monsoon rain, Bà hangs fish bait on Tree 2
      [32.15, 1545, 595, 1.15],
      [34.7, 1575, 585, 1.22],
      // Hồi 4: Twists & Comedy Gags
      // Twist Intro — Rain clears, Bà warns Ông
      [35.3, 1720, 620, 1.12],
      [38.2, 1810, 615, 1.06],
      // Twist War — Ông hangs foreign nest on Tree 3 -> two colonies brawl
      [39.35, 2110, 565, 1.15],
      [41.45, 2165, 495, 1.48],
      [43.3, 2155, 500, 1.44],
      // Twist Pesticide — Warning cloud thought-bubble next to Ông
      [43.7, 2065, 585, 1.16],
      [46.65, 2085, 585, 1.14],
      // Twist Harvest — Ông climbs ladder on Tree 3, forgets green wind-oil bottle
      [47.25, 2105, 605, 1.14],
      [49.55, 2050, 650, 1.32],
      [50.85, 2075, 610, 1.24],
      // Twist Bite & Splash — Ants chase Ông off ladder into Ditch #2!
      [51.45, 2085, 575, 1.22],
      [52.8, 1985, 615, 1.16],
      [53.65, 1885, 680, 1.24],
      [54.55, 1875, 675, 1.2],
      // Twist Reaction — Bà chuckles on bank, soaked Ông salutes hero ant
      [55.05, 1810, 645, 1.1],
      [57.35, 1795, 640, 1.06],
      // Hồi 5: Outro Cycle — Grand wide orchard framed cleanly below 4-node cycle diagram in sky
      [58.05, 1460, 495, 0.76],
      [61.35, 1340, 500, 0.78],
      // Outro Loop — Glide smoothly left back to exact opening shot
      [62.45, 740, 620, 0.98],
      [64.55, 455, 620, 1.18],
      [65.5, 455, 620, 1.18],
    ],
  },
];

export function evaluateCameraTrack(time) {
  return evaluateTrack(CAMERA_TRACKS, time);
}
