import React, { useMemo, useRef, useState } from 'react';
import dailyWords from '../data/dailyWords.json';
import {
  DICTIONARY_CATEGORIES,
  DICTIONARY_CATEGORY_MAP,
} from '../data/dictionaryCategories';
import { useLanguage } from '../context/LanguageContext';
import ArabicText from './common/ArabicText';
import { audioService } from '../services/audioService';
import { sfx } from '../services/sfxService';

const PAGE_SIZE = 30;

function normalizeArabicForSearch(str = '') {
  return String(str)
    .toLowerCase()
    .replace(/[\u064b-\u065f\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}

export default function SavedVocabModal({
  gameState,
  onSaveWord,
  onToggleMastery,
  onRemoveWord,
  onClose,
}) {
  const { nativeLang } = useLanguage();
  const [activeSubTab, setActiveSubTab] = useState('mine'); // 'mine' | 'dictionary'
  const [filter, setFilter] = useState('all'); // 'all' | 'new' | 'mastered'
  const [search, setSearch] = useState('');
  const [dictSearch, setDictSearch] = useState('');
  const [dictCategory, setDictCategory] = useState('all');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const dictScrollRef = useRef(null);
  const catScrollRef = useRef(null);

  const words = gameState.savedVocabulary || [];

  const savedSet = useMemo(() => {
    const set = new Set();
    words.forEach((w) => {
      if (w?.ar) set.add(w.ar);
      if (w?.id) set.add(w.id);
    });
    return set;
  }, [words]);

  const filteredMine = useMemo(() => {
    const q = normalizeArabicForSearch(search);
    return words.filter((w) => {
      if (filter === 'new' && (w.mastery || 0) >= 2) return false;
      if (filter === 'mastered' && (w.mastery || 0) < 2) return false;
      if (!q) return true;
      return (
        normalizeArabicForSearch(w.ar).includes(q) ||
        (w.translit || '').toLowerCase().includes(q) ||
        (w.es || '').toLowerCase().includes(q) ||
        (w.en || '').toLowerCase().includes(q)
      );
    });
  }, [words, filter, search]);

  const categoryCounts = useMemo(() => {
    const counts = { all: dailyWords.length };
    dailyWords.forEach((w) => {
      const cat = w.category || 'general';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, []);

  const visibleCategories = useMemo(
    () => DICTIONARY_CATEGORIES.filter((c) => (categoryCounts[c.id] || 0) > 0),
    [categoryCounts]
  );

  const filteredDict = useMemo(() => {
    const q = normalizeArabicForSearch(dictSearch);
    return dailyWords.filter((w) => {
      if (dictCategory !== 'all' && (w.category || 'general') !== dictCategory) {
        return false;
      }
      if (!q) return true;
      return (
        normalizeArabicForSearch(w.ar).includes(q) ||
        (w.translit || '').toLowerCase().includes(q) ||
        (w.es || '').toLowerCase().includes(q) ||
        (w.en || '').toLowerCase().includes(q)
      );
    });
  }, [dictSearch, dictCategory]);

  const visibleDict = useMemo(
    () => filteredDict.slice(0, visibleCount),
    [filteredDict, visibleCount]
  );

  const speakWord = (text, rate = 1.0) => {
    sfx.click();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    audioService.playDialogue({ arabic: text, rate, manual: true });
  };

  const handleToggleDictSave = (entry) => {
    const wordId = `word_${entry.ar}`;
    const alreadySaved = savedSet.has(entry.ar) || savedSet.has(wordId);
    if (alreadySaved) {
      sfx.click();
      onRemoveWord?.(wordId);
      onRemoveWord?.(entry.ar);
    } else {
      sfx.correct();
      onSaveWord?.({
        id: wordId,
        ar: entry.ar,
        translit: entry.translit,
        es: entry.es,
        en: entry.en,
        contextAr: entry.ar,
        sourceBookId: 'dictionary',
        savedAt: new Date().toISOString(),
        mastery: 0,
      });
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col cozy-card overflow-hidden">
      {/* Encabezado */}
      <div
        className="flex items-center justify-between gap-2 px-3.5 py-2 bg-[#f5dfc0] border-b-2 border-[#dfc19a] shrink-0"
        dir="rtl"
      >
        <div className="flex items-center gap-2">
          {activeSubTab === 'mine' ? (
            <ArabicText
              ar="⭐ كلماتي"
              translit="Kelmati"
              es="Mis palabras"
              en="My Words"
              variant="header"
            />
          ) : (
            <ArabicText
              ar="📖 القاموس"
              translit="El-qamoos"
              es="Diccionario"
              en="Dictionary"
              variant="header"
            />
          )}
          <span className="px-2 py-0.5 rounded-full bg-[#fff8e6] border border-[#d6aa63] text-[10px] font-black text-[#8a4f24]">
            {activeSubTab === 'mine'
              ? `${words.length}`
              : `${dailyWords.length} كلمة`}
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

      {/* Selector de 2 pestañas: كلماتي vs القاموس */}
      <div
        className="grid grid-cols-2 gap-1.5 px-3 py-1.5 bg-[#f5dfc0] border-b border-[#e5c9a4] shrink-0"
        dir="rtl"
      >
        <button
          type="button"
          onClick={() => {
            sfx.click();
            setActiveSubTab('mine');
          }}
          className={`cozy-btn py-1.5 px-2 rounded-xl ${
            activeSubTab === 'mine' ? 'cozy-btn-yellow' : ''
          }`}
        >
          <ArabicText
            ar={`⭐ كلماتي (${words.length})`}
            translit="Kelmati"
            es="Mis palabras"
            en="My Words"
            variant="tab"
          />
        </button>

        <button
          type="button"
          onClick={() => {
            sfx.click();
            setActiveSubTab('dictionary');
          }}
          className={`cozy-btn py-1.5 px-2 rounded-xl ${
            activeSubTab === 'dictionary' ? 'cozy-btn-yellow' : ''
          }`}
        >
          <ArabicText
            ar={`📖 القاموس (${dailyWords.length})`}
            translit="El-qamoos"
            es="Diccionario"
            en="Dictionary"
            variant="tab"
          />
        </button>
      </div>

      {/* PESTAÑA 1: MIS PALABRAS (كلماتي) */}
      {activeSubTab === 'mine' && (
        <>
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
              <div className="relative">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    nativeLang === 'en'
                      ? 'Search in Arabic, pronunciation, or English...'
                      : 'Buscar en árabe, pronunciación o español...'
                  }
                  className="w-full bg-[#fffdf8] border-2 border-[#dfc19a] rounded-xl px-3 py-1.5 pl-8 text-xs text-[#3d2314]"
                  dir="auto"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#e5c9a4] text-[#3d2314] text-[10px] font-black flex items-center justify-center"
                    aria-label="Clear search"
                  >
                    ✕
                  </button>
                )}
              </div>
            )}
          </div>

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
                    ? 'Save words from Word of the Day, the Library, or the Dictionary tab!'
                    : '¡Guarda palabras desde Palabra del día, la Biblioteca o la pestaña Diccionario!'}
                </p>
              </div>
            ) : filteredMine.length === 0 ? (
              <div className="py-8 text-center">
                <ArabicText
                  ar="مفيش نتايج"
                  translit="Mafeesh natayeg"
                  es="No se encontraron resultados"
                  en="No results found"
                  variant="card"
                />
              </div>
            ) : (
              filteredMine.map((word) => {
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
        </>
      )}

      {/* PESTAÑA 2: DICCIONARIO COMPLETO (القاموس) */}
      {activeSubTab === 'dictionary' && (
        <div
          ref={dictScrollRef}
          className="flex-1 min-h-0 overflow-y-auto flex flex-col"
          dir="rtl"
        >
          {/* Buscador + barra horizontal de secciones fijos arriba (sticky top-0) */}
          <div className="sticky top-0 z-10 px-3 py-2 bg-[#f8e7ce] border-b border-[#e5c9a4] space-y-1.5">
            <div className="relative">
              <input
                type="text"
                value={dictSearch}
                onChange={(e) => {
                  setDictSearch(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder={
                  nativeLang === 'en'
                    ? 'Search in Arabic, pronunciation, or English...'
                    : 'Buscar en árabe, pronunciación o español...'
                }
                className="w-full bg-[#fffdf8] border-2 border-[#dfc19a] rounded-xl px-3 py-1.5 pl-8 text-xs text-[#3d2314]"
                dir="auto"
              />
              {dictSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setDictSearch('');
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#e5c9a4] text-[#3d2314] text-[10px] font-black flex items-center justify-center"
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Barra horizontal desplazable de categorías temáticas con flechas y scrollbar visible */}
            <div className="flex items-center gap-1" dir="ltr">
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  catScrollRef.current?.scrollBy({ left: -170, behavior: 'smooth' });
                }}
                className="w-6 h-10 rounded-xl bg-[#f5dfc0] border border-[#cfa87b] text-[#5C2E16] font-black text-xs flex items-center justify-center shrink-0 shadow-sm active:scale-95 cursor-pointer"
                aria-label="Scroll left"
              >
                ◀
              </button>

              <div
                ref={catScrollRef}
                dir="rtl"
                className="flex-1 min-w-0 overflow-x-scroll flex items-center gap-1.5 pb-2 [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-[#ead3b0] [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#b57c3e] [&::-webkit-scrollbar-thumb]:rounded-full"
              >
                {visibleCategories.map((cat) => {
                  const isActive = dictCategory === cat.id;
                  const count = categoryCounts[cat.id] || 0;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        sfx.click();
                        setDictCategory(cat.id);
                        setVisibleCount(PAGE_SIZE);
                        dictScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`cozy-btn px-2.5 py-1 rounded-xl shrink-0 flex items-center gap-1 ${
                        isActive ? 'cozy-btn-yellow' : 'bg-[#fffaf0]'
                      }`}
                    >
                      <span className="text-xs leading-none">{cat.icon}</span>
                      <ArabicText
                        ar={`${cat.ar} (${count})`}
                        translit={cat.translit}
                        es={cat.es}
                        en={cat.en}
                        variant="tab"
                      />
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  catScrollRef.current?.scrollBy({ left: 170, behavior: 'smooth' });
                }}
                className="w-6 h-10 rounded-xl bg-[#f5dfc0] border border-[#cfa87b] text-[#5C2E16] font-black text-xs flex items-center justify-center shrink-0 shadow-sm active:scale-95 cursor-pointer"
                aria-label="Scroll right"
              >
                ▶
              </button>
            </div>

            <div className="flex items-center justify-between text-[10px] font-bold text-[#7a4b26]">
              <span>{filteredDict.length} كلمة</span>
              <span dir="ltr">
                {nativeLang === 'en'
                  ? `Showing ${visibleDict.length} of ${filteredDict.length}`
                  : `Mostrando ${visibleDict.length} de ${filteredDict.length}`}
              </span>
            </div>
          </div>

          <div className="p-3 space-y-2 flex-1">
            {visibleDict.length === 0 ? (
              <div className="py-10 text-center">
                <ArabicText
                  ar="مفيش نتايج"
                  translit="Mafeesh natayeg"
                  es="No se encontraron resultados"
                  en="No results found"
                  variant="card"
                />
              </div>
            ) : (
              <>
                {visibleDict.map((entry) => {
                  const wordId = `word_${entry.ar}`;
                  const isSaved = savedSet.has(entry.ar) || savedSet.has(wordId);
                  const meaning =
                    nativeLang === 'en' ? entry.en || entry.es : entry.es || entry.en;
                  const catInfo = DICTIONARY_CATEGORY_MAP[entry.category || 'general'];

                  return (
                    <div
                      key={entry.id}
                      className="p-2.5 rounded-2xl border-2 bg-[#fffdf8] border-[#dfc19a] flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p
                            className="font-arabic font-black text-base text-[#3d2314] leading-snug"
                            dir="rtl"
                          >
                            {entry.ar}
                          </p>
                          {dictCategory === 'all' && catInfo && (
                            <span className="px-1.5 py-0.5 rounded-full bg-[#f7ead4] border border-[#e5c9a4] text-[9px] font-bold text-[#7a4b26]">
                              {catInfo.icon} {nativeLang === 'en' ? catInfo.en : catInfo.es}
                            </span>
                          )}
                        </div>
                        <p
                          className="text-xs italic font-bold text-[#9c5a25] leading-tight"
                          dir="ltr"
                        >
                          {entry.translit}
                        </p>
                        <p
                          className="text-xs font-extrabold text-[#4a2810] mt-0.5"
                          dir="ltr"
                        >
                          {meaning}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => speakWord(entry.ar, 1.0)}
                          className="w-8 h-8 rounded-full bg-[#ffd04d] border border-[#8a5a18] flex items-center justify-center text-xs shadow-sm"
                          title="اسمع"
                        >
                          🔊
                        </button>
                        <button
                          type="button"
                          onClick={() => speakWord(entry.ar, 0.75)}
                          className="w-8 h-8 rounded-full bg-[#cfe8ff] border border-[#4b80b5] flex items-center justify-center text-xs shadow-sm"
                          title="بالراحة"
                        >
                          🐢
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleDictSave(entry)}
                          className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs shadow-sm transition cursor-pointer ${
                            isSaved
                              ? 'bg-[#e8f5e9] border-[#4caf50] text-[#2e7d32]'
                              : 'bg-[#f5e3c6] border-[#9c6b3b] text-[#4a2810]'
                          }`}
                          title={isSaved ? 'محفوظة' : 'احفظ'}
                        >
                          {isSaved ? '✅' : '⭐'}
                        </button>
                      </div>
                    </div>
                  );
                })}

                {visibleCount < filteredDict.length && (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setVisibleCount((c) => c + PAGE_SIZE);
                    }}
                    className="w-full cozy-btn cozy-btn-yellow py-2 px-3 rounded-2xl mt-2"
                  >
                    <ArabicText
                      ar="عرض المزيد"
                      translit="Ard el-mazeed"
                      es="Ver más"
                      en="Load more"
                      variant="button"
                    />
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
