import { useState } from 'react';
import { Pet } from '../../types/pet.types';
import { useGame } from '../../contexts/GameContext';
import { useNotification } from '../../contexts/NotificationContext';
import { ACTION_COOLDOWNS } from '../../utils/constants';
import { formatCooldown } from '../../utils/helpers';

interface PetActionsProps {
  pet: Pet;
}

export function PetActions({ pet }: PetActionsProps) {
  const { gameState, actions } = useGame();
  const { showNotification } = useNotification();
  const [selectedFood, setSelectedFood] = useState<string>(gameState.ownedFood[0]?.id || '');
  const [selectedToy, setSelectedToy] = useState<string | undefined>(undefined);

  const canFeed = Date.now() - pet.lastFed >= ACTION_COOLDOWNS.feed;
  const canBathe = Date.now() - pet.lastBathed >= ACTION_COOLDOWNS.bathe;
  const canPlay = Date.now() - pet.lastPlayed >= ACTION_COOLDOWNS.play;

  const handleFeed = () => {
    if (canFeed && selectedFood) {
      actions.feedPet(pet.id, selectedFood);
      showNotification('🍖 Pet fed successfully!', 'success');
    }
  };

  const handleBathe = () => {
    if (canBathe) {
      actions.bathePet(pet.id);
      showNotification('🛁 Pet bathed successfully!', 'success');
    }
  };

  const handlePlay = () => {
    if (canPlay && pet.energy >= 20) {
      actions.playWithPet(pet.id, selectedToy);
      showNotification('🎾 Played with pet!', 'success');
    } else if (pet.energy < 20) {
      showNotification('⚠️ Pet is too tired to play!', 'warning');
    }
  };

  const handleRest = () => {
    if (pet.energy < 90) {
      actions.restPet(pet.id);
      showNotification('😴 Pet is resting!', 'success');
    }
  };

  return (
    <div className="space-y-4 p-4">
      {/* Food Selection */}
      {gameState.ownedFood.length > 0 && (
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Select Food:</label>
          <select
            value={selectedFood}
            onChange={(e) => setSelectedFood(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          >
            {gameState.ownedFood
              .filter(food => food.compatiblePets.includes(pet.type))
              .map(food => (
                <option key={food.id} value={food.id}>
                  {food.name} ({food.rarity})
                </option>
              ))}
          </select>
        </div>
      )}

      {/* Toy Selection */}
      {gameState.ownedToys.length > 0 && (
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Select Toy (Optional):</label>
          <select
            value={selectedToy || ''}
            onChange={(e) => setSelectedToy(e.target.value || undefined)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          >
            <option value="">None</option>
            {gameState.ownedToys.map(toy => (
              <option key={toy.id} value={toy.id}>
                {toy.name} ({toy.rarity})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-4">
        <ActionButton
          icon="🍖"
          label="Feed"
          disabled={!canFeed}
          cooldownRemaining={canFeed ? 0 : ACTION_COOLDOWNS.feed - (Date.now() - pet.lastFed)}
          onClick={handleFeed}
        />

        <ActionButton
          icon="🛁"
          label="Bathe"
          disabled={!canBathe}
          cooldownRemaining={canBathe ? 0 : ACTION_COOLDOWNS.bathe - (Date.now() - pet.lastBathed)}
          onClick={handleBathe}
        />

        <ActionButton
          icon="🎾"
          label="Play"
          disabled={!canPlay || pet.energy < 20}
          cooldownRemaining={canPlay ? 0 : ACTION_COOLDOWNS.play - (Date.now() - pet.lastPlayed)}
          onClick={handlePlay}
        />

        <ActionButton
          icon="😴"
          label="Rest"
          disabled={pet.energy >= 90}
          onClick={handleRest}
        />
      </div>
    </div>
  );
}

interface ActionButtonProps {
  icon: string;
  label: string;
  disabled: boolean;
  cooldownRemaining?: number;
  onClick: () => void;
}

function ActionButton({ icon, label, disabled, cooldownRemaining = 0, onClick }: ActionButtonProps) {
  return (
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
  );
}
