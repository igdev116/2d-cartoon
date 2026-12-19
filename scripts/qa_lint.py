#!/usr/bin/env python3
"""0-Token Static QA Linter for Ông Bà Mình 2D Motion Projects (`--project projects/{N}`)."""

from __future__ import annotations

import argparse
import importlib.util
import json
import re
import subprocess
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


def _eval_keys_at(keys: list[tuple[float, float, float, float, str]], t: float) -> tuple[float, float, float]:
    if t <= keys[0][0]:
        return keys[0][1], keys[0][2], keys[0][3]
    for i in range(len(keys) - 1):
        t0, x0, y0, z0, _ = keys[i]
        t1, x1, y1, z1, ease = keys[i + 1]
        if t0 <= t <= t1:
            if ease == "hold":
                return x0, y0, z0
            span = max(1e-4, t1 - t0)
            u = max(0.0, min(1.0, (t - t0) / span))
            if ease == "linear":
                p = u
            elif ease == "whip" or ease == "inOutQuart":
                p = 8 * (u ** 4) if u < 0.5 else 1 - ((-2 * u + 2) ** 4) / 2
            else:
                # Default snappy easeOutCubic approximation for EASE_CAM_SNAP
                p = 1 - ((1 - u) ** 3)
            return x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, z0 + (z1 - z0) * p
    return keys[-1][1], keys[-1][2], keys[-1][3]


def _check_camera(cam_path: Path, errors: list[str], warnings: list[str]) -> None:
    if not cam_path.is_file():
        errors.append(f"Missing camera.js: {cam_path}")
        return
    src = cam_path.read_text(encoding="utf-8")
    if "evaluateTrack" not in src:
        warnings.append("camera.js does not import shared evaluateTrack() from camera_core.js")

    # Parse track blocks and all [t, x, y, z, easeName?] tuples inside each keys: [ ... ] array
    track_blocks = re.findall(r"\{[^{}]*keys\s*:\s*\[((?:[^\[\]]|\[[^\[\]]*\])*)\][^{}]*\}", src, re.S)
    full_blocks = re.findall(r"\{[^{}]*keys\s*:\s*\[(?:[^\[\]]|\[[^\[\]]*\])*\][^{}]*\}", src, re.S)
    if not track_blocks:
        warnings.append("camera.js: could not locate CAMERA_TRACKS keys[] blocks")
        return

    parsed_tracks: list[dict] = []
    key_re = re.compile(
        r"\[\s*([0-9.]+)\s*,\s*(-?[0-9.]+)\s*,\s*(-?[0-9.]+)\s*,\s*([0-9.]+)(?:\s*,\s*['\"]([a-zA-Z0-9_]+)['\"])?\s*\]"
    )
    for ti, (block, full) in enumerate(zip(track_blocks, full_blocks)):
        is_interior = bool(re.search(r"outdoor\s*:\s*false", full))
        allow_slow = bool(re.search(r"slowDrift\s*:\s*true", full))
        m_start = re.search(r"start\s*:\s*([0-9.]+)", full)
        m_end = re.search(r"end\s*:\s*([0-9.]+)", full)
        keys = [
            (float(m[0]), float(m[1]), float(m[2]), float(m[3]), m[4] or "snap")
            for m in key_re.findall(block)
        ]
        if len(keys) < 2:
            warnings.append(f"camera.js track #{ti} has fewer than 2 keyframes")
            continue
        tr_start = float(m_start.group(1)) if m_start else keys[0][0]
        tr_end = float(m_end.group(1)) if m_end else keys[-1][0]
        parsed_tracks.append({"idx": ti, "interior": is_interior, "start": tr_start, "end": tr_end, "keys": keys})

        for i in range(len(keys) - 1):
            t0, x0, y0, z0, _ = keys[i]
            t1, x1, y1, z1, ease = keys[i + 1]
            dt = t1 - t0
            dx_abs = abs(x1 - x0)
            dz_abs = abs(z1 - z0)
            if dt < 0:
                errors.append(f"camera.js track #{ti}: non-monotonic time {t0} -> {t1}")
            elif dt < 0.08 and ease != "hold" and (dx_abs > 60 or abs(y1 - y0) > 60 or dz_abs > 0.15):
                errors.append(
                    f"camera.js track #{ti}: suspected HARD-CUT at {t0:.2f}s->{t1:.2f}s (dx={x1-x0:.0f}, dz={z1-z0:.2f})"
                )
            elif not allow_slow and ease != "hold" and dt > 1.1 and (dx_abs > 80.0 or dz_abs > 0.15):
                errors.append(
                    f"camera.js track #{ti}: Transition quá chậm ({t0:.2f}s->{t1:.2f}s, dt={dt:.2f}s, dx={dx_abs:.0f}, dz={dz_abs:.2f}) — phải tách thành Hold + Snap (0.35s-0.65s)"
                )

    if not parsed_tracks:
        return

    def sample_at(t: float) -> tuple[float, float, float, dict]:
        chosen = parsed_tracks[-1]
        for tr in parsed_tracks:
            if tr["start"] <= t < tr["end"]:
                chosen = tr
                break
        x, y, z = _eval_keys_at(chosen["keys"], t)
        return x, y, z, chosen

    # Rule 1a: Hook Motion Check (0.0s -> 3.0s)
    hook_samples = [sample_at(step * 0.1) for step in range(31)]
    hook_dx = max(s[0] for s in hook_samples) - min(s[0] for s in hook_samples)
    hook_dz = max(s[2] for s in hook_samples) - min(s[2] for s in hook_samples)
    if hook_dx < 30.0 and hook_dz < 0.08:
        warnings.append(
            f"camera.js: Hook (0.0s-3.0s) is nearly static (dx={hook_dx:.0f}, dz={hook_dz:.2f}) — add dynamic Hold->Snap pan/zoom"
        )

    # Rule 1b: Monotonous / Locked Camera Check (> 4.5s continuous span with |dz| < 0.10 and |dx| < 120)
    for tr in parsed_tracks:
        if tr["interior"]:
            continue
        t_start = max(tr["start"], tr["keys"][0][0])
        t_end = min(tr["end"], tr["keys"][-1][0])
        if t_end - t_start <= 4.5:
            continue
        dt_step = 0.25
        times = []
        t_cur = t_start
        while t_cur <= t_end + 1e-6:
            times.append(t_cur)
            t_cur += dt_step
        pts = [_eval_keys_at(tr["keys"], tc) for tc in times]
        win_steps = int(round(4.5 / dt_step))
        flat_ranges: list[list[float]] = []
        for i in range(0, len(pts) - win_steps):
            seg_pts = pts[i : i + win_steps + 1]
            dx = max(p[0] for p in seg_pts) - min(p[0] for p in seg_pts)
            dz = max(p[2] for p in seg_pts) - min(p[2] for p in seg_pts)
            if dz < 0.10 and dx < 120.0:
                s0, s1 = times[i], times[i + win_steps]
                if flat_ranges and s0 <= flat_ranges[-1][1] + 0.3:
                    flat_ranges[-1][1] = max(flat_ranges[-1][1], s1)
                else:
                    flat_ranges.append([s0, s1])
        for s0, s1 in flat_ranges:
            errors.append(
                f"camera.js track #{tr['idx']}: locked/monotonous camera for {s1-s0:.1f}s ({s0:.1f}s->{s1:.1f}s, |dx|<120 & |dz|<0.10) — add Snap Zoom/Pan <=4.5s"
            )

    # Rule 1c: Close-up count check (minimum 4 distinct close-up phases with zoom >= 1.42 -> ERROR!)
    total_end = max(tr["keys"][-1][0] for tr in parsed_tracks)
    closeup_count = 0
    in_closeup = False
    t_cur = 0.0
    while t_cur <= total_end:
        _, _, z, _ = sample_at(t_cur)
        if not in_closeup and z >= 1.42:
            closeup_count += 1
            in_closeup = True
        elif in_closeup and z < 1.28:
            in_closeup = False
        t_cur += 0.25
    if closeup_count < 4:
        errors.append(
            f"camera.js: only {closeup_count} close-up zoom phase(s) with zoom >= 1.42 (minimum 4 required)"
        )

    # Rule 1d: Visual Angle Variety Check — warn if > 58% of outdoor video camps within ±95px of the same cam.x!
    if total_end >= 30.0:
        sample_xs = []
        t_cur = 0.0
        while t_cur <= total_end:
            sx, _, _, tr = sample_at(t_cur)
            if not tr["interior"]:
                sample_xs.append(sx)
            t_cur += 0.5
        if len(sample_xs) >= 40:
            max_share = 0.0
            hot_x = 0.0
            for cx in sample_xs:
                share = sum(1 for v in sample_xs if abs(v - cx) <= 95.0) / len(sample_xs)
                if share > max_share:
                    max_share = share
                    hot_x = cx
            if max_share > 0.58:
                warnings.append(
                    f"camera.js: {max_share * 100:.0f}% of video camps near cam.x={hot_x:.0f} (±95px) — add 3-Zone Stage variety so composition doesn't feel repetitive!"
                )


def _check_title_density(proj_dir: Path, ts_data: dict | None, errors: list[str], warnings: list[str]) -> None:
    if not ts_data:
        return
    tl_path = proj_dir / "scenes" / "timeline.js"
    ts_path = proj_dir / "data" / "timestamps.json"
    if not tl_path.is_file() or not ts_path.is_file():
        return

    duration = float(ts_data.get("duration") or 0.0)
    if duration <= 0:
        return

    node_script = (
        "import fs from 'node:fs';"
        "import { pathToFileURL } from 'node:url';"
        "const ts = JSON.parse(fs.readFileSync(process.argv[1], 'utf8'));"
        "const mod = await import(pathToFileURL(process.argv[2]).href);"
        "const tl = new mod.Timeline(ts);"
        "const beats = [];"
        "for (const seg of tl.segments) {"
        "  const segEnd = seg.renderEndFrame / tl.fps;"
        "  for (const b of seg.titleBeats || []) {"
        "    beats.push({ text: b.text, start: Number(b.start), end: Number(b.end != null ? b.end : segEnd), segEnd: Number(seg.end), y: b.y != null ? Number(b.y) : null });"
        "  }"
        "}"
        "beats.sort((a, b) => a.start - b.start);"
        "console.log(JSON.stringify(beats));"
    )
    try:
        res = subprocess.run(
            ["node", "--input-type=module", "-e", node_script, str(ts_path), str(tl_path)],
            capture_output=True,
            text=True,
            check=True,
            timeout=10,
        )
        beats = json.loads(res.stdout.strip() or "[]")
    except Exception as exc:
        warnings.append(f"timeline.js: could not evaluate Kinetic Title beats via Node ({exc})")
        return

    if duration > 75.0:
        warnings.append(
            f"timestamps.json: total video duration is {duration:.1f}s (> 75s sweet-spot ceiling; target 58-70s)"
        )
    if duration >= 55.0 and len(beats) < 12:
        warnings.append(
            f"timeline.js: only {len(beats)} Kinetic Title beats for {duration:.1f}s video (recommend >= 12)"
        )

    cutoff = max(0.0, duration - 3.0)
    if not beats:
        warnings.append("timeline.js: 0 Kinetic Title beats found")
        return

    tl_text = tl_path.read_text(encoding="utf-8", errors="ignore")
    if "getWordTime" not in tl_text:
        warnings.append(
            "timeline.js: missing getWordTime() — sync Bottom Kinetic Hook start directly to the exact spoken keyword rather than seg.start!"
        )

    # Check hanging Kinetic Title > 4.2s [ERROR], overly long text (> 30 chars), pop-out margin, bottom placement & gaps > 4.0s
    prev_end = 0.0
    for b in beats:
        st = float(b["start"])
        en = max(st, float(b["end"]))
        seg_end = float(b.get("segEnd") or en)
        txt = str(b.get("text") or "")
        by = b.get("y")
        if by is not None and by < 450:
            warnings.append(
                f"timeline.js: Kinetic Hook '{txt}' has top y={by:.0f} — omit y to use sleek bottom placement (y=975) so viewer eyes stay near action"
            )
        if len(txt) > 30:
            warnings.append(
                f"timeline.js: Kinetic Title '{txt}' is {len(txt)} chars (> 30) — shorten to <= 28 chars so EASE_POP_IN overshoot stays cleanly inside 720px"
            )
        if en > seg_end - 0.08:
            warnings.append(
                f"timeline.js: Kinetic Title '{txt}' ends at {en:.2f}s (seg ends {seg_end:.2f}s) — leave >= 0.12s margin for crisp EASE_POP_OUT"
            )
        if en - st > 4.2:
            errors.append(
                f"timeline.js: Kinetic Title '{txt}' hangs for {en - st:.2f}s (> 4.2s max) — split into brisker 2.0-3.5s beats"
            )
        gap_end = min(st, cutoff)
        if gap_end - prev_end > 4.0 and prev_end > 0.0:
            warnings.append(
                f"timeline.js: Kinetic Title gap of {gap_end - prev_end:.1f}s ({prev_end:.1f}s->{gap_end:.1f}s > 4.0s)"
            )
        prev_end = max(prev_end, en)
    if cutoff - prev_end > 4.0:
        warnings.append(
            f"timeline.js: Kinetic Title gap of {cutoff - prev_end:.1f}s ({prev_end:.1f}s->{cutoff:.1f}s > 4.0s)"
        )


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

        # Rule 2a: Warn if peak dramatic poses (`panic` / `cheer`) repeat excessively across scenes (> 2 scene blocks)
        for peak_pose in ("panic", "cheer"):
            scene_blocks = re.split(r"sceneKey\s*===\s*", dir_src)
            hit_scenes = sum(1 for blk in scene_blocks[1:] if re.search(rf'pose\s*[:=]\s*["\']{peak_pose}["\']', blk))
            if hit_scenes > 2:
                warnings.append(
                    f"director.js: pose '{peak_pose}' used in {hit_scenes} distinct scene blocks (recommend <= 2 — escalate with slump/hold_nose/think/clap)"
                )

    # Rule 2b: Warn if custom props/structures exist in props_custom.js without importing shared textures.js
    props_path = proj_dir / "scenes" / "props_custom.js"
    if props_path.is_file():
        props_src = props_path.read_text(encoding="utf-8")
        has_structures = bool(re.search(r"Roof|House|Hut|Pen|Barn|Workshop|Stove|Wall|Grass|Terrain|Biogas", props_src))
        if has_structures and "textures.js" not in props_src:
            warnings.append(
                "props_custom.js: defines custom buildings/terrain without importing helpers from src/assets/textures.js (risk of flat primitives)"
            )

    _check_title_density(proj_dir, ts_data, errors, warnings)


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
    elif len(cues) < 18:
        warnings.append(f"cue_sheet.py has only {len(cues)} SFX cues (recommend >= 18 for crisp state-change rhythm)")
    if len(twists) < 2:
        errors.append(
            f"cue_sheet.py has only {len(twists)} BGM Tape-Stop / Dropout twist event(s) (minimum 2 required)"
        )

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


def _check_effects_hygiene(proj_dir: Path, warnings: list[str]) -> None:
    dir_path = proj_dir / "scenes" / "director.js"
    prop_path = proj_dir / "scenes" / "props_custom.js"
    combined = ""
    for p in (dir_path, prop_path):
        if p.is_file():
            combined += "\n" + p.read_text(encoding="utf-8")
    if not combined.strip():
        return

    uses_effects_pkg = "assets/effects.js" in combined
    has_weather_keywords = bool(
        re.search(r"\b(rainIntensity|drawRainCurtain|floodH|drawFloodwater|drawRain)\b", combined)
    )
    if has_weather_keywords and not uses_effects_pkg:
        warnings.append(
            "scenes/: detected rain/flood rendering without importing shared helpers from ../../../src/assets/effects.js"
        )

    # Check drawRain calls always pass clipY and never hardcode rain during clear sky (overcast: 0)
    for m in re.finditer(r"drawRain\s*\([^)]*\{([^}]*)\}", combined, re.S):
        opts_body = m.group(1)
        if "clipY" not in opts_body:
            warnings.append(
                "director.js: drawRain() called without explicit `clipY` — must clip rain at Math.min(waterTop, GROUND_Y)"
            )

    # Check final character block does not end in static `pose = "cheer"` (Anti-Static-Cheer-Ending rule)
    if dir_path.is_file():
        dir_src = dir_path.read_text(encoding="utf-8")
        m_end = re.search(r"function\s+computeCharacters[\s\S]*else\s*\{([\s\S]{0,900})return\s*\{", dir_src)
        if m_end and re.search(r'pose\s*=\s*["\']cheer["\']', m_end.group(1)):
            warnings.append(
                "director.js: final closing block uses static pose 'cheer' — use warm living activity (tea toast, meal, wave) instead"
            )
        # Check Act-5 cycle summary usage (recommend drawCycleDiagram for multi-step folk processes)
        if "drawCycleDiagram" not in dir_src:
            warnings.append(
                "director.js: no drawCycleDiagram() detected — consider using drawCycleDiagram in early Act 5 to visualize the folk cycle cleanly"
            )

    # Check Canvas2D stroke-after-clip bug risk (`ctx.restore();` followed immediately by `ctx.stroke();` without `beginPath`/`trace`)
    if prop_path.is_file():
        prop_src = prop_path.read_text(encoding="utf-8")
        if re.search(r"ctx\.clip\(\);[\s\S]{0,450}?ctx\.restore\(\);\s*ctx\.stroke\(\);", prop_src):
            warnings.append(
                "props_custom.js: ctx.stroke() called immediately after clip()+restore() without re-tracing outer path (causes stray diagonal stroke bug!)"
            )


def _check_qa_points(proj_dir: Path, warnings: list[str]) -> None:
    qa_path = proj_dir / "scenes" / "qa_points.json"
    if not qa_path.is_file():
        warnings.append("scenes/qa_points.json missing — add QA checkpoints including 2+ Motion Mini-Bursts")
        return
    try:
        data = json.loads(qa_path.read_text(encoding="utf-8"))
    except Exception as exc:
        warnings.append(f"scenes/qa_points.json invalid JSON: {exc}")
        return
    secs: list[float] = []
    for sh in data.get("sheets") or []:
        secs.extend(float(s) for s in (sh.get("secs") or []))
    secs.sort()
    burst_pairs = sum(1 for i in range(len(secs) - 1) if 0.15 <= (secs[i + 1] - secs[i]) <= 0.65)
    if burst_pairs < 2:
        warnings.append(
            f"scenes/qa_points.json: only {burst_pairs} Motion Mini-Burst pair(s) (0.15s-0.65s apart) — add >= 2 mini-bursts to verify real motion & continuity!"
        )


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
    _check_effects_hygiene(proj_dir, warnings)
    _check_qa_points(proj_dir, warnings)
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
