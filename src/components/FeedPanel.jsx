import React from 'react';
import { SHOP_ITEMS } from '../data/shopItems';
import { FRUIT_CATALOG } from '../data/fruitCatalog';
import ItemPixelIcon from './ItemPixelIcon';
import PetAvatar from './PetAvatar';
import VoicePracticeBar from './VoicePracticeBar';
import { sfx } from '../services/sfxService';

export default function FeedPanel({
  gameState,
  activeRoomDialogue,
  activeRoomAnim,
  onFeedPet,
  onOpenFoodShop,
  onOpenChat,
  onOpenPetSwitch,
  onAskAboutText,
}) {
  const foods = [...SHOP_ITEMS.filter((it) => it.category === 'food'), ...FRUIT_CATALOG];
  const ownedFoods = foods.filter((f) => (gameState.foodInventory?.[f.id] || 0) > 0);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3" dir="rtl">
      <div className="cozy-card-soft p-3 flex items-center gap-3">
        <div className="flex flex-col items-center gap-1 shrink-0">
          <div className="bg-gradient-to-b from-[#cdeaff] to-[#a6d6fa] border-2 border-[#c89f70] rounded-2xl p-1.5">
            <PetAvatar
              petId={gameState.petId}
              equipped={gameState.equipped}
              animation={activeRoomAnim || 'idle'}
              sizeClass="w-20 h-20"
            />
          </div>
          {onOpenPetSwitch && (
            <button
              type="button"
              onClick={() => {
                sfx.click();
                onOpenPetSwitch();
              }}
              className="cozy-btn cozy-btn-yellow font-arabic px-2 py-0.5 text-[10px] rounded-full"
            >
              🐾 غيّر
            </button>
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-2 text-xs font-arabic">
          <div>
            <div className="flex justify-between font-bold text-[#3d2314]">
              <span>🍲 الشبع</span>
              <span>{Math.round(gameState.stats.hunger)}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-[#dcc3a4] overflow-hidden mt-0.5">
              <div
                className="h-full bg-[#4ade80] rounded-full transition-all"
                style={{ width: `${gameState.stats.hunger}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between font-bold text-[#3d2314]">
              <span>💛 السعادة</span>
              <span>{Math.round(gameState.stats.happiness)}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-[#dcc3a4] overflow-hidden mt-0.5">
              <div
                className="h-full bg-[#fbbf24] rounded-full transition-all"
                style={{ width: `${gameState.stats.happiness}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between font-bold text-[#3d2314]">
              <span>⚡ الطاقة</span>
              <span>{Math.round(gameState.stats.energy)}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-[#dcc3a4] overflow-hidden mt-0.5">
              <div
                className="h-full bg-[#38bdf8] rounded-full transition-all"
                style={{ width: `${gameState.stats.energy}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {activeRoomDialogue && (
        <div className="cozy-card-soft p-2.5 space-y-1.5">
          <p className="font-arabic text-base font-extrabold text-[#3d2314]">
            {activeRoomDialogue.arabic}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1">
            <VoicePracticeBar arabic={activeRoomDialogue.arabic} compact />
            <div className="flex items-center gap-1">
              {onAskAboutText && (
                <button
                  type="button"
                  onClick={() => onAskAboutText(activeRoomDialogue.arabic)}
                  className="cozy-btn font-arabic px-2 py-0.5 text-[11px] rounded-full"
                >
                  ❓ معناها إيه؟
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  onOpenChat?.();
                }}
                className="cozy-btn cozy-btn-yellow font-arabic px-2.5 py-0.5 text-[11px] rounded-full"
              >
                💬 اسألني
              </button>
            </div>
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-arabic font-extrabold text-xs text-[#3d2314]">
            🍲 الأكل المصري بتاعنا
          </h3>
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onOpenFoodShop();
            }}
            className="cozy-btn cozy-btn-yellow font-arabic px-2.5 py-0.5 text-[11px] rounded-full"
          >
            + اشتري أكل
          </button>
        </div>

        {ownedFoods.length === 0 ? (
          <div className="cozy-card-soft p-4 text-center space-y-2">
            <p className="text-xs font-arabic text-[#5c3920] font-bold">
              التلاجة فاضية! اشتري كشري أو طعمية أو فول من السوق.
            </p>
            <button
              type="button"
              onClick={onOpenFoodShop}
              className="cozy-btn cozy-btn-green font-arabic px-4 py-1.5 text-xs"
            >
              🏪 روح للأكل
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {ownedFoods.map((food) => {
              const qty = gameState.foodInventory?.[food.id] || 0;
              return (
                <button
                  key={food.id}
                  type="button"
                  onClick={() => onFeedPet(food)}
                  className="cozy-btn p-2.5 flex items-center gap-2 text-right relative"
                >
                  <span className="absolute top-1.5 left-2 bg-[#ffd04d] text-[#4a2810] border border-[#c98317] rounded-full text-[10px] font-bold px-1.5">
                    x{qty}
                  </span>
                  {food.image ? (
                    <img
                      src={food.image}
                      alt={food.nameAr}
                      className="w-10 h-10 object-contain shrink-0 drop-shadow-sm"
                    />
                  ) : (
                    <ItemPixelIcon itemId={food} className="w-10 h-10 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="font-arabic text-xs font-extrabold text-[#3d2314] truncate">
                      {food.nameAr}
                    </p>
                    <p className="text-[10px] text-[#2e7d32] font-bold">
                      +{food.hungerGain}🍲 +{food.energyGain}⚡
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
