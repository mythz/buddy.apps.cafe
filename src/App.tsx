import { useState } from 'react';
import { useGame } from './contexts/GameContext';
import { Header } from './components/layout/Header';
import { WelcomeScreen } from './components/layout/WelcomeScreen';
import { PetCard } from './components/pets/PetCard';
import { PetActions } from './components/pets/PetActions';
import { ShopModal } from './components/shop/ShopModal';
import { Badge } from './components/ui/Badge';
import { Button } from './components/ui/Button';
import { AchievementsModal } from './components/ui/AchievementsModal';
import { DailyBonusButton } from './components/ui/DailyBonusButton';
import { ComboIndicator } from './components/ui/ComboIndicator';
import { SHELTERS } from './data/shelters.data';
import { motion } from 'framer-motion';

function App() {
  const [selectedPetId, setSelectedPetId] = useState<string | null>(null);
  const [showShop, setShowShop] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const { gameState, actions } = useGame();

  const selectedPet = gameState.pets.find(p => p.id === selectedPetId);
  const currentShelter = SHELTERS.find(s => s.rarity === gameState.ownedShelter);
  const unlockedAchievements = gameState.achievements.filter(a => a.unlockedAt).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100">
      <Header
        currency={gameState.currency}
        onOpenShop={() => setShowShop(true)}
      />

      {/* Combo Indicator */}
      <ComboIndicator comboStreak={gameState.comboStreak} />

      <main className="container mx-auto px-4 py-8">
        {gameState.pets.length === 0 ? (
          <WelcomeScreen onCreateFirstPet={actions.buyPet} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Pet List */}
            <div className="lg:col-span-2">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold">Your Pets</h2>
                <Badge variant="info" size="lg">
                  {gameState.pets.length} / {gameState.maxPetSlots}
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {gameState.pets.map(pet => (
                  <PetCard
                    key={pet.id}
                    pet={pet}
                    onSelect={setSelectedPetId}
                    isSelected={selectedPetId === pet.id}
                  />
                ))}

                {gameState.pets.length < gameState.maxPetSlots && (
                  <AddPetCard onAddPet={() => setShowShop(true)} />
                )}
              </div>

              {/* Quick Actions Row */}
              <div className="mt-8 flex flex-wrap gap-4">
                <DailyBonusButton />
                <Button
                  onClick={() => setShowAchievements(true)}
                  variant="primary"
                  className="flex items-center space-x-2"
                >
                  <span className="text-xl">🏆</span>
                  <div className="text-left">
                    <div className="text-sm">Achievements</div>
                    <div className="text-xs opacity-90">
                      {unlockedAchievements}/{gameState.achievements.length}
                    </div>
                  </div>
                </Button>
              </div>

              {/* Statistics */}
              <div className="mt-6 bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-bold mb-4">Game Statistics</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <StatItem icon="🐾" label="Total PPP" value={gameState.statistics.totalPPPEarned.toLocaleString()} />
                  <StatItem icon="🍖" label="Feedings" value={gameState.statistics.totalFeedings} />
                  <StatItem icon="🛁" label="Baths" value={gameState.statistics.totalBaths} />
                  <StatItem icon="🎾" label="Play Sessions" value={gameState.statistics.totalPlaySessions} />
                </div>
              </div>
            </div>

            {/* Selected Pet Actions */}
            <div>
              {selectedPet ? (
                <div className="bg-white rounded-lg shadow-lg sticky top-24">
                  <div className="p-6 border-b">
                    <h3 className="text-2xl font-bold">{selectedPet.name}</h3>
                    <p className="text-gray-500">Interact with your pet</p>
                  </div>
                  <PetActions pet={selectedPet} />
                </div>
              ) : (
                <div className="bg-white rounded-lg shadow-lg p-8 text-center text-gray-400">
                  <div className="text-6xl mb-4">🐾</div>
                  <p>Select a pet to interact with them!</p>
                </div>
              )}

              {/* Shelter Info */}
              <div className="mt-6 bg-white rounded-lg shadow-lg p-6">
                <h4 className="font-bold mb-3">Current Shelter</h4>
                <div className="text-center">
                  <div className="text-5xl mb-2">{currentShelter?.icon}</div>
                  <p className="font-semibold">{currentShelter?.name}</p>
                  <p className="text-sm text-purple-600 font-bold mt-2">
                    {currentShelter?.multiplier}x PPP Multiplier
                  </p>
                </div>
              </div>

              {/* Owned Items Summary */}
              <div className="mt-6 bg-white rounded-lg shadow-lg p-6">
                <h4 className="font-bold mb-3">Inventory</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>🍖 Food Items:</span>
                    <span className="font-semibold">{gameState.ownedFood.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>🎾 Toys:</span>
                    <span className="font-semibold">{gameState.ownedToys.length}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <ShopModal isOpen={showShop} onClose={() => setShowShop(false)} />
      <AchievementsModal
        isOpen={showAchievements}
        onClose={() => setShowAchievements(false)}
        achievements={gameState.achievements}
      />
    </div>
  );
}

function AddPetCard({ onAddPet }: { onAddPet: () => void }) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onAddPet}
      className="bg-white rounded-lg shadow-lg p-6 cursor-pointer border-4 border-dashed border-gray-300 flex flex-col items-center justify-center min-h-[300px]"
    >
      <div className="text-6xl mb-4">➕</div>
      <h3 className="text-xl font-bold text-gray-600">Adopt New Pet</h3>
      <p className="text-sm text-gray-500 mt-2">Click to visit the shop</p>
    </motion.div>
  );
}

interface StatItemProps {
  icon: string;
  label: string;
  value: string | number;
}

function StatItem({ icon, label, value }: StatItemProps) {
  return (
    <div className="text-center">
      <div className="text-3xl mb-1">{icon}</div>
      <p className="text-2xl font-bold text-purple-600">{value}</p>
      <p className="text-xs text-gray-600">{label}</p>
    </div>
  );
}

export default App;
