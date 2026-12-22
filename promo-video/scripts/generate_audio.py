"""
Pipeline Audio Terpadu (VO + SFX + BGM + ffprobe Auto-Sync) — PARKIN Promo Video.

Fitur Utama:
1. Voiceover (vo-scene1.mp3 .. vo-scene5.mp3):
   - Mode 1 (Utama): ElevenLabs API (jika ELEVENLABS_API_KEY tersedia di promo-video/.env)
   - Mode 2 (Fallback): Upgraded edge-tts per frasa pendek (variasi rate/pitch & jeda napas alami)
   - Vocal Mastering Chain (kedua mode): highpass 80Hz, warm low-mid 200Hz, presence 3.4kHz,
     gentle de-harsh 7.2kHz, soft-knee podcast compressor, dan FFmpeg loudnorm -16 LUFS
2. Sound Effects: memanggil scripts/generate_sfx.py (whoosh, pop, tick, chime, click, ding)
3. Background Music: memanggil scripts/generate_bgm.py (skip otomatis jika bgm.mp3 sudah ada)
4. Auto-Sync via ffprobe:
   - Mengukur durasi aktual setiap vo-scene*.mp3
   - Menghitung amplop amplitudo per frame (30fps) untuk lip-sync karakter yang hidup
   - Menghasilkan src/timing.ts & src/audioCues.ts (cue SFX + BGM ducking windows)

Penggunaan:
  python scripts/generate_audio.py               # Buat VO + SFX + BGM + sync timing
  python scripts/generate_audio.py --skip-tts    # Pakai VO rekaman sendiri, hanya re-sync + mastering opsional
  python scripts/generate_audio.py --voice id-ID-GadisNeural
  python scripts/generate_audio.py --force-bgm   # Buat ulang bgm.mp3
"""

import argparse
import asyncio
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.error
import urllib.request
import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

# Pastikan scripts/ ada di path untuk import lokal
SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from generate_bgm import generate_bgm
from generate_sfx import generate_all_sfx

FPS = 30
SR = 44100
ROOT_DIR = SCRIPT_DIR.parent
AUDIO_DIR = ROOT_DIR / "public" / "audio"
ENV_FILE = ROOT_DIR / ".env"
TIMING_TS = ROOT_DIR / "src" / "timing.ts"
AUDIO_CUES_TS = ROOT_DIR / "src" / "audioCues.ts"

# Naskah lisan santai & ekspresif — dipecah per frasa untuk variasi prosody & jeda napas alami
SCENES = [
    {
        "id": "scene1",
        "leadSec": 0.28,
        "tailSec": 0.42,
        "phrases": [
            {"text": "Jujur deh...", "rate": "+2%", "pitch": "+0Hz", "pauseAfterSec": 0.22, "highlight": "Jujur"},
            {"text": "pernah gak sih kamu lagi buru-buru banget mau masuk kelas,", "rate": "+7%", "pitch": "+2Hz", "pauseAfterSec": 0.18, "highlight": "buru-buru"},
            {"text": "eh pas nyampe area kampus...", "rate": "+5%", "pitch": "+2Hz", "pauseAfterSec": 0.26, "highlight": "area kampus"},
            {"text": "parkiran ternyata udah penuh?", "rate": "+4%", "pitch": "+3Hz", "pauseAfterSec": 0.34, "highlight": "penuh?"},
            {"text": "Ujung-ujungnya, muter-muter gak jelas...", "rate": "+0%", "pitch": "-2Hz", "pauseAfterSec": 0.30, "highlight": "muter-muter"},
            {"text": "dan malah telat.", "rate": "-6%", "pitch": "-5Hz", "pauseAfterSec": 0.0, "highlight": "telat."},
        ],
    },
    {
        "id": "scene2",
        "leadSec": 0.22,
        "tailSec": 0.44,
        "phrases": [
            {"text": "Nah, masalahnya tuh simpel tapi bikin emosi!", "rate": "+5%", "pitch": "+1Hz", "pauseAfterSec": 0.28, "highlight": "bikin emosi!"},
            {"text": "Kita gak pernah tau parkiran mana yang masih kosong sebelum datang langsung.", "rate": "+4%", "pitch": "-1Hz", "pauseAfterSec": 0.26, "highlight": "masih kosong"},
            {"text": "Belum lagi harus nebak-nebak lokasi,", "rate": "+5%", "pitch": "+1Hz", "pauseAfterSec": 0.19, "highlight": "nebak-nebak"},
            {"text": "antre keluar masuk,", "rate": "+6%", "pitch": "+0Hz", "pauseAfterSec": 0.20, "highlight": "antre"},
            {"text": "sampe buang-buang waktu dan bensin cuma buat nyari satu spot kecil.", "rate": "+2%", "pitch": "-3Hz", "pauseAfterSec": 0.0, "highlight": "waktu"},
        ],
    },
    {
        "id": "scene3",
        "leadSec": 0.32,  # jeda dramatis singkat sebelum reveal
        "tailSec": 0.45,
        "phrases": [
            {"text": "Tenang...", "rate": "-4%", "pitch": "-1Hz", "pauseAfterSec": 0.28, "highlight": "Tenang"},
            {"text": "sekarang gak perlu drama lagi!", "rate": "+5%", "pitch": "+2Hz", "pauseAfterSec": 0.30, "highlight": "drama"},
            {"text": "Kenalin, Parkin!", "rate": "+3%", "pitch": "+3Hz", "pauseAfterSec": 0.34, "highlight": "Parkin!"},
            {"text": "Aplikasi asisten parkir kampus yang bikin urusan cari tempat parkir jadi jauh lebih cepat, praktis, dan anti ribet.", "rate": "+4%", "pitch": "+1Hz", "pauseAfterSec": 0.0, "highlight": "cepat,"},
        ],
    },
    {
        "id": "scene4",
        "leadSec": 0.22,
        "tailSec": 0.45,
        "phrases": [
            {"text": "Di dalam Parkin, kamu bisa langsung cek peta parkir interaktif buat lihat titik parkir di sekitar kampus.", "rate": "+4%", "pitch": "+1Hz", "pauseAfterSec": 0.32, "highlight": "peta parkir"},
            {"text": "Gak cuma itu...", "rate": "+3%", "pitch": "+2Hz", "pauseAfterSec": 0.20, "highlight": "cuma itu"},
            {"text": "ada juga penanda favorit seperti Parkiran 2,", "rate": "+4%", "pitch": "+1Hz", "pauseAfterSec": 0.22, "highlight": "Parkiran 2"},
            {"text": "notifikasi penting,", "rate": "+4%", "pitch": "+2Hz", "pauseAfterSec": 0.22, "highlight": "notifikasi"},
            {"text": "sampai tampilan mode terang dan gelap yang nyaman dipakai!", "rate": "+3%", "pitch": "+1Hz", "pauseAfterSec": 0.0, "highlight": "terang"},
        ],
    },
    {
        "id": "scene5",
        "leadSec": 0.24,
        "tailSec": 1.85,  # hold frame ~1.8s di akhir video
        "phrases": [
            {"text": "Gak ada lagi cerita telat masuk kelas cuma gara-gara bingung cari parkir.", "rate": "+1%", "pitch": "-1Hz", "pauseAfterSec": 0.28, "highlight": "telat"},
            {"text": "Yuk, mulai parkir lebih cerdas bareng Parkin!", "rate": "+3%", "pitch": "+2Hz", "pauseAfterSec": 0.30, "highlight": "Parkin!"},
            {"text": "Coba aplikasinya sekarang, dan rasain bedanya.", "rate": "-1%", "pitch": "-1Hz", "pauseAfterSec": 0.0, "highlight": "sekarang"},
        ],
    },
]


def load_env_file(path: Path) -> None:
    if not path.exists():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        key = k.strip()
        val = v.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = val


def find_binary(name: str) -> str | None:
    remotion_dir = ROOT_DIR / "node_modules" / "@remotion"
    if remotion_dir.exists():
        for candidate in (f"{name}.exe", name):
            matches = list(remotion_dir.rglob(candidate))
            for m in matches:
                if m.is_file():
                    return str(m)
    return shutil.which(name)


def get_audio_duration_ffprobe(ffprobe_bin: str | None, mp3_path: Path) -> float:
    """Ukur durasi aktual memakai ffprobe; fallback ke ffmpeg decode length jika perlu."""
    if ffprobe_bin:
        try:
            proc = subprocess.run(
                [
                    ffprobe_bin,
                    "-v",
                    "error",
                    "-show_entries",
                    "format=duration",
                    "-of",
                    "default=noprint_wrappers=1:nokey=1",
                    str(mp3_path),
                ],
                capture_output=True,
                text=True,
                check=True,
            )
            val = float(proc.stdout.strip())
            if val > 0:
                return val
        except Exception:
            pass
    # Fallback akurat via decode ke mono PCM WAV
    ffmpeg_bin = find_binary("ffmpeg")
    if not ffmpeg_bin:
        raise RuntimeError(f"Tidak bisa mengukur durasi {mp3_path}")
    samples = decode_to_mono_floats(ffmpeg_bin, mp3_path, SR)
    return len(samples) / SR


def decode_to_mono_floats(ffmpeg_bin: str, audio_path: Path, sr: int = SR) -> np.ndarray:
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
                str(audio_path),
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
        return np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0
    finally:
        wav_path.unlink(missing_ok=True)


def trim_silence(samples: np.ndarray, threshold: float = 0.010, pad_ms: int = 30) -> np.ndarray:
    if len(samples) == 0:
        return samples
    idx = np.where(np.abs(samples) > threshold)[0]
    if len(idx) == 0:
        return samples
    pad = int(SR * pad_ms / 1000)
    start = max(0, int(idx[0]) - pad)
    end = min(len(samples), int(idx[-1]) + pad + 1)
    return samples[start:end]


def _peaking_eq_sos(freq: float, q: float, gain_db: float, sr: int = SR) -> np.ndarray:
    a = 10.0 ** (gain_db / 40.0)
    w0 = 2.0 * math.pi * freq / sr
    alpha = math.sin(w0) / (2.0 * q)
    cos_w0 = math.cos(w0)
    b0 = 1.0 + alpha * a
    b1 = -2.0 * cos_w0
    b2 = 1.0 - alpha * a
    a0 = 1.0 + alpha / a
    a1 = -2.0 * cos_w0
    a2 = 1.0 - alpha / a
    return np.array([[b0 / a0, b1 / a0, b2 / a0, 1.0, a1 / a0, a2 / a0]])


def apply_vocal_mastering(samples: np.ndarray) -> np.ndarray:
    """
    Vocal Mastering Chain ala mic podcast:
    - High-pass 80 Hz (bersihkan rumble)
    - Low-mid warmth +2.4 dB @ 200 Hz
    - Presence clarity +1.8 dB @ 3.4 kHz
    - Gentle de-harsh -2.5 dB @ 7.2 kHz
    - Soft-knee compressor & subtle warmth
    """
    if len(samples) == 0:
        return samples
    hp = butter(2, 80.0, btype="highpass", fs=SR, output="sos")
    x = sosfilt(hp, samples)
    x = sosfilt(_peaking_eq_sos(200.0, 1.2, 2.4), x)
    x = sosfilt(_peaking_eq_sos(3400.0, 1.35, 1.8), x)
    x = sosfilt(_peaking_eq_sos(7200.0, 1.5, -2.5), x)

    # Soft-knee envelope compressor
    env = np.abs(x)
    win = max(1, int(0.015 * SR))
    smooth_env = np.convolve(env, np.ones(win) / win, mode="same")
    thresh = 0.14
    ratio = 2.6
    gain = np.ones_like(smooth_env)
    over = smooth_env > thresh
    db_over = 20.0 * np.log10(np.maximum(smooth_env[over], 1e-6) / thresh)
    gain_db = -db_over * (1.0 - 1.0 / ratio)
    gain[over] = 10.0 ** (gain_db / 20.0)
    compressed = np.tanh(x * gain * 1.15) / math.tanh(1.15)
    peak = np.max(np.abs(compressed)) + 1e-8
    return compressed / peak * 0.90


def encode_mastered_mp3(ffmpeg_bin: str, samples: np.ndarray, out_mp3: Path) -> None:
    pcm = (np.clip(samples, -0.98, 0.98) * 32767.0).astype(np.int16)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        wav_path = Path(tmp.name)
    try:
        with wave.open(str(wav_path), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(SR)
            wf.writeframes(pcm.tobytes())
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
                "loudnorm=I=-16:TP=-1.5:LRA=9",
                "-ar",
                str(SR),
                "-ac",
                "2",
                "-b:a",
                "192k",
                str(out_mp3),
            ],
            check=True,
        )
    finally:
        wav_path.unlink(missing_ok=True)


def synthesize_elevenlabs(text: str, api_key: str, voice_id: str, out_mp3: Path) -> None:
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"
    payload = json.dumps(
        {
            "text": text,
            "model_id": "eleven_multilingual_v2",
            "voice_settings": {
                "stability": 0.42,
                "similarity_boost": 0.78,
                "style": 0.35,
                "use_speaker_boost": True,
            },
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=payload,
        headers={
            "xi-api-key": api_key,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            out_mp3.write_bytes(resp.read())
    except urllib.error.HTTPError as err:
        detail = err.read().decode("utf-8", errors="ignore")
        raise RuntimeError(f"ElevenLabs HTTP {err.code}: {detail[:200]}") from err


async def synthesize_edge_phrase(text: str, voice: str, rate: str, pitch: str, out_mp3: Path) -> None:
    import edge_tts

    last_err: Exception | None = None
    backoffs = [2.0, 3.5, 5.0, 7.0, 9.0, 12.0]
    for attempt, wait_s in enumerate(backoffs, start=1):
        try:
            comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
            await comm.save(str(out_mp3))
            if out_mp3.exists() and out_mp3.stat().st_size > 0:
                return
        except Exception as err:
            last_err = err
            print(f"[WARN] edge-tts retry {attempt}/{len(backoffs)} ({type(err).__name__}), tunggu {wait_s:.1f}s...", flush=True)
            await asyncio.sleep(wait_s)
    raise last_err or RuntimeError(f"Gagal TTS frasa: {text[:40]}")


def split_reels_chunks(text: str, max_words: int = 4) -> list[str]:
    """Pecah frasa menjadi potongan pendek 2-4 kata bergaya Instagram Reels."""
    words = text.replace("...", "…").split()
    chunks = []
    i = 0
    while i < len(words):
        rem = len(words) - i
        if rem <= max_words:
            take = rem
        elif rem == max_words + 1:
            take = 3
        else:
            take = max_words
        chunks.append(" ".join(words[i : i + take]).replace("…", "..."))
        i += take
    return [c for c in chunks if c.strip()]


def build_subtitle_cues(phrases_with_span: list[dict]) -> list[dict]:
    cues = []
    for p in phrases_with_span:
        chunks = split_reels_chunks(p["text"], max_words=4)
        weights = [max(3, len(c)) for c in chunks]
        total_w = sum(weights)
        start_f = round(p["startSec"] * FPS)
        end_total_f = round((p["startSec"] + p["durSec"]) * FPS)
        cursor = start_f
        hl_target = p.get("highlight", "").lower().strip(".,!?")
        for idx, (chunk, w) in enumerate(zip(chunks, weights)):
            if idx == len(chunks) - 1:
                end_f = max(cursor + 10, end_total_f)
            else:
                span = max(10, round((w / total_w) * max(10, end_total_f - start_f)))
                end_f = min(end_total_f, cursor + span)
            # Cari kata highlight yang ada di chunk ini
            found_hl = ""
            if hl_target:
                for token in hl_target.split():
                    if token and token in chunk.lower():
                        found_hl = token
                        break
            cues.append(
                {
                    "text": chunk,
                    "highlight": found_hl,
                    "startFrame": cursor,
                    "endFrame": max(cursor + 10, end_f),
                }
            )
            cursor = end_f
    return cues


def compute_speech_envelope(samples: np.ndarray, total_scene_frames: int, lead_sec: float) -> list[float]:
    """Hitung amplop amplitudo per frame (0.0 .. 1.0) untuk lip-sync karakter."""
    env = [0.0] * total_scene_frames
    spf = SR / FPS
    lead_samples = int(lead_sec * SR)
    raw = []
    for f in range(total_scene_frames):
        s_idx = int(f * spf) - lead_samples
        e_idx = int((f + 1) * spf) - lead_samples
        if e_idx <= 0 or s_idx >= len(samples):
            raw.append(0.0)
            continue
        seg = samples[max(0, s_idx) : min(len(samples), e_idx)]
        rms = float(np.sqrt(np.mean(seg * seg))) if len(seg) > 0 else 0.0
        raw.append(rms)
    peak = max(raw) if raw else 1.0
    if peak < 1e-6:
        return env
    for f, v in enumerate(raw):
        norm = min(1.0, (v / peak) * 1.45)
        env[f] = 0.0 if norm < 0.09 else round(norm, 2)
    return env


def build_scene_sfx_cues(scene_id: str, duration_frames: int, beats: dict[str, int]) -> list[dict]:
    cues = []
    if scene_id == "scene1":
        cues.append({"sfx": "whoosh", "frame": 0, "volume": 0.36})
        cues.append({"sfx": "pop", "frame": beats["shock"], "volume": 0.32})
    elif scene_id == "scene2":
        cues.append({"sfx": "whoosh", "frame": 0, "volume": 0.34})
        cues.append({"sfx": "pop", "frame": beats["pain1"], "volume": 0.30})
        cues.append({"sfx": "pop", "frame": beats["pain2"], "volume": 0.30})
        cues.append({"sfx": "pop", "frame": beats["pain3"], "volume": 0.30})
        # Detak jam berirama lembut tiap 28 frame (tidak menutupi VO)
        for tf in range(42, min(duration_frames - 45, 290), 34):
            cues.append({"sfx": "tick", "frame": tf, "volume": 0.25})
    elif scene_id == "scene3":
        cues.append({"sfx": "whoosh", "frame": max(0, beats["reveal"] - 6), "volume": 0.38})
        cues.append({"sfx": "chime", "frame": beats["reveal"], "volume": 0.40})
    elif scene_id == "scene4":
        cues.append({"sfx": "whoosh", "frame": 0, "volume": 0.34})
        cues.append({"sfx": "click", "frame": beats["mapTap"], "volume": 0.36})
        cues.append({"sfx": "pop", "frame": beats["seg2Start"], "volume": 0.28})
        cues.append({"sfx": "pop", "frame": beats["seg3Start"], "volume": 0.28})
        cues.append({"sfx": "click", "frame": beats["notifTap"], "volume": 0.34})
        cues.append({"sfx": "pop", "frame": beats["seg4Start"], "volume": 0.28})
        cues.append({"sfx": "click", "frame": beats["themeToggle"], "volume": 0.40})
    elif scene_id == "scene5":
        cues.append({"sfx": "whoosh", "frame": 0, "volume": 0.34})
        cues.append({"sfx": "ding", "frame": beats["cta"], "volume": 0.38})
    return cues


def write_outputs(
    mode_used: str,
    voice_used: str,
    scene_timings: list[dict],
    sfx_cues: list[dict],
    duck_windows: list[dict],
    total_frames: int,
    available_audio: dict[str, bool],
) -> None:
    TIMING_TS.write_text(
        f"""/**
 * AUTO-GENERATED oleh scripts/generate_audio.py
 * Mode VO: {mode_used} | Voice: {voice_used}
 */

export const FPS = {FPS};
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;

export interface SubtitleCue {{
  text: string;
  highlight: string;
  startFrame: number;
  endFrame: number;
}}

export interface SceneTiming {{
  id: 'scene1' | 'scene2' | 'scene3' | 'scene4' | 'scene5';
  voFile: string;
  voDelayFrames: number;
  voDurationFrames: number;
  startFrame: number;
  durationInFrames: number;
  beats: Record<string, number>;
  subtitles: SubtitleCue[];
  speechEnvelope: number[];
}}

export const SCENE_TIMINGS: SceneTiming[] = {json.dumps(scene_timings, ensure_ascii=False, indent=2)};

export const TOTAL_DURATION_FRAMES = {total_frames};
""",
        encoding="utf-8",
    )

    AUDIO_CUES_TS.write_text(
        f"""/**
 * AUTO-GENERATED oleh scripts/generate_audio.py
 * Berisi daftar cue SFX per frame, window ducking BGM, dan status file audio.
 */

export type SfxKey = 'whoosh' | 'pop' | 'tick' | 'chime' | 'click' | 'ding';

export interface SfxCue {{
  sceneId: 'scene1' | 'scene2' | 'scene3' | 'scene4' | 'scene5';
  sfx: SfxKey;
  frame: number; // relatif terhadap awal scene
  volume: number;
}}

export interface DuckWindow {{
  startFrame: number; // global frame
  endFrame: number;   // global frame
}}

export const SFX_FILES: Record<SfxKey, string> = {{
  whoosh: 'audio/whoosh.mp3',
  pop: 'audio/pop.mp3',
  tick: 'audio/tick.mp3',
  chime: 'audio/chime.mp3',
  click: 'audio/click.mp3',
  ding: 'audio/ding.mp3',
}};

export const BGM_FILE = 'audio/bgm.mp3';

export const BGM_DUCKING_WINDOWS: DuckWindow[] = {json.dumps(duck_windows, indent=2)};

export const SFX_CUES: SfxCue[] = {json.dumps(sfx_cues, indent=2)};

export const AVAILABLE_AUDIO = {json.dumps(available_audio, indent=2)} as const;
""",
        encoding="utf-8",
    )


async def main() -> None:
    parser = argparse.ArgumentParser(description="Unified Audio Pipeline (VO + SFX + BGM + Sync) untuk PARKIN")
    parser.add_argument("--voice", default="id-ID-ArdiNeural", help="Voice edge-tts fallback (default: id-ID-ArdiNeural)")
    parser.add_argument("--skip-tts", action="store_true", help="Gunakan file vo-scene*.mp3 yang sudah ada & re-sync saja")
    parser.add_argument("--force-bgm", action="store_true", help="Buat ulang public/audio/bgm.mp3")
    parser.add_argument("--skip-sfx", action="store_true", help="Lewati pembuatan SFX")
    parser.add_argument("--skip-bgm", action="store_true", help="Lewati pembuatan BGM")
    parser.add_argument("--only-missing", action="store_true", help="Pertahankan vo-scene*.mp3 yang sudah ada & buat yang belum ada")
    args = parser.parse_args()

    load_env_file(ENV_FILE)
    ffmpeg_bin = find_binary("ffmpeg")
    ffprobe_bin = find_binary("ffprobe")
    if not ffmpeg_bin:
        print("[ERROR] ffmpeg tidak ditemukan di node_modules/@remotion maupun PATH.", file=sys.stderr)
        sys.exit(1)

    print(f"[INFO] ffmpeg : {ffmpeg_bin}")
    print(f"[INFO] ffprobe: {ffprobe_bin or 'tidak tersedia (gunakan fallback decode PCM)'}")

    api_key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    voice_id = os.environ.get("ELEVENLABS_VOICE_ID", "pNInz6obpgDQGcFmaJgB").strip() or "pNInz6obpgDQGcFmaJgB"

    if args.skip_tts:
        mode_used = "custom-local-vo"
        voice_used = "local-files"
    elif api_key:
        mode_used = "elevenlabs"
        voice_used = voice_id
    else:
        mode_used = "edge-tts-mastered"
        voice_used = args.voice

    print(f"[INFO] Mode VO: {mode_used} ({voice_used})")
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)

    # 1. SFX & BGM
    if not args.skip_sfx:
        print("\n=== Generate SFX ===")
        generate_all_sfx()
    if not args.skip_bgm:
        print("\n=== Generate BGM ===")
        generate_bgm(force=args.force_bgm)

    # 2. Voiceover per scene
    print("\n=== Generate / Master Voiceover ===")
    scene_timings: list[dict] = []
    all_sfx_cues: list[dict] = []
    duck_windows: list[dict] = []
    global_cursor = 0

    for scene in SCENES:
        scene_id = scene["id"]
        lead_sec = float(scene["leadSec"])
        tail_sec = float(scene["tailSec"])
        out_vo = AUDIO_DIR / f"vo-{scene_id}.mp3"
        phrases_with_span: list[dict] = []

        if args.skip_tts or (args.only_missing and out_vo.exists() and out_vo.stat().st_size > 0):
            if not out_vo.exists():
                print(f"[ERROR] File VO tidak ditemukan: {out_vo}", file=sys.stderr)
                sys.exit(1)
            print(f"[REUSE] Menggunakan {out_vo.name} yang sudah ada.", flush=True)
            vo_samples = decode_to_mono_floats(ffmpeg_bin, out_vo, SR)
            vo_dur = get_audio_duration_ffprobe(ffprobe_bin, out_vo)
            weights = [max(4, len(p["text"])) for p in scene["phrases"]]
            tot_w = sum(weights)
            cur = lead_sec
            for p, w in zip(scene["phrases"], weights):
                d = (w / tot_w) * vo_dur
                phrases_with_span.append({**p, "startSec": cur, "durSec": d})
                cur += d
        elif mode_used == "elevenlabs":
            full_text = " ".join(p["text"] for p in scene["phrases"])
            print(f"[VO-11L] Synthesizing {scene_id}...")
            with tempfile.TemporaryDirectory() as td:
                raw_mp3 = Path(td) / "raw.mp3"
                synthesize_elevenlabs(full_text, api_key, voice_id, raw_mp3)
                raw_samples = trim_silence(decode_to_mono_floats(ffmpeg_bin, raw_mp3, SR))
                mastered = apply_vocal_mastering(raw_samples)
                encode_mastered_mp3(ffmpeg_bin, mastered, out_vo)
            vo_samples = decode_to_mono_floats(ffmpeg_bin, out_vo, SR)
            vo_dur = get_audio_duration_ffprobe(ffprobe_bin, out_vo)
            weights = [max(4, len(p["text"])) for p in scene["phrases"]]
            tot_w = sum(weights)
            cur = lead_sec
            for p, w in zip(scene["phrases"], weights):
                d = (w / tot_w) * vo_dur
                phrases_with_span.append({**p, "startSec": cur, "durSec": d})
                cur += d
        else:
            # Mode fallback: upgraded edge-tts per frasa pendek (variasi rate/pitch + jeda napas alami)
            print(f"[VO-EDGE] Synthesizing {scene_id} ({len(scene['phrases'])} frasa)...", flush=True)
            joined_chunks: list[np.ndarray] = []
            cur = lead_sec
            try:
                with tempfile.TemporaryDirectory() as td:
                    td_path = Path(td)
                    for idx, p in enumerate(scene["phrases"]):
                        p_mp3 = td_path / f"p_{idx}.mp3"
                        await synthesize_edge_phrase(p["text"], args.voice, p["rate"], p["pitch"], p_mp3)
                        p_samples = trim_silence(decode_to_mono_floats(ffmpeg_bin, p_mp3, SR), threshold=0.009, pad_ms=28)
                        p_dur = len(p_samples) / SR
                        joined_chunks.append(p_samples)
                        phrases_with_span.append({**p, "startSec": cur, "durSec": p_dur})
                        cur += p_dur
                        pause_s = float(p.get("pauseAfterSec", 0.0))
                        if pause_s > 0:
                            joined_chunks.append(np.zeros(int(pause_s * SR), dtype=np.float64))
                            cur += pause_s
                        await asyncio.sleep(1.5)
                joined = np.concatenate(joined_chunks) if joined_chunks else np.zeros(SR, dtype=np.float64)
            except Exception as err:
                # Fallback anti-rate-limit: gabung satu scene menjadi 1 request agar tetap selesai mulus
                print(f"[WARN] Per-frasa {scene_id} gagal ({type(err).__name__}), fallback ke 1 request utuh...", flush=True)
                phrases_with_span = []
                combined_text = " ... ".join(p["text"] for p in scene["phrases"])
                with tempfile.TemporaryDirectory() as td:
                    raw_mp3 = Path(td) / f"{scene_id}_full.mp3"
                    await synthesize_edge_phrase(combined_text, args.voice, "+2%", "-1Hz", raw_mp3)
                    joined = trim_silence(decode_to_mono_floats(ffmpeg_bin, raw_mp3, SR), threshold=0.009, pad_ms=30)
                total_d = len(joined) / SR
                weights = [max(4, len(p["text"])) for p in scene["phrases"]]
                tot_w = sum(weights)
                c = lead_sec
                for p, w in zip(scene["phrases"], weights):
                    d = (w / tot_w) * total_d
                    phrases_with_span.append({**p, "startSec": c, "durSec": d})
                    c += d
            mastered = apply_vocal_mastering(joined)
            encode_mastered_mp3(ffmpeg_bin, mastered, out_vo)
            vo_samples = decode_to_mono_floats(ffmpeg_bin, out_vo, SR)
            vo_dur = get_audio_duration_ffprobe(ffprobe_bin, out_vo)
            await asyncio.sleep(2.0)

        vo_delay_frames = round(lead_sec * FPS)
        vo_duration_frames = math.ceil(vo_dur * FPS)
        scene_dur_frames = math.ceil((lead_sec + vo_dur + tail_sec) * FPS)

        # Beat markers presisi sesuai frasa VO untuk koreografi animasi
        def phrase_frame(idx: int, offset_sec: float = 0.0) -> int:
            if idx < len(phrases_with_span):
                return max(0, min(scene_dur_frames - 1, round((phrases_with_span[idx]["startSec"] + offset_sec) * FPS)))
            return 0

        if scene_id == "scene1":
            beats = {
                "zoomIn": phrase_frame(2),
                "shock": phrase_frame(3),
                "slump": phrase_frame(5),
            }
        elif scene_id == "scene2":
            beats = {
                "pain1": phrase_frame(1),
                "pain2": phrase_frame(2),
                "pain3": phrase_frame(3),
                "stressPeak": phrase_frame(4),
            }
        elif scene_id == "scene3":
            beats = {
                "reveal": phrase_frame(2),
                "bright": phrase_frame(3),
            }
        elif scene_id == "scene4":
            seg2_start = phrase_frame(2)
            seg3_start = phrase_frame(3)
            seg4_start = phrase_frame(4)
            beats = {
                "mapTap": phrase_frame(0, 1.4),
                "seg2Start": seg2_start,
                "seg3Start": seg3_start,
                "notifTap": min(seg4_start - 12, seg3_start + 18),
                "seg4Start": seg4_start,
                "themeToggle": min(scene_dur_frames - 24, seg4_start + 28),
            }
        else:
            beats = {
                "cta": phrase_frame(1),
                "holdStart": vo_delay_frames + vo_duration_frames,
            }

        subtitles = build_subtitle_cues(phrases_with_span)
        envelope = compute_speech_envelope(vo_samples, scene_dur_frames, lead_sec)

        scene_timings.append(
            {
                "id": scene_id,
                "voFile": f"audio/vo-{scene_id}.mp3",
                "voDelayFrames": vo_delay_frames,
                "voDurationFrames": vo_duration_frames,
                "startFrame": global_cursor,
                "durationInFrames": scene_dur_frames,
                "beats": beats,
                "subtitles": subtitles,
                "speechEnvelope": envelope,
            }
        )

        # Window ducking BGM saat VO aktif
        duck_windows.append(
            {
                "startFrame": global_cursor + vo_delay_frames,
                "endFrame": global_cursor + vo_delay_frames + vo_duration_frames,
            }
        )

        for cue in build_scene_sfx_cues(scene_id, scene_dur_frames, beats):
            all_sfx_cues.append({"sceneId": scene_id, **cue})

        print(f"[OK] vo-{scene_id}.mp3: {vo_dur:.2f}s | scene={scene_dur_frames} frames ({scene_dur_frames/FPS:.2f}s)")
        global_cursor += scene_dur_frames

    available_audio = {
        "vo": {s["id"]: (AUDIO_DIR / f"vo-{s['id']}.mp3").exists() for s in SCENES},
        "sfx": {k: (AUDIO_DIR / f"{k}.mp3").exists() for k in ("whoosh", "pop", "tick", "chime", "click", "ding")},
        "bgm": (AUDIO_DIR / "bgm.mp3").exists(),
    }

    write_outputs(mode_used, voice_used, scene_timings, all_sfx_cues, duck_windows, global_cursor, available_audio)
    print(f"\n[DONE] Total durasi video: {global_cursor/FPS:.2f}s ({global_cursor} frames @ {FPS}fps)")
    print(f"[DONE] timing.ts & audioCues.ts berhasil diperbarui!")


if __name__ == "__main__":
    asyncio.run(main())
