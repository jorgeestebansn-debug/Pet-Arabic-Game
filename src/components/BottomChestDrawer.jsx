import React, { useEffect, useMemo, useState } from 'react';
import { SHOP_ITEMS, isRoomDecorCategory } from '../data/shopItems';
import { ROOM_BACKGROUNDS } from '../data/backgrounds';
import { getCompatibleSlotsForItem } from '../data/roomsConfig';
import ItemPixelIcon from './ItemPixelIcon';
import { sfx } from '../services/sfxService';

const CLOTHES_SUBTABS = [
  { id: 'all', label: '✨ الكل' },
  { id: 'head', label: '🧢 الراس' },
  { id: 'torso', label: '👕 الهدوم' },
  { id: 'legs', label: '🩳 البنطلون' },
  { id: 'feet', label: '👟 الكوتشي' },
  { id: 'eyes', label: '👓 العيون' },
  { id: 'neck', label: '🧣 الرقبة' },
  { id: 'back', label: '🎒 الضهر' },
  { id: 'extra', label: '⭐ إكسسوار' },
];

export default function BottomChestDrawer({
  gameState,
  activeRoom,
  roomConfig,
  selectedSlotId,
  onSelectSlot,
  initialTab = 'furniture',
  onEquipRoomSlot,
  onQuickBuyAndEquip,
  onApplyBackground,
  onEquipClothing,
  onClose,
}) {
  const [tab, setTab] = useState(initialTab); // 'furniture' | 'backgrounds' | 'clothes'
  const [clothesSubTab, setClothesSubTab] = useState('all');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const ownedIds = gameState.ownedItems || [];
  const roomSlots = activeRoom?.slots || {};
  const activeSlotId =
    selectedSlotId && roomConfig.slots.some((s) => s.id === selectedSlotId)
      ? selectedSlotId
      : roomConfig.slots[0]?.id;
  const activeSlotDef = roomConfig.slots.find((s) => s.id === activeSlotId) || roomConfig.slots[0];
  const equippedInActiveSlot = activeSlotId ? roomSlots[activeSlotId] : null;

  // Ítems compatibles con la ranura seleccionada (propios primero, luego comprables)
  const slotCatalogItems = useMemo(() => {
    if (!activeSlotId) return [];
    const compatible = SHOP_ITEMS.filter(
      (it) => isRoomDecorCategory(it.category) && getCompatibleSlotsForItem(it).includes(activeSlotId)
    );
    const ownedList = compatible.filter((it) => ownedIds.includes(it.id));
    const buyableList = compatible.filter((it) => !ownedIds.includes(it.id));
    return [
      ...ownedList.map((it) => ({ ...it, owned: true })),
      ...buyableList.map((it) => ({ ...it, owned: false })),
    ];
  }, [activeSlotId, ownedIds]);

  const clothesItems = useMemo(
    () =>
      SHOP_ITEMS.filter(
        (it) => !isRoomDecorCategory(it.category) && it.category !== 'food' && ownedIds.includes(it.id)
      ),
    [ownedIds]
  );

  const filteredClothesItems = useMemo(
    () =>
      clothesSubTab === 'all'
        ? clothesItems
        : clothesItems.filter((it) => it.category === clothesSubTab),
    [clothesItems, clothesSubTab]
  );

  const clothesCountsByCat = useMemo(() => {
    const counts = { all: clothesItems.length };
    for (const it of clothesItems) {
      counts[it.category] = (counts[it.category] || 0) + 1;
    }
    return counts;
  }, [clothesItems]);

  const ownedBackgrounds = useMemo(
    () =>
      ROOM_BACKGROUNDS.filter((bg) =>
        (gameState.ownedBackgrounds || ['bg_cozy_wood']).includes(bg.id)
      ),
    [gameState.ownedBackgrounds]
  );

  const guideText =
    tab === 'furniture'
      ? `دوس على قطعة عشان تتحط في: ${activeSlotDef?.icon || ''} ${activeSlotDef?.labelAr || ''} (${roomConfig.nameAr})`
      : tab === 'backgrounds'
        ? `اضغط على الخلفية لتطبيقها في ${roomConfig.nameAr}`
        : 'اضغط للبس أو خلع القطعة';

  return (
    <div
      data-chest-drawer="true"
      onClick={(e) => e.stopPropagation()}
      className="absolute bottom-0 inset-x-0 z-40 flex flex-col bg-gradient-to-b from-[#fff9ed] to-[#f2dec0] border-t-[3px] border-[#c49766] shadow-[0_-6px_20px_rgba(45,22,8,0.28)]"
      dir="rtl"
    >
      {/* Encabezado compacto */}
      <div
        style={{ padding: '8px 10px' }}
        className="flex items-center justify-between gap-1.5 border-b border-[#dfc19a] shrink-0"
      >
        <div className="flex items-center gap-1">
          {[
            { id: 'furniture', label: '🪑 أثاث' },
            { id: 'backgrounds', label: '🎨 خلفيات' },
            { id: 'clothes', label: '👕 هدوم' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                sfx.click();
                setTab(t.id);
              }}
              className={`ui-press px-2.5 py-1 rounded-xl text-[11px] font-black font-arabic border cursor-pointer ${
                tab === t.id
                  ? 'bg-[#ffd04d] border-[#8A5A2B] text-[#3d2314]'
                  : 'bg-[#fffaf0] border-[#dfc19a] text-[#6e492e]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            sfx.click();
            onClose?.();
          }}
          className="cozy-btn cozy-btn-green px-3 py-1 rounded-xl text-xs font-black font-arabic shrink-0 cursor-pointer"
        >
          تم ✓
        </button>
      </div>

      {/* Sub-pestañas: 6 ranuras fijas de la habitación actual */}
      {tab === 'furniture' && (
        <div className="flex items-center gap-1 px-2.5 pt-1.5 pb-1 overflow-x-auto border-b border-[#e8cfa9]/70 shrink-0">
          {roomConfig.slots.map((slot) => {
            const active = activeSlotId === slot.id;
            const hasItem = Boolean(roomSlots[slot.id]);
            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => {
                  sfx.click();
                  onSelectSlot?.(slot.id);
                }}
                className={`ui-press shrink-0 px-2 py-0.5 rounded-lg text-[10px] font-black font-arabic border flex items-center gap-1 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#8A5A2B] border-[#5E3716] text-[#FFF8EB]'
                    : 'bg-[#fffaf0]/90 border-[#dfc19a] text-[#6e492e]'
                }`}
              >
                <span>{slot.icon}</span>
                <span>{slot.labelAr}</span>
                {hasItem && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      active ? 'bg-[#86efac]' : 'bg-[#16a34a]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Sub-pestañas de ropa */}
      {tab === 'clothes' && (
        <div className="flex items-center gap-1 px-2.5 pt-1.5 pb-1 overflow-x-auto border-b border-[#e8cfa9]/70 shrink-0">
          {CLOTHES_SUBTABS.map((sub) => {
            const count = clothesCountsByCat[sub.id] || 0;
            const active = clothesSubTab === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => {
                  sfx.click();
                  setClothesSubTab(sub.id);
                }}
                className={`shrink-0 px-2 py-0.5 rounded-lg text-[10px] font-black font-arabic border cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#8A5A2B] border-[#5E3716] text-[#FFF8EB]'
                    : 'bg-[#fffaf0]/90 border-[#dfc19a] text-[#6e492e]'
                }`}
              >
                {sub.label}
                {count > 0 && (
                  <span
                    className={`mr-1 text-[9px] font-bold ${
                      active ? 'text-[#ffd04d]' : 'text-[#9a6b3f]'
                    }`}
                  >
                    ({count})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <div className="px-3 pt-1 text-[10px] font-arabic font-bold text-[#7B4B28] truncate">
        {guideText}
      </div>

      {/* Fila horizontal deslizable */}
      <div className="flex items-center gap-2 px-3 py-2 overflow-x-auto">
        {tab === 'furniture' && (
          <>
            {equippedInActiveSlot && (
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  onEquipRoomSlot?.(activeRoom.id, activeSlotId, null);
                }}
                className="ui-press shrink-0 w-[76px] h-[98px] cozy-card-soft p-1.5 flex flex-col items-center justify-center gap-1 cursor-pointer border-[#e0a2a2] bg-[#fff5f5]"
              >
                <span className="text-xl text-[#991b1b]">✕</span>
                <span className="font-arabic font-black text-[10px] text-[#991b1b]">
                  شيل
                </span>
              </button>
            )}

            {slotCatalogItems.length === 0 ? (
              <div className="w-full py-4 text-center text-xs font-arabic font-bold text-[#7B5A42]">
                مفيش حاجة للخانة دي دلوقتي
              </div>
            ) : (
              slotCatalogItems.map((item) => {
                const isEquippedHere = equippedInActiveSlot === item.id;
                const canAfford = (gameState.coins || 0) >= item.price;

                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!item.owned && !canAfford}
                    onClick={() => {
                      if (item.owned) {
                        sfx.equip();
                        onEquipRoomSlot?.(
                          activeRoom.id,
                          activeSlotId,
                          isEquippedHere ? null : item.id
                        );
                      } else if (canAfford) {
                        sfx.coin();
                        onQuickBuyAndEquip?.(activeRoom.id, activeSlotId, item);
                      }
                    }}
                    className={`ui-press relative shrink-0 w-[86px] h-[98px] cozy-card-soft p-1.5 flex flex-col items-center justify-between cursor-pointer select-none ${
                      isEquippedHere
                        ? 'ring-2 ring-[#16a34a] bg-[#E8F5E9]'
                        : !item.owned && !canAfford
                          ? 'opacity-55 cursor-not-allowed'
                          : ''
                    }`}
                  >
                    {isEquippedHere && (
                      <span className="absolute top-1 left-1 px-1 rounded bg-[#16a34a] text-white text-[8px] font-arabic font-bold">
                        ✓ محطوط
                      </span>
                    )}
                    {!item.owned && (
                      <span className="absolute top-1 left-1 px-1.5 rounded-full bg-[#ffd04d] border border-[#8A5A2B] text-[#3d2314] text-[8.5px] font-black">
                        🪙 {item.price}
                      </span>
                    )}
                    <div className="w-12 h-12 flex items-center justify-center pointer-events-none mt-2">
                      <ItemPixelIcon itemId={item} className="w-12 h-12" />
                    </div>
                    <span className="font-arabic font-bold text-[9.5px] text-[#3d2314] truncate w-full text-center pointer-events-none">
                      {item.nameAr}
                    </span>
                  </button>
                );
              })
            )}
          </>
        )}

        {tab === 'backgrounds' &&
          ownedBackgrounds.map((bg) => {
            const isApplied = activeRoom?.backgroundId === bg.id;
            return (
              <button
                key={bg.id}
                type="button"
                onClick={() => {
                  sfx.correct();
                  onApplyBackground?.(bg.id);
                }}
                className={`ui-press relative shrink-0 w-[84px] h-[96px] cozy-card-soft p-1.5 flex flex-col items-center justify-between cursor-pointer ${
                  isApplied ? 'ring-2 ring-[#16a34a] bg-[#E8F5E9]' : ''
                }`}
              >
                {isApplied && (
                  <span className="absolute top-1 left-1 px-1 rounded bg-[#16a34a] text-white text-[8px] font-arabic font-bold">
                    ✓ مُطبّقة
                  </span>
                )}
                <img
                  src={`/assets/backgrounds/${bg.id}.png`}
                  alt={bg.nameAr}
                  className="w-12 h-12 object-cover rounded-lg border border-[#dfc19a] mt-1"
                />
                <span className="font-arabic font-bold text-[10px] text-[#3d2314] truncate w-full text-center">
                  {bg.nameAr}
                </span>
              </button>
            );
          })}

        {tab === 'clothes' &&
          (clothesItems.length === 0 ? (
            <div className="w-full py-4 text-center text-xs font-arabic font-bold text-[#7B5A42]">
              مفيش هدوم لسه — اشتري من السوق!
            </div>
          ) : (
            filteredClothesItems.map((item) => {
              const equipped = gameState.equipped?.[item.category] === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    sfx.click();
                    onEquipClothing?.(item);
                  }}
                  className={`ui-press relative shrink-0 w-[84px] h-[96px] cozy-card-soft p-1.5 flex flex-col items-center justify-between cursor-pointer ${
                    equipped ? 'ring-2 ring-[#16a34a] bg-[#E8F5E9]' : ''
                  }`}
                >
                  {equipped && (
                    <span className="absolute top-1 left-1 px-1 rounded bg-[#16a34a] text-white text-[8px] font-arabic font-bold">
                      ✓ لابس
                    </span>
                  )}
                  <div className="w-12 h-12 flex items-center justify-center mt-1">
                    <ItemPixelIcon itemId={item} className="w-12 h-12" />
                  </div>
                  <span className="font-arabic font-bold text-[10px] text-[#3d2314] truncate w-full text-center">
                    {item.nameAr}
                  </span>
                </button>
              );
            })
          ))}
      </div>
    </div>
  );
}
