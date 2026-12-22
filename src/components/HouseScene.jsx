import React, { useEffect, useRef, useState } from 'react';
import RoomStage from './RoomStage';
import BottomChestDrawer from './BottomChestDrawer';
import ArabicText from './common/ArabicText';
import {
  FIRST_FLOOR_ROOM_IDS,
  ROOMS_LIST,
  createDefaultFirstFloorRooms,
  getRoomConfig,
} from '../data/roomsConfig';
import { sfx } from '../services/sfxService';

const BED_UI_TEXT = {
  useBed: {
    ar: 'أنام شوية',
    translit: 'Anam shwayya',
    es: 'Usar la cama',
    en: 'Use bed',
  },
  makeBed: {
    ar: 'أروّق السرير',
    translit: "Arawwa' el-sereer",
    es: 'Ordenar la cama',
    en: 'Make the bed',
  },
  alreadyNeat: {
    ar: 'السرير متروق',
    translit: "El-sereer metrawwe'",
    es: 'Ya está tendida',
    en: 'Already made',
  },
  niceRoom: {
    ar: 'كده الأوضة أحلى!',
    translit: 'Keda el-ooda ahla!',
    es: '¡Así el cuarto se ve mejor!',
    en: 'The room looks nicer now!',
  },
};

function speakArabicEg(arabicText) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !arabicText) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(arabicText);
    utter.lang = 'ar-EG';
    utter.rate = 0.92;
    const voices = window.speechSynthesis.getVoices?.() || [];
    const arVoice =
      voices.find((v) => v.lang?.toLowerCase() === 'ar-eg') ||
      voices.find((v) => v.lang?.toLowerCase().startsWith('ar'));
    if (arVoice) utter.voice = arVoice;
    window.speechSynthesis.speak(utter);
  } catch {
    // ignore speech errors
  }
}

export default function HouseScene({
  gameState,
  bedStates = {},
  onSetBedState,
  onBedRestComplete,
  onMakeBedComplete,
  activeRoomAnim,
  roomMood,
  debugOverrides,
  isEditMode = false,
  editInitialTab = 'furniture',
  showVocabOverlay = true,
  onCloseEditMode,
  onEquipRoomSlot,
  onQuickBuyAndEquip,
  onApplyBackground,
  onEquipClothing,
  onPetTap,
  onSelectRoom,
}) {
  const rooms = gameState.houseRooms?.length
    ? gameState.houseRooms
    : createDefaultFirstFloorRooms();
  const activeRoomId = FIRST_FLOOR_ROOM_IDS.includes(gameState.activeRoomId)
    ? gameState.activeRoomId
    : 'bedroom';
  const activeRoomConfig = getRoomConfig(activeRoomId);
  const activeRoom =
    rooms.find((r) => r.id === activeRoomId) || {
      id: activeRoomConfig.id,
      nameAr: activeRoomConfig.nameAr,
      backgroundId: activeRoomConfig.defaultBackgroundId,
      slots: {},
    };

  // Ranura activa en modo edición (زينة)
  const [selectedSlotId, setSelectedSlotId] = useState(
    () => activeRoomConfig.slots[0]?.id || null
  );

  // Mini-tarjeta de vocabulario al tocar un mueble equipado
  const [activeVocabCard, setActiveVocabCard] = useState(null); // { slot, item }

  // Estados de interacción de camas (أنام شوية / أروّق السرير)
  const [sleepingBedKey, setSleepingBedKey] = useState(null);
  const [fluffingBedKey, setFluffingBedKey] = useState(null);
  const [sparkleBedKey, setSparkleBedKey] = useState(null);
  const [isPetJumping, setIsPetJumping] = useState(false);
  const [bedToast, setBedToast] = useState(null);
  const sleepTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const vocabTimerRef = useRef(null);

  useEffect(() => {
    setSelectedSlotId(activeRoomConfig.slots[0]?.id || null);
    setActiveVocabCard(null);
  }, [activeRoomId]);

  useEffect(() => {
    if (isEditMode || !showVocabOverlay) {
      setActiveVocabCard(null);
    }
  }, [isEditMode, showVocabOverlay]);

  useEffect(() => {
    return () => {
      if (sleepTimerRef.current) clearTimeout(sleepTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (vocabTimerRef.current) clearTimeout(vocabTimerRef.current);
    };
  }, []);

  const wakeUpFromBed = (bedKey) => {
    if (sleepTimerRef.current) {
      clearTimeout(sleepTimerRef.current);
      sleepTimerRef.current = null;
    }
    setSleepingBedKey(null);
    onBedRestComplete?.(bedKey);
    sfx.correct();
    setIsPetJumping(true);
    setTimeout(() => setIsPetJumping(false), 520);
  };

  const handleUseBed = (bedKey) => {
    if (sleepingBedKey) return;
    sfx.click();
    speakArabicEg(BED_UI_TEXT.useBed.ar);
    setActiveVocabCard(null);
    setSleepingBedKey(bedKey);
    onSetBedState?.(bedKey, 'sleeping');
    if (sleepTimerRef.current) clearTimeout(sleepTimerRef.current);
    sleepTimerRef.current = setTimeout(() => {
      wakeUpFromBed(bedKey);
    }, 2500);
  };

  const handleMakeBed = (bedKey) => {
    const currentState = bedStates[bedKey] || 'neat';
    if (currentState !== 'messy') return;
    sfx.click();
    speakArabicEg(BED_UI_TEXT.makeBed.ar);
    setActiveVocabCard(null);
    setFluffingBedKey(bedKey);
    setSparkleBedKey(bedKey);

    setTimeout(() => {
      const res = onMakeBedComplete?.(bedKey);
      sfx.correct();
      setBedToast({
        ...BED_UI_TEXT.niceRoom,
        awardedXp: Boolean(res?.awardedXp),
      });
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => setBedToast(null), 2600);
    }, 210);

    setTimeout(() => setFluffingBedKey(null), 440);
    setTimeout(() => setSparkleBedKey(null), 620);
  };

  const handleTapEquippedSlot = (slot, item) => {
    const bedKey = `${activeRoomId}:${slot.id}`;
    if (slot.isBedSlot && sleepingBedKey === bedKey) {
      wakeUpFromBed(bedKey);
      return;
    }
    sfx.click();
    speakArabicEg(item.nameAr);
    setActiveVocabCard({ slot, item });
    if (vocabTimerRef.current) clearTimeout(vocabTimerRef.current);
    if (!slot.isBedSlot) {
      vocabTimerRef.current = setTimeout(() => setActiveVocabCard(null), 4500);
    }
  };

  const handleStepRoom = (delta) => {
    sfx.click();
    const idx = FIRST_FLOOR_ROOM_IDS.indexOf(activeRoomId);
    const nextIdx = (idx + delta + FIRST_FLOOR_ROOM_IDS.length) % FIRST_FLOOR_ROOM_IDS.length;
    onSelectRoom?.(FIRST_FLOOR_ROOM_IDS[nextIdx]);
  };

  return (
    <>
      <div className="absolute inset-0 z-0 overflow-hidden select-none bg-[#2B1B12]">
        {/* Escena fija estática con 6 ranuras */}
        <RoomStage
          roomConfig={activeRoomConfig}
          roomData={activeRoom}
          gameState={gameState}
          activeRoomAnim={activeRoomAnim}
          roomMood={roomMood}
          debugOverrides={debugOverrides}
          isEditMode={isEditMode}
          selectedSlotId={selectedSlotId}
          selectedVocabSlotId={activeVocabCard?.slot?.id || null}
          bedStates={bedStates}
          sleepingBedKey={sleepingBedKey}
          fluffingBedKey={fluffingBedKey}
          sparkleBedKey={sparkleBedKey}
          isPetJumping={isPetJumping}
          onTapEquippedSlot={handleTapEquippedSlot}
          onSelectEditSlot={(slotId) => {
            sfx.click();
            setSelectedSlotId(slotId);
          }}
          onTapBackground={() => {
            if (sleepingBedKey) {
              wakeUpFromBed(sleepingBedKey);
              return;
            }
            if (activeVocabCard) {
              setActiveVocabCard(null);
            }
          }}
          onPetTap={() => {
            if (sleepingBedKey) {
              wakeUpFromBed(sleepingBedKey);
              return;
            }
            setActiveVocabCard(null);
            onPetTap?.();
          }}
        />
      </div>

      {/* Selector compacto de las 4 habitaciones del primer piso (esquina superior derecha) */}
      {(showVocabOverlay || isEditMode) && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ top: '76px', right: '10px' }}
          className="absolute z-[18] pointer-events-auto flex flex-col gap-1 w-[138px] p-1.5 rounded-2xl bg-[#FFF6E0]/95 border-2 border-[#8A5A2B] shadow-[0_6px_14px_rgba(45,22,8,0.28)] select-none"
          dir="rtl"
        >
        <div className="grid grid-cols-2 gap-1">
          {ROOMS_LIST.map((rCfg) => {
            const isCurrent = rCfg.id === activeRoomId;
            return (
              <button
                key={rCfg.id}
                type="button"
                onClick={() => {
                  sfx.click();
                  onSelectRoom?.(rCfg.id);
                }}
                className={`ui-press flex flex-col items-center justify-center rounded-xl py-1 px-0.5 border text-center cursor-pointer transition-colors ${
                  isCurrent
                    ? 'bg-gradient-to-b from-[#ffe066] to-[#f5b82e] border-[#8A5A2B] text-[#3d2314] shadow-sm'
                    : 'bg-[#fffaf0] border-[#dfc19a] text-[#6e492e] hover:bg-[#fff0d0]'
                }`}
                title={`${rCfg.nameAr} • ${rCfg.nameEs}`}
              >
                <span className="text-sm leading-none">{rCfg.icon}</span>
                <span className="font-arabic font-black text-[9px] leading-tight mt-0.5 truncate max-w-full">
                  {rCfg.nameAr}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-1 px-0.5 pt-0.5 border-t border-[#e8cfa9]">
          <button
            type="button"
            onClick={() => handleStepRoom(-1)}
            aria-label="الغرفة السابقة"
            className="ui-press w-5 h-5 rounded-full bg-[#fffaf0] border border-[#c49766] text-[#4a2810] text-[10px] font-black flex items-center justify-center cursor-pointer"
          >
            ›
          </button>
          <span className="font-arabic font-black text-[9.5px] text-[#3d2314] truncate">
            {activeRoomConfig.icon} {activeRoomConfig.nameAr}
          </span>
          <button
            type="button"
            onClick={() => handleStepRoom(1)}
            aria-label="الغرفة التالية"
            className="ui-press w-5 h-5 rounded-full bg-[#fffaf0] border border-[#c49766] text-[#4a2810] text-[10px] font-black flex items-center justify-center cursor-pointer"
          >
            ‹
          </button>
        </div>
      </div>
      )}

      {/* Mini-tarjeta de vocabulario (y controles de cama si aplica) al tocar un mueble equipado */}
      {showVocabOverlay && activeVocabCard && !isEditMode && (
        <div
          dir="rtl"
          onClick={(e) => e.stopPropagation()}
          className="absolute top-[35%] left-1/2 -translate-x-1/2 z-[19] w-[246px] rounded-2xl bg-[#FFF8EB]/98 border-[2.5px] border-[#8A5A2B] shadow-[0_10px_24px_rgba(45,22,8,0.34)] p-2.5 flex flex-col gap-2 pointer-events-auto animate-fade-in-bounce select-none"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="px-1.5 py-0.5 rounded-full bg-[#faecd5] border border-[#dfc19a] text-[9px] font-arabic font-black text-[#7B4B28] shrink-0">
                {activeVocabCard.slot.icon} {activeVocabCard.slot.labelAr}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => speakArabicEg(activeVocabCard.item.nameAr)}
                aria-label="اسمع"
                className="ui-press w-7 h-7 rounded-full bg-[#ffe8b3] border border-[#c89d54] flex items-center justify-center text-xs cursor-pointer"
              >
                🔊
              </button>
              <button
                type="button"
                onClick={() => setActiveVocabCard(null)}
                aria-label="إغلاق"
                className="ui-press w-6 h-6 rounded-full bg-[#f5e3c6] border border-[#c49766] text-[#4a2810] text-[10px] font-black flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>

          <ArabicText
            ar={activeVocabCard.item.nameAr}
            translit={activeVocabCard.item.translit || activeVocabCard.slot.translit}
            es={activeVocabCard.item.nameEs || activeVocabCard.slot.labelEs}
            en={activeVocabCard.item.nameEn || activeVocabCard.slot.labelEn}
            variant="card"
          />

          {/* Acciones interactivas de la cama (أنام شوية / أروّق السرير) */}
          {activeVocabCard.slot.isBedSlot && activeVocabCard.item.messySprite && (() => {
            const bedKey = `${activeRoomId}:${activeVocabCard.slot.id}`;
            const bedState = bedStates[bedKey] || 'neat';
            const isMessy = bedState === 'messy';
            const makeOpt = isMessy ? BED_UI_TEXT.makeBed : BED_UI_TEXT.alreadyNeat;
            return (
              <div className="flex flex-col gap-1.5 pt-1 border-t border-[#e8cfa9]">
                {!sleepingBedKey && (
                  <div className="flex items-center gap-1.5 rounded-xl bg-gradient-to-b from-[#fff2cc] to-[#ffe19c] border border-[#c88d3a] px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() => handleUseBed(bedKey)}
                      className="flex-1 text-right leading-tight cursor-pointer"
                    >
                      <ArabicText
                        ar={`🛏️ ${BED_UI_TEXT.useBed.ar}`}
                        translit={BED_UI_TEXT.useBed.translit}
                        es={BED_UI_TEXT.useBed.es}
                        en={BED_UI_TEXT.useBed.en}
                        variant="button"
                        className="items-start text-right"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => speakArabicEg(BED_UI_TEXT.useBed.ar)}
                      aria-label="اسمع"
                      className="shrink-0 w-6 h-6 rounded-full bg-[#FFF8EB] border border-[#c88d3a] flex items-center justify-center text-[11px] cursor-pointer"
                    >
                      🔊
                    </button>
                  </div>
                )}

                <div
                  className={`flex items-center gap-1.5 rounded-xl border px-2 py-1.5 ${
                    isMessy
                      ? 'bg-gradient-to-b from-[#e8f9e5] to-[#ccf0c7] border-[#4d9c48]'
                      : 'bg-[#f4ecdf] border-[#d6c2a8] opacity-75'
                  }`}
                >
                  <button
                    type="button"
                    disabled={!isMessy}
                    onClick={() => handleMakeBed(bedKey)}
                    className={`flex-1 text-right leading-tight ${
                      isMessy ? 'cursor-pointer' : 'cursor-not-allowed'
                    }`}
                  >
                    <ArabicText
                      ar={`${isMessy ? '✨' : '✓'} ${makeOpt.ar}`}
                      translit={makeOpt.translit}
                      es={makeOpt.es}
                      en={makeOpt.en}
                      variant="button"
                      className="items-start text-right"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => speakArabicEg(makeOpt.ar)}
                    aria-label="اسمع"
                    className="shrink-0 w-6 h-6 rounded-full bg-[#FFF8EB] border border-[#c49766] flex items-center justify-center text-[11px] cursor-pointer"
                  >
                    🔊
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Aviso flotante al terminar de ordenar la cama */}
      {bedToast && (
        <div
          dir="rtl"
          className="pointer-events-none absolute top-[18%] left-1/2 -translate-x-1/2 z-[35] px-3.5 py-2 rounded-2xl bg-[#FFF8EB]/95 border-2 border-[#4d9c48] shadow-[0_8px_20px_rgba(45,22,8,0.28)] text-center"
        >
          <div className="font-arabic font-black text-sm text-[#2d5a27]">
            ✨ {bedToast.ar}
            {bedToast.awardedXp && (
              <span className="mr-1.5 px-1.5 py-0.5 rounded-full bg-[#ffd04d] text-[#3d2314] text-[10px] font-black">
                +5 XP
              </span>
            )}
          </div>
          <div className="text-[10px] font-bold text-[#7B4B28] italic">
            {bedToast.translit}
          </div>
          <div className="text-[10px] font-semibold text-[#5e3c23]">
            {bedToast.es} · {bedToast.en}
          </div>
        </div>
      )}

      {/* Bandeja inferior de decoración por ranuras fijas y ropa (sin drag & drop) */}
      {isEditMode && (
        <BottomChestDrawer
          gameState={gameState}
          activeRoom={activeRoom}
          roomConfig={activeRoomConfig}
          selectedSlotId={selectedSlotId}
          onSelectSlot={setSelectedSlotId}
          initialTab={editInitialTab}
          onEquipRoomSlot={onEquipRoomSlot}
          onQuickBuyAndEquip={onQuickBuyAndEquip}
          onApplyBackground={(bgId) => onApplyBackground?.(activeRoom.id, bgId)}
          onEquipClothing={onEquipClothing}
          onClose={onCloseEditMode}
        />
      )}
    </>
  );
}
