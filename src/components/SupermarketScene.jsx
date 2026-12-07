import React, { useEffect, useRef, useState } from 'react';
import { MARKET_FLOORS } from '../data/marketFloors';
import PetAvatar from './PetAvatar';
import MarketFloorSelector from './MarketFloorSelector';
import FurnitureStoreScene from './FurnitureStoreScene';
import FruitStoreScene from './FruitStoreScene';
import EgyptianMarketScene from './EgyptianMarketScene';
import { sfx } from '../services/sfxService';

const MIN_X = 14;
const MAX_X = 86;

export default function SupermarketScene({
  gameState,
  initialFloorId = 'fruits',
  onBuyFurniture,
  onBuyBackground,
  onApplyBackground,
  onGoNeighborhood,
  onGoHome,
}) {
  const stageRef = useRef(null);
  const [activeFloorId, setActiveFloorId] = useState(initialFloorId || 'fruits');

  useEffect(() => {
    if (initialFloorId) {
      setActiveFloorId(initialFloorId);
    }
  }, [initialFloorId]);
  const [petX, setPetX] = useState(38);
  const [targetX, setTargetX] = useState(null);
  const [facing, setFacing] = useState('right');
  const [isWalking, setIsWalking] = useState(false);

  const petXRef = useRef(petX);
  petXRef.current = petX;

  const activeFloor =
    MARKET_FLOORS.find((f) => f.id === activeFloorId) || MARKET_FLOORS[0];

  useEffect(() => {
    let rafId;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const curX = petXRef.current;

      if (targetX !== null) {
        const dx = targetX - curX;
        const dist = Math.abs(dx);
        if (dist < 0.8) {
          setPetX(targetX);
          setTargetX(null);
          setIsWalking(false);
        } else {
          const speed = 38;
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

  const handleFloorClick = (e) => {
    const st = stageRef.current;
    if (!st) return;
    const rect = st.getBoundingClientRect();
    const clickXPct = ((e.clientX - rect.left) / rect.width) * 100;
    setTargetX(Math.max(MIN_X, Math.min(MAX_X, clickXPct)));
  };

  if (activeFloorId === 'fruits') {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <FruitStoreScene
          gameState={gameState}
          onBuyFruit={onBuyFurniture}
          onGoHome={onGoHome}
        />
        <div
          style={{ position: 'absolute', top: '76px', right: '10px', zIndex: 30 }}
          className="pointer-events-none"
        >
          <MarketFloorSelector
            activeFloorId={activeFloorId}
            onSelectFloor={(id) => setActiveFloorId(id)}
          />
        </div>
      </div>
    );
  }

  if (activeFloorId === 'egyptian_market') {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <EgyptianMarketScene
          gameState={gameState}
          onBuyFood={onBuyFurniture}
          onGoHome={onGoHome}
        />
        <div
          style={{ position: 'absolute', top: '76px', right: '10px', zIndex: 30 }}
          className="pointer-events-none"
        >
          <MarketFloorSelector
            activeFloorId={activeFloorId}
            onSelectFloor={(id) => setActiveFloorId(id)}
          />
        </div>
      </div>
    );
  }

  if (activeFloorId === 'furniture') {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <FurnitureStoreScene
          gameState={gameState}
          onBuyFurniture={onBuyFurniture}
          onBuyBackground={onBuyBackground}
          onApplyBackground={onApplyBackground}
          onGoHome={onGoHome}
        />
        <div
          style={{ position: 'absolute', top: '76px', right: '10px', zIndex: 30 }}
          className="pointer-events-none"
        >
          <MarketFloorSelector
            activeFloorId={activeFloorId}
            onSelectFloor={(id) => setActiveFloorId(id)}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      onClick={handleFloorClick}
      className="relative h-full w-full overflow-hidden select-none cursor-pointer flex flex-col"
    >
      {/* Pared comercial del piso */}
      <div className={`relative h-[62%] w-full ${activeFloor.wallBg} transition-colors duration-300`}>
        {/* Franja superior tipo toldo/cenefa de tienda */}
        {activeFloor.awning ? (
          <div className="pt-[70px] w-full flex h-[92px] border-b-4 border-[#8B3A2B]">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className={`flex-1 h-full ${i % 2 === 0 ? 'bg-[#D94E41]' : 'bg-[#FFFDF9]'}`}
              />
            ))}
          </div>
        ) : (
          <div className="pt-[70px] h-[88px] w-full bg-[#5C2E16]/15 border-b-4 border-[#8B5A2B]/40" />
        )}

        {/* Lámparas colgantes cálidas */}
        <div className="absolute top-[86px] inset-x-10 flex justify-between pointer-events-none">
          {[0, 1].map((i) => (
            <div key={i} className="flex flex-col items-center">
              <div className="w-0.5 h-4 bg-[#3d2314]" />
              <div className="w-8 h-4 rounded-t-full bg-[#4A3222] border-2 border-[#2B1B12]" />
              <div className="w-4 h-1.5 rounded-b-full bg-[#FDE68A]" />
            </div>
          ))}
        </div>

        {/* Ventanal comercial amplio mirando hacia الحي */}
        <div className="absolute left-4 top-[132px] w-28 h-24 rounded-xl border-4 border-[#7B4B28] bg-gradient-to-b from-[#7dd3fc] to-[#bae6fd] overflow-hidden shadow-inner pointer-events-none">
          <div className="absolute bottom-0 inset-x-0 h-6 bg-[#86efac] border-t-2 border-[#4ade80]" />
          <div className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 bg-[#7B4B28]" />
          <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-[#7B4B28]" />
        </div>

        {/* Letrero decorativo central del departamento */}
        <div
          key={activeFloor.id}
          className="absolute left-1/2 -translate-x-1/2 top-[118px] cozy-card px-4 py-1.5 text-center animate-fade-in-bounce pointer-events-none"
          dir="rtl"
        >
          <div className="font-arabic font-black text-sm text-[#3d2314]">
            {activeFloor.icon} {activeFloor.ar}
          </div>
          <div className="text-[10px] font-mono font-bold text-[#9C5C1E]" dir="ltr">
            {activeFloor.translit}
          </div>
        </div>

        {/* Siluetas/estanterías decorativas suaves pegadas a la pared trasera */}
        <div className="absolute right-4 bottom-3 w-28 h-20 rounded-t-xl bg-[#8B5A2B]/15 border-2 border-[#8B5A2B]/25 flex items-end justify-around p-1.5 pointer-events-none">
          {activeFloor.decorType === 'crates' && (
            <>
              <span className="text-lg">🍎</span>
              <span className="text-lg">🍊</span>
              <span className="text-lg">🍌</span>
            </>
          )}
          {activeFloor.decorType === 'showroom' && (
            <>
              <span className="text-lg">🖼️</span>
              <span className="text-lg">🛋️</span>
            </>
          )}
          {activeFloor.decorType === 'decor' && (
            <>
              <span className="text-lg">🪴</span>
              <span className="text-lg">🕯️</span>
              <span className="text-lg">🏺</span>
            </>
          )}
        </div>

        {/* Plantitas en maceta en las esquinas */}
        <div className="absolute left-2 bottom-1 text-2xl pointer-events-none">🪴</div>

        {/* Zócalo inferior limpio */}
        <div className={`absolute bottom-0 inset-x-0 h-3 ${activeFloor.baseboardColor} border-t-2 border-[#3d2314]/30`} />
      </div>

      {/* Piso comercial */}
      <div className={`relative flex-1 w-full ${activeFloor.floorBg} transition-colors duration-300`}>
        {/* Mostrador base vacío reservado a un costado */}
        <div
          className="absolute right-4 top-5 w-24 h-12 rounded-xl bg-[#A06B3B] border-2 border-[#5C2E16] shadow-md flex items-center justify-center pointer-events-none"
          dir="rtl"
        >
          <span className="text-[10px] font-arabic font-bold text-[#FFF8EB]/85">
            قريباً...
          </span>
        </div>
      </div>

      {/* Sombra ovalada del personaje */}
      <div
        style={{
          left: `${petX}%`,
          bottom: '16%',
          transform: 'translateX(-50%)',
        }}
        className="absolute z-10 w-16 h-3.5 rounded-full bg-[#3a1d0d]/25 pointer-events-none"
      />

      {/* Personaje en 3 capas */}
      <div
        style={{
          left: `${petX}%`,
          bottom: '16%',
          zIndex: 15,
        }}
        className="pet-position-layer absolute pointer-events-none"
      >
        <div
          style={{
            transform: `translateX(-50%) scaleX(${facing === 'left' ? -1 : 1})`,
          }}
          className="pet-flip-layer"
        >
          <div className={`pet-anim-layer ${isWalking ? 'pet-walk' : 'pet-idle'}`}>
            <PetAvatar
              petId={gameState.petId}
              equipped={gameState.equipped}
              animation="idle"
              sizeClass="w-36 h-36 sm:w-44 sm:h-44"
            />
          </div>
        </div>
      </div>

      {/* Selector de pisos en esquina superior derecha */}
      <div
        style={{ position: 'absolute', top: '76px', right: '10px', zIndex: 30 }}
        className="pointer-events-none"
      >
        <MarketFloorSelector
          activeFloorId={activeFloorId}
          onSelectFloor={(id) => setActiveFloorId(id)}
        />
      </div>

      {/* Botones limpios de salida: الحي y البيت */}
      <div
        className="absolute bottom-4 inset-x-4 z-30 flex items-center justify-between gap-2 pointer-events-none"
        dir="rtl"
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            sfx.click();
            onGoNeighborhood?.();
          }}
          className="pointer-events-auto cozy-btn cozy-btn-yellow px-4 py-2 rounded-full text-xs font-black font-arabic shadow-md"
        >
          🗺️ الحي
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            sfx.click();
            onGoHome?.();
          }}
          className="pointer-events-auto cozy-btn px-4 py-2 rounded-full text-xs font-black font-arabic shadow-md"
        >
          🏠 البيت
        </button>
      </div>
    </div>
  );
}
