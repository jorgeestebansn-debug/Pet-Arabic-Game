import React, { useState } from 'react';
import { HOUSE_SLOTS } from '../data/houseExpansion';
import { sfx } from '../services/sfxService';

const FLOORS_TOP_TO_BOTTOM = [3, 2, 1];

export default function HouseMiniMap({
  gameState,
  activeRoomId,
  onSelectRoom,
  onRequestBuildRoom,
}) {
  const [showExpandedModal, setShowExpandedModal] = useState(false);
  const [lockedToast, setLockedToast] = useState('');

  const builtRooms = gameState.houseRooms || [];
  const builtMap = new Map(builtRooms.map((r) => [r.id, r]));

  const hasAvailableSlot = HOUSE_SLOTS.some(
    (s) => !builtMap.has(s.id) && gameState.level >= s.requiredLevel
  );

  const showLockedNotice = (slot) => {
    setLockedToast(
      `الأوضة دي في ${slot.floorNameAr} — هتتفتح في مستوى ${slot.requiredLevel}! (السعر: ${slot.cost} جنيه)`
    );
    setTimeout(() => setLockedToast(''), 2600);
  };

  return (
    <>
      <div
        onClick={(e) => e.stopPropagation()}
        className="pointer-events-auto relative w-[126px] aspect-[360/356] select-none drop-shadow-md"
      >
        {/* Sprite de la casa 3x3 con hojas y chimenea */}
        <img
          src="/assets/ui/minimap_house_frame.png"
          alt="خريطة البيت"
          className="w-full h-full object-contain pointer-events-none select-none"
        />

        {/* Techo clicable para abrir el mapa ampliado */}
        <button
          type="button"
          onClick={() => {
            sfx.click();
            setShowExpandedModal(true);
          }}
          style={{ left: '12%', right: '12%', top: '2%', height: '28%' }}
          className="absolute cursor-pointer bg-transparent focus:outline-none"
          title="خريطة البيت"
          aria-label="خريطة البيت"
        />

        {/* Grilla 3x3 alineada exactamente dentro de las 9 ventanas */}
        <div
          style={{ left: '15%', right: '15%', top: '31.5%', bottom: '6.5%' }}
          className="absolute grid grid-cols-3 grid-rows-3 gap-[3px]"
        >
          {FLOORS_TOP_TO_BOTTOM.flatMap((floorNum) =>
            HOUSE_SLOTS.filter((s) => s.floor === floorNum)
          ).map((slot) => {
            const built = builtMap.get(slot.id);
            const isCurrent = activeRoomId === slot.id;
            const isUnlocked = gameState.level >= slot.requiredLevel;
            const canAfford = gameState.coins >= slot.cost;

            let spriteSrc = '/assets/ui/minimap_slot_locked.png';
            let extraClass = 'opacity-90';

            if (isCurrent) {
              spriteSrc = '/assets/ui/minimap_slot_room.png';
              extraClass = 'ring-2 ring-[#7ED957] rounded-md brightness-105 scale-[1.03] z-10';
            } else if (built) {
              spriteSrc = '/assets/ui/minimap_slot_room.png';
              extraClass = '';
            } else if (isUnlocked) {
              spriteSrc = '/assets/ui/minimap_slot_add.png';
              extraClass = canAfford ? 'animate-pulse' : '';
            }

            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => {
                  sfx.click();
                  if (isCurrent) return;
                  if (built) {
                    onSelectRoom?.(slot.id);
                  } else if (isUnlocked) {
                    onRequestBuildRoom?.(slot);
                  } else {
                    showLockedNotice(slot);
                  }
                }}
                className={`ui-press relative w-full h-full flex items-center justify-center cursor-pointer bg-transparent p-0 ${extraClass}`}
                title={`${slot.floorNameAr} - ${built?.nameAr || slot.defaultNameAr}`}
              >
                <img
                  src={spriteSrc}
                  alt={built?.nameAr || slot.defaultNameAr}
                  className="w-full h-full object-contain pointer-events-none select-none"
                />
              </button>
            );
          })}
        </div>

        {lockedToast && (
          <div
            className="absolute top-full mt-1.5 right-0 px-2.5 py-1 rounded-xl bg-[#2B1B12]/95 border border-[#ffd04d] text-[#ffd04d] text-[10px] font-arabic font-bold whitespace-nowrap shadow-lg z-40"
            dir="rtl"
          >
            {lockedToast}
          </div>
        )}
      </div>

      {/* Vista ampliada en modal (خريطة البيت) */}
      {showExpandedModal && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="cozy-card w-full max-w-[340px] p-4 space-y-3 animate-fade-in-bounce" dir="rtl">
            <div className="flex items-center justify-between">
              <h3 className="font-arabic font-black text-base text-[#3d2314]">
                🏠 خريطة البيت (٣ أدوار)
              </h3>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setShowExpandedModal(false);
                }}
                className="cozy-btn px-2 py-0.5 text-xs font-bold rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2">
              {FLOORS_TOP_TO_BOTTOM.map((floorNum) => {
                const rowSlots = HOUSE_SLOTS.filter((s) => s.floor === floorNum);
                return (
                  <div key={floorNum} className="cozy-card-soft p-2 space-y-1.5">
                    <div className="text-[11px] font-arabic font-black text-[#7B4B28]">
                      {rowSlots[0].floorNameAr}
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {rowSlots.map((slot) => {
                        const built = builtMap.get(slot.id);
                        const isCurrent = activeRoomId === slot.id;
                        const isUnlocked = gameState.level >= slot.requiredLevel;
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            onClick={() => {
                              sfx.click();
                              if (built) {
                                onSelectRoom?.(slot.id);
                                setShowExpandedModal(false);
                              } else if (isUnlocked) {
                                setShowExpandedModal(false);
                                onRequestBuildRoom?.(slot);
                              } else {
                                showLockedNotice(slot);
                              }
                            }}
                            className={`p-1.5 rounded-xl border-2 text-center font-arabic text-[10px] font-bold flex flex-col items-center gap-0.5 ${
                              isCurrent
                                ? 'bg-[#7ED957] border-[#2E5A1E] text-white'
                                : built
                                  ? 'bg-[#FFF8EB] border-[#5C2E16] text-[#3d2314]'
                                  : isUnlocked
                                    ? 'bg-[#E8E2D5] border-[#5A321A] text-[#16A34A]'
                                    : 'bg-[#3E2211] border-[#261308] text-[#D6C2A8]'
                            }`}
                          >
                            <span className="text-sm">
                              {built ? built.icon || '🏠' : isUnlocked ? '➕' : '🔒'}
                            </span>
                            <span className="truncate w-full">
                              {built ? built.nameAr : isUnlocked ? `${slot.cost} جنيه` : `Lv ${slot.requiredLevel}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
