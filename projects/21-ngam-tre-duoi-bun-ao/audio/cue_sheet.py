"""Episode 21: Ngâm Tre Dưới Đáy Ao Bùn Chống Mối Mọt (61.31s)."""

from __future__ import annotations

import json
from pathlib import Path

from audio.cue_sheet import SfxCue, find_word_time

BGM_CONFIG = {
    "bpm": 118,
    "key": "D",
    "mood": "playful_folk",
    "seed": 21,
    "sections": [0.0, 14.2, 31.5, 41.0],
    "mood_segments": [
        {"start": 0.0, "end": 14.2, "mood": "bright"},
        {"start": 14.2, "end": 31.5, "mood": "warm"},
        {"start": 31.5, "end": 41.0, "mood": "bright"},
        {"start": 41.0, "end": 51.0, "mood": "tense"},
        {"start": 51.0, "end": 62.5, "mood": "warm"},
    ],
}


def build_cue_sheet(timestamps_path: Path) -> tuple[float, list[dict], list[SfxCue]]:
    data = json.loads(timestamps_path.read_text(encoding="utf-8"))
    duration = float(data["duration"])
    segs = data["segments"]

    def wt(seg_id: int, kw: str, fallback: float) -> float:
        seg = segs[seg_id]
        t = find_word_time(seg, kw)
        return float(t) if t is not None else fallback

    twist_events = [
        {
            "type": "tape_stop",
            "time": wt(9, "nôn", 42.0),
            "stop_dur": 0.16,
            "mute_dur": 0.34,
            "label": "twist_impatient_fresh_bamboo",
        },
        {
            "type": "tape_stop",
            "time": wt(10, "sập", 48.65),
            "stop_dur": 0.18,
            "mute_dur": 0.42,
            "label": "twist_coop_roof_collapse",
        },
        {
            "type": "dropout",
            "time": 56.25,
            "stop_dur": 0.10,
            "mute_dur": 0.32,
            "label": "cycle_summary_breath",
        },
    ]

    cues: list[SfxCue] = [
        # 00: Hook — gleaming 100-yr bamboo house -> whip to sinking bundle in mud pond
        SfxCue(0.45, "midi", "sparkle_eyes", {"count": 3}, -6.0, "hook_sparkle"),
        SfxCue(2.15, "foley", "soft_whoosh", {"duration": 0.42, "pan_start": 0.4, "pan_end": -0.4}, -5.5, "hook_whip_pond"),
        SfxCue(wt(0, "dìm", 2.85), "foley", "water_bloop_burst", {"count": 4}, -4.5, "hook_sink_splash"),

        # 01: Chopping mature winter bamboo culm
        SfxCue(4.85, "foley", "gentle_leaf_rustle", {"duration": 1.4}, -9.0, "winter_grove_rustle"),
        SfxCue(wt(1, "chặt", 5.65), "foley", "axe_chop_fall", {}, -3.5, "chop_bamboo_1"),
        SfxCue(6.75, "foley", "wood_thud", {}, -4.5, "chop_bamboo_2"),
        SfxCue(7.55, "foley", "gentle_leaf_rustle", {"duration": 1.1}, -6.5, "bamboo_fall_leaves"),

        # 02: Tying bundle & weighting down with heavy river stones in mud pond
        SfxCue(9.85, "foley", "rope_creak", {"duration": 0.9}, -6.0, "tie_bamboo_bundle"),
        SfxCue(11.35, "foley", "wet_dump", {}, -4.5, "push_bundle_splash"),
        SfxCue(wt(2, "chèn", 12.15), "foley", "water_bloop_burst", {"count": 5}, -4.0, "stones_sink_splash"),
        SfxCue(13.10, "foley", "wood_thud", {}, -6.0, "stone_settle"),

        # 03 & 04: Stage 2 Macro Inside Bamboo Tube — bacteria swimming in & chomping sugar cubes
        SfxCue(14.35, "foley", "tiny_water_droplet", {}, -6.0, "macro_enter"),
        SfxCue(16.05, "foley", "water_bloop_burst", {"count": 3}, -6.5, "bacteria_swim_in"),
        SfxCue(wt(4, "ăn", 19.05), "midi", "ui_pop", {"pitch_offset": 2}, -5.5, "bacteria_chomp_1"),
        SfxCue(20.15, "midi", "ui_pop", {"pitch_offset": 5}, -5.5, "bacteria_chomp_2"),
        SfxCue(21.15, "foley", "water_bloop_burst", {"count": 4}, -5.5, "sugar_cleared_bubbles"),

        # 05: Months passing (`THÁNG 1 -> THÁNG 4`), pond bubbling steadily
        SfxCue(22.35, "foley", "water_bloop_burst", {"count": 5}, -5.0, "pond_bubbles_1"),
        SfxCue(23.85, "midi", "ui_pop", {"pitch_offset": 3}, -6.5, "month_flip"),
        SfxCue(24.90, "foley", "water_bloop_burst", {"count": 4}, -5.5, "pond_bubbles_2"),

        # 06: Hauling, washing & shade-drying golden hardened stalks
        SfxCue(26.75, "foley", "minnaert_water_rush", {"duration": 1.3, "intensity": 0.55, "pan_start": -0.2, "pan_end": 0.2}, -6.5, "rinse_mud_water"),
        SfxCue(wt(6, "vàng", 29.40), "midi", "sparkle_eyes", {"count": 4}, -4.5, "golden_hardened_shine"),

        # 07: Stage 3 Macro Termite Tooth-Break Comedy Gag (`33.65s` impact -> `34.45s` flee!)
        SfxCue(31.85, "foley", "soft_whoosh", {"duration": 0.5, "pan_start": -0.5, "pan_end": 0.2}, -5.5, "termites_charge"),
        SfxCue(33.65, "foley", "wood_thud", {}, -2.5, "termite_clang_bite"),
        SfxCue(33.82, "midi", "comic_boing_ua", {}, -3.5, "termite_teeth_break"),
        SfxCue(34.55, "foley", "soft_whoosh", {"duration": 0.65, "pan_start": 0.2, "pan_end": -0.7}, -5.0, "termites_flee"),

        # 08: Sturdy 100-year golden bamboo house rafters
        SfxCue(36.75, "foley", "wood_thud", {}, -5.5, "tap_sturdy_pillar"),
        SfxCue(38.40, "midi", "bloom_grow", {}, -5.5, "decades_strong_glow"),

        # 09: Twist Setup — impatient Ông carrying fresh raw green pole onto chicken coop roof
        SfxCue(wt(9, "tươi", 42.95), "midi", "comic_uh_oh", {}, -4.0, "raw_green_pole_uhoh"),
        SfxCue(43.35, "foley", "wood_thud", {}, -4.5, "place_raw_pole_coop"),

        # 10: Twist Climax — termites chew -> COOP ROOF COLLAPSES right on `"sập"` (`49.68s`)!
        SfxCue(47.25, "foley", "wood_crank", {"duration": 1.4}, -5.5, "termites_chewing_creak"),
        SfxCue(49.55, "foley", "wood_thud", {}, -1.5, "coop_roof_crash_boom"),
        SfxCue(49.95, "midi", "sad_trombone", {"short": True}, -4.0, "coop_crash_trombone"),

        # 11: Crouched sad Ông amid rubble <-> Bà + 2 neighbors laughing!
        SfxCue(51.40, "midi", "comic_boing_ua", {}, -5.0, "neighbors_laugh_pop"),
        SfxCue(54.05, "midi", "cheeky_ending", {}, -5.5, "ong_crouch_sigh"),

        # 12: Act-5 `drawCycleDiagram` -> Seamless Loop!
        SfxCue(56.55, "midi", "dreamy_harp", {}, -6.0, "cycle_summary_harp"),
        SfxCue(59.90, "foley", "soft_whoosh", {"duration": 0.45, "pan_start": -0.3, "pan_end": 0.3}, -7.0, "seamless_loop_whip"),
    ]

    return duration, twist_events, cues
