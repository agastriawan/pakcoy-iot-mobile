import { motion } from 'framer-motion';

interface WaterSavedGaugeProps {
  savedPct: number;
  autoMlTotal: number;
  manualMlTotal: number;
}

export function WaterSavedGauge({ savedPct, autoMlTotal, manualMlTotal }: WaterSavedGaugeProps) {
  const radius = 84;
  const stroke = 14;
  const circumference = Math.PI * radius; // semi-circle
  const clamped = Math.max(0, Math.min(100, savedPct));
  const dashOffset = circumference - (clamped / 100) * circumference;

  const totalCombined = Math.max(1, autoMlTotal + manualMlTotal);
  const autoShare = Math.round((autoMlTotal / totalCombined) * 100);
  const manualShare = 100 - autoShare;

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-[126px] w-[210px]">
        <svg viewBox="0 0 210 120" className="h-full w-full overflow-visible">
          {/* Background Semi-Circle */}
          <path
            d={`M ${105 - radius} 105 A ${radius} ${radius} 0 0 1 ${105 + radius} 105`}
            fill="none"
            stroke="#E5EBE3"
            strokeWidth={stroke}
            strokeLinecap="round"
          />
          {/* Animated Lime Progress Arc */}
          <motion.path
            d={`M ${105 - radius} 105 A ${radius} ${radius} 0 0 1 ${105 + radius} 105`}
            fill="none"
            stroke="#8CE652"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
        </svg>

        <div className="absolute inset-x-0 bottom-2 flex flex-col items-center">
          <span className="text-[11px] font-medium text-[#6F7B6F]">Water Saved</span>
          <motion.span
            key={clamped}
            initial={{ scale: 0.9, opacity: 0.6 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-3xl font-extrabold tracking-tight text-[#151B15]"
          >
            {clamped}%
          </motion.span>
        </div>
      </div>

      <div className="mt-3 flex w-full items-center justify-between border-t border-[#EDF2EB] pt-3 text-xs">
        <div>
          <span className="text-[#6F7B6F]">Auto Pot </span>
          <span className="font-bold text-[#151B15]">
            {autoMlTotal.toFixed(0)} mL ({autoShare}%)
          </span>
        </div>
        <div>
          <span className="text-[#6F7B6F]">Manual Pot </span>
          <span className="font-bold text-[#151B15]">
            {manualMlTotal.toFixed(0)} mL ({manualShare}%)
          </span>
        </div>
      </div>
    </div>
  );
}
