import React, { useEffect, useRef, useState } from 'react';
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

export default function LibraryReaderModal({
  gameState,
  onCompleteReading,
  onClose,
}) {
  const { nativeLang, showTranslit: globalTranslit, showTranslation: globalTranslation } =
    useLanguage();
  const [selectedLevel, setSelectedLevel] = useState('ALL');
  const [activeText, setActiveText] = useState(null);

  // Controles de práctica
  const [showTranslit, setShowTranslit] = useState(globalTranslit);
  const [showTranslation, setShowTranslation] = useState(globalTranslation);
  const [audioRate, setAudioRate] = useState(1.0);
  const [fontIdx, setFontIdx] = useState(1);
  const [revealedCards, setRevealedCards] = useState({});
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState(-1);

  const stopAllRef = useRef(false);
  const completedIds = gameState.completedReadings || [];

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

  const filteredTexts =
    selectedLevel === 'ALL'
      ? LIBRARY_TEXTS
      : LIBRARY_TEXTS.filter((t) => t.level === selectedLevel);

  const handleOpenText = (text) => {
    sfx.click();
    stopSpeech();
    setRevealedCards({});
    setActiveText(text);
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

  return (
    <div className="absolute inset-0 z-50 bg-[#faecd6] flex flex-col overflow-hidden">
      {/* Encabezado limpio superior */}
      <div
        className="flex items-center justify-between gap-2 px-3.5 py-2 bg-[#f5dfc0] border-b-2 border-[#dfc19a] shrink-0"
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

        <button
          type="button"
          onClick={() => {
            sfx.click();
            stopSpeech();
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

      {/* VISTA A: Estantería de Lecturas */}
      {!activeText && (
        <>
          <div
            className="flex items-center gap-1.5 px-3 py-2 bg-[#f8e7ce] border-b border-[#e5c9a4] shrink-0"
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
                  className={`cozy-btn px-3 py-1 rounded-full text-xs font-black ${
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

          <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2.5" dir="rtl">
            {filteredTexts.map((text) => {
              const isDone = completedIds.includes(text.id);
              return (
                <button
                  key={text.id}
                  type="button"
                  onClick={() => handleOpenText(text)}
                  className="w-full text-right p-3 rounded-2xl border-2 bg-[#fffaf0] border-[#dfc19a] hover:border-[#c88a2e] shadow-sm flex items-center gap-3 transition active:scale-[0.99] cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#f5e3c6] border-2 border-[#cfa87b] flex flex-col items-center justify-center shrink-0">
                    <span className="text-xs font-black text-[#6b3d17]">{text.level}</span>
                    <span className="text-sm leading-none">{isDone ? '✅' : '📖'}</span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <ArabicText
                      ar={text.title.ar}
                      translit={text.title.translit}
                      es={text.title.es}
                      en={text.title.en}
                      variant="card"
                    />
                    <div className="flex items-center flex-wrap gap-2 mt-1 text-[10px] font-bold text-[#7a4b26]">
                      <span>📝 {text.sentences.length}</span>
                      <span>• ⭐ +{text.xpReward} XP</span>
                      <span>• 🪙 +{text.coinReward}</span>
                      {isDone && (
                        <span className="text-[#2e7d32]">
                          • ✅ {nativeLang === 'en' ? 'Completed' : 'Completado'}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* VISTA B: Modo Práctica de Lectura */}
      {activeText && (
        <>
          {/* Barra de herramientas de estudio */}
          <div
            className="px-2.5 py-2 bg-[#f8e7ce] border-b border-[#e5c9a4] flex flex-wrap items-center justify-between gap-1.5 shrink-0"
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

          <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2.5" dir="rtl">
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

            {/* Tarjetas de lectura oración por oración */}
            {activeText.sentences.map((sentence, idx) => {
              const isRevealed = Boolean(revealedCards[idx]);
              const visibleTranslit = showTranslit || isRevealed;
              const visibleTranslation = showTranslation || isRevealed;
              const translationText =
                nativeLang === 'en' ? sentence.en || sentence.es : sentence.es || sentence.en;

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
                    <p
                      className={`font-arabic font-extrabold ${FONT_SIZES[fontIdx]} text-[#3d2314] leading-relaxed flex-1`}
                      dir="rtl"
                    >
                      {sentence.ar}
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
    </div>
  );
}
