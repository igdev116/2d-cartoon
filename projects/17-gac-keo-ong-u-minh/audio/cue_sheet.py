from pathlib import Path
import json
from audio.cue_sheet import SfxCue, find_word_time

BGM_CONFIG = {
    "bpm": 120,
    "key": "G",
    "mood": "bright_country",
    "seed": 17,
    "sections": [4.4, 16.0, 35.1, 60.3],
    "mood_segments": [
        {"start": 47.2, "end": 55.8, "mood": "tense"},
        {"start": 55.8, "end": 69.1, "mood": "warm"},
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

    s00 = seg_by_key("hook_tilted_branch")
    s01 = seg_by_key("hook_meter_long_comb")
    s02 = seg_by_key("clearing_morning_sun")
    s03 = seg_by_key("peel_smooth_branch")
    s04 = seg_by_key("angle_thirty_degrees")
    s05 = seg_by_key("rain_runoff_sun_warm")
    s06 = seg_by_key("bees_build_giant_comb")
    s07 = seg_by_key("honey_top_brood_bottom")
    s08 = seg_by_key("boat_harvest_torch")
    s09 = seg_by_key("gentle_white_smoke")
    s10 = seg_by_key("cut_honey_leave_brood")
    s11 = seg_by_key("twist_flat_branch_greedy")
    s12 = seg_by_key("twist_rain_chase_splash")
    s13 = seg_by_key("twist_ba_laughs_fix")
    s14 = seg_by_key("closing_cycle_summary")
    s15 = seg_by_key("closing_loop")

    t_flat = find_word_time(s11, "ngang", 0.35)
    t_chase = find_word_time(s12, "rượt", 0.35)
    t_splash = find_word_time(s12, "tùm", 0.72)

    twist_events = [
        {"type": "tape_stop", "time": s11["start"] + 0.15, "stop_dur": 0.18, "mute_dur": 0.38, "label": "twist_flat_branch"},
        {"type": "tape_stop", "time": t_splash - 0.15, "stop_dur": 0.16, "mute_dur": 0.36, "label": "twist_splash_canal"},
        {"type": "dropout", "time": s14["start"] + 0.05, "stop_dur": 0.12, "mute_dur": 0.28, "label": "cycle_summary_breath"},
    ]

    cues: list[SfxCue] = [
        # 00-01: Hook
        SfxCue(s00["start"] + 0.12, "midi", "ui_pop", {"pitch_offset": 0}, -5.5, "hook_title_pop"),
        SfxCue(1.88, "midi", "ui_pop", {"pitch_offset": 3}, -5.0, "hook_no_box_pop"),
        SfxCue(s01["start"] + 0.15, "foley", "soft_whoosh", {"duration": 0.48, "pan_start": 0.25, "pan_end": -0.25}, -11.0, "wide_forest_whip"),
        SfxCue(s01["start"] + 0.65, "midi", "sparkle_eyes", {"count": 3}, -5.5, "meter_comb_sparkle"),
        SfxCue(s01["start"] + 1.10, "foley", "mosquito_swarm_3d", {"duration": 1.6, "num_mosquitos": 5}, -12.5, "wild_bee_buzz_intro"),

        # 02-03: Zone A Clearing & Bark Peeling
        SfxCue(s02["start"] + 0.12, "foley", "soft_whoosh", {"duration": 0.55, "pan_start": 0.4, "pan_end": -0.4}, -10.5, "whip_zone_a"),
        SfxCue(s02["start"] + 0.50, "midi", "dreamy_harp", {}, -6.0, "morning_sun_clearing"),
        SfxCue(s02["start"] + 1.20, "foley", "gentle_leaf_rustle", {"duration": 1.8}, -12.0, "melaleuca_breeze"),
        SfxCue(s03["start"] + 0.15, "midi", "ui_pop", {"pitch_offset": 2}, -5.5, "peel_title_pop"),
        SfxCue(s03["start"] + 0.85, "foley", "axe_chop_fall", {}, -9.5, "chop_tram_branch"),
        SfxCue(s03["start"] + 1.80, "foley", "wood_slide", {"duration": 0.65}, -9.5, "peel_bark_smooth_1"),
        SfxCue(s03["start"] + 2.85, "foley", "wood_slide", {"duration": 0.55}, -9.5, "peel_bark_smooth_2"),

        # 04-05: Zone B 30° Mounting, Sun Warmth & Rain Runoff Hero Close-up
        SfxCue(s04["start"] + 0.18, "foley", "soft_whoosh", {"duration": 0.55, "pan_start": -0.4, "pan_end": 0.4}, -10.5, "whip_zone_b"),
        SfxCue(s04["start"] + 1.20, "foley", "wood_thud", {}, -7.5, "mount_keo_on_fork"),
        SfxCue(find_word_time(s04, "ba", 0.45), "midi", "ui_pop", {"pitch_offset": 5}, -4.5, "angle_30_badge_pop"),
        SfxCue(s05["start"] + 0.25, "midi", "bloom_grow", {}, -6.0, "sun_warms_honey"),
        SfxCue(s05["start"] + 3.00, "foley", "minnaert_water_rush", {"duration": 2.7, "intensity": 0.65, "pan_start": 0.15, "pan_end": -0.35}, -10.5, "rain_runoff_slope"),
        SfxCue(s05["start"] + 3.65, "foley", "tiny_water_droplet", {}, -7.5, "rain_drip_tip_1"),
        SfxCue(s05["start"] + 4.35, "foley", "tiny_water_droplet", {}, -7.5, "rain_drip_tip_2"),
        SfxCue(s05["start"] + 5.05, "foley", "tiny_water_droplet", {}, -8.0, "rain_drip_tip_3"),

        # 06-07: Wild Bee Swarm Building & Two-Layer Comb Cutaway
        SfxCue(s06["start"] + 0.20, "foley", "mosquito_swarm_3d", {"duration": 2.4, "num_mosquitos": 6}, -11.5, "bees_build_buzz"),
        SfxCue(s06["start"] + 1.25, "midi", "bloom_grow", {}, -5.5, "comb_growing"),
        SfxCue(s07["start"] + 0.15, "midi", "ui_pop", {"pitch_offset": 4}, -5.0, "cutaway_pop"),
        SfxCue(s07["start"] + 0.90, "midi", "sparkle_eyes", {"count": 4}, -5.0, "golden_honey_cells"),

        # 08-10: Zone C Sampan Approach, Gentle White Smoke & Sustainable Honey Cut
        SfxCue(s08["start"] + 0.15, "foley", "soft_whoosh", {"duration": 0.55, "pan_start": -0.35, "pan_end": 0.35}, -10.5, "whip_zone_c_canal"),
        SfxCue(s08["start"] + 0.55, "foley", "minnaert_water_rush", {"duration": 2.6, "intensity": 0.45, "pan_start": 0.35, "pan_end": -0.2}, -11.5, "sampan_paddle_water"),
        SfxCue(s08["start"] + 1.45, "foley", "wood_crank", {"duration": 0.75}, -11.5, "wooden_oar_creak"),
        SfxCue(s09["start"] + 0.25, "foley", "soft_whoosh", {"duration": 0.85, "pan_start": 0.1, "pan_end": -0.25}, -10.0, "gentle_white_smoke_puff"),
        SfxCue(s09["start"] + 1.10, "foley", "gentle_leaf_rustle", {"duration": 1.6}, -12.0, "bees_drifting_calm"),
        SfxCue(s10["start"] + 0.15, "midi", "ui_pop", {"pitch_offset": 3}, -5.5, "cut_closeup_pop"),
        SfxCue(44.28, "foley", "fabric_swoosh", {}, -6.5, "honey_knife_slice"),
        SfxCue(44.65, "midi", "kaching_money", {}, -2.0, "golden_honey_harvest_hero"),
        SfxCue(s10["start"] + 2.40, "midi", "sparkle_eyes", {"count": 3}, -5.5, "brood_comb_safe"),

        # 11-13: Twist — Flat Branch, Bee Chase & TÙM! Canal Splash
        SfxCue(t_flat, "midi", "comic_uh_oh", {}, -1.0, "flat_branch_uh_oh"),
        SfxCue(s11["start"] + 1.50, "foley", "wood_thud", {}, -8.5, "flat_branch_clunk"),
        SfxCue(s12["start"] + 0.10, "foley", "minnaert_water_rush", {"duration": 2.2, "intensity": 0.75, "pan_start": 0.0, "pan_end": 0.0}, -10.5, "twist_rain_soak"),
        SfxCue(t_chase, "foley", "mosquito_swarm_3d", {"duration": 2.1, "num_mosquitos": 8}, -8.5, "angry_bee_chase_swarm"),
        SfxCue(53.35, "foley", "curtain_whoosh_thump", {}, -4.5, "ong_sprint_leap"),
        SfxCue(53.78, "foley", "wet_dump", {}, 0.5, "canal_splash_tum_hero"),
        SfxCue(53.95, "foley", "water_bloop_burst", {"count": 6}, -4.0, "canal_bubbles"),
        SfxCue(54.45, "midi", "sad_trombone", {"short": True}, -2.0, "twist_wet_ong"),
        SfxCue(s13["start"] + 0.35, "midi", "comic_boing_ua", {}, -4.5, "ba_laughing_lilypad"),
        SfxCue(s13["start"] + 2.10, "foley", "wood_thud", {}, -9.5, "restore_30_deg"),

        # 14-15: Act 5 Cycle Diagram & Warm Living Sampan Finale
        SfxCue(s14["start"] + 0.25, "midi", "ui_pop", {"pitch_offset": 0}, -5.5, "cycle_node_1"),
        SfxCue(s14["start"] + 1.35, "midi", "ui_pop", {"pitch_offset": 3}, -5.5, "cycle_node_2"),
        SfxCue(s14["start"] + 2.45, "midi", "ui_pop", {"pitch_offset": 6}, -5.0, "cycle_node_3"),
        SfxCue(s14["start"] + 3.10, "midi", "dreamy_harp", {}, -5.5, "cycle_harmony_glow"),
        SfxCue(s15["start"] + 0.20, "foley", "minnaert_water_rush", {"duration": 2.4, "intensity": 0.38, "pan_start": -0.2, "pan_end": 0.25}, -12.0, "finale_canal_glide"),
        SfxCue(duration - 1.45, "midi", "cheeky_ending", {}, -2.5, "finale_sting"),
    ]

    return duration, twist_events, cues
