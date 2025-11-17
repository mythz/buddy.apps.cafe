import { PetType, PetTypeInfo } from '../types/pet.types';

export const PET_TYPES: Record<PetType, PetTypeInfo> = {
  dog: {
    name: 'Dog',
    emoji: '🐕',
    description: 'Loyal and energetic companion',
    baseCost: 0, // First pet is free
    traits: ['playful', 'loyal', 'energetic'],
    favoriteActivities: ['play', 'feed'],
  },
  cat: {
    name: 'Cat',
    emoji: '🐈',
    description: 'Independent and graceful friend',
    baseCost: 300,
    traits: ['independent', 'clean', 'curious'],
    favoriteActivities: ['bathe', 'rest'],
  },
  rabbit: {
    name: 'Rabbit',
    emoji: '🐇',
    description: 'Gentle and timid hopper',
    baseCost: 500,
    traits: ['gentle', 'timid', 'quick'],
    favoriteActivities: ['feed', 'play'],
  },
  fish: {
    name: 'Fish',
    emoji: '🐠',
    description: 'Peaceful aquatic beauty',
    baseCost: 800,
    traits: ['peaceful', 'silent', 'colorful'],
    favoriteActivities: ['feed', 'bathe'], // Cleaning tank
  },
  snake: {
    name: 'Snake',
    emoji: '🐍',
    description: 'Exotic and mysterious pet',
    baseCost: 1200,
    traits: ['exotic', 'calm', 'mysterious'],
    favoriteActivities: ['rest', 'feed'],
  },
};
