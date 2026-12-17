"""CLI entrypoint to build 100% Python Hybrid Audio for any project (`--project projects/{N}`)."""

from __future__ import annotations

import argparse
import importlib.util
import os
import subprocess
from pathlib import Path
from typing import Any

from audio.bgm_engine import build_bgm_track, resolve_bgm_config
from audio.config import SAMPLE_RATE, resolve_project_paths, resolve_soundfont
from audio.mixer import mix_and_master


def _load_episode_cue_sheet(cue_sheet_path: Path) -> Any:
    if not cue_sheet_path.is_file():
        raise FileNotFoundError(f"Episode cue sheet not found: {cue_sheet_path}")
    spec = importlib.util.spec_from_file_location("episode_cue_sheet", cue_sheet_path)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Could not load module spec from {cue_sheet_path}")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def mux_audio_to_video(video_path: Path, audio_path: Path) -> None:
    """Losslessly copy video stream and mux 48kHz AAC stereo audio into final_video.mp4."""
    tmp_out = video_path.with_name("final_video_mux_tmp.mp4")
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(video_path),
        "-i",
        str(audio_path),
        "-map",
        "0:v:0",
        "-map",
        "1:a:0",
        "-c:v",
        "copy",
        "-c:a",
        "aac",
        "-ar",
        str(SAMPLE_RATE),
        "-b:a",
        "192k",
        "-movflags",
        "+faststart",
        "-shortest",
        str(tmp_out),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    os.replace(tmp_out, video_path)


def main() -> None:
    parser = argparse.ArgumentParser(description="Build 100% Python Hybrid Audio")
    parser.add_argument(
        "--project",
        type=str,
        default="projects/1",
        help="Path to episode project directory (default: projects/1)",
    )
    parser.add_argument("--mux", action="store_true", help="Mux final_audio.wav into <project>/output/final_video.mp4")
    args = parser.parse_args()

    paths = resolve_project_paths(Path(args.project))
    sf2_path = resolve_soundfont()
    cue_mod = _load_episode_cue_sheet(paths["cue_sheet"])

    duration, twist_events, sfx_cues = cue_mod.build_cue_sheet(paths["timestamps"])
    voice_splices = getattr(cue_mod, "VOICE_SPLICES", None)
    voice_pad_at = getattr(cue_mod, "VOICE_PAD_AT", None)
    bgm_cfg = resolve_bgm_config(getattr(cue_mod, "BGM_CONFIG", None))

    bgm_track = build_bgm_track(
        duration=duration,
        sf2_path=sf2_path,
        twist_events=twist_events,
        sr=SAMPLE_RATE,
        midi_path=paths["bgm_mid"],
        bgm_raw_path=paths["bgm_raw"],
        bgm_config=bgm_cfg,
    )

    stats = mix_and_master(
        voice_path=paths["voice_tight"],
        bgm_raw=bgm_track,
        sfx_cues=sfx_cues,
        sf2_path=sf2_path,
        duration=duration,
        preview_out=paths["preview_out"],
        final_out=paths["final_audio"],
        sr=SAMPLE_RATE,
        voice_splices=voice_splices,
        voice_pad_at=voice_pad_at,
    )

    print(f"=== HYBRID PYTHON AUDIO REPORT ({args.project}) ===")
    print(f"SoundFont      : {sf2_path} ({sf2_path.stat().st_size / (1024*1024):.1f} MB)")
    print(f"BGM Config     : {bgm_cfg['bpm']:.0f} BPM | Key {bgm_cfg['key']} | Mood {bgm_cfg['mood']} | Seed {bgm_cfg['seed']}")
    print(f"Duration       : {stats['duration_s']:.3f} s @ {SAMPLE_RATE} Hz")
    print(f"Voice Loudness : {stats['voice_lufs']:.2f} LUFS (target -14.0 LUFS)")
    print(f"BGM Under Voice: {stats['bgm_voiced_db']:.2f} dB (target -15 to -17 dB)")
    print(f"BGM In Pauses  : {stats['bgm_paused_db']:.2f} dB (target -10 to -12 dB)")
    print(f"SFX Count/Peak : {stats['sfx_count']} cues | Peak {stats['sfx_peak_db']:.2f} dBFS")
    print(f"Master Peak    : {stats['master_peak_db']:.2f} dBFS (target <= -1.5 dBFS)")
    print("Tape-Stop / Dropout Events:")
    for ev in twist_events:
        print(f"  - {ev['time']:6.2f}s | {ev['type']:9s} | {ev['label']}")
    print(f"Preview WAV    : {paths['preview_out']}")
    print(f"Final WAV      : {paths['final_audio']}")

    if args.mux:
        mux_audio_to_video(paths["final_video"], paths["final_audio"])
        print(f"Muxed Video    : {paths['final_video']}")


if __name__ == "__main__":
    main()
