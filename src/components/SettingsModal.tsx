import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import type { DeviceConfig } from '../types/device';

interface SettingsModalProps {
  open: boolean;
  config: DeviceConfig;
  onClose: () => void;
  onSave: (patch: Partial<DeviceConfig>) => Promise<void>;
}

export function SettingsModal({ open, config, onClose, onSave }: SettingsModalProps) {
  const [intervalS, setIntervalS] = useState(config.interval_s);
  const [pumpMs, setPumpMs] = useState(config.pump_ms);
  const [flowMl, setFlowMl] = useState(config.flow_ml_per_s);
  const [dryAdc, setDryAdc] = useState(config.soil_dry_adc);
  const [wetAdc, setWetAdc] = useState(config.soil_wet_adc);
  const [err, setErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setIntervalS(config.interval_s);
      setPumpMs(config.pump_ms);
      setFlowMl(config.flow_ml_per_s);
      setDryAdc(config.soil_dry_adc);
      setWetAdc(config.soil_wet_adc);
      setErr(null);
    }
  }, [open, config]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (dryAdc === wetAdc) {
      setErr('Dry ADC and Wet ADC cannot be equal.');
      return;
    }
    setErr(null);
    setSaving(true);
    try {
      await onSave({
        interval_s: Number(intervalS),
        pump_ms: Number(pumpMs),
        flow_ml_per_s: Number(flowMl),
        soil_dry_adc: Number(dryAdc),
        soil_wet_adc: Number(wetAdc),
      });
      onClose();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 p-3 backdrop-blur-xs sm:items-center"
        >
          <motion.form
            onSubmit={handleSubmit}
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            className="w-full max-w-[410px] rounded-[28px] bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#151B15]">Device Settings</h3>
                <p className="text-xs text-[#6F7B6F]">Synced to /devices/pakcoy01/config</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ECF2EA] text-[#151B15]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <label className="flex flex-col gap-1">
                <span className="font-medium text-[#6F7B6F]">Read Interval (s)</span>
                <input
                  type="number"
                  min={60}
                  max={3600}
                  value={intervalS}
                  onChange={(e) => setIntervalS(Number(e.target.value))}
                  className="rounded-xl border border-[#DCE5D8] bg-[#F7FAF5] px-3 py-2 font-semibold outline-none focus:border-[#8CE652]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-medium text-[#6F7B6F]">Pump Duration (ms)</span>
                <input
                  type="number"
                  min={500}
                  max={10000}
                  step={100}
                  value={pumpMs}
                  onChange={(e) => setPumpMs(Number(e.target.value))}
                  className="rounded-xl border border-[#DCE5D8] bg-[#F7FAF5] px-3 py-2 font-semibold outline-none focus:border-[#8CE652]"
                />
              </label>

              <label className="col-span-2 flex flex-col gap-1">
                <span className="font-medium text-[#6F7B6F]">Pump Flow Rate (mL / sec)</span>
                <input
                  type="number"
                  min={0.1}
                  max={200}
                  step={0.1}
                  value={flowMl}
                  onChange={(e) => setFlowMl(Number(e.target.value))}
                  className="rounded-xl border border-[#DCE5D8] bg-[#F7FAF5] px-3 py-2 font-semibold outline-none focus:border-[#8CE652]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-medium text-[#6F7B6F]">Soil Dry ADC (0%)</span>
                <input
                  type="number"
                  min={0}
                  max={4095}
                  value={dryAdc}
                  onChange={(e) => setDryAdc(Number(e.target.value))}
                  className="rounded-xl border border-[#DCE5D8] bg-[#F7FAF5] px-3 py-2 font-semibold outline-none focus:border-[#8CE652]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-medium text-[#6F7B6F]">Soil Wet ADC (100%)</span>
                <input
                  type="number"
                  min={0}
                  max={4095}
                  value={wetAdc}
                  onChange={(e) => setWetAdc(Number(e.target.value))}
                  className="rounded-xl border border-[#DCE5D8] bg-[#F7FAF5] px-3 py-2 font-semibold outline-none focus:border-[#8CE652]"
                />
              </label>
            </div>

            {err && <p className="mt-3 text-xs font-medium text-red-600">{err}</p>}

            <button
              type="submit"
              disabled={saving}
              className="mt-5 w-full rounded-2xl bg-[#8CE652] py-3 text-sm font-bold text-[#151B15] shadow-pill transition active:scale-[0.99] disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Configuration'}
            </button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
