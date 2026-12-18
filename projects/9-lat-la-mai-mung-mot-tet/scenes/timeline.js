import { BaseTimeline, getWordTime } from "../../../src/engine/timeline_core.js";

function buildTitleBeats(seg) {
  const s = seg.start;
  const e = seg.end;
  switch (seg.sceneKey) {
    case "hook_pluck_leaves": {
      const tLat = getWordTime(seg, "lặt", 0.56);
      return [
        {
          text: "SÁNG MÙNG MỘT!",
          start: s + 0.06,
          end: tLat - 0.04,
          color: "#FFE26A",
          y: 205,
          tilt: -1.8,
        },
        {
          text: "LẶT SẠCH LÁ!",
          start: tLat,
          end: e - 0.03,
          color: "#A9F078",
          y: 205,
          tilt: 2.0,
        },
      ];
    }
    case "forest_dry_season": {
      const tTroi = getWordTime(seg, "trời", 0.64);
      return [
        {
          text: "RỤNG LÁ RỒI NỞ",
          start: s + 0.06,
          end: tTroi - 0.04,
          color: "#FFE26A",
          y: 215,
          tilt: -1.6,
        },
        {
          text: "TRỜI ĐÂU CANH TẾT!",
          start: tTroi,
          end: e - 0.03,
          color: "#8BE9FF",
          y: 215,
          tilt: 2.0,
        },
      ];
    }
    case "bud_in_axil":
      return [
        {
          text: "NỤ Ở NÁCH LÁ",
          start: s + 0.08,
          end: e - 0.03,
          color: "#FFE26A",
          y: 162,
          tilt: -1.6,
        },
      ];
    case "sap_feeds_leaves": {
      const tNgu = getWordTime(seg, "ngủ", 0.68);
      return [
        {
          text: "NHỰA NUÔI LÁ",
          start: s + 0.08,
          end: tNgu - 0.04,
          color: "#8BE9FF",
          y: 210,
          tilt: -1.8,
        },
        {
          text: "NỤ CỨ NGỦ HOÀI!",
          start: tNgu,
          end: e - 0.03,
          color: "#FFE26A",
          y: 210,
          tilt: 2.0,
        },
      ];
    }
    case "check_calendar":
      return [
        {
          text: "RẰM THÁNG CHẠP",
          start: s + 0.06,
          end: e - 0.03,
          color: "#FFE26A",
          y: 162,
          tilt: -1.6,
        },
      ];
    case "stop_watering":
      return [
        {
          text: "NGƯNG TƯỚI 2 BỮA",
          start: s + 0.08,
          end: e - 0.03,
          color: "#FFB86B",
          y: 210,
          tilt: 1.8,
        },
      ];
    case "pluck_carefully": {
      const tGay = getWordTime(seg, "không", 0.56);
      return [
        {
          text: "GIẬT NGƯỢC CUỐNG",
          start: s + 0.06,
          end: tGay - 0.04,
          color: "#A9F078",
          y: 205,
          tilt: -1.6,
        },
        {
          text: "GÃY NỤ MẤT HOA!",
          start: tGay,
          end: e - 0.03,
          color: "#FF5252",
          y: 162,
          tilt: 2.2,
        },
      ];
    }
    case "water_heavily_sap":
      return [
        {
          text: "DỒN SỨC VÔ NỤ!",
          start: s + 0.08,
          end: e - 0.03,
          color: "#8BE9FF",
          y: 210,
          tilt: -1.8,
        },
      ];
    case "green_silk_husk":
      return [
        {
          text: "VỎ LỤA XANH!",
          start: s + 0.08,
          end: e - 0.03,
          color: "#98F568",
          y: 162,
          tilt: 1.8,
        },
      ];
    case "seven_days_bloom":
      return [
        {
          text: "7 NGÀY NỞ HOA!",
          start: s + 0.05,
          end: e - 0.03,
          color: "#FFE26A",
          y: 162,
          tilt: -2.0,
        },
      ];
    case "hot_early_bloom":
      return [
        {
          text: "NẮNG NÓNG NỞ SỚM!",
          start: getWordTime(seg, "nắng", 0.35),
          end: e - 0.03,
          color: "#FF7547",
          y: 162,
          tilt: 2.2,
        },
      ];
    case "cold_rain_late":
      return [
        {
          text: "MƯA LẠNH ĐỨNG IM!",
          start: s + 0.06,
          end: e - 0.03,
          color: "#8BE9FF",
          y: 162,
          tilt: -2.0,
        },
      ];
    case "adjust_weather":
      return [
        {
          text: "NHÌN TRỜI CANH NGÀY",
          start: s + 0.06,
          end: e - 0.03,
          color: "#FFE26A",
          y: 162,
          tilt: 1.6,
        },
      ];
    case "big_bud_day20":
      return [
        {
          text: "NỤ TO → LẶT 20!",
          start: s + 0.08,
          end: e - 0.03,
          color: "#FFE26A",
          y: 162,
          tilt: -1.8,
        },
      ];
    case "multi_petal_early":
      return [
        {
          text: "NHIỀU CÁNH LẶT SỚM!",
          start: s + 0.08,
          end: e - 0.03,
          color: "#FFB86B",
          y: 162,
          tilt: 1.8,
        },
      ];
    case "tet_morning_gold":
      return [
        {
          text: "VÀNG RỰC MÙNG MỘT!",
          start: s + 0.05,
          end: e - 0.03,
          color: "#FFE26A",
          y: 205,
          tilt: -2.0,
        },
      ];
    case "post_tet_prune": {
      const tBon = getWordTime(seg, "bón", 0.56);
      return [
        {
          text: "CẮT HOA · TỈA CÀNH",
          start: s + 0.06,
          end: tBon - 0.04,
          color: "#FFB86B",
          y: 210,
          tilt: -1.6,
        },
        {
          text: "BÓN PHÂN RA LÁ!",
          start: tBon,
          end: e - 0.03,
          color: "#A9F078",
          y: 210,
          tilt: 1.8,
        },
      ];
    }
    case "new_leaves_cycle":
      return [
        {
          text: "LÁ MỚI · NỤ MỚI",
          start: s + 0.08,
          end: e - 0.03,
          color: "#A9F078",
          y: 210,
          tilt: -1.6,
        },
      ];
    case "summary_rule":
      return [
        {
          text: "LÁ NUÔI · TRỜI QUYẾT",
          start: s + 0.08,
          end: e - 0.03,
          color: "#FFE26A",
          y: 162,
          tilt: 1.6,
        },
      ];
    case "loop_calendar":
      return [
        {
          text: "CANH LỊCH LẶT LÁ!",
          start: s + 0.06,
          end: e - 0.05,
          color: "#FFE26A",
          y: 205,
          tilt: -1.6,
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
