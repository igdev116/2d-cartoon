"""Dynamic MIDI BGM engine rendered via FluidSynth + Tape-Stop & Dropout."""

from __future__ import annotations

from pathlib import Path
from typing import Any

import numpy as np
import pretty_midi
import soundfile as sf

from audio.config import BGM_RAW_PATH, GM, SAMPLE_RATE, ensure_stereo, render_midi_to_wav

# C Major Progression: I - V - vi - IV and I - IV - V - I
# Bass roots (MIDI) and triad voicings
CHORD_PROG_A = [
    (36, [60, 64, 67]),  # C
    (43, [59, 62, 67]),  # G
    (45, [60, 64, 69]),  # Am
    (41, [60, 65, 69]),  # F
]
CHORD_PROG_B = [
    (36, [60, 64, 67]),  # C
    (41, [60, 65, 69]),  # F
    (43, [59, 62, 67]),  # G
    (36, [60, 64, 67]),  # C
]


def generate_bgm_midi(
    duration: float,
    midi_path: Path,
    bpm: float = 118.0,
) -> Path:
    """Create a multi-instrument playful 4/4 C-Major MIDI with an ending sting."""
    pm = pretty_midi.PrettyMIDI(initial_tempo=bpm)
    beat = 60.0 / bpm
    bar_dur = 4.0 * beat
    sting_start = max(bar_dur, duration - 0.85)
    total_bars = int(np.ceil(sting_start / bar_dur))

    bass = pretty_midi.Instrument(program=GM["electric_bass_finger"], name="Bass")
    pizz = pretty_midi.Instrument(program=GM["pizzicato_strings"], name="Pizzicato")
    marimba = pretty_midi.Instrument(program=GM["marimba"], name="Marimba")
    guitar = pretty_midi.Instrument(program=GM["acoustic_guitar_nylon"], name="Guitar")
    drums = pretty_midi.Instrument(program=0, is_drum=True, name="Drums")

    for bar_idx in range(total_bars):
        bar_t = bar_idx * bar_dur
        if bar_t >= sting_start - 0.15:
            break

        prog = CHORD_PROG_A if (bar_idx // 4) % 2 == 0 else CHORD_PROG_B
        root, triad = prog[bar_idx % 4]

        # Section-aware arrangement (non-repetitive, airy hook)
        is_hook = bar_t < 4.0
        is_daytime = 4.0 <= bar_t < 24.0
        is_night = 24.0 <= bar_t < 42.6
        is_payoff = 42.6 <= bar_t < 53.8
        is_ending_bars = bar_t >= max(4.0, sting_start - 2.0 * bar_dur)

        # 1. Warm bouncy staccato bassline (simpler in hook)
        if is_hook:
            bass_pattern = [(0.0, 0, 82), (1.5, 7, 74), (2.5, 0, 78)]
        elif bar_idx % 2 == 0:
            bass_pattern = [(0.0, 0, 86), (1.0, 7, 72), (1.5, 0, 80), (2.5, 7, 74), (3.5, 12, 76)]
        else:
            bass_pattern = [(0.0, 0, 88), (0.75, 12, 70), (1.5, 7, 78), (2.0, 0, 82), (3.0, 7, 74)]

        for beat_off, semi, vel in bass_pattern:
            t0 = bar_t + beat_off * beat
            if t0 >= sting_start - 0.05:
                continue
            t1 = min(t0 + 0.24 * beat, sting_start - 0.02)
            bass.notes.append(pretty_midi.Note(velocity=vel, pitch=root + semi, start=t0, end=t1))

        # 2. Sparse syncopated Pizzicato Strings (2-3 plucks/bar; rests in hook & night)
        if is_daytime or is_payoff or (bar_t >= 53.8):
            pizz_beats = [0.5, 2.5] if bar_idx % 2 == 0 else [1.5, 2.75, 3.5]
            for idx, b_off in enumerate(pizz_beats):
                t0 = bar_t + b_off * beat
                if t0 >= sting_start - 0.05:
                    continue
                note_pitch = triad[idx % len(triad)]
                vel = 68 if idx % 2 == 0 else 58
                pizz.notes.append(
                    pretty_midi.Note(velocity=vel, pitch=note_pitch, start=t0, end=min(t0 + 0.22 * beat, sting_start))
                )

        # 3. Gentle Marimba accents (only in Night Harvest for intrigue)
        if is_night:
            marimba_beats = [1.0, 2.5] if bar_idx % 2 == 0 else [0.5, 2.0, 3.5]
            for idx, b_off in enumerate(marimba_beats):
                t0 = bar_t + b_off * beat
                if t0 >= sting_start - 0.05:
                    continue
                pitch = triad[(idx + bar_idx) % len(triad)] + 12
                marimba.notes.append(
                    pretty_midi.Note(velocity=62, pitch=pitch, start=t0, end=min(t0 + 0.20 * beat, sting_start))
                )

        # 4. Light off-beat nylon guitar comping (every 2nd bar in Daytime & Payoff)
        if (is_daytime or is_payoff) and bar_idx % 2 == 1:
            for b_off in (1.5, 3.5):
                t0 = bar_t + b_off * beat
                if t0 >= sting_start - 0.05:
                    continue
                for p in triad:
                    guitar.notes.append(
                        pretty_midi.Note(velocity=48, pitch=p, start=t0, end=min(t0 + 0.18 * beat, sting_start))
                    )

        # 5. Light groove drums (minimal Kick+Hat in hook, drops out in last 2 bars)
        if not is_ending_bars:
            for step in range(8):
                t0 = bar_t + step * 0.5 * beat
                if t0 >= sting_start - 0.05:
                    continue
                t1 = t0 + 0.08
                if is_hook:
                    if step in (0, 4):
                        drums.notes.append(pretty_midi.Note(velocity=68, pitch=36, start=t0, end=t1))
                    if step in (2, 6):
                        drums.notes.append(pretty_midi.Note(velocity=44, pitch=42, start=t0, end=t1))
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

    # Ending Sting in final ~0.85s: drums stop, crisp final C-major chord
    sting_t = min(sting_start, max(0.5, duration - 0.80))
    bass.notes.append(pretty_midi.Note(velocity=92, pitch=36, start=sting_t, end=sting_t + 0.55))
    for p in (60, 64, 67, 72):
        pizz.notes.append(pretty_midi.Note(velocity=88, pitch=p, start=sting_t, end=sting_t + 0.45))
        marimba.notes.append(pretty_midi.Note(velocity=84, pitch=p, start=sting_t, end=sting_t + 0.40))
    drums.notes.append(pretty_midi.Note(velocity=82, pitch=37, start=sting_t, end=sting_t + 0.10))

    pm.instruments.extend([bass, pizz, marimba, guitar, drums])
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
) -> np.ndarray:
    """Generate MIDI BGM, render via FluidSynth, and apply Tape-Stop & Dropouts."""
    mid_out = midi_path or Path("build/bgm_raw.mid")
    wav_out = bgm_raw_path or BGM_RAW_PATH
    generate_bgm_midi(duration, mid_out, bpm=118.0)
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
