import { BaseTimeline } from "../../../src/engine/timeline_core.js";

const AMBER = "#FFB300";
const GOLD = "#FFD54F";
const RED = "#FF5252";
const CYAN = "#4DD0E1";
const MINT = "#69F0AE";

function buildTitleBeats(seg) {
  const s = seg.start;
  const e = seg.end;
  // Always leave >= 0.16s before seg end so drawKineticTitle exits cleanly via EASE_POP_OUT (scale -> 0)!
  const cap = (dur) => Math.min(e - 0.14, s + dur);

  switch (seg.sceneKey) {
    case "hook_spoiled_fish":
      return [{ text: "CÁ PHƠI NẮNG NỬA NGÀY LÀ ƯƠN!", start: s, end: cap(3.0), color: RED, y: 215 }];
    case "hook_barrel_sun":
      return [{ text: "TRỘN MUỐI Ủ NẮNG SUỐT 1 NĂM!", start: s + 0.1, end: cap(3.4), color: GOLD, y: 215 }];
    case "hook_amber_reveal":
      return [{ text: "TRONG VẮT MÀU CÁNH GIÁN!", start: s + 0.12, end: cap(3.4), color: AMBER, y: 215 }];
    case "golden_ratio_3_1":
      return [{ text: "TỶ LỆ VÀNG: 3 CÁ – 1 MUỐI!", start: s + 0.1, end: cap(3.2), color: GOLD, y: 180 }];
    case "aged_sea_salt":
      return [{ text: "MUỐI Ủ KHO 1 NĂM HẾT CHÁT!", start: s + 0.1, end: cap(2.9), color: CYAN, y: 215 }];
    case "salt_blocks_bacteria":
      return [{ text: "MUỐI KHÓA CHẶT VI KHUẨN THỐI!", start: s + 0.05, end: cap(2.35), color: CYAN, y: 162 }];
    case "fish_enzyme_magic":
      return [{ text: "MEN BỤNG CÁ TẠO VỊ NGỌT HẬU!", start: s + 0.1, end: cap(3.4), color: GOLD, y: 162 }];
    case "bamboo_press_rocks":
      return [{ text: "GÀI VỈ TRE • ĐÈ ĐÁ PHƠI NẮNG!", start: s + 0.1, end: cap(3.3), color: MINT, y: 215 }];
    case "twist_too_little_salt":
      return [{ text: "ÔNG TIẾC MUỐI: RẮC CÓ TÍ XÍU!", start: s + 0.05, end: cap(2.6), color: AMBER, y: 215 }];
    case "twist_stinky_foam":
      return [{ text: "3 HÔM NỔI BỌT CHUA LOÉT!", start: s + 0.05, end: cap(3.3), color: RED, y: 215 }];
    case "twelve_months_ferment":
      return [{ text: "Ủ RÒNG 12 THÁNG → CỐT ĐẬM ĐÀ!", start: s + 0.15, end: cap(3.5), color: AMBER, y: 175 }];
    case "natural_husk_filter":
      return [{ text: "CÁI LÙ TRẤU: BỘ LỌC TỰ NHIÊN!", start: s + 0.05, end: cap(2.55), color: GOLD, y: 210 }];
    case "recirculate_pull":
      return [{ text: "KÉO LÙ TƯỚI NGƯỢC NHIỀU VÒNG!", start: s + 0.1, end: cap(3.35), color: CYAN, y: 215 }];
    case "first_drop_mam_nhi":
      return [{ text: "ĐỢT ĐẦU: MẮM NHĨ NGON NHẤT!", start: s + 0.1, end: cap(3.4), color: AMBER, y: 215 }];
    case "closing_trinity":
      return [{ text: "MUỐI • NẮNG • THỜI GIAN!", start: s + 0.05, end: cap(3.35), color: GOLD, y: 185 }];
    case "closing_loop":
      return [{ text: "NẮNG CẢ NĂM CÁ VẪN NGON!", start: s + 0.15, end: cap(3.5), color: MINT, y: 215 }];
    default:
      return [];
  }
}

export class Timeline extends BaseTimeline {
  constructor(data) {
    super(data, buildTitleBeats);
  }
}
