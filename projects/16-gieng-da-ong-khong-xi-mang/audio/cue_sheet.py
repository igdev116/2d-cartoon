"""
Episode 16: Giếng Đá Ong Xếp Chay Không Xi Măng Xứ Đoài
100% Python Studio Audio Cue Sheet (FluidSynth + DSP + Pedalboard).
"""
from __future__ import annotations

import json
from pathlib import Path

from audio.cue_sheet import SfxCue, find_word_time

BGM_CONFIG = {
    "bpm": 116,
    "key": "F",
    "mood": "playful_folk",
    "seed": 16,
    "sections": [3.5, 18.7, 38.0, 50.2],
    "mood_segments": [
        {"start": 29.1, "end": 38.0, "mood": "tense_minor"},
        {"start": 50.2, "end": 60.7, "mood": "bright"},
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
    t_clunk = wt("twist_dry_bucket_clunk", "cộp", 0.35)
    t_warm = wt("summer_cool_winter_warm", "ấm", 0.78)

    twist_events = [
        {
            "type": "tape_stop",
            "time": max(0.2, t_clunk - 0.08),
            "stop_dur": 0.16,
            "mute_dur": 0.38,
            "label": "dry_well_bucket_clunk",
        },
        {
            "type": "dropout",
            "time": max(0.2, t_warm - 0.12),
            "stop_dur": 0.12,
            "mute_dur": 0.30,
            "label": "winter_warm_hands_reveal",
        },
    ]

    cues: list[SfxCue] = [
        # 00: Hook — Deep dry-stacked well reveal (NO cement badge)
        SfxCue(0.35, "midi", "ui_pop", {"pitch_offset": 0}, gain_db=-4.8, label="no_cement_badge_pop"),
        SfxCue(wt("hook_no_cement_well", "xi", 0.72), "foley", "wood_thud", {}, gain_db=-6.5, label="stone_well_knock"),

        # 01: Century-old well hauling sparkling cool bucket up on wooden pulley!
        SfxCue(3.85, "foley", "wood_crank", {"duration": 1.25}, gain_db=-8.5, label="pulley_crank_up"),
        SfxCue(wt("hook_century_cool_water", "mát", 0.72), "midi", "dreamy_harp", {}, gain_db=-4.5, label="century_water_harp"),

        # 02: Whip left to Zone A Xu Doai red laterite hill
        SfxCue(7.75, "foley", "soft_whoosh", {"duration": 0.45, "pan_start": 0.35, "pan_end": -0.35}, gain_db=-9.8, label="pan_to_quarry"),
        SfxCue(wt("laterite_intro_xu_doai", "ong", 0.65), "midi", "ui_pop", {"pitch_offset": 2}, gain_db=-4.8, label="honeycomb_laterite_pop"),

        # 03: Ông slicing soft clay-red laterite blocks with iron spade (3-phase impacts!)
        SfxCue(10.55, "foley", "wood_slide", {"duration": 0.35}, gain_db=-7.2, label="spade_slice_1"),
        SfxCue(11.78, "foley", "wood_thud", {}, gain_db=-5.8, label="block_lift_1"),
        SfxCue(12.95, "foley", "wood_slide", {"duration": 0.35}, gain_db=-7.2, label="spade_slice_2"),

        # 04: Sun & wind hardening ironstone + hammer test spark!
        SfxCue(wt("sun_iron_hardening", "nắng", 0.25), "midi", "sparkle_eyes", {"count": 4}, gain_db=-4.8, label="iron_oxidize_sparkle"),
        SfxCue(wt("sun_iron_hardening", "cứng", 0.72), "foley", "wood_thud", {}, gain_db=-3.8, label="hard_stone_hammer_test"),

        # 05: Whip to Zone B dry-stacking interlocking laterite ring
        SfxCue(18.80, "foley", "soft_whoosh", {"duration": 0.45, "pan_start": -0.35, "pan_end": 0.35}, gain_db=-9.8, label="pan_to_well"),
        SfxCue(19.95, "foley", "wood_thud", {}, gain_db=-5.5, label="stack_stone_1"),
        SfxCue(21.15, "foley", "wood_thud", {}, gain_db=-5.2, label="stack_stone_2"),

        # 06: Hero Close-up — Porous honeycomb wall seeping underground water veins!
        SfxCue(23.25, "foley", "water_bloop_burst", {"count": 5}, gain_db=-9.0, label="pore_seepage_bloop"),
        SfxCue(wt("porous_vein_seepage", "thấm", 0.65), "foley", "tiny_water_droplet", {}, gain_db=-6.5, label="pore_drop_clear"),

        # 07: Bottom sand & faceted gravel natural filter!
        SfxCue(26.85, "foley", "minnaert_water_rush", {"duration": 1.75, "intensity": 0.52, "pan_start": -0.25, "pan_end": 0.25}, gain_db=-10.2, label="gravel_filter_flow"),
        SfxCue(wt("natural_gravel_filter", "trong", 0.80), "midi", "sparkle_eyes", {"count": 3}, gain_db=-4.5, label="crystal_water_sparkle"),

        # 08: Flashback — Ông secretly plastering grey cement wall inside well!
        SfxCue(29.25, "foley", "fabric_swoosh", {}, gain_db=-9.5, label="flashback_whoosh"),
        SfxCue(30.40, "foley", "wood_slide", {"duration": 0.45}, gain_db=-7.5, label="trowel_plaster_1"),
        SfxCue(31.85, "midi", "comic_boing_ua", {}, gain_db=-3.2, label="ba_warn_boing"),

        # 09: Twist Payoff — Bucket hits dry cement floor CLUNK!
        SfxCue(34.35, "foley", "rope_creak", {"duration": 0.75}, gain_db=-8.0, label="bucket_drop_rope"),
        SfxCue(t_clunk, "foley", "wood_thud", {}, gain_db=+0.2, label="dry_well_clunk"),
        SfxCue(wt("twist_dry_bucket_clunk", "khô", 0.62), "midi", "sad_trombone", {"short": True}, gain_db=-1.0, label="dry_well_trombone"),

        # 10: Bà laughs, Ông chips grey cement off -> water rushes back!
        SfxCue(38.45, "foley", "wood_thud", {}, gain_db=-4.8, label="chisel_chip_1"),
        SfxCue(39.35, "foley", "wood_thud", {}, gain_db=-4.5, label="chisel_chip_2"),
        SfxCue(40.15, "foley", "water_bloop_burst", {"count": 6}, gain_db=-8.5, label="water_veins_return"),

        # 11: Deep earth thermal insulation + twin thermometers
        SfxCue(42.20, "midi", "ui_pop", {"pitch_offset": 1}, gain_db=-4.8, label="thermometer_pop"),
        SfxCue(44.20, "midi", "bloom_grow", {}, gain_db=-3.5, label="earth_insulation_bloom"),

        # 12: Zone C stone water basin — Summer cool splash -> Winter warm steam!
        SfxCue(46.50, "foley", "soft_whoosh", {"duration": 0.45, "pan_start": -0.3, "pan_end": 0.3}, gain_db=-9.8, label="pan_to_courtyard"),
        SfxCue(47.35, "foley", "water_bloop_burst", {"count": 5}, gain_db=-8.5, label="summer_cool_splash"),
        SfxCue(wt("summer_cool_winter_warm", "ấm", 0.78), "midi", "sparkle_eyes", {"count": 4}, gain_db=-4.2, label="winter_warm_sparkle"),

        # 13: Act-5 `drawCycleDiagram` — 3 ascending `ui_pop` (0 -> +2 -> +4) synced to the 3 cycle nodes!
        SfxCue(50.30, "midi", "ui_pop", {"pitch_offset": 0}, gain_db=-5.0, label="cycle_node_1_laterite"),
        SfxCue(51.40, "midi", "ui_pop", {"pitch_offset": 2}, gain_db=-5.0, label="cycle_node_2_filter"),
        SfxCue(52.50, "midi", "ui_pop", {"pitch_offset": 4}, gain_db=-5.0, label="cycle_node_3_thermal"),

        # 14: Village legacy tea pour in sunlit courtyard
        SfxCue(54.45, "midi", "dreamy_harp", {}, gain_db=-4.5, label="village_legacy_harp"),
        SfxCue(55.80, "foley", "tiny_water_droplet", {}, gain_db=-6.5, label="tea_pour_drop"),

        # 15: Warm teacup clink sparkle (NO trailing bass cadence -> seamless loop back to 0.00s!)
        SfxCue(58.65, "midi", "sparkle_eyes", {"count": 3}, gain_db=-4.2, label="teacup_clink_sparkle"),
    ]

    return duration, twist_events, cues
