import { useGame } from '../../contexts/GameContext';
import { useNotification } from '../../contexts/NotificationContext';
import { TOY_ITEMS } from '../../data/toys.data';
import { ShopItem } from './ShopItem';

export function ToyShop() {
  const { gameState, actions } = useGame();
  const { showNotification } = useNotification();

  const handleBuy = (toyId: string) => {
    const toy = TOY_ITEMS.find(t => t.id === toyId);
    if (!toy) return;

    if (gameState.currency >= toy.cost) {
      actions.buyToy(toyId);
      showNotification(`🎾 Purchased ${toy.name}!`, 'success');
    } else {
      showNotification('❌ Not enough PPP!', 'error');
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Buy Toys</h2>
      <p className="text-gray-600 mb-6">
        Toys provide passive PPP multipliers and make playtime more fun!
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {TOY_ITEMS.map((toy) => {
          const isOwned = gameState.ownedToys.some(t => t.id === toy.id);
          const canAfford = gameState.currency >= toy.cost;

          return (
            <ShopItem
              key={toy.id}
              icon="🎾"
              name={toy.name}
              description={toy.description}
              cost={toy.cost}
              rarity={toy.rarity}
              owned={isOwned}
              canAfford={canAfford}
              onBuy={() => handleBuy(toy.id)}
              extraInfo={`${toy.pppMultiplier}x PPP | +${toy.happinessBoost} Happy | -${toy.energyCost} Energy`}
            />
          );
        })}
      </div>
    </div>
  );
}
