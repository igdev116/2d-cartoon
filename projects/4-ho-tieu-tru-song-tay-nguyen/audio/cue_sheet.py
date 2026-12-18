"""Episode 4 Cue Sheet — Hồ tiêu Tây Nguyên: trồng cây muồng đen làm trụ sống."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from audio.cue_sheet import SfxCue, find_word_time

BGM_CONFIG: dict[str, Any] = {
    "bpm": 112,
    "key": "F",
    "mood": "playful_folk",
    "seed": 404,
}

VOICE_SPLICES: list[tuple[float, float]] = []
VOICE_PAD_AT: float | None = None


def build_cue_sheet(timestamps_path: Path) -> tuple[float, list[dict[str, Any]], list[SfxCue]]:
    """Build BGM twist events (Tape-Stop/Dropout) and 3-tier SFX cues synced to Episode 4."""
    data = json.loads(timestamps_path.read_text(encoding="utf-8"))
    duration = float(data["duration"])
    segs: dict[str, dict[str, Any]] = {s["sceneKey"]: s for s in data["segments"]}

    twists: list[dict[str, Any]] = []
    cues: list[SfxCue] = []

    # --- Seg 00: hook_paradox (0.00 -> 4.07) ---
    s0 = segs["hook_paradox"]
    t_trong = find_word_time(s0, ["trồng", "cây"], 0.72)
    cues.extend([
        SfxCue(time=0.25, kind="foley", name="gentle_leaf_rustle", params={"duration": 2.0}, gain_db=-12.0, label="Highland forest breeze"),
        SfxCue(time=t_trong, kind="midi", name="ui_pop", params={"pitch_offset": 2}, gain_db=-5.0, label="Pop TRỒNG RỪNG NUÔI TIÊU"),
        SfxCue(time=t_trong + 0.16, kind="midi", name="dreamy_harp", params={}, gain_db=-5.5, label="Paradox wonder shimmer"),
    ])

    # --- Seg 01: past_concrete (4.14 -> 7.73) ---
    s1 = segs["past_concrete"]
    t_do = find_word_time(s1, ["đổ", "trụ"], 0.25)
    t_phun = find_word_time(s1, ["phun", "sạch"], 0.55)
    cues.extend([
        SfxCue(time=t_do, kind="foley", name="wood_thud", params={}, gain_db=-5.2, label="Concrete pillars dropped"),
        SfxCue(time=t_do + 0.18, kind="midi", name="ui_pop", params={"pitch_offset": -1}, gain_db=-5.5, label="Pop TRỤ BÊ TÔNG"),
        SfxCue(time=t_phun, kind="foley", name="soft_whoosh", params={"duration": 0.75, "pan_start": -0.35, "pan_end": 0.35}, gain_db=-9.5, label="Herbicide bare soil sweep"),
    ])

    # --- Seg 02: past_collapse (7.73 -> 11.26) ---
    s2 = segs["past_collapse"]
    t_nang = find_word_time(s2, ["nắng", "nung"], 0.42)
    cues.extend([
        SfxCue(time=s2["start"] + 0.35, kind="midi", name="sparkle_eyes", params={"count": 2}, gain_db=-5.8, label="Early season berry flush"),
        SfxCue(time=t_nang, kind="foley", name="soft_whoosh", params={"duration": 1.1, "pan_start": 0.3, "pan_end": -0.3}, gain_db=-9.5, label="Blazing heat wave shimmer"),
        SfxCue(time=t_nang + 0.12, kind="midi", name="ui_pop", params={"pitch_offset": -2}, gain_db=-5.2, label="Pop NẮNG NUNG NÓNG RÁT"),
    ])

    # --- Seg 03: past_disease (11.31 -> 15.20) ---
    s3 = segs["past_disease"]
    t_chet = find_word_time(s3, ["chết", "rụi"], 0.72)
    twists.append({
        "type": "dropout",
        "time": t_chet - 0.1,
        "stop_dur": 0.0,
        "mute_dur": 0.4,
        "label": "Collapse: Cả vườn chết rụi sau vài mùa",
    })
    cues.extend([
        SfxCue(time=s3["start"] + 0.08, kind="foley", name="minnaert_water_rush", params={"duration": 2.8, "intensity": 0.45, "pan_start": -0.25, "pan_end": 0.25}, gain_db=-11.5, label="Monsoon rain & waterlogging"),
        SfxCue(time=t_chet, kind="midi", name="sad_trombone", params={"short": True}, gain_db=-0.2, label="Dead pepper grove sad brass"),
    ])

    # --- Seg 04: restore_plant (15.36 -> 19.22) ---
    s4 = segs["restore_plant"]
    t_trong2 = find_word_time(s4, ["trồng", "muồng"], 0.35)
    cues.extend([
        SfxCue(time=s4["start"] + 0.35, kind="foley", name="wood_thud", params={}, gain_db=-5.8, label="Remove concrete pillars"),
        SfxCue(time=t_trong2, kind="midi", name="bloom_grow", params={}, gain_db=-4.2, label="Living muồng đen saplings sprout"),
        SfxCue(time=t_trong2 + 0.2, kind="midi", name="ui_pop", params={"pitch_offset": 3}, gain_db=-5.0, label="Pop TRỤ SỐNG MUỒNG ĐEN"),
    ])

    # --- Seg 05: mech_taproot (19.29 -> 23.59) ---
    s5 = segs["mech_taproot"]
    t_re = find_word_time(s5, ["rễ", "cọc"], 0.14)
    t_hut = find_word_time(s5, ["hút", "nước"], 0.4)
    cues.extend([
        SfxCue(time=t_re, kind="midi", name="ui_pop", params={"pitch_offset": 1}, gain_db=-5.0, label="Pop RỄ CỌC ĂN SÂU"),
        SfxCue(time=t_hut, kind="foley", name="water_bloop_burst", params={"count": 5}, gain_db=-5.2, label="Taproot drawing groundwater"),
        SfxCue(time=s5["end"] - 0.8, kind="foley", name="tiny_water_droplet", params={}, gain_db=-9.5, label="Cool moisture reserve drop"),
    ])

    # --- Seg 06: mech_shade (23.66 -> 27.51) ---
    s6 = segs["mech_shade"]
    t_che = find_word_time(s6, ["che", "nắng"], 0.12)
    t_leo = find_word_time(s6, ["dây", "tiêu"], 0.52)
    cues.extend([
        SfxCue(time=t_che, kind="foley", name="gentle_leaf_rustle", params={"duration": 2.1}, gain_db=-11.5, label="Canopy shade breeze"),
        SfxCue(time=t_leo, kind="midi", name="bloom_grow", params={}, gain_db=-4.8, label="Pepper vine climbs bark"),
    ])

    # --- Seg 07: mech_mulch (27.51 -> 31.06) ---
    s7 = segs["mech_mulch"]
    t_tham = find_word_time(s7, ["thảm", "mục"], 0.35)
    t_giun = find_word_time(s7, ["giun", "đất"], 0.6)
    cues.extend([
        SfxCue(time=s7["start"] + 0.15, kind="foley", name="gentle_leaf_rustle", params={"duration": 1.8}, gain_db=-12.0, label="Muồng leaflets fluttering down"),
        SfxCue(time=t_tham, kind="midi", name="ui_pop", params={"pitch_offset": 2}, gain_db=-5.2, label="Pop THẢM MỤC GIUN XỚI ĐẤT"),
        SfxCue(time=t_giun, kind="foley", name="water_bloop_burst", params={"count": 3}, gain_db=-6.2, label="Earthworms aerating basalt"),
    ])

    # --- Seg 08: mech_microbe (31.04 -> 34.20) ---
    s8 = segs["mech_microbe"]
    t_duoi = find_word_time(s8, ["đánh", "đuổi"], 0.65)
    cues.extend([
        SfxCue(time=s8["start"] + 0.05, kind="midi", name="ui_pop", params={"pitch_offset": 4}, gain_db=-4.8, label="Microbe magnifier open"),
        SfxCue(time=t_duoi, kind="midi", name="sparkle_eyes", params={"count": 4}, gain_db=-4.2, label="Beneficial microbes chase fungus"),
        SfxCue(time=s8["end"] - 0.25, kind="foley", name="soft_whoosh", params={"duration": 0.35, "pan_start": 0.0, "pan_end": 0.35}, gain_db=-10.0, label="Microbe HUD close"),
    ])

    # --- Seg 09: mech_grass (34.28 -> 37.66) ---
    s9 = segs["mech_grass"]
    t_co = find_word_time(s9, ["thảm", "cỏ"], 0.32)
    cues.extend([
        SfxCue(time=t_co, kind="midi", name="bloom_grow", params={}, gain_db=-4.8, label="Low emerald grass sprouts"),
        SfxCue(time=t_co + 0.25, kind="foley", name="gentle_leaf_rustle", params={"duration": 1.4}, gain_db=-12.0, label="Soft grass cover rustle"),
    ])

    # --- Seg 10: balance_risk (37.73 -> 41.31) ---
    s10 = segs["balance_risk"]
    t_ram = find_word_time(s10, ["rậm", "quá"], 0.14)
    twists.append({
        "type": "dropout",
        "time": t_ram - 0.08,
        "stop_dur": 0.0,
        "mute_dur": 0.38,
        "label": "Equilibrium 1: Tán rậm quá thiếu nắng",
    })
    cues.extend([
        SfxCue(time=t_ram, kind="midi", name="comic_uh_oh", params={}, gain_db=-0.8, label="Overgrown dark canopy alert"),
        SfxCue(time=t_ram + 0.3, kind="midi", name="ui_pop", params={"pitch_offset": -2}, gain_db=-5.0, label="Light balance gauge pop"),
    ])

    # --- Seg 11: balance_wrong_cut (41.38 -> 44.55) ---
    s11 = segs["balance_wrong_cut"]
    t_cut = find_word_time(s11, ["tỉa", "cụt"], 0.12)
    t_soc = find_word_time(s11, ["sốc", "chết"], 0.56)
    twists.append({
        "type": "tape_stop",
        "time": t_soc - 0.12,
        "stop_dur": 0.18,
        "mute_dur": 0.42,
        "label": "Equilibrium 2: Tỉa cụt sát thân muồng sốc chết",
    })
    cues.extend([
        SfxCue(time=t_cut, kind="foley", name="axe_chop_fall", params={}, gain_db=-4.2, label="Harsh bald trunk chop"),
        SfxCue(time=t_soc, kind="midi", name="sad_trombone", params={"short": True}, gain_db=0.0, label="Muồng shock wilt"),
    ])

    # --- Seg 12: balance_prune (44.62 -> 48.11) ---
    s12 = segs["balance_prune"]
    t_rong = find_word_time(s12, ["rong", "tỉa"], 0.28)
    t_nang2 = find_word_time(s12, ["nắng", "lọt"], 0.78)
    cues.extend([
        SfxCue(time=s12["start"] + 0.1, kind="foley", name="minnaert_water_rush", params={"duration": 2.2, "intensity": 0.32, "pan_start": -0.2, "pan_end": 0.2}, gain_db=-12.2, label="Gentle pruning-season rain"),
        SfxCue(time=t_rong, kind="foley", name="fabric_swoosh", params={}, gain_db=-5.2, label="Clean branch snip"),
        SfxCue(time=t_nang2, kind="midi", name="sparkle_eyes", params={"count": 3}, gain_db=-4.2, label="Sunbeams enter sweet spot ✓"),
    ])

    # --- Seg 13: balance_return (48.31 -> 51.61) ---
    s13 = segs["balance_return"]
    t_tu = find_word_time(s13, ["tủ", "dưới"], 0.3)
    cues.extend([
        SfxCue(time=s13["start"] + 0.15, kind="foley", name="gentle_leaf_rustle", params={"duration": 0.95}, gain_db=-10.2, label="Pruned branches drop gently"),
        SfxCue(time=t_tu, kind="foley", name="curtain_whoosh_thump", params={}, gain_db=-5.5, label="Branches settle as mulch"),
        SfxCue(time=t_tu + 0.65, kind="midi", name="bloom_grow", params={}, gain_db=-4.8, label="Mulch nourishes roots"),
    ])

    # --- Seg 14: value_export (51.79 -> 55.26) ---
    s14 = segs["value_export"]
    t_thuoc = find_word_time(s14, ["thuốc", "sâu"], 0.1)
    t_ban = find_word_time(s14, ["bán", "nước"], 0.76)
    cues.extend([
        SfxCue(time=t_thuoc, kind="foley", name="wood_thud", params={}, gain_db=-5.2, label="Cross out pesticide bottle"),
        SfxCue(time=t_thuoc + 0.45, kind="midi", name="ui_pop", params={"pitch_offset": 3}, gain_db=-4.8, label="Ruby pepper baskets pop"),
        SfxCue(time=t_ban, kind="midi", name="kaching_money", params={}, gain_db=-1.8, label="Export value ka-ching!"),
    ])

    # --- Seg 15: value_storm (55.26 -> 58.68) ---
    s15 = segs["value_storm"]
    t_bao = find_word_time(s15, ["bão", "tới"], 0.08)
    t_nguyen = find_word_time(s15, ["còn", "nguyên"], 0.78)
    twists.append({
        "type": "dropout",
        "time": t_bao - 0.06,
        "stop_dur": 0.0,
        "mute_dur": 0.36,
        "label": "Storm: Gió bão Tây Nguyên thổi tới",
    })
    cues.extend([
        SfxCue(time=t_bao, kind="foley", name="soft_whoosh", params={"duration": 2.4, "pan_start": -0.65, "pan_end": 0.65}, gain_db=-8.5, label="Highland storm wind gusts"),
        SfxCue(time=t_bao + 0.15, kind="foley", name="minnaert_water_rush", params={"duration": 2.6, "intensity": 0.58, "pan_start": -0.4, "pan_end": 0.4}, gain_db=-10.8, label="Storm rain wall"),
        SfxCue(time=t_nguyen, kind="midi", name="ui_pop", params={"pitch_offset": 4}, gain_db=-4.8, label="Windbreak holds intact!"),
    ])

    # --- Seg 16: ending_poetic (58.75 -> 62.06) ---
    s16 = segs["ending_poetic"]
    t_de = find_word_time(s16, ["dế", "kêu"], 0.6)
    cues.extend([
        SfxCue(time=s16["start"] + 0.2, kind="midi", name="dreamy_harp", params={}, gain_db=-5.2, label="Warm Tây Nguyên twilight calm"),
        SfxCue(time=t_de, kind="foley", name="tiny_water_droplet", params={}, gain_db=-9.8, label="Gentle evening porch serenity"),
    ])

    # --- Seg 17: ending_proverb (62.11 -> 66.96, tail to 67.869) ---
    s17 = segs["ending_proverb"]
    t_p1 = find_word_time(s17, ["Cây", "giữ"], 0.0)
    t_p2 = find_word_time(s17, ["lá", "nuôi"], 0.18)
    t_p3 = find_word_time(s17, ["tiêu", "người"], 0.38)
    cues.extend([
        SfxCue(time=t_p1, kind="midi", name="ui_pop", params={"pitch_offset": 0}, gain_db=-5.2, label="Proverb 1: Cây giữ đất"),
        SfxCue(time=t_p2, kind="midi", name="ui_pop", params={"pitch_offset": 2}, gain_db=-5.2, label="Proverb 2: Lá nuôi tiêu"),
        SfxCue(time=t_p3, kind="midi", name="ui_pop", params={"pitch_offset": 4}, gain_db=-5.0, label="Proverb 3: Tiêu nuôi người"),
        SfxCue(time=min(duration - 1.1, s17["end"] + 0.05), kind="midi", name="cheeky_ending", params={}, gain_db=-2.0, label="Warm resolving folk ending"),
    ])

    cues.sort(key=lambda c: c.time)
    return duration, twists, cues
