import { BaseTimeline, getWordTime } from "../../../src/engine/timeline_core.js";

const AMBER = "#FFB300";
const GOLD = "#FFD54F";
const RED = "#FF5252";
const CYAN = "#4DD0E1";
const MINT = "#69F0AE";

function buildTitleBeats(seg) {
  const e = seg.end;
  // Sync EVERY Bottom Kinetic Hook directly to its exact spoken keyword via `getWordTime`
  // (NEVER early before voice mentions it!), omit `y` to use sleek bottom `SAFE_ZONE.bottomHookY (995)`!
  const beat = (text, keyword, fallbackFrac, color, maxDur = 3.5) => {
    const start = getWordTime(seg, keyword, fallbackFrac);
    const end = Math.min(e - 0.16, start + maxDur);
    return [{ text, start, end: Math.max(start + 0.65, end), color }];
  };

  switch (seg.sceneKey) {
    case "hook_throw_branches_river":
      return beat("QUĂNG NHÁNH CÂY XUỐNG NƯỚC!", "chỉ", 0.62, GOLD);
    case "hook_dong_cha_intro":
      return beat("ĐÓNG CHÀ • CÁ TỰ KÉO VÔ Ở!", "đóng", 0.25, AMBER);
    case "stake_poles_drop_twigs":
      return beat("CẮM CỌC TRE • THẢ NHÁNH BẦN!", "cắm", 0.05, GOLD);
    case "floating_water_hyacinth":
      return beat("LỤC BÌNH CHE NẮNG MÁT SÔNG!", "bè", 0.12, MINT);
    case "calm_current_algae_shrimp":
      return beat("RONG RÊU BÁM CÀNH NUÔI TÉP!", "rong", 0.28, CYAN);
    case "big_fish_prawns_move_in":
      return beat("CÁ LÓC • TÔM CÀNG CHUI VÔ!", "cá", 0.45, AMBER);
    case "night_lantern_bran_feed":
      return beat("ĐÊM THẮP ĐÈN RẢI CÁM RANG!", "thắp", 0.22, GOLD);
    case "five_star_fish_hotel":
      return beat("KHÁCH SẠN 5 SAO ĐÁY SÔNG!", "khách", 0.35, GOLD);
    case "harvest_surround_net":
      return beat("GIĂNG LƯỚI MÙNG VÂY QUANH CHÀ!", "giăng", 0.45, CYAN);
    case "pin_lead_line_mud":
      return beat("DẰN DÂY CHÌ SÁT ĐÁY BÙN!", "dằn", 0.20, MINT);
    case "lift_twigs_silvery_catch":
      return beat("DỠ CHÀ • CÁ NHẢY TRẮNG XÓA!", "dỡ", 0.15, GOLD);
    case "twist_forgot_lead_gap":
      return beat("QUÊN DẰN CHÌ • HỞ KHE ĐÁY!", "quên", 0.25, RED);
    case "twist_fish_escape_bottom":
      return beat("CÁ LỦI SẠCH RA SÔNG CÁI!", "cá", 0.32, RED);
    case "twist_empty_net_crab_pinch":
      return beat("TRỐNG TRƠN • CUA KẸP TAY!", "trống", 0.42, RED);
    case "twist_ba_laughs_release_fry":
      return beat("BẮT CÁ BỰ • THẢ CÁ CON!", "bắt", 0.46, MINT);
    case "closing_cycle_loop":
      return beat("CHÀ CẢN DÒNG • RONG NUÔI CÁ!", "chà", 0.0, GOLD, 2.55);
    default:
      return [];
  }
}

export class Timeline extends BaseTimeline {
  constructor(data) {
    super(data, buildTitleBeats);
  }
}
