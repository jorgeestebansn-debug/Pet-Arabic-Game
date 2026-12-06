import React, { useEffect, useMemo, useState } from 'react';
import { SHOP_ITEMS, isRoomDecorCategory } from '../data/shopItems';
import PetAvatar from './PetAvatar';
import ItemPixelIcon from './ItemPixelIcon';
import ShopModal from './ShopModal';
import ArabicText from './common/ArabicText';
import { audioService } from '../services/audioService';
import { sfx } from '../services/sfxService';

export default function FurnitureStoreScene({
  gameState,
  onBuyFurniture,
  onGoHome,
}) {
  const furnitureCatalog = useMemo(
    () => SHOP_ITEMS.filter((it) => isRoomDecorCategory(it.category)),
    []
  );

  const [itemIdx, setItemIdx] = useState(0);
  const [popKey, setPopKey] = useState(0);
  const [pandaSparkles, setPandaSparkles] = useState(false);
  const [isJumping, setIsJumping] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);
  const [fullText, setFullText] = useState(
    'أهلاً بيك في مفروشات البيت! اختار أي قطعة تعجبك للأوضة!'
  );
  const [dialogMeta, setDialogMeta] = useState({
    translit: "Ahlan beek fi mafrooshat el-beit! Ekhtar ay qet'a te'gebak!",
    es: '¡Bienvenido a Muebles del Hogar! ¡Elige cualquier pieza que te guste!',
    en: 'Welcome to Home Furniture! Pick any piece you like!',
  });
  const [typedText, setTypedText] = useState('');

  const currentItem = furnitureCatalog[itemIdx % furnitureCatalog.length];

  // Typing effect en el cuadro de diálogo inferior
  useEffect(() => {
    setTypedText('');
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setTypedText(fullText.slice(0, i));
      if (i >= fullText.length) clearInterval(id);
    }, 22);
    return () => clearInterval(id);
  }, [fullText]);

  const handleTouchPanda = () => {
    sfx.click();
    setPandaSparkles(true);
    setTimeout(() => setPandaSparkles(false), 1200);
    const greet =
      gameState.userGender === 'f'
        ? `أهلاً يا قمر! ${currentItem.nameAr} بـ ${currentItem.price} جنيه بس!`
        : `أهلاً يا صاحبي! ${currentItem.nameAr} بـ ${currentItem.price} جنيه بس!`;
    setFullText(greet);
    setDialogMeta({
      translit:
        gameState.userGender === 'f'
          ? `Ahlan ya amar! ${currentItem.nameAr} be ${currentItem.price} gneh bas!`
          : `Ahlan ya sahbi! ${currentItem.nameAr} be ${currentItem.price} gneh bas!`,
      es: `¡Hola! ${currentItem.nameAr} cuesta solo ${currentItem.price} monedas.`,
      en: `Hello! ${currentItem.nameAr} is only ${currentItem.price} coins.`,
    });
    audioService.playDialogue({ arabic: greet, rate: 1.0 });
  };

  const handleCycleItem = (dir) => {
    sfx.click();
    const next = (itemIdx + dir + furnitureCatalog.length) % furnitureCatalog.length;
    setItemIdx(next);
    setPopKey((k) => k + 1);
    const nextItem = furnitureCatalog[next];
    setFullText(`${nextItem.nameAr} — ${nextItem.descAr}`);
    setDialogMeta({
      translit: nextItem.translit || `${nextItem.nameAr} (${nextItem.price} gneh)`,
      es: nextItem.descEs || `${nextItem.nameAr} — ${nextItem.price} monedas`,
      en: nextItem.descEn || `${nextItem.nameAr} — ${nextItem.price} coins`,
    });
  };

  const handleBuy = () => {
    if (!currentItem) return;
    if (gameState.coins < currentItem.price) {
      sfx.wrong();
      const missing = currentItem.price - gameState.coins;
      const msg = `ناقصك ${missing} جنيه!`;
      setFullText(msg);
      setDialogMeta({
        translit: `Na'sak ${missing} gneh!`,
        es: `¡Te faltan ${missing} monedas!`,
        en: `You need ${missing} more coins!`,
      });
      audioService.playDialogue({ arabic: msg, rate: 1.0 });
      return;
    }

    sfx.coin();
    onBuyFurniture?.(currentItem);
    setPopKey((k) => k + 1);
    setIsJumping(true);
    setTimeout(() => setIsJumping(false), 950);
    const msg = 'مبروك عليك! اتحط في دولابك 🎉';
    setFullText(msg);
    setDialogMeta({
      translit: 'Mabrook aleik! Ethatt fi dolabak!',
      es: '¡Felicidades! Se guardó en tu armario.',
      en: 'Congrats! Added to your closet.',
    });
    audioService.playDialogue({ arabic: 'مبروك عليك! اتحط في دولابك', rate: 1.0 });
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#F5E6CC] select-none">
      {/* Fondo de la tienda 9:16 */}
      <img
        src="/assets/env/furniture_store_interior.png"
        alt="مفروشات البيت"
        className="w-full h-full object-cover select-none pointer-events-none"
      />

      {/* Indicador flotante sobre el Panda */}
      <button
        type="button"
        onClick={handleTouchPanda}
        style={{ left: '61%', top: '31%', transform: 'translate(-50%, -50%)' }}
        className="absolute z-20 w-24 h-24 cursor-pointer flex items-start justify-center"
        title="باندا"
      >
        <span className="px-2 py-0.5 rounded-full bg-[#ffd04d] border-2 border-[#5C2E16] text-xs font-black text-[#3d2314] animate-bounce shadow">
          🛋️ !
        </span>
        {pandaSparkles && (
          <span className="absolute -top-4 text-lg animate-ping pointer-events-none">
            ✨🎵
          </span>
        )}
      </button>

      {/* Globo de producto flotante animado encima del Panda */}
      {currentItem && (
        <div
          style={{ left: '60%', top: '20%' }}
          className="balloon-levitate absolute z-20"
        >
          <div
            key={popKey}
            className="pop-bounce cozy-card px-2.5 py-2 flex items-center gap-2 shadow-lg"
            dir="rtl"
          >
            <button
              type="button"
              onClick={() => handleCycleItem(-1)}
              className="w-6 h-6 rounded-full bg-[#faecd5] border border-[#8A5A2B] text-xs font-black"
            >
              ◀
            </button>

            <div className="flex flex-col items-center min-w-[74px]">
              <ItemPixelIcon itemId={currentItem.id} className="w-11 h-11" />
              <span className="font-arabic font-black text-[10px] text-[#3d2314] max-w-[85px] truncate">
                {currentItem.nameAr}
              </span>
              <span className="text-[10px] font-black text-[#9C5C1E]">
                🪙 {currentItem.price}
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleCycleItem(1)}
              className="w-6 h-6 rounded-full bg-[#faecd5] border border-[#8A5A2B] text-xs font-black"
            >
              ▶
            </button>
          </div>
        </div>
      )}

      {/* Personaje dinámico del jugador (espaldas-diagonal mirando al Panda) */}
      <div
        style={{ left: '15%', bottom: '25%' }}
        className="absolute z-10 pointer-events-none"
      >
        {/* Sombra de contacto */}
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-20 h-4 rounded-full bg-[#3a1d0d]/30" />
        <div className={isJumping ? 'character-jump' : 'player-idle'}>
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
            ar={typedText || fullText}
            translit={dialogMeta.translit}
            es={dialogMeta.es}
            en={dialogMeta.en}
            variant="dialog"
          />
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              sfx.click();
              audioService.playDialogue({ arabic: fullText, rate: 1.0, manual: true });
            }}
            className="w-8 h-8 rounded-full bg-[#ffd04d] border-2 border-[#5C2E16] flex items-center justify-center text-sm shadow"
            title="اسمع"
          >
            🔊
          </button>
          <button
            type="button"
            onClick={() => handleCycleItem(1)}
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

      {showCatalog && (
        <div className="absolute inset-0 z-50 bg-[#faecd6] flex flex-col">
          <ShopModal
            gameState={gameState}
            mode="panda_furniture"
            initialCategory="rug"
            onBuyItem={onBuyFurniture}
            onClose={() => setShowCatalog(false)}
          />
        </div>
      )}
    </div>
  );
}
