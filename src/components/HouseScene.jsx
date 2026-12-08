import React, { useEffect, useRef, useState } from 'react';
import PetAvatar from './PetAvatar';
import HouseMiniMap from './HouseMiniMap';
import ItemPixelIcon from './ItemPixelIcon';
import BottomChestDrawer from './BottomChestDrawer';
import { SHOP_ITEMS } from '../data/shopItems';
import { ROOM_BACKGROUNDS } from '../data/backgrounds';
import { sfx } from '../services/sfxService';

const DEFAULT_ROOMS = [
  { id: 'p1_1', floor: 1, col: 1, nameAr: 'الصالة', backgroundId: 'bg_cozy_wood', placedItems: [] },
];

const MIN_X = 12;
const MAX_X = 88;

const BED_UI_TEXT = {
  useBed: {
    ar: 'أنام شوية',
    translit: 'Anam shwayya',
    es: 'Usar la cama',
    en: 'Use bed',
  },
  makeBed: {
    ar: 'أروّق السرير',
    translit: "Arawwa' el-sereer",
    es: 'Ordenar la cama',
    en: 'Make the bed',
  },
  alreadyNeat: {
    ar: 'السرير متروق',
    translit: "El-sereer metrawwe'",
    es: 'Ya está tendida',
    en: 'Already made',
  },
  niceRoom: {
    ar: 'كده الأوضة أحلى!',
    translit: 'Keda el-ooda ahla!',
    es: '¡Así el cuarto se ve mejor!',
    en: 'The room looks nicer now!',
  },
};

function speakBedAr(arabicText) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(arabicText);
    utter.lang = 'ar-EG';
    utter.rate = 0.92;
    const voices = window.speechSynthesis.getVoices?.() || [];
    const arVoice =
      voices.find((v) => v.lang?.toLowerCase() === 'ar-eg') ||
      voices.find((v) => v.lang?.toLowerCase().startsWith('ar'));
    if (arVoice) utter.voice = arVoice;
    window.speechSynthesis.speak(utter);
  } catch {
    // ignore speech errors
  }
}

function getRoomBaseWidth(item) {
  if (!item) return 120;
  if (item.roomWidth) return item.roomWidth;
  if (item.category === 'window') return 165;
  if (item.category === 'rug') return 220;
  if (item.category === 'ceilingLamp') return 104;
  if (item.category === 'wallDecor') return 118;
  if (item.id === 'deco_plant' || item.id === 'deco_lamp' || item.id === 'deco_fanous') {
    return 108;
  }
  return 175; // furnitureLeft / furnitureRight
}

export default function HouseScene({
  gameState,
  bedStates = {},
  onSetBedState,
  onBedRestComplete,
  onMakeBedComplete,
  activeRoomAnim,
  roomMood,
  debugOverrides,
  isEditMode = false,
  onCloseEditMode,
  onUpdatePlacedItems,
  onApplyBackground,
  onEquipClothing,
  onPetTap,
  onSelectRoom,
  onRequestBuildRoom,
  onOpenBackgroundShop,
}) {
  const viewportRef = useRef(null);
  const stageRef = useRef(null);

  const rooms = gameState.houseRooms?.length ? gameState.houseRooms : DEFAULT_ROOMS;
  const activeRoomId = gameState.activeRoomId || rooms[0].id;
  const activeRoom = rooms.find((r) => r.id === activeRoomId) || rooms[0];
  const placedItems = activeRoom.placedItems || [];

  const [petX, setPetX] = useState(50);
  const [targetX, setTargetX] = useState(null);
  const [facing, setFacing] = useState('right');
  const [isWalking, setIsWalking] = useState(false);
  const [dustPuffs, setDustPuffs] = useState([]);
  const [cameraX, setCameraX] = useState(0);

  // Estado interactivo de camas (menú, descanso, acomodo y destellos)
  const [activeBedMenuId, setActiveBedMenuId] = useState(null);
  const [sleepingBedId, setSleepingBedId] = useState(null);
  const [fluffingBedId, setFluffingBedId] = useState(null);
  const [sparkleBedId, setSparkleBedId] = useState(null);
  const [isPetJumping, setIsPetJumping] = useState(false);
  const [bedToast, setBedToast] = useState(null);
  const sleepTimerRef = useRef(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    if (isEditMode) {
      setActiveBedMenuId(null);
    }
  }, [isEditMode]);

  useEffect(() => {
    return () => {
      if (sleepTimerRef.current) clearTimeout(sleepTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const wakeUpFromBed = (instId) => {
    if (sleepTimerRef.current) {
      clearTimeout(sleepTimerRef.current);
      sleepTimerRef.current = null;
    }
    setSleepingBedId(null);
    onBedRestComplete?.(instId);
    sfx.correct();
    setIsPetJumping(true);
    setTimeout(() => setIsPetJumping(false), 520);
  };

  const handleUseBed = (inst) => {
    if (sleepingBedId) return;
    sfx.click();
    speakBedAr(BED_UI_TEXT.useBed.ar);
    setActiveBedMenuId(null);
    setTargetX(null);
    setIsWalking(false);
    const bedX = Math.max(MIN_X, Math.min(MAX_X, inst.x));
    setPetX(bedX);
    setSleepingBedId(inst.instanceId);
    onSetBedState?.(inst.instanceId, 'sleeping');
    if (sleepTimerRef.current) clearTimeout(sleepTimerRef.current);
    sleepTimerRef.current = setTimeout(() => {
      wakeUpFromBed(inst.instanceId);
    }, 2500);
  };

  const handleMakeBed = (inst) => {
    const currentState = bedStates[inst.instanceId] || 'neat';
    if (currentState !== 'messy') return;
    sfx.click();
    speakBedAr(BED_UI_TEXT.makeBed.ar);
    setActiveBedMenuId(null);
    setFluffingBedId(inst.instanceId);
    setSparkleBedId(inst.instanceId);

    setTimeout(() => {
      const res = onMakeBedComplete?.(inst.instanceId);
      sfx.correct();
      setBedToast({
        ...BED_UI_TEXT.niceRoom,
        awardedXp: Boolean(res?.awardedXp),
      });
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => setBedToast(null), 2600);
    }, 210);

    setTimeout(() => setFluffingBedId(null), 440);
    setTimeout(() => setSparkleBedId(null), 620);
  };

  // Drag & Drop state (desde baúl o reubicando mueble)
  const [selectedInstanceId, setSelectedInstanceId] = useState(null);
  const [dragGhost, setDragGhost] = useState(null); // { item, clientX, clientY }
  const [draggingPlacedId, setDraggingPlacedId] = useState(null);
  const [isHoveringReturn, setIsHoveringReturn] = useState(false);

  const keysRef = useRef({});
  const petXRef = useRef(petX);
  petXRef.current = petX;

  const validBgId = ROOM_BACKGROUNDS.some((b) => b.id === activeRoom.backgroundId)
    ? activeRoom.backgroundId
    : 'bg_cozy_wood';
  const isBlankRoom = false;
  const bgSrc = `/assets/backgrounds/${validBgId}.png?v=3`;

  const updateCameraForPet = (xPct) => {
    const vp = viewportRef.current;
    const st = stageRef.current;
    if (!vp || !st) return;
    const vpW = vp.clientWidth;
    const stW = st.clientWidth;
    const maxScroll = Math.max(0, stW - vpW);
    const petPx = (xPct / 100) * stW;
    const desired = Math.max(0, Math.min(maxScroll, petPx - vpW / 2));
    setCameraX(desired);
  };

  useEffect(() => {
    updateCameraForPet(petX);
  }, [petX, activeRoomId]);

  useEffect(() => {
    const onResize = () => updateCameraForPet(petXRef.current);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    let rafId;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const keys = keysRef.current;
      let kx = 0;
      if (keys.ArrowLeft || keys.KeyA) kx -= 1;
      if (keys.ArrowRight || keys.KeyD) kx += 1;

      const curX = petXRef.current;

      if (kx !== 0) {
        setTargetX(null);
        const speed = 32;
        const nx = Math.max(MIN_X, Math.min(MAX_X, curX + kx * speed * dt));
        setFacing(kx < 0 ? 'left' : 'right');
        setIsWalking(true);
        setPetX(nx);
      } else if (targetX !== null) {
        const dx = targetX - curX;
        const dist = Math.abs(dx);
        if (dist < 0.8) {
          setPetX(targetX);
          setTargetX(null);
          setIsWalking(false);
        } else {
          const speed = 36;
          const step = Math.min(dist, speed * dt);
          const dir = dx > 0 ? 1 : -1;
          setFacing(dir < 0 ? 'left' : 'right');
          setIsWalking(true);
          setPetX(curX + dir * step);
        }
      } else {
        setIsWalking(false);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [targetX]);

  useEffect(() => {
    if (!isWalking) return undefined;
    const interval = setInterval(() => {
      const id = `${Date.now()}_${Math.random()}`;
      setDustPuffs((prev) => [...prev.slice(-4), { id, x: petXRef.current }]);
      setTimeout(() => {
        setDustPuffs((prev) => prev.filter((p) => p.id !== id));
      }, 450);
    }, 240);
    return () => clearInterval(interval);
  }, [isWalking]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code)) {
        keysRef.current[e.code] = true;
      }
    };
    const onKeyUp = (e) => {
      keysRef.current[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const handleStageClick = (e) => {
    if (activeBedMenuId) {
      setActiveBedMenuId(null);
    }
    if (sleepingBedId) {
      wakeUpFromBed(sleepingBedId);
      return;
    }
    if (isEditMode) {
      setSelectedInstanceId(null);
      return;
    }
    const st = stageRef.current;
    if (!st) return;
    const rect = st.getBoundingClientRect();
    const clickXPct = ((e.clientX - rect.left) / rect.width) * 100;
    const clampedX = Math.max(MIN_X, Math.min(MAX_X, clickXPct));
    setTargetX(clampedX);
  };

  // Global PointerMove / PointerUp para Drag & Drop fluido desde el baúl o sobre muebles
  useEffect(() => {
    if (!dragGhost && !draggingPlacedId) return undefined;

    const onMove = (e) => {
      if (dragGhost) {
        setDragGhost((prev) => (prev ? { ...prev, clientX: e.clientX, clientY: e.clientY } : null));
      }
      if (draggingPlacedId) {
        const drawerEl = document.querySelector('[data-chest-drawer="true"]');
        const drawerRect = drawerEl?.getBoundingClientRect();
        const overDrawer = drawerRect && e.clientY >= drawerRect.top;
        setIsHoveringReturn(Boolean(overDrawer));

        if (!overDrawer && stageRef.current) {
          const rect = stageRef.current.getBoundingClientRect();
          const x = Math.max(4, Math.min(96, ((e.clientX - rect.left) / rect.width) * 100));
          const y = Math.max(8, Math.min(94, ((e.clientY - rect.top) / rect.height) * 100));
          const updated = placedItems.map((p) =>
            p.instanceId === draggingPlacedId ? { ...p, x, y } : p
          );
          onUpdatePlacedItems?.(activeRoom.id, updated);
        }
      }
    };

    const onUp = (e) => {
      if (dragGhost && stageRef.current) {
        const drawerEl = document.querySelector('[data-chest-drawer="true"]');
        const drawerRect = drawerEl?.getBoundingClientRect();
        const droppedInDrawer = drawerRect && e.clientY >= drawerRect.top;
        if (!droppedInDrawer) {
          const rect = stageRef.current.getBoundingClientRect();
          const x = Math.max(4, Math.min(96, ((e.clientX - rect.left) / rect.width) * 100));
          const y = Math.max(8, Math.min(94, ((e.clientY - rect.top) / rect.height) * 100));
          const newInst = {
            instanceId: `inst_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            itemId: dragGhost.item.id,
            x,
            y,
            flipped: false,
            layer: 'back',
          };
          sfx.correct();
          onUpdatePlacedItems?.(activeRoom.id, [...placedItems, newInst]);
          setSelectedInstanceId(newInst.instanceId);
        }
        setDragGhost(null);
      }

      if (draggingPlacedId) {
        if (isHoveringReturn) {
          sfx.click();
          onUpdatePlacedItems?.(
            activeRoom.id,
            placedItems.filter((p) => p.instanceId !== draggingPlacedId)
          );
          setSelectedInstanceId(null);
        }
        setDraggingPlacedId(null);
        setIsHoveringReturn(false);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [dragGhost, draggingPlacedId, isHoveringReturn, placedItems, activeRoom.id, onUpdatePlacedItems]);

  // Flechas laterales inteligentes: solo si existe otro cuarto construido en el mismo piso
  const currentFloor = activeRoom.floor || 1;
  const currentCol = activeRoom.col || 1;
  const leftNeighbor = rooms.find(
    (r) => (r.floor || 1) === currentFloor && (r.col || 1) === currentCol - 1
  );
  const rightNeighbor = rooms.find(
    (r) => (r.floor || 1) === currentFloor && (r.col || 1) === currentCol + 1
  );

  const jumpToRoom = (room, enterFrom) => {
    if (!room) return;
    sfx.click();
    setTargetX(null);
    setIsWalking(false);
    onSelectRoom?.(room.id);
    setPetX(enterFrom === 'left' ? 22 : 78);
    setFacing(enterFrom === 'left' ? 'right' : 'left');
  };

  return (
    <div
      ref={viewportRef}
      className="absolute inset-0 z-0 overflow-hidden select-none bg-[#2B1B12]"
    >
      {/* Contenedor único de escena: 100% alto, proporción 1:1, sin cortes */}
      <div
        ref={stageRef}
        onClick={handleStageClick}
        style={{
          height: '100%',
          aspectRatio: '1 / 1',
          width: 'auto',
          transform: `translateX(-${cameraX}px)`,
          transition: isWalking ? 'transform 0.12s linear' : 'transform 0.35s ease-out',
        }}
        className="room-stage relative cursor-pointer"
      >
        {isBlankRoom ? (
          <div className="w-full h-full flex flex-col">
            <div className="h-[58%] bg-[#FAF7F2] border-b-4 border-[#D6CFC4]" />
            <div className="flex-1 bg-gradient-to-b from-[#EDE9E3] to-[#DDD7CE]" />
          </div>
        ) : (
          <img
            src={bgSrc}
            alt={activeRoom.nameAr}
            onLoad={() => updateCameraForPet(petX)}
            draggable={false}
            style={{
              height: '100%',
              width: '100%',
              imageRendering: 'pixelated',
            }}
            className="block select-none pointer-events-none"
          />
        )}

        {/* Muebles y adornos colocados libremente en el cuarto */}
        {placedItems.map((inst) => {
          const item = SHOP_ITEMS.find((i) => i.id === inst.itemId);
          if (!item) return null;
          const isBed = Boolean(item.messySprite);
          const bedState = isBed ? bedStates[inst.instanceId] || 'neat' : null;
          const isThisBedSleeping = sleepingBedId === inst.instanceId;
          const isThisBedFluffing = fluffingBedId === inst.instanceId;
          const isThisBedSparkling = sparkleBedId === inst.instanceId;
          const isBedMenuOpen = !isEditMode && isBed && activeBedMenuId === inst.instanceId;
          const isSelected = isEditMode && selectedInstanceId === inst.instanceId;
          const zIdx = isSelected
            ? 50
            : isBedMenuOpen
              ? 40
              : isEditMode
                ? 25
                : inst.layer === 'front'
                  ? 22
                  : item.category === 'rug'
                    ? 8
                    : 12;
          const baseW = getRoomBaseWidth(item);
          const itemScale = inst.scale ?? 1;
          const renderSize = Math.round(baseW * itemScale);
          const barBelow = inst.y < 26;
          const bedSpriteSrc =
            isBed && bedState === 'messy' ? item.messySprite : item.image;

          return (
            <div
              key={inst.instanceId}
              onPointerDown={(e) => {
                if (!isEditMode) return;
                e.stopPropagation();
                setSelectedInstanceId(inst.instanceId);
                setDraggingPlacedId(inst.instanceId);
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (!isEditMode) {
                  if (isBed) {
                    if (isThisBedSleeping) {
                      wakeUpFromBed(inst.instanceId);
                      return;
                    }
                    sfx.click();
                    setActiveBedMenuId((prev) =>
                      prev === inst.instanceId ? null : inst.instanceId
                    );
                    return;
                  }
                  setActiveBedMenuId(null);
                  setTargetX(Math.max(MIN_X, Math.min(MAX_X, inst.x)));
                  onPetTap?.();
                } else {
                  setSelectedInstanceId(inst.instanceId);
                }
              }}
              style={{
                left: `${inst.x}%`,
                top: `${inst.y}%`,
                width: `${renderSize}px`,
                height: `${renderSize}px`,
                transform: 'translate(-50%, -50%)',
                zIndex: zIdx,
                pointerEvents: 'auto',
                touchAction: isEditMode ? 'none' : 'auto',
                userSelect: 'none',
              }}
              className={`absolute ${
                isEditMode ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
              } ${isSelected ? 'ring-2 ring-dashed ring-[#ffd04d] rounded-xl bg-[#ffd04d]/10' : ''}`}
            >
              {/* Menú compacto encima de la cama (3 capas sincronizadas + TTS ar-EG) */}
              {isBedMenuOpen && (
                <div
                  dir="rtl"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                  style={{ zIndex: 40 }}
                  className="pointer-events-auto absolute left-1/2 -translate-x-1/2 -top-2 -translate-y-full w-[216px] rounded-2xl bg-[#FFF8EB] border-[2.5px] border-[#8A5A2B] shadow-[0_10px_24px_rgba(45,22,8,0.34)] p-2 flex flex-col gap-1.5"
                >
                  {/* Opción 1: Usar la cama */}
                  {!sleepingBedId && (
                    <div className="flex items-center gap-1.5 rounded-xl bg-gradient-to-b from-[#fff2cc] to-[#ffe19c] border border-[#c88d3a] px-2 py-1.5">
                      <button
                        type="button"
                        onClick={() => handleUseBed(inst)}
                        className="flex-1 text-right leading-tight cursor-pointer"
                      >
                        <div className="font-arabic font-black text-[13px] text-[#3d2314]">
                          🛏️ {BED_UI_TEXT.useBed.ar}
                        </div>
                        <div className="text-[10px] font-bold text-[#7B4B28] italic">
                          {BED_UI_TEXT.useBed.translit}
                        </div>
                        <div className="text-[9px] font-semibold text-[#5e3c23]">
                          {BED_UI_TEXT.useBed.es} · {BED_UI_TEXT.useBed.en}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakBedAr(BED_UI_TEXT.useBed.ar);
                        }}
                        aria-label="Escuchar árabe"
                        className="shrink-0 w-7 h-7 rounded-full bg-[#FFF8EB] border border-[#c88d3a] flex items-center justify-center text-xs hover:scale-105 active:scale-95"
                      >
                        🔊
                      </button>
                    </div>
                  )}

                  {/* Opción 2: Ordenar la cama (habilitada si messy, deshabilitada si neat) */}
                  {(() => {
                    const isMessy = bedState === 'messy';
                    const opt = isMessy ? BED_UI_TEXT.makeBed : BED_UI_TEXT.alreadyNeat;
                    return (
                      <div
                        className={`flex items-center gap-1.5 rounded-xl border px-2 py-1.5 ${
                          isMessy
                            ? 'bg-gradient-to-b from-[#e8f9e5] to-[#ccf0c7] border-[#4d9c48]'
                            : 'bg-[#f4ecdf] border-[#d6c2a8] opacity-75'
                        }`}
                      >
                        <button
                          type="button"
                          disabled={!isMessy}
                          onClick={() => handleMakeBed(inst)}
                          className={`flex-1 text-right leading-tight ${
                            isMessy ? 'cursor-pointer' : 'cursor-not-allowed'
                          }`}
                        >
                          <div className="font-arabic font-black text-[13px] text-[#3d2314]">
                            {isMessy ? '✨' : '✓'} {opt.ar}
                          </div>
                          <div className="text-[10px] font-bold text-[#7B4B28] italic">
                            {opt.translit}
                          </div>
                          <div className="text-[9px] font-semibold text-[#5e3c23]">
                            {opt.es} · {opt.en}
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakBedAr(opt.ar);
                          }}
                          aria-label="Escuchar árabe"
                          className="shrink-0 w-7 h-7 rounded-full bg-[#FFF8EB] border border-[#c49766] flex items-center justify-center text-xs hover:scale-105 active:scale-95"
                        >
                          🔊
                        </button>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* Zzz flotando despacio al dormir */}
              {isThisBedSleeping && (
                <div className="pointer-events-none absolute left-1/2 top-[12%] -translate-x-1/2 z-30 flex items-center gap-1">
                  <span className="anim-zzz-float font-black text-base text-[#fef08a] drop-shadow-[0_2px_2px_rgba(30,20,60,0.85)]">
                    Z
                  </span>
                  <span
                    style={{ animationDelay: '0.55s' }}
                    className="anim-zzz-float font-black text-xl text-[#fde047] drop-shadow-[0_2px_2px_rgba(30,20,60,0.85)]"
                  >
                    z
                  </span>
                  <span
                    style={{ animationDelay: '1.1s' }}
                    className="anim-zzz-float font-black text-sm text-[#fef9c3] drop-shadow-[0_2px_2px_rgba(30,20,60,0.85)]"
                  >
                    z
                  </span>
                </div>
              )}

              {/* Destellos al terminar de ordenar la cama (600ms, pointer-events-none) */}
              {isThisBedSparkling && (
                <div className="pointer-events-none absolute inset-0 z-30">
                  <img
                    src="/assets/ui/fx_sparkles.png"
                    alt=""
                    className="anim-bed-sparkle absolute left-[18%] top-[28%] w-8 h-8 object-contain"
                  />
                  <img
                    src="/assets/ui/fx_star.png"
                    alt=""
                    style={{ animationDelay: '90ms' }}
                    className="anim-bed-sparkle absolute right-[18%] top-[24%] w-7 h-7 object-contain"
                  />
                  <img
                    src="/assets/ui/fx_sparkles.png"
                    alt=""
                    style={{ animationDelay: '160ms' }}
                    className="anim-bed-sparkle absolute left-1/2 -translate-x-1/2 top-[16%] w-9 h-9 object-contain"
                  />
                </div>
              )}

              {isSelected && (
                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                  style={{ zIndex: 60 }}
                  className={`absolute left-1/2 -translate-x-1/2 flex items-center gap-1 bg-[#2B1B12]/95 border-2 border-[#ffd04d] rounded-full px-1.5 py-1 shadow-lg ${
                    barBelow ? '-bottom-11' : '-top-11'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      const nextScale = Math.max(0.7, Number((itemScale - 0.15).toFixed(2)));
                      onUpdatePlacedItems?.(
                        activeRoom.id,
                        placedItems.map((p) =>
                          p.instanceId === inst.instanceId ? { ...p, scale: nextScale } : p
                        )
                      );
                    }}
                    className="w-8 h-8 rounded-full bg-[#FFF8EB] text-[#3d2314] font-black text-sm flex items-center justify-center"
                    title="تصغير"
                  >
                    ➖
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      const nextScale = Math.min(1.6, Number((itemScale + 0.15).toFixed(2)));
                      onUpdatePlacedItems?.(
                        activeRoom.id,
                        placedItems.map((p) =>
                          p.instanceId === inst.instanceId ? { ...p, scale: nextScale } : p
                        )
                      );
                    }}
                    className="w-8 h-8 rounded-full bg-[#FFF8EB] text-[#3d2314] font-black text-sm flex items-center justify-center"
                    title="تكبير"
                  >
                    ➕
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      onUpdatePlacedItems?.(
                        activeRoom.id,
                        placedItems.map((p) =>
                          p.instanceId === inst.instanceId ? { ...p, flipped: !p.flipped } : p
                        )
                      );
                    }}
                    className="w-8 h-8 rounded-full bg-[#FFF8EB] text-[#3d2314] font-black text-sm flex items-center justify-center"
                    title="لف"
                  >
                    🔄
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      onUpdatePlacedItems?.(
                        activeRoom.id,
                        placedItems.filter((p) => p.instanceId !== inst.instanceId)
                      );
                      setSelectedInstanceId(null);
                    }}
                    className="w-8 h-8 rounded-full bg-[#fee2e2] text-[#991b1b] font-black text-sm flex items-center justify-center"
                    title="شيل في الصندوق"
                  >
                    📦
                  </button>
                </div>
              )}

              <div
                className={`relative w-full h-full pointer-events-none flex items-end justify-center ${
                  isThisBedFluffing
                    ? 'anim-bed-fluff'
                    : isThisBedSleeping
                      ? 'anim-bed-breathe'
                      : ''
                }`}
                style={{ transform: inst.flipped ? 'scaleX(-1)' : undefined }}
              >
                {isBed && (
                  <div
                    className="absolute bottom-[4%] left-1/2 -translate-x-1/2 w-[84%] h-[14%] rounded-full bg-[#2B1508]/28 blur-[2px] pointer-events-none"
                  />
                )}
                {isBed ? (
                  <img
                    src={bedSpriteSrc}
                    alt={item.nameAr || ''}
                    draggable={false}
                    className="w-full h-full object-contain object-bottom pixelated select-none"
                  />
                ) : (
                  <ItemPixelIcon itemId={item.id} className="w-full h-full" />
                )}
              </div>
            </div>
          );
        })}

        {/* Indicador de destino */}
        {targetX !== null && (
          <div
            style={{
              left: `${targetX}%`,
              bottom: '16%',
              transform: 'translate(-50%, 50%)',
            }}
            className="absolute z-10 w-6 h-2.5 rounded-full border-2 border-[#ffd04d] bg-[#ffd04d]/35 animate-ping pointer-events-none"
          />
        )}

        {/* Partículas de polvo */}
        {dustPuffs.map((p) => (
          <div
            key={p.id}
            style={{
              left: `${p.x}%`,
              bottom: '16%',
            }}
            className="absolute z-10 w-2.5 h-2.5 rounded-sm bg-[#f5e6cf] border border-[#cfa87b] anim-dust-puff pointer-events-none"
          />
        ))}

        {/* Sombra ovalada (oculta mientras duerme en la cama) */}
        {!sleepingBedId && (
          <div
            style={{
              left: `${petX}%`,
              bottom: '15.5%',
              transform: 'translateX(-50%)',
            }}
            className={`absolute z-10 w-16 h-3.5 rounded-full bg-[#3a1d0d]/30 pointer-events-none ${
              isWalking ? 'anim-shadow-hop' : ''
            }`}
          />
        )}

        {/* Capa 1: Posición horizontal únicamente */}
        {(() => {
          const sleepingBedInst = sleepingBedId
            ? placedItems.find((p) => p.instanceId === sleepingBedId)
            : null;
          const petBottomStyle = sleepingBedInst
            ? { top: `${Math.max(12, sleepingBedInst.y + 2)}%` }
            : { bottom: '16%' };
          return (
            <div
              style={{
                left: `${sleepingBedInst ? sleepingBedInst.x : petX}%`,
                ...petBottomStyle,
                zIndex: sleepingBedInst ? 20 : 15,
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (sleepingBedId) {
                  wakeUpFromBed(sleepingBedId);
                  return;
                }
                onPetTap?.();
              }}
              className="pet-position-layer absolute cursor-pointer"
            >
              {/* Capa 2: Dirección (scaleX) únicamente */}
              <div
                style={{
                  transform: sleepingBedInst
                    ? `translate(-50%, -58%) scale(0.92) scaleX(${facing === 'left' ? -1 : 1})`
                    : `translateX(-50%) scaleX(${facing === 'left' ? -1 : 1})`,
                }}
                className="pet-flip-layer"
              >
                {/* Capa 3: Animación CSS únicamente (sin inline transform) */}
                <div
                  className={`pet-anim-layer ${
                    isPetJumping
                      ? 'character-jump'
                      : sleepingBedInst
                        ? 'anim-bed-breathe'
                        : isWalking
                          ? 'pet-walk'
                          : activeRoomAnim === 'happy'
                            ? 'pet-happy'
                            : 'pet-idle'
                  }`}
                >
                  <PetAvatar
                    petId={gameState.petId}
                    equipped={gameState.equipped}
                    animation={sleepingBedInst ? 'idle' : activeRoomAnim}
                    thoughtIcon={
                      sleepingBedInst
                        ? null
                        : roomMood === 'hungry'
                          ? '🥙'
                          : roomMood === 'sleepy'
                            ? '💤'
                            : null
                    }
                    sizeClass="w-36 h-36 sm:w-44 sm:h-44"
                    debugOverrides={debugOverrides}
                  />
                </div>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Aviso flotante al terminar de ordenar la cama */}
      {bedToast && (
        <div
          dir="rtl"
          className="pointer-events-none absolute top-[18%] left-1/2 -translate-x-1/2 z-40 px-3.5 py-2 rounded-2xl bg-[#FFF8EB]/95 border-2 border-[#4d9c48] shadow-[0_8px_20px_rgba(45,22,8,0.28)] text-center"
        >
          <div className="font-arabic font-black text-sm text-[#2d5a27]">
            ✨ {bedToast.ar}
            {bedToast.awardedXp && (
              <span className="mr-1.5 px-1.5 py-0.5 rounded-full bg-[#ffd04d] text-[#3d2314] text-[10px] font-black">
                +5 XP
              </span>
            )}
          </div>
          <div className="text-[10px] font-bold text-[#7B4B28] italic">
            {bedToast.translit}
          </div>
          <div className="text-[10px] font-semibold text-[#5e3c23]">
            {bedToast.es} · {bedToast.en}
          </div>
        </div>
      )}

      {/* Mini-mapa casita pixel art fijo en esquina superior derecha */}
      <div
        style={{ position: 'absolute', top: '76px', right: '10px', zIndex: 30 }}
        className="pointer-events-auto"
      >
        <HouseMiniMap
          gameState={gameState}
          activeRoomId={activeRoomId}
          onSelectRoom={(id) => onSelectRoom?.(id)}
          onRequestBuildRoom={onRequestBuildRoom}
        />
      </div>

      {/* Botón discreto si la habitación está en blanco */}
      {isBlankRoom && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            sfx.click();
            onOpenBackgroundShop?.();
          }}
          className="absolute top-[74px] left-2.5 z-20 cozy-btn cozy-btn-yellow px-2.5 py-1 rounded-full text-[11px] font-arabic font-black shadow-md"
        >
          🎨 اشتري خلفية للأوضة
        </button>
      )}

      {/* Flechas laterales inteligentes (solo si hay cuarto vecino construido en el mismo piso) */}
      {leftNeighbor && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            jumpToRoom(leftNeighbor, 'right');
          }}
          className="absolute left-2 top-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-0.5 cursor-pointer"
        >
          <span className="w-9 h-9 rounded-full bg-[#FFF8EB]/95 border-2 border-[#5C2E16] text-[#3d2314] font-black text-base flex items-center justify-center shadow-md">
            ⬅️
          </span>
          <span className="px-1.5 py-0.5 rounded-md bg-[#2B1B12]/80 text-[#FFF8EB] font-arabic font-bold text-[9px] whitespace-nowrap">
            {leftNeighbor.nameAr}
          </span>
        </button>
      )}

      {rightNeighbor && !isEditMode && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            jumpToRoom(rightNeighbor, 'left');
          }}
          className="absolute right-2 top-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-0.5 cursor-pointer"
        >
          <span className="w-9 h-9 rounded-full bg-[#FFF8EB]/95 border-2 border-[#5C2E16] text-[#3d2314] font-black text-base flex items-center justify-center shadow-md">
            ➡️
          </span>
          <span className="px-1.5 py-0.5 rounded-md bg-[#2B1B12]/80 text-[#FFF8EB] font-arabic font-bold text-[9px] whitespace-nowrap">
            {rightNeighbor.nameAr}
          </span>
        </button>
      )}

      {/* Bandeja inferior del baúl con Drag & Drop directo */}
      {isEditMode && (
        <BottomChestDrawer
          gameState={gameState}
          activeBackgroundId={activeRoom.backgroundId}
          isHoveringReturn={isHoveringReturn}
          onDropItemInRoom={(item, clientX, clientY) => {
            if (!stageRef.current) return;
            const rect = stageRef.current.getBoundingClientRect();
            const x = Math.max(6, Math.min(94, ((clientX - rect.left) / rect.width) * 100));
            const y = Math.max(10, Math.min(92, ((clientY - rect.top) / rect.height) * 100));
            const newInst = {
              instanceId: `inst_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              itemId: item.id,
              x,
              y,
              flipped: false,
              layer: 'back',
            };
            sfx.correct();
            onUpdatePlacedItems?.(activeRoom.id, [...placedItems, newInst]);
            setSelectedInstanceId(newInst.instanceId);
          }}
          onQuickPlaceItem={(item) => {
            const newInst = {
              instanceId: `inst_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              itemId: item.id,
              x: 50,
              y: item.category === 'rug' ? 78 : item.category === 'wallDecor' || item.category === 'window' ? 35 : 65,
              flipped: false,
              layer: 'back',
            };
            onUpdatePlacedItems?.(activeRoom.id, [...placedItems, newInst]);
            setSelectedInstanceId(newInst.instanceId);
          }}
          onApplyBackground={(bgId) => onApplyBackground?.(activeRoom.id, bgId)}
          onEquipClothing={onEquipClothing}
          onClose={onCloseEditMode}
        />
      )}
    </div>
  );
}
