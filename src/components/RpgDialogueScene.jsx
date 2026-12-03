import React, { useEffect, useState } from 'react';
import { getPetById } from '../data/pets';
import PetAvatar from './PetAvatar';
import { translateEsToEnLive } from '../utils/i18nHelper';
import { audioService } from '../services/audioService';
import { sfx } from '../services/sfxService';

const LOCATION_ROOM_IMAGES = {
  ahwa: '/assets/rooms/room_cafe.png',
  florist: '/assets/rooms/room_clinic.png',
  clinic: '/assets/rooms/room_clinic.png',
  souq: '/assets/rooms/room_market.png',
  clothes: '/assets/rooms/room_clothes.png',
  bakery: '/assets/rooms/room_market.png',
  travel: '/assets/rooms/room_bedroom.png',
  post: '/assets/rooms/room_stars.png',
  library: '/assets/rooms/room_library.png',
  midan: null,
  park: null,
};

const EMOTION_ICON = {
  happy: '✨',
  excited: '💛',
  surprised: '❗',
  thinking: '❓',
  sad: '💧',
};

export default function RpgDialogueScene({
  gameState,
  neighbor,
  chapter,
  onCompleteChapter,
  onClose,
}) {
  const [nodeId, setNodeId] = useState(chapter.nodes[0]?.id);
  const [showTranslation, setShowTranslation] = useState(false);
  const [usedTranslationAnyTurn, setUsedTranslationAnyTurn] = useState(false);
  const [floatingHearts, setFloatingHearts] = useState(null);
  const [totalFriendshipGain, setTotalFriendshipGain] = useState(0);
  const [totalXpGain, setTotalXpGain] = useState(0);
  const [memoryUpdates, setMemoryUpdates] = useState({});
  const [enLineText, setEnLineText] = useState('');

  const isEn = gameState.settings?.studyLanguage === 'en';
  const userKey = gameState.userGender === 'f' ? 'user_f' : 'user_m';
  const currentNode =
    chapter.nodes.find((n) => n.id === nodeId) || chapter.nodes[0];
  const neighborPet = getPetById(neighbor.speciesId);

  const line = currentNode?.text?.[userKey] || currentNode?.text?.user_m;
  const isNpcSpeaking = currentNode?.speaker !== 'player';

  useEffect(() => {
    setShowTranslation(false);
    setEnLineText('');
    if (line?.ar) {
      audioService.playDialogue({ arabic: line.ar, rate: 1.0 });
    }
    if (isEn && line?.es) {
      translateEsToEnLive(line.es).then((res) => setEnLineText(res));
    }
    return () => audioService.stopPlayback();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodeId, isEn]);

  const handleRevealTranslation = () => {
    sfx.click();
    setShowTranslation((v) => !v);
    setUsedTranslationAnyTurn(true);
  };

  const handleSelectChoice = (choice) => {
    sfx.correct();
    const fDelta = choice.friendshipDelta || 10;
    const xDelta = choice.xpDelta || 15;
    setTotalFriendshipGain((p) => p + fDelta);
    setTotalXpGain((p) => p + xDelta);
    if (choice.setMemory) {
      setMemoryUpdates((prev) => ({ ...prev, ...choice.setMemory }));
    }
    setFloatingHearts(fDelta >= 18 ? '++❤️' : '+❤️');
    setTimeout(() => setFloatingHearts(null), 1200);

    if (choice.nextNodeId) {
      setNodeId(choice.nextNodeId);
    }
  };

  const handleFinish = () => {
    sfx.levelUp();
    const fineEarBonus = !usedTranslationAnyTurn ? 1.25 : 1;
    onCompleteChapter?.({
      neighborId: neighbor.id,
      chapterId: chapter.id,
      friendshipGain: Math.round((totalFriendshipGain || 15) * fineEarBonus),
      xpGain: Math.round((totalXpGain || 20) * fineEarBonus),
      coinsGain: Math.round(25 * fineEarBonus),
      memoryUpdates,
    });
  };

  const roomImage =
    LOCATION_ROOM_IMAGES[chapter.location] ??
    LOCATION_ROOM_IMAGES[neighbor.locationId] ??
    null;

  return (
    <div className="flex-1 min-h-0 relative flex flex-col justify-between overflow-hidden bg-[#4A2613]">
      {/* Franja superior: Techo de madera + botón volver al barrio */}
      <div
        className="relative z-20 flex items-center justify-between px-3 py-2.5 bg-gradient-to-b from-[#4A2613] to-[#6E3B1E] border-b-2 border-[#3a1d0d] shrink-0"
        dir="rtl"
      >
        <button
          type="button"
          onClick={() => {
            sfx.click();
            onClose();
          }}
          className="cozy-btn cozy-btn-yellow px-3 py-1 rounded-full text-xs font-black font-arabic"
        >
          🗺️ ارجع الحي
        </button>
        <span className="font-arabic font-black text-xs text-[#FFF8EB]">
          {neighbor.locationIcon} {chapter.titleAr}
        </span>
      </div>

      {/* Franja central: Interior 1:1 completo al 100% de ancho + retratos sobre el piso */}
      <div className="relative w-full shrink-0">
        {roomImage ? (
          <img
            src={roomImage}
            alt=""
            style={{
              width: '100%',
              height: 'auto',
              aspectRatio: '1 / 1',
              imageRendering: 'pixelated',
            }}
            className="block select-none pointer-events-none"
          />
        ) : (
          <div className="w-full aspect-square bg-gradient-to-b from-[#7dd3fc] via-[#86efac] to-[#4ade80]" />
        )}

        {/* Portraits face to face */}
        <div className="absolute inset-x-0 bottom-2 z-10 flex items-end justify-between px-3">
        {/* Player Pet (Left) */}
        <div
          className={`relative transition-all duration-300 ${
            !isNpcSpeaking ? 'scale-105 brightness-100' : 'opacity-80 brightness-75'
          }`}
        >
          <PetAvatar
            petId={gameState.petId}
            equipped={gameState.equipped}
            animation="idle"
            sizeClass="w-32 h-32 sm:w-36 sm:h-36"
          />
        </div>

        {/* Neighbor Pet (Right, facing left) */}
        <div
          className={`relative transition-all duration-300 ${
            isNpcSpeaking ? 'scale-105 brightness-100' : 'opacity-80 brightness-75'
          }`}
        >
          {currentNode?.emotion && (
            <span className="absolute -top-2 left-2 text-lg animate-bounce z-20">
              {EMOTION_ICON[currentNode.emotion] || '✨'}
            </span>
          )}
          {floatingHearts && (
            <span className="absolute -top-6 right-4 text-sm font-black text-[#ff6b81] animate-bounce z-30">
              {floatingHearts}
            </span>
          )}
          <img
            src={neighborPet.sprite}
            alt={neighbor.nameAr}
            style={{ transform: 'scaleX(-1)' }}
            className="w-32 h-32 sm:w-36 sm:h-36 object-contain pixelated"
          />
        </div>
        </div>
      </div>

      {/* Franja inferior: Panel oscuro cálido con diálogos y opciones */}
      <div className="relative z-20 flex-1 min-h-0 overflow-y-auto p-3 space-y-2 bg-[#2B1B12] border-t-4 border-[#5C2E16]">
        <div
          className="bg-[#2B1B12]/90 border-2 border-[#E6C79C] rounded-2xl p-3 space-y-2 text-[#FFF8EB]"
          dir="rtl"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-arabic font-black text-xs text-[#ffd04d]">
              {neighbor.nameAr}
            </span>
            {currentNode?.actionTag && (
              <span className="font-arabic text-[10px] text-[#dfc19a]">
                {currentNode.actionTag}
              </span>
            )}
          </div>

          <p className="font-arabic font-bold text-base leading-snug">
            {line?.ar}
          </p>

          {showTranslation && (
            <div
              className="bg-black/35 border border-[#8A5A2B] rounded-xl px-2.5 py-1.5 text-xs space-y-0.5"
              dir="ltr"
            >
              <div className="font-mono text-[#ffd04d]">{line?.translit}</div>
              <div className="text-[#FFF8EB]/90">{isEn ? enLineText || line?.es : line?.es}</div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <button
              type="button"
              onClick={() =>
                audioService.playDialogue({
                  arabic: line?.ar,
                  rate: 1.0,
                  manual: true,
                })
              }
              className="cozy-btn cozy-btn-yellow rounded-full px-2.5 py-0.5 text-[11px] font-arabic"
            >
              🔊 اسمع
            </button>
            <button
              type="button"
              onClick={() =>
                audioService.playDialogue({
                  arabic: line?.ar,
                  rate: 0.75,
                  manual: true,
                })
              }
              className="cozy-btn cozy-btn-sky rounded-full px-2.5 py-0.5 text-[11px] font-arabic"
            >
              🐢 بالراحة
            </button>
            <button
              type="button"
              onClick={handleRevealTranslation}
              className="cozy-btn rounded-full px-2.5 py-0.5 text-[11px] font-arabic"
            >
              ؟ معناها إيه؟
            </button>
          </div>
        </div>

        {/* Choices or Finish */}
        <div className="space-y-1.5" dir="rtl">
          {currentNode?.choices?.length > 0 ? (
            currentNode.choices.map((ch, idx) => {
              const chText = ch.text?.[userKey] || ch.text?.user_m;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectChoice(ch)}
                  className="w-full text-right bg-[#FFF8EB] hover:bg-[#ffe8a3] border-2 border-[#5C2E16] rounded-xl px-3 py-2 font-arabic font-extrabold text-xs text-[#3d2314] shadow-sm transition"
                >
                  💬 {chText?.ar}
                </button>
              );
            })
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="cozy-btn cozy-btn-green w-full py-2.5 text-sm font-black font-arabic"
            >
              🎉 خلّصت الحكاية! (+صداقة وXP)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
