import { motion } from 'framer-motion';

interface ProgressBarProps {
  label: string;
  value: number;
  color?: string;
  icon?: string;
  max?: number;
}

export function ProgressBar({ label, value, color = 'text-blue-500', icon, max = 100 }: ProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  const bgColor = color.replace('text-', 'bg-');

  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span>
          {icon && <span className="mr-1">{icon}</span>}
          {label}
        </span>
        <span className={color}>{Math.round(value)}/{max}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5 }}
          className={`h-2 rounded-full ${bgColor}`}
        />
      </div>
    </div>
  );
}
