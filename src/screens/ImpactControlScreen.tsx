import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Droplet, PlusCircle, ShieldAlert } from 'lucide-react';
import { WaterFlowDiagram } from '../components/WaterFlowDiagram';
import { WaterSavedGauge } from '../components/WaterSavedGauge';
import type { DeviceMode, DeviceSnapshot } from '../types/device';

interface ImpactControlScreenProps {
  snapshot: DeviceSnapshot;
  waterSavedPct: number;
  busy: boolean;
  onChangeMode: (mode: DeviceMode) => Promise<void>;
  onWaterNow: () => Promise<void>;
  onLogManual: (volumeMl: number, note: string) => Promise<void>;
  onNotify: (msg: string) => void;
}

type PillTab = 'AUTO' | 'MANUAL_APP' | 'LOG';

export function ImpactControlScreen({
  snapshot,
  waterSavedPct,
  busy,
  onChangeMode,
  onWaterNow,
  onLogManual,
  onNotify,
}: ImpactControlScreenProps) {
  const { config, live, totals } = snapshot;
  const [tab, setTab] = useState<PillTab>(config.mode === 'MANUAL_APP' ? 'MANUAL_APP' : 'AUTO');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [manualVol, setManualVol] = useState('120');
  const [manualNote, setManualNote] = useState('');

  async function handleSelectTab(next: PillTab) {
    setTab(next);
    if (next === 'AUTO' && config.mode !== 'AUTO') {
      await onChangeMode('AUTO');
      onNotify('AUTO mode');
    } else if (next === 'MANUAL_APP' && config.mode !== 'MANUAL_APP') {
      await onChangeMode('MANUAL_APP');
      onNotify('MANUAL_APP mode');
    }
  }

  async function handleConfirmWater() {
    setConfirmOpen(false);
    await onWaterNow();
    onNotify('Water Now sent');
  }

  async function handleSubmitManualLog(e: React.FormEvent) {
    e.preventDefault();
    const vol = Number(manualVol);
    if (!vol || vol <= 0) return;
    await onLogManual(vol, manualNote);
    setManualNote('');
    onNotify(`Logged ${vol} mL`);
  }

  return (
    <div className="space-y-4 pb-28">
      <div className="pt-1">
        <h2 className="text-xl font-extrabold text-[#151B15]">Water Impact</h2>
      </div>

      {/* Semi-Circular Water Saved Gauge Card */}
      <div className="rounded-[26px] bg-white p-5 shadow-card">
        <div className="mb-1 flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#151B15]">Water Efficiency</h3>
          <span className="rounded-full bg-[#F4F8F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#38761D]">
            {totals.manual_ml_total <= 0
              ? 'No manual log'
              : `${Math.max(0, totals.manual_ml_total - totals.auto_ml_total).toFixed(0)} mL saved`}
          </span>
        </div>
        <WaterSavedGauge
          savedPct={waterSavedPct}
          autoMlTotal={totals.auto_ml_total}
          manualMlTotal={totals.manual_ml_total}
        />
      </div>

      {/* 3 Pill Tabs */}
      <div className="grid grid-cols-3 gap-2 rounded-2xl bg-white/80 p-1.5 shadow-sm">
        {(
          [
            { id: 'AUTO', label: 'Auto' },
            { id: 'MANUAL_APP', label: 'Manual' },
            { id: 'LOG', label: 'Log Pot' },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectTab(item.id)}
              className={`rounded-xl py-2 text-xs font-bold transition ${
                active ? 'bg-[#8CE652] text-[#151B15] shadow-pill' : 'text-[#6F7B6F]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Control Panel */}
      <div className="rounded-[26px] bg-white p-5 shadow-card">
        {tab === 'AUTO' && (
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#E1EBD9] text-[#38761D]">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#151B15]">Random Forest Active</h4>
              <p className="text-xs text-[#6F7B6F]">Local inference every {config.interval_s}s</p>
            </div>
          </div>
        )}

        {tab === 'MANUAL_APP' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-[#6F7B6F]">
                {(config.pump_ms / 1000).toFixed(1)}s (~
                {((config.pump_ms / 1000) * config.flow_ml_per_s).toFixed(0)} mL)
              </p>
              {!live.tank_ok && (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-[10px] font-bold text-red-700">
                  <ShieldAlert className="h-3 w-3" /> Tank Empty
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={busy || !live.tank_ok || live.pump_on}
              onClick={() => setConfirmOpen(true)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#151B15] py-3.5 text-sm font-bold text-white transition active:scale-[0.99] disabled:opacity-45"
            >
              <Droplet className="h-4 w-4 text-[#8CE652]" />
              {live.pump_on ? 'Watering...' : 'Water Now'}
            </button>
          </div>
        )}

        {tab === 'LOG' && (
          <form onSubmit={handleSubmitManualLog} className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <label className="col-span-1 flex flex-col gap-1 text-xs">
                <span className="font-medium text-[#6F7B6F]">mL</span>
                <input
                  type="number"
                  min={1}
                  max={2000}
                  required
                  value={manualVol}
                  onChange={(e) => setManualVol(e.target.value)}
                  className="rounded-xl border border-[#DCE5D8] bg-[#F7FAF5] px-3 py-2 font-bold outline-none focus:border-[#8CE652]"
                />
              </label>
              <label className="col-span-2 flex flex-col gap-1 text-xs">
                <span className="font-medium text-[#6F7B6F]">Note</span>
                <input
                  type="text"
                  placeholder="Morning 07:00"
                  value={manualNote}
                  onChange={(e) => setManualNote(e.target.value)}
                  className="rounded-xl border border-[#DCE5D8] bg-[#F7FAF5] px-3 py-2 font-medium outline-none focus:border-[#8CE652]"
                />
              </label>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#8CE652] py-3 text-sm font-bold text-[#151B15] shadow-pill transition active:scale-[0.99]"
            >
              <PlusCircle className="h-4 w-4" />
              Save Log
            </button>
          </form>
        )}
      </div>

      {/* Live Irrigation Flow Diagram */}
      <WaterFlowDiagram
        tankOk={live.tank_ok}
        pumpOn={live.pump_on}
        autoMlToday={totals.auto_ml_today}
        soilAuto={live.soil_auto ?? 0}
        soilManual={live.soil_manual ?? 0}
      />

      {/* Confirmation Dialog */}
      <AnimatePresence>
        {confirmOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="w-full max-w-[340px] rounded-[26px] bg-white p-6 shadow-xl"
            >
              <h3 className="text-base font-bold text-[#151B15]">Confirm Water Now?</h3>
              <p className="mt-1.5 text-xs text-[#6F7B6F]">
                Pump runs for <strong>{(config.pump_ms / 1000).toFixed(1)}s</strong>.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmOpen(false)}
                  className="rounded-xl bg-[#ECF2EA] py-2.5 text-xs font-bold text-[#151B15]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmWater}
                  className="rounded-xl bg-[#8CE652] py-2.5 text-xs font-bold text-[#151B15] shadow-pill"
                >
                  Start Pump
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
