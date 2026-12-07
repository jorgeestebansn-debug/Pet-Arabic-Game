import React, { useEffect, useMemo, useState } from 'react';
import PetAvatar from '../PetAvatar';
import ArabicText from '../common/ArabicText';
import LibraryReaderModal from '../library/LibraryReaderModal';
import { audioService } from '../../services/audioService';
import { sfx } from '../../services/sfxService';

function buildArnoobaDialogue({ step = 'greeting', book = null, userGender = 'm' }) {
  const isFem = userGender === 'f';

  if (step === 'book_purchased' && book) {
    return {
      ar: isFem
        ? `مبروك عليكي كتاب ${book.title.ar}! استمتعي بالقراية.`
        : `مبروك عليك كتاب ${book.title.ar}! استمتع بالقراية.`,
      translit: isFem
        ? `Mabrook aleiki ketab ${book.title.translit}! Estamte'i bel-qeraya.`
        : `Mabrook aleik ketab ${book.title.translit}! Estamte' bel-qeraya.`,
      es: `¡Felicidades por tu libro ${book.title.es}! Disfruta la lectura.`,
      en: `Congrats on your book ${book.title.en}! Enjoy reading.`,
    };
  }

  if (step === 'reading_completed') {
    return {
      ar: isFem
        ? 'برافو عليكي! قرايتك بتتحسن كل يوم.'
        : 'برافو عليك! قرايتك بتتحسن كل يوم.',
      translit: isFem
        ? 'Bravo aleiki! Qeraytek betethassen kol youm.'
        : 'Bravo aleik! Qeraytak betethassen kol youm.',
      es: '¡Muy bien! Tu lectura mejora cada día.',
      en: 'Great job! Your reading gets better every day.',
    };
  }

  return {
    ar: isFem
      ? 'أهلاً بيكي في المكتبة! جاهزة تتمرني على القراية النهاردة؟'
      : 'أهلاً بيك في المكتبة! جاهز تتمرن على القراية النهاردة؟',
    translit: isFem
      ? 'Ahlan beeki fe el-maktaba! Gahza tetmarrani ala el-qeraya en-naharda?'
      : 'Ahlan beek fe el-maktaba! Gahez tetmarran ala el-qeraya en-naharda?',
    es: '¡Bienvenido a la biblioteca! ¿Listo para practicar lectura hoy?',
    en: 'Welcome to the library! Ready to practice reading today?',
  };
}

export default function LibraryScene({
  gameState,
  onBuyBook,
  onSaveVocabWord,
  onRemoveVocabWord,
  onCompleteReading,
  onGoHome,
}) {
  const [dialogueState, setDialogueState] = useState({ step: 'greeting', book: null });
  const [typedText, setTypedText] = useState('');
  const [showReader, setShowReader] = useState(false);
  const [isJumping, setIsJumping] = useState(false);
  const [bunnySparkles, setBunnySparkles] = useState(false);

  const dialogue = useMemo(
    () =>
      buildArnoobaDialogue({
        step: dialogueState.step,
        book: dialogueState.book,
        userGender: gameState.userGender,
      }),
    [dialogueState, gameState.userGender]
  );

  useEffect(() => {
    setTypedText('');
    let i = 0;
    const text = dialogue.ar;
    const id = setInterval(() => {
      i += 1;
      setTypedText(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, 22);
    return () => clearInterval(id);
  }, [dialogue.ar]);

  const handleTouchBunny = () => {
    sfx.click();
    setBunnySparkles(true);
    setTimeout(() => setBunnySparkles(false), 1200);
    setDialogueState({ step: 'greeting', book: null });
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    const greet = buildArnoobaDialogue({
      step: 'greeting',
      userGender: gameState.userGender,
    });
    audioService.playDialogue({ arabic: greet.ar, rate: 1.0 });
  };

  const handleBuyBook = (book) => {
    const ok = onBuyBook?.(book);
    if (ok) {
      setDialogueState({ step: 'book_purchased', book });
      const msg = buildArnoobaDialogue({
        step: 'book_purchased',
        book,
        userGender: gameState.userGender,
      });
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      audioService.playDialogue({ arabic: msg.ar, rate: 1.0 });
    }
    return ok;
  };

  const handleCompleteReading = (text) => {
    onCompleteReading?.(text);
    setShowReader(false);
    setDialogueState({ step: 'reading_completed', book: null });
    setIsJumping(true);
    setTimeout(() => setIsJumping(false), 1000);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    const praise = buildArnoobaDialogue({
      step: 'reading_completed',
      userGender: gameState.userGender,
    });
    audioService.playDialogue({ arabic: praise.ar, rate: 1.0 });
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#F5E6CC] select-none">
      {/* Fondo de la biblioteca 9:16 */}
      <img
        src="/assets/env/library_interior.png"
        alt="المكتبة"
        className="w-full h-full object-cover select-none pointer-events-none"
      />

      {/* Hotspot interactivo sobre la conejita أرنوبة */}
      <button
        type="button"
        onClick={handleTouchBunny}
        aria-label="تحدث مع أرنوبة"
        style={{ left: '68%', top: '53%' }}
        className="absolute z-20 w-24 h-24 -translate-x-1/2 -translate-y-1/2 cursor-pointer bg-transparent"
      >
        <span className="absolute -top-3 right-2 w-6 h-6 rounded-full bg-[#ffd04d] border-2 border-[#5C2E16] text-[#3d2314] font-black text-xs flex items-center justify-center shadow animate-bounce">
          📖
        </span>
        {bunnySparkles && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <span className="text-xl animate-ping">✨</span>
          </div>
        )}
      </button>

      {/* Avatar dinámico del jugador en esquina inferior izquierda */}
      <div
        style={{ left: '8%', bottom: '24%' }}
        className={`absolute z-20 pointer-events-none ${
          isJumping ? 'character-jump' : 'player-idle'
        }`}
      >
        <div className="w-16 h-3.5 bg-black/20 rounded-full blur-[2px] mx-auto translate-y-24" />
        <div className="-scale-x-100">
          <PetAvatar
            petId={gameState.petId}
            equipped={gameState.equipped}
            animation={isJumping ? 'happy' : 'idle'}
            sizeClass="w-28 h-28 sm:w-32 sm:h-32"
          />
        </div>
      </div>

      {/* Etiqueta del nombre أرنوبة sobre la píldora marrón */}
      <div
        style={{ left: '12%', bottom: '22.5%' }}
        className="absolute z-30 px-3 py-0.5 rounded-full bg-[#7B4B28] border border-[#3d2314] text-[#FFF8EB] font-arabic font-black text-xs shadow"
        dir="rtl"
      >
        أرنوبة
      </div>

      {/* Caja de diálogo inferior activa superpuesta */}
      <div
        style={{ left: '6%', right: '6%', bottom: '9.5%', height: '12.5%' }}
        className="absolute z-20 flex items-center justify-between gap-2 px-3 py-1.5"
        dir="rtl"
      >
        <div className="flex-1 min-w-0">
          <ArabicText
            ar={typedText || dialogue.ar}
            translit={dialogue.translit}
            es={dialogue.es}
            en={dialogue.en}
            variant="dialog"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            sfx.click();
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
              window.speechSynthesis.cancel();
            }
            audioService.playDialogue({ arabic: dialogue.ar, rate: 1.0, manual: true });
          }}
          className="w-8 h-8 rounded-full bg-[#ffd04d] border-2 border-[#5C2E16] flex items-center justify-center text-sm shadow shrink-0"
          title="اسمع"
        >
          🔊
        </button>
      </div>

      {/* Botones inferiores: البيت (izquierda) y اقرأ (derecha) */}
      <div
        className="absolute bottom-2 inset-x-4 z-30 flex items-center justify-between gap-2"
        dir="rtl"
      >
        <button
          type="button"
          onClick={() => {
            sfx.click();
            setShowReader(true);
          }}
          className="cozy-btn cozy-btn-green px-4 py-1 rounded-full shadow-md"
        >
          <ArabicText ar="📖 اقرأ" translit="E'ra" es="Leer" en="Read" variant="button" />
        </button>

        <button
          type="button"
          onClick={() => {
            sfx.click();
            onGoHome?.();
          }}
          className="cozy-btn px-3 py-1 rounded-full shadow-md"
        >
          <ArabicText ar="🏠 البيت" translit="El-beit" es="Casa" en="Home" variant="button" />
        </button>
      </div>

      {/* Modal interactivo de lectura */}
      {showReader && (
        <LibraryReaderModal
          gameState={gameState}
          onBuyBook={handleBuyBook}
          onSaveVocabWord={onSaveVocabWord}
          onRemoveVocabWord={onRemoveVocabWord}
          onCompleteReading={handleCompleteReading}
          onClose={() => setShowReader(false)}
        />
      )}
    </div>
  );
}
