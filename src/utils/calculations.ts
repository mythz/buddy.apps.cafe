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
