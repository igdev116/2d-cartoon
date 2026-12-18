"""Episode 2 Cue Sheet — Vườn cam miền Tây: nuôi kiến vàng giữ vườn cam."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from audio.cue_sheet import SfxCue, find_word_time

BGM_CONFIG: dict[str, Any] = {
    "bpm": 122,
    "key": "G",
    "mood": "bright_country",
    "seed": 202,
}

VOICE_SPLICES: list[tuple[float, float]] = []
VOICE_PAD_AT: float | None = None


def build_cue_sheet(timestamps_path: Path) -> tuple[float, list[dict[str, Any]], list[SfxCue]]:
    """Build BGM twist events (Tape-Stop/Dropout) and 3-tier SFX cues synced to Episode 2."""
    data = json.loads(timestamps_path.read_text(encoding="utf-8"))
    duration = float(data["duration"])
    segs: dict[str, dict[str, Any]] = {s["sceneKey"]: s for s in data["segments"]}

    twists: list[dict[str, Any]] = []
    cues: list[SfxCue] = []

    # --- Seg 00: hook_sprayer (0.00 -> 2.77) ---
    s0 = segs["hook_sprayer"]
    t_snatch = find_word_time(s0, ["giật", "phắt"], 0.62)
    twists.append({
        "type": "dropout",
        "time": t_snatch,
        "stop_dur": 0.0,
        "mute_dur": 0.36,
        "label": "Hook: Bà giật bình thuốc",
    })
    cues.extend([
        SfxCue(time=0.25, kind="foley", name="gentle_leaf_rustle", params={"duration": 1.4}, gain_db=-12.0, label="Orchard breeze"),
        SfxCue(time=t_snatch - 0.06, kind="foley", name="fabric_swoosh", params={}, gain_db=-4.5, label="Snatch swoosh"),
        SfxCue(time=t_snatch, kind="midi", name="comic_boing_ua", params={}, gain_db=-0.5, label="Hook comic snatch boing"),
        SfxCue(time=t_snatch + 0.14, kind="midi", name="ui_pop", params={"pitch_offset": 2}, gain_db=-5.0, label="Pop KHÔNG XỊT THUỐC"),
    ])

    # --- Seg 01: hook_nest (2.98 -> 6.98) ---
    s1 = segs["hook_nest"]
    t_bong = find_word_time(s1, ["bóng", "sạch"], 0.25)
    t_kien = find_word_time(s1, ["rước", "kiến"], 0.65)
    cues.extend([
        SfxCue(time=t_bong, kind="midi", name="sparkle_eyes", params={"count": 3}, gain_db=-4.5, label="Glossy orange sparkle"),
        SfxCue(time=t_kien, kind="midi", name="ui_pop", params={"pitch_offset": 3}, gain_db=-5.0, label="Pop RƯỚC KIẾN VÀNG"),
        SfxCue(time=t_kien + 0.15, kind="foley", name="gentle_leaf_rustle", params={"duration": 1.1}, gain_db=-11.5, label="Ant nest rustle"),
    ])

    # --- Seg 02: setup_orchard (7.24 -> 11.57) ---
    s2 = segs["setup_orchard"]
    t_day = find_word_time(s2, ["nối", "dây"], 0.72)
    cues.extend([
        SfxCue(time=s2["start"] + 0.05, kind="foley", name="soft_whoosh", params={"duration": 0.75, "pan_start": -0.4, "pan_end": 0.4}, gain_db=-10.0, label="Wide orchard reveal pan"),
        SfxCue(time=s2["start"] + 0.15, kind="midi", name="ui_pop", params={"pitch_offset": 0}, gain_db=-5.5, label="Pop VƯỜN CAM"),
        SfxCue(time=t_day, kind="midi", name="ui_pop", params={"pitch_offset": 4}, gain_db=-5.0, label="Pop CẦU DÂY"),
        SfxCue(time=t_day + 0.25, kind="foley", name="tiny_water_droplet", params={}, gain_db=-9.5, label="Ditch water glint"),
    ])

    # --- Seg 03: setup_army (11.92 -> 13.92) ---
    s3 = segs["setup_army"]
    t_doi = find_word_time(s3, ["đội", "quân"], 0.35)
    cues.extend([
        SfxCue(time=s3["start"], kind="foley", name="soft_whoosh", params={"duration": 0.55, "pan_start": 0.2, "pan_end": 0.0}, gain_db=-10.5, label="Zoom into hero nest"),
        SfxCue(time=t_doi, kind="midi", name="ui_pop", params={"pitch_offset": 5}, gain_db=-4.5, label="Pop ĐỘI QUÂN 6 CHÂN"),
    ])

    # --- Seg 04: mech_patrol (14.36 -> 18.68) ---
    s4 = segs["mech_patrol"]
    t_sau = find_word_time(s4, ["sâu", "bọ"], 0.45)
    t_xu = find_word_time(s4, ["lao", "xử"], 0.78)
    cues.extend([
        SfxCue(time=s4["start"] + 0.02, kind="midi", name="ui_pop", params={"pitch_offset": 1}, gain_db=-5.0, label="Magnifying HUD pop open"),
        SfxCue(time=t_sau, kind="midi", name="ui_pop", params={"pitch_offset": 3}, gain_db=-5.5, label="Pop XỬ GỌN SÂU BỌ"),
        SfxCue(time=t_xu, kind="foley", name="curtain_whoosh_thump", params={}, gain_db=-4.0, label="Ants ambush POW thump"),
    ])

    # --- Seg 05: mech_psyllid (18.86 -> 21.56) ---
    s5 = segs["mech_psyllid"]
    t_thoat = find_word_time(s5, ["không", "thoát"], 0.65)
    cues.extend([
        SfxCue(time=s5["start"] + 0.05, kind="foley", name="mosquito_swarm_3d", params={"duration": 1.6, "num_mosquitos": 3}, gain_db=-11.0, label="Psyllid wing buzz"),
        SfxCue(time=s5["start"] + 0.08, kind="midi", name="ui_pop", params={"pitch_offset": 2}, gain_db=-5.5, label="Pop DIỆT RẦY"),
        SfxCue(time=t_thoat, kind="foley", name="soft_whoosh", params={"duration": 0.45, "pan_start": -0.3, "pan_end": 0.6}, gain_db=-9.5, label="Psyllid chased off"),
    ])

    # --- Seg 06: mech_black_ant (21.78 -> 24.46) ---
    s6 = segs["mech_black_ant"]
    t_ruot = find_word_time(s6, ["rượt", "chạy"], 0.55)
    cues.extend([
        SfxCue(time=s6["start"] + 0.1, kind="midi", name="ui_pop", params={"pitch_offset": 0}, gain_db=-5.5, label="Black ant & mealybug HUD"),
        SfxCue(time=t_ruot, kind="midi", name="comic_boing_ua", params={}, gain_db=-2.0, label="Chạy mất dép comic boing"),
        SfxCue(time=t_ruot + 0.18, kind="foley", name="soft_whoosh", params={"duration": 0.5, "pan_start": -0.2, "pan_end": 0.8}, gain_db=-8.5, label="Black ants zoom off"),
    ])

    # --- Seg 07: mech_shiny_orange (24.74 -> 28.09) ---
    s7 = segs["mech_shiny_orange"]
    t_vo = find_word_time(s7, ["vỏ", "sáng"], 0.18)
    t_ngot = find_word_time(s7, ["múi", "ngọt"], 0.45)
    cues.extend([
        SfxCue(time=t_vo, kind="midi", name="sparkle_eyes", params={"count": 4}, gain_db=-4.0, label="Shiny orange glow"),
        SfxCue(time=t_ngot, kind="midi", name="bloom_grow", params={}, gain_db=-4.5, label="Sweet orange slice bloom"),
        SfxCue(time=s7["end"] - 0.3, kind="foley", name="soft_whoosh", params={"duration": 0.38, "pan_start": 0.0, "pan_end": 0.3}, gain_db=-10.5, label="Magnifying HUD close"),
    ])

    # --- Seg 08: tech_bridge (28.42 -> 31.70) ---
    s8 = segs["tech_bridge"]
    t_cang = find_word_time(s8, ["căng", "dây"], 0.36)
    t_cau = find_word_time(s8, ["cầu", "vượt"], 0.54)
    cues.extend([
        SfxCue(time=s8["start"] + 0.1, kind="midi", name="ui_pop", params={"pitch_offset": -2}, gain_db=-6.0, label="Ant reluctant X"),
        SfxCue(time=t_cang, kind="foley", name="rope_creak", params={"duration": 1.15}, gain_db=-9.5, label="Stretching sky-bridge rope"),
        SfxCue(time=t_cau, kind="foley", name="elastic_snap_twang", params={}, gain_db=-3.5, label="Bridge taut twang!"),
        SfxCue(time=t_cau + 0.1, kind="midi", name="ui_pop", params={"pitch_offset": 4}, gain_db=-5.0, label="Pop CẦU VƯỢT"),
    ])

    # --- Seg 09: tech_bait (31.70 -> 34.85) ---
    s9 = segs["tech_bait"]
    t_treo = find_word_time(s9, ["treo", "cá"], 0.4)
    cues.extend([
        SfxCue(time=s9["start"] + 0.15, kind="foley", name="minnaert_water_rush", params={"duration": 2.9, "intensity": 0.32, "pan_start": -0.2, "pan_end": 0.2}, gain_db=-12.5, label="Soft monsoon rain bed"),
        SfxCue(time=t_treo, kind="foley", name="fabric_swoosh", params={}, gain_db=-6.0, label="Hang fish bait swing"),
        SfxCue(time=t_treo + 0.2, kind="midi", name="ui_pop", params={"pitch_offset": 2}, gain_db=-5.0, label="Pop TREO CÁ"),
    ])

    # --- Seg 10: twist_intro (34.89 -> 38.68) ---
    s10 = segs["twist_intro"]
    t_be = find_word_time(s10, ["làm", "bể"], 0.65)
    cues.extend([
        SfxCue(time=s10["start"] + 0.2, kind="foley", name="gentle_leaf_rustle", params={"duration": 1.2}, gain_db=-12.0, label="Breeze after rain"),
        SfxCue(time=t_be, kind="midi", name="comic_uh_oh", params={}, gain_db=-3.5, label="Warning uh-oh"),
    ])

    # --- Seg 11: twist_war (38.96 -> 43.55) ---
    s11 = segs["twist_war"]
    t_ghep = find_word_time(s11, ["ghép", "thêm"], 0.28)
    t_can = find_word_time(s11, ["cắn", "nhau"], 0.72)
    twists.append({
        "type": "tape_stop",
        "time": t_can - 0.12,
        "stop_dur": 0.18,
        "mute_dur": 0.42,
        "label": "Twist 1: Hai đàn khác mùi cắn nhau",
    })
    cues.extend([
        SfxCue(time=t_ghep, kind="foley", name="wood_thud", params={}, gain_db=-5.5, label="Hang foreign nest with pole"),
        SfxCue(time=t_can - 0.04, kind="midi", name="comic_uh_oh", params={}, gain_db=0.4, label="Colony war hero uh-oh!"),
        SfxCue(time=t_can + 0.22, kind="foley", name="curtain_whoosh_thump", params={}, gain_db=-1.5, label="Fight cloud brawl thump"),
    ])

    # --- Seg 12: twist_pesticide (43.50 -> 46.94) ---
    s12 = segs["twist_pesticide"]
    t_xit = find_word_time(s12, ["xịt", "thuốc"], 0.12)
    t_chet = find_word_time(s12, ["chết", "ráo"], 0.58)
    twists.append({
        "type": "dropout",
        "time": t_chet - 0.08,
        "stop_dur": 0.0,
        "mute_dur": 0.38,
        "label": "Twist 2: Xịt thuốc kiến chết ráo",
    })
    cues.extend([
        SfxCue(time=t_xit, kind="foley", name="soft_whoosh", params={"duration": 0.7, "pan_start": -0.3, "pan_end": 0.3}, gain_db=-8.5, label="Toxic spray mist hiss"),
        SfxCue(time=t_chet, kind="midi", name="sad_trombone", params={"short": True}, gain_db=0.2, label="Ants belly-up sad trombone"),
    ])

    # --- Seg 13: twist_harvest (46.94 -> 50.93) ---
    s13 = segs["twist_harvest"]
    t_leo = find_word_time(s13, ["leo", "lên"], 0.45)
    t_quen = find_word_time(s13, ["quên", "dầu"], 0.68)
    cues.extend([
        SfxCue(time=t_leo, kind="foley", name="wood_thud", params={}, gain_db=-5.5, label="Climb bamboo ladder step"),
        SfxCue(time=t_quen, kind="midi", name="ui_pop", params={"pitch_offset": 6}, gain_db=-4.0, label="Spot forgotten DẦU GIÓ!"),
    ])

    # --- Seg 14: twist_bite (50.93 -> 54.66) ---
    s14 = segs["twist_bite"]
    t_tuon = find_word_time(s14, ["tuôn", "xuống"], 0.32)
    t_can_ong = find_word_time(s14, ["cắn", "nhảy"], 0.46)
    t_tum = find_word_time(s14, ["tủm", "rớt"], 0.74)
    twists.append({
        "type": "tape_stop",
        "time": t_tum - 0.14,
        "stop_dur": 0.18,
        "mute_dur": 0.45,
        "label": "Twist 3: Rớt tủm xuống mương!",
    })
    cues.extend([
        SfxCue(time=t_tuon, kind="foley", name="mosquito_swarm_3d", params={"duration": 1.3, "num_mosquitos": 5}, gain_db=-9.5, label="Angry ant swarm rush"),
        SfxCue(time=t_can_ong, kind="midi", name="comic_uh_oh", params={}, gain_db=-0.5, label="Bitten panic jump!"),
        SfxCue(time=t_tum - 0.04, kind="foley", name="wet_dump", params={}, gain_db=1.0, label="TỦM! Crash into ditch"),
        SfxCue(time=t_tum + 0.12, kind="foley", name="water_bloop_burst", params={"count": 5}, gain_db=-1.5, label="Ditch splash bubbles"),
    ])

    # --- Seg 15: twist_reaction (54.70 -> 57.42) ---
    s15 = segs["twist_reaction"]
    t_ne = find_word_time(s15, ["nể", "vệ"], 0.75)
    cues.extend([
        SfxCue(time=s15["start"] + 0.15, kind="foley", name="tiny_water_droplet", params={}, gain_db=-9.5, label="Water dripping off Ông"),
        SfxCue(time=t_ne, kind="midi", name="ui_pop", params={"pitch_offset": 4}, gain_db=-4.8, label="Pop NỂ MẶT VỆ SĨ"),
    ])

    # --- Seg 16: outro_cycle (57.66 -> 61.63) ---
    s16 = segs["outro_cycle"]
    t_n1 = find_word_time(s16, ["Ông", "bắc"], 0.0)
    t_n2 = find_word_time(s16, ["bà", "treo"], 0.22)
    t_n3 = find_word_time(s16, ["kiến", "giữ"], 0.42)
    t_n4 = find_word_time(s16, ["cây", "trả"], 0.72)
    cues.extend([
        SfxCue(time=t_n1, kind="midi", name="ui_pop", params={"pitch_offset": 0}, gain_db=-5.0, label="Cycle node 1: Ông bắc cầu"),
        SfxCue(time=t_n2, kind="midi", name="ui_pop", params={"pitch_offset": 2}, gain_db=-5.0, label="Cycle node 2: Bà treo mồi"),
        SfxCue(time=t_n3, kind="midi", name="ui_pop", params={"pitch_offset": 4}, gain_db=-4.8, label="Cycle node 3: Kiến giữ trái"),
        SfxCue(time=t_n4, kind="midi", name="bloom_grow", params={}, gain_db=-4.0, label="Cycle node 4: Cây trả cam ngọt"),
    ])

    # --- Seg 17: outro_loop (61.69 -> 63.64, tail to 64.912) ---
    s17 = segs["outro_loop"]
    cues.extend([
        SfxCue(time=s17["start"] + 0.25, kind="foley", name="soft_whoosh", params={"duration": 0.85, "pan_start": 0.45, "pan_end": -0.45}, gain_db=-9.5, label="Seamless loop pan left"),
        SfxCue(time=min(duration - 1.15, s17["end"] + 0.05), kind="midi", name="cheeky_ending", params={}, gain_db=-1.5, label="Cheeky loop ending sting"),
    ])

    cues.sort(key=lambda c: c.time)
    return duration, twists, cues
