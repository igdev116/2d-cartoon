#!/usr/bin/env python3
"""0-Token Static QA Linter for Ông Bà Mình 2D Motion Projects (`--project projects/{N}`)."""

from __future__ import annotations

import argparse
import importlib.util
import json
import re
import sys
from pathlib import Path

ROOT = Path.cwd()
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))


def _check_timestamps(ts_path: Path, errors: list[str], warnings: list[str]) -> dict | None:
    if not ts_path.is_file():
        errors.append(f"Missing timestamps file: {ts_path}")
        return None
    data = json.loads(ts_path.read_text(encoding="utf-8"))
    segs = data.get("segments") or []
    fps = data.get("fps", 30)
    total_frames = data.get("totalFrames", 0)
    if not segs or total_frames <= 0:
        errors.append("timestamps.json has empty segments or totalFrames <= 0")
        return data

    prev_end_f = 0
    for idx, seg in enumerate(segs):
        sf = seg.get("startFrame", -1)
        ef = seg.get("renderEndFrame", -1)
        if sf < 0 or ef <= sf:
            errors.append(f"Seg {idx:02d} ({seg.get('sceneKey')}): invalid frame range {sf}..{ef}")
        if idx > 0 and sf < prev_end_f:
            errors.append(f"Seg {idx:02d} overlaps previous segment ({sf} < {prev_end_f})")
        prev_end_f = ef

        words = seg.get("words") or []
        if not words:
            warnings.append(f"Seg {idx:02d} ({seg.get('sceneKey')}) has no word-level timestamps")
            continue
        prev_ws = -1.0
        for wi, w in enumerate(words):
            ws = float(w.get("start", 0))
            we = float(w.get("end", 0))
            if we < ws:
                errors.append(f"Seg {idx:02d} word #{wi} '{w.get('word')}': end ({we}) < start ({ws})")
            if ws < prev_ws - 0.001:
                errors.append(f"Seg {idx:02d} word #{wi} '{w.get('word')}' jumps backward ({ws} < {prev_ws})")
            prev_ws = ws

        # Verify 4-word subtitle chunks never jump backward or collapse
        seg_end_s = ef / fps
        chunk_starts = []
        for ci in range(0, len(words), 4):
            c_start = float(seg["start"]) if ci == 0 else float(words[ci]["start"])
            chunk_starts.append(c_start)
        for ci in range(len(chunk_starts) - 1):
            if chunk_starts[ci + 1] < chunk_starts[ci] - 0.001:
                errors.append(f"Seg {idx:02d} subtitle chunk #{ci+1} starts before chunk #{ci}")
        if chunk_starts and chunk_starts[-1] >= seg_end_s:
            warnings.append(f"Seg {idx:02d} final subtitle chunk starts at/after segment end ({chunk_starts[-1]:.2f}s >= {seg_end_s:.2f}s)")

    return data


def _check_camera(cam_path: Path, errors: list[str], warnings: list[str]) -> None:
    if not cam_path.is_file():
        errors.append(f"Missing camera.js: {cam_path}")
        return
    src = cam_path.read_text(encoding="utf-8")
    if "evaluateTrack" not in src:
        warnings.append("camera.js does not import shared evaluateTrack() from camera_core.js")

    # Parse track blocks and all [t, x, y, z] tuples inside each keys: [ ... ] array
    track_blocks = re.findall(r"\{[^{}]*keys\s*:\s*\[((?:[^\[\]]|\[[^\[\]]*\])*)\][^{}]*\}", src, re.S)
    full_blocks = re.findall(r"\{[^{}]*keys\s*:\s*\[(?:[^\[\]]|\[[^\[\]]*\])*\][^{}]*\}", src, re.S)
    if not track_blocks:
        warnings.append("camera.js: could not locate CAMERA_TRACKS keys[] blocks")
        return

    for ti, (block, full) in enumerate(zip(track_blocks, full_blocks)):
        is_interior = bool(re.search(r"outdoor\s*:\s*false", full))
        keys = [
            tuple(float(v) for v in m)
            for m in re.findall(r"\[\s*([0-9.]+)\s*,\s*(-?[0-9.]+)\s*,\s*(-?[0-9.]+)\s*,\s*([0-9.]+)\s*\]", block)
        ]
        if len(keys) < 2:
            warnings.append(f"camera.js track #{ti} has fewer than 2 keyframes")
            continue
        for i in range(len(keys) - 1):
            t0, x0, y0, z0 = keys[i]
            t1, x1, y1, z1 = keys[i + 1]
            dt = t1 - t0
            if dt < 0:
                errors.append(f"camera.js track #{ti}: non-monotonic time {t0} -> {t1}")
            elif dt < 0.08 and (abs(x1 - x0) > 60 or abs(y1 - y0) > 60 or abs(z1 - z0) > 0.15):
                errors.append(
                    f"camera.js track #{ti}: suspected HARD-CUT at {t0:.2f}s->{t1:.2f}s (dx={x1-x0:.0f}, dz={z1-z0:.2f})"
                )
            elif not is_interior and dt > 3.2 and abs(x1 - x0) < 1 and abs(y1 - y0) < 1 and abs(z1 - z0) < 0.01:
                warnings.append(f"camera.js track #{ti}: long static camera hold ({t0:.2f}s -> {t1:.2f}s, {dt:.2f}s)")


def _check_timeline_and_director(proj_dir: Path, ts_data: dict | None, errors: list[str], warnings: list[str]) -> None:
    for rel in ("scenes/timeline.js", "scenes/director.js"):
        fpath = proj_dir / rel
        if not fpath.is_file():
            errors.append(f"Missing {fpath}")
            continue
        src = fpath.read_text(encoding="utf-8")
        # Check relative imports resolve cleanly
        for imp in re.findall(r'from\s+["\'](\.[^"\']+)["\']', src):
            resolved = (fpath.parent / imp).resolve()
            if not resolved.is_file():
                errors.append(f"{rel}: broken import '{imp}' -> {resolved}")

    # Check every segment sceneKey in timestamps.json is handled in director.js
    dir_path = proj_dir / "scenes" / "director.js"
    if ts_data and dir_path.is_file():
        dir_src = dir_path.read_text(encoding="utf-8")
        for seg in ts_data.get("segments", []):
            sk = seg.get("sceneKey")
            if sk and f'"{sk}"' not in dir_src and f"'{sk}'" not in dir_src:
                warnings.append(f"director.js: sceneKey '{sk}' not referenced explicitly")


def _check_cue_sheet(proj_dir: Path, ts_data: dict | None, errors: list[str], warnings: list[str]) -> None:
    cue_path = proj_dir / "audio" / "cue_sheet.py"
    if not cue_path.is_file():
        errors.append(f"Missing episode cue_sheet.py: {cue_path}")
        return
    if ts_data is None:
        return

    try:
        from audio.foley_dsp import _FOLEY_FUNCS
        from audio.midi_sfx import _BUILDERS
    except Exception as exc:
        warnings.append(f"Could not import audio builders (run with .venv_audio/bin/python): {exc}")
        _FOLEY_FUNCS, _BUILDERS = {}, {}

    spec = importlib.util.spec_from_file_location("lint_cue_sheet", cue_path)
    if spec is None or spec.loader is None:
        errors.append(f"Failed to load {cue_path}")
        return
    mod = importlib.util.module_from_spec(spec)
    try:
        spec.loader.exec_module(mod)
        duration, twists, cues = mod.build_cue_sheet(proj_dir / "data" / "timestamps.json")
    except Exception as exc:
        errors.append(f"cue_sheet.py crashed: {exc}")
        return

    if not cues:
        errors.append("cue_sheet.py returned 0 SFX cues")
    if not twists:
        warnings.append("cue_sheet.py has 0 BGM Tape-Stop / Dropout twist events")

    for c in cues:
        if c.kind == "midi" and _BUILDERS and c.name not in _BUILDERS:
            errors.append(f"Unknown MIDI SFX '{c.name}' at {c.time:.2f}s")
        elif c.kind == "foley" and _FOLEY_FUNCS and c.name not in _FOLEY_FUNCS:
            errors.append(f"Unknown Foley SFX '{c.name}' at {c.time:.2f}s")
        elif c.kind not in ("midi", "foley"):
            errors.append(f"Invalid SFX kind '{c.kind}' for '{c.name}'")

    # Check SFX coverage per segment
    for seg in ts_data.get("segments", []):
        s, e = float(seg["start"]), float(seg["end"])
        covered = any((s - 0.15) <= c.time <= (e + 0.15) for c in cues)
        if not covered:
            warnings.append(f"Seg {seg['id']:02d} ({seg['sceneKey']} {s:.2f}-{e:.2f}s) has no SFX cue")


def main() -> int:
    parser = argparse.ArgumentParser(description="0-Token Static QA Linter")
    parser.add_argument("--project", type=str, default="projects/1")
    args = parser.parse_args()

    proj_dir = (ROOT / args.project).resolve()
    errors: list[str] = []
    warnings: list[str] = []

    ts_data = _check_timestamps(proj_dir / "data" / "timestamps.json", errors, warnings)
    _check_camera(proj_dir / "scenes" / "camera.js", errors, warnings)
    _check_timeline_and_director(proj_dir, ts_data, errors, warnings)
    _check_cue_sheet(proj_dir, ts_data, errors, warnings)

    print(f"=== QA LINT REPORT ({args.project}) ===")
    print(f"Errors  : {len(errors)}")
    print(f"Warnings: {len(warnings)}")
    for e in errors:
        print(f"  [ERROR] {e}")
    for w in warnings:
        print(f"  [WARN]  {w}")

    if errors:
        return 1
    print("QA LINT PASSED!")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
