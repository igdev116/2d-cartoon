"""Dynamic MIDI BGM engine rendered via FluidSynth + Tape-Stop & Dropout."""

from __future__ import annotations

from pathlib import Path
from typing import Any

import numpy as np
import pretty_midi
import soundfile as sf

from audio.config import BGM_RAW_PATH, GM, SAMPLE_RATE, ensure_stereo, render_midi_to_wav

# Major Progressions in C (transposed cleanly via KEY_OFFSETS)
# Bass roots (MIDI) and triad voicings
CHORD_PROG_A = [
    (36, [60, 64, 67]),  # I  (C)
    (43, [59, 62, 67]),  # V  (G)
    (45, [60, 64, 69]),  # vi (Am)
    (41, [60, 65, 69]),  # IV (F)
]
CHORD_PROG_B = [
    (36, [60, 64, 67]),  # I  (C)
    (41, [60, 65, 69]),  # IV (F)
    (43, [59, 62, 67]),  # V  (G)
    (36, [60, 64, 67]),  # I  (C)
]
CHORD_PROG_C = [
    (36, [60, 64, 67]),  # I  (C)
    (45, [60, 64, 69]),  # vi (Am)
    (41, [60, 65, 69]),  # IV (F)
    (43, [59, 62, 67]),  # V  (G)
]
CHORD_PROG_D = [
    (36, [60, 64, 67]),  # I  (C)
    (38, [62, 65, 69]),  # ii (Dm)
    (43, [59, 62, 67]),  # V  (G)
    (36, [60, 64, 67]),  # I  (C)
]
PROGRESSION_PAIRS = [
    (CHORD_PROG_A, CHORD_PROG_B),
    (CHORD_PROG_C, CHORD_PROG_B),
    (CHORD_PROG_A, CHORD_PROG_D),
    (CHORD_PROG_C, CHORD_PROG_D),
]

# Tense / crisis relative-minor progression (used only inside optional `mood_segments` with mood="tense_minor")
CHORD_PROG_MINOR = [
    (45, [57, 60, 64]),  # vi  (Am)
    (41, [57, 60, 65]),  # IV  (F)
    (38, [57, 62, 65]),  # ii  (Dm)
    (40, [59, 62, 64]),  # iii/v suspense
]

# Semitone offsets from C Major (triads kept in warm mid-register; bass folded into C2..B2)
KEY_OFFSETS: dict[str, int] = {
    "C": 0,
    "D": 2,
    "Eb": 3,
    "E": 4,
    "F": 5,
    "G": -5,
    "A": -3,
    "Bb": -2,
}

# Per-episode instrument palettes (all GM programs defined in audio/config.py)
MOOD_INSTRUMENTS: dict[str, dict[str, str]] = {
    "playful_folk": {
        "bass": "electric_bass_finger",
        "lead": "pizzicato_strings",
        "accent": "marimba",
        "comp": "acoustic_guitar_nylon",
    },
    "bright_country": {
        "bass": "acoustic_bass",
        "lead": "marimba",
        "accent": "pizzicato_strings",
        "comp": "acoustic_guitar_nylon",
    },
    "groovy_cheeky": {
        "bass": "electric_bass_finger",
        "lead": "clavinet",
        "accent": "vibraphone",
        "comp": "pizzicato_strings",
    },
}

DEFAULT_BGM_CONFIG: dict[str, Any] = {
    "bpm": 118.0,
    "key": "C",
    "mood": "playful_folk",
    "seed": 1,
    "sections": None,
    "mood_segments": None,
}


def resolve_bgm_config(bgm_config: dict[str, Any] | None = None) -> dict[str, Any]:
    """Merge optional per-episode BGM_CONFIG with safe defaults."""
    cfg = dict(DEFAULT_BGM_CONFIG)
    if bgm_config:
        cfg.update(bgm_config)
    cfg["bpm"] = float(cfg.get("bpm", 118.0))
    key = str(cfg.get("key", "C"))
    cfg["key"] = key if key in KEY_OFFSETS else "C"
    mood = str(cfg.get("mood", "playful_folk"))
    cfg["mood"] = mood if mood in MOOD_INSTRUMENTS else "playful_folk"
    cfg["seed"] = max(1, int(cfg.get("seed", 1)))
    raw_ms = cfg.get("mood_segments")
    cfg["mood_segments"] = list(raw_ms) if isinstance(raw_ms, (list, tuple)) and raw_ms else None
    return cfg


def _get_mood_segment(bar_t: float, mood_segments: list[dict[str, Any]] | None) -> str | None:
    if not mood_segments:
        return None
    for seg in mood_segments:
        s = float(seg.get("start", 0.0))
        e = float(seg.get("end", 1e9))
        if s <= bar_t < e:
            return str(seg.get("mood", "bright"))
    return None


def generate_bgm_midi(
    duration: float,
    midi_path: Path,
    bpm: float = 118.0,
    key: str = "C",
    mood: str = "playful_folk",
    seed: int = 1,
    sections: list[float] | tuple[float, ...] | None = None,
    mood_segments: list[dict[str, Any]] | None = None,
) -> Path:
    """Create a multi-instrument playful 4/4 MIDI with per-episode key/mood/seed, optional mood_segments & ending sting."""
    pm = pretty_midi.PrettyMIDI(initial_tempo=bpm)
    beat = 60.0 / bpm
    bar_dur = 4.0 * beat
    sting_start = max(bar_dur, duration - 0.85)
    total_bars = int(np.ceil(sting_start / bar_dur))

    semi_offset = KEY_OFFSETS.get(key, 0)
    inst_map = MOOD_INSTRUMENTS.get(mood, MOOD_INSTRUMENTS["playful_folk"])
    seed_idx = max(0, int(seed) - 1)
    prog_a, prog_b = PROGRESSION_PAIRS[seed_idx % len(PROGRESSION_PAIRS)]

    if sections and len(sections) >= 4:
        s_hook, s_mid1, s_mid2, s_payoff = (float(sections[0]), float(sections[1]), float(sections[2]), float(sections[3]))
    else:
        s_hook = min(3.6, duration * 0.08)
        s_mid1 = duration * 0.35
        s_mid2 = duration * 0.63
        s_payoff = duration * 0.80

    bass = pretty_midi.Instrument(program=GM[inst_map["bass"]], name="Bass")
    lead = pretty_midi.Instrument(program=GM[inst_map["lead"]], name="Lead")
    accent = pretty_midi.Instrument(program=GM[inst_map["accent"]], name="Accent")
    comp = pretty_midi.Instrument(program=GM[inst_map["comp"]], name="Comp")
    drums = pretty_midi.Instrument(program=0, is_drum=True, name="Drums")

    lead_vel_scale = 0.84 if inst_map["lead"] == "clavinet" else 1.0
    accent_vel_scale = 0.90 if inst_map["accent"] == "vibraphone" else 1.0
    comp_vel_scale = 0.88 if inst_map["comp"] == "pizzicato_strings" else 1.0

    for bar_idx in range(total_bars):
        bar_t = bar_idx * bar_dur
        if bar_t >= sting_start - 0.15:
            break

        # Section-aware arrangement (non-repetitive, airy hook in first 3-4s)
        is_hook = bar_t < s_hook
        seg_mood = None if is_hook else _get_mood_segment(bar_t, mood_segments)
        is_tense = seg_mood == "tense_minor"
        is_daytime = (s_hook <= bar_t < s_mid1) and not is_tense
        is_night = (s_mid1 <= bar_t < s_mid2) and not is_tense
        is_payoff = (s_mid2 <= bar_t < s_payoff) and not is_tense
        is_ending_bars = bar_t >= max(s_hook, sting_start - 2.0 * bar_dur)

        if is_tense:
            base_root, base_triad = CHORD_PROG_MINOR[bar_idx % len(CHORD_PROG_MINOR)]
        else:
            prog = prog_a if (bar_idx // 4) % 2 == 0 else prog_b
            base_root, base_triad = prog[bar_idx % 4]
        root = base_root if semi_offset == 0 else 36 + ((base_root - 36 + semi_offset) % 12)
        triad = [p + semi_offset for p in base_triad]

        # 1. Warm bouncy staccato bassline (airy in hook; sparse suspenseful pulse in tense_minor)
        if is_hook:
            bass_pattern = [(0.0, 0, 80), (1.5, 7, 72), (2.5, 0, 76)]
        elif is_tense:
            bass_pattern = [(0.0, 0, 82), (2.0, 7, 68), (3.0, 0, 74)]
        elif (bar_idx + seed_idx) % 2 == 0:
            bass_pattern = [(0.0, 0, 86), (1.0, 7, 72), (1.5, 0, 80), (2.5, 7, 74), (3.5, 12, 76)]
        else:
            bass_pattern = [(0.0, 0, 88), (0.75, 12, 70), (1.5, 7, 78), (2.0, 0, 82), (3.0, 7, 74)]

        for beat_off, semi, vel in bass_pattern:
            t0 = bar_t + beat_off * beat
            if t0 >= sting_start - 0.05:
                continue
            t1 = min(t0 + (0.34 if is_tense else 0.24) * beat, sting_start - 0.02)
            bass.notes.append(pretty_midi.Note(velocity=vel, pitch=root + semi, start=t0, end=t1))

        # 2. Sparse syncopated Lead voice (rests in hook, middle intrigue & tense_minor sections)
        if not is_tense and (is_daytime or is_payoff or (bar_t >= s_payoff)):
            if seed_idx % 2 == 0:
                lead_beats = [0.5, 2.5] if bar_idx % 2 == 0 else [1.5, 2.75, 3.5]
            else:
                lead_beats = [0.5, 1.75, 3.0] if bar_idx % 2 == 0 else [1.0, 2.5]
            for idx, b_off in enumerate(lead_beats):
                t0 = bar_t + b_off * beat
                if t0 >= sting_start - 0.05:
                    continue
                note_pitch = triad[(idx + seed_idx) % len(triad)]
                vel = int((68 if idx % 2 == 0 else 58) * lead_vel_scale)
                lead.notes.append(
                    pretty_midi.Note(velocity=vel, pitch=note_pitch, start=t0, end=min(t0 + 0.22 * beat, sting_start))
                )

        # 3. Gentle Accent voice (middle intrigue OR sparse minor plucks during tense_minor)
        if is_tense:
            for idx, b_off in enumerate((0.5, 2.5)):
                t0 = bar_t + b_off * beat
                if t0 >= sting_start - 0.05:
                    continue
                pitch = triad[(idx + bar_idx) % len(triad)]
                vel = int(54 * accent_vel_scale)
                accent.notes.append(
                    pretty_midi.Note(velocity=vel, pitch=pitch, start=t0, end=min(t0 + 0.24 * beat, sting_start))
                )
        elif is_night:
            if seed_idx % 2 == 0:
                accent_beats = [1.0, 2.5] if bar_idx % 2 == 0 else [0.5, 2.0, 3.5]
            else:
                accent_beats = [0.5, 2.25] if bar_idx % 2 == 0 else [1.0, 2.5, 3.5]
            for idx, b_off in enumerate(accent_beats):
                t0 = bar_t + b_off * beat
                if t0 >= sting_start - 0.05:
                    continue
                pitch = triad[(idx + bar_idx + seed_idx) % len(triad)] + 12
                vel = int(62 * accent_vel_scale)
                accent.notes.append(
                    pretty_midi.Note(velocity=vel, pitch=pitch, start=t0, end=min(t0 + 0.20 * beat, sting_start))
                )

        # 4. Light off-beat Comping (every 2nd bar in bright Daytime & Payoff; silent in tense_minor)
        if not is_tense and (is_daytime or is_payoff) and bar_idx % 2 == 1:
            for b_off in (1.5, 3.5):
                t0 = bar_t + b_off * beat
                if t0 >= sting_start - 0.05:
                    continue
                vel = int(48 * comp_vel_scale)
                for p in triad:
                    comp.notes.append(
                        pretty_midi.Note(velocity=vel, pitch=p, start=t0, end=min(t0 + 0.18 * beat, sting_start))
                    )

        # 5. Light groove drums (minimal Kick+Hat in hook, muted rim pulse in tense_minor, drops out in last 2 bars)
        if not is_ending_bars:
            for step in range(8):
                t0 = bar_t + step * 0.5 * beat
                if t0 >= sting_start - 0.05:
                    continue
                t1 = t0 + 0.08
                if is_hook:
                    if step in (0, 4):
                        drums.notes.append(pretty_midi.Note(velocity=66, pitch=36, start=t0, end=t1))
                    if step in (2, 6):
                        drums.notes.append(pretty_midi.Note(velocity=42, pitch=42, start=t0, end=t1))
                elif is_tense:
                    if step in (0, 4):
                        drums.notes.append(pretty_midi.Note(velocity=64, pitch=36, start=t0, end=t1))
                    if step == 6:
                        drums.notes.append(pretty_midi.Note(velocity=52, pitch=37, start=t0, end=t1))
                    elif step in (2, 4):
                        drums.notes.append(pretty_midi.Note(velocity=38, pitch=42, start=t0, end=t1))
                else:
                    if step in (0, 3, 4):
                        drums.notes.append(pretty_midi.Note(velocity=74 if step == 0 else 62, pitch=36, start=t0, end=t1))
                    if step in (2, 6):
                        drum_p = 37 if (is_night or bar_idx % 2 == 0) else 38
                        drums.notes.append(pretty_midi.Note(velocity=60 if is_night else 66, pitch=drum_p, start=t0, end=t1))
                    if step == 7 and bar_idx % 4 == 3:
                        drums.notes.append(pretty_midi.Note(velocity=52, pitch=46, start=t0, end=t0 + 0.14))
                    elif step % 2 == 0:
                        drums.notes.append(pretty_midi.Note(velocity=48, pitch=42, start=t0, end=t1))

    # Ending Sting in final ~0.85s: drums stop, crisp final tonic major chord
    sting_t = min(sting_start, max(0.5, duration - 0.80))
    sting_root = 36 if semi_offset == 0 else 36 + (semi_offset % 12)
    bass.notes.append(pretty_midi.Note(velocity=92, pitch=sting_root, start=sting_t, end=sting_t + 0.55))
    for p in (60, 64, 67, 72):
        tp = p + semi_offset
        lead.notes.append(pretty_midi.Note(velocity=int(88 * lead_vel_scale), pitch=tp, start=sting_t, end=sting_t + 0.45))
        accent.notes.append(pretty_midi.Note(velocity=int(84 * accent_vel_scale), pitch=tp, start=sting_t, end=sting_t + 0.40))
    drums.notes.append(pretty_midi.Note(velocity=82, pitch=37, start=sting_t, end=sting_t + 0.10))

    pm.instruments.extend([bass, lead, accent, comp, drums])
    midi_path.parent.mkdir(parents=True, exist_ok=True)
    pm.write(str(midi_path))
    return midi_path


def _apply_tape_stop_and_dropouts(
    audio: np.ndarray,
    sr: int,
    twist_events: list[dict[str, Any]],
    duration: float,
) -> np.ndarray:
    """Apply Comedy Tape-Stop (1.0x -> 0.05x speed ramp) and clean BGM Dropouts."""
    out = audio.copy()
    n_total = out.shape[0]
    fade_out_n = int(sr * 0.012)
    fade_in_n = int(sr * 0.025)

    for ev in twist_events:
        t_ev = float(ev["time"])
        ev_type = ev["type"]
        mute_n = int(sr * float(ev.get("mute_dur", 0.45)))

        if ev_type == "tape_stop":
            stop_dur = float(ev.get("stop_dur", 0.20))
            stop_n = max(64, int(sr * stop_dur))
            start_idx = max(0, min(int(t_ev * sr), n_total - stop_n - 1))
            # Smoothly decelerating speed curve 1.0 -> 0.05
            u = np.linspace(0.0, 1.0, stop_n, dtype=np.float64)
            speeds = 1.0 - 0.95 * (u ** 1.35)
            src_offsets = np.cumsum(speeds)
            src_offsets = src_offsets - src_offsets[0]
            # Scale slightly if needed so it stays well within buffer
            max_src = max(1, min(stop_n, n_total - start_idx - 1))
            if src_offsets[-1] > max_src:
                src_offsets *= max_src / src_offsets[-1]

            src_slice = out[start_idx : start_idx + max_src + 1]
            idx_grid = np.arange(src_slice.shape[0], dtype=np.float64)
            stopped = np.zeros((stop_n, 2), dtype=np.float32)
            for ch in range(2):
                stopped[:, ch] = np.interp(src_offsets, idx_grid, src_slice[:, ch]).astype(np.float32)
            # Gentle tail fade over final 20% of tape stop
            tail_n = max(16, stop_n // 5)
            stopped[-tail_n:] *= np.linspace(1.0, 0.0, tail_n, dtype=np.float32)[:, None]
            out[start_idx : start_idx + stop_n] = stopped
            mute_start = start_idx + stop_n
        else:
            mute_start = max(0, min(int(t_ev * sr), n_total - 1))
            pre_n = min(fade_out_n, mute_start)
            if pre_n > 0:
                out[mute_start - pre_n : mute_start] *= np.linspace(1.0, 0.0, pre_n, dtype=np.float32)[:, None]

        mute_end = min(n_total, mute_start + mute_n)
        if mute_end > mute_start:
            out[mute_start:mute_end] = 0.0
        post_n = min(fade_in_n, n_total - mute_end)
        if post_n > 0:
            out[mute_end : mute_end + post_n] *= np.linspace(0.0, 1.0, post_n, dtype=np.float32)[:, None]

    # Smooth 0.8s ending fade-out at the very end
    end_fade_n = min(int(sr * 0.8), n_total)
    if end_fade_n > 0:
        out[-end_fade_n:] *= np.linspace(1.0, 0.05, end_fade_n, dtype=np.float32)[:, None]
    out[-min(int(sr * 0.08), n_total) :] *= np.linspace(1.0, 0.0, min(int(sr * 0.08), n_total), dtype=np.float32)[:, None]
    return out


def build_bgm_track(
    duration: float,
    sf2_path: Path,
    twist_events: list[dict[str, Any]],
    sr: int = SAMPLE_RATE,
    midi_path: Path | None = None,
    bgm_raw_path: Path | None = None,
    bgm_config: dict[str, Any] | None = None,
) -> np.ndarray:
    """Generate MIDI BGM, render via FluidSynth, and apply Tape-Stop & Dropouts."""
    cfg = resolve_bgm_config(bgm_config)
    mid_out = midi_path or Path("build/bgm_raw.mid")
    wav_out = bgm_raw_path or BGM_RAW_PATH
    generate_bgm_midi(
        duration,
        mid_out,
        bpm=cfg["bpm"],
        key=cfg["key"],
        mood=cfg["mood"],
        seed=cfg["seed"],
        sections=cfg.get("sections"),
        mood_segments=cfg.get("mood_segments"),
    )
    render_midi_to_wav(mid_out, wav_out, sf2_path, sample_rate=sr, gain=0.75)

    raw_audio, raw_sr = sf.read(wav_out, dtype="float32")
    if raw_sr != sr:
        raise RuntimeError(f"Expected {sr} Hz from FluidSynth, got {raw_sr} Hz")

    stereo = ensure_stereo(raw_audio)
    target_n = int(round(duration * sr))
    if stereo.shape[0] < target_n:
        pad = np.zeros((target_n - stereo.shape[0], 2), dtype=np.float32)
        stereo = np.vstack([stereo, pad])
    else:
        stereo = stereo[:target_n]

    return _apply_tape_stop_and_dropouts(stereo, sr, twist_events, duration)
