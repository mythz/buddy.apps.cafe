import { Modal } from './Modal';
import { Badge } from './Badge';
import { Achievement } from '../../types/game.types';
import { motion } from 'framer-motion';

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  achievements: Achievement[];
}

export function AchievementsModal({ isOpen, onClose, achievements }: AchievementsModalProps) {
  const unlocked = achievements.filter(a => a.unlockedAt);
  const locked = achievements.filter(a => !a.unlockedAt);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'pets': return 'bg-blue-100 text-blue-800';
      case 'currency': return 'bg-yellow-100 text-yellow-800';
      case 'actions': return 'bg-green-100 text-green-800';
      case 'special': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="🏆 Achievements" size="large">
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold">
            Progress: {unlocked.length} / {achievements.length}
          </h3>
          <div className="text-sm text-gray-600">
            {Math.round((unlocked.length / achievements.length) * 100)}% Complete
          </div>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full transition-all duration-500"
            style={{ width: `${(unlocked.length / achievements.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Unlocked Achievements */}
      {unlocked.length > 0 && (
        <div className="mb-8">
          <h4 className="text-md font-bold mb-3 text-green-600">✓ Unlocked</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {unlocked.map(achievement => (
              <AchievementCard key={achievement.id} achievement={achievement} unlocked={true} categoryColor={getCategoryColor(achievement.category)} />
            ))}
          </div>
        </div>
      )}

      {/* Locked Achievements */}
      {locked.length > 0 && (
        <div>
          <h4 className="text-md font-bold mb-3 text-gray-600">🔒 Locked</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {locked.map(achievement => (
              <AchievementCard key={achievement.id} achievement={achievement} unlocked={false} categoryColor={getCategoryColor(achievement.category)} />
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
}

interface AchievementCardProps {
  achievement: Achievement;
  unlocked: boolean;
  categoryColor: string;
}

function AchievementCard({ achievement, unlocked, categoryColor }: AchievementCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`border-2 rounded-lg p-4 ${
        unlocked ? 'border-green-300 bg-green-50' : 'border-gray-200 bg-gray-50 opacity-75'
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <div className={`text-4xl ${unlocked ? '' : 'grayscale opacity-50'}`}>
          {achievement.icon}
        </div>
        <Badge variant="default" size="sm" className={categoryColor}>
          {achievement.category}
        </Badge>
      </div>

      <h5 className="font-bold text-lg mb-1">{achievement.name}</h5>
      <p className="text-sm text-gray-600 mb-3">{achievement.description}</p>

      {/* Progress Bar */}
      <div className="mb-2">
        <div className="flex justify-between text-xs text-gray-600 mb-1">
          <span>Progress</span>
          <span>{achievement.progress} / {achievement.maxProgress}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all ${
              unlocked ? 'bg-green-500' : 'bg-blue-500'
            }`}
            style={{ width: `${Math.min(100, (achievement.progress / achievement.maxProgress) * 100)}%` }}
          />
        </div>
      </div>

      {unlocked && achievement.unlockedAt && (
        <div className="text-xs text-gray-500 mt-2">
          Unlocked: {new Date(achievement.unlockedAt).toLocaleDateString()}
        </div>
      )}
    </motion.div>
  );
}
