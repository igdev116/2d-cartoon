import { BaseTimeline, getWordTime } from "../../../src/engine/timeline_core.js";

const AMBER = "#FFB300";
const GOLD = "#FFD54F";
const RED = "#FF5252";
const CYAN = "#4DD0E1";
const MINT = "#69F0AE";

function buildTitleBeats(seg) {
  const e = seg.end;
  // Sync EVERY Bottom Kinetic Hook directly to its exact spoken keyword via `getWordTime`
  // Omit `y` to use sleek bottom `SAFE_ZONE.bottomHookY = 1070`!
  const beat = (text, keyword, fallbackFrac, color, maxDur = 3.5) => {
    const start = getWordTime(seg, keyword, fallbackFrac);
    const end = Math.min(e - 0.14, start + maxDur);
    return [{ text, start, end: Math.max(start + 0.55, end), color }];
  };

  switch (seg.sceneKey) {
    case "hook_black_sand_white_salt":
      return beat("MUỐN MUỐI TRẮNG • RẢI CÁT ĐEN!", "rải", 0.65, GOLD);
    case "water_black_sand_morning":
      return beat("TƯỚI NƯỚC BIỂN LÊN CÁT ĐEN!", "tưới", 0.05, CYAN);
    case "black_sand_absorbs_heat":
      return beat("CÁT ĐEN HÚT NẮNG • BỐC HƠI ×2!", "hút", 0.02, AMBER);
    case "salt_coats_sand_grains":
      return beat("MUỐI TRẮNG BÁM KÍN HẠT CÁT!", "hạt", 0.12, GOLD);
    case "shovel_into_filter_box":
      return beat("GOM CÁT MẶN VÔ CHẠT LÓT CÓI!", "gom", 0.02, AMBER);
    case "pour_seawater_brine_drips":
      return beat("RỬA MUỐI THÀNH NƯỚC CHẠT MẶN!", "muối", 0.22, CYAN);
    case "mud_trapped_above_mat":
      return beat("CÁT BÙN GIỮ SẠCH • KHÔNG LỌT!", "giữ", 0.25, MINT);
    case "drop_fresh_egg_test":
      return beat("THẢ TRỨNG GÀ ĐO ĐỘ MẶN!", "thả", 0.30, GOLD);
    case "egg_floats_ready_brine":
      return beat("TRỨNG NỔI BỀNH • ĐẠT CHUẨN!", "nổi", 0.08, MINT);
    case "evaporate_white_salt_mountain":
      return beat("PHƠI NẮNG KẾT THÀNH NÚI MUỐI!", "nắng", 0.45, GOLD);
    case "reuse_washed_sand_loop":
      return beat("TÁI DÙNG CÁT SẠCH • KHÔNG BỎ!", "rải", 0.35, MINT);
    case "twist_storm_clouds_tea":
      return beat("MÂY ĐEN TỚI • BỎ ĐI UỐNG TRÀ", "bỏ", 0.50, RED);
    case "twist_downpour_melts_salt":
      return beat("MƯA RÀO • TAN SẠCH NÚI MUỐI!", "tan", 0.40, RED);
    case "twist_neighbors_tarp_laugh":
      return beat("HÀNG XÓM KÉO BẠT • ÔNG TIẾC!", "kéo", 0.25, AMBER);
    case "closing_cycle_seamless_loop":
      return beat("CÁT NẮNG • LỌC • TRỨNG NỔI!", "cát", 0.0, GOLD, 3.0);
    default:
      return [];
  }
}

export class Timeline extends BaseTimeline {
  constructor(data) {
    super(data, buildTitleBeats);
  }
}
