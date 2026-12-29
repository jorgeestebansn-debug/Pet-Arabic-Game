import React, { useState } from 'react';
import { getLevelProgress } from '../utils/storage';
import { useLanguage } from '../context/LanguageContext';
import { sfx } from '../services/sfxService';

export default function HudBar({
  gameState,
  petSpecies,
  onOpenSettings,
  onToggleVoiceMute,
  onOpenShop,
  onOpenPetCare,
}) {
  const { nativeLang, showTranslit, showTranslation } = useLanguage();
  const [showNeedsPopover, setShowNeedsPopover] = useState(false);
  const xpInfo = getLevelProgress(gameState.xp);
  const isEn = nativeLang === 'en';

  const avgWellbeing = Math.round(
    (gameState.stats.hunger + gameState.stats.happiness + gameState.stats.energy) / 3
  );
  const heartsScore = Math.max(1, Math.min(5, Math.round(avgWellbeing / 20)));
  const formattedCoins = Number(gameState.coins || 0).toLocaleString('en-US');

  return (
    <header className="absolute top-0 inset-x-0 z-[25] select-none pointer-events-none">
      {/* Capa 20: Barra superior de madera cosida a todo lo ancho (más alta para abrazar el medallón y las cuerdas) */}
      <div className="relative w-full h-[78px] sm:h-[84px]">
        <img
          src="/assets/ui/cozy_hud/top_bar.png"
          alt=""
          draggable={false}
          className="w-full h-full block object-fill select-none pointer-events-none drop-shadow-[0_3px_6px_rgba(45,22,8,0.28)]"
        />

        {/* Capa 25: Contenido HUD exactamente alineado sobre la barra de madera */}
        {/* 1. Medallón de perfil + nivel + barra XP (izquierda, baja ligeramente debajo de la muesca) */}
        <button
          type="button"
          onClick={() => {
            sfx.click();
            onOpenPetCare?.();
          }}
          style={{ left: '1.8%', top: '6%', width: '39.5%' }}
          className="ui-press absolute z-[25] pointer-events-auto cursor-pointer block p-0 bg-transparent border-0"
          title={`${gameState.petName} · مستوى ${gameState.level}`}
        >
          <div className="relative w-full">
            <img
              src="/assets/ui/cozy_hud/hud_profile_card.png"
              alt=""
              draggable={false}
              className="w-full h-auto block object-contain select-none pointer-events-none"
            />

            {/* Retrato dinámico de la mascota activa si no es zorro */}
            {gameState.petId && gameState.petId !== 'fox' && petSpecies?.sprite && (
              <div
                style={{ left: '9.5%', top: '14%', width: '31.5%', height: '50%' }}
                className="absolute rounded-full bg-[#fdf1d6] overflow-hidden flex items-center justify-center pointer-events-none"
              >
                <img
                  src={petSpecies.sprite}
                  alt={gameState.petName}
                  draggable={false}
                  className="w-[115%] h-[115%] object-contain translate-y-0.5 select-none pointer-events-none"
                />
              </div>
            )}

            {/* Cinta inferior: Lvl X */}
            <span
              dir="ltr"
              style={{ left: '10%', top: '71.5%', width: '31%', height: '16%' }}
              className="absolute flex items-center justify-center font-display font-extrabold text-[10px] sm:text-[11px] text-[#FFF8EB] drop-shadow-[0_1px_1px_rgba(59,35,20,0.9)] tabular-nums leading-none pointer-events-none"
            >
              Lvl {gameState.level}
            </span>

            {/* Texto superior derecho: مستوى X + transliteración / traducción */}
            <div
              style={{ left: '49%', top: '12%', width: '45%', height: '28%' }}
              className="absolute flex flex-col items-center justify-center leading-none pointer-events-none"
            >
              <span
                dir="rtl"
                className="font-arabic font-black text-[10.5px] sm:text-[11.5px] text-[#3B2314] tabular-nums leading-none truncate max-w-full"
              >
                مستوى {gameState.level}
              </span>
              {(showTranslit || showTranslation) && (
                <span
                  dir="ltr"
                  className="text-[7px] sm:text-[7.5px] font-bold text-[#7A543E] leading-none truncate max-w-full mt-[1px]"
                >
                  {[
                    showTranslit ? `Mostawa ${gameState.level}` : '',
                    showTranslation ? (isEn ? `Lvl ${gameState.level}` : `Nivel ${gameState.level}`) : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              )}
            </div>

            {/* Barra dinámica de progreso XP dentro del contenedor café */}
            <div
              style={{ left: '53.5%', top: '40.5%', width: '39%', height: '12%' }}
              className="absolute rounded-full overflow-hidden pointer-events-none"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#f2a82b] via-[#ffd45c] to-[#ffe58c] transition-all duration-300"
                style={{ width: `${Math.max(14, xpInfo.percent)}%` }}
              />
            </div>
          </div>
        </button>

        {/* 2. Píldora de monedas (centro-derecha) con botón verde + independiente */}
        <div
          style={{ left: '43%', top: '14%', width: '33.5%' }}
          className="absolute z-[25] pointer-events-auto"
        >
          <div className="relative w-full">
            <img
              src="/assets/ui/cozy_hud/hud_coin_pill.png"
              alt="Coins"
              draggable={false}
              className="w-full h-auto block object-contain select-none pointer-events-none"
            />
            <span
              dir="ltr"
              style={{ left: '22%', right: '24%', top: '10%', bottom: '10%' }}
              className="absolute flex items-center justify-center font-display font-extrabold text-[12px] sm:text-[13px] text-[#3B2314] tabular-nums leading-none tracking-tight pointer-events-none"
            >
              {formattedCoins}
            </span>
            {/* Hitbox del botón verde + */}
            <button
              type="button"
              onClick={() => {
                sfx.click();
                onOpenShop?.();
              }}
              style={{ right: '2%', top: '6%', width: '24%', height: '88%' }}
              className="ui-press absolute rounded-full cursor-pointer bg-transparent border-0"
              aria-label="المتجر"
              title="المتجر • Shop"
            />
          </div>
        </div>

        {/* 3. Píldora de corazones (derecha) con botón verde + independiente */}
        <div
          style={{ right: '2%', top: '14%', width: '20.8%' }}
          className="absolute z-[25] pointer-events-auto"
        >
          <div className="relative w-full">
            <img
              src="/assets/ui/cozy_hud/hud_heart_pill.png"
              alt="Hearts"
              draggable={false}
              className="w-full h-auto block object-contain select-none pointer-events-none"
            />
            <span
              dir="ltr"
              style={{ left: '34%', right: '32%', top: '10%', bottom: '10%' }}
              className="absolute flex items-center justify-center font-display font-extrabold text-[12px] sm:text-[13px] text-[#3B2314] tabular-nums leading-none pointer-events-none"
            >
              {heartsScore}
            </span>
            {/* Hitbox del área de corazones y botón verde + */}
            <button
              type="button"
              onClick={() => {
                sfx.click();
                setShowNeedsPopover((v) => !v);
              }}
              style={{ inset: 0 }}
              className="ui-press absolute rounded-full cursor-pointer bg-transparent border-0"
              aria-label="الحالة والإعدادات"
              title="الحالة • Status & Settings"
            />
          </div>
        </div>
      </div>

      {/* Popover desplegable de estado (الشبع، السعادة، الطاقة) + accesos rápidos a الصوت والإعدادات */}
      {showNeedsPopover && (
        <div className="mx-3 mt-4 pointer-events-auto rounded-2xl bg-[#FFF8EB]/98 border-2 border-[#8A5A2B] shadow-[0_10px_24px_rgba(45,22,8,0.34)] p-3 space-y-2.5" dir="rtl">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-col leading-tight">
              <span className="font-arabic font-extrabold text-xs text-[#3B2314]">
                حالة {gameState.petName} ({gameState.petGender === 'f' ? 'بنت' : 'ولد'})
              </span>
              {(showTranslit || showTranslation) && (
                <span className="text-[9.5px] font-semibold text-[#7A543E]" dir="ltr">
                  {[
                    showTranslit ? `Halet ${gameState.petName}` : '',
                    showTranslation ? (isEn ? `${gameState.petName}'s status` : `Estado de ${gameState.petName}`) : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  onToggleVoiceMute?.();
                }}
                className="ui-press px-2 py-0.5 rounded-lg bg-[#faecd5] border border-[#c49766] text-[10px] font-arabic font-bold text-[#4A2C16] cursor-pointer leading-tight flex flex-col items-center"
                title={gameState.settings?.voiceMuted ? 'شغّل الصوت' : 'اكتم الصوت'}
              >
                <span>{gameState.settings?.voiceMuted ? '🔇 مكتوم' : '🔊 الصوت'}</span>
                {(showTranslit || showTranslation) && (
                  <span className="text-[8px] text-[#7A543E]" dir="ltr">
                    {gameState.settings?.voiceMuted
                      ? (isEn ? 'Muted' : 'Silencio')
                      : (isEn ? 'Sound' : 'Sonido')}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setShowNeedsPopover(false);
                  onOpenSettings?.();
                }}
                className="ui-press px-2 py-0.5 rounded-lg bg-[#faecd5] border border-[#c49766] text-[10px] font-arabic font-bold text-[#4A2C16] cursor-pointer leading-tight flex flex-col items-center"
                title="إعدادات"
              >
                <span>⚙️ إعدادات</span>
                {(showTranslit || showTranslation) && (
                  <span className="text-[8px] text-[#7A543E]" dir="ltr">
                    {isEn ? 'Settings' : 'Ajustes'}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowNeedsPopover(false)}
                className="text-xs font-black text-[#8a5a36] px-1 cursor-pointer"
                aria-label="إغلاق"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-[11px] font-arabic text-[#4A2C16]">
            <div>
              <div className="flex justify-between font-bold">
                <span>🍲 الشبع</span>
                <span className="tabular-nums">{Math.round(gameState.stats.hunger)}%</span>
              </div>
              {(showTranslit || showTranslation) && (
                <div className="text-[8.5px] font-semibold text-[#7A543E] truncate" dir="ltr">
                  {[showTranslit ? 'Shaba' : '', showTranslation ? (isEn ? 'Fullness' : 'Saciedad') : ''].filter(Boolean).join(' · ')}
                </div>
              )}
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
                <span className="tabular-nums">{Math.round(gameState.stats.happiness)}%</span>
              </div>
              {(showTranslit || showTranslation) && (
                <div className="text-[8.5px] font-semibold text-[#7A543E] truncate" dir="ltr">
                  {[showTranslit ? "Sa'ada" : '', showTranslation ? (isEn ? 'Happiness' : 'Felicidad') : ''].filter(Boolean).join(' · ')}
                </div>
              )}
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
                <span className="tabular-nums">{Math.round(gameState.stats.energy)}%</span>
              </div>
              {(showTranslit || showTranslation) && (
                <div className="text-[8.5px] font-semibold text-[#7A543E] truncate" dir="ltr">
                  {[showTranslit ? 'Taqa' : '', showTranslation ? (isEn ? 'Energy' : 'Energía') : ''].filter(Boolean).join(' · ')}
                </div>
              )}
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
