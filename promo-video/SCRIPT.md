# Naskah Video Iklan — PARKIN (Instagram Reels 1080×1920, 9:16, 30fps)

Gaya bahasa lisan santai, akrab, dan ekspresif. Seluruh aset audio (VO + SFX + BGM) di-generate otomatis lewat `npm run generate:audio` ke `promo-video/public/audio/` dan disinkronkan ke `src/timing.ts` & `src/audioCues.ts`.

---

## Naskah Voiceover (VO) Per Scene

### Scene 1 — Hook (`vo-scene1.mp3`)
> "Jujur deh... pernah gak sih kamu lagi buru-buru banget mau masuk kelas, eh pas nyampe area kampus... parkiran ternyata udah penuh? Ujung-ujungnya, muter-muter gak jelas... dan malah telat."

- **Aksen visual:** `whoosh` masuk → zoom halus saat *"area kampus"* → karakter `shocked` + papan **PENUH** tepat di *"udah penuh?"* (`pop`) → bahu lesu `slumped` di *"malah telat"*.

### Scene 2 — Masalah (`vo-scene2.mp3`)
> "Nah, masalahnya tuh simpel tapi bikin emosi! Kita gak pernah tau parkiran mana yang masih kosong sebelum datang langsung. Belum lagi harus nebak-nebak lokasi, antre keluar masuk, sampe buang-buang waktu dan bensin cuma buat nyari satu spot kecil."

- **Aksen visual:** 3 kartu masalah muncul satu per satu dengan `pop`, jarum jam berdetak berirama (`tick`), micro screen-shake tipis di puncak stres.

### Scene 3 — Reveal PARKIN (`vo-scene3.mp3`)
> "Tenang... sekarang gak perlu drama lagi! Kenalin, Parkin! Aplikasi asisten parkir kampus yang bikin urusan cari tempat parkir jadi jauh lebih cepat, praktis, dan anti ribet."

- **Aksen visual:** Jeda dramatis singkat (~0.32s) → `whoosh` → logo & nama **PARKIN** bounce bersih (`chime`), latar jadi lebih cerah, ekspresi karakter berubah dari bingung → lega → senang.

### Scene 4 — Demo Fitur Asli Terbaru (`vo-scene4.mp3`)
> "Di dalam Parkin, kamu bisa langsung cek peta parkir interaktif buat lihat titik parkir di sekitar kampus. Gak cuma itu... ada juga penanda favorit seperti Parkiran 2, notifikasi penting, sampai tampilan mode terang dan gelap yang nyaman dipakai!"

- **Aksen visual:** Mockup HP menampilkan **hanya fitur aktif terbaru** dari codebase PARKIN (tanpa tombol floating ungu Pindai Tiket, tanpa badge Real-Time, dan tanpa toggle tema ganda):
  1. **Peta Parkir Interaktif** (UMM Kampus III & Jl. Karyawiguna, geofence ring, 5 pin area).
  2. **HomeScreen Ringkas** (hanya 2 ikon header: Lonceng & QR + chip `Favorit: PARKIRAN 2`).
  3. **Notifikasi Penting** (info slot, peta & prediksi jam padat).
  4. **Toggle Mode Terang ↔ Gelap** tepat di sebelah chip `Favorit: PARKIRAN 2` dengan animasi tap ripple (`click`).

### Scene 5 — Closing & CTA (`vo-scene5.mp3`)
> "Gak ada lagi cerita telat masuk kelas cuma gara-gara bingung cari parkir. Yuk, mulai parkir lebih cerdas bareng Parkin! Coba aplikasinya sekarang, dan rasain bedanya."

- **Aksen visual:** Logo **PARKIN** + badge manfaat + tombol CTA (`ding`), karakter mengacungkan jempol (`thumbsup`), lalu *hold frame* ~1,85 detik di akhir.

---

## Panduan Mengganti Audio

### 1. Beralih ke ElevenLabs API (Kualitas Suara Paling Natural)
1. Salin `promo-video/.env.example` menjadi `promo-video/.env`.
2. Isi `ELEVENLABS_API_KEY` (dan opsional `ELEVENLABS_VOICE_ID`).
   > **Penting:** Jangan menaruh API key di `.env` utama Expo atau variabel `EXPO_PUBLIC_*`.
3. Jalankan:
   ```powershell
   cd promo-video
   npm run generate:audio
   npm run build:video
   ```

### 2. Menggunakan Rekaman Suara Sendiri
1. Simpan file rekaman Anda ke `promo-video/public/audio/`:
   - `vo-scene1.mp3` s/d `vo-scene5.mp3`
2. Re-sync durasi, subtitle, lip-sync envelope & BGM ducking tanpa menimpa file Anda:
   ```powershell
   cd promo-video
   python scripts/generate_audio.py --skip-tts
   npm run build:video
   ```

### 3. Mengganti Background Music (BGM)
Timpa `promo-video/public/audio/bgm.mp3` dengan musik pilihan Anda (script `generate:audio` otomatis melewati overwrite bila `bgm.mp3` sudah ada). Volume ducking otomatis: `0.095` saat VO aktif, naik ke `0.20` saat jeda/outro.

### 4. Ganti Suara `edge-tts` Fallback
```powershell
cd promo-video
python scripts/generate_audio.py --voice id-ID-GadisNeural
```
