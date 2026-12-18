"""Episode 5 Cue Sheet — Tôm Rừng Đước Cà Mau (High-Density Hero SFX per feedback.md)."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from audio.cue_sheet import SfxCue, find_word_time

BGM_CONFIG: dict[str, Any] = {
    "bpm": 116,
    "key": "Eb",
    "mood": "bright_country",
    "seed": 505,
}

VOICE_SPLICES: list[tuple[float, float]] = []
VOICE_PAD_AT: float | None = None


def build_cue_sheet(timestamps_path: Path) -> tuple[float, list[dict[str, Any]], list[SfxCue]]:
    """Build BGM twist events (Tape-Stop/Dropout) and high-density Hero SFX synced to Episode 5."""
    data = json.loads(timestamps_path.read_text(encoding="utf-8"))
    duration = float(data["duration"])
    segs: dict[str, dict[str, Any]] = {s["sceneKey"]: s for s in data["segments"]}

    twists: list[dict[str, Any]] = []
    cues: list[SfxCue] = []

    # --- Seg 00: hook_paradox (0.00 -> 3.06) ---
    s0 = segs["hook_paradox"]
    t_trong = find_word_time(s0, ["trồng", "rừng"], 0.72)
    cues.extend([
        SfxCue(time=0.25, kind="foley", name="water_bloop_burst", params={"count": 4}, gain_db=-6.2, label="Hook jumping prawns splash"),
        SfxCue(time=1.35, kind="foley", name="soft_whoosh", params={"duration": 0.85, "pan_start": -0.5, "pan_end": 0.5}, gain_db=-9.5, label="Dynamic Hook pan whoosh"),
        SfxCue(time=t_trong, kind="midi", name="ui_pop", params={"pitch_offset": 3}, gain_db=-4.8, label="Pop ĐI TRỒNG RỪNG!"),
        SfxCue(time=t_trong + 0.14, kind="midi", name="dreamy_harp", params={}, gain_db=-5.5, label="Paradox shimmer"),
    ])

    # --- Seg 01: past_chop (3.09 -> 7.34) ---
    s1 = segs["past_chop"]
    t_chat = find_word_time(s1, ["chặt", "trắng"], 0.22)
    t_dao = find_word_time(s1, ["đào", "vuông"], 0.50)
    t_xa = find_word_time(s1, ["xả", "nước"], 0.65)
    twists.append({
        "type": "dropout",
        "time": t_chat - 0.05,
        "stop_dur": 0.0,
        "mute_dur": 0.36,
        "label": "Past: Chặt trắng rừng đước!",
    })
    cues.extend([
        SfxCue(time=t_chat - 0.18, kind="foley", name="axe_chop_fall", params={}, gain_db=-2.4, label="Lumberjack chops mangrove trees down"),
        SfxCue(time=t_dao, kind="foley", name="wood_thud", params={}, gain_db=-5.0, label="Digging shrimp pond"),
        SfxCue(time=t_xa, kind="foley", name="minnaert_water_rush", params={"duration": 1.45, "intensity": 0.58, "pan_start": -0.45, "pan_end": 0.45}, gain_db=-10.2, label="Sea water floods pond with baby prawns"),
        SfxCue(time=t_xa + 0.45, kind="foley", name="water_bloop_burst", params={"count": 4}, gain_db=-5.8, label="Baby prawns swim in"),
    ])

    # --- Seg 02: past_hot (7.38 -> 13.07) ---
    s2 = segs["past_hot"]
    t_trung = find_word_time(s2, ["trúng"], 0.12)
    t_nang = find_word_time(s2, ["nắng", "dọi"], 0.22)
    t_thua = find_word_time(s2, ["tôm", "thưa"], 0.62)
    cues.extend([
        SfxCue(time=s2["start"] + 0.08, kind="midi", name="kaching_money", params={}, gain_db=-1.6, label="Joyful TRÚNG! cash celebration"),
        SfxCue(time=t_trung + 0.1, kind="midi", name="sparkle_eyes", params={"count": 3}, gain_db=-4.8, label="Celebration cash sparkle"),
        SfxCue(time=t_nang, kind="foley", name="soft_whoosh", params={"duration": 1.15, "pan_start": 0.35, "pan_end": -0.35}, gain_db=-9.0, label="Scorching sun heat blast"),
        SfxCue(time=10.68, kind="midi", name="ui_pop", params={"pitch_offset": 2}, gain_db=-5.2, label="Chart Bar 1 (VỤ 1)"),
        SfxCue(time=11.15, kind="midi", name="ui_pop", params={"pitch_offset": 0}, gain_db=-5.2, label="Chart Bar 2 (VỤ 2)"),
        SfxCue(time=11.62, kind="midi", name="ui_pop", params={"pitch_offset": -3}, gain_db=-5.0, label="Chart Bar 3 (VỤ 3)"),
        SfxCue(time=t_thua + 0.45, kind="midi", name="sad_trombone", params={"short": True}, gain_db=-3.6, label="Vụ sau thua vụ trước"),
    ])

    # --- Seg 03: past_erosion (13.25 -> 17.14) ---
    s3 = segs["past_erosion"]
    twists.append({
        "type": "dropout",
        "time": 13.52,
        "stop_dur": 0.0,
        "mute_dur": 0.38,
        "label": "Erosion: Sóng biển gặm mất bờ!",
    })
    cues.extend([
        SfxCue(time=13.55, kind="foley", name="minnaert_water_rush", params={"duration": 2.9, "intensity": 0.64, "pan_start": -0.65, "pan_end": 0.2}, gain_db=-9.8, label="Crashing waves eroding bare dike"),
        SfxCue(time=13.62, kind="foley", name="wet_dump", params={}, gain_db=-3.8, label="NĂM 1 shore chunk collapses!"),
        SfxCue(time=14.72, kind="foley", name="wet_dump", params={}, gain_db=-3.4, label="NĂM 2 shore chunk collapses!"),
        SfxCue(time=15.82, kind="foley", name="wet_dump", params={}, gain_db=-3.0, label="NĂM 3 shore chunk collapses!"),
    ])

    # --- Seg 04: restore_plant (17.18 -> 19.71) ---
    s4 = segs["restore_plant"]
    t_cam = find_word_time(s4, ["cắm", "trái"], 0.52)
    cues.extend([
        SfxCue(time=17.32, kind="foley", name="wood_thud", params={}, gain_db=-4.8, label="Shovel scoop 1 tossing mud"),
        SfxCue(time=17.75, kind="foley", name="wet_dump", params={}, gain_db=-5.6, label="Mud clod lands on central mound"),
        SfxCue(time=18.12, kind="foley", name="wood_thud", params={}, gain_db=-5.0, label="Shovel scoop 2 building mound"),
        SfxCue(time=t_cam, kind="midi", name="ui_pop", params={"pitch_offset": 1}, gain_db=-4.8, label="Plant propagule 1"),
        SfxCue(time=t_cam + 0.28, kind="midi", name="ui_pop", params={"pitch_offset": 3}, gain_db=-4.8, label="Plant propagule 2"),
        SfxCue(time=t_cam + 0.56, kind="midi", name="ui_pop", params={"pitch_offset": 4}, gain_db=-4.6, label="Plant propagule 3"),
    ])

    # --- Seg 05: mech_roots (19.71 -> 24.36) ---
    s5 = segs["mech_roots"]
    t_re = find_word_time(s5, ["rễ", "nhện"], 0.25)
    t_bo = find_word_time(s5, ["bờ", "đứng"], 0.60)
    cues.extend([
        SfxCue(time=t_re, kind="midi", name="bloom_grow", params={}, gain_db=-4.0, label="Organic mangrove spider roots sprout"),
        SfxCue(time=t_bo, kind="foley", name="wood_thud", params={}, gain_db=-4.8, label="Shore locks firm against waves!"),
        SfxCue(time=t_bo + 0.14, kind="midi", name="ui_pop", params={"pitch_offset": 3}, gain_db=-4.8, label="Pop BỜ ĐỨNG LẠI!"),
    ])

    # --- Seg 06: mech_shade (24.58 -> 27.66) ---
    s6 = segs["mech_shade"]
    cues.extend([
        SfxCue(time=s6["start"] + 0.15, kind="foley", name="gentle_leaf_rustle", params={"duration": 1.9}, gain_db=-11.2, label="Cool canopy shade rustle"),
        SfxCue(time=26.1, kind="foley", name="water_bloop_burst", params={"count": 3}, gain_db=-6.4, label="Prawns gather inside cool shade"),
    ])

    # --- Seg 07: mech_12tons (27.66 -> 31.08) ---
    s7 = segs["mech_12tons"]
    cues.extend([
        SfxCue(time=s7["start"] + 0.15, kind="foley", name="gentle_leaf_rustle", params={"duration": 2.4}, gain_db=-11.0, label="12 tons of falling leaves"),
        # Ascending marimba odometer ticks racing 0 -> 12 TẤN LÁ!
        SfxCue(time=28.05, kind="midi", name="ui_pop", params={"pitch_offset": -4}, gain_db=-6.2, label="Odometer tick 1"),
        SfxCue(time=28.50, kind="midi", name="ui_pop", params={"pitch_offset": -2}, gain_db=-5.8, label="Odometer tick 2"),
        SfxCue(time=28.95, kind="midi", name="ui_pop", params={"pitch_offset": 0}, gain_db=-5.4, label="Odometer tick 3"),
        SfxCue(time=29.40, kind="midi", name="ui_pop", params={"pitch_offset": 2}, gain_db=-5.0, label="Odometer tick 4"),
        SfxCue(time=29.95, kind="midi", name="ui_pop", params={"pitch_offset": 4}, gain_db=-4.2, label="Odometer hits 12 TẤN LÁ!"),
        SfxCue(time=30.08, kind="midi", name="sparkle_eyes", params={"count": 2}, gain_db=-5.2, label="12 tons sparkle"),
    ])

    # --- Seg 08: mech_bakhia (31.13 -> 34.84) ---
    s8 = segs["mech_bakhia"]
    t_can = find_word_time(s8, ["cắn", "lá"], 0.60)
    cues.extend([
        SfxCue(time=s8["start"] + 0.22, kind="foley", name="tiny_water_droplet", params={}, gain_db=-8.5, label="Yellow leaf lands on mud"),
        SfxCue(time=t_can - 0.10, kind="foley", name="flashlight_click", params={}, gain_db=-4.6, label="Ba khía snip 1"),
        SfxCue(time=t_can + 0.18, kind="foley", name="flashlight_click", params={}, gain_db=-4.6, label="Ba khía snip 2"),
        SfxCue(time=t_can + 0.46, kind="foley", name="flashlight_click", params={}, gain_db=-4.8, label="Ba khía snip 3"),
    ])

    # --- Seg 09: mech_foodchain (34.90 -> 39.38) ---
    s9 = segs["mech_foodchain"]
    t_vk = find_word_time(s9, ["vi", "khuẩn"], 0.22)
    t_lt = find_word_time(s9, ["con", "li"], 0.48)
    t_tom = find_word_time(s9, ["tôm", "ăn"], 0.78)
    cues.extend([
        SfxCue(time=s9["start"] + 0.05, kind="midi", name="ui_pop", params={"pitch_offset": 0}, gain_db=-5.0, label="Magnifier open"),
        SfxCue(time=t_vk, kind="midi", name="ui_pop", params={"pitch_offset": 1}, gain_db=-5.0, label="Phase 1: Bacteria bloom"),
        SfxCue(time=t_lt, kind="midi", name="ui_pop", params={"pitch_offset": 3}, gain_db=-4.8, label="Phase 2: Con li ti nibble"),
        SfxCue(time=t_tom, kind="foley", name="water_bloop_burst", params={"count": 3}, gain_db=-5.2, label="Phase 3: Prawn gulps plankton!"),
        SfxCue(time=t_tom + 0.08, kind="midi", name="sparkle_eyes", params={"count": 3}, gain_db=-4.4, label="Tôm đớp gọn sparkle!"),
    ])

    # --- Seg 10: mech_high_tide (39.45 -> 43.49) ---
    s10 = segs["mech_high_tide"]
    t_mo = find_word_time(s10, ["mở", "cống"], 0.25)
    cues.extend([
        SfxCue(time=t_mo, kind="foley", name="wood_slide", params={"duration": 0.65}, gain_db=-5.0, label="Open sluice board"),
        SfxCue(time=t_mo + 0.2, kind="foley", name="minnaert_water_rush", params={"duration": 2.3, "intensity": 0.58, "pan_start": -0.5, "pan_end": 0.45}, gain_db=-10.2, label="High tide brings baby shrimp"),
        SfxCue(time=t_mo + 1.1, kind="foley", name="water_bloop_burst", params={"count": 4}, gain_db=-5.5, label="Baby shrimp enter pond"),
    ])

    # --- Seg 11: mech_low_tide (43.61 -> 47.96) ---
    s11 = segs["mech_low_tide"]
    t_dat = find_word_time(s11, ["đặt", "lờ"], 0.22)
    cues.extend([
        SfxCue(time=t_dat, kind="foley", name="fabric_swoosh", params={}, gain_db=-5.2, label="Place conical Lờ trap"),
        SfxCue(time=t_dat + 0.25, kind="foley", name="minnaert_water_rush", params={"duration": 1.6, "intensity": 0.55, "pan_start": 0.45, "pan_end": -0.5}, gain_db=-10.2, label="Low tide draws prawns into Lờ"),
        SfxCue(time=45.98, kind="foley", name="water_bloop_burst", params={"count": 5}, gain_db=-4.2, label="Hoist bulging dripping Lờ overhead!"),
        SfxCue(time=46.12, kind="midi", name="sparkle_eyes", params={"count": 3}, gain_db=-4.6, label="Prize catch sparkle!"),
    ])

    # --- Seg 12: mech_cockles (48.00 -> 51.04) ---
    s12 = segs["mech_cockles"]
    t_rai = find_word_time(s12, ["rải", "sò"], 0.55)
    cues.extend([
        SfxCue(time=s12["start"] + 0.35, kind="midi", name="ui_pop", params={"pitch_offset": 1}, gain_db=-5.2, label="Drop mud crabs"),
        SfxCue(time=t_rai, kind="foley", name="water_bloop_burst", params={"count": 6}, gain_db=-4.5, label="Blood cockles splash down"),
        SfxCue(time=t_rai + 0.14, kind="midi", name="ui_pop", params={"pitch_offset": 4}, gain_db=-4.8, label="Pop RẢI SÒ HUYẾT"),
    ])

    # --- Seg 13: balance_hypoxia (51.11 -> 55.34) ---
    s13 = segs["balance_hypoxia"]
    t_oxy = find_word_time(s13, ["ô", "xy"], 0.62)
    twists.append({
        "type": "tape_stop",
        "time": t_oxy - 0.12,
        "stop_dur": 0.18,
        "mute_dur": 0.42,
        "label": "Hypoxia: Lá nhiều quá hút hết ô xy!",
    })
    cues.extend([
        SfxCue(time=s13["start"] + 0.2, kind="foley", name="gentle_leaf_rustle", params={"duration": 1.6}, gain_db=-10.5, label="Excess falling leaves"),
        SfxCue(time=t_oxy, kind="midi", name="comic_uh_oh", params={}, gain_db=0.4, label="Circular Oxygen dial hits red!"),
        SfxCue(time=t_oxy + 0.45, kind="foley", name="water_bloop_burst", params={"count": 5}, gain_db=-4.6, label="Vertical gasping shrimp bubbles"),
    ])

    # --- Seg 14: balance_ratio (55.41 -> 58.68) ---
    s14 = segs["balance_ratio"]
    t_hon = find_word_time(s14, ["hơn", "nửa"], 0.35)
    cues.extend([
        SfxCue(time=55.65, kind="foley", name="soft_whoosh", params={"duration": 0.65, "pan_start": -0.4, "pan_end": 0.4}, gain_db=-8.5, label="Sliding RỪNG | MƯƠNG split divider"),
        SfxCue(time=t_hon, kind="midi", name="bloom_grow", params={}, gain_db=-4.0, label="Balanced >50% forest ratio!"),
        SfxCue(time=t_hon + 0.15, kind="midi", name="ui_pop", params={"pitch_offset": 4}, gain_db=-4.8, label="Pop HƠN NỬA LÀ RỪNG"),
    ])

    # --- Seg 15: value_export (58.75 -> 63.22) ---
    s15 = segs["value_export"]
    t_cam = find_word_time(s15, ["không", "ăn"], 0.05)
    t_thuoc = find_word_time(s15, ["xài", "thuốc"], 0.25)
    cues.extend([
        SfxCue(time=t_cam, kind="foley", name="wood_thud", params={}, gain_db=-5.2, label="Cross out feed (X CÁM)"),
        SfxCue(time=t_thuoc, kind="foley", name="wood_thud", params={}, gain_db=-5.2, label="Cross out chemical (X THUỐC)"),
        # Crisp heavy rubber stamp slam CỘP! right at 60.95s!
        SfxCue(time=60.95, kind="foley", name="wood_thud", params={}, gain_db=-1.8, label="Green SINH THÁI ✓ stamp slams CỘP!"),
        SfxCue(time=61.04, kind="midi", name="kaching_money", params={}, gain_db=-2.2, label="Certified eco-export shimmer!"),
        # Cargo plane flying cleanly across sky (`61.8..63.2s`)!
        SfxCue(time=61.85, kind="foley", name="soft_whoosh", params={"duration": 1.3, "pan_start": -0.75, "pan_end": 0.75}, gain_db=-6.8, label="Cargo plane exporting shrimp overseas"),
    ])

    # --- Seg 16: value_storm (63.27 -> 66.30) ---
    s16 = segs["value_storm"]
    t_bao = find_word_time(s16, ["bão", "vô"], 0.05)
    t_nguyen = find_word_time(s16, ["còn", "nguyên"], 0.82)
    twists.append({
        "type": "dropout",
        "time": t_bao - 0.05,
        "stop_dur": 0.0,
        "mute_dur": 0.36,
        "label": "Storm: Bão vô rừng đỡ sóng trước!",
    })
    cues.extend([
        SfxCue(time=t_bao, kind="foley", name="soft_whoosh", params={"duration": 2.3, "pan_start": -0.7, "pan_end": 0.5}, gain_db=-8.2, label="Coastal storm gusts"),
        SfxCue(time=t_bao + 0.15, kind="foley", name="minnaert_water_rush", params={"duration": 2.4, "intensity": 0.65, "pan_start": -0.6, "pan_end": 0.2}, gain_db=-10.0, label="Crashing storm waves"),
        SfxCue(time=t_nguyen, kind="midi", name="ui_pop", params={"pitch_offset": 4}, gain_db=-4.8, label="Mangrove dike holds firm!"),
    ])

    # --- Seg 17: ending_night (66.35 -> 69.68) ---
    s17 = segs["ending_night"]
    t_lach = find_word_time(s17, ["lách", "cách"], 0.65)
    cues.extend([
        SfxCue(time=s17["start"] + 0.2, kind="midi", name="dreamy_harp", params={}, gain_db=-5.2, label="Starry Cà Mau night calm"),
        SfxCue(time=t_lach, kind="foley", name="flashlight_click", params={}, gain_db=-3.8, label="Clean night ba khía lách!"),
        SfxCue(time=t_lach + 0.22, kind="foley", name="flashlight_click", params={}, gain_db=-3.8, label="Clean night ba khía cách!"),
        SfxCue(time=t_lach + 0.44, kind="foley", name="flashlight_click", params={}, gain_db=-4.6, label="Clean night ba khía echo"),
    ])

    # --- Seg 18: ending_proverb (69.74 -> 75.34, tail to 76.303) ---
    s18 = segs["ending_proverb"]
    t_p1 = find_word_time(s18, ["Lá", "nuôi"], 0.0)
    t_p2 = find_word_time(s18, ["rễ", "giữ"], 0.16)
    t_p3 = find_word_time(s18, ["đất", "người"], 0.34)
    t_hoi = find_word_time(s18, ["hỏi", "bí"], 0.52)
    t_chi = find_word_time(s18, ["chỉ", "rừng"], 0.78)
    cues.extend([
        SfxCue(time=69.74, kind="midi", name="dreamy_harp", params={}, gain_db=-4.5, label="Bright daylight restored sunrise chime!"),
        SfxCue(time=t_p1, kind="midi", name="ui_pop", params={"pitch_offset": 0}, gain_db=-5.0, label="Beat 1: LÁ NUÔI TÔM"),
        SfxCue(time=t_p2, kind="midi", name="ui_pop", params={"pitch_offset": 2}, gain_db=-5.0, label="Beat 2: RỄ GIỮ ĐẤT"),
        SfxCue(time=t_p3, kind="midi", name="ui_pop", params={"pitch_offset": 4}, gain_db=-4.8, label="Beat 3: ĐẤT NUÔI NGƯỜI"),
        SfxCue(time=t_hoi, kind="midi", name="ui_pop", params={"pitch_offset": 2}, gain_db=-4.8, label="Visitor asks BÍ QUYẾT?"),
        SfxCue(time=t_chi, kind="midi", name="bloom_grow", params={}, gain_db=-4.2, label="Ông points to sunlit forest!"),
        SfxCue(time=min(duration - 1.1, s18["end"] + 0.05), kind="midi", name="cheeky_ending", params={}, gain_db=-2.0, label="Warm Mekong daylight finale chord"),
    ])

    cues.sort(key=lambda c: c.time)
    return duration, twists, cues
