import React, { useEffect, useMemo, useState } from 'react';
import { FRUIT_CATALOG } from '../data/fruitCatalog';
import PetAvatar from './PetAvatar';
import ArabicText from './common/ArabicText';
import { buildFruitPandaDialogue } from '../data/pandaDialogues';
import { audioService } from '../services/audioService';
import { sfx } from '../services/sfxService';

export default function FruitStoreScene({
  gameState,
  onBuyFruit,
  onGoHome,
}) {
  const [itemIdx, setItemIdx] = useState(0);
  const [popKey, setPopKey] = useState(0);
  const [pandaSparkles, setPandaSparkles] = useState(false);
  const [isJumping, setIsJumping] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);
  const [dialogueState, setDialogueState] = useState({
    step: 'greeting',
    item: null,
    missing: 0,
  });
  const [typedText, setTypedText] = useState('');

  const currentItem = FRUIT_CATALOG[itemIdx % FRUIT_CATALOG.length];

  const dialogue = useMemo(
    () =>
      buildFruitPandaDialogue({
        step: dialogueState.step,
        item: dialogueState.item,
        missing: dialogueState.missing,
        userGender: gameState.userGender,
      }),
    [dialogueState, gameState.userGender]
  );

  // Typing effect en el cuadro de diálogo inferior (solo anima dialogue.ar)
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

  const handleTouchPanda = () => {
    sfx.click();
    setPandaSparkles(true);
    setTimeout(() => setPandaSparkles(false), 1200);
    setDialogueState({ step: 'greeting', item: null, missing: 0 });
    const nextDialogue = buildFruitPandaDialogue({
      step: 'greeting',
      userGender: gameState.userGender,
    });
    audioService.playDialogue({ arabic: nextDialogue.ar, rate: 1.0 });
  };

  const handleNextDialogue = () => {
    sfx.click();
    if (dialogueState.step === 'show_item') {
      const next = (itemIdx + 1) % FRUIT_CATALOG.length;
      setItemIdx(next);
      setPopKey((k) => k + 1);
      setDialogueState({
        step: 'show_item',
        item: FRUIT_CATALOG[next],
        missing: 0,
      });
    } else {
      setDialogueState({
        step: 'show_item',
        item: currentItem,
        missing: 0,
      });
    }
  };

  const handleCycleItem = (dir) => {
    sfx.click();
    const next = (itemIdx + dir + FRUIT_CATALOG.length) % FRUIT_CATALOG.length;
    setItemIdx(next);
    setPopKey((k) => k + 1);
    setDialogueState({
      step: 'show_item',
      item: FRUIT_CATALOG[next],
      missing: 0,
    });
  };

  const handleBuyItem = (item) => {
    if (!item) return;
    if (gameState.coins < item.price) {
      sfx.wrong();
      const missing = item.price - gameState.coins;
      setDialogueState({ step: 'buy_not_enough', item, missing });
      const msg = buildFruitPandaDialogue({
        step: 'buy_not_enough',
        item,
        missing,
        userGender: gameState.userGender,
      });
      audioService.playDialogue({ arabic: msg.ar, rate: 1.0 });
      return;
    }

    sfx.coin();
    onBuyFruit?.(item);
    setPopKey((k) => k + 1);
    setIsJumping(true);
    setTimeout(() => setIsJumping(false), 950);
    setShowCatalog(false);
    setDialogueState({ step: 'buy_success', item, missing: 0 });
    const msg = buildFruitPandaDialogue({
      step: 'buy_success',
      item,
      userGender: gameState.userGender,
    });
    audioService.playDialogue({ arabic: msg.ar, rate: 1.0 });
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#F5E6CC] select-none">
      {/* Fondo de la frutería 9:16 */}
      <img
        src="/assets/env/fruit_store_interior.png"
        alt="فواكه طازجة"
        className="w-full h-full object-cover select-none pointer-events-none"
      />

      {/* Indicador flotante sobre el Panda */}
      <button
        type="button"
        onClick={handleTouchPanda}
        aria-label="تحدث مع باندا"
        style={{ left: '53%', top: '34%' }}
        className="absolute z-20 w-24 h-24 -translate-x-1/2 -translate-y-1/2 cursor-pointer bg-transparent"
      >
        <span className="absolute -top-3 right-2 w-6 h-6 rounded-full bg-[#ffd04d] border-2 border-[#5C2E16] text-[#3d2314] font-black text-xs flex items-center justify-center shadow animate-bounce">
          🍎
        </span>
        {pandaSparkles && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <span className="text-xl animate-ping">✨</span>
          </div>
        )}
      </button>

      {/* Globo flotante animado de fruta destacada */}
      {currentItem && (
        <div
          key={popKey}
          style={{ left: '53%', top: '18%' }}
          className="absolute z-20 -translate-x-1/2 balloon-levitate"
        >
          <div className="pop-bounce bg-[#FFFDF8]/95 border-2 border-[#7B4B28] rounded-2xl px-2.5 py-1.5 shadow-lg flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleCycleItem(-1)}
              className="w-5 h-5 rounded-full bg-[#f5dfc0] text-[#5C2E16] font-black text-xs flex items-center justify-center"
              aria-label="السابق"
            >
              ‹
            </button>
            <img
              src={currentItem.image}
              alt={currentItem.nameAr}
              className="w-9 h-9 object-contain drop-shadow-sm select-none pointer-events-none"
            />
            <div className="flex flex-col leading-none">
              <span className="text-[10px] font-black text-[#8a4f24]">
                🪙 {currentItem.price}
              </span>
              <span className="text-[9px] font-bold text-[#c0392b]">
                +{currentItem.energy} ❤️
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleCycleItem(1)}
              className="w-5 h-5 rounded-full bg-[#f5dfc0] text-[#5C2E16] font-black text-xs flex items-center justify-center"
              aria-label="التالي"
            >
              ›
            </button>
          </div>
        </div>
      )}

      {/* Avatar dinámico del jugador (espaldas-diagonal frente al mostrador) */}
      <div
        style={{ left: '12%', bottom: '25%' }}
        className={`absolute z-20 pointer-events-none ${
          isJumping ? 'character-jump' : 'player-idle'
        }`}
      >
        <div className="w-20 h-4 bg-black/20 rounded-full blur-[2px] mx-auto translate-y-28" />
        <div className="-scale-x-100">
          <PetAvatar
            petId={gameState.petId}
            equipped={gameState.equipped}
            animation={isJumping ? 'happy' : 'idle'}
            sizeClass="w-32 h-32 sm:w-36 sm:h-36"
          />
        </div>
      </div>

      {/* Etiqueta del nombre باندا */}
      <div
        style={{ left: '11%', bottom: '20.5%' }}
        className="absolute z-30 px-3 py-0.5 rounded-full bg-[#7B4B28] border border-[#3d2314] text-[#FFF8EB] font-arabic font-black text-xs shadow"
        dir="rtl"
      >
        باندا
      </div>

      {/* Caja de diálogo inferior activa superpuesta */}
      <div
        style={{ left: '6%', right: '6%', bottom: '7.5%', height: '13%' }}
        className="absolute z-20 flex items-center justify-between gap-2 px-3 py-2"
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

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              sfx.click();
              audioService.playDialogue({ arabic: dialogue.ar, rate: 1.0, manual: true });
            }}
            className="w-8 h-8 rounded-full bg-[#ffd04d] border-2 border-[#5C2E16] flex items-center justify-center text-sm shadow"
            title="اسمع"
          >
            🔊
          </button>
          <button
            type="button"
            onClick={handleNextDialogue}
            className="text-[#7B4B28] font-black text-sm animate-pulse px-1"
            title="التالي"
          >
            ▼
          </button>
        </div>
      </div>

      {/* Botones inferiores: البيت y اشتري */}
      <div
        className="absolute bottom-2 inset-x-4 z-30 flex items-center justify-between gap-2"
        dir="rtl"
      >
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

        <button
          type="button"
          onClick={() => {
            sfx.click();
            setShowCatalog(true);
          }}
          className="cozy-btn cozy-btn-green px-4 py-1 rounded-full shadow-md"
        >
          <ArabicText ar="🛒 اشتري" translit="Eshteri" es="Comprar" en="Buy" variant="button" />
        </button>
      </div>

      {/* Catálogo exclusivo de frutas del Piso 1 */}
      {showCatalog && (
        <div className="absolute inset-0 z-50 bg-[#faecd6] flex flex-col">
          <div
            className="flex items-center justify-between gap-2 px-3.5 py-2 bg-[#f5dfc0] border-b-2 border-[#dfc19a] shrink-0"
            dir="rtl"
          >
            <ArabicText
              ar="🍎 فواكه طازجة"
              translit="Fawakeh tazga"
              es="Frutas Frescas"
              en="Fresh Fruits"
              variant="header"
            />
            <button
              type="button"
              onClick={() => {
                sfx.click();
                setShowCatalog(false);
              }}
              className="cozy-btn font-arabic px-2.5 py-1 text-xs rounded-xl"
            >
              <ArabicText ar="✕ رجوع" translit="Rogoo'" es="Volver" en="Back" variant="button" />
            </button>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-2" dir="rtl">
            {FRUIT_CATALOG.map((item) => {
              const qty = gameState.foodInventory?.[item.id] || 0;
              const canAfford = gameState.coins >= item.price;
              return (
                <div
                  key={item.id}
                  className="p-2.5 rounded-2xl border-2 bg-[#fffaf0] border-[#dfc19a] flex items-center gap-2.5"
                >
                  <div className="w-12 h-12 bg-[#f5e3c6] border-2 border-[#cfa87b] rounded-xl p-1 flex items-center justify-center shrink-0">
                    <img
                      src={item.image}
                      alt={item.nameAr}
                      className="w-full h-full object-contain drop-shadow-sm select-none pointer-events-none"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <ArabicText
                      ar={item.nameAr}
                      translit={item.translit}
                      es={item.nameEs}
                      en={item.nameEn}
                      variant="card"
                    />
                    <div className="flex items-center gap-2 mt-0.5 text-[10px] font-bold text-[#6e492e]">
                      <span>🪙 {item.price}</span>
                      <span>• ❤️ +{item.energy}</span>
                      {qty > 0 && <span>• 🎒 {qty}</span>}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBuyItem(item)}
                    className={`cozy-btn px-3 py-1.5 rounded-xl text-xs font-black shrink-0 ${
                      canAfford ? 'cozy-btn-green' : 'opacity-65'
                    }`}
                  >
                    🛒 {item.price}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
