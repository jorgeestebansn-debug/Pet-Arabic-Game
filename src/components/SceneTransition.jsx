import React, { useEffect } from 'react';
import { getPetById } from '../data/pets';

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

  const isFoxNeighborhood =
    petId === 'fox' && targetScene === 'neighborhood' && !customText;

  if (isFoxNeighborhood) {
    return (
      <div
        className="absolute inset-0 z-[100] bg-[#f7ebd2] overflow-hidden select-none animate-fade-in-bounce"
        dir="rtl"
      >
        <div className="relative w-full h-full">
          <img
            src="/assets/ui/loading_neighborhood_fox.jpg"
            alt={text}
            draggable={false}
            className="w-full h-full object-cover object-center select-none pointer-events-none"
          />
          {/* Puntos dorados animados exactamente sobre los 3 círculos del cartel */}
          {[
            { left: '45.31%', top: '75.24%', delay: '0ms' },
            { left: '49.89%', top: '75.23%', delay: '220ms' },
            { left: '54.63%', top: '75.17%', delay: '440ms' },
          ].map((dot, idx) => (
            <span
              key={idx}
              style={{
                left: dot.left,
                top: dot.top,
                animationDelay: dot.delay,
              }}
              className="loading-dot-glow absolute w-3 h-3 rounded-full bg-gradient-to-b from-[#fff7b8] via-[#ffd85c] to-[#f4a62a] border border-[#a96b1f]/80 pointer-events-none"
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
