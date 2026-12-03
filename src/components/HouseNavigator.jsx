import React, { useState } from 'react';
import { HOUSE_SLOTS } from '../data/houseExpansion';
import { sfx } from '../services/sfxService';

export default function HouseNavigator({
  gameState,
  activeRoomId,
  onSelectRoom,
  onRequestBuildRoom,
}) {
  const [expanded, setExpanded] = useState(false);
  const [lockedToast, setLockedToast] = useState('');

  const builtRooms = gameState.houseRooms || [];
  const builtIds = new Set(builtRooms.map((r) => r.id));

  // Mostrar pisos desbloqueados + el siguiente piso en camino
  const maxBuiltFloor = builtRooms.reduce((m, r) => Math.max(m, r.floor || 1), 1);
  const maxUnlockedFloor = HOUSE_SLOTS.reduce(
    (m, s) => (gameState.level >= s.requiredLevel ? Math.max(m, s.floor) : m),
    1
  );
  const visibleMaxFloor = Math.min(3, Math.max(maxBuiltFloor, maxUnlockedFloor) + 1);
  const floors = [];
  for (let f = visibleMaxFloor; f >= 1; f -= 1) {
    floors.push(f);
  }

  const showLockedToast = (lvl) => {
    setLockedToast(`الأوضة دي هتتفتح في مستوى ${lvl}!`);
    setTimeout(() => setLockedToast(''), 2000);
  };

  if (!expanded) {
    return (
      <div className="relative flex flex-col items-end">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            sfx.click();
            setExpanded(true);
          }}
          className="pointer-events-auto flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#7B4B28] border-2 border-[#3d2314] text-[#FFF8EB] shadow-md text-[11px] font-arabic font-black cursor-pointer"
          title="أوض البيت"
        >
          <span>🏠</span>
          <span>أوض البيت ({builtRooms.length})</span>
        </button>
      </div>
    );
  }

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="pointer-events-auto relative flex flex-col items-center"
    >
      {/* Techo triangular marrón estilo Pet Society */}
      <div className="w-0 h-0 border-l-[56px] border-l-transparent border-r-[56px] border-r-transparent border-b-[20px] border-b-[#7B4B28]" />

      {/* Cuerpo de la casita con pisos */}
      <div className="bg-[#9C6639] border-2 border-[#3d2314] rounded-b-xl p-1.5 space-y-1 shadow-xl">
        {floors.map((floorNum) => {
          const slots = HOUSE_SLOTS.filter((s) => s.floor === floorNum);
          return (
            <div key={floorNum} className="grid grid-cols-3 gap-1">
              {slots.map((slot) => {
                const isBuilt = builtIds.has(slot.id);
                const isCurrent = activeRoomId === slot.id;
                const isUnlocked = gameState.level >= slot.requiredLevel;

                let cellClass = 'bg-[#6E4427] border-[#3d2314] text-[#FFF8EB]';
                let icon = '🔒';

                if (isCurrent) {
                  cellClass = 'bg-[#4CAF50] border-[#1B5E20] text-white';
                  icon = '✓';
                } else if (isBuilt) {
                  cellClass = 'bg-[#FFFDF9] border-[#5C2E16] text-[#3d2314]';
                  icon = '🏠';
                } else if (isUnlocked) {
                  cellClass = 'bg-[#D1D5DB] border-[#4B5563] text-[#16A34A]';
                  icon = '+';
                }

                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => {
                      sfx.click();
                      if (isCurrent) return;
                      if (isBuilt) {
                        onSelectRoom?.(slot.id);
                        setExpanded(false);
                      } else if (isUnlocked) {
                        onRequestBuildRoom?.(slot);
                      } else {
                        showLockedToast(slot.requiredLevel);
                      }
                    }}
                    className={`w-7 h-7 rounded-md border-2 flex items-center justify-center text-xs font-black cursor-pointer transition hover:scale-105 ${cellClass}`}
                    title={slot.defaultNameAr}
                  >
                    {icon}
                  </button>
                );
              })}
            </div>
          );
        })}

        <button
          type="button"
          onClick={() => {
            sfx.click();
            setExpanded(false);
          }}
          className="w-full py-0.5 rounded bg-[#3d2314] text-[#FFF8EB] text-[10px] font-arabic font-bold"
        >
          قفل ✕
        </button>
      </div>

      {lockedToast && (
        <div
          className="mt-1 px-2.5 py-1 rounded-full bg-[#2B1B12]/90 border border-[#ffd04d] text-[#ffd04d] text-[10px] font-arabic font-bold whitespace-nowrap shadow"
          dir="rtl"
        >
          {lockedToast}
        </div>
      )}
    </div>
  );
}
