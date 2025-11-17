import { useGame } from '../../contexts/GameContext';
import { useNotification } from '../../contexts/NotificationContext';
import { calculateNextSlotCost } from '../../utils/calculations';
import { Button } from '../ui/Button';

export function PetSlotShop() {
  const { gameState, actions } = useGame();
  const { showNotification } = useNotification();

  const nextSlotCost = calculateNextSlotCost(gameState.maxPetSlots);
  const canAfford = gameState.currency >= nextSlotCost;

  const handleBuy = () => {
    if (canAfford) {
      actions.buyPetSlot();
      showNotification('🏠 Purchased additional pet slot!', 'success');
    } else {
      showNotification('❌ Not enough PPP!', 'error');
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Expand Pet Capacity</h2>
      <p className="text-gray-600 mb-6">
        Buy additional slots to adopt more pets!
      </p>

      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="text-6xl mb-4">🏠</div>

          <h3 className="text-2xl font-bold mb-2">Current Capacity</h3>
          <p className="text-4xl font-bold text-purple-600 mb-6">
            {gameState.maxPetSlots} Pets
          </p>

          <div className="border-t border-gray-200 pt-6">
            <h4 className="text-lg font-semibold mb-2">Upgrade to {gameState.maxPetSlots + 1} Slots</h4>

            <div className="flex items-center justify-center space-x-2 mb-6">
              <span className="text-4xl">🐾</span>
              <span className="font-bold text-3xl">{nextSlotCost.toLocaleString()}</span>
            </div>

            <Button
              onClick={handleBuy}
              disabled={!canAfford}
              variant={canAfford ? 'success' : 'secondary'}
              fullWidth
              size="lg"
            >
              {canAfford ? 'Purchase Slot' : 'Not Enough PPP'}
            </Button>
          </div>

          <div className="mt-6 text-sm text-gray-500">
            <p>Cost increases with each purchase</p>
          </div>
        </div>
      </div>
    </div>
  );
}
