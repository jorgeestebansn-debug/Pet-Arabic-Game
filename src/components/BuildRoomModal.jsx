import React, { useState } from 'react';
import { sfx } from '../services/sfxService';

const ROOM_ICONS = ['🏠', '🌱', '🛏️', '☕', '📚', '⭐', '🎨', '🍳', '🎮'];

export default function BuildRoomModal({
  slot,
  coins,
  onConfirm,
  onClose,
}) {
  const [roomName, setRoomName] = useState(slot?.defaultNameAr || 'أوضة جديدة');
  const [roomIcon, setRoomIcon] = useState('🏠');

  if (!slot) return null;
  const canAfford = coins >= slot.cost;
  const missingCoins = Math.max(0, slot.cost - coins);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="absolute inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="cozy-card w-full max-w-[320px] p-4 space-y-3 animate-fade-in-bounce" dir="rtl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-arabic font-black text-base text-[#3d2314]">
              🏗️ تشتري أوضة جديدة؟
            </h3>
            <p className="font-arabic text-[11px] font-bold text-[#7B4B28]">
              {slot.floorNameAr} - {slot.defaultNameAr}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onClose?.();
            }}
            className="text-xs font-bold text-[#7B4B28] px-1.5"
          >
            ✕
          </button>
        </div>

        <div className="space-y-1">
          <label className="block font-arabic font-bold text-xs text-[#5E402D]">
            اسم الأوضة (اختياري):
          </label>
          <input
            type="text"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            maxLength={18}
            className="w-full bg-[#FFF9ED] border-2 border-[#C8A176] rounded-xl px-3 py-1.5 text-xs font-bold text-[#3d2314] font-arabic focus:outline-none focus:border-[#7B4B28]"
          />
        </div>

        <div className="space-y-1">
          <label className="block font-arabic font-bold text-xs text-[#5E402D]">
            أيقونة الأوضة:
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            {ROOM_ICONS.map((ic) => (
              <button
                key={ic}
                type="button"
                onClick={() => {
                  sfx.click();
                  setRoomIcon(ic);
                }}
                className={`w-8 h-8 rounded-xl border-2 text-sm flex items-center justify-center cursor-pointer ${
                  roomIcon === ic
                    ? 'bg-[#ffd04d] border-[#5C2E16]'
                    : 'bg-[#FFF9ED] border-[#dfc19a]'
                }`}
              >
                {ic}
              </button>
            ))}
          </div>
        </div>

        <div className="cozy-card-soft p-2.5 flex items-center justify-between text-xs font-arabic">
          <span className="font-bold text-[#5E402D]">السعر: {slot.cost} جنيه 🪙</span>
          <span className={`font-black ${canAfford ? 'text-[#2E7D32]' : 'text-[#991b1b]'}`}>
            معاك: {coins} جنيه
          </span>
        </div>

        {!canAfford && (
          <p className="text-center text-xs font-arabic font-black text-[#991b1b]">
            محتاج {missingCoins} جنيه كمان!
          </p>
        )}

        <div className="flex gap-2">
          <button
            type="button"
            disabled={!canAfford}
            onClick={() => {
              sfx.levelUp();
              onConfirm?.(slot, roomName.trim() || slot.defaultNameAr, roomIcon);
            }}
            className="cozy-btn cozy-btn-green flex-1 py-2 text-xs font-black font-arabic disabled:opacity-50"
          >
            اشتري وابني الأوضة
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onClose?.();
            }}
            className="cozy-btn flex-1 py-2 text-xs font-black font-arabic"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}
