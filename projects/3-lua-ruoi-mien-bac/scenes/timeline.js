import { BaseTimeline, getWordTime } from "../../../src/engine/timeline_core.js";

function buildTitleBeats(seg) {
  const s = seg.start;
  const e = seg.end;
  switch (seg.sceneKey) {
    case "hook_plow":
      return [
        {
          text: "KHÔNG CẤY VỤ HAI!",
          start: getWordTime(seg, "chặn", 0.7),
          end: e + 0.08,
          color: "#FF6B4A",
          y: 146,
        },
      ];
    case "hook_ruoi":
      return [
        {
          text: "CẢ NĂM CHỈ 1 VỤ!",
          start: getWordTime(seg, "cả", 0.6),
          end: e + 0.05,
          color: "#FFD95A",
          y: 146,
        },
      ];
    case "setup_cutaway": {
      const tKho = getWordTime(seg, "kho", 0.85);
      return [
        {
          text: "TRÊN LÚA · DƯỚI BÙN",
          start: getWordTime(seg, "đồng", 0.15),
          end: tKho - 0.12,
          color: "#A9F078",
          y: 144,
        },
        {
          text: "KHO BÁU DƯỚI BÙN!",
          start: tKho - 0.04,
          end: e + 0.02,
          color: "#FFE26A",
          y: 144,
        },
      ];
    }
    case "setup_burrows":
      return [
        {
          text: "RƯƠI & CÁY NGỦ YÊN",
          start: getWordTime(seg, "rươi", 0.1),
          end: e - 0.04,
          color: "#FFB378",
          y: 146,
        },
      ];
    case "mech_shade":
      return [
        {
          text: "LÚA CHE MÁT BÙN!",
          start: getWordTime(seg, "tán", 0.3),
          end: e - 0.04,
          color: "#8CF09A",
          y: 144,
        },
      ];
    case "mech_aerate":
      return [
        {
          text: "XỚI ĐẤT · THẢI MÙN",
          start: getWordTime(seg, "đào", 0.42),
          end: e - 0.04,
          color: "#FFE26A",
          y: 144,
        },
      ];
    case "mech_rice":
      return [
        {
          text: "GẠO SẠCH · KHÔNG PHÂN!",
          start: getWordTime(seg, "gạo", 0.18),
          end: e - 0.04,
          color: "#FFE26A",
          y: 144,
        },
      ];
    case "mech_stubble":
      return [
        {
          text: "GIỮ RẠ · DẪN TRIỀU",
          start: getWordTime(seg, "giữ", 0.25),
          end: e - 0.04,
          color: "#8BE9FF",
          y: 146,
        },
      ];
    case "mech_calendar":
      return [
        {
          text: "20/9 · 5/10 ÂM LỊCH",
          start: getWordTime(seg, "tháng", 0.18),
          end: e + 0.04,
          color: "#FFD95A",
          y: 144,
        },
      ];
    case "mech_emerge":
      return [
        {
          text: "RƯƠI NGOI KÍN RUỘNG!",
          start: getWordTime(seg, "rươi", 0.5),
          end: e + 0.06,
          color: "#FF8566",
          y: 144,
        },
      ];
    case "mech_harvest":
      return [
        {
          text: "400–500 NGHÌN/CÂN!",
          start: getWordTime(seg, "bốn", 0.55),
          end: e + 0.08,
          color: "#A9F078",
          y: 146,
        },
      ];
    case "twist_strict":
      return [
        {
          text: "THANH TRA KHÓ TÍNH!",
          start: getWordTime(seg, "thanh", 0.12),
          end: e - 0.05,
          color: "#FF6B4A",
          y: 146,
        },
      ];
    case "twist_chemical":
      return [
        {
          text: "HÓA CHẤT: CHẾT SẠCH!",
          start: getWordTime(seg, "chết", 0.6),
          end: e - 0.05,
          color: "#FF5252",
          y: 144,
        },
      ];
    case "twist_sun":
      return [
        {
          text: "NGỦ QUÊN TỚI SÁNG!",
          start: getWordTime(seg, "ngủ", 0.28),
          end: e - 0.05,
          color: "#FFE26A",
          y: 146,
        },
      ];
    case "twist_dive": {
      const tVo = getWordTime(seg, "vỡ", 0.72) - 0.04;
      return [
        {
          text: "NẮNG GẮT: LẶN SẠCH!",
          start: getWordTime(seg, "rươi", 0.14),
          end: tVo,
          color: "#FF9F43",
          y: 146,
        },
        {
          text: "VỠ BỤNG NÁT BÉT!",
          start: tVo,
          end: e + 0.05,
          color: "#FF5252",
          y: 146,
        },
      ];
    }
    case "twist_reaction":
      return [
        {
          text: "VỘI LÀ HỎNG ĂN!",
          start: getWordTime(seg, "vội", 0.65),
          end: e - 0.05,
          color: "#FFD95A",
          y: 146,
        },
      ];
    case "outro_cycle":
      return [
        {
          text: "VÒNG TUẦN HOÀN LÚA RƯƠI",
          start: s + 0.05,
          end: e - 0.06,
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
