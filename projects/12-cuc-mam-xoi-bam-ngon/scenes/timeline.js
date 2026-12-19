import { BaseTimeline, getWordTime } from "../../../src/engine/timeline_core.js";

/**
 * Episode 12: Top Kinetic Titles ONLY (NO bottom subtitles!).
 * Every beat is strictly <= 3.9s and safely horizontal-clamped.
 */
function buildTitleBeats(seg) {
  const s = seg.start;
  const e = seg.end;

  switch (seg.sceneKey) {
    case "hook_green_shoots":
      return [
        {
          text: "ĐỌT NON XANH MƯỚT!",
          start: s + 0.35,
          end: Math.min(e - 0.05, s + 3.25),
          color: "#81C784",
          y: 214,
          tilt: -0.02,
        },
      ];

    case "hook_pinch_tips":
      return [
        {
          text: "BÀ BẤM CỤT SẠCH!",
          start: Math.max(s + 0.12, getWordTime(seg, "kéo", 0.15)),
          end: e - 0.04,
          color: "#FF5252",
          y: 214,
          tilt: 0.025,
        },
      ];

    case "world_sadec_stilt":
      return [
        {
          text: "TRÒN XOE NHƯ CÁI MÂM!",
          start: s + 0.25,
          end: e - 0.05,
          color: "#FFCA28",
          y: 210,
          tilt: 0,
        },
      ];

    case "bamboo_trellis_water":
      return [
        {
          text: "KÊ GIÀN TRE GIỮA NƯỚC!",
          start: s + 0.65,
          end: e - 0.06,
          color: "#4FC3F7",
          y: 212,
          tilt: -0.015,
        },
      ];

    case "breeze_no_snails":
      return [
        {
          text: "THOÁNG GIÓ · SẠCH ỐC SÊN!",
          start: s + 1.05,
          end: e - 0.06,
          color: "#A5D6A7",
          y: 212,
          tilt: 0.018,
        },
      ];

    case "apical_straight_up":
      return [
        {
          text: "NHỰA CHẠY THẲNG LÊN ĐỈNH",
          start: s + 0.22,
          end: e - 0.05,
          color: "#FFD54F",
          y: 210,
          tilt: -0.015,
        },
      ];

    case "pinch_branch_out":
      return [
        {
          text: "BẤM NGỌN → ĐẺ 4 NHÁNH!",
          start: s + 0.35,
          end: e - 0.06,
          color: "#81C784",
          y: 212,
          tilt: 0.022,
        },
      ];

    case "dome_hundred_buds":
      return [
        {
          text: "TÁN TRÒN VO · TRĂM NỤ!",
          start: s + 0.25,
          end: e - 0.05,
          color: "#FFCA28",
          y: 212,
          tilt: -0.015,
        },
      ];

    case "twist_skip_pinch":
      return [
        {
          text: "ÔNG LÉN KHÔNG BẤM!",
          start: s + 0.12,
          end: e - 0.04,
          color: "#FFB74D",
          y: 212,
          tilt: 0.025,
        },
      ];

    case "twist_tall_floppy":
      return [
        {
          text: "CAO LÊU NGHÊU · 3 BÔNG!",
          start: s + 0.65,
          end: e - 0.06,
          color: "#EF5350",
          y: 212,
          tilt: -0.03,
        },
      ];

    case "night_lights_secret":
      return [
        {
          text: "BÍ KÍP: DÀN ĐÈN VÀNG!",
          start: s + 0.65,
          end: e - 0.05,
          color: "#FFCA28",
          y: 210,
          tilt: 0,
        },
      ];

    case "lights_on_grow_leaves":
      return [
        {
          text: "ĐÊM BẬT ĐÈN → ĐẺ NHÁNH!",
          start: s + 0.85,
          end: e - 0.06,
          color: "#FFE082",
          y: 210,
          tilt: -0.015,
        },
      ];

    case "breaker_off_bloom":
      return [
        {
          text: "NGẮT CẦU DAO → ĐÓNG NỤ!",
          start: s + 0.95,
          end: e - 0.06,
          color: "#4FC3F7",
          y: 210,
          tilt: 0.02,
        },
      ];

    case "twist_secret_switch":
      return [
        {
          text: "ÔNG LÉN BẬT ĐÈN LẠI!",
          start: s + 0.55,
          end: e - 0.05,
          color: "#FFB74D",
          y: 212,
          tilt: -0.025,
        },
      ];

    case "twist_green_29_tet": {
      const greenT = getWordTime(seg, "luống", 0.65);
      return [
        {
          text: "29 TẾT: VƯỜN BÀ VÀNG RỰC!",
          start: s + 0.35,
          end: greenT - 0.08,
          color: "#FFCA28",
          y: 210,
          tilt: -0.015,
        },
        {
          text: "LUỐNG ÔNG: TOÀN LÁ!",
          start: greenT,
          end: e - 0.04,
          color: "#FF5252",
          y: 214,
          tilt: 0.032,
        },
      ];
    }

    case "closing_tet_glory":
      return [
        {
          text: "TÁN TRÒN XOE CHƯNG TẾT!",
          start: s + 0.2,
          end: e - 0.05,
          color: "#FFCA28",
          y: 210,
          tilt: 0,
        },
      ];

    case "closing_loop":
      return [
        {
          text: "BẤM SỚM · BÔNG XUM XUÊ!",
          start: s + 0.1,
          end: e + 0.25,
          color: "#81C784",
          y: 214,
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
