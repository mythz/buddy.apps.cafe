import { Pet, ShelterRarity } from './pet.types';
import { FoodItem, ToyItem } from './shop.types';

export interface GameState {
  currency: number; // Paw Pet Pounds
  pets: Pet[];
  maxPetSlots: number;
  ownedShelter: ShelterRarity;
  ownedFood: FoodItem[];
  ownedToys: ToyItem[];
  statistics: GameStatistics;
  settings: GameSettings;
  lastSaved: number;
  achievements: Achievement[];
  dailyBonus: DailyBonusState;
  lastActiveTime: number; // For idle income calculation
  comboStreak: number; // Consecutive actions for bonus
  lastComboTime: number; // Last time combo was active
}

export interface GameStatistics {
  totalPPPEarned: number;
  totalPetsOwned: number;
  totalFeedings: number;
  totalBaths: number;
  totalPlaySessions: number;
  gameStarted: number;
  hoursPlayed: number;
}

export interface GameSettings {
  notifications: boolean;
  autoSave: boolean;
  soundEffects: boolean;
  musicVolume: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: number;
  progress: number;
  maxProgress: number;
  category: 'pets' | 'currency' | 'actions' | 'special';
}

export interface DailyBonusState {
  lastClaimDate: string; // YYYY-MM-DD format
  streak: number;
  totalClaimed: number;
}
