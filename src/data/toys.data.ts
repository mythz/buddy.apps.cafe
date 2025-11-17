import { ToyItem } from '../types/shop.types';

export const TOY_ITEMS: ToyItem[] = [
  {
    id: 'rubber-ball',
    name: 'Rubber Ball',
    description: 'Classic bouncing toy',
    cost: 200,
    pppMultiplier: 1.1,
    happinessBoost: 10,
    energyCost: 15,
    rarity: 'common',
  },
  {
    id: 'squeaky-toy',
    name: 'Squeaky Toy',
    description: 'Makes fun noises',
    cost: 400,
    pppMultiplier: 1.2,
    happinessBoost: 15,
    energyCost: 20,
    rarity: 'rare',
  },
  {
    id: 'interactive-puzzle',
    name: 'Interactive Puzzle',
    description: 'Keeps pets mentally stimulated',
    cost: 1000,
    pppMultiplier: 1.5,
    happinessBoost: 25,
    energyCost: 25,
    rarity: 'epic',
  },
  {
    id: 'magic-feather',
    name: 'Enchanted Feather Wand',
    description: 'Mesmerizes pets with magic',
    cost: 5000,
    pppMultiplier: 2,
    happinessBoost: 40,
    energyCost: 30,
    rarity: 'legendary',
  },
];
