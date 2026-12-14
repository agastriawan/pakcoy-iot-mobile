import { useState } from 'react';
import { motion } from 'framer-motion';
import type { HistoryEntry } from '../types/device';

interface SoilTrendChartProps {
  history: HistoryEntry[];
}

function buildSmoothPath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export function SoilTrendChart({ history }: SoilTrendChartProps) {
  const data = history.slice(-12);
  const [activeIdx, setActiveIdx] = useState<number>(Math.max(0, data.length - 1));

  if (data.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center text-xs text-[#6F7B6F]">
        No data yet
      </div>
    );
  }

  const width = 340;
  const height = 148;
  const padX = 14;
  const padTop = 34;
  const padBot = 24;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBot;

  const toXY = (val: number | null, idx: number) => {
    const clamped = Math.max(0, Math.min(100, val ?? 50));
    const x = padX + (data.length === 1 ? plotW / 2 : (idx / (data.length - 1)) * plotW);
    const y = padTop + ((100 - clamped) / 100) * plotH;
    return { x, y };
  };

  const autoPts = data.map((d, i) => toXY(d.soil_auto, i));
  const manualPts = data.map((d, i) => toXY(d.soil_manual, i));
  const autoPath = buildSmoothPath(autoPts);
  const manualPath = buildSmoothPath(manualPts);
  const areaPath = `${autoPath} L ${autoPts[autoPts.length - 1].x} ${padTop + plotH} L ${autoPts[0].x} ${padTop + plotH} Z`;

  const safeIdx = Math.min(activeIdx, data.length - 1);
  const activePoint = autoPts[safeIdx];
  const activeItem = data[safeIdx];
  const thresholdY = padTop + ((100 - 60) / 100) * plotH;

  const formatTime = (ts: number) =>
    new Date(ts * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const pillX = Math.min(width - 42, Math.max(42, activePoint.x));
  const pillY = Math.max(12, activePoint.y - 22);

  return (
    <div className="relative select-none">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
        <defs>
          <linearGradient id="soilAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8CE652" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#8CE652" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Subtle 60% FC Threshold Line (clean, no overlapping label) */}
        <line
          x1={padX}
          y1={thresholdY}
          x2={width - padX}
          y2={thresholdY}
          stroke="#DCE6D9"
          strokeDasharray="4 4"
          strokeWidth="1"
        />

        <motion.path
          d={areaPath}
          fill="url(#soilAreaGrad)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        />

        <path
          d={manualPath}
          fill="none"
          stroke="#A6BAA3"
          strokeWidth="1.6"
          strokeDasharray="4 4"
        />

        <motion.path
          d={autoPath}
          fill="none"
          stroke="#75D43C"
          strokeWidth="2.8"
          strokeLinecap="round"
          initial={{ opacity: 0.2 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />

        <line
          x1={activePoint.x}
          y1={activePoint.y}
          x2={activePoint.x}
          y2={padTop + plotH}
          stroke="#75D43C"
          strokeWidth="1.2"
          opacity="0.55"
        />

        {autoPts.map((pt, idx) => {
          const isActive = idx === safeIdx;
          return (
            <g key={idx} onClick={() => setActiveIdx(idx)} className="cursor-pointer">
              <circle cx={pt.x} cy={pt.y} r={14} fill="transparent" />
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isActive ? 5 : data[idx].pump_on ? 3.5 : 0}
                fill={isActive ? '#FFFFFF' : '#38BDF8'}
                stroke={isActive ? '#75D43C' : '#FFFFFF'}
                strokeWidth="2.2"
              />
            </g>
          );
        })}

        {/* Floating Tooltip Pill */}
        <g transform={`translate(${pillX}, ${pillY})`}>
          <rect x="-34" y="-11" width="68" height="21" rx="10.5" fill="#8CE652" />
          <text x="0" y="3" textAnchor="middle" className="fill-[#151B15] text-[10px] font-bold">
            {(activeItem.soil_auto ?? 0).toFixed(1)}%
          </text>
        </g>

        {[0, Math.floor((data.length - 1) / 2), data.length - 1].map((idx) => (
          <text
            key={idx}
            x={autoPts[idx].x}
            y={height - 4}
            textAnchor={idx === 0 ? 'start' : idx === data.length - 1 ? 'end' : 'middle'}
            className="fill-[#8B988B] text-[9.5px] font-medium"
          >
            {formatTime(data[idx].ts)}
          </text>
        ))}
      </svg>

      <div className="mt-2 flex items-center gap-4 text-[11px] text-[#6F7B6F]">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#75D43C]" /> Auto
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-3 border-t-2 border-dashed border-[#A6BAA3]" /> Manual
        </span>
        <span className="ml-auto text-[10px] text-[#8B988B]">Target 60–80%</span>
      </div>
    </div>
  );
}
