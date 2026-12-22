import React from 'react';

/**
 * Ilustraciones SVG estilo cozy cartoon frontal plano para objetos de Cocina y Baño.
 * Paleta cálida crema/madera/menta/celeste con contorno marrón (#4a2810).
 */
export const COZY_SLOT_SPRITE_IDS = new Set([
  'kitchen_fridge_cream',
  'kitchen_fridge_mint',
  'kitchen_stove_classic',
  'kitchen_cabinet_wood',
  'bath_tub_classic',
  'bath_sink_mirror',
  'bath_toilet_white',
  'bath_towel_rack',
  'bath_mat_soft',
]);

export function renderCozySlotSprite(itemId, className = 'w-full h-full') {
  const stroke = '#4a2810';

  switch (itemId) {
    case 'kitchen_fridge_cream':
    case 'kitchen_fridge_mint': {
      const isMint = itemId === 'kitchen_fridge_mint';
      const body = isMint ? '#b8e0d2' : '#fff2dc';
      const shade = isMint ? '#8fc6b3' : '#ecd4ae';
      const handle = isMint ? '#5d8f7e' : '#b8844c';
      return (
        <svg viewBox="0 0 100 130" className={`${className} select-none`}>
          {/* Patitas */}
          <rect x="22" y="114" width="12" height="10" rx="3" fill="#8b5a2b" stroke={stroke} strokeWidth="3" />
          <rect x="66" y="114" width="12" height="10" rx="3" fill="#8b5a2b" stroke={stroke} strokeWidth="3" />
          {/* Cuerpo principal */}
          <rect x="16" y="10" width="68" height="108" rx="14" fill={body} stroke={stroke} strokeWidth="4" />
          {/* Sombra lateral derecha */}
          <path d="M70 12 h6 a8 8 0 0 1 6 8 v88 a8 8 0 0 1 -6 8 h-6 z" fill={shade} opacity="0.55" />
          {/* Brillo superior izquierdo */}
          <rect x="22" y="16" width="8" height="24" rx="4" fill="#ffffff" opacity="0.65" />
          {/* División congelador */}
          <line x1="16" y1="50" x2="84" y2="50" stroke={stroke} strokeWidth="3.5" />
          {/* Manijas */}
          <rect x="64" y="24" width="6" height="18" rx="3" fill={handle} stroke={stroke} strokeWidth="2.5" />
          <rect x="64" y="60" width="6" height="26" rx="3" fill={handle} stroke={stroke} strokeWidth="2.5" />
          {/* Iman decorativo */}
          <circle cx="36" cy="70" r="5" fill="#f97373" stroke={stroke} strokeWidth="2" />
          <rect x="30" y="82" width="14" height="10" rx="2" fill="#fffdf5" stroke={stroke} strokeWidth="2" />
        </svg>
      );
    }

    case 'kitchen_stove_classic':
      return (
        <svg viewBox="0 0 110 115" className={`${className} select-none`}>
          {/* Respaldo */}
          <rect x="12" y="8" width="86" height="22" rx="6" fill="#fff2dc" stroke={stroke} strokeWidth="3.5" />
          {/* Reloj / perillas */}
          <circle cx="55" cy="19" r="5" fill="#ffe082" stroke={stroke} strokeWidth="2.2" />
          <circle cx="28" cy="19" r="4" fill="#c97b42" stroke={stroke} strokeWidth="2" />
          <circle cx="40" cy="19" r="4" fill="#c97b42" stroke={stroke} strokeWidth="2" />
          <circle cx="70" cy="19" r="4" fill="#c97b42" stroke={stroke} strokeWidth="2" />
          <circle cx="82" cy="19" r="4" fill="#c97b42" stroke={stroke} strokeWidth="2" />
          {/* Patitas */}
          <rect x="18" y="102" width="12" height="9" rx="2" fill="#5e3716" stroke={stroke} strokeWidth="2.5" />
          <rect x="80" y="102" width="12" height="9" rx="2" fill="#5e3716" stroke={stroke} strokeWidth="2.5" />
          {/* Cuerpo */}
          <rect x="12" y="30" width="86" height="74" rx="8" fill="#faecd6" stroke={stroke} strokeWidth="4" />
          {/* Hornallas superiores */}
          <rect x="14" y="30" width="82" height="10" fill="#d9c09c" stroke={stroke} strokeWidth="2" />
          <rect x="24" y="26" width="22" height="5" rx="2" fill="#4b3a30" />
          <rect x="64" y="26" width="22" height="5" rx="2" fill="#4b3a30" />
          {/* Ollita cálida */}
          <rect x="60" y="12" width="26" height="16" rx="4" fill="#e06d53" stroke={stroke} strokeWidth="2.5" />
          <rect x="65" y="9" width="16" height="4" rx="2" fill="#f3a683" stroke={stroke} strokeWidth="2" />
          {/* Puerta del horno */}
          <rect x="22" y="48" width="66" height="46" rx="6" fill="#eed7b4" stroke={stroke} strokeWidth="3" />
          <rect x="30" y="54" width="50" height="5" rx="2.5" fill="#9c6230" stroke={stroke} strokeWidth="2" />
          <rect x="30" y="65" width="50" height="22" rx="4" fill="#5b3d2c" stroke={stroke} strokeWidth="2.5" />
          <rect x="34" y="69" width="14" height="14" rx="2" fill="#ffbe76" opacity="0.28" />
        </svg>
      );

    case 'kitchen_cabinet_wood':
      return (
        <svg viewBox="0 0 110 85" className={`${className} select-none`}>
          {/* Marco madera */}
          <rect x="8" y="10" width="94" height="62" rx="8" fill="#c9884f" stroke={stroke} strokeWidth="4" />
          {/* Puerta izquierda */}
          <rect x="14" y="16" width="38" height="50" rx="5" fill="#e3ae77" stroke={stroke} strokeWidth="3" />
          <rect x="20" y="22" width="26" height="38" rx="3" fill="#f0c898" opacity="0.6" />
          <circle cx="44" cy="42" r="3.5" fill="#6b3e1b" stroke={stroke} strokeWidth="1.8" />
          {/* Puerta derecha */}
          <rect x="58" y="16" width="38" height="50" rx="5" fill="#e3ae77" stroke={stroke} strokeWidth="3" />
          <rect x="64" y="22" width="26" height="38" rx="3" fill="#f0c898" opacity="0.6" />
          <circle cx="66" cy="42" r="3.5" fill="#6b3e1b" stroke={stroke} strokeWidth="1.8" />
          {/* Cornisa superior */}
          <rect x="4" y="6" width="102" height="8" rx="4" fill="#9c6230" stroke={stroke} strokeWidth="3" />
          {/* Repisa inferior con tacitas */}
          <rect x="8" y="72" width="94" height="7" rx="3" fill="#9c6230" stroke={stroke} strokeWidth="2.5" />
        </svg>
      );

    case 'bath_tub_classic':
      return (
        <svg viewBox="0 0 150 100" className={`${className} select-none`}>
          {/* Grifería */}
          <path d="M22 46 v-22 a8 8 0 0 1 16 0 v4" fill="none" stroke="#9aa8b8" strokeWidth="6" strokeLinecap="round" />
          <path d="M22 46 v-22 a8 8 0 0 1 16 0 v4" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          {/* Burbujitas */}
          <circle cx="52" cy="44" r="9" fill="#ffffff" stroke="#8dc8e8" strokeWidth="2" />
          <circle cx="68" cy="42" r="11" fill="#ffffff" stroke="#8dc8e8" strokeWidth="2" />
          <circle cx="85" cy="44" r="8" fill="#ffffff" stroke="#8dc8e8" strokeWidth="2" />
          <circle cx="102" cy="42" r="10" fill="#ffffff" stroke="#8dc8e8" strokeWidth="2" />
          <circle cx="118" cy="45" r="7" fill="#ffffff" stroke="#8dc8e8" strokeWidth="2" />
          {/* Patitas */}
          <path d="M28 84 q-4 12 -10 12 h12 q4 -4 6 -12 z" fill="#d99a4e" stroke={stroke} strokeWidth="3" />
          <path d="M122 84 q4 12 10 12 h-12 q-4 -4 -6 -12 z" fill="#d99a4e" stroke={stroke} strokeWidth="3" />
          {/* Bañera */}
          <path d="M12 46 h126 v16 a26 26 0 0 1 -26 26 h-74 a26 26 0 0 1 -26 -26 z" fill="#f7fcff" stroke={stroke} strokeWidth="4" />
          <path d="M14 64 h122 a22 22 0 0 1 -24 22 h-74 a22 22 0 0 1 -24 -22 z" fill="#d6edf8" opacity="0.6" />
          {/* Borde superior */}
          <rect x="8" y="42" width="134" height="10" rx="5" fill="#ffffff" stroke={stroke} strokeWidth="3.5" />
          {/* Patito amarillo */}
          <circle cx="108" cy="36" r="5" fill="#ffd93d" stroke={stroke} strokeWidth="1.8" />
          <ellipse cx="102" cy="41" rx="7" ry="4.5" fill="#ffd93d" stroke={stroke} strokeWidth="1.8" />
        </svg>
      );

    case 'bath_sink_mirror':
      return (
        <svg viewBox="0 0 100 135" className={`${className} select-none`}>
          {/* Espejo */}
          <rect x="20" y="6" width="60" height="54" rx="22" fill="#b85a2c" stroke={stroke} strokeWidth="3.5" />
          <rect x="26" y="12" width="48" height="42" rx="18" fill="#d5eefb" stroke={stroke} strokeWidth="2.5" />
          <path d="M34 22 l12 -6 l-8 24 l-8 -2 z" fill="#ffffff" opacity="0.7" />
          {/* Jaboncito */}
          <rect x="64" y="68" width="14" height="9" rx="3" fill="#ff9eb5" stroke={stroke} strokeWidth="2" />
          {/* Llave */}
          <path d="M50 76 v-12 a5 5 0 0 1 10 0 v2" fill="none" stroke="#a0b0c0" strokeWidth="5" strokeLinecap="round" />
          {/* Pedestal */}
          <rect x="38" y="92" width="24" height="36" rx="4" fill="#eef8fc" stroke={stroke} strokeWidth="3.5" />
          <rect x="32" y="122" width="36" height="8" rx="3" fill="#d7edf7" stroke={stroke} strokeWidth="3" />
          {/* Lavabo */}
          <path d="M16 74 h68 v8 a18 18 0 0 1 -18 18 h-32 a18 18 0 0 1 -18 -18 z" fill="#f7fcff" stroke={stroke} strokeWidth="3.8" />
          <rect x="12" y="70" width="76" height="8" rx="4" fill="#ffffff" stroke={stroke} strokeWidth="3.2" />
        </svg>
      );

    case 'bath_toilet_white':
      return (
        <svg viewBox="0 0 90 120" className={`${className} select-none`}>
          {/* Tanque */}
          <rect x="20" y="14" width="50" height="42" rx="8" fill="#f7fcff" stroke={stroke} strokeWidth="3.8" />
          <rect x="16" y="10" width="58" height="9" rx="4" fill="#ffffff" stroke={stroke} strokeWidth="3.5" />
          <rect x="26" y="24" width="10" height="5" rx="2" fill="#a0b0c0" stroke={stroke} strokeWidth="1.8" />
          {/* Base */}
          <path d="M28 84 h34 l4 24 a4 4 0 0 1 -4 4 h-34 a4 4 0 0 1 -4 -4 z" fill="#e6f4fa" stroke={stroke} strokeWidth="3.5" />
          {/* Taza */}
          <path d="M14 58 h62 v10 a24 24 0 0 1 -24 24 h-14 a24 24 0 0 1 -24 -24 z" fill="#f7fcff" stroke={stroke} strokeWidth="3.8" />
          {/* Tapa / asiento */}
          <rect x="12" y="54" width="66" height="10" rx="5" fill="#ffffff" stroke={stroke} strokeWidth="3.5" />
        </svg>
      );

    case 'bath_towel_rack':
      return (
        <svg viewBox="0 0 90 95" className={`${className} select-none`}>
          {/* Soportes */}
          <circle cx="14" cy="22" r="6" fill="#9c6230" stroke={stroke} strokeWidth="2.8" />
          <circle cx="76" cy="22" r="6" fill="#9c6230" stroke={stroke} strokeWidth="2.8" />
          {/* Barra */}
          <rect x="12" y="19" width="66" height="6" rx="3" fill="#c9884f" stroke={stroke} strokeWidth="2.5" />
          {/* Toalla menta */}
          <rect x="22" y="16" width="24" height="64" rx="5" fill="#9ed8c7" stroke={stroke} strokeWidth="3.2" />
          <line x1="22" y1="68" x2="46" y2="68" stroke="#6eb39f" strokeWidth="4" />
          {/* Toalla crema */}
          <rect x="44" y="16" width="24" height="54" rx="5" fill="#ffe8c2" stroke={stroke} strokeWidth="3.2" />
          <line x1="44" y1="59" x2="68" y2="59" stroke="#e5be82" strokeWidth="4" />
        </svg>
      );

    case 'bath_mat_soft':
      return (
        <svg viewBox="0 0 160 64" className={`${className} select-none`}>
          <rect x="10" y="12" width="140" height="40" rx="18" fill="#8ecae6" stroke={stroke} strokeWidth="4" />
          <rect x="20" y="20" width="120" height="24" rx="12" fill="#bde0fe" stroke="#5b9ec0" strokeWidth="2.5" strokeDasharray="6 4" />
          <path d="M40 32 h80" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    default:
      return null;
  }
}
