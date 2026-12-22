# Naskah Video Iklan — Parkin (Instagram Reels 1080×1920, 9:16, 30fps)

**Target durasi total:** 75–90 detik  
**Gaya narasi:** Lugas, tegas, percaya diri, langsung ke inti (to-the-point)  
**Voiceover default:** `edge-tts` (`id-ID-ArdiNeural` — pria Indonesia native, pitch `-3Hz` s.d. `-4Hz`) + **FFmpeg Broadcast Studio Mastering** (EQ hangat, de-harsh sibilance, kompresor, loudnorm)  
**BGM:** Musik ambient lembut otomatis di `public/bgm.mp3` (volume `-20 dB`, fade-in/out) agar tidak terasa hampa atau seperti suara komputer.

---

## Pembagian Scene & Narasi

### Scene 1 — Hook (~0:00 – 0:10)
**Visual:** Karakter berjaket varsity ungu buru-buru di depan palang parkir bertuliskan **PENUH — 0 SLOT**; notifikasi kelas "MULAI 5 MENIT LAGI!".

**Narasi (VO):**
> "Kelas mulai lima menit lagi. Tapi waktu Anda habis cuma buat cari parkir? Itu masalah yang harus selesai hari ini."

---

### Scene 2 — Masalah / Pain Points (~0:10 – 0:28)
**Visual:** Jam berputar cepat, karakter bingung/stres dikelilingi 3 kartu masalah: **Buang Waktu**, **Tanpa Info Slot**, **Panik & Antre**.

**Narasi (VO):**
> "Setiap hari, pola yang sama terulang. Parkiran utama penuh. Pindah ke sisi belakang, hasilnya sama. Tanpa informasi slot yang pasti, Anda cuma menebak, antre di gerbang, dan kehilangan waktu berharga sebelum kelas dimulai."

---

### Scene 3 — Perkenalan Solusi: Parkin (~0:28 – 0:41)
**Visual:** Transisi ungu cerah **Parkin**, logo **P PARKIN** muncul tegas dengan efek spring bounce; ekspresi karakter berubah dari bingung menjadi lega & percaya diri.

**Narasi (VO):**
> "Sekarang, hentikan kebiasaan menebak. Kenalkan Parkin. Aplikasi smart campus parking yang memberi kepastian slot parkir langsung dari ponsel Anda, bahkan sebelum Anda tiba di gerbang."

---

### Scene 4 — Demo 3 Fitur Utama Asli Parkin (~0:41 – 1:11)
**Visual:** Mockup smartphone di tengah layar memperagakan 3 fitur asli dari codebase **Parkin** secara berurutan:
1. **5 Area & Rekomendasi Terbaik** (`PARKIRAN 1–5`, rekomendasi hijau **PARKIRAN 2 — 45 slot tersedia**).
2. **Peta Kampus GPS & Geofencing** (lokasi pengguna aktif + jarak terdekat).
3. **Prediksi Kepadatan & Scan QR Tiket** (grafik jam sibuk `Hari Ini` / `Besok` + pemindai QR **Check-In Berhasil!**).

**Narasi (VO):**
> "Pertama, pantau lima area parkir kampus sekaligus secara langsung. Parkin otomatis merekomendasikan area paling lega, seperti Parkiran Dua. Kedua, buka Peta Kampus GPS dengan geofencing. Anda langsung melihat posisi Anda dan area terdekat yang masih kosong. Ketiga, cek prediksi kepadatan per jam untuk menentukan waktu berangkat terbaik. Lalu, pindai kode QR tiket langsung dari aplikasi. Cepat, akurat, selesai."

---

### Scene 5 — Closing & Call to Action (~1:11 – 1:25)
**Visual:** Badge manfaat **Parkir Lebih Cepat**, **Info Real-Time & GPS**, **Tanpa Ribet**, logo **PARKIN**, karakter melambai tegas, dan tombol CTA **"Gunakan Parkin Sekarang →"**.

**Narasi (VO):**
> "Tidak ada lagi drama terlambat gara-gara parkiran. Lebih cepat, lebih pasti, dan tanpa ribet. Gunakan Parkin sekarang, dan mulai setiap hari kuliah dengan kendali penuh."

---

## Panduan Mengganti Audio VO / BGM

### 1. Jika Ingin Menggunakan Suara Rekaman Sendiri / ElevenLabs
Jika Anda ingin suara 100% manusia asli (rekaman HP/mic) atau generator ultra-realistis berbayar seperti **ElevenLabs**:
1. Simpan file audio per scene ke `promo-video/public/audio/`:
   - `scene1.mp3`, `scene2.mp3`, `scene3.mp3`, `scene4.mp3`, `scene5.mp3`
2. Sinkronkan ulang durasi scene & subtitle tanpa menimpa file Anda:
   ```powershell
   cd promo-video
   python scripts/generate-vo.py --skip-tts
   npm run build:video
   ```

### 2. Mengganti Background Music (BGM)
Timpa file `promo-video/public/bgm.mp3` dengan musik instrumental pilihan Anda (volume otomatis dijaga di `-20 dB`), lalu jalankan `npm run build:video`.
