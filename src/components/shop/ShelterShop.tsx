import { useGame } from '../../contexts/GameContext';
import { useNotification } from '../../contexts/NotificationContext';
import { SHELTERS } from '../../data/shelters.data';
import { ShopItem } from './ShopItem';

export function ShelterShop() {
  const { gameState, actions } = useGame();
  const { showNotification } = useNotification();

  const handleBuy = (rarity: string) => {
    const shelter = SHELTERS.find(s => s.rarity === rarity);
    if (!shelter) return;

    if (gameState.currency >= shelter.cost) {
      actions.buyShelter(shelter.rarity);
      showNotification(`🏠 Purchased ${shelter.name}!`, 'success');
    } else {
      showNotification('❌ Not enough PPP!', 'error');
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Upgrade Your Shelter</h2>
      <p className="text-gray-600 mb-6">
        Better shelters increase your PPP multiplier for all actions!
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SHELTERS.map((shelter) => {
          const isOwned = gameState.ownedShelter === shelter.rarity;
          const canAfford = gameState.currency >= shelter.cost;
          const isUnlocked = !shelter.unlockRequirement || (
            gameState.statistics.totalPPPEarned >= shelter.unlockRequirement.totalPPP &&
            gameState.pets.length >= shelter.unlockRequirement.petCount
          );

          return (
            <ShopItem
              key={shelter.rarity}
              icon={shelter.icon}
              name={shelter.name}
              description={shelter.description}
              cost={shelter.cost}
              rarity={shelter.rarity}
              owned={isOwned}
              locked={!isUnlocked}
              canAfford={canAfford}
              onBuy={() => handleBuy(shelter.rarity)}
              extraInfo={`${shelter.multiplier}x PPP Multiplier`}
            />
          );
        })}
      </div>
    </div>
  );
}
