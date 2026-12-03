import React, { useState } from 'react';
import {
  FURNITURE_CATEGORIES,
  PET_SHOP_CATEGORIES,
  SHOP_ITEMS,
  isRoomDecorCategory,
} from '../data/shopItems';
import ItemPixelIcon from './ItemPixelIcon';
import PetAvatar from './PetAvatar';
import RoomBackground from './RoomBackground';
import { sfx } from '../services/sfxService';

const PET_WARDROBE_SLOTS = PET_SHOP_CATEGORIES.filter((c) => c.id !== 'food');

export default function WardrobeModal({
  gameState,
  onEquipItem,
  onOpenShop,
  onOpenPetSwitch,
  onClose,
}) {
  const [mode, setMode] = useState('furniture');
  const [activeSlot, setActiveSlot] = useState('window');

  const slots = mode === 'furniture' ? FURNITURE_CATEGORIES : PET_WARDROBE_SLOTS;

  const ownedInSlot = SHOP_ITEMS.filter(
    (it) => it.category === activeSlot && gameState.ownedItems.includes(it.id)
  );

  const handleSwitchMode = (nextMode) => {
    sfx.click();
    setMode(nextMode);
    setActiveSlot(nextMode === 'furniture' ? 'window' : 'head');
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col cozy-card overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#f5dfc0] border-b-2 border-[#dfc19a] shrink-0" dir="rtl">
        <h2 className="font-arabic font-extrabold text-sm text-[#3d2314]">
          {mode === 'furniture' ? '🧰 أثاث الأوضة' : `👕 دولاب ${gameState.petName}`}
        </h2>
        <button
          type="button"
          onClick={() => {
            sfx.click();
            onClose();
          }}
          className="cozy-btn font-arabic px-2.5 py-1 text-xs rounded-xl"
        >
          ✕ رجوع
        </button>
      </div>

      <div className="grid grid-cols-2 gap-1.5 px-2.5 py-1.5 bg-[#faecd6] border-b border-[#e5c9a4] shrink-0" dir="rtl">
        <button
          type="button"
          onClick={() => handleSwitchMode('furniture')}
          className={`cozy-btn font-arabic py-1.5 text-xs ${
            mode === 'furniture' ? 'cozy-btn-yellow' : ''
          }`}
        >
          🪑 أثاث البيت
        </button>
        <button
          type="button"
          onClick={() => handleSwitchMode('pet')}
          className={`cozy-btn font-arabic py-1.5 text-xs ${
            mode === 'pet' ? 'cozy-btn-yellow' : ''
          }`}
        >
          👕 هدوم {gameState.petName}
        </button>
      </div>

      <div className="relative h-36 border-b-2 border-[#dfc19a] overflow-hidden flex items-end justify-center pb-2 shrink-0">
        <div className="absolute inset-0">
          <RoomBackground equippedRoom={gameState.equippedRoom} compact />
        </div>
        {mode === 'pet' && onOpenPetSwitch && (
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onOpenPetSwitch();
            }}
            className="absolute top-2 right-2 z-20 cozy-btn cozy-btn-yellow font-arabic px-2.5 py-0.5 text-[10px] rounded-full"
          >
            🐾 غيّر صاحبك
          </button>
        )}
        <div className="relative z-10">
          <PetAvatar
            petId={gameState.petId}
            equipped={gameState.equipped}
            animation="idle"
            sizeClass="w-24 h-24"
          />
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar px-2.5 py-2 bg-[#f8e7cb] border-b border-[#dfc19a] shrink-0" dir="rtl">
        {slots.map((slot) => (
          <button
            key={slot.id}
            type="button"
            onClick={() => {
              sfx.click();
              setActiveSlot(slot.id);
            }}
            className={`cozy-btn font-arabic px-3 py-1 text-xs rounded-full flex items-center gap-1 shrink-0 ${
              activeSlot === slot.id ? 'cozy-btn-yellow' : ''
            }`}
          >
            <span>{slot.icon}</span>
            <span>{slot.labelAr}</span>
          </button>
        ))}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-2" dir="rtl">
        {ownedInSlot.length === 0 ? (
          <div className="cozy-card-soft p-5 text-center mt-2 space-y-2.5">
            <p className="text-xs font-arabic font-bold text-[#5c3920]">
              لسه مفيش حاجة هنا!
            </p>
            <button
              type="button"
              onClick={() => onOpenShop(activeSlot)}
              className="cozy-btn cozy-btn-yellow font-arabic px-4 py-2 text-xs"
            >
              🏪 روح السوق
            </button>
          </div>
        ) : (
          ownedInSlot.map((item) => {
            const isRoomItem = isRoomDecorCategory(item.category);
            const isEquipped = isRoomItem
              ? gameState.equippedRoom?.[activeSlot] === item.id
              : gameState.equipped?.[activeSlot] === item.id;

            return (
              <div
                key={item.id}
                className={`p-2.5 rounded-2xl border-2 flex items-center justify-between gap-2.5 ${
                  isEquipped
                    ? 'bg-[#fff3d1] border-[#d48817]'
                    : 'bg-[#fffaf0] border-[#dfc19a]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="bg-[#f5e3c6] border-2 border-[#cfa87b] rounded-xl p-1.5 shrink-0">
                    <ItemPixelIcon itemId={item} className="w-9 h-9" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-arabic font-extrabold text-sm text-[#3d2314] truncate">
                      {item.nameAr}
                    </p>
                    <p className="font-arabic text-[11px] text-[#6e492e] truncate">
                      {item.descAr}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onEquipItem(item)}
                  className={`cozy-btn font-arabic px-3 py-1.5 text-xs rounded-xl shrink-0 ${
                    isEquipped ? 'cozy-btn-coral' : 'cozy-btn-green'
                  }`}
                >
                  {isEquipped ? 'شيل' : 'حط'}
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
