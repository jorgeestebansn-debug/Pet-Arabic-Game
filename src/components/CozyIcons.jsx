import React from 'react';

/**
 * Conjunto de iconos ilustrados estilo Cozy Kawaii (contorno marrón cálido #462516,
 * rellenos vibrantes y brillos suaves), diseñados a juego con la referencia visual.
 */

export function HouseIcon({ className = 'w-9 h-9' }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none">
      {/* Arbustos base */}
      <ellipse cx="24" cy="41" rx="18" ry="4" fill="#65a30d" stroke="#462516" strokeWidth="2.5" />
      {/* Paredes crema */}
      <path
        d="M11 23V39C11 40.1 11.9 41 13 41H35C36.1 41 37 40.1 37 39V23L24 12L11 23Z"
        fill="#fff7e6"
        stroke="#462516"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Chimenea */}
      <rect x="30" y="10" width="6" height="10" rx="1.5" fill="#e15349" stroke="#462516" strokeWidth="2.5" />
      {/* Techo rojo */}
      <path
        d="M6 24.5L24 9.5L42 24.5L38.5 28L24 16L9.5 28L6 24.5Z"
        fill="#ef4444"
        stroke="#462516"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Puerta madera y ventanita celeste */}
      <rect x="16" y="29" width="7" height="12" rx="2" fill="#b45309" stroke="#462516" strokeWidth="2.4" />
      <rect x="27" y="26" width="6" height="6" rx="1.2" fill="#60a5fa" stroke="#462516" strokeWidth="2.2" />
    </svg>
  );
}

export function SproutIcon({ className = 'w-9 h-9' }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none">
      {/* Montículo de tierra */}
      <ellipse cx="24" cy="39" rx="11" ry="4" fill="#92400e" stroke="#462516" strokeWidth="2.6" />
      {/* Tallo */}
      <path d="M24 38V21" stroke="#462516" strokeWidth="3.2" strokeLinecap="round" />
      {/* Hoja izquierda */}
      <path
        d="M24 26C14 26 9 19 10 13C17 12 24 17 24 26Z"
        fill="#4ade80"
        stroke="#462516"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Hoja derecha */}
      <path
        d="M24 24C34 24 39 17 38 11C31 10 24 15 24 24Z"
        fill="#22c55e"
        stroke="#462516"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PawIcon({ className = 'w-9 h-9' }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none">
      <ellipse cx="13" cy="20" rx="4.2" ry="5.5" transform="rotate(-18 13 20)" fill="#a855f7" stroke="#462516" strokeWidth="2.6" />
      <ellipse cx="20.5" cy="14" rx="4.2" ry="5.8" transform="rotate(-6 20.5 14)" fill="#a855f7" stroke="#462516" strokeWidth="2.6" />
      <ellipse cx="29" cy="14.5" rx="4.2" ry="5.8" transform="rotate(8 29 14.5)" fill="#9333ea" stroke="#462516" strokeWidth="2.6" />
      <ellipse cx="36" cy="21" rx="4.2" ry="5.5" transform="rotate(20 36 21)" fill="#9333ea" stroke="#462516" strokeWidth="2.6" />
      <path
        d="M15 33C15 27.5 19.5 24 24.5 24C29.5 24 34 27.5 34 33C34 37.5 30.5 39.5 27 38.5C25.3 38 23.7 38 22 38.5C18.5 39.5 15 37.5 15 33Z"
        fill="#9333ea"
        stroke="#462516"
        strokeWidth="2.8"
      />
      <circle cx="21.5" cy="29" r="2" fill="#e9d5ff" />
    </svg>
  );
}

export function ChestIcon({ className = 'w-9 h-9' }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none">
      {/* Base del cofre */}
      <rect x="8" y="21" width="32" height="19" rx="4" fill="#b45309" stroke="#462516" strokeWidth="2.8" />
      {/* Tapa curva */}
      <path
        d="M8 22C8 14.5 13 11 24 11C35 11 40 14.5 40 22H8Z"
        fill="#d97706"
        stroke="#462516"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Franjas doradas y cerradura */}
      <rect x="14" y="11.5" width="4" height="28" fill="#fbbf24" stroke="#462516" strokeWidth="2" />
      <rect x="30" y="11.5" width="4" height="28" fill="#fbbf24" stroke="#462516" strokeWidth="2" />
      <line x1="8" y1="23" x2="40" y2="23" stroke="#462516" strokeWidth="2.8" />
      <rect x="20.5" y="19.5" width="7" height="8" rx="2" fill="#fde047" stroke="#462516" strokeWidth="2.4" />
    </svg>
  );
}

export function MissionsBoardIcon({ className = 'w-9 h-9' }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none">
      <rect x="10" y="10" width="28" height="32" rx="4.5" fill="#b45309" stroke="#462516" strokeWidth="2.8" />
      <rect x="14" y="14" width="20" height="24" rx="2" fill="#fffbeb" stroke="#462516" strokeWidth="2.2" />
      <rect x="18" y="6" width="12" height="7" rx="2.5" fill="#94a3b8" stroke="#462516" strokeWidth="2.4" />
      <path
        d="M18.5 26.5L22.5 30.5L30 21.5"
        stroke="#22c55e"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ShopAwningIcon({ className = 'w-9 h-9' }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none">
      <rect x="11" y="21" width="26" height="19" rx="3" fill="#fde68a" stroke="#462516" strokeWidth="2.8" />
      <rect x="19" y="28" width="10" height="12" rx="1.5" fill="#60a5fa" stroke="#462516" strokeWidth="2.4" />
      {/* Toldo a rayas rojas y blancas */}
      <path
        d="M8 22L12 11H36L40 22C40 24.5 37.5 26 35 26C32.5 26 31 24.5 31 22C31 24.5 29 26 26.5 26C24 26 22.5 24.5 22.5 22C22.5 24.5 20.5 26 18 26C15.5 26 14 24.5 14 22C14 24.5 12 26 10 26C8.5 26 8 24.5 8 22Z"
        fill="#ef4444"
        stroke="#462516"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path d="M18 11L16 23H22.5L23.5 11H18Z" fill="#ffffff" />
      <path d="M29 11L30 23H35.5L33.5 11H29Z" fill="#ffffff" />
    </svg>
  );
}

export function CoinIcon({ className = 'w-7 h-7' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none">
      <circle cx="18" cy="18" r="15" fill="#f59e0b" stroke="#5c3012" strokeWidth="2.6" />
      <circle cx="18" cy="18" r="11" fill="#fde047" stroke="#b45309" strokeWidth="1.8" />
      <circle cx="18" cy="18" r="4.5" fill="#d97706" />
    </svg>
  );
}

export function HeartIcon({ className = 'w-7 h-7' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none">
      <path
        d="M18 31C18 31 5 22.8 5 13.5C5 9.2 8.4 6 12.4 6C14.9 6 17 7.3 18 9.2C19 7.3 21.1 6 23.6 6C27.6 6 31 9.2 31 13.5C31 22.8 18 31 18 31Z"
        fill="#f43f5e"
        stroke="#5c2018"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <ellipse cx="12" cy="12" rx="2.5" ry="1.6" transform="rotate(-25 12 12)" fill="#fda4af" />
    </svg>
  );
}

export function GearIcon({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none">
      <path
        d="M15.2 4.5H20.8L21.7 8.1C22.6 8.5 23.5 9 24.2 9.6L27.8 8.5L30.6 13.3L27.9 16C28 16.7 28.1 17.3 28.1 18C28.1 18.7 28 19.3 27.9 20L30.6 22.7L27.8 27.5L24.2 26.4C23.5 27 22.6 27.5 21.7 27.9L20.8 31.5H15.2L14.3 27.9C13.4 27.5 12.5 27 11.8 26.4L8.2 27.5L5.4 22.7L8.1 20C8 19.3 7.9 18.7 7.9 18C7.9 17.3 8 16.7 8.1 16L5.4 13.3L8.2 8.5L11.8 9.6C12.5 9 13.4 8.5 14.3 8.1L15.2 4.5Z"
        fill="#7c5e7b"
        stroke="#462516"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="18" r="4.8" fill="#fdf3e1" stroke="#462516" strokeWidth="2.4" />
    </svg>
  );
}

export function ChatBubbleIcon({ className = 'w-9 h-9' }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none">
      {/* Globo trasero turquesa */}
      <path
        d="M18 10H37C39.8 10 42 12.2 42 15V27C42 29.8 39.8 32 37 32H34L35 38L28 32H18C15.2 32 13 29.8 13 27V15C13 12.2 15.2 10 18 10Z"
        fill="#38bdf8"
        stroke="#462516"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Globo principal miel/crema con علامة ؟ */}
      <path
        d="M11 16H30C32.8 16 35 18.2 35 21V32C35 34.8 32.8 37 30 37H19L12 42L13 37H11C8.2 37 6 34.8 6 32V21C6 18.2 8.2 16 11 16Z"
        fill="#fde047"
        stroke="#462516"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <circle cx="15" cy="26.5" r="2.1" fill="#462516" />
      <circle cx="20.5" cy="26.5" r="2.1" fill="#462516" />
      <circle cx="26" cy="26.5" r="2.1" fill="#462516" />
    </svg>
  );
}
