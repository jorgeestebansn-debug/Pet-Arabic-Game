import React, { useState } from 'react';
import { MARKET_FLOORS } from '../data/marketFloors';
import { sfx } from '../services/sfxService';

export default function MarketFloorSelector({
  activeFloorId = 'fruits',
  onSelectFloor,
}) {
  const [lockedToast, setLockedToast] = useState('');
  const floorsTopToBottom = [...MARKET_FLOORS].sort((a, b) => b.floor - a.floor);

  const showLocked = () => {
    setLockedToast('القسم ده هيفتح قريباً!');
    setTimeout(() => setLockedToast(''), 2200);
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="pointer-events-auto relative flex flex-col items-center select-none opacity-[0.78] hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200"
    >
      {/* Toldo rayado rojo/blanco + carrito azul */}
      <div className="w-[82px] rounded-t-xl border-2 border-[#3B1E0E] bg-[#FFF8EB] overflow-hidden shadow">
        <div className="h-3.5 w-full flex">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className={`flex-1 h-full ${i % 2 === 0 ? 'bg-[#D94E41]' : 'bg-[#FFFDF9]'}`}
            />
          ))}
        </div>
        <div className="py-0.5 text-center text-xs leading-none">🛒</div>
      </div>

      {/* Pisos apilados verticalmente */}
      <div
        style={{
          backgroundColor: 'rgba(90, 50, 26, 0.58)',
          border: '3px solid rgba(59, 30, 14, 0.72)',
          backdropFilter: 'blur(2px)',
          padding: '5px',
        }}
        className="-mt-0.5 rounded-b-lg shadow-lg space-y-1"
      >
        {floorsTopToBottom.map((fl) => {
          const isCurrent = activeFloorId === fl.id;
          let cellStyle = 'bg-[#3E2211]/60 border-[#261308] text-[#D6C2A8]';
          if (isCurrent) {
            cellStyle = 'bg-[#7ED957]/90 border-[#FFF8EB] text-white ring-1 ring-[#ffd04d]';
          } else if (fl.unlocked) {
            cellStyle = 'bg-[#FFF8EB]/85 border-[#3B1E0E]/75 text-[#3d2314]';
          }

          return (
            <button
              key={fl.id}
              type="button"
              onClick={() => {
                sfx.click();
                if (!fl.unlocked) {
                  showLocked();
                  return;
                }
                if (!isCurrent) {
                  onSelectFloor?.(fl.id);
                }
              }}
              className={`w-[64px] h-[26px] rounded border-2 flex items-center justify-center gap-1 text-[10px] font-arabic font-black cursor-pointer transition hover:scale-105 ${cellStyle}`}
              title={fl.ar}
            >
              <span>{fl.icon}</span>
              <span>{fl.unlocked ? `د${fl.floor}` : ''}</span>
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
  );
}
