"""
Episode 12: Cúc Mâm Xôi Sa Đéc — Bấm Cụt Hết Đọt Non
100% Python Studio Audio Cue Sheet (FluidSynth + DSP + Pedalboard).
"""
from __future__ import annotations

import json
from pathlib import Path

from audio.cue_sheet import SfxCue, find_word_time

BGM_CONFIG = {
    "bpm": 120,
    "key": "G",
    "mood": "playful_folk",
    "seed": 12,
    "sections": [7.5, 19.8, 38.6, 54.4],
    "mood_segments": [
        {"start": 32.1, "end": 38.6, "mood": "tense"},
        {"start": 51.0, "end": 54.4, "mood": "tense"},
        {"start": 57.5, "end": 59.8, "mood": "tense"},
        {"start": 60.0, "end": 67.0, "mood": "bright"},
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

    # 3 crisp comedy Tape-Stop / Dropout moments
    t_snip = wt("hook_pinch_tips", "bấm", 0.28)
    t_wind = wt("twist_tall_floppy", "gió", 0.72)
    t_green = wt("twist_green_29_tet", "xanh", 0.80)

    twist_events = [
        {
            "type": "tape_stop",
            "time": max(0.2, t_snip - 0.08),
            "stop_dur": 0.16,
            "mute_dur": 0.34,
            "label": "hook_pinch_clean",
        },
        {
            "type": "dropout",
            "time": max(0.2, t_wind - 0.05),
            "stop_dur": 0.14,
            "mute_dur": 0.36,
            "label": "floppy_stalk_wind",
        },
        {
            "type": "tape_stop",
            "time": max(0.2, t_green - 0.08),
            "stop_dur": 0.18,
            "mute_dur": 0.42,
            "label": "all_green_29_tet",
        },
    ]

    cues: list[SfxCue] = [
        # 00: Hook green shoots + Ông excited
        SfxCue(wt("hook_green_shoots", "xanh", 0.35), "midi", "sparkle_eyes", {"count": 4}, gain_db=-4.5, label="shoots_sparkle"),
        SfxCue(wt("hook_green_shoots", "mừng", 0.60), "midi", "kaching_money", {}, gain_db=-2.8, label="ong_cheer_buds"),

        # 01: Bà snips tips off!
        SfxCue(wt("hook_pinch_tips", "kéo", 0.15), "foley", "soft_whoosh", {"duration": 0.32, "pan_start": 0.4, "pan_end": -0.1}, gain_db=-10.0, label="shears_in"),
        SfxCue(t_snip, "foley", "elastic_snap_twang", {}, gain_db=-0.5, label="pinch_snip_1"),
        SfxCue(t_snip + 0.32, "foley", "gentle_leaf_rustle", {"duration": 0.55}, gain_db=-10.5, label="tips_drop"),
        SfxCue(wt("hook_pinch_tips", "ngọn", 0.72), "midi", "comic_uh_oh", {}, gain_db=-1.0, label="ong_shock_pinch"),

        # 02: Sa Đéc golden dome reveal
        SfxCue(segs["world_sadec_stilt"]["start"] + 0.25, "midi", "dreamy_harp", {}, gain_db=-5.0, label="sadec_reveal"),

        # 03: Bamboo trellis over flooded water
        SfxCue(wt("bamboo_trellis_water", "giàn", 0.70), "foley", "wood_thud", {}, gain_db=-8.5, label="trellis_wood"),
        SfxCue(wt("bamboo_trellis_water", "nước", 0.90), "foley", "minnaert_water_rush", {"duration": 1.25, "intensity": 0.38, "pan_start": -0.3, "pan_end": 0.3}, gain_db=-12.0, label="water_ripple"),

        # 04: Breeze + Snail & Grub defeated
        SfxCue(wt("breeze_no_snails", "gió", 0.28), "foley", "gentle_leaf_rustle", {"duration": 0.95}, gain_db=-10.5, label="cool_breeze"),
        SfxCue(wt("breeze_no_snails", "chịu", 0.82), "midi", "comic_boing_ua", {}, gain_db=-3.0, label="snail_defeated"),

        # 05: Sap shooting straight up
        SfxCue(wt("apical_straight_up", "nhựa", 0.20), "midi", "ui_pop", {"pitch_offset": 1}, gain_db=-5.0, label="sap_up_pop"),

        # 06: Pinch -> sap diverts sideways -> 3-4 branches bloom!
        SfxCue(wt("pinch_branch_out", "bấm", 0.08), "foley", "elastic_snap_twang", {}, gain_db=-1.5, label="pinch_main_shoot"),
        SfxCue(wt("pinch_branch_out", "đẻ", 0.72), "midi", "bloom_grow", {}, gain_db=-1.8, label="branches_sprout"),

        # 07: Spherical dome with 100 buds!
        SfxCue(wt("dome_hundred_buds", "tròn", 0.42), "midi", "bloom_grow", {}, gain_db=-2.5, label="dome_round_grow"),
        SfxCue(wt("dome_hundred_buds", "trăm", 0.60), "midi", "sparkle_eyes", {"count": 5}, gain_db=-4.0, label="hundred_buds_sparkle"),

        # 08: Flashback Ông skips pinching
        SfxCue(segs["twist_skip_pinch"]["start"] + 0.12, "foley", "fabric_swoosh", {}, gain_db=-9.5, label="flashback_whoosh"),
        SfxCue(wt("twist_skip_pinch", "lén", 0.38), "midi", "ui_pop", {"pitch_offset": -2}, gain_db=-5.5, label="sneaky_skip"),

        # 09: Tall floppy 3-flower stalk bending in wind!
        SfxCue(t_wind, "foley", "soft_whoosh", {"duration": 0.85, "pan_start": -0.5, "pan_end": 0.5}, gain_db=-7.5, label="gust_wind"),
        SfxCue(wt("twist_tall_floppy", "gãy", 0.90), "midi", "sad_trombone", {"short": True}, gain_db=-0.8, label="floppy_sad_trombone"),

        # 10: Yellow garden lights reveal
        SfxCue(wt("night_lights_secret", "đèn", 0.65), "midi", "ui_pop", {"pitch_offset": 3}, gain_db=-4.5, label="lights_reveal"),

        # 11: Night falls -> Bà flips breaker UP (lights ON!)
        SfxCue(wt("lights_on_grow_leaves", "bật", 0.28), "foley", "flashlight_click", {}, gain_db=-1.5, label="breaker_on_click"),
        SfxCue(wt("lights_on_grow_leaves", "nhánh", 0.72), "midi", "bloom_grow", {}, gain_db=-3.5, label="night_leaves_grow"),

        # 12: Bà flips breaker DOWN (lights OFF!) -> whole garden buds!
        SfxCue(wt("breaker_off_bloom", "ngắt", 0.35), "foley", "flashlight_click", {}, gain_db=-1.2, label="breaker_off_click"),
        SfxCue(wt("breaker_off_bloom", "đóng", 0.80), "midi", "sparkle_eyes", {"count": 5}, gain_db=-3.5, label="sync_buds_sparkle"),

        # 13: Ông sneaks back & flips switch ON!
        SfxCue(wt("twist_secret_switch", "bật", 0.62), "foley", "flashlight_click", {}, gain_db=-1.2, label="ong_secret_click"),
        SfxCue(wt("twist_secret_switch", "sáng", 0.88), "midi", "comic_boing_ua", {}, gain_db=-3.0, label="ong_lights_boing"),

        # 14: 29 Tết — Bà golden domes vs Ông ALL GREEN LEAVES!
        SfxCue(wt("twist_green_29_tet", "vàng", 0.48), "midi", "kaching_money", {}, gain_db=-2.2, label="ba_golden_glory"),
        SfxCue(t_green + 0.05, "midi", "comic_uh_oh", {}, gain_db=-0.6, label="ong_green_shock"),
        SfxCue(t_green + 0.42, "midi", "sad_trombone", {"short": True}, gain_db=-1.2, label="ong_green_trombone"),

        # 15: Closing Tet flower village celebration
        SfxCue(segs["closing_tet_glory"]["start"] + 0.25, "midi", "dreamy_harp", {}, gain_db=-4.8, label="tet_village_harp"),
        SfxCue(wt("closing_tet_glory", "tròn", 0.82), "midi", "sparkle_eyes", {"count": 4}, gain_db=-4.5, label="finale_sparkle"),

        # 16: Cheeky loop ending
        SfxCue(segs["closing_loop"]["start"] + 0.40, "midi", "cheeky_ending", {}, gain_db=-1.5, label="cheeky_tet_ending"),
    ]

    return duration, twist_events, cues
