# Virtual Pet Care Game - Complete Implementation Plan

## 1. Project Overview

### 1.1 Game Concept
A browser-based virtual pet care simulation where players nurture pets (dog, cat, rabbit, fish, snake) by feeding, bathing, sheltering, and playing with them. Actions generate "Paw Pet Pounds" (PPP) currency used to unlock upgrades, new pets, and progression systems.

### 1.2 Technical Stack
- **Framework**: React 19+ with TypeScript
- **Build Tool**: Vite
- **State Management**: React Context API + useReducer
- **Storage**: IndexedDB (primary) + localStorage (backup/settings)
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React

### 1.3 Deployment Constraints
- Static file hosting only (no backend)
- All game state persisted in browser storage
- Fully client-side rendering

---

## 2. Project Structure

```
src/
├── components/
│   ├── pets/
│   │   ├── PetCard.tsx
│   │   ├── PetList.tsx
│   │   ├── PetDetails.tsx
│   │   ├── PetActions.tsx
│   │   └── PetAnimation.tsx
│   ├── shop/
│   │   ├── ShopModal.tsx
│   │   ├── ShelterShop.tsx
│   │   ├── FoodShop.tsx
│   │   ├── ToyShop.tsx
│   │   └── PetShop.tsx
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Modal.tsx
│   │   ├── ProgressBar.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   └── Tooltip.tsx
│   └── layout/
│       ├── Header.tsx
│       ├── Footer.tsx
│       └── GameLayout.tsx
├── contexts/
│   ├── GameContext.tsx
│   └── NotificationContext.tsx
├── hooks/
│   ├── useGameState.ts
│   ├── useIndexedDB.ts
│   ├── usePetActions.ts
│   └── useAutoSave.ts
├── types/
│   ├── pet.types.ts
│   ├── game.types.ts
│   ├── shop.types.ts
│   └── storage.types.ts
├── utils/
│   ├── storage.ts
│   ├── calculations.ts
│   ├── constants.ts
│   └── helpers.ts
├── data/
│   ├── pets.data.ts
│   ├── shelters.data.ts
│   ├── food.data.ts
│   └── toys.data.ts
├── App.tsx
└── main.tsx
```

---

## 3. Data Models & TypeScript Types

### 3.1 Core Types (`types/pet.types.ts`)

```typescript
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
```

### 3.2 Game State Types (`types/game.types.ts`)

```typescript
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
```

### 3.3 Shop Types (`types/shop.types.ts`)

```typescript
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
```

---

## 4. Game Mechanics & Calculations

### 4.1 Core Game Loop (`utils/calculations.ts`)

```typescript
// Base PPP calculation
export function calculatePPPReward(
  baseReward: number,
  shelterMultiplier: number,
  toyMultipliers: number[],
  foodMultiplier: number = 1
): number {
  const toyBonus = toyMultipliers.reduce((acc, mult) => acc * mult, 1);
  return Math.floor(baseReward * shelterMultiplier * toyBonus * foodMultiplier);
}

// Happiness decay over time
export function calculateHappinessDecay(
  lastInteraction: number,
  currentTime: number
): number {
  const hoursPassed = (currentTime - lastInteraction) / (1000 * 60 * 60);
  return Math.min(hoursPassed * 2, 50); // Max 50 happiness loss
}

// Hunger increase over time
export function calculateHungerIncrease(
  lastFed: number,
  currentTime: number
): number {
  const hoursPassed = (currentTime - lastFed) / (1000 * 60 * 60);
  return Math.min(hoursPassed * 5, 100); // Increases faster than happiness decays
}

// Cleanliness decay
export function calculateCleanlinessDecay(
  lastBathed: number,
  currentTime: number
): number {
  const hoursPassed = (currentTime - lastBathed) / (1000 * 60 * 60);
  return Math.min(hoursPassed * 3, 80);
}

// Pet slot cost scaling
export function calculateNextSlotCost(currentSlots: number): number {
  return Math.floor(1000 * Math.pow(1.5, currentSlots - 2));
}
```

### 4.2 Action Cooldowns & Rewards

```typescript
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
```

---

## 5. Static Game Data

### 5.1 Shelter Data (`data/shelters.data.ts`)

```typescript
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
```

### 5.2 Pet Data (`data/pets.data.ts`)

```typescript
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
```

### 5.3 Food Items (`data/food.data.ts`)

```typescript
export const FOOD_ITEMS: FoodItem[] = [
  {
    id: 'basic-kibble',
    name: 'Basic Kibble',
    description: 'Standard pet food',
    cost: 0, // Free starter food
    hungerReduction: 30,
    happinessBoost: 5,
    pppMultiplier: 1,
    rarity: 'basic',
    compatiblePets: ['dog', 'cat'],
  },
  {
    id: 'premium-feast',
    name: 'Premium Feast',
    description: 'Delicious gourmet meal',
    cost: 100,
    hungerReduction: 50,
    happinessBoost: 15,
    pppMultiplier: 1.5,
    rarity: 'premium',
    compatiblePets: ['dog', 'cat', 'rabbit'],
  },
  {
    id: 'veggie-delight',
    name: 'Veggie Delight',
    description: 'Fresh vegetables and greens',
    cost: 80,
    hungerReduction: 40,
    happinessBoost: 10,
    pppMultiplier: 1.25,
    rarity: 'premium',
    compatiblePets: ['rabbit'],
  },
  {
    id: 'fish-flakes',
    name: 'Premium Fish Flakes',
    description: 'Nutritious aquatic food',
    cost: 60,
    hungerReduction: 35,
    happinessBoost: 8,
    pppMultiplier: 1.2,
    rarity: 'basic',
    compatiblePets: ['fish'],
  },
  {
    id: 'frozen-mice',
    name: 'Frozen Mice',
    description: 'Natural snake diet',
    cost: 120,
    hungerReduction: 60,
    happinessBoost: 12,
    pppMultiplier: 1.3,
    rarity: 'premium',
    compatiblePets: ['snake'],
  },
  {
    id: 'luxury-buffet',
    name: 'Luxury Buffet',
    description: 'The finest pet cuisine',
    cost: 500,
    hungerReduction: 80,
    happinessBoost: 30,
    pppMultiplier: 2,
    rarity: 'gourmet',
    compatiblePets: ['dog', 'cat', 'rabbit', 'fish', 'snake'],
  },
];
```

### 5.4 Toy Items (`data/toys.data.ts`)

```typescript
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
```

---

## 6. Storage System

### 6.1 IndexedDB Setup (`utils/storage.ts`)

```typescript
const DB_NAME = 'PetCareGame';
const DB_VERSION = 1;
const STORE_NAME = 'gameState';

export class GameStorage {
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
    });
  }

  async saveGameState(state: GameState): Promise<void> {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(state, 'currentGame');

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async loadGameState(): Promise<GameState | null> {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get('currentGame');

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async clearGameState(): Promise<void> {
    if (!this.db) await this.init();
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.clear();

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
}

// localStorage backup for critical data
export const localStorageBackup = {
  save: (key: string, data: any) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.error('localStorage save failed:', e);
    }
  },
  load: (key: string) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (e) {
      console.error('localStorage load failed:', e);
      return null;
    }
  },
};
```

### 6.2 Auto-Save Hook (`hooks/useAutoSave.ts`)

```typescript
export function useAutoSave(gameState: GameState, interval: number = 30000) {
  const storage = useRef(new GameStorage());

  useEffect(() => {
    storage.current.init();
  }, []);

  useEffect(() => {
    const saveInterval = setInterval(async () => {
      await storage.current.saveGameState(gameState);
      localStorageBackup.save('gameState_backup', gameState);
    }, interval);

    return () => clearInterval(saveInterval);
  }, [gameState, interval]);

  const manualSave = async () => {
    await storage.current.saveGameState(gameState);
  };

  return { manualSave };
}
```

---

## 7. State Management

### 7.1 Game Context (`contexts/GameContext.tsx`)

```typescript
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
  | { type: 'SPEND_CURRENCY'; payload: { amount: number } };

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'FEED_PET': {
      const { petId, foodId } = action.payload;
      const food = FOOD_ITEMS.find(f => f.id === foodId);
      const pet = state.pets.find(p => p.id === petId);
      
      if (!food || !pet) return state;

      const shelterMultiplier = SHELTERS.find(s => s.rarity === state.ownedShelter)?.multiplier || 1;
      const toyMultipliers = state.ownedToys.map(t => t.pppMultiplier);
      
      const pppReward = calculatePPPReward(
        BASE_PPP_REWARDS.feed,
        shelterMultiplier,
        toyMultipliers,
        food.pppMultiplier
      );

      return {
        ...state,
        currency: state.currency + pppReward,
        pets: state.pets.map(p => 
          p.id === petId 
            ? {
                ...p,
                hunger: Math.max(0, p.hunger - food.hungerReduction),
                happiness: Math.min(100, p.happiness + food.happinessBoost),
                lastFed: Date.now(),
                totalPPPEarned: p.totalPPPEarned + pppReward,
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

    case 'BUY_SHELTER': {
      const shelter = SHELTERS.find(s => s.rarity === action.payload.rarity);
      if (!shelter || state.currency < shelter.cost) return state;

      return {
        ...state,
        currency: state.currency - shelter.cost,
        ownedShelter: shelter.rarity,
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

    // ... other action handlers
    
    default:
      return state;
  }
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [gameState, dispatch] = useReducer(gameReducer, initialGameState);
  const { manualSave } = useAutoSave(gameState);

  // Initialize game from storage
  useEffect(() => {
    const loadGame = async () => {
      const storage = new GameStorage();
      await storage.init();
      const savedState = await storage.loadGameState();
      
      if (savedState) {
        dispatch({ type: 'LOAD_GAME', payload: savedState });
      }
    };
    
    loadGame();
  }, []);

  // Update pet stats periodically
  useEffect(() => {
    const interval = setInterval(() => {
      dispatch({ type: 'UPDATE_PET_STATS', payload: { pets: gameState.pets } });
    }, 60000); // Every minute

    return () => clearInterval(interval);
  }, [gameState.pets]);

  const actions = {
    feedPet: (petId: string, foodId: string) => 
      dispatch({ type: 'FEED_PET', payload: { petId, foodId } }),
    // ... other action creators
  };

  return (
    <GameContext.Provider value={{ gameState, dispatch, actions }}>
      {children}
    </GameContext.Provider>
  );
}
```

---

## 8. Component Implementations

### 8.1 Pet Card Component (`components/pets/PetCard.tsx`)

```typescript
interface PetCardProps {
  pet: Pet;
  onSelect: (petId: string) => void;
}

export function PetCard({ pet, onSelect }: PetCardProps) {
  const petInfo = PET_TYPES[pet.type];
  
  const getHappinessColor = (happiness: number) => {
    if (happiness >= 80) return 'text-green-500';
    if (happiness >= 50) return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => onSelect(pet.id)}
      className="bg-white rounded-lg shadow-lg p-6 cursor-pointer"
    >
      <div className="text-6xl text-center mb-4">{petInfo.emoji}</div>
      
      <h3 className="text-xl font-bold text-center mb-2">{pet.name}</h3>
      <p className="text-sm text-gray-500 text-center mb-4">{petInfo.name}</p>

      <div className="space-y-2">
        <StatBar 
          label="Happiness" 
          value={pet.happiness} 
          color={getHappinessColor(pet.happiness)}
          icon="😊"
        />
        <StatBar 
          label="Hunger" 
          value={100 - pet.hunger} 
          color="text-orange-500"
          icon="🍖"
        />
        <StatBar 
          label="Cleanliness" 
          value={pet.cleanliness} 
          color="text-blue-500"
          icon="🛁"
        />
        <StatBar 
          label="Energy" 
          value={pet.energy} 
          color="text-purple-500"
          icon="⚡"
        />
      </div>

      <div className="mt-4 text-center text-sm text-gray-600">
        PPP Earned: <span className="font-bold">{pet.totalPPPEarned}</span>
      </div>
    </motion.div>
  );
}

function StatBar({ label, value, color, icon }: any) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span>{icon} {label}</span>
        <span className={color}>{value}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          className={`h-2 rounded-full ${color.replace('text-', 'bg-')}`}
        />
      </div>
    </div>
  );
}
```

### 8.2 Pet Actions Component (`components/pets/PetActions.tsx`)

```typescript
export function PetActions({ pet }: { pet: Pet }) {
  const { gameState, actions } = useGame();
  const [selectedFood, setSelectedFood] = useState<string | null>(null);
  const [selectedToy, setSelectedToy] = useState<string | null>(null);

  const canFeed = Date.now() - pet.lastFed >= ACTION_COOLDOWNS.feed;
  const canBathe = Date.now() - pet.lastBathed >= ACTION_COOLDOWNS.bathe;
  const canPlay = Date.now() - pet.lastPlayed >= ACTION_COOLDOWNS.play;

  const handleFeed = () => {
    if (canFeed && selectedFood) {
      actions.feedPet(pet.id, selectedFood);
      showNotification('🍖 Pet fed successfully!', 'success');
    }
  };

  return (
    <div className="grid grid-cols-2 gap-4 p-4">
      <ActionButton
        icon="🍖"
        label="Feed"
        disabled={!canFeed}
        cooldownRemaining={canFeed ? 0 : ACTION_COOLDOWNS.feed - (Date.now() - pet.lastFed)}
        onClick={handleFeed}
      >
        <FoodSelector 
          availableFood={gameState.ownedFood}
          selectedFood={selectedFood}
          onSelect={setSelectedFood}
          petType={pet.type}
        />
      </ActionButton>

      <ActionButton
        icon="🛁"
        label="Bathe"
        disabled={!canBathe}
        cooldownRemaining={canBathe ? 0 : ACTION_COOLDOWNS.bathe - (Date.now() - pet.lastBathed)}
        onClick={() => actions.bathePet(pet.id)}
      />

      <ActionButton
        icon="🎾"
        label="Play"
        disabled={!canPlay || pet.energy < 20}
        cooldownRemaining={canPlay ? 0 : ACTION_COOLDOWNS.play - (Date.now() - pet.lastPlayed)}
        onClick={() => actions.playWithPet(pet.id, selectedToy || undefined)}
      >
        <ToySelector
          availableToys={gameState.ownedToys}
          selectedToy={selectedToy}
          onSelect={setSelectedToy}
        />
      </ActionButton>

      <ActionButton
        icon="😴"
        label="Rest"
        disabled={pet.energy >= 90}
        onClick={() => actions.restPet(pet.id)}
      />
    </div>
  );
}

function ActionButton({ icon, label, disabled, cooldownRemaining, onClick, children }: any) {
  return (
    <div className="relative">
      <button
        onClick={onClick}
        disabled={disabled}
        className={`w-full p-4 rounded-lg font-bold text-lg transition-all ${
          disabled 
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
            : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:scale-105'
        }`}
      >
        <div className="text-3xl mb-2">{icon}</div>
        {label}
        {cooldownRemaining > 0 && (
          <div className="text-xs mt-1">
            {formatCooldown(cooldownRemaining)}
          </div>
        )}
      </button>
      {children}
    </div>
  );
}
```

### 8.3 Shop Modal (`components/shop/ShopModal.tsx`)

```typescript
export function ShopModal({ isOpen, onClose }: ShopModalProps) {
  const [activeTab, setActiveTab] = useState<'shelter' | 'food' | 'toys' | 'pets' | 'slots'>('shelter');

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="large">
      <div className="flex h-full">
        {/* Tab Navigation */}
        <div className="w-48 bg-gray-100 p-4 space-y-2">
          <TabButton 
            icon="🏠" 
            label="Shelters" 
            active={activeTab === 'shelter'}
            onClick={() => setActiveTab('shelter')}
          />
          <TabButton 
            icon="🍖" 
            label="Food" 
            active={activeTab === 'food'}
            onClick={() => setActiveTab('food')}
          />
          <TabButton 
            icon="🎾" 
            label="Toys" 
            active={activeTab === 'toys'}
            onClick={() => setActiveTab('toys')}
          />
          <TabButton 
            icon="🐾" 
            label="Pets" 
            active={activeTab === 'pets'}
            onClick={() => setActiveTab('pets')}
          />
          <TabButton 
            icon="➕" 
            label="Pet Slots" 
            active={activeTab === 'slots'}
            onClick={() => setActiveTab('slots')}
          />
        </div>

        {/* Content Area */}
        <div className="flex-1 p-6 overflow-y-auto">
          {activeTab === 'shelter' && <ShelterShop />}
          {activeTab === 'food' && <FoodShop />}
          {activeTab === 'toys' && <ToyShop />}
          {activeTab === 'pets' && <PetShop />}
          {activeTab === 'slots' && <PetSlotShop />}
        </div>
      </div>
    </Modal>
  );
}

function ShelterShop() {
  const { gameState, actions } = useGame();

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Upgrade Your Shelter</h2>
      <p className="text-gray-600 mb-6">
        Better shelters increase your PPP multiplier for all actions!
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SHELTERS.map((shelter) => {
          const isOwned = gameState.ownedShelter === shelter.rarity;
          const canAfford = gameState.currency >= shelter.cost;
          const isUnlocked = !shelter.unlockRequirement || (
            gameState.statistics.totalPPPEarned >= shelter.unlockRequirement.totalPPP &&
            gameState.pets.length >= shelter.unlockRequirement.petCount
          );

          return (
            <ShopItem
              key={shelter.rarity}
              icon={shelter.icon}
              name={shelter.name}
              description={shelter.description}
              cost={shelter.cost}
              rarity={shelter.rarity}
              owned={isOwned}
              locked={!isUnlocked}
              canAfford={canAfford}
              onBuy={() => actions.buyShelter(shelter.rarity)}
              extraInfo={`${shelter.multiplier}x PPP Multiplier`}
            />
          );
        })}
      </div>
    </div>
  );
}
```

---

## 9. UI Components

### 9.1 Reusable Button (`components/ui/Button.tsx`)

```typescript
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export function Button({ 
  variant = 'primary', 
  size = 'md', 
  fullWidth = false,
  className = '',
  children,
  ...props 
}: ButtonProps) {
  const baseStyles = 'font-semibold rounded-lg transition-all duration-200';
  
  const variants = {
    primary: 'bg-purple-500 hover:bg-purple-600 text-white',
    secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-800',
    success: 'bg-green-500 hover:bg-green-600 text-white',
    danger: 'bg-red-500 hover:bg-red-600 text-white',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  return (
    <button
      className={`
        ${baseStyles}
        ${variants[variant]}
        ${sizes[size]}
        ${fullWidth ? 'w-full' : ''}
        ${props.disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
}
```

### 9.2 Modal Component (`components/ui/Modal.tsx`)

```typescript
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: 'small' | 'medium' | 'large' | 'full';
  children: React.ReactNode;
}

export function Modal({ isOpen, onClose, title, size = 'medium', children }: ModalProps) {
  if (!isOpen) return null;

  const sizes = {
    small: 'max-w-md',
    medium: 'max-w-2xl',
    large: 'max-w-4xl',
    full: 'max-w-6xl',
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className={`bg-white rounded-lg shadow-2xl ${sizes[size]} w-full max-h-[90vh] overflow-hidden`}
        >
          {title && (
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-2xl font-bold">{title}</h2>
              <button
                onClick={onClose}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
          )}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
            {children}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
```

---

## 10. Main App Structure

### 10.1 App Component (`App.tsx`)

```typescript
function App() {
  const [selectedPetId, setSelectedPetId] = useState<string | null>(null);
  const [showShop, setShowShop] = useState(false);
  const { gameState, actions } = useGame();

  const selectedPet = gameState.pets.find(p => p.id === selectedPetId);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100">
      <Header 
        currency={gameState.currency}
        onOpenShop={() => setShowShop(true)}
      />

      <main className="container mx-auto px-4 py-8">
        {gameState.pets.length === 0 ? (
          <WelcomeScreen onCreateFirstPet={actions.buyPet} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Pet List */}
            <div className="lg:col-span-2">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold">Your Pets</h2>
                <Badge 
                  variant="info"
                  size="lg"
                >
                  {gameState.pets.length} / {gameState.maxPetSlots}
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {gameState.pets.map(pet => (
                  <PetCard
                    key={pet.id}
                    pet={pet}
                    onSelect={setSelectedPetId}
                  />
                ))}

                {gameState.pets.length < gameState.maxPetSlots && (
                  <AddPetCard onAddPet={() => setShowShop(true)} />
                )}
              </div>
            </div>

            {/* Selected Pet Actions */}
            <div>
              {selectedPet ? (
                <div className="bg-white rounded-lg shadow-lg sticky top-4">
                  <div className="p-6 border-b">
                    <h3 className="text-2xl font-bold">{selectedPet.name}</h3>
                    <p className="text-gray-500">{PET_TYPES[selectedPet.type].name}</p>
                  </div>
                  <PetActions pet={selectedPet} />
                </div>
              ) : (
                <div className="bg-white rounded-lg shadow-lg p-8 text-center text-gray-400">
                  <div className="text-6xl mb-4">🐾</div>
                  <p>Select a pet to interact with them!</p>
                </div>
              )}

              {/* Shelter Info */}
              <div className="mt-6 bg-white rounded-lg shadow-lg p-6">
                <h4 className="font-bold mb-2">Current Shelter</h4>
                <ShelterDisplay rarity={gameState.ownedShelter} />
              </div>
            </div>
          </div>
        )}
      </main>

      <ShopModal isOpen={showShop} onClose={() => setShowShop(false)} />
      <NotificationContainer />
    </div>
  );
}

export default App;
```

### 10.2 Header Component (`components/layout/Header.tsx`)

```typescript
export function Header({ currency, onOpenShop }: HeaderProps) {
  return (
    <header className="bg-white shadow-md sticky top-0 z-40">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            🐾 Pet Paradise
          </h1>
        </div>

        <div className="flex items-center space-x-4">
          <CurrencyDisplay amount={currency} />
          <Button onClick={onOpenShop} variant="primary">
            🛒 Shop
          </Button>
          <SettingsButton />
        </div>
      </div>
    </header>
  );
}

function CurrencyDisplay({ amount }: { amount: number }) {
  return (
    <motion.div
      key={amount}
      initial={{ scale: 1.2 }}
      animate={{ scale: 1 }}
      className="flex items-center space-x-2 bg-yellow-100 px-4 py-2 rounded-full"
    >
      <span className="text-2xl">🐾</span>
      <span className="font-bold text-xl">{amount.toLocaleString()}</span>
      <span className="text-sm text-gray-600">PPP</span>
    </motion.div>
  );
}
```

---

## 11. Animations & Visual Polish

### 11.1 Pet Animations (`components/pets/PetAnimation.tsx`)

```typescript
export function PetAnimation({ type, mood }: { type: PetType; mood: 'happy' | 'neutral' | 'sad' }) {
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
```

### 11.2 Notification System (`contexts/NotificationContext.tsx`)

```typescript
interface Notification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const showNotification = (message: string, type: Notification['type'], duration = 3000) => {
    const id = Math.random().toString(36);
    setNotifications(prev => [...prev, { id, message, type, duration }]);

    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, duration);
  };

  return (
    <NotificationContext.Provider value={{ showNotification }}>
      {children}
      <NotificationContainer notifications={notifications} />
    </NotificationContext.Provider>
  );
}

function NotificationContainer({ notifications }: { notifications: Notification[] }) {
  return (
    <div className="fixed top-20 right-4 z-50 space-y-2">
      <AnimatePresence>
        {notifications.map(notification => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className={`px-6 py-4 rounded-lg shadow-lg ${getNotificationColor(notification.type)}`}
          >
            {notification.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
```

---

## 12. Initial Game State

```typescript
export const initialGameState: GameState = {
  currency: 0,
  pets: [],
  maxPetSlots: 2,
  ownedShelter: 'common',
  ownedFood: [FOOD_ITEMS[0]], // Start with basic kibble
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
};
```

---

## 13. Tailwind Configuration

```javascript
// tailwind.config.js
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#faf5ff',
          500: '#a855f7',
          600: '#9333ea',
        },
      },
      animation: {
        'bounce-slow': 'bounce 3s infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
};
```

---

## 14. Package.json Dependencies

```json
{
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "framer-motion": "^11.0.0",
    "lucide-react": "^0.263.1"
  },
  "devDependencies": {
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.0",
    "typescript": "^5.5.0",
    "vite": "^5.4.0",
    "tailwindcss": "^3.4.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0"
  }
}
```

---

## 15. Implementation Checklist

### Phase 1: Foundation (Priority 1)
- [ ] Project setup with Vite + React + TypeScript
- [ ] Tailwind CSS configuration
- [ ] TypeScript types for all data models
- [ ] IndexedDB storage utility
- [ ] localStorage backup system
- [ ] Static game data (pets, shelters, food, toys)

### Phase 2: Core Game Systems (Priority 1)
- [ ] Game context with reducer
- [ ] Auto-save hook
- [ ] PPP calculation utilities
- [ ] Pet stat decay system
- [ ] Action cooldown system

### Phase 3: UI Components (Priority 2)
- [ ] Reusable UI components (Button, Modal, Card, Badge)
- [ ] Pet Card component with stats
- [ ] Pet Actions component
- [ ] Header with currency display
- [ ] Notification system

### Phase 4: Shop System (Priority 2)
- [ ] Shop modal with tabs
- [ ] Shelter shop
- [ ] Food shop
- [ ] Toy shop
- [ ] Pet shop (buy new pets)
- [ ] Pet slot upgrade

### Phase 5: Polish & Features (Priority 3)
- [ ] Pet animations with Framer Motion
- [ ] Welcome screen for new players
- [ ] Settings menu
- [ ] Statistics dashboard
- [ ] Tutorial/help system
- [ ] Responsive design for mobile

### Phase 6: Testing & Optimization (Priority 3)
- [ ] Test storage persistence
- [ ] Test stat calculations
- [ ] Test cooldown timers
- [ ] Performance optimization
- [ ] Browser compatibility testing

---

## 16. Key Implementation Notes

### 16.1 Storage Strategy
- **Primary**: IndexedDB for main game state
- **Backup**: localStorage for critical data redundancy
- **Auto-save**: Every 30 seconds + on action completion
- **Manual save**: Button in settings menu

### 16.2 Performance Considerations
- Memoize expensive calculations with `useMemo`
- Debounce stat updates
- Lazy load shop components
- Optimize re-renders with `React.memo`

### 16.3 Mobile Responsiveness
- Touch-friendly button sizes (min 44x44px)
- Responsive grid layouts
- Swipe gestures for pet selection
- Bottom navigation for mobile

### 16.4 Accessibility
- Keyboard navigation support
- ARIA labels for interactive elements
- Focus management in modals
- Color contrast compliance

### 16.5 Error Handling
- Graceful degradation if IndexedDB fails
- Fallback to localStorage
- Error boundaries for component crashes
- User-friendly error messages

---

This plan provides a complete blueprint for building the virtual pet care game. An LLM can follow this structure to implement each component, system, and feature systematically. The architecture supports static hosting while providing a rich, engaging game experience with persistent progress through browser storage.