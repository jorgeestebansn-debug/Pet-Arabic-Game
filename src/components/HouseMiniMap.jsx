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
        className="pointer-events-auto relative flex flex-col items-center select-none opacity-[0.72] hover:opacity-100 focus-within:opacity-100 active:opacity-100 transition-opacity duration-200"
      >
        {/* Techo triangular pixel art */}
        <button
          type="button"
          onClick={() => {
            sfx.click();
            setShowExpandedModal(true);
          }}
          className="relative cursor-pointer focus:outline-none"
          title="خريطة البيت"
        >
          <svg
            viewBox="0 0 112 36"
            className="w-[108px] h-auto block"
            style={{ imageRendering: 'pixelated' }}
          >
            {hasAvailableSlot && (
              <g className="animate-pulse">
                <rect x="10" y="9" width="4" height="8" rx="1.5" fill="#FBBF24" stroke="#78350F" strokeWidth="1.5" transform="rotate(-18 12 13)" />
                <rect x="18" y="4" width="4" height="9" rx="1.5" fill="#FBBF24" stroke="#78350F" strokeWidth="1.5" transform="rotate(-8 20 8)" />
              </g>
            )}

            {/* Chimenea gris a la derecha */}
            <rect x="78" y="5" width="12" height="18" fill="#E5E7EB" stroke="#3B1E0E" strokeWidth="2" />
            <rect x="76" y="3" width="16" height="4" fill="#9CA3AF" stroke="#3B1E0E" strokeWidth="2" />

            {/* Techo triangular marrón */}
            <polygon points="6,34 56,5 106,34" fill="rgba(107, 58, 30, 0.72)" stroke="rgba(59, 30, 14, 0.65)" strokeWidth="3" strokeLinejoin="round" />
            <polyline points="12,32 56,9 100,32" fill="none" stroke="rgba(255, 246, 229, 0.85)" strokeWidth="3" strokeLinejoin="round" />
          </svg>
        </button>

        {/* Cuerpo de la casa: 3 pisos x 3 cuartos = 9 slots siempre visibles */}
        <div
          style={{
            backgroundColor: 'rgba(90, 50, 26, 0.52)',
            border: '3px solid rgba(59, 30, 14, 0.65)',
            backdropFilter: 'blur(2px)',
            padding: '6px',
          }}
          className="-mt-1 rounded-b-lg shadow-lg space-y-1"
        >
          {FLOORS_TOP_TO_BOTTOM.map((floorNum, fIdx) => {
            const rowSlots = HOUSE_SLOTS.filter((s) => s.floor === floorNum);
            return (
              <div
                key={floorNum}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 28px)',
                  gap: '4px',
                }}
                className={fIdx < 2 ? 'pb-1 border-b border-[#3B1E0E]' : ''}
              >
                {rowSlots.map((slot) => {
                  const built = builtMap.get(slot.id);
                  const isCurrent = activeRoomId === slot.id;
                  const isUnlocked = gameState.level >= slot.requiredLevel;
                  const canAfford = gameState.coins >= slot.cost;

                  let cellStyle = 'bg-[#3E2211]/45 border-[#261308]/55 text-[#D6C2A8]';
                  let label = '🔒';

                  if (isCurrent) {
                    cellStyle = 'bg-[#7ED957]/85 border-[#FFF8EB] text-white ring-1 ring-[#ffd04d]';
                    label = built?.icon || '🌱';
                  } else if (built) {
                    cellStyle = 'bg-[#FFF8EB]/80 border-[#3B1E0E]/70 text-[#5A321A]';
                    label = built?.icon || '🏠';
                  } else if (isUnlocked) {
                    cellStyle = `bg-[#E8E2D5]/85 border-[#5A321A]/75 text-[#16A34A] ${
                      canAfford ? 'ring-2 ring-[#FBBF24] animate-pulse' : ''
                    }`;
                    label = '+';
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
                      className={`w-[28px] h-[28px] rounded border-2 flex items-center justify-center text-xs font-black cursor-pointer transition hover:scale-105 ${cellStyle}`}
                      title={`${slot.floorNameAr} - ${built?.nameAr || slot.defaultNameAr}`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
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
