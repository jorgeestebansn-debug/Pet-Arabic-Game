import React, { useEffect, useMemo, useState } from 'react';
import { LEVELS } from '../data/levels';
import { VOCAB_ITEMS } from '../data/vocab';
import { getVariantKey } from '../data/pets';
import PetAvatar from './PetAvatar';
import VoicePracticeBar from './VoicePracticeBar';
import { VocabPanel } from './VocabPanel';
import HabitsPanel from './HabitsPanel';
import { CoinIcon } from './CozyIcons';
import { audioService } from '../services/audioService';
import { sfx } from '../services/sfxService';

function shuffleDeterministic(arr, seedStr) {
  const copy = arr.map((item, idx) => ({ item, idx }));
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = copy.length - 1; i > 0; i--) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  if (copy.length > 1 && copy.every((el, idx) => el.idx === idx)) {
    [copy[0], copy[1]] = [copy[1], copy[0]];
  }
  return copy;
}

export default function MissionsModal({
  gameState,
  initialSubTab = 'habits',
  onUpdateVisualAids,
  onMissionComplete,
  onLearnVocab,
  onCompleteHabit,
  onStartTimer,
  onAddHabit,
  onDeleteHabit,
  onClaimDailyBonus,
  onAskAboutText,
  onClose,
}) {
  const [missionSubTab, setMissionSubTab] = useState(initialSubTab); // 'habits' | 'missions' | 'vocab'
  const [selectedMission, setSelectedMission] = useState(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [petEmotion, setPetEmotion] = useState('idle');
  const [feedback, setFeedback] = useState(null);
  const [selectedBlocks, setSelectedBlocks] = useState([]);
  const [fineEarBonusTurns, setFineEarBonusTurns] = useState(0);
  const [summaryScreen, setSummaryScreen] = useState(null);

  const variantKey = getVariantKey(gameState.petGender, gameState.userGender);
  const fineEarMode = Boolean(gameState.visualAids?.fineEarMode);

  const currentStep = selectedMission ? selectedMission.steps[stepIdx] : null;

  const petLineVariant = useMemo(() => {
    if (!currentStep) return null;
    const vars = currentStep.petLine.variants;
    return vars[variantKey] || vars.pet_m_user_m;
  }, [currentStep, variantKey]);

  const builderData = useMemo(() => {
    if (!currentStep || currentStep.userChallenge.type !== 'builder') return null;
    const vars = currentStep.userChallenge.variants;
    const activeVar = vars[variantKey] || vars.pet_m_user_m;
    const shuffled = shuffleDeterministic(
      activeVar.blocks,
      `${selectedMission?.id}_${stepIdx}_${variantKey}`
    );
    return {
      targetBlocks: activeVar.blocks,
      shuffledBlocks: shuffled,
    };
  }, [currentStep, selectedMission, stepIdx, variantKey]);

  useEffect(() => {
    if (!currentStep || !petLineVariant) return;
    setPetEmotion(currentStep.petLine.emotion || 'idle');
    setFeedback(null);
    setSelectedBlocks([]);
    audioService.playDialogue({
      arabic: petLineVariant.arabic,
      audioFile: petLineVariant.audioFile,
      rate: 1.0,
    });
  }, [currentStep, petLineVariant]);

  const startMission = (mission) => {
    sfx.click();
    setSelectedMission(mission);
    setStepIdx(0);
    setFineEarBonusTurns(0);
    setSummaryScreen(null);
  };

  const advanceOrFinish = (usedFineEar) => {
    const nextBonusCount = fineEarBonusTurns + (usedFineEar ? 1 : 0);
    setFineEarBonusTurns(nextBonusCount);

    if (stepIdx + 1 < selectedMission.steps.length) {
      setStepIdx((s) => s + 1);
    } else {
      const totalSteps = selectedMission.steps.length;
      const fineRatio = nextBonusCount / totalSteps;
      const baseCoins = selectedMission.rewardCoins;
      const bonusCoins = Math.round(baseCoins * 0.5 * fineRatio);
      const totalCoins = baseCoins + bonusCoins;

      sfx.levelUp();
      onMissionComplete({
        missionId: selectedMission.id,
        coinsEarned: totalCoins,
        bonusCoins,
        xpEarned: selectedMission.rewardXp,
      });
      setSummaryScreen({
        titleAr: selectedMission.titleAr,
        baseCoins,
        bonusCoins,
        totalCoins,
        xpEarned: selectedMission.rewardXp,
      });
    }
  };

  const handleChoiceSelect = (opt) => {
    const optVar = opt.variants[variantKey] || opt.variants.pet_m_user_m;
    audioService.playDialogue({ arabic: optVar.arabic, rate: 1.0 });

    if (opt.correct) {
      sfx.correct();
      setPetEmotion('happy');
      setFeedback({
        ok: true,
        message: 'أيوه صح! برافو عليك! 👏',
      });
    } else {
      sfx.wrong();
      setPetEmotion('confused');
      setFeedback({
        ok: false,
        message: `تلميح: ${currentStep.userChallenge.hintAr}`,
      });
    }
  };

  const handleToggleBlock = (shuffledEntry) => {
    if (feedback?.ok) return;
    sfx.click();
    setFeedback(null);
    const exists = selectedBlocks.some((b) => b.idx === shuffledEntry.idx);
    if (exists) {
      setSelectedBlocks((prev) => prev.filter((b) => b.idx !== shuffledEntry.idx));
    } else {
      setSelectedBlocks((prev) => [...prev, shuffledEntry]);
    }
  };

  const handleCheckBuilder = () => {
    if (!builderData) return;
    const userSentence = selectedBlocks.map((b) => b.item.arabic).join(' ');
    const targetSentence = builderData.targetBlocks.map((b) => b.arabic).join(' ');

    if (userSentence === targetSentence) {
      sfx.correct();
      setPetEmotion('happy');
      audioService.playDialogue({ arabic: targetSentence, rate: 1.0 });
      setFeedback({
        ok: true,
        message: `برافو عليك! "${targetSentence}"`,
      });
    } else {
      sfx.wrong();
      setPetEmotion('confused');
      setFeedback({
        ok: false,
        message: `قريبة! تلميح: ${currentStep.userChallenge.hintAr}`,
      });
    }
  };

  if (summaryScreen) {
    return (
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-4 text-center space-y-3 cozy-card overflow-y-auto" dir="rtl">
        <div className="bg-[#dcfce7] text-[#166534] border-2 border-[#86efac] font-arabic font-extrabold text-xs px-3 py-1 rounded-full">
          مبروك! المهمة خلصت 🎉
        </div>
        <h2 className="font-arabic font-extrabold text-base text-[#3d2314]">
          {summaryScreen.titleAr}
        </h2>

        <PetAvatar
          petId={gameState.petId}
          equipped={gameState.equipped}
          animation="happy"
          sizeClass="w-28 h-28"
        />

        <div className="w-full cozy-card-soft p-3 space-y-1.5 text-xs font-arabic font-bold">
          <div className="flex justify-between">
            <span>المكسب:</span>
            <span className="text-[#9c5a25]">+{summaryScreen.baseCoins} جنيه</span>
          </div>
          {summaryScreen.bonusCoins > 0 && (
            <div className="flex justify-between text-[#7e22ce]">
              <span>🎧 مكسب تحدي السمع (+٥٠٪):</span>
              <span>+{summaryScreen.bonusCoins} جنيه</span>
            </div>
          )}
          <div className="flex justify-between text-[#2563eb] pt-1.5 border-t border-[#dfc19a]">
            <span>الخبرة:</span>
            <span>+{summaryScreen.xpEarned} XP</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 w-full pt-1">
          <button
            type="button"
            onClick={() => {
              setSelectedMission(null);
              setSummaryScreen(null);
            }}
            className="cozy-btn cozy-btn-yellow font-arabic py-2.5 text-xs"
          >
            مهمة تانية
          </button>
          <button
            type="button"
            onClick={onClose}
            className="cozy-btn cozy-btn-green font-arabic py-2.5 text-xs"
          >
            رجوع للبيت
          </button>
        </div>
      </div>
    );
  }

  if (selectedMission && currentStep && petLineVariant) {
    const hidePetTextForFineEar = fineEarMode && !feedback?.ok;

    return (
      <div className="flex-1 min-h-0 flex flex-col cozy-card overflow-hidden">
        <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#f5dfc0] border-b-2 border-[#dfc19a] shrink-0" dir="rtl">
          <span className="font-arabic font-extrabold text-xs text-[#3d2314] truncate">
            دور {stepIdx + 1}/{selectedMission.steps.length} • {selectedMission.titleAr}
          </span>

          <button
            type="button"
            onClick={() => {
              audioService.stopPlayback();
              setSelectedMission(null);
            }}
            className="cozy-btn font-arabic px-2.5 py-1 text-xs rounded-xl shrink-0"
          >
            ← المستويات
          </button>
        </div>

        {/* تحدي السمع فقط (+50% جنيه) + زر السؤال */}
        <div className="px-2.5 py-1.5 bg-[#faecd6] border-b border-[#e5c9a4] flex items-center justify-between gap-2 shrink-0" dir="rtl">
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onUpdateVisualAids?.({
                ...gameState.visualAids,
                fineEarMode: !fineEarMode,
              });
            }}
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-arabic font-bold border transition cursor-pointer ${
              fineEarMode
                ? 'bg-[#c084fc] text-[#2e104b] border-[#7e22ce]'
                : 'bg-[#efe0c9] text-[#6b427a] border-[#c4a2cf]'
            }`}
          >
            🎧 سمع بس (+50% 🪙)
          </button>

          {onAskAboutText && (
            <button
              type="button"
              onClick={() => onAskAboutText(petLineVariant.arabic)}
              className="cozy-btn cozy-btn-sky font-arabic px-2.5 py-0.5 text-[11px] rounded-full"
            >
              ❓ مش فاهم؟ اسألني
            </button>
          )}
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-2.5" dir="rtl">
          <div className="cozy-card-soft p-2.5 space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="bg-gradient-to-b from-[#cdeaff] to-[#a6d6fa] border-2 border-[#c89f70] rounded-2xl p-1 shrink-0">
                <PetAvatar
                  petId={gameState.petId}
                  equipped={gameState.equipped}
                  animation={petEmotion}
                  sizeClass="w-18 h-18"
                />
              </div>

              <div className="flex-1 min-w-0 bg-[#fffdf8] border-2 border-[#dfc19a] rounded-2xl p-2.5">
                {hidePetTextForFineEar ? (
                  <div className="py-1 text-center space-y-0.5">
                    <p className="font-arabic font-extrabold text-xs text-[#7e22ce]">
                      🎧 تحدي السمع (+٥٠٪ 🪙)
                    </p>
                    <p className="font-arabic text-[11px] text-[#5c3920] leading-tight">
                      اسمع {gameState.petName} كويس واختار الرد الصح.
                    </p>
                  </div>
                ) : (
                  <p className="font-arabic text-base font-extrabold text-[#3d2314] leading-snug">
                    {petLineVariant.arabic}
                  </p>
                )}
              </div>
            </div>

            <VoicePracticeBar
              arabic={petLineVariant.arabic}
              audioFile={petLineVariant.audioFile}
              compact
            />
          </div>

          {feedback && (
            <div
              className={`p-2.5 rounded-2xl border-2 flex items-center justify-between gap-2 ${
                feedback.ok
                  ? 'bg-[#dcfce7] border-[#4ade80] text-[#14532d]'
                  : 'bg-[#fef3c7] border-[#fbbf24] text-[#78350f]'
              }`}
            >
              <span className="font-arabic text-xs font-bold leading-snug">{feedback.message}</span>
              {feedback.ok && (
                <button
                  type="button"
                  onClick={() => advanceOrFinish(fineEarMode)}
                  className="cozy-btn cozy-btn-green font-arabic px-3 py-1.5 text-xs rounded-xl shrink-0"
                >
                  {stepIdx + 1 < selectedMission.steps.length ? 'اللي بعده ◀' : 'خلصنا 🏆'}
                </button>
              )}
            </div>
          )}

          <div className="cozy-card-soft p-2.5 space-y-2">
            <p className="font-arabic font-extrabold text-xs text-[#4a2810] leading-snug">
              🗣️ {currentStep.userChallenge.promptAr}
            </p>

            {currentStep.userChallenge.type === 'choice' && (
              <div className="space-y-2">
                {currentStep.userChallenge.options.map((opt) => {
                  const v = opt.variants[variantKey] || opt.variants.pet_m_user_m;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(feedback?.ok)}
                      onClick={() => handleChoiceSelect(opt)}
                      className="cozy-btn w-full text-right p-2.5"
                    >
                      <span className="font-arabic text-base font-extrabold text-[#3d2314] block leading-snug">
                        {v.arabic}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {currentStep.userChallenge.type === 'builder' && builderData && (
              <div className="space-y-2.5">
                <div className="min-h-[52px] bg-[#fffdf8] border-2 border-dashed border-[#c89f70] rounded-2xl p-2 flex flex-wrap items-center gap-1.5">
                  {selectedBlocks.length === 0 ? (
                    <span className="font-arabic text-[11px] text-[#8c6747] w-full text-center">
                      دوس على الكلمات تحت عشان ترتب الجملة
                    </span>
                  ) : (
                    selectedBlocks.map((entry) => (
                      <button
                        key={entry.idx}
                        type="button"
                        onClick={() => handleToggleBlock(entry)}
                        className="cozy-btn cozy-btn-yellow px-2.5 py-1 rounded-xl"
                      >
                        <span className="font-arabic text-sm font-extrabold">
                          {entry.item.arabic}
                        </span>
                      </button>
                    ))
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5 justify-center">
                  {builderData.shuffledBlocks.map((entry) => {
                    const used = selectedBlocks.some((b) => b.idx === entry.idx);
                    return (
                      <button
                        key={entry.idx}
                        type="button"
                        disabled={used || Boolean(feedback?.ok)}
                        onClick={() => handleToggleBlock(entry)}
                        className={`cozy-btn px-2.5 py-1 rounded-xl ${
                          used ? 'opacity-35' : ''
                        }`}
                      >
                        <span className="font-arabic text-sm font-extrabold text-[#3d2314]">
                          {entry.item.arabic}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {!feedback?.ok && (
                  <div className="flex justify-end gap-2">
                    {selectedBlocks.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedBlocks([])}
                        className="cozy-btn font-arabic px-3 py-1 text-xs rounded-xl"
                      >
                        امسح
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={selectedBlocks.length !== builderData.targetBlocks.length}
                      onClick={handleCheckBuilder}
                      className="cozy-btn cozy-btn-green font-arabic px-3.5 py-1.5 text-xs rounded-xl"
                    >
                      ✓ تأكيد
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-3"
      onClick={() => {
        sfx.click();
        onClose();
      }}
    >
      <div
        className="relative w-full max-w-[390px] h-[84vh] max-h-[720px] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Marco principal (ya incluye el título المهام والكلمات arriba) */}
        <img
          src="/assets/ui/missions_modal_frame.png"
          alt=""
          draggable={false}
          className="absolute inset-0 w-full h-full object-fill pointer-events-none select-none"
        />

        {/* Botón de cerrar ✕ en esquina superior izquierda sin tapar la píldora central */}
        <button
          type="button"
          onClick={() => {
            sfx.click();
            onClose();
          }}
          aria-label="إغلاق"
          className="ui-press absolute top-3 left-3 z-20 w-9 h-9 rounded-full bg-[#FFF3D6] border-2 border-[#8B5324] text-[#4A2B13] font-bold shadow-sm flex items-center justify-center cursor-pointer"
        >
          ✕
        </button>

        {/* Área interior útil calibrada */}
        <div className="relative z-10 flex flex-col h-full pt-[66px] pb-[28px] px-[22px] overflow-hidden" dir="rtl">
          {/* Barra fija de 3 pestañas */}
          <div className="shrink-0 grid grid-cols-3 gap-1.5 mb-2.5">
            <button
              type="button"
              onClick={() => {
                sfx.click();
                setMissionSubTab('habits');
              }}
              className={`ui-press flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-xl text-[10.5px] font-black font-arabic border-2 transition-all cursor-pointer ${
                missionSubTab === 'habits'
                  ? 'bg-gradient-to-b from-[#FFE066] to-[#F5B82E] border-[#8B5324] text-[#4A2B13] -translate-y-0.5 shadow-sm'
                  : 'bg-[#FFF6E0] border-[#C49A6C] text-[#5C3818]'
              }`}
            >
              <img src="/assets/ui/tab_habits_icon.png" alt="" className="w-4 h-4 object-contain shrink-0 pointer-events-none" />
              <span className="truncate">عادات اليوم</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click();
                setMissionSubTab('missions');
              }}
              className={`ui-press flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-xl text-[10.5px] font-black font-arabic border-2 transition-all cursor-pointer ${
                missionSubTab === 'missions'
                  ? 'bg-gradient-to-b from-[#FFE066] to-[#F5B82E] border-[#8B5324] text-[#4A2B13] -translate-y-0.5 shadow-sm'
                  : 'bg-[#FFF6E0] border-[#C49A6C] text-[#5C3818]'
              }`}
            >
              <img src="/assets/ui/tab_missions_icon.png" alt="" className="w-4 h-4 object-contain shrink-0 pointer-events-none" />
              <span className="truncate">مهمات الحي</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click();
                setMissionSubTab('vocab');
              }}
              className={`ui-press flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-xl text-[10.5px] font-black font-arabic border-2 transition-all cursor-pointer ${
                missionSubTab === 'vocab'
                  ? 'bg-gradient-to-b from-[#FFE066] to-[#F5B82E] border-[#8B5324] text-[#4A2B13] -translate-y-0.5 shadow-sm'
                  : 'bg-[#FFF6E0] border-[#C49A6C] text-[#5C3818]'
              }`}
            >
              <img src="/assets/ui/tab_words_icon.png" alt="" className="w-4 h-4 object-contain shrink-0 pointer-events-none" />
              <span className="truncate">كلمات ({(gameState.learnedVocab || []).length}/{VOCAB_ITEMS.length})</span>
            </button>
          </div>

          {/* Zona desplazable */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-1 space-y-2">
            {missionSubTab === 'habits' ? (
              <HabitsPanel
                gameState={gameState}
                onCompleteHabit={onCompleteHabit}
                onStartTimer={onStartTimer}
                onAddHabit={onAddHabit}
                onDeleteHabit={onDeleteHabit}
                onClaimDailyBonus={onClaimDailyBonus}
              />
            ) : missionSubTab === 'vocab' ? (
              <VocabPanel
                gameState={gameState}
                onLearnVocab={onLearnVocab}
                onAskAboutText={onAskAboutText}
              />
            ) : (
              LEVELS.map((lvl) => {
                const isUnlocked = gameState.level >= lvl.unlockLevel;
                return (
                  <div
                    key={lvl.level}
                    className={`p-2.5 rounded-2xl border-2 ${
                      isUnlocked
                        ? 'bg-[#fffaf0] border-[#dfc19a]'
                        : 'bg-[#efe0c9]/70 border-[#d5b790] opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 mb-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`font-arabic font-extrabold text-[10.5px] px-2 py-0.5 rounded-full shrink-0 ${
                            isUnlocked
                              ? 'bg-[#ffd04d] text-[#4a2810] border border-[#c98317]'
                              : 'bg-[#d6c2a8] text-[#6b533b]'
                          }`}
                        >
                          مستوى {lvl.level}
                        </span>
                        <h3 className="font-arabic font-extrabold text-xs text-[#3d2314] truncate">
                          {lvl.titleAr}
                        </h3>
                      </div>
                      {!isUnlocked && (
                        <span className="font-arabic text-[10px] text-[#991b1b] font-bold shrink-0">
                          🔒 مستوى {lvl.unlockLevel}
                        </span>
                      )}
                    </div>

                    <p className="font-arabic text-[10.5px] text-[#6e492e] mb-2 leading-snug">
                      {lvl.topicsAr}
                    </p>

                    <div className="space-y-1.5">
                      {lvl.missions.map((m) => {
                        const done = gameState.completedMissions.includes(m.id);
                        return (
                          <div
                            key={m.id}
                            className="cozy-card-soft p-2.5 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1">
                                {done && <span className="text-[#16a34a] font-bold text-xs">✓</span>}
                                <span className="font-arabic font-extrabold text-xs text-[#3d2314] truncate">
                                  {m.titleAr}
                                </span>
                              </div>
                              <p className="text-[10px] font-arabic font-bold text-[#5a3214] flex items-center gap-1 mt-0.5">
                                <CoinIcon className="w-3.5 h-3.5" />
                                <span>+{m.rewardCoins} جنيه</span>
                                <span>• +{m.rewardXp} XP</span>
                              </p>
                            </div>

                            <button
                              type="button"
                              disabled={!isUnlocked}
                              onClick={() => startMission(m)}
                              className="cozy-btn cozy-btn-green font-arabic px-2.5 py-1 text-xs rounded-xl shrink-0"
                            >
                              {done ? 'تاني' : 'ابدأ ◀'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
