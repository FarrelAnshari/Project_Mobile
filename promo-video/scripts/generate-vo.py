"""
Generator Voiceover Studio-Grade & Sinkronisasi Durasi Scene — Parkin Promo Video.

Upgrade kualitas audio (anti-robotik, lugas & tegas):
- Default voice: id-ID-ArdiNeural (pria Indonesia native, artikulasi tegas & jelas)
- Sintesis per kalimat (multi-segment) dengan variasi pitch (-2Hz s.d. -4Hz),
  rate (+2% s.d. +5%), dan jeda napas alami (240ms - 380ms)
- Mastering FFmpeg (menggunakan FFmpeg bawaan Remotion di node_modules/@remotion/):
  * High-pass 75Hz (bersihkan rumble)
  * Warm chest EQ 185Hz (+2.5dB) agar vokal pria lebih berisi & mantap
  * Presence EQ 3kHz (+1.5dB) agar artikulasi lugas & tegas
  * De-harsh 7.2kHz (-3.0dB) agar tidak terdengar metalik / khas komputer
  * Compressor + Loudnorm broadcast (-15 LUFS)
- Sinkronisasi subtitle presisi per kalimat mengikuti durasi segmen asli
- Generator BGM ambient lembut opsional (public/bgm.mp3) jika belum ada file BGM
- Mendukung --skip-tts jika pengguna memakai rekaman suara sendiri / ElevenLabs
"""

import argparse
import array
import asyncio
import json
import math
import shutil
import struct
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

FPS = 30
LEAD_PAD_SEC = 0.25
TAIL_PAD_SEC = 0.65

ROOT_DIR = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT_DIR / "public" / "audio"
BGM_PATH = ROOT_DIR / "public" / "bgm.mp3"
OUTPUT_TS = ROOT_DIR / "src" / "audioTimings.ts"

# Gaya bahasa lugas, tegas, percaya diri (variasi prosody per kalimat)
SCENES = [
    {
        "id": "scene1",
        "segments": [
            {
                "text": "Kelas mulai lima menit lagi.",
                "rate": "+3%",
                "pitch": "-3Hz",
                "pauseAfterMs": 280,
                "subtitles": ["Kelas mulai lima menit lagi."],
            },
            {
                "text": "Tapi waktu Anda habis cuma buat cari parkir?",
                "rate": "+4%",
                "pitch": "-2Hz",
                "pauseAfterMs": 320,
                "subtitles": ["Waktu Anda habis", "cuma buat cari parkir?"],
            },
            {
                "text": "Itu masalah yang harus selesai hari ini.",
                "rate": "+1%",
                "pitch": "-4Hz",
                "pauseAfterMs": 0,
                "subtitles": ["Masalah itu harus selesai hari ini."],
            },
        ],
    },
    {
        "id": "scene2",
        "segments": [
            {
                "text": "Setiap hari, pola yang sama terulang.",
                "rate": "+2%",
                "pitch": "-3Hz",
                "pauseAfterMs": 280,
                "subtitles": ["Setiap hari, pola yang sama terulang."],
            },
            {
                "text": "Parkiran utama penuh.",
                "rate": "+1%",
                "pitch": "-4Hz",
                "pauseAfterMs": 260,
                "subtitles": ["Parkiran utama penuh."],
            },
            {
                "text": "Pindah ke sisi belakang, hasilnya sama.",
                "rate": "+3%",
                "pitch": "-3Hz",
                "pauseAfterMs": 320,
                "subtitles": ["Pindah ke belakang, hasilnya sama."],
            },
            {
                "text": "Tanpa informasi slot yang pasti, Anda cuma menebak, antre di gerbang, dan kehilangan waktu berharga sebelum kelas dimulai.",
                "rate": "+4%",
                "pitch": "-3Hz",
                "pauseAfterMs": 0,
                "subtitles": [
                    "Tanpa info slot yang pasti,",
                    "Anda cuma menebak & antre di gerbang,",
                    "membuang waktu sebelum kelas dimulai.",
                ],
            },
        ],
    },
    {
        "id": "scene3",
        "segments": [
            {
                "text": "Sekarang, hentikan kebiasaan menebak.",
                "rate": "+1%",
                "pitch": "-4Hz",
                "pauseAfterMs": 300,
                "subtitles": ["Hentikan kebiasaan menebak."],
            },
            {
                "text": "Kenalkan, Parkin.",
                "rate": "+0%",
                "pitch": "-3Hz",
                "pauseAfterMs": 320,
                "subtitles": ["Kenalkan, PARKIN!"],
            },
            {
                "text": "Aplikasi smart campus parking yang memberi kepastian slot parkir langsung dari ponsel Anda, bahkan sebelum Anda tiba di gerbang.",
                "rate": "+4%",
                "pitch": "-3Hz",
                "pauseAfterMs": 0,
                "subtitles": [
                    "Smart campus parking di ponsel Anda,",
                    "beri kepastian slot sebelum tiba di gerbang.",
                ],
            },
        ],
    },
    {
        "id": "scene4",
        "segments": [
            {
                "text": "Pertama, pantau lima area parkir kampus sekaligus secara langsung.",
                "rate": "+4%",
                "pitch": "-3Hz",
                "pauseAfterMs": 240,
                "subtitles": ["1. Pantau 5 area parkir sekaligus."],
            },
            {
                "text": "Parkin otomatis merekomendasikan area paling lega, seperti Parkiran Dua.",
                "rate": "+4%",
                "pitch": "-3Hz",
                "pauseAfterMs": 340,
                "subtitles": ["Rekomendasi otomatis: PARKIRAN 2 lega!"],
            },
            {
                "text": "Kedua, buka Peta Kampus GPS dengan geofencing.",
                "rate": "+3%",
                "pitch": "-3Hz",
                "pauseAfterMs": 240,
                "subtitles": ["2. Peta Kampus GPS & geofencing."],
            },
            {
                "text": "Anda langsung melihat posisi Anda dan area terdekat yang masih kosong.",
                "rate": "+4%",
                "pitch": "-3Hz",
                "pauseAfterMs": 340,
                "subtitles": ["Deteksi posisi & area terdekatmu."],
            },
            {
                "text": "Ketiga, cek prediksi kepadatan per jam untuk menentukan waktu berangkat terbaik.",
                "rate": "+4%",
                "pitch": "-3Hz",
                "pauseAfterMs": 240,
                "subtitles": ["3. Prediksi kepadatan per jam", "pilih waktu berangkat terbaik."],
            },
            {
                "text": "Lalu, pindai kode QR tiket langsung dari aplikasi.",
                "rate": "+4%",
                "pitch": "-3Hz",
                "pauseAfterMs": 260,
                "subtitles": ["Scan QR tiket langsung dari aplikasi."],
            },
            {
                "text": "Cepat, akurat, selesai.",
                "rate": "+0%",
                "pitch": "-4Hz",
                "pauseAfterMs": 0,
                "subtitles": ["Cepat. Akurat. Selesai."],
            },
        ],
    },
    {
        "id": "scene5",
        "segments": [
            {
                "text": "Tidak ada lagi drama terlambat gara-gara parkiran.",
                "rate": "+2%",
                "pitch": "-3Hz",
                "pauseAfterMs": 280,
                "subtitles": ["Tidak ada lagi drama terlambat."],
            },
            {
                "text": "Lebih cepat, lebih pasti, dan tanpa ribet.",
                "rate": "+1%",
                "pitch": "-4Hz",
                "pauseAfterMs": 320,
                "subtitles": ["Lebih cepat. Lebih pasti. Tanpa ribet."],
            },
            {
                "text": "Gunakan Parkin sekarang, dan mulai setiap hari kuliah dengan kendali penuh.",
                "rate": "+2%",
                "pitch": "-3Hz",
                "pauseAfterMs": 0,
                "subtitles": ["Gunakan PARKIN sekarang!", "Mulai hari kuliah dengan kendali penuh."],
            },
        ],
    },
]

VOCAL_MASTER_FILTER = "loudnorm=I=-15:TP=-1.5:LRA=9"


def find_ffmpeg() -> str | None:
    """Cari ffmpeg.exe bawaan Remotion terlebih dahulu, lalu fallback ke PATH sistem."""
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
            print(f"[WARN] Segmen percobaan {attempt}/4 gagal ({type(err).__name__}), mencoba ulang...")
            await asyncio.sleep(1.5 * attempt)

    raise last_err or RuntimeError(f"Gagal membuat audio segmen: {text[:40]}")


def build_subtitle_cues_from_span(phrases: list[str], start_sec: float, duration_sec: float) -> list[dict]:
    weights = [max(4, len(p)) for p in phrases]
    total_w = sum(weights)
    cursor_frame = round(start_sec * FPS)
    end_total_frame = round((start_sec + duration_sec) * FPS)

    cues = []
    for idx, (phrase, w) in enumerate(zip(phrases, weights)):
        if idx == len(phrases) - 1:
            end_frame = max(cursor_frame + 12, end_total_frame)
        else:
            span = max(16, round((w / total_w) * max(16, end_total_frame - cursor_frame)))
            end_frame = min(end_total_frame, cursor_frame + span)
        cues.append(
            {
                "text": phrase,
                "startFrame": cursor_frame,
                "endFrame": max(cursor_frame + 12, end_frame),
            }
        )
        cursor_frame = end_frame
    return cues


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
    alpha = math.sin(w0) / (2.0 * q)
    cos_w0 = math.cos(w0)
    a0 = 1.0 + alpha
    return _biquad_process(
        samples,
        ((1.0 + cos_w0) / 2.0) / a0,
        (-(1.0 + cos_w0)) / a0,
        ((1.0 + cos_w0) / 2.0) / a0,
        (-2.0 * cos_w0) / a0,
        (1.0 - alpha) / a0,
    )


def _biquad_peaking(samples: array.array, sr: int, freq: float, q: float, gain_db: float) -> array.array:
    a = 10.0 ** (gain_db / 40.0)
    w0 = 2.0 * math.pi * freq / sr
    alpha = math.sin(w0) / (2.0 * q)
    cos_w0 = math.cos(w0)
    a0 = 1.0 + alpha / a
    return _biquad_process(
        samples,
        (1.0 + alpha * a) / a0,
        (-2.0 * cos_w0) / a0,
        (1.0 - alpha * a) / a0,
        (-2.0 * cos_w0) / a0,
        (1.0 - alpha / a) / a0,
    )


def _biquad_lowpass(samples: array.array, sr: int, freq: float, q: float = 0.707) -> array.array:
    w0 = 2.0 * math.pi * freq / sr
    alpha = math.sin(w0) / (2.0 * q)
    cos_w0 = math.cos(w0)
    a0 = 1.0 + alpha
    return _biquad_process(
        samples,
        ((1.0 - cos_w0) / 2.0) / a0,
        (1.0 - cos_w0) / a0,
        ((1.0 - cos_w0) / 2.0) / a0,
        (-2.0 * cos_w0) / a0,
        (1.0 - alpha) / a0,
    )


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
                str(wav_path),
            ],
            check=True,
        )
        with wave.open(str(wav_path), "rb") as wf:
            raw = wf.readframes(wf.getnframes())
        pcm = array.array("h")
        pcm.frombytes(raw)
        return array.array("f", (s / 32768.0 for s in pcm))
    finally:
        wav_path.unlink(missing_ok=True)


def _trim_silence(samples: array.array, sr: int, threshold: float = 0.008, pad_ms: int = 35) -> array.array:
    n = len(samples)
    if n == 0:
        return samples
    start = 0
    while start < n and abs(samples[start]) < threshold:
        start += 1
    end = n - 1
    while end > start and abs(samples[end]) < threshold:
        end -= 1
    pad = int(sr * pad_ms / 1000)
    return samples[max(0, start - pad) : min(n, end + pad + 1)]


def _apply_vocal_studio_chain(samples: array.array, sr: int = 44100) -> array.array:
    """
    Mastering vokal studio (pure Python DSP):
    1. High-pass 75 Hz (bersihkan rumble)
    2. Warm chest boost +2.6 dB @ 185 Hz (vokal pria mantap & natural)
    3. Articulation boost +1.6 dB @ 2.9 kHz (lugas & tegas)
    4. De-harsh cut -3.2 dB @ 7.0 kHz (hilangkan kesan metalik/robotik)
    5. Soft-knee compressor + subtle analog warmth
    """
    x = _biquad_highpass(samples, sr, 75.0, 0.707)
    x = _biquad_peaking(x, sr, 185.0, 1.2, 2.6)
    x = _biquad_peaking(x, sr, 2900.0, 1.4, 1.6)
    x = _biquad_peaking(x, sr, 7000.0, 1.4, -3.2)

    # Gentle RMS-ish envelope compressor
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
        # Subtle tanh warmth (menghaluskan transien tajam TTS)
        out[i] = math.tanh(s * gain * 1.18) / math.tanh(1.18)
    return out


def master_scene_with_ffmpeg(
    ffmpeg_bin: str,
    segment_paths: list[Path],
    pauses_ms: list[int],
    output_mp3: Path,
) -> None:
    """Gabungkan segmen kalimat dengan jeda napas alami, DSP mastering studio, lalu loudnorm FFmpeg."""
    sr = 44100
    joined = array.array("f")
    for seg_path, pause_ms in zip(segment_paths, pauses_ms):
        seg_floats = _decode_mp3_to_mono_floats(ffmpeg_bin, seg_path, sr)
        joined.extend(_trim_silence(seg_floats, sr))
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
                VOCAL_MASTER_FILTER,
                "-ar",
                str(sr),
                "-ac",
                "2",
                "-b:a",
                "192k",
                str(output_mp3),
            ],
            check=True,
        )
    finally:
        wav_path.unlink(missing_ok=True)


def generate_ambient_bgm(ffmpeg_bin: str, out_mp3: Path, duration_sec: float = 32.0) -> None:
    """
    Buat background music modern corporative-warm yang halus (tanpa melodi mengganggu)
    untuk mengisi ruang sunyi agar voiceover terdengar seperti produksi video studio.
    """
    sample_rate = 44100
    total_samples = int(sample_rate * duration_sec)
    # Progresi akor lembut Fmaj7 -> G6 -> Em7 -> Am9 (loop mulus tiap 16 detik)
    chords = [
        (174.61, 220.00, 261.63, 329.63),  # Fmaj7
        (196.00, 246.94, 293.66, 329.63),  # G6
        (164.81, 196.00, 246.94, 293.66),  # Em7
        (110.00, 196.00, 246.94, 261.63),  # Am9
    ]
    chord_len = 4.0

    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp_wav:
        wav_path = Path(tmp_wav.name)

    try:
        with wave.open(str(wav_path), "wb") as wf:
            wf.setnchannels(2)
            wf.setsampwidth(2)
            wf.setframerate(sample_rate)

            buf_l = array.array("f", [0.0]) * total_samples
            buf_r = array.array("f", [0.0]) * total_samples
            for i in range(total_samples):
                t = i / sample_rate
                chord_idx = int((t % (chord_len * len(chords))) // chord_len)
                local_t = t % chord_len
                env = min(1.0, local_t / 0.35) * min(1.0, (chord_len - local_t) / 0.45)
                pulse = 0.78 + 0.22 * math.sin(2 * math.pi * 1.85 * t)
                bass_env = 0.65 + 0.35 * max(0.0, math.sin(2 * math.pi * 1.85 * t))

                freqs = chords[chord_idx]
                pad = (
                    math.sin(2 * math.pi * freqs[0] * t) * 0.28 * bass_env
                    + math.sin(2 * math.pi * freqs[1] * t) * 0.20
                    + math.sin(2 * math.pi * freqs[2] * t) * 0.16
                    + math.sin(2 * math.pi * freqs[3] * t) * 0.12
                ) * env * pulse

                buf_l[i] = pad + 0.03 * math.sin(2 * math.pi * freqs[2] * t + 0.3) * env
                buf_r[i] = pad + 0.03 * math.sin(2 * math.pi * freqs[2] * t - 0.3) * env

            # Pure-Python low-pass 1600 Hz agar musik tetap hangat di belakang suara pria
            buf_l = _biquad_lowpass(buf_l, sample_rate, 1600.0)
            buf_r = _biquad_lowpass(buf_r, sample_rate, 1600.0)
            buf = bytearray()
            for l_val, r_val in zip(buf_l, buf_r):
                buf += struct.pack(
                    "<hh",
                    max(-32767, min(32767, int(l_val * 22000))),
                    max(-32767, min(32767, int(r_val * 22000))),
                )

            wf.writeframes(buf)

        out_mp3.parent.mkdir(parents=True, exist_ok=True)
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
                "loudnorm=I=-16:TP=-2:LRA=6",
                "-ar",
                "44100",
                "-ac",
                "2",
                "-b:a",
                "160k",
                str(out_mp3),
            ],
            check=True,
        )
    finally:
        if wav_path.exists():
            wav_path.unlink(missing_ok=True)


def write_timings_ts(scene_entries: list[dict], total_frames: int, voice: str, bgm_exists: bool) -> None:
    OUTPUT_TS.parent.mkdir(parents=True, exist_ok=True)
    scenes_json = json.dumps(scene_entries, ensure_ascii=False, indent=2)
    content = f"""/**
 * AUTO-GENERATED oleh scripts/generate-vo.py — jangan edit manual kecuali perlu fine-tuning.
 * Voice: {voice} (FFmpeg Studio Mastered)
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
  subtitles: SubtitleCue[];
}}

export const BGM_AUTO_DETECTED = {'true' if bgm_exists else 'false'};

export const SCENE_TIMINGS: SceneTiming[] = {scenes_json};

export const TOTAL_DURATION_FRAMES = {total_frames};
"""
    OUTPUT_TS.write_text(content, encoding="utf-8")


async def main() -> None:
    parser = argparse.ArgumentParser(description="Generate VO studio-grade & timings untuk video promo Parkin")
    parser.add_argument("--voice", default="id-ID-ArdiNeural", help="Nama voice edge-tts (default: id-ID-ArdiNeural)")
    parser.add_argument("--skip-tts", action="store_true", help="Lewati pembuatan TTS dan pakai MP3 rekaman sendiri")
    parser.add_argument("--regenerate-bgm", action="store_true", help="Buat ulang public/bgm.mp3 ambient")
    args = parser.parse_args()

    ffmpeg_bin = find_ffmpeg()
    if not args.skip_tts and not ffmpeg_bin:
        print("[ERROR] FFmpeg tidak ditemukan (pastikan node_modules/@remotion terpasang).", file=sys.stderr)
        sys.exit(1)

    if ffmpeg_bin:
        print(f"[INFO] Menggunakan FFmpeg: {ffmpeg_bin}")

    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    scene_entries = []
    current_start = 0

    for scene in SCENES:
        scene_id = scene["id"]
        mp3_path = AUDIO_DIR / f"{scene_id}.mp3"
        subtitles: list[dict] = []

        if not args.skip_tts:
            print(f"\n[TTS] Synthesizing {scene_id} ({args.voice}, 1 request + studio DSP mastering)...")
            combined_text = " ... ".join(seg["text"] for seg in scene["segments"])
            all_phrases = [p for seg in scene["segments"] for p in seg["subtitles"]]
            with tempfile.TemporaryDirectory() as tmp_dir:
                raw_mp3 = Path(tmp_dir) / f"{scene_id}_raw.mp3"
                await synthesize_segment(
                    text=combined_text,
                    voice=args.voice,
                    rate="+1%",
                    pitch="-3Hz",
                    out_path=raw_mp3,
                )
                assert ffmpeg_bin is not None
                master_scene_with_ffmpeg(ffmpeg_bin, [raw_mp3], [0], mp3_path)
            audio_sec = get_mp3_duration_seconds(mp3_path)
            subtitles = build_subtitle_cues_from_span(all_phrases, LEAD_PAD_SEC, audio_sec)
            # Jeda sopan antar request agar tidak terkena rate-limit server TTS
            await asyncio.sleep(2.5)
        else:
            if not mp3_path.exists():
                print(f"[ERROR] File tidak ditemukan: {mp3_path}", file=sys.stderr)
                sys.exit(1)
            all_phrases = [p for seg in scene["segments"] for p in seg["subtitles"]]
            audio_sec = get_mp3_duration_seconds(mp3_path)
            subtitles = build_subtitle_cues_from_span(all_phrases, LEAD_PAD_SEC, audio_sec)

        audio_sec = get_mp3_duration_seconds(mp3_path)
        audio_delay_frames = round(LEAD_PAD_SEC * FPS)
        audio_duration_frames = math.ceil(audio_sec * FPS)
        scene_duration_frames = math.ceil((LEAD_PAD_SEC + audio_sec + TAIL_PAD_SEC) * FPS)

        # Pastikan subtitle terakhir tidak melebihi akhir audio scene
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
                "subtitles": subtitles,
            }
        )
        print(
            f"[OK] {scene_id}: mastered={audio_sec:.2f}s | "
            f"scene={scene_duration_frames} frames ({scene_duration_frames/FPS:.2f}s)"
        )
        current_start += scene_duration_frames

    # Buat ambient BGM lembut otomatis bila belum tersedia
    if ffmpeg_bin and (args.regenerate_bgm or not BGM_PATH.exists()):
        print("\n[BGM] Membuat musik latar ambient lembut (public/bgm.mp3)...")
        generate_ambient_bgm(ffmpeg_bin, BGM_PATH)
        print("[OK] public/bgm.mp3 siap (akan diputar pada volume -20 dB).")

    total_sec = current_start / FPS
    bgm_exists = BGM_PATH.exists()
    write_timings_ts(scene_entries, current_start, args.voice, bgm_exists)
    print(f"\n[DONE] Total durasi: {total_sec:.2f}s ({current_start} frames @ {FPS}fps)")
    print(f"[DONE] BGM terdeteksi di public/bgm.mp3: {bgm_exists}")
    print(f"[DONE] File timing ditulis ke: {OUTPUT_TS}")


if __name__ == "__main__":
    asyncio.run(main())
