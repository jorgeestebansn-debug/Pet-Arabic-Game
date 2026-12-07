import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  NEIGHBORS,
  getFriendshipLevelFromPoints,
  getFriendshipTitle,
} from '../data/neighbors';
import { getPetById } from '../data/pets';
import { getAvailableChapterForNeighbor } from '../data/stories';
import { sfx } from '../services/sfxService';
import ArabicText from './common/ArabicText';

const MAP_HOTSPOTS = [
  { id: 'home', labelAr: 'البيت', left: 50, top: 75, unlockLevel: 1, isHome: true },
  { id: 'ahwa', labelAr: 'القهوة', left: 79, top: 44, unlockLevel: 1, defaultNeighborId: 'cat' },
  { id: 'florist', labelAr: 'المكتبة', translit: 'El-maktaba', es: 'Biblioteca', en: 'Library', left: 21, top: 74, unlockLevel: 1, defaultNeighborId: 'rabbit', isLibrary: true },
  { id: 'clothes', labelAr: 'محل الهدوم', left: 21, top: 44, unlockLevel: 2, defaultNeighborId: 'raccoon' },
  { id: 'souq', labelAr: 'السوق', left: 50, top: 17, unlockLevel: 2, defaultNeighborId: 'panda' },
  { id: 'midan', labelAr: 'الميدان', left: 50, top: 44, unlockLevel: 3, defaultNeighborId: 'penguin' },
  { id: 'travel', labelAr: 'بيت الرحلات', left: 79, top: 74, unlockLevel: 3, defaultNeighborId: 'deer' },
  { id: 'post', labelAr: 'البوسطة', left: 79, top: 17, unlockLevel: 4, defaultNeighborId: 'bluebird' },
  { id: 'library', labelAr: 'المكتبة', left: 21, top: 17, unlockLevel: 5, defaultNeighborId: 'squirrel' },
];

export default function NeighborhoodModal({
  gameState,
  onStartStory,
  onOpenMarket,
  onOpenLibrary,
  onClose,
}) {
  const [selectedNeighbor, setSelectedNeighbor] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const [showSwipeHint, setShowSwipeHint] = useState(true);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [debugCoords, setDebugCoords] = useState(null);

  const viewportRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });
  const isDebugMode =
    typeof window !== 'undefined' && window.location.search.includes('debug=true');

  const completedChapters = gameState.completedChapters || [];

  // Reasignar especie si el jugador eligió una de las 8 especies de vecinos
  const neighborBySpot = useMemo(() => {
    const map = {};
    const fallbackNeighbor = NEIGHBORS.find((n) => n.speciesId !== gameState.petId) || NEIGHBORS[0];
    for (const spot of MAP_HOTSPOTS) {
      if (spot.isHome) continue;
      let n = NEIGHBORS.find((item) => item.id === spot.defaultNeighborId);
      if (n && n.speciesId === gameState.petId) {
        n = fallbackNeighbor;
      }
      map[spot.id] = n;
    }
    return map;
  }, [gameState.petId]);

  const updateScrollArrows = () => {
    const el = viewportRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };

  const handleUserScroll = () => {
    updateScrollArrows();
    if (showSwipeHint) {
      setShowSwipeHint(false);
    }
  };

  const centerMap = () => {
    const el = viewportRef.current;
    if (!el) return;
    el.scrollLeft = Math.max(0, (el.scrollWidth - el.clientWidth) / 2);
    updateScrollArrows();
  };

  useEffect(() => {
    const t = setTimeout(() => setShowSwipeHint(false), 3800);
    return () => clearTimeout(t);
  }, []);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2200);
  };

  const handleMouseDown = (e) => {
    const el = viewportRef.current;
    if (!el) return;
    dragRef.current = {
      active: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const handleMouseMove = (e) => {
    if (!dragRef.current.active) return;
    const el = viewportRef.current;
    if (!el) return;
    const x = e.pageX - el.offsetLeft;
    const walk = x - dragRef.current.startX;
    if (Math.abs(walk) > 5) dragRef.current.moved = true;
    el.scrollLeft = dragRef.current.scrollLeft - walk;
    updateScrollArrows();
  };

  const handleMouseUp = () => {
    dragRef.current.active = false;
    setTimeout(() => {
      dragRef.current.moved = false;
    }, 50);
  };

  const handleMapClickDebug = (e) => {
    if (!isDebugMode || dragRef.current.moved) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const left = (((e.clientX - rect.left) / rect.width) * 100).toFixed(1);
    const top = (((e.clientY - rect.top) / rect.height) * 100).toFixed(1);
    setDebugCoords({ left, top });
  };

  if (selectedNeighbor) {
    const fData = gameState.neighborFriendship?.[selectedNeighbor.id] || { points: 0 };
    const fLevel = getFriendshipLevelFromPoints(fData.points);
    const fTitle = getFriendshipTitle(fLevel, selectedNeighbor.gender);
    const pet = getPetById(selectedNeighbor.speciesId);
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

          {chapter && (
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
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#2B1B12]">
      {/* HUD flotante minimalista arriba (sin tapar las casas) */}
      <div
        className="absolute top-3 inset-x-3 z-30 flex items-center justify-between gap-2 pointer-events-none"
        dir="rtl"
      >
        <button
          type="button"
          onClick={() => {
            sfx.click();
            onClose();
          }}
          className="pointer-events-auto cozy-btn cozy-btn-yellow font-arabic px-3 py-1.5 text-xs font-black rounded-full shadow-md"
        >
          🏠 ارجع البيت
        </button>

        <div className="pointer-events-auto cozy-pill px-3 py-1 flex items-center gap-2 text-xs font-black text-[#3d2314] shadow-md">
          <span className="font-arabic">مستوى {gameState.level}</span>
          <span>•</span>
          <span>🪙 {gameState.coins}</span>
        </div>
      </div>

      {/* Viewport panorámico deslizable a pantalla completa */}
      <div
        ref={viewportRef}
        onScroll={handleUserScroll}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{
          overflowX: 'auto',
          overflowY: 'hidden',
          WebkitOverflowScrolling: 'touch',
        }}
        className="relative h-full w-full cursor-grab active:cursor-grabbing select-none"
      >
        <div
          onClick={handleMapClickDebug}
          style={{ position: 'relative', height: '100%', width: 'max-content' }}
        >
          <img
            src="/assets/map/neighborhood.jpg"
            alt="خريطة الحي"
            onLoad={centerMap}
            draggable={false}
            style={{
              height: '100%',
              width: 'auto',
              maxWidth: 'none',
              display: 'block',
            }}
            className="pixelated pointer-events-none select-none"
          />

          {/* 9 Hotspots en coordenadas porcentuales */}
          {MAP_HOTSPOTS.map((spot) => {
            const unlocked = gameState.level >= spot.unlockLevel;
            const neighbor = spot.isHome ? null : neighborBySpot[spot.id];
            const pet = neighbor ? getPetById(neighbor.speciesId) : null;
            const fData = neighbor
              ? gameState.neighborFriendship?.[neighbor.id] || { points: 0 }
              : null;
            const fLevel = fData ? getFriendshipLevelFromPoints(fData.points) : 0;
            const hasNewChapter =
              unlocked &&
              neighbor &&
              Boolean(
                getAvailableChapterForNeighbor(neighbor.id, completedChapters, fLevel)
              ) &&
              !completedChapters.includes(`${neighbor.id}_ch1`);

            return (
              <button
                key={spot.id}
                type="button"
                onTouchStart={() => {
                  dragRef.current.moved = false;
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (dragRef.current.moved) return;
                  sfx.click();
                  if (spot.isHome) {
                    onClose();
                    return;
                  }
                  if (spot.id === 'souq' && unlocked) {
                    onOpenMarket?.();
                    return;
                  }
                  if (spot.isLibrary && unlocked) {
                    onOpenLibrary?.();
                    return;
                  }
                  if (!unlocked) {
                    showToast(`🔒 هيتفتح في مستوى ${spot.unlockLevel}!`);
                    return;
                  }
                  if (neighbor) {
                    setSelectedNeighbor(neighbor);
                  }
                }}
                style={{
                  left: `${spot.left}%`,
                  top: `${spot.top}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute z-20 p-1.5 flex flex-col items-center cursor-pointer group"
              >
                {unlocked ? (
                  <>
                    {pet && (
                      <div className="relative">
                        <img
                          src={pet.sprite}
                          alt={neighbor.nameAr}
                          className="w-11 h-11 object-contain pixelated anim-pet-idle drop-shadow-md"
                        />
                        {hasNewChapter && (
                          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#fbbf24] border border-[#5C2E16] text-[10px] font-black text-[#3d2314] flex items-center justify-center animate-bounce">
                            !
                          </span>
                        )}
                      </div>
                    )}
                    <span className="mt-0.5 px-2 py-0.5 rounded-lg bg-[#FFF8EB]/95 border border-[#5C2E16] font-arabic font-black text-[10px] text-[#3d2314] shadow-sm whitespace-nowrap">
                      {spot.isLibrary ? (
                        <ArabicText
                          ar="المكتبة"
                          translit="El-maktaba"
                          es="Biblioteca"
                          en="Library"
                          variant="nav"
                        />
                      ) : spot.isHome ? (
                        '🏠 البيت'
                      ) : (
                        spot.labelAr
                      )}
                    </span>
                  </>
                ) : (
                  <div className="px-2 py-1 rounded-xl bg-[#2B1B12]/75 border border-[#E6C79C] text-[#FFF8EB] font-arabic font-bold text-[10px] whitespace-nowrap shadow">
                    🔒 مستوى {spot.unlockLevel}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Flechas flotantes izquierda/derecha */}
      {canScrollLeft && (
        <button
          type="button"
          onClick={() => {
            viewportRef.current?.scrollBy({ left: -180, behavior: 'smooth' });
          }}
          className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-[#FFF8EB]/90 border-2 border-[#5C2E16] text-[#3d2314] font-black shadow-md"
        >
          ◀
        </button>
      )}
      {canScrollRight && (
        <button
          type="button"
          onClick={() => {
            viewportRef.current?.scrollBy({ left: 180, behavior: 'smooth' });
          }}
          className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-[#FFF8EB]/90 border-2 border-[#5C2E16] text-[#3d2314] font-black shadow-md"
        >
          ▶
        </button>
      )}

      {/* Aviso inicial de desplazamiento con margen inferior seguro */}
      {showSwipeHint && (
        <div
          style={{ bottom: '16px' }}
          className="absolute left-1/2 -translate-x-1/2 z-30 px-3.5 py-1.5 rounded-full bg-[#2B1B12]/90 border border-[#E6C79C] text-[#FFF8EB] font-arabic font-bold text-xs whitespace-nowrap pointer-events-none shadow-lg"
          dir="rtl"
        >
          اسحب يمين وشمال عشان تستكشف الحي
        </div>
      )}

      {/* Toast de edificio bloqueado */}
      {toastMsg && (
        <div
          className="absolute top-12 left-1/2 -translate-x-1/2 z-30 px-3 py-1.5 rounded-full bg-[#2B1B12]/90 border border-[#ffd04d] text-[#ffd04d] font-arabic font-bold text-xs whitespace-nowrap shadow-lg"
          dir="rtl"
        >
          {toastMsg}
        </div>
      )}

      {/* Coordenadas en modo ?debug=true */}
      {isDebugMode && debugCoords && (
        <div className="absolute top-12 right-2 z-30 px-2.5 py-1 rounded-lg bg-black/80 text-[#ffd04d] font-mono text-[11px]">
          left: {debugCoords.left}%, top: {debugCoords.top}%
        </div>
      )}
    </div>
  );
}
