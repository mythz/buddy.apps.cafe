import { ShelterItem } from '../types/shop.types';

export const SHELTERS: ShelterItem[] = [
  {
    rarity: 'common',
    name: 'Cardboard Box',
    description: 'A humble beginning for your pet',
    cost: 0,
    multiplier: 1,
    icon: '📦',
  },
  {
    rarity: 'rare',
    name: 'Cozy Pet House',
    description: 'A comfortable wooden shelter',
    cost: 500,
    multiplier: 2,
    icon: '🏠',
    unlockRequirement: { totalPPP: 200, petCount: 1 },
  },
  {
    rarity: 'epic',
    name: 'Luxury Pet Villa',
    description: 'Spacious and stylish accommodations',
    cost: 2000,
    multiplier: 4,
    icon: '🏡',
    unlockRequirement: { totalPPP: 1000, petCount: 2 },
  },
  {
    rarity: 'legendary',
    name: 'Pet Palace',
    description: 'Fit for royalty, maximum comfort',
    cost: 10000,
    multiplier: 8,
    icon: '🏰',
    unlockRequirement: { totalPPP: 5000, petCount: 3 },
  },
  {
    rarity: 'mythic',
    name: 'Celestial Pet Haven',
    description: 'A magical sanctuary beyond imagination',
    cost: 50000,
    multiplier: 16,
    icon: '✨',
    unlockRequirement: { totalPPP: 25000, petCount: 5 },
  },
];
