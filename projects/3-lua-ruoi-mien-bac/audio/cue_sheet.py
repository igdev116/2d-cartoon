"""Episode 3 Cue Sheet — Ruộng lúa rươi miền Bắc: cả năm chỉ cấy một vụ."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from audio.cue_sheet import SfxCue, find_word_time

BGM_CONFIG: dict[str, Any] = {
    "bpm": 118,
    "key": "D",
    "mood": "groovy_cheeky",
    "seed": 303,
}

VOICE_SPLICES: list[tuple[float, float]] = []
VOICE_PAD_AT: float | None = None


def build_cue_sheet(timestamps_path: Path) -> tuple[float, list[dict[str, Any]], list[SfxCue]]:
    """Build BGM twist events (Tape-Stop/Dropout) and 3-tier SFX cues synced to Episode 3."""
    data = json.loads(timestamps_path.read_text(encoding="utf-8"))
    duration = float(data["duration"])
    segs: dict[str, dict[str, Any]] = {s["sceneKey"]: s for s in data["segments"]}

    twists: list[dict[str, Any]] = []
    cues: list[SfxCue] = []

    # --- Seg 00: hook_plow (0.00 -> 3.86) ---
    s0 = segs["hook_plow"]
    t_chan = find_word_time(s0, ["chặn", "ngay"], 0.72)
    twists.append({
        "type": "dropout",
        "time": t_chan,
        "stop_dur": 0.0,
        "mute_dur": 0.36,
        "label": "Hook: Bà chặn ngay đầu bờ",
    })
    cues.extend([
        SfxCue(time=0.3, kind="foley", name="gentle_leaf_rustle", params={"duration": 1.6}, gain_db=-12.0, label="Northern paddy breeze"),
        SfxCue(time=1.32, kind="foley", name="wood_thud", params={}, gain_db=-6.0, label="Ông picks up wooden plow"),
        SfxCue(time=t_chan - 0.05, kind="foley", name="fabric_swoosh", params={}, gain_db=-4.5, label="Bà leaps in front"),
        SfxCue(time=t_chan, kind="midi", name="comic_boing_ua", params={}, gain_db=-0.5, label="Plow stop comic boing"),
        SfxCue(time=t_chan + 0.14, kind="midi", name="ui_pop", params={"pitch_offset": 2}, gain_db=-5.0, label="Pop KHÔNG CẤY VỤ HAI"),
    ])

    # --- Seg 01: hook_ruoi (3.96 -> 7.70) ---
    s1 = segs["hook_ruoi"]
    t_bac = find_word_time(s1, ["hốt", "bạc"], 0.35)
    t_mot = find_word_time(s1, ["cả", "một"], 0.65)
    cues.extend([
        SfxCue(time=s1["start"] + 0.15, kind="foley", name="soft_whoosh", params={"duration": 0.8, "pan_start": -0.4, "pan_end": 0.4}, gain_db=-10.0, label="Pull back riverside view"),
        SfxCue(time=t_bac, kind="midi", name="sparkle_eyes", params={"count": 3}, gain_db=-4.5, label="Rươi treasure sparkle"),
        SfxCue(time=t_mot, kind="midi", name="ui_pop", params={"pitch_offset": 3}, gain_db=-5.0, label="Pop CẢ NĂM CHỈ 1 VỤ"),
    ])

    # --- Seg 02: setup_cutaway (7.75 -> 11.35) ---
    s2 = segs["setup_cutaway"]
    t_lua = find_word_time(s2, ["đồng", "lúa"], 0.15)
    t_kho = find_word_time(s2, ["kho", "báu"], 0.85)
    cues.extend([
        SfxCue(time=t_lua, kind="midi", name="bloom_grow", params={}, gain_db=-4.8, label="Lush green rice blooms"),
        SfxCue(time=t_kho - 0.05, kind="midi", name="dreamy_harp", params={}, gain_db=-4.5, label="Underground treasure glow"),
        SfxCue(time=t_kho, kind="midi", name="ui_pop", params={"pitch_offset": 4}, gain_db=-5.0, label="Pop KHO BÁU DƯỚI BÙN"),
    ])

    # --- Seg 03: setup_burrows (11.35 -> 14.97) ---
    s3 = segs["setup_burrows"]
    t_ruoi = find_word_time(s3, ["rươi", "cáy"], 0.12)
    cues.extend([
        SfxCue(time=t_ruoi, kind="midi", name="ui_pop", params={"pitch_offset": 1}, gain_db=-5.2, label="Pop RƯƠI & CÁY NGỦ YÊN"),
        SfxCue(time=s3["start"] + 1.4, kind="foley", name="tiny_water_droplet", params={}, gain_db=-9.5, label="Cool burrow water drop"),
    ])

    # --- Seg 04: mech_shade (14.97 -> 18.35) ---
    s4 = segs["mech_shade"]
    t_che = find_word_time(s4, ["tán", "che"], 0.35)
    cues.extend([
        SfxCue(time=s4["start"] + 0.15, kind="foley", name="gentle_leaf_rustle", params={"duration": 2.2}, gain_db=-11.5, label="Lush rice canopy rustle"),
        SfxCue(time=t_che, kind="midi", name="ui_pop", params={"pitch_offset": 2}, gain_db=-5.0, label="Pop LÚA CHE MÁT BÙN"),
    ])

    # --- Seg 05: mech_aerate (18.35 -> 22.44) ---
    s5 = segs["mech_aerate"]
    t_dao = find_word_time(s5, ["đào", "xới"], 0.42)
    t_nuoi = find_word_time(s5, ["thải", "nuôi"], 0.72)
    cues.extend([
        SfxCue(time=t_dao, kind="foley", name="water_bloop_burst", params={"count": 4}, gain_db=-5.5, label="Aerating mud bubbles"),
        SfxCue(time=t_dao + 0.08, kind="midi", name="ui_pop", params={"pitch_offset": 3}, gain_db=-5.0, label="Pop XỚI ĐẤT THẢI MÙN"),
        SfxCue(time=t_nuoi, kind="midi", name="bloom_grow", params={}, gain_db=-4.8, label="Humus feeds rice taller"),
    ])

    # --- Seg 06: mech_rice (22.44 -> 26.18) ---
    s6 = segs["mech_rice"]
    t_gao = find_word_time(s6, ["gạo", "thơm"], 0.2)
    t_phan = find_word_time(s6, ["chẳng", "phân"], 0.75)
    cues.extend([
        SfxCue(time=s6["start"] + 0.05, kind="midi", name="ui_pop", params={"pitch_offset": 1}, gain_db=-5.0, label="Rice magnifier HUD open"),
        SfxCue(time=t_gao, kind="midi", name="sparkle_eyes", params={"count": 4}, gain_db=-4.2, label="Fragrant organic rice glow"),
        SfxCue(time=t_phan, kind="foley", name="wood_thud", params={}, gain_db=-5.2, label="Cross out NPK sack"),
        SfxCue(time=s6["end"] - 0.25, kind="foley", name="soft_whoosh", params={"duration": 0.35, "pan_start": 0.0, "pan_end": 0.3}, gain_db=-10.5, label="Rice HUD exit"),
    ])

    # --- Seg 07: mech_stubble (26.18 -> 30.02) ---
    s7 = segs["mech_stubble"]
    t_dan = find_word_time(s7, ["dẫn", "nước"], 0.5)
    cues.extend([
        SfxCue(time=s7["start"] + 0.2, kind="foley", name="soft_whoosh", params={"duration": 0.7, "pan_start": -0.3, "pan_end": 0.4}, gain_db=-10.0, label="Pan to sluice"),
        SfxCue(time=t_dan - 0.1, kind="foley", name="wood_slide", params={"duration": 0.65}, gain_db=-5.5, label="Lift wooden sluice gate"),
        SfxCue(time=t_dan + 0.12, kind="foley", name="minnaert_water_rush", params={"duration": 1.8, "intensity": 0.52, "pan_start": 0.45, "pan_end": -0.4}, gain_db=-10.5, label="Brackish tide enters paddy"),
    ])

    # --- Seg 08: mech_calendar (30.02 -> 33.75) ---
    s8 = segs["mech_calendar"]
    t_9 = find_word_time(s8, ["tháng", "chín"], 0.2)
    t_10 = find_word_time(s8, ["mười", "mùng"], 0.52)
    t_gio = find_word_time(s8, ["gió", "heo"], 0.74)
    cues.extend([
        SfxCue(time=t_9, kind="midi", name="ui_pop", params={"pitch_offset": 2}, gain_db=-4.8, label="Calendar card 20/9"),
        SfxCue(time=t_10, kind="midi", name="ui_pop", params={"pitch_offset": 5}, gain_db=-4.8, label="Calendar card 5/10"),
        SfxCue(time=t_gio, kind="foley", name="soft_whoosh", params={"duration": 1.1, "pan_start": 0.6, "pan_end": -0.6}, gain_db=-9.5, label="Autumn heo may breeze"),
    ])

    # --- Seg 09: mech_emerge (33.84 -> 37.52) ---
    s9 = segs["mech_emerge"]
    t_ngoi = find_word_time(s9, ["đàn", "rươi"], 0.48)
    cues.extend([
        SfxCue(time=s9["start"] + 0.15, kind="foley", name="minnaert_water_rush", params={"duration": 1.9, "intensity": 0.48, "pan_start": -0.3, "pan_end": 0.3}, gain_db=-11.0, label="Tide swell and ebb"),
        SfxCue(time=t_ngoi, kind="foley", name="water_bloop_burst", params={"count": 6}, gain_db=-4.2, label="Rươi surge up out of mud!"),
        SfxCue(time=t_ngoi + 0.22, kind="midi", name="ui_pop", params={"pitch_offset": 4}, gain_db=-4.8, label="Pop RƯƠI NGOI KÍN RUỘNG"),
    ])

    # --- Seg 10: mech_harvest (37.69 -> 42.16) ---
    s10 = segs["mech_harvest"]
    t_mo = find_word_time(s10, ["mở", "cống"], 0.08)
    t_day = find_word_time(s10, ["đầy", "rổ"], 0.38)
    t_ban = find_word_time(s10, ["bốn", "trăm"], 0.6)
    cues.extend([
        SfxCue(time=t_mo, kind="foley", name="wood_crank", params={"duration": 0.8}, gain_db=-5.5, label="Crank sluice wide open"),
        SfxCue(time=t_mo + 0.25, kind="foley", name="minnaert_water_rush", params={"duration": 2.4, "intensity": 0.65, "pan_start": -0.4, "pan_end": 0.5}, gain_db=-10.2, label="Rushing rươi into săm net"),
        SfxCue(time=t_day, kind="foley", name="curtain_whoosh_thump", params={}, gain_db=-4.8, label="Rươi baskets pop full"),
        SfxCue(time=t_ban, kind="midi", name="kaching_money", params={}, gain_db=-1.5, label="400-500K cash ka-ching!"),
    ])

    # --- Seg 11: twist_strict (42.44 -> 46.31) ---
    s11 = segs["twist_strict"]
    t_thanh = find_word_time(s11, ["thanh", "tra"], 0.12)
    t_mat = find_word_time(s11, ["làm", "mất"], 0.65)
    twists.append({
        "type": "tape_stop",
        "time": t_mat - 0.08,
        "stop_dur": 0.18,
        "mute_dur": 0.4,
        "label": "Twist 1: Làm ẩu là mất trắng ngay",
    })
    cues.extend([
        SfxCue(time=t_thanh, kind="midi", name="ui_pop", params={"pitch_offset": 0}, gain_db=-4.8, label="Inspector badge pop"),
        SfxCue(time=t_mat, kind="midi", name="comic_uh_oh", params={}, gain_db=0.4, label="Strict warning uh-oh!"),
    ])

    # --- Seg 12: twist_chemical (46.29 -> 49.65) ---
    s12 = segs["twist_chemical"]
    t_phun = find_word_time(s12, ["phun", "thuốc"], 0.12)
    t_chet = find_word_time(s12, ["rươi", "chết"], 0.62)
    twists.append({
        "type": "dropout",
        "time": t_chet - 0.08,
        "stop_dur": 0.0,
        "mute_dur": 0.38,
        "label": "Twist 2: Hóa chất rươi chết sạch",
    })
    cues.extend([
        SfxCue(time=t_phun, kind="foley", name="soft_whoosh", params={"duration": 0.75, "pan_start": -0.35, "pan_end": 0.35}, gain_db=-8.5, label="Toxic pesticide spray mist"),
        SfxCue(time=t_chet, kind="midi", name="sad_trombone", params={"short": True}, gain_db=0.2, label="Poisoned rươi sad trombone"),
    ])

    # --- Seg 13: twist_sun (49.66 -> 53.59) ---
    s13 = segs["twist_sun"]
    t_ngu = find_word_time(s13, ["ngủ", "quên"], 0.3)
    t_nang = find_word_time(s13, ["nắng", "gắt"], 0.56)
    t_chay = find_word_time(s13, ["vội", "chạy"], 0.78)
    cues.extend([
        SfxCue(time=s13["start"] + 0.1, kind="foley", name="soft_whoosh", params={"duration": 0.7, "pan_start": 0.45, "pan_end": -0.45}, gain_db=-10.0, label="Pan left to watch-hut"),
        SfxCue(time=t_ngu, kind="midi", name="dreamy_harp", params={}, gain_db=-5.5, label="Ông snoozing peacefully"),
        SfxCue(time=t_nang, kind="midi", name="comic_uh_oh", params={}, gain_db=-2.0, label="Jolts awake in blazing sun!"),
        SfxCue(time=t_chay, kind="foley", name="fabric_swoosh", params={}, gain_db=-5.0, label="Grabs net and sprints"),
    ])

    # --- Seg 14: twist_dive (53.54 -> 57.41) ---
    s14 = segs["twist_dive"]
    t_lan = find_word_time(s14, ["lặn", "sạch"], 0.2)
    t_vot = find_word_time(s14, ["vớt", "vội"], 0.52)
    t_vo = find_word_time(s14, ["vỡ", "bụng"], 0.74)
    twists.append({
        "type": "tape_stop",
        "time": t_vo - 0.14,
        "stop_dur": 0.18,
        "mute_dur": 0.42,
        "label": "Twist 3: Vớt vội làm vỡ bụng nát bét!",
    })
    cues.extend([
        SfxCue(time=t_lan, kind="foley", name="water_bloop_burst", params={"count": 5}, gain_db=-4.0, label="Rươi dive straight into mud!"),
        SfxCue(time=t_vot, kind="foley", name="fabric_swoosh", params={}, gain_db=-4.5, label="Violent scoop lunge"),
        SfxCue(time=t_vo - 0.04, kind="foley", name="wet_dump", params={}, gain_db=1.0, label="BẸP! Rươi splat in net"),
        SfxCue(time=t_vo + 0.08, kind="midi", name="comic_boing_ua", params={}, gain_db=-0.5, label="Comic splat boing"),
    ])

    # --- Seg 15: twist_reaction (57.64 -> 60.83) ---
    s15 = segs["twist_reaction"]
    t_voi = find_word_time(s15, ["vội", "hỏng"], 0.72)
    cues.extend([
        SfxCue(time=s15["start"] + 0.15, kind="foley", name="tiny_water_droplet", params={}, gain_db=-9.5, label="Water dripping from scoop"),
        SfxCue(time=t_voi, kind="midi", name="ui_pop", params={"pitch_offset": -1}, gain_db=-5.0, label="Pop VỘI LÀ HỎNG ĂN"),
    ])

    # --- Seg 16: outro_cycle (60.84 -> 65.07) ---
    s16 = segs["outro_cycle"]
    t_n1 = find_word_time(s16, ["Lúa", "che"], 0.0)
    t_n2 = find_word_time(s16, ["rạ", "nuôi"], 0.28)
    t_n3 = find_word_time(s16, ["rươi", "xới"], 0.5)
    t_n4 = find_word_time(s16, ["bùn", "gạo"], 0.74)
    cues.extend([
        SfxCue(time=t_n1, kind="midi", name="ui_pop", params={"pitch_offset": 0}, gain_db=-5.0, label="Cycle node 1: Lúa che mát"),
        SfxCue(time=t_n2, kind="midi", name="ui_pop", params={"pitch_offset": 2}, gain_db=-5.0, label="Cycle node 2: Rạ nuôi rươi"),
        SfxCue(time=t_n3, kind="midi", name="ui_pop", params={"pitch_offset": 4}, gain_db=-4.8, label="Cycle node 3: Rươi xới bùn"),
        SfxCue(time=t_n4, kind="midi", name="bloom_grow", params={}, gain_db=-4.0, label="Cycle node 4: Bùn trả gạo thơm"),
    ])

    # --- Seg 17: outro_loop (65.34 -> 67.66, tail to 68.357) ---
    s17 = segs["outro_loop"]
    cues.extend([
        SfxCue(time=s17["start"] + 0.25, kind="foley", name="soft_whoosh", params={"duration": 0.9, "pan_start": 0.45, "pan_end": -0.45}, gain_db=-9.5, label="Seamless loop pan left"),
        SfxCue(time=min(duration - 1.05, s17["end"] + 0.05), kind="midi", name="cheeky_ending", params={}, gain_db=-1.5, label="Cheeky loop ending sting"),
    ])

    cues.sort(key=lambda c: c.time)
    return duration, twists, cues
