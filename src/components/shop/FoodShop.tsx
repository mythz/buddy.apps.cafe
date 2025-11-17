import { useGame } from '../../contexts/GameContext';
import { useNotification } from '../../contexts/NotificationContext';
import { FOOD_ITEMS } from '../../data/food.data';
import { ShopItem } from './ShopItem';

export function FoodShop() {
  const { gameState, actions } = useGame();
  const { showNotification } = useNotification();

  const handleBuy = (foodId: string) => {
    const food = FOOD_ITEMS.find(f => f.id === foodId);
    if (!food) return;

    if (gameState.currency >= food.cost) {
      actions.buyFood(foodId);
      showNotification(`🍖 Purchased ${food.name}!`, 'success');
    } else {
      showNotification('❌ Not enough PPP!', 'error');
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Buy Food</h2>
      <p className="text-gray-600 mb-6">
        Different foods provide different benefits and PPP multipliers!
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {FOOD_ITEMS.map((food) => {
          const isOwned = gameState.ownedFood.some(f => f.id === food.id);
          const canAfford = gameState.currency >= food.cost;

          return (
            <ShopItem
              key={food.id}
              icon="🍖"
              name={food.name}
              description={food.description}
              cost={food.cost}
              rarity={food.rarity}
              owned={isOwned}
              canAfford={canAfford}
              onBuy={() => handleBuy(food.id)}
              extraInfo={`${food.pppMultiplier}x PPP | -${food.hungerReduction} Hunger | +${food.happinessBoost} Happy`}
            />
          );
        })}
      </div>
    </div>
  );
}
