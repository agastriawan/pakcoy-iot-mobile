import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Droplets,
  LogOut,
  SlidersHorizontal,
  Thermometer,
  Waves,
} from 'lucide-react';
import { PakcoyScene3D } from '../components/PakcoyScene3D';
import type { DeviceSnapshot } from '../types/device';

interface DashboardScreenProps {
  snapshot: DeviceSnapshot;
  isOffline: boolean;
  isDemo: boolean;
  userEmail: string;
  onOpenSettings: () => void;
  onLogout: () => void;
}

export function DashboardScreen({
  snapshot,
  isOffline,
  isDemo,
  userEmail,
  onOpenSettings,
  onLogout,
}: DashboardScreenProps) {
  const { live, config, totals, history } = snapshot;
  const soilAuto = live.soil_auto ?? 0;
  const soilManual = live.soil_manual ?? 0;
  const temp = live.temp ?? 0;
  const hum = live.hum ?? 0;

  const bars = history.slice(-14).map((h, i) => ({
    id: i,
    val: Math.max(18, Math.min(100, h.soil_auto ?? 55)),
    watered: h.pump_on,
  }));

  return (
    <div className="space-y-4 pb-28">
      {/* Clean Header */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-sm font-bold text-[#38761D] shadow-sm">
            {(userEmail[0] || 'P').toUpperCase()}
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className={`h-2 w-2 rounded-full ${
                isOffline ? 'bg-red-500' : 'bg-[#6BC933]'
              }`}
            />
            <span className="text-xs font-semibold text-[#151B15]">
              {isOffline ? 'Offline' : isDemo ? 'Demo' : 'Online'}
            </span>
            <span className="text-xs text-[#8B988B]">·</span>
            <span className="text-xs font-medium text-[#6F7B6F]">
              {config.mode === 'AUTO' ? 'Auto' : 'Manual'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Settings"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#151B15] shadow-sm transition active:scale-95"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Sign out"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#151B15] shadow-sm transition active:scale-95"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Offline Warning Banner */}
      {isOffline && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 rounded-2xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>Device Offline</span>
        </motion.div>
      )}

      {/* Hero KPI + 3 Side Stats */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-[#6F7B6F]">Soil Moisture</p>
          <motion.p
            key={soilAuto}
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 1 }}
            className="mt-0.5 text-4xl font-extrabold tracking-tight text-[#151B15]"
          >
            {soilAuto.toFixed(1)}
            <span className="ml-1 text-lg font-semibold text-[#6F7B6F]">%</span>
          </motion.p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-sm">
              <Thermometer className="h-3.5 w-3.5 text-[#151B15]" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xs font-bold text-[#151B15]">{temp.toFixed(1)}°C</span>
              <span className="text-[11px] text-[#6F7B6F]">Temp</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-sm">
              <Droplets className="h-3.5 w-3.5 text-[#151B15]" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xs font-bold text-[#151B15]">{hum.toFixed(0)}%</span>
              <span className="text-[11px] text-[#6F7B6F]">Hum</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-sm">
              <Waves className="h-3.5 w-3.5 text-[#151B15]" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span
                className={`text-xs font-bold ${
                  live.tank_ok ? 'text-[#38761D]' : 'text-red-600'
                }`}
              >
                {live.tank_ok ? 'OK' : 'Empty'}
              </span>
              <span className="text-[11px] text-[#6F7B6F]">Tank</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3D Interactive Pakcoy Pot & Sensors */}
      <div className="-mx-2">
        <PakcoyScene3D
          soilAuto={soilAuto}
          pumpOn={live.pump_on}
          prediction={live.prediction}
          tankOk={live.tank_ok}
        />
      </div>

      {/* Bottom Summary Card */}
      <div className="rounded-[26px] bg-white p-5 shadow-card">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#6F7B6F]">Auto Today</span>
          <span className="font-bold text-[#151B15]">{totals.auto_ml_today.toFixed(0)} mL</span>
        </div>

        <div className="mt-3 flex items-baseline justify-between">
          <span className="text-xs font-medium text-[#6F7B6F]">Manual Pot</span>
          <span className="text-2xl font-extrabold text-[#151B15]">{soilManual.toFixed(0)}%</span>
        </div>

        <div className="mt-4 flex h-12 items-end justify-between gap-1.5">
          {bars.map((b) => (
            <div key={b.id} className="flex h-full flex-1 items-end rounded-full bg-[#EFF3EE] p-0.5">
              <motion.div
                initial={{ height: '20%' }}
                animate={{ height: `${b.val}%` }}
                transition={{ duration: 0.45 }}
                className={`w-full rounded-full ${
                  b.watered ? 'bg-[#38BDF8]' : 'bg-[#8CE652]'
                }`}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
