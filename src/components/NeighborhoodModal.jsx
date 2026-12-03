import React, { useState } from 'react';
import {
  getActiveNeighbors,
  getFriendshipLevelFromPoints,
  getFriendshipTitle,
} from '../data/neighbors';
import { getPetById } from '../data/pets';
import { isLocationUnlocked } from '../data/progression';
import { getAvailableChapterForNeighbor } from '../data/stories';
import { sfx } from '../services/sfxService';

export default function NeighborhoodModal({
  gameState,
  onStartStory,
  onClose,
}) {
  const [selectedNeighbor, setSelectedNeighbor] = useState(null);
  const neighbors = getActiveNeighbors(gameState.petId);
  const completedChapters = gameState.completedChapters || [];

  if (selectedNeighbor) {
    const fData = gameState.neighborFriendship?.[selectedNeighbor.id] || { points: 0 };
    const fLevel = getFriendshipLevelFromPoints(fData.points);
    const fTitle = getFriendshipTitle(fLevel, selectedNeighbor.gender);
    const pet = getPetById(selectedNeighbor.speciesId);
    const unlocked = isLocationUnlocked(selectedNeighbor.locationId, gameState.level);
    const chapter = getAvailableChapterForNeighbor(
      selectedNeighbor.id,
      completedChapters,
      fLevel
    );

    return (
      <div className="flex-1 min-h-0 flex flex-col cozy-card overflow-hidden" dir="rtl">
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#f5dfc0] border-b-2 border-[#dfc19a] shrink-0">
          <button
            type="button"
            onClick={() => {
              sfx.click();
              setSelectedNeighbor(null);
            }}
            className="cozy-btn font-arabic px-2.5 py-1 text-xs rounded-xl"
          >
            → الحي
          </button>
          <h2 className="font-arabic font-extrabold text-sm text-[#3d2314]">
            {selectedNeighbor.locationIcon} {selectedNeighbor.nameAr} — {selectedNeighbor.locationNameAr}
          </h2>
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onClose();
            }}
            className="cozy-btn font-arabic px-2.5 py-1 text-xs rounded-xl"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3">
          <div className="cozy-card-soft p-3 flex items-center gap-3">
            <img
              src={pet.sprite}
              alt={selectedNeighbor.nameAr}
              className="w-16 h-16 object-contain pixelated shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-arabic font-black text-base text-[#3d2314]">
                  {selectedNeighbor.nameAr}
                </span>
                <span className="cozy-pill px-2 py-0.5 text-[11px] font-arabic font-bold">
                  ❤️ مستوى {fLevel} ({fTitle})
                </span>
              </div>
              <p className="font-arabic text-xs text-[#5E402D] mt-1">
                {selectedNeighbor.personalityAr}
              </p>
              <p className="font-arabic text-[11px] font-bold text-[#9C5C1E] mt-1">
                🗣️ الموضوع: {selectedNeighbor.topicAr}
              </p>
            </div>
          </div>

          <div className="cozy-card-soft p-3 space-y-2">
            <h3 className="font-arabic font-black text-xs text-[#3d2314]">
              🎁 جوائز الصداقة
            </h3>
            <div className="space-y-1.5">
              {selectedNeighbor.rewards.map((r) => {
                const earned = fLevel >= r.level;
                return (
                  <div
                    key={r.level}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl border text-xs font-arabic ${
                      earned
                        ? 'bg-[#E8F5E9] border-[#81C784] text-[#2E7D32] font-bold'
                        : 'bg-[#FFF9ED] border-[#E2C6A0] text-[#7B5A42]'
                    }`}
                  >
                    <span>
                      {earned ? '✓' : '🔒'} مستوى {r.level}
                    </span>
                    <span>{r.labelAr}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {unlocked && chapter ? (
            <button
              type="button"
              onClick={() => {
                sfx.click();
                onStartStory?.(selectedNeighbor, chapter);
              }}
              className="cozy-btn cozy-btn-green w-full py-2.5 text-sm font-black font-arabic"
            >
              💬 اتكلم مع {selectedNeighbor.nameAr} ({chapter.titleAr})
            </button>
          ) : (
            <div className="cozy-card-soft p-3 text-center text-xs font-bold text-[#991b1b] font-arabic">
              🔒 المكان ده يتفتح عند مستوى {selectedNeighbor.unlockLevel}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col cozy-card overflow-hidden" dir="rtl">
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#f5dfc0] border-b-2 border-[#dfc19a] shrink-0">
        <h2 className="font-arabic font-extrabold text-sm text-[#3d2314]">
          🏘️ الحي — جيران الحارة
        </h2>
        <button
          type="button"
          onClick={() => {
            sfx.click();
            onClose();
          }}
          className="cozy-btn font-arabic px-2.5 py-1 text-xs rounded-xl"
        >
          ✕ رجوع
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-2">
        {neighbors.map((n) => {
          const pet = getPetById(n.speciesId);
          const unlocked = isLocationUnlocked(n.locationId, gameState.level);
          const fData = gameState.neighborFriendship?.[n.id] || { points: 0 };
          const fLevel = getFriendshipLevelFromPoints(fData.points);
          const fTitle = getFriendshipTitle(fLevel, n.gender);
          const hasNewChapter =
            unlocked &&
            Boolean(
              getAvailableChapterForNeighbor(n.id, completedChapters, fLevel)
            ) &&
            !completedChapters.includes(`${n.id}_ch1`);

          return (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                sfx.click();
                setSelectedNeighbor(n);
              }}
              className={`w-full text-right cozy-card-soft p-2.5 flex items-center gap-3 transition ${
                unlocked ? 'hover:brightness-[1.02]' : 'opacity-70'
              }`}
            >
              <div className="relative shrink-0">
                <img
                  src={pet.sprite}
                  alt={n.nameAr}
                  className="w-12 h-12 object-contain pixelated"
                />
                {hasNewChapter && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#fbbf24] border-2 border-[#5C2E16] text-[10px] font-black text-[#3d2314] flex items-center justify-center">
                    !
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-arabic font-black text-sm text-[#3d2314]">
                    {n.locationIcon} {n.locationNameAr} • {n.nameAr}
                  </span>
                  {!unlocked ? (
                    <span className="text-[10px] font-arabic font-bold text-[#991b1b]">
                      🔒 مستوى {n.unlockLevel}
                    </span>
                  ) : (
                    <span className="text-[10px] font-arabic font-bold text-[#9C5C1E]">
                      ❤️ {fTitle}
                    </span>
                  )}
                </div>
                <p className="font-arabic text-[11px] text-[#6e492e] truncate mt-0.5">
                  {n.personalityAr}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
