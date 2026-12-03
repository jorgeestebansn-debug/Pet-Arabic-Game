import React from 'react';

/**
 * Escenario a pantalla completa de la cabaña cálida de madera (A-Frame Attic Cabin, viewBox 180x320)
 * fiel a la estética de la referencia visual:
 *  - Techo inclinado a dos aguas con tablones cálidos, vigas diagonales, triángulo de ladrillos bajo la cumbrera
 *    y viga transversal horizontal.
 *  - Pared crema cálida (100% vacía al inicio), columnas de madera, zócalo y piso de tablones de madera.
 *  - Superpone las 6 ranuras de decoración comprables:
 *      ceilingLamp | window | wallDecor | furnitureLeft | furnitureRight | rug
 */

export function renderRoomDecorItem(itemId, forIcon = false) {
  switch (itemId) {
    // ===================== LÁMPARAS DE TECHO (ceilingLamp) =====================
    case 'lamp_pendant':
      return (
        <g transform={forIcon ? 'translate(-15, -18)' : 'translate(75, 58)'}>
          {!forIcon && (
            <circle cx="15" cy="30" r="28" fill="#ffb347" opacity="0.28" />
          )}
          {/* Cable oscuro */}
          <rect x="13.5" y={forIcon ? 0 : -14} width="3" height={forIcon ? 10 : 24} fill="#3d2c3e" />
          {/* Casquillo y pantalla metálica cálida (idéntica a la imagen) */}
          <rect x="10" y="9" width="10" height="4" rx="1" fill="#4b384c" stroke="#2c1d2d" strokeWidth="1.5" />
          <path
            d="M2 24C3 14 9 12 15 12C21 12 27 14 28 24H2Z"
            fill="#57425a"
            stroke="#2c1d2d"
            strokeWidth="2"
          />
          <ellipse cx="15" cy="24" rx="13" ry="3.2" fill="#fde68a" stroke="#2c1d2d" strokeWidth="1.6" />
          <ellipse cx="15" cy="24" rx="6" ry="2" fill="#ffffff" />
        </g>
      );

    case 'lamp_fanous_ceil':
      return (
        <g transform={forIcon ? 'translate(-12, -20)' : 'translate(78, 56)'}>
          {!forIcon && (
            <circle cx="12" cy="28" r="26" fill="#fbbf24" opacity="0.26" />
          )}
          <rect x="11" y={forIcon ? 0 : -12} width="2" height={forIcon ? 8 : 20} fill="#3d2314" />
          <polygon points="6,10 18,10 15,6 9,6" fill="#b45309" stroke="#3d2314" strokeWidth="1.5" />
          <rect x="5" y="10" width="14" height="15" rx="2" fill="#fde047" stroke="#3d2314" strokeWidth="1.8" />
          <rect x="8" y="13" width="8" height="9" fill="#fffbeb" />
          <polygon points="6,25 18,25 14,31 10,31" fill="#b45309" stroke="#3d2314" strokeWidth="1.5" />
        </g>
      );

    // ===================== VENTANAS (window) =====================
    case 'win_sunny':
      return (
        <g transform={forIcon ? 'translate(-20, -22)' : 'translate(111, 113)'}>
          <rect x="-1" y="47" width="44" height="3" fill="#e2be98" opacity="0.7" />
          <rect x="0" y="0" width="42" height="46" rx="1.5" fill="#4a2512" />
          <rect x="1.5" y="1.5" width="39" height="43" fill="#9a552e" />
          {/* Cielo azul soleado + nubes + copa de árboles */}
          <rect x="5" y="6" width="32" height="34" fill="#7dd3fc" />
          <rect x="5" y="6" width="32" height="12" fill="#38bdf8" />
          <rect x="7" y="13" width="9" height="3" rx="1" fill="#ffffff" />
          <rect x="25" y="11" width="10" height="3.5" rx="1" fill="#ffffff" />
          <circle cx="11" cy="37" r="7" fill="#4ade80" />
          <circle cx="17" cy="39" r="6" fill="#22c55e" />
          <circle cx="31" cy="36" r="8" fill="#4ade80" />
          <circle cx="26" cy="39" r="6" fill="#16a34a" />
          {/* Cruceta de madera */}
          <rect x="19.5" y="5" width="3" height="35" fill="#4a2512" />
          <rect x="20.3" y="5" width="1.4" height="35" fill="#9a552e" />
          <rect x="5" y="21.5" width="32" height="3" fill="#4a2512" />
          <rect x="5" y="22.3" width="32" height="1.4" fill="#9a552e" />
          {/* Dintel y alféizar */}
          <rect x="-2" y="0" width="46" height="5.5" rx="1" fill="#4a2512" />
          <rect x="-0.5" y="1.2" width="43" height="3" fill="#b0653b" />
          <rect x="-2.5" y="41" width="47" height="6" rx="1" fill="#4a2512" />
          <rect x="-1" y="42.2" width="44" height="3.5" fill="#b0653b" />
        </g>
      );

    case 'win_cairo':
      return (
        <g transform={forIcon ? 'translate(-20, -22)' : 'translate(111, 113)'}>
          <rect x="0" y="0" width="42" height="46" rx="1.5" fill="#4a2512" />
          <rect x="1.5" y="1.5" width="39" height="43" fill="#9a552e" />
          <rect x="5" y="6" width="32" height="12" fill="#9333ea" />
          <rect x="5" y="18" width="32" height="11" fill="#f97316" />
          <rect x="5" y="29" width="32" height="11" fill="#fbbf24" />
          <circle cx="29" cy="13" r="3.5" fill="#fef08a" />
          <polygon points="6,37 16,24 25,37" fill="#b45309" />
          <polygon points="19,37 27,27 35,37" fill="#92400e" />
          <rect x="5" y="36" width="32" height="4" fill="#d97706" />
          <rect x="19.5" y="5" width="3" height="35" fill="#4a2512" />
          <rect x="5" y="21.5" width="32" height="3" fill="#4a2512" />
          <rect x="-2" y="0" width="46" height="5.5" rx="1" fill="#4a2512" />
          <rect x="-0.5" y="1.2" width="43" height="3" fill="#b0653b" />
          <rect x="-2.5" y="41" width="47" height="6" rx="1" fill="#4a2512" />
          <rect x="-1" y="42.2" width="44" height="3.5" fill="#b0653b" />
        </g>
      );

    case 'win_night':
      return (
        <g transform={forIcon ? 'translate(-20, -22)' : 'translate(111, 113)'}>
          <rect x="0" y="0" width="42" height="46" rx="1.5" fill="#4a2512" />
          <rect x="1.5" y="1.5" width="39" height="43" fill="#824625" />
          <rect x="5" y="6" width="32" height="34" fill="#1e1b4b" />
          <circle cx="29" cy="13" r="4" fill="#fde047" />
          <circle cx="31" cy="12" r="3.5" fill="#1e1b4b" />
          <circle cx="11" cy="13" r="1.2" fill="#fef9c3" />
          <circle cx="14" cy="31" r="1.2" fill="#fef9c3" />
          <circle cx="29" cy="32" r="1.2" fill="#fef9c3" />
          <rect x="19.5" y="5" width="3" height="35" fill="#4a2512" />
          <rect x="5" y="21.5" width="32" height="3" fill="#4a2512" />
          <rect x="-2" y="0" width="46" height="5.5" rx="1" fill="#4a2512" />
          <rect x="-0.5" y="1.2" width="43" height="3" fill="#9a552e" />
          <rect x="-2.5" y="41" width="47" height="6" rx="1" fill="#4a2512" />
          <rect x="-1" y="42.2" width="44" height="3.5" fill="#9a552e" />
        </g>
      );

    case 'win_mashrabiya':
      return (
        <g transform={forIcon ? 'translate(-20, -22)' : 'translate(111, 113)'}>
          <rect x="0" y="0" width="42" height="46" rx="1.5" fill="#3d1e0e" />
          <rect x="2" y="2" width="38" height="41" fill="#7c3f1d" />
          <rect x="5" y="6" width="32" height="34" fill="#f59e0b" />
          {Array.from({ length: 5 }).map((_, r) =>
            Array.from({ length: 5 }).map((__, c) => (
              <rect
                key={`${r}-${c}`}
                x={6.5 + c * 6}
                y={7.5 + r * 6.4}
                width="3.8"
                height="4.2"
                fill="#5c2d14"
              />
            ))
          )}
          <rect x="-2.5" y="41" width="47" height="6" rx="1" fill="#3d1e0e" />
          <rect x="-1" y="42.2" width="44" height="3.5" fill="#9a552e" />
        </g>
      );

    // ===================== PARED Y ESTANTES (wallDecor) =====================
    case 'wall_shelf':
      return (
        <g transform={forIcon ? 'translate(-22, -16)' : 'translate(16, 112)'}>
          {/* Libros de colores (como en la imagen de referencia) */}
          <rect x="23" y="4" width="6" height="14" rx="1" fill="#3b82f6" stroke="#462516" strokeWidth="1.6" />
          <rect x="29" y="5" width="5.5" height="13" rx="1" fill="#ef4444" stroke="#462516" strokeWidth="1.6" />
          <rect x="35.5" y="6" width="5.5" height="12" rx="1" transform="rotate(-10 35.5 6)" fill="#f59e0b" stroke="#462516" strokeWidth="1.6" />
          {/* Repisa de madera */}
          <rect x="0" y="18" width="48" height="5.5" rx="1.5" fill="#9a552e" stroke="#462516" strokeWidth="2" />
          <rect x="6" y="23.5" width="5" height="5" rx="1" fill="#7c3f1d" stroke="#462516" strokeWidth="1.6" />
          <rect x="37" y="23.5" width="5" height="5" rx="1" fill="#7c3f1d" stroke="#462516" strokeWidth="1.6" />
          {/* Planta colgante frondosa sobre la repisa (como en la imagen) */}
          <circle cx="12" cy="11" r="8" fill="#4ade80" stroke="#462516" strokeWidth="1.8" />
          <circle cx="17" cy="13" r="6" fill="#22c55e" stroke="#462516" strokeWidth="1.6" />
          <circle cx="7" cy="14" r="5.5" fill="#22c55e" stroke="#462516" strokeWidth="1.6" />
          {/* Enredadera cayendo */}
          <path d="M9 18V36M14 18V42" stroke="#15803d" strokeWidth="1.8" />
          <circle cx="9" cy="24" r="2.6" fill="#4ade80" stroke="#462516" strokeWidth="1.2" />
          <circle cx="9" cy="31" r="2.6" fill="#22c55e" stroke="#462516" strokeWidth="1.2" />
          <circle cx="9" cy="37" r="2.3" fill="#4ade80" stroke="#462516" strokeWidth="1.2" />
          <circle cx="14" cy="27" r="2.6" fill="#4ade80" stroke="#462516" strokeWidth="1.2" />
          <circle cx="14" cy="35" r="2.6" fill="#22c55e" stroke="#462516" strokeWidth="1.2" />
          <circle cx="14" cy="42" r="2.3" fill="#4ade80" stroke="#462516" strokeWidth="1.2" />
        </g>
      );

    case 'wall_pyramids':
      return (
        <g transform={forIcon ? 'translate(-18, -14)' : 'translate(22, 115)'}>
          <rect x="0" y="0" width="38" height="28" rx="2" fill="#9a552e" stroke="#462516" strokeWidth="2" />
          <rect x="3.5" y="3.5" width="31" height="21" fill="#38bdf8" />
          <rect x="3.5" y="18" width="31" height="6.5" fill="#fbbf24" />
          <polygon points="6,18 15,8 24,18" fill="#d97706" />
          <polygon points="18,18 25,10 32,18" fill="#b45309" />
          <circle cx="28" cy="8" r="2.5" fill="#fef08a" />
        </g>
      );

    case 'wall_clock':
      return (
        <g transform={forIcon ? 'translate(-12, -16)' : 'translate(28, 113)'}>
          <circle cx="12" cy="12" r="11" fill="#9a552e" stroke="#462516" strokeWidth="2" />
          <circle cx="12" cy="12" r="8" fill="#fffbeb" />
          <line x1="12" y1="12" x2="12" y2="7" stroke="#3d2314" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="12" y1="12" x2="16" y2="12" stroke="#ef4444" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="12" y1="23" x2="12" y2="30" stroke="#462516" strokeWidth="2" />
          <circle cx="12" cy="31" r="3" fill="#facc15" stroke="#462516" strokeWidth="1.5" />
        </g>
      );

    // ===================== MUEBLES IZQUIERDA (furnitureLeft) =====================
    case 'furn_kanaba':
      return (
        <g transform={forIcon ? 'translate(-20, -16)' : 'translate(14, 162)'}>
          <rect x="3" y="0" width="36" height="26" rx="4" fill="#ea580c" stroke="#462516" strokeWidth="2.2" />
          <rect x="0" y="9" width="8" height="18" rx="3" fill="#c2410c" stroke="#462516" strokeWidth="2" />
          <rect x="34" y="9" width="8" height="18" rx="3" fill="#c2410c" stroke="#462516" strokeWidth="2" />
          <rect x="9" y="6" width="11" height="9" rx="2" fill="#fef3c7" stroke="#462516" strokeWidth="1.6" />
          <rect x="6" y="15" width="30" height="10" rx="2" fill="#fb923c" stroke="#462516" strokeWidth="1.8" />
          <rect x="4" y="26" width="4" height="5" fill="#462516" />
          <rect x="34" y="26" width="4" height="5" fill="#462516" />
        </g>
      );

    case 'furn_tawla':
      return (
        <g transform={forIcon ? 'translate(-17, -16)' : 'translate(18, 165)'}>
          <rect x="8" y="2" width="5" height="6" rx="1" fill="#ef4444" stroke="#462516" strokeWidth="1.5" />
          <rect x="18" y="0" width="8" height="8.5" rx="2" fill="#f59e0b" stroke="#462516" strokeWidth="1.6" />
          <rect x="2" y="9" width="30" height="4" rx="1.5" fill="#facc15" stroke="#462516" strokeWidth="2" />
          <line x1="9" y1="13" x2="7" y2="28" stroke="#5c2d14" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="25" y1="13" x2="27" y2="28" stroke="#5c2d14" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="8" y1="21" x2="26" y2="21" stroke="#7c3f1d" strokeWidth="2.4" />
        </g>
      );

    case 'furn_cushion':
      return (
        <g transform={forIcon ? 'translate(-16, -10)' : 'translate(18, 176)'}>
          <ellipse cx="16" cy="10" rx="16" ry="7.5" fill="#14b8a6" stroke="#462516" strokeWidth="2.2" />
          <ellipse cx="16" cy="8.5" rx="11" ry="4" fill="#fde047" stroke="#462516" strokeWidth="1.5" />
        </g>
      );

    // ===================== ESQUINA DERECHA (furnitureRight) =====================
    case 'deco_plant':
      return (
        <g transform={forIcon ? 'translate(-13, -18)' : 'translate(136, 158)'}>
          <ellipse cx="13" cy="11" rx="5" ry="9" fill="#16a34a" stroke="#462516" strokeWidth="1.8" />
          <ellipse cx="7" cy="14" rx="5" ry="6" transform="rotate(-25 7 14)" fill="#4ade80" stroke="#462516" strokeWidth="1.8" />
          <ellipse cx="19" cy="14" rx="5" ry="6" transform="rotate(25 19 14)" fill="#22c55e" stroke="#462516" strokeWidth="1.8" />
          <polygon points="6,19 20,19 18,33 8,33" fill="#c2410c" stroke="#462516" strokeWidth="2" />
          <rect x="4.5" y="17.5" width="17" height="4" rx="1" fill="#ea580c" stroke="#462516" strokeWidth="1.8" />
        </g>
      );

    case 'deco_fanous':
      return (
        <g transform={forIcon ? 'translate(-11, -18)' : 'translate(138, 158)'}>
          <polygon points="6,8 16,8 13,3 9,3" fill="#b45309" stroke="#462516" strokeWidth="1.6" />
          <rect x="4" y="8" width="14" height="15" rx="2" fill="#fde047" stroke="#462516" strokeWidth="2" />
          <rect x="7" y="11" width="8" height="9" fill="#fffbeb" />
          <polygon points="5,23 17,23 19,33 3,33" fill="#b45309" stroke="#462516" strokeWidth="2" />
        </g>
      );

    case 'deco_lamp':
      return (
        <g transform={forIcon ? 'translate(-11, -20)' : 'translate(138, 152)'}>
          <polygon points="5,2 17,2 20,14 2,14" fill="#fde68a" stroke="#462516" strokeWidth="2" />
          <line x1="11" y1="14" x2="11" y2="36" stroke="#5c2d14" strokeWidth="3.2" />
          <ellipse cx="11" cy="37" rx="7" ry="2.5" fill="#9a552e" stroke="#462516" strokeWidth="2" />
        </g>
      );

    // ===================== ALFOMBRAS (rug) =====================
    case 'rug_kilim':
      return (
        <g transform={forIcon ? 'translate(-22, -9)' : 'translate(40, 214)'}>
          <rect x="0" y="0" width={forIcon ? 44 : 100} height="22" rx="3" fill="#dc2626" stroke="#5c1916" strokeWidth="2.2" />
          <rect x="6" y="4" width={forIcon ? 32 : 88} height="14" rx="2" fill="#f59e0b" />
          <rect x="14" y="8" width={forIcon ? 16 : 72} height="6" rx="1" fill="#fef3c7" />
        </g>
      );

    case 'rug_nile':
      return (
        <g transform={forIcon ? 'translate(-22, -9)' : 'translate(40, 214)'}>
          <ellipse
            cx={forIcon ? 22 : 50}
            cy="11"
            rx={forIcon ? 22 : 50}
            ry="11"
            fill="#14b8a6"
            stroke="#115e59"
            strokeWidth="2.2"
          />
          <ellipse
            cx={forIcon ? 22 : 50}
            cy="11"
            rx={forIcon ? 14 : 36}
            ry="6.5"
            fill="#fde047"
          />
        </g>
      );

    default:
      return null;
  }
}

export default function RoomBackground({ equippedRoom = {}, roomType = 'home', compact = false }) {
  if (roomType === 'kitchen') {
    return (
      <div className="w-full h-full flex flex-col bg-[#4A2613] overflow-hidden select-none pointer-events-none">
        <div className="h-[74px] shrink-0 bg-gradient-to-b from-[#4A2613] to-[#6E3B1E] border-b-4 border-[#3a1d0d]" />
        <img
          src="/assets/rooms/room_kitchen.png"
          alt=""
          style={{
            width: '100%',
            height: 'auto',
            aspectRatio: '1 / 1',
            imageRendering: 'pixelated',
          }}
          className="block select-none pointer-events-none shrink-0"
        />
        <div className="flex-1 w-full border-t-2 bg-gradient-to-b from-[#e6d5c3] to-[#cbb6a0] border-[#bfa68e]" />
      </div>
    );
  }

  const {
    ceilingLamp,
    window: winId,
    wallDecor,
    furnitureLeft,
    furnitureRight,
    rug,
  } = equippedRoom || {};

  const floorLightColor =
    winId === 'win_sunny'
      ? '#ffcf7d'
      : winId === 'win_cairo'
        ? '#f7a258'
        : winId === 'win_mashrabiya'
          ? '#eab364'
          : winId === 'win_night'
            ? '#a6bde0'
            : null;

  return (
    <svg
      viewBox={compact ? '0 52 180 198' : '0 0 180 320'}
      preserveAspectRatio={compact ? 'xMidYMid meet' : 'xMidYMid slice'}
      className={`w-full h-full select-none ${compact ? 'bg-[#5c341d]' : ''}`}
    >
      {/* ==================== 1. TECHO A DOS AGUAS (A-FRAME CABIN) ==================== */}
      <rect x="0" y="0" width="180" height="86" fill="#9a5936" />
      {/* Líneas de tablones inclinados del techo */}
      <line x1="90" y1="4" x2="0" y2="62" stroke="#753f22" strokeWidth="1.8" />
      <line x1="90" y1="18" x2="0" y2="78" stroke="#753f22" strokeWidth="1.8" />
      <line x1="90" y1="4" x2="180" y2="62" stroke="#753f22" strokeWidth="1.8" />
      <line x1="90" y1="18" x2="180" y2="78" stroke="#753f22" strokeWidth="1.8" />

      {/* Triángulo central de ladrillos crema bajo la cumbrera */}
      <polygon points="90,40 16,80 164,80" fill="#ebd0b3" stroke="#5a3019" strokeWidth="2" />
      <rect x="72" y="54" width="14" height="5" rx="1" fill="#dfc09e" />
      <rect x="96" y="60" width="14" height="5" rx="1" fill="#dfc09e" />
      <rect x="52" y="67" width="13" height="5" rx="1" fill="#dfc09e" />
      <rect x="112" y="69" width="13" height="5" rx="1" fill="#dfc09e" />

      {/* Vigas maestras diagonales de la cabaña */}
      <polygon points="90,26 0,76 0,88 90,38" fill="#a8643e" stroke="#4a2512" strokeWidth="2" />
      <polygon points="90,26 180,76 180,88 90,38" fill="#a8643e" stroke="#4a2512" strokeWidth="2" />

      {/* Viga transversal horizontal */}
      <rect x="8" y="77" width="164" height="7" fill="#8d4f2d" stroke="#4a2512" strokeWidth="2" />

      {/* ==================== 2. PARED DE FONDO CREMA CÁLIDA (VACÍA POR DEFECTO) ==================== */}
      <rect x="10" y="84" width="160" height="98" fill="#f7e2c8" />
      {/* Sombra diagonal cálida de profundidad */}
      <polygon points="10,84 82,84 130,182 10,182" fill="#efd4b5" opacity="0.45" />

      {/* Ladrillos sutiles en el estuco */}
      <rect x="24" y="92" width="13" height="5" rx="1" fill="#ead0b1" />
      <rect x="33" y="98" width="14" height="5" rx="1" fill="#ead0b1" />
      <rect x="94" y="90" width="13" height="5" rx="1" fill="#ead0b1" />
      <rect x="44" y="142" width="13" height="5" rx="1" fill="#ead0b1" />
      <rect x="36" y="148" width="13" height="5" rx="1" fill="#ead0b1" />
      <rect x="18" y="158" width="12" height="5" rx="1" fill="#ead0b1" />
      <rect x="136" y="162" width="13" height="5" rx="1" fill="#ead0b1" />
      <rect x="126" y="168" width="14" height="5" rx="1" fill="#ead0b1" />

      {/* ==================== 3. PAREDES LATERALES, COLUMNAS Y ZÓCALO ==================== */}
      <polygon points="0,86 9,84 9,185 0,192" fill="#f1d5b7" />
      <polygon points="180,86 171,84 171,185 180,192" fill="#f1d5b7" />

      {/* Zócalo de madera */}
      <rect x="10" y="177" width="160" height="7" fill="#864b2b" stroke="#4a2512" strokeWidth="1.8" />
      <polygon points="0,184 9,177 9,184 0,191" fill="#6f3c20" />
      <polygon points="180,184 171,177 171,184 180,191" fill="#6f3c20" />

      {/* Columnas laterales de madera */}
      <rect x="5" y="78" width="6" height="108" fill="#9c5935" stroke="#4a2512" strokeWidth="1.8" />
      <rect x="169" y="78" width="6" height="108" fill="#9c5935" stroke="#4a2512" strokeWidth="1.8" />

      {/* ==================== 4. PISO AMPLIO DE TABLONES DE MADERA ==================== */}
      <rect x="0" y="184" width="180" height="136" fill="#c77946" />
      <rect x="0" y="184" width="180" height="12" fill="#b76939" />
      <rect x="0" y="210" width="180" height="16" fill="#bf703f" />
      <rect x="0" y="244" width="180" height="20" fill="#cf804d" />
      <rect x="0" y="284" width="180" height="36" fill="#bd6e3d" />

      {/* Uniones horizontales y verticales de los tablones */}
      {[196, 210, 226, 244, 264, 286, 308].map((fy) => (
        <line key={fy} x1="0" y1={fy} x2="180" y2={fy} stroke="#914f27" strokeWidth="1.5" />
      ))}
      <line x1="42" y1="184" x2="42" y2="196" stroke="#914f27" strokeWidth="1.5" />
      <line x1="118" y1="184" x2="118" y2="196" stroke="#914f27" strokeWidth="1.5" />
      <line x1="76" y1="196" x2="76" y2="210" stroke="#914f27" strokeWidth="1.5" />
      <line x1="146" y1="196" x2="146" y2="210" stroke="#914f27" strokeWidth="1.5" />
      <line x1="28" y1="210" x2="28" y2="226" stroke="#914f27" strokeWidth="1.5" />
      <line x1="104" y1="210" x2="104" y2="226" stroke="#914f27" strokeWidth="1.5" />
      <line x1="62" y1="226" x2="62" y2="244" stroke="#914f27" strokeWidth="1.5" />
      <line x1="136" y1="226" x2="136" y2="244" stroke="#914f27" strokeWidth="1.5" />
      <line x1="36" y1="244" x2="36" y2="264" stroke="#914f27" strokeWidth="1.5" />
      <line x1="114" y1="244" x2="114" y2="264" stroke="#914f27" strokeWidth="1.5" />
      <line x1="82" y1="264" x2="82" y2="286" stroke="#914f27" strokeWidth="1.5" />

      {/* Reflejo de ventana proyectado en el piso cuando hay una ventana colocada */}
      {floorLightColor && (
        <g opacity="0.65">
          <polygon points="116,198 135,198 140,213 120,213" fill={floorLightColor} />
          <polygon points="138,198 157,198 163,213 143,213" fill={floorLightColor} />
          <polygon points="121,216 141,216 147,234 126,234" fill={floorLightColor} />
          <polygon points="144,216 164,216 171,234 150,234" fill={floorLightColor} />
        </g>
      )}

      {/* ==================== 5. ELEMENTOS DECORATIVOS EQUIPADOS ==================== */}
      {winId && renderRoomDecorItem(winId, false)}
      {wallDecor && renderRoomDecorItem(wallDecor, false)}
      {rug && renderRoomDecorItem(rug, false)}
      {furnitureLeft && renderRoomDecorItem(furnitureLeft, false)}
      {furnitureRight && renderRoomDecorItem(furnitureRight, false)}
      {ceilingLamp && renderRoomDecorItem(ceilingLamp, false)}
    </svg>
  );
}
