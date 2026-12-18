"""Episode 8 Cue Sheet — Prop-Driven Micro-SFX & Crisp Storytelling Mix (Natural Pauses Preserved)."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from audio.cue_sheet import SfxCue, find_word_time

BGM_CONFIG: dict[str, Any] = {
    "bpm": 116,
    "key": "D",
    "mood": "bright_country",
    "seed": 808,
}

VOICE_SPLICES: list[tuple[float, float]] = []
VOICE_PAD_AT: float | None = None


def build_cue_sheet(timestamps_path: Path) -> tuple[float, list[dict[str, Any]], list[SfxCue]]:
    """Build 3 sharp Tape-Stop/Dropout twists & dense Prop-Driven Micro-SFX matching every action in feedback.md."""
    data = json.loads(timestamps_path.read_text(encoding="utf-8"))
    duration = float(data["duration"])
    segs: dict[str, dict[str, Any]] = {s["sceneKey"]: s for s in data["segments"]}

    twists: list[dict[str, Any]] = []
    cues: list[SfxCue] = []

    # --- Seg 00: hook_pig (0.00 -> 2.62) ---
    s0 = segs["hook_pig"]
    t_heo = find_word_time(s0, ["lời", "heo"], 0.56)
    cues.extend([
        SfxCue(time=0.22, kind="midi", name="ui_pop", params={"pitch_offset": 0}, gain_db=-5.0, label="Pop LÀM ĐẬU PHỤ"),
        SfxCue(time=t_heo, kind="midi", name="kaching_money", params={}, gain_db=-2.2, label="Coins rain over pigs!"),
    ])

    # --- Seg 01: grind_boil (3.16 -> 6.12) ---
    s1 = segs["grind_boil"]
    t_xay = find_word_time(s1, ["xay", "đậu"], 0.32)
    t_loc = find_word_time(s1, ["lọc", "nước"], 0.58)
    cues.extend([
        SfxCue(time=s1["start"] + 0.04, kind="midi", name="dreamy_harp", params={}, gain_db=-5.6, label="Quiet pre-dawn sleeping rooster Zzz"),
        SfxCue(time=t_xay, kind="foley", name="wood_crank", params={"duration": 0.95}, gain_db=-5.2, label="Turning stone soy grinder"),
        SfxCue(time=t_loc, kind="foley", name="tiny_water_droplet", params={}, gain_db=-6.4, label="White cloth bag squeezing soy drops"),
        SfxCue(time=t_loc + 0.42, kind="foley", name="water_bloop_burst", params={"count": 4}, gain_db=-5.0, label="Boiling soy cauldron bubbles"),
    ])

    # --- Seg 02: curdle_press (6.54 -> 9.86) ---
    s2 = segs["curdle_press"]
    t_dong = find_word_time(s2, ["đông", "lại"], 0.38)
    t_ep = find_word_time(s2, ["ép", "xuống"], 0.62)
    cues.extend([
        SfxCue(time=s2["start"] + 0.08, kind="foley", name="minnaert_water_rush", params={"duration": 0.95, "intensity": 0.45, "pan_start": 0.25, "pan_end": -0.2}, gain_db=-9.8, label="Red ladle pouring golden sour starter"),
        SfxCue(time=t_dong, kind="midi", name="bloom_grow", params={}, gain_db=-4.5, label="Curds bloom across cauldron!"),
        SfxCue(time=t_ep, kind="foley", name="wood_thud", params={}, gain_db=-4.0, label="Heavy stone press squeezing whey down"),
        SfxCue(time=t_ep + 0.35, kind="foley", name="tiny_water_droplet", params={}, gain_db=-6.8, label="Whey streams dripping off press"),
        SfxCue(time=t_ep + 0.72, kind="midi", name="sparkle_eyes", params={"count": 2}, gain_db=-4.8, label="Snowy-white tofu slabs revealed"),
    ])

    # --- Seg 03: thin_margin (10.34 -> 14.00) — 6-Coin Deduction micro-kengs! ---
    cues.extend([
        SfxCue(time=10.42, kind="midi", name="ui_pop", params={"pitch_offset": 3}, gain_db=-5.0, label="6 gold coins appear"),
        SfxCue(time=11.14, kind="midi", name="ui_pop", params={"pitch_offset": 2}, gain_db=-4.8, label="Coin 1 -> TIỀN ĐẬU"),
        SfxCue(time=11.30, kind="midi", name="ui_pop", params={"pitch_offset": 1}, gain_db=-4.8, label="Coin 2 -> TIỀN ĐẬU"),
        SfxCue(time=11.46, kind="midi", name="ui_pop", params={"pitch_offset": 0}, gain_db=-4.8, label="Coin 3 -> TIỀN ĐẬU"),
        SfxCue(time=11.86, kind="midi", name="ui_pop", params={"pitch_offset": -1}, gain_db=-4.8, label="Coin 4 -> TIỀN CỦI"),
        SfxCue(time=12.04, kind="midi", name="ui_pop", params={"pitch_offset": -2}, gain_db=-4.8, label="Coin 5 -> TIỀN CỦI"),
        SfxCue(time=12.48, kind="midi", name="kaching_money", params={}, gain_db=-5.6, label="1 lonely surviving coin keng!"),
        SfxCue(time=12.82, kind="midi", name="sad_trombone", params={"short": True}, gain_db=-3.8, label="Sad drooping Ông & Bà"),
    ])

    # --- Seg 04: okara_pile (14.48 -> 17.86) — Flies buzzing + sour rot! ---
    s4 = segs["okara_pile"]
    t_chua = find_word_time(s4, ["chua", "hôi"], 0.62)
    cues.extend([
        SfxCue(time=s4["start"] + 0.35, kind="foley", name="wet_dump", params={}, gain_db=-5.2, label="Okara pile mounds beside workshop"),
        SfxCue(time=t_chua - 0.35, kind="foley", name="mosquito_swarm_3d", params={"duration": 1.35, "num_mosquitos": 3}, gain_db=-9.2, label="3 flies buzzing over moldy green okara"),
        SfxCue(time=t_chua, kind="midi", name="comic_boing_ua", params={}, gain_db=-3.8, label="Ông & Bà hold noses!"),
    ])

    # --- Seg 05: raw_bellyache (18.42 -> 22.26) — COMEDY TWIST #1 (TAPE-STOP!) ---
    s5 = segs["raw_bellyache"]
    t_dau_bung = find_word_time(s5, ["cả", "đau"], 0.72)
    twists.append({
        "type": "tape_stop",
        "time": t_dau_bung - 0.14,
        "stop_dur": 0.18,
        "mute_dur": 0.38,
        "label": "Comedy Twist: Bã sống cả chuồng đau bụng!",
    })
    cues.extend([
        SfxCue(time=s5["start"] + 0.35, kind="foley", name="wet_dump", params={}, gain_db=-4.4, label="Bà scoops raw okara into pig trough"),
        SfxCue(time=t_dau_bung - 0.06, kind="midi", name="comic_uh_oh", params={}, gain_db=0.4, label="3 pigs turn toxic green & flip upside down!"),
        SfxCue(time=t_dau_bung + 0.22, kind="midi", name="comic_boing_ua", params={}, gain_db=-2.8, label="Bellyache tumble boing"),
    ])

    # --- Seg 06: cook_mix (22.70 -> 24.77) ---
    s6 = segs["cook_mix"]
    cues.extend([
        SfxCue(time=s6["start"] + 0.15, kind="foley", name="water_bloop_burst", params={"count": 4}, gain_db=-5.0, label="Simmering feed cauldron"),
        SfxCue(time=s6["start"] + 0.75, kind="foley", name="gentle_leaf_rustle", params={"duration": 1.1}, gain_db=-9.5, label="Bran sack pouring & green veggie leaves"),
        SfxCue(time=s6["start"] + 1.15, kind="midi", name="bloom_grow", params={}, gain_db=-4.6, label="Nutritious cooked pig mash"),
    ])

    # --- Seg 07: pigs_profit (25.03 -> 28.12) — Pig inflation boing + feet coin mound! ---
    s7 = segs["pigs_profit"]
    t_tien = find_word_time(s7, ["bán", "tiền"], 0.52)
    cues.extend([
        SfxCue(time=25.25, kind="midi", name="comic_boing_ua", params={}, gain_db=-3.2, label="3 pigs inflate 1.44x big & plump!"),
        SfxCue(time=25.55, kind="midi", name="bloom_grow", params={}, gain_db=-4.4, label="Chubby pig growth shimmer"),
        SfxCue(time=t_tien, kind="midi", name="kaching_money", params={}, gain_db=-1.4, label="Sold empty pen -> golden coin pile at feet!"),
        SfxCue(time=t_tien + 0.26, kind="midi", name="sparkle_eyes", params={"count": 3}, gain_db=-4.4, label="Sparkling coin mound"),
    ])

    # --- Seg 08: greedy_expand (28.62 -> 29.67) — COMEDY TWIST #2 (DROPOUT!) ---
    s8 = segs["greedy_expand"]
    twists.append({
        "type": "dropout",
        "time": s8["start"] - 0.06,
        "stop_dur": 0.0,
        "mute_dur": 0.36,
        "label": "Greedy Twist: Ham quá ông nuôi thêm mấy chuồng!",
    })
    cues.extend([
        SfxCue(time=s8["start"] + 0.08, kind="midi", name="comic_boing_ua", params={}, gain_db=-2.0, label="2nd pigpen pops up!"),
    ])

    # --- Seg 09: manure_ditch (29.69 -> 33.02) ---
    s9 = segs["manure_ditch"]
    t_den = find_word_time(s9, ["đen", "mương"], 0.72)
    cues.extend([
        SfxCue(time=s9["start"] + 0.4, kind="foley", name="wet_dump", params={}, gain_db=-4.2, label="Manure piles + dark runoff into ditch"),
        SfxCue(time=t_den - 0.15, kind="foley", name="water_bloop_burst", params={"count": 4}, gain_db=-4.8, label="Toxic ditch bubbles + 2 dead fish flip belly up"),
        SfxCue(time=t_den + 0.1, kind="midi", name="sad_trombone", params={"short": True}, gain_db=-3.8, label="Polluted black village ditch"),
    ])

    # --- Seg 10: kids_dig_biogas (33.09 -> 35.84) ---
    s10 = segs["kids_dig_biogas"]
    t_ham = find_word_time(s10, ["hầm", "kín"], 0.72)
    cues.extend([
        SfxCue(time=s10["start"] + 0.4, kind="foley", name="wood_thud", params={}, gain_db=-4.6, label="Grandson shovels biogas dome pit"),
        SfxCue(time=t_ham, kind="midi", name="bloom_grow", params={}, gain_db=-4.4, label="Sealed brick biogas dome built!"),
    ])

    # --- Seg 11: biogas_bacteria (35.84 -> 39.39) — Dropping manure pellets + bubbling methane! ---
    s11 = segs["biogas_bacteria"]
    t_khi = find_word_time(s11, ["khí", "đốt"], 0.75)
    cues.extend([
        SfxCue(time=s11["start"] + 0.25, kind="foley", name="wet_dump", params={}, gain_db=-4.6, label="Manure pellets drop down chute into dome"),
        SfxCue(time=37.45, kind="foley", name="water_bloop_burst", params={"count": 6}, gain_db=-4.2, label="Bacteria chomping & bubbling methane gas"),
        SfxCue(time=t_khi, kind="midi", name="ui_pop", params={"pitch_offset": 3}, gain_db=-4.6, label="Pop RA KHÍ ĐỐT!"),
    ])

    # --- Seg 12: blue_flame (39.51 -> 43.09) ---
    s12 = segs["blue_flame"]
    t_lua = find_word_time(s12, ["lửa", "xanh"], 0.42)
    cues.extend([
        SfxCue(time=s12["start"] + 0.2, kind="foley", name="soft_whoosh", params={"duration": 1.1, "pan_start": 0.55, "pan_end": -0.55}, gain_db=-7.2, label="Gas zipping through single cyan pipe to stove"),
        SfxCue(time=t_lua, kind="foley", name="fabric_swoosh", params={}, gain_db=-3.6, label="Electric-blue gas flame roars!"),
        SfxCue(time=42.0, kind="midi", name="kaching_money", params={}, gain_db=-2.8, label="Zero firewood savings!"),
    ])

    # --- Seg 13: cook_tomorrow (43.56 -> 46.00) — Giant `?` pop + bubbling celebration! ---
    s13 = segs["cook_tomorrow"]
    t_chinh = find_word_time(s13, ["chính", "đậu"], 0.46)
    cues.extend([
        SfxCue(time=43.58, kind="midi", name="ui_pop", params={"pitch_offset": 4}, gain_db=-3.8, label="Giant golden '?' pops above thinking Ông & Bà!"),
        SfxCue(time=t_chinh, kind="foley", name="water_bloop_burst", params={"count": 5}, gain_db=-4.6, label="Morning tofu cauldron boils vigorously!"),
        SfxCue(time=t_chinh + 0.14, kind="midi", name="sparkle_eyes", params={"count": 3}, gain_db=-4.4, label="Celebration sparkle!"),
    ])

    # --- Seg 14 & 15: closed_loop (46.50 -> 50.11) & zero_waste (50.57 -> 51.33) ---
    cues.extend([
        SfxCue(time=46.55, kind="midi", name="ui_pop", params={"pitch_offset": -1}, gain_db=-4.8, label="Loop 1: BÃ ĐẬU"),
        SfxCue(time=47.42, kind="midi", name="ui_pop", params={"pitch_offset": 1}, gain_db=-4.8, label="Loop 2: PHÂN"),
        SfxCue(time=48.25, kind="midi", name="ui_pop", params={"pitch_offset": 3}, gain_db=-4.6, label="Loop 3: KHÍ ĐỐT"),
        SfxCue(time=49.35, kind="midi", name="bloom_grow", params={}, gain_db=-4.2, label="Closed loop complete!"),
        SfxCue(time=50.62, kind="midi", name="sparkle_eyes", params={"count": 2}, gain_db=-5.0, label="Zero waste shimmer"),
    ])

    # --- Seg 16: swine_fever (51.42 -> 53.88) — CAUTION TWIST #3 (TAPE-STOP + VIRUS ALERT!) ---
    s16 = segs["swine_fever"]
    twists.append({
        "type": "tape_stop",
        "time": s16["start"] - 0.04,
        "stop_dur": 0.18,
        "mute_dur": 0.42,
        "label": "Caution Twist: Dịch tả chuồng trống trơn!",
    })
    cues.extend([
        SfxCue(time=51.48, kind="foley", name="soft_whoosh", params={"duration": 0.75, "pan_start": 0.4, "pan_end": -0.2}, gain_db=-7.5, label="Purple spiky viruses swoop into pen"),
        SfxCue(time=51.72, kind="midi", name="comic_uh_oh", params={}, gain_db=0.2, label="Swine fever virus alert!"),
        SfxCue(time=52.85, kind="midi", name="sad_trombone", params={"short": True}, gain_db=-4.4, label="Empty pen ghost dissolve"),
    ])

    # --- Seg 17 & 18: carry_tofu (53.93 -> 55.84) & final_wisdom (56.38 -> 59.246) — SEAMLESS LOOP! ---
    cues.extend([
        SfxCue(time=54.0, kind="midi", name="dreamy_harp", params={}, gain_db=-4.8, label="Bright daylight tofu shoulder-pole walk"),
        SfxCue(time=54.68, kind="midi", name="ui_pop", params={"pitch_offset": 2}, gain_db=-5.0, label="Pop GÁNH ĐẬU NUÔI NHÀ!"),
        SfxCue(time=56.45, kind="midi", name="ui_pop", params={"pitch_offset": 3}, gain_db=-5.0, label="Pop ĐỪNG BỎ NGHỀ! (seamless loop)"),
    ])

    cues.sort(key=lambda c: c.time)
    return duration, twists, cues
