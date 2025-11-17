export const ACTION_COOLDOWNS = {
  feed: 2 * 60 * 60 * 1000, // 2 hours
  bathe: 4 * 60 * 60 * 1000, // 4 hours
  play: 1 * 60 * 60 * 1000, // 1 hour
  rest: 30 * 60 * 1000, // 30 minutes
};

export const BASE_PPP_REWARDS = {
  feed: 10,
  bathe: 15,
  play: 20,
  rest: 5,
};

export const HAPPINESS_BOOSTS = {
  feed: 10,
  bathe: 15,
  play: 25,
  rest: 5,
};

export const DB_NAME = 'PetCareGame';
export const DB_VERSION = 1;
export const STORE_NAME = 'gameState';
