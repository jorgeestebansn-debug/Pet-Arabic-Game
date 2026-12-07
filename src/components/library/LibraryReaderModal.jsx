import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LIBRARY_TEXTS } from '../../data/libraryTexts';
import { useLanguage } from '../../context/LanguageContext';
import ArabicText from '../common/ArabicText';
import { audioService } from '../../services/audioService';
import { sfx } from '../../services/sfxService';

const LEVEL_FILTERS = [
  { id: 'ALL', ar: 'الكل', es: 'Todos', en: 'All' },
  { id: 'A1', ar: 'A1', es: 'A1', en: 'A1' },
  { id: 'A2', ar: 'A2', es: 'A2', en: 'A2' },
  { id: 'B1', ar: 'B1', es: 'B1', en: 'B1' },
];

const FONT_SIZES = ['text-base', 'text-lg', 'text-xl', 'text-2xl'];

function cleanArabicWord(raw = '') {
  return String(raw)
    .replace(/[؟،.,!:"'()«»\-—]/g, '')
    .trim();
}

function makeWordId(arWord) {
  return `word_${cleanArabicWord(arWord)}`;
}

function lookupWordDefinition(rawWord, activeText) {
  const cleaned = cleanArabicWord(rawWord);
  if (!cleaned) return null;

  // 1. Buscar en wordGlossary y vocab del libro actual
  if (activeText?.wordGlossary?.[cleaned]) {
    return activeText.wordGlossary[cleaned];
  }
  const inVocab = activeText?.vocab?.find(
    (v) => cleanArabicWord(v.ar) === cleaned
  );
  if (inVocab) return inVocab;

  // 2. Respaldo: buscar en los demás libros
  for (const book of LIBRARY_TEXTS) {
    if (book.wordGlossary?.[cleaned]) return book.wordGlossary[cleaned];
    const found = book.vocab?.find((v) => cleanArabicWord(v.ar) === cleaned);
    if (found) return found;
  }

  return null;
}

export default function LibraryReaderModal({
  gameState,
  onBuyBook,
  onSaveVocabWord,
  onRemoveVocabWord,
  onCompleteReading,
  onClose,
}) {
  const {
    nativeLang,
    showTranslit: globalTranslit,
    showTranslation: globalTranslation,
  } = useLanguage();

  // Estantería
  const [shelfFilter, setShelfFilter] = useState('ALL'); // 'ALL' | 'OWNED'
  const [selectedLevel, setSelectedLevel] = useState('ALL');
  const [activeText, setActiveText] = useState(null);
  const [missingCoinsBanner, setMissingCoinsBanner] = useState(0);

  // Modo de lectura: 'cards' | 'kindle'
  const [readingMode, setReadingMode] = useState('cards');

  // Controles de práctica
  const [showTranslit, setShowTranslit] = useState(globalTranslit);
  const [showTranslation, setShowTranslation] = useState(globalTranslation);
  const [audioRate, setAudioRate] = useState(1.0);
  const [fontIdx, setFontIdx] = useState(1);
  const [revealedCards, setRevealedCards] = useState({});
  const [revealedParagraphs, setRevealedParagraphs] = useState({});
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState(-1);

  // Popover estilo Kindle al tocar cualquier palabra árabe
  const [selectedWordPopup, setSelectedWordPopup] = useState(null);
  const [customMeaningInput, setCustomMeaningInput] = useState('');

  const stopAllRef = useRef(false);
  const completedIds = gameState.completedReadings || [];
  const ownedBooks = gameState.ownedBooks || [];
  const savedVocabulary = gameState.savedVocabulary || [];

  const savedWordSet = useMemo(() => {
    const set = new Set();
    savedVocabulary.forEach((w) => {
      if (w?.ar) set.add(cleanArabicWord(w.ar));
      if (w?.id) set.add(w.id);
    });
    return set;
  }, [savedVocabulary]);

  const isBookUnlocked = (book) =>
    (book.price || 0) === 0 || ownedBooks.includes(book.id);

  useEffect(() => {
    return () => {
      stopAllRef.current = true;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopSpeech = () => {
    stopAllRef.current = true;
    setIsPlayingAll(false);
    setActiveSentenceIdx(-1);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const speakArabic = (arabicText, rate = audioRate) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    audioService.playDialogue({ arabic: arabicText, rate, manual: true });
  };

  const handlePlayAll = async () => {
    if (!activeText) return;
    if (isPlayingAll) {
      stopSpeech();
      return;
    }

    stopAllRef.current = false;
    setIsPlayingAll(true);

    for (let i = 0; i < activeText.sentences.length; i += 1) {
      if (stopAllRef.current) break;
      setActiveSentenceIdx(i);
      const sentence = activeText.sentences[i];
      await new Promise((resolve) => {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
          setTimeout(resolve, 1200);
          return;
        }
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(sentence.ar);
        utter.lang = 'ar-EG';
        utter.rate = audioRate;
        utter.onend = () => setTimeout(resolve, 250);
        utter.onerror = () => resolve();
        window.speechSynthesis.speak(utter);
      });
    }

    setIsPlayingAll(false);
    setActiveSentenceIdx(-1);
  };

  // Agrupar oraciones por paragraphIndex para Modo Libro / Kindle
  const paragraphs = useMemo(() => {
    if (!activeText) return [];
    const map = new Map();
    activeText.sentences.forEach((s, idx) => {
      const pIdx = s.paragraphIndex ?? Math.floor(idx / 3);
      if (!map.has(pIdx)) map.set(pIdx, []);
      map.get(pIdx).push({ ...s, sentenceIdx: idx });
    });
    return Array.from(map.values());
  }, [activeText]);

  const filteredTexts = useMemo(() => {
    return LIBRARY_TEXTS.filter((t) => {
      if (selectedLevel !== 'ALL' && t.level !== selectedLevel) return false;
      if (shelfFilter === 'OWNED' && !isBookUnlocked(t)) return false;
      return true;
    });
  }, [selectedLevel, shelfFilter, ownedBooks]);

  const handleOpenText = (text) => {
    sfx.click();
    stopSpeech();
    setRevealedCards({});
    setRevealedParagraphs({});
    setSelectedWordPopup(null);
    setReadingMode(text.defaultMode === 'kindle' ? 'kindle' : 'cards');
    setActiveText(text);
  };

  const handlePurchaseClick = (e, book) => {
    e.stopPropagation();
    const price = book.price || 0;
    if (gameState.coins < price) {
      sfx.wrong();
      setMissingCoinsBanner(price - gameState.coins);
      setTimeout(() => setMissingCoinsBanner(0), 2600);
      return;
    }
    sfx.coin();
    const ok = onBuyBook?.(book);
    if (ok) {
      handleOpenText(book);
    }
  };

  const handleWordClick = (e, rawToken, sentence) => {
    e.stopPropagation();
    const cleaned = cleanArabicWord(rawToken);
    if (!cleaned || !/[\u0600-\u06FF]/.test(cleaned)) return;

    sfx.click();
    const def = lookupWordDefinition(cleaned, activeText);
    const savedEntry = savedVocabulary.find(
      (w) => cleanArabicWord(w.ar) === cleaned || w.id === makeWordId(cleaned)
    );

    setCustomMeaningInput(
      savedEntry
        ? nativeLang === 'en'
          ? savedEntry.en || ''
          : savedEntry.es || ''
        : ''
    );
    setSelectedWordPopup({
      id: makeWordId(cleaned),
      ar: cleaned,
      translit: def?.translit || savedEntry?.translit || '',
      es: def?.es || savedEntry?.es || '',
      en: def?.en || savedEntry?.en || '',
      contextAr: sentence.ar,
      contextEs: sentence.es,
      contextEn: sentence.en,
      sourceBookId: activeText?.id || '',
    });
  };

  const handleSaveSelectedWord = () => {
    if (!selectedWordPopup) return;
    sfx.correct();
    const note = customMeaningInput.trim();
    const wordObj = {
      id: selectedWordPopup.id,
      ar: selectedWordPopup.ar,
      translit: selectedWordPopup.translit || '',
      es:
        selectedWordPopup.es ||
        (nativeLang === 'es' && note ? note : selectedWordPopup.contextEs || ''),
      en:
        selectedWordPopup.en ||
        (nativeLang === 'en' && note ? note : selectedWordPopup.contextEn || ''),
      contextAr: selectedWordPopup.contextAr,
      sourceBookId: selectedWordPopup.sourceBookId,
      savedAt: new Date().toISOString(),
      mastery: 0,
    };
    onSaveVocabWord?.(wordObj);
  };

  const handleRemoveSelectedWord = () => {
    if (!selectedWordPopup) return;
    sfx.click();
    onRemoveVocabWord?.(selectedWordPopup.id);
  };

  const renderClickableArabic = (sentence, fontClass) => {
    const tokens = sentence.ar.split(/(\s+)/);
    return (
      <span className={`font-arabic font-bold ${fontClass} text-[#3d2314]`} dir="rtl">
        {tokens.map((tok, i) => {
          if (/^\s+$/.test(tok)) return <React.Fragment key={i}>{tok}</React.Fragment>;
          const cleaned = cleanArabicWord(tok);
          const isArabic = /[\u0600-\u06FF]/.test(cleaned);
          if (!isArabic) return <React.Fragment key={i}>{tok}</React.Fragment>;
          const isSaved =
            savedWordSet.has(cleaned) || savedWordSet.has(makeWordId(cleaned));
          return (
            <span
              key={i}
              onClick={(e) => handleWordClick(e, tok, sentence)}
              className={`cursor-pointer transition hover:bg-amber-200/50 rounded px-0.5 ${
                isSaved ? 'bg-amber-200/70 underline decoration-amber-500/70' : ''
              }`}
            >
              {tok}
            </span>
          );
        })}
      </span>
    );
  };

  const handleToggleReveal = (idx) => {
    if (showTranslit && showTranslation) return;
    sfx.click();
    setRevealedCards((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleFinishReading = () => {
    if (!activeText) return;
    stopSpeech();
    sfx.correct();
    onCompleteReading?.(activeText);
  };

  const isPopupSaved = selectedWordPopup
    ? savedWordSet.has(selectedWordPopup.ar) ||
      savedWordSet.has(selectedWordPopup.id)
    : false;

  return (
    <div className="absolute inset-0 z-50 bg-[#faecd6] flex flex-col overflow-hidden">
      {/* Encabezado limpio superior */}
      <div
        className="flex items-center justify-between gap-2 px-3 py-2 bg-[#f5dfc0] border-b-2 border-[#dfc19a] shrink-0"
        dir="rtl"
      >
        {activeText ? (
          <div className="min-w-0 flex-1">
            <ArabicText
              ar={`📖 ${activeText.title.ar}`}
              translit={activeText.title.translit}
              es={activeText.title.es}
              en={activeText.title.en}
              variant="header"
            />
          </div>
        ) : (
          <ArabicText
            ar="📚 المكتبة"
            translit="El-maktaba"
            es="Estantería de Lecturas"
            en="Reading Shelf"
            variant="header"
          />
        )}

        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className="px-2 py-0.5 rounded-full bg-[#fff8e6] border border-[#d6aa63] text-[11px] font-black text-[#8a4f24]"
            title="الكلمات المحفوظة"
          >
            ⭐ {savedVocabulary.length}
          </span>
          <button
            type="button"
            onClick={() => {
              sfx.click();
              stopSpeech();
              setSelectedWordPopup(null);
              if (activeText) {
                setActiveText(null);
              } else {
                onClose?.();
              }
            }}
            className="cozy-btn font-arabic px-2.5 py-1 text-xs rounded-xl shrink-0"
          >
            <ArabicText ar="✕ رجوع" translit="Rogoo'" es="Volver" en="Back" variant="button" />
          </button>
        </div>
      </div>

      {/* VISTA A: Estantería de Lecturas */}
      {!activeText && (
        <>
          {/* Filtro الكل / كتبي */}
          <div
            className="grid grid-cols-2 gap-1.5 px-3 pt-2 pb-1 bg-[#f8e7ce] shrink-0"
            dir="rtl"
          >
            <button
              type="button"
              onClick={() => {
                sfx.click();
                setShelfFilter('ALL');
              }}
              className={`cozy-btn py-1 px-2 rounded-xl ${
                shelfFilter === 'ALL' ? 'cozy-btn-yellow' : ''
              }`}
            >
              <ArabicText ar="📚 الكل" translit="El-koll" es="Todos" en="All" variant="tab" />
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click();
                setShelfFilter('OWNED');
              }}
              className={`cozy-btn py-1 px-2 rounded-xl ${
                shelfFilter === 'OWNED' ? 'cozy-btn-yellow' : ''
              }`}
            >
              <ArabicText ar="📖 كتبي" translit="Kotobi" es="Mis libros" en="My books" variant="tab" />
            </button>
          </div>

          {/* Filtros de nivel */}
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#f8e7ce] border-b border-[#e5c9a4] shrink-0"
            dir="rtl"
          >
            {LEVEL_FILTERS.map((lvl) => {
              const active = selectedLevel === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setSelectedLevel(lvl.id);
                  }}
                  className={`cozy-btn px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                    active ? 'cozy-btn-yellow' : ''
                  }`}
                >
                  {lvl.id === 'ALL'
                    ? `${lvl.ar} (${nativeLang === 'en' ? lvl.en : lvl.es})`
                    : lvl.ar}
                </button>
              );
            })}
          </div>

          {/* Aviso trilingüe si faltan monedas */}
          {missingCoinsBanner > 0 && (
            <div className="mx-3 mt-2 p-2 rounded-xl bg-[#ffebee] border-2 border-[#e57373] text-center">
              <ArabicText
                ar={`محتاج ${missingCoinsBanner} جنيه كمان`}
                translit={`Mehtag ${missingCoinsBanner} geneih kaman`}
                es={`Te faltan ${missingCoinsBanner} monedas`}
                en={`You need ${missingCoinsBanner} more coins`}
                variant="card"
              />
            </div>
          )}

          <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2.5" dir="rtl">
            {filteredTexts.map((text) => {
              const isDone = completedIds.includes(text.id);
              const unlocked = isBookUnlocked(text);
              const isKindleDefault = text.defaultMode === 'kindle';

              return (
                <div
                  key={text.id}
                  onClick={() => {
                    if (unlocked) handleOpenText(text);
                  }}
                  className={`w-full text-right p-3 rounded-2xl border-2 shadow-sm flex items-center gap-2.5 transition ${
                    unlocked
                      ? 'bg-[#fffaf0] border-[#dfc19a] hover:border-[#c88a2e] cursor-pointer active:scale-[0.99]'
                      : 'bg-[#f4e6d0] border-[#d6b892]'
                  }`}
                >
                  <div className="w-11 h-11 rounded-xl bg-[#f5e3c6] border-2 border-[#cfa87b] flex flex-col items-center justify-center shrink-0">
                    <span className="text-[11px] font-black text-[#6b3d17]">{text.level}</span>
                    <span className="text-sm leading-none">
                      {!unlocked ? '🔒' : isDone ? '✅' : isKindleDefault ? '📘' : '📖'}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <ArabicText
                      ar={text.title.ar}
                      translit={text.title.translit}
                      es={text.title.es}
                      en={text.title.en}
                      variant="card"
                    />
                    <div className="flex items-center flex-wrap gap-1.5 mt-1 text-[10px] font-bold text-[#7a4b26]">
                      <span>📝 {text.sentences.length}</span>
                      <span>• ⭐ +{text.xpReward} XP</span>
                      <span>• 🪙 +{text.coinReward}</span>
                      {(text.price || 0) === 0 && (
                        <span className="px-1.5 py-0.2 rounded bg-[#e8f5e9] text-[#2e7d32]">
                          مجاني ({nativeLang === 'en' ? 'Free' : 'Gratis'})
                        </span>
                      )}
                      {isKindleDefault && (
                        <span className="px-1.5 py-0.2 rounded bg-[#fff3d1] text-[#8a4f24]">
                          📘 Kindle
                        </span>
                      )}
                    </div>
                  </div>

                  {!unlocked && (
                    <button
                      type="button"
                      onClick={(e) => handlePurchaseClick(e, text)}
                      className={`cozy-btn px-2.5 py-1.5 rounded-xl shrink-0 ${
                        gameState.coins >= text.price ? 'cozy-btn-green' : 'opacity-70'
                      }`}
                    >
                      <ArabicText
                        ar={`🛒 اشتري (${text.price})`}
                        translit="Eshteri"
                        es="Comprar"
                        en="Buy"
                        variant="nav"
                      />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* VISTA B: Modo Práctica de Lectura (Tarjetas + Modo Libro Kindle) */}
      {activeText && (
        <>
          {/* Selector de modo: بطاقات vs وضع الكتاب */}
          <div
            className="grid grid-cols-2 gap-1.5 px-3 pt-1.5 pb-1 bg-[#f5dfc0] shrink-0"
            dir="rtl"
          >
            <button
              type="button"
              onClick={() => {
                sfx.click();
                setReadingMode('cards');
              }}
              className={`cozy-btn py-1 px-2 rounded-xl ${
                readingMode === 'cards' ? 'cozy-btn-yellow' : ''
              }`}
            >
              <ArabicText
                ar="🗂️ بطاقات"
                translit="Bata'at"
                es="Tarjetas"
                en="Cards"
                variant="tab"
              />
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click();
                setReadingMode('kindle');
              }}
              className={`cozy-btn py-1 px-2 rounded-xl ${
                readingMode === 'kindle' ? 'cozy-btn-yellow' : ''
              }`}
            >
              <ArabicText
                ar="📘 وضع الكتاب"
                translit="Wad' el-ketab"
                es="Modo libro"
                en="Book mode"
                variant="tab"
              />
            </button>
          </div>

          {/* Barra de herramientas de estudio */}
          <div
            className="px-2.5 py-1.5 bg-[#f8e7ce] border-b border-[#e5c9a4] flex flex-wrap items-center justify-between gap-1.5 shrink-0"
            dir="rtl"
          >
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setShowTranslit((v) => !v);
                }}
                className={`cozy-btn px-2 py-1 rounded-lg text-[10px] font-black ${
                  showTranslit ? 'cozy-btn-yellow' : 'opacity-70'
                }`}
              >
                {showTranslit ? '👁️' : '🙈'} النطق
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setShowTranslation((v) => !v);
                }}
                className={`cozy-btn px-2 py-1 rounded-lg text-[10px] font-black ${
                  showTranslation ? 'cozy-btn-yellow' : 'opacity-70'
                }`}
              >
                {showTranslation ? '👁️' : '🙈'} الترجمة
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setAudioRate((r) => (r === 1.0 ? 0.75 : 1.0));
                }}
                className="cozy-btn px-2 py-1 rounded-lg text-[10px] font-black"
                title="سرعة الصوت"
              >
                {audioRate === 0.75 ? '🐢 0.75x' : '▶️ 1.0x'}
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setFontIdx((i) => Math.max(0, i - 1));
                }}
                className="cozy-btn px-2 py-1 rounded-lg text-[10px] font-black"
              >
                A-
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setFontIdx((i) => Math.min(FONT_SIZES.length - 1, i + 1));
                }}
                className="cozy-btn px-2 py-1 rounded-lg text-[10px] font-black"
              >
                A+
              </button>
            </div>
          </div>

          <div
            className={`flex-1 min-h-0 overflow-y-auto p-3 space-y-3 ${
              readingMode === 'kindle' ? 'bg-[#FBF6E9]' : ''
            }`}
            dir="rtl"
          >
            {/* Botón superior: Escuchar todo */}
            <button
              type="button"
              onClick={handlePlayAll}
              className={`w-full cozy-btn py-2 px-3 rounded-2xl flex items-center justify-center gap-2 ${
                isPlayingAll ? 'cozy-btn-yellow' : 'bg-[#fffaf0]'
              }`}
            >
              <span className="text-base">{isPlayingAll ? '⏹️' : '🔊'}</span>
              <ArabicText
                ar={isPlayingAll ? 'وقف الصوت' : 'اسمع النص كله'}
                translit={isPlayingAll ? 'Waqqaf es-sot' : "Esma' en-nass kollo"}
                es={isPlayingAll ? 'Detener audio' : 'Escuchar todo'}
                en={isPlayingAll ? 'Stop audio' : 'Listen to all'}
                variant="button"
              />
            </button>

            <p className="text-center text-[10px] font-bold text-[#8a6037]" dir="ltr">
              {nativeLang === 'en'
                ? '💡 Tap any Arabic word to hear it & save to your vocabulary'
                : '💡 Toca cualquier palabra en árabe para escucharla y guardarla'}
            </p>

            {/* MODO TARJETAS (بطاقات) */}
            {readingMode === 'cards' &&
              activeText.sentences.map((sentence, idx) => {
                const isRevealed = Boolean(revealedCards[idx]);
                const visibleTranslit = showTranslit || isRevealed;
                const visibleTranslation = showTranslation || isRevealed;
                const translationText =
                  nativeLang === 'en'
                    ? sentence.en || sentence.es
                    : sentence.es || sentence.en;

                return (
                  <div
                    key={idx}
                    onClick={() => handleToggleReveal(idx)}
                    className={`p-3 rounded-2xl border-2 transition cursor-pointer ${
                      activeSentenceIdx === idx
                        ? 'bg-[#fff3d1] border-[#d48817] shadow'
                        : 'bg-[#fffdf8] border-[#dfc19a]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="leading-relaxed flex-1" dir="rtl">
                        {renderClickableArabic(sentence, FONT_SIZES[fontIdx])}
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          sfx.click();
                          speakArabic(sentence.ar);
                        }}
                        className="w-8 h-8 rounded-full bg-[#ffd04d] border-2 border-[#5C2E16] flex items-center justify-center text-sm shrink-0 shadow-sm"
                        title="اسمع"
                      >
                        🔊
                      </button>
                    </div>

                    {visibleTranslit && (
                      <p
                        className="mt-1.5 text-xs font-semibold text-[#8a4f24] leading-snug"
                        dir="ltr"
                      >
                        {sentence.translit}
                      </p>
                    )}

                    {visibleTranslation && (
                      <p
                        className="mt-0.5 text-xs font-bold text-[#5c3920] leading-snug"
                        dir="ltr"
                      >
                        {translationText}
                      </p>
                    )}

                    {!visibleTranslit && !visibleTranslation && (
                      <p className="mt-1 text-[10px] font-bold text-[#a3774c]" dir="ltr">
                        {nativeLang === 'en'
                          ? 'Tap card to peek hint'
                          : 'Toca la tarjeta para ver pista'}
                      </p>
                    )}
                  </div>
                );
              })}

            {/* MODO LIBRO / KINDLE (وضع الكتاب) */}
            {readingMode === 'kindle' && (
              <div className="bg-[#FBF6E9] rounded-2xl px-3 py-4 space-y-5 border border-[#e7d7bc] shadow-inner">
                {paragraphs.map((paraSentences, pIdx) => {
                  const fullParaAr = paraSentences.map((s) => s.ar).join(' ');
                  const fullParaTranslit = paraSentences
                    .map((s) => s.translit)
                    .join(' ');
                  const fullParaNative = paraSentences
                    .map((s) => (nativeLang === 'en' ? s.en || s.es : s.es || s.en))
                    .join(' ');
                  const paraRevealed = Boolean(revealedParagraphs[pIdx]);
                  const showParaTranslit = showTranslit || paraRevealed;
                  const showParaNative = showTranslation || paraRevealed;

                  return (
                    <div
                      key={pIdx}
                      className="space-y-2 pb-4 border-b border-[#eadcc4] last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            sfx.click();
                            speakArabic(fullParaAr);
                          }}
                          className="px-2 py-0.5 rounded-full bg-[#f5e3c6] border border-[#cfa87b] text-[10px] font-black text-[#5C2E16]"
                        >
                          🔊 {pIdx + 1}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            sfx.click();
                            setRevealedParagraphs((prev) => ({
                              ...prev,
                              [pIdx]: !prev[pIdx],
                            }));
                          }}
                          className="px-2 py-0.5 rounded-full bg-[#fffaf0] border border-[#dfc19a] text-[10px] font-bold text-[#7a4b26]"
                        >
                          🌐 ترجمة الفقرة
                        </button>
                      </div>

                      {/* Párrafo continuo fluido estilo Kindle */}
                      <p className="leading-[2.2] text-right" dir="rtl">
                        {paraSentences.map((s, sIdx) => (
                          <React.Fragment key={sIdx}>
                            <span
                              className={
                                activeSentenceIdx === s.sentenceIdx
                                  ? 'bg-[#ffe8a3]/80 rounded px-0.5'
                                  : ''
                              }
                            >
                              {renderClickableArabic(s, FONT_SIZES[fontIdx])}
                            </span>{' '}
                          </React.Fragment>
                        ))}
                      </p>

                      {showParaTranslit && (
                        <p
                          className="text-xs font-semibold text-[#8a4f24] leading-relaxed pt-1"
                          dir="ltr"
                        >
                          {fullParaTranslit}
                        </p>
                      )}

                      {showParaNative && (
                        <p
                          className="text-xs font-bold text-[#5c3920] leading-relaxed"
                          dir="ltr"
                        >
                          {fullParaNative}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Glosario de vocabulario clave */}
            {activeText.vocab?.length > 0 && (
              <div className="p-3 rounded-2xl border-2 border-[#dfc19a] bg-[#f8ebd5] space-y-2">
                <ArabicText
                  ar="📝 كلمات مهمة"
                  translit="Kalemat mohemma"
                  es="Vocabulario clave"
                  en="Key vocabulary"
                  variant="header"
                />
                <div className="grid grid-cols-1 gap-1.5">
                  {activeText.vocab.map((w, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-2 bg-[#fffdf8] border border-[#e5c9a4] rounded-xl px-2.5 py-1.5"
                    >
                      <ArabicText
                        ar={w.ar}
                        translit={w.translit}
                        es={w.es}
                        en={w.en}
                        variant="card"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          sfx.click();
                          speakArabic(w.ar);
                        }}
                        className="w-7 h-7 rounded-full bg-[#ffd04d] border border-[#5C2E16] flex items-center justify-center text-xs shrink-0"
                      >
                        🔊
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Botón de completar lectura */}
            <button
              type="button"
              onClick={handleFinishReading}
              className="w-full cozy-btn cozy-btn-green py-2.5 px-4 rounded-2xl shadow-md flex items-center justify-center gap-2"
            >
              <ArabicText
                ar="✅ خلصت القراية!"
                translit="Khallast el-qeraya!"
                es="¡Terminé de leer!"
                en="I finished reading!"
                variant="button"
              />
            </button>
          </div>
        </>
      )}

      {/* Tarjeta flotante estilo Kindle (bottom sheet al tocar palabra) */}
      {selectedWordPopup && (
        <div
          className="absolute inset-x-0 bottom-0 z-50 bg-[#fffdf7] border-t-4 border-[#c98b32] rounded-t-3xl shadow-2xl p-3.5 space-y-2.5"
          dir="rtl"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="font-arabic font-black text-2xl text-[#3d2314] leading-none"
                dir="rtl"
              >
                {selectedWordPopup.ar}
              </span>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  speakArabic(selectedWordPopup.ar);
                }}
                className="w-8 h-8 rounded-full bg-[#ffd04d] border-2 border-[#5C2E16] flex items-center justify-center text-sm shrink-0 shadow-sm"
                title="اسمع الكلمة"
              >
                🔊
              </button>
            </div>
            <button
              type="button"
              onClick={() => setSelectedWordPopup(null)}
              className="w-7 h-7 rounded-full bg-[#f5dfc0] border border-[#cfa87b] text-[#5C2E16] font-black text-xs"
            >
              ✕
            </button>
          </div>

          {selectedWordPopup.translit || selectedWordPopup.es || selectedWordPopup.en ? (
            <div className="space-y-0.5" dir="ltr">
              {selectedWordPopup.translit && (
                <p className="text-xs font-bold text-[#8a4f24]">
                  {selectedWordPopup.translit}
                </p>
              )}
              <p className="text-sm font-extrabold text-[#3d2314]">
                {nativeLang === 'en'
                  ? selectedWordPopup.en || selectedWordPopup.es
                  : selectedWordPopup.es || selectedWordPopup.en}
              </p>
            </div>
          ) : (
            <div className="space-y-1.5" dir="ltr">
              <p className="text-[11px] font-bold text-[#6e492e]">
                {nativeLang === 'en' ? 'Sentence context:' : 'Contexto de la oración:'}{' '}
                <span className="text-[#3d2314]">
                  {nativeLang === 'en'
                    ? selectedWordPopup.contextEn
                    : selectedWordPopup.contextEs}
                </span>
              </p>
              <input
                type="text"
                value={customMeaningInput}
                onChange={(e) => setCustomMeaningInput(e.target.value)}
                placeholder={
                  nativeLang === 'en'
                    ? 'Optional: write your own meaning note...'
                    : 'Opcional: escribe tu nota de significado...'
                }
                className="w-full bg-[#fffaf0] border border-[#cfa87b] rounded-xl px-2.5 py-1.5 text-xs text-[#3d2314]"
              />
            </div>
          )}

          <div className="flex items-center gap-2 pt-1">
            {!isPopupSaved ? (
              <button
                type="button"
                onClick={handleSaveSelectedWord}
                className="flex-1 cozy-btn cozy-btn-yellow py-2 px-3 rounded-xl"
              >
                <ArabicText
                  ar="⭐ احفظ في كلماتي"
                  translit="Ehfaz fe kelmati"
                  es="Guardar en mi vocabulario"
                  en="Save to my vocabulary"
                  variant="button"
                />
              </button>
            ) : (
              <>
                <div className="flex-1 py-2 px-3 rounded-xl bg-[#e8f5e9] border-2 border-[#81c784] text-center">
                  <ArabicText
                    ar="✅ محفوظة في كلماتي"
                    translit="Mahfooza fe kelmati"
                    es="Guardada en mi vocabulario"
                    en="Saved in my vocabulary"
                    variant="button"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleRemoveSelectedWord}
                  className="cozy-btn px-3 py-2 rounded-xl text-xs font-black text-[#b71c1c]"
                >
                  شيل
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
