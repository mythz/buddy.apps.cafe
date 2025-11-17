import { PetType, ShelterRarity } from './pet.types';

export interface ShelterItem {
  rarity: ShelterRarity;
  name: string;
  description: string;
  cost: number;
  multiplier: number; // 1x, 2x, 4x, 8x, 16x
  icon: string;
  unlockRequirement?: {
    totalPPP: number;
    petCount: number;
  };
}

export interface FoodItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  hungerReduction: number; // How much hunger it reduces
  happinessBoost: number;
  pppMultiplier: number; // Bonus multiplier when feeding
  rarity: 'basic' | 'premium' | 'gourmet';
  compatiblePets: PetType[];
}

export interface ToyItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  pppMultiplier: number; // Passive income multiplier
  happinessBoost: number;
  energyCost: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface PetSlotUpgrade {
  currentSlots: number;
  nextSlotCost: number;
  maxSlots: number;
}
