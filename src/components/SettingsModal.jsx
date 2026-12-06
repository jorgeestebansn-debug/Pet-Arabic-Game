import React, { useState } from 'react';
import { PETS } from '../data/pets';
import { sfx } from '../services/sfxService';

export default function SettingsModal({
  gameState,
  onUpdateState,
  onResetGame,
  onClose,
}) {
  const [petName, setPetName] = useState(gameState.petName);
  const [petId, setPetId] = useState(gameState.petId);
  const [userGender, setUserGender] = useState(gameState.userGender);
  const [petGender, setPetGender] = useState(gameState.petGender);
  const [sfxEnabled, setSfxEnabled] = useState(gameState.settings?.sfxEnabled ?? true);
  const [studyLanguage, setStudyLanguage] = useState(gameState.settings?.studyLanguage || 'es');
  const [showTranslit, setShowTranslit] = useState(gameState.settings?.showTranslit ?? true);
  const [showTranslation, setShowTranslation] = useState(gameState.settings?.showTranslation ?? true);
  const [llmProvider, setLlmProvider] = useState(gameState.settings?.llmProvider || 'gemini');
  const [llmApiKey, setLlmApiKey] = useState(gameState.settings?.llmApiKey || '');
  const [llmModel, setLlmModel] = useState(
    gameState.settings?.llmModel || 'gemini-2.5-flash'
  );
  const [confirmReset, setConfirmReset] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    sfx.setEnabled(sfxEnabled);
    sfx.correct();
    onUpdateState({
      petName: petName.trim() || gameState.petName,
      petId,
      userGender,
      petGender,
      settings: {
        ...gameState.settings,
        sfxEnabled,
        studyLanguage,
        showTranslit,
        showTranslation,
        llmProvider,
        llmApiKey: llmApiKey.trim(),
        llmModel:
          llmModel.trim() || (llmProvider === 'gemini' ? 'gemini-2.5-flash' : 'gpt-4o-mini'),
      },
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2000);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col cozy-card overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#f5dfc0] border-b-2 border-[#dfc19a] shrink-0" dir="rtl">
        <h2 className="font-arabic font-extrabold text-sm text-[#3d2314]">
          ⚙️ الإعدادات
        </h2>
        <button
          type="button"
          onClick={() => {
            sfx.click();
            onClose();
          }}
          className="cozy-btn font-arabic px-2.5 py-1 text-xs rounded-xl"
        >
          ✕ رجوع
        </button>
      </div>

      <form onSubmit={handleSave} className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3" dir="rtl">
        <div className="space-y-2.5 cozy-card-soft p-3">
          <h3 className="font-arabic font-extrabold text-xs text-[#4a2810]">
            بيانات صاحبك والنوع
          </h3>

          <div>
            <label className="block font-arabic text-[11px] font-bold text-[#5c3920] mb-1">
              اسم صاحبك
            </label>
            <input
              type="text"
              maxLength={18}
              value={petName}
              onChange={(e) => setPetName(e.target.value)}
              className="w-full bg-[#fffdf9] border-2 border-[#c89f70] rounded-xl px-3 py-1.5 text-xs font-arabic font-bold text-[#3d2314]"
            />
          </div>

          <div>
            <label className="block font-arabic text-[11px] font-bold text-[#5c3920] mb-1">
              النوع
            </label>
            <select
              value={petId}
              onChange={(e) => setPetId(e.target.value)}
              className="w-full bg-[#fffdf9] border-2 border-[#c89f70] rounded-xl px-3 py-1.5 text-xs font-arabic font-bold text-[#3d2314]"
            >
              {PETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {petGender === 'f' ? p.nameArF : p.nameArM}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-arabic text-[11px] font-bold text-[#5c3920] mb-1">
              🌍 لغة الشرح والترجمة
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setStudyLanguage('es');
                  onUpdateState({
                    settings: { ...gameState.settings, studyLanguage: 'es' },
                  });
                }}
                className={`cozy-btn py-1.5 text-xs font-bold ${
                  studyLanguage === 'es' ? 'cozy-btn-yellow' : ''
                }`}
              >
                🇪🇸 Español / عربي
              </button>
              <button
                type="button"
                onClick={() => {
                  setStudyLanguage('en');
                  onUpdateState({
                    settings: { ...gameState.settings, studyLanguage: 'en' },
                  });
                }}
                className={`cozy-btn py-1.5 text-xs font-bold ${
                  studyLanguage === 'en' ? 'cozy-btn-yellow' : ''
                }`}
              >
                🇬🇧 English / عربي
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 mt-2">
              <button
                type="button"
                onClick={() => {
                  const next = !showTranslit;
                  setShowTranslit(next);
                  onUpdateState({
                    settings: { ...gameState.settings, showTranslit: next },
                  });
                }}
                className={`cozy-btn py-1 px-2 text-[11px] font-bold ${
                  showTranslit ? 'cozy-btn-yellow' : ''
                }`}
              >
                {showTranslit ? '✅' : '⬜'} النطق (Translit)
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !showTranslation;
                  setShowTranslation(next);
                  onUpdateState({
                    settings: { ...gameState.settings, showTranslation: next },
                  });
                }}
                className={`cozy-btn py-1 px-2 text-[11px] font-bold ${
                  showTranslation ? 'cozy-btn-yellow' : ''
                }`}
              >
                {showTranslation ? '✅' : '⬜'} الترجمة ({studyLanguage === 'en' ? 'EN' : 'ES'})
              </button>
            </div>
          </div>

          <div>
            <label className="block font-arabic text-[11px] font-bold text-[#5c3920] mb-1">
              إنت مين؟
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setUserGender('m')}
                className={`cozy-btn font-arabic py-1.5 text-xs ${
                  userGender === 'm' ? 'cozy-btn-yellow' : ''
                }`}
              >
                🧑 ولد (إزيك)
              </button>
              <button
                type="button"
                onClick={() => setUserGender('f')}
                className={`cozy-btn font-arabic py-1.5 text-xs ${
                  userGender === 'f' ? 'cozy-btn-yellow' : ''
                }`}
              >
                👩 بنت (إزيك)
              </button>
            </div>
          </div>

          <div>
            <label className="block font-arabic text-[11px] font-bold text-[#5c3920] mb-1">
              جنس صاحبك
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setPetGender('m')}
                className={`cozy-btn font-arabic py-1.5 text-xs ${
                  petGender === 'm' ? 'cozy-btn-yellow' : ''
                }`}
              >
                🐾 ولد
              </button>
              <button
                type="button"
                onClick={() => setPetGender('f')}
                className={`cozy-btn font-arabic py-1.5 text-xs ${
                  petGender === 'f' ? 'cozy-btn-yellow' : ''
                }`}
              >
                🎀 بنت
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#dfc19a]">
            <span className="font-arabic text-xs font-bold text-[#3d2314]">أصوات اللعبة</span>
            <button
              type="button"
              onClick={() => setSfxEnabled((v) => !v)}
              className={`cozy-btn font-arabic px-3 py-1 text-xs rounded-full ${
                sfxEnabled ? 'cozy-btn-green' : ''
              }`}
            >
              {sfxEnabled ? '🔊 شغالة' : '🔇 مكتومة'}
            </button>
          </div>
        </div>

        <div className="space-y-2.5 cozy-card-soft p-3">
          <h3 className="font-arabic font-extrabold text-xs text-[#4a2810]">
            توصيل ذكاء اصطناعي (اختياري)
          </h3>

          <select
            value={llmProvider}
            onChange={(e) => {
              const p = e.target.value;
              setLlmProvider(p);
              setLlmModel(p === 'gemini' ? 'gemini-2.5-flash' : 'gpt-4o-mini');
            }}
            className="w-full bg-[#fffdf9] border-2 border-[#c89f70] rounded-xl px-3 py-1.5 text-xs font-bold text-[#3d2314]"
          >
            <option value="gemini">Google Gemini API</option>
            <option value="openai">OpenAI Compatible API</option>
          </select>

          <input
            type="password"
            value={llmApiKey}
            onChange={(e) => setLlmApiKey(e.target.value)}
            placeholder="API Key"
            dir="ltr"
            className="w-full bg-[#fffdf9] border-2 border-[#c89f70] rounded-xl px-3 py-1.5 text-xs text-[#3d2314]"
          />

          <input
            type="text"
            value={llmModel}
            onChange={(e) => setLlmModel(e.target.value)}
            placeholder="Model"
            dir="ltr"
            className="w-full bg-[#fffdf9] border-2 border-[#c89f70] rounded-xl px-3 py-1.5 text-xs text-[#3d2314]"
          />
        </div>

        {savedBanner && (
          <div className="bg-[#dcfce7] border-2 border-[#4ade80] text-[#14532d] rounded-xl text-xs font-arabic font-bold px-3 py-1.5 text-center">
            ✓ تم الحفظ!
          </div>
        )}

        <button
          type="submit"
          className="cozy-btn cozy-btn-green font-arabic w-full py-2.5 text-xs rounded-2xl"
        >
          💾 حفظ التغييرات
        </button>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="w-full text-xs font-arabic font-bold text-[#b91c1c] underline py-1 cursor-pointer"
          >
            ابدأ اللعبة من جديد
          </button>
        ) : (
          <div className="flex items-center gap-2 bg-[#fee2e2] border-2 border-[#f87171] rounded-2xl p-2.5">
            <span className="text-xs font-arabic font-bold text-[#991b1b] flex-1">
              متأكد تمسح كل حاجة؟
            </span>
            <button
              type="button"
              onClick={onResetGame}
              className="cozy-btn cozy-btn-coral font-arabic px-3 py-1 text-xs rounded-xl"
            >
              أيوه
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="cozy-btn font-arabic px-3 py-1 text-xs rounded-xl"
            >
              لأ
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
