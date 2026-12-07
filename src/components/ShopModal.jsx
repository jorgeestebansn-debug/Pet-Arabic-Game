import React, { useState } from 'react';
import {
  FURNITURE_CATEGORIES,
  PET_SHOP_CATEGORIES,
  PET_WEAR_SLOTS,
  SHOP_ITEMS,
  isRoomDecorCategory,
} from '../data/shopItems';
import { ROOM_BACKGROUNDS } from '../data/backgrounds';
import ItemPixelIcon from './ItemPixelIcon';
import PetAvatar from './PetAvatar';
import RoomBackground from './RoomBackground';
import { CoinIcon } from './CozyIcons';
import { sfx } from '../services/sfxService';
import ArabicText from './common/ArabicText';

export default function ShopModal({
  gameState,
  onBuyItem,
  onBuyBackground,
  onApplyBackground,
  onEquipItem,
  onClose,
  initialCategory = 'window',
  lockToFurniture = false,
  mode = 'default',
}) {
  const isPandaFurniture = mode === 'panda_furniture';
  const initialIsFurniture = isPandaFurniture || lockToFurniture || isRoomDecorCategory(initialCategory);
  const [storeMode, setStoreMode] = useState(initialIsFurniture ? 'furniture' : 'pet');
  const [activeCategory, setActiveCategory] = useState(
    lockToFurniture ? 'window' : initialCategory
  );
  const [previewItem, setPreviewItem] = useState(null);

  const categories =
    storeMode === 'furniture'
      ? isPandaFurniture
        ? [{ id: 'backgrounds', labelAr: 'خلفيات', icon: '🎨' }, ...FURNITURE_CATEGORIES]
        : FURNITURE_CATEGORIES
      : PET_SHOP_CATEGORIES;
  const isShowingBackgrounds =
    storeMode === 'backgrounds' || (isPandaFurniture && activeCategory === 'backgrounds');
  const items = SHOP_ITEMS.filter((it) => it.category === activeCategory);

  const previewEquippedPet = { ...gameState.equipped };
  const previewEquippedRoom = { ...(gameState.equippedRoom || {}) };

  if (previewItem) {
    if (isRoomDecorCategory(previewItem.category)) {
      previewEquippedRoom[previewItem.category] = previewItem.id;
    } else if (PET_WEAR_SLOTS.includes(previewItem.category)) {
      previewEquippedPet[previewItem.category] = previewItem.id;
    }
  }

  const handleSwitchMode = (mode) => {
    sfx.click();
    setStoreMode(mode);
    setPreviewItem(null);
    setActiveCategory(mode === 'furniture' ? 'window' : 'head');
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col cozy-card overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-3.5 py-2 bg-[#f5dfc0] border-b-2 border-[#dfc19a] shrink-0" dir="rtl">
        <div>
          {isPandaFurniture ? (
            <ArabicText
              ar="🪑 مفروشات البيت"
              translit="Mafrooshat el-beit"
              es="Muebles del hogar"
              en="Home Furniture"
              variant="header"
            />
          ) : lockToFurniture ? (
            <ArabicText
              ar="🌱 زينة البيت"
              translit="Zeenet el-beit"
              es="Decoración del hogar"
              en="Home Decor"
              variant="header"
            />
          ) : storeMode === 'furniture' ? (
            <ArabicText
              ar="🪑 معرض الأثاث"
              translit="Ma'rad el-asas"
              es="Galería de muebles"
              en="Furniture Gallery"
              variant="header"
            />
          ) : (
            <ArabicText
              ar="🏪 السوق المصري"
              translit="Es-soo' el-masri"
              es="Mercado egipcio"
              en="Egyptian Market"
              variant="header"
            />
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            sfx.click();
            onClose();
          }}
          className="cozy-btn font-arabic px-2.5 py-1 text-xs rounded-xl"
        >
          <ArabicText ar="✕ رجوع" translit="Rogoo'" es="Volver" en="Back" variant="button" />
        </button>
      </div>

      {!lockToFurniture && !isPandaFurniture && (
        <div className="grid grid-cols-3 gap-1.5 px-3 py-2 bg-[#faecd5] border-b border-[#dfc19a] shrink-0" dir="rtl">
          <button
            type="button"
            onClick={() => handleSwitchMode('pet')}
            className={`py-1.5 rounded-xl text-xs font-black font-arabic border-2 ${
              storeMode === 'pet'
                ? 'bg-[#ffd04d] border-[#8A5A2B] text-[#3d2314]'
                : 'bg-[#fffaf0] border-[#dfc19a] text-[#6e492e]'
            }`}
          >
            👕 هدوم وأكل
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('furniture')}
            className={`py-1.5 rounded-xl text-xs font-black font-arabic border-2 ${
              storeMode === 'furniture'
                ? 'bg-[#ffd04d] border-[#8A5A2B] text-[#3d2314]'
                : 'bg-[#fffaf0] border-[#dfc19a] text-[#6e492e]'
            }`}
          >
            🪑 أثاث
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('backgrounds')}
            className={`py-1.5 rounded-xl text-xs font-black font-arabic border-2 ${
              storeMode === 'backgrounds'
                ? 'bg-[#ffd04d] border-[#8A5A2B] text-[#3d2314]'
                : 'bg-[#fffaf0] border-[#dfc19a] text-[#6e492e]'
            }`}
          >
            🎨 خلفيات
          </button>
        </div>
      )}

      {storeMode === 'backgrounds' && (
        <div className="flex-1 min-h-0 overflow-y-auto p-2.5 grid grid-cols-2 gap-2" dir="rtl">
          {ROOM_BACKGROUNDS.map((bg) => {
            const owned = (gameState.ownedBackgrounds || ['bg_cozy_wood']).includes(bg.id);
            const unlocked = gameState.level >= bg.unlockLevel;
            const canAfford = gameState.coins >= bg.price;

            return (
              <div
                key={bg.id}
                className="cozy-card-soft p-2 flex flex-col justify-between gap-1.5"
              >
                <img
                  src={`/assets/backgrounds/${bg.id}.png?v=3`}
                  alt={bg.nameAr}
                  className="w-full aspect-video object-cover rounded-xl border border-[#dfc19a]"
                />
                <ArabicText
                  ar={bg.nameAr}
                  translit={bg.translit}
                  es={bg.descEs}
                  en={bg.descEn}
                  variant="card"
                />
                {!unlocked ? (
                  <span className="text-[10px] font-arabic font-bold text-[#991b1b]">
                    🔒 مستوى {bg.unlockLevel}
                  </span>
                ) : owned ? (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.correct();
                      onApplyBackground?.(bg.id);
                    }}
                    className="cozy-btn cozy-btn-green py-1 text-[11px] font-black font-arabic rounded-xl"
                  >
                    مملوك ✓ (استخدمها)
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => {
                      sfx.coin();
                      onBuyBackground?.(bg);
                    }}
                    className="cozy-btn cozy-btn-yellow py-1 text-[11px] font-black font-arabic rounded-xl disabled:opacity-50"
                  >
                    اشتري ({bg.price} جنيه)
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {storeMode === 'furniture' ? (
        !isPandaFurniture && (
          <div className="relative h-36 border-b-2 border-[#dfc19a] overflow-hidden flex items-end justify-center pb-2 shrink-0">
            <div className="absolute inset-0">
              <RoomBackground equippedRoom={previewEquippedRoom} compact />
            </div>
            {previewItem && (
              <div className="absolute bottom-1.5 right-2 z-20 cozy-pill px-2.5 py-0.5 text-[11px] font-arabic font-bold" dir="rtl">
                ✨ {previewItem.nameAr}
              </div>
            )}
            <div className="relative z-10">
              <PetAvatar
                petId={gameState.petId}
                equipped={previewEquippedPet}
                animation="idle"
                sizeClass="w-20 h-20"
              />
            </div>
          </div>
        )
      ) : (
        <div className="bg-[#fdf3e1] border-b-2 border-[#dfc19a] px-3 py-2 flex items-center gap-3 shrink-0" dir="rtl">
          <div className="bg-gradient-to-b from-[#cdeaff] to-[#a4d4fa] border-2 border-[#c89f70] rounded-2xl p-1 shrink-0">
            <PetAvatar
              petId={gameState.petId}
              equipped={previewEquippedPet}
              animation="happy"
              sizeClass="w-20 h-20"
            />
          </div>
          <div className="flex-1 min-w-0">
            <span className="font-arabic font-bold text-xs text-[#8a4f24] block">
              القياس • {gameState.petName}
            </span>
            {previewItem ? (
              <>
                <p className="font-arabic text-base font-extrabold text-[#3d2314] truncate">
                  {previewItem.nameAr}
                </p>
                <p className="font-arabic text-[11px] text-[#6e492e] leading-snug">
                  {previewItem.descAr}
                </p>
              </>
            ) : (
              <p className="font-arabic text-xs text-[#6e492e] mt-0.5">
                دوس على أي حاجة عشان تجربها!
              </p>
            )}
          </div>
        </div>
      )}

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar px-2.5 py-2 bg-[#f8e7cb] border-b border-[#dfc19a] shrink-0" dir="rtl">
        {categories.map((cat) => {
          const active = cat.id === activeCategory;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                sfx.click();
                setActiveCategory(cat.id);
                setPreviewItem(null);
              }}
              className={`cozy-btn font-arabic px-3 py-1 text-xs rounded-full flex items-center gap-1 shrink-0 ${
                active ? 'cozy-btn-yellow' : ''
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.labelAr}</span>
            </button>
          );
        })}
      </div>

      {isShowingBackgrounds && storeMode !== 'backgrounds' ? (
        <div className="flex-1 min-h-0 overflow-y-auto p-2.5 grid grid-cols-2 gap-2" dir="rtl">
          {ROOM_BACKGROUNDS.map((bg) => {
            const owned = (gameState.ownedBackgrounds || ['bg_cozy_wood']).includes(bg.id);
            const unlocked = gameState.level >= bg.unlockLevel;
            const canAfford = gameState.coins >= bg.price;

            return (
              <div
                key={bg.id}
                className="cozy-card-soft p-2 flex flex-col justify-between gap-1.5"
              >
                <img
                  src={`/assets/backgrounds/${bg.id}.png?v=3`}
                  alt={bg.nameAr}
                  className="w-full aspect-video object-cover rounded-xl border border-[#dfc19a]"
                />
                <ArabicText
                  ar={bg.nameAr}
                  translit={bg.translit}
                  es={bg.descEs}
                  en={bg.descEn}
                  variant="card"
                />
                {!unlocked ? (
                  <span className="text-[10px] font-arabic font-bold text-[#8a6a4b] text-center py-1">
                    🔒 مستوى {bg.unlockLevel}
                  </span>
                ) : owned ? (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      onApplyBackground?.(bg.id);
                    }}
                    className="cozy-btn cozy-btn-green py-1 text-[11px] font-arabic font-bold"
                  >
                    ✓ طبّقها في الأوضة
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => {
                      if (!canAfford) return;
                      sfx.coin();
                      onBuyBackground?.(bg);
                    }}
                    className={`cozy-btn py-1 text-[11px] font-arabic font-bold flex items-center justify-center gap-1 ${
                      canAfford ? 'cozy-btn-yellow' : 'opacity-50'
                    }`}
                  >
                    <span>🪙 {bg.price}</span>
                    <span>اشتري</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ) : (
      <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-2" dir="rtl">
        {items.map((item) => {
          const isFood = item.category === 'food';
          const isRoomItem = isRoomDecorCategory(item.category);
          const owned = !isFood && gameState.ownedItems.includes(item.id);
          const foodQty = isFood ? gameState.foodInventory?.[item.id] || 0 : 0;
          const locked = item.unlockLevel > gameState.level;
          const canAfford = gameState.coins >= item.price;
          const isEquipped = isRoomItem
            ? gameState.equippedRoom?.[item.category] === item.id
            : !isFood && gameState.equipped?.[item.category] === item.id;

          return (
            <div
              key={item.id}
              onClick={() => setPreviewItem(item)}
              className={`p-2.5 rounded-2xl border-2 flex items-center gap-2.5 transition cursor-pointer ${
                locked
                  ? 'bg-[#efe0c9]/70 border-[#d6b892] opacity-70'
                  : previewItem?.id === item.id
                    ? 'bg-[#fff3d1] border-[#d48817] shadow-sm'
                    : 'bg-[#fffaf0] border-[#dfc19a]'
              }`}
            >
              <div className="bg-[#f5e3c6] border-2 border-[#cfa87b] rounded-xl p-1.5 shrink-0 flex items-center justify-center">
                <ItemPixelIcon itemId={item} className="w-10 h-10" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-arabic font-extrabold text-sm text-[#3d2314] truncate">
                    {item.nameAr}
                  </h3>
                  {isFood && foodQty > 0 && (
                    <span className="text-[10px] font-bold bg-[#dcfce7] border border-[#86efac] text-[#166534] px-1.5 rounded-full">
                      x{foodQty}
                    </span>
                  )}
                </div>
                {isFood ? (
                  <p className="text-[10px] font-bold text-[#2e7d32] mt-0.5">
                    +{item.hungerGain}🍲 +{item.energyGain}⚡
                  </p>
                ) : (
                  <p className="font-arabic text-[11px] text-[#6e492e] line-clamp-1 mt-0.5">
                    {item.descAr}
                  </p>
                )}
              </div>

              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <span className="flex items-center gap-1 font-arabic font-bold text-xs text-[#5a3214]">
                  <CoinIcon className="w-4 h-4" />
                  <span>{item.price}</span>
                </span>

                {locked ? (
                  <span className="font-arabic text-[10px] font-bold text-[#991b1b] bg-[#fee2e2] border border-[#fca5a5] px-2 py-0.5 rounded-full">
                    🔒 مستوى {item.unlockLevel}
                  </span>
                ) : owned ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEquipItem(item);
                    }}
                    className={`cozy-btn font-arabic px-2.5 py-1 text-xs rounded-xl ${
                      isEquipped ? 'cozy-btn-coral' : 'cozy-btn-yellow'
                    }`}
                  >
                    {isEquipped ? 'شيل' : 'حط'}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={(e) => {
                      e.stopPropagation();
                      onBuyItem(item);
                    }}
                    className="cozy-btn cozy-btn-green font-arabic px-3 py-1 text-xs rounded-xl"
                  >
                    {canAfford ? (isFood ? '+١' : 'اشتري') : 'ناقص 🪙'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
}
