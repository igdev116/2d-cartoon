import { BaseTimeline, getWordTime } from "../../../src/engine/timeline_core.js";

function buildTitleBeats(seg) {
  const s = seg.start;
  const e = seg.end;
  switch (seg.sceneKey) {
    case "hook_paradox": {
      const tRung = getWordTime(seg, "ông", 0.56);
      return [
        {
          text: "MUỐN NHIỀU TÔM?",
          start: getWordTime(seg, "muốn", 0.16),
          end: tRung - 0.06,
          color: "#FFE26A",
          y: 235,
          tilt: -2.2,
        },
        {
          text: "ĐI TRỒNG RỪNG!",
          start: tRung,
          end: e + 0.04,
          color: "#A9F078",
          y: 235,
          tilt: 2.0,
        },
      ];
    }
    case "past_chop": {
      const tDao = getWordTime(seg, "đào", 0.5);
      const tXa = getWordTime(seg, "xả", 0.65);
      return [
        {
          text: "CHẶT TRẮNG!",
          start: getWordTime(seg, "chặt", 0.2),
          end: tDao - 0.06,
          color: "#FF6B4A",
          y: 230,
          tilt: -2.4,
        },
        {
          text: "ĐÀO VUÔNG",
          start: tDao,
          end: tXa - 0.06,
          color: "#FFE26A",
          y: 235,
          tilt: 1.8,
        },
        {
          text: "THẢ TÔM!",
          start: tXa,
          end: e - 0.04,
          color: "#8BE9FF",
          y: 235,
          tilt: -1.8,
        },
      ];
    }
    case "past_hot": {
      const tNong = getWordTime(seg, "nắng", 0.2);
      const tThua = getWordTime(seg, "tôm", 0.62);
      return [
        {
          text: "TRÚNG!",
          start: s + 0.04,
          end: tNong - 0.08,
          color: "#7BF588",
          y: 235,
          size: 102,
          tilt: 2.5,
        },
        {
          text: "NƯỚC NÓNG!",
          start: tNong,
          end: tThua - 0.08,
          color: "#FF6B4A",
          y: 162,
          tilt: -2.0,
        },
        {
          text: "VỤ SAU THUA!",
          start: tThua,
          end: e - 0.04,
          color: "#FF5252",
          y: 156,
          tilt: 1.8,
        },
      ];
    }
    case "past_erosion":
      return [
        {
          text: "BIỂN GẶM BỜ!",
          start: getWordTime(seg, "sóng", 0.25),
          end: e - 0.04,
          color: "#FF5252",
          y: 185,
          tilt: -2.2,
        },
      ];
    case "restore_plant": {
      const tCam = getWordTime(seg, "cắm", 0.5);
      return [
        {
          text: "ĐẮP LÍP!",
          start: getWordTime(seg, "đắp", 0.18),
          end: tCam - 0.06,
          color: "#FFE26A",
          y: 235,
          tilt: -1.8,
        },
        {
          text: "CẮM TRÁI ĐƯỚC",
          start: tCam,
          end: e - 0.04,
          color: "#A9F078",
          y: 235,
          tilt: 2.0,
        },
      ];
    }
    case "mech_roots": {
      const tBo = getWordTime(seg, "bờ", 0.58);
      return [
        {
          text: "RỄ CHÂN NHỆN!",
          start: getWordTime(seg, "rễ", 0.2),
          end: tBo - 0.08,
          color: "#FFE26A",
          y: 225,
          tilt: -2.0,
        },
        {
          text: "BỜ ĐỨNG LẠI!",
          start: tBo,
          end: e - 0.04,
          color: "#A9F078",
          y: 225,
          tilt: 2.0,
        },
      ];
    }
    case "mech_shade": {
      const tTron = getWordTime(seg, "tôm", 0.65);
      return [
        {
          text: "NƯỚC DỊU MÁT",
          start: getWordTime(seg, "che", 0.14),
          end: tTron - 0.03,
          color: "#8BE9FF",
          y: 220,
          tilt: -1.8,
        },
        {
          text: "CÓ CHỖ TRỐN!",
          start: tTron,
          end: e - 0.04,
          color: "#A9F078",
          y: 220,
          tilt: 1.8,
        },
      ];
    }
    case "mech_12tons":
      return [
        {
          text: "MỖI NĂM RỤNG",
          start: getWordTime(seg, "một", 0.16),
          end: e - 0.04,
          color: "#FFE26A",
          y: 146,
          tilt: -1.6,
        },
      ];
    case "mech_bakhia": {
      const tCan = getWordTime(seg, "cắn", 0.6);
      return [
        {
          text: "BA KHÍA!",
          start: getWordTime(seg, "ba", 0.3),
          end: tCan - 0.06,
          color: "#FFE26A",
          y: 205,
          tilt: -2.2,
        },
        {
          text: "CẮN VỤN!",
          start: tCan,
          end: e - 0.04,
          color: "#FFA94D",
          y: 205,
          tilt: 2.2,
        },
      ];
    }
    case "mech_foodchain": {
      const tCon = getWordTime(seg, "con", 0.48);
      const tTom = getWordTime(seg, "tôm", 0.78);
      return [
        {
          text: "VI KHUẨN BÁM",
          start: getWordTime(seg, "vi", 0.2),
          end: tCon - 0.06,
          color: "#8CF5B8",
          y: 148,
          tilt: -1.5,
        },
        {
          text: "CON LI TI ĂN",
          start: tCon,
          end: tTom - 0.06,
          color: "#FFE26A",
          y: 148,
          tilt: 1.5,
        },
        {
          text: "TÔM ĐỚP GỌN!",
          start: tTom,
          end: e - 0.04,
          color: "#8BE9FF",
          y: 148,
          tilt: -1.8,
        },
      ];
    }
    case "mech_high_tide":
      return [
        {
          text: "MỞ CỐNG!",
          start: getWordTime(seg, "mở", 0.24),
          end: e - 0.04,
          color: "#FFE26A",
          y: 230,
          tilt: -2.0,
        },
      ];
    case "mech_low_tide": {
      const tChui = getWordTime(seg, "tôm", 0.5);
      return [
        {
          text: "ĐẶT LỜ!",
          start: getWordTime(seg, "đặt", 0.2),
          end: tChui - 0.06,
          color: "#8BE9FF",
          y: 228,
          tilt: 1.8,
        },
        {
          text: "TÔM CHUI VÔ LỜ!",
          start: tChui,
          end: e - 0.04,
          color: "#A9F078",
          y: 222,
          tilt: -2.0,
        },
      ];
    }
    case "mech_cockles": {
      const tSo = getWordTime(seg, "rải", 0.52);
      return [
        {
          text: "THẢ CUA!",
          start: getWordTime(seg, "thả", 0.05),
          end: tSo - 0.06,
          color: "#FFE26A",
          y: 230,
          tilt: 1.8,
        },
        {
          text: "RẢI SÒ HUYẾT",
          start: tSo,
          end: e - 0.04,
          color: "#FFA6B8",
          y: 230,
          tilt: -2.0,
        },
      ];
    }
    case "balance_hypoxia": {
      const tNgop = getWordTime(seg, "tôm", 0.72);
      return [
        {
          text: "HÚT HẾT Ô XY!",
          start: getWordTime(seg, "lá", 0.08),
          end: tNgop - 0.06,
          color: "#FF6B4A",
          y: 146,
          tilt: -1.8,
        },
        {
          text: "TÔM NGỘP!",
          start: tNgop,
          end: e - 0.04,
          color: "#FF4D42",
          y: 146,
          tilt: 2.2,
        },
      ];
    }
    case "balance_ratio":
      return [
        {
          text: "HƠN NỬA LÀ RỪNG",
          start: getWordTime(seg, "hơn", 0.3),
          end: e - 0.04,
          color: "#A9F078",
          y: 168,
          tilt: -1.6,
        },
      ];
    case "value_export": {
      const tCn = getWordTime(seg, "chứng", 0.52);
      const tBan = getWordTime(seg, "đem", 0.74);
      return [
        {
          text: "KHÔNG CÁM · THUỐC",
          start: s + 0.05,
          end: tCn - 0.06,
          color: "#FFE26A",
          y: 162,
          tilt: -1.5,
        },
        {
          text: "SINH THÁI!",
          start: tCn,
          end: tBan - 0.06,
          color: "#7BF588",
          y: 162,
          tilt: 2.0,
        },
        {
          text: "ĐI NƯỚC NGOÀI!",
          start: tBan,
          end: e - 0.04,
          color: "#8BE9FF",
          y: 162,
          tilt: -1.8,
        },
      ];
    }
    case "value_storm":
      return [
        {
          text: "RỪNG ĐỠ SÓNG!",
          start: getWordTime(seg, "bão", 0.05),
          end: e - 0.04,
          color: "#8BE9FF",
          y: 230,
          tilt: -2.0,
        },
      ];
    case "ending_night":
      return [
        {
          text: "LÁCH CÁCH...",
          start: getWordTime(seg, "ba", 0.52),
          end: e - 0.04,
          color: "#FFF1A8",
          y: 228,
          tilt: -1.8,
        },
      ];
    case "ending_proverb": {
      const tRe = getWordTime(seg, "rễ", 0.16);
      const tDat = getWordTime(seg, "đất", 0.32);
      const tHoi = getWordTime(seg, "hỏi", 0.52);
      const tRung = getWordTime(seg, "chỉ", 0.78);
      return [
        { text: "LÁ NUÔI TÔM", start: s + 0.04, end: tRe - 0.05, color: "#FFE26A", y: 225, tilt: -2.0 },
        { text: "RỄ GIỮ ĐẤT", start: tRe, end: tDat - 0.05, color: "#A9F078", y: 225, tilt: 1.8 },
        { text: "ĐẤT NUÔI NGƯỜI", start: tDat, end: tHoi - 0.05, color: "#8BE9FF", y: 225, tilt: -1.8 },
        { text: "BÍ QUYẾT?", start: tHoi, end: tRung - 0.05, color: "#FFE26A", y: 225, tilt: 2.2 },
        { text: "Ở TRONG RỪNG!", start: tRung, end: e - 0.04, color: "#A9F078", y: 225, tilt: -1.8 },
      ];
    }
    default:
      return [];
  }
}

export class Timeline extends BaseTimeline {
  constructor(data) {
    super(data, buildTitleBeats);
  }
}
