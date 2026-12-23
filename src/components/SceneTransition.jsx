import React, { useEffect } from 'react';
import { getPetById } from '../data/pets';

const NEIGHBORHOOD_LOADING_DOTS = {
  cat: [
    { left: '45.33%', top: '75.30%' },
    { left: '49.84%', top: '75.24%' },
    { left: '54.53%', top: '75.25%' },
  ],
  rabbit: [
    { left: '45.25%', top: '75.22%' },
    { left: '49.78%', top: '75.25%' },
    { left: '54.32%', top: '75.19%' },
  ],
  bluebird: [
    { left: '45.45%', top: '75.21%' },
    { left: '49.91%', top: '75.22%' },
    { left: '54.52%', top: '75.20%' },
  ],
  deer: [
    { left: '45.45%', top: '75.24%' },
    { left: '49.86%', top: '75.24%' },
    { left: '54.39%', top: '75.25%' },
  ],
  raccoon: [
    { left: '45.24%', top: '75.48%' },
    { left: '49.79%', top: '75.24%' },
    { left: '54.41%', top: '75.17%' },
  ],
  panda: [
    { left: '45.29%', top: '75.24%' },
    { left: '49.79%', top: '75.27%' },
    { left: '54.20%', top: '75.23%' },
  ],
  penguin: [
    { left: '45.25%', top: '75.26%' },
    { left: '49.89%', top: '75.22%' },
    { left: '54.42%', top: '75.26%' },
  ],
  squirrel: [
    { left: '45.28%', top: '75.21%' },
    { left: '49.87%', top: '75.22%' },
    { left: '54.51%', top: '75.15%' },
  ],
  fox: [
    { left: '43.47%', top: '82.42%' },
    { left: '49.94%', top: '82.42%' },
    { left: '56.48%', top: '82.43%' },
  ],
};

export default function SceneTransition({ targetScene, petId = 'fox', customText = '' }) {
  const pet = getPetById(petId);

  useEffect(() => {
    if (targetScene === 'neighborhood') {
      const img = new Image();
      img.src = '/assets/map/neighborhood.jpg';
    }
  }, [targetScene]);

  if (!targetScene) return null;

  const text =
    customText ||
    (targetScene === 'neighborhood'
      ? 'طالعين نتمشى في الحي...'
      : 'راجعين البيت...');

  const isNeighborhoodLoading =
    targetScene === 'neighborhood' && !customText && Boolean(NEIGHBORHOOD_LOADING_DOTS[pet.id]);

  if (isNeighborhoodLoading) {
    const dots = NEIGHBORHOOD_LOADING_DOTS[pet.id];
    const dotSizeClass = pet.id === 'fox' ? 'w-3.5 h-3.5' : 'w-3 h-3';
    return (
      <div
        className="absolute inset-0 z-[100] bg-[#f7ebd2] overflow-hidden select-none animate-fade-in-bounce"
        dir="rtl"
      >
        <div className="relative w-full h-full">
          <img
            src={`/assets/ui/loading_neighborhood_${pet.id}.jpg?v=2`}
            alt={text}
            draggable={false}
            className="w-full h-full object-cover object-center select-none pointer-events-none"
          />
          {/* Puntos dorados animados exactamente sobre los 3 círculos del cartel */}
          {dots.map((dot, idx) => (
            <span
              key={idx}
              style={{
                left: dot.left,
                top: dot.top,
                animationDelay: `${idx * 220}ms`,
              }}
              className={`loading-dot-glow absolute ${dotSizeClass} rounded-full bg-gradient-to-b from-[#fff7b8] via-[#ffd85c] to-[#f4a62a] border border-[#a96b1f]/80 pointer-events-none`}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className="absolute inset-0 z-[100] bg-[#2B1B12] flex flex-col items-center justify-center gap-4 animate-fade-in-bounce"
      dir="rtl"
    >
      <img
        src={pet.sprite}
        alt=""
        className="w-24 h-24 object-contain animate-bounce"
      />
      <p className="font-arabic font-black text-base text-[#FFF8EB] tracking-wide">
        {text}
      </p>
      <div className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-[#ffd04d] animate-pulse" />
        <span className="w-2 h-2 rounded-full bg-[#ffd04d] animate-pulse [animation-delay:150ms]" />
        <span className="w-2 h-2 rounded-full bg-[#ffd04d] animate-pulse [animation-delay:300ms]" />
      </div>
    </div>
  );
}
