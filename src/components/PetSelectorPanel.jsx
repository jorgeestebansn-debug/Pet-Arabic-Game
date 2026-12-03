import React, { useState } from 'react';
import { PETS } from '../data/pets';
import PetAvatar from './PetAvatar';
import { sfx } from '../services/sfxService';

export default function PetSelectorPanel({
  gameState,
  onSelectPet,
  onClose,
}) {
  const [candidateId, setCandidateId] = useState(gameState.petId || 'fox');
  const [petName, setPetName] = useState(gameState.petName || 'سمسم');
  const [petGender, setPetGender] = useState(gameState.petGender || 'm');

  const candidatePet = PETS.find((p) => p.id === candidateId) || PETS[0];

  const isDefaultNameOfAnyPet = (name) => {
    return PETS.some((p) => p.defaultNameM === name || p.defaultNameF === name);
  };

  const handlePickSpecies = (pet) => {
    sfx.click();
    setCandidateId(pet.id);
    if (!petName.trim() || isDefaultNameOfAnyPet(petName.trim())) {
      setPetName(petGender === 'f' ? pet.defaultNameF : pet.defaultNameM);
    }
  };

  const handleGenderToggle = (g) => {
    sfx.click();
    setPetGender(g);
    if (!petName.trim() || isDefaultNameOfAnyPet(petName.trim())) {
      setPetName(g === 'f' ? candidatePet.defaultNameF : candidatePet.defaultNameM);
    }
  };

  const handleApply = (e) => {
    e.preventDefault();
    sfx.levelUp();
    onSelectPet({
      petId: candidateId,
      petName:
        petName.trim() ||
        (petGender === 'f' ? candidatePet.defaultNameF : candidatePet.defaultNameM),
      petGender,
    });
  };

  const speciesLabel = petGender === 'f' ? candidatePet.nameArF : candidatePet.nameArM;

  return (
    <form
      onSubmit={handleApply}
      className="flex-1 min-h-0 flex flex-col overflow-hidden"
      dir="rtl"
    >
      <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3">
        <div className="cozy-card-soft p-3 flex items-center gap-3">
          <div className="bg-gradient-to-b from-[#cdeaff] to-[#a6d6fa] border-2 border-[#c89f70] rounded-2xl p-1.5 shrink-0 flex flex-col items-center">
            <PetAvatar
              petId={candidateId}
              equipped={gameState.equipped}
              animation="happy"
              sizeClass="w-24 h-24"
            />
          </div>

          <div className="flex-1 min-w-0 space-y-1">
            <span className="font-arabic font-extrabold text-sm text-[#3d2314] block">
              {speciesLabel}
            </span>
            <span className="inline-block font-arabic text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#fff8eb] border border-[#c89f70] text-[#6e492e]">
              {candidatePet.bodyGroup === 'wide' ? 'جسم مدوّر' : 'جسم عادي'}
            </span>
            <p className="font-arabic text-[11px] text-[#5c3920] leading-snug">
              {candidatePet.personalityAr}
            </p>
          </div>
        </div>

        <div>
          <span className="font-arabic font-extrabold text-xs text-[#4a2810] block mb-1.5">
            اختار صاحبك (الهدوم بتتظبط لوحدها):
          </span>

          <div className="grid grid-cols-3 gap-1.5">
            {PETS.map((pet) => {
              const isSelected = pet.id === candidateId;
              const isCurrent = pet.id === gameState.petId;
              const speciesAr = petGender === 'f' ? pet.nameArF : pet.nameArM;

              return (
                <button
                  key={pet.id}
                  type="button"
                  onClick={() => handlePickSpecies(pet)}
                  className={`relative p-1.5 rounded-2xl flex flex-col items-center border-2 transition cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-b from-[#ffe688] to-[#ffd04d] border-[#cc8214] shadow-[0_3px_0_#b56f0c]'
                      : 'bg-[#fff9ee] border-[#dfc19a] hover:bg-[#f9ebd2]'
                  }`}
                >
                  {isCurrent && (
                    <span className="absolute top-1 left-1 bg-[#58c447] text-white font-arabic text-[9px] font-bold px-1.5 rounded-full">
                      الحالي
                    </span>
                  )}
                  <img
                    src={pet.sprite}
                    alt={speciesAr}
                    className="w-12 h-12 object-contain pixelated"
                  />
                  <span className="font-arabic text-xs text-[#3d2314] font-extrabold leading-tight mt-0.5">
                    {speciesAr}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="cozy-card-soft p-2.5 space-y-2">
          <div>
            <label className="block font-arabic font-extrabold text-[11px] text-[#4a2810] mb-1">
              اسم صاحبك
            </label>
            <input
              type="text"
              maxLength={18}
              value={petName}
              onChange={(e) => setPetName(e.target.value)}
              className="w-full bg-[#fffdf9] border-2 border-[#c89f70] focus:border-[#d48817] rounded-xl outline-none px-2.5 py-1.5 text-xs font-arabic font-bold text-[#3d2314]"
            />
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => handleGenderToggle('m')}
              className={`cozy-btn font-arabic py-1.5 text-xs ${
                petGender === 'm' ? 'cozy-btn-yellow' : ''
              }`}
            >
              🐾 ولد
            </button>
            <button
              type="button"
              onClick={() => handleGenderToggle('f')}
              className={`cozy-btn font-arabic py-1.5 text-xs ${
                petGender === 'f' ? 'cozy-btn-yellow' : ''
              }`}
            >
              🎀 بنت
            </button>
          </div>
        </div>
      </div>

      <div className="p-2.5 bg-[#f5dfc0] border-t-2 border-[#dfc19a] flex gap-2 shrink-0">
        {onClose && (
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onClose();
            }}
            className="cozy-btn font-arabic px-3 py-2 text-xs rounded-xl"
          >
            إلغاء
          </button>
        )}
        <button
          type="submit"
          className="cozy-btn cozy-btn-green font-arabic flex-1 py-2 text-xs rounded-xl font-extrabold"
        >
          ✓ تمام، خلّينا مع {petName.trim() || speciesLabel}
        </button>
      </div>
    </form>
  );
}
