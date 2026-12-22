"""
Generator Voiceover Studio-Grade (Male Indonesian Native), BGM Groovy, SFX Pack,
dan Sinkronisasi Presisi beatFrames — Parkin Promo Video.

Upgrade kualitas audio & storytelling:
- Default voice: id-ID-ArdiNeural (pria Indonesia native, artikulasi tegas, energik & natural)
- Sintesis PER SEGMEN dengan variasi pitch (-2Hz s.d. -4Hz), rate (+3% s.d. +5%),
  dan jeda napas alami (180ms - 300ms)
- Rekam posisi startFrame eksak tiap segmen (`beatFrames`) ke src/audioTimings.ts
  agar animasi visual & SFX sinkron presisi dengan voiceover
- Mastering studio warm-male vocal + FFmpeg loudnorm (-15 LUFS)
- Upbeat corporate-tech BGM loop (112 BPM) di public/bgm.mp3
- Pack SFX UI studio di public/sfx/ (pop, whoosh, ding, alert, beep, success)
"""

import argparse
import array
import asyncio
import json
import math
import random
import shutil
import struct
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

FPS = 60
LEAD_PAD_SEC = 0.25
TAIL_PAD_SEC = 0.65

ROOT_DIR = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT_DIR / "public" / "audio"
SFX_DIR = ROOT_DIR / "public" / "sfx"
BGM_PATH = ROOT_DIR / "public" / "bgm.mp3"
OUTPUT_TS = ROOT_DIR / "src" / "audioTimings.ts"

# Naskah interaktif, kasual-tegas, alur Masalah -> Penasaran -> Solusi -> Demo -> CTA
SCENES = [
    {
        "id": "scene1",
        "segments": [
            {
                "text": "Jujur deh... pernah nggak sih, kamu hampir telat masuk kelas, cuma gara-gara muter-muter cari parkir?",
                "rate": "+5%",
                "pitch": "-2Hz",
                "pauseAfterMs": 220,
                "subtitles": [
                    "Jujur deh, pernah hampir telat kelas",
                    "cuma gara-gara cari parkir?",
                ],
            },
            {
                "text": "Delapan puluh tujuh persen mahasiswa pasti pernah ngalamin ini!",
                "rate": "+4%",
                "pitch": "-3Hz",
                "pauseAfterMs": 0,
                "subtitles": ["87% mahasiswa pasti pernah ngalamin ini!"],
            },
        ],
    },
    {
        "id": "scene2",
        "segments": [
            {
                "text": "Datang ke Parkiran Satu... penuh.",
                "rate": "+4%",
                "pitch": "-3Hz",
                "pauseAfterMs": 180,
                "subtitles": ["Datang ke Parkiran 1... PENUH!"],
            },
            {
                "text": "Geser ke belakang... antre panjang.",
                "rate": "+4%",
                "pitch": "-3Hz",
                "pauseAfterMs": 200,
                "subtitles": ["Geser ke belakang... ANTRE PANJANG!"],
            },
            {
                "text": "Waktu terbuang hampir lima belas menit cuma buat menebak!",
                "rate": "+5%",
                "pitch": "-2Hz",
                "pauseAfterMs": 300,
                "subtitles": ["15 menit terbuang cuma buat menebak!"],
            },
            {
                "text": "Nah, gimana kalau kamu bisa langsung tahu slot parkir yang kosong, bahkan sebelum sampai di gerbang kampus?",
                "rate": "+3%",
                "pitch": "-4Hz",
                "pauseAfterMs": 0,
                "subtitles": [
                    "Gimana kalau bisa tahu slot kosong...",
                    "SEBELUM sampai gerbang kampus?",
                ],
            },
        ],
    },
    {
        "id": "scene3",
        "segments": [
            {
                "text": "Ini dia jawabannya! Kenalkan, Parkin.",
                "rate": "+3%",
                "pitch": "-3Hz",
                "pauseAfterMs": 240,
                "subtitles": ["Ini dia jawabannya! Kenalkan, PARKIN!"],
            },
            {
                "text": "Aplikasi smart campus parking yang ubah drama cari parkir lima belas menit, jadi cukup dua menit langsung dapat tempat!",
                "rate": "+5%",
                "pitch": "-3Hz",
                "pauseAfterMs": 0,
                "subtitles": [
                    "Smart campus parking di ponselmu:",
                    "15 menit muter → 2 menit langsung parkir!",
                ],
            },
        ],
    },
    {
        "id": "scene4",
        "segments": [
            {
                "text": "Caranya gampang banget! Pertama, cek lima area parkir kampus secara real-time.",
                "rate": "+5%",
                "pitch": "-3Hz",
                "pauseAfterMs": 180,
                "subtitles": ["1. Cek 5 area parkir secara real-time."],
            },
            {
                "text": "Parkin langsung kasih rekomendasi area paling lega, kayak Parkiran Dua.",
                "rate": "+5%",
                "pitch": "-3Hz",
                "pauseAfterMs": 260,
                "subtitles": ["Rekomendasi otomatis: PARKIRAN 2 lega!"],
            },
            {
                "text": "Kedua, buka Peta GPS dengan geofencing.",
                "rate": "+4%",
                "pitch": "-3Hz",
                "pauseAfterMs": 180,
                "subtitles": ["2. Peta Kampus GPS & Geofencing."],
            },
            {
                "text": "Tinggal ikutin rute terdekat, cuma delapan puluh lima meter dari posisimu!",
                "rate": "+5%",
                "pitch": "-3Hz",
                "pauseAfterMs": 260,
                "subtitles": ["Ikuti rute terdekat, cuma 85m darimu!"],
            },
            {
                "text": "Ketiga, intip grafik prediksi kepadatan per jam, biar kamu bisa pilih jam berangkat paling aman.",
                "rate": "+5%",
                "pitch": "-3Hz",
                "pauseAfterMs": 240,
                "subtitles": [
                    "3. Grafik prediksi kepadatan per jam,",
                    "pilih waktu berangkat paling aman.",
                ],
            },
            {
                "text": "Terakhir, tinggal scan QR tiket di gerbang... langsung masuk, tanpa antre!",
                "rate": "+5%",
                "pitch": "-3Hz",
                "pauseAfterMs": 0,
                "subtitles": [
                    "4. Scan QR tiket langsung di gerbang...",
                    "Check-In Berhasil! Tanpa antre!",
                ],
            },
        ],
    },
    {
        "id": "scene5",
        "segments": [
            {
                "text": "Nggak ada lagi drama telat kuliah gara-gara parkiran.",
                "rate": "+4%",
                "pitch": "-3Hz",
                "pauseAfterMs": 200,
                "subtitles": ["Nggak ada lagi drama telat kuliah!"],
            },
            {
                "text": "Lebih cepat, lebih pasti, dan pastinya anti ribet.",
                "rate": "+3%",
                "pitch": "-4Hz",
                "pauseAfterMs": 220,
                "subtitles": ["Lebih cepat. Lebih pasti. Anti ribet."],
            },
            {
                "text": "Yuk, cobain Parkin sekarang, dan mulai hari kuliahmu tanpa stres!",
                "rate": "+4%",
                "pitch": "-3Hz",
                "pauseAfterMs": 0,
                "subtitles": [
                    "Yuk, cobain PARKIN sekarang!",
                    "Mulai hari kuliahmu tanpa stres!",
                ],
            },
        ],
    },
]

VOCAL_MASTER_FILTER = "loudnorm=I=-15:TP=-1.5:LRA=9"


def find_ffmpeg() -> str | None:
    remotion_dir = ROOT_DIR / "node_modules" / "@remotion"
    if remotion_dir.exists():
        matches = list(remotion_dir.rglob("ffmpeg.exe")) + list(remotion_dir.rglob("ffmpeg"))
        for m in matches:
            if m.is_file():
                return str(m)
    return shutil.which("ffmpeg")


# ---------------------------------------------------------------------------
# Pure-Python MPEG Layer III duration parser
# ---------------------------------------------------------------------------
BITRATES_V1_L3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0]
BITRATES_V2_L3 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0]
SAMPLERATES_V1 = [44100, 48000, 32000, 0]
SAMPLERATES_V2 = [22050, 24000, 16000, 0]
SAMPLERATES_V25 = [11025, 12000, 8000, 0]


def get_mp3_duration_seconds(path: Path) -> float:
    data = path.read_bytes()
    size = len(data)
    pos = 0

    if size >= 10 and data[:3] == b"ID3":
        tag_size = (
            ((data[6] & 0x7F) << 21)
            | ((data[7] & 0x7F) << 14)
            | ((data[8] & 0x7F) << 7)
            | (data[9] & 0x7F)
        )
        pos = 10 + tag_size

    total_seconds = 0.0
    frames = 0

    while pos + 4 <= size:
        b0 = data[pos]
        b1 = data[pos + 1]
        if b0 == 0xFF and (b1 & 0xE0) == 0xE0:
            header = struct.unpack(">I", data[pos : pos + 4])[0]
            version_id = (header >> 19) & 0x3
            layer = (header >> 17) & 0x3
            bitrate_idx = (header >> 12) & 0xF
            samplerate_idx = (header >> 10) & 0x3
            padding = (header >> 9) & 0x1

            if version_id == 1 or layer != 1 or bitrate_idx in (0, 15) or samplerate_idx == 3:
                pos += 1
                continue

            if version_id == 3:
                bitrate = BITRATES_V1_L3[bitrate_idx] * 1000
                samplerate = SAMPLERATES_V1[samplerate_idx]
                samples_per_frame = 1152
                frame_len = int((144 * bitrate) / samplerate) + padding
            else:
                bitrate = BITRATES_V2_L3[bitrate_idx] * 1000
                samplerate = (
                    SAMPLERATES_V2[samplerate_idx]
                    if version_id == 2
                    else SAMPLERATES_V25[samplerate_idx]
                )
                samples_per_frame = 576
                frame_len = int((72 * bitrate) / samplerate) + padding

            if frame_len <= 0:
                pos += 1
                continue

            total_seconds += samples_per_frame / samplerate
            frames += 1
            pos += frame_len
        else:
            pos += 1

    if frames == 0:
        raise RuntimeError(f"Tidak dapat membaca frame MP3 dari {path}")
    return total_seconds


async def synthesize_segment(text: str, voice: str, rate: str, pitch: str, out_path: Path) -> None:
    import edge_tts

    last_err: Exception | None = None
    for attempt in range(1, 5):
        try:
            communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
            await communicate.save(str(out_path))
            if out_path.exists() and out_path.stat().st_size > 0:
                return
        except Exception as err:
            last_err = err
            print(f"[WARN] Segmen percobaan {attempt}/4 gagal ({type(err).__name__}: {err}), mencoba ulang...")
            await asyncio.sleep(1.2 * attempt)

    raise last_err or RuntimeError(f"Gagal membuat audio segmen: {text[:40]}")


# ---------------------------------------------------------------------------
# Pure-Python DSP Helpers
# ---------------------------------------------------------------------------
def _biquad_process(samples: array.array, b0: float, b1: float, b2: float, a1: float, a2: float) -> array.array:
    out = array.array("f", [0.0]) * len(samples)
    x1 = x2 = y1 = y2 = 0.0
    for i, x0 in enumerate(samples):
        y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        x2, x1 = x1, x0
        y2, y1 = y1, y0
        out[i] = y0
    return out


def _biquad_highpass(samples: array.array, sr: int, freq: float, q: float = 0.707) -> array.array:
    w0 = 2.0 * math.pi * freq / sr
    cos_w0 = math.cos(w0)
    alpha = math.sin(w0) / (2.0 * q)
    a0 = 1.0 + alpha
    b0 = (1.0 + cos_w0) / 2.0 / a0
    b1 = -(1.0 + cos_w0) / a0
    b2 = (1.0 + cos_w0) / 2.0 / a0
    a1 = -2.0 * cos_w0 / a0
    a2 = (1.0 - alpha) / a0
    return _biquad_process(samples, b0, b1, b2, a1, a2)


def _biquad_lowpass(samples: array.array, sr: int, freq: float, q: float = 0.707) -> array.array:
    w0 = 2.0 * math.pi * freq / sr
    cos_w0 = math.cos(w0)
    alpha = math.sin(w0) / (2.0 * q)
    a0 = 1.0 + alpha
    b0 = (1.0 - cos_w0) / 2.0 / a0
    b1 = (1.0 - cos_w0) / a0
    b2 = (1.0 - cos_w0) / 2.0 / a0
    a1 = -2.0 * cos_w0 / a0
    a2 = (1.0 - alpha) / a0
    return _biquad_process(samples, b0, b1, b2, a1, a2)


def _biquad_peaking(samples: array.array, sr: int, freq: float, q: float, gain_db: float) -> array.array:
    amp = 10.0 ** (gain_db / 40.0)
    w0 = 2.0 * math.pi * freq / sr
    cos_w0 = math.cos(w0)
    alpha = math.sin(w0) / (2.0 * q)
    a0 = 1.0 + alpha / amp
    b0 = (1.0 + alpha * amp) / a0
    b1 = (-2.0 * cos_w0) / a0
    b2 = (1.0 - alpha * amp) / a0
    a1 = (-2.0 * cos_w0) / a0
    a2 = (1.0 - alpha / amp) / a0
    return _biquad_process(samples, b0, b1, b2, a1, a2)


def _decode_mp3_to_mono_floats(ffmpeg_bin: str, mp3_path: Path, sr: int = 44100) -> array.array:
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        wav_path = Path(tmp.name)
    try:
        subprocess.run(
            [
                ffmpeg_bin,
                "-y",
                "-hide_banner",
                "-loglevel",
                "error",
                "-i",
                str(mp3_path),
                "-ar",
                str(sr),
                "-ac",
                "1",
                "-f",
                "wav",
                str(wav_path),
            ],
            check=True,
        )
        with wave.open(str(wav_path), "rb") as wf:
            pcm_bytes = wf.readframes(wf.getnframes())
        pcm = array.array("h")
        pcm.frombytes(pcm_bytes)
        return array.array("f", (v / 32768.0 for v in pcm))
    finally:
        wav_path.unlink(missing_ok=True)


def _trim_silence(samples: array.array, sr: int, thresh: float = 0.008) -> array.array:
    n = len(samples)
    if n == 0:
        return samples
    start = 0
    while start < n and abs(samples[start]) < thresh:
        start += 1
    end = n
    while end > start and abs(samples[end - 1]) < thresh:
        end -= 1
    pad = int(sr * 0.03)
    start = max(0, start - pad)
    end = min(n, end + pad)
    return samples[start:end] if end > start else samples


def _apply_vocal_studio_chain(samples: array.array, sr: int) -> array.array:
    x = _biquad_highpass(samples, sr, 75.0, 0.707)
    x = _biquad_peaking(x, sr, 185.0, 1.2, 2.8)
    x = _biquad_peaking(x, sr, 2900.0, 1.4, 1.8)
    x = _biquad_peaking(x, sr, 7000.0, 1.4, -3.2)

    env = 0.0
    attack = math.exp(-1.0 / (0.010 * sr))
    release = math.exp(-1.0 / (0.110 * sr))
    thresh = 0.16
    ratio = 2.4
    out = array.array("f", [0.0]) * len(x)
    for i, s in enumerate(x):
        a = abs(s)
        env = attack * env + (1.0 - attack) * a if a > env else release * env + (1.0 - release) * a
        gain = 1.0
        if env > thresh:
            db_over = 20.0 * math.log10(env / thresh)
            gain_db = -db_over * (1.0 - 1.0 / ratio)
            gain = 10.0 ** (gain_db / 20.0)
        out[i] = math.tanh(s * gain * 1.18) / math.tanh(1.18)
    return out


def _encode_wav_to_mp3(ffmpeg_bin: str, wav_path: Path, output_mp3: Path, af: str, bitrate: str = "192k") -> None:
    output_mp3.parent.mkdir(parents=True, exist_ok=True)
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
            af,
            "-ar",
            "44100",
            "-ac",
            "2",
            "-b:a",
            bitrate,
            str(output_mp3),
        ],
        check=True,
    )


def master_segments_with_ffmpeg(
    ffmpeg_bin: str,
    segment_paths: list[Path],
    pauses_ms: list[int],
    output_mp3: Path,
) -> list[tuple[float, float]]:
    """
    Gabungkan segmen kalimat dengan jeda napas alami, DSP mastering studio warm-male,
    lalu loudnorm FFmpeg. Mengembalikan list (start_sec, duration_sec) untuk tiap segmen.
    """
    sr = 44100
    joined = array.array("f")
    spans: list[tuple[float, float]] = []

    for seg_path, pause_ms in zip(segment_paths, pauses_ms):
        seg_floats = _decode_mp3_to_mono_floats(ffmpeg_bin, seg_path, sr)
        trimmed = _trim_silence(seg_floats, sr)
        start_sec = len(joined) / sr
        dur_sec = len(trimmed) / sr
        spans.append((start_sec, dur_sec))
        joined.extend(trimmed)
        if pause_ms > 0:
            joined.extend([0.0] * int(sr * (pause_ms / 1000.0)))

    mastered = _apply_vocal_studio_chain(joined, sr)
    pcm = array.array("h", (max(-32767, min(32767, int(v * 32000.0))) for v in mastered))

    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp_wav:
        wav_path = Path(tmp_wav.name)
    try:
        with wave.open(str(wav_path), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sr)
            wf.writeframes(pcm.tobytes())
        _encode_wav_to_mp3(ffmpeg_bin, wav_path, output_mp3, VOCAL_MASTER_FILTER, "192k")
    finally:
        wav_path.unlink(missing_ok=True)
    return spans


def build_subtitle_cues_from_segments(
    segments: list[dict],
    spans: list[tuple[float, float]],
    lead_pad_sec: float,
) -> tuple[list[dict], list[int]]:
    """Buat cue subtitle & beatFrames eksak dari posisi segmen aktual."""
    cues: list[dict] = []
    beat_frames: list[int] = []

    for seg, (seg_start, seg_dur) in zip(segments, spans):
        beat_frame = round((lead_pad_sec + seg_start) * FPS)
        beat_frames.append(beat_frame)
        subs = seg["subtitles"]
        if not subs:
            continue
        weights = [max(4.0, float(len(s.strip()))) for s in subs]
        total_w = sum(weights)
        start_frame = beat_frame
        end_frame_all = max(start_frame + len(subs) * 12, round((lead_pad_sec + seg_start + seg_dur) * FPS))
        total_span = max(len(subs) * 12, end_frame_all - start_frame)

        cum = 0.0
        prev_end = start_frame
        for idx, (phrase, w) in enumerate(zip(subs, weights)):
            cum += w
            if idx == len(subs) - 1:
                cue_end = end_frame_all
            else:
                raw_end = start_frame + round((cum / total_w) * total_span)
                rem = len(subs) - 1 - idx
                cue_end = min(max(prev_end + 12, end_frame_all - rem * 12), max(prev_end + 12, raw_end))
            cues.append(
                {
                    "text": phrase,
                    "startFrame": prev_end,
                    "endFrame": max(prev_end + 12, cue_end),
                }
            )
            prev_end = cues[-1]["endFrame"]
    return cues, beat_frames


# ---------------------------------------------------------------------------
# Upbeat Modern Corporate-Tech BGM (112 BPM)
# ---------------------------------------------------------------------------
def generate_upbeat_bgm(ffmpeg_bin: str, out_mp3: Path, duration_sec: float = 34.2857) -> None:
    """
    Buat BGM modern upbeat-tech (~112 BPM, 16 bar seamless loop) dengan:
    - Warm soft kick pulse di tiap beat
    - Subtle hi-hat offbeat
    - Electric-piano chord stabs (Fmaj7 -> G6 -> Em7 -> Am9)
    - Gentle rhythmic bassline
    """
    sr = 44100
    bpm = 112.0
    beat_sec = 60.0 / bpm
    total_samples = int(sr * duration_sec)
    rng = random.Random(42)

    chords = [
        (174.61, 220.00, 261.63, 329.63),  # Fmaj7
        (196.00, 246.94, 293.66, 329.63),  # G6
        (164.81, 196.00, 246.94, 293.66),  # Em7
        (110.00, 196.00, 246.94, 261.63),  # Am9
    ]
    basses = [87.31, 98.00, 82.41, 110.00]
    bar_sec = beat_sec * 4.0

    buf_l = array.array("f", [0.0]) * total_samples
    buf_r = array.array("f", [0.0]) * total_samples

    # Pre-generate short hat noise burst
    hat_len = int(sr * 0.045)
    hat_noise = [rng.uniform(-1.0, 1.0) * math.exp(-j / (sr * 0.011)) for j in range(hat_len)]

    for i in range(total_samples):
        t = i / sr
        chord_idx = int((t // bar_sec) % len(chords))
        bar_t = t % bar_sec
        beat_idx = int(bar_t // beat_sec)
        beat_t = bar_t % beat_sec

        # Soft warm kick on every beat
        kick = 0.0
        if beat_t < 0.16:
            f_inst = 52.0 + 78.0 * math.exp(-beat_t * 28.0)
            kick_env = math.exp(-beat_t * 18.0) * (1.0 - math.exp(-beat_t * 600.0))
            kick = math.sin(2.0 * math.pi * f_inst * beat_t) * kick_env * 0.34

        # Subtle bouncy bassline (root on beats 0 & 2.5)
        bass = 0.0
        b_freq = basses[chord_idx]
        if beat_idx in (0, 2):
            bt = beat_t
            b_env = math.exp(-bt * 4.5) * min(1.0, bt / 0.008)
            bass = (math.sin(2.0 * math.pi * b_freq * t) * 0.24 + math.sin(4.0 * math.pi * b_freq * t) * 0.06) * b_env
        elif beat_idx == 1 and beat_t >= beat_sec * 0.5:
            bt = beat_t - beat_sec * 0.5
            b_env = math.exp(-bt * 6.5) * min(1.0, bt / 0.008)
            bass = math.sin(2.0 * math.pi * b_freq * t) * 0.18 * b_env

        # Warm electric piano chord stabs (syncopated on beat 0 & 1.5 & 3)
        chord_val = 0.0
        stab_t = None
        if bar_t < beat_sec * 1.4:
            stab_t = bar_t
        elif beat_sec * 1.5 <= bar_t < beat_sec * 2.8:
            stab_t = bar_t - beat_sec * 1.5
        elif bar_t >= beat_sec * 3.0:
            stab_t = bar_t - beat_sec * 3.0

        freqs = chords[chord_idx]
        pad_env = min(1.0, bar_t / 0.12) * min(1.0, (bar_sec - bar_t) / 0.15)
        pad = sum(math.sin(2.0 * math.pi * f * t) for f in freqs) * 0.055 * pad_env

        if stab_t is not None:
            s_env = math.exp(-stab_t * 3.8) * min(1.0, stab_t / 0.01)
            chord_val = (
                math.sin(2.0 * math.pi * freqs[0] * t) * 0.09
                + math.sin(2.0 * math.pi * freqs[1] * t) * 0.08
                + math.sin(2.0 * math.pi * freqs[2] * t) * 0.07
                + math.sin(2.0 * math.pi * freqs[3] * t) * 0.06
            ) * s_env

        # Crisp soft hi-hat on offbeats (0.5 beat)
        hat = 0.0
        off_t = beat_t - beat_sec * 0.5
        if 0.0 <= off_t < 0.045:
            hat_i = int(off_t * sr)
            if 0 <= hat_i < hat_len:
                hat = hat_noise[hat_i] * 0.045

        # Gentle melody pluck sparkle every 2 beats
        pluck = 0.0
        if beat_idx in (0, 2) and beat_t < 0.35:
            note_f = freqs[(beat_idx + chord_idx) % len(freqs)] * 2.0
            p_env = math.exp(-beat_t * 9.0) * min(1.0, beat_t / 0.004)
            pluck = math.sin(2.0 * math.pi * note_f * t) * 0.055 * p_env

        mono = kick + bass + pad + chord_val + pluck
        buf_l[i] = mono + hat * 0.8 + chord_val * 0.18 + pluck * 0.25
        buf_r[i] = mono + hat * 1.15 - chord_val * 0.18 - pluck * 0.25

    # Low-pass halus agar suara cowok tetap sangat dominan & jernih
    buf_l = _biquad_lowpass(buf_l, sr, 2400.0)
    buf_r = _biquad_lowpass(buf_r, sr, 2400.0)

    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp_wav:
        wav_path = Path(tmp_wav.name)
    try:
        with wave.open(str(wav_path), "wb") as wf:
            wf.setnchannels(2)
            wf.setsampwidth(2)
            wf.setframerate(sr)
            pcm = bytearray()
            for l_val, r_val in zip(buf_l, buf_r):
                pcm += struct.pack(
                    "<hh",
                    max(-32767, min(32767, int(l_val * 24000))),
                    max(-32767, min(32767, int(r_val * 24000))),
                )
            wf.writeframes(pcm)
        _encode_wav_to_mp3(ffmpeg_bin, wav_path, out_mp3, "loudnorm=I=-16:TP=-2:LRA=7", "160k")
    finally:
        wav_path.unlink(missing_ok=True)


# ---------------------------------------------------------------------------
# Studio UI Sound Effects (SFX) Pack Generator
# ---------------------------------------------------------------------------
def _save_mono_sfx(ffmpeg_bin: str, samples: array.array, sr: int, out_mp3: Path) -> None:
    pcm = array.array("h", (max(-32767, min(32767, int(v * 28000.0))) for v in samples))
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp_wav:
        wav_path = Path(tmp_wav.name)
    try:
        with wave.open(str(wav_path), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sr)
            wf.writeframes(pcm.tobytes())
        _encode_wav_to_mp3(ffmpeg_bin, wav_path, out_mp3, "anull", "128k")
    finally:
        wav_path.unlink(missing_ok=True)


def generate_sfx_pack(ffmpeg_bin: str, sfx_dir: Path) -> None:
    sr = 44100
    sfx_dir.mkdir(parents=True, exist_ok=True)

    # 1. pop.mp3 — bubbly crisp UI tap pop (0.14s)
    n = int(sr * 0.14)
    pop = array.array("f", [0.0]) * n
    phase = 0.0
    for i in range(n):
        t = i / sr
        freq = 320.0 + 580.0 * math.exp(-t * 32.0)
        phase += 2.0 * math.pi * freq / sr
        env = math.exp(-t * 28.0) * min(1.0, t / 0.004)
        pop[i] = math.sin(phase) * env * 0.85
    _save_mono_sfx(ffmpeg_bin, pop, sr, sfx_dir / "pop.mp3")

    # 2. whoosh.mp3 — soft filtered airy swipe (0.28s)
    n = int(sr * 0.28)
    rng = random.Random(7)
    noise = array.array("f", (rng.uniform(-1.0, 1.0) for _ in range(n)))
    noise = _biquad_lowpass(_biquad_highpass(noise, sr, 260.0), sr, 1800.0)
    whoosh = array.array("f", [0.0]) * n
    for i in range(n):
        p = i / max(1, n - 1)
        env = math.sin(math.pi * p) ** 1.4
        whoosh[i] = noise[i] * env * 0.9
    _save_mono_sfx(ffmpeg_bin, whoosh, sr, sfx_dir / "whoosh.mp3")

    # 3. ding.mp3 — clean two-tone notification chime (0.45s)
    n = int(sr * 0.45)
    ding = array.array("f", [0.0]) * n
    for i in range(n):
        t = i / sr
        s = math.sin(2.0 * math.pi * 880.0 * t) * math.exp(-t * 9.0) * 0.5
        if t >= 0.11:
            t2 = t - 0.11
            s += math.sin(2.0 * math.pi * 1318.5 * t2) * math.exp(-t2 * 7.5) * 0.55
        ding[i] = s * min(1.0, t / 0.005)
    _save_mono_sfx(ffmpeg_bin, ding, sr, sfx_dir / "ding.mp3")

    # 4. alert.mp3 — subtle double muted warning pulse (0.24s)
    n = int(sr * 0.24)
    alert = array.array("f", [0.0]) * n
    for i in range(n):
        t = i / sr
        s = 0.0
        if t < 0.09:
            s = math.sin(2.0 * math.pi * 340.0 * t) * math.sin(math.pi * t / 0.09)
        elif 0.12 <= t < 0.22:
            t2 = t - 0.12
            s = math.sin(2.0 * math.pi * 270.0 * t2) * math.sin(math.pi * t2 / 0.10)
        alert[i] = s * 0.6
    alert = _biquad_lowpass(alert, sr, 950.0)
    _save_mono_sfx(ffmpeg_bin, alert, sr, sfx_dir / "alert.mp3")

    # 5. beep.mp3 — crisp QR scanner beep (0.16s)
    n = int(sr * 0.16)
    beep = array.array("f", [0.0]) * n
    for i in range(n):
        t = i / sr
        env = min(1.0, t / 0.006) * min(1.0, (0.16 - t) / 0.015)
        beep[i] = math.sin(2.0 * math.pi * 1760.0 * t) * env * 0.65
    _save_mono_sfx(ffmpeg_bin, beep, sr, sfx_dir / "beep.mp3")

    # 6. success.mp3 — uplifting major triad chime C5-E5-G5-C6 (0.62s)
    n = int(sr * 0.62)
    notes = [(0.0, 523.25), (0.075, 659.25), (0.15, 783.99), (0.225, 1046.50)]
    success = array.array("f", [0.0]) * n
    for i in range(n):
        t = i / sr
        val = 0.0
        for onset, freq in notes:
            if t >= onset:
                dt = t - onset
                env = min(1.0, dt / 0.006) * math.exp(-dt * 5.8)
                val += (math.sin(2.0 * math.pi * freq * dt) * 0.28 + math.sin(4.0 * math.pi * freq * dt) * 0.07) * env
        success[i] = val
    _save_mono_sfx(ffmpeg_bin, success, sr, sfx_dir / "success.mp3")


def write_timings_ts(scene_entries: list[dict], total_frames: int, voice: str, bgm_exists: bool) -> None:
    OUTPUT_TS.parent.mkdir(parents=True, exist_ok=True)
    scenes_json = json.dumps(scene_entries, ensure_ascii=False, indent=2)
    content = f"""/**
 * AUTO-GENERATED oleh scripts/generate-vo.py — jangan edit manual kecuali perlu fine-tuning.
 * Voice: {voice} (Per-Segment Male Indonesian + FFmpeg Studio Mastered)
 */

export const FPS = {FPS};
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;

export interface SubtitleCue {{
  text: string;
  startFrame: number;
  endFrame: number;
}}

export interface SceneTiming {{
  id: 'scene1' | 'scene2' | 'scene3' | 'scene4' | 'scene5';
  audioFile: string;
  audioDelayFrames: number;
  audioDurationFrames: number;
  startFrame: number;
  durationInFrames: number;
  beatFrames: number[];
  subtitles: SubtitleCue[];
}}

export const BGM_AUTO_DETECTED = {'true' if bgm_exists else 'false'};

export const SCENE_TIMINGS: SceneTiming[] = {scenes_json};

export const TOTAL_DURATION_FRAMES = {total_frames};
"""
    OUTPUT_TS.write_text(content, encoding="utf-8")


async def main() -> None:
    parser = argparse.ArgumentParser(description="Generate VO male per-segment, upbeat BGM & SFX pack untuk Parkin")
    parser.add_argument("--voice", default="id-ID-ArdiNeural", help="Nama voice edge-tts (default: id-ID-ArdiNeural)")
    parser.add_argument("--skip-tts", action="store_true", help="Lewati pembuatan TTS dan pakai MP3 rekaman sendiri")
    parser.add_argument("--regenerate-bgm", action="store_true", help="Buat ulang public/bgm.mp3 upbeat")
    args = parser.parse_args()

    ffmpeg_bin = find_ffmpeg()
    if not ffmpeg_bin:
        print("[ERROR] FFmpeg tidak ditemukan (pastikan node_modules/@remotion terpasang).", file=sys.stderr)
        sys.exit(1)

    print(f"[INFO] Menggunakan FFmpeg: {ffmpeg_bin}")
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)

    scene_entries = []
    current_start = 0

    for scene in SCENES:
        scene_id = scene["id"]
        mp3_path = AUDIO_DIR / f"{scene_id}.mp3"

        if not args.skip_tts:
            print(f"\n[TTS] Synthesizing {scene_id} ({args.voice}, {len(scene['segments'])} segmen + warm-male mastering)...")
            with tempfile.TemporaryDirectory() as tmp_dir:
                seg_paths: list[Path] = []
                pauses: list[int] = []
                for idx, seg in enumerate(scene["segments"]):
                    seg_mp3 = Path(tmp_dir) / f"{scene_id}_seg{idx}.mp3"
                    await synthesize_segment(
                        text=seg["text"],
                        voice=args.voice,
                        rate=seg["rate"],
                        pitch=seg["pitch"],
                        out_path=seg_mp3,
                    )
                    seg_paths.append(seg_mp3)
                    pauses.append(int(seg.get("pauseAfterMs", 0)))
                    await asyncio.sleep(0.6)
                spans = master_segments_with_ffmpeg(ffmpeg_bin, seg_paths, pauses, mp3_path)
            subtitles, beat_frames = build_subtitle_cues_from_segments(scene["segments"], spans, LEAD_PAD_SEC)
        else:
            if not mp3_path.exists():
                print(f"[ERROR] File tidak ditemukan: {mp3_path}", file=sys.stderr)
                sys.exit(1)
            audio_sec = get_mp3_duration_seconds(mp3_path)
            weights = [max(4.0, len(s["text"])) for s in scene["segments"]]
            tot_w = sum(weights)
            cur = 0.0
            spans = []
            for w in weights:
                d = (w / tot_w) * audio_sec
                spans.append((cur, d))
                cur += d
            subtitles, beat_frames = build_subtitle_cues_from_segments(scene["segments"], spans, LEAD_PAD_SEC)

        audio_sec = get_mp3_duration_seconds(mp3_path)
        audio_delay_frames = round(LEAD_PAD_SEC * FPS)
        audio_duration_frames = math.ceil(audio_sec * FPS)
        scene_duration_frames = math.ceil((LEAD_PAD_SEC + audio_sec + TAIL_PAD_SEC) * FPS)

        max_end_frame = audio_delay_frames + audio_duration_frames
        if subtitles:
            for cue in subtitles:
                cue["startFrame"] = min(cue["startFrame"], max(0, max_end_frame - 12))
                cue["endFrame"] = min(cue["endFrame"], max_end_frame)
            subtitles[-1]["endFrame"] = max_end_frame

        scene_entries.append(
            {
                "id": scene_id,
                "audioFile": f"audio/{scene_id}.mp3",
                "audioDelayFrames": audio_delay_frames,
                "audioDurationFrames": audio_duration_frames,
                "startFrame": current_start,
                "durationInFrames": scene_duration_frames,
                "beatFrames": beat_frames,
                "subtitles": subtitles,
            }
        )
        print(
            f"[OK] {scene_id}: mastered={audio_sec:.2f}s | beats={beat_frames} | "
            f"scene={scene_duration_frames} frames ({scene_duration_frames/FPS:.2f}s)"
        )
        current_start += scene_duration_frames

    if args.regenerate_bgm or not BGM_PATH.exists():
        print("\n[BGM] Membuat musik latar upbeat modern 112 BPM (public/bgm.mp3)...")
        generate_upbeat_bgm(ffmpeg_bin, BGM_PATH)
        print("[OK] public/bgm.mp3 siap.")

    print("\n[SFX] Membuat studio UI sound effects pack (public/sfx/*.mp3)...")
    generate_sfx_pack(ffmpeg_bin, SFX_DIR)
    print("[OK] pop.mp3, whoosh.mp3, ding.mp3, alert.mp3, beep.mp3, success.mp3 siap.")

    total_sec = current_start / FPS
    bgm_exists = BGM_PATH.exists()
    write_timings_ts(scene_entries, current_start, args.voice, bgm_exists)
    print(f"\n[DONE] Total durasi: {total_sec:.2f}s ({current_start} frames @ {FPS}fps)")
    print(f"[DONE] File timing ditulis ke: {OUTPUT_TS}")


if __name__ == "__main__":
    asyncio.run(main())
