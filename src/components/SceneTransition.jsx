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

  return (
    <div
      className="absolute inset-0 z-[100] bg-[#2B1B12] flex flex-col items-center justify-center gap-4 animate-fade-in-bounce"
      dir="rtl"
    >
      <img
        src={pet.sprite}
        alt=""
        className="w-24 h-24 object-contain pixelated animate-bounce"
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
