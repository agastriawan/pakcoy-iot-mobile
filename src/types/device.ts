export type DeviceMode = 'AUTO' | 'MANUAL_APP';

export interface LiveData {
  soil_auto: number | null;
  soil_manual: number | null;
  soil_auto_adc: number;
  soil_manual_adc: number;
  temp: number | null;
  hum: number | null;
  tank_ok: boolean;
  prediction: number; // 1 = water, 0 = standby, -1 = fault
  pump_on: boolean;
  volume_ml: number;
  note?: string;
  updated_at: number; // UTC epoch seconds
  mode?: DeviceMode;
  interval_s?: number;
  engine?: string;
  fw?: string;
  rssi?: number;
}

export interface DeviceConfig {
  mode: DeviceMode;
  interval_s: number;
  pump_ms: number;
  flow_ml_per_s: number;
  soil_dry_adc: number;
  soil_wet_adc: number;
}

export interface DeviceCommand {
  water_now: boolean;
  requested_at: number;
  last_result?: string;
  done_at?: number;
}

export interface DeviceTotals {
  auto_ml_today: number;
  auto_ml_total: number;
  manual_ml_total: number;
}

export interface HistoryEntry {
  ts: number;
  soil_auto: number | null;
  soil_manual: number | null;
  temp: number | null;
  hum: number | null;
  tank_ok: boolean;
  prediction: number;
  pump_on: boolean;
  volume_ml: number;
  source?: string;
  note?: string;
}

export interface ManualLogEntry {
  ts: number;
  volume_ml: number;
  note: string;
  by: string;
}

export interface DeviceSnapshot {
  live: LiveData;
  config: DeviceConfig;
  command: DeviceCommand;
  totals: DeviceTotals;
  history: HistoryEntry[];
  manualLogs: ManualLogEntry[];
}
