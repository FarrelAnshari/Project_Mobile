"""
Generator Background Music (BGM) modern explainer ceria untuk video iklan PARKIN.
Durasi: ~108 detik, tempo 112 BPM, progresi electric piano/marimba hangat +
bass bulat + perkusi shaker/kick lembut + low-pass & reverb ringan.

Simpan ke: promo-video/public/audio/bgm.mp3
Secara default tidak menimpa file bgm.mp3 jika sudah ada (gunakan --force untuk buat ulang).
"""

import argparse
import shutil
import subprocess
import tempfile
import wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
BPM = 112.0
BEAT = 60.0 / BPM
BAR = BEAT * 4.0
ROOT_DIR = Path(__file__).resolve().parent.parent
OUT_BGM = ROOT_DIR / "public" / "audio" / "bgm.mp3"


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
    raise FileNotFoundError("ffmpeg tidak ditemukan.")


def add_note(buf: np.ndarray, start_s: float, dur_s: float, wave_fn) -> None:
    s = int(start_s * SR)
    n = int(dur_s * SR)
    if s >= len(buf) or n <= 0:
        return
    e = min(len(buf), s + n)
    t = np.arange(e - s, dtype=np.float64) / SR
    buf[s:e] += wave_fn(t)


def epiano_tone(freq: float, amp: float):
    def fn(t: np.ndarray) -> np.ndarray:
        env = np.minimum(1.0, t / 0.018) * np.exp(-t * 1.55)
        body = (
            np.sin(2.0 * np.pi * freq * t)
            + 0.28 * np.sin(2.0 * np.pi * freq * 2.0 * t) * np.exp(-t * 3.8)
            + 0.08 * np.sin(2.0 * np.pi * freq * 3.0 * t) * np.exp(-t * 6.5)
        )
        return body * env * amp
    return fn


def marimba_pluck(freq: float, amp: float):
    def fn(t: np.ndarray) -> np.ndarray:
        env = np.minimum(1.0, t / 0.005) * np.exp(-t * 7.8)
        tone = np.sin(2.0 * np.pi * freq * t) + 0.16 * np.sin(2.0 * np.pi * freq * 4.0 * t) * np.exp(-t * 18.0)
        return tone * env * amp
    return fn


def soft_bass(freq: float, amp: float):
    def fn(t: np.ndarray) -> np.ndarray:
        env = np.minimum(1.0, t / 0.02) * np.exp(-t * 2.8)
        tone = np.sin(2.0 * np.pi * freq * t) + 0.18 * np.sin(2.0 * np.pi * freq * 2.0 * t)
        return tone * env * amp
    return fn


def soft_kick(amp: float):
    def fn(t: np.ndarray) -> np.ndarray:
        f = 115.0 * np.exp(-t * 28.0) + 46.0
        phase = 2.0 * np.pi * np.cumsum(f) / SR
        return np.sin(phase) * np.exp(-t * 16.0) * amp
    return fn


def soft_shaker(rng: np.random.Generator, amp: float):
    def fn(t: np.ndarray) -> np.ndarray:
        noise = rng.standard_normal(len(t))
        sos = butter(2, [4200.0, 9500.0], btype="bandpass", fs=SR, output="sos")
        filtered = sosfilt(sos, noise)
        env = np.minimum(1.0, t / 0.006) * np.exp(-t * 42.0)
        return filtered * env * amp
    return fn


def apply_light_reverb(left: np.ndarray, right: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    taps = [(0.043, 0.18), (0.089, 0.12), (0.147, 0.08)]
    rl = left.copy()
    rr = right.copy()
    for delay_s, gain in taps:
        d = int(delay_s * SR)
        if d < len(left):
            rl[d:] += right[:-d] * gain
            rr[d:] += left[:-d] * gain
    return rl, rr


def generate_bgm(force: bool = False, min_duration_sec: float = 108.0) -> Path:
    if OUT_BGM.exists() and not force:
        print(f"[BGM] Skip (file sudah ada): {OUT_BGM.relative_to(ROOT_DIR)}")
        return OUT_BGM

    ffmpeg_bin = find_ffmpeg()
    rng = np.random.default_rng(112)

    # Progresi ceria explainer: Cmaj7 - G6 - Am7 - Fmaj7
    progression = [
        {"bass": 130.81, "chords": [261.63, 329.63, 392.00, 493.88], "arp": [523.25, 659.25, 783.99, 659.25]},
        {"bass": 98.00,  "chords": [246.94, 293.66, 392.00, 440.00], "arp": [493.88, 587.33, 783.99, 587.33]},
        {"bass": 110.00, "chords": [261.63, 329.63, 392.00, 440.00], "arp": [523.25, 659.25, 880.00, 659.25]},
        {"bass": 87.31,  "chords": [220.00, 261.63, 329.63, 392.00], "arp": [440.00, 523.25, 659.25, 523.25]},
    ]

    total_bars = int(np.ceil(min_duration_sec / BAR))
    total_dur = total_bars * BAR
    n = int(total_dur * SR)

    left = np.zeros(n, dtype=np.float64)
    right = np.zeros(n, dtype=np.float64)

    for bar_idx in range(total_bars):
        bar_t = bar_idx * BAR
        prog = progression[bar_idx % len(progression)]

        # 1. Electric piano chord pad hangat (dua sentuhan per bar)
        for offset in (0.0, BEAT * 2.0):
            for c_idx, freq in enumerate(prog["chords"]):
                amp = 0.085 if offset == 0.0 else 0.062
                target = left if c_idx % 2 == 0 else right
                other = right if c_idx % 2 == 0 else left
                add_note(target, bar_t + offset, BEAT * 2.4, epiano_tone(freq, amp))
                add_note(other, bar_t + offset, BEAT * 2.4, epiano_tone(freq, amp * 0.65))

        # 2. Marimba arpeggio halus (masuk lebih penuh mulai bar ke-2)
        arp_amp = 0.048 if bar_idx >= 1 else 0.028
        for step in range(8):
            note_t = bar_t + step * (BEAT * 0.5)
            freq = prog["arp"][step % len(prog["arp"])]
            if step % 2 == 0:
                add_note(left, note_t, 0.34, marimba_pluck(freq, arp_amp))
                add_note(right, note_t, 0.34, marimba_pluck(freq, arp_amp * 0.55))
            else:
                add_note(right, note_t, 0.34, marimba_pluck(freq, arp_amp))
                add_note(left, note_t, 0.34, marimba_pluck(freq, arp_amp * 0.55))

        # 3. Bass bulat lembut
        for b_off, b_amp in ((0.0, 0.22), (BEAT * 2.5, 0.14)):
            add_note(left, bar_t + b_off, BEAT * 1.4, soft_bass(prog["bass"], b_amp))
            add_note(right, bar_t + b_off, BEAT * 1.4, soft_bass(prog["bass"], b_amp))

        # 4. Kick pelan & shaker lembut
        for k_beat in (0, 2):
            add_note(left, bar_t + k_beat * BEAT, 0.22, soft_kick(0.20))
            add_note(right, bar_t + k_beat * BEAT, 0.22, soft_kick(0.20))
        for s_step in range(8):
            s_amp = 0.055 if s_step % 2 == 1 else 0.025
            add_note(left, bar_t + s_step * BEAT * 0.5, 0.09, soft_shaker(rng, s_amp * 0.9))
            add_note(right, bar_t + s_step * BEAT * 0.5, 0.09, soft_shaker(rng, s_amp))

    # Reverb stereo halus + low-pass lembut agar tidak menyaingi vokal narator
    left, right = apply_light_reverb(left, right)
    lp = butter(2, 2600.0, btype="lowpass", fs=SR, output="sos")
    hp = butter(2, 48.0, btype="highpass", fs=SR, output="sos")
    left = sosfilt(hp, sosfilt(lp, left))
    right = sosfilt(hp, sosfilt(lp, right))

    peak = max(np.max(np.abs(left)), np.max(np.abs(right))) + 1e-8
    stereo = np.column_stack([left / peak * 0.80, right / peak * 0.80])
    pcm = (stereo * 32767.0).astype(np.int16)

    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        wav_path = Path(tmp.name)
    try:
        with wave.open(str(wav_path), "wb") as wf:
            wf.setnchannels(2)
            wf.setsampwidth(2)
            wf.setframerate(SR)
            wf.writeframes(pcm.tobytes())

        OUT_BGM.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(
            [
                ffmpeg_bin,
                "-y",
                "-hide_banner",
                "-loglevel",
                "error",
                "-i",
                str(wav_path),
                "-af",
                "loudnorm=I=-16:TP=-2:LRA=8",
                "-ar",
                str(SR),
                "-ac",
                "2",
                "-b:a",
                "160k",
                str(OUT_BGM),
            ],
            check=True,
        )
    finally:
        wav_path.unlink(missing_ok=True)

    print(f"[BGM] OK -> {OUT_BGM.relative_to(ROOT_DIR)} ({total_dur:.1f}s @ {BPM:.0f} BPM)")
    return OUT_BGM


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Generate BGM explainer ceria untuk PARKIN")
    parser.add_argument("--force", action="store_true", help="Timpa bgm.mp3 yang sudah ada")
    args = parser.parse_args()
    generate_bgm(force=args.force)
