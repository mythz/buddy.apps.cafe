import { motion } from 'framer-motion';
import { useGame } from '../../contexts/GameContext';
import { getTodayDateString } from '../../utils/helpers';

export function DailyBonusButton() {
  const { gameState, actions } = useGame();

  const today = getTodayDateString();
  const canClaim = gameState.dailyBonus.lastClaimDate !== today;
  const streak = gameState.dailyBonus.streak;

  const handleClaim = () => {
    if (canClaim) {
      actions.claimDailyBonus();
    }
  };

  return (
    <motion.button
      whileHover={canClaim ? { scale: 1.05 } : {}}
      whileTap={canClaim ? { scale: 0.95 } : {}}
      onClick={handleClaim}
      disabled={!canClaim}
      className={`relative px-6 py-3 rounded-lg font-bold text-white transition-all ${
        canClaim
          ? 'bg-gradient-to-r from-yellow-400 to-orange-500 hover:shadow-lg cursor-pointer'
          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
      }`}
    >
      {/* Streak Fire Effect */}
      {streak > 0 && (
        <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center">
          🔥 {streak}
        </div>
      )}

      <div className="flex items-center space-x-2">
        <span className="text-2xl">🎁</span>
        <div className="text-left">
          <div className="text-sm">Daily Bonus</div>
          {canClaim ? (
            <div className="text-xs opacity-90">Click to claim!</div>
          ) : (
            <div className="text-xs opacity-75">Come back tomorrow</div>
          )}
        </div>
      </div>
    </motion.button>
  );
}
