import { motion, AnimatePresence } from 'framer-motion';
import { getComboMultiplier } from '../../utils/helpers';

interface ComboIndicatorProps {
  comboStreak: number;
}

export function ComboIndicator({ comboStreak }: ComboIndicatorProps) {
  if (comboStreak === 0) return null;

  const multiplier = getComboMultiplier(comboStreak);
  const isHighCombo = comboStreak >= 5;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        exit={{ scale: 0, rotate: 180 }}
        className={`fixed top-24 right-4 z-40 ${
          isHighCombo ? 'animate-pulse' : ''
        }`}
      >
        <div className={`px-6 py-3 rounded-full shadow-xl font-bold text-white ${
          isHighCombo
            ? 'bg-gradient-to-r from-orange-500 to-red-500'
            : 'bg-gradient-to-r from-purple-500 to-pink-500'
        }`}>
          <div className="flex items-center space-x-2">
            <span className="text-2xl">⚡</span>
            <div>
              <div className="text-xs opacity-90">COMBO</div>
              <div className="text-lg leading-none">
                {comboStreak}x ({multiplier}x PPP)
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
