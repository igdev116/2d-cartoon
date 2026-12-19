import { BaseTimeline, getWordTime } from "../../../src/engine/timeline_core.js";

const AMBER = "#FFB300";
const GOLD = "#FFD54F";
const RED = "#FF5252";
const CYAN = "#4DD0E1";
const MINT = "#69F0AE";

function buildTitleBeats(seg) {
  const e = seg.end;
  // Sync EVERY Bottom Kinetic Hook directly to its exact spoken keyword via `getWordTime`
  // (NEVER early before voice mentions it!), omit `y` to use sleek bottom `SAFE_ZONE.bottomHookY (975)`!
  const beat = (text, keyword, fallbackFrac, color, maxDur = 3.5) => {
    const start = getWordTime(seg, keyword, fallbackFrac);
    const end = Math.min(e - 0.12, start + maxDur);
    return [{ text, start, end: Math.max(start + 0.65, end), color }];
  };

  switch (seg.sceneKey) {
    case "hook_tilted_branch":
      return beat("CHỈ GÁC NHÁNH CÂY NGHIÊNG!", "chỉ", 0.55, GOLD);
    case "hook_meter_long_comb":
      return beat("ONG KHOÁI XÂY TỔ DÀI CẢ MÉT!", "ong", 0.30, AMBER);
    case "clearing_morning_sun":
      return beat("CHỌN TRẢNG TRỐNG NẮNG SỚM!", "chọn", 0.32, GOLD);
    case "peel_smooth_branch":
      return beat("VÓT DẸP • LỘT VỎ CHỐNG KIẾN!", "vót", 0.28, AMBER);
    case "angle_thirty_degrees":
      return beat("GÁC NGHIÊNG 30° ĐÓN NẮNG!", "gác", 0.25, GOLD);
    case "rain_runoff_sun_warm": {
      const tSun = getWordTime(seg, "nắng", 0.20);
      const tRain = getWordTime(seg, "mưa", 0.48);
      return [
        { text: "NẮNG SỚM SƯỞI ẤM TỔ!", start: tSun, end: Math.max(tSun + 0.6, tRain - 0.14), color: GOLD },
        { text: "MƯA CHẢY TUỘT KHÔNG ƯỚT MẬT!", start: tRain, end: Math.min(e - 0.12, tRain + 3.2), color: CYAN },
      ];
    }
    case "bees_build_giant_comb":
      return beat("BÁM BỤNG KÈO XÂY TỔ BỰ!", "bám", 0.35, AMBER);
    case "honey_top_brood_bottom":
      return beat("TRÊN MẬT VÀNG • DƯỚI NHỘNG!", "gom", 0.25, GOLD);
    case "boat_harvest_torch":
      return beat("CHÈO XUỒNG MANG CON CÚI!", "chèo", 0.50, MINT);
    case "gentle_white_smoke":
      return beat("KHÓI TRẮNG NHẸ CHO ONG DẠT!", "khói", 0.16, CYAN);
    case "cut_honey_leave_brood":
      return beat("CẮT MẬT • CHỪA TÀNG NHỘNG!", "cắt", 0.06, GOLD);
    case "twist_flat_branch_greedy":
      return beat("GÁC KÈO NGANG • CẮT SẠCH TỔ!", "gác", 0.18, RED);
    case "twist_rain_chase_splash":
      return beat("ONG RƯỢT NHẢY TÙM MƯƠNG!", "ong", 0.30, RED);
    case "twist_ba_laughs_fix":
      return beat("GÁC NGHIÊNG & CHỪA TỔ NHỘNG!", "gác", 0.42, MINT);
    case "closing_cycle_summary":
      return beat("HOA • KÈO 30° • CHỪA NHỘNG!", "rừng", 0.0, GOLD);
    case "closing_loop":
      return beat("CHỐNG XUỒNG RA GÁC KÈO MỚI!", "chống", 0.40, GOLD);
    default:
      return [];
  }
}

export class Timeline extends BaseTimeline {
  constructor(data) {
    super(data, buildTitleBeats);
  }
}
