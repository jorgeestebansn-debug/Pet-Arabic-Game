import React, { useMemo, useState } from 'react';
import ReactDOM from 'react-dom';
import { HABIT_CATEGORIES, SUGGESTED_HABITS } from '../data/suggestedHabits';
import { getPetById } from '../data/pets';
import { getTodayDateStr } from '../utils/storage';
import { audioService } from '../services/audioService';
import { sfx } from '../services/sfxService';
import ArabicText from './common/ArabicText';
import { useLanguage } from '../context/LanguageContext';

const HABIT_ICON_OPTIONS = [
  { id: 'star', emoji: '⭐', src: '/assets/ui/add_habit/icon_star.png' },
  { id: 'books', emoji: '📚', src: '/assets/ui/add_habit/icon_books.png' },
  { id: 'water', emoji: '💧', src: '/assets/ui/add_habit/icon_water.png' },
  { id: 'meditate', emoji: '🧘', src: '/assets/ui/add_habit/icon_meditate.png' },
  { id: 'run', emoji: '🏃', src: '/assets/ui/add_habit/icon_run.png' },
  { id: 'dumbbell', emoji: '🏋️', src: '/assets/ui/add_habit/icon_dumbbell.png' },
  { id: 'search', emoji: '🔍', src: '/assets/ui/add_habit/icon_search.png' },
  { id: 'headphones', emoji: '🎧', src: '/assets/ui/add_habit/icon_headphones.png' },
];
const EMOJI_TO_SPRITE = Object.fromEntries(HABIT_ICON_OPTIONS.map((o) => [o.emoji, o.src]));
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
  const [addMode, setAddMode] = useState('custom'); // 'custom' | 'suggested'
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
      iconSprite: EMOJI_TO_SPRITE[icon] || null,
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
              {h.iconSprite || EMOJI_TO_SPRITE[h.icon] ? (
                <img
                  src={h.iconSprite || EMOJI_TO_SPRITE[h.icon]}
                  alt=""
                  draggable={false}
                  className="w-8 h-8 object-contain shrink-0 select-none"
                />
              ) : (
                <span className="text-2xl shrink-0">{h.icon || '⭐'}</span>
              )}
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
                  className="ui-press w-8 h-8 flex items-center justify-center rounded-xl shrink-0 cursor-pointer"
                  title="حذف"
                >
                  <img
                    src="/assets/ui/add_habit/icon_trash.png"
                    alt="حذف"
                    draggable={false}
                    className="w-7 h-7 object-contain select-none"
                  />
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

      {showAddModal &&
        (() => {
          const subLine = (tr, esText, enText) => {
            const parts = [];
            if (showTranslit && tr) parts.push(tr);
            if (showTranslation) parts.push(isEn ? enText : esText);
            return parts.join(' · ');
          };

          return ReactDOM.createPortal(
            <div
              className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-3"
              onClick={() => {
                sfx.click();
                setShowAddModal(false);
              }}
            >
              <div
                className="relative w-[92%] max-w-[360px] h-[78vh] max-h-[600px] min-h-[495px] mx-auto flex flex-col justify-between overflow-hidden animate-fade-in-bounce"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Marco crema con hojas verdes */}
                <img
                  src="/assets/ui/add_habit/modal_frame.png"
                  alt=""
                  draggable={false}
                  className="absolute inset-0 w-full h-full object-fill pointer-events-none select-none"
                />

                {/* Botón cerrar limpio alineado sobre la esquina superior izquierda del marco de madera */}
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setShowAddModal(false);
                  }}
                  aria-label="إغلاق"
                  className="ui-press absolute top-[44px] left-[22px] z-30 w-8 h-8 cursor-pointer"
                >
                  <img
                    src="/assets/ui/add_habit/btn_close.png"
                    alt="✕"
                    draggable={false}
                    className="w-full h-full object-contain select-none"
                  />
                </button>

                {/* Área interior útil centrada dentro de la zona crema (compensando hojas verdes a la izq/arriba) */}
                <div
                  className="relative z-10 flex flex-col h-full pl-[42px] pr-[24px] pt-[78px] pb-[28px] overflow-hidden"
                  dir="rtl"
                >
                  {/* 1. Título superior bajado y centrado */}
                  <div className="shrink-0 text-center mb-1.5">
                    <div className="font-arabic text-[14px] font-black text-[#4A2B13] leading-tight mb-0.5">
                      ✨ إضافة عادة جديدة ✨
                    </div>
                    {subLine('Edafet ada gedeeda', 'Agregar hábito', 'Add new habit') && (
                      <div
                        dir="ltr"
                        className="text-[9px] font-semibold text-[#7A543E] leading-tight"
                      >
                        {subLine('Edafet ada gedeeda', 'Agregar hábito', 'Add new habit')}
                      </div>
                    )}
                  </div>

                  {/* 2. Pestañas superiores contenidas */}
                  <div className="shrink-0 grid grid-cols-2 gap-2 mb-2 w-[94%] mx-auto">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.click();
                        setAddMode('custom');
                      }}
                      className={`ui-press min-h-8 py-0.5 px-1.5 rounded-xl border-2 flex items-center justify-center gap-1 cursor-pointer transition-all ${
                        addMode === 'custom'
                          ? 'bg-gradient-to-b from-[#FFE066] to-[#F5B82E] border-[#8B5324] shadow-sm'
                          : 'bg-[#FFF6E0] border-[#C49A6C]'
                      }`}
                    >
                      <img
                        src="/assets/ui/add_habit/icon_edit.png"
                        alt=""
                        draggable={false}
                        className="w-3.5 h-3.5 object-contain shrink-0 pointer-events-none"
                      />
                      <div className="text-center leading-tight min-w-0">
                        <div className="font-arabic text-[11px] font-bold text-[#4A2B13] truncate">
                          عادة خاصة بيك
                        </div>
                        {subLine('Ada khassa beek', 'Propio', 'Custom') && (
                          <div dir="ltr" className="text-[8px] font-semibold text-[#7A543E] truncate">
                            {subLine('Ada khassa beek', 'Propio', 'Custom')}
                          </div>
                        )}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        sfx.click();
                        setAddMode('suggested');
                      }}
                      className={`ui-press min-h-8 py-0.5 px-1.5 rounded-xl border-2 flex items-center justify-center gap-1 cursor-pointer transition-all ${
                        addMode === 'suggested'
                          ? 'bg-gradient-to-b from-[#FFE066] to-[#F5B82E] border-[#8B5324] shadow-sm'
                          : 'bg-[#FFF6E0] border-[#C49A6C]'
                      }`}
                    >
                      <img
                        src="/assets/ui/add_habit/icon_calendar.png"
                        alt=""
                        draggable={false}
                        className="w-3.5 h-3.5 object-contain shrink-0 pointer-events-none"
                      />
                      <div className="text-center leading-tight min-w-0">
                        <div className="font-arabic text-[11px] font-bold text-[#4A2B13] truncate">
                          عادات جاهزة
                        </div>
                        {subLine('Adat gahza', 'Listos', 'Preset habits') && (
                          <div dir="ltr" className="text-[8px] font-semibold text-[#7A543E] truncate">
                            {subLine('Adat gahza', 'Listos', 'Preset habits')}
                          </div>
                        )}
                      </div>
                    </button>
                  </div>

                  {addMode === 'suggested' ? (
                    <div className="flex-1 min-h-0 w-[94%] mx-auto overflow-y-auto overscroll-contain pr-0.5 space-y-1.5">
                      <div className="flex gap-1.5 overflow-x-auto pb-1">
                        {HABIT_CATEGORIES.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => {
                              sfx.click();
                              setSelectedCat(cat.id);
                            }}
                            className={`px-2 py-0.5 rounded-2xl whitespace-nowrap border-2 shrink-0 cursor-pointer ${
                              selectedCat === cat.id
                                ? 'bg-gradient-to-b from-[#FFE066] to-[#F5B82E] border-[#8B5324]'
                                : 'bg-[#FFF6E0] border-[#C49A6C]'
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

                      <div className="space-y-1.5">
                        {SUGGESTED_HABITS.filter((s) => s.category === selectedCat).map((s) => {
                          const added = existingIds.has(s.id);
                          const sprite = EMOJI_TO_SPRITE[s.icon];

                          if (s.addCardSprite && s.addedCardSprite) {
                            return added ? (
                              <div key={s.id} className="block w-full select-none">
                                <img
                                  src={s.addedCardSprite}
                                  alt={s.titleAr}
                                  draggable={false}
                                  className="w-full h-auto object-contain select-none pointer-events-none"
                                />
                              </div>
                            ) : (
                              <button
                                key={s.id}
                                type="button"
                                onClick={() => {
                                  sfx.correct();
                                  onAddHabit?.({
                                    ...s,
                                    iconSprite: sprite || null,
                                    completedToday: false,
                                    streak: 0,
                                  });
                                }}
                                className="ui-press block w-full cursor-pointer"
                              >
                                <img
                                  src={s.addCardSprite}
                                  alt={s.titleAr}
                                  draggable={false}
                                  className="w-full h-auto object-contain select-none"
                                />
                              </button>
                            );
                          }

                          return (
                            <div
                              key={s.id}
                              className="bg-[#FFF8E7] border-2 border-[#D9B68C] rounded-2xl p-1.5 flex items-center justify-between gap-2"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                {sprite ? (
                                  <img
                                    src={sprite}
                                    alt=""
                                    draggable={false}
                                    className="w-6 h-6 object-contain shrink-0 select-none"
                                  />
                                ) : (
                                  <span className="text-lg shrink-0">{s.icon}</span>
                                )}
                                <div className="min-w-0">
                                  <div className="font-arabic text-[11px] font-extrabold text-[#3d2314] truncate">
                                    {s.titleAr}
                                  </div>
                                  {showTranslit && s.translit && (
                                    <div
                                      className="text-[9.5px] font-semibold text-[#8a4f24] truncate"
                                      dir="ltr"
                                    >
                                      {s.translit}
                                    </div>
                                  )}
                                  {showTranslation && (
                                    <div
                                      className="text-[10px] font-bold text-[#5c3920] truncate"
                                      dir="ltr"
                                    >
                                      {isEn ? s.titleEn || s.titleEs : s.titleEs}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {added ? (
                                <div className="px-1 shrink-0">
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
                                    onAddHabit?.({
                                      ...s,
                                      iconSprite: sprite || null,
                                      completedToday: false,
                                      streak: 0,
                                    });
                                    setShowAddModal(false);
                                  }}
                                  className="cozy-btn cozy-btn-green px-2 py-0.5 rounded-xl shrink-0 cursor-pointer"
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
                    </div>
                  ) : (
                    <form
                      onSubmit={handleCreateCustom}
                      className="flex-1 min-h-0 flex flex-col justify-between overflow-hidden"
                    >
                      {/* Input 1: Nombre del Hábito */}
                      <div className="w-[92%] mx-auto">
                        <label className="flex items-baseline justify-between gap-1 mb-0.5">
                          <span className="font-arabic text-[11px] font-bold text-[#4A2B13]">
                            اسم العادة *
                          </span>
                          {subLine('Esm el-ada', 'Nombre *', 'Habit name *') && (
                            <span dir="ltr" className="text-[8.5px] font-semibold text-[#7A543E] truncate">
                              {subLine('Esm el-ada', 'Nombre *', 'Habit name *')}
                            </span>
                          )}
                        </label>
                        <input
                          type="text"
                          required
                          value={titleEs}
                          onChange={(e) => setTitleEs(e.target.value)}
                          placeholder={isEn ? 'e.g. Study verbs 20 min' : 'Ej. Estudiar verbos 20 min'}
                          className="block w-full h-[30px] rounded-full bg-[#FFFDF7] border-2 border-[#C49A6C] focus:border-[#8B5324] outline-none px-3 text-[11px] font-bold text-[#3d2314]"
                          dir="ltr"
                        />
                      </div>

                      {/* Input 2: Frase en Egipcio */}
                      <div className="w-[92%] mx-auto">
                        <label className="flex items-baseline justify-between gap-1 mb-0.5">
                          <span className="font-arabic text-[11px] font-bold text-[#4A2B13]">
                            جملة بالمصري (اختياري)
                          </span>
                          {subLine('Gomla bel-masri', 'Opcional', 'Optional') && (
                            <span dir="ltr" className="text-[8.5px] font-semibold text-[#7A543E] truncate">
                              {subLine('Gomla bel-masri', 'Opcional', 'Optional')}
                            </span>
                          )}
                        </label>
                        <input
                          type="text"
                          value={titleAr}
                          onChange={(e) => setTitleAr(e.target.value)}
                          placeholder="مثال: أذاكر الأفعال (Azaker el-af'al)"
                          className="block w-full h-[30px] rounded-full bg-[#FFFDF7] border-2 border-[#C49A6C] focus:border-[#8B5324] outline-none px-3 text-[11px] font-bold text-[#3d2314] font-arabic"
                        />
                      </div>

                      {/* Selector de Íconos cuadrados contenidos */}
                      <div className="w-[92%] mx-auto">
                        <label className="flex items-baseline justify-between gap-1 mb-1">
                          <span className="font-arabic text-[11px] font-bold text-[#4A2B13]">
                            الأيقونة:
                          </span>
                          {subLine('El-ayqona', 'Ícono:', 'Icon:') && (
                            <span dir="ltr" className="text-[8.5px] font-semibold text-[#7A543E]">
                              {subLine('El-ayqona', 'Ícono:', 'Icon:')}
                            </span>
                          )}
                        </label>
                        <div className="grid grid-cols-4 gap-1.5 justify-items-center max-w-[88%] mx-auto">
                          {HABIT_ICON_OPTIONS.map((opt) => {
                            const active = icon === opt.emoji;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => {
                                  sfx.click();
                                  setIcon(opt.emoji);
                                }}
                                className={`ui-press w-10 h-10 rounded-xl border-2 flex items-center justify-center cursor-pointer transition-all ${
                                  active
                                    ? 'bg-gradient-to-b from-[#FFE066] to-[#F5B82E] border-[#8B5324] shadow-sm'
                                    : 'bg-[#FFF6E0] border-[#C49A6C] hover:bg-[#FFF0CC]'
                                }`}
                              >
                                <img
                                  src={opt.src}
                                  alt={opt.id}
                                  draggable={false}
                                  className="w-6 h-6 object-contain select-none pointer-events-none"
                                />
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Tipo de Hábito (علامة سريعة / مؤقت تركيز) */}
                      <div className="grid grid-cols-2 gap-2 w-[92%] mx-auto">
                        <button
                          type="button"
                          onClick={() => {
                            sfx.click();
                            setHabitType('check');
                          }}
                          className={`ui-press h-10 py-1 px-1.5 rounded-xl border-2 flex flex-col items-center justify-center cursor-pointer transition-all ${
                            habitType === 'check'
                              ? 'bg-[#e7f8dc] border-[#2E7D32] shadow-sm'
                              : 'bg-[#FFF6E0] border-[#C49A6C] opacity-80'
                          }`}
                        >
                          <img
                            src="/assets/ui/add_habit/btn_quick_check.png"
                            alt="علامة سريعة"
                            draggable={false}
                            className="h-5 w-auto object-contain select-none pointer-events-none"
                          />
                          {showTranslit && (
                            <span
                              dir="ltr"
                              className="text-[8px] font-semibold text-[#7A543E] leading-none mt-0.5 truncate max-w-full"
                            >
                              Alama saree&apos;a
                            </span>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            sfx.click();
                            setHabitType('timer');
                          }}
                          className={`ui-press h-10 py-1 px-1.5 rounded-xl border-2 flex items-center justify-center gap-1 cursor-pointer transition-all ${
                            habitType === 'timer'
                              ? 'bg-gradient-to-b from-[#FFE066] to-[#F5B82E] border-[#8B5324] shadow-sm'
                              : 'bg-[#FFF6E0] border-[#C49A6C]'
                          }`}
                        >
                          <img
                            src="/assets/ui/add_habit/icon_timer.png"
                            alt=""
                            draggable={false}
                            className="w-4 h-4 object-contain shrink-0 pointer-events-none"
                          />
                          <div className="text-center leading-tight min-w-0">
                            <div className="font-arabic text-[10px] font-bold text-[#4A2B13] truncate">
                              مؤقت تركيز
                            </div>
                            {showTranslit && (
                              <div
                                dir="ltr"
                                className="text-[8px] font-semibold text-[#7A543E] truncate"
                              >
                                Mo&apos;aqqat tarkeez
                              </div>
                            )}
                          </div>
                        </button>
                      </div>

                      {habitType === 'timer' && (
                        <div className="flex items-center justify-between gap-1 w-[92%] mx-auto">
                          <div className="flex items-center gap-1 overflow-x-auto">
                            {DURATION_PRESETS.map((m) => (
                              <button
                                key={m}
                                type="button"
                                onClick={() => setDurationMinutes(m)}
                                className={`px-1.5 py-0.5 rounded-lg border text-[9.5px] font-arabic font-bold shrink-0 cursor-pointer ${
                                  Number(durationMinutes) === m
                                    ? 'bg-[#FFE066] border-[#8B5324] text-[#4A2B13]'
                                    : 'bg-[#FFF6E0] border-[#C49A6C] text-[#5c3920]'
                                }`}
                              >
                                {m} د
                              </button>
                            ))}
                          </div>
                          <input
                            type="number"
                            min={1}
                            max={180}
                            value={durationMinutes}
                            onChange={(e) => setDurationMinutes(e.target.value)}
                            className="w-12 h-6 px-1.5 text-[10px] font-bold text-[#3d2314] text-center rounded-full bg-[#FFFDF7] border-2 border-[#C49A6C] outline-none shrink-0"
                          />
                        </div>
                      )}

                      {/* Repetir cada día centrado */}
                      <label className="flex items-center justify-center gap-1.5 w-[92%] mx-auto cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isDaily}
                          onChange={(e) => setIsDaily(e.target.checked)}
                          className="w-3.5 h-3.5 accent-[#4CAF50] shrink-0"
                        />
                        <span className="font-arabic text-[10px] font-bold text-[#4A2B13]">
                          تتكرر كل يوم
                        </span>
                        {subLine('Tetkarrar kol youm', 'Cada día', 'Repeats daily') && (
                          <span dir="ltr" className="text-[8px] font-semibold text-[#7A543E] truncate">
                            · {subLine('Tetkarrar kol youm', 'Cada día', 'Repeats daily')}
                          </span>
                        )}
                      </label>

                      {/* Botón Guardar centrado abajo */}
                      <div className="flex flex-col items-center">
                        <button
                          type="submit"
                          aria-label="حفظ العادة"
                          className="ui-press flex flex-col items-center justify-center cursor-pointer"
                        >
                          <img
                            src="/assets/ui/add_habit/btn_save.png"
                            alt="+ حفظ العادة"
                            draggable={false}
                            className="h-[36px] w-auto mx-auto block object-contain select-none"
                          />
                          {subLine('Hefz el-ada', 'Guardar hábito', 'Save habit') && (
                            <span
                              dir="ltr"
                              className="text-[9px] font-semibold text-[#7A543E] text-center leading-none mt-0.5"
                            >
                              {subLine('Hefz el-ada', 'Guardar hábito', 'Save habit')}
                            </span>
                          )}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>,
            document.body
          );
        })()}
    </div>
  );
}
