# Sistem Penyiraman Otomatis Pakcoy — Aplikasi Mobile (PRD 4)

Aplikasi mobile untuk memantau kondisi pot pakcoy secara real-time, mengendalikan pompa, dan mencatat penyiraman pot manual. Dibangun dengan **React + Vite + Tailwind CSS + Three.js (`@react-three/fiber`) + Framer Motion + Firebase Web SDK + Capacitor (Android)**.

- Repo Firmware & Firebase (PRD 2 & 3): `pakcoy-iot-firmware`
- Repo ML (PRD 1): `pakcoy-iot-ml`

## Fitur Utama (PRD 4)

- **Login & Demo Mode:** autentikasi Email/Password Firebase, plus **Interactive 3D Demo** untuk mencoba seluruh tampilan dan animasi sebelum proyek Firebase diisi.
- **Dashboard (3D Interaktif):** pot pakcoy 3D yang bisa diputar 360° dengan warna tanah dinamis dan animasi partikel air saat pompa menyala, KPI kelembapan tanah Auto Pot (`% FC`), suhu, kelembapan udara, status tandon, serta peringatan otomatis **"Device Offline"** jika `updated_at` > 2× `interval_s`.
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
