import { BaseTimeline } from "../../../src/engine/timeline_core.js";

/**
 * Episode 14: Top Kinetic Titles ONLY (NO bottom subtitles!).
 * Every beat strictly <= 3.9s and safely horizontal-clamped.
 */
function buildTitleBeats(seg) {
  const s = seg.start;
  const e = seg.end;

  switch (seg.sceneKey) {
    case "hook_carry_buckets":
      return [
        {
          text: "GÁNH NƯỚC MUỐN ĐỨT HƠI!",
          start: s + 0.25,
          end: e - 0.05,
          color: "#FFB74D",
          y: 212,
          tilt: -0.02,
        },
      ];

    case "hook_giant_wheel":
      return [
        {
          text: "BÁNH XE TRE TỰ BƠM NƯỚC!",
          start: s + 0.95,
          end: e - 0.06,
          color: "#4FC3F7",
          y: 212,
          tilt: 0.022,
        },
      ];

    case "intro_con_nuoc":
      return [
        {
          text: "CỌN NƯỚC TÂY BẮC!",
          start: s + 0.2,
          end: e - 0.05,
          color: "#FFCA28",
          y: 210,
          tilt: 0,
        },
      ];

    case "stone_weir_rapids":
      return [
        {
          text: "XẾP ĐÁ DỒN NƯỚC XIẾT!",
          start: s + 0.35,
          end: e - 0.05,
          color: "#4FC3F7",
          y: 212,
          tilt: -0.015,
        },
      ];

    case "paddle_push_spin":
      return [
        {
          text: "NƯỚC XÔ PHÊN → BÁNH QUAY!",
          start: s + 0.25,
          end: e - 0.05,
          color: "#81C784",
          y: 212,
          tilt: 0.018,
        },
      ];

    case "angled_bamboo_tubes":
      return [
        {
          text: "ỐNG TRE NGHIÊNG 45°!",
          start: s + 1.05,
          end: e - 0.06,
          color: "#FFCA28",
          y: 210,
          tilt: -0.02,
        },
      ];

    case "scoop_bottom_lift":
      return [
        {
          text: "ĐÁY SUỐI: TỰ MÚC ĐẦY!",
          start: s + 0.25,
          end: e - 0.05,
          color: "#4FC3F7",
          y: 212,
          tilt: 0.015,
        },
      ];

    case "pour_top_trough":
      return [
        {
          text: "LÊN ĐỈNH → TRÚT VÔ MÁNG!",
          start: s + 0.35,
          end: e - 0.06,
          color: "#A5D6A7",
          y: 210,
          tilt: -0.015,
        },
      ];

    case "twist_straight_tubes":
      return [
        {
          text: "ÔNG BUỘC THẲNG ĐỨNG 90°!",
          start: s + 0.75,
          end: e - 0.06,
          color: "#FFB74D",
          y: 212,
          tilt: 0.025,
        },
      ];

    case "twist_splash_ong":
      return [
        {
          text: "ƯỚT SŨNG TỪ ĐẦU TỚI CHÂN!",
          start: s + 0.65,
          end: e - 0.06,
          color: "#FF5252",
          y: 214,
          tilt: -0.03,
        },
      ];

    case "no_iron_nails":
      return [
        {
          text: "KHÔNG 1 CÂY ĐINH SẮT!",
          start: s + 0.25,
          end: e - 0.05,
          color: "#FFCA28",
          y: 210,
          tilt: 0.015,
        },
      ];

    case "rattan_wood_joints":
      return [
        {
          text: "MỘNG GỖ · DÂY MÂY KHỎI RỈ!",
          start: s + 0.45,
          end: e - 0.06,
          color: "#FFE082",
          y: 210,
          tilt: -0.015,
        },
      ];

    case "flood_lock_beam":
      return [
        {
          text: "MÙA LŨ: GÀI GỖ KHÓA CỌN!",
          start: s + 0.25,
          end: e - 0.05,
          color: "#4FC3F7",
          y: 210,
          tilt: 0.02,
        },
      ];

    case "flood_snap_warning":
      return [
        {
          text: "QUAY ĐIÊN CUỒNG → GÃY CỌN!",
          start: s + 0.15,
          end: e - 0.04,
          color: "#FF5252",
          y: 214,
          tilt: -0.03,
        },
      ];

    case "closing_cycle_peace":
      return [
        {
          text: "0 ĐỒNG TIỀN ĐIỆN!",
          start: s + 0.45,
          end: e - 0.06,
          color: "#FFCA28",
          y: 210,
          tilt: 0,
        },
      ];

    case "closing_loop":
      return [
        {
          text: "NƯỚC CHẢY → BÁNH QUAY!",
          start: s + 0.1,
          end: e + 0.25,
          color: "#81C784",
          y: 212,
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
