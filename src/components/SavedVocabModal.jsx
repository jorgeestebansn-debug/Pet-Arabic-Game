import React, { useMemo, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import ArabicText from './common/ArabicText';
import { audioService } from '../services/audioService';
import { sfx } from '../services/sfxService';

export default function SavedVocabModal({
  gameState,
  onToggleMastery,
  onRemoveWord,
  onClose,
}) {
  const { nativeLang } = useLanguage();
  const [filter, setFilter] = useState('all'); // 'all' | 'new' | 'mastered'
  const [search, setSearch] = useState('');

  const words = gameState.savedVocabulary || [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return words.filter((w) => {
      if (filter === 'new' && (w.mastery || 0) >= 2) return false;
      if (filter === 'mastered' && (w.mastery || 0) < 2) return false;
      if (!q) return true;
      return (
        (w.ar || '').toLowerCase().includes(q) ||
        (w.translit || '').toLowerCase().includes(q) ||
        (w.es || '').toLowerCase().includes(q) ||
        (w.en || '').toLowerCase().includes(q)
      );
    });
  }, [words, filter, search]);

  const speakWord = (text, rate = 1.0) => {
    sfx.click();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    audioService.playDialogue({ arabic: text, rate, manual: true });
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col cozy-card overflow-hidden">
      {/* Encabezado */}
      <div
        className="flex items-center justify-between gap-2 px-3.5 py-2 bg-[#f5dfc0] border-b-2 border-[#dfc19a] shrink-0"
        dir="rtl"
      >
        <div className="flex items-center gap-2">
          <ArabicText
            ar="⭐ كلماتي"
            translit="Kelmati"
            es="Mi vocabulario"
            en="My vocabulary"
            variant="header"
          />
          <span className="px-2 py-0.5 rounded-full bg-[#fff8e6] border border-[#d6aa63] text-[11px] font-black text-[#8a4f24]">
            {words.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            sfx.click();
            onClose?.();
          }}
          className="cozy-btn font-arabic px-2.5 py-1 text-xs rounded-xl"
        >
          <ArabicText ar="✕ رجوع" translit="Rogoo'" es="Volver" en="Back" variant="button" />
        </button>
      </div>

      {/* Filtros y búsqueda */}
      <div
        className="px-3 py-2 bg-[#f8e7ce] border-b border-[#e5c9a4] space-y-2 shrink-0"
        dir="rtl"
      >
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => {
              sfx.click();
              setFilter('all');
            }}
            className={`cozy-btn py-1 px-2 rounded-xl ${
              filter === 'all' ? 'cozy-btn-yellow' : ''
            }`}
          >
            <ArabicText ar="الكل" translit="El-koll" es="Todas" en="All" variant="tab" />
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.click();
              setFilter('new');
            }}
            className={`cozy-btn py-1 px-2 rounded-xl ${
              filter === 'new' ? 'cozy-btn-yellow' : ''
            }`}
          >
            <ArabicText ar="جديدة" translit="Gedeeda" es="Nuevas" en="New" variant="tab" />
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.click();
              setFilter('mastered');
            }}
            className={`cozy-btn py-1 px-2 rounded-xl ${
              filter === 'mastered' ? 'cozy-btn-yellow' : ''
            }`}
          >
            <ArabicText ar="متقنة" translit="Motqana" es="Dominadas" en="Mastered" variant="tab" />
          </button>
        </div>

        {words.length > 0 && (
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              nativeLang === 'en'
                ? 'Search Arabic, transliteration, or English...'
                : 'Buscar en árabe, pronunciación o español...'
            }
            className="w-full bg-[#fffdf8] border-2 border-[#dfc19a] rounded-xl px-3 py-1.5 text-xs text-[#3d2314]"
            dir="auto"
          />
        )}
      </div>

      {/* Lista de palabras guardadas */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2" dir="rtl">
        {words.length === 0 ? (
          <div className="py-10 px-4 text-center space-y-2">
            <span className="text-4xl block">⭐</span>
            <ArabicText
              ar="لسه مفيش كلمات محفوظة"
              translit="Lessa mafeesh kalemat mahfooza"
              es="Todavía no tienes palabras guardadas"
              en="No saved words yet"
              variant="card"
            />
            <p className="text-xs font-bold text-[#7a4b26]" dir="ltr">
              {nativeLang === 'en'
                ? 'Save words from Word of the Day or tap any word while reading in the Library!'
                : '¡Guarda palabras desde Palabra del día o toca cualquier palabra al leer en la Biblioteca!'}
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-8 text-center text-xs font-bold text-[#7a4b26]">
            {nativeLang === 'en' ? 'No matching words.' : 'No hay palabras que coincidan.'}
          </div>
        ) : (
          filtered.map((word) => {
            const isMastered = (word.mastery || 0) >= 2;
            const meaning =
              nativeLang === 'en' ? word.en || word.es : word.es || word.en;

            return (
              <div
                key={word.id || word.ar}
                className={`p-3 rounded-2xl border-2 transition space-y-1.5 ${
                  isMastered
                    ? 'bg-[#f1faee] border-[#81c784]'
                    : 'bg-[#fffdf8] border-[#dfc19a]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p
                      className="font-arabic font-black text-lg text-[#3d2314] leading-snug"
                      dir="rtl"
                    >
                      {word.ar}
                    </p>
                    {word.translit && (
                      <p
                        className="text-xs italic font-bold text-[#9c5a25] leading-tight"
                        dir="ltr"
                      >
                        {word.translit}
                      </p>
                    )}
                    {meaning && (
                      <p
                        className="text-xs font-extrabold text-[#4a2810] mt-0.5"
                        dir="ltr"
                      >
                        {meaning}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakWord(word.ar, 1.0)}
                      className="w-8 h-8 rounded-full bg-[#ffd04d] border border-[#8a5a18] flex items-center justify-center text-xs shadow-sm"
                      title="اسمع"
                    >
                      🔊
                    </button>
                    <button
                      type="button"
                      onClick={() => speakWord(word.ar, 0.75)}
                      className="w-8 h-8 rounded-full bg-[#cfe8ff] border border-[#4b80b5] flex items-center justify-center text-xs shadow-sm"
                      title="بالراحة"
                    >
                      🐢
                    </button>
                  </div>
                </div>

                {word.contextAr && word.contextAr !== word.ar && (
                  <p
                    className="text-[11px] font-arabic text-[#6e492e] bg-[#f7ead4]/70 rounded-xl px-2.5 py-1 border border-[#e5c9a4]"
                    dir="rtl"
                  >
                    «{word.contextAr}»
                  </p>
                )}

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      onToggleMastery?.(word.id || word.ar);
                    }}
                    className={`px-2.5 py-1 rounded-xl text-[10px] font-black border transition cursor-pointer ${
                      isMastered
                        ? 'bg-[#e8f5e9] border-[#4caf50] text-[#2e7d32]'
                        : 'bg-[#fff3d1] border-[#d6aa63] text-[#8a4f24]'
                    }`}
                  >
                    {isMastered
                      ? nativeLang === 'en'
                        ? '✅ Mastered'
                        : '✅ Dominada'
                      : nativeLang === 'en'
                        ? '⭐ Mark mastered'
                        : '⭐ Marcar dominada'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      onRemoveWord?.(word.id || word.ar);
                    }}
                    className="px-2 py-1 rounded-xl text-[10px] font-bold text-[#b71c1c] hover:bg-[#ffebee] transition cursor-pointer"
                  >
                    🗑️ {nativeLang === 'en' ? 'Remove' : 'Quitar'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
