import { BaseTimeline, getWordTime } from "../../../src/engine/timeline_core.js";

/**
 * Episode 11: Top Kinetic Titles (NO bottom subtitles).
 * Every title beat is strictly <= 3.9s (never hangs > 4.2s) and stays
 * high in the clean sky (y: 164 when magnifier/gauge below, else y: 218).
 */
function buildTitleBeats(seg) {
  const s = seg.start;
  const e = seg.end;

  switch (seg.sceneKey) {
    case "hook_ten_buds":
      return [
        {
          text: "10 TRÁI NON!",
          start: s + 0.35,
          end: Math.min(e - 0.05, s + 3.1),
          color: "#FFCA28",
          y: 215,
          tilt: -0.025,
        },
      ];

    case "hook_snip_one":
      return [
        {
          text: "CẮT SẠCH — CHỪA 1 TRÁI!",
          start: Math.max(s + 0.1, getWordTime(seg, "kéo", 0.2)),
          end: e - 0.04,
          color: "#FF5252",
          y: 215,
          tilt: 0.025,
        },
      ];

    case "world_cutaway":
      return [
        {
          text: "TÍNH KỸ TỪ GỐC TỚI NGỌN",
          start: s + 0.55,
          end: e - 0.06,
          color: "#4FC3F7",
          y: 210,
          tilt: 0,
        },
      ];

    case "dawn_pollinate":
      return [
        {
          text: "CHẤM HOA TỜ MỜ SÁNG",
          start: s + 0.55,
          end: e - 0.08,
          color: "#FFD54F",
          y: 162, // Raised above pollination magnifier
          tilt: -0.015,
        },
      ];

    case "select_mid_fruit":
      return [
        {
          text: "TUYỂN TRÁI GIỮA DÂY!",
          start: s + 0.35,
          end: e - 0.05,
          color: "#A5D6A7",
          y: 212,
          tilt: 0.02,
        },
      ];

    case "focus_nutrients":
      return [
        {
          text: "DỒN SẠCH VÔ 1 TRÁI!",
          start: s + 0.45,
          end: e - 0.06,
          color: "#FFCA28",
          y: 212,
          tilt: -0.02,
        },
      ];

    case "twist_keep_five":
      return [
        {
          text: "ÔNG LÉN CHỪA 5 TRÁI!",
          start: s + 0.45,
          end: e - 0.05,
          color: "#FFB74D",
          y: 212,
          tilt: 0.025,
        },
      ];

    case "twist_tiny_bland":
      return [
        {
          text: "NHỎ XÍU · NHẠT THẾCH!",
          start: s + 0.2,
          end: e - 0.05,
          color: "#EF5350",
          y: 212,
          tilt: -0.03,
        },
      ];

    case "straw_nest":
      return [
        {
          text: "KÊ Ổ RƠM CHỐNG ÚNG",
          start: s + 0.75,
          end: e - 0.06,
          color: "#FFE082",
          y: 214,
          tilt: 0.015,
        },
      ];

    case "rotate_melon":
      return [
        {
          text: "TRỞ MẶT CHO XANH ĐỀU",
          start: s + 0.35,
          end: e - 0.05,
          color: "#81C784",
          y: 214,
          tilt: -0.015,
        },
      ];

    case "cutoff_water":
      return [
        {
          text: "TUẦN CUỐI: KHÓA NƯỚC!",
          start: s + 0.45,
          end: e - 0.05,
          color: "#FF7043",
          y: 210,
          tilt: 0.025,
        },
      ];

    case "sugar_concentrate":
      return [
        {
          text: "KHÁT NƯỚC → NGỌT LỊM!",
          start: s + 0.35,
          end: e - 0.06,
          color: "#FF5252",
          y: 162, // Raised above Brix dial gauge
          tilt: -0.02,
        },
      ];

    case "twist_secret_water": {
      const splitT = s + 2.75;
      return [
        {
          text: "28 TẾT: ĐẤT KHÔ...",
          start: s + 0.3,
          end: splitT - 0.06,
          color: "#FFD54F",
          y: 212,
          tilt: -0.015,
        },
        {
          text: "ÔNG LÉN TƯỚI ĐẪM!",
          start: splitT,
          end: e - 0.06,
          color: "#4FC3F7",
          y: 212,
          tilt: 0.03,
        },
      ];
    }

    case "twist_melon_crack": {
      const boomT = getWordTime(seg, "bụp", 0.62);
      return [
        {
          text: "VỎ CĂNG HẾT CỠ...",
          start: s + 0.15,
          end: boomT - 0.06,
          color: "#FFB74D",
          y: 212,
          tilt: -0.02,
        },
        {
          text: "BỤP! NỨT TOÁC!",
          start: boomT,
          end: e - 0.04,
          color: "#FF1744",
          y: 215,
          tilt: 0.035,
        },
      ];
    }

    case "knock_and_harvest": {
      const cutT = getWordTime(seg, "cắt", 0.56);
      return [
        {
          text: "GÕ NGHE BỘP BỘP!",
          start: s + 0.1,
          end: cutT - 0.06,
          color: "#A5D6A7",
          y: 212,
          tilt: -0.02,
        },
        {
          text: "CHỪA CUỐNG CHƯNG TẾT!",
          start: cutT,
          end: e - 0.05,
          color: "#FFCA28",
          y: 212,
          tilt: 0.02,
        },
      ];
    }

    case "closing_wisdom":
      return [
        {
          text: "CẮT BỚT LÒNG THAM!",
          start: s + 0.35,
          end: e - 0.06,
          color: "#FFCA28",
          y: 192,
          tilt: 0,
        },
      ];

    case "closing_loop":
      return [
        {
          text: "CHỪA ÍT MÀ CHẮC ĂN!",
          start: s + 0.1,
          end: e + 0.25,
          color: "#81C784",
          y: 215,
          tilt: -0.015,
        },
      ];

    default:
      return [];
  }
}

export class Timeline extends BaseTimeline {
  constructor(data) {
    super(data, buildTitleBeats);
  }
}
