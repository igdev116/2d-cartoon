"""Episode 7 Cue Sheet — Tỏi Lý Sơn: Trồng tỏi hai tầng đất đỏ núi lửa & cát san hô."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from audio.cue_sheet import SfxCue, find_word_time

BGM_CONFIG: dict[str, Any] = {
    "bpm": 120.0,
    "key": "Eb",
    "mood": "bright_country",
    "seed": 7,
    "sections": [4.6, 25.4, 44.8, 61.5],
    "mood_segments": [
        {"start": 33.2, "end": 40.7, "mood": "tense_minor"},
        {"start": 48.6, "end": 53.4, "mood": "tense_minor"},
    ],
}

VOICE_SPLICES: list[tuple[float, float]] = []
VOICE_PAD_AT: float | None = None


def build_cue_sheet(timestamps_path: Path) -> tuple[float, list[dict[str, Any]], list[SfxCue]]:
    data = json.loads(timestamps_path.read_text(encoding="utf-8"))
    duration = float(data["duration"])
    by_key = {seg["sceneKey"]: seg for seg in data["segments"]}

    def wt(key: str, kw: str | list[str], fallback: float = 0.0) -> float:
        seg = by_key.get(key)
        if not seg:
            return 0.0
        return find_word_time(seg, kw, fallback)

    # 4 punchy Tape-Stop / Dropout moments for comedic & ecological turning points
    twist_events: list[dict[str, Any]] = [
        {
            "type": "tape_stop",
            "time": max(0.5, wt("ong_do_cat_man", "Nhưng", 0.0) - 0.14),
            "stop_dur": 0.16,
            "mute_dur": 0.34,
            "label": "Tape-stop: Ông lanh chanh xúc cát biển ướt",
        },
        {
            "type": "dropout",
            "time": wt("re_chay_vang_rui", "rễ", 0.25) - 0.05,
            "stop_dur": 0.12,
            "mute_dur": 0.42,
            "label": "Dropout: Rễ cháy đen, lá tỏi vàng rụi xoăn tít!",
        },
        {
            "type": "tape_stop",
            "time": wt("can_san_ho_cam_hut", "cấm", 0.78) - 0.24,
            "stop_dur": 0.18,
            "mute_dur": 0.38,
            "label": "Tape-stop: Đảo phải cấm hút cát tự phát!",
        },
        {
            "type": "dropout",
            "time": wt("ong_ngo_ngang_ba_cuoi", "ai", 0.20) - 0.04,
            "stop_dur": 0.10,
            "mute_dur": 0.32,
            "label": "Dropout: Twist bà cười ngất khoe tỏi cô đơn!",
        },
    ]

    cues: list[SfxCue] = [
        # --- S00 Hook: Sea & Coral Beach -> Ông carrying & dumping coral sand ---
        SfxCue(0.35, "foley", "soft_whoosh", {"duration": 0.55, "pan_start": 0.4, "pan_end": -0.3}, -10.5, "Hook ocean-to-field camera sweep"),
        SfxCue(wt("hook_cat_bien", "gánh", 0.65), "midi", "ui_pop", {"pitch_offset": 0}, -5.5, "Pop title: GÁNH CÁT BIỂN!"),
        SfxCue(wt("hook_cat_bien", "đổ", 0.80), "foley", "wet_dump", {}, -8.5, "Pouring white coral sand onto red soil"),

        # --- S01 Paradox: Ngược đời?! ---
        SfxCue(wt("hook_nghich_ly", "ngược", 0.12), "midi", "comic_boing_ua", {}, -1.2, "Hero comic boing: Ngược đời?!"),

        # --- S02 Wide Cutaway: Ruộng hai tầng ---
        SfxCue(wt("ruong_hai_tang", "hai", 0.45), "midi", "ui_pop", {"pitch_offset": 2}, -5.0, "Pop two-layer callout"),
        SfxCue(wt("ruong_hai_tang", "tầng", 0.55), "foley", "wood_thud", {}, -9.5, "Solid two-stratum reveal thud"),

        # --- S03 Close-up #1: Đất đỏ núi lửa giàu khoáng ---
        SfxCue(wt("tang_dat_do", "khoáng", 0.55), "midi", "sparkle_eyes", {"count": 4}, -5.2, "Volcanic mineral sparkles micro-foley"),
        SfxCue(wt("tang_dat_do", "rễ", 0.85), "midi", "bloom_grow", {}, -6.0, "Roots drinking minerals"),

        # --- S04 Close-up #2: Cát trắng san hô dày hai phân ---
        SfxCue(wt("tang_cat_san_ho", "cát", 0.22), "foley", "soft_whoosh", {"duration": 0.35, "pan_start": -0.2, "pan_end": 0.2}, -10.0, "Close-up coral sand pan"),
        SfxCue(wt("tang_cat_san_ho", "hai", 0.72), "midi", "ui_pop", {"pitch_offset": 4}, -4.8, "Caliper ~2 PHÂN pop"),

        # --- S05 Close-up #3: Đất đỏ nóng hầm chín luôn rễ ---
        SfxCue(wt("dat_tran_nong_ham", "nắng", 0.15), "foley", "gentle_leaf_rustle", {"duration": 0.9}, -11.5, "Dry baking field heat ambiance"),
        SfxCue(wt("dat_tran_nong_ham", "nóng", 0.62), "midi", "comic_uh_oh", {}, -1.5, "Hero thermometer danger overheat"),

        # --- S06 Med-Close: Cát trắng phủ lên phản nắng mát rượi ---
        SfxCue(wt("cat_phan_nang", "phủ", 0.10), "foley", "fabric_swoosh", {}, -9.5, "White sand blanket sweeping across ridge"),
        SfxCue(wt("cat_phan_nang", "mát", 0.75), "midi", "dreamy_harp", {}, -4.8, "Cooling relief harp shimmer"),

        # --- S07 Rain & Fast Percolation Drainage ---
        SfxCue(wt("mua_thoat_nuoc", "Mưa", 0.05), "foley", "minnaert_water_rush", {"duration": 2.4, "intensity": 0.55, "pan_start": -0.25, "pan_end": 0.25}, -11.0, "Coastal rain shower drainage"),
        SfxCue(wt("mua_thoat_nuoc", "nhanh", 0.35), "foley", "water_bloop_burst", {"count": 5}, -9.8, "Fast sand percolation micro-foley"),
        SfxCue(wt("mua_thoat_nuoc", "phình", 0.55), "midi", "bloom_grow", {}, -4.5, "Garlic bulbs plumping crisp white"),

        # --- S08 Magnifier: Khoáng núi lửa + vỏ san hô ---
        SfxCue(wt("huong_vi_khoang_chat", "Khoáng", 0.05), "foley", "curtain_whoosh_thump", {}, -8.5, "Process magnifier pop-in"),
        SfxCue(wt("huong_vi_khoang_chat", "thơm", 0.60), "midi", "sparkle_eyes", {"count": 5}, -4.2, "Aromatic fragrance waves sparkle"),

        # --- S09 Twist #1: Ông ham nhanh đổ cát biển ướt ---
        SfxCue(wt("ong_do_cat_man", "đổ", 0.48), "foley", "wet_dump", {}, -5.5, "Wet salty sand splat onto ridge"),
        SfxCue(wt("ong_do_cat_man", "mặn", 0.85), "foley", "wood_thud", {}, -9.0, "Heavy bucket thud"),

        # --- S10 Close-up #4: Muối rút ngược nước, rễ cháy đen ---
        SfxCue(wt("re_chay_vang_rui", "Muối", 0.05), "foley", "tiny_water_droplet", {}, -9.5, "Reverse-osmosis droplet pull micro-foley"),
        SfxCue(wt("re_chay_vang_rui", "cháy", 0.30), "midi", "sad_trombone", {"short": False}, -0.8, "Hero comedy fail: rễ cháy đen, lá xoăn tít!"),

        # --- S11 Washing Station: Bà xả nước ngọt rửa mặn ---
        SfxCue(wt("ba_rua_man", "xả", 0.28), "foley", "minnaert_water_rush", {"duration": 2.2, "intensity": 0.50, "pan_start": -0.35, "pan_end": 0.15}, -10.5, "Freshwater rinsing salty mound"),
        SfxCue(wt("ba_rua_man", "nhạt", 0.58), "midi", "ui_pop", {"pitch_offset": 3}, -5.0, "Dial gauge returning to green safe zone"),

        # --- S12 Historical Replacing Sand: Cào cát cũ + Hút cát biển mới ---
        SfxCue(wt("thay_cat_moi_vu", "cào", 0.35), "foley", "wood_slide", {"duration": 1.1}, -10.0, "Wooden rake scraping old sand"),
        SfxCue(wt("thay_cat_moi_vu", "hút", 0.58), "foley", "rope_creak", {"duration": 1.2}, -10.8, "Dredge pump hose lowering into reef"),
        SfxCue(wt("thay_cat_moi_vu", "biển", 0.68), "foley", "minnaert_water_rush", {"duration": 1.6, "intensity": 0.65, "pan_start": 0.4, "pan_end": -0.2}, -10.5, "Dredge vacuuming seabed sand"),

        # --- S13 Sea Erosion & Ban Stamp ---
        SfxCue(wt("can_san_ho_cam_hut", "sóng", 0.38), "foley", "minnaert_water_rush", {"duration": 1.7, "intensity": 0.85, "pan_start": 0.45, "pan_end": -0.15}, -9.2, "Storm waves chewing sandy bank"),
        SfxCue(wt("can_san_ho_cam_hut", "cấm", 0.78) - 0.14, "foley", "wood_thud", {}, -1.0, "HERO CỘP! Stamp slam: CẤM HÚT CÁT!"),
        SfxCue(wt("can_san_ho_cam_hut", "cấm", 0.78) + 0.04, "midi", "comic_uh_oh", {}, -2.5, "Stamp alert accent"),

        # --- S14 Sifting & Reusing Clean Old Sand ---
        SfxCue(wt("tai_su_dung_cat", "sàng", 0.08), "foley", "gentle_leaf_rustle", {"duration": 1.4}, -10.2, "Wooden mesh sifter shaking sand"),
        SfxCue(wt("tai_su_dung_cat", "bền", 0.72), "midi", "sparkle_eyes", {"count": 4}, -4.8, "Clean reusable sand sparkle"),

        # --- S15 Close-up #5: Gió chướng -> Tỏi cô đơn dồn 1 tép ---
        SfxCue(wt("toi_co_don_hinh_thanh", "gió", 0.08), "foley", "soft_whoosh", {"duration": 0.95, "pan_start": 0.5, "pan_end": -0.45}, -9.8, "Coastal gió chướng wind gust"),
        SfxCue(wt("toi_co_don_hinh_thanh", "dồn", 0.36), "midi", "bloom_grow", {}, -4.5, "Golden sap converging into 1 round clove"),

        # --- S16 Twist Payoff: Ông méo mặt -> Bà cười ngất -> Tỏi cô đơn 5X! ---
        SfxCue(wt("ong_ngo_ngang_ba_cuoi", "méo", 0.04), "midi", "comic_boing_ua", {}, -2.2, "Ông sad thinking garlic bulb is deformed"),
        SfxCue(wt("ong_ngo_ngang_ba_cuoi", "tỏi", 0.48), "midi", "kaching_money", {}, -0.5, "Hero Ka-ching! Tỏi cô đơn 5x value!"),
        SfxCue(wt("ong_ngo_ngang_ba_cuoi", "đắt", 0.70), "midi", "sparkle_eyes", {"count": 6}, -3.8, "Banknotes & golden bulb sparkle"),

        # --- S17 Sunny Seamless Loop Finale ---
        SfxCue(wt("ket_vong_lap", "giữ", 0.52), "midi", "dreamy_harp", {}, -5.5, "Warm sunlit coastal finale shimmer"),
        SfxCue(min(duration - 0.55, wt("ket_vong_lap", "nói", 0.90)), "midi", "ui_pop", {"pitch_offset": 2}, -6.5, "Light open loop cadence pop"),
    ]

    return duration, twist_events, cues
