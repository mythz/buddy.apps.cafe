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
