import { useEffect, useMemo, useState } from 'react';
import {
  addManualWateringLog,
  sendWaterNowCommand,
  subscribeDevice,
  updateDeviceConfig,
} from '../services/firebase';
import { INITIAL_DEMO_SNAPSHOT } from '../services/demoData';
import type { DeviceConfig, DeviceMode, DeviceSnapshot } from '../types/device';

export function useDevice(isDemo: boolean, userEmail: string, enabled = true) {
  const [snapshot, setSnapshot] = useState<DeviceSnapshot>(() =>
    structuredClone(INITIAL_DEMO_SNAPSHOT)
  );
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Tick every 5s so the "Device Offline" indicator updates accurately
  useEffect(() => {
    const id = setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 5000);
    return () => clearInterval(id);
  }, []);

  // Subscribe to Firebase RTDB when authenticated in Live Mode
  useEffect(() => {
    if (!enabled) return;
    if (isDemo) {
      setSnapshot(structuredClone(INITIAL_DEMO_SNAPSHOT));
      setError(null);
      return;
    }
    const unsub = subscribeDevice(
      (snap) => {
        setSnapshot(snap);
        setError(null);
      },
      (err) => setError(err.message)
    );
    return unsub;
  }, [enabled, isDemo]);

  // Subtle live sensor drift in Demo Mode so the UI feels alive
  useEffect(() => {
    if (!enabled || !isDemo) return;
    const id = setInterval(() => {
      setSnapshot((prev) => {
        const nextSoil = Math.max(42, Math.min(92, (prev.live.soil_auto ?? 70) - 0.15));
        const pred = nextSoil < 60 ? 1 : 0;
        return {
          ...prev,
          live: {
            ...prev.live,
            soil_auto: Number(nextSoil.toFixed(1)),
            prediction: pred,
            updated_at: Math.floor(Date.now() / 1000),
          },
        };
      });
    }, 6000);
    return () => clearInterval(id);
  }, [enabled, isDemo]);

  const isOffline = useMemo(() => {
    const updated = snapshot.live.updated_at || 0;
    if (!updated) return true;
    const limit = Math.max(60, snapshot.config.interval_s * 2);
    return nowSec - updated > limit;
  }, [nowSec, snapshot.live.updated_at, snapshot.config.interval_s]);

  const waterSavedPct = useMemo(() => {
    const { auto_ml_total, manual_ml_total } = snapshot.totals;
    if (manual_ml_total <= 0) return 0;
    const saved = ((manual_ml_total - auto_ml_total) / manual_ml_total) * 100;
    return Math.max(0, Math.min(99, Math.round(saved)));
  }, [snapshot.totals]);

  async function setMode(mode: DeviceMode): Promise<void> {
    if (isDemo) {
      setSnapshot((prev) => ({
        ...prev,
        config: { ...prev.config, mode },
        live: { ...prev.live, mode },
      }));
      return;
    }
    setBusy(true);
    try {
      await updateDeviceConfig({ mode });
    } finally {
      setBusy(false);
    }
  }

  async function triggerWaterNow(): Promise<void> {
    if (isDemo) {
      const vol = Number(
        ((snapshot.config.pump_ms / 1000) * snapshot.config.flow_ml_per_s).toFixed(1)
      );
      const ts = Math.floor(Date.now() / 1000);
      setSnapshot((prev) => {
        const boosted = Math.min(92, Number(((prev.live.soil_auto ?? 65) + 14).toFixed(1)));
        return {
          ...prev,
          live: {
            ...prev.live,
            pump_on: true,
            prediction: 1,
            soil_auto: boosted,
            volume_ml: vol,
            updated_at: ts,
          },
          totals: {
            ...prev.totals,
            auto_ml_today: prev.totals.auto_ml_today + vol,
            auto_ml_total: prev.totals.auto_ml_total + vol,
          },
          history: [
            ...prev.history.slice(-24),
            {
              ts,
              soil_auto: boosted,
              soil_manual: prev.live.soil_manual,
              temp: prev.live.temp,
              hum: prev.live.hum,
              tank_ok: prev.live.tank_ok,
              prediction: 1,
              pump_on: true,
              volume_ml: vol,
              source: 'app',
              note: 'watered',
            },
          ],
        };
      });
      setTimeout(() => {
        setSnapshot((prev) => ({
          ...prev,
          live: { ...prev.live, pump_on: false, prediction: 0 },
        }));
      }, Math.min(4500, snapshot.config.pump_ms));
      return;
    }

    setBusy(true);
    try {
      await sendWaterNowCommand();
    } finally {
      setBusy(false);
    }
  }

  async function logManualWatering(volumeMl: number, note: string): Promise<void> {
    if (isDemo) {
      const ts = Math.floor(Date.now() / 1000);
      setSnapshot((prev) => ({
        ...prev,
        live: {
          ...prev.live,
          soil_manual: Math.min(94, Number(((prev.live.soil_manual ?? 60) + 16).toFixed(1))),
        },
        totals: {
          ...prev.totals,
          manual_ml_total: prev.totals.manual_ml_total + volumeMl,
        },
        manualLogs: [
          {
            ts,
            volume_ml: volumeMl,
            note: note.trim() || 'Manual pot watering',
            by: userEmail || 'demo@pakcoy.dev',
          },
          ...prev.manualLogs,
        ],
      }));
      return;
    }

    setBusy(true);
    try {
      await addManualWateringLog(volumeMl, note, userEmail || 'member');
    } finally {
      setBusy(false);
    }
  }

  async function saveSettings(patch: Partial<DeviceConfig>): Promise<void> {
    if (isDemo) {
      setSnapshot((prev) => ({
        ...prev,
        config: { ...prev.config, ...patch },
      }));
      return;
    }
    setBusy(true);
    try {
      await updateDeviceConfig(patch);
    } finally {
      setBusy(false);
    }
  }

  return {
    snapshot,
    isOffline,
    waterSavedPct,
    error,
    busy,
    setMode,
    triggerWaterNow,
    logManualWatering,
    saveSettings,
  };
}
