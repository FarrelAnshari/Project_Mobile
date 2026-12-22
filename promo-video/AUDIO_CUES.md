# Audio Cues & Mixing Table — PARKIN Promo Video

Dokumen ini memetakan seluruh timestamp **Voiceover (VO)**, **Sound Effects (SFX)**, dan **BGM Volume Ducking** yang di-generate otomatis oleh `scripts/generate_audio.py` (`30 fps`, total **`1789 frame` / `59,63 detik`**).

---

## 1. Mixing Levels
- **VO (`vo-scene1.mp3` – `vo-scene5.mp3`):** Volume `1.0` (di-master ke `-16 LUFS`, high-pass `80 Hz`, warm low-mid `+2,4 dB @ 200 Hz`, presence `+1,8 dB @ 3,4 kHz`, de-harsh `-2,5 dB @ 7,2 kHz`, kompresor lembut ala mic podcast).
- **BGM (`bgm.mp3` — 109,3 dtk @ 112 BPM):**
  - *Fade in:* frame `0 → 28`
  - *Ducked (saat VO bicara aktif):* `0.095`
  - *Open (jeda transisi & outro):* `0.20`
  - *Transisi ducking:* ramp halus `10 frame` (`~0,33 dtk`)
  - *Fade out:* `48 frame` terakhir
- **SFX:** `0.25 – 0.40` (cukup renyah tanpa menutupi narasi).

---

## 2. Tabel Timeline Scene & BGM Ducking Windows

| Scene | Frame Global | Durasi | File VO | VO Ducking Window (Global Frame) |
|---|---|---|---|---|
| **Scene 1 — Hook** | `0 – 338` | `11,30 dtk` (`339 f`) | `audio/vo-scene1.mp3` (`10,58 dtk`) | `8 – 326` (`0:00.27 – 0:10.87`) |
| **Scene 2 — Masalah** | `339 – 727` | `12,97 dtk` (`389 f`) | `audio/vo-scene2.mp3` (`12,28 dtk`) | `346 – 715` (`0:11.53 – 0:23.83`) |
| **Scene 3 — Reveal PARKIN** | `728 – 1052` | `10,83 dtk` (`325 f`) | `audio/vo-scene3.mp3` (`10,03 dtk`) | `738 – 1039` (`0:24.60 – 0:34.63`) |
| **Scene 4 — Demo Fitur** | `1053 – 1454` | `13,40 dtk` (`402 f`) | `audio/vo-scene4.mp3` (`12,72 dtk`) | `1060 – 1442` (`0:35.33 – 0:48.07`) |
| **Scene 5 — Closing & CTA** | `1455 – 1788` | `11,13 dtk` (`334 f`) | `audio/vo-scene5.mp3` (`9,01 dtk`) | `1462 – 1733` (`0:48.73 – 0:57.77`) + Hold `1,85 dtk` |

---

## 3. Tabel SFX Cue Per Scene

| Scene | SFX | Frame Relatif | Waktu di Scene | Volume | Fungsi Visual |
|---|---|---|---|---|---|
| `scene1` | `whoosh.mp3` | `0` | `0,00 dtk` | `0.36` | Transisi masuk Scene 1 |
| `scene1` | `pop.mp3` | `178` | `5,93 dtk` | `0.32` | Papan **PENUH** muncul & ekspresi `shocked` |
| `scene2` | `whoosh.mp3` | `0` | `0,00 dtk` | `0.34` | Transisi masuk Scene 2 |
| `scene2` | `tick.mp3` | `42, 76, 110, 144, 178, 212, 246, 280` | tiap `1,13 dtk` | `0.25` | Putaran jarum jam berirama |
| `scene2` | `pop.mp3` | `74` | `2,47 dtk` | `0.30` | Kartu masalah #1 (`Tanpa Info Slot`) |
| `scene2` | `pop.mp3` | `189` | `6,30 dtk` | `0.30` | Kartu masalah #2 (`Nebak-Nebak Lokasi`) |
| `scene2` | `pop.mp3` | `244` | `8,13 dtk` | `0.30` | Kartu masalah #3 (`Antre & Buang Waktu`) |
| `scene3` | `whoosh.mp3` | `78` | `2,60 dtk` | `0.38` | Sapuan cepat menuju reveal |
| `scene3` | `chime.mp3` | `84` | `2,80 dtk` | `0.40` | Logo & nama **PARKIN** muncul cerah |
| `scene4` | `whoosh.mp3` | `0` | `0,00 dtk` | `0.34` | Transisi masuk Scene 4 |
| `scene4` | `click.mp3` | `49` | `1,63 dtk` | `0.36` | Tap pin peta parkir UMM Kampus III |
| `scene4` | `pop.mp3` | `195` | `6,50 dtk` | `0.28` | Pindah ke HomeScreen (`Favorit: PARKIRAN 2`) |
| `scene4` | `pop.mp3` | `269` | `8,97 dtk` | `0.28` | Pindah ke `Notifikasi PARKIN` |
| `scene4` | `click.mp3` | `287` | `9,57 dtk` | `0.34` | Tap kartu notifikasi |
| `scene4` | `pop.mp3` | `311` | `10,37 dtk` | `0.28` | Kembali ke HomeScreen (demo tema) |
| `scene4` | `click.mp3` | `339` | `11,30 dtk` | `0.40` | Tap toggle Mode Terang → Gelap |
| `scene5` | `whoosh.mp3` | `0` | `0,00 dtk` | `0.34` | Transisi masuk Scene 5 |
| `scene5` | `ding.mp3` | `112` | `3,73 dtk` | `0.38` | Momen tombol CTA `Coba Parkin Sekarang →` |

---

## 4. Cara Mengganti ke ElevenLabs atau Rekaman Sendiri

- **ElevenLabs:** Salin `.env.example` → `.env`, isi `ELEVENLABS_API_KEY`, lalu jalankan:
  ```powershell
  cd promo-video
  npm run generate:audio
  npm run build:video
  ```
- **Rekaman Sendiri:** Timpa `public/audio/vo-scene1.mp3` – `vo-scene5.mp3`, lalu jalankan:
  ```powershell
  cd promo-video
  python scripts/generate_audio.py --skip-tts
  npm run build:video
  ```
- **BGM Custom:** Timpa `public/audio/bgm.mp3` lalu jalankan `npm run build:video` (script tidak akan menimpa file custom kecuali memakai `--force-bgm`).
