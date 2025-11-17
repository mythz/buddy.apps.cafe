import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { getRarityColor, getRarityBgColor } from '../../utils/helpers';

interface ShopItemProps {
  icon: string;
  name: string;
  description: string;
  cost: number;
  rarity: string;
  owned?: boolean;
  locked?: boolean;
  canAfford?: boolean;
  onBuy: () => void;
  extraInfo?: string;
}

export function ShopItem({
  icon,
  name,
  description,
  cost,
  rarity,
  owned = false,
  locked = false,
  canAfford = true,
  onBuy,
  extraInfo,
}: ShopItemProps) {
  return (
    <div className={`border-2 rounded-lg p-4 ${getRarityBgColor(rarity)} ${locked ? 'opacity-50' : ''}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="text-4xl">{icon}</div>
        <Badge variant="default" className={getRarityColor(rarity)}>
          {rarity}
        </Badge>
      </div>

      <h3 className="text-lg font-bold mb-1">{name}</h3>
      <p className="text-sm text-gray-600 mb-3">{description}</p>

      {extraInfo && (
        <p className="text-sm font-semibold text-purple-600 mb-2">{extraInfo}</p>
      )}

      <div className="flex items-center justify-between mt-4">
        <div className="flex items-center space-x-2">
          <span className="text-2xl">🐾</span>
          <span className="font-bold text-lg">{cost.toLocaleString()}</span>
        </div>

        {owned ? (
          <Badge variant="success">Owned</Badge>
        ) : locked ? (
          <Badge variant="danger">Locked</Badge>
        ) : (
          <Button
            onClick={onBuy}
            disabled={!canAfford}
            variant={canAfford ? 'primary' : 'secondary'}
            size="sm"
          >
            Buy
          </Button>
        )}
      </div>
    </div>
  );
}
