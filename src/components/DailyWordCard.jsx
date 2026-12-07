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
    <div className="pointer-events-auto w-[224px] sm:w-[236px] max-w-[65%] bg-[#FFFDF5]/95 border-[2.5px] border-[#5C2E16] rounded-2xl shadow-[0_4px_0_rgba(92,46,22,0.22)] px-2.5 py-2 relative z-20">
      {/* Encabezado: كلمة اليوم */}
      <div className="flex items-center justify-between gap-1 pb-1 border-b border-[#ead8bc]">
        <div className="flex items-center gap-1 min-w-0">
          <img
            src="/assets/ui/word_of_day_bookmark.png"
            alt=""
            className="w-4 h-5 object-contain shrink-0 pointer-events-none select-none"
          />
          <span className="text-[10px] font-black text-[#8a4f24] leading-tight truncate">
            {nativeLang === 'en'
              ? 'كلمة اليوم · Word of the Day'
              : 'كلمة اليوم · Palabra del día'}
          </span>
        </div>
        {justClaimedToast && (
          <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-[#e8f5e9] text-[#2e7d32] shrink-0 animate-bounce">
            +5🪙 +10XP
          </span>
        )}
      </div>

      {/* Cuerpo de la palabra: 3 capas sincronizadas */}
      <div className="mt-1.5 text-center space-y-0.5">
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
          className="mt-1 w-full px-2 py-1 rounded-xl bg-[#f7ead4] border border-[#dfc19a] text-xs font-extrabold text-[#4a2810] transition active:scale-[0.99] cursor-pointer"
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

      {/* Botones inferiores compactos en una sola fila */}
      <div className="mt-2 grid grid-cols-3 gap-1" dir="rtl">
        <button
          type="button"
          onClick={() => speakWord(1.0)}
          className="btn-cozy-bounce py-1 px-1 rounded-xl bg-[#ffd04d] border-[1.5px] border-[#8a5a18] text-[#3d2314] font-arabic font-black text-[10px] leading-tight shadow-sm cursor-pointer"
        >
          🔊 اسمع
        </button>

        <button
          type="button"
          onClick={() => speakWord(0.75)}
          className="btn-cozy-bounce py-1 px-1 rounded-xl bg-[#cfe8ff] border-[1.5px] border-[#4b80b5] text-[#1d3f63] font-arabic font-black text-[10px] leading-tight shadow-sm cursor-pointer"
        >
          🐢 بالراحة
        </button>

        <button
          type="button"
          onClick={handleSave}
          className={`btn-cozy-bounce py-1 px-1 rounded-xl border-[1.5px] font-arabic font-black text-[10px] leading-tight shadow-sm cursor-pointer ${
            isSaved
              ? 'bg-[#e8f5e9] border-[#4caf50] text-[#2e7d32]'
              : 'bg-[#f5e3c6] border-[#9c6b3b] text-[#4a2810]'
          }`}
        >
          {isSaved ? '✅ محفوظة' : '⭐ احفظ'}
        </button>
      </div>
    </div>
  );
}
