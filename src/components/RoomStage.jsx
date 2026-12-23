import React from 'react';
import PetAvatar from './PetAvatar';
import ItemPixelIcon from './ItemPixelIcon';
import { getItemById } from '../data/shopItems';
import { ROOM_BACKGROUNDS } from '../data/backgrounds';

/**
 * Escena frontal plana de habitación con 6 ranuras fijas (estilo Finch).
 * Renderizado estático contenido al 100% en el viewport móvil vertical.
 */
export default function RoomStage({
  roomConfig,
  roomData,
  gameState,
  activeRoomAnim,
  roomMood,
  debugOverrides,
  isEditMode = false,
  selectedSlotId = null,
  selectedVocabSlotId = null,
  bedStates = {},
  sleepingBedKey = null,
  fluffingBedKey = null,
  sparkleBedKey = null,
  isPetJumping = false,
  onTapEquippedSlot,
  onSelectEditSlot,
  onTapBackground,
  onPetTap,
}) {
  const validBgId = ROOM_BACKGROUNDS.some((b) => b.id === roomData?.backgroundId)
    ? roomData.backgroundId
    : roomConfig.defaultBackgroundId || 'bg_cozy_wood';
  const bgSrc = `/assets/backgrounds/${validBgId}.png?v=6`;
  const slotsMap = roomData?.slots || {};

  const isSleepingInThisRoom =
    Boolean(sleepingBedKey) && sleepingBedKey.startsWith(`${roomConfig.id}:`);

  return (
    <div
      onClick={onTapBackground}
      className={`relative w-full h-full overflow-hidden select-none ${roomConfig.wallClass || 'bg-[#f6e4c8]'}`}
    >
      {/* Fondo base plano frontal (pared + piso) encajado al 100% en 9:16 */}
      <img
        src={bgSrc}
        alt={roomConfig.nameAr}
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover object-[50%_72%] pointer-events-none select-none"
      />

      {/* Las 6 ranuras fijas de la habitación */}
      {roomConfig.slots.map((slot) => {
        const equippedItemId = slotsMap[slot.id] || null;
        const item = equippedItemId ? getItemById(equippedItemId) : null;
        const bedKey = `${roomConfig.id}:${slot.id}`;
        const isBed = Boolean(slot.isBedSlot && item?.messySprite);
        const bedState = isBed ? bedStates[bedKey] || 'neat' : null;
        const isThisBedSleeping = isBed && sleepingBedKey === bedKey;
        const isThisBedFluffing = isBed && fluffingBedKey === bedKey;
        const isThisBedSparkling = isBed && sparkleBedKey === bedKey;
        const isEditSelected = isEditMode && selectedSlotId === slot.id;
        const isVocabSelected = !isEditMode && selectedVocabSlotId === slot.id;

        const bedSpriteSrc =
          isBed && bedState === 'messy' ? item.messySprite : item?.image;

        return (
          <div
            key={slot.id}
            onClick={(e) => {
              e.stopPropagation();
              if (isEditMode) {
                onSelectEditSlot?.(slot.id);
              } else if (item) {
                onTapEquippedSlot?.(slot, item);
              }
            }}
            className={`absolute ${slot.positionClass} flex flex-col items-center justify-end ${
              isEditMode || item ? 'cursor-pointer' : 'pointer-events-none'
            }`}
          >
            {/* Resaltado de ranura seleccionada en modo edición */}
            {isEditSelected && (
              <div className="absolute -inset-1.5 rounded-2xl border-2 border-dashed border-[#ffd04d] bg-[#ffd04d]/20 shadow-[0_0_12px_rgba(255,208,77,0.55)] pointer-events-none" />
            )}

            {/* Resaltado suave al inspeccionar vocabulario */}
            {isVocabSelected && (
              <div className="absolute -inset-1 rounded-2xl ring-2 ring-[#fff8eb]/90 bg-[#ffd04d]/15 pointer-events-none" />
            )}

            {item ? (
              <div
                className={`relative w-full flex items-end justify-center transition-transform duration-150 ${
                  isThisBedFluffing
                    ? 'anim-bed-fluff'
                    : isThisBedSleeping
                      ? 'anim-bed-breathe'
                      : isVocabSelected
                        ? 'scale-[1.03]'
                        : ''
                }`}
              >
                {/* Sombra suave de contacto en el piso */}
                {slot.hasFloorShadow && (
                  <div className="absolute -bottom-[2px] left-1/2 -translate-x-1/2 w-[78%] h-[14px] rounded-full bg-[#2B1508]/25 blur-[2px] pointer-events-none" />
                )}

                {isBed ? (
                  <img
                    src={bedSpriteSrc}
                    alt={item.nameAr || ''}
                    draggable={false}
                    className="relative w-full h-auto max-h-[145px] object-contain object-bottom select-none pointer-events-none"
                  />
                ) : (
                  <div className="relative w-full flex items-end justify-center pointer-events-none">
                    <ItemPixelIcon
                      itemId={item}
                      className={`w-full h-auto object-contain object-bottom ${
                        slot.maxHeightClass || (slot.isRugSlot ? 'max-h-[78px]' : 'max-h-[135px]')
                      }`}
                    />
                  </div>
                )}

                {/* Zzz flotando al dormir en la cama */}
                {isThisBedSleeping && (
                  <div className="pointer-events-none absolute left-1/2 -top-2 -translate-x-1/2 z-30 flex items-center gap-1">
                    <span className="anim-zzz-float font-black text-base text-[#fef08a] drop-shadow-[0_2px_2px_rgba(30,20,60,0.85)]">
                      Z
                    </span>
                    <span
                      style={{ animationDelay: '0.55s' }}
                      className="anim-zzz-float font-black text-xl text-[#fde047] drop-shadow-[0_2px_2px_rgba(30,20,60,0.85)]"
                    >
                      z
                    </span>
                    <span
                      style={{ animationDelay: '1.1s' }}
                      className="anim-zzz-float font-black text-sm text-[#fef9c3] drop-shadow-[0_2px_2px_rgba(30,20,60,0.85)]"
                    >
                      z
                    </span>
                  </div>
                )}

                {/* Destellos al terminar de ordenar la cama */}
                {isThisBedSparkling && (
                  <div className="pointer-events-none absolute inset-0 z-30">
                    <img
                      src="/assets/ui/fx_sparkles.png"
                      alt=""
                      className="anim-bed-sparkle absolute left-[12%] top-[10%] w-8 h-8 object-contain"
                    />
                    <img
                      src="/assets/ui/fx_star.png"
                      alt=""
                      style={{ animationDelay: '90ms' }}
                      className="anim-bed-sparkle absolute right-[12%] top-[8%] w-7 h-7 object-contain"
                    />
                    <img
                      src="/assets/ui/fx_sparkles.png"
                      alt=""
                      style={{ animationDelay: '160ms' }}
                      className="anim-bed-sparkle absolute left-1/2 -translate-x-1/2 -top-[6%] w-9 h-9 object-contain"
                    />
                  </div>
                )}
              </div>
            ) : (
              isEditMode && (
                <div
                  className={`w-full min-h-[46px] rounded-2xl border-2 border-dashed flex flex-col items-center justify-center px-1.5 py-1 transition-all ${
                    isEditSelected
                      ? 'bg-[#fff3cc]/90 border-[#d48817] text-[#4a2810] scale-[1.03]'
                      : 'bg-[#fffaf0]/65 border-[#a87544]/80 text-[#5e3c23] hover:bg-[#fff3d6]/85'
                  }`}
                >
                  <span className="text-xs leading-none">{slot.icon}</span>
                  <span className="font-arabic font-black text-[9.5px] leading-tight mt-0.5 truncate max-w-full">
                    + {slot.labelAr}
                  </span>
                </div>
              )
            )}
          </div>
        );
      })}

      {/* Sombra fija de la mascota (oculta mientras duerme en la cama) */}
      {!isSleepingInThisRoom && (
        <div className="absolute left-1/2 -translate-x-1/2 bottom-[15.2%] z-[19] w-20 h-3.5 rounded-full bg-[#3a1d0d]/28 blur-[1.5px] pointer-events-none" />
      )}

      {/* Mascota siempre centrada en la parte inferior con animación CSS idle (o sobre la cama al dormir) */}
      <div
        onClick={(e) => {
          e.stopPropagation();
          onPetTap?.();
        }}
        className={`absolute cursor-pointer transition-all duration-300 ${
          isSleepingInThisRoom
            ? 'left-[24%] -translate-x-1/2 bottom-[33%] z-[18] scale-90'
            : 'left-1/2 -translate-x-1/2 bottom-[14.5%] z-[20]'
        }`}
      >
        <div
          className={
            isPetJumping
              ? 'character-jump'
              : isSleepingInThisRoom
                ? 'anim-bed-breathe'
                : activeRoomAnim === 'happy'
                  ? 'pet-happy'
                  : 'pet-idle'
          }
        >
          <PetAvatar
            petId={gameState.petId}
            equipped={gameState.equipped}
            animation={isSleepingInThisRoom ? 'idle' : activeRoomAnim}
            thoughtIcon={
              isSleepingInThisRoom
                ? null
                : roomMood === 'hungry'
                  ? '🥙'
                  : roomMood === 'sleepy'
                    ? '💤'
                    : null
            }
            sizeClass="w-40 h-40 sm:w-44 sm:h-44"
            debugOverrides={debugOverrides}
          />
        </div>
      </div>

      {/* Capa de iluminación cálida global (encima de muebles y mascota, debajo del HUD) */}
      <div className="absolute inset-0 z-[25] pointer-events-none mix-blend-soft-light bg-gradient-to-b from-[#ffe9b8]/35 via-[#ffd59a]/15 to-[#d98a4e]/25" />
    </div>
  );
}
