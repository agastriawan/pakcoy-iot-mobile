import { Droplets, Sprout } from 'lucide-react';
import { SegmentedBar } from '../components/SegmentedBar';
import { SoilTrendChart } from '../components/SoilTrendChart';
import type { DeviceSnapshot } from '../types/device';

interface HistoryScreenProps {
  snapshot: DeviceSnapshot;
}

export function HistoryScreen({ snapshot }: HistoryScreenProps) {
  const { live, history, manualLogs } = snapshot;
  const soilAuto = live.soil_auto ?? 0;

  const events = [
    ...history
      .filter((h) => h.pump_on)
      .map((h) => ({
        ts: h.ts,
        title: h.source === 'app' ? 'Manual App' : 'Auto RF',
        detail: `${h.volume_ml.toFixed(0)} mL`,
        kind: 'auto' as const,
      })),
    ...manualLogs.map((m) => ({
      ts: m.ts,
      title: 'Manual Pot',
      detail: `${m.volume_ml.toFixed(0)} mL · ${m.note}`,
      kind: 'manual' as const,
    })),
  ]
    .sort((a, b) => b.ts - a.ts)
    .slice(0, 6);

  return (
    <div className="space-y-4 pb-28">
      <div className="pt-1">
        <h2 className="text-xl font-extrabold text-[#151B15]">Moisture History</h2>
      </div>

      {/* Smooth Area Trend Chart Card */}
      <div className="rounded-[26px] bg-white p-5 shadow-card">
        <div className="mb-2 flex items-baseline justify-between">
          <p className="text-2xl font-extrabold text-[#151B15]">{soilAuto.toFixed(1)}% FC</p>
          <span className="rounded-full bg-[#F4F8F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#6F7B6F]">
            Today
          </span>
        </div>
        <SoilTrendChart history={history} />
      </div>

      {/* 10-Segment Capacity Bar Card */}
      <div className="rounded-[26px] bg-white p-5 shadow-card">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F8F2]">
              <Droplets className="h-4 w-4 text-[#38761D]" />
            </div>
            <p className="text-sm font-bold text-[#151B15]">Field Capacity</p>
          </div>
          <p className="text-lg font-extrabold text-[#151B15]">{soilAuto.toFixed(0)}%</p>
        </div>
        <SegmentedBar valuePct={soilAuto} />
      </div>

      {/* Watering Event List */}
      <div className="rounded-[26px] bg-white p-5 shadow-card">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-base font-bold text-[#151B15]">Watering Log</h3>
          <span className="text-xs font-semibold text-[#6F7B6F]">{events.length}</span>
        </div>

        {events.length === 0 ? (
          <p className="py-4 text-center text-xs text-[#6F7B6F]">No events yet</p>
        ) : (
          <div className="divide-y divide-[#EFF3EE]">
            {events.map((ev, idx) => (
              <div key={`${ev.ts}-${idx}`} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      ev.kind === 'auto'
                        ? 'bg-[#E1EBD9] text-[#38761D]'
                        : 'bg-[#EEF2F6] text-[#475569]'
                    }`}
                  >
                    <Sprout className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#151B15]">{ev.title}</p>
                    <p className="text-[11px] text-[#6F7B6F]">{ev.detail}</p>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-[#8B988B]">
                  {new Date(ev.ts * 1000).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
