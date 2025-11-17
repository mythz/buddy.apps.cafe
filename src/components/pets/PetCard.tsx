import { motion } from 'framer-motion';
import { Pet } from '../../types/pet.types';
import { PET_TYPES } from '../../data/pets.data';
import { ProgressBar } from '../ui/ProgressBar';
import { Badge } from '../ui/Badge';
import { getXPProgress } from '../../utils/leveling';
import { formatPetAge } from '../../utils/helpers';

interface PetCardProps {
  pet: Pet;
  onSelect: (petId: string) => void;
  isSelected?: boolean;
}

export function PetCard({ pet, onSelect, isSelected = false }: PetCardProps) {
  const petInfo = PET_TYPES[pet.type];
  const xpProgress = getXPProgress(pet.experience, pet.level);

  const getHappinessColor = (happiness: number) => {
    if (happiness >= 80) return 'text-green-500';
    if (happiness >= 50) return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => onSelect(pet.id)}
      className={`bg-white rounded-lg shadow-lg p-6 cursor-pointer transition-all ${
        isSelected ? 'ring-4 ring-purple-500' : ''
      }`}
    >
      <div className="flex justify-between items-start mb-4">
        <Badge variant="info" size="sm">
          Level {pet.level}
        </Badge>
        <div className="text-6xl">{petInfo.emoji}</div>
        <div className="text-xs text-gray-500 text-right">
          {formatPetAge(pet.createdAt)}
        </div>
      </div>

      <h3 className="text-xl font-bold text-center mb-1">{pet.name}</h3>
      <p className="text-sm text-gray-500 text-center mb-3">{petInfo.name}</p>

      {/* XP Bar */}
      <div className="mb-3">
        <ProgressBar
          label="XP"
          value={xpProgress.current}
          max={xpProgress.needed}
          color="text-yellow-500"
          icon="⭐"
        />
      </div>

      <div className="space-y-2">
        <ProgressBar
          label="Happiness"
          value={pet.happiness}
          color={getHappinessColor(pet.happiness)}
          icon="😊"
        />
        <ProgressBar
          label="Hunger"
          value={100 - pet.hunger}
          color="text-orange-500"
          icon="🍖"
        />
        <ProgressBar
          label="Cleanliness"
          value={pet.cleanliness}
          color="text-blue-500"
          icon="🛁"
        />
        <ProgressBar
          label="Energy"
          value={pet.energy}
          color="text-purple-500"
          icon="⚡"
        />
      </div>

      <div className="mt-4 pt-3 border-t border-gray-200">
        <div className="flex justify-between text-xs text-gray-600">
          <span>PPP Earned:</span>
          <span className="font-bold text-purple-600">{pet.totalPPPEarned}</span>
        </div>
      </div>
    </motion.div>
  );
}
