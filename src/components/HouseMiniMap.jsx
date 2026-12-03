import React, { useState } from 'react';
import { HOUSE_SLOTS } from '../data/houseExpansion';
import { sfx } from '../services/sfxService';

export default function HouseMiniMap({
  gameState,
  activeRoomId,
  onSelectRoom,
  onRequestBuildRoom,
}) {
  const [expanded, setExpanded] = useState(false);
  const [lockedToast, setLockedToast] = useState('');

  const builtRooms = gameState.houseRooms || [];
  const builtMap = new Map(builtRooms.map((r) => [r.id, r]));

  // Mostrar cuartos construidos + el siguiente cuadro disponible (+ o 🔒)
  const nextSlot = HOUSE_SLOTS.find((s) => !builtMap.has(s.id));
  const visibleSlots = HOUSE_SLOTS.filter(
    (s) => builtMap.has(s.id) || (nextSlot && s.id === nextSlot.id)
  );
  const hasReadyToBuy =
    nextSlot &&
    gameState.level >= nextSlot.requiredLevel &&
    gameState.coins >= nextSlot.cost;

  const maxFloor = visibleSlots.reduce((m, s) => Math.max(m, s.floor), 1);
  const floors = [];
  for (let f = maxFloor; f >= 1; f -= 1) {
    floors.push(f);
  }

  const showLockedToast = (lvl) => {
    setLockedToast(`الأوضة دي هتتفتح في مستوى ${lvl}!`);
    setTimeout(() => setLockedToast(''), 2000);
  };

  const cellSize = expanded ? 'w-10 h-10 text-base' : 'w-7 h-7 text-xs';

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="pointer-events-auto relative flex flex-col items-center select-none"
    >
      {/* Techo pixel art fiel a la referencia (con chimenea derecha y 2 chispitas doradas) */}
      <button
        type="button"
        onClick={() => {
          sfx.click();
          setExpanded((v) => !v);
        }}
        className="relative cursor-pointer group focus:outline-none"
        title="أوض البيت"
      >
        <svg
          viewBox="0 0 120 44"
          className={`${expanded ? 'w-36' : 'w-28'} h-auto block`}
          style={{ imageRendering: 'pixelated' }}
        >
          {/* 2 chispitas amarillas doradas arriba a la izquierda */}
          <g className={hasReadyToBuy ? 'animate-pulse' : ''}>
            <rect x="14" y="12" width="5" height="9" rx="2" fill="#FBBF24" stroke="#78350F" strokeWidth="1.5" transform="rotate(-18 16 16)" />
            <rect x="23" y="6" width="5" height="10" rx="2" fill="#FBBF24" stroke="#78350F" strokeWidth="1.5" transform="rotate(-8 25 11)" />
          </g>

          {/* Chimenea de ladrillo gris/blanco a la derecha */}
          <rect x="82" y="8" width="14" height="20" fill="#E5E7EB" stroke="#3D2314" strokeWidth="2" />
          <rect x="80" y="6" width="18" height="4" fill="#9CA3AF" stroke="#3D2314" strokeWidth="2" />
          <line x1="82" y1="15" x2="96" y2="15" stroke="#9CA3AF" strokeWidth="1.5" />
          <line x1="82" y1="21" x2="96" y2="21" stroke="#9CA3AF" strokeWidth="1.5" />

          {/* Techo triangular marrón oscuro con borde interior crema */}
          <polygon points="10,40 60,8 110,40" fill="#5C2E16" stroke="#3D2314" strokeWidth="3" strokeLinejoin="round" />
          <polyline points="16,38 60,12 104,38" fill="none" stroke="#FFFDF9" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>
      </button>

      {/* Cuerpo dinámico marrón cálido con las filas de cuartos */}
      <div className="-mt-1 bg-[#6B4226] border-2 border-[#3D2314] rounded-b-xl px-2 py-1.5 space-y-1 shadow-lg">
        {floors.map((floorNum) => {
          const rowSlots = visibleSlots.filter((s) => s.floor === floorNum);
          if (rowSlots.length === 0) return null;
          return (
            <div key={floorNum} className="flex items-center justify-center gap-1">
              {rowSlots.map((slot) => {
                const built = builtMap.get(slot.id);
                const isCurrent = activeRoomId === slot.id;
                const isUnlocked = gameState.level >= slot.requiredLevel;
                const canAfford = gameState.coins >= slot.cost;

                let cellStyle = 'bg-[#4A2511] border-[#2B1B12] text-[#FFF8EB]';
                let label = '🔒';

                if (isCurrent) {
                  cellStyle = 'bg-[#88D16B] border-[#2E5A1E] text-white';
                  label = built?.icon || '🌱';
                } else if (built) {
                  cellStyle = 'bg-[#FFF6E5] border-[#4A2511] text-[#6B4226]';
                  label = built?.icon || '🏠';
                } else if (isUnlocked) {
                  cellStyle = `bg-[#E5E7EB] border-[#4B5563] text-[#16A34A] ${
                    canAfford ? 'ring-2 ring-[#FBBF24]/80' : ''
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
                        showLockedToast(slot.requiredLevel);
                      }
                    }}
                    className={`${cellSize} rounded-md border-2 flex items-center justify-center font-black cursor-pointer transition hover:scale-105`}
                    title={built?.nameAr || slot.defaultNameAr}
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
          className="absolute -top-8 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-[#2B1B12]/95 border border-[#ffd04d] text-[#ffd04d] text-[10px] font-arabic font-bold whitespace-nowrap shadow z-30"
          dir="rtl"
        >
          {lockedToast}
        </div>
      )}
    </div>
  );
}
