import { BaseTimeline, getWordTime } from "../../../src/engine/timeline_core.js";

const AMBER = "#FFB300";
const GOLD = "#FFD54F";
const RED = "#FF5252";
const CYAN = "#4DD0E1";
const MINT = "#69F0AE";

function buildTitleBeats(seg) {
  const e = seg.end;
  // Sync EVERY sleek Bottom Kinetic Hook (`y = 1070`, <= 28 chars) strictly to its spoken keyword via `getWordTime`!
  const beat = (text, keyword, fallbackFrac, color, maxDur = 3.5) => {
    const start = getWordTime(seg, keyword, fallbackFrac);
    const end = Math.min(e - 0.14, start + maxDur);
    return [{ text, start, end: Math.max(start + 0.55, end), color }];
  };

  switch (seg.sceneKey) {
    case "hook_sink_bamboo_mud_pond":
      return beat("DÌM TRE XUỐNG ĐÁY AO BÙN!", "dìm", 0.65, GOLD);
    case "cut_mature_winter_bamboo":
      return beat("CHẶT TRE GIÀ CUỐI ĐÔNG!", "chặt", 0.22, MINT);
    case "bundle_weight_stones_pond":
      return beat("CHÈN ĐÁ NẶNG CHO CHÌM HẲN!", "chèn", 0.52, CYAN);
    case "macro_bacteria_enter_fibers":
      return beat("VI KHUẨN CHUI VÔ THỚ TRE!", "vi", 0.35, MINT);
    case "macro_bacteria_eat_starch":
      return beat("ĂN SẠCH TINH BỘT NGỌT!", "ăn", 0.08, GOLD);
    case "pond_bubbles_months_pass":
      return beat("SỦI BỌT RÚT SẠCH ĐƯỜNG!", "bọt", 0.32, CYAN);
    case "haul_wash_shade_dry_golden":
      return beat("PHƠI RÂM • VÀNG ÓNG CỨNG ĐANH", "vàng", 0.55, GOLD);
    case "macro_termites_break_teeth":
      return beat("MỐI CẮN GÃY RĂNG • BỎ CHẠY!", "gãy", 0.50, AMBER);
    case "sturdy_house_rafters_decades":
      return beat("KÈO CỘT BỀN HÀNG CHỤC NĂM!", "đứng", 0.45, GOLD);
    case "twist_impatient_fresh_bamboo_coop":
      return beat("NÔN NÓNG • GÁC TRE TƯƠI!", "tươi", 0.45, RED);
    case "twist_termites_hollow_coop_collapse":
      return beat("MỌT GẶM RỖNG • SẬP CÁI RẦM!", "mọt", 0.25, RED);
    case "twist_ong_crouch_neighbors_laugh":
      return beat("ÔNG TIẾC HÙI HỤI • CẢ XÓM CƯỜI", "ngồi", 0.15, AMBER);
    case "closing_cycle_seamless_loop":
      return beat("TRE GIÀ • NGÂM BÙN • BỀN LÂU!", "tre", 0.05, GOLD, 3.0);
    default:
      return [];
  }
}

export class Timeline extends BaseTimeline {
  constructor(data) {
    super(data, buildTitleBeats);
  }
}
