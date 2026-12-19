"""
Episode 14: Cọn Nước Tre Tây Bắc
100% Python Studio Audio Cue Sheet (FluidSynth + DSP + Pedalboard).
"""
from __future__ import annotations

import json
from pathlib import Path

from audio.cue_sheet import SfxCue, find_word_time

BGM_CONFIG = {
    "bpm": 118,
    "key": "C",
    "mood": "playful_folk",
    "seed": 14,
    "sections": [8.4, 19.3, 32.0, 56.3],
    "mood_segments": [
        {"start": 32.0, "end": 40.8, "mood": "tense"},
        {"start": 48.6, "end": 55.9, "mood": "tense"},
        {"start": 56.3, "end": 63.7, "mood": "bright"},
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

    # 3 crisp Tape-Stop / Dropout moments
    t_splash = wt("twist_splash_ong", "tạt", 0.36)
    t_snap = wt("flood_snap_warning", "gãy", 0.50)

    twist_events = [
        {
            "type": "tape_stop",
            "time": max(0.2, t_splash - 0.08),
            "stop_dur": 0.16,
            "mute_dur": 0.36,
            "label": "straight_tube_drench_ong",
        },
        {
            "type": "tape_stop",
            "time": max(0.2, t_snap - 0.08),
            "stop_dur": 0.18,
            "mute_dur": 0.38,
            "label": "flood_snap_wheel",
        },
    ]

    cues: list[SfxCue] = [
        # 00: Hook — Ông panting hauling heavy buckets uphill
        SfxCue(0.35, "foley", "rope_creak", {"duration": 1.15}, gain_db=-8.5, label="bucket_yoke_creak"),
        SfxCue(wt("hook_carry_buckets", "đứt", 0.80), "midi", "comic_boing_ua", {}, gain_db=-3.5, label="ong_exhausted"),

        # 01: Giant bamboo waterwheel reveal!
        SfxCue(wt("hook_giant_wheel", "bánh", 0.48), "midi", "dreamy_harp", {}, gain_db=-4.5, label="giant_wheel_reveal"),
        SfxCue(wt("hook_giant_wheel", "bơm", 0.72), "foley", "minnaert_water_rush", {"duration": 1.75, "intensity": 0.55, "pan_start": 0.3, "pan_end": -0.3}, gain_db=-10.0, label="aqueduct_flow"),

        # 02: Intro Northwest waterwheel
        SfxCue(wt("intro_con_nuoc", "cọn", 0.25), "midi", "sparkle_eyes", {"count": 4}, gain_db=-4.2, label="con_nuoc_sparkle"),

        # 03: Crouched stacking river stones into weir!
        SfxCue(wt("stone_weir_rapids", "xếp", 0.35), "foley", "wood_thud", {}, gain_db=-6.5, label="stone_drop_1"),
        SfxCue(wt("stone_weir_rapids", "chặn", 0.50), "foley", "wood_thud", {}, gain_db=-6.0, label="stone_drop_2"),
        SfxCue(wt("stone_weir_rapids", "xiết", 0.85), "foley", "minnaert_water_rush", {"duration": 1.6, "intensity": 0.72, "pan_start": -0.3, "pan_end": 0.3}, gain_db=-9.5, label="weir_rapids_rush"),

        # 04: Rapids pushing bamboo paddles -> steady spin
        SfxCue(wt("paddle_push_spin", "phên", 0.40), "foley", "water_bloop_burst", {"count": 5}, gain_db=-8.5, label="paddle_splashes"),
        SfxCue(wt("paddle_push_spin", "quay", 0.85), "foley", "wood_crank", {"duration": 1.15}, gain_db=-9.5, label="wheel_bamboo_creak"),

        # 05: Hero Close-up #1 — 45° beveled bamboo scoop tubes!
        SfxCue(wt("angled_bamboo_tubes", "ống", 0.35), "midi", "ui_pop", {"pitch_offset": 3}, gain_db=-4.5, label="tube_45_pop"),
        SfxCue(wt("angled_bamboo_tubes", "độ", 0.82), "midi", "sparkle_eyes", {"count": 3}, gain_db=-4.8, label="angle_45_sparkle"),

        # 06: Bottom scoop & lift
        SfxCue(wt("scoop_bottom_lift", "múc", 0.48), "foley", "water_bloop_burst", {"count": 5}, gain_db=-8.5, label="tube_scoop_glug"),

        # 07: Top pour into bamboo trough -> rice field!
        SfxCue(wt("pour_top_trough", "trút", 0.42), "foley", "minnaert_water_rush", {"duration": 1.65, "intensity": 0.58, "pan_start": 0.2, "pan_end": -0.4}, gain_db=-9.5, label="trough_pour_flow"),
        SfxCue(wt("pour_top_trough", "ruộng", 0.88), "midi", "bloom_grow", {}, gain_db=-2.8, label="rice_terrace_bloom"),

        # 08: Flashback Ông ties tubes straight upright (90°)
        SfxCue(segs["twist_straight_tubes"]["start"] + 0.12, "foley", "fabric_swoosh", {}, gain_db=-9.5, label="flashback_whoosh"),
        SfxCue(wt("twist_straight_tubes", "thẳng", 0.55), "midi", "comic_boing_ua", {}, gain_db=-3.0, label="straight_tube_boing"),

        # 09: Delayed dump drenches Ông head-to-toe!
        SfxCue(t_splash, "foley", "wet_dump", {}, gain_db=-1.5, label="splash_on_ong"),
        SfxCue(wt("twist_splash_ong", "ướt", 0.65), "midi", "sad_trombone", {"short": True}, gain_db=-0.8, label="drenched_sad_trombone"),

        # 10: ZERO iron nails!
        SfxCue(wt("no_iron_nails", "đinh", 0.72), "midi", "ui_pop", {"pitch_offset": -2}, gain_db=-4.8, label="no_iron_nail_pop"),

        # 11: Hero Close-up #2 — Wooden mortise hub & rattan lashing!
        SfxCue(wt("rattan_wood_joints", "mộng", 0.16), "foley", "wood_thud", {}, gain_db=-6.5, label="mortise_wood_knock"),
        SfxCue(wt("rattan_wood_joints", "mây", 0.35), "foley", "rope_creak", {"duration": 0.85}, gain_db=-8.0, label="rattan_bind_creak"),
        SfxCue(wt("rattan_wood_joints", "rỉ", 0.90), "midi", "sparkle_eyes", {"count": 4}, gain_db=-4.5, label="rust_free_sparkle"),

        # 12: Storm Flood — Heavy storm rain + locking wooden beam!
        SfxCue(48.65, "foley", "minnaert_water_rush", {"duration": 4.2, "intensity": 0.88, "pan_start": -0.3, "pan_end": 0.3}, gain_db=-9.5, label="flood_stream_roar"),
        SfxCue(wt("flood_lock_beam", "gài", 0.55), "foley", "wood_thud", {}, gain_db=-2.5, label="lock_beam_clunk"),

        # 13: Flood Warning — Wild spinning & snapping spokes!
        SfxCue(53.05, "foley", "wood_crank", {"duration": 0.95}, gain_db=-4.5, label="wild_spin_creak"),
        SfxCue(t_snap, "foley", "axe_chop_fall", {}, gain_db=+0.2, label="bamboo_spoke_snap"),
        SfxCue(wt("flood_snap_warning", "trôi", 0.72), "midi", "comic_uh_oh", {}, gain_db=-1.0, label="wheel_wash_away_uh_oh"),

        # 14: Closing peaceful cycle — 0 electricity cost!
        SfxCue(segs["closing_cycle_peace"]["start"] + 0.2, "midi", "dreamy_harp", {}, gain_db=-4.5, label="peaceful_tay_bac_harp"),
        SfxCue(wt("closing_cycle_peace", "điện", 0.82), "midi", "kaching_money", {}, gain_db=-2.8, label="zero_bill_kaching"),

        # 15: Clean seamless loop sparkle on teacup clink (NO trailing bass cadence at 63.2-63.6s so loop glides back to 0.00s!)
        SfxCue(segs["closing_loop"]["start"] + 0.65, "midi", "sparkle_eyes", {"count": 3}, gain_db=-4.2, label="teacup_clink_sparkle"),
    ]

    # Trim subtle trailing silence/cadence to ~0.18s past final word ("vậy..." ends 63.56s) for seamless loop!
    return duration, twist_events, cues
