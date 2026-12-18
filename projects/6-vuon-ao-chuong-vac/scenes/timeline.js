import { BaseTimeline, getWordTime } from "../../../src/engine/timeline_core.js";

function buildTitleBeats(seg) {
  const s = seg.start;
  const e = seg.end;
  switch (seg.sceneKey) {
    case "hook_dig": {
      const tNen = getWordTime(seg, "đắp", 0.72);
      return [
        {
          text: "KHÔNG NUÔI CÁ!",
          start: getWordTime(seg, "không", 0.25),
          end: tNen - 0.04,
          color: "#FF6B4A",
          y: 210,
          tilt: -2.2,
        },
        {
          text: "ĐẮP NỀN NHÀ!",
          start: tNen,
          end: e - 0.03,
          color: "#FFE26A",
          y: 225,
          tilt: 2.0,
        },
      ];
    }
    case "rain_pond": {
      const tTha = getWordTime(seg, "thôi", 0.72);
      return [
        {
          text: "MƯA ĐẦY HỐ",
          start: getWordTime(seg, "mưa", 0.35),
          end: tTha - 0.04,
          color: "#8BE9FF",
          y: 230,
          tilt: -1.8,
        },
        {
          text: "THẢ CÁ!",
          start: tTha,
          end: e - 0.03,
          color: "#A9F078",
          y: 230,
          tilt: 2.2,
        },
      ];
    }
    case "feed_cost":
      return [
        {
          text: "CÁM TỐN TIỀN!",
          start: getWordTime(seg, "cám", 0.5),
          end: e - 0.03,
          color: "#FF6B4A",
          y: 200,
          tilt: -2.0,
        },
      ];
    case "pig_manure": {
      const tBon = getWordTime(seg, "bón", 0.72);
      return [
        {
          text: "PHÂN CHUỒNG",
          start: getWordTime(seg, "phân", 0.28),
          end: tBon - 0.04,
          color: "#FFE26A",
          y: 225,
          tilt: -1.8,
        },
        {
          text: "BÓN XUỐNG AO",
          start: tBon,
          end: e - 0.03,
          color: "#A9F078",
          y: 225,
          tilt: 1.8,
        },
      ];
    }
    case "food_chain": {
      const tLiTi = getWordTime(seg, "sinh", 0.52);
      const tLoc = getWordTime(seg, "mè", 0.72);
      return [
        {
          text: "PHÂN NUÔI TẢO",
          start: getWordTime(seg, "phân", 0.25),
          end: tLiTi - 0.04,
          color: "#8CF5B8",
          y: 146,
          tilt: -1.5,
        },
        {
          text: "SINH VẬT LI TI",
          start: tLiTi,
          end: tLoc - 0.04,
          color: "#FFE26A",
          y: 146,
          tilt: 1.5,
        },
        {
          text: "CÁ MÈ LỌC HẾT!",
          start: tLoc,
          end: e - 0.03,
          color: "#8BE9FF",
          y: 146,
          tilt: -1.8,
        },
      ];
    }
    case "greedy_dump":
      return [
        {
          text: "ĐỔ CẢ XE!",
          start: getWordTime(seg, "đổ", 0.42),
          end: e - 0.03,
          color: "#FF6B4A",
          y: 230,
          size: 98,
          tilt: 2.4,
        },
      ];
    case "fish_gasp":
      return [
        {
          text: "CÁ NGOI ĐẦU!",
          start: getWordTime(seg, "ngoi", 0.28),
          end: e - 0.03,
          color: "#FF4D42",
          y: 152,
          tilt: -2.2,
        },
      ];
    case "night_algae": {
      // Exact split per feedback.md Item 4: bright daylight `BAN NGÀY: NHẢ Ô XY` -> switches to `ĐÊM: HÚT Ô XY!` right on "ban đêm"!
      const tDem = Math.max(s + 1.8, getWordTime(seg, "đêm", 0.56) - 0.16);
      return [
        {
          text: "BAN NGÀY: NHẢ Ô XY",
          start: getWordTime(seg, "ngày", 0.14),
          end: tDem - 0.05,
          color: "#A9F078",
          y: 152,
          tilt: -1.6,
        },
        {
          text: "ĐÊM: HÚT Ô XY!",
          start: tDem,
          end: e - 0.03,
          color: "#FFE26A",
          y: 152,
          tilt: 1.8,
        },
      ];
    }
    case "rot_deplete":
      return [
        {
          text: "AO CẠN HƠI!",
          start: getWordTime(seg, "ngốn", 0.35),
          end: e - 0.03,
          color: "#FF4D42",
          y: 152,
          tilt: -2.0,
        },
      ];
    case "rescue_pump": {
      const tIt = getWordTime(seg, "mỗi", 0.65);
      return [
        {
          text: "BƠM NƯỚC MỚI!",
          start: getWordTime(seg, "bơm", 0.22),
          end: tIt - 0.04,
          color: "#8BE9FF",
          y: 156,
          tilt: 1.8,
        },
        {
          text: "MỖI LẦN ÍT THÔI",
          start: tIt,
          end: e - 0.03,
          color: "#A9F078",
          y: 156,
          tilt: -1.6,
        },
      ];
    }
    case "biogas_in": {
      const tHam = getWordTime(seg, "hầm", 0.72);
      return [
        {
          text: "HÔI CẢ XÓM!",
          start: getWordTime(seg, "hôi", 0.42),
          end: tHam - 0.04,
          color: "#C4EB68",
          y: 225,
          tilt: -2.0,
        },
        {
          text: "XUỐNG HẦM KÍN!",
          start: tHam,
          end: e - 0.03,
          color: "#FFE26A",
          y: 225,
          tilt: 2.0,
        },
      ];
    }
    case "biogas_stove": {
      const tBep = getWordTime(seg, "bếp", 0.65);
      return [
        {
          text: "KHÍ ĐỐT BIOGAS!",
          start: getWordTime(seg, "khí", 0.32),
          end: tBep - 0.04,
          color: "#FFE26A",
          y: 220,
          tilt: -1.8,
        },
        {
          text: "NẤU CƠM NGON!",
          start: tBep,
          end: e - 0.03,
          color: "#8BE9FF",
          y: 220,
          tilt: 1.8,
        },
      ];
    }
    case "water_corn": {
      const tNgo = getWordTime(seg, "tưới", 0.78);
      return [
        {
          text: "PHA LOÃNG",
          start: getWordTime(seg, "bẩn", 0.55),
          end: tNgo - 0.04,
          color: "#8BE9FF",
          y: 225,
          tilt: -1.8,
        },
        {
          text: "TƯỚI NGÔ!",
          start: tNgo,
          end: e - 0.03,
          color: "#A9F078",
          y: 225,
          tilt: 2.0,
        },
      ];
    }
    case "warn_raw":
      return [
        {
          text: "CẤM RAU SỐNG!",
          start: s + 0.04,
          end: e - 0.03,
          color: "#FF4D42",
          y: 175,
          tilt: -2.2,
        },
      ];
    case "grass_carp": {
      const tMe = getWordTime(seg, "phân", 0.6);
      return [
        {
          text: "CỎ → CÁ TRẮM",
          start: getWordTime(seg, "cắt", 0.25),
          end: tMe - 0.04,
          color: "#A9F078",
          y: 225,
          tilt: -1.8,
        },
        {
          text: "NUÔI CÁ MÈ!",
          start: tMe,
          end: e - 0.03,
          color: "#8BE9FF",
          y: 225,
          tilt: 2.0,
        },
      ];
    }
    case "drain_mud": {
      const tBun = getWordTime(seg, "bùn", 0.45);
      return [
        {
          text: "TÁT AO!",
          start: getWordTime(seg, "tát", 0.04),
          end: tBun - 0.04,
          color: "#8BE9FF",
          y: 225,
          tilt: -2.0,
        },
        {
          text: "BÙN BÉO ĐẮP GỐC!",
          start: tBun,
          end: e - 0.03,
          color: "#FFE26A",
          y: 225,
          tilt: 1.8,
        },
      ];
    }
    case "back_to_pig":
      return [
        {
          text: "VỀ MÁNG LỢN!",
          start: getWordTime(seg, "quay", 0.52),
          end: e - 0.03,
          color: "#FFA6B8",
          y: 225,
          tilt: -1.8,
        },
      ];
    case "vac_cycle":
      return [
        {
          text: "VƯỜN · AO · CHUỒNG",
          start: s + 0.04,
          end: e - 0.03,
          color: "#A9F078",
          y: 152,
          tilt: 1.6,
        },
      ];
    case "not_auto": {
      const tKhung = getWordTime(seg, "lợn", 0.58);
      return [
        {
          text: "KHÔNG TỰ CHẠY!",
          start: getWordTime(seg, "không", 0.06),
          end: tKhung - 0.04,
          color: "#FF6B4A",
          y: 152,
          tilt: -2.0,
        },
        {
          text: "CẢ VÒNG KHỰNG LẠI!",
          start: tKhung,
          end: e - 0.03,
          color: "#FF4D42",
          y: 152,
          tilt: 2.2,
        },
      ];
    }
    case "seamless_loop":
      return [
        {
          text: "TỪ MỘT CÁI HỐ!",
          start: getWordTime(seg, "hố", 0.45),
          end: e - 0.03,
          color: "#FFE26A",
          y: 225,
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
