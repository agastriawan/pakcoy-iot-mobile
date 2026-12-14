import type { DeviceSnapshot, HistoryEntry } from '../types/device';

const nowSec = Math.floor(Date.now() / 1000);

function buildDemoHistory(): HistoryEntry[] {
  const points: HistoryEntry[] = [];
  // 14 points over last ~13 hours
  const autoProfile = [74, 71, 68, 65, 62, 58, 79, 76, 72, 68, 64, 61, 57, 78];
  const manualProfile = [78, 74, 70, 66, 62, 57, 53, 84, 79, 74, 69, 64, 59, 62];
  const tempProfile = [26.2, 26.8, 27.9, 29.4, 31.1, 32.4, 33.0, 32.5, 31.2, 30.0, 29.1, 28.4, 27.8, 27.4];
  const humProfile = [82, 80, 76, 71, 66, 62, 60, 62, 66, 70, 73, 75, 77, 76];

  for (let i = 0; i < autoProfile.length; i++) {
    const ts = nowSec - (autoProfile.length - 1 - i) * 3600;
    const isWatered = i === 6 || i === 13;
    points.push({
      ts,
      soil_auto: autoProfile[i],
      soil_manual: manualProfile[i],
      temp: tempProfile[i],
      hum: humProfile[i],
      tank_ok: true,
      prediction: isWatered ? 1 : 0,
      pump_on: isWatered,
      volume_ml: isWatered ? 30 : 0,
      source: 'cycle',
      note: isWatered ? 'watered' : '',
    });
  }
  return points;
}

export const INITIAL_DEMO_SNAPSHOT: DeviceSnapshot = {
  live: {
    soil_auto: 72.4,
    soil_manual: 61.8,
    soil_auto_adc: 1769,
    soil_manual_adc: 1949,
    temp: 29.4,
    hum: 71.0,
    tank_ok: true,
    prediction: 0,
    pump_on: false,
    volume_ml: 30,
    note: 'watered',
    updated_at: nowSec - 45,
    mode: 'AUTO',
    interval_s: 300,
    engine: 'random_forest',
    fw: '1.0.0',
    rssi: -58,
  },
  config: {
    mode: 'AUTO',
    interval_s: 300,
    pump_ms: 3000,
    flow_ml_per_s: 10,
    soil_dry_adc: 3000,
    soil_wet_adc: 1300,
  },
  command: {
    water_now: false,
    requested_at: 0,
    last_result: 'done',
  },
  totals: {
    auto_ml_today: 60,
    auto_ml_total: 1240,
    manual_ml_total: 2480,
  },
  history: buildDemoHistory(),
  manualLogs: [
    {
      ts: nowSec - 3600 * 3,
      volume_ml: 120,
      note: 'Afternoon schedule (16:00 WIB)',
      by: 'team@pakcoy.dev',
    },
    {
      ts: nowSec - 3600 * 12,
      volume_ml: 120,
      note: 'Morning schedule (07:00 WIB)',
      by: 'team@pakcoy.dev',
    },
  ],
};
