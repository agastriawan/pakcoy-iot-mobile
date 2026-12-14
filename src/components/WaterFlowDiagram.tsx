import { motion } from 'framer-motion';
import { Cpu, Droplets, Sprout } from 'lucide-react';

interface WaterFlowDiagramProps {
  tankOk: boolean;
  pumpOn: boolean;
  autoMlToday: number;
  soilAuto: number;
  soilManual: number;
}

export function WaterFlowDiagram({
  tankOk,
  pumpOn,
  autoMlToday,
  soilAuto,
  soilManual,
}: WaterFlowDiagramProps) {
  return (
    <div className="relative rounded-[22px] bg-[#F6FAF4] p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-[#6F7B6F]">Live Irrigation Flow</p>
          <p className="text-lg font-bold text-[#151B15]">{autoMlToday.toFixed(0)} mL today</p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
            pumpOn ? 'bg-[#4CC9F0]/20 text-[#0E7490]' : 'bg-[#E1EBD9] text-[#38761D]'
          }`}
        >
          {pumpOn ? 'Flow Active' : 'Standby'}
        </span>
      </div>

      {/* Animated SVG Curves connecting nodes */}
      <div className="relative flex items-center justify-between gap-2 py-2">
        <svg viewBox="0 0 280 70" className="pointer-events-none absolute inset-0 h-full w-full">
          <path
            d="M 45 35 C 95 10, 115 10, 140 35 C 165 60, 185 60, 235 35"
            fill="none"
            stroke="#D6E5D0"
            strokeWidth="2.5"
          />
          {pumpOn && (
            <motion.circle
              r="4"
              cx={45}
              cy={35}
              fill="#4CC9F0"
              initial={{ cx: 45, cy: 35 }}
              animate={{ cx: [45, 140, 235], cy: [35, 16, 35] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
            />
          )}
        </svg>

        {/* Node 1: Water Tank */}
        <div className="z-10 flex w-[84px] flex-col items-center rounded-2xl bg-white p-2.5 shadow-sm">
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-full ${
              tankOk ? 'bg-[#E1EBD9] text-[#38761D]' : 'bg-red-100 text-red-600'
            }`}
          >
            <Droplets className="h-4 w-4" />
          </div>
          <span className="mt-1.5 text-[10px] font-medium text-[#6F7B6F]">Tank</span>
          <span className="text-[11px] font-bold text-[#151B15]">
            {tankOk ? 'Ready' : 'Empty'}
          </span>
        </div>

        {/* Node 2: ESP32 + RF */}
        <div className="z-10 flex w-[88px] flex-col items-center rounded-2xl border border-[#8CE652]/60 bg-white p-2.5 shadow-sm">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#8CE652]/25 text-[#38761D]">
            <Cpu className="h-4 w-4" />
          </div>
          <span className="mt-1.5 text-[10px] font-medium text-[#6F7B6F]">RF + Pump</span>
          <span className="text-[11px] font-bold text-[#151B15]">
            {pumpOn ? 'ON' : 'Idle'}
          </span>
        </div>

        {/* Node 3: Auto vs Manual Pot */}
        <div className="z-10 flex w-[88px] flex-col items-center rounded-2xl bg-white p-2.5 shadow-sm">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E1EBD9] text-[#38761D]">
            <Sprout className="h-4 w-4" />
          </div>
          <span className="mt-1.5 text-[10px] font-medium text-[#6F7B6F]">Auto / Man</span>
          <span className="text-[11px] font-bold text-[#151B15]">
            {soilAuto.toFixed(0)}% / {soilManual.toFixed(0)}%
          </span>
        </div>
      </div>
    </div>
  );
}
