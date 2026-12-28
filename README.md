# Sistem Penyiraman Otomatis Cabai — Aplikasi Mobile (PRD 4)

Aplikasi mobile untuk memantau kondisi pot cabai secara real-time, mengendalikan pompa, dan mencatat penyiraman pot manual. Dibangun dengan **React + Vite + Tailwind CSS + Three.js (`@react-three/fiber`) + Framer Motion + Firebase Web SDK + Capacitor (Android)**.

- Repo Firmware & Firebase (PRD 2 & 3): `pakcoy-iot-firmware`
- Repo ML (PRD 1): `pakcoy-iot-ml`

## Fitur Utama (PRD 4)

- **Login & Demo Mode:** autentikasi Email/Password Firebase, plus **Interactive 3D Demo** untuk mencoba seluruh tampilan dan animasi sebelum proyek Firebase diisi.
- **Dashboard (3D Interaktif):** pot cabai 3D yang bisa diputar 360° dengan warna tanah dinamis dan animasi partikel air saat pompa menyala, KPI kelembapan tanah Auto Pot (`% FC`), suhu, kelembapan udara, status tandon, serta peringatan otomatis **"Device Offline"** jika `updated_at` > 2× `interval_s`.
- **History & Trends:** grafik kurva halus kelembapan tanah Auto vs Manual, bar kapasitas 10 segmen, dan riwayat kejadian penyiraman.
- **Water Impact & Control:** gauge animasi **Water Saved (%)**, kontrol mode `AUTO` / `MANUAL_APP`, tombol **"Water Now"** dengan dialog konfirmasi, form **"Log Manual Watering"**, dan diagram alur air animasi.
- **Settings:** ubah `interval_s`, `pump_ms`, `flow_ml_per_s`, `soil_dry_adc`, dan `soil_wet_adc` langsung ke `/devices/pakcoy01/config`.

## Menjalankan di Laptop (Web / Mobile Preview)

1. Instal dependensi:
   ```powershell
   npm install
   ```
2. Salin `.env.example` menjadi `.env` dan isi kredensial Firebase Web App (`Project Settings > Your apps > Web`):
   ```powershell
   Copy-Item .env.example .env
   ```
3. Jalankan server pengembangan:
   ```powershell
   npm run dev
   ```
   Buka URL yang tampil di browser (atau gunakan **DevTools Mobile View**).

## Build APK Android (Capacitor)

### Cara 1: Download Otomatis dari GitHub Actions (Tanpa Install Android Studio)
1. Setiap push ke `main` (atau klik **Run workflow** di tab **Actions**) otomatis menjalankan `.github/workflows/build-apk.yml`.
2. Jika ingin APK langsung terhubung ke Firebase, tambahkan Secrets di GitHub repo (**Settings → Secrets and variables → Actions**): `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_DATABASE_URL`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`, `VITE_DEVICE_ID`.
3. Buka tab **Actions** → pilih run terbaru → download **`cabai-smart-irrigation-apk`** di bagian **Artifacts**, atau unduh langsung `cabai-smart-irrigation.apk` dari **Releases**.

### Cara 2: Build Manual di Laptop (Android Studio)

1. Build aset web produksi:
   ```powershell
   npm run build
   ```
2. Tambahkan platform Android (sekali saja, butuh Android Studio / Android SDK):
   ```powershell
   npx cap add android
   npx cap sync android
   npx cap open android
   ```
   Dari Android Studio, pilih **Build → Build Bundle(s) / APK(s) → Build APK(s)** untuk menghasilkan file APK siap pasang.
