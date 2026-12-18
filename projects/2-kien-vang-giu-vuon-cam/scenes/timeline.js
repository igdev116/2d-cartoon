import { BaseTimeline, getWordTime } from "../../../src/engine/timeline_core.js";

function buildTitleBeats(seg) {
  const s = seg.start;
  const e = seg.end;
  switch (seg.sceneKey) {
    case "hook_sprayer":
      return [
        {
          text: "KHÔNG XỊT THUỐC!",
          start: getWordTime(seg, "giật", 0.6),
          end: e + 0.12,
          color: "#FF6B4A",
          y: 148,
        },
      ];
    case "hook_nest":
      return [
        {
          text: "RƯỚC KIẾN VÀNG!",
          start: getWordTime(seg, "rước", 0.65),
          end: e + 0.1,
          color: "#FFD95A",
          y: 148,
        },
      ];
    case "setup_orchard": {
      const tBridge = getWordTime(seg, "nối", 0.72);
      return [
        {
          text: "VƯỜN CAM MIỀN TÂY",
          start: getWordTime(seg, "vườn", 0.05),
          end: tBridge - 0.1,
          color: "#A9F078",
          y: 144,
        },
        {
          text: "CẦU DÂY QUA MƯƠNG",
          start: tBridge,
          end: e + 0.1,
          color: "#FFE26A",
          y: 144,
        },
      ];
    }
    case "setup_army":
      return [
        {
          text: "ĐỘI QUÂN 6 CHÂN!",
          start: getWordTime(seg, "đội", 0.35),
          end: e + 0.12,
          color: "#FFB338",
          y: 146,
        },
      ];
    case "mech_patrol":
      return [
        {
          text: "XỬ GỌN SÂU BỌ!",
          start: getWordTime(seg, "sâu", 0.45),
          end: e + 0.05,
          color: "#FF784F",
          y: 144,
        },
      ];
    case "mech_psyllid":
      return [
        {
          text: "DIỆT RẦY CHỔNG CÁNH!",
          start: getWordTime(seg, "Rầy", 0.05),
          end: e + 0.05,
          color: "#FFE26A",
          y: 144,
        },
      ];
    case "mech_black_ant":
      return [
        {
          text: "RƯỢT CHẠY MẤT DÉP!",
          start: getWordTime(seg, "rượt", 0.55),
          end: e + 0.08,
          color: "#8BE9FF",
          y: 144,
        },
      ];
    case "mech_shiny_orange":
      return [
        {
          text: "VỎ BÓNG · MÚI NGỌT!",
          start: getWordTime(seg, "vỏ", 0.15),
          end: e + 0.1,
          color: "#FFC43D",
          y: 144,
        },
      ];
    case "tech_bridge":
      return [
        {
          text: "CẦU VƯỢT TRÊN KHÔNG",
          start: getWordTime(seg, "cầu", 0.5),
          end: e - 0.05,
          color: "#FFE26A",
          y: 146,
        },
      ];
    case "tech_bait":
      return [
        {
          text: "TREO CÁ GIỮ QUÂN",
          start: getWordTime(seg, "treo", 0.38),
          end: e - 0.04,
          color: "#9AE5FF",
          y: 146,
        },
      ];
    case "twist_intro":
      return [
        {
          text: "LÀM ẨU: BỂ CHUYỆN!",
          start: getWordTime(seg, "làm", 0.55),
          end: e + 0.08,
          color: "#FF6B4A",
          y: 148,
        },
      ];
    case "twist_war":
      return [
        {
          text: "KHÁC MÙI: OÁNH NHAU!",
          start: getWordTime(seg, "khác", 0.6),
          end: e - 0.06,
          color: "#FF5252",
          y: 146,
        },
      ];
    case "twist_pesticide":
      return [
        {
          text: "XỊT THUỐC: CHẾT RÁO!",
          start: getWordTime(seg, "chết", 0.55),
          end: e - 0.06,
          color: "#FF5252",
          y: 144,
        },
      ];
    case "twist_harvest":
      return [
        {
          text: "QUÊN BÔI DẦU GIÓ?!",
          start: getWordTime(seg, "quên", 0.65),
          end: e - 0.04,
          color: "#FFE26A",
          y: 146,
        },
      ];
    case "twist_bite": {
      const tSplash = getWordTime(seg, "tủm", 0.72) - 0.05;
      return [
        {
          text: "CẮN LỘN CHỦ RỒI!",
          start: getWordTime(seg, "cắn", 0.45),
          end: tSplash,
          color: "#FF5252",
          y: 146,
        },
        {
          text: "TỦM XUỐNG MƯƠNG!",
          start: tSplash,
          end: e + 0.02,
          color: "#6BE1FF",
          y: 146,
        },
      ];
    }
    case "twist_reaction":
      return [
        {
          text: "NỂ MẶT VỆ SĨ!",
          start: getWordTime(seg, "nể", 0.65),
          end: e + 0.08,
          color: "#FFD95A",
          y: 148,
        },
      ];
    case "outro_cycle":
      return [
        {
          text: "VÒNG TUẦN HOÀN VƯỜN CAM",
          start: s + 0.05,
          end: e - 0.05,
          color: "#A9F078",
          y: 128,
        },
      ];
    case "outro_loop":
    default:
      return [];
  }
}

export class Timeline extends BaseTimeline {
  constructor(data) {
    super(data, buildTitleBeats);
  }
}
