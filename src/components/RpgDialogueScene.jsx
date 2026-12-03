import React, { useEffect, useState } from 'react';
import { getPetById } from '../data/pets';
import PetAvatar from './PetAvatar';
import { audioService } from '../services/audioService';
import { sfx } from '../services/sfxService';

const LOCATION_BACKDROPS = {
  ahwa: 'from-[#3b2314] via-[#5c361e] to-[#26160c]',
  florist: 'from-[#2e4730] via-[#486e4a] to-[#1e2f20]',
  souq: 'from-[#5a3218] via-[#844d25] to-[#341c0d]',
  bakery: 'from-[#5c381c] via-[#7c4d26] to-[#331e0f]',
  park: 'from-[#264653] via-[#2a6f5b] to-[#1a2f2a]',
  post: 'from-[#2b3a55] via-[#415a77] to-[#1b263b]',
  midan: 'from-[#4a3525] via-[#6d4c33] to-[#291d14]',
  library: 'from-[#3d2c2e] via-[#5c4033] to-[#24191a]',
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

  const userKey = gameState.userGender === 'f' ? 'user_f' : 'user_m';
  const currentNode =
    chapter.nodes.find((n) => n.id === nodeId) || chapter.nodes[0];
  const neighborPet = getPetById(neighbor.speciesId);

  const line = currentNode?.text?.[userKey] || currentNode?.text?.user_m;
  const isNpcSpeaking = currentNode?.speaker !== 'player';

  useEffect(() => {
    setShowTranslation(false);
    if (line?.ar) {
      audioService.playDialogue({ arabic: line.ar, rate: 1.0 });
    }
    return () => audioService.stopPlayback();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodeId]);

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

  const backdropClass =
    LOCATION_BACKDROPS[chapter.location] || LOCATION_BACKDROPS.ahwa;

  return (
    <div
      className={`flex-1 min-h-0 relative flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-b ${backdropClass}`}
    >
      {/* Top bar */}
      <div
        className="relative z-20 flex items-center justify-between px-3 py-2 bg-black/35 backdrop-blur-sm"
        dir="rtl"
      >
        <span className="font-arabic font-black text-xs text-[#FFF8EB]">
          {neighbor.locationIcon} {chapter.titleAr}
        </span>
        <button
          type="button"
          onClick={() => {
            sfx.click();
            onClose();
          }}
          className="px-2.5 py-0.5 rounded-full bg-[#2B1B12]/90 border border-[#E6C79C] text-[#FFF8EB] text-xs font-arabic"
        >
          ✕ خروج
        </button>
      </div>

      {/* Portraits face to face */}
      <div className="relative z-10 flex items-end justify-between px-3 pt-2">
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

      {/* Stacked RPG Dialogue Box */}
      <div className="relative z-20 p-3 space-y-2 bg-gradient-to-t from-black/75 via-black/45 to-transparent">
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
              <div className="text-[#FFF8EB]/90">{line?.es}</div>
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
