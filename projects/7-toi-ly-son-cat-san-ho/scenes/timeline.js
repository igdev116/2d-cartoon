import { BaseTimeline, getWordTime } from "../../../src/engine/timeline_core.js";

/**
 * Kinetic Top Titles — Episode 7 (Tỏi Lý Sơn)
 * Short 2–4 word punches synced to spoken words via getWordTime.
 * Default sky center y ~ 225–245; raised to y ~ 142–155 whenever a HUD/infographic sits below.
 */
function buildTitleBeats(seg) {
  const key = seg.sceneKey;

  if (key === "hook_cat_bien") {
    const t = getWordTime(seg, "gánh", 0.65);
    return [{ text: "GÁNH CÁT BIỂN!", start: t - 0.08, end: seg.end + 0.12, color: "#FFE26A", y: 235 }];
  }

  if (key === "hook_nghich_ly") {
    const t = getWordTime(seg, "ngược", 0.15);
    return [{ text: "NGƯỢC ĐỜI?!", start: t - 0.05, end: seg.end + 0.08, color: "#FF8C52", y: 235 }];
  }

  if (key === "ruong_hai_tang") {
    const t = getWordTime(seg, "hai", 0.45);
    return [{ text: "RUỘNG HAI TẦNG", start: t - 0.10, end: seg.end + 0.10, color: "#7FF09E", y: 230 }];
  }

  if (key === "tang_dat_do") {
    const t = getWordTime(seg, "đất", 0.12);
    return [{ text: "ĐẤT ĐỎ NÚI LỬA", start: t - 0.05, end: seg.end + 0.08, color: "#FF8A5C", y: 225 }];
  }

  if (key === "tang_cat_san_ho") {
    const t = getWordTime(seg, "cát", 0.22);
    return [{ text: "CÁT TRẮNG 2 PHÂN", start: t - 0.05, end: seg.end + 0.08, color: "#FAF5EA", y: 225 }];
  }

  if (key === "dat_tran_nong_ham") {
    const t = getWordTime(seg, "nóng", 0.60);
    return [{ text: "NÓNG HẦM RỄ!", start: t - 0.08, end: seg.end + 0.08, color: "#FF6448", y: 150 }];
  }

  if (key === "cat_phan_nang") {
    const t = getWordTime(seg, "phản", 0.22);
    return [{ text: "PHẢN NẮNG MÁT RƯỢI", start: t - 0.06, end: seg.end + 0.08, color: "#6AE4FF", y: 150 }];
  }

  if (key === "mua_thoat_nuoc") {
    const t = getWordTime(seg, "thoát", 0.20);
    return [{ text: "THOÁT NƯỚC NHANH", start: t - 0.06, end: seg.end + 0.08, color: "#75E6FF", y: 225 }];
  }

  if (key === "huong_vi_khoang_chat") {
    const t = getWordTime(seg, "thơm", 0.55);
    return [{ text: "THƠM NỒNG CAY DỊU", start: t - 0.12, end: seg.end + 0.06, color: "#FFE26A", y: 142 }];
  }

  if (key === "ong_do_cat_man") {
    const t = getWordTime(seg, "đổ", 0.48);
    return [{ text: "CHƯA RỬA MẶN!", start: t - 0.06, end: seg.end + 0.06, color: "#FF7852", y: 230 }];
  }

  if (key === "re_chay_vang_rui") {
    const t = getWordTime(seg, "cháy", 0.25);
    return [{ text: "CHÁY RỄ XOĂN LÁ!", start: t - 0.06, end: seg.end + 0.10, color: "#FF5C45", y: 148 }];
  }

  if (key === "ba_rua_man") {
    const t = getWordTime(seg, "phơi", 0.18);
    return [{ text: "PHƠI MƯA XẢ MẶN", start: t - 0.06, end: seg.end + 0.08, color: "#7CE6FF", y: 148 }];
  }

  if (key === "thay_cat_moi_vu") {
    const t = getWordTime(seg, "cào", 0.35);
    return [{ text: "THAY CÁT MỖI VỤ", start: t - 0.06, end: seg.end + 0.08, color: "#FFD56B", y: 230 }];
  }

  if (key === "can_san_ho_cam_hut") {
    const t = getWordTime(seg, "sóng", 0.38);
    const tBan = getWordTime(seg, "cấm", 0.78);
    // Stop cleanly right before CẤM HÚT CÁT stamp slams down so text never doubles!
    return [{ text: "SÓNG NGOẠM SÁT BỜ!", start: t - 0.08, end: tBan - 0.12, color: "#FF6A4D", y: 150 }];
  }

  if (key === "tai_su_dung_cat") {
    const t = getWordTime(seg, "sàng", 0.06);
    return [{ text: "SÀNG RỬA CÁT CŨ", start: t - 0.04, end: seg.end + 0.08, color: "#7FF09E", y: 225 }];
  }

  if (key === "toi_co_don_hinh_thanh") {
    const t = getWordTime(seg, "dồn", 0.34);
    return [{ text: "DỒN VÔ MỘT TÉP!", start: t - 0.06, end: seg.end + 0.08, color: "#FFE26A", y: 225 }];
  }

  if (key === "ong_ngo_ngang_ba_cuoi") {
    const t = getWordTime(seg, "tỏi", 0.48);
    return [{ text: "TỎI CÔ ĐƠN!", start: t - 0.06, end: seg.end + 0.08, color: "#FFE26A", y: 145 }];
  }

  if (key === "ket_vong_lap") {
    const t = getWordTime(seg, "giữ", 0.50);
    return [{ text: "GIỮ BIỂN BỀN LÂU", start: t - 0.08, end: seg.end - 0.45, color: "#7FF09E", y: 225 }];
  }

  return [];
}

export class Timeline extends BaseTimeline {
  constructor(data) {
    super(data, buildTitleBeats);
  }
}
