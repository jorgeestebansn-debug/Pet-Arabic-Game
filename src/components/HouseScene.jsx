import React, { useEffect, useRef, useState } from 'react';
import PetAvatar from './PetAvatar';
import RoomBackground from './RoomBackground';
import { sfx } from '../services/sfxService';

const WORLD_WIDTH_PCT = 360; // 3 cuartos x 120% de ancho cada uno
const MIN_Y = 58;
const MAX_Y = 86;

export default function HouseScene({
  gameState,
  activeRoomAnim,
  roomMood,
  debugOverrides,
  onPetTap,
}) {
  const containerRef = useRef(null);
  const [petPos, setPetPos] = useState({ x: 50, y: 74 }); // % del mundo (50% = centro de الصالة)
  const [targetPos, setTargetPos] = useState(null);
  const [facing, setFacing] = useState('right'); // 'left' | 'right'
  const [isWalking, setIsWalking] = useState(false);

  const keysRef = useRef({});
  const posRef = useRef(petPos);
  posRef.current = petPos;

  // Movimiento continuo hacia targetPos (Tap-to-Walk) o por teclado (WASD / Flechas)
  useEffect(() => {
    let rafId;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const keys = keysRef.current;
      let kx = 0;
      let ky = 0;
      if (keys.ArrowLeft || keys.KeyA) kx -= 1;
      if (keys.ArrowRight || keys.KeyD) kx += 1;
      if (keys.ArrowUp || keys.KeyW) ky -= 1;
      if (keys.ArrowDown || keys.KeyS) ky += 1;

      const cur = posRef.current;

      if (kx !== 0 || ky !== 0) {
        setTargetPos(null);
        const speedX = 18; // % del mundo por segundo
        const speedY = 26;
        const nx = Math.max(4, Math.min(96, cur.x + kx * speedX * dt));
        const ny = Math.max(MIN_Y, Math.min(MAX_Y, cur.y + ky * speedY * dt));
        if (kx < 0) setFacing('left');
        if (kx > 0) setFacing('right');
        setIsWalking(true);
        setPetPos({ x: nx, y: ny });
      } else if (targetPos) {
        const dx = targetPos.x - cur.x;
        const dy = targetPos.y - cur.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 0.6) {
          setPetPos({ x: targetPos.x, y: targetPos.y });
          setTargetPos(null);
          setIsWalking(false);
        } else {
          const speed = 22;
          const step = Math.min(dist, speed * dt);
          const nx = cur.x + (dx / dist) * step;
          const ny = cur.y + (dy / dist) * step;
          if (dx < -0.2) setFacing('left');
          if (dx > 0.2) setFacing('right');
          setIsWalking(true);
          setPetPos({ x: nx, y: ny });
        }
      } else {
        setIsWalking(false);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [targetPos]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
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

  const handleFloorClick = (e) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const clickXViewPct = ((e.clientX - rect.left) / rect.width) * 100;
    const clickYPct = ((e.clientY - rect.top) / rect.height) * 100;

    // Convertir X de pantalla a X del mundo
    const camOffset = getCameraOffsetPct();
    const worldXPct = Math.max(4, Math.min(96, (camOffset + clickXViewPct) / (WORLD_WIDTH_PCT / 100)));
    const clampedY = Math.max(MIN_Y, Math.min(MAX_Y, clickYPct));

    setTargetPos({ x: worldXPct, y: clampedY });
  };

  // Cámara suave centrada en petPos.x, sin salirse de los bordes [0, WORLD_WIDTH_PCT - 100]
  const getCameraOffsetPct = () => {
    const petWorldViewUnits = (petPos.x / 100) * WORLD_WIDTH_PCT;
    const desired = petWorldViewUnits - 50;
    return Math.max(0, Math.min(WORLD_WIDTH_PCT - 100, desired));
  };

  const cameraOffsetPct = getCameraOffsetPct();
  const currentRoom =
    petPos.x < 33.3 ? 'custom' : petPos.x < 66.6 ? 'living' : 'kitchen';

  const walkToRoom = (roomCenterX) => {
    sfx.click();
    setTargetPos({ x: roomCenterX, y: 74 });
  };

  return (
    <div
      ref={containerRef}
      onClick={handleFloorClick}
      className="absolute inset-0 z-0 overflow-hidden select-none cursor-pointer"
    >
      {/* Mundo horizontal continuo de 3 cuartos */}
      <div
        style={{
          width: `${WORLD_WIDTH_PCT}%`,
          height: '100%',
          transform: `translateX(-${(cameraOffsetPct / WORLD_WIDTH_PCT) * 100}%)`,
          transition: isWalking ? 'transform 0.12s linear' : 'transform 0.35s ease-out',
        }}
        className="relative flex h-full"
      >
        {/* Cuarto 1 (Izquierda): أوضة الزينة (pared beige limpia + piso madera) */}
        <div className="relative w-1/3 h-full flex flex-col bg-[#4A2613] border-r-4 border-[#3a1d0d]">
          <div className="h-[74px] shrink-0 bg-gradient-to-b from-[#4A2613] to-[#6E3B1E] border-b-4 border-[#3a1d0d]" />
          <div className="flex-1 bg-[#f5e6cf]" />
          <div className="h-[42%] bg-gradient-to-b from-[#c77946] to-[#a95f32] border-t-4 border-[#864b2b]" />
        </div>

        {/* Cuarto 2 (Centro): الصالة (cabaña principal personalizable) */}
        <div className="relative w-1/3 h-full border-r-4 border-[#3a1d0d]">
          <RoomBackground equippedRoom={gameState.equippedRoom} roomType="home" />
        </div>

        {/* Cuarto 3 (Derecha): المطبخ */}
        <div className="relative w-1/3 h-full">
          <RoomBackground equippedRoom={gameState.equippedRoom} roomType="kitchen" />
        </div>

        {/* Indicador pixel art de destino en el piso */}
        {targetPos && (
          <div
            style={{
              left: `${targetPos.x}%`,
              top: `${targetPos.y}%`,
              transform: 'translate(-50%, -50%)',
            }}
            className="absolute z-10 w-6 h-3 rounded-full border-2 border-[#ffd04d] bg-[#ffd04d]/30 animate-ping pointer-events-none"
          />
        )}

        {/* Contenedor único de mascota + ropa (volteo sincronizado) */}
        <div
          style={{
            left: `${petPos.x}%`,
            top: `${petPos.y}%`,
            transform: `translate(-50%, -82%) scaleX(${facing === 'left' ? -1 : 1})`,
            zIndex: 10 + Math.round(petPos.y),
          }}
          onClick={(e) => {
            e.stopPropagation();
            onPetTap?.();
          }}
          className={`pet-wrapper absolute cursor-pointer transition-transform duration-150 ${
            isWalking ? 'animate-bounce' : ''
          }`}
        >
          <PetAvatar
            petId={gameState.petId}
            equipped={gameState.equipped}
            animation={isWalking ? 'happy' : activeRoomAnim}
            thoughtIcon={
              roomMood === 'hungry' ? '🥙' : roomMood === 'sleepy' ? '💤' : null
            }
            sizeClass="w-36 h-36 sm:w-44 sm:h-44"
            debugOverrides={debugOverrides}
          />
        </div>
      </div>

      {/* Flechas discretas para cambiar rápido de cuarto */}
      <div
        className="absolute bottom-[94px] inset-x-3 z-20 flex items-center justify-between pointer-events-none"
        dir="rtl"
      >
        {currentRoom !== 'kitchen' ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              walkToRoom(currentRoom === 'custom' ? 50 : 83);
            }}
            className="pointer-events-auto px-2.5 py-1 rounded-full bg-[#FFF8EB]/90 border border-[#5C2E16] text-[11px] font-arabic font-black text-[#3d2314] shadow"
          >
            {currentRoom === 'custom' ? '◀ الصالة' : '◀ المطبخ'}
          </button>
        ) : (
          <span />
        )}

        {currentRoom !== 'custom' ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              walkToRoom(currentRoom === 'kitchen' ? 50 : 17);
            }}
            className="pointer-events-auto px-2.5 py-1 rounded-full bg-[#FFF8EB]/90 border border-[#5C2E16] text-[11px] font-arabic font-black text-[#3d2314] shadow"
          >
            {currentRoom === 'kitchen' ? 'الصالة ▶' : 'أوضة الزينة ▶'}
          </button>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
}
