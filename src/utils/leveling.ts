// Calculate XP needed for next level
export function calculateXPForLevel(level: number): number {
  return Math.floor(100 * Math.pow(1.5, level - 1));
}

// Calculate pet level from experience
export function calculateLevel(experience: number): number {
  let level = 1;
  let xpNeeded = 0;

  while (experience >= xpNeeded + calculateXPForLevel(level)) {
    xpNeeded += calculateXPForLevel(level);
    level++;
  }

  return level;
}

// Get XP progress for current level
export function getXPProgress(experience: number, level: number): { current: number; needed: number } {
  let xpForPreviousLevels = 0;
  for (let i = 1; i < level; i++) {
    xpForPreviousLevels += calculateXPForLevel(i);
  }

  const currentLevelXP = experience - xpForPreviousLevels;
  const neededForNextLevel = calculateXPForLevel(level);

  return {
    current: currentLevelXP,
    needed: neededForNextLevel,
  };
}

// Calculate bonus PPP from pet level
export function getLevelBonus(level: number): number {
  return 1 + (level - 1) * 0.1; // 10% bonus per level above 1
}
