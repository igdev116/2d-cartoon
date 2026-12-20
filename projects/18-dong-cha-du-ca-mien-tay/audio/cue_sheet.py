from pathlib import Path
import json
from audio.cue_sheet import SfxCue, find_word_time

BGM_CONFIG = {
    "bpm": 118,
    "key": "D",
    "mood": "groovy_cheeky",
    "seed": 18,
    "sections": [4.7, 18.0, 34.5, 63.8],
    "mood_segments": [
        {"start": 26.7, "end": 34.4, "mood": "warm"},
        {"start": 46.8, "end": 59.0, "mood": "tense"},
        {"start": 59.0, "end": 68.6, "mood": "warm"},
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

    s00 = seg_by_key("hook_throw_branches_river")
    s01 = seg_by_key("hook_dong_cha_intro")
    s02 = seg_by_key("stake_poles_drop_twigs")
    s03 = seg_by_key("floating_water_hyacinth")
    s04 = seg_by_key("calm_current_algae_shrimp")
    s05 = seg_by_key("big_fish_prawns_move_in")
    s06 = seg_by_key("night_lantern_bran_feed")
    s07 = seg_by_key("five_star_fish_hotel")
    s08 = seg_by_key("harvest_surround_net")
    s09 = seg_by_key("pin_lead_line_mud")
    s10 = seg_by_key("lift_twigs_silvery_catch")
    s11 = seg_by_key("twist_forgot_lead_gap")
    s12 = seg_by_key("twist_fish_escape_bottom")
    s13 = seg_by_key("twist_empty_net_crab_pinch")
    s14 = seg_by_key("twist_ba_laughs_release_fry")
    s15 = seg_by_key("closing_cycle_loop")

    t_forgot = find_word_time(s11, "quên", 0.25)
    t_escape = find_word_time(s12, "lủi", 0.35)
    t_crab = find_word_time(s13, "cua", 0.65)

    twist_events = [
        {"type": "tape_stop", "time": t_forgot, "stop_dur": 0.18, "mute_dur": 0.36, "label": "twist_forgot_lead"},
        {"type": "tape_stop", "time": t_crab - 0.08, "stop_dur": 0.16, "mute_dur": 0.36, "label": "twist_crab_pinch"},
        {"type": "dropout", "time": s15["start"] + 0.04, "stop_dur": 0.12, "mute_dur": 0.28, "label": "closing_cycle_breath"},
    ]

    cues: list[SfxCue] = [
        # 00-01: Hook — Dropping branches into river
        SfxCue(find_word_time(s00, "quăng", 0.65), "foley", "wet_dump", {}, -5.5, "hook_branch_splash"),
        SfxCue(find_word_time(s00, "chỉ", 0.62), "midi", "ui_pop", {"pitch_offset": 0}, -5.0, "hook_pop"),
        SfxCue(s01["start"] + 0.15, "foley", "soft_whoosh", {"duration": 0.55, "pan_start": 0.3, "pan_end": -0.3}, -10.5, "wide_mekong_whip"),
        SfxCue(find_word_time(s01, "đóng", 0.25), "midi", "sparkle_eyes", {"count": 3}, -5.5, "dong_cha_sparkle"),
        SfxCue(s01["start"] + 2.40, "foley", "water_bloop_burst", {"count": 4}, -10.5, "fish_swim_in_intro"),

        # 02-03: Staking bamboo poles & floating water hyacinth
        SfxCue(s02["start"] + 0.10, "foley", "wood_thud", {}, -7.5, "stake_pole_1"),
        SfxCue(s02["start"] + 0.70, "foley", "wood_thud", {}, -8.0, "stake_pole_2"),
        SfxCue(find_word_time(s02, "thả", 0.45), "foley", "water_bloop_burst", {"count": 5}, -8.5, "drop_branches_water"),
        SfxCue(s03["start"] + 0.20, "foley", "gentle_leaf_rustle", {"duration": 1.6}, -11.0, "hyacinth_raft_float"),
        SfxCue(find_word_time(s03, "mát", 0.60), "midi", "bloom_grow", {}, -6.0, "cool_shade_grow"),

        # 04-05: Hero Underwater Ecosystem — Calm current, algae, shrimp, snakehead & prawns
        SfxCue(s04["start"] + 0.15, "foley", "minnaert_water_rush", {"duration": 2.4, "intensity": 0.58, "pan_start": 0.4, "pan_end": -0.2}, -10.5, "river_current_calm"),
        SfxCue(find_word_time(s04, "rong", 0.30), "midi", "bloom_grow", {}, -5.5, "algae_growing"),
        SfxCue(find_word_time(s04, "tép", 0.78), "foley", "water_bloop_burst", {"count": 5}, -9.5, "shrimp_swarm_bubbles"),
        SfxCue(s05["start"] + 0.15, "foley", "soft_whoosh", {"duration": 0.50, "pan_start": 0.35, "pan_end": -0.35}, -10.5, "whip_zone_c_fish"),
        SfxCue(find_word_time(s05, "cá", 0.45), "midi", "sparkle_eyes", {"count": 4}, -5.0, "snakehead_prawn_arrive"),
        SfxCue(s05["start"] + 2.30, "foley", "tiny_water_droplet", {}, -9.5, "big_fish_swish"),

        # 06-07: Starry Night Lantern Feeding & 5-Star Fish Hotel
        SfxCue(s06["start"] + 0.15, "foley", "soft_whoosh", {"duration": 0.55, "pan_start": 0.25, "pan_end": -0.25}, -10.5, "night_transition_whoosh"),
        SfxCue(find_word_time(s06, "thắp", 0.22), "foley", "flashlight_click", {}, -7.5, "oil_lantern_light"),
        SfxCue(find_word_time(s06, "rải", 0.35), "midi", "dreamy_harp", {}, -5.5, "starry_night_bran_feed"),
        SfxCue(s06["start"] + 2.15, "foley", "tiny_water_droplet", {}, -9.0, "bran_particles_ripple"),
        SfxCue(find_word_time(s07, "khách", 0.35), "midi", "kaching_money", {}, -2.5, "five_star_hotel_badge"),
        SfxCue(s07["start"] + 1.85, "midi", "sparkle_eyes", {"count": 4}, -5.5, "five_star_shimmer"),

        # 08-10: Harvest Surround Net, Pin Lead Line & Silvery Fish Catch (Mini-Burst #1)
        SfxCue(s08["start"] + 0.25, "foley", "fabric_swoosh", {}, -8.0, "deploy_surround_net"),
        SfxCue(s08["start"] + 1.40, "foley", "rope_creak", {"duration": 1.3}, -11.0, "cinch_net_around_cha"),
        SfxCue(find_word_time(s09, "dằn", 0.20), "foley", "wood_thud", {}, -7.0, "lead_sinker_pin_mud"),
        SfxCue(s09["start"] + 1.65, "midi", "ui_pop", {"pitch_offset": 4}, -5.0, "lead_sealed_ok"),
        SfxCue(s10["start"] + 0.50, "foley", "wood_crank", {"duration": 1.2}, -10.0, "lift_branches_onto_boat"),
        SfxCue(44.20, "foley", "minnaert_water_rush", {"duration": 1.3, "intensity": 0.72, "pan_start": 0.0, "pan_end": 0.0}, -8.5, "silvery_fish_leap_splash"),
        SfxCue(44.50, "foley", "water_bloop_burst", {"count": 7}, -5.5, "fish_jumping_silver"),
        SfxCue(44.85, "midi", "kaching_money", {}, -1.8, "jackpot_catch_hero"),

        # 11-13: Twist — Forgot Lead Line, Fish Escape Out Bottom & Crab Pinch!
        SfxCue(t_forgot, "midi", "comic_uh_oh", {}, -1.0, "forgot_lead_uh_oh"),
        SfxCue(s11["start"] + 2.10, "foley", "elastic_snap_twang", {}, -7.0, "net_hem_curls_up"),
        SfxCue(t_escape, "foley", "minnaert_water_rush", {"duration": 2.0, "intensity": 0.80, "pan_start": -0.25, "pan_end": 0.45}, -7.5, "fish_escape_rush"),
        SfxCue(52.85, "foley", "water_bloop_burst", {"count": 6}, -6.5, "escaping_fish_bubbles"),
        SfxCue(55.20, "midi", "comic_boing_ua", {}, -3.5, "empty_net_reveal_boing"),
        SfxCue(s13["start"] + 0.35, "foley", "rope_creak", {"duration": 0.9}, -10.5, "haul_empty_net"),
        SfxCue(t_crab, "midi", "comic_boing_ua", {}, 0.0, "crab_pinch_finger_hero"),
        SfxCue(t_crab + 0.45, "midi", "sad_trombone", {"short": True}, -2.0, "empty_net_sad_trombone"),

        # 14-15: Riverbank Release Baby Fish, Act-5 Cycle Diagram & Warm Sunset Finale
        SfxCue(s14["start"] + 0.25, "foley", "soft_whoosh", {"duration": 0.55, "pan_start": 0.4, "pan_end": -0.4}, -10.5, "whip_zone_a_bank"),
        SfxCue(find_word_time(s14, "thả", 0.65), "foley", "water_bloop_burst", {"count": 5}, -8.0, "release_baby_fish_river"),
        SfxCue(find_word_time(s14, "sông", 0.85), "midi", "sparkle_eyes", {"count": 3}, -5.5, "baby_fish_swim_free"),
        SfxCue(s15["start"] + 0.15, "midi", "ui_pop", {"pitch_offset": 0}, -5.5, "cycle_node_1"),
        SfxCue(s15["start"] + 0.95, "midi", "ui_pop", {"pitch_offset": 3}, -5.5, "cycle_node_2"),
        SfxCue(s15["start"] + 1.75, "midi", "ui_pop", {"pitch_offset": 6}, -5.0, "cycle_node_3"),
        SfxCue(s15["start"] + 2.30, "midi", "dreamy_harp", {}, -5.5, "cycle_sunset_glow"),
        SfxCue(duration - 1.35, "midi", "cheeky_ending", {}, -2.5, "finale_sting"),
    ]

    return duration, twist_events, cues
