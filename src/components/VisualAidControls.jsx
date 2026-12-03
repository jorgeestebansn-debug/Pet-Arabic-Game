import React from 'react';
import { sfx } from '../services/sfxService';

export default function VisualAidControls({
  visualAids,
  onChange,
  showFineEarToggle = true,
  compact = false,
}) {
  const toggle = (key) => {
    sfx.click();
    const next = { ...visualAids, [key]: !visualAids[key] };
    if (!next.fineEarMode && !next.showArabic && !next.showTranslit) {
      next.showArabic = true;
    }
    onChange(next);
  };

  return (
    <div
      className={`flex flex-wrap items-center gap-1.5 ${
        compact ? '' : 'cozy-card-soft px-2.5 py-1.5'
      }`}
    >
      <button
        type="button"
        onClick={() => toggle('showArabic')}
        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition cursor-pointer ${
          visualAids.showArabic
            ? 'bg-[#65c454] text-[#173b10] border-[#3d8c2f]'
            : 'bg-[#efe0c9] text-[#7c5838] border-[#cfb08a]'
        }`}
      >
        عربي
      </button>

      <button
        type="button"
        onClick={() => toggle('showTranslit')}
        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition cursor-pointer ${
          visualAids.showTranslit
            ? 'bg-[#63c3f5] text-[#10354a] border-[#2c89ba]'
            : 'bg-[#efe0c9] text-[#7c5838] border-[#cfb08a]'
        }`}
      >
        Translit.
      </button>

      <button
        type="button"
        onClick={() => toggle('showSpanishDefault')}
        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition cursor-pointer ${
          visualAids.showSpanishDefault
            ? 'bg-[#ffd04d] text-[#4a2810] border-[#c98317]'
            : 'bg-[#efe0c9] text-[#7c5838] border-[#cfb08a]'
        }`}
      >
        👁️ ES {visualAids.showSpanishDefault ? 'ON' : ''}
      </button>

      {showFineEarToggle && (
        <button
          type="button"
          onClick={() => toggle('fineEarMode')}
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition cursor-pointer ml-auto ${
            visualAids.fineEarMode
              ? 'bg-[#c084fc] text-[#2e104b] border-[#7e22ce]'
              : 'bg-[#efe0c9] text-[#6b427a] border-[#c4a2cf]'
          }`}
          title="Oculta el texto de la mascota y gana +50% monedas"
        >
          🎧 +50%🪙
        </button>
      )}
    </div>
  );
}
