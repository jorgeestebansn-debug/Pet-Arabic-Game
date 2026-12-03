import React, { useEffect, useRef, useState } from 'react';
import PetAvatar from './PetAvatar';
import HouseMiniMap from './HouseMiniMap';
import { sfx } from '../services/sfxService';

const DEFAULT_ROOMS = [
  { id: 'p1_1', floor: 1, col: 1, nameAr: 'الصالة', backgroundId: 'bg_cozy_wood', placedItems: [] },
];

const MIN_X = 12;
const MAX_X = 88;

export default function HouseScene({
  gameState,
  activeRoomAnim,
  roomMood,
  debugOverrides,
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

  const [petX, setPetX] = useState(50);
  const [targetX, setTargetX] = useState(null);
  const [facing, setFacing] = useState('right');
  const [isWalking, setIsWalking] = useState(false);
  const [dustPuffs, setDustPuffs] = useState([]);
  const [cameraX, setCameraX] = useState(0);

  const keysRef = useRef({});
  const petXRef = useRef(petX);
  petXRef.current = petX;

  const isBlankRoom = activeRoom.backgroundId === 'bg_blank_white';
  const bgSrc = isBlankRoom
    ? null
    : `/assets/backgrounds/${activeRoom.backgroundId || 'bg_cozy_wood'}.png`;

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
    const st = stageRef.current;
    if (!st) return;
    const rect = st.getBoundingClientRect();
    const clickXPct = ((e.clientX - rect.left) / rect.width) * 100;
    const clampedX = Math.max(MIN_X, Math.min(MAX_X, clickXPct));
    setTargetX(clampedX);
  };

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

        {/* Sombra ovalada */}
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

        {/* Mascota + ropa sincronizada */}
        <div
          style={{
            left: `${petX}%`,
            bottom: '16%',
            transform: `translateX(-50%) scaleX(${facing === 'left' ? -1 : 1})`,
            zIndex: 15,
          }}
          onClick={(e) => {
            e.stopPropagation();
            onPetTap?.();
          }}
          className="pet-wrapper absolute cursor-pointer"
        >
          <div className={isWalking ? 'anim-hop-walk' : 'anim-idle-breathe'}>
            <PetAvatar
              petId={gameState.petId}
              equipped={gameState.equipped}
              animation={activeRoomAnim}
              thoughtIcon={
                roomMood === 'hungry' ? '🥙' : roomMood === 'sleepy' ? '💤' : null
              }
              sizeClass="w-36 h-36 sm:w-44 sm:h-44"
              debugOverrides={debugOverrides}
            />
          </div>
        </div>
      </div>

      {/* Mini-mapa casita pixel art fijo en esquina superior derecha */}
      <div
        style={{ position: 'absolute', top: '76px', right: '10px', zIndex: 30 }}
        className="pointer-events-none"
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

      {rightNeighbor && (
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
    </div>
  );
}
