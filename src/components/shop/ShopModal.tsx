import { useState } from 'react';
import { Modal } from '../ui/Modal';
import { ShelterShop } from './ShelterShop';
import { FoodShop } from './FoodShop';
import { ToyShop } from './ToyShop';
import { PetShop } from './PetShop';
import { PetSlotShop } from './PetSlotShop';

interface ShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'shelter' | 'food' | 'toys' | 'pets' | 'slots';
}

export function ShopModal({ isOpen, onClose, initialTab = 'shelter' }: ShopModalProps) {
  const [activeTab, setActiveTab] = useState<'shelter' | 'food' | 'toys' | 'pets' | 'slots'>(initialTab);

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="large">
      <div className="flex flex-col md:flex-row h-full min-h-[600px]">
        {/* Tab Navigation */}
        <div className="md:w-48 bg-gray-100 p-4 space-y-2">
          <TabButton
            icon="🏠"
            label="Shelters"
            active={activeTab === 'shelter'}
            onClick={() => setActiveTab('shelter')}
          />
          <TabButton
            icon="🍖"
            label="Food"
            active={activeTab === 'food'}
            onClick={() => setActiveTab('food')}
          />
          <TabButton
            icon="🎾"
            label="Toys"
            active={activeTab === 'toys'}
            onClick={() => setActiveTab('toys')}
          />
          <TabButton
            icon="🐾"
            label="Pets"
            active={activeTab === 'pets'}
            onClick={() => setActiveTab('pets')}
          />
          <TabButton
            icon="➕"
            label="Pet Slots"
            active={activeTab === 'slots'}
            onClick={() => setActiveTab('slots')}
          />
        </div>

        {/* Content Area */}
        <div className="flex-1 p-6 overflow-y-auto">
          {activeTab === 'shelter' && <ShelterShop />}
          {activeTab === 'food' && <FoodShop />}
          {activeTab === 'toys' && <ToyShop />}
          {activeTab === 'pets' && <PetShop />}
          {activeTab === 'slots' && <PetSlotShop />}
        </div>
      </div>
    </Modal>
  );
}

interface TabButtonProps {
  icon: string;
  label: string;
  active: boolean;
  onClick: () => void;
}

function TabButton({ icon, label, active, onClick }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full px-4 py-3 rounded-lg font-semibold text-left flex items-center space-x-2 transition-all ${
        active
          ? 'bg-purple-500 text-white shadow-lg'
          : 'bg-white text-gray-700 hover:bg-gray-200'
      }`}
    >
      <span className="text-xl">{icon}</span>
      <span>{label}</span>
    </button>
  );
}
