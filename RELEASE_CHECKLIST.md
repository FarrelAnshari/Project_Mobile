# RELEASE CHECKLIST — Parkin (Smart Campus Parking)

Dokumen ini merupakan panduan rilis dan pengujian QA manual untuk membawa **Parkin** ke tahap **Release Candidate (Production-Ready)**.

---

## 1. Ringkasan Perbaikan (6 Area Production Readiness)

1. **Responsive UI & Final Polish**
   - Menambahkan `SafeAreaProvider` di [src/app/_layout.tsx](src/app/_layout.tsx).
   - Memigrasikan seluruh layar utama, [src/components/OfflineBanner.tsx](src/components/OfflineBanner.tsx), serta `src/screens/auth/` (`ForgotPasswordScreen`, `LoginScreen`, `RegisterScreen`) ke `SafeAreaView` dari `react-native-safe-area-context` dengan `edges` eksplisit (`HistoryScreen`, `PredictionScreen`, `ParkingScreen`, `ProfileScreen`, `SettingsScreen`, `LoginScreen`, `RegisterScreen`).
   - Memperbarui [src/components/EmptyState.tsx](src/components/EmptyState.tsx) agar mendukung Light & Dark Mode penuh.
   - Melengkapi 4 UI state (`loading`, `empty`, `success`, `error`) pada [src/screens/HomeScreen.tsx](src/screens/HomeScreen.tsx) dan [src/screens/ParkingScreen.tsx](src/screens/ParkingScreen.tsx).

2. **Error Handling & Application Stability**
   - Membuat [src/utils/errorHandler.ts](src/utils/errorHandler.ts) yang menstandarkan 4 kategori error:
     - `NETWORK_TIMEOUT` — koneksi terputus, offline, atau timeout
     - `API_FAILURE` — respons HTTP 4xx / 5xx
     - `INVALID_RESPONSE` — JSON/payload rusak atau tidak sesuai skema (via `validateApiPayload`)
     - `UNEXPECTED_STATE` — kesalahan tak terduga di luar alur normal
   - Menghubungkan klasifikasi error & sanitasi pesan ramah pengguna ke [src/services/apiClient.ts](src/services/apiClient.ts), [src/services/parkingApi.ts](src/services/parkingApi.ts), dan [src/hooks/useFetch.ts](src/hooks/useFetch.ts).
   - Memperbarui [src/components/ErrorBoundary.tsx](src/components/ErrorBoundary.tsx) agar adaptif Dark Mode, memakai logger aman, dan hanya menampilkan detail debug saat `ENV.DEBUG_MODE && __DEV__`.
   - Menambahkan kartu **Kesiapan Rilis & Demo Error (Sprint 12)** pada [src/screens/SettingsScreen.tsx](src/screens/SettingsScreen.tsx) untuk menampilkan identitas rilis/konfigurasi aktif serta simulasi 4 skenario error (`Timeout`, `API 503`, `JSON Rusak`, `Tak Terduga`) lengkap dengan tombol **Pulihkan (Retry)**.

3. **Pemisahan Environment (Development vs Production)**
   - Menambahkan `.env.example`, `.env.development`, dan `.env.production`.
   - Menambahkan [src/config/env.ts](src/config/env.ts) dan [app.config.js](app.config.js) yang secara otomatis memaksa `APP_ENV=production`, `DEBUG_MODE=false`, dan endpoint **HTTPS** ketika build production.
   - Memperbarui [src/config/api.ts](src/config/api.ts) agar membaca `BASE_URL` dan `TIMEOUT_MS` dari `ENV`.

4. **Security & Release Audit**
   - Membuat [src/utils/logger.ts](src/utils/logger.ts) yang menonaktifkan `debug()`/`info()` di production dan menyamarkan (redact) otomatis pola sensitif (`token`, `password`, `secret`, `authorization`, `Bearer ...`, JWT `eyJ...`, `ExponentPushToken[...]`).
   - Membersihkan `console.log` yang sebelumnya mencetak push token dan koordinat GPS mentah serta mengalihkan seluruh log service/context ke `logger`.
   - Menghapus permission Android yang tidak diperlukan: `android.permission.RECORD_AUDIO` dan menambahkan `microphonePermission: false`, `recordAudioAndroid: false` pada plugin `expo-camera`.
   - Memastikan tidak ada secret, private key, atau credential sensitif di variabel `EXPO_PUBLIC_*`.

5. **App Identity, Versioning & EAS Build Config**
   - `app.json` & `app.config.js`:
     - **App Name:** `Parkin`
     - **Android Package:** `com.parkin.smartparking` (`versionCode: 1`)
     - **iOS Bundle ID:** `com.parkin.smartparking` (`buildNumber: "1"`)
     - **Version:** `1.0.0`
     - **Aset Visual:** `icon.png`, `android-icon-foreground/background/monochrome.png`, dan `splash-icon.png` terverifikasi ada di `assets/images/`.
   - Menambahkan [eas.json](eas.json) dengan 3 profile: `development`, `production-apk` (APK QA internal), dan `production` (AAB Google Play / IPA App Store).

6. **Verifikasi Teknis**
   - `npx tsc --noEmit` — lulus 0 error.
   - `npm run lint` — lulus tanpa error.

---

## 2. Perintah EAS Build

Pastikan sudah login ke akun Expo (`npx eas-cli login`) dan terhubung dengan project (`npx eas-cli init` bila belum ada `projectId`):

### Build Android APK (Instalasi & QA Internal di Perangkat Fisik)
```bash
npx eas-cli build --platform android --profile production-apk
```

### Build Android AAB (Distribusi Google Play Store)
```bash
npx eas-cli build --platform android --profile production
```

### Build iOS IPA (Distribusi TestFlight / App Store)
```bash
npx eas-cli build --platform ios --profile production
```

> **Catatan:** Setiap kali membuat build rilis baru, naikkan `android.versionCode`, `ios.buildNumber`, dan (jika perlu) `version` di `app.json` & `app.config.js`.

---

## 3. Checklist Pengujian QA Manual (Perangkat Fisik)

### A. Autentikasi & Sesi
- [ ] Buka aplikasi pertama kali: splash screen tampil mulus tanpa terpotong notch.
- [ ] Login dengan akun valid berhasil dan masuk ke tab **Beranda**.
- [ ] Register akun baru menampilkan validasi ramah dan berhasil menyimpan sesi.
- [ ] Tutup paksa aplikasi lalu buka kembali: sesi tetap terjaga & nama profil pulih otomatis.
- [ ] Logout menghapus token di `SecureStore` dan pengguna tidak bisa kembali ke tab lewat tombol Back.

### B. Fitur Utama Parkin
- [ ] **Beranda:** Status Kampus, metrik kapasitas, chip preferensi (kendaraan & parkir favorit), tombol toggle Mode Gelap/Terang, dan rekomendasi terbaik (`PARKIRAN 2`) tampil akurat.
- [ ] **Parkir:** Daftar 5 area (`PARKIRAN 1–5`), pencarian, filter status (`AVAILABLE`, `BUSY`, `NEAR FULL`, `FULL`), pull-to-refresh, dan modal detail area berfungsi normal.
- [ ] **Prediksi & Riwayat:** Grafik prediksi `Hari Ini` / `Besok` serta riwayat `Per Hari` / `Per Minggu` terbaca jelas di Light & Dark Mode.
- [ ] **Lokasi & Peta GPS:** Izin lokasi diminta sesuai konteks; peta, koordinat, dan deteksi geofencing berfungsi tanpa crash.
- [ ] **Scan QR Tiket Parkir:** Izin kamera diminta (TANPA izin mikrofon/rekam audio); pemindaian QR berjalan lancar.
- [ ] **Notifikasi:** Izin notifikasi diminta; riwayat & pengujian notifikasi tampil benar.
- [ ] **Profil & Pengaturan:** Edit nama profil tersinkronisasi instan ke Beranda, Profil, dan Pengaturan; switch Mode Gelap konsisten.

### C. Konektivitas, Error Handling & Recovery
- [ ] Aktifkan **Airplane Mode** lalu tarik refresh di Beranda/Parkir: banner offline / pesan ramah muncul (tanpa stack trace) dan tombol **Coba Lagi** / **Gunakan Data Demo** memulihkan tampilan.
- [ ] Matikan internet sebelum membuka halaman yang memuat API: tidak ada crash layar putih.
- [ ] Pastikan `DEBUG_MODE=false` pada binary production (tidak ada detail stack trace tampil di `ErrorBoundary` atau log sensitif).

### D. Permission & Privasi
- [ ] Cek info aplikasi Android di Pengaturan Sistem → Izin: hanya **Kamera**, **Lokasi**, dan **Notifikasi** yang terdaftar (tidak ada **Mikrofon**).
- [ ] Tolak izin kamera/lokasi: aplikasi menampilkan pesan edukatif ramah + opsi coba lagi/buka pengaturan, bukan crash.

### E. Responsivitas Lintas Ukuran Layar
- [ ] **Smartphone Kecil (< 360dp):** Tidak ada teks/tombol terpotong atau overflow horizontal.
- [ ] **Smartphone Besar (≥ 400dp) Portrait & Landscape:** Seluruh konten bisa di-scroll sampai bawah tanpa tertutup Tab Bar atau notch.
- [ ] **Tablet (≥ 768dp):** Layout memanfaatkan grid multi-kolom / lebar konten maksimal dengan proporsional.
- [ ] **Light Mode & Dark Mode:** Kontras teks, kartu, dan `EmptyState`/`ErrorState` tetap terbaca nyaman.

### F. Validasi Release Artifact
- [ ] Binary APK hasil `production-apk` berhasil diinstal dan dijalankan di HP Android fisik.
- [ ] Catat model perangkat, versi OS, tanggal uji, dan bukti screenshot sebelum distribusi final.
