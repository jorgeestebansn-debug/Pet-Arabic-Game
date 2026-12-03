import React from 'react';
import { getLevelInfo, getRankForLevel } from '../data/progression';
import { sfx } from '../services/sfxService';

export default function LevelUpModal({ level, userGender = 'm', onClose }) {
  if (!level) return null;
  const info = getLevelInfo(level);
  const rank = getRankForLevel(level, userGender);

  return (
    <div className="absolute inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="cozy-card w-full max-w-[320px] p-4 text-center space-y-3 animate-fade-in-bounce" dir="rtl">
        <div className="text-4xl">🎉✨</div>
        <div>
          <h2 className="font-arabic font-black text-lg text-[#3d2314]">
            مبروك! وصلت لمستوى {level}
          </h2>
          <p className="font-arabic font-extrabold text-sm text-[#9C5C1E] mt-0.5">
            اللقب الجديد: {rank}
          </p>
        </div>

        <div className="cozy-card-soft p-3 space-y-1.5 text-xs font-arabic text-[#4a2810]">
          {info.bonusCoins > 0 && (
            <div className="font-black text-[#2E7D32]">
              🪙 +{info.bonusCoins} جنيه هدية!
            </div>
          )}
          <div className="font-bold">
            🔓 اتفتحلك: {info.unlockTextAr}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            sfx.click();
            onClose?.();
          }}
          className="cozy-btn cozy-btn-yellow w-full py-2.5 text-sm font-black font-arabic"
        >
          تمام! كمّل ◀
        </button>
      </div>
    </div>
  );
}
