"""Spotify Pedalboard mastering, K-weighted LUFS normalization, and Auto-Ducking mixer."""

from __future__ import annotations

from pathlib import Path
from typing import Any

import numpy as np
import soundfile as sf
from pedalboard import Compressor, HighpassFilter, Limiter, LowpassFilter, PeakFilter, Pedalboard, Reverb
from scipy import signal

from audio.config import SAMPLE_RATE, ensure_stereo
from audio.cue_sheet import SfxCue
from audio.foley_dsp import render_foley_sfx
from audio.midi_sfx import render_midi_sfx


def _k_weighted_lufs(audio: np.ndarray, sr: int = SAMPLE_RATE) -> float:
    """Compute ITU-R BS.1770 K-weighted integrated loudness (LUFS) for stereo audio."""
    st = ensure_stereo(audio).astype(np.float64)
    # Stage 1: High-shelf pre-filter (+4 dB above ~1.5 kHz)
    b1 = np.array([1.53512485958697, -2.69169618940638, 1.19839281085285])
    a1 = np.array([1.0, -1.69065929318241, 0.73248077421585])
    # Stage 2: RLB high-pass (~38 Hz)
    b2 = np.array([1.0, -2.0, 1.0])
    a2 = np.array([1.0, -1.99004745483398, 0.99007225036621])
    if sr != 48000:
        sos_hp = signal.butter(2, 38.0 / (0.5 * sr), btype="highpass", output="sos")
        y = signal.sosfilt(sos_hp, st, axis=0)
    else:
        y = signal.lfilter(b1, a1, st, axis=0)
        y = signal.lfilter(b2, a2, y, axis=0)

    block_len = int(0.400 * sr)
    hop = int(0.100 * sr)
    powers = []
    for start in range(0, max(1, y.shape[0] - block_len + 1), hop):
        blk = y[start : start + block_len]
        p = float(np.mean(blk[:, 0] ** 2) + np.mean(blk[:, 1] ** 2))
        if p > 1e-12:
            l_blk = -0.691 + 10.0 * np.log10(p)
            if l_blk > -70.0:
                powers.append((p, l_blk))

    if not powers:
        return -70.0
    ungated = -0.691 + 10.0 * np.log10(np.mean([p for p, _ in powers]))
    rel_gate = ungated - 10.0
    gated = [p for p, l_blk in powers if l_blk > rel_gate]
    if not gated:
        return ungated
    return float(-0.691 + 10.0 * np.log10(np.mean(gated)))


def _run_board(board: Pedalboard, audio: np.ndarray, sr: int = SAMPLE_RATE) -> np.ndarray:
    """Process (N, 2) float32 audio through a Pedalboard."""
    st = ensure_stereo(audio).T.copy()  # (2, N)
    out = board(st, sample_rate=float(sr))
    return out.T.astype(np.float32)


def _envelope_follower(mono: np.ndarray, sr: int = SAMPLE_RATE) -> np.ndarray:
    """50ms RMS envelope with 30ms attack / 250ms release."""
    win = max(1, int(0.050 * sr))
    sq = mono.astype(np.float64) ** 2
    kernel = np.ones(win, dtype=np.float64) / win
    rms = np.sqrt(np.maximum(0.0, np.convolve(sq, kernel, mode="same")))

    att = np.exp(-1.0 / max(1.0, 0.025 * sr))
    rel = np.exp(-1.0 / max(1.0, 0.120 * sr))
    env = np.zeros_like(rms)
    cur = 0.0
    for i, val in enumerate(rms):
        coeff = att if val > cur else rel
        cur = coeff * cur + (1.0 - coeff) * val
        env[i] = cur
    return env.astype(np.float32)


def mix_and_master(
    voice_path: Path,
    bgm_raw: np.ndarray,
    sfx_cues: list[SfxCue],
    sf2_path: Path,
    duration: float,
    preview_out: Path,
    final_out: Path,
    sr: int = SAMPLE_RATE,
    voice_splices: list[tuple[float, float]] | None = None,
    voice_pad_at: float | None = None,
) -> dict[str, Any]:
    """Process Voice, BGM (auto-ducked), and SFX buses via Pedalboard and export WAV."""
    n_total = int(round(duration * sr))

    # 1. Voice Bus: Load + apply optional episode-specific micro-gap splices -> Highpass 80Hz -> Compressor -> -14 LUFS
    v_raw, v_sr = sf.read(voice_path, dtype="float32")
    if v_sr != sr:
        raise RuntimeError(f"Expected {sr}Hz voice at {voice_path}, got {v_sr}Hz")
    v_st = ensure_stereo(v_raw)
    if v_st.shape[0] < n_total:
        v_st = np.vstack([v_st, np.zeros((n_total - v_st.shape[0], 2), dtype=np.float32)])
    else:
        v_st = v_st[:n_total]

    if voice_splices:
        def _splice_out(buf: np.ndarray, t0: float, t1: float, xf_ms: float = 10.0) -> tuple[np.ndarray, int]:
            s = int(round(t0 * sr))
            e = int(round(t1 * sr))
            xf = int(round(xf_ms * sr / 1000.0))
            if e + xf >= buf.shape[0] or s <= 0 or e <= s:
                return buf, 0
            fo = np.linspace(1.0, 0.0, xf, dtype=np.float32)[:, None]
            fi = np.linspace(0.0, 1.0, xf, dtype=np.float32)[:, None]
            bridge = buf[s : s + xf] * fo + buf[e : e + xf] * fi
            return np.vstack([buf[:s], bridge, buf[e + xf :]]), (e - s)

        total_removed = 0
        for t0, t1 in sorted(voice_splices, key=lambda pair: pair[0], reverse=True):
            v_st, rem = _splice_out(v_st, t0, t1, 10.0)
            total_removed += rem
        if total_removed > 0:
            if voice_pad_at is not None:
                pad_idx = int(round(voice_pad_at * sr)) - total_removed
                if 0 < pad_idx < v_st.shape[0]:
                    pad_zeros = np.zeros((total_removed, 2), dtype=np.float32)
                    v_st = np.vstack([v_st[:pad_idx], pad_zeros, v_st[pad_idx:]])[:n_total]
            if v_st.shape[0] < n_total:
                v_st = np.vstack([v_st, np.zeros((n_total - v_st.shape[0], 2), dtype=np.float32)])
            else:
                v_st = v_st[:n_total]

    voice_board = Pedalboard(
        [
            HighpassFilter(cutoff_frequency_hz=80.0),
            Compressor(threshold_db=-18.0, ratio=3.0, attack_ms=5.0, release_ms=60.0),
        ]
    )
    voice_proc = _run_board(voice_board, v_st, sr=sr)
    v_lufs_pre = _k_weighted_lufs(voice_proc, sr=sr)
    v_gain = 10.0 ** ((-14.0 - v_lufs_pre) / 20.0)
    voice_bus = (voice_proc * v_gain).astype(np.float32)
    voice_lufs = _k_weighted_lufs(voice_bus, sr=sr)

    # 2. BGM Bus: Highpass(95Hz) so sub-bass doesn't starve melody + voice pocket(-2.2dB @ 2300Hz) + Lowpass(7500Hz)
    bgm_board = Pedalboard(
        [
            HighpassFilter(cutoff_frequency_hz=95.0),
            PeakFilter(cutoff_frequency_hz=2300.0, gain_db=-2.2, q=1.0),
            LowpassFilter(cutoff_frequency_hz=7500.0),
        ]
    )
    bgm_eq = _run_board(bgm_board, bgm_raw[:n_total], sr=sr)

    # Measure active BGM RMS (excluding silent/dropout windows) and scale to match voice RMS baseline
    bgm_mono = np.mean(bgm_eq, axis=1)
    active_bgm = np.abs(bgm_mono) > 1e-4
    bgm_rms = float(np.sqrt(np.mean(bgm_mono[active_bgm] ** 2))) if np.any(active_bgm) else 1e-4

    v_mono = np.mean(voice_bus, axis=1)
    active_voice = np.abs(v_mono) > 0.015
    voice_active_rms = float(np.sqrt(np.mean(v_mono[active_voice] ** 2))) if np.any(active_voice) else 0.15

    # Normalize BGM baseline to voice_active_rms, then apply balanced ducking (-16.0 dB under voice, -11.5 dB in pauses)
    bgm_norm = bgm_eq * (voice_active_rms / max(bgm_rms, 1e-6))

    env = _envelope_follower(v_mono, sr=sr)
    # Soft threshold around 0.012 - 0.045
    duck_activity = np.clip((env - 0.010) / 0.035, 0.0, 1.0)
    target_db = -11.5 + (-16.0 - (-11.5)) * duck_activity
    duck_gain = (10.0 ** (target_db / 20.0))[:, None].astype(np.float32)
    bgm_bus = (bgm_norm * duck_gain).astype(np.float32)

    # Measure actual BGM dB relative to active voice during voiced vs paused regions (excluding ending fade)
    non_end = np.arange(n_total) < int((duration - 1.0) * sr)
    voiced_mask = active_bgm & non_end & (duck_activity > 0.7)
    paused_mask = active_bgm & non_end & (duck_activity < 0.35)
    bgm_voiced_db = (
        20.0 * np.log10(float(np.sqrt(np.mean(np.mean(bgm_bus[voiced_mask], axis=1) ** 2))) / voice_active_rms + 1e-9)
        if np.any(voiced_mask)
        else -16.0
    )
    bgm_paused_db = (
        20.0 * np.log10(float(np.sqrt(np.mean(np.mean(bgm_bus[paused_mask], axis=1) ** 2))) / voice_active_rms + 1e-9)
        if np.any(paused_mask)
        else -11.0
    )

    # 3. SFX Bus: Place MIDI + Foley cues on stereo timeline -> Highpass 70Hz -> Compressor -> Reverb
    sfx_timeline = np.zeros((n_total, 2), dtype=np.float32)
    for cue in sfx_cues:
        if cue.kind == "midi":
            clip = render_midi_sfx(cue.name, sf2_path=sf2_path, sr=sr, **cue.params)
        else:
            clip = render_foley_sfx(cue.name, sr=sr, **cue.params)

        gain = 10.0 ** ((cue.gain_db - 1.5) / 20.0)
        start_idx = int(round(cue.time * sr))
        if start_idx >= n_total:
            continue
        avail = n_total - start_idx
        take = min(avail, clip.shape[0])
        sfx_timeline[start_idx : start_idx + take] += clip[:take] * gain

    sfx_board = Pedalboard(
        [
            HighpassFilter(cutoff_frequency_hz=70.0),
            Compressor(threshold_db=-10.0, ratio=2.2, attack_ms=4.0, release_ms=70.0),
            Reverb(room_size=0.18, wet_level=0.08, dry_level=0.92),
        ]
    )
    sfx_bus = _run_board(sfx_board, sfx_timeline, sr=sr)

    # 4. Master Bus: Sum + Limiter(-1.5 dBFS ceiling)
    mixed = (voice_bus + bgm_bus + sfx_bus).astype(np.float32)
    master_board = Pedalboard([Limiter(threshold_db=-1.7, release_ms=50.0)])
    master = _run_board(master_board, mixed, sr=sr)
    ceiling = float(10.0 ** (-1.55 / 20.0))
    peak_val = float(np.max(np.abs(master))) if master.size else 0.0
    if peak_val > ceiling:
        master = (master * (ceiling / peak_val)).astype(np.float32)

    master_peak_db = float(20.0 * np.log10(np.max(np.abs(master)) + 1e-12))
    sfx_peak_db = float(20.0 * np.log10(np.max(np.abs(sfx_bus)) + 1e-12))

    for out_path in (preview_out, final_out):
        out_path.parent.mkdir(parents=True, exist_ok=True)
        sf.write(out_path, master, sr, subtype="PCM_16")

    return {
        "voice_lufs": voice_lufs,
        "bgm_voiced_db": float(bgm_voiced_db),
        "bgm_paused_db": float(bgm_paused_db),
        "sfx_count": len(sfx_cues),
        "sfx_peak_db": sfx_peak_db,
        "master_peak_db": master_peak_db,
        "duration_s": n_total / sr,
    }
