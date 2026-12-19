"""
Episode 13 (V2): Nhà Phao Chống Lũ Tân Hóa (Quảng Bình Cũ)
100% Python Studio Audio Cue Sheet — upgraded storm ambience, thunder, 41.0s Tape-Stop,
and 4 staggered steel-pole slams at 43.95s-44.35s!
"""
from __future__ import annotations

import json
from pathlib import Path

from audio.cue_sheet import SfxCue, find_word_time

BGM_CONFIG = {
    "bpm": 116,
    "key": "F",
    "mood": "groovy_cheeky",
    "seed": 13,
    "sections": [4.7, 15.7, 32.6, 52.9],
    "mood_segments": [
        {"start": 11.0, "end": 24.7, "mood": "tense"},
        {"start": 29.8, "end": 32.7, "mood": "tense"},
        {"start": 40.9, "end": 43.6, "mood": "tense"},
        {"start": 52.9, "end": 64.5, "mood": "bright"},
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

    # 3 crisp Tape-Stop / Dropout moments (41.0s right on "lỡ nước cuốn trôi..."!)
    t_2010 = wt("flood_2010_poles", "chìm", 0.72)
    t_raft = wt("early_wood_raft", "chòng", 0.68)
    t_drift = wt("twist_drift_away", "lỡ", 0.05)

    twist_events = [
        {
            "type": "tape_stop",
            "time": max(0.2, t_2010 - 0.08),
            "stop_dur": 0.18,
            "mute_dur": 0.36,
            "label": "flood_2010_submerge",
        },
        {
            "type": "dropout",
            "time": max(0.2, t_raft - 0.06),
            "stop_dur": 0.14,
            "mute_dur": 0.34,
            "label": "wood_raft_tip",
        },
        {
            "type": "tape_stop",
            "time": max(0.2, t_drift),
            "stop_dur": 0.16,
            "mute_dur": 0.38,
            "label": "house_drift_away",
        },
    ]

    cues: list[SfxCue] = [
        # 00: Hook — Floodwater rush + cozy cooking sparkle
        SfxCue(0.18, "foley", "minnaert_water_rush", {"duration": 1.65, "intensity": 0.55, "pan_start": -0.3, "pan_end": 0.3}, gain_db=-10.5, label="hook_flood_rush"),
        SfxCue(wt("hook_cook_on_flood", "nấu", 0.80), "midi", "sparkle_eyes", {"count": 4}, gain_db=-4.2, label="cozy_cooking_sparkle"),

        # 01: Tân Hóa valley intro
        SfxCue(segs["intro_tan_hoa"]["start"] + 0.15, "midi", "dreamy_harp", {}, gain_db=-4.8, label="tan_hoa_reveal"),

        # 02: Karst mountains & swirling cave runoff
        SfxCue(wt("karst_valley_cave", "mưa", 0.42), "foley", "minnaert_water_rush", {"duration": 2.3, "intensity": 0.52, "pan_start": -0.4, "pan_end": 0.4}, gain_db=-10.5, label="mountain_rain_runoff"),

        # 03: Old days — scrambling up mountainside in pouring rain
        SfxCue(wt("old_flee_mountain", "khuân", 0.45), "foley", "gentle_leaf_rustle", {"duration": 0.85}, gain_db=-10.0, label="flee_scramble"),
        SfxCue(wt("old_flee_mountain", "chạy", 0.76), "foley", "soft_whoosh", {"duration": 0.65, "pan_start": 0.3, "pan_end": -0.4}, gain_db=-9.5, label="flee_up_mountain"),

        # 04: Historic 2010 Storm Flood — heavy rain ambience + thunder rumble + surge!
        SfxCue(16.10, "foley", "minnaert_water_rush", {"duration": 5.2, "intensity": 0.88, "pan_start": -0.3, "pan_end": 0.3}, gain_db=-9.5, label="storm_2010_rain_bed"),
        SfxCue(17.55, "foley", "axe_chop_fall", {}, gain_db=-4.5, label="storm_2010_thunder_rumble"),
        SfxCue(t_2010, "midi", "comic_uh_oh", {}, gain_db=-1.2, label="pole_submerged_uh_oh"),

        # 05: Lost rice sacks & belongings
        SfxCue(wt("flood_2010_loss", "trôi", 0.88), "midi", "sad_trombone", {"short": True}, gain_db=-1.0, label="loss_sad_trombone"),

        # 06: Eureka! House rises with water!
        SfxCue(wt("eureka_house_rises", "nghĩ", 0.16), "midi", "ui_pop", {"pitch_offset": 4}, gain_db=-3.8, label="eureka_bulb_pop"),
        SfxCue(wt("eureka_house_rises", "lên", 0.72), "midi", "sparkle_eyes", {"count": 4}, gain_db=-4.0, label="eureka_sparkle"),

        # 07: Early wooden raft slammed by curling wave!
        SfxCue(wt("early_wood_raft", "ghép", 0.20), "foley", "wood_thud", {}, gain_db=-7.5, label="raft_wood_thud"),
        SfxCue(wt("early_wood_raft", "sóng", 0.45), "foley", "wet_dump", {}, gain_db=-4.5, label="big_wave_slam_raft"),
        SfxCue(t_raft, "foley", "rope_creak", {"duration": 0.85}, gain_db=-6.5, label="raft_creak"),
        SfxCue(wt("early_wood_raft", "lật", 0.90), "midi", "comic_boing_ua", {}, gain_db=-2.2, label="raft_almost_flip"),

        # 08: Crouched sliding sealed orange drums under wooden floor!
        SfxCue(33.15, "foley", "wood_thud", {}, gain_db=-5.2, label="drum_slide_1"),
        SfxCue(33.85, "foley", "wood_thud", {}, gain_db=-5.2, label="drum_slide_2"),
        SfxCue(34.55, "foley", "wood_thud", {}, gain_db=-5.2, label="drum_slide_3"),
        SfxCue(wt("sealed_drums_under", "kín", 0.58), "midi", "ui_pop", {"pitch_offset": 2}, gain_db=-4.5, label="drums_sealed_pop"),

        # 09: Water rises -> smooth buoyancy!
        SfxCue(wt("house_floats_up", "dâng", 0.05), "foley", "water_bloop_burst", {"count": 5}, gain_db=-9.5, label="buoyancy_bubbles"),
        SfxCue(wt("house_floats_up", "nổi", 0.72), "midi", "bloom_grow", {}, gain_db=-2.0, label="house_rises_smooth"),

        # 10: Twist — Fast rapids yank house sideways!
        SfxCue(41.15, "foley", "minnaert_water_rush", {"duration": 1.85, "intensity": 0.82, "pan_start": -0.4, "pan_end": 0.5}, gain_db=-8.5, label="rapids_sweep_house"),
        SfxCue(41.45, "midi", "comic_uh_oh", {}, gain_db=-0.8, label="drift_panic_uh_oh"),

        # 11: 4 staggered steel poles slam into earth + bolted collar locks on!
        SfxCue(43.95, "foley", "wood_thud", {}, gain_db=-2.2, label="steel_pole_slam_1"),
        SfxCue(44.08, "foley", "wood_thud", {}, gain_db=-2.0, label="steel_pole_slam_2"),
        SfxCue(44.21, "foley", "wood_thud", {}, gain_db=-1.8, label="steel_pole_slam_3"),
        SfxCue(44.34, "foley", "axe_chop_fall", {}, gain_db=-1.2, label="steel_pole_slam_4"),
        SfxCue(45.78, "foley", "flashlight_click", {}, gain_db=-1.5, label="collar_ring_clamp"),
        SfxCue(46.45, "foley", "wood_slide", {"duration": 0.85}, gain_db=-7.5, label="collar_closeup_glide"),

        # 12: Guided vertical slide UP & DOWN
        SfxCue(wt("slide_up_and_down", "trượt", 0.05), "foley", "wood_slide", {"duration": 1.25}, gain_db=-8.5, label="guided_slide_up_down"),

        # 13: 600+ varied floating houses + separate house for pigs & chickens!
        SfxCue(wt("village_600_pig_hen", "trăm", 0.35), "midi", "kaching_money", {}, gain_db=-2.5, label="village_600_reveal"),
        SfxCue(wt("village_600_pig_hen", "heo", 0.85), "midi", "sparkle_eyes", {"count": 4}, gain_db=-3.8, label="pig_hen_house_sparkle"),

        # 14: Peaceful living with floods
        SfxCue(segs["closing_peace_flood"]["start"] + 0.25, "midi", "dreamy_harp", {}, gain_db=-4.5, label="peaceful_flood_harp"),

        # 15: Warm question & cheeky ending
        SfxCue(segs["closing_loop"]["start"] + 0.35, "midi", "cheeky_ending", {}, gain_db=-1.5, label="tan_hoa_ending"),
    ]

    return duration, twist_events, cues
