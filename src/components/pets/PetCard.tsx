import { motion } from 'framer-motion';
import { Pet } from '../../types/pet.types';
import { PET_TYPES } from '../../data/pets.data';
import { ProgressBar } from '../ui/ProgressBar';

interface PetCardProps {
  pet: Pet;
  onSelect: (petId: string) => void;
  isSelected?: boolean;
}

export function PetCard({ pet, onSelect, isSelected = false }: PetCardProps) {
  const petInfo = PET_TYPES[pet.type];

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
      <div className="text-6xl text-center mb-4">{petInfo.emoji}</div>

      <h3 className="text-xl font-bold text-center mb-2">{pet.name}</h3>
      <p className="text-sm text-gray-500 text-center mb-4">{petInfo.name}</p>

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

      <div className="mt-4 text-center text-sm text-gray-600">
        PPP Earned: <span className="font-bold">{pet.totalPPPEarned}</span>
      </div>
    </motion.div>
  );
}
