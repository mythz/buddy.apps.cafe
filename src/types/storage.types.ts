import { GameState } from './game.types';

export interface StorageInterface {
  init(): Promise<void>;
  saveGameState(state: GameState): Promise<void>;
  loadGameState(): Promise<GameState | null>;
  clearGameState(): Promise<void>;
}
