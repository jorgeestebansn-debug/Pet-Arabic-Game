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
    <div
      className="pointer-events-auto relative z-20 w-[228px] sm:w-[244px] max-w-[66%] px-3.5 pt-4 pb-3 bg-no-repeat bg-center drop-shadow-md"
      style={{
        backgroundImage: "url('/assets/ui/panel_word_of_day.png')",
        backgroundSize: '100% 100%',
      }}
    >
      {/* Encabezado: كلمة اليوم */}
      <div className="flex items-center justify-between gap-1 pl-5 pr-1">
        <span className="text-[10px] font-black text-[#8a4f24] leading-tight truncate">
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

      {/* Cuerpo de la palabra: 3 capas sincronizadas */}
      <div className="mt-1 text-center space-y-0.5">
        <p
          className="font-arabic font-black text-xl text-[#3d2314] leading-snug"
          dir="rtl"
        >
          {word.ar}
        </p>
        <p
          className="text-xs italic font-bold text-[#9c5a25] leading-tight"
          dir="ltr"
        >
          {word.translit}
        </p>

        <button
          type="button"
          onClick={() => {
            sfx.click();
            setShowMeaning((v) => !v);
          }}
          className="ui-press mt-1 w-full px-2 py-1 rounded-full bg-[#f5dfc0]/85 border border-[#d6b180] text-xs font-extrabold text-[#4a2810] cursor-pointer"
          title={nativeLang === 'en' ? 'Toggle meaning' : 'Mostrar / ocultar significado'}
        >
          {showMeaning ? (
            <span dir="ltr">{meaningText}</span>
          ) : (
            <span className="font-arabic text-[11px] text-[#8a4f24]" dir="rtl">
              🤔 معناها إيه؟
            </span>
          )}
        </button>
      </div>

      {/* Botones inferiores con sprites glossy (1.0x, 0.75x, Guardar) */}
      <div className="mt-2 grid grid-cols-3 gap-1.5 items-center" dir="rtl">
        <button
          type="button"
          onClick={() => speakWord(1.0)}
          className="ui-press flex flex-col items-center justify-center cursor-pointer"
          title="اسمع (1.0x)"
        >
          <img
            src="/assets/ui/btn_audio_normal.png"
            alt="اسمع"
            className="h-7 w-auto object-contain drop-shadow-sm pointer-events-none select-none"
          />
          <span className="font-arabic text-[9px] font-black text-[#3d2314] leading-none mt-0.5">
            اسمع
          </span>
        </button>

        <button
          type="button"
          onClick={() => speakWord(0.75)}
          className="ui-press flex flex-col items-center justify-center cursor-pointer"
          title="بالراحة (0.75x)"
        >
          <img
            src="/assets/ui/btn_audio_slow.png"
            alt="بالراحة"
            className="h-7 w-auto object-contain drop-shadow-sm pointer-events-none select-none"
          />
          <span className="font-arabic text-[9px] font-black text-[#1d3f63] leading-none mt-0.5">
            بالراحة
          </span>
        </button>

        <button
          type="button"
          onClick={handleSave}
          className="ui-press flex flex-col items-center justify-center cursor-pointer"
          title={isSaved ? 'محفوظة' : 'احفظ'}
        >
          <img
            src={isSaved ? '/assets/ui/btn_check.png' : '/assets/ui/icon_bookmark.png'}
            alt={isSaved ? 'محفوظة' : 'احفظ'}
            className="h-7 w-auto object-contain drop-shadow-sm pointer-events-none select-none"
          />
          <span
            className={`font-arabic text-[9px] font-black leading-none mt-0.5 ${
              isSaved ? 'text-[#2e7d32]' : 'text-[#8a4f24]'
            }`}
          >
            {isSaved ? 'محفوظة' : 'احفظ'}
          </span>
        </button>
      </div>
    </div>
  );
}
