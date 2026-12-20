from pathlib import Path
import json
from audio.cue_sheet import SfxCue, find_word_time

BGM_CONFIG = {
    "bpm": 120,
    "key": "A",
    "mood": "bright_country",
    "seed": 20,
    "sections": [4.9, 15.6, 32.3, 53.5],
    "mood_segments": [
        {"start": 40.8, "end": 49.0, "mood": "tense"},
        {"start": 49.0, "end": 58.4, "mood": "warm"},
    ],
}


def build_cue_sheet(timestamps_path: Path) -> tuple[float, list[dict], list[SfxCue]]:
    data = json.loads(timestamps_path.read_text(encoding="utf-8"))
    duration = float(data["duration"])
    segs = data["segments"]

    def seg_by_key(key: str) -> dict:
        for s in segs:
            if s["sceneKey"] == key:
                return s
        return segs[0]

    s00 = seg_by_key("hook_black_sand_white_salt")
    s01 = seg_by_key("water_black_sand_morning")
    s02 = seg_by_key("black_sand_absorbs_heat")
    s03 = seg_by_key("salt_coats_sand_grains")
    s04 = seg_by_key("shovel_into_filter_box")
    s05 = seg_by_key("pour_seawater_brine_drips")
    s06 = seg_by_key("mud_trapped_above_mat")
    s07 = seg_by_key("drop_fresh_egg_test")
    s08 = seg_by_key("egg_floats_ready_brine")
    s09 = seg_by_key("evaporate_white_salt_mountain")
    s10 = seg_by_key("reuse_washed_sand_loop")
    s11 = seg_by_key("twist_storm_clouds_tea")
    s12 = seg_by_key("twist_downpour_melts_salt")
    s13 = seg_by_key("twist_neighbors_tarp_laugh")
    s14 = seg_by_key("closing_cycle_seamless_loop")

    t_storm = find_word_time(s11, "mây", 0.15)
    t_melt = find_word_time(s12, "tan", 0.40)

    twist_events = [
        {"type": "tape_stop", "time": t_storm, "stop_dur": 0.16, "mute_dur": 0.34, "label": "twist_storm_clouds"},
        {"type": "tape_stop", "time": t_melt - 0.10, "stop_dur": 0.16, "mute_dur": 0.36, "label": "twist_salt_melts"},
        {"type": "dropout", "time": s14["start"] + 0.04, "stop_dur": 0.10, "mute_dur": 0.26, "label": "cycle_summary_breath"},
    ]

    cues: list[SfxCue] = [
        # 00-01: Hook Whip-Pan & Morning Seawater Pour
        SfxCue(1.85, "foley", "soft_whoosh", {"duration": 0.50, "pan_start": 0.35, "pan_end": -0.35}, -9.5, "hook_whip_black_sand"),
        SfxCue(find_word_time(s00, "rải", 0.65), "midi", "ui_pop", {"pitch_offset": 0}, -5.0, "hook_sand_pop"),
        SfxCue(find_word_time(s01, "tưới", 0.05), "foley", "minnaert_water_rush", {"duration": 2.2, "intensity": 0.52, "pan_start": -0.2, "pan_end": 0.2}, -10.0, "water_black_sand"),

        # 02-03: Macro Black Sand Solar Oven & Crystal Coating
        SfxCue(s02["start"] + 0.15, "foley", "soft_whoosh", {"duration": 0.65, "pan_start": 0.0, "pan_end": 0.0}, -9.5, "heat_evaporate_up"),
        SfxCue(find_word_time(s02, "bốc", 0.55), "midi", "bloom_grow", {}, -5.5, "fast_evap_x2"),
        SfxCue(find_word_time(s03, "hạt", 0.12), "midi", "sparkle_eyes", {"count": 4}, -4.8, "salt_crystals_coat_sand"),
        SfxCue(s03["start"] + 1.85, "midi", "ui_pop", {"pitch_offset": 4}, -5.5, "clock_done_crystals"),

        # 04-06: Shovel into Filter Box & Macro Sedge-Mat Cutaway
        SfxCue(s04["start"] + 0.12, "foley", "soft_whoosh", {"duration": 0.50, "pan_start": -0.35, "pan_end": 0.35}, -10.5, "whip_filter_box"),
        SfxCue(find_word_time(s04, "đổ", 0.30), "foley", "wood_thud", {}, -7.0, "dump_salty_sand"),
        SfxCue(s05["start"] + 0.15, "foley", "minnaert_water_rush", {"duration": 1.9, "intensity": 0.45, "pan_start": 0.0, "pan_end": 0.0}, -10.5, "flush_seawater_filter"),
        SfxCue(find_word_time(s05, "chảy", 0.45), "foley", "tiny_water_droplet", {}, -6.0, "clear_brine_drop_1"),
        SfxCue(find_word_time(s05, "nước", 0.72), "foley", "tiny_water_droplet", {}, -5.5, "clear_brine_drop_2"),
        SfxCue(find_word_time(s06, "giữ", 0.25), "midi", "ui_pop", {"pitch_offset": 2}, -5.0, "mud_blocked_clean"),

        # 07-08: Macro Egg-Float Physics Gag (Mini-Burst #1!)
        SfxCue(28.35, "foley", "wet_dump", {}, -4.5, "egg_splash_brine"),
        SfxCue(28.88, "midi", "comic_boing_ua", {}, -1.5, "egg_boings_up_float_hero"),
        SfxCue(find_word_time(s08, "đạt", 0.35), "midi", "kaching_money", {}, -2.5, "egg_pass_standard"),
        SfxCue(find_word_time(s08, "máy", 0.72), "foley", "soft_whoosh", {"duration": 0.40, "pan_start": 0.0, "pan_end": 0.45}, -8.0, "toss_electronic_meter"),

        # 09-10: Sparkling White Salt Pyramid & Zero-Waste Sand Reuse
        SfxCue(s09["start"] + 0.15, "foley", "water_bloop_burst", {"count": 5}, -9.0, "pour_brine_pan"),
        SfxCue(find_word_time(s09, "kết", 0.65), "midi", "bloom_grow", {}, -4.5, "white_salt_pyramid_grow"),
        SfxCue(find_word_time(s09, "núi", 0.78), "midi", "sparkle_eyes", {"count": 4}, -4.5, "salt_pyramid_sparkle"),
        SfxCue(s10["start"] + 0.20, "foley", "soft_whoosh", {"duration": 0.52, "pan_start": 0.35, "pan_end": -0.35}, -10.5, "whip_reuse_sand"),
        SfxCue(find_word_time(s10, "rải", 0.45), "foley", "gentle_leaf_rustle", {"duration": 1.3}, -10.0, "rake_sand_reuse"),

        # 11-13: Twist — Storm Clouds, Downpour Melts Pyramid (Mini-Burst #2!) & Neighbors Tarp
        SfxCue(t_storm, "midi", "comic_uh_oh", {}, -1.5, "storm_clouds_uh_oh"),
        SfxCue(s12["start"] + 0.05, "foley", "minnaert_water_rush", {"duration": 3.5, "intensity": 0.85, "pan_start": 0.0, "pan_end": 0.0}, -8.5, "heavy_rainstorm_rush"),
        SfxCue(t_melt, "foley", "water_bloop_burst", {"count": 7}, -5.0, "salt_pyramid_dissolves"),
        SfxCue(47.65, "midi", "sad_trombone", {"short": True}, -2.0, "melted_salt_sad_trombone"),
        SfxCue(find_word_time(s13, "kéo", 0.25), "foley", "fabric_swoosh", {}, -5.5, "neighbors_pull_blue_tarp"),
        SfxCue(find_word_time(s13, "cười", 0.45), "midi", "comic_boing_ua", {}, -4.5, "neighbors_laugh_teacup"),

        # 14: Act-5 Cycle Diagram & Seamless Loop Sting
        SfxCue(s14["start"] + 0.15, "midi", "ui_pop", {"pitch_offset": 0}, -5.5, "cycle_node_1"),
        SfxCue(s14["start"] + 0.90, "midi", "ui_pop", {"pitch_offset": 3}, -5.5, "cycle_node_2"),
        SfxCue(s14["start"] + 1.65, "midi", "ui_pop", {"pitch_offset": 6}, -5.0, "cycle_node_3"),
        SfxCue(s14["start"] + 2.25, "midi", "dreamy_harp", {}, -5.5, "cycle_harmony_glow"),
        SfxCue(duration - 1.10, "midi", "cheeky_ending", {}, -2.8, "seamless_loop_sting"),
    ]

    return duration, twist_events, cues
