"""Physical Modeling Foley DSP (Minnaert Bubbles, Karplus-Strong, 3D Doppler)."""

from __future__ import annotations

import zlib
from typing import Any

import numpy as np
from scipy import signal

from audio.config import (
    SAMPLE_RATE,
    apply_edge_fades,
    normalize_peak,
    pan_mono_to_stereo,
)


def _rng_for(seed_key: str) -> np.random.Generator:
    return np.random.default_rng(zlib.crc32(seed_key.encode("utf-8")))


def _pink_noise(n: int, rng: np.random.Generator) -> np.ndarray:
    """Generate 1/f pink noise via Voss-McCartney / spectral shaping (never raw white noise)."""
    if n <= 0:
        return np.zeros(0, dtype=np.float32)
    white = rng.standard_normal(n).astype(np.float64)
    spec = np.fft.rfft(white)
    freqs = np.fft.rfftfreq(n, d=1.0 / SAMPLE_RATE)
    scale = np.ones_like(freqs)
    nz = freqs > 0
    scale[nz] = 1.0 / np.sqrt(freqs[nz])
    scale[0] = 0.0
    pink = np.fft.irfft(spec * scale, n=n)
    peak = np.max(np.abs(pink))
    if peak > 1e-8:
        pink /= peak
    return pink.astype(np.float32)


def _bandpass(x: np.ndarray, low_hz: float, high_hz: float, sr: int = SAMPLE_RATE, order: int = 3) -> np.ndarray:
    nyq = 0.5 * sr
    lo = max(20.0, min(low_hz, nyq * 0.92)) / nyq
    hi = max(lo + 0.01, min(high_hz, nyq * 0.96)) / nyq
    sos = signal.butter(order, [lo, hi], btype="bandpass", output="sos")
    return signal.sosfilt(sos, x).astype(np.float32)


def _lowpass(x: np.ndarray, cutoff_hz: float, sr: int = SAMPLE_RATE, order: int = 2) -> np.ndarray:
    nyq = 0.5 * sr
    wn = max(40.0, min(cutoff_hz, nyq * 0.94)) / nyq
    sos = signal.butter(order, wn, btype="lowpass", output="sos")
    return signal.sosfilt(sos, x).astype(np.float32)


def _karplus_strong(freq_hz: float, duration: float, decay: float, rng: np.random.Generator, sr: int = SAMPLE_RATE) -> np.ndarray:
    """Simple Karplus-Strong plucked string / wood resonance."""
    n = max(1, int(sr * duration))
    delay_len = max(2, int(round(sr / max(30.0, freq_hz))))
    buf = rng.uniform(-1.0, 1.0, delay_len).astype(np.float64)
    out = np.zeros(n, dtype=np.float64)
    idx = 0
    prev = 0.0
    for i in range(n):
        cur = buf[idx]
        out[i] = cur
        nxt = decay * 0.5 * (cur + prev)
        prev = cur
        buf[idx] = nxt
        idx = (idx + 1) % delay_len
    return out.astype(np.float32)


def _minnaert_bubble(f_start: float, dur_s: float, amp: float, sr: int = SAMPLE_RATE) -> np.ndarray:
    """Single Minnaert rising-pitch water bubble chirp."""
    n = max(16, int(sr * dur_s))
    t = np.linspace(0.0, dur_s, n, dtype=np.float64)
    f_end = f_start * 2.2
    # Exponential frequency chirp: f(t) = f_start * (f_end/f_start)^(t/dur)
    k = np.log(f_end / f_start) / max(dur_s, 1e-4)
    phase = 2.0 * np.pi * f_start * (np.exp(k * t) - 1.0) / max(k, 1e-4)
    env = np.exp(-t / (dur_s * 0.32)) * np.sin(np.pi * np.clip(t / 0.004, 0.0, 1.0) * 0.5)
    return (amp * np.sin(phase) * env).astype(np.float32)


def minnaert_water_rush(
    duration: float = 2.0,
    intensity: float = 0.85,
    pan_start: float = -0.3,
    pan_end: float = 0.4,
    sr: int = SAMPLE_RATE,
) -> np.ndarray:
    """Layer 1 bandpassed LFO pink noise + Layer 2 Poisson Minnaert bubble bursts."""
    rng = _rng_for(f"water_{duration}_{intensity}_{pan_start}_{pan_end}")
    n = max(1, int(sr * duration))
    t = np.linspace(0.0, duration, n, dtype=np.float32)

    # Layer 1: rolling pink noise stream (200Hz - 850Hz) with 1.8 Hz LFO swell
    pink = _pink_noise(n, rng)
    flow = _bandpass(pink, 200.0, 850.0, sr=sr, order=3)
    lfo = 0.68 + 0.32 * np.sin(2.0 * np.pi * 1.8 * t + 0.4)
    mono = flow * lfo * (0.58 * intensity)

    # Layer 2: Poisson Minnaert bubbles (55-105 bubbles/sec, warm non-fizzy)
    rate = 55.0 + 50.0 * np.clip(intensity, 0.1, 1.0)
    num_bubbles = int(rate * duration)
    starts = rng.integers(0, max(1, n - int(0.05 * sr)), size=num_bubbles)
    for s_idx in starts:
        f0 = float(rng.uniform(300.0, 720.0))
        bdur = float(rng.uniform(0.018, 0.048))
        bamp = float(rng.uniform(0.14, 0.34) * intensity)
        bub = _minnaert_bubble(f0, bdur, bamp, sr=sr)
        end_idx = min(n, s_idx + bub.shape[0])
        mono[s_idx:end_idx] += bub[: end_idx - s_idx]

    mono = _lowpass(mono, 3000.0, sr=sr, order=2)
    pan_curve = np.linspace(pan_start, pan_end, n, dtype=np.float32)
    stereo = pan_mono_to_stereo(mono, pan_curve)
    return normalize_peak(apply_edge_fades(stereo, sr, 25.0, 45.0), target_dbfs=-3.0)


def water_bloop_burst(count: int = 6, sr: int = SAMPLE_RATE) -> np.ndarray:
    """Series of larger lower-pitched Minnaert bloops (shrimp/crab tumbling into net)."""
    rng = _rng_for(f"bloops_{count}")
    dur = max(0.45, 0.16 * count + 0.25)
    n = int(sr * dur)
    stereo = np.zeros((n, 2), dtype=np.float32)
    t_cursor = 0.02
    for i in range(count):
        f0 = float(rng.uniform(250.0, 420.0))
        bdur = float(rng.uniform(0.055, 0.080))
        bub = _minnaert_bubble(f0, bdur, 0.85, sr=sr)
        pan = float(rng.uniform(-0.45, 0.45))
        bub_st = pan_mono_to_stereo(bub, pan)
        idx = min(n - bub_st.shape[0] - 1, int(t_cursor * sr))
        if idx >= 0:
            stereo[idx : idx + bub_st.shape[0]] += bub_st
        t_cursor += float(rng.uniform(0.09, 0.17))
    return normalize_peak(apply_edge_fades(stereo, sr, 15.0, 25.0), target_dbfs=-3.0)


def wood_thud(sr: int = SAMPLE_RATE) -> np.ndarray:
    """Heavy sluice-board closing thud: sub-thump 90->45Hz + woody bandpass 400-900Hz."""
    rng = _rng_for("wood_thud")
    dur = 0.22
    n = int(sr * dur)
    t = np.linspace(0.0, dur, n, dtype=np.float64)
    freq = 90.0 * np.exp(-t / 0.045) + 45.0 * (1.0 - np.exp(-t / 0.045))
    phase = 2.0 * np.pi * np.cumsum(freq) / sr
    sub = np.sin(phase) * np.exp(-t / 0.045)
    wood_noise = _bandpass(_pink_noise(n, rng), 400.0, 900.0, sr=sr) * np.exp(-t / 0.018)
    mono = (0.75 * sub + 0.55 * wood_noise).astype(np.float32)
    return normalize_peak(apply_edge_fades(pan_mono_to_stereo(mono, 0.0), sr, 15.0, 20.0), target_dbfs=-3.0)


def wood_crank(duration: float = 0.75, sr: int = SAMPLE_RATE) -> np.ndarray:
    """Warm, muted wooden ratchet clicks (4 gentle taps, non-harsh)."""
    rng = _rng_for(f"wood_crank_{duration}")
    n = int(sr * duration)
    mono = np.zeros(n, dtype=np.float32)
    num_clicks = 4
    for i in range(num_clicks):
        t0 = 0.04 + i * (duration - 0.14) / max(1, num_clicks - 1)
        idx = int(t0 * sr)
        ks = _karplus_strong(float(210 + i * 18), 0.065, 0.86, rng, sr=sr)
        end = min(n, idx + ks.shape[0])
        mono[idx:end] += ks[: end - idx] * (0.75 + 0.20 * (i % 2))
    mono = _lowpass(mono, 1600.0, sr=sr, order=2)
    pan = np.linspace(-0.2, 0.15, n, dtype=np.float32)
    return normalize_peak(apply_edge_fades(pan_mono_to_stereo(mono, pan), sr, 15.0, 25.0), target_dbfs=-3.0)


def wood_slide(duration: float = 0.65, sr: int = SAMPLE_RATE) -> np.ndarray:
    """Wooden sluice board sliding up in muddy groove."""
    rng = _rng_for(f"wood_slide_{duration}")
    n = int(sr * duration)
    t = np.linspace(0.0, duration, n, dtype=np.float32)
    scrape = _bandpass(_pink_noise(n, rng), 260.0, 820.0, sr=sr)
    env = np.maximum(0.0, np.sin(np.pi * t / duration)) ** 0.7
    ks = _karplus_strong(165.0, duration, 0.97, rng, sr=sr) * 0.35
    mono = scrape * env * 0.8 + ks * env
    return normalize_peak(apply_edge_fades(pan_mono_to_stereo(mono, 0.0), sr, 15.0, 25.0), target_dbfs=-3.0)


def rope_creak(duration: float = 1.5, sr: int = SAMPLE_RATE) -> np.ndarray:
    """Strained wet rope & wooden pole creaking under heavy net."""
    rng = _rng_for(f"rope_creak_{duration}")
    n = int(sr * duration)
    t = np.linspace(0.0, duration, n, dtype=np.float32)
    mono = np.zeros(n, dtype=np.float32)
    for offset, f0 in [(0.05, 190.0), (0.55, 225.0), (1.02, 260.0)]:
        idx = int(offset * sr)
        if idx >= n:
            continue
        ks = _karplus_strong(f0, 0.38, 0.985, rng, sr=sr)
        end = min(n, idx + ks.shape[0])
        mono[idx:end] += ks[: end - idx] * 0.7
    rub = _bandpass(_pink_noise(n, rng), 320.0, 950.0, sr=sr) * (0.25 + 0.25 * np.sin(2.0 * np.pi * 2.8 * t))
    mono += rub
    return normalize_peak(apply_edge_fades(pan_mono_to_stereo(mono, -0.15), sr, 15.0, 30.0), target_dbfs=-3.0)


def elastic_snap_twang(sr: int = SAMPLE_RATE) -> np.ndarray:
    """3-layer tail snap: 10ms crack + pitch-swept Karplus-Strong twang + Minnaert splash."""
    rng = _rng_for("elastic_snap_twang")
    dur = 0.75
    n = int(sr * dur)
    mono = np.zeros(n, dtype=np.float32)

    # Layer 1: 10ms sharp crack
    n_crack = int(sr * 0.015)
    crack = _bandpass(_pink_noise(n_crack, rng), 800.0, 4200.0, sr=sr) * np.exp(-np.linspace(0, 5, n_crack))
    mono[:n_crack] += crack * 1.1

    # Layer 2: Karplus-Strong twang
    twang = _karplus_strong(210.0, 0.35, 0.988, rng, sr=sr)
    mono[: twang.shape[0]] += twang * 0.85

    # Layer 3: Minnaert splash at +40ms
    splash = minnaert_water_rush(duration=0.55, intensity=0.9, pan_start=-0.2, pan_end=0.35, sr=sr)
    stereo = pan_mono_to_stereo(mono, 0.0)
    idx_splash = int(0.040 * sr)
    end_s = min(n, idx_splash + splash.shape[0])
    stereo[idx_splash:end_s] += splash[: end_s - idx_splash] * 0.75
    return normalize_peak(apply_edge_fades(stereo, sr, 15.0, 35.0), target_dbfs=-2.5)


def axe_chop_fall(sr: int = SAMPLE_RATE) -> np.ndarray:
    """2 crisp axe chops 0.25s apart + filtered pink noise leaf rustle + tree thud."""
    rng = _rng_for("axe_chop_fall")
    dur = 1.65
    n = int(sr * dur)
    stereo = np.zeros((n, 2), dtype=np.float32)

    for chop_t in (0.02, 0.27):
        idx = int(chop_t * sr)
        ks = _karplus_strong(340.0, 0.14, 0.91, rng, sr=sr)
        crack = _bandpass(_pink_noise(int(sr * 0.04), rng), 700.0, 3400.0, sr=sr)
        hit = ks.copy()
        hit[: crack.shape[0]] += crack * 0.9
        hit_st = pan_mono_to_stereo(hit, -0.2)
        end = min(n, idx + hit_st.shape[0])
        stereo[idx:end] += hit_st[: end - idx]

    # Leaf rustle during fall (0.5s -> 1.3s)
    rustle_n = int(sr * 0.85)
    t_r = np.linspace(0.0, 0.85, rustle_n, dtype=np.float32)
    rustle = _bandpass(_pink_noise(rustle_n, rng), 900.0, 3600.0, sr=sr) * np.exp(-t_r / 0.35) * 0.45
    r_idx = int(0.48 * sr)
    stereo[r_idx : r_idx + rustle_n] += pan_mono_to_stereo(rustle, np.linspace(-0.2, 0.3, rustle_n))

    # Heavy tree impact at 1.15s: wood thud + deep sub-thump (75Hz -> 38Hz)
    thud = wood_thud(sr=sr)
    t_idx = int(1.15 * sr)
    end_t = min(n, t_idx + thud.shape[0])
    stereo[t_idx:end_t] += thud[: end_t - t_idx] * 0.95

    sub_n = min(int(sr * 0.24), n - t_idx)
    if sub_n > 0:
        ts = np.linspace(0.0, sub_n / sr, sub_n, dtype=np.float64)
        f_sub = 75.0 * np.exp(-ts / 0.065) + 38.0 * (1.0 - np.exp(-ts / 0.065))
        ph = 2.0 * np.pi * np.cumsum(f_sub) / sr
        sub_wave = (np.sin(ph) * np.exp(-ts / 0.085) * 0.85).astype(np.float32)
        stereo[t_idx : t_idx + sub_n] += pan_mono_to_stereo(sub_wave, 0.0)
    return normalize_peak(apply_edge_fades(stereo, sr, 15.0, 35.0), target_dbfs=-2.5)


def gentle_leaf_rustle(duration: float = 2.2, sr: int = SAMPLE_RATE) -> np.ndarray:
    """Soft mangrove canopy rustle using warm bandpassed pink noise (<3.0kHz, zero harsh paper hiss)."""
    rng = _rng_for(f"leaf_rustle_{duration}")
    n = int(sr * duration)
    t = np.linspace(0.0, duration, n, dtype=np.float32)
    rustle = _bandpass(_pink_noise(n, rng), 750.0, 2800.0, sr=sr, order=3)
    rustle = _lowpass(rustle, 3000.0, sr=sr, order=2)
    env = np.maximum(0.0, np.sin(np.pi * t / duration)) * (0.62 + 0.38 * np.sin(2.0 * np.pi * 1.4 * t))
    pan = 0.3 * np.sin(2.0 * np.pi * 0.5 * t)
    return normalize_peak(apply_edge_fades(pan_mono_to_stereo(rustle * env, pan), sr, 40.0, 60.0), target_dbfs=-6.0)


def tiny_water_droplet(sr: int = SAMPLE_RATE) -> np.ndarray:
    """Delicate high-pitched water/leaf droplet plink."""
    bub = _minnaert_bubble(720.0, 0.045, 0.9, sr=sr)
    return normalize_peak(apply_edge_fades(pan_mono_to_stereo(bub, 0.1), sr, 15.0, 15.0), target_dbfs=-4.0)


def mosquito_swarm_3d(duration: float = 2.5, num_mosquitos: int = 6, sr: int = SAMPLE_RATE) -> np.ndarray:
    """6 independent FM mosquito voices with continuous 3D Doppler stereo panning."""
    rng = _rng_for(f"mosquito_{duration}_{num_mosquitos}")
    n = int(sr * duration)
    t = np.linspace(0.0, duration, n, dtype=np.float64)
    stereo = np.zeros((n, 2), dtype=np.float32)

    for idx in range(num_mosquitos):
        f0 = float(rng.uniform(500.0, 670.0))
        fm_rate1 = float(rng.uniform(1.8, 3.8))
        fm_rate2 = float(rng.uniform(4.5, 8.2))
        fm_depth1 = float(rng.uniform(16.0, 28.0))
        fm_depth2 = float(rng.uniform(8.0, 16.0))
        w_pan = float(rng.uniform(1.8, 3.8))
        phase_pan = float(rng.uniform(0.0, 2.0 * np.pi))
        swoop_rate = float(rng.uniform(0.9, 2.1))
        swoop_phase = float(rng.uniform(0.0, 2.0 * np.pi))

        # Organic pitch wobble + Doppler shift as mosquito darts past left & right ears
        pan = np.sin(w_pan * t + phase_pan)
        doppler_shift = 18.0 * np.cos(w_pan * t + phase_pan)
        inst_freq = (
            f0
            + doppler_shift
            + fm_depth1 * np.sin(2.0 * np.pi * fm_rate1 * t + idx)
            + fm_depth2 * np.sin(2.0 * np.pi * fm_rate2 * t + phase_pan)
        )
        phase = 2.0 * np.pi * np.cumsum(inst_freq) / sr
        buzz = 0.78 * np.sin(phase) + 0.17 * np.sin(2.0 * phase) + 0.05 * np.sin(3.0 * phase)
        buzz = _lowpass(buzz.astype(np.float32), 2500.0, sr=sr, order=2)

        # Swooping proximity envelope (non-steady, natural darting loudness)
        prox = (0.30 + 0.70 * np.abs(np.cos(0.5 * w_pan * t + phase_pan))) * (
            0.55 + 0.45 * np.sin(2.0 * np.pi * swoop_rate * t + swoop_phase)
        )
        stereo += pan_mono_to_stereo((buzz * prox).astype(np.float32), (0.95 * pan).astype(np.float32))

    return normalize_peak(apply_edge_fades(stereo, sr, 45.0, 60.0), target_dbfs=-4.0)


def soft_whoosh(duration: float = 0.6, pan_start: float = -0.6, pan_end: float = 0.6, sr: int = SAMPLE_RATE) -> np.ndarray:
    """Smooth stereo-panned pink-noise bandpass sweep for camera pans & transitions."""
    rng = _rng_for(f"whoosh_{duration}_{pan_start}_{pan_end}")
    n = int(sr * duration)
    t = np.linspace(0.0, duration, n, dtype=np.float32)
    pink = _pink_noise(n, rng)
    low_band = _bandpass(pink, 180.0, 520.0, sr=sr)
    mid_band = _bandpass(pink, 520.0, 1450.0, sr=sr)
    arc = np.maximum(0.0, np.sin(np.pi * t / duration))
    mono = (low_band * (1.0 - 0.5 * arc) + mid_band * arc) * (arc ** 0.85)
    pan = np.linspace(pan_start, pan_end, n, dtype=np.float32)
    return normalize_peak(apply_edge_fades(pan_mono_to_stereo(mono, pan), sr, 20.0, 25.0), target_dbfs=-4.0)


def fabric_swoosh(sr: int = SAMPLE_RATE) -> np.ndarray:
    """Bag net unfurling swoosh."""
    return soft_whoosh(duration=0.55, pan_start=-0.5, pan_end=0.3, sr=sr)


def curtain_whoosh_thump(sr: int = SAMPLE_RATE) -> np.ndarray:
    """Snappy 0.28s mosquito-net fabric 'phut!' snap + downward swoosh + soft floor settle thump."""
    rng = _rng_for("curtain_phut")
    whoosh = soft_whoosh(duration=0.30, pan_start=0.25, pan_end=-0.25, sr=sr)
    # Crisp cloth snap ('phut!') right at 0.08s
    snap_n = int(sr * 0.06)
    ts = np.linspace(0.0, 0.06, snap_n, dtype=np.float32)
    snap_mono = _bandpass(_pink_noise(snap_n, rng), 450.0, 2200.0, sr=sr) * np.exp(-ts / 0.015) * 1.15
    snap_st = pan_mono_to_stereo(snap_mono, 0.0)

    thump = wood_thud(sr=sr)
    n = max(whoosh.shape[0], int(0.24 * sr) + thump.shape[0])
    out = np.zeros((n, 2), dtype=np.float32)
    out[: whoosh.shape[0]] += whoosh * 0.85
    s_idx = int(0.06 * sr)
    out[s_idx : s_idx + snap_st.shape[0]] += snap_st * 0.90
    idx = int(0.23 * sr)
    out[idx : idx + thump.shape[0]] += thump * 0.55
    return normalize_peak(apply_edge_fades(out, sr, 15.0, 25.0), target_dbfs=-3.0)


def flashlight_click(sr: int = SAMPLE_RATE) -> np.ndarray:
    """Crisp mechanical flashlight switch click."""
    rng = _rng_for("flashlight_click")
    dur = 0.08
    n = int(sr * dur)
    ks1 = _karplus_strong(1350.0, dur, 0.82, rng, sr=sr)
    ks2 = _karplus_strong(2200.0, dur, 0.78, rng, sr=sr)
    mono = ks1 * 0.6 + ks2 * 0.4
    return normalize_peak(apply_edge_fades(pan_mono_to_stereo(mono, 0.0), sr, 15.0, 15.0), target_dbfs=-3.0)


def wet_dump(sr: int = SAMPLE_RATE) -> np.ndarray:
    """Wet shrimp pile dumped onto the wooden hut floor."""
    thud = wood_thud(sr=sr)
    bloops = water_bloop_burst(count=4, sr=sr)
    n = max(thud.shape[0], int(0.05 * sr) + bloops.shape[0])
    out = np.zeros((n, 2), dtype=np.float32)
    out[: thud.shape[0]] += thud * 0.75
    idx = int(0.04 * sr)
    out[idx : idx + bloops.shape[0]] += bloops * 0.85
    return normalize_peak(apply_edge_fades(out, sr, 15.0, 25.0), target_dbfs=-3.0)


_FOLEY_FUNCS = {
    "minnaert_water_rush": minnaert_water_rush,
    "water_bloop_burst": water_bloop_burst,
    "wood_thud": wood_thud,
    "wood_crank": wood_crank,
    "wood_slide": wood_slide,
    "rope_creak": rope_creak,
    "elastic_snap_twang": elastic_snap_twang,
    "axe_chop_fall": axe_chop_fall,
    "gentle_leaf_rustle": gentle_leaf_rustle,
    "tiny_water_droplet": tiny_water_droplet,
    "mosquito_swarm_3d": mosquito_swarm_3d,
    "soft_whoosh": soft_whoosh,
    "fabric_swoosh": fabric_swoosh,
    "curtain_whoosh_thump": curtain_whoosh_thump,
    "flashlight_click": flashlight_click,
    "wet_dump": wet_dump,
}


def render_foley_sfx(name: str, sr: int = SAMPLE_RATE, **params: Any) -> np.ndarray:
    """Render any named physical-modeling Foley SFX."""
    if name not in _FOLEY_FUNCS:
        raise KeyError(f"Unknown Foley SFX '{name}'. Available: {sorted(_FOLEY_FUNCS)}")
    return _FOLEY_FUNCS[name](sr=sr, **params)
