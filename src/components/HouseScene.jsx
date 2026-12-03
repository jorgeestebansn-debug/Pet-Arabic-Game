import React, { useEffect, useRef, useState } from 'react';
import PetAvatar from './PetAvatar';
import RoomBackground from './RoomBackground';
import { sfx } from '../services/sfxService';

const ROOMS = [
  { id: 'custom', labelAr: 'أوضة الزينة' },
  { id: 'living', labelAr: 'الصالة' },
  { id: 'kitchen', labelAr: 'المطبخ' },
];

const MIN_X = 14;
const MAX_X = 86;

export default function HouseScene({
  gameState,
  activeRoomAnim,
  roomMood,
  debugOverrides,
  onPetTap,
}) {
  const containerRef = useRef(null);
  const [roomIndex, setRoomIndex] = useState(1); // 0: custom, 1: living, 2: kitchen
  const [petX, setPetX] = useState(50); // % dentro del cuarto actual [14..86]
  const [targetX, setTargetX] = useState(null);
  const [facing, setFacing] = useState('right'); // 'left' | 'right'
  const [isWalking, setIsWalking] = useState(false);
  const [dustPuffs, setDustPuffs] = useState([]);

  const keysRef = useRef({});
  const petXRef = useRef(petX);
  petXRef.current = petX;

  // Movimiento horizontal continuo (Tap-to-Walk + Teclado A/D o Flechas)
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
        const speed = 38; // % del cuarto por segundo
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
          const speed = 42;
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

  // Partículas de polvo pixel art mientras camina
  useEffect(() => {
    if (!isWalking) return undefined;
    const interval = setInterval(() => {
      const id = `${Date.now()}_${Math.random()}`;
      setDustPuffs((prev) => [
        ...prev.slice(-4),
        { id, x: petXRef.current, dir: facing },
      ]);
      setTimeout(() => {
        setDustPuffs((prev) => prev.filter((p) => p.id !== id));
      }, 450);
    }, 240);
    return () => clearInterval(interval);
  }, [isWalking, facing]);

  // Teclado horizontal únicamente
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

  const handleRoomClick = (e) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const clickXPct = ((e.clientX - rect.left) / rect.width) * 100;
    const clampedX = Math.max(MIN_X, Math.min(MAX_X, clickXPct));
    setTargetX(clampedX);
  };

  const switchRoom = (nextIdx, enterFrom) => {
    if (nextIdx < 0 || nextIdx >= ROOMS.length) return;
    sfx.click();
    setTargetX(null);
    setIsWalking(false);
    setRoomIndex(nextIdx);
    setPetX(enterFrom === 'left' ? 20 : 80);
    setFacing(enterFrom === 'left' ? 'right' : 'left');
  };

  const prevRoom = roomIndex > 0 ? ROOMS[roomIndex - 1] : null;
  const nextRoom = roomIndex < ROOMS.length - 1 ? ROOMS[roomIndex + 1] : null;

  return (
    <div
      ref={containerRef}
      onClick={handleRoomClick}
      className="absolute inset-0 z-0 overflow-hidden select-none cursor-pointer"
    >
      {/* 3 cuartos con transición deslizante estilo Pet Society */}
      <div
        style={{
          width: '300%',
          height: '100%',
          transform: `translateX(-${(roomIndex * 100) / 3}%)`,
          transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="flex h-full"
      >
        {/* Cuarto 0: أوضة الزينة */}
        <div className="relative w-1/3 h-full flex flex-col bg-[#4A2613] border-r-4 border-[#3a1d0d]">
          <div className="h-[74px] shrink-0 bg-gradient-to-b from-[#4A2613] to-[#6E3B1E] border-b-4 border-[#3a1d0d]" />
          <div className="flex-1 bg-[#f5e6cf]" />
          <div className="h-[42%] bg-gradient-to-b from-[#c77946] to-[#a95f32] border-t-4 border-[#864b2b]" />
        </div>

        {/* Cuarto 1: الصالة */}
        <div className="relative w-1/3 h-full border-r-4 border-[#3a1d0d]">
          <RoomBackground equippedRoom={gameState.equippedRoom} roomType="home" />
        </div>

        {/* Cuarto 2: المطبخ */}
        <div className="relative w-1/3 h-full">
          <RoomBackground equippedRoom={gameState.equippedRoom} roomType="kitchen" />
        </div>
      </div>

      {/* Indicador de destino en la línea fija del suelo */}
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

      {/* Partículas pixel art de polvo detrás de los pies */}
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

      {/* Sombra ovalada separada en el piso */}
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

      {/* Contenedor único de mascota + ropa en línea horizontal fija */}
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

      {/* Flechas circulares flotantes medio-izquierda y medio-derecha (Estilo Pet Society) */}
      {prevRoom && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            switchRoom(roomIndex - 1, 'right');
          }}
          className="absolute left-2 top-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-0.5 cursor-pointer"
        >
          <span className="w-9 h-9 rounded-full bg-[#FFF8EB]/95 border-2 border-[#5C2E16] text-[#3d2314] font-black text-base flex items-center justify-center shadow-md">
            ⬅️
          </span>
          <span className="px-1.5 py-0.5 rounded-md bg-[#2B1B12]/80 text-[#FFF8EB] font-arabic font-bold text-[9px] whitespace-nowrap">
            {prevRoom.labelAr}
          </span>
        </button>
      )}

      {nextRoom && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            switchRoom(roomIndex + 1, 'left');
          }}
          className="absolute right-2 top-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-0.5 cursor-pointer"
        >
          <span className="w-9 h-9 rounded-full bg-[#FFF8EB]/95 border-2 border-[#5C2E16] text-[#3d2314] font-black text-base flex items-center justify-center shadow-md">
            ➡️
          </span>
          <span className="px-1.5 py-0.5 rounded-md bg-[#2B1B12]/80 text-[#FFF8EB] font-arabic font-bold text-[9px] whitespace-nowrap">
            {nextRoom.labelAr}
          </span>
        </button>
      )}
    </div>
  );
}
