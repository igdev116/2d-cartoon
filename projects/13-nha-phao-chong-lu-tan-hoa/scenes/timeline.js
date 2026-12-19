import { BaseTimeline, getWordTime } from "../../../src/engine/timeline_core.js";

/**
 * Episode 13: Top Kinetic Titles ONLY (NO bottom subtitles!).
 * Every beat is strictly <= 3.9s and safely horizontal-clamped.
 */
function buildTitleBeats(seg) {
  const s = seg.start;
  const e = seg.end;

  switch (seg.sceneKey) {
    case "hook_cook_on_flood": {
      const splitT = getWordTime(seg, "ông", 0.52);
      return [
        {
          text: "LŨ NGẬP LÚT NÓC NHÀ!",
          start: s + 0.22,
          end: splitT - 0.06,
          color: "#4FC3F7",
          y: 210,
          tilt: -0.02,
        },
        {
          text: "VẪN NGỒI NẤU CƠM!",
          start: splitT,
          end: e - 0.04,
          color: "#FFCA28",
          y: 214,
          tilt: 0.025,
        },
      ];
    }

    case "intro_tan_hoa":
      return [
        {
          text: "TÂN HÓA · QUẢNG BÌNH CŨ",
          start: s + 0.12,
          end: e - 0.04,
          color: "#FFCA28",
          y: 208,
          tilt: 0,
        },
      ];

    case "karst_valley_cave":
      return [
        {
          text: "CHỈ THOÁT QUA 1 HANG NHỎ",
          start: s + 0.45,
          end: e - 0.06,
          color: "#81C784",
          y: 212,
          tilt: -0.015,
        },
      ];

    case "old_flee_mountain":
      return [
        {
          text: "LŨ VỀ LÀ CHẠY LÊN NÚI",
          start: s + 0.95,
          end: e - 0.06,
          color: "#FFB74D",
          y: 212,
          tilt: 0.015,
        },
      ];

    case "flood_2010_poles": {
      const poleT = getWordTime(seg, "nước", 0.46);
      return [
        {
          text: "ĐẠI HỒNG THỦY 2010",
          start: s + 0.85,
          end: poleT - 0.06,
          color: "#FFCA28",
          y: 208,
          tilt: -0.015,
        },
        {
          text: "CHÌM CẢ CỘT ĐIỆN!",
          start: poleT,
          end: e - 0.05,
          color: "#FF5252",
          y: 214,
          tilt: 0.028,
        },
      ];
    }

    case "flood_2010_loss":
      return [
        {
          text: "CỦA CẢI TRÔI SẠCH!",
          start: s + 0.35,
          end: e - 0.05,
          color: "#EF5350",
          y: 212,
          tilt: -0.02,
        },
      ];

    case "eureka_house_rises":
      return [
        {
          text: "NƯỚC LÊN → NHÀ LÊN THEO!",
          start: s + 0.35,
          end: e - 0.05,
          color: "#FFCA28",
          y: 196,
          tilt: 0.02,
        },
      ];

    case "early_wood_raft":
      return [
        {
          text: "BÈ GỖ CHÒNG CHÀNH!",
          start: s + 0.65,
          end: e - 0.06,
          color: "#FFB74D",
          y: 212,
          tilt: -0.025,
        },
      ];

    case "sealed_drums_under":
      return [
        {
          text: "LÓT THÙNG PHUY BỊT KÍN!",
          start: s + 0.25,
          end: e - 0.05,
          color: "#FF8A65",
          y: 210,
          tilt: 0.018,
        },
      ];

    case "house_floats_up":
      return [
        {
          text: "NƯỚC DÂNG → NHÀ NỔI ÊM!",
          start: s + 0.35,
          end: e - 0.06,
          color: "#4FC3F7",
          y: 210,
          tilt: -0.015,
        },
      ];

    case "twist_drift_away":
      return [
        {
          text: "LỠ TRÔI MẤT NHÀ THÌ SAO?!",
          start: s + 0.1,
          end: e - 0.04,
          color: "#FF5252",
          y: 212,
          tilt: 0.03,
        },
      ];

    case "steel_guide_poles":
      return [
        {
          text: "4 CỘT THÉP + VÒNG TRƯỢT!",
          start: s + 0.25,
          end: e - 0.06,
          color: "#FFCA28",
          y: 210,
          tilt: -0.015,
        },
      ];

    case "slide_up_and_down":
      return [
        {
          text: "TRƯỢT THẲNG LÊN XUỐNG!",
          start: s + 0.2,
          end: e - 0.05,
          color: "#81C784",
          y: 212,
          tilt: 0.015,
        },
      ];

    case "village_600_pig_hen":
      return [
        {
          text: "600+ NHÀ PHAO · CẢ HEO, GÀ!",
          start: s + 0.25,
          end: e - 0.06,
          color: "#FFCA28",
          y: 206,
          tilt: -0.015,
        },
      ];

    case "closing_peace_flood":
      return [
        {
          text: "NƯỚC LÊN NHÀ LÊN!",
          start: s + 0.15,
          end: e - 0.05,
          color: "#4FC3F7",
          y: 210,
          tilt: 0,
        },
      ];

    case "closing_loop":
      return [
        {
          text: "QUÊ BẠN CHỐNG LŨ KIỂU GÌ?",
          start: s + 0.08,
          end: e + 0.25,
          color: "#FFCA28",
          y: 212,
          tilt: -0.012,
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
