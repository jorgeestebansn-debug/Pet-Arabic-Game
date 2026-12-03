import React, { useMemo, useRef, useState } from 'react';
import { SHOP_ITEMS, isRoomDecorCategory } from '../data/shopItems';
import { ROOM_BACKGROUNDS } from '../data/backgrounds';
import ItemPixelIcon from './ItemPixelIcon';
import { sfx } from '../services/sfxService';

export default function BottomChestDrawer({
  gameState,
  isHoveringReturn,
  onStartDragFromChest,
  onQuickPlaceItem,
  onApplyBackground,
  onEquipClothing,
  onClose,
}) {
  const [tab, setTab] = useState('furniture'); // 'furniture' | 'backgrounds' | 'clothes'
  const drawerRef = useRef(null);
  const dragStartRef = useRef(null);

  const ownedIds = gameState.ownedItems || [];
  const allPlacedIds = useMemo(() => {
    const counts = {};
    for (const r of gameState.houseRooms || []) {
      for (const p of r.placedItems || []) {
        counts[p.itemId] = (counts[p.itemId] || 0) + 1;
      }
    }
    return counts;
  }, [gameState.houseRooms]);

  const furnitureItems = useMemo(() => {
    const ownedCounts = {};
    for (const id of ownedIds) {
      ownedCounts[id] = (ownedCounts[id] || 0) + 1;
    }
    return SHOP_ITEMS.filter((it) => isRoomDecorCategory(it.category) && ownedCounts[it.id] > 0)
      .map((it) => ({
        ...it,
        available: Math.max(0, (ownedCounts[it.id] || 0) - (allPlacedIds[it.id] || 0)),
      }))
      .filter((it) => it.available > 0);
  }, [ownedIds, allPlacedIds]);

  const clothesItems = useMemo(
    () => SHOP_ITEMS.filter((it) => !isRoomDecorCategory(it.category) && it.category !== 'food' && ownedIds.includes(it.id)),
    [ownedIds]
  );

  const ownedBackgrounds = useMemo(
    () =>
      ROOM_BACKGROUNDS.filter((bg) =>
        (gameState.ownedBackgrounds || ['bg_blank_white', 'bg_cozy_wood']).includes(bg.id)
      ),
    [gameState.ownedBackgrounds]
  );

  const handlePointerDownItem = (e, item) => {
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      item,
      started: false,
      time: Date.now(),
    };
  };

  const handlePointerMoveItem = (e) => {
    const st = dragStartRef.current;
    if (!st || st.started) return;
    const dy = st.y - e.clientY;
    const dx = Math.abs(e.clientX - st.x);
    const drawerTop = drawerRef.current?.getBoundingClientRect().top ?? 9999;

    if (e.clientY < drawerTop - 4 || (dy > 16 && dy > dx)) {
      st.started = true;
      onStartDragFromChest?.(st.item, e.clientX, e.clientY);
      dragStartRef.current = null;
    }
  };

  const handlePointerUpItem = (e, item) => {
    const st = dragStartRef.current;
    dragStartRef.current = null;
    if (st && !st.started) {
      const dist = Math.hypot(e.clientX - st.x, e.clientY - st.y);
      if (dist < 10) {
        sfx.click();
        onQuickPlaceItem?.(item);
      }
    }
  };

  return (
    <div
      ref={drawerRef}
      data-chest-drawer="true"
      onClick={(e) => e.stopPropagation()}
      onPointerMove={handlePointerMoveItem}
      className={`absolute bottom-0 inset-x-0 z-40 h-[28%] min-h-[175px] max-h-[240px] flex flex-col bg-gradient-to-b from-[#fff9ed] to-[#f2dec0] border-t-[3px] shadow-[0_-6px_20px_rgba(45,22,8,0.28)] transition-colors ${
        isHoveringReturn
          ? 'border-[#16a34a] ring-4 ring-[#86efac]/70'
          : 'border-[#c49766]'
      }`}
      dir="rtl"
    >
      {/* Encabezado compacto */}
      <div className="flex items-center justify-between gap-1.5 px-3 py-1.5 border-b border-[#dfc19a] shrink-0">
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
              className={`px-2.5 py-1 rounded-xl text-[11px] font-black font-arabic border ${
                tab === t.id
                  ? 'bg-[#ffd04d] border-[#8A5A2B] text-[#3d2314]'
                  : 'bg-[#fffaf0] border-[#dfc19a] text-[#6e492e]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <span className="text-[10px] font-arabic font-bold text-[#7B4B28] hidden sm:inline">
          {isHoveringReturn ? 'رجّع للصندوق 📦' : 'اسحب الأثاث للأوضة'}
        </span>

        <button
          type="button"
          onClick={() => {
            sfx.click();
            onClose?.();
          }}
          className="cozy-btn cozy-btn-green px-3 py-1 rounded-xl text-xs font-black font-arabic"
        >
          تم ✓
        </button>
      </div>

      {/* Fila horizontal deslizable */}
      <div className="flex-1 min-h-0 flex items-center gap-2.5 px-3 overflow-x-auto">
        {tab === 'furniture' &&
          (furnitureItems.length === 0 ? (
            <div className="w-full text-center text-xs font-arabic font-bold text-[#7B5A42]">
              مفيش أثاث متاح دلوقتي — اشتري من السوق!
            </div>
          ) : (
            furnitureItems.map((item) => (
              <div
                key={item.id}
                onPointerDown={(e) => handlePointerDownItem(e, item)}
                onPointerUp={(e) => handlePointerUpItem(e, item)}
                style={{ touchAction: 'pan-x' }}
                className="relative shrink-0 w-20 h-24 cozy-card-soft p-1.5 flex flex-col items-center justify-between cursor-grab active:cursor-grabbing select-none"
              >
                <span className="absolute top-1 left-1 px-1.5 rounded-full bg-[#3d2314] text-[#FFF8EB] text-[9px] font-bold">
                  x{item.available}
                </span>
                <div className="w-12 h-12 flex items-center justify-center pointer-events-none">
                  <ItemPixelIcon item={item} size={46} />
                </div>
                <span className="font-arabic font-bold text-[10px] text-[#3d2314] truncate w-full text-center pointer-events-none">
                  {item.nameAr}
                </span>
              </div>
            ))
          ))}

        {tab === 'backgrounds' &&
          ownedBackgrounds.map((bg) => (
            <button
              key={bg.id}
              type="button"
              onClick={() => {
                sfx.correct();
                onApplyBackground?.(bg.id);
              }}
              className="shrink-0 w-20 h-24 cozy-card-soft p-1.5 flex flex-col items-center justify-between cursor-pointer"
            >
              {bg.id === 'bg_blank_white' ? (
                <div className="w-14 h-14 rounded-lg bg-[#FAF7F2] border border-[#dfc19a]" />
              ) : (
                <img
                  src={`/assets/backgrounds/${bg.id}.png`}
                  alt={bg.nameAr}
                  className="w-14 h-14 object-cover rounded-lg border border-[#dfc19a] pixelated"
                />
              )}
              <span className="font-arabic font-bold text-[10px] text-[#3d2314] truncate w-full text-center">
                {bg.nameAr}
              </span>
            </button>
          ))}

        {tab === 'clothes' &&
          (clothesItems.length === 0 ? (
            <div className="w-full text-center text-xs font-arabic font-bold text-[#7B5A42]">
              مفيش هدوم لسه — اشتري من السوق!
            </div>
          ) : (
            clothesItems.map((item) => {
              const equipped = gameState.equipped?.[item.slot] === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    sfx.click();
                    onEquipClothing?.(item);
                  }}
                  className={`shrink-0 w-20 h-24 cozy-card-soft p-1.5 flex flex-col items-center justify-between cursor-pointer ${
                    equipped ? 'ring-2 ring-[#16a34a]' : ''
                  }`}
                >
                  <div className="w-12 h-12 flex items-center justify-center">
                    <ItemPixelIcon item={item} size={44} />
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
