import React, { useState } from 'react';
import { getLevelProgress } from '../utils/storage';
import { CoinIcon, GearIcon, HeartIcon } from './CozyIcons';
import { sfx } from '../services/sfxService';

export default function HudBar({
  gameState,
  petSpecies,
  onOpenSettings,
  onToggleVoiceMute,
  onOpenShop,
  onOpenPetCare,
}) {
  const [showNeedsPopover, setShowNeedsPopover] = useState(false);
  const xpInfo = getLevelProgress(gameState.xp);

  const avgWellbeing = Math.round(
    (gameState.stats.hunger + gameState.stats.happiness + gameState.stats.energy) / 3
  );
  const heartsScore = Math.max(1, Math.min(5, Math.round(avgWellbeing / 20)));

  return (
    <header className="absolute top-3 inset-x-3 z-40 select-none">
      <div className="flex items-center justify-between gap-1.5">
        {/* صورة الصاحب + المستوى */}
        <button
          type="button"
          onClick={() => {
            sfx.click();
            onOpenPetCare?.();
          }}
          className="flex items-center cursor-pointer group text-left"
          title={gameState.petName}
        >
          <div className="w-13 h-13 rounded-2xl bg-gradient-to-b from-[#cdeaff] to-[#9cd0fa] border-[3px] border-[#fff9ee] outline outline-2 outline-[#9e7247] shadow-[0_4px_0_#8c6139] overflow-hidden flex items-center justify-center relative z-10 shrink-0">
            <img
              src={petSpecies?.sprite}
              alt={gameState.petName}
              className="w-12 h-12 object-contain pixelated scale-125 translate-y-1"
            />
          </div>

          <div className="-ml-3 pl-5 pr-3 py-1.5 cozy-card rounded-2xl min-w-[104px]">
            <div className="flex items-center justify-between gap-1.5" dir="rtl">
              <span className="font-arabic font-extrabold text-xs text-[#3d2314] leading-none">
                مستوى {gameState.level}
              </span>
              <span className="text-[10px] font-bold text-[#9c5a25]">🐾▾</span>
            </div>
            <div className="w-20 h-2.5 rounded-full bg-[#cbb193] border border-[#b59776] overflow-hidden mt-1">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#f59e0b] to-[#fbbf24] transition-all duration-300"
                style={{ width: `${Math.max(14, xpInfo.percent)}%` }}
              />
            </div>
          </div>
        </button>

        {/* الجنيهات + الحالة + الإعدادات */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onOpenShop?.();
            }}
            className="ui-press cozy-pill pl-1 pr-1.5 py-0.5 flex items-center gap-1 cursor-pointer"
            title="جنيه"
          >
            <img
              src="/assets/ui/hud_coin.png"
              alt="Coins"
              className="w-6 h-6 -ml-0.5 object-contain shrink-0 pointer-events-none select-none"
            />
            <span className="font-display font-bold text-sm text-[#3d2314]">
              {gameState.coins}
            </span>
            <span className="w-4 h-4 rounded-full bg-[#dfbe95] text-[#5a3214] font-black text-xs flex items-center justify-center leading-none">
              +
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.click();
              setShowNeedsPopover((v) => !v);
            }}
            className="ui-press cozy-pill pl-1 pr-1.5 py-0.5 flex items-center gap-1 cursor-pointer"
            title="الحالة"
          >
            <img
              src="/assets/ui/hud_heart.png"
              alt="Hearts"
              className="w-6 h-6 -ml-0.5 object-contain shrink-0 pointer-events-none select-none"
            />
            <span className="font-display font-bold text-sm text-[#3d2314]">
              {heartsScore}
            </span>
            <span className="w-4 h-4 rounded-full bg-[#dfbe95] text-[#5a3214] font-black text-xs flex items-center justify-center leading-none">
              +
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.click();
              onToggleVoiceMute?.();
            }}
            className={`cozy-btn w-9 h-9 rounded-2xl flex items-center justify-center p-0 shrink-0 text-base ${
              gameState.settings?.voiceMuted ? 'bg-[#ffe4e6] border-[#e11d48]' : ''
            }`}
            title={gameState.settings?.voiceMuted ? 'شغّل الصوت' : 'اكتم الصوت'}
          >
            {gameState.settings?.voiceMuted ? '🔇' : '🔊'}
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.click();
              onOpenSettings?.();
            }}
            className="ui-press w-10 h-10 flex items-center justify-center p-0 shrink-0 cursor-pointer drop-shadow-md"
            title="إعدادات"
          >
            <img
              src="/assets/ui/btn_settings.png"
              alt="إعدادات"
              className="w-10 h-10 object-contain pointer-events-none select-none"
            />
          </button>
        </div>
      </div>

      {/* حالة الشبع والسعادة والطاقة */}
      {showNeedsPopover && (
        <div className="mt-2 cozy-card p-3 space-y-2" dir="rtl">
          <div className="flex items-center justify-between">
            <span className="font-arabic font-extrabold text-xs text-[#4a2810]">
              حالة {gameState.petName} ({gameState.petGender === 'f' ? 'بنت' : 'ولد'})
            </span>
            <button
              type="button"
              onClick={() => setShowNeedsPopover(false)}
              className="text-xs font-bold text-[#8a5a36] px-1.5 cursor-pointer"
            >
              ✕
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2 text-[11px] font-arabic">
            <div>
              <div className="flex justify-between font-bold">
                <span>🍲 الشبع</span>
                <span>{Math.round(gameState.stats.hunger)}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#dcc3a4] overflow-hidden mt-0.5">
                <div
                  className="h-full bg-[#4ade80] rounded-full"
                  style={{ width: `${gameState.stats.hunger}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between font-bold">
                <span>💛 السعادة</span>
                <span>{Math.round(gameState.stats.happiness)}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#dcc3a4] overflow-hidden mt-0.5">
                <div
                  className="h-full bg-[#fbbf24] rounded-full"
                  style={{ width: `${gameState.stats.happiness}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between font-bold">
                <span>⚡ الطاقة</span>
                <span>{Math.round(gameState.stats.energy)}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#dcc3a4] overflow-hidden mt-0.5">
                <div
                  className="h-full bg-[#38bdf8] rounded-full"
                  style={{ width: `${gameState.stats.energy}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
