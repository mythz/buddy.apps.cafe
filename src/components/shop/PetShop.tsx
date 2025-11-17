import { useState } from 'react';
import { useGame } from '../../contexts/GameContext';
import { useNotification } from '../../contexts/NotificationContext';
import { PET_TYPES } from '../../data/pets.data';
import { PetType } from '../../types/pet.types';
import { Button } from '../ui/Button';

export function PetShop() {
  const { gameState, actions } = useGame();
  const { showNotification } = useNotification();
  const [selectedPet, setSelectedPet] = useState<PetType | null>(null);
  const [petName, setPetName] = useState('');

  const handleBuy = (petType: PetType) => {
    if (!petName.trim()) {
      showNotification('❌ Please enter a name for your pet!', 'error');
      return;
    }

    const petInfo = PET_TYPES[petType];
    if (gameState.pets.length >= gameState.maxPetSlots) {
      showNotification('❌ No available pet slots! Buy more slots first.', 'error');
      return;
    }

    if (gameState.currency >= petInfo.baseCost) {
      actions.buyPet(petType, petName);
      showNotification(`🐾 Welcome ${petName} to your family!`, 'success');
      setSelectedPet(null);
      setPetName('');
    } else {
      showNotification('❌ Not enough PPP!', 'error');
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Adopt a Pet</h2>
      <p className="text-gray-600 mb-6">
        Adopt different types of pets to expand your family!
      </p>

      <div className="mb-6 bg-blue-100 border border-blue-300 rounded-lg p-4">
        <p className="font-semibold">
          Pet Slots: {gameState.pets.length} / {gameState.maxPetSlots}
        </p>
      </div>

      {selectedPet && (
        <div className="mb-6 bg-purple-100 border border-purple-300 rounded-lg p-4">
          <h3 className="font-bold mb-2">Name your {PET_TYPES[selectedPet].name}:</h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={petName}
              onChange={(e) => setPetName(e.target.value)}
              placeholder="Enter pet name"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
              maxLength={20}
            />
            <Button onClick={() => handleBuy(selectedPet)}>Adopt</Button>
            <Button variant="secondary" onClick={() => { setSelectedPet(null); setPetName(''); }}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(Object.keys(PET_TYPES) as PetType[]).map((petType) => {
          const petInfo = PET_TYPES[petType];
          const canAfford = gameState.currency >= petInfo.baseCost;
          const hasSpace = gameState.pets.length < gameState.maxPetSlots;

          return (
            <div
              key={petType}
              className="border-2 rounded-lg p-4 bg-white hover:shadow-lg transition-shadow"
            >
              <div className="text-4xl text-center mb-3">{petInfo.emoji}</div>
              <h3 className="text-lg font-bold text-center mb-1">{petInfo.name}</h3>
              <p className="text-sm text-gray-600 text-center mb-3">{petInfo.description}</p>

              <div className="mb-3">
                <p className="text-xs font-semibold text-gray-500">Traits:</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {petInfo.traits.map(trait => (
                    <span key={trait} className="text-xs bg-gray-100 px-2 py-1 rounded">
                      {trait}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between mt-4">
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">🐾</span>
                  <span className="font-bold text-lg">{petInfo.baseCost.toLocaleString()}</span>
                </div>

                <Button
                  onClick={() => setSelectedPet(petType)}
                  disabled={!canAfford || !hasSpace}
                  variant={canAfford && hasSpace ? 'primary' : 'secondary'}
                  size="sm"
                >
                  {!hasSpace ? 'No Space' : 'Adopt'}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
