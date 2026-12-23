import React, { useMemo, useState } from 'react';
import dailyWords from '../data/dailyWords.json';
import { useLanguage } from '../context/LanguageContext';
import { audioService } from '../services/audioService';
import { sfx } from '../services/sfxService';

function getLocalDateKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDailyWordForToday() {
  if (!Array.isArray(dailyWords) || dailyWords.length === 0) return null;
  const todayStr = getLocalDateKey();
  const [y, m, d] = todayStr.split('-').map(Number);
  const baseUtc = Date.UTC(2026, 0, 1);
  const todayUtc = Date.UTC(y, m - 1, d);
  const daysElapsed = Math.floor((todayUtc - baseUtc) / 86400000);
  const index =
    ((daysElapsed % dailyWords.length) + dailyWords.length) % dailyWords.length;
  return { word: dailyWords[index], dateKey: todayStr };
}

export default function DailyWordCard({
  gameState,
  onSaveVocabWord,
  onClaimDailyWordReward,
}) {
  const { nativeLang } = useLanguage();
  const [justClaimedToast, setJustClaimedToast] = useState(false);

  const daily = useMemo(() => getDailyWordForToday(), []);
  if (!daily?.word) return null;

  const { word, dateKey } = daily;
  const savedList = gameState.savedVocabulary || [];
  const wordId = `word_${word.ar}`;
  const isSaved = savedList.some((w) => w.id === wordId || w.ar === word.ar);
  const alreadyClaimedToday = gameState.lastDailyWordDate === dateKey;

  const maybeClaimDailyBonus = () => {
    if (!alreadyClaimedToday) {
      onClaimDailyWordReward?.(dateKey);
      setJustClaimedToast(true);
      setTimeout(() => setJustClaimedToast(false), 2400);
    }
  };

  const speakWord = (rate = 1.0) => {
    sfx.click();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    audioService.playDialogue({ arabic: word.ar, rate, manual: true });
    maybeClaimDailyBonus();
  };

  const handleSave = () => {
    if (isSaved) {
      speakWord(0.8);
      return;
    }
    sfx.correct();
    onSaveVocabWord?.({
      id: wordId,
      ar: word.ar,
      translit: word.translit,
      es: word.es,
      en: word.en,
      contextAr: word.ar,
      sourceBookId: 'daily_word',
      savedAt: new Date().toISOString(),
      mastery: 0,
    });
    maybeClaimDailyBonus();
  };

  const meaningText = nativeLang === 'en' ? word.en : word.es;
  const saveLabel = nativeLang === 'en' ? 'احفظ • Save' : 'احفظ • Guardar';

  return (
    <div
      style={{ left: '1.5%', top: '7.5%', width: '44.5%' }}
      className="absolute z-[15] pointer-events-auto select-none"
    >
      <div className="relative w-full drop-shadow-[0_6px_12px_rgba(45,22,8,0.28)]">
        {/* Marco colgante de madera con cuerdas, hojas, zorrito, medalla y tarjeta de papel */}
        <img
          src="/assets/ui/cozy_hud/wotd_board.png"
          alt="كلمة اليوم • Word of the Day"
          draggable={false}
          className="w-full h-auto block object-contain pointer-events-none select-none"
        />

        {/* Bonus +5 XP toast al interactuar por primera vez hoy */}
        {justClaimedToast && (
          <span className="absolute right-[6%] top-[19%] z-20 px-1.5 py-0.5 rounded-full bg-[#e8f5e9] border border-[#398e2b] text-[9px] font-black text-[#1c4610] shadow-sm animate-bounce pointer-events-none">
            +5
          </span>
        )}

        {/* Área interactiva de la tarjeta de papel beige (dentro de los 4 remaches) — toca para escuchar */}
        <button
          type="button"
          onClick={() => speakWord(1.0)}
          style={{ left: '16%', right: '16%', top: '41%', bottom: '28%' }}
          className="ui-press absolute flex flex-col items-center justify-center gap-0.5 px-1 cursor-pointer bg-transparent border-0 text-center"
          title={nativeLang === 'en' ? 'Tap to listen' : 'Toca para escuchar'}
        >
          <span
            dir="rtl"
            className="font-arabic font-black text-[21px] sm:text-[24px] leading-[1.1] text-[#3B2314] truncate max-w-full"
          >
            {word.ar}
          </span>
          <span
            dir="ltr"
            className="font-display font-semibold text-[12px] sm:text-[13px] leading-tight text-[#4A2C16] truncate max-w-full"
          >
            {word.translit}
          </span>
          <span
            dir="ltr"
            className="font-medium text-[11px] sm:text-[12px] leading-tight text-[#5C3A21] truncate max-w-full"
          >
            {meaningText}
          </span>
        </button>

        {/* Botón dorado inferior con listón: Save / Saved */}
        <button
          type="button"
          onClick={handleSave}
          style={{ left: '11%', right: '11%', top: '76.5%' }}
          className="ui-press absolute cursor-pointer bg-transparent border-0 p-0 block"
          title={isSaved ? 'اتحفظ • Saved' : saveLabel}
        >
          <div className="relative w-full">
            <img
              src={
                isSaved
                  ? '/assets/ui/cozy_hud/wotd_btn_saved_glow.png'
                  : '/assets/ui/cozy_hud/wotd_btn_save_blank.png'
              }
              alt={isSaved ? 'اتحفظ • Saved' : saveLabel}
              draggable={false}
              className="w-full h-auto block object-contain pointer-events-none select-none"
            />
            {!isSaved && (
              <span
                style={{ left: '8%', right: '8%', top: '12%', height: '54%' }}
                className="absolute flex items-center justify-center font-arabic font-black text-[11px] sm:text-[12px] text-[#FFFDF7] drop-shadow-[0_1.5px_2px_rgba(92,50,18,0.85)] whitespace-nowrap pointer-events-none"
              >
                {saveLabel}
              </span>
            )}
          </div>
        </button>
      </div>
    </div>
  );
}
