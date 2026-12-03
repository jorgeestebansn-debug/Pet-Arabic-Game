import React from 'react';
import { getPetById } from '../data/pets';
import { getSortedWearablePlacements } from '../utils/fitClothes';

/**
 * Renderiza la mascota con el sistema completo de capas ajustado a la silueta de cada especie:
 *   espalda (alas/mochila) -> mascota base -> pantalón/falda -> zapatos -> suéter/peto -> bufanda -> gafas -> sombrero/gorro -> extras
 *
 * Las prendas corporales (torso, legs, feet) aplican una máscara de silueta por especie
 * (/assets/masks/{petId}_body.png) y transparencia controlada para abrazar el cuerpo 3/4
 * dejando intactos la cola, las orejas, el sombreado del pelaje y el contorno pixel art.
 */
export default function PetAvatar({
  petId = 'fox',
  equipped = {},
  animation = 'idle', // 'idle' | 'happy' | 'eating' | 'sad' | 'confused'
  thoughtIcon = null,
  sizeClass = 'w-44 h-44 sm:w-56 sm:h-56',
  debugOverrides = null,
  onClick,
}) {
  const pet = getPetById(petId);
  const { behind, front } = getSortedWearablePlacements(equipped, pet.id, debugOverrides);
  const bodyMaskUrl = `url('/assets/masks/${pet.id}_body.png')`;

  const animClass =
    animation === 'happy'
      ? 'anim-pet-happy'
      : animation === 'eating'
        ? 'anim-pet-eating'
        : animation === 'sad'
          ? 'anim-pet-sad'
          : animation === 'confused'
            ? 'anim-pet-confused'
            : 'anim-pet-idle';

  const renderLayerImg = (layer) => {
    const imgEl = (
      <img
        key={layer.maskedToBody ? undefined : `${layer.slot}-${layer.itemId}`}
        src={layer.src}
        alt=""
        draggable={false}
        style={{
          left: `${layer.leftPct}%`,
          top: `${layer.topPct}%`,
          width: `${layer.widthPct}%`,
          height: `${layer.heightPct}%`,
          opacity: layer.opacity,
          zIndex: layer.maskedToBody ? undefined : layer.zIndex,
          transform: layer.tilt ? `rotate(${layer.tilt}deg)` : undefined,
          transformOrigin: 'center center',
        }}
        className="absolute pointer-events-none pixelated select-none"
      />
    );

    if (!layer.maskedToBody) {
      return imgEl;
    }

    // Envuelve las capas de torso/piernas/pies en la máscara exacta de la silueta corporal de la especie
    return (
      <div
        key={`${layer.slot}-${layer.itemId}`}
        style={{
          zIndex: layer.zIndex,
          maskImage: bodyMaskUrl,
          WebkitMaskImage: bodyMaskUrl,
          maskSize: '100% 100%',
          WebkitMaskSize: '100% 100%',
          maskRepeat: 'no-repeat',
          WebkitMaskRepeat: 'no-repeat',
        }}
        className="absolute inset-0 pointer-events-none pixelated"
      >
        {imgEl}
      </div>
    );
  };

  return (
    <div
      onClick={onClick}
      className={`relative aspect-square select-none ${sizeClass} ${onClick ? 'cursor-pointer' : ''}`}
      title="دوس على صاحبك"
    >
      {/* Globo de pensamiento cálido redondeado */}
      {(thoughtIcon || animation === 'confused') && (
        <div className="absolute -top-6 right-1 z-30 anim-thought pointer-events-none">
          <div className="cozy-card px-2.5 py-1 text-base font-bold rounded-2xl">
            {animation === 'confused' ? '؟ 🤔' : thoughtIcon}
          </div>
        </div>
      )}

      {/* Partículas de celebración o comida */}
      {(animation === 'happy' || animation === 'eating') && (
        <div className="absolute inset-0 pointer-events-none z-30">
          <span className="absolute top-3 left-4 text-lg anim-particle">
            {animation === 'eating' ? '✨' : '💛'}
          </span>
          <span
            className="absolute top-1 right-5 text-xl anim-particle"
            style={{ animationDelay: '150ms' }}
          >
            {animation === 'eating' ? '😋' : '⭐'}
          </span>
          <span
            className="absolute top-8 right-1 text-base anim-particle"
            style={{ animationDelay: '300ms' }}
          >
            {animation === 'eating' ? '🧡' : '✨'}
          </span>
        </div>
      )}

      {/* Contenedor sincronizado 128x128: capas traseras -> mascota base -> capas frontales */}
      <div className={`relative w-full h-full ${animClass}`}>
        {behind.map(renderLayerImg)}

        <img
          src={pet.sprite}
          alt={pet.nameEs}
          draggable={false}
          style={{ zIndex: 10 }}
          className="relative w-full h-full object-contain pixelated"
        />

        {front.map(renderLayerImg)}
      </div>
    </div>
  );
}
