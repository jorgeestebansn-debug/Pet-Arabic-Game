import React, { useState } from 'react';
import { PETS } from '../data/pets';
import PetAvatar from './PetAvatar';
import RoomBackground from './RoomBackground';
import { HouseIcon } from './CozyIcons';
import { sfx } from '../services/sfxService';

export default function AdoptionScreen({ onAdopt }) {
  const [selectedPetId, setSelectedPetId] = useState('fox');
  const [petName, setPetName] = useState('سمسم');
  const [userGender, setUserGender] = useState('m');
  const [petGender, setPetGender] = useState('m');
  const [previewHat, setPreviewHat] = useState(false);

  const selectedPet = PETS.find((p) => p.id === selectedPetId) || PETS[0];

  const handleSelectPet = (pet) => {
    sfx.click();
    setSelectedPetId(pet.id);
    setPetName(petGender === 'f' ? pet.defaultNameF : pet.defaultNameM);
  };

  const handlePetGenderChange = (g) => {
    sfx.click();
    setPetGender(g);
    setPetName(g === 'f' ? selectedPet.defaultNameF : selectedPet.defaultNameM);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!petName.trim()) return;
    sfx.levelUp();
    onAdopt({
      petId: selectedPetId,
      petName: petName.trim(),
      userGender,
      petGender,
    });
  };

  const sampleArabic =
    petGender === 'm' && userGender === 'm'
      ? 'أهلاً! إزيك؟ أنا مبسوط أوي إني معاك!'
      : petGender === 'm' && userGender === 'f'
        ? 'أهلاً! إزيك؟ أنا مبسوط أوي إني معاكي!'
        : petGender === 'f' && userGender === 'm'
          ? 'أهلاً! إزيك؟ أنا مبسوطة أوي إني معاك!'
          : 'أهلاً! إزيك؟ أنا مبسوطة أوي إني معاكي!';

  return (
    <div className="phone-shell-outer">
      <form onSubmit={handleSubmit} className="phone-frame">
        <div className="absolute inset-0 z-0 opacity-90">
          <RoomBackground equippedRoom={{}} />
        </div>

        <div className="relative z-10 flex-1 min-h-0 flex flex-col p-3 gap-2.5">
          <header className="cozy-card px-3.5 py-2.5 flex items-center gap-3 shrink-0" dir="rtl">
            <HouseIcon className="w-10 h-10 shrink-0" />
            <div>
              <span className="text-[11px] font-arabic font-bold text-[#9c5a25] block">
                العامية المصرية
              </span>
              <h1 className="font-arabic font-extrabold text-base text-[#3d2314] leading-tight">
                اختار صاحبك الجديد
              </h1>
            </div>
          </header>

          <div className="flex-1 min-h-0 overflow-y-auto cozy-card p-3 space-y-3" dir="rtl">
            <div className="cozy-card-soft p-2.5 flex items-center gap-3">
              <div className="bg-gradient-to-b from-[#cdeaff] to-[#a6d6fa] border-2 border-[#c89f70] rounded-2xl p-1.5 shrink-0 flex flex-col items-center">
                <PetAvatar
                  petId={selectedPetId}
                  equipped={previewHat ? { head: 'tarboush' } : {}}
                  animation="happy"
                  sizeClass="w-20 h-20"
                />
                <button
                  type="button"
                  onClick={() => {
                    sfx.equip();
                    setPreviewHat((v) => !v);
                  }}
                  className="text-[10px] font-arabic font-bold bg-[#fff8eb] text-[#5a3214] px-2 py-0.5 rounded-full border border-[#c89f70] mt-0.5 cursor-pointer"
                >
                  {previewHat ? '🎩 بالطربوش' : '🎩 جرّب طربوش'}
                </button>
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <p className="font-arabic text-sm font-extrabold text-[#3d2314] leading-snug">
                  {sampleArabic}
                </p>
                <p className="font-arabic text-[11px] text-[#6d492f] leading-snug">
                  {selectedPet.personalityAr}
                </p>
              </div>
            </div>

            <div>
              <span className="font-arabic font-extrabold text-xs text-[#4a2810] block mb-1.5">
                ١. اختار حيوانك الأليف
              </span>

              <div className="grid grid-cols-3 gap-1.5">
                {PETS.map((pet) => {
                  const isSelected = pet.id === selectedPetId;
                  const speciesAr = petGender === 'f' ? pet.nameArF : pet.nameArM;
                  return (
                    <button
                      key={pet.id}
                      type="button"
                      onClick={() => handleSelectPet(pet)}
                      className={`p-1.5 rounded-2xl flex flex-col items-center border-2 transition cursor-pointer ${
                        isSelected
                          ? 'bg-gradient-to-b from-[#ffe688] to-[#ffd04d] border-[#cc8214] shadow-[0_3px_0_#b56f0c]'
                          : 'bg-[#fff9ee] border-[#dfc19a] hover:bg-[#f9ebd2]'
                      }`}
                    >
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

            <div>
              <label className="block font-arabic font-extrabold text-xs text-[#4a2810] mb-1">
                ٢. سمّيه إيه؟
              </label>
              <input
                type="text"
                required
                maxLength={18}
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
                placeholder="سمسم، بسبوسة..."
                className="w-full bg-[#fffaf2] border-2 border-[#c89f70] focus:border-[#d48817] rounded-xl outline-none px-3 py-1.5 text-[#3d2314] font-arabic font-bold text-sm"
              />
            </div>

            <div className="space-y-2">
              <div>
                <label className="block font-arabic font-extrabold text-xs text-[#4a2810] mb-1">
                  ٣. إنت مين؟ (عشان يكلمك صح)
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setUserGender('m');
                    }}
                    className={`cozy-btn font-arabic py-1.5 px-2 text-xs ${
                      userGender === 'm' ? 'cozy-btn-yellow' : ''
                    }`}
                  >
                    <div>🧑 ولد</div>
                    <div className="text-[10px] opacity-80">إنت / إزيك</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setUserGender('f');
                    }}
                    className={`cozy-btn font-arabic py-1.5 px-2 text-xs ${
                      userGender === 'f' ? 'cozy-btn-yellow' : ''
                    }`}
                  >
                    <div>👩 بنت</div>
                    <div className="text-[10px] opacity-80">إنتي / إزيك</div>
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-arabic font-extrabold text-xs text-[#4a2810] mb-1">
                  ٤. جنس صاحبك
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handlePetGenderChange('m')}
                    className={`cozy-btn font-arabic py-1.5 px-2 text-xs ${
                      petGender === 'm' ? 'cozy-btn-yellow' : ''
                    }`}
                  >
                    <div>🐾 ولد</div>
                    <div className="text-[10px] opacity-80">جعان / مبسوط</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePetGenderChange('f')}
                    className={`cozy-btn font-arabic py-1.5 px-2 text-xs ${
                      petGender === 'f' ? 'cozy-btn-yellow' : ''
                    }`}
                  >
                    <div>🎀 بنت</div>
                    <div className="text-[10px] opacity-80">جعانة / مبسوطة</div>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="cozy-btn cozy-btn-green w-full py-3 rounded-2xl text-sm font-arabic font-extrabold shrink-0"
          >
            يلا بينا يا {petName || '...'}! ✨
          </button>
        </div>
      </form>
    </div>
  );
}
