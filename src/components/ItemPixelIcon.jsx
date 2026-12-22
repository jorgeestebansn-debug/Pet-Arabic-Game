import React from 'react';
import { getItemById, isRoomDecorCategory, PET_WEAR_SLOTS } from '../data/shopItems';
import { renderRoomDecorItem } from './RoomBackground';
import { COZY_SLOT_SPRITE_IDS, renderCozySlotSprite } from './CozySlotSprites';

/**
 * Renderiza el icono de cualquier ítem:
 *  - Prendas y accesorios: PNG pixel art extraído en /public/assets/clothes/{id}.png
 *  - Decoración de habitación: SVG de RoomBackground
 *  - Comidas egipcias: SVG pixel art dedicado
 */
export default function ItemPixelIcon({ itemId, className = 'w-12 h-12' }) {
  const item = typeof itemId === 'string' ? getItemById(itemId) : itemId;
  if (!item) return null;

  if (item.category === 'food') {
    return (
      <svg viewBox="0 0 32 32" shapeRendering="crispEdges" className={`${className} pixelated`}>
        {item.id === 'koshari' && (
          <g>
            <rect x="4" y="16" width="24" height="10" fill="#1e293b" />
            <rect x="6" y="18" width="20" height="6" fill="#38bdf8" />
            <rect x="6" y="12" width="20" height="6" fill="#fef3c7" />
            <rect x="8" y="10" width="16" height="4" fill="#78350f" />
            <rect x="10" y="8" width="12" height="4" fill="#dc2626" />
            <rect x="11" y="7" width="3" height="2" fill="#451a03" />
            <rect x="17" y="7" width="3" height="2" fill="#451a03" />
            <rect x="14" y="9" width="2" height="2" fill="#facc15" />
          </g>
        )}
        {item.id === 'tameya' && (
          <g>
            <rect x="4" y="20" width="24" height="5" fill="#d97706" />
            <rect x="6" y="13" width="9" height="8" fill="#3f6212" />
            <rect x="7" y="14" width="7" height="6" fill="#65a30d" />
            <rect x="16" y="12" width="10" height="9" fill="#3f6212" />
            <rect x="17" y="13" width="8" height="7" fill="#84cc16" />
            <rect x="9" y="15" width="2" height="2" fill="#fef3c7" />
            <rect x="20" y="15" width="2" height="2" fill="#fef3c7" />
          </g>
        )}
        {item.id === 'ful' && (
          <g>
            <rect x="5" y="14" width="22" height="12" fill="#7c2d12" />
            <rect x="7" y="16" width="18" height="8" fill="#9a3412" />
            <rect x="7" y="11" width="18" height="5" fill="#78350f" />
            <rect x="10" y="11" width="8" height="3" fill="#84cc16" />
            <rect x="19" y="9" width="5" height="4" fill="#fde047" />
          </g>
        )}
        {item.id === 'aish_baladi' && (
          <g>
            <rect x="4" y="12" width="24" height="12" fill="#92400e" />
            <rect x="6" y="10" width="20" height="12" fill="#f59e0b" />
            <rect x="8" y="12" width="16" height="8" fill="#fcd34d" />
            <rect x="10" y="14" width="3" height="2" fill="#b45309" />
            <rect x="17" y="15" width="4" height="2" fill="#b45309" />
          </g>
        )}
        {item.id === 'mango_juice' && (
          <g>
            <rect x="10" y="7" width="12" height="21" fill="#e2e8f0" />
            <rect x="11" y="9" width="10" height="17" fill="#f97316" />
            <rect x="12" y="10" width="4" height="14" fill="#fbbf24" />
            <rect x="18" y="3" width="3" height="8" fill="#ef4444" />
          </g>
        )}
        {item.id === 'shay_nana' && (
          <g>
            <rect x="9" y="9" width="12" height="18" fill="#cbd5e1" />
            <rect x="21" y="13" width="4" height="8" fill="#cbd5e1" />
            <rect x="21" y="15" width="2" height="4" fill="#1e1b4b" />
            <rect x="10" y="12" width="10" height="13" fill="#991b1b" />
            <rect x="11" y="13" width="3" height="10" fill="#dc2626" />
            <rect x="13" y="8" width="5" height="4" fill="#22c55e" />
            <rect x="16" y="6" width="4" height="3" fill="#16a34a" />
          </g>
        )}
      </svg>
    );
  }

  if (COZY_SLOT_SPRITE_IDS.has(item.id)) {
    return renderCozySlotSprite(item.id, className);
  }

  if (item.image) {
    return (
      <img
        src={item.image}
        alt={item.nameAr || ''}
        draggable={false}
        className={`${className} object-contain pixelated select-none`}
      />
    );
  }

  if (isRoomDecorCategory(item.category)) {
    return (
      <svg viewBox="-26 -24 52 48" shapeRendering="crispEdges" className={`${className} pixelated`}>
        {renderRoomDecorItem(item.id, true)}
      </svg>
    );
  }

  if (PET_WEAR_SLOTS.includes(item.category)) {
    return (
      <img
        src={`/assets/clothes/${item.id}.png`}
        alt={item.nameEs}
        draggable={false}
        className={`${className} object-contain pixelated select-none`}
      />
    );
  }

  return null;
}
