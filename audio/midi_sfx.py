"""Cartoon Musical SFX rendered via pretty_midi + FluidSynth with disk caching."""

from __future__ import annotations

import hashlib
import json
from pathlib import Path
from typing import Any

import numpy as np
import pretty_midi
import soundfile as sf

from audio.config import (
    GM,
    SAMPLE_RATE,
    SFX_CACHE_DIR,
    apply_edge_fades,
    ensure_stereo,
    normalize_peak,
    render_midi_to_wav,
)


def _trim_silence(audio: np.ndarray, sr: int, threshold_db: float = -55.0, tail_pad_ms: float = 40.0) -> np.ndarray:
    """Trim trailing near-silence after FluidSynth reverb tail."""
    if audio.size == 0:
        return audio
    amp = np.max(np.abs(audio), axis=1) if audio.ndim == 2 else np.abs(audio)
    thresh = 10.0 ** (threshold_db / 20.0)
    active = np.where(amp > thresh)[0]
    if active.size == 0:
        return audio[: int(sr * 0.1)]
    end_idx = min(audio.shape[0], int(active[-1]) + int(sr * tail_pad_ms / 1000.0))
    return audio[:end_idx]


def _render_cached(
    key_name: str,
    params: dict[str, Any],
    sf2_path: Path,
    builder_fn: Any,
    sr: int = SAMPLE_RATE,
) -> np.ndarray:
    """Render a MIDI SFX through FluidSynth or load from build/sfx_cache/."""
    SFX_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    digest = hashlib.md5(json.dumps(params, sort_keys=True).encode("utf-8")).hexdigest()[:8]
    wav_path = SFX_CACHE_DIR / f"{key_name}_{digest}.wav"
    mid_path = SFX_CACHE_DIR / f"{key_name}_{digest}.mid"

    if not wav_path.is_file():
        pm = builder_fn(**params)
        pm.write(str(mid_path))
        render_midi_to_wav(mid_path, wav_path, sf2_path, sample_rate=sr, gain=0.95)

    audio, raw_sr = sf.read(wav_path, dtype="float32")
    if raw_sr != sr:
        raise RuntimeError(f"Expected {sr}Hz in {wav_path}, got {raw_sr}Hz")
    stereo = ensure_stereo(audio)
    trimmed = _trim_silence(stereo, sr)
    faded = apply_edge_fades(trimmed, sr=sr, fade_in_ms=15.0, fade_out_ms=20.0)
    return normalize_peak(faded, target_dbfs=-3.0)


def _build_ui_pop(pitch_offset: int = 0) -> pretty_midi.PrettyMIDI:
    pm = pretty_midi.PrettyMIDI(initial_tempo=120.0)
    marimba = pretty_midi.Instrument(program=GM["marimba"])
    wood = pretty_midi.Instrument(program=GM["woodblock"])
    offset = int(np.clip(pitch_offset, -4, 4))
    marimba.notes.append(pretty_midi.Note(velocity=96, pitch=70 + offset, start=0.0, end=0.075))
    wood.notes.append(pretty_midi.Note(velocity=68, pitch=74 + offset, start=0.0, end=0.045))
    pm.instruments.extend([marimba, wood])
    return pm


def _build_sad_trombone(short: bool = False) -> pretty_midi.PrettyMIDI:
    pm = pretty_midi.PrettyMIDI(initial_tempo=100.0)
    tb = pretty_midi.Instrument(program=GM["trombone"])
    notes = [(62, 0.0, 0.22), (61, 0.24, 0.46), (60, 0.48, 0.70), (59, 0.72, 1.15 if short else 1.50)]
    if short:
        notes = [(62, 0.0, 0.16), (61, 0.17, 0.33), (60, 0.34, 0.50), (59, 0.51, 1.00)]
    for pitch, s, e in notes:
        tb.notes.append(pretty_midi.Note(velocity=105, pitch=pitch, start=s, end=e))

    # MIDI Pitch Bend on the final note: slide down -2 semitones + light vibrato
    last_s, last_e = notes[-1][1], notes[-1][2]
    n_steps = 28
    for i in range(n_steps):
        frac = i / (n_steps - 1)
        t = last_s + frac * (last_e - last_s)
        bend_semi = -2.0 * (frac ** 1.1) + 0.18 * np.sin(2.0 * np.pi * 5.5 * (t - last_s)) * frac
        bend_val = int(np.clip(bend_semi * 4096.0, -8192, 8191))
        tb.pitch_bends.append(pretty_midi.PitchBend(pitch=bend_val, time=t))
    tb.pitch_bends.append(pretty_midi.PitchBend(pitch=0, time=last_e + 0.02))
    pm.instruments.append(tb)
    return pm


def _build_dreamy_harp() -> pretty_midi.PrettyMIDI:
    pm = pretty_midi.PrettyMIDI(initial_tempo=120.0)
    harp = pretty_midi.Instrument(program=GM["orchestral_harp"])
    # Sustain pedal on (CC64 = 127)
    harp.control_changes.append(pretty_midi.ControlChange(number=64, value=127, time=0.0))
    # 12-note Cmaj9 upward arpeggio, 28ms apart
    cmaj9 = [48, 52, 55, 59, 62, 64, 67, 71, 74, 76, 79, 83]
    for i, pitch in enumerate(cmaj9):
        t0 = i * 0.028
        harp.notes.append(pretty_midi.Note(velocity=82 + i * 2, pitch=pitch, start=t0, end=t0 + 0.90))
    harp.control_changes.append(pretty_midi.ControlChange(number=64, value=0, time=1.30))
    pm.instruments.append(harp)
    return pm


def _build_kaching_money() -> pretty_midi.PrettyMIDI:
    pm = pretty_midi.PrettyMIDI(initial_tempo=120.0)
    glock = pretty_midi.Instrument(program=GM["glockenspiel"])
    bells = pretty_midi.Instrument(program=GM["tubular_bells"])
    # Fast B5 -> E6 (45ms apart) + metallic shimmer
    glock.notes.append(pretty_midi.Note(velocity=118, pitch=83, start=0.0, end=0.18))
    glock.notes.append(pretty_midi.Note(velocity=124, pitch=88, start=0.045, end=0.65))
    bells.notes.append(pretty_midi.Note(velocity=110, pitch=71, start=0.0, end=0.25))
    bells.notes.append(pretty_midi.Note(velocity=118, pitch=76, start=0.045, end=0.75))
    glock.notes.append(pretty_midi.Note(velocity=92, pitch=95, start=0.09, end=0.55))
    pm.instruments.extend([glock, bells])
    return pm


def _build_sparkle_eyes(count: int = 10) -> pretty_midi.PrettyMIDI:
    pm = pretty_midi.PrettyMIDI(initial_tempo=120.0)
    celesta = pretty_midi.Instrument(program=GM["celesta"])
    vibe = pretty_midi.Instrument(program=GM["vibraphone"])
    pentatonic = [84, 86, 88, 91, 93, 96, 98, 100, 103, 105]
    n = max(4, min(int(count), len(pentatonic)))
    t = 0.0
    dt = 0.085
    for i in range(n):
        vel = int(np.clip(76 + i * 5, 70, 122))
        p = pentatonic[i]
        celesta.notes.append(pretty_midi.Note(velocity=vel, pitch=p, start=t, end=t + 0.35))
        if i % 2 == 0:
            vibe.notes.append(pretty_midi.Note(velocity=max(60, vel - 12), pitch=p - 12, start=t, end=t + 0.45))
        t += dt
        dt = max(0.032, dt * 0.86)
    pm.instruments.extend([celesta, vibe])
    return pm


def _build_comic_uh_oh() -> pretty_midi.PrettyMIDI:
    pm = pretty_midi.PrettyMIDI(initial_tempo=120.0)
    bassoon = pretty_midi.Instrument(program=GM["bassoon"])
    pizz = pretty_midi.Instrument(program=GM["pizzicato_strings"])
    # Diminished 4th drop: G3 -> D3
    bassoon.notes.append(pretty_midi.Note(velocity=106, pitch=55, start=0.0, end=0.14))
    bassoon.notes.append(pretty_midi.Note(velocity=112, pitch=50, start=0.18, end=0.45))
    pizz.notes.append(pretty_midi.Note(velocity=95, pitch=55, start=0.0, end=0.12))
    pizz.notes.append(pretty_midi.Note(velocity=100, pitch=50, start=0.18, end=0.40))
    pm.instruments.extend([bassoon, pizz])
    return pm


def _build_comic_boing_ua() -> pretty_midi.PrettyMIDI:
    pm = pretty_midi.PrettyMIDI(initial_tempo=120.0)
    sb = pretty_midi.Instrument(program=GM["synth_bass_1"])
    wood = pretty_midi.Instrument(program=GM["woodblock"])
    sb.notes.append(pretty_midi.Note(velocity=118, pitch=48, start=0.0, end=0.32))
    wood.notes.append(pretty_midi.Note(velocity=110, pitch=84, start=0.0, end=0.06))
    # Rapid +12 semitone upward bend + damped oscillation (FluidSynth default bend range +-2 semis,
    # so set RPN 0,0 to 12 semitones via CC 101=0, CC 100=0, CC 6=12)
    sb.control_changes.extend(
        [
            pretty_midi.ControlChange(number=101, value=0, time=0.0),
            pretty_midi.ControlChange(number=100, value=0, time=0.0),
            pretty_midi.ControlChange(number=6, value=12, time=0.0),
        ]
    )
    n_steps = 24
    for i in range(n_steps):
        frac = i / (n_steps - 1)
        t = 0.01 + frac * 0.26
        # Shoot up fast then wobble
        wobble = 1.0 - np.exp(-8.0 * frac) * np.cos(2.0 * np.pi * 4.5 * frac)
        bend_val = int(np.clip(wobble * 7600.0, -8192, 8191))
        sb.pitch_bends.append(pretty_midi.PitchBend(pitch=bend_val, time=t))
    pm.instruments.extend([sb, wood])
    return pm


def _build_bloom_grow() -> pretty_midi.PrettyMIDI:
    pm = pretty_midi.PrettyMIDI(initial_tempo=120.0)
    marimba = pretty_midi.Instrument(program=GM["marimba"])
    harp = pretty_midi.Instrument(program=GM["orchestral_harp"])
    notes = [60, 64, 67, 72]
    for i, p in enumerate(notes):
        t0 = i * 0.075
        marimba.notes.append(pretty_midi.Note(velocity=96 + i * 6, pitch=p, start=t0, end=t0 + 0.35))
        harp.notes.append(pretty_midi.Note(velocity=88 + i * 6, pitch=p + 12, start=t0, end=t0 + 0.55))
    pm.instruments.extend([marimba, harp])
    return pm


def _build_cheeky_ending() -> pretty_midi.PrettyMIDI:
    pm = pretty_midi.PrettyMIDI(initial_tempo=120.0)
    drums = pretty_midi.Instrument(program=0, is_drum=True)
    pizz = pretty_midi.Instrument(program=GM["pizzicato_strings"])
    drums.notes.append(pretty_midi.Note(velocity=100, pitch=38, start=0.0, end=0.08))
    drums.notes.append(pretty_midi.Note(velocity=85, pitch=49, start=0.14, end=0.55))
    for p in (67, 71):
        pizz.notes.append(pretty_midi.Note(velocity=98, pitch=p, start=0.0, end=0.12))
    for p in (60, 64, 72):
        pizz.notes.append(pretty_midi.Note(velocity=112, pitch=p, start=0.14, end=0.45))
    pm.instruments.extend([drums, pizz])
    return pm


_BUILDERS = {
    "ui_pop": _build_ui_pop,
    "sad_trombone": _build_sad_trombone,
    "dreamy_harp": _build_dreamy_harp,
    "kaching_money": _build_kaching_money,
    "sparkle_eyes": _build_sparkle_eyes,
    "comic_uh_oh": _build_comic_uh_oh,
    "comic_boing_ua": _build_comic_boing_ua,
    "bloom_grow": _build_bloom_grow,
    "cheeky_ending": _build_cheeky_ending,
}


def render_midi_sfx(name: str, sf2_path: Path, sr: int = SAMPLE_RATE, **params: Any) -> np.ndarray:
    """Render any named Cartoon Musical SFX via FluidSynth with caching."""
    if name not in _BUILDERS:
        raise KeyError(f"Unknown MIDI SFX '{name}'. Available: {sorted(_BUILDERS)}")
    return _render_cached(name, params, sf2_path, _BUILDERS[name], sr=sr)
