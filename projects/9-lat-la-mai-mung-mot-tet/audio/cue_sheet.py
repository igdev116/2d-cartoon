"""Episode 9 (`projects/9` — Lặt Lá Mai Nở Đúng Sáng Mùng Một Tết) Python Audio Cue Sheet."""

from __future__ import annotations

import json
from pathlib import Path

from audio.cue_sheet import SfxCue, find_word_time

# Warm festive Southern Tet folk BGM (distinct key G & seed 909)
BGM_CONFIG = {
    "bpm": 114,
    "key": "G",
    "mood": "playful_folk",
    "seed": 909,
    "mood_segments": [
        {"start": 42.8, "end": 51.0, "mood": "tense"},   # Hot early bloom & cold late rain weather tension
        {"start": 64.3, "end": 67.8, "mood": "bright"},  # Radiant Tet morning golden explosion!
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
            "time": wt("pluck_carefully", "không", 0.56) - 0.05,
            "stop_dur": 0.16,
            "mute_dur": 0.36,
            "label": "Warning Twist: Không tuốt cả nắm, gãy nụ là mất hoa!",
        },
        {
            "type": "tape_stop",
            "time": wt("hot_early_bloom", "nắng", 0.36) - 0.04,
            "stop_dur": 0.16,
            "mute_dur": 0.38,
            "label": "Weather Twist: Nắng nóng nụ chạy nhanh nở trước Tết!",
        },
        {
            "type": "dropout",
            "time": wt("cold_rain_late", "mưa", 0.12),
            "stop_dur": 0.14,
            "mute_dur": 0.38,
            "label": "Cold Rain Twist: Mưa lạnh kéo dài nụ đứng yên!",
        },
    ]

    cues: list[SfxCue] = [
        # 00 hook_pluck_leaves
        SfxCue(0.18, "midi", "sparkle_eyes", {"count": 3}, -4.5, "Tet morning gold hook"),
        SfxCue(wt("hook_pluck_leaves", "lặt", 0.55), "foley", "gentle_leaf_rustle", {"duration": 1.2}, -9.5, "Plucking leaves rustle"),
        SfxCue(wt("hook_pluck_leaves", "lặt", 0.58), "midi", "ui_pop", {"pitch_offset": 2}, -5.0, "Pop title Lặt sạch lá"),

        # 01 forest_dry_season
        SfxCue(segs["forest_dry_season"]["start"], "foley", "soft_whoosh", {"duration": 0.65, "pan_start": 0.4, "pan_end": -0.4}, -10.0, "Pan left to wild forest"),
        SfxCue(wt("forest_dry_season", "nở", 0.52), "midi", "ui_pop", {"pitch_offset": 0}, -5.5, "Wild dry bloom pop"),
        SfxCue(wt("forest_dry_season", "trời", 0.65), "midi", "comic_uh_oh", {}, -2.5, "Trời đâu có canh Tết"),

        # 02 bud_in_axil
        SfxCue(segs["bud_in_axil"]["start"] + 0.05, "foley", "soft_whoosh", {"duration": 0.55, "pan_start": -0.35, "pan_end": 0.35}, -10.0, "Pan back to home tree"),
        SfxCue(segs["bud_in_axil"]["start"] + 0.15, "midi", "ui_pop", {"pitch_offset": 3}, -4.5, "Magnifier open"),
        SfxCue(wt("bud_in_axil", "tiêu", 0.65), "midi", "sparkle_eyes", {"count": 2}, -5.5, "Tiny peppercorn bud sparkle"),

        # 03 sap_feeds_leaves
        SfxCue(segs["sap_feeds_leaves"]["start"] + 0.12, "foley", "water_bloop_burst", {"count": 4}, -8.5, "Water & nutrients rising in roots"),
        SfxCue(wt("sap_feeds_leaves", "ngủ", 0.68), "midi", "ui_pop", {"pitch_offset": -2}, -5.5, "Dormant bud sleeping Zzz"),

        # 04 check_calendar
        SfxCue(segs["check_calendar"]["start"] + 0.06, "foley", "fabric_swoosh", {}, -9.0, "Calendar page flip"),
        SfxCue(wt("check_calendar", "rằm", 0.56), "midi", "ui_pop", {"pitch_offset": 1}, -4.5, "15 Tháng Chạp pop"),

        # 05 stop_watering
        SfxCue(segs["stop_watering"]["start"] + 0.15, "foley", "wood_thud", {}, -8.5, "Set down watering can"),
        SfxCue(wt("stop_watering", "héo", 0.62), "midi", "comic_uh_oh", {}, -3.5, "Leaves wilting gently"),

        # 06 pluck_carefully
        SfxCue(segs["pluck_carefully"]["start"] + 0.10, "foley", "gentle_leaf_rustle", {"duration": 1.6}, -9.5, "Delicate backward leaf plucking"),
        SfxCue(wt("pluck_carefully", "giật", 0.30), "foley", "tiny_water_droplet", {}, -7.5, "Crisp stem pluck #1"),
        SfxCue(wt("pluck_carefully", "từng", 0.44), "foley", "tiny_water_droplet", {}, -7.5, "Crisp stem pluck #2"),
        SfxCue(wt("pluck_carefully", "không", 0.56), "foley", "elastic_snap_twang", {}, -2.0, "Snapped bud warning snap!"),
        SfxCue(wt("pluck_carefully", "gãy", 0.72), "midi", "sad_trombone", {"short": True}, -2.0, "Gãy nụ là mất hoa!"),

        # 07 water_heavily_sap
        SfxCue(segs["water_heavily_sap"]["start"] + 0.15, "foley", "minnaert_water_rush", {"duration": 1.8, "intensity": 0.65, "pan_start": -0.25, "pan_end": 0.15}, -10.0, "Heavy watering shower"),
        SfxCue(wt("water_heavily_sap", "dồn", 0.66), "midi", "bloom_grow", {}, -3.5, "Sap surging straight into buds!"),

        # 08 green_silk_husk
        SfxCue(segs["green_silk_husk"]["start"] + 0.10, "midi", "ui_pop", {"pitch_offset": 2}, -4.8, "Magnifier open silk husk"),
        SfxCue(wt("green_silk_husk", "bung", 0.36), "midi", "ui_pop", {"pitch_offset": 5}, -4.0, "Brown husk pops open"),
        SfxCue(wt("green_silk_husk", "xanh", 0.78), "midi", "sparkle_eyes", {"count": 3}, -4.0, "Vỏ lụa xanh sparkle!"),

        # 09 seven_days_bloom
        SfxCue(segs["seven_days_bloom"]["start"] + 0.08, "midi", "ui_pop", {"pitch_offset": 1}, -5.0, "Counter pop 1"),
        SfxCue(segs["seven_days_bloom"]["start"] + 0.38, "midi", "ui_pop", {"pitch_offset": 3}, -5.0, "Counter pop 2"),
        SfxCue(segs["seven_days_bloom"]["start"] + 0.68, "midi", "ui_pop", {"pitch_offset": 5}, -4.5, "Counter pop 7 ngày!"),
        SfxCue(wt("seven_days_bloom", "nở", 0.75), "midi", "bloom_grow", {}, -3.0, "7-day bloom swell"),

        # 10 hot_early_bloom
        SfxCue(wt("hot_early_bloom", "nắng", 0.36), "midi", "comic_boing_ua", {}, -1.8, "Hot sun spike!"),
        SfxCue(wt("hot_early_bloom", "bung", 0.72), "midi", "sad_trombone", {"short": True}, -2.0, "Bloomed too early before Tet!"),

        # 11 cold_rain_late
        SfxCue(segs["cold_rain_late"]["start"] + 0.10, "foley", "minnaert_water_rush", {"duration": 2.4, "intensity": 0.55, "pan_start": 0.2, "pan_end": -0.2}, -11.0, "Cold rain falling"),
        SfxCue(wt("cold_rain_late", "đứng", 0.45), "midi", "comic_uh_oh", {}, -3.0, "Buds frozen still"),

        # 12 adjust_weather
        SfxCue(segs["adjust_weather"]["start"] + 0.12, "midi", "ui_pop", {"pitch_offset": 2}, -4.8, "Hot -> pluck late card"),
        SfxCue(wt("adjust_weather", "lạnh", 0.62), "midi", "ui_pop", {"pitch_offset": 4}, -4.8, "Cold -> pluck early card"),

        # 13 big_bud_day20
        SfxCue(segs["big_bud_day20"]["start"] + 0.18, "foley", "fabric_swoosh", {}, -9.0, "Calendar flip to 20"),
        SfxCue(wt("big_bud_day20", "mươi", 0.62), "midi", "ui_pop", {"pitch_offset": 3}, -4.5, "Day 20 calendar pop"),

        # 14 multi_petal_early
        SfxCue(segs["multi_petal_early"]["start"] + 0.12, "midi", "ui_pop", {"pitch_offset": 2}, -4.8, "5 vs 12 petal magnifier"),
        SfxCue(wt("multi_petal_early", "tuần", 0.80), "midi", "dreamy_harp", {}, -4.5, "Botanical petal shimmer"),

        # 15 tet_morning_gold
        SfxCue(segs["tet_morning_gold"]["start"] + 0.06, "midi", "kaching_money", {}, -2.5, "Golden Tet morning fanfare!"),
        SfxCue(wt("tet_morning_gold", "vàng", 0.42), "midi", "sparkle_eyes", {"count": 4}, -3.0, "Radiant 100-blossom shimmer"),

        # 16 post_tet_prune
        SfxCue(segs["post_tet_prune"]["start"] + 0.18, "foley", "fabric_swoosh", {}, -7.5, "Pruning shear snip #1"),
        SfxCue(wt("post_tet_prune", "tỉa", 0.42), "foley", "fabric_swoosh", {}, -7.5, "Pruning shear snip #2"),
        SfxCue(wt("post_tet_prune", "bón", 0.60), "foley", "wet_dump", {}, -8.5, "Scattering organic fertilizer"),
        SfxCue(wt("post_tet_prune", "lá", 0.82), "midi", "bloom_grow", {}, -4.5, "Tender new shoots sprouting"),

        # 17 new_leaves_cycle
        SfxCue(segs["new_leaves_cycle"]["start"] + 0.15, "foley", "gentle_leaf_rustle", {"duration": 1.3}, -9.5, "Lush canopy regrowing"),
        SfxCue(wt("new_leaves_cycle", "nụ", 0.68), "midi", "sparkle_eyes", {"count": 2}, -5.0, "New dormant buds next year"),

        # 18 summary_rule
        SfxCue(segs["summary_rule"]["start"] + 0.12, "midi", "dreamy_harp", {}, -4.5, "Cycle arc sweep"),
        SfxCue(wt("summary_rule", "lặt", 0.42), "midi", "ui_pop", {"pitch_offset": 2}, -5.0, "Cycle step 2"),
        SfxCue(wt("summary_rule", "trời", 0.82), "midi", "ui_pop", {"pitch_offset": 4}, -5.0, "Cycle step 3"),

        # 19 loop_calendar
        SfxCue(segs["loop_calendar"]["start"] + 0.12, "foley", "fabric_swoosh", {}, -9.0, "Calendar loop flip"),
        SfxCue(max(0.0, duration - 1.35), "midi", "cheeky_ending", {}, -3.5, "Warm cheerful loop close"),
    ]

    return duration, twists, cues
