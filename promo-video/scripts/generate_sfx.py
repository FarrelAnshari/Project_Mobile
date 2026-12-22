"""
Generator Sound Effects (SFX) modern & bersih untuk video iklan PARKIN.
Menggunakan numpy + scipy untuk timbre halus (tidak harsh/cempreng), lalu
dikonversi ke .mp3 di promo-video/public/audio/ memakai FFmpeg bawaan Remotion.
"""

import shutil
import subprocess
import tempfile
import wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
ROOT_DIR = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT_DIR / "public" / "audio"


def find_ffmpeg() -> str:
    remotion_dir = ROOT_DIR / "node_modules" / "@remotion"
    if remotion_dir.exists():
        for name in ("ffmpeg.exe", "ffmpeg"):
            matches = list(remotion_dir.rglob(name))
            for m in matches:
                if m.is_file():
                    return str(m)
    found = shutil.which("ffmpeg")
    if found:
        return found
    raise FileNotFoundError("ffmpeg tidak ditemukan di node_modules/@remotion maupun PATH.")


def save_mp3(ffmpeg_bin: str, stereo: np.ndarray, out_path: Path, bitrate: str = "160k") -> None:
    stereo = np.clip(stereo, -0.98, 0.98)
    pcm = (stereo * 32767.0).astype(np.int16)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        wav_path = Path(tmp.name)
    try:
        with wave.open(str(wav_path), "wb") as wf:
            wf.setnchannels(2)
            wf.setsampwidth(2)
            wf.setframerate(SR)
            wf.writeframes(pcm.tobytes())
        out_path.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(
            [
                ffmpeg_bin,
                "-y",
                "-hide_banner",
                "-loglevel",
                "error",
                "-i",
                str(wav_path),
                "-ar",
                str(SR),
                "-ac",
                "2",
                "-b:a",
                bitrate,
                str(out_path),
            ],
            check=True,
        )
    finally:
        wav_path.unlink(missing_ok=True)


def make_whoosh(rng: np.random.Generator) -> np.ndarray:
    """Filtered noise sweep halus 0.32s untuk transisi antar scene."""
    dur = 0.32
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = rng.standard_normal(n)

    # Sapuan bandpass dari 260 Hz -> 2200 Hz -> 600 Hz
    out = np.zeros(n, dtype=np.float64)
    chunks = 16
    step = n // chunks
    for i in range(chunks):
        frac = i / max(1, chunks - 1)
        center = 280.0 + 1850.0 * np.sin(np.pi * frac) ** 1.3
        low = max(80.0, center * 0.52)
        high = min(SR * 0.45, center * 1.65)
        sos = butter(2, [low, high], btype="bandpass", fs=SR, output="sos")
        sl = slice(i * step, n if i == chunks - 1 else (i + 1) * step)
        out[sl] = sosfilt(sos, noise[sl])

    env = np.sin(np.pi * (t / dur)) ** 1.6
    sig = out * env
    sig = sig / (np.max(np.abs(sig)) + 1e-8) * 0.65
    # Sedikit efek gerak stereo kiri -> kanan
    pan = np.linspace(0.75, 1.0, n)
    return np.column_stack([sig * pan[::-1], sig * pan])


def make_pop() -> np.ndarray:
    """Pitch-drop sine/triangle blip pendek 0.12s saat ikon/kartu muncul."""
    dur = 0.12
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = 620.0 * np.exp(-t * 14.0) + 190.0
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    sine = np.sin(phase)
    tri = 2.0 / np.pi * np.arcsin(np.sin(phase))
    wave_sig = 0.72 * sine + 0.28 * tri
    env = np.exp(-t * 26.0) * np.minimum(1.0, t / 0.004)
    sos = butter(2, 3200.0, btype="lowpass", fs=SR, output="sos")
    sig = sosfilt(sos, wave_sig * env)
    sig = sig / (np.max(np.abs(sig)) + 1e-8) * 0.72
    return np.column_stack([sig, sig])


def make_tick() -> np.ndarray:
    """Detak woodblock/jam pendek & lembut 0.09s untuk momen waktu berjalan."""
    dur = 0.09
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    body = np.sin(2.0 * np.pi * 880.0 * t) * np.exp(-t * 68.0)
    overtone = np.sin(2.0 * np.pi * 1760.0 * t) * np.exp(-t * 115.0) * 0.35
    sig = body + overtone
    sos = butter(2, 2600.0, btype="lowpass", fs=SR, output="sos")
    sig = sosfilt(sos, sig)
    sig = sig / (np.max(np.abs(sig)) + 1e-8) * 0.58
    return np.column_stack([sig, sig])


def make_chime() -> np.ndarray:
    """Harmoni chord mayor-9 lembut seperti sparkle/bell positif saat logo PARKIN muncul."""
    dur = 0.85
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    notes = [
        (523.25, 0.00, 0.34),  # C5
        (659.25, 0.06, 0.30),  # E5
        (783.99, 0.12, 0.28),  # G5
        (987.77, 0.18, 0.22),  # B5
        (1174.66, 0.24, 0.18), # D6
    ]
    left = np.zeros(n, dtype=np.float64)
    right = np.zeros(n, dtype=np.float64)
    for idx, (freq, delay, amp) in enumerate(notes):
        dt = t - delay
        mask = dt >= 0
        env = np.zeros(n)
        env[mask] = np.minimum(1.0, dt[mask] / 0.012) * np.exp(-dt[mask] * 4.4)
        tone = (
            np.sin(2.0 * np.pi * freq * np.maximum(0, dt))
            + 0.22 * np.sin(2.0 * np.pi * freq * 2.0 * np.maximum(0, dt)) * np.exp(-np.maximum(0, dt) * 8.0)
        ) * env * amp
        pan = 0.35 + 0.3 * (idx / max(1, len(notes) - 1))
        left += tone * (1.0 - pan * 0.35)
        right += tone * (0.65 + pan * 0.35)

    sos = butter(2, 4600.0, btype="lowpass", fs=SR, output="sos")
    left = sosfilt(sos, left)
    right = sosfilt(sos, right)
    peak = max(np.max(np.abs(left)), np.max(np.abs(right))) + 1e-8
    return np.column_stack([left / peak * 0.68, right / peak * 0.68])


def make_click(rng: np.random.Generator) -> np.ndarray:
    """UI tap lembut 0.07s saat jari menyentuh mockup HP."""
    dur = 0.07
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    thump = np.sin(2.0 * np.pi * (950.0 * np.exp(-t * 45.0) + 280.0) * t) * np.exp(-t * 85.0)
    tap_noise = rng.standard_normal(n) * np.exp(-t * 140.0) * 0.22
    sos = butter(2, 3400.0, btype="lowpass", fs=SR, output="sos")
    sig = sosfilt(sos, thump + tap_noise)
    sig = sig / (np.max(np.abs(sig)) + 1e-8) * 0.62
    return np.column_stack([sig, sig])


def make_ding() -> np.ndarray:
    """Bell notifikasi cerah & hangat 0.65s untuk momen CTA penutup."""
    dur = 0.68
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    n1 = np.sin(2.0 * np.pi * 783.99 * t) * np.exp(-t * 5.2) * 0.55  # G5
    dt2 = np.maximum(0.0, t - 0.09)
    n2 = (t >= 0.09) * np.sin(2.0 * np.pi * 1046.5 * dt2) * np.exp(-dt2 * 4.5) * 0.72  # C6
    shimmer = (t >= 0.09) * np.sin(2.0 * np.pi * 2093.0 * dt2) * np.exp(-dt2 * 10.0) * 0.16
    sig = (n1 + n2 + shimmer) * np.minimum(1.0, t / 0.006)
    sos = butter(2, 4800.0, btype="lowpass", fs=SR, output="sos")
    sig = sosfilt(sos, sig)
    sig = sig / (np.max(np.abs(sig)) + 1e-8) * 0.68
    return np.column_stack([sig, sig * 0.96])


def generate_all_sfx() -> list[str]:
    ffmpeg_bin = find_ffmpeg()
    rng = np.random.default_rng(2026)
    specs = {
        "whoosh.mp3": make_whoosh(rng),
        "pop.mp3": make_pop(),
        "tick.mp3": make_tick(),
        "chime.mp3": make_chime(),
        "click.mp3": make_click(rng),
        "ding.mp3": make_ding(),
    }
    generated = []
    for name, stereo in specs.items():
        path = OUT_DIR / name
        save_mp3(ffmpeg_bin, stereo, path)
        generated.append(name)
        print(f"[SFX] OK -> {path.relative_to(ROOT_DIR)} ({len(stereo)/SR:.2f}s)")
    return generated


if __name__ == "__main__":
    generate_all_sfx()
