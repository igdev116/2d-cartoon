"""Episode 6 Cue Sheet — Vườn – Ao – Chuồng (VAC), Natural Un-Trimmed Voice & Seamless Loop."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from audio.cue_sheet import SfxCue, find_word_time

BGM_CONFIG: dict[str, Any] = {
    "bpm": 118,
    "key": "G",
    "mood": "playful_folk",
    "seed": 606,
}

VOICE_SPLICES: list[tuple[float, float]] = []
VOICE_PAD_AT: float | None = None


def build_cue_sheet(timestamps_path: Path) -> tuple[float, list[dict[str, Any]], list[SfxCue]]:
    """Build 4 crisp BGM Dropouts/Tape-Stops, 3-tier Hero SFX & true Seamless Loop (no long ending chord!)."""
    data = json.loads(timestamps_path.read_text(encoding="utf-8"))
    duration = float(data["duration"])
    segs: dict[str, dict[str, Any]] = {s["sceneKey"]: s for s in data["segments"]}

    twists: list[dict[str, Any]] = []
    cues: list[SfxCue] = []

    # --- Seg 00: hook_dig (0.00 -> 4.03) ---
    s0 = segs["hook_dig"]
    t_khong = find_word_time(s0, ["không", "phải"], 0.25)
    t_dap = find_word_time(s0, ["đắp", "nền"], 0.72)
    cues.extend([
        SfxCue(time=0.35, kind="foley", name="wood_thud", params={}, gain_db=-5.2, label="Shovel scoop 1 digging dry pit"),
        SfxCue(time=t_khong, kind="midi", name="ui_pop", params={"pitch_offset": -1}, gain_db=-4.8, label="Pop X-FISH icon"),
        SfxCue(time=2.05, kind="foley", name="wood_thud", params={}, gain_db=-5.4, label="Shovel scoop 2 building house plinth"),
        SfxCue(time=t_dap, kind="midi", name="ui_pop", params={"pitch_offset": 3}, gain_db=-4.6, label="Pop ĐẮP NỀN NHÀ!"),
    ])

    # --- Seg 01: rain_pond (4.52 -> 8.08) ---
    s1 = segs["rain_pond"]
    t_mua = find_word_time(s1, ["mưa", "xuống"], 0.35)
    t_tha = find_word_time(s1, ["thả", "cá"], 0.78)
    cues.extend([
        SfxCue(time=4.22, kind="midi", name="bloom_grow", params={}, gain_db=-4.6, label="Red-tiled house pops onto plinth"),
        SfxCue(time=t_mua - 0.2, kind="foley", name="minnaert_water_rush", params={"duration": 1.75, "intensity": 0.56, "pan_start": -0.3, "pan_end": 0.3}, gain_db=-10.2, label="Rain shower fills dug pit"),
        SfxCue(time=t_tha, kind="foley", name="water_bloop_burst", params={"count": 5}, gain_db=-4.6, label="Stock fish into fresh pond!"),
        SfxCue(time=t_tha + 0.12, kind="midi", name="ui_pop", params={"pitch_offset": 3}, gain_db=-4.8, label="Pop THẢ CÁ!"),
    ])

    # --- Seg 02: feed_cost (8.56 -> 10.67) ---
    s2 = segs["feed_cost"]
    t_cam = find_word_time(s2, ["cám", "tốn"], 0.5)
    cues.extend([
        SfxCue(time=t_cam - 0.12, kind="midi", name="kaching_money", params={}, gain_db=-2.8, label="Expensive feed coins fly away"),
        SfxCue(time=t_cam + 0.28, kind="midi", name="sad_trombone", params={"short": True}, gain_db=-4.0, label="Feed costs too much"),
    ])

    # --- Seg 03: pig_manure (11.34 -> 15.37) ---
    s3 = segs["pig_manure"]
    t_phan = find_word_time(s3, ["phân", "đầy"], 0.28)
    t_bon = find_word_time(s3, ["bón", "xuống"], 0.72)
    cues.extend([
        SfxCue(time=t_phan, kind="midi", name="ui_pop", params={"pitch_offset": 1}, gain_db=-5.0, label="Spot pigsty manure pile"),
        SfxCue(time=t_bon, kind="foley", name="wet_dump", params={}, gain_db=-4.8, label="Fertilize pond with compost"),
    ])

    # --- Seg 04: food_chain (15.32 -> 20.28) ---
    s4 = segs["food_chain"]
    t_tao = find_word_time(s4, ["tảo", "nuôi"], 0.36)
    t_liti = find_word_time(s4, ["sinh", "vật"], 0.54)
    t_loc = find_word_time(s4, ["há", "miệng"], 0.76)
    cues.extend([
        SfxCue(time=s4["start"] + 0.08, kind="midi", name="ui_pop", params={"pitch_offset": 0}, gain_db=-5.0, label="Process magnifier opens"),
        SfxCue(time=t_tao, kind="midi", name="ui_pop", params={"pitch_offset": 2}, gain_db=-5.0, label="Phase 1: Algae bloom"),
        SfxCue(time=t_liti, kind="midi", name="ui_pop", params={"pitch_offset": 3}, gain_db=-4.8, label="Phase 2: Zooplankton dart in"),
        SfxCue(time=t_loc, kind="foley", name="water_bloop_burst", params={"count": 4}, gain_db=-4.8, label="Phase 3: Silver carp filters all!"),
        SfxCue(time=t_loc + 0.14, kind="midi", name="sparkle_eyes", params={"count": 3}, gain_db=-4.4, label="Clean food chain sparkle"),
    ])

    # --- Seg 05: greedy_dump (20.74 -> 22.49) — TWIST #1 (BGM DROPOUT!) ---
    s5 = segs["greedy_dump"]
    t_do = find_word_time(s5, ["đổ", "thêm"], 0.42)
    twists.append({
        "type": "dropout",
        "time": t_do - 0.1,
        "stop_dur": 0.0,
        "mute_dur": 0.36,
        "label": "Comedy Twist: Ông đổ thêm cả xe phân!",
    })
    cues.extend([
        SfxCue(time=t_do, kind="foley", name="wet_dump", params={}, gain_db=-1.2, label="HERO splash dumping full wheelbarrow!"),
        SfxCue(time=t_do + 0.18, kind="midi", name="comic_boing_ua", params={}, gain_db=-2.0, label="Comic over-dump boing!"),
    ])

    # --- Seg 06: fish_gasp (22.90 -> 25.44) — TWIST #2 (TAPE-STOP!) ---
    s6 = segs["fish_gasp"]
    t_ngoi = find_word_time(s6, ["ngoi", "đầu"], 0.30)
    twists.append({
        "type": "tape_stop",
        "time": s6["start"] - 0.04,
        "stop_dur": 0.18,
        "mute_dur": 0.38,
        "label": "Hypoxia: Cá ngoi đầu đớp không khí!",
    })
    cues.extend([
        SfxCue(time=t_ngoi, kind="midi", name="comic_uh_oh", params={}, gain_db=0.4, label="Oxygen dial drops into crimson red!"),
        SfxCue(time=t_ngoi + 0.38, kind="foley", name="water_bloop_burst", params={"count": 5}, gain_db=-4.4, label="Vertical gasping fish bubbles"),
    ])

    # --- Seg 07 & 08: night_algae (25.44 -> 29.60) & rot_deplete (29.60 -> 33.07) ---
    s7 = segs["night_algae"]
    s8 = segs["rot_deplete"]
    t_dem = find_word_time(s7, ["đêm"], 0.56) - 0.14
    t_can = find_word_time(s8, ["cạn", "hơi"], 0.72)
    cues.extend([
        SfxCue(time=s7["start"] + 0.3, kind="midi", name="ui_pop", params={"pitch_offset": 1}, gain_db=-5.2, label="Pop BAN NGÀY: NHẢ Ô XY"),
        SfxCue(time=t_dem, kind="midi", name="dreamy_harp", params={}, gain_db=-5.4, label="Night falls right on 'ban đêm'!"),
        SfxCue(time=t_dem + 0.45, kind="foley", name="tiny_water_droplet", params={}, gain_db=-7.4, label="Night algae consuming oxygen"),
        SfxCue(time=s8["start"] + 0.4, kind="foley", name="water_bloop_burst", params={"count": 4}, gain_db=-5.4, label="Rotting floor bubbles"),
        SfxCue(time=t_can, kind="midi", name="sad_trombone", params={"short": True}, gain_db=-3.8, label="Pond out of breath before dawn"),
    ])

    # --- Seg 09: rescue_pump (33.02 -> 36.89) ---
    s9 = segs["rescue_pump"]
    t_bom = find_word_time(s9, ["bơm", "nước"], 0.25)
    cues.extend([
        SfxCue(time=t_bom, kind="foley", name="minnaert_water_rush", params={"duration": 2.2, "intensity": 0.62, "pan_start": 0.45, "pan_end": -0.35}, gain_db=-9.4, label="Blue hose pumps fresh oxygenated water"),
        SfxCue(time=t_bom + 1.15, kind="midi", name="bloom_grow", params={}, gain_db=-4.2, label="Oxygen needle recovers to green!"),
    ])

    # --- Seg 10: biogas_in (36.84 -> 41.15) ---
    s10 = segs["biogas_in"]
    t_hoi = find_word_time(s10, ["hôi", "xóm"], 0.44)
    t_ham = find_word_time(s10, ["hầm", "kín"], 0.78)
    cues.extend([
        SfxCue(time=t_hoi, kind="midi", name="comic_boing_ua", params={}, gain_db=-4.0, label="Smelly manure pile gag"),
        SfxCue(time=t_ham - 0.15, kind="foley", name="wood_slide", params={"duration": 0.65}, gain_db=-5.0, label="Channel manure into biogas chute"),
        SfxCue(time=t_ham + 0.15, kind="foley", name="wet_dump", params={}, gain_db=-4.6, label="Manure drops into sealed dome"),
    ])

    # --- Seg 11: biogas_stove (41.10 -> 44.81) ---
    s11 = segs["biogas_stove"]
    t_khi = find_word_time(s11, ["khí", "đốt"], 0.36)
    t_bep = find_word_time(s11, ["bếp", "nấu"], 0.68)
    cues.extend([
        SfxCue(time=s11["start"] + 0.35, kind="foley", name="water_bloop_burst", params={"count": 4}, gain_db=-5.2, label="Bacteria bubbling methane in dome"),
        SfxCue(time=t_khi, kind="foley", name="soft_whoosh", params={"duration": 0.9, "pan_start": 0.35, "pan_end": -0.45}, gain_db=-7.8, label="Gas zipping up yellow pipe"),
        SfxCue(time=t_bep, kind="foley", name="fabric_swoosh", params={}, gain_db=-4.0, label="Blue gas flame ignites!"),
        SfxCue(time=t_bep + 0.12, kind="midi", name="sparkle_eyes", params={"count": 3}, gain_db=-4.4, label="Steaming hot rice pot sparkle"),
    ])

    # --- Seg 12: water_corn (44.76 -> 50.12) ---
    s12 = segs["water_corn"]
    t_tuoi = find_word_time(s12, ["tưới", "ngô"], 0.8)
    cues.extend([
        SfxCue(time=s12["start"] + 0.3, kind="foley", name="minnaert_water_rush", params={"duration": 1.65, "intensity": 0.5, "pan_start": 0.4, "pan_end": -0.45}, gain_db=-10.6, label="Effluent flows to settling pit"),
        SfxCue(time=t_tuoi - 0.35, kind="foley", name="water_bloop_burst", params={"count": 5}, gain_db=-5.2, label="Watering can sprays cornfield"),
        SfxCue(time=t_tuoi, kind="midi", name="bloom_grow", params={}, gain_db=-4.2, label="Corn stalks grow plump golden cobs!"),
    ])

    # --- Seg 13: warn_raw (50.12 -> 52.01) — TWIST #3 (CRISP DROPOUT!) ---
    s13 = segs["warn_raw"]
    twists.append({
        "type": "dropout",
        "time": s13["start"] - 0.04,
        "stop_dur": 0.0,
        "mute_dur": 0.38,
        "label": "Warning: Đừng tưới rau ăn sống nhé!",
    })
    cues.extend([
        SfxCue(time=s13["start"] + 0.06, kind="foley", name="wood_thud", params={}, gain_db=-1.4, label="Stamp KHÔNG TƯỚI RAU SỐNG slams CỘP!"),
        SfxCue(time=s13["start"] + 0.14, kind="midi", name="comic_uh_oh", params={}, gain_db=-0.2, label="Raw veggie safety alert"),
    ])

    # --- Seg 14: grass_carp (52.01 -> 57.93) ---
    s14 = segs["grass_carp"]
    t_nem = find_word_time(s14, ["ném", "xuống"], 0.32)
    t_tram = find_word_time(s14, ["trắm", "ăn"], 0.52)
    cues.extend([
        SfxCue(time=s14["start"] + 0.4, kind="foley", name="gentle_leaf_rustle", params={"duration": 1.3}, gain_db=-10.8, label="Cut lush garden grass"),
        SfxCue(time=t_nem, kind="foley", name="fabric_swoosh", params={}, gain_db=-4.8, label="Ông tosses grass bundle into pond"),
        SfxCue(time=t_tram, kind="foley", name="water_bloop_burst", params={"count": 4}, gain_db=-4.6, label="Grass carp chomps floating grass"),
        SfxCue(time=t_tram + 1.25, kind="midi", name="ui_pop", params={"pitch_offset": 3}, gain_db=-4.8, label="Pop NUÔI CÁ MÈ!"),
    ])

    # --- Seg 15: drain_mud (57.88 -> 61.93) ---
    s15 = segs["drain_mud"]
    t_tat = find_word_time(s15, ["tát", "ao"], 0.05)
    t_bun = find_word_time(s15, ["bùn", "béo"], 0.45)
    t_dap = find_word_time(s15, ["đắp", "gốc"], 0.78)
    cues.extend([
        SfxCue(time=t_tat, kind="foley", name="minnaert_water_rush", params={"duration": 1.35, "intensity": 0.52, "pan_start": 0.0, "pan_end": -0.4}, gain_db=-10.2, label="Annual pond draining"),
        SfxCue(time=t_bun, kind="foley", name="wet_dump", params={}, gain_db=-4.6, label="Scoop glossy black fertile mud"),
        SfxCue(time=t_dap, kind="midi", name="bloom_grow", params={}, gain_db=-4.2, label="Mud fertilizes banana & corn roots!"),
    ])

    # --- Seg 16: back_to_pig (62.66 -> 65.54) ---
    s16 = segs["back_to_pig"]
    t_mang = find_word_time(s16, ["máng", "lợn"], 0.72)
    cues.extend([
        SfxCue(time=s16["start"] + 0.35, kind="foley", name="fabric_swoosh", params={}, gain_db=-5.6, label="Bà tosses banana stalks & potato vines"),
        SfxCue(time=t_mang - 0.15, kind="foley", name="wood_thud", params={}, gain_db=-5.2, label="Veggies land in pig trough"),
        SfxCue(time=t_mang + 0.1, kind="midi", name="sparkle_eyes", params={"count": 3}, gain_db=-4.6, label="Happy pigs munching"),
    ])

    # --- Seg 17: vac_cycle (65.98 -> 68.44) ---
    s17 = segs["vac_cycle"]
    cues.extend([
        SfxCue(time=66.05, kind="midi", name="ui_pop", params={"pitch_offset": 0}, gain_db=-4.8, label="VAC Node 1: VƯỜN"),
        SfxCue(time=66.82, kind="midi", name="ui_pop", params={"pitch_offset": 2}, gain_db=-4.8, label="VAC Node 2: CHUỒNG"),
        SfxCue(time=67.62, kind="midi", name="ui_pop", params={"pitch_offset": 4}, gain_db=-4.5, label="VAC Node 3: AO"),
    ])

    # --- Seg 18: not_auto (68.82 -> 73.98) — TWIST #4 (CRISP TAPE-STOP!) ---
    s18 = segs["not_auto"]
    t_dich = find_word_time(s18, ["dính", "dịch"], 0.65)
    twists.append({
        "type": "tape_stop",
        "time": t_dich - 0.12,
        "stop_dur": 0.18,
        "mute_dur": 0.42,
        "label": "Caution Twist: Lợn dính dịch cả vòng khựng lại!",
    })
    cues.extend([
        SfxCue(time=s18["start"] + 0.1, kind="midi", name="ui_pop", params={"pitch_offset": -2}, gain_db=-4.8, label="Pop KHÔNG TỰ CHẠY!"),
        SfxCue(time=t_dich, kind="midi", name="comic_uh_oh", params={}, gain_db=0.4, label="Sick pig fever alert!"),
        SfxCue(time=t_dich + 0.22, kind="foley", name="wood_thud", params={}, gain_db=-1.6, label="VAC cycle jams to a crimson halt!"),
    ])

    # --- Seg 19: seamless_loop (74.50 -> 77.714) — TRUE SEAMLESS LOOP (NO cheeky_ending dragging tail!) ---
    s19 = segs["seamless_loop"]
    t_ho = find_word_time(s19, ["cái", "hố"], 0.45)
    cues.extend([
        SfxCue(time=74.55, kind="midi", name="dreamy_harp", params={}, gain_db=-4.8, label="Bright daylight homestead reveal"),
        SfxCue(time=t_ho, kind="midi", name="ui_pop", params={"pitch_offset": 3}, gain_db=-4.8, label="Pop TỪ MỘT CÁI HỐ!"),
        # Clean natural ending right at 77.714s (only 0.21s after 'đó...') looping straight into 00:00!
    ])

    cues.sort(key=lambda c: c.time)
    return duration, twists, cues
