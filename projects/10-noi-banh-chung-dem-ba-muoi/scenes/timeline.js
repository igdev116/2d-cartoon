import { BaseTimeline, getWordTime } from "../../../src/engine/timeline_core.js";

function buildTitleBeats(seg) {
  const s = seg.start;
  const e = seg.end;
  const mid = (s + e) * 0.5;
  switch (seg.sceneKey) {
    case "hook_banh_chung": {
      const tXanh = getWordTime(seg, "xanh", 0.54);
      return [
        {
          text: "LUỘC MƯỜI TIẾNG!",
          start: s + 0.06,
          end: tXanh - 0.04,
          color: "#FFE26A",
          y: 162,
          tilt: -1.8,
        },
        {
          text: "XANH RÌ · KHÔNG THIU!",
          start: tXanh,
          end: e - 0.03,
          color: "#A9F078",
          y: 162,
          tilt: 2.0,
        },
      ];
    }
    case "prep_leaves_rice":
      return [
        {
          text: "LÁ DONG · HẠT NẾP",
          start: s + 0.08,
          end: e - 0.03,
          color: "#A9F078",
          y: 205,
          tilt: -1.6,
        },
      ];
    case "prep_ingredients": {
      const tThit = getWordTime(seg, "thịt", 0.52);
      return [
        {
          text: "NGÂM NẾP · ĐỒ ĐẬU",
          start: s + 0.08,
          end: tThit - 0.05,
          color: "#FFE26A",
          y: 205,
          tilt: 1.8,
        },
        {
          text: "THỊT BA CHỈ ƯỚP TIÊU",
          start: tThit,
          end: e - 0.03,
          color: "#FFB86B",
          y: 205,
          tilt: -1.6,
        },
      ];
    }
    case "fold_la_dong": {
      const tMat = getWordTime(seg, "mặt", 0.5);
      return [
        {
          text: "LAU KHÔ LÁ DONG",
          start: s + 0.08,
          end: tMat - 0.05,
          color: "#A9F078",
          y: 205,
          tilt: -1.8,
        },
        {
          text: "ÚP MẶT XANH VÔ TRONG",
          start: tMat,
          end: e - 0.03,
          color: "#98F568",
          y: 205,
          tilt: 1.8,
        },
      ];
    }
    case "pork_fat_melt": {
      const tTan = getWordTime(seg, "tan", 0.48);
      return [
        {
          text: "MỠ NẰM Ở GIỮA",
          start: s + 0.08,
          end: tTan - 0.05,
          color: "#FFB86B",
          y: 162,
          tilt: -1.6,
        },
        {
          text: "TAN RA GIỮ MỀM!",
          start: tTan,
          end: e - 0.03,
          color: "#FFE26A",
          y: 162,
          tilt: 1.8,
        },
      ];
    }
    case "tie_intro":
      return [
        {
          text: "BUỘC LẠT GIANG!",
          start: s + 0.05,
          end: e - 0.03,
          color: "#FFB86B",
          y: 205,
          tilt: -2.0,
        },
      ];
    case "tie_too_tight":
      return [
        {
          text: "ĐỨT LẠT PHÒI NHÂN!",
          start: getWordTime(seg, "đứt", 0.36) - 0.3,
          end: e - 0.03,
          color: "#FF5252",
          y: 205,
          tilt: 2.2,
        },
      ];
    case "tie_too_loose":
      return [
        {
          text: "BUỘC LỎNG NHÃO NHOÉT!",
          start: s + 0.08,
          end: e - 0.03,
          color: "#8BE9FF",
          y: 205,
          tilt: -2.0,
        },
      ];
    case "ba_tie_line_pot": {
      const tXep = getWordTime(seg, "xếp", 0.54);
      return [
        {
          text: "BUỘC VỪA TAY!",
          start: s + 0.06,
          end: tXep - 0.04,
          color: "#A9F078",
          y: 205,
          tilt: -1.6,
        },
        {
          text: "LÓT CUỐNG CHỐNG CHÁY",
          start: tXep,
          end: e - 0.03,
          color: "#FFE26A",
          y: 205,
          tilt: 1.8,
        },
      ];
    }
    case "boil_night_30": {
      const tMid = s + (e - s) * 0.48;
      return [
        {
          text: "ĐUN SÔI BÙNG!",
          start: s + 0.08,
          end: tMid - 0.05,
          color: "#FFB86B",
          y: 205,
          tilt: -1.8,
        },
        {
          text: "LIU RIU ĐÊM BA MƯƠI",
          start: tMid,
          end: e - 0.03,
          color: "#FFE26A",
          y: 205,
          tilt: 1.6,
        },
      ];
    }
    case "chlorophyll_green": {
      const tNhuom = getWordTime(seg, "nhuộm", 0.52);
      return [
        {
          text: "LÁ DONG THÔI MÀU",
          start: s + 0.08,
          end: tNhuom - 0.05,
          color: "#A9F078",
          y: 162,
          tilt: -1.6,
        },
        {
          text: "NHUỘM NẾP XANH MƯỚT!",
          start: tNhuom,
          end: e - 0.03,
          color: "#98F568",
          y: 162,
          tilt: 1.8,
        },
      ];
    }
    case "ong_doze_burn":
      return [
        {
          text: "CẠN NỒI KHÉT LẸT!",
          start: getWordTime(seg, "cạn", 0.42) - 0.3,
          end: e - 0.03,
          color: "#FF5252",
          y: 205,
          tilt: -2.2,
        },
      ];
    case "cold_water_shock": {
      const tMid = s + (e - s) * 0.48;
      return [
        {
          text: "ĐỔ NƯỚC LẠNH VÔ!",
          start: s + 0.08,
          end: tMid - 0.05,
          color: "#8BE9FF",
          y: 162,
          tilt: -1.8,
        },
        {
          text: "SƯỢNG CỨNG · LẠI GẠO!",
          start: tMid,
          end: e - 0.03,
          color: "#FF8A80",
          y: 162,
          tilt: 2.0,
        },
      ];
    }
    case "hot_kettle_rule": {
      const tCham = getWordTime(seg, "châm", 0.5);
      return [
        {
          text: "GIỮ ẤM NƯỚC SÔI",
          start: s + 0.08,
          end: tCham - 0.05,
          color: "#FFE26A",
          y: 205,
          tilt: -1.6,
        },
        {
          text: "CHÂM NÓNG CHÍN RỀN!",
          start: tCham,
          end: e - 0.03,
          color: "#FFB86B",
          y: 205,
          tilt: 1.8,
        },
      ];
    }
    case "wash_sap_shell": {
      const tRua = getWordTime(seg, "rửa", 0.46);
      return [
        {
          text: "ĐỦ MƯỜI TIẾNG!",
          start: s + 0.08,
          end: tRua - 0.05,
          color: "#FFE26A",
          y: 205,
          tilt: -1.8,
        },
        {
          text: "RỬA SẠCH NHỰA LÁ",
          start: tRua,
          end: e - 0.03,
          color: "#8BE9FF",
          y: 205,
          tilt: 1.6,
        },
      ];
    }
    case "stone_press_water": {
      const tEp = getWordTime(seg, "ép", 0.5);
      return [
        {
          text: "ĐẶT TẢNG ĐÁ NẶNG",
          start: s + 0.08,
          end: tEp - 0.05,
          color: "#FFB86B",
          y: 205,
          tilt: -1.8,
        },
        {
          text: "ÉP KIỆT NƯỚC THỪA!",
          start: tEp,
          end: e - 0.03,
          color: "#FFE26A",
          y: 205,
          tilt: 2.0,
        },
      ];
    }
    case "firm_chewy_block":
      return [
        {
          text: "VUÔNG VỨC · DẺO RỀN!",
          start: s + 0.08,
          end: e - 0.03,
          color: "#A9F078",
          y: 205,
          tilt: 1.8,
        },
      ];
    case "tet_morning_slice": {
      const tCat = getWordTime(seg, "cắt", 0.5);
      return [
        {
          text: "SÁNG MÙNG MỘT!",
          start: s + 0.08,
          end: tCat - 0.05,
          color: "#FFB8CE",
          y: 205,
          tilt: -1.6,
        },
        {
          text: "KÉO LẠT CẮT TÁM MIẾNG!",
          start: tCat,
          end: e - 0.03,
          color: "#FFE26A",
          y: 205,
          tilt: 1.8,
        },
      ];
    }
    case "closing_summary": {
      const t1 = s + (e - s) * 0.34;
      const t2 = s + (e - s) * 0.67;
      return [
        {
          text: "LÁ XANH · MỠ MỀM",
          start: s + 0.08,
          end: t1 - 0.05,
          color: "#A9F078",
          y: 162,
          tilt: -1.6,
        },
        {
          text: "LỬA ĐỀU · ĐÁ ÉP RỀN",
          start: t1,
          end: t2 - 0.05,
          color: "#FFB86B",
          y: 162,
          tilt: 1.6,
        },
        {
          text: "TRỌN VẸN TẾT QUÊ MÌNH!",
          start: t2,
          end: e - 0.06,
          color: "#FFE26A",
          y: 162,
          tilt: -1.4,
        },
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
