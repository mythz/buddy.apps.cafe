export type PetType = 'dog' | 'cat' | 'rabbit' | 'fish' | 'snake';

export type ShelterRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';

export interface Pet {
  id: string;
  name: string;
  type: PetType;
  happiness: number; // 0-100
  hunger: number; // 0-100 (100 = very hungry)
  cleanliness: number; // 0-100
  energy: number; // 0-100
  createdAt: number;
  lastFed: number;
  lastBathed: number;
  lastPlayed: number;
  totalPPPEarned: number;
  level: number; // Pet level (starts at 1)
  experience: number; // XP towards next level
}

export interface PetStats {
  happiness: number;
  hunger: number;
  cleanliness: number;
  energy: number;
}

export interface PetAction {
  type: 'feed' | 'bathe' | 'play' | 'rest';
  cooldown: number; // milliseconds
  happinessBoost: number;
  pppReward: number;
}

export interface PetTypeInfo {
  name: string;
  emoji: string;
  description: string;
  baseCost: number;
  traits: string[];
  favoriteActivities: string[];
}
