import { useState } from 'react';
import { PetType } from '../../types/pet.types';
import { PET_TYPES } from '../../data/pets.data';
import { Button } from '../ui/Button';
import { motion } from 'framer-motion';

interface WelcomeScreenProps {
  onCreateFirstPet: (petType: PetType, name: string) => void;
}

export function WelcomeScreen({ onCreateFirstPet }: WelcomeScreenProps) {
  const [step, setStep] = useState<'welcome' | 'choose' | 'name'>('welcome');
  const [selectedPet, setSelectedPet] = useState<PetType>('dog');
  const [petName, setPetName] = useState('');

  const handleSubmit = () => {
    if (petName.trim()) {
      onCreateFirstPet(selectedPet, petName.trim());
    }
  };

  if (step === 'welcome') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-h-[80vh] flex items-center justify-center"
      >
        <div className="text-center max-w-2xl mx-auto px-4">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="text-9xl mb-8"
          >
            🐾
          </motion.div>

          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Welcome to Pet Paradise!
          </h1>

          <p className="text-xl text-gray-600 mb-8">
            Take care of virtual pets, earn Paw Pet Pounds (PPP), and build your ultimate pet sanctuary!
          </p>

          <Button onClick={() => setStep('choose')} size="lg" className="text-xl px-8 py-4">
            Get Started 🚀
          </Button>
        </div>
      </motion.div>
    );
  }

  if (step === 'choose') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-h-[80vh] py-8"
      >
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-4">Choose Your First Pet</h2>
          <p className="text-center text-gray-600 mb-8">
            Your first pet is free! Choose wisely - each pet has unique traits.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {(['dog', 'cat', 'rabbit'] as PetType[]).map((petType) => {
              const petInfo = PET_TYPES[petType];
              const isSelected = selectedPet === petType;

              return (
                <motion.div
                  key={petType}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedPet(petType)}
                  className={`bg-white rounded-lg p-6 cursor-pointer border-4 transition-all ${
                    isSelected ? 'border-purple-500 shadow-xl' : 'border-gray-200'
                  }`}
                >
                  <div className="text-7xl text-center mb-4">{petInfo.emoji}</div>
                  <h3 className="text-2xl font-bold text-center mb-2">{petInfo.name}</h3>
                  <p className="text-sm text-gray-600 text-center mb-4">{petInfo.description}</p>

                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-gray-500">Traits:</p>
                    {petInfo.traits.map(trait => (
                      <div key={trait} className="text-xs bg-gray-100 px-2 py-1 rounded text-center">
                        {trait}
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="text-center">
            <Button onClick={() => setStep('name')} size="lg">
              Continue →
            </Button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-[80vh] flex items-center justify-center"
    >
      <div className="max-w-md mx-auto px-4 w-full">
        <div className="bg-white rounded-lg shadow-2xl p-8">
          <div className="text-7xl text-center mb-6">{PET_TYPES[selectedPet].emoji}</div>

          <h2 className="text-3xl font-bold text-center mb-2">Name Your {PET_TYPES[selectedPet].name}</h2>
          <p className="text-center text-gray-600 mb-6">
            Give your new companion a special name!
          </p>

          <input
            type="text"
            value={petName}
            onChange={(e) => setPetName(e.target.value)}
            placeholder="Enter pet name"
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg mb-6 text-lg"
            maxLength={20}
            autoFocus
            onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
          />

          <div className="flex gap-3">
            <Button onClick={() => setStep('choose')} variant="secondary" fullWidth>
              ← Back
            </Button>
            <Button onClick={handleSubmit} disabled={!petName.trim()} fullWidth>
              Start Adventure! 🎉
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
