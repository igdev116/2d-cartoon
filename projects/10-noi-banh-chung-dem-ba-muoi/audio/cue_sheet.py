"""Episode 10 (`projects/10` — Bí Mật Nồi Bánh Chưng Đêm Ba Mươi Tết) Python Audio Cue Sheet."""

from __future__ import annotations

import json
from pathlib import Path

from audio.cue_sheet import SfxCue, find_word_time

# Warm cozy Northern Tet hearth BGM (distinct key Eb, bright_country, seed 1010)
BGM_CONFIG = {
    "bpm": 112,
    "key": "Eb",
    "mood": "bright_country",
    "seed": 1010,
    "mood_segments": [
        {"start": 28.4, "end": 36.5, "mood": "tense"},   # Tight snap & loose soggy twists
        {"start": 53.9, "end": 63.5, "mood": "tense"},   # Dozing burnt pot & cold water shock
        {"start": 84.5, "end": 97.6, "mood": "bright"},  # Radiant Sáng Mùng Một Tết!
    ],
}


def build_cue_sheet(timestamps_path: Path) -> tuple[float, list[dict], list[SfxCue]]:
    data = json.loads(timestamps_path.read_text(encoding="utf-8"))
    duration = float(data["duration"])
    segs = {s["sceneKey"]: s for s in data["segments"]}

    def wt(key: str, word: str, fallback: float = 0.5) -> float:
        seg = segs.get(key)
        if not seg:
            return 0.0
        return float(find_word_time(seg, word, fallback))

    twists: list[dict] = [
        {
            "type": "tape_stop",
            "time": wt("tie_too_tight", "đứt", 0.55) - 0.06,
            "stop_dur": 0.16,
            "mute_dur": 0.38,
            "label": "Comedy Twist: Buộc chặt quá đứt phựt sợi lạt phòi nhân!",
        },
        {
            "type": "tape_stop",
            "time": wt("ong_doze_burn", "cạn", 0.48) - 0.05,
            "stop_dur": 0.16,
            "mute_dur": 0.38,
            "label": "Disaster Twist: Ngủ gật quên châm nước, nồi cạn khét lẹt!",
        },
        {
            "type": "dropout",
            "time": wt("cold_water_shock", "lạnh", 0.42) - 0.04,
            "stop_dur": 0.14,
            "mute_dur": 0.36,
            "label": "Thermal Shock Twist: Đổ nước lạnh vô bị lại gạo!",
        },
    ]

    cues: list[SfxCue] = [
        # 00 hook_banh_chung
        SfxCue(0.30, "midi", "ui_pop", {"pitch_offset": 1}, -5.0, "Counter 10 tiếng pop 1"),
        SfxCue(0.75, "midi", "ui_pop", {"pitch_offset": 3}, -5.0, "Counter 10 tiếng pop 2"),
        SfxCue(wt("hook_banh_chung", "xanh", 0.56), "midi", "sparkle_eyes", {"count": 3}, -4.0, "Emerald bánh chưng sparkle"),

        # 01 prep_leaves_rice
        SfxCue(segs["prep_leaves_rice"]["start"] + 0.08, "foley", "soft_whoosh", {"duration": 0.55, "pan_start": 0.35, "pan_end": -0.35}, -10.0, "Pan left to wrapping table"),
        SfxCue(wt("prep_leaves_rice", "lá", 0.58), "foley", "gentle_leaf_rustle", {"duration": 0.9}, -9.5, "Fresh lá dong rustle"),

        # 02 prep_ingredients
        SfxCue(segs["prep_ingredients"]["start"] + 0.15, "midi", "ui_pop", {"pitch_offset": 0}, -5.0, "Highlight soaked rice"),
        SfxCue(wt("prep_ingredients", "nước", 0.35), "foley", "water_bloop_burst", {"count": 3}, -9.0, "Soaked sticky rice water"),
        SfxCue(wt("prep_ingredients", "đậu", 0.48), "midi", "ui_pop", {"pitch_offset": 2}, -5.0, "Highlight golden mung beans"),
        SfxCue(wt("prep_ingredients", "thịt", 0.72), "midi", "ui_pop", {"pitch_offset": 4}, -4.8, "Highlight peppered pork belly"),

        # 03 fold_la_dong
        SfxCue(segs["fold_la_dong"]["start"] + 0.15, "foley", "gentle_leaf_rustle", {"duration": 1.3}, -9.0, "Wiping & folding lá dong"),
        SfxCue(wt("fold_la_dong", "vuông", 0.46), "foley", "fabric_swoosh", {}, -8.5, "Crisp square fold"),
        SfxCue(wt("fold_la_dong", "trắng", 0.85), "midi", "sparkle_eyes", {"count": 2}, -5.5, "Green leaf hugging white rice"),

        # 04 pork_fat_melt
        SfxCue(segs["pork_fat_melt"]["start"] + 0.12, "midi", "ui_pop", {"pitch_offset": 2}, -4.8, "Cross-section magnifier open"),
        SfxCue(wt("pork_fat_melt", "tan", 0.52), "midi", "bloom_grow", {}, -4.0, "Warm pork fat melting outward"),
        SfxCue(wt("pork_fat_melt", "mềm", 0.86), "midi", "sparkle_eyes", {"count": 2}, -5.0, "Soft tender rice glow"),

        # 05 tie_intro
        SfxCue(segs["tie_intro"]["start"] + 0.10, "foley", "rope_creak", {"duration": 0.5}, -8.5, "Bamboo tie tension"),

        # 06 tie_too_tight
        SfxCue(segs["tie_too_tight"]["start"] + 0.25, "foley", "rope_creak", {"duration": 0.55}, -8.0, "Straining over-tight tie"),
        SfxCue(wt("tie_too_tight", "đứt", 0.55), "foley", "elastic_snap_twang", {}, -1.2, "Bamboo tie snaps!"),
        SfxCue(wt("tie_too_tight", "phòi", 0.78), "midi", "sad_trombone", {"short": True}, -2.0, "Filling bursts out!"),

        # 07 tie_too_loose
        SfxCue(wt("tie_too_loose", "tràn", 0.45), "foley", "wet_dump", {}, -5.5, "Waterlogged soggy cake"),
        SfxCue(wt("tie_too_loose", "nhão", 0.68), "midi", "comic_uh_oh", {}, -2.5, "Soggy disaster"),

        # 08 ba_tie_line_pot
        SfxCue(segs["ba_tie_line_pot"]["start"] + 0.15, "midi", "ui_pop", {"pitch_offset": 3}, -4.8, "Neat tie just right"),
        SfxCue(wt("ba_tie_line_pot", "xếp", 0.54), "foley", "soft_whoosh", {"duration": 0.55, "pan_start": -0.35, "pan_end": 0.35}, -9.5, "Pan right to brick hearth"),
        SfxCue(wt("ba_tie_line_pot", "cuống", 0.76), "foley", "gentle_leaf_rustle", {"duration": 1.0}, -9.0, "Lining bottom with leaf stems"),

        # 09 boil_night_30
        SfxCue(segs["boil_night_30"]["start"] + 0.12, "foley", "minnaert_water_rush", {"duration": 1.6, "intensity": 0.65, "pan_start": -0.2, "pan_end": 0.2}, -10.0, "Filling giant pot with water"),
        SfxCue(wt("boil_night_30", "sôi", 0.48), "foley", "water_bloop_burst", {"count": 5}, -8.5, "Rolling boil bubbles"),
        SfxCue(wt("boil_night_30", "đêm", 0.78), "midi", "dreamy_harp", {}, -5.0, "Cozy starry Đêm Ba Mươi"),

        # 10 chlorophyll_green
        SfxCue(segs["chlorophyll_green"]["start"] + 0.12, "midi", "ui_pop", {"pitch_offset": 2}, -4.8, "Chlorophyll magnifier open"),
        SfxCue(wt("chlorophyll_green", "nhuộm", 0.56), "midi", "sparkle_eyes", {"count": 3}, -4.5, "Natural emerald green dye"),

        # 11 ong_doze_burn
        SfxCue(wt("ong_doze_burn", "ngủ", 0.28), "midi", "ui_pop", {"pitch_offset": -3}, -6.0, "Ông snoozing Zzz"),
        SfxCue(wt("ong_doze_burn", "cạn", 0.48), "midi", "comic_boing_ua", {}, -1.5, "Waking up to dry pot!"),
        SfxCue(wt("ong_doze_burn", "khét", 0.72), "midi", "sad_trombone", {"short": True}, -2.0, "Charred smoky kitchen"),

        # 12 cold_water_shock
        SfxCue(wt("cold_water_shock", "múc", 0.24), "foley", "water_bloop_burst", {"count": 4}, -8.0, "Pouring cold scoop"),
        SfxCue(wt("cold_water_shock", "cứng", 0.62), "foley", "wood_thud", {}, -5.5, "Hardened rice grains"),
        SfxCue(wt("cold_water_shock", "gạo", 0.85), "midi", "comic_uh_oh", {}, -2.5, "Lại gạo!"),

        # 13 hot_kettle_rule
        SfxCue(wt("hot_kettle_rule", "nước", 0.35), "foley", "minnaert_water_rush", {"duration": 1.8, "intensity": 0.55, "pan_start": 0.2, "pan_end": -0.1}, -10.0, "Steaming kettle topping up pot"),
        SfxCue(wt("hot_kettle_rule", "rền", 0.78), "midi", "bloom_grow", {}, -4.0, "Even tender cooking"),

        # 14 wash_sap_shell
        SfxCue(segs["wash_sap_shell"]["start"] + 0.10, "foley", "soft_whoosh", {"duration": 0.55, "pan_start": -0.35, "pan_end": 0.35}, -9.5, "Sunrise pan to washing tub"),
        SfxCue(wt("wash_sap_shell", "rửa", 0.38), "foley", "minnaert_water_rush", {"duration": 1.6, "intensity": 0.6, "pan_start": 0.0, "pan_end": 0.0}, -9.5, "Rinsing sticky resin off leaves"),
        SfxCue(wt("wash_sap_shell", "thiu", 0.82), "midi", "ui_pop", {"pitch_offset": 3}, -5.0, "Clean spotless shell"),

        # 15 stone_press_water
        SfxCue(wt("stone_press_water", "đá", 0.50), "foley", "wood_thud", {}, -4.0, "Heavy grey pressing stone thud!"),
        SfxCue(wt("stone_press_water", "ép", 0.68), "foley", "water_bloop_burst", {"count": 5}, -7.5, "Squeezing excess water streams out"),

        # 16 firm_chewy_block
        SfxCue(segs["firm_chewy_block"]["start"] + 0.15, "midi", "ui_pop", {"pitch_offset": 4}, -4.5, "Square firm cake pop!"),
        SfxCue(wt("firm_chewy_block", "vuông", 0.55), "midi", "sparkle_eyes", {"count": 3}, -4.0, "Glossy emerald square sparkle"),

        # 17 tet_morning_slice
        SfxCue(segs["tet_morning_slice"]["start"] + 0.10, "midi", "kaching_money", {}, -2.8, "Sáng mùng một fanfare!"),
        SfxCue(wt("tet_morning_slice", "kéo", 0.36), "foley", "fabric_swoosh", {}, -6.5, "Pulling bamboo tie slicing 8 triangles"),
        SfxCue(wt("tet_morning_slice", "thơm", 0.80), "midi", "sparkle_eyes", {"count": 4}, -3.5, "Aromatic golden filling"),

        # 18 closing_summary
        SfxCue(segs["closing_summary"]["start"] + 0.12, "midi", "ui_pop", {"pitch_offset": 1}, -5.0, "Summary 1: Lá nhuộm xanh"),
        SfxCue(wt("closing_summary", "mỡ", 0.20), "midi", "ui_pop", {"pitch_offset": 2}, -5.0, "Summary 2: Mỡ giữ mềm"),
        SfxCue(wt("closing_summary", "lửa", 0.36), "midi", "ui_pop", {"pitch_offset": 3}, -5.0, "Summary 3: Lửa canh đều"),
        SfxCue(wt("closing_summary", "đá", 0.50), "midi", "dreamy_harp", {}, -4.5, "Summary 4: Đá ép rền"),
        SfxCue(max(0.0, duration - 1.35), "midi", "cheeky_ending", {}, -3.5, "Warm joyful Tet closing loop"),
    ]

    return duration, twists, cues
