import { Achievement } from '../types/game.types';
import { GameState } from '../types/game.types';

export function checkAchievementProgress(
  achievement: Achievement,
  gameState: GameState
): Achievement {
  const updated = { ...achievement };

  switch (achievement.id) {
    case 'first-pet':
      updated.progress = Math.min(gameState.pets.length, 1);
      break;
    case 'pet-collector':
      updated.progress = Math.min(gameState.pets.length, 3);
      break;
    case 'pet-master': {
      const uniqueTypes = new Set(gameState.pets.map(p => p.type));
      updated.progress = uniqueTypes.size;
      break;
    }
    case 'first-hundred':
      updated.progress = Math.min(gameState.statistics.totalPPPEarned, 100);
      break;
    case 'thousandaire':
      updated.progress = Math.min(gameState.statistics.totalPPPEarned, 1000);
      break;
    case 'millionaire':
      updated.progress = Math.min(gameState.statistics.totalPPPEarned, 10000);
      break;
    case 'rich-hoarder':
      updated.progress = Math.min(gameState.currency, 5000);
      break;
    case 'feeder':
      updated.progress = Math.min(gameState.statistics.totalFeedings, 50);
      break;
    case 'clean-freak':
      updated.progress = Math.min(gameState.statistics.totalBaths, 25);
      break;
    case 'playful-owner':
      updated.progress = Math.min(gameState.statistics.totalPlaySessions, 100);
      break;
    case 'dedicated-caretaker': {
      const total = gameState.statistics.totalFeedings +
                    gameState.statistics.totalBaths +
                    gameState.statistics.totalPlaySessions;
      updated.progress = Math.min(total, 500);
      break;
    }
    case 'luxury-living': {
      const rarities = ['common', 'rare', 'epic', 'legendary', 'mythic'];
      const index = rarities.indexOf(gameState.ownedShelter);
      updated.progress = index >= 3 ? 1 : 0;
      break;
    }
    case 'toy-collector':
      updated.progress = Math.min(gameState.ownedToys.length, 4);
      break;
    case 'gourmet-chef':
      updated.progress = Math.min(gameState.ownedFood.length, 6);
      break;
    case 'week-warrior':
      updated.progress = Math.min(gameState.dailyBonus.streak, 7);
      break;
    case 'combo-master':
      updated.progress = Math.min(gameState.comboStreak, 10);
      break;
  }

  // Check if just unlocked
  if (updated.progress >= updated.maxProgress && !updated.unlockedAt) {
    updated.unlockedAt = Date.now();
  }

  return updated;
}

export function updateAllAchievements(gameState: GameState): Achievement[] {
  return gameState.achievements.map(achievement =>
    checkAchievementProgress(achievement, gameState)
  );
}

export function getNewlyUnlockedAchievements(
  oldAchievements: Achievement[],
  newAchievements: Achievement[]
): Achievement[] {
  return newAchievements.filter((newAch, index) => {
    const oldAch = oldAchievements[index];
    return newAch.unlockedAt && !oldAch.unlockedAt;
  });
}
