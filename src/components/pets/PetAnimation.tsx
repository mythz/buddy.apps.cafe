import { motion } from 'framer-motion';
import { PetType } from '../../types/pet.types';
import { PET_TYPES } from '../../data/pets.data';

interface PetAnimationProps {
  type: PetType;
  mood: 'happy' | 'neutral' | 'sad';
}

export function PetAnimation({ type, mood }: PetAnimationProps) {
  const animations = {
    happy: {
      scale: [1, 1.1, 1],
      rotate: [0, -5, 5, -5, 0],
      transition: { repeat: Infinity, duration: 2 },
    },
    neutral: {
      y: [0, -10, 0],
      transition: { repeat: Infinity, duration: 3 },
    },
    sad: {
      opacity: [1, 0.7, 1],
      transition: { repeat: Infinity, duration: 2 },
    },
  };

  return (
    <motion.div
      animate={animations[mood]}
      className="text-8xl"
    >
      {PET_TYPES[type].emoji}
    </motion.div>
  );
}
