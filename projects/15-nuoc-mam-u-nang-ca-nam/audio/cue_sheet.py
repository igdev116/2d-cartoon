"""
Episode 15 (V2): Nước Mắm Ủ Nắng Cả Năm (Phú Quốc / Phan Thiết Traditional Fish Sauce)
100% Python Studio Audio Cue Sheet with synchronized tap-pull, sprint-whoosh, ladle-pour,
bottle-fill, and 3 ascending `ui_pop` cues for the Act-5 `drawCycleDiagram`!
"""
from __future__ import annotations

import json
from pathlib import Path

from audio.cue_sheet import SfxCue, find_word_time

BGM_CONFIG = {
    "bpm": 120,
    "key": "D",
    "mood": "groovy_cheeky",
    "seed": 15,
    "sections": [3.2, 17.6, 35.5, 48.0],
    "mood_segments": [
        {"start": 28.6, "end": 35.4, "mood": "tense_minor"},
        {"start": 47.8, "end": 60.5, "mood": "bright"},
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

    # 2 crisp Tape-Stop / Dropout moments!
    t_foam = wt("twist_stinky_foam", "nổi", 0.35)
    t_nhi = wt("first_drop_mam_nhi", "nhĩ", 0.65)

    twist_events = [
        {
            "type": "tape_stop",
            "time": max(0.2, t_foam - 0.08),
            "stop_dur": 0.16,
            "mute_dur": 0.36,
            "label": "stinky_foam_eruption",
        },
        {
            "type": "dropout",
            "time": max(0.2, t_nhi - 0.12),
            "stop_dur": 0.12,
            "mute_dur": 0.32,
            "label": "first_drop_mam_nhi_reveal",
        },
    ]

    cues: list[SfxCue] = [
        # 00: Hook — Spoiled fish buzzing & stinking under blazing sun
        SfxCue(0.35, "foley", "mosquito_swarm_3d", {"duration": 1.6, "num_mosquitos": 3}, gain_db=-12.5, label="spoiled_fish_flies"),
        SfxCue(wt("hook_spoiled_fish", "mùi", 0.72), "midi", "comic_uh_oh", {}, gain_db=-2.8, label="spoiled_stink_uh_oh"),

        # 01: Wide reveal of giant banded hardwood barrel
        SfxCue(wt("hook_barrel_sun", "trộn", 0.35), "midi", "dreamy_harp", {}, gain_db=-4.5, label="barrel_reveal_harp"),
        SfxCue(wt("hook_barrel_sun", "năm", 0.85), "foley", "wood_thud", {}, gain_db=-6.5, label="barrel_wood_settle"),

        # 02: Pulling wooden tap -> sparkling amber stream flowing into jar!
        SfxCue(7.25, "foley", "wood_slide", {"duration": 0.36}, gain_db=-6.2, label="pull_wooden_tap"),
        SfxCue(7.80, "foley", "water_bloop_burst", {"count": 5}, gain_db=-9.0, label="amber_jar_bloop"),
        SfxCue(8.00, "foley", "minnaert_water_rush", {"duration": 1.85, "intensity": 0.55, "pan_start": -0.15, "pan_end": 0.2}, gain_db=-10.5, label="amber_sauce_stream"),
        SfxCue(wt("hook_amber_reveal", "gián", 0.88), "midi", "sparkle_eyes", {"count": 4}, gain_db=-4.2, label="amber_glow_sparkle"),

        # 03: Golden 3:1 ratio (3 fish : 1 sea salt)
        SfxCue(wt("golden_ratio_3_1", "ba", 0.45), "midi", "ui_pop", {"pitch_offset": 2}, gain_db=-4.8, label="ratio_3_pop"),
        SfxCue(wt("golden_ratio_3_1", "một", 0.72), "midi", "ui_pop", {"pitch_offset": 5}, gain_db=-4.8, label="ratio_1_pop"),
        SfxCue(segs["golden_ratio_3_1"]["start"] + 1.2, "foley", "water_bloop_burst", {"count": 5}, gain_db=-9.5, label="anchovy_pour_plop"),

        # 04: Salt aging warehouse (1 year draining bitter brine drops)
        SfxCue(segs["aged_sea_salt"]["start"] + 0.3, "foley", "soft_whoosh", {"duration": 0.45, "pan_start": 0.3, "pan_end": -0.3}, gain_db=-10.0, label="pan_to_salt_shed"),
        SfxCue(wt("aged_sea_salt", "rút", 0.58), "foley", "tiny_water_droplet", {}, gain_db=-6.2, label="bitter_brine_drop_1"),
        SfxCue(wt("aged_sea_salt", "đắng", 0.85), "foley", "tiny_water_droplet", {}, gain_db=-6.2, label="bitter_brine_drop_2"),

        # 05: Salt blocks spoilage bacteria inside magnifier
        SfxCue(segs["salt_blocks_bacteria"]["start"] + 0.15, "midi", "ui_pop", {"pitch_offset": 0}, gain_db=-5.0, label="magnifier_open_pop"),
        SfxCue(wt("salt_blocks_bacteria", "khóa", 0.35), "foley", "wood_thud", {}, gain_db=-5.5, label="salt_cage_lock"),

        # 06: Natural fish-belly enzymes turn protein into savory amber drops
        SfxCue(wt("fish_enzyme_magic", "men", 0.15), "midi", "sparkle_eyes", {"count": 4}, gain_db=-4.8, label="enzyme_sparkle"),
        SfxCue(wt("fish_enzyme_magic", "ngọt", 0.85), "midi", "bloom_grow", {}, gain_db=-3.2, label="umami_bloom"),

        # 07: Bamboo mat & real heavy pressing rocks placed onto barrel!
        SfxCue(25.25, "foley", "wood_thud", {}, gain_db=-4.5, label="heavy_rock_press_1"),
        SfxCue(26.18, "foley", "wood_thud", {}, gain_db=-4.2, label="heavy_rock_press_2"),
        SfxCue(27.10, "foley", "wood_thud", {}, gain_db=-4.2, label="heavy_rock_press_3"),

        # 08: Flashback — Ông stingy with salt sprinkling 3 grains!
        SfxCue(segs["twist_too_little_salt"]["start"] + 0.08, "foley", "fabric_swoosh", {}, gain_db=-9.5, label="flashback_whoosh"),
        SfxCue(wt("twist_too_little_salt", "rắc", 0.48), "midi", "comic_boing_ua", {}, gain_db=-3.2, label="tiny_salt_pinch_boing"),

        # 09: 3 days later — stinky sour foam erupts + Ông sprints off-frame leaving dust clouds!
        SfxCue(t_foam, "foley", "wet_dump", {}, gain_db=-1.5, label="foam_eruption_blorp"),
        SfxCue(33.75, "midi", "comic_boing_ua", {}, gain_db=-2.2, label="ong_sprint_boing"),
        SfxCue(33.85, "foley", "soft_whoosh", {"duration": 0.55, "pan_start": -0.2, "pan_end": 0.7}, gain_db=-7.5, label="ong_sprint_whoosh"),

        # 10: 12 months warm sunlit fermentation
        SfxCue(segs["twelve_months_ferment"]["start"] + 0.3, "midi", "dreamy_harp", {}, gain_db=-4.8, label="twelve_months_harp"),
        SfxCue(wt("twelve_months_ferment", "đà", 0.85), "midi", "sparkle_eyes", {"count": 3}, gain_db=-4.8, label="ferment_complete_sparkle"),

        # 11: Hero Close-up — Cái Lù natural rice-husk filter
        SfxCue(wt("natural_husk_filter", "trấu", 0.42), "foley", "gentle_leaf_rustle", {"duration": 0.75}, gain_db=-9.5, label="rice_husk_rustle"),
        SfxCue(wt("natural_husk_filter", "lù", 0.85), "midi", "ui_pop", {"pitch_offset": 4}, gain_db=-4.5, label="cai_lu_pop"),

        # 12: Recirculating real wooden ladle pour onto barrel top!
        SfxCue(43.80, "foley", "wood_slide", {"duration": 0.32}, gain_db=-7.5, label="recirculate_tap_pull"),
        SfxCue(44.35, "foley", "water_bloop_burst", {"count": 4}, gain_db=-9.2, label="ladle_scoop_bloop"),
        SfxCue(44.70, "foley", "minnaert_water_rush", {"duration": 2.1, "intensity": 0.58, "pan_start": -0.3, "pan_end": 0.15}, gain_db=-10.5, label="ladle_pour_barrel_top"),

        # 13: First Pure Drop — Glass NHĨ bottle filling 10% -> 90%!
        SfxCue(48.35, "foley", "tiny_water_droplet", {}, gain_db=-6.8, label="nhi_first_drop"),
        SfxCue(48.65, "foley", "water_bloop_burst", {"count": 5}, gain_db=-9.2, label="nhi_bottle_fill_bloop"),
        SfxCue(48.95, "foley", "minnaert_water_rush", {"duration": 1.65, "intensity": 0.48, "pan_start": 0.0, "pan_end": 0.2}, gain_db=-10.5, label="nhi_bottle_pour"),
        SfxCue(t_nhi, "midi", "kaching_money", {}, gain_db=-2.4, label="mam_nhi_kaching"),
        SfxCue(wt("first_drop_mam_nhi", "nhất", 0.88), "midi", "sparkle_eyes", {"count": 5}, gain_db=-3.8, label="mam_nhi_sparkle"),

        # 14: Act-5 `drawCycleDiagram` — 3 ascending `ui_pop` (0 -> +2 -> +4) synced to the 3 cycle nodes!
        SfxCue(52.05, "midi", "ui_pop", {"pitch_offset": 0}, gain_db=-5.0, label="cycle_node_1_salt"),
        SfxCue(53.05, "midi", "ui_pop", {"pitch_offset": 2}, gain_db=-5.0, label="cycle_node_2_sun"),
        SfxCue(54.10, "midi", "ui_pop", {"pitch_offset": 4}, gain_db=-5.0, label="cycle_node_3_amber"),

        # 15: Warm family dinner chopstick sparkle (NO trailing bass cadence -> seamless loop back to 0.00s!)
        SfxCue(segs["closing_loop"]["start"] + 0.85, "midi", "sparkle_eyes", {"count": 3}, gain_db=-4.2, label="dinner_clink_sparkle"),
    ]

    return duration, twist_events, cues
