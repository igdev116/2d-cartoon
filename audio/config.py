"""Shared audio configuration, GM program table, FluidSynth runner, and DSP helpers."""

from __future__ import annotations

import shutil
import subprocess
from pathlib import Path

import numpy as np

SAMPLE_RATE = 48000

VOICE_PATH = Path("projects/1/build/voice_tight.wav")
TIMESTAMPS_PATH = Path("projects/1/data/timestamps.json")
SOUNDFONT_DIR = Path("assets/soundfonts")
SFX_CACHE_DIR = Path("build/sfx_cache")  # Shared MIDI SFX cache across ALL episodes!
BGM_RAW_PATH = Path("projects/1/build/bgm_raw.wav")
PREVIEW_OUT_PATH = Path("projects/1/output/audio_preview.wav")
FINAL_AUDIO_PATH = Path("projects/1/output/final_audio.wav")
FINAL_VIDEO_PATH = Path("projects/1/output/final_video.mp4")


def resolve_project_paths(project_dir: Path) -> dict[str, Path]:
    """Return isolated I/O paths for a given episode folder (e.g. projects/10-noi-banh-chung-dem-ba-muoi)."""
    p = project_dir.resolve()
    root_voice = p / "voice.mp3"
    legacy_voice = p / "input" / "voice.mp3"
    if root_voice.is_file():
        voice_input = root_voice
    else:
        root_mp3s = sorted(p.glob("*.mp3"))
        voice_input = root_mp3s[0] if root_mp3s else legacy_voice
    return {
        "root": p,
        "voice_input": voice_input,
        "voice_tight": p / "build" / "voice_tight.wav",
        "timestamps": p / "data" / "timestamps.json",
        "cue_sheet": p / "audio" / "cue_sheet.py",
        "bgm_mid": p / "build" / "bgm_raw.mid",
        "bgm_raw": p / "build" / "bgm_raw.wav",
        "preview_out": p / "build" / "audio_preview.wav",
        "final_audio": p / "build" / "final_audio.wav",
        "final_video": p / "final_video.mp4",
    }

# General MIDI Program Numbers (0-indexed for pretty_midi)
GM = {
    "clavinet": 7,
    "celesta": 8,
    "glockenspiel": 9,
    "vibraphone": 11,
    "marimba": 12,
    "tubular_bells": 14,
    "acoustic_guitar_nylon": 24,
    "acoustic_bass": 32,
    "electric_bass_finger": 33,
    "synth_bass_1": 38,
    "pizzicato_strings": 45,
    "orchestral_harp": 46,
    "trombone": 57,
    "bassoon": 70,
    "woodblock": 115,
}


def resolve_soundfont() -> Path:
    """Locate a valid General MIDI .sf2 SoundFont under assets/soundfonts/."""
    preferred = SOUNDFONT_DIR / "GeneralUser_GS.sf2"
    if preferred.is_file() and preferred.stat().st_size > 1_000_000:
        return preferred

    if SOUNDFONT_DIR.is_dir():
        for candidate in sorted(SOUNDFONT_DIR.glob("*.sf2")):
            if candidate.stat().st_size > 1_000_000:
                return candidate

    raise FileNotFoundError(
        f"No valid .sf2 SoundFont found in '{SOUNDFONT_DIR}'. "
        "Download GeneralUser_GS.sf2 (or FluidR3_GM.sf2) into assets/soundfonts/GeneralUser_GS.sf2."
    )


def ensure_fluidsynth() -> str:
    """Return the fluidsynth binary path or raise a clear installation error."""
    exe = shutil.which("fluidsynth")
    if not exe:
        raise RuntimeError(
            "fluidsynth binary not found in PATH. Install via: brew install fluidsynth"
        )
    return exe


def render_midi_to_wav(
    midi_path: Path,
    wav_path: Path,
    sf2_path: Path,
    sample_rate: int = SAMPLE_RATE,
    gain: float = 0.8,
) -> Path:
    """Render a MIDI file offline to stereo WAV using FluidSynth."""
    exe = ensure_fluidsynth()
    wav_path.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        exe,
        "-ni",
        "-g",
        f"{gain:.3f}",
        "-F",
        str(wav_path),
        "-r",
        str(sample_rate),
        str(sf2_path),
        str(midi_path),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    return wav_path


def ensure_stereo(audio: np.ndarray) -> np.ndarray:
    """Convert mono or (N, C) audio to float32 stereo shape (N, 2)."""
    arr = np.asarray(audio, dtype=np.float32)
    if arr.ndim == 1:
        return np.stack([arr, arr], axis=1)
    if arr.shape[1] == 1:
        return np.repeat(arr, 2, axis=1)
    if arr.shape[1] >= 2:
        return arr[:, :2]
    raise ValueError(f"Unsupported audio shape: {arr.shape}")


def apply_edge_fades(
    audio: np.ndarray,
    sr: int = SAMPLE_RATE,
    fade_in_ms: float = 15.0,
    fade_out_ms: float = 15.0,
) -> np.ndarray:
    """Apply smooth raised-cosine edge fades (>=15ms) to prevent clicks/pops."""
    out = ensure_stereo(audio).copy()
    n = out.shape[0]
    if n == 0:
        return out

    n_in = min(int(sr * fade_in_ms / 1000.0), n // 2)
    n_out = min(int(sr * fade_out_ms / 1000.0), n // 2)

    if n_in > 0:
        win_in = (0.5 * (1.0 - np.cos(np.linspace(0.0, np.pi, n_in, dtype=np.float32))))[:, None]
        out[:n_in] *= win_in
    if n_out > 0:
        win_out = (0.5 * (1.0 + np.cos(np.linspace(0.0, np.pi, n_out, dtype=np.float32))))[:, None]
        out[-n_out:] *= win_out
    return out


def pan_mono_to_stereo(mono: np.ndarray, pan: np.ndarray | float) -> np.ndarray:
    """Constant-power stereo panning for pan in [-1.0 (L), +1.0 (R)]."""
    x = np.asarray(mono, dtype=np.float32)
    p = np.clip(np.asarray(pan, dtype=np.float32), -1.0, 1.0)
    angle = (p + 1.0) * (np.pi / 4.0)
    left = x * np.cos(angle)
    right = x * np.sin(angle)
    return np.stack([left, right], axis=1).astype(np.float32)


def normalize_peak(audio: np.ndarray, target_dbfs: float = -3.0) -> np.ndarray:
    """Normalize stereo audio peak to target_dbfs without clipping."""
    out = ensure_stereo(audio).copy()
    peak = float(np.max(np.abs(out))) if out.size else 0.0
    if peak < 1e-8:
        return out
    target_lin = 10.0 ** (target_dbfs / 20.0)
    return (out * (target_lin / peak)).astype(np.float32)
