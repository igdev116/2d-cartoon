"""
Episode 11: Dưa Hấu Tết — Mỗi Dây Chừa Đúng Một Trái
100% Python Studio Audio Cue Sheet (FluidSynth + DSP + Pedalboard).
"""
from __future__ import annotations

import json
from pathlib import Path

from audio.cue_sheet import SfxCue, find_word_time

BGM_CONFIG = {
    "bpm": 118,
    "key": "D",
    "mood": "bright_country",
    "seed": 11,
    "sections": [7.0, 23.5, 45.6, 56.0],
    "mood_segments": [
        {"start": 23.6, "end": 30.2, "mood": "tense"},
        {"start": 47.0, "end": 55.8, "mood": "tense"},
        {"start": 56.0, "end": 67.3, "mood": "bright"},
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
        return find_word_time(seg, word, fallback)

    # 3 crisp Tape-Stop / Dropout comedy beats
    t_snip = wt("hook_snip_one", "cắt", 0.30)
    t_bland = wt("twist_tiny_bland", "bổ", 0.68)
    t_boom = wt("twist_melon_crack", "bụp", 0.62)

    twist_events = [
        {
            "type": "tape_stop",
            "time": max(0.2, t_snip - 0.08),
            "stop_dur": 0.16,
            "mute_dur": 0.34,
            "label": "hook_snip_clean",
        },
        {
            "type": "dropout",
            "time": max(0.2, t_bland - 0.05),
            "stop_dur": 0.14,
            "mute_dur": 0.36,
            "label": "tiny_bland_slice",
        },
        {
            "type": "tape_stop",
            "time": max(0.2, t_boom - 0.10),
            "stop_dur": 0.18,
            "mute_dur": 0.42,
            "label": "melon_crack_boom",
        },
    ]

    cues: list[SfxCue] = [
        # 00: Hook 10 baby buds + Ông excited
        SfxCue(wt("hook_ten_buds", "chục", 0.30), "midi", "sparkle_eyes", {"count": 4}, gain_db=-4.5, label="ten_buds_sparkle"),
        SfxCue(wt("hook_ten_buds", "mừng", 0.65), "midi", "kaching_money", {}, gain_db=-2.5, label="ong_greedy_cheer"),

        # 01: Bà snips 9 buds down to 1!
        SfxCue(wt("hook_snip_one", "kéo", 0.15), "foley", "soft_whoosh", {"duration": 0.32, "pan_start": 0.4, "pan_end": -0.2}, gain_db=-10.0, label="shears_enter"),
        SfxCue(t_snip, "foley", "elastic_snap_twang", {}, gain_db=-0.5, label="snip_snap_1"),
        SfxCue(t_snip + 0.32, "foley", "gentle_leaf_rustle", {"duration": 0.55}, gain_db=-10.5, label="buds_drop_rustle"),
        SfxCue(wt("hook_snip_one", "một", 0.80), "midi", "comic_uh_oh", {}, gain_db=-1.0, label="ong_shock_one_left"),

        # 02: Unified Cutaway reveal
        SfxCue(segs["world_cutaway"]["start"] + 0.18, "midi", "dreamy_harp", {}, gain_db=-5.0, label="cutaway_reveal"),

        # 03: Dawn hand pollination
        SfxCue(wt("dawn_pollinate", "chấm", 0.30), "foley", "gentle_leaf_rustle", {"duration": 0.70}, gain_db=-11.5, label="flower_rustle"),
        SfxCue(wt("dawn_pollinate", "đậu", 0.72), "midi", "bloom_grow", {}, gain_db=-3.5, label="fruit_set_bloom"),

        # 04: Selecting mid-vine Hero Melon
        SfxCue(wt("select_mid_fruit", "tuyển", 0.25), "midi", "ui_pop", {"pitch_offset": 2}, gain_db=-5.0, label="select_pop"),
        SfxCue(wt("select_mid_fruit", "tròn", 0.82), "midi", "sparkle_eyes", {"count": 3}, gain_db=-5.0, label="hero_melon_shine"),

        # 05: Sun + Root water focusing into 1 melon
        SfxCue(wt("focus_nutrients", "cắt", 0.20), "foley", "elastic_snap_twang", {}, gain_db=-3.0, label="prune_rest"),
        SfxCue(wt("focus_nutrients", "nước", 0.55), "foley", "minnaert_water_rush", {"duration": 1.35, "intensity": 0.45, "pan_start": -0.3, "pan_end": 0.0}, gain_db=-11.0, label="root_water_up"),
        SfxCue(wt("focus_nutrients", "dồn", 0.75), "midi", "bloom_grow", {}, gain_db=-1.5, label="melon_plump_up"),

        # 06: Flashback Ông sneaks 5 melons
        SfxCue(segs["twist_keep_five"]["start"] + 0.15, "foley", "fabric_swoosh", {}, gain_db=-9.5, label="flashback_whoosh"),
        SfxCue(wt("twist_keep_five", "năm", 0.72), "midi", "comic_boing_ua", {}, gain_db=-3.0, label="five_melons_boing"),

        # 07: Tiny & bland melon!
        SfxCue(wt("twist_tiny_bland", "nhỏ", 0.50), "midi", "ui_pop", {"pitch_offset": -4}, gain_db=-5.5, label="tiny_pop"),
        SfxCue(t_bland + 0.08, "midi", "sad_trombone", {"short": True}, gain_db=-0.8, label="bland_sad_trombone"),

        # 08: Straw nest underneath
        SfxCue(wt("straw_nest", "kê", 0.40), "foley", "gentle_leaf_rustle", {"duration": 0.90}, gain_db=-10.0, label="straw_nest_rustle"),
        SfxCue(wt("straw_nest", "đáy", 0.62), "foley", "wood_thud", {}, gain_db=-8.5, label="melon_settle_straw"),

        # 09: Rotating the melon gently
        SfxCue(wt("rotate_melon", "trở", 0.28), "foley", "wood_slide", {"duration": 0.85}, gain_db=-10.5, label="rotate_melon_slide"),
        SfxCue(wt("rotate_melon", "nắng", 0.55), "midi", "sparkle_eyes", {"count": 3}, gain_db=-5.5, label="even_sun_gleam"),

        # 10: Shutting off the water valve
        SfxCue(wt("cutoff_water", "khóa", 0.78), "foley", "wood_crank", {"duration": 0.85}, gain_db=-6.5, label="valve_turn_shut"),
        SfxCue(wt("cutoff_water", "nước", 0.92), "foley", "tiny_water_droplet", {}, gain_db=-9.0, label="last_water_drop"),

        # 11: Sugar concentrates -> Ruby red & sweet
        SfxCue(wt("sugar_concentrate", "đường", 0.45), "midi", "sparkle_eyes", {"count": 5}, gain_db=-4.0, label="sugar_sparkle"),
        SfxCue(wt("sugar_concentrate", "đỏ", 0.78), "midi", "bloom_grow", {}, gain_db=-2.0, label="ruby_sweet_bloom"),

        # 12: 28 Tết — Ông sneaks out with watering can!
        SfxCue(segs["twist_secret_water"]["start"] + 0.15, "midi", "ui_pop", {"pitch_offset": 0}, gain_db=-5.0, label="calendar_28_tet"),
        SfxCue(wt("twist_secret_water", "tưới", 0.82), "foley", "minnaert_water_rush", {"duration": 1.65, "intensity": 0.78, "pan_start": -0.2, "pan_end": 0.2}, gain_db=-9.5, label="heavy_watering_pour"),
        SfxCue(wt("twist_secret_water", "đẫm", 0.90), "foley", "wet_dump", {}, gain_db=-7.5, label="soaking_bed"),

        # 13: Water rushes in -> BỤP! Splits wide open!
        SfxCue(wt("twist_melon_crack", "căng", 0.30), "foley", "rope_creak", {"duration": 0.95}, gain_db=-7.0, label="rind_strain_creak"),
        SfxCue(t_boom, "foley", "axe_chop_fall", {}, gain_db=+0.8, label="melon_crack_impact"),
        SfxCue(t_boom + 0.04, "foley", "elastic_snap_twang", {}, gain_db=+0.5, label="melon_burst_pop"),
        SfxCue(wt("twist_melon_crack", "nứt", 0.80), "midi", "comic_uh_oh", {}, gain_db=-0.8, label="ong_crack_panic"),

        # 14: Knocking BỘP BỘP + cutting green T-stem -> Tet altar!
        SfxCue(wt("knock_and_harvest", "bộp", 0.23), "foley", "wood_thud", {}, gain_db=-2.0, label="melon_knock_1"),
        SfxCue(wt("knock_and_harvest", "bộp", 0.23) + 0.30, "foley", "wood_thud", {}, gain_db=-2.0, label="melon_knock_2"),
        SfxCue(wt("knock_and_harvest", "cắt", 0.58), "foley", "elastic_snap_twang", {}, gain_db=-4.5, label="snip_t_stem"),
        SfxCue(wt("knock_and_harvest", "Tết", 0.90), "midi", "kaching_money", {}, gain_db=-3.0, label="tet_altar_glory"),

        # 15: Closing 3 summary pills
        SfxCue(wt("closing_wisdom", "Rễ", 0.02), "midi", "ui_pop", {"pitch_offset": 0}, gain_db=-5.0, label="pill_1"),
        SfxCue(wt("closing_wisdom", "lá", 0.12), "midi", "ui_pop", {"pitch_offset": 3}, gain_db=-5.0, label="pill_2"),
        SfxCue(wt("closing_wisdom", "kéo", 0.38), "midi", "ui_pop", {"pitch_offset": 6}, gain_db=-4.5, label="pill_3"),

        # 16: Cheeky loop ending
        SfxCue(segs["closing_loop"]["start"] + 0.35, "midi", "cheeky_ending", {}, gain_db=-1.5, label="cheeky_tet_ending"),
    ]

    return duration, twist_events, cues
