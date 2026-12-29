import React, { useEffect, useRef, useState } from 'react';
import RoomStage from './RoomStage';
import BottomChestDrawer from './BottomChestDrawer';
import ArabicText from './common/ArabicText';
import { useLanguage } from '../context/LanguageContext';
import {
  FIRST_FLOOR_ROOM_IDS,
  ROOMS_CONFIG,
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
  const { nativeLang, showTranslit, showTranslation } = useLanguage();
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

      {/* Menú 3 (Capa 15): Selector colgante de las 4 habitaciones (esquina superior derecha) */}
      {(showVocabOverlay || isEditMode) && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ top: '5.2%', right: '1.5%', width: '48%' }}
          className="absolute z-[15] pointer-events-auto flex flex-col items-center select-none"
        >
          {/* Letrero colgante con 2 cuerdas */}
          <button
            type="button"
            onClick={() => handleStepRoom(1)}
            className="ui-press relative w-[92%] cursor-pointer bg-transparent border-0 p-0 block drop-shadow-[0_4px_8px_rgba(45,22,8,0.22)]"
            title={`${activeRoomConfig.nameAr} • ${nativeLang === 'en' ? activeRoomConfig.nameEn : activeRoomConfig.nameEs}`}
          >
            <img
              src="/assets/ui/cozy_hud/room_sign_plaque.png"
              alt={activeRoomConfig.nameAr}
              draggable={false}
              className="w-full h-auto block object-contain pointer-events-none select-none"
            />
            <div
              style={{ left: '5%', right: '5%', top: '51%', bottom: '4%' }}
              className="absolute flex flex-col items-center justify-center leading-none pointer-events-none"
            >
              <span
                dir="rtl"
                className="flex items-center justify-center gap-1 font-arabic font-extrabold text-[10px] sm:text-[11px] text-[#3B2314] leading-none truncate max-w-full"
              >
                <span>▾</span>
                <span>{activeRoomConfig.nameAr}</span>
                {showTranslation && (
                  <>
                    <span>•</span>
                    <span dir="ltr" className="font-display font-bold">
                      {nativeLang === 'en' ? activeRoomConfig.nameEn : activeRoomConfig.nameEs}
                    </span>
                  </>
                )}
              </span>
              {showTranslit && activeRoomConfig.translit && (
                <span
                  dir="ltr"
                  className="text-[7.5px] sm:text-[8px] font-semibold italic text-[#7A543E] leading-none truncate max-w-full mt-[1px]"
                >
                  {activeRoomConfig.translit}
                </span>
              )}
            </div>
          </button>

          {/* Cuerda horizontal con los 4 banderines (activo con clip metálico y brillo cálido) */}
          <div className="relative w-full -mt-0.5 drop-shadow-[0_4px_8px_rgba(45,22,8,0.22)]">
            <img
              src={`/assets/ui/cozy_hud/room_flags_${activeRoomId}.png`}
              alt=""
              draggable={false}
              className="w-full h-auto block object-contain pointer-events-none select-none"
            />
            {/* 4 áreas interactivas exactas alineadas a los 4 banderines (izq -> der: bedroom, living, kitchen, bathroom) */}
            <div
              dir="ltr"
              style={{ left: '7%', right: '7%', top: '8%', bottom: '4%' }}
              className="absolute grid grid-cols-4 gap-1"
            >
              {FIRST_FLOOR_ROOM_IDS.map((rId) => {
                const rCfg = ROOMS_CONFIG[rId];
                const label = `${rCfg.nameAr} • ${nativeLang === 'en' ? rCfg.nameEn : rCfg.nameEs}`;
                return (
                  <button
                    key={rId}
                    type="button"
                    onClick={() => {
                      sfx.click();
                      onSelectRoom?.(rId);
                    }}
                    aria-label={label}
                    title={label}
                    className="ui-press w-full h-full cursor-pointer bg-transparent border-0 rounded-b-lg"
                  />
                );
              })}
            </div>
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
