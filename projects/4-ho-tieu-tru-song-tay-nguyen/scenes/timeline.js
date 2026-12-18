import { BaseTimeline, getWordTime } from "../../../src/engine/timeline_core.js";

function buildTitleBeats(seg) {
  const s = seg.start;
  const e = seg.end;
  switch (seg.sceneKey) {
    case "hook_paradox":
      return [
        {
          text: "TRỒNG RỪNG NUÔI TIÊU!",
          start: getWordTime(seg, "trồng", 0.72),
          end: e + 0.05,
          color: "#A9F078",
          y: 146,
        },
      ];
    case "past_concrete":
      return [
        {
          text: "TRỤ BÊ TÔNG · TRƠ ĐẤT ĐỎ",
          start: getWordTime(seg, "đổ", 0.25),
          end: e - 0.04,
          color: "#FF8A65",
          y: 146,
        },
      ];
    case "past_collapse":
      return [
        {
          text: "NẮNG NUNG NÓNG RÁT!",
          start: getWordTime(seg, "nắng", 0.42),
          end: e - 0.04,
          color: "#FF6B4A",
          y: 146,
        },
      ];
    case "past_disease":
      return [
        {
          text: "ÚNG NƯỚC · THỐI RỄ!",
          start: getWordTime(seg, "úng", 0.12),
          end: e - 0.05,
          color: "#FF5252",
          y: 146,
        },
      ];
    case "restore_plant":
      return [
        {
          text: "TRỤ SỐNG MUỒNG ĐEN",
          start: getWordTime(seg, "trồng", 0.35),
          end: e - 0.04,
          color: "#A9F078",
          y: 146,
        },
      ];
    case "mech_taproot":
      return [
        {
          text: "RỄ CỌC ĂN SÂU!",
          start: getWordTime(seg, "rễ", 0.14),
          end: e - 0.04,
          color: "#7CE8FF",
          y: 144,
        },
      ];
    case "mech_shade":
      return [
        {
          text: "TÁN CHE NẮNG DỊU",
          start: getWordTime(seg, "che", 0.12),
          end: e - 0.04,
          color: "#B6F587",
          y: 144,
        },
      ];
    case "mech_mulch":
      return [
        {
          text: "THẢM MỤC · GIUN XỚI ĐẤT",
          start: getWordTime(seg, "thảm", 0.35),
          end: e - 0.04,
          color: "#FFE26A",
          y: 144,
        },
      ];
    case "mech_microbe":
      return [
        {
          text: "VI SINH VẬT ĐUỔI NẤM!",
          start: getWordTime(seg, "sinh", 0.08),
          end: e - 0.04,
          color: "#8CF5C9",
          y: 144,
        },
      ];
    case "mech_grass":
      return [
        {
          text: "THẢM CỎ GIỮ ĐẤT",
          start: getWordTime(seg, "thảm", 0.32),
          end: e - 0.04,
          color: "#A9F078",
          y: 146,
        },
      ];
    case "balance_risk":
      return [
        {
          text: "RẬM QUÁ: THIẾU NẮNG!",
          start: getWordTime(seg, "rậm", 0.14),
          end: e - 0.04,
          color: "#FF6B4A",
          y: 144,
        },
      ];
    case "balance_wrong_cut":
      return [
        {
          text: "TỈA CỤT: MUỒNG CHẾT!",
          start: getWordTime(seg, "cụt", 0.15),
          end: e - 0.04,
          color: "#FF5252",
          y: 146,
        },
      ];
    case "balance_prune":
      return [
        {
          text: "RONG TỈA VỪA ĐỦ!",
          start: getWordTime(seg, "rong", 0.28),
          end: e - 0.04,
          color: "#FFE26A",
          y: 144,
        },
      ];
    case "balance_return":
      return [
        {
          text: "TỦ GỐC THÀNH PHÂN",
          start: getWordTime(seg, "tủ", 0.3),
          end: e - 0.04,
          color: "#A9F078",
          y: 146,
        },
      ];
    case "value_export":
      return [
        {
          text: "ÍT THUỐC · BÁN NƯỚC NGOÀI",
          start: getWordTime(seg, "thuốc", 0.08),
          end: e - 0.04,
          color: "#FFD95A",
          y: 146,
        },
      ];
    case "value_storm":
      return [
        {
          text: "TRỤ SỐNG CHẮN BÃO!",
          start: getWordTime(seg, "chắn", 0.42),
          end: e - 0.04,
          color: "#8BE9FF",
          y: 146,
        },
      ];
    case "ending_poetic":
      return [
        {
          text: "RÂM RAN DƯỚI TÁN XANH...",
          start: getWordTime(seg, "dế", 0.55),
          end: e - 0.05,
          color: "#FFE69A",
          y: 148,
        },
      ];
    case "ending_proverb":
      return [
        {
          text: "CÂY GIỮ ĐẤT · LÁ NUÔI TIÊU",
          start: s + 0.1,
          end: e - 0.15,
          color: "#B6F587",
          y: 138,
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
