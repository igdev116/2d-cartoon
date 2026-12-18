import { evaluateTrack } from "../../../src/engine/camera_core.js";

/**
 * Episode 7 — Tỏi Lý Sơn: Unified Outdoor Island Cutaway (WORLD_W = 2600, GROUND_Y = 740)
 * Dynamic shot-scale rhythm: NO stretch > 4.5s locked in the same scale (|dx| >= 160 or |dz| >= 0.14).
 * Strictly continuous outdoor track (0 hard cuts / 0 teleports) with clean deep-earth subtitle zone.
 */
export const CAMERA_TRACKS = [
  {
    name: "ly_son_unified_island",
    outdoor: true,
    start: 0.0,
    end: 72.0,
    keys: [
      // S00 [0.00–4.48] Hook Pan: Ocean & Coral Beach -> Ông carrying & dumping coral sand on red field
      [0.00, 1620, 665, 1.04],
      [1.80, 1400, 665, 1.14],
      [3.50, 1140, 665, 1.24],
      [4.55, 1105, 665, 1.24],

      // S01 [4.88–7.54] Med-Close Reaction: Ông puzzled next to salty sand pile (|dz| = +0.20!)
      [5.40, 1085, 652, 1.44],
      [7.45, 1095, 655, 1.42],

      // S02 [8.04–10.74] Establishing Wide Cutaway: Toàn cảnh ruộng 2 tầng + núi Thới Lới + biển
      [8.30, 1245, 648, 0.82],
      [10.65, 1215, 648, 0.84],

      // S03 [11.20–13.92] Deep Close-up #1: Tầng đất đỏ núi lửa giàu khoáng nuôi rễ
      [11.45, 920, 742, 1.74],
      [13.85, 945, 740, 1.72],

      // S04 [14.36–17.24] Med-Close: Lớp cát trắng san hô dày chừng hai phân + thước ~2 PHÂN (|dz| = -0.34!)
      [14.65, 1015, 700, 1.38],
      [17.15, 1005, 700, 1.38],

      // S05 [17.74–21.72] Hero Close-up #2: Đất đỏ trần hút nắng nóng hầm + Thermometer đỏ rực (|dz| = +0.26!)
      [18.00, 872, 690, 1.64],
      [21.65, 872, 692, 1.66],

      // S06 [22.20–25.02] Medium: Cát trắng phủ lên phản nắng mát rượi + Thermometer tụt xanh (|dz| = -0.36!)
      [22.55, 955, 678, 1.30],
      [24.95, 965, 678, 1.28],

      // S07 [25.49–28.98] Med-Close: Mưa xuống cát thoát nước nhanh, củ tỏi phình trắng tròn
      [25.75, 1030, 682, 1.44],
      [28.90, 1045, 685, 1.46],

      // S08 [29.40–32.80] Med-Wide: Kính lúp cơ chế vi mô khoáng núi lửa + vỏ san hô
      [29.65, 1060, 635, 1.04],
      [32.75, 1075, 635, 1.04],

      // S09 [33.22–36.50] Medium Pan: Ông ham nhanh xúc cát biển ướt đổ thẳng vô luống phải
      [33.45, 1435, 665, 1.22],
      [35.20, 1345, 665, 1.26],
      [36.45, 1335, 668, 1.28],

      // S10 [36.88–40.22] Close-up #3: Muối rút ngược nước, rễ cháy đen, lá tỏi vàng rụi xoăn tít
      [37.20, 1325, 712, 1.64],
      [39.95, 1320, 702, 1.60],

      // S11 [40.74–44.42] Medium: Pan sang sân rửa cát — Bà phơi mưa xả nước ngọt nhạt mặn
      [41.20, 560, 658, 1.20],
      [44.30, 550, 658, 1.22],

      // S12 [44.92–48.66] Wide Pan: Cào cát cũ -> kéo ra biển thấy ghe hút cát mới về thay
      [45.30, 1060, 650, 0.94],
      [46.85, 1360, 652, 0.92],
      [48.55, 1620, 662, 1.02],

      // S13 [48.94–52.96] Med-Close Biển: San hô cạn, sóng ngoạm sát bờ, đóng mộc CẤM HÚT CÁT!
      [49.40, 1735, 682, 1.26],
      [51.40, 1690, 678, 1.28],
      [52.90, 1675, 675, 1.26],

      // S14 [53.40–56.30] Medium: Trở lại sân rửa — Ông bà sàng lọc rửa cát cũ xài lại cho bền biển
      [53.85, 535, 658, 1.22],
      [56.20, 545, 658, 1.20],

      // S15 [56.74–59.82] Close-up #4: Gió chướng — củ tỏi dồn hết nhựa vô đúng 1 tép tròn vo
      [57.15, 1320, 718, 1.74],
      [59.75, 1320, 722, 1.78],

      // S16 [60.26–65.12] Reaction Close-up (Ông méo mặt) -> Joyous Two-Shot (Bà cười ngất 5X!)
      [60.55, 1205, 646, 1.48],
      [61.55, 1215, 646, 1.46],
      [62.40, 1265, 645, 1.20],
      [65.05, 1265, 645, 1.18],

      // S17 [65.64–71.24] Grand Pull-out Establishing Wide Finale: Nắng biển rực rỡ — Núi + Ruộng + Biển & San hô!
      [66.10, 1210, 646, 0.98],
      [68.70, 1295, 645, 0.85],
      [71.24, 1345, 645, 0.78],
    ],
  },
];

export function evaluateCameraTrack(time) {
  return evaluateTrack(CAMERA_TRACKS, time);
}
