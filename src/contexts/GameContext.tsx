import { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { GameState, Achievement } from '../types/game.types';
import { Pet, PetType, ShelterRarity } from '../types/pet.types';
import { useAutoSave } from '../hooks/useAutoSave';
import { GameStorage } from '../utils/storage';
import { FOOD_ITEMS } from '../data/food.data';
import { TOY_ITEMS } from '../data/toys.data';
import { SHELTERS } from '../data/shelters.data';
import { PET_TYPES } from '../data/pets.data';
import { ACHIEVEMENTS } from '../data/achievements.data';
import {
  calculatePPPReward,
  calculateHappinessDecay,
  calculateHungerIncrease,
  calculateCleanlinessDecay,
  calculateNextSlotCost
} from '../utils/calculations';
import { BASE_PPP_REWARDS, HAPPINESS_BOOSTS } from '../utils/constants';
import { generateId, clamp, getTodayDateString, getComboMultiplier, calculateIdleIncome } from '../utils/helpers';
import { calculateLevel, getLevelBonus } from '../utils/leveling';
import { updateAllAchievements, getNewlyUnlockedAchievements } from '../utils/achievements';
import { useNotification } from './NotificationContext';

interface GameContextType {
  gameState: GameState;
  dispatch: React.Dispatch<GameAction>;
  actions: {
    feedPet: (petId: string, foodId: string) => void;
    bathePet: (petId: string) => void;
    playWithPet: (petId: string, toyId?: string) => void;
    restPet: (petId: string) => void;
    buyPet: (petType: PetType, name: string) => void;
    buyShelter: (rarity: ShelterRarity) => void;
    buyFood: (foodId: string) => void;
    buyToy: (toyId: string) => void;
    buyPetSlot: () => void;
    updatePetStats: () => void;
    claimDailyBonus: () => void;
    calculateIdleRewards: () => void;
  };
}

type GameAction =
  | { type: 'LOAD_GAME'; payload: GameState }
  | { type: 'FEED_PET'; payload: { petId: string; foodId: string } }
  | { type: 'BATHE_PET'; payload: { petId: string } }
  | { type: 'PLAY_WITH_PET'; payload: { petId: string; toyId?: string } }
  | { type: 'REST_PET'; payload: { petId: string } }
  | { type: 'BUY_PET'; payload: { pet: Pet } }
  | { type: 'BUY_SHELTER'; payload: { rarity: ShelterRarity } }
  | { type: 'BUY_FOOD'; payload: { foodId: string } }
  | { type: 'BUY_TOY'; payload: { toyId: string } }
  | { type: 'BUY_PET_SLOT' }
  | { type: 'UPDATE_PET_STATS'; payload: { pets: Pet[] } }
  | { type: 'ADD_CURRENCY'; payload: { amount: number } }
  | { type: 'SPEND_CURRENCY'; payload: { amount: number } }
  | { type: 'CLAIM_DAILY_BONUS' }
  | { type: 'CLAIM_IDLE_INCOME'; payload: { amount: number } }
  | { type: 'UPDATE_COMBO'; payload: { increment: boolean } }
  | { type: 'UPDATE_ACHIEVEMENTS'; payload: { achievements: Achievement[] } };

const initialGameState: GameState = {
  currency: 0,
  pets: [],
  maxPetSlots: 2,
  ownedShelter: 'common',
  ownedFood: [FOOD_ITEMS[0]],
  ownedToys: [],
  statistics: {
    totalPPPEarned: 0,
    totalPetsOwned: 0,
    totalFeedings: 0,
    totalBaths: 0,
    totalPlaySessions: 0,
    gameStarted: Date.now(),
    hoursPlayed: 0,
  },
  settings: {
    notifications: true,
    autoSave: true,
    soundEffects: true,
    musicVolume: 0.5,
  },
  lastSaved: Date.now(),
  achievements: ACHIEVEMENTS,
  dailyBonus: {
    lastClaimDate: '',
    streak: 0,
    totalClaimed: 0,
  },
  lastActiveTime: Date.now(),
  comboStreak: 0,
  lastComboTime: Date.now(),
};

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'LOAD_GAME':
      return action.payload;

    case 'FEED_PET': {
      const { petId, foodId } = action.payload;
      const food = FOOD_ITEMS.find(f => f.id === foodId);
      const pet = state.pets.find(p => p.id === petId);

      if (!food || !pet) return state;

      const shelterMultiplier = SHELTERS.find(s => s.rarity === state.ownedShelter)?.multiplier || 1;
      const toyMultipliers = state.ownedToys.map(t => t.pppMultiplier);
      const levelBonus = getLevelBonus(pet.level);
      const comboMultiplier = getComboMultiplier(state.comboStreak + 1);

      const basePPP = calculatePPPReward(
        BASE_PPP_REWARDS.feed,
        shelterMultiplier,
        toyMultipliers,
        food.pppMultiplier
      );

      const pppReward = Math.floor(basePPP * levelBonus * comboMultiplier);
      const xpGain = 10;

      return {
        ...state,
        currency: state.currency + pppReward,
        comboStreak: state.comboStreak + 1,
        lastComboTime: Date.now(),
        pets: state.pets.map(p =>
          p.id === petId
            ? {
                ...p,
                hunger: Math.max(0, p.hunger - food.hungerReduction),
                happiness: Math.min(100, p.happiness + food.happinessBoost + HAPPINESS_BOOSTS.feed),
                lastFed: Date.now(),
                totalPPPEarned: p.totalPPPEarned + pppReward,
                experience: p.experience + xpGain,
                level: calculateLevel(p.experience + xpGain),
              }
            : p
        ),
        statistics: {
          ...state.statistics,
          totalFeedings: state.statistics.totalFeedings + 1,
          totalPPPEarned: state.statistics.totalPPPEarned + pppReward,
        },
      };
    }

    case 'BATHE_PET': {
      const { petId } = action.payload;
      const pet = state.pets.find(p => p.id === petId);

      if (!pet) return state;

      const shelterMultiplier = SHELTERS.find(s => s.rarity === state.ownedShelter)?.multiplier || 1;
      const toyMultipliers = state.ownedToys.map(t => t.pppMultiplier);
      const levelBonus = getLevelBonus(pet.level);
      const comboMultiplier = getComboMultiplier(state.comboStreak + 1);

      const basePPP = calculatePPPReward(BASE_PPP_REWARDS.bathe, shelterMultiplier, toyMultipliers);
      const pppReward = Math.floor(basePPP * levelBonus * comboMultiplier);
      const xpGain = 15;

      return {
        ...state,
        currency: state.currency + pppReward,
        comboStreak: state.comboStreak + 1,
        lastComboTime: Date.now(),
        pets: state.pets.map(p =>
          p.id === petId
            ? {
                ...p,
                cleanliness: 100,
                happiness: Math.min(100, p.happiness + HAPPINESS_BOOSTS.bathe),
                lastBathed: Date.now(),
                totalPPPEarned: p.totalPPPEarned + pppReward,
                experience: p.experience + xpGain,
                level: calculateLevel(p.experience + xpGain),
              }
            : p
        ),
        statistics: {
          ...state.statistics,
          totalBaths: state.statistics.totalBaths + 1,
          totalPPPEarned: state.statistics.totalPPPEarned + pppReward,
        },
      };
    }

    case 'PLAY_WITH_PET': {
      const { petId, toyId } = action.payload;
      const pet = state.pets.find(p => p.id === petId);
      const toy = toyId ? state.ownedToys.find(t => t.id === toyId) : null;

      if (!pet) return state;

      const shelterMultiplier = SHELTERS.find(s => s.rarity === state.ownedShelter)?.multiplier || 1;
      const toyMultipliers = state.ownedToys.map(t => t.pppMultiplier);
      const levelBonus = getLevelBonus(pet.level);
      const comboMultiplier = getComboMultiplier(state.comboStreak + 1);

      const basePPP = calculatePPPReward(BASE_PPP_REWARDS.play, shelterMultiplier, toyMultipliers);
      const pppReward = Math.floor(basePPP * levelBonus * comboMultiplier);

      const toyHappinessBoost = toy ? toy.happinessBoost : 0;
      const toyEnergyCost = toy ? toy.energyCost : 10;
      const xpGain = 20;

      return {
        ...state,
        currency: state.currency + pppReward,
        comboStreak: state.comboStreak + 1,
        lastComboTime: Date.now(),
        pets: state.pets.map(p =>
          p.id === petId
            ? {
                ...p,
                energy: Math.max(0, p.energy - toyEnergyCost),
                happiness: Math.min(100, p.happiness + HAPPINESS_BOOSTS.play + toyHappinessBoost),
                lastPlayed: Date.now(),
                totalPPPEarned: p.totalPPPEarned + pppReward,
                experience: p.experience + xpGain,
                level: calculateLevel(p.experience + xpGain),
              }
            : p
        ),
        statistics: {
          ...state.statistics,
          totalPlaySessions: state.statistics.totalPlaySessions + 1,
          totalPPPEarned: state.statistics.totalPPPEarned + pppReward,
        },
      };
    }

    case 'REST_PET': {
      const { petId } = action.payload;
      const pet = state.pets.find(p => p.id === petId);

      if (!pet) return state;

      const shelterMultiplier = SHELTERS.find(s => s.rarity === state.ownedShelter)?.multiplier || 1;
      const toyMultipliers = state.ownedToys.map(t => t.pppMultiplier);
      const levelBonus = getLevelBonus(pet.level);

      const basePPP = calculatePPPReward(BASE_PPP_REWARDS.rest, shelterMultiplier, toyMultipliers);
      const pppReward = Math.floor(basePPP * levelBonus);
      const xpGain = 5;

      return {
        ...state,
        currency: state.currency + pppReward,
        pets: state.pets.map(p =>
          p.id === petId
            ? {
                ...p,
                energy: Math.min(100, p.energy + 40),
                happiness: Math.min(100, p.happiness + HAPPINESS_BOOSTS.rest),
                totalPPPEarned: p.totalPPPEarned + pppReward,
                experience: p.experience + xpGain,
                level: calculateLevel(p.experience + xpGain),
              }
            : p
        ),
        statistics: {
          ...state.statistics,
          totalPPPEarned: state.statistics.totalPPPEarned + pppReward,
        },
      };
    }

    case 'BUY_PET': {
      const { pet } = action.payload;
      return {
        ...state,
        pets: [...state.pets, pet],
        statistics: {
          ...state.statistics,
          totalPetsOwned: state.statistics.totalPetsOwned + 1,
        },
      };
    }

    case 'BUY_SHELTER': {
      const shelter = SHELTERS.find(s => s.rarity === action.payload.rarity);
      if (!shelter || state.currency < shelter.cost) return state;

      return {
        ...state,
        currency: state.currency - shelter.cost,
        ownedShelter: shelter.rarity,
      };
    }

    case 'BUY_FOOD': {
      const food = FOOD_ITEMS.find(f => f.id === action.payload.foodId);
      if (!food || state.currency < food.cost) return state;

      if (state.ownedFood.find(f => f.id === food.id)) return state;

      return {
        ...state,
        currency: state.currency - food.cost,
        ownedFood: [...state.ownedFood, food],
      };
    }

    case 'BUY_TOY': {
      const toy = TOY_ITEMS.find(t => t.id === action.payload.toyId);
      if (!toy || state.currency < toy.cost) return state;

      if (state.ownedToys.find(t => t.id === toy.id)) return state;

      return {
        ...state,
        currency: state.currency - toy.cost,
        ownedToys: [...state.ownedToys, toy],
      };
    }

    case 'BUY_PET_SLOT': {
      const cost = calculateNextSlotCost(state.maxPetSlots);
      if (state.currency < cost) return state;

      return {
        ...state,
        currency: state.currency - cost,
        maxPetSlots: state.maxPetSlots + 1,
      };
    }

    case 'UPDATE_PET_STATS': {
      const now = Date.now();
      return {
        ...state,
        pets: state.pets.map(pet => ({
          ...pet,
          happiness: clamp(pet.happiness - calculateHappinessDecay(pet.lastPlayed, now), 0, 100),
          hunger: clamp(pet.hunger + calculateHungerIncrease(pet.lastFed, now), 0, 100),
          cleanliness: clamp(pet.cleanliness - calculateCleanlinessDecay(pet.lastBathed, now), 0, 100),
        })),
      };
    }

    case 'ADD_CURRENCY': {
      return {
        ...state,
        currency: state.currency + action.payload.amount,
        statistics: {
          ...state.statistics,
          totalPPPEarned: state.statistics.totalPPPEarned + action.payload.amount,
        },
      };
    }

    case 'SPEND_CURRENCY': {
      return {
        ...state,
        currency: Math.max(0, state.currency - action.payload.amount),
      };
    }

    case 'CLAIM_DAILY_BONUS': {
      const today = getTodayDateString();
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const yesterdayString = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

      const isConsecutive = state.dailyBonus.lastClaimDate === yesterdayString;
      const newStreak = isConsecutive ? state.dailyBonus.streak + 1 : 1;
      const bonus = 50 * newStreak; // Increasing bonus with streak

      return {
        ...state,
        currency: state.currency + bonus,
        dailyBonus: {
          lastClaimDate: today,
          streak: newStreak,
          totalClaimed: state.dailyBonus.totalClaimed + 1,
        },
        statistics: {
          ...state.statistics,
          totalPPPEarned: state.statistics.totalPPPEarned + bonus,
        },
      };
    }

    case 'CLAIM_IDLE_INCOME': {
      return {
        ...state,
        currency: state.currency + action.payload.amount,
        lastActiveTime: Date.now(),
        statistics: {
          ...state.statistics,
          totalPPPEarned: state.statistics.totalPPPEarned + action.payload.amount,
        },
      };
    }

    case 'UPDATE_COMBO': {
      const now = Date.now();
      const timeSinceLastCombo = now - state.lastComboTime;
      const comboTimeout = 60000; // 1 minute

      if (action.payload.increment) {
        return {
          ...state,
          comboStreak: state.comboStreak + 1,
          lastComboTime: now,
        };
      } else if (timeSinceLastCombo > comboTimeout) {
        return {
          ...state,
          comboStreak: 0,
        };
      }
      return state;
    }

    case 'UPDATE_ACHIEVEMENTS': {
      return {
        ...state,
        achievements: action.payload.achievements,
      };
    }

    default:
      return state;
  }
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within GameProvider');
  }
  return context;
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [gameState, dispatch] = useReducer(gameReducer, initialGameState);
  const { showNotification } = useNotification();
  useAutoSave(gameState);

  // Initialize game from storage
  useEffect(() => {
    const loadGame = async () => {
      const storage = new GameStorage();
      await storage.init();
      const savedState = await storage.loadGameState();

      if (savedState) {
        // Merge new achievements if they don't exist
        const mergedAchievements = ACHIEVEMENTS.map(newAch => {
          const existing = savedState.achievements?.find(a => a.id === newAch.id);
          return existing || newAch;
        });

        dispatch({
          type: 'LOAD_GAME',
          payload: {
            ...savedState,
            achievements: mergedAchievements,
            dailyBonus: savedState.dailyBonus || initialGameState.dailyBonus,
            lastActiveTime: savedState.lastActiveTime || Date.now(),
            comboStreak: savedState.comboStreak || 0,
            lastComboTime: savedState.lastComboTime || Date.now(),
          },
        });

        // Calculate idle income
        const shelterMultiplier = SHELTERS.find(s => s.rarity === savedState.ownedShelter)?.multiplier || 1;
        const idleIncome = calculateIdleIncome(
          savedState.lastActiveTime || Date.now(),
          Date.now(),
          shelterMultiplier
        );

        if (idleIncome > 0) {
          dispatch({ type: 'CLAIM_IDLE_INCOME', payload: { amount: idleIncome } });
          showNotification(`💰 Welcome back! You earned ${idleIncome} PPP while away!`, 'success', 5000);
        }
      }
    };

    loadGame();
  }, [showNotification]);

  // Update pet stats periodically
  useEffect(() => {
    const interval = setInterval(() => {
      dispatch({ type: 'UPDATE_PET_STATS', payload: { pets: gameState.pets } });
    }, 60000); // Every minute

    return () => clearInterval(interval);
  }, [gameState.pets]);

  // Update achievements periodically
  useEffect(() => {
    const interval = setInterval(() => {
      const oldAchievements = gameState.achievements;
      const newAchievements = updateAllAchievements(gameState);
      const unlocked = getNewlyUnlockedAchievements(oldAchievements, newAchievements);

      if (unlocked.length > 0) {
        dispatch({ type: 'UPDATE_ACHIEVEMENTS', payload: { achievements: newAchievements } });
        unlocked.forEach(ach => {
          showNotification(`🏆 Achievement Unlocked: ${ach.name}!`, 'success', 5000);
        });
      }
    }, 5000); // Check every 5 seconds

    return () => clearInterval(interval);
  }, [gameState, showNotification]);

  // Check combo timeout
  useEffect(() => {
    const interval = setInterval(() => {
      const timeSinceLastCombo = Date.now() - gameState.lastComboTime;
      if (timeSinceLastCombo > 60000 && gameState.comboStreak > 0) {
        dispatch({ type: 'UPDATE_COMBO', payload: { increment: false } });
      }
    }, 10000); // Check every 10 seconds

    return () => clearInterval(interval);
  }, [gameState.lastComboTime, gameState.comboStreak]);

  const actions = {
    feedPet: (petId: string, foodId: string) =>
      dispatch({ type: 'FEED_PET', payload: { petId, foodId } }),
    bathePet: (petId: string) =>
      dispatch({ type: 'BATHE_PET', payload: { petId } }),
    playWithPet: (petId: string, toyId?: string) =>
      dispatch({ type: 'PLAY_WITH_PET', payload: { petId, toyId } }),
    restPet: (petId: string) =>
      dispatch({ type: 'REST_PET', payload: { petId } }),
    buyPet: (petType: PetType, name: string) => {
      const petInfo = PET_TYPES[petType];
      const newPet: Pet = {
        id: generateId(),
        name,
        type: petType,
        happiness: 80,
        hunger: 30,
        cleanliness: 80,
        energy: 100,
        createdAt: Date.now(),
        lastFed: Date.now(),
        lastBathed: Date.now(),
        lastPlayed: Date.now(),
        totalPPPEarned: 0,
        level: 1,
        experience: 0,
      };

      if (gameState.currency >= petInfo.baseCost && gameState.pets.length < gameState.maxPetSlots) {
        dispatch({ type: 'SPEND_CURRENCY', payload: { amount: petInfo.baseCost } });
        dispatch({ type: 'BUY_PET', payload: { pet: newPet } });
      }
    },
    buyShelter: (rarity: ShelterRarity) =>
      dispatch({ type: 'BUY_SHELTER', payload: { rarity } }),
    buyFood: (foodId: string) =>
      dispatch({ type: 'BUY_FOOD', payload: { foodId } }),
    buyToy: (toyId: string) =>
      dispatch({ type: 'BUY_TOY', payload: { toyId } }),
    buyPetSlot: () =>
      dispatch({ type: 'BUY_PET_SLOT' }),
    updatePetStats: () =>
      dispatch({ type: 'UPDATE_PET_STATS', payload: { pets: gameState.pets } }),
    claimDailyBonus: () => {
      const today = getTodayDateString();
      if (gameState.dailyBonus.lastClaimDate !== today) {
        dispatch({ type: 'CLAIM_DAILY_BONUS' });
        const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const yesterdayString = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
        const isConsecutive = gameState.dailyBonus.lastClaimDate === yesterdayString;
        const newStreak = isConsecutive ? gameState.dailyBonus.streak + 1 : 1;
        const bonus = 50 * newStreak;
        showNotification(`🎁 Daily Bonus: ${bonus} PPP! Streak: ${newStreak} days!`, 'success', 5000);
      } else {
        showNotification(`⏰ Already claimed today! Come back tomorrow!`, 'info');
      }
    },
    calculateIdleRewards: () => {
      const shelterMultiplier = SHELTERS.find(s => s.rarity === gameState.ownedShelter)?.multiplier || 1;
      const idleIncome = calculateIdleIncome(gameState.lastActiveTime, Date.now(), shelterMultiplier);
      if (idleIncome > 0) {
        dispatch({ type: 'CLAIM_IDLE_INCOME', payload: { amount: idleIncome } });
      }
    },
  };

  return (
    <GameContext.Provider value={{ gameState, dispatch, actions }}>
      {children}
    </GameContext.Provider>
  );
}
