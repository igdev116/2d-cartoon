import { BaseTimeline } from "../../../src/engine/timeline_core.js";

const AMBER = "#FFB300";
const GOLD = "#FFD54F";
const RED = "#FF5252";
const CYAN = "#4DD0E1";
const MINT = "#69F0AE";

function buildTitleBeats(seg) {
  const s = seg.start;
  const e = seg.end;
  // Always leave >= 0.14s margin before seg.end for crisp EASE_POP_OUT (scale -> 0) and <= 28 chars!
  const cap = (dur) => Math.min(e - 0.14, s + dur);

  switch (seg.sceneKey) {
    case "hook_no_cement_well":
      return [{ text: "XÂY GIẾNG KHÔNG XI MĂNG!", start: s, end: cap(3.2), color: GOLD, y: 215 }];
    case "hook_century_cool_water":
      return [{ text: "TRĂM NĂM VẪN MÁT NGỌT!", start: s + 0.1, end: cap(3.3), color: CYAN, y: 215 }];
    case "laterite_intro_xu_doai":
      return [{ text: "ĐÁ ĐỎ LỖ CHỖ NHƯ TỔ ONG!", start: s + 0.05, end: cap(2.0), color: AMBER, y: 215 }];
    case "soft_clay_cutting":
      return [{ text: "MỚI ĐÀO MỀM NHƯ ĐẤT SÉT!", start: s + 0.1, end: cap(3.5), color: GOLD, y: 215 }];
    case "sun_iron_hardening":
      return [{ text: "PHƠI NẮNG GIÓ → HÓA CỨNG!", start: s + 0.1, end: cap(3.4), color: AMBER, y: 215 }];
    case "dry_stack_ring":
      return [{ text: "XẾP VÒNG TRÒN KHÔNG VỮA!", start: s + 0.1, end: cap(3.1), color: GOLD, y: 215 }];
    case "porous_vein_seepage":
      return [{ text: "LỖ XỐP ĐÓN MẠCH NƯỚC NGẦM!", start: s + 0.05, end: cap(2.95), color: CYAN, y: 175 }];
    case "natural_gravel_filter":
      return [{ text: "VÁCH ĐÁ + CÁT SỎI TỰ LỌC!", start: s + 0.05, end: cap(2.6), color: MINT, y: 185 }];
    case "twist_cement_plaster":
      return [{ text: "ÔNG LÉN TRÁT KÍN XI MĂNG!", start: s + 0.15, end: cap(3.5), color: RED, y: 215 }];
    case "twist_dry_bucket_clunk":
      return [{ text: "THẢ GẦU KÊU CỘP: KHÔ RANG!", start: s + 0.1, end: cap(3.5), color: RED, y: 215 }];
    case "twist_chip_cement_off":
      return [{ text: "ĐỤC XI MĂNG → GIẾNG THỞ LẠI!", start: s + 0.1, end: cap(3.3), color: CYAN, y: 215 }];
    case "deep_earth_insulation":
      return [{ text: "TẦNG ĐẤT DÀY GIỮ NHIỆT ĐỀU!", start: s + 0.1, end: cap(3.5), color: GOLD, y: 180 }];
    case "summer_cool_winter_warm":
      return [{ text: "HÈ MÁT LẠNH • ĐÔNG ẤM TAY!", start: s + 0.1, end: cap(3.4), color: CYAN, y: 215 }];
    case "closing_cycle_summary":
      return [{ text: "ĐÁ ONG • LỖ XỐP • LÒNG ĐẤT!", start: s + 0.05, end: cap(3.2), color: GOLD, y: 180 }];
    case "closing_village_legacy":
      return [{ text: "NƯỚC SẠCH DÙNG NHIỀU ĐỜI!", start: s + 0.1, end: cap(3.2), color: MINT, y: 215 }];
    case "closing_loop":
      return [{ text: "THUẬN MẠCH ĐẤT TRĂM NĂM!", start: s + 0.05, end: cap(2.0), color: GOLD, y: 215 }];
    default:
      return [];
  }
}

export class Timeline extends BaseTimeline {
  constructor(data) {
    super(data, buildTitleBeats);
  }
}
