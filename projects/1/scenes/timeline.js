import { BaseTimeline, getWordTime } from "../../../src/engine/timeline_core.js";

export { getWordTime };

export function buildTitleBeats(seg) {
  const k = seg.sceneKey;
  const s = seg.start;
  const t = (kw, frac) => getWordTime(seg, kw, frac);

  switch (k) {
    case "hook_night_sluice":
      return [
        { text: "MỞ CỐNG", start: t("mở", 0.35), color: "#FFF4B8" },
        { text: "TỰ CHUI VÔ LƯỚI", start: t("tự", 0.65), color: "#7CE0FF" },
      ];
    case "layout_overview":
      return [
        { text: "CÂY ĐƯỚC", start: t("đước", 0.12), end: 6.7, color: "#8EF07A" },
        { text: "SÔNG", start: t("sông", 0.56), end: 7.8, color: "#7CE0FF" },
      ];
    case "high_tide":
      return [{ text: "NƯỚC LỚN", start: s, color: "#7CE0FF" }];
    case "open_sluice_in":
      return [
        { text: "KÉO CỐNG!", start: s, color: "#FFE26A" },
        { text: "TÔM CON, CUA CON", start: t("tôm", 0.65), color: "#FFB36B" },
      ];
    case "mangrove_leaves":
      return [
        { text: "KHỎI CHO ĂN", start: t("khỏi", 0.15), color: "#E6F4FF" },
        { text: "LÁ ĐƯỚC RỤNG", start: t("lá", 0.42), color: "#FFF4B8" },
        { text: "THÀNH ĐỒ ĂN", start: t("mục", 0.72), color: "#8EF07A", y: 122 },
      ];
    case "astronomy_tide":
      return [
        { text: "RẰM VÀ BA MƯƠI", start: s, color: "#FFF4B8" },
        { text: "NƯỚC RÒNG SÁT ĐÁY", start: 21.8, color: "#7CE0FF" },
      ];
    case "night_set_net":
      return [
        { text: "GIĂNG TÚI LƯỚI", start: t("giăng", 0.2), color: "#E6F4FF" },
        { text: "KÉO VÁN LÊN", start: t("kéo", 0.72), color: "#FFE26A" },
      ];
    case "night_water_rush":
      return [
        { text: "ẦM ẦM!", start: 27.8, color: "#7CE0FF" },
        { text: "LỌT HẾT VÔ LƯỚI", start: t("lọt", 0.55), color: "#8EF07A" },
      ];
    case "forgot_tie_tail":
      return [
        { text: "QUÊN CỘT ĐUÔI", start: s, color: "#FFE26A" },
        { text: "RA SÔNG HẾT!", start: t("thả", 0.58), color: "#FF6A4D" },
      ];
    case "flashlight_eyes":
      return [
        { text: "NỬA TIẾNG SAU", start: s, color: "#FFFFFF" },
        { text: "MẮT TÔM ĐỎ LỪ", start: t("cả", 0.42), color: "#FF5947" },
      ];
    case "pull_heavy_net":
      return [
        { text: "KÉO LIỀN!", start: s, color: "#FFE26A" },
        { text: "NẶNG TRỊCH", start: t("nặng", 0.35), color: "#FFB36B" },
        { text: "ĐỨT ĐUÔI!", start: t("đứt", 0.72), color: "#FF5947" },
      ];
    case "hut_sort_mosquito":
      return [
        { text: "LỰA TÔM", start: s, color: "#A8F078" },
        { text: "MUỖI!", start: t("muỗi", 0.25), color: "#FF6A4D" },
        { text: "GIĂNG MÙNG LỰA TÔM", start: t("giăng", 0.6), color: "#FFF4B8" },
      ];
    case "money_reward":
      return [
        { text: "TRÚNG: CHỤC TRIỆU", start: s, color: "#8EF07A" },
        { text: "THẤT: VÀI TRIỆU", start: t("thất", 0.62), color: "#FF8A65" },
      ];
    case "why_shrimp_leave":
      return [{ text: "SAO KHÔNG Ở LẠI?", start: s, color: "#FFE26A", y: 158 }];
    case "shrimp_dream_sea":
      return [
        { text: "MUỐN RA BIỂN", start: t("muốn", 0.15), color: "#7CE0FF" },
        { text: "GẶP CÁI LƯỚI", start: 56.95, color: "#FF6A4D" },
      ];
    case "cut_mangroves_bad":
      return [
        { text: "CHẶT SẠCH ĐƯỚC", start: s, color: "#FF6A4D" },
        { text: "TÔM ỐM NHOM", start: t("tôm", 0.52), color: "#FFB36B" },
        { text: "TRỒNG LẠI", start: 61.85, color: "#8EF07A" },
      ];
    case "ecosystem_harmony":
      return [
        { text: "RỪNG LO ĐỒ ĂN", start: s, color: "#8EF07A" },
        { text: "SÔNG LO NƯỚC", start: t("sông", 0.35), color: "#7CE0FF" },
        { text: "TRĂNG LO CON NƯỚC", start: Math.min(t("trăng", 0.62), 65.0), color: "#FFF4B8" },
      ];
    case "outro_question":
      return [{ text: "ÔNG LO GÌ?", start: s, color: "#FFE26A" }];
    default:
      return [];
  }
}

export class Timeline extends BaseTimeline {
  constructor(data) {
    super(data, buildTitleBeats);
  }
}
