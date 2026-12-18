"""Episode 1 (Xổ vuông miền Tây) cue sheet: SFX triggers, BGM twists & voice micro-splices."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from audio.cue_sheet import SfxCue, find_word_time

# Per-episode BGM configuration (bpm, key, mood, seed, optional section boundaries)
BGM_CONFIG: dict[str, Any] = {
    "bpm": 118,
    "key": "C",
    "mood": "playful_folk",
    "seed": 1,
    "sections": [4.0, 24.0, 42.6, 53.8],
}

# Episode-specific voice micro-gap splices (removed in reverse order, re-padded at breath pause)
VOICE_SPLICES: list[tuple[float, float]] = [
    (50.155, 50.250),  # tighten "con / nước" micro-gap (95ms)
    (49.810, 49.895),  # tighten "một / con" micro-gap (85ms)
]
VOICE_PAD_AT: float = 52.32


def build_cue_sheet(
    timestamps_path: Path,
) -> tuple[float, list[dict[str, Any]], list[SfxCue]]:
    """Build (duration, twist_events, sfx_cues) covering all 20 segments of Episode 1."""
    data = json.loads(timestamps_path.read_text(encoding="utf-8"))
    duration = float(data["duration"])
    segments = data["segments"]
    by_id = {int(s["id"]): s for s in segments}

    twist_events: list[dict[str, Any]] = []
    sfx_cues: list[SfxCue] = []

    def add(time: float, kind: str, name: str, gain_db: float = 0.0, label: str = "", **params: Any) -> None:
        sfx_cues.append(
            SfxCue(
                time=max(0.0, min(time, duration - 0.05)),
                kind=kind,
                name=name,
                params=params,
                gain_db=gain_db,
                label=label or name,
            )
        )

    # Seg 00: hook_night_sluice
    s0 = by_id[0]
    add(0.05, "midi", "ui_pop", gain_db=-5.5, label="S01 Hook pop 1", pitch_offset=0)
    t_mo = find_word_time(s0, "mở", 0.35)
    add(t_mo, "midi", "ui_pop", gain_db=-5.0, label="S01 Hook pop 2", pitch_offset=2)
    add(t_mo + 0.05, "foley", "wood_crank", gain_db=-12.5, label="S01 Crank sluice", duration=0.75)
    add(
        find_word_time(s0, "cống", 0.45),
        "foley",
        "minnaert_water_rush",
        gain_db=-12.0,
        label="S01 Sluice water rush",
        duration=1.8,
        intensity=0.55,
        pan_start=-0.3,
        pan_end=0.4,
    )
    add(find_word_time(s0, "tôm", 0.60), "foley", "water_bloop_burst", gain_db=-7.5, label="S01 Shrimp bloops", count=3)

    # Seg 01: intro_vuong
    s1 = by_id[1]
    add(float(s1["start"]), "foley", "soft_whoosh", gain_db=-10.5, label="S02 Cam pan vuong", duration=0.45, pan_start=-0.4, pan_end=0.4)
    add(find_word_time(s1, "vuông", 0.65), "midi", "ui_pop", gain_db=-5.0, label="S02 VUONG pop", pitch_offset=1)

    # Seg 02: layout_overview
    s2 = by_id[2]
    add(find_word_time(s2, "đước", 0.25), "midi", "ui_pop", gain_db=-5.5, label="S02 DUOC pop", pitch_offset=-1)
    t_song = find_word_time(s2, "sông", 0.55)
    add(t_song - 0.12, "foley", "soft_whoosh", gain_db=-10.5, label="S02 Cam pan song", duration=0.55, pan_start=-0.5, pan_end=0.5)
    add(t_song, "midi", "ui_pop", gain_db=-5.0, label="S02 SONG pop", pitch_offset=1)
    add(find_word_time(s2, "cống", 0.85), "midi", "ui_pop", gain_db=-4.5, label="S02 CONG pop", pitch_offset=2)

    # Seg 03: high_tide
    s3 = by_id[3]
    t_nuoc = find_word_time(s3, "nước", 0.05)
    add(t_nuoc, "foley", "soft_whoosh", gain_db=-11.0, label="S03 High tide swell", duration=0.55, pan_start=0.4, pan_end=-0.3)
    add(t_nuoc + 0.15, "foley", "minnaert_water_rush", gain_db=-13.0, label="S03 River level high", duration=1.2, intensity=0.45, pan_start=0.4, pan_end=0.1)

    # Seg 04: open_sluice_in
    s4 = by_id[4]
    add(find_word_time(s4, "kéo", 0.15), "foley", "wood_slide", gain_db=-9.5, label="S03 Pull sluice", duration=0.6)
    add(
        find_word_time(s4, "ùa", 0.40),
        "foley",
        "minnaert_water_rush",
        gain_db=-10.5,
        label="S03 Tide rush R->L",
        duration=2.4,
        intensity=0.80,
        pan_start=0.6,
        pan_end=-0.6,
    )
    add(find_word_time(s4, "tôm", 0.65), "foley", "water_bloop_burst", gain_db=-5.5, label="S03 Baby shrimp enter", count=5)

    # Seg 05: mangrove_leaves
    s5 = by_id[5]
    add(find_word_time(s5, "đóng", 0.05), "foley", "wood_thud", gain_db=-4.5, label="S04 Close sluice")
    add(find_word_time(s5, "lá", 0.45), "foley", "gentle_leaf_rustle", gain_db=-17.5, label="S04 Mangrove leaves", duration=2.2)
    add(find_word_time(s5, "rụng", 0.55), "foley", "tiny_water_droplet", gain_db=-6.0, label="S04 Leaf drop 1")
    add(find_word_time(s5, "mục", 0.72), "foley", "tiny_water_droplet", gain_db=-6.5, label="S04 Leaf drop 2")
    add(find_word_time(s5, "nuôi", 0.85), "foley", "tiny_water_droplet", gain_db=-6.5, label="S04 Leaf drop 3")

    # Seg 06: astronomy_tide
    s6 = by_id[6]
    add(find_word_time(s6, "rằm", 0.15), "midi", "ui_pop", gain_db=-5.5, label="S05 Full moon card", pitch_offset=0)
    add(find_word_time(s6, "trăng", 0.40), "midi", "ui_pop", gain_db=-5.0, label="S05 Sun+Moon pull", pitch_offset=2)
    add(find_word_time(s6, "rút", 0.75), "foley", "soft_whoosh", gain_db=-10.0, label="S05 Ebb tide down", duration=0.9, pan_start=0.4, pan_end=-0.4)

    # Seg 07: night_set_net
    s7 = by_id[7]
    add(find_word_time(s7, "giăng", 0.25), "foley", "fabric_swoosh", gain_db=-10.0, label="S06 Set bag net")
    add(find_word_time(s7, "kéo", 0.72), "foley", "wood_slide", gain_db=-9.5, label="S06 Lift board", duration=0.65)

    # Seg 08: night_water_rush
    s8 = by_id[8]
    add(
        find_word_time(s8, "đổ", 0.15),
        "foley",
        "minnaert_water_rush",
        gain_db=-9.5,
        label="S06 Night waterfall",
        duration=2.8,
        intensity=0.90,
        pan_start=-0.3,
        pan_end=0.5,
    )
    add(find_word_time(s8, "tôm", 0.45), "foley", "water_bloop_burst", gain_db=-5.0, label="S06 Shrimp flood net", count=6)

    # Seg 09: forgot_tie_tail (Comedy Tape-Stop + 0.38s Mute at 31.5s)
    s9 = by_id[9]
    t_quen = 31.50
    twist_events.append(
        {
            "type": "tape_stop",
            "time": t_quen,
            "stop_dur": 0.18,
            "mute_dur": 0.38,
            "label": "S07 Quen cot duoi (31.5s)",
        }
    )
    add(t_quen + 0.18, "midi", "comic_uh_oh", gain_db=0.0, label="S07 Uh-oh forgot tie")
    add(find_word_time(s9, "thả", 0.70), "foley", "soft_whoosh", gain_db=-10.0, label="S07 Escape to river", duration=0.8, pan_start=-0.4, pan_end=0.7)

    # Seg 10: flashlight_eyes
    s10 = by_id[10]
    add(find_word_time(s10, "rọi", 0.30), "foley", "flashlight_click", gain_db=-4.5, label="S08 Flashlight click")
    add(find_word_time(s10, "sáng", 0.55), "midi", "sparkle_eyes", gain_db=-1.0, label="S08 Glowing eyes sparkle", count=10)

    # Seg 11: pull_heavy_net (Comedy Tape-Stop + 0.36s Dropout right at 41.3s ĐỨT ĐUÔI!)
    s11 = by_id[11]
    add(find_word_time(s11, ["kéo", "nặng"], 0.10), "foley", "rope_creak", gain_db=-10.0, label="S09 Heavy net rope creak", duration=1.6)
    t_dut = 41.30
    twist_events.append(
        {
            "type": "tape_stop",
            "time": t_dut - 0.14,
            "stop_dur": 0.15,
            "mute_dur": 0.36,
            "label": "S09 Dut duoi luoi (41.3s)",
        }
    )
    add(t_dut, "foley", "elastic_snap_twang", gain_db=1.2, label="S09 Tail snap twang")

    # Seg 12: hut_sort_mosquito
    s12 = by_id[12]
    add(find_word_time(s12, "đổ", 0.05), "foley", "wet_dump", gain_db=-5.0, label="S10 Wet shrimp dump")
    add(find_word_time(s12, "muỗi", 0.45), "foley", "mosquito_swarm_3d", gain_db=-10.5, label="S10 3D mosquito swarm", duration=2.4, num_mosquitos=6)
    add(find_word_time(s12, "giăng", 0.72), "foley", "curtain_whoosh_thump", gain_db=-5.5, label="S10 Mosquito net drop")

    # Seg 13: hut_eat_sell
    s13 = by_id[13]
    add(find_word_time(s13, "nhỏ", 0.20), "midi", "ui_pop", gain_db=-5.5, label="S10 Small basket pop", pitch_offset=-1)
    add(find_word_time(s13, "bự", 0.70), "midi", "ui_pop", gain_db=-4.5, label="S10 Big basket pop", pitch_offset=2)

    # Seg 14: money_reward (Dropout)
    s14 = by_id[14]
    add(find_word_time(s14, "chục", 0.38), "midi", "kaching_money", gain_db=-0.5, label="S11 Ka-ching!")
    t_that = find_word_time(s14, "thất", 0.65)
    twist_events.append(
        {
            "type": "dropout",
            "time": t_that,
            "mute_dur": 0.40,
            "label": "S11 That thu",
        }
    )
    add(t_that + 0.05, "midi", "sad_trombone", gain_db=0.0, label="S11 Sad trombone", short=False)

    # Seg 15: why_shrimp_leave
    s15 = by_id[15]
    add(find_word_time(s15, "sao", 0.25), "midi", "ui_pop", gain_db=-5.0, label="S12 Question pop", pitch_offset=1)

    # Seg 16: shrimp_dream_sea (Comedy Tape-Stop + 0.38s Mute right at 57.0s Ủa?!)
    s16 = by_id[16]
    add(find_word_time(s16, "ra", 0.30), "midi", "dreamy_harp", gain_db=-1.5, label="S12 Dreamy sea harp")
    t_ua = 56.98
    twist_events.append(
        {
            "type": "tape_stop",
            "time": t_ua - 0.18,
            "stop_dur": 0.18,
            "mute_dur": 0.38,
            "label": "S12 Gap cai luoi (57.0s Ua?!)",
        }
    )
    add(t_ua, "midi", "comic_boing_ua", gain_db=1.2, label="S12 Comic boing Ua?!")

    # Seg 17: cut_mangroves_bad
    s17 = by_id[17]
    add(find_word_time(s17, "chặt", 0.15), "foley", "axe_chop_fall", gain_db=-1.0, label="S13 Axe chop & fall")
    add(find_word_time(s17, "ốm", 0.60), "midi", "sad_trombone", gain_db=-1.5, label="S13 Short sad trombone", short=True)
    add(find_word_time(s17, "trồng", 0.85), "midi", "bloom_grow", gain_db=-0.5, label="S13 Regrow bloom")

    # Seg 18: ecosystem_harmony
    s18 = by_id[18]
    add(find_word_time(s18, "rừng", 0.10), "midi", "ui_pop", gain_db=-5.5, label="S14 Harmony 1", pitch_offset=-1)
    add(find_word_time(s18, "sông", 0.42), "midi", "ui_pop", gain_db=-5.0, label="S14 Harmony 2", pitch_offset=1)
    add(find_word_time(s18, "trăng", 0.72), "midi", "ui_pop", gain_db=-4.5, label="S14 Harmony 3", pitch_offset=3)

    # Seg 19: outro_question
    s19 = by_id[19]
    add(float(s19["end"]) - 0.10, "midi", "cheeky_ending", gain_db=0.5, label="S14 Cheeky ending")

    sfx_cues.sort(key=lambda c: c.time)
    twist_events.sort(key=lambda e: e["time"])
    return duration, twist_events, sfx_cues
