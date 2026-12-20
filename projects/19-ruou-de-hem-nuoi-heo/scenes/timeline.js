import { BaseTimeline, getWordTime } from "../../../src/engine/timeline_core.js";

const AMBER = "#FFB300";
const GOLD = "#FFD54F";
const RED = "#FF5252";
const CYAN = "#4DD0E1";
const MINT = "#69F0AE";

function buildTitleBeats(seg) {
  const e = seg.end;
  // Sync EVERY Bottom Kinetic Hook directly to its exact spoken keyword via `getWordTime`
  // Omit `y` to place sleekly in deep soil band (`SAFE_ZONE.bottomHookY = 1070`, ZERO overlap with biogas pit `y<=1025`!)
  const beat = (text, keyword, fallbackFrac, color, maxDur = 3.5) => {
    const start = getWordTime(seg, keyword, fallbackFrac);
    const end = Math.min(e - 0.14, start + maxDur);
    return [{ text, start, end: Math.max(start + 0.55, end), color }];
  };

  switch (seg.sceneKey) {
    case "hook_pig_drunk_first":
      return beat("SAY TRƯỚC ÔNG LÀ CON HEO!", "say", 0.36, GOLD);
    case "cook_rice_yeast_jar":
      return beat("NẤU CƠM • RẮC MEN Ủ KHẠP!", "gạo", 0.02, AMBER);
    case "fragrant_whole_village":
      return beat("THƠM NỨC MŨI CẢ XÓM!", "thơm", 0.25, GOLD);
    case "distill_cold_coil_drops":
      return beat("HƠI GẶP LẠNH NHỎ GIỌT RƯỢU!", "hơi", 0.14, CYAN);
    case "flashback_hide_grass_pot":
      return beat("ÔM NỒI CHẠY GIẤU ĐÁM CỎ ĐẾ!", "ôm", 0.35, AMBER);
    case "origin_ruou_de_name":
      return beat("NÊN MỚI CÓ TÊN RƯỢU ĐẾ!", "tên", 0.15, GOLD);
    case "license_approved_no_run":
      return beat("CÓ GIẤY PHÉP • KHỎI CHẠY NỮA!", "giấy", 0.02, MINT);
    case "tiny_profit_rice_wood":
      return beat("TRỪ GẠO CỦI • LỜI CHÚT XÍU!", "trừ", 0.02, RED);
    case "pour_hem_for_pigs":
      return beat("ĐỔ NGUYÊN NỒI HÈM CHO HEO!", "đổ", 0.72, AMBER);
    case "hem_still_has_alcohol":
      return beat("AI DÈ HÈM CÒN HƠI MEN!", "hèm", 0.62, RED);
    case "drunk_pigs_midnight_rooster":
      return beat("HEO NGÁY • GÀ GÁY NỬA ĐÊM!", "heo", 0.02, RED);
    case "boil_off_vapor_mix_bran":
      return beat("NẤU HÈM BAY HẾT HƠI MEN!", "hèm", 0.30, CYAN);
    case "pigs_grow_fast":
      return beat("HEO ĂN VÔ LỚN NHƯ THỔI!", "ăn", 0.20, MINT);
    case "sell_pigs_count_cash":
      return beat("BÁN HEO • ĐẾM TIỀN MỎI TAY!", "đếm", 0.45, GOLD);
    case "ong_stares_bottle_silent":
      return beat("ÔNG NGÓ CHAI RƯỢU LÀM THINH!", "ngó", 0.10, AMBER);
    case "manure_biogas_pit":
      return beat("HẦM KÍN NHẢ KHÍ ĐỐT BIOGAS!", "hầm", 0.32, CYAN);
    case "blue_flame_free_firewood":
      return beat("LỬA XANH LÈ • KHỎI TỐN CỦI!", "lửa", 0.35, CYAN);
    case "swine_fever_lime_biosecurity": {
      const tFever = getWordTime(seg, "dịch", 0.12);
      const tLime = getWordTime(seg, "rắc", 0.58);
      return [
        { text: "DỊCH TẢ • CHUỒNG TRỐNG TRƠN!", start: tFever, end: Math.max(tFever + 0.6, tLime - 0.14), color: RED },
        { text: "RẮC VÔI • NGƯỜI LẠ MIỄN VÔ!", start: tLime, end: Math.min(e - 0.14, tLime + 2.2), color: MINT },
      ];
    }
    case "closing_cycle_seamless_loop":
      return beat("RƯỢU → HÈM → HEO → LỬA XANH!", "rượu", 0.0, GOLD, 3.2);
    default:
      return [];
  }
}

export class Timeline extends BaseTimeline {
  constructor(data) {
    super(data, buildTitleBeats);
  }
}
