import React, { useEffect, useMemo, useState } from 'react';
import { VOCAB_ITEMS } from '../data/vocab';
import { translateEsToEnLive } from '../utils/i18nHelper';
import { audioService } from '../services/audioService';
import { sfx } from '../services/sfxService';

function shuffleVocab(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function RoomDialogueBubbles({
  activeRoomDialogue,
  studyLanguage = 'es',
  onAskAboutText,
}) {
  const vocabDeck = useMemo(() => shuffleVocab(VOCAB_ITEMS), []);
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [turn, setTurn] = useState(1); // 1: Pet speaks, 2: Player asks, 3: Pet explains
  const [showExplanation, setShowExplanation] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [visible, setVisible] = useState(false);
  const [usingRoomOverride, setUsingRoomOverride] = useState(Boolean(activeRoomDialogue?.arabic));
  const [enExplanation, setEnExplanation] = useState('');

  useEffect(() => {
    if (activeRoomDialogue?.arabic) {
      setUsingRoomOverride(true);
      setShowExplanation(false);
      setTurn(1);
    }
  }, [activeRoomDialogue?.arabic]);

  const vocabItem = vocabDeck[phraseIdx % vocabDeck.length];

  const currentPhrase =
    usingRoomOverride && activeRoomDialogue?.arabic
      ? {
          arabic: activeRoomDialogue.arabic,
          translit: activeRoomDialogue.translit || '',
          explanation:
            activeRoomDialogue.spanish ||
            'Toca "معناها إيه؟" para ver la explicación completa.',
        }
      : {
          arabic: vocabItem.ar,
          translit: vocabItem.tr,
          explanation: vocabItem.example
            ? `${vocabItem.es} — مثال: "${vocabItem.example}"`
            : vocabItem.es,
        };

  const isEn = studyLanguage === 'en';
  const rawExplanation = currentPhrase.explanation;

  useEffect(() => {
    let active = true;
    if (!isEn || !showExplanation || !rawExplanation) {
      setEnExplanation('');
      return undefined;
    }
    translateEsToEnLive(rawExplanation).then((res) => {
      if (active) setEnExplanation(res);
    });
    return () => {
      active = false;
    };
  }, [isEn, showExplanation, rawExplanation]);

  const handlePlay = (rate) => {
    sfx.click();
    audioService.playDialogue({
      arabic: currentPhrase.arabic,
      rate,
      manual: true,
    });
  };

  const handlePlayerAdvance = () => {
    sfx.click();
    if (turn === 1 || turn === 2) {
      setShowExplanation(true);
      setTurn(3);
    } else {
      setUsingRoomOverride(false);
      setShowExplanation(false);
      setTurn(1);
      setPhraseIdx((prev) => (prev + 1) % vocabDeck.length);
    }
  };

  const handleMic = () => {
    if (isListening) return;
    if (!audioService.isSpeechRecognitionSupported()) {
      handlePlayerAdvance();
      return;
    }
    const rec = audioService.createEgyptianSpeechRecognizer({
      onResult: () => {
        setIsListening(false);
        handlePlayerAdvance();
      },
      onEnd: () => setIsListening(false),
      onError: () => setIsListening(false),
    });
    if (rec) {
      sfx.click();
      setIsListening(true);
      rec.start();
    }
  };

  const firstWord = currentPhrase.arabic.split(' ')[0];

  if (!visible) {
    return (
      <div className="dialogue-container relative w-full pointer-events-none flex justify-start">
        <button
          type="button"
          onClick={() => {
            sfx.click();
            setVisible(true);
          }}
          className="pointer-events-auto w-9 h-9 rounded-full cozy-btn cozy-btn-yellow flex items-center justify-center text-base shadow-md"
          title="إظهار الكلمات"
        >
          💬
        </button>
      </div>
    );
  }

  return (
    <div className="dialogue-container relative w-full pointer-events-none space-y-2.5">
      {/* Botón circular para ocultar los globos flotantes */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            sfx.click();
            setVisible(false);
          }}
          className="pointer-events-auto w-7 h-7 rounded-full cozy-btn flex items-center justify-center text-xs font-black shadow-sm"
          title="إخفاء"
        >
          ✕
        </button>
      </div>

      {/* Globo de la Mascota (arriba a la izquierda) */}
      <div className="flex justify-start">
        <div
          key={`${currentPhrase.arabic}-${turn}`}
          className="pointer-events-auto relative border-4 border-[#5C2E16] bg-[#FFF8EB] rounded-2xl shadow-md p-3 max-w-[260px] animate-fade-in-bounce"
          dir="rtl"
        >
          <span className="absolute -top-2.5 -left-2 text-sm select-none">✨</span>

          <div className="font-arabic font-extrabold text-sm text-[#3d2314] leading-snug">
            {currentPhrase.arabic}{' '}
            {currentPhrase.translit && (
              <span className="text-xs font-mono text-[#7B4B28]" dir="ltr">
                ({currentPhrase.translit})
              </span>
            )}
          </div>

          {showExplanation && (
            <p
              className="mt-1.5 text-[11px] font-semibold text-[#5C2E16] bg-[#FFF2D6] border border-[#E6C79C] rounded-xl px-2 py-1 leading-snug"
              dir="ltr"
            >
              {isEn ? enExplanation || currentPhrase.explanation : currentPhrase.explanation}
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handlePlay(1.0)}
              className="cozy-btn cozy-btn-yellow rounded-full px-2.5 py-0.5 text-[11px] font-arabic flex items-center gap-1"
            >
              <span>🔊</span>
              <span>اسمع</span>
            </button>

            <button
              type="button"
              onClick={() => handlePlay(0.75)}
              className="cozy-btn cozy-btn-sky rounded-full px-2.5 py-0.5 text-[11px] font-arabic flex items-center gap-1"
            >
              <span>🐢</span>
              <span>بالراحة</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sfx.click();
                onAskAboutText?.(currentPhrase.arabic);
              }}
              className="cozy-btn rounded-full px-2 py-0.5 text-[11px] font-arabic"
            >
              معناها إيه؟
            </button>
          </div>

          {/* Rabillo apuntando abajo-derecha hacia la mascota */}
          <div className="absolute -bottom-2.5 right-6 w-4 h-4 bg-[#FFF8EB] border-r-4 border-b-4 border-[#5C2E16] rotate-45" />
        </div>
      </div>

      {/* Globo del Jugador / Pregunta (flotando a la derecha) */}
      <div className="flex justify-end">
        <div className="pointer-events-auto relative flex items-center gap-1.5 bg-[#E6F4FA] border-2 border-[#5C2E16] rounded-full px-2.5 py-1 shadow-sm max-w-[240px] animate-fade-in-bounce">
          <button
            type="button"
            onClick={handleMic}
            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0 ${
              isListening ? 'bg-[#fecaca] animate-pulse' : 'bg-white/80'
            }`}
            title="اتكلم"
          >
            🎙️
          </button>

          <span className="text-[11px] font-bold text-[#2b4257] truncate">
            {turn === 3
              ? isEn
                ? 'Next phrase'
                : 'Siguiente frase'
              : isEn
                ? `What does "${firstWord}" mean?`
                : `¿Qué significa "${firstWord}"?`}
          </span>

          <button
            type="button"
            onClick={handlePlayerAdvance}
            className="w-6 h-6 rounded-full bg-[#ffd04d] border border-[#5C2E16] text-[#3d2314] font-black text-xs flex items-center justify-center shrink-0 cursor-pointer"
            title="التالي"
          >
            ▶
          </button>

          {/* Rabillo corto apuntando hacia la mascota */}
          <div className="absolute -bottom-1.5 left-6 w-2.5 h-2.5 bg-[#E6F4FA] border-r-2 border-b-2 border-[#5C2E16] rotate-45" />
        </div>
      </div>
    </div>
  );
}
