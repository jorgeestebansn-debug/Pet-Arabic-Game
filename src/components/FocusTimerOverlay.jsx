import React, { useEffect, useState } from 'react';
import PetAvatar from './PetAvatar';
import { SUGGESTED_HABITS } from '../data/suggestedHabits';
import { audioService } from '../services/audioService';
import { sfx } from '../services/sfxService';

function formatMMSS(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function FocusTimerOverlay({
  gameState,
  activeTimer,
  onUpdateTimer,
  onCompleteTimer,
  onCancelTimer,
}) {
  const [now, setNow] = useState(Date.now());
  const [confirmCancel, setConfirmCancel] = useState(false);

  const habit = activeTimer?.habit;
  const totalMs = (habit?.durationMinutes || 25) * 60 * 1000;
  const remainingMs = activeTimer?.paused
    ? activeTimer.remainingMs
    : Math.max(0, (activeTimer?.targetEndTime || Date.now()) - now);
  const elapsedMs = Math.max(0, totalMs - remainingMs);
  const progressPct = Math.min(100, Math.round((elapsedMs / totalMs) * 100));

  useEffect(() => {
    audioService.playDialogue({ arabic: 'يلا نركز سوا!', rate: 1.0 });
  }, []);

  useEffect(() => {
    if (!activeTimer || activeTimer.paused) return undefined;
    const id = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= activeTimer.targetEndTime) {
        clearInterval(id);
        sfx.levelUp();
        const isUserF = gameState.userGender === 'f';
        audioService.playDialogue({
          arabic: isUserF
            ? 'برافو عليكي! خلصنا الوقت، إنتي شاطرة أوي!'
            : 'برافو عليك! خلصنا الوقت، إنت شاطر أوي!',
          rate: 1.0,
        });
        onCompleteTimer?.(habit, 1.0);
      }
    }, 250);
    return () => clearInterval(id);
  }, [activeTimer, gameState.userGender, habit, onCompleteTimer]);

  if (!activeTimer || !habit) return null;

  const isStudy = habit.category === 'study';
  const isEn = gameState.settings?.studyLanguage === 'en';
  const matchedHabit = isEn ? SUGGESTED_HABITS.find((s) => s.id === habit.id) : null;
  const habitLabel = isEn
    ? habit.titleEn || matchedHabit?.titleEn || habit.titleEs
    : habit.titleEs;
  const elapsedMinutes = elapsedMs / 60000;

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-between bg-[#2B1B12] overflow-hidden">
      {/* Fondo acogedor (Biblioteca para estudio o fondo actual) */}
      <div className="relative flex-1 min-h-0 flex flex-col items-center justify-center p-4">
        <img
          src={
            isStudy
              ? '/assets/rooms/room_library.png'
              : `/assets/backgrounds/${
                  (gameState.houseRooms || [])[0]?.backgroundId || 'bg_cozy_wood'
                }.png`
          }
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-45 pixelated pointer-events-none"
        />

        <div className="relative z-10 flex flex-col items-center gap-3 text-center">
          <div className="cozy-pill px-3.5 py-1 text-xs font-arabic font-black text-[#3d2314]">
            {habit.icon} {habit.titleAr || habitLabel}
          </div>

          <div className="pet-idle">
            <PetAvatar
              petId={gameState.petId}
              equipped={gameState.equipped}
              animation="idle"
              thoughtIcon="📖"
              sizeClass="w-36 h-36 sm:w-44 sm:h-44"
            />
          </div>

          <div className="font-mono font-black text-5xl text-[#FFF8EB] drop-shadow-[0_4px_0_#3d2314]">
            {formatMMSS(remainingMs)}
          </div>

          <div className="w-56 h-3 rounded-full bg-[#3d2314] border-2 border-[#E6C79C] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#fbbf24] to-[#84cc16] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <p className="font-arabic text-xs font-bold text-[#ffd04d]">
            يلا نركز سوا! ({habitLabel})
          </p>
        </div>
      </div>

      {/* Controles inferiores */}
      <div className="relative z-20 p-4 bg-[#2B1B12] border-t-4 border-[#5C2E16] space-y-2" dir="rtl">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              sfx.click();
              if (activeTimer.paused) {
                onUpdateTimer?.({
                  ...activeTimer,
                  paused: false,
                  targetEndTime: Date.now() + activeTimer.remainingMs,
                });
              } else {
                onUpdateTimer?.({
                  ...activeTimer,
                  paused: true,
                  remainingMs: Math.max(0, activeTimer.targetEndTime - Date.now()),
                });
              }
            }}
            className="cozy-btn cozy-btn-yellow flex-1 py-2.5 text-xs font-black font-arabic"
          >
            {activeTimer.paused ? '▶️ كمل' : '⏸️ إيقاف مؤقت'}
          </button>

          {elapsedMinutes >= 5 && (
            <button
              type="button"
              onClick={() => {
                sfx.correct();
                const ratio = Math.min(1, Math.max(0.25, elapsedMs / totalMs));
                onCompleteTimer?.(habit, ratio);
              }}
              className="cozy-btn cozy-btn-green flex-1 py-2.5 text-xs font-black font-arabic"
            >
              ✓ خلصت بدري
            </button>
          )}
        </div>

        {!confirmCancel ? (
          <button
            type="button"
            onClick={() => {
              sfx.click();
              setConfirmCancel(true);
            }}
            className="w-full py-1.5 text-xs font-arabic font-bold text-[#e6c79c] hover:text-white"
          >
            إلغاء الجلسة
          </button>
        ) : (
          <div className="flex items-center justify-between gap-2 bg-[#3d2314] rounded-xl p-2">
            <span className="text-xs font-arabic font-bold text-[#FFF8EB]">
              متأكد تلغي الوقت؟
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  onCancelTimer?.();
                }}
                className="px-3 py-1 rounded-lg bg-[#ef4444] text-white text-xs font-arabic font-bold"
              >
                أيوة، إلغاء
              </button>
              <button
                type="button"
                onClick={() => setConfirmCancel(false)}
                className="px-3 py-1 rounded-lg bg-[#FFF8EB] text-[#3d2314] text-xs font-arabic font-bold"
              >
                لأ
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
