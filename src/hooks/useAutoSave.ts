import { useEffect, useRef } from 'react';
import { GameState } from '../types/game.types';
import { GameStorage, localStorageBackup } from '../utils/storage';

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
