import React, { useMemo, useState } from 'react';
import { HABIT_CATEGORIES, SUGGESTED_HABITS } from '../data/suggestedHabits';
import { getPetById } from '../data/pets';
import { getTodayDateStr } from '../utils/storage';
import { audioService } from '../services/audioService';
import { sfx } from '../services/sfxService';
import ArabicText from './common/ArabicText';
import { useLanguage } from '../context/LanguageContext';

const CUSTOM_ICONS = ['⭐', '📚', '💧', '🧘', '🏃', '🛏️', '🍳', '🎧', '✍️', '🌿'];
const DURATION_PRESETS = [5, 10, 15, 25, 30, 45, 60];

export default function HabitsPanel({
  gameState,
  onCompleteHabit,
  onStartTimer,
  onAddHabit,
  onDeleteHabit,
  onClaimDailyBonus,
}) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [addMode, setAddMode] = useState('suggested'); // 'suggested' | 'custom'
  const [selectedCat, setSelectedCat] = useState('study');

  // Custom habit form state
  const [titleEs, setTitleEs] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [icon, setIcon] = useState('⭐');
  const [category, setCategory] = useState('study');
  const [habitType, setHabitType] = useState('check'); // 'check' | 'timer'
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [isDaily, setIsDaily] = useState(true);
  const [celebrateMsg, setCelebrateMsg] = useState('');

  const habits = gameState.habits || [];
  const dailyEnergy = gameState.dailyEnergy || 0;
  const dailyGoal = 100;
  const energyPct = Math.min(100, Math.round((dailyEnergy / dailyGoal) * 100));
  const todayStr = getTodayDateStr();
  const dailyGoalReached = dailyEnergy >= dailyGoal;
  const bonusClaimed = gameState.dailyBonusClaimedDate === todayStr;

  const pet = getPetById(gameState.petId);
  const isUserF = gameState.userGender === 'f';
  const { nativeLang, showTranslit, showTranslation } = useLanguage();
  const isEn = nativeLang === 'en';

  const getHabitTitle = (h) => {
    if (!isEn) return h.titleEs;
    if (h.titleEn) return h.titleEn;
    const match = SUGGESTED_HABITS.find((s) => s.id === h.id);
    return match?.titleEn || h.titleEs;
  };
  // Incomplete first, completed at bottom
  const sortedHabits = useMemo(() => {
    return [...habits].sort((a, b) => Number(a.completedToday) - Number(b.completedToday));
  }, [habits]);

  const existingIds = new Set(habits.map((h) => h.id));

  const handleCheckHabit = (habit) => {
    if (habit.completedToday) return;
    sfx.correct();
    onCompleteHabit?.(habit);
    const cheer = isUserF ? 'عاش يا بطلة! كمّلي كده!' : 'عاش يا بطل! كمّل كده!';
    setCelebrateMsg(`+${habit.xpReward} XP • +${habit.energyReward} ⚡ — ${cheer}`);
    setTimeout(() => setCelebrateMsg(''), 2600);
  };

  const handleCreateCustom = (e) => {
    e.preventDefault();
    if (!titleEs.trim()) return;
    const mins = habitType === 'timer' ? Math.max(1, Number(durationMinutes) || 15) : 0;
    const xpReward = habitType === 'timer' ? Math.min(80, Math.max(18, mins + 12)) : 15;
    const coinReward = habitType === 'timer' ? Math.min(50, Math.max(10, Math.round(mins * 0.9))) : 8;
    const energyReward = habitType === 'timer' ? Math.min(25, Math.max(10, Math.round(mins * 0.7))) : 10;

    onAddHabit?.({
      id: `custom_${Date.now()}`,
      titleEs: titleEs.trim(),
      titleAr: titleAr.trim(),
      translit: '',
      category,
      icon,
      type: habitType,
      durationMinutes: mins,
      xpReward,
      coinReward,
      energyReward,
      isDaily,
      isCustom: true,
      completedToday: false,
      streak: 0,
    });

    setTitleEs('');
    setTitleAr('');
    setShowAddModal(false);
  };

  return (
    <div className="flex flex-col flex-1 min-h-0" dir="rtl">
      {/* Barra de Energía del Día (fija arriba, fuera del scroll) */}
      {(() => {
        const PEEK_SPRITES = {
          fox: '/assets/ui/energy/peek_fox.png',
          cat: '/assets/ui/energy/peek_cat.png',
          rabbit: '/assets/ui/energy/peek_rabbit.png',
          panda: '/assets/ui/energy/peek_panda.png',
          penguin: '/assets/ui/energy/peek_penguin.png',
          deer: '/assets/ui/energy/peek_deer.png',
          raccoon: '/assets/ui/energy/peek_raccoon.png',
          squirrel: '/assets/ui/energy/peek_squirrel.png',
          bluebird: '/assets/ui/energy/peek_bird.png',
          bird: '/assets/ui/energy/peek_bird.png',
        };
        const peekSrc = PEEK_SPRITES[gameState.petId] || '/assets/ui/energy/peek_fox.png';
        const energyRatio = dailyGoal > 0 ? Math.max(0, Math.min(1, dailyEnergy / dailyGoal)) : 0;
        const barIndex =
          dailyEnergy <= 0
            ? 0
            : Math.max(1, Math.min(9, Math.round(energyRatio * 9)));
        const barSrc = `/assets/ui/energy/bar_0${barIndex}.png?v=3`;

        return (
          <div className="bg-[#FFF8E7] border-2 border-[#D9B68C] rounded-2xl px-3 py-2.5 flex flex-col gap-2 shrink-0 mb-2">
            <div className="flex items-center justify-between gap-2 w-full">
              <img
                src={peekSrc}
                alt=""
                draggable={false}
                className={`w-16 h-16 -my-2 shrink-0 object-contain drop-shadow-sm select-none ${
                  dailyGoalReached ? 'animate-bounce' : ''
                }`}
              />

              <div className="flex-1 min-w-0 flex items-center justify-center">
                <div className="relative inline-flex items-center justify-center h-[46px] sm:h-[50px]">
                  <img
                    src="/assets/ui/energy/energy_header_pill.png?v=4"
                    alt="طاقة النهاردة"
                    draggable={false}
                    className="h-full w-auto max-w-full object-contain select-none pointer-events-none"
                  />
                  <div
                    dir="ltr"
                    className="absolute left-[38%] w-[45%] top-[54%] bottom-[14%] flex items-center justify-center text-[12px] font-extrabold text-[#4A2B13] tabular-nums tracking-tight leading-none pointer-events-none"
                  >
                    <span>{dailyEnergy} / {dailyGoal}</span>
                  </div>
                </div>
              </div>

              {dailyGoalReached && !bonusClaimed ? (
                <button
                  type="button"
                  onClick={() => {
                    sfx.levelUp();
                    onClaimDailyBonus?.();
                  }}
                  className="cozy-btn cozy-btn-yellow px-3 py-1.5 rounded-xl text-xs font-black font-arabic animate-pulse shrink-0"
                >
                  🎁 افتح الهدية (+35 XP)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setShowAddModal(true);
                  }}
                  aria-label="إضافة عادة"
                  className="ui-press shrink-0 cursor-pointer"
                >
                  <img
                    src="/assets/ui/energy/btn_add_habit.png"
                    alt="+ إضافة عادة"
                    draggable={false}
                    className="h-[42px] w-auto shrink-0 object-contain select-none"
                  />
                </button>
              )}
            </div>

            <img
              src={barSrc}
              alt=""
              draggable={false}
              className="block mx-auto w-full h-auto object-contain select-none pointer-events-none"
            />

            {dailyGoalReached && !bonusClaimed && (
              <div className="text-[10px] font-arabic font-bold text-[#2E7D32]">
                🎉 كملت هدف الطاقة النهاردة! افتح الصندوق عشان تاخد المكافأة!
              </div>
            )}
          </div>
        );
      })()}

      {/* Lista desplazable de hábitos */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-0.5 space-y-2">

      {celebrateMsg && (
        <div className="cozy-card-soft bg-[#E8F5E9] border-[#81C784] px-3 py-1.5 text-center font-arabic font-black text-xs text-[#2E7D32] animate-fade-in-bounce">
          {celebrateMsg}
        </div>
      )}

      {/* Lista de Hábitos */}
      <div className="space-y-2">
        {sortedHabits.map((h) => (
          <div
            key={h.id}
            className={`cozy-card-soft p-2.5 flex items-center justify-between gap-2 transition ${
              h.completedToday ? 'opacity-65 bg-[#f3eadb]' : ''
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <span className="text-2xl shrink-0">{h.icon || '⭐'}</span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-black text-[#3d2314] truncate" dir="ltr">
                  {getHabitTitle(h)}
                </div>

                {h.titleAr && (
                  <div className="flex items-center gap-1 mt-0.5">
                    <span className="font-arabic font-bold text-xs text-[#7B4B28] truncate">
                      {h.titleAr}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.click();
                        audioService.playDialogue({ arabic: h.titleAr, rate: 0.95, manual: true });
                      }}
                      className="text-[11px] px-1 rounded bg-[#FFE8B3] border border-[#C89D54] shrink-0"
                      title="اسمع"
                    >
                      🔊
                    </button>
                  </div>
                )}

                {h.translit && (
                  <div className="text-[10px] font-mono text-[#9C5C1E] truncate" dir="ltr">
                    {h.translit}
                  </div>
                )}

                <div className="flex items-center gap-2 mt-1 text-[10px] font-bold text-[#5E402D]">
                  <span>+{h.xpReward} XP</span>
                  <span>• +{h.coinReward} 🪙</span>
                  {h.streak > 0 && <span>• 🔥 {h.streak}</span>}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {h.isCustom && (
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    onDeleteHabit?.(h.id);
                  }}
                  className="px-1.5 py-1 rounded-lg text-[10px] text-[#991b1b] bg-[#fee2e2]"
                  title="حذف"
                >
                  🗑️
                </button>
              )}

              {h.completedToday ? (
                <span className="w-9 h-9 rounded-full bg-[#4CAF50] text-white font-black text-base flex items-center justify-center">
                  ✓
                </span>
              ) : h.type === 'timer' ? (
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    onStartTimer?.(h);
                  }}
                  className="cozy-btn cozy-btn-yellow px-2.5 py-1.5 rounded-xl text-xs font-black font-arabic"
                >
                  ابدأ ⏱️ ({h.durationMinutes} د)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleCheckHabit(h)}
                  className="w-9 h-9 rounded-full bg-[#FFF8EB] border-2 border-[#5C2E16] hover:bg-[#88D16B] text-[#3d2314] font-black text-base flex items-center justify-center cursor-pointer transition"
                  title="تم"
                >
                  ○
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal Agregar Hábito */}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="cozy-card w-full max-w-[360px] max-h-[86vh] flex flex-col overflow-hidden animate-fade-in-bounce">
            <div className="flex items-center justify-between px-3.5 py-2 bg-[#f5dfc0] border-b-2 border-[#dfc19a]">
              <ArabicText
                ar="✨ إضافة عادة جديدة"
                translit="Edafet ada gedeeda"
                es="Agregar nuevo hábito"
                en="Add new habit"
                variant="header"
                className="items-start text-right"
              />
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setShowAddModal(false);
                }}
                className="cozy-btn px-2 py-0.5 text-xs rounded-lg shrink-0"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 p-2 bg-[#faecd5] border-b border-[#dfc19a]">
              <button
                type="button"
                onClick={() => setAddMode('suggested')}
                className={`py-1.5 px-2 rounded-xl border-2 cursor-pointer ${
                  addMode === 'suggested'
                    ? 'bg-[#ffd04d] border-[#8A5A2B]'
                    : 'bg-[#fffaf0] border-[#dfc19a]'
                }`}
              >
                <ArabicText
                  ar="📋 عادات جاهزة"
                  translit="Adat gahza"
                  es="Hábitos listos"
                  en="Preset habits"
                  variant="button"
                />
              </button>
              <button
                type="button"
                onClick={() => setAddMode('custom')}
                className={`py-1.5 px-2 rounded-xl border-2 cursor-pointer ${
                  addMode === 'custom'
                    ? 'bg-[#ffd04d] border-[#8A5A2B]'
                    : 'bg-[#fffaf0] border-[#dfc19a]'
                }`}
              >
                <ArabicText
                  ar="✏️ عادة خاصة بيك"
                  translit="Ada khassa beek"
                  es="Tu propio hábito"
                  en="Custom habit"
                  variant="button"
                />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2.5">
              {addMode === 'suggested' ? (
                <>
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {HABIT_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCat(cat.id)}
                        className={`px-2.5 py-1 rounded-2xl whitespace-nowrap border-2 shrink-0 cursor-pointer ${
                          selectedCat === cat.id
                            ? 'bg-[#ffd04d] border-[#8A5A2B]'
                            : 'bg-[#FFF5DE] border-[#D6B48A]'
                        }`}
                      >
                        <ArabicText
                          ar={`${cat.icon} ${cat.labelAr}`}
                          translit={cat.translit}
                          es={cat.labelEs}
                          en={cat.labelEn}
                          variant="tab"
                        />
                      </button>
                    ))}
                  </div>

                  <div className="space-y-2">
                    {SUGGESTED_HABITS.filter((s) => s.category === selectedCat).map((s) => {
                      const added = existingIds.has(s.id);
                      return (
                        <div
                          key={s.id}
                          className="cozy-card-soft p-2.5 flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-xl shrink-0">{s.icon}</span>
                            <div className="min-w-0">
                              <div className="font-arabic text-xs font-extrabold text-[#3d2314] truncate">
                                {s.titleAr}
                              </div>
                              {showTranslit && s.translit && (
                                <div className="text-[10px] font-semibold text-[#8a4f24] truncate" dir="ltr">
                                  {s.translit}
                                </div>
                              )}
                              {showTranslation && (
                                <div className="text-[11px] font-bold text-[#5c3920] truncate" dir="ltr">
                                  {isEn ? s.titleEn || s.titleEs : s.titleEs}
                                </div>
                              )}
                            </div>
                          </div>

                          {added ? (
                            <div className="px-2 shrink-0">
                              <ArabicText
                                ar="✓ موجودة"
                                translit="Mawgooda"
                                es="Agregado"
                                en="Added"
                                variant="tab"
                              />
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                sfx.correct();
                                onAddHabit?.({ ...s, completedToday: false, streak: 0 });
                                setShowAddModal(false);
                              }}
                              className="cozy-btn cozy-btn-green px-2.5 py-1 rounded-xl shrink-0 cursor-pointer"
                            >
                              <ArabicText
                                ar="+ أضف"
                                translit="Deef"
                                es="Agregar"
                                en="Add"
                                variant="button"
                              />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <form onSubmit={handleCreateCustom} className="space-y-2.5">
                  <div>
                    <label className="block mb-1">
                      <ArabicText
                        ar="اسم العادة *"
                        translit="Esm el-ada"
                        es="Nombre del hábito *"
                        en="Habit name *"
                        variant="header"
                        className="items-start text-right"
                      />
                    </label>
                    <input
                      type="text"
                      required
                      value={titleEs}
                      onChange={(e) => setTitleEs(e.target.value)}
                      placeholder={isEn ? 'e.g. Study verbs 20 min' : 'Ej. Estudiar verbos 20 min'}
                      className="w-full bg-[#FFF9ED] border-2 border-[#C8A176] rounded-xl px-3 py-1.5 text-xs font-bold text-[#3d2314]"
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <label className="block mb-1">
                      <ArabicText
                        ar="جملة بالمصري (اختياري)"
                        translit="Gomla bel-masri (ekhtiyari)"
                        es="Frase en árabe egipcio (opcional)"
                        en="Egyptian Arabic phrase (optional)"
                        variant="header"
                        className="items-start text-right"
                      />
                    </label>
                    <input
                      type="text"
                      value={titleAr}
                      onChange={(e) => setTitleAr(e.target.value)}
                      placeholder={
                        isEn
                          ? "مثال: أذاكر الأفعال (e.g. Azaker el-af'al)"
                          : "مثال: أذاكر الأفعال (Ej. Azaker el-af'al)"
                      }
                      className="w-full bg-[#FFF9ED] border-2 border-[#C8A176] rounded-xl px-3 py-1.5 text-xs font-bold text-[#3d2314] font-arabic"
                    />
                  </div>

                  <div>
                    <label className="block mb-1">
                      <ArabicText
                        ar="الأيقونة:"
                        translit="El-ayqona"
                        es="Ícono:"
                        en="Icon:"
                        variant="header"
                        className="items-start text-right"
                      />
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {CUSTOM_ICONS.map((ic) => (
                        <button
                          key={ic}
                          type="button"
                          onClick={() => setIcon(ic)}
                          className={`w-8 h-8 rounded-xl border-2 text-sm cursor-pointer ${
                            icon === ic ? 'bg-[#ffd04d] border-[#5C2E16]' : 'bg-[#FFF9ED] border-[#dfc19a]'
                          }`}
                        >
                          {ic}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setHabitType('check')}
                      className={`py-1.5 px-2 rounded-xl border-2 cursor-pointer ${
                        habitType === 'check'
                          ? 'bg-[#b5eb86] border-[#2E5A1E]'
                          : 'bg-[#FFF9ED] border-[#dfc19a]'
                      }`}
                    >
                      <ArabicText
                        ar="✓ علامة سريعة"
                        translit="Alama saree'a"
                        es="Marca rápida"
                        en="Quick check"
                        variant="button"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => setHabitType('timer')}
                      className={`py-1.5 px-2 rounded-xl border-2 cursor-pointer ${
                        habitType === 'timer'
                          ? 'bg-[#ffd04d] border-[#8A5A2B]'
                          : 'bg-[#FFF9ED] border-[#dfc19a]'
                      }`}
                    >
                      <ArabicText
                        ar="⏱️ مؤقت تركيز"
                        translit="Mo'aqqat tarkeez"
                        es="Temporizador"
                        en="Focus timer"
                        variant="button"
                      />
                    </button>
                  </div>

                  {habitType === 'timer' && (
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap gap-1">
                        {DURATION_PRESETS.map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setDurationMinutes(m)}
                            className={`px-2 py-1 rounded-lg border-2 cursor-pointer ${
                              Number(durationMinutes) === m
                                ? 'bg-[#ffd04d] border-[#8A5A2B]'
                                : 'bg-[#FFF9ED] border-[#dfc19a]'
                            }`}
                          >
                            <ArabicText
                              ar={`${m} د`}
                              translit={`${m} d`}
                              es={`${m} min`}
                              en={`${m} min`}
                              variant="tab"
                            />
                          </button>
                        ))}
                      </div>
                      <input
                        type="number"
                        min={1}
                        max={180}
                        value={durationMinutes}
                        onChange={(e) => setDurationMinutes(e.target.value)}
                        className="w-24 bg-[#FFF9ED] border-2 border-[#C8A176] rounded-xl px-2.5 py-1 text-xs font-bold text-[#3d2314]"
                      />
                    </div>
                  )}

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isDaily}
                      onChange={(e) => setIsDaily(e.target.checked)}
                    />
                    <ArabicText
                      ar="تتكرر كل يوم"
                      translit="Tetkarrar kol youm"
                      es="Se repite cada día"
                      en="Repeats every day"
                      variant="header"
                      className="items-start text-right"
                    />
                  </label>

                  <button
                    type="submit"
                    className="cozy-btn cozy-btn-green w-full py-2 rounded-xl cursor-pointer"
                  >
                    <ArabicText
                      ar="✓ حفظ العادة"
                      translit="Hefz el-ada"
                      es="Guardar hábito"
                      en="Save habit"
                      variant="button"
                    />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
