import { motion } from 'framer-motion';
import { Button } from '../ui/Button';

interface HeaderProps {
  currency: number;
  onOpenShop: () => void;
}

export function Header({ currency, onOpenShop }: HeaderProps) {
  return (
    <header className="bg-white shadow-md sticky top-0 z-40">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            🐾 Pet Paradise
          </h1>
        </div>

        <div className="flex items-center space-x-4">
          <CurrencyDisplay amount={currency} />
          <Button onClick={onOpenShop} variant="primary">
            🛒 Shop
          </Button>
        </div>
      </div>
    </header>
  );
}

function CurrencyDisplay({ amount }: { amount: number }) {
  return (
    <motion.div
      key={amount}
      initial={{ scale: 1.2 }}
      animate={{ scale: 1 }}
      className="flex items-center space-x-2 bg-yellow-100 px-4 py-2 rounded-full"
    >
      <span className="text-2xl">🐾</span>
      <span className="font-bold text-xl">{amount.toLocaleString()}</span>
      <span className="text-sm text-gray-600">PPP</span>
    </motion.div>
  );
}
