import { BaseTimeline, getWordTime } from "../../../src/engine/timeline_core.js";

function buildTitleBeats(seg) {
  const s = seg.start;
  const e = seg.end;
  switch (seg.sceneKey) {
    case "hook_pig": {
      const tHeo = getWordTime(seg, "lời", 0.52);
      return [
        {
          text: "LÀM ĐẬU PHỤ",
          start: s + 0.06,
          end: tHeo - 0.04,
          color: "#FFF6CC",
          y: 222,
          tilt: -1.8,
        },
        {
          text: "LỜI Ở CON HEO!",
          start: tHeo,
          end: e + 0.1,
          color: "#FFE26A",
          y: 222,
          tilt: 2.2,
        },
      ];
    }
    case "grind_boil": {
      const tLoc = getWordTime(seg, "bà", 0.56);
      return [
        {
          text: "GÀ CHƯA GÁY!",
          start: s - 0.18,
          end: tLoc - 0.04,
          color: "#FFE26A",
          y: 215,
          tilt: -1.8,
        },
        {
          text: "LỌC SỮA · ĐUN SÔI",
          start: tLoc,
          end: e - 0.03,
          color: "#FFF6CC",
          y: 215,
          tilt: 1.8,
        },
      ];
    }
    case "curdle_press": {
      return [
        {
          text: "RÓT NƯỚC CHUA!",
          start: s - 0.34,
          end: 6.96,
          color: "#FFE26A",
          y: 215,
          tilt: -1.8,
        },
        {
          text: "ĐÔNG LẠI!",
          start: 7.0,
          end: 7.72,
          color: "#A9F078",
          y: 215,
          tilt: 2.2,
        },
        {
          text: "ÉP THÀNH ĐẬU!",
          start: 7.78,
          end: e - 0.03,
          color: "#8BE9FF",
          y: 215,
          tilt: -1.8,
        },
      ];
    }
    case "thin_margin":
      return [
        {
          text: "LỜI CHẲNG MẤY!",
          start: getWordTime(seg, "trừ", 0.2),
          end: e - 0.03,
          color: "#FF6B4A",
          y: 162,
          tilt: -2.0,
        },
      ];
    case "okara_pile": {
      const tHoi = getWordTime(seg, "chua", 0.65);
      return [
        {
          text: "ĐỐNG BÃ ĐẬU",
          start: getWordTime(seg, "đống", 0.14),
          end: tHoi - 0.03,
          color: "#FFE26A",
          y: 222,
          tilt: -1.8,
        },
        {
          text: "CHUA HÔI CẢ NHÀ!",
          start: tHoi,
          end: e - 0.03,
          color: "#C4EB68",
          y: 222,
          tilt: 2.0,
        },
      ];
    }
    case "raw_bellyache": {
      const tDau = getWordTime(seg, "cả", 0.7) - 0.12;
      return [
        {
          text: "XÚC BÃ SỐNG!",
          start: getWordTime(seg, "xúc", 0.12),
          end: tDau - 0.04,
          color: "#FFE26A",
          y: 220,
          tilt: -1.8,
        },
        {
          text: "CẢ CHUỒNG ĐAU BỤNG!",
          start: tDau,
          end: e - 0.03,
          color: "#FF4D42",
          y: 215,
          tilt: 2.2,
        },
      ];
    }
    case "cook_mix":
      return [
        {
          text: "NẤU CHÍN · TRỘN CÁM!",
          start: s + 0.04,
          end: e - 0.03,
          color: "#A9F078",
          y: 222,
          tilt: -1.8,
        },
      ];
    case "pigs_profit": {
      const tTien = getWordTime(seg, "bán", 0.52);
      return [
        {
          text: "HEO LỚN PHỔNG!",
          start: s + 0.04,
          end: tTien - 0.04,
          color: "#FFA6B8",
          y: 222,
          tilt: -1.8,
        },
        {
          text: "MỚI THẤY TIỀN!",
          start: tTien,
          end: e - 0.03,
          color: "#7BF588",
          y: 222,
          tilt: 2.2,
        },
      ];
    }
    case "greedy_expand":
      return [
        {
          text: "NUÔI THÊM CHUỒNG!",
          start: s + 0.03,
          end: e - 0.03,
          color: "#FFE26A",
          y: 222,
          tilt: 2.4,
        },
      ];
    case "manure_ditch": {
      const tDen = getWordTime(seg, "đen", 0.68) - 0.16;
      return [
        {
          text: "HÔI CẢ XÓM!",
          start: getWordTime(seg, "hôi", 0.42),
          end: tDen - 0.04,
          color: "#C4EB68",
          y: 222,
          tilt: -2.0,
        },
        {
          text: "ĐEN CẢ MƯƠNG!",
          start: tDen,
          end: e - 0.03,
          color: "#FF5252",
          y: 222,
          tilt: 2.0,
        },
      ];
    }
    case "kids_dig_biogas":
      return [
        {
          text: "CON CHÁU ĐÀO HẦM!",
          start: s + 0.06,
          end: e - 0.03,
          color: "#A9F078",
          y: 222,
          tilt: -1.8,
        },
      ];
    case "biogas_bacteria": {
      // Bold, bright, NEVER faded! Starts promptly on "vi khuẩn" and switches cleanly to "RA KHÍ ĐỐT!"
      const tKhi = getWordTime(seg, "nhả", 0.72);
      return [
        {
          text: "VI KHUẨN ĂN PHÂN",
          start: s + 0.08,
          end: tKhi - 0.04,
          color: "#8CF5B8",
          y: 215,
          tilt: -1.6,
        },
        {
          text: "RA KHÍ ĐỐT!",
          start: tKhi,
          end: e - 0.03,
          color: "#FFE26A",
          y: 215,
          tilt: 2.0,
        },
      ];
    }
    case "blue_flame": {
      const tDo = getWordTime(seg, "đỡ", 0.66);
      return [
        {
          text: "LỬA XANH LÈ!",
          start: getWordTime(seg, "lửa", 0.36),
          end: tDo - 0.04,
          color: "#8BE9FF",
          y: 220,
          tilt: -1.8,
        },
        {
          text: "ĐỠ TIỀN CỦI!",
          start: tDo,
          end: e - 0.03,
          color: "#7BF588",
          y: 220,
          tilt: 2.0,
        },
      ];
    }
    case "cook_tomorrow": {
      const tChinh = getWordTime(seg, "chính", 0.44);
      return [
        {
          text: "LỬA ĐÓ NẤU GÌ?",
          start: s + 0.04,
          end: tChinh - 0.04,
          color: "#FFE26A",
          y: 162,
          tilt: 2.0,
        },
        {
          text: "NẤU LẠI NỒI ĐẬU!",
          start: tChinh,
          end: e - 0.03,
          color: "#A9F078",
          y: 215,
          tilt: -1.8,
        },
      ];
    }
    case "closed_loop":
      return [
        {
          text: "KHÔNG BỎ THỨ GÌ!",
          start: s + 0.06,
          end: e + 0.9,
          color: "#A9F078",
          y: 168,
          tilt: 1.6,
        },
      ];
    case "zero_waste":
      return [];
    case "swine_fever": {
      const tTrong = getWordTime(seg, "chuồng", 0.58);
      return [
        {
          text: "DỊCH TẢ HEO!",
          start: s + 0.04,
          end: tTrong - 0.04,
          color: "#FF5252",
          y: 218,
          tilt: -2.0,
        },
        {
          text: "CHUỒNG TRỐNG TRƠN!",
          start: tTrong,
          end: e - 0.03,
          color: "#FF4D42",
          y: 218,
          tilt: 2.2,
        },
      ];
    }
    case "carry_tofu":
      return [
        {
          text: "GÁNH ĐẬU NUÔI NHÀ!",
          start: s + 0.04,
          end: e - 0.03,
          color: "#FFE26A",
          y: 222,
          tilt: 1.8,
        },
      ];
    case "final_wisdom":
      return [
        {
          text: "ĐỪNG BỎ NGHỀ!",
          start: s + 0.04,
          end: e - 0.04,
          color: "#A9F078",
          y: 222,
          tilt: -1.8,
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
