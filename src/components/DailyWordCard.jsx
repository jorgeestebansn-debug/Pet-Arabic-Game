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
  const [showMeaning, setShowMeaning] = useState(true);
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

  const speakWord = (rate) => {
    sfx.click();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    audioService.playDialogue({ arabic: word.ar, rate, manual: true });
    maybeClaimDailyBonus();
  };

  const handleSave = () => {
    if (isSaved) {
      sfx.click();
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

  return (
    <div className="pointer-events-auto relative z-20 w-[235px] max-w-[62vw] bg-[#FFF8E7] border-[2.5px] border-[#8B5324] rounded-[22px] shadow-[0_5px_0_rgba(139,83,36,0.22),0_10px_18px_rgba(45,22,8,0.16)] px-3.5 pt-3 pb-3 flex flex-col gap-2">
      {/* Estrellita decorativa en esquina superior izquierda sin tapar el título */}
      <img
        src="/assets/ui/fx_star.png"
        alt=""
        className="w-7 h-7 object-contain absolute -top-3 -left-3 pointer-events-none select-none drop-shadow-sm"
      />

      {/* 1. Encabezado */}
      <div className="flex items-center justify-between gap-1 pl-4">
        <span className="text-[10px] font-black text-[#8B5324] leading-tight truncate">
          {nativeLang === 'en'
            ? 'كلمة اليوم · Word of the Day'
            : 'كلمة اليوم · Palabra del día'}
        </span>
        {justClaimedToast && (
          <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-[#e8f5e9] text-[#2e7d32] shrink-0 animate-bounce">
            +5🪙 +10XP
          </span>
        )}
      </div>

      {/* 2. Palabra árabe + transliteración */}
      <div className="flex flex-col items-center gap-0.5">
        <p
          className="font-arabic text-2xl font-bold leading-tight text-center text-[#3d2314]"
          dir="rtl"
        >
          {word.ar}
        </p>
        <p
          className="text-sm italic font-medium text-[#7A543E] text-center leading-tight"
          dir="ltr"
        >
          {word.translit}
        </p>
      </div>

      {/* 3. Cajita de significado */}
      <button
        type="button"
        onClick={() => {
          sfx.click();
          setShowMeaning((v) => !v);
        }}
        className="ui-press w-full rounded-full bg-[#F3E2C7] px-3 py-1 text-center text-sm font-semibold text-[#4A2B13] cursor-pointer"
        title={nativeLang === 'en' ? 'Toggle meaning' : 'Mostrar / ocultar significado'}
      >
        {showMeaning ? (
          <span dir="ltr">{meaningText}</span>
        ) : (
          <span className="font-arabic text-xs text-[#8a4f24]" dir="rtl">
            🤔 معناها إيه؟
          </span>
        )}
      </button>

      {/* 4. Tres botones píldora puros en una sola fila */}
      <div className="grid grid-cols-3 gap-1.5 w-full" dir="rtl">
        <button
          type="button"
          onClick={() => speakWord(1.0)}
          className="ui-press h-9 rounded-full border-2 bg-[#FFD54F] border-[#B27416] text-[#4A2B13] flex items-center justify-center gap-0.5 text-[11px] font-bold font-arabic whitespace-nowrap cursor-pointer"
        >
          🔊 اسمع
        </button>

        <button
          type="button"
          onClick={() => speakWord(0.75)}
          className="ui-press h-9 rounded-full border-2 bg-[#7CC6FE] border-[#256FA8] text-[#163B5C] flex items-center justify-center gap-0.5 text-[11px] font-bold font-arabic whitespace-nowrap cursor-pointer"
        >
          🐢 بالراحة
        </button>

        <button
          type="button"
          onClick={handleSave}
          className={`ui-press h-9 rounded-full border-2 flex items-center justify-center gap-0.5 text-[11px] font-bold font-arabic whitespace-nowrap cursor-pointer ${
            isSaved
              ? 'bg-[#8CD858] border-[#3E7D22] text-[#1E4610]'
              : 'bg-[#FFF3D6] border-[#A66A2C] text-[#4A2B13]'
          }`}
        >
          {isSaved ? '✓ محفوظة' : '⭐ احفظ'}
        </button>
      </div>
    </div>
  );
}
