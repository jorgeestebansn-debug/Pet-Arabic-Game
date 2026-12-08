import React, { useEffect, useMemo, useRef, useState } from 'react';
import ReactDOM from 'react-dom';
import { SHOP_ITEMS, isRoomDecorCategory } from '../data/shopItems';
import { ROOM_BACKGROUNDS } from '../data/backgrounds';
import ItemPixelIcon from './ItemPixelIcon';
import { sfx } from '../services/sfxService';

const FURNITURE_SUBTABS = [
  { id: 'all', label: '✨ الكل' },
  { id: 'furnitureLeft', label: '🛏️ سراير' },
  { id: 'window', label: '🪟 شبابيك' },
  { id: 'ceilingLamp', label: '💡 السقف' },
  { id: 'wallDecor', label: '🪴 الحيطة' },
  { id: 'rug', label: '🧶 سجاجيد' },
  { id: 'furnitureRight', label: '🏮 الركن' },
];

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
  activeBackgroundId,
  isHoveringReturn,
  onDropItemInRoom,
  onQuickPlaceItem,
  onApplyBackground,
  onEquipClothing,
  onClose,
}) {
  const [tab, setTab] = useState('furniture'); // 'furniture' | 'backgrounds' | 'clothes'
  const [furnitureSubTab, setFurnitureSubTab] = useState('all');
  const [clothesSubTab, setClothesSubTab] = useState('all');
  const [dragGhost, setDragGhost] = useState(null); // { item, clientX, clientY }
  const drawerRef = useRef(null);
  const dragRef = useRef(null);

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

  const filteredFurnitureItems = useMemo(
    () =>
      furnitureSubTab === 'all'
        ? furnitureItems
        : furnitureItems.filter((it) => it.category === furnitureSubTab),
    [furnitureItems, furnitureSubTab]
  );

  const furnitureCountsByCat = useMemo(() => {
    const counts = { all: furnitureItems.length };
    for (const it of furnitureItems) {
      counts[it.category] = (counts[it.category] || 0) + 1;
    }
    return counts;
  }, [furnitureItems]);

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
        (gameState.ownedBackgrounds || ['bg_blank_white', 'bg_cozy_wood']).includes(bg.id)
      ),
    [gameState.ownedBackgrounds]
  );

  useEffect(() => {
    const onMove = (e) => {
      const st = dragRef.current;
      if (!st) return;
      const dist = Math.hypot(e.clientX - st.startX, e.clientY - st.startY);
      const dy = st.startY - e.clientY;
      if (!st.active && (dy > 8 || dist > 12)) {
        st.active = true;
      }
      if (st.active) {
        setDragGhost({ item: st.item, clientX: e.clientX, clientY: e.clientY });
      }
    };

    const onUp = (e) => {
      const st = dragRef.current;
      if (!st) return;
      dragRef.current = null;

      if (st.active) {
        setDragGhost(null);
        const drawerTop = drawerRef.current?.getBoundingClientRect().top ?? 9999;
        if (e.clientY < drawerTop) {
          onDropItemInRoom?.(st.item, e.clientX, e.clientY);
        }
      } else {
        const dist = Math.hypot(e.clientX - st.startX, e.clientY - st.startY);
        if (dist < 8) {
          sfx.click();
          onQuickPlaceItem?.(st.item);
        }
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [onDropItemInRoom, onQuickPlaceItem]);

  const guideText = isHoveringReturn
    ? 'رجّع للصندوق 📦'
    : tab === 'furniture'
      ? 'اسحب الأثاث للأوضة'
      : tab === 'backgrounds'
        ? 'اضغط على الخلفية لتطبيقها'
        : 'اضغط للبس أو خلع القطعة';

  return (
    <>
      <div
        ref={drawerRef}
        data-chest-drawer="true"
        onClick={(e) => e.stopPropagation()}
        className={`absolute bottom-0 inset-x-0 z-40 flex flex-col bg-gradient-to-b from-[#fff9ed] to-[#f2dec0] border-t-[3px] shadow-[0_-6px_20px_rgba(45,22,8,0.28)] transition-colors ${
          isHoveringReturn
            ? 'border-[#16a34a] ring-4 ring-[#86efac]/70'
            : 'border-[#c49766]'
        }`}
        dir="rtl"
      >
        {/* Encabezado compacto sin recortes */}
        <div
          style={{ padding: '8px 10px' }}
          className="flex items-center justify-between gap-1.5 border-b border-[#dfc19a] overflow-visible shrink-0"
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

          <button
            type="button"
            onClick={() => {
              sfx.click();
              onClose?.();
            }}
            className="cozy-btn cozy-btn-green px-3 py-1 rounded-xl text-xs font-black font-arabic shrink-0"
          >
            تم ✓
          </button>
        </div>

        {/* Sub-secciones debajo de las 3 secciones principales */}
        {tab === 'furniture' && (
          <div className="flex items-center gap-1 px-2.5 pt-1.5 pb-1 overflow-x-auto border-b border-[#e8cfa9]/70 shrink-0">
            {FURNITURE_SUBTABS.map((sub) => {
              const count = furnitureCountsByCat[sub.id] || 0;
              const active = furnitureSubTab === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setFurnitureSubTab(sub.id);
                  }}
                  className={`shrink-0 px-2 py-0.5 rounded-lg text-[10px] font-black font-arabic border transition-colors ${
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
                  className={`shrink-0 px-2 py-0.5 rounded-lg text-[10px] font-black font-arabic border transition-colors ${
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

        <div className="px-3 pt-1 text-[10px] font-arabic font-bold text-[#7B4B28]">
          {guideText}
        </div>

        {/* Fila horizontal deslizable */}
        <div className="flex items-center gap-2 px-3 py-2 overflow-x-auto">
          {tab === 'furniture' &&
            (filteredFurnitureItems.length === 0 ? (
              <div className="w-full py-4 text-center text-xs font-arabic font-bold text-[#7B5A42]">
                {furnitureSubTab === 'all'
                  ? 'مفيش أثاث متاح دلوقتي — اشتري من السوق!'
                  : 'مفيش حاجة في القسم ده دلوقتي — اشتري من السوق!'}
              </div>
            ) : (
              filteredFurnitureItems.map((item) => (
                <div
                  key={item.id}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    dragRef.current = {
                      item,
                      startX: e.clientX,
                      startY: e.clientY,
                      active: false,
                    };
                  }}
                  style={{ touchAction: 'none' }}
                  className="relative shrink-0 w-[84px] h-[96px] cozy-card-soft p-1.5 flex flex-col items-center justify-between cursor-grab active:cursor-grabbing select-none"
                >
                  <span className="absolute top-1 left-1 px-1.5 rounded-full bg-[#3d2314] text-[#FFF8EB] text-[9px] font-bold">
                    x{item.available}
                  </span>
                  <div className="w-12 h-12 flex items-center justify-center pointer-events-none mt-1">
                    <ItemPixelIcon itemId={item.id} className="w-12 h-12" />
                  </div>
                  <span className="font-arabic font-bold text-[10px] text-[#3d2314] truncate w-full text-center pointer-events-none">
                    {item.nameAr}
                  </span>
                </div>
              ))
            ))}

          {tab === 'backgrounds' &&
            ownedBackgrounds.map((bg) => {
              const isApplied = activeBackgroundId === bg.id;
              return (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => {
                    sfx.correct();
                    onApplyBackground?.(bg.id);
                  }}
                  className={`relative shrink-0 w-[84px] h-[96px] cozy-card-soft p-1.5 flex flex-col items-center justify-between cursor-pointer ${
                    isApplied ? 'ring-2 ring-[#16a34a] bg-[#E8F5E9]' : ''
                  }`}
                >
                  {isApplied && (
                    <span className="absolute top-1 left-1 px-1 rounded bg-[#16a34a] text-white text-[8px] font-arabic font-bold">
                      ✓ مُطبّقة
                    </span>
                  )}
                  {bg.id === 'bg_blank_white' ? (
                    <div className="w-12 h-12 rounded-lg bg-[#FAF7F2] border border-[#dfc19a] mt-1" />
                  ) : (
                    <img
                      src={`/assets/backgrounds/${bg.id}.png`}
                      alt={bg.nameAr}
                      className="w-12 h-12 object-cover rounded-lg border border-[#dfc19a] pixelated mt-1"
                    />
                  )}
                  <span className="font-arabic font-bold text-[10px] text-[#3d2314] truncate w-full text-center">
                    {bg.nameAr}
                  </span>
                </button>
              );
            })}

          {tab === 'clothes' &&
            (filteredClothesItems.length === 0 ? (
              <div className="w-full py-4 text-center text-xs font-arabic font-bold text-[#7B5A42]">
                {clothesSubTab === 'all'
                  ? 'مفيش هدوم لسه — اشتري من السوق!'
                  : 'مفيش هدوم في القسم ده لسه — اشتري من السوق!'}
              </div>
            ) : (
              filteredClothesItems.map((item) => {
                const equipped = gameState.equipped?.[item.slot] === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      sfx.click();
                      onEquipClothing?.(item);
                    }}
                    className={`shrink-0 w-[84px] h-[96px] cozy-card-soft p-1.5 flex flex-col items-center justify-between cursor-pointer ${
                      equipped ? 'ring-2 ring-[#16a34a]' : ''
                    }`}
                  >
                    <div className="w-12 h-12 flex items-center justify-center mt-1">
                      <ItemPixelIcon itemId={item.id} className="w-12 h-12" />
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

      {/* Ghost flotante renderizado en document.body */}
      {dragGhost &&
        ReactDOM.createPortal(
          <div
            style={{
              position: 'fixed',
              left: dragGhost.clientX,
              top: dragGhost.clientY,
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'none',
              zIndex: 9999,
            }}
          >
            <ItemPixelIcon itemId={dragGhost.item.id} className="w-16 h-16 drop-shadow-lg" />
          </div>,
          document.body
        )}
    </>
  );
}
