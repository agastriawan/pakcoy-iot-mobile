import { motion } from 'framer-motion';

interface SegmentedBarProps {
  valuePct: number;
  segments?: number;
}

export function SegmentedBar({ valuePct, segments = 10 }: SegmentedBarProps) {
  const clamped = Math.max(0, Math.min(100, valuePct));
  const filled = Math.round((clamped / 100) * segments);

  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: segments }, (_, i) => {
        const isFilled = i < filled;
        return (
          <motion.div
            key={i}
            initial={{ scaleY: 0.4, opacity: 0.4 }}
            animate={{ scaleY: 1, opacity: 1 }}
            transition={{ delay: i * 0.03, duration: 0.25 }}
            className={`h-7 flex-1 rounded-md transition-colors ${
              isFilled ? 'bg-[#8CE652]' : 'bg-[#E6ECE4]'
            }`}
          />
        );
      })}
    </div>
  );
}
