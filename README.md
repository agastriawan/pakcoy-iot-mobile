# Sistem Penyiraman Otomatis Pakcoy — Aplikasi Mobile (PRD 4)

Repositori ini disiapkan untuk **Aplikasi Mobile Android (PRD 4)** menggunakan Kodular / Flutter.
*(Pengembangan aplikasi mobile dijadwalkan pada tahap berikutnya setelah firmware, Firebase, dan pipeline ML berjalan.)*

- Repo Firmware & Firebase (PRD 2 & 3): `pakcoy-iot-firmware`
- Repo ML (PRD 1): `pakcoy-iot-ml`

## Referensi Struktur Firebase RTDB (`/devices/pakcoy01/`)

Aplikasi membaca dan menulis ke path berikut (wajib login Firebase Authentication):
- `live/` — data sensor & status pompa terbaru (`soil_auto`, `soil_manual`, `temp`, `hum`, `tank_ok`, `prediction`, `pump_on`, `updated_at`)
- `config/` — pengaturan (`mode`: `AUTO` | `MANUAL_APP`, `interval_s`, `pump_ms`, `flow_ml_per_s`, `soil_dry_adc`, `soil_wet_adc`)
- `command/` — perintah siram manual (`water_now`: `true`/`false`, `requested_at`)
- `totals/` — total air (`auto_ml_today`, `auto_ml_total`, `manual_ml_total`)
- `history/<timestamp>/` — riwayat pembacaan & penyiraman otomatis
- `manual_log/<timestamp>/` — catatan penyiraman pot manual (`volume_ml`, `note`, `by`)
