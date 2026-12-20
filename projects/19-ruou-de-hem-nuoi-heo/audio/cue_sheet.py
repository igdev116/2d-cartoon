from pathlib import Path
import json
from audio.cue_sheet import SfxCue, find_word_time

BGM_CONFIG = {
    "bpm": 122,
    "key": "C",
    "mood": "playful_folk",
    "seed": 19,
    "sections": [3.3, 19.0, 35.4, 59.9],
    "mood_segments": [
        {"start": 13.0, "end": 18.8, "mood": "tense"},
        {"start": 28.1, "end": 35.4, "mood": "tense"},
        {"start": 54.7, "end": 57.5, "mood": "tense"},
        {"start": 57.5, "end": 64.8, "mood": "warm"},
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

    s00 = seg_by_key("hook_pig_drunk_first")
    s01 = seg_by_key("cook_rice_yeast_jar")
    s02 = seg_by_key("fragrant_whole_village")
    s03 = seg_by_key("distill_cold_coil_drops")
    s04 = seg_by_key("flashback_hide_grass_pot")
    s05 = seg_by_key("origin_ruou_de_name")
    s06 = seg_by_key("license_approved_no_run")
    s07 = seg_by_key("tiny_profit_rice_wood")
    s08 = seg_by_key("pour_hem_for_pigs")
    s09 = seg_by_key("hem_still_has_alcohol")
    s10 = seg_by_key("drunk_pigs_midnight_rooster")
    s11 = seg_by_key("boil_off_vapor_mix_bran")
    s12 = seg_by_key("pigs_grow_fast")
    s13 = seg_by_key("sell_pigs_count_cash")
    s14 = seg_by_key("ong_stares_bottle_silent")
    s15 = seg_by_key("manure_biogas_pit")
    s16 = seg_by_key("blue_flame_free_firewood")
    s17 = seg_by_key("swine_fever_lime_biosecurity")
    s18 = seg_by_key("closing_cycle_seamless_loop")

    t_hide = find_word_time(s04, "chạy", 0.45)
    t_drunk = find_word_time(s10, "lăn", 0.08)
    t_fever = find_word_time(s17, "dịch", 0.12)

    twist_events = [
        {"type": "tape_stop", "time": s04["start"] + 0.08, "stop_dur": 0.16, "mute_dur": 0.34, "label": "flashback_hide_reeds"},
        {"type": "tape_stop", "time": t_drunk - 0.10, "stop_dur": 0.16, "mute_dur": 0.36, "label": "twist_drunk_pigs"},
        {"type": "tape_stop", "time": t_fever, "stop_dur": 0.16, "mute_dur": 0.36, "label": "twist_swine_fever"},
        {"type": "dropout", "time": s18["start"] + 0.02, "stop_dur": 0.10, "mute_dur": 0.25, "label": "cycle_summary_breath"},
    ]

    cues: list[SfxCue] = [
        # 00-02: Hook Whip-Pan, Kitchen Rice/Yeast Jar Bubbling & Neighbor Sniff
        SfxCue(1.05, "foley", "soft_whoosh", {"duration": 0.45, "pan_start": -0.35, "pan_end": 0.35}, -9.5, "hook_whip_to_pigs"),
        SfxCue(find_word_time(s00, "say", 0.36), "midi", "comic_boing_ua", {}, -3.0, "hook_drunk_pig_boing"),
        SfxCue(find_word_time(s01, "rắc", 0.35), "foley", "gentle_leaf_rustle", {"duration": 0.9}, -10.5, "sprinkle_yeast"),
        SfxCue(find_word_time(s01, "ủ", 0.65), "foley", "water_bloop_burst", {"count": 4}, -9.5, "jar_ferment_bubbles"),
        SfxCue(find_word_time(s02, "thơm", 0.25), "midi", "dreamy_harp", {}, -5.5, "neighbors_sniff_aroma"),
        SfxCue(s02["start"] + 1.35, "midi", "sparkle_eyes", {"count": 3}, -5.5, "aroma_sparkle"),

        # 03: Hero Cold Condenser Coil Drops
        SfxCue(s03["start"] + 0.12, "foley", "soft_whoosh", {"duration": 0.45, "pan_start": -0.3, "pan_end": 0.3}, -10.5, "whip_condenser"),
        SfxCue(find_word_time(s03, "nhỏ", 0.55), "foley", "tiny_water_droplet", {}, -6.0, "alcohol_drop_1"),
        SfxCue(find_word_time(s03, "giọt", 0.72), "foley", "tiny_water_droplet", {}, -5.5, "alcohol_drop_2"),
        SfxCue(s03["end"] - 0.30, "foley", "tiny_water_droplet", {}, -6.0, "alcohol_drop_3"),

        # 04-07: Sepia Soldiers Chase, Question Marks, License DUYỆT! & Cost Deduction Table
        SfxCue(t_hide, "foley", "curtain_whoosh_thump", {}, -5.5, "soldiers_chase_ancestor"),
        SfxCue(15.55, "foley", "gentle_leaf_rustle", {"duration": 1.0}, -9.0, "reeds_hide_rustle"),
        SfxCue(16.05, "midi", "comic_boing_ua", {}, -5.0, "soldiers_confused_qq"),
        SfxCue(find_word_time(s05, "tên", 0.15), "midi", "ui_pop", {"pitch_offset": 3}, -5.0, "ruou_de_name_pop"),
        SfxCue(find_word_time(s06, "phép", 0.15), "foley", "wood_thud", {}, -3.0, "license_stamp_duyet_thud"),
        SfxCue(find_word_time(s06, "khỏi", 0.55), "midi", "kaching_money", {}, -3.5, "license_approved_ding"),
        SfxCue(22.05, "midi", "kaching_money", {}, -5.5, "deduct_rice_cost"),
        SfxCue(22.58, "midi", "kaching_money", {}, -5.5, "deduct_wood_cost"),
        SfxCue(23.38, "midi", "ui_pop", {"pitch_offset": -3}, -4.5, "single_tiny_coin_magnify"),
        SfxCue(23.75, "midi", "sad_trombone", {"short": True}, -3.5, "tiny_profit_sad"),

        # 08-10: Pour Hèm (Mini-Burst #1) -> Drunk Pigs, Pecking Rooster & Midnight Rooftop Crow!
        SfxCue(find_word_time(s08, "đổ", 0.72), "foley", "wet_dump", {}, -4.0, "pour_hem_trough"),
        SfxCue(27.45, "foley", "water_bloop_burst", {"count": 4}, -7.5, "pigs_slurping_hem"),
        SfxCue(find_word_time(s09, "men", 0.85), "midi", "comic_uh_oh", {}, -2.0, "hem_alcohol_uh_oh"),
        SfxCue(t_drunk, "foley", "wood_thud", {}, -6.0, "pigs_flop_upside_down"),
        SfxCue(33.45, "midi", "ui_pop", {"pitch_offset": 5}, -5.5, "rooster_hops_roof"),
        SfxCue(find_word_time(s10, "gáy", 0.68), "midi", "comic_boing_ua", {}, 0.0, "rooster_midnight_crow_hero"),

        # 11-14: Suitcase Vapors (Mini-Burst #2), Bran/Greens, Bike-Pump Inflation, Cash Mountain & Sad Bottle!
        SfxCue(find_word_time(s11, "bay", 0.45), "foley", "soft_whoosh", {"duration": 0.90, "pan_start": -0.1, "pan_end": 0.25}, -8.0, "vapor_suitcases_fly"),
        SfxCue(39.05, "foley", "gentle_leaf_rustle", {"duration": 0.85}, -9.0, "mix_bran_greens"),
        SfxCue(40.15, "foley", "soft_whoosh", {"duration": 0.35, "pan_start": -0.2, "pan_end": 0.2}, -6.5, "bike_pump_1"),
        SfxCue(40.65, "foley", "soft_whoosh", {"duration": 0.35, "pan_start": -0.2, "pan_end": 0.2}, -6.0, "bike_pump_2"),
        SfxCue(40.85, "midi", "bloom_grow", {}, -3.0, "pigs_inflate_balloon"),
        SfxCue(42.20, "midi", "kaching_money", {}, -1.5, "sell_pigs_cash_1"),
        SfxCue(42.95, "midi", "kaching_money", {}, -2.0, "sell_pigs_cash_2"),
        SfxCue(43.65, "midi", "kaching_money", {}, -2.5, "sell_pigs_cash_3"),
        SfxCue(45.20, "midi", "ui_pop", {"pitch_offset": -4}, -6.0, "silent_dot_1"),
        SfxCue(45.75, "midi", "ui_pop", {"pitch_offset": -4}, -6.0, "silent_dot_2"),
        SfxCue(46.25, "midi", "sad_trombone", {"short": True}, -2.8, "ong_sad_bottle_silence"),

        # 15-17: Underground Biogas Microbes -> Real Blue Flame & Toss Firewood -> Empty Ghost Pen & Rooster Barrier!
        SfxCue(s15["start"] + 0.15, "foley", "water_bloop_burst", {"count": 6}, -7.5, "biogas_microbes_bubbles"),
        SfxCue(find_word_time(s15, "khí", 0.65), "midi", "bloom_grow", {}, -5.5, "biogas_gas_rise"),
        SfxCue(find_word_time(s16, "lửa", 0.35), "foley", "flashlight_click", {}, -4.0, "blue_flame_ignite"),
        SfxCue(find_word_time(s16, "khỏi", 0.68), "foley", "soft_whoosh", {"duration": 0.45, "pan_start": 0.0, "pan_end": 0.45}, -7.5, "toss_firewood_away"),
        SfxCue(t_fever, "midi", "comic_uh_oh", {}, -1.0, "swine_fever_alarm"),
        SfxCue(56.15, "foley", "elastic_snap_twang", {}, -5.5, "pigs_vanish_ghost"),
        SfxCue(find_word_time(s17, "rắc", 0.58), "foley", "fabric_swoosh", {}, -6.0, "masked_ba_lime_sweep"),
        SfxCue(58.55, "foley", "wood_thud", {}, -2.5, "barrier_arm_slam_stop"),
        SfxCue(58.85, "midi", "comic_boing_ua", {}, -4.0, "rooster_guard_stranger_halt"),

        # 18: Act-5 Cycle Diagram & Seamless Loop Sting
        SfxCue(s18["start"] + 0.15, "midi", "ui_pop", {"pitch_offset": 0}, -5.5, "cycle_node_1"),
        SfxCue(s18["start"] + 0.95, "midi", "ui_pop", {"pitch_offset": 3}, -5.5, "cycle_node_2"),
        SfxCue(s18["start"] + 1.75, "midi", "ui_pop", {"pitch_offset": 6}, -5.0, "cycle_node_3"),
        SfxCue(s18["start"] + 2.35, "midi", "dreamy_harp", {}, -5.5, "cycle_glow"),
        SfxCue(duration - 1.10, "midi", "cheeky_ending", {}, -3.0, "seamless_loop_sting"),
    ]

    return duration, twist_events, cues
