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
    <div className="pointer-events-auto relative z-20 w-[256px] max-w-[66vw] aspect-[732/594] select-none drop-shadow-md -ml-2 -mt-2">
      {/* Sprite glossy exacto con su relación de aspecto 732x594 */}
      <img
        src="/assets/ui/panel_word_of_day.png"
        alt="كلمة اليوم"
        className="w-full h-full object-contain pointer-events-none select-none"
      />

      {/* 1. Encabezado centrado a la derecha de la estrella (sin tocarla) */}
      <div
        style={{ left: '31%', right: '9%', top: '18.5%', height: '12%' }}
        className="absolute flex items-center justify-center gap-1"
      >
        <span className="text-[10px] font-black text-[#6b3c17] leading-none truncate tracking-tight">
          {nativeLang === 'en'
            ? 'كلمة اليوم · Word of the Day'
            : 'كلمة اليوم · Palabra del día'}
        </span>
        {justClaimedToast && (
          <span className="text-[8.5px] font-black px-1 py-0.5 rounded-full bg-[#e8f5e9] text-[#2e7d32] shrink-0 animate-bounce">
            +5
          </span>
        )}
      </div>

      {/* 2. Palabra árabe + transliteración en el cuerpo crema */}
      <div
        style={{ left: '14%', right: '8%', top: '31.5%', height: '29%' }}
        className="absolute flex flex-col items-center justify-center"
      >
        <p
          className="font-arabic text-xl sm:text-2xl font-black leading-tight text-center text-[#3d2314] truncate max-w-full"
          dir="rtl"
        >
          {word.ar}
        </p>
        <p
          className="text-xs italic font-bold text-[#7A543E] text-center leading-tight truncate max-w-full"
          dir="ltr"
        >
          {word.translit}
        </p>
      </div>

      {/* 3. Significado exactamente dentro de la píldora crema dibujada */}
      <button
        type="button"
        onClick={() => {
          sfx.click();
          setShowMeaning((v) => !v);
        }}
        style={{ left: '15%', right: '8%', top: '61.5%', height: '12.5%' }}
        className="ui-press absolute flex items-center justify-center px-2 text-xs font-extrabold text-[#4A2B13] cursor-pointer bg-transparent"
        title={nativeLang === 'en' ? 'Toggle meaning' : 'Mostrar / ocultar significado'}
      >
        {showMeaning ? (
          <span className="truncate" dir="ltr">
            {meaningText}
          </span>
        ) : (
          <span className="font-arabic text-[11px] text-[#8a4f24]" dir="rtl">
            🤔 معناها إيه؟
          </span>
        )}
      </button>

      {/* 4. Botón VERDE (izquierda): Audio normal 1.0x (sin emojis) */}
      <button
        type="button"
        onClick={() => speakWord(1.0)}
        style={{ left: '13.5%', width: '27.0%', top: '76.8%', height: '15.7%' }}
        className="ui-press absolute flex items-center justify-center gap-1 font-arabic font-black text-[11px] text-[#1c4610] whitespace-nowrap cursor-pointer bg-transparent"
        title="اسمع (1.0x)"
      >
        اسمع
      </button>

      {/* 5. Botón AZUL (centro): Audio lento 0.75x (sin emojis) */}
      <button
        type="button"
        onClick={() => speakWord(0.75)}
        style={{ left: '41.8%', width: '25.5%', top: '76.8%', height: '15.7%' }}
        className="ui-press absolute flex items-center justify-center gap-1 font-arabic font-black text-[11px] text-[#12385c] whitespace-nowrap cursor-pointer bg-transparent"
        title="بالراحة (0.75x)"
      >
        بالراحة
      </button>

      {/* 6. Botón AMARILLO (derecha): Guardar con tu ícono de marcador */}
      <button
        type="button"
        onClick={handleSave}
        style={{ left: '69.3%', width: '24.5%', top: '76.8%', height: '15.0%' }}
        className="ui-press absolute flex items-center justify-center gap-0.5 font-arabic font-black text-[10px] text-[#4a2810] whitespace-nowrap cursor-pointer bg-transparent"
        title={isSaved ? 'محفوظة' : 'احفظ'}
      >
        <img
          src={isSaved ? '/assets/ui/fx_check.png' : '/assets/ui/icon_bookmark.png'}
          alt=""
          className="w-3.5 h-3.5 object-contain pointer-events-none select-none shrink-0"
        />
        <span>{isSaved ? 'محفوظة' : 'احفظ'}</span>
      </button>
    </div>
  );
}
