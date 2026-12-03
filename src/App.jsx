import React, { useEffect, useMemo, useState } from 'react';
import {
  PET_REACTIONS,
  ROOM_STATUS_LINES,
  getPetById,
  getVariantKey,
} from './data/pets';
import {
  calculateLevelFromXp,
  loadGameState,
  resetGameState,
  saveGameState,
} from './utils/storage';
import { isRoomDecorCategory } from './data/shopItems';
import AdoptionScreen from './components/AdoptionScreen';
import HudBar from './components/HudBar';
import RoomBackground from './components/RoomBackground';
import PetAvatar from './components/PetAvatar';
import VoicePracticeBar from './components/VoicePracticeBar';
import FeedPanel from './components/FeedPanel';
import PetSelectorPanel from './components/PetSelectorPanel';
import ShopModal from './components/ShopModal';
import WardrobeModal from './components/WardrobeModal';
import MissionsModal from './components/MissionsModal';
import FreeChatModal from './components/FreeChatModal';
import SettingsModal from './components/SettingsModal';
import DebugCalibrationPanel from './components/DebugCalibrationPanel';
import {
  ChatBubbleIcon,
  ChestIcon,
  HouseIcon,
  MissionsBoardIcon,
  PawIcon,
  ShopAwningIcon,
  SproutIcon,
} from './components/CozyIcons';
import { audioService } from './services/audioService';
import { sfx } from './services/sfxService';
import { loadCloudSave, syncCloudSave } from './services/supabaseService';

export default function App() {
  const [gameState, setGameState] = useState(() => loadGameState());
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'decor' | 'pet' | 'inventory' | 'missions' | 'shop' | 'chat' | 'settings'
  const [shopInitialCategory, setShopInitialCategory] = useState('window');
  const [petSubTab, setPetSubTab] = useState('care'); // 'care' | 'switch' | 'chat'
  const [chatInitialQuestion, setChatInitialQuestion] = useState('');

  const [showRoomBubble, setShowRoomBubble] = useState(false);
  const [roomOverrideLine, setRoomOverrideLine] = useState(null);
  const [roomTempAnim, setRoomTempAnim] = useState(null);
  const [levelUpBanner, setLevelUpBanner] = useState(null);
  const [debugOverrides, setDebugOverrides] = useState({});
  const isDebugMode =
    typeof window !== 'undefined' && window.location.search.includes('debug=true');

  useEffect(() => {
    let active = true;
    loadCloudSave().then((cloudState) => {
      if (!active || !cloudState) return;
      setGameState((prev) => {
        const prevScore = (prev.xp || 0) + (prev.learnedVocab?.length || 0) * 10;
        const cloudScore = (cloudState.xp || 0) + (cloudState.learnedVocab?.length || 0) * 10;
        if (cloudScore > prevScore || (!prev.adopted && cloudState.adopted)) {
          return { ...prev, ...cloudState };
        }
        return prev;
      });
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    sfx.setEnabled(gameState.settings?.sfxEnabled ?? true);
    audioService.setMuted(Boolean(gameState.settings?.voiceMuted));
    saveGameState(gameState);

    const timer = setTimeout(() => {
      syncCloudSave(gameState);
    }, 1200);
    return () => clearTimeout(timer);
  }, [gameState]);

  const petSpecies = useMemo(() => getPetById(gameState.petId), [gameState.petId]);
  const variantKey = getVariantKey(gameState.petGender, gameState.userGender);

  const roomMood = useMemo(() => {
    const { hunger, happiness, energy } = gameState.stats;
    if (hunger < 40) return 'hungry';
    if (energy < 40) return 'sleepy';
    if (happiness < 45) return 'bored';
    return 'happy';
  }, [gameState.stats]);

  const activeRoomDialogue = useMemo(() => {
    if (roomOverrideLine) return roomOverrideLine;
    const group = ROOM_STATUS_LINES[roomMood] || ROOM_STATUS_LINES.happy;
    return group[variantKey] || group.pet_m_user_m;
  }, [roomMood, roomOverrideLine, variantKey]);

  const activeRoomAnim = useMemo(() => {
    if (roomTempAnim) return roomTempAnim;
    if (roomMood === 'hungry' || roomMood === 'sleepy' || roomMood === 'bored') return 'sad';
    return 'idle';
  }, [roomMood, roomTempAnim]);

  const hasAnyDecor = useMemo(() => {
    const eq = gameState.equippedRoom || {};
    return Object.values(eq).some(Boolean);
  }, [gameState.equippedRoom]);

  const triggerTemporaryReaction = (reactionType, anim = 'happy') => {
    const table = PET_REACTIONS[reactionType];
    if (!table) return;
    const line = table[variantKey] || table.pet_m_user_m;
    setRoomOverrideLine(line);
    setRoomTempAnim(anim);
    setShowRoomBubble(true);
    audioService.playDialogue({ arabic: line.arabic, rate: 1.0 });

    setTimeout(() => {
      setRoomTempAnim(null);
    }, 2600);
  };

  const openTutorChatWith = (questionText = '') => {
    sfx.click();
    setChatInitialQuestion(questionText);
    setActiveTab('chat');
  };

  const handleAdopt = ({ petId, petName, userGender, petGender }) => {
    setGameState((prev) => ({
      ...prev,
      adopted: true,
      petId,
      petName,
      userGender,
      petGender,
    }));
    const greetGroup = ROOM_STATUS_LINES.happy;
    const vk = getVariantKey(petGender, userGender);
    const greet = greetGroup[vk] || greetGroup.pet_m_user_m;
    setTimeout(() => {
      audioService.playDialogue({ arabic: greet.arabic, rate: 1.0 });
    }, 250);
  };

  const applyXpAndCoins = (prev, addCoins = 0, addXp = 0, extra = {}) => {
    const nextXp = prev.xp + addXp;
    const nextLevel = Math.max(prev.level, calculateLevelFromXp(nextXp));
    if (nextLevel > prev.level) {
      sfx.levelUp();
      setLevelUpBanner(nextLevel);
      setTimeout(() => setLevelUpBanner(null), 4000);
    }
    return {
      ...prev,
      ...extra,
      coins: prev.coins + addCoins,
      xp: nextXp,
      level: nextLevel,
    };
  };

  const handleBuyItem = (item) => {
    if (gameState.coins < item.price) return;
    sfx.coin();

    if (item.category === 'food') {
      setGameState((prev) => ({
        ...prev,
        coins: prev.coins - item.price,
        foodInventory: {
          ...prev.foodInventory,
          [item.id]: (prev.foodInventory?.[item.id] || 0) + 1,
        },
      }));
      triggerTemporaryReaction('buy', 'happy');
    } else if (isRoomDecorCategory(item.category)) {
      setGameState((prev) => ({
        ...prev,
        coins: prev.coins - item.price,
        ownedItems: Array.from(new Set([...prev.ownedItems, item.id])),
        equippedRoom: {
          ...(prev.equippedRoom || {}),
          [item.category]: item.id,
        },
        stats: {
          ...prev.stats,
          happiness: Math.min(100, prev.stats.happiness + 10),
        },
      }));
      triggerTemporaryReaction('decorate', 'happy');
    } else {
      setGameState((prev) => ({
        ...prev,
        coins: prev.coins - item.price,
        ownedItems: Array.from(new Set([...prev.ownedItems, item.id])),
        equipped: {
          ...prev.equipped,
          [item.category]: item.id,
        },
        stats: {
          ...prev.stats,
          happiness: Math.min(100, prev.stats.happiness + 8),
        },
      }));
      triggerTemporaryReaction('buy', 'happy');
    }
  };

  const handleEquipItem = (item) => {
    sfx.equip();
    if (isRoomDecorCategory(item.category)) {
      setGameState((prev) => {
        const currentInSlot = prev.equippedRoom?.[item.category];
        return {
          ...prev,
          equippedRoom: {
            ...(prev.equippedRoom || {}),
            [item.category]: currentInSlot === item.id ? null : item.id,
          },
        };
      });
      triggerTemporaryReaction('decorate', 'happy');
      return;
    }

    setGameState((prev) => {
      const currentInSlot = prev.equipped?.[item.category];
      return {
        ...prev,
        equipped: {
          ...prev.equipped,
          [item.category]: currentInSlot === item.id ? null : item.id,
        },
      };
    });
    triggerTemporaryReaction('equip', 'happy');
  };

  const handleFeedPet = (food) => {
    const currentQty = gameState.foodInventory?.[food.id] || 0;
    if (currentQty <= 0) return;

    sfx.eat();
    setGameState((prev) =>
      applyXpAndCoins(prev, 0, 8, {
        foodInventory: {
          ...prev.foodInventory,
          [food.id]: currentQty - 1,
        },
        stats: {
          hunger: Math.min(100, prev.stats.hunger + (food.hungerGain || 20)),
          energy: Math.min(100, prev.stats.energy + (food.energyGain || 10)),
          happiness: Math.min(100, prev.stats.happiness + (food.happinessGain || 8)),
        },
      })
    );
    triggerTemporaryReaction('eat', 'eating');
  };

  const handleMissionComplete = ({ missionId, coinsEarned, xpEarned }) => {
    setGameState((prev) =>
      applyXpAndCoins(prev, coinsEarned, xpEarned, {
        completedMissions: Array.from(new Set([...prev.completedMissions, missionId])),
        stats: {
          hunger: Math.max(15, prev.stats.hunger - 6),
          energy: Math.max(15, prev.stats.energy - 5),
          happiness: Math.min(100, prev.stats.happiness + 14),
        },
      })
    );
  };

  const handleLearnVocabWords = (wordIds = [], bonusCoins = 0, bonusXp = 0) => {
    setGameState((prev) =>
      applyXpAndCoins(prev, bonusCoins, bonusXp, {
        learnedVocab: Array.from(new Set([...(prev.learnedVocab || []), ...wordIds])),
        stats: {
          ...prev.stats,
          happiness: Math.min(100, prev.stats.happiness + 4),
        },
      })
    );
  };

  const handleRewardChatTurn = () => {
    setGameState((prev) =>
      applyXpAndCoins(prev, 5, 10, {
        stats: {
          ...prev.stats,
          happiness: Math.min(100, prev.stats.happiness + 4),
        },
      })
    );
  };

  const handleUpdateVisualAids = (nextAids) => {
    setGameState((prev) => ({
      ...prev,
      visualAids: nextAids,
    }));
  };

  const handleResetGame = () => {
    audioService.stopPlayback();
    const fresh = resetGameState();
    setGameState(fresh);
    setActiveTab('home');
  };

  const handleSwitchPet = ({ petId, petName, petGender }) => {
    setGameState((prev) => ({
      ...prev,
      petId,
      petName,
      petGender,
    }));
    const vk = getVariantKey(petGender, gameState.userGender);
    const greet = ROOM_STATUS_LINES.happy[vk] || ROOM_STATUS_LINES.happy.pet_m_user_m;
    setRoomOverrideLine(null);
    setRoomTempAnim('happy');
    setShowRoomBubble(true);
    setActiveTab('home');
    audioService.playDialogue({ arabic: greet.arabic, rate: 1.0 });
    setTimeout(() => setRoomTempAnim(null), 2400);
  };

  if (!gameState.adopted) {
    return <AdoptionScreen onAdopt={handleAdopt} />;
  }

  const dockTabs = [
    { id: 'home', label: 'البيت', Icon: HouseIcon },
    { id: 'decor', label: 'زينة', Icon: SproutIcon },
    { id: 'pet', label: 'صحبي', Icon: PawIcon },
    { id: 'inventory', label: 'دولابي', Icon: ChestIcon },
  ];

  return (
    <div className="phone-shell-outer">
      <div className="phone-frame">
        <div className="absolute inset-0 z-0">
          <RoomBackground equippedRoom={gameState.equippedRoom} />
        </div>

        <HudBar
          gameState={gameState}
          petSpecies={petSpecies}
          onOpenSettings={() => setActiveTab('settings')}
          onToggleVoiceMute={() => {
            setGameState((prev) => {
              const nextMuted = !prev.settings?.voiceMuted;
              audioService.setMuted(nextMuted);
              return {
                ...prev,
                settings: {
                  ...prev.settings,
                  voiceMuted: nextMuted,
                },
              };
            });
          }}
          onOpenShop={() => {
            setShopInitialCategory('head');
            setActiveTab('shop');
          }}
          onOpenPetCare={() => {
            setPetSubTab('switch');
            setActiveTab('pet');
          }}
        />

        {levelUpBanner && (
          <div className="absolute top-20 inset-x-4 z-50 cozy-card bg-[#ffe270] px-4 py-2.5 flex items-center justify-between animate-bounce" dir="rtl">
            <span className="font-arabic font-extrabold text-sm text-[#4a2810]">
              🎉 مبروك! وصلت لمستوى {levelUpBanner}!
            </span>
          </div>
        )}

        {activeTab === 'home' && (
          <main className="relative z-10 flex-1 flex flex-col justify-between pt-[76px] pb-[98px] px-3 pointer-events-none">
            {/* اللافتة العلوية أو كلام الصاحب */}
            <div className="pointer-events-auto flex flex-col items-center">
              {!showRoomBubble ? (
                <div className="relative w-full max-w-[330px]">
                  <svg
                    viewBox="0 0 32 32"
                    className="w-7 h-7 absolute -top-3.5 -left-3 pointer-events-none"
                  >
                    <line x1="22" y1="6" x2="25" y2="14" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
                    <line x1="10" y1="12" x2="18" y2="18" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
                    <line x1="6" y1="24" x2="15" y2="25" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
                  </svg>

                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setActiveTab('decor');
                    }}
                    dir="rtl"
                    className="w-full cozy-card px-3.5 py-2.5 flex items-center gap-3 text-right cursor-pointer hover:brightness-[1.02] active:translate-y-0.5 transition"
                  >
                    <HouseIcon className="w-11 h-11 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h2 className="font-arabic font-extrabold text-base text-[#3d2314] leading-tight">
                        {hasAnyDecor ? 'كمّل تظبيط بيتك' : 'ظبّط بيتك'}
                      </h2>
                      <p className="font-arabic text-xs text-[#6e492e] font-bold truncate">
                        اشتري أثاث وخلّي الأوضة على مزاجك!
                      </p>
                    </div>
                    <span className="font-display font-bold text-xl text-[#5a3319] pl-1">‹</span>
                  </button>
                </div>
              ) : (
                <div className="w-full cozy-card p-3 space-y-2 relative" dir="rtl">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-arabic text-base font-extrabold text-[#3d2314] leading-snug flex-1">
                      {activeRoomDialogue.arabic}
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowRoomBubble(false)}
                      className="text-xs font-bold text-[#8c5d38] px-1.5 py-0.5 cursor-pointer shrink-0"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-[#e2c6a0]">
                    <VoicePracticeBar arabic={activeRoomDialogue.arabic} compact />
                    <button
                      type="button"
                      onClick={() => openTutorChatWith(activeRoomDialogue.arabic)}
                      className="cozy-btn cozy-btn-sky font-arabic px-2.5 py-0.5 text-[11px] rounded-full"
                    >
                      ❓ معناها إيه؟
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* أزرار الجنب + الصاحب في النص */}
            <div className="relative flex items-end justify-center pb-5 pointer-events-auto">
              {/* العمود الشمال: دردشة "اسألني" فوق "مهمات" */}
              <div className="absolute left-0 bottom-12 flex flex-col gap-2.5 items-center">
                <button
                  type="button"
                  onClick={() => openTutorChatWith('')}
                  className="relative cozy-card w-[74px] py-2 px-1 flex flex-col items-center gap-0.5 cursor-pointer active:translate-y-0.5 transition"
                  title="اسألني لو مش فاهم كلمة"
                >
                  <ChatBubbleIcon className="w-9 h-9" />
                  <span className="font-arabic font-extrabold text-xs text-[#3d2314]">
                    اسألني
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setActiveTab('missions');
                  }}
                  className="relative cozy-card w-[74px] py-2 px-1 flex flex-col items-center gap-0.5 cursor-pointer active:translate-y-0.5 transition"
                >
                  <span className="w-3.5 h-3.5 rounded-full bg-[#ef4444] border-2 border-[#fff9ee] absolute -top-1 -right-1 shadow-sm" />
                  <MissionsBoardIcon className="w-9 h-9" />
                  <span className="font-arabic font-extrabold text-xs text-[#3d2314]">
                    مهمات
                  </span>
                </button>
              </div>

              {/* الصاحب في النص */}
              <div className="flex flex-col items-center">
                {!showRoomBubble && (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setShowRoomBubble(true);
                      audioService.playDialogue({
                        arabic: activeRoomDialogue.arabic,
                        rate: 1.0,
                      });
                    }}
                    className="mb-1 cozy-pill px-3 py-0.5 text-xs font-arabic font-bold text-[#4a2810] flex items-center gap-1.5 cursor-pointer hover:scale-105 transition"
                    dir="rtl"
                  >
                    <span>💬</span>
                    <span className="truncate max-w-[140px]">{activeRoomDialogue.arabic}</span>
                  </button>
                )}

                <PetAvatar
                  petId={gameState.petId}
                  equipped={gameState.equipped}
                  animation={activeRoomAnim}
                  thoughtIcon={
                    roomMood !== 'happy' && !roomTempAnim
                      ? activeRoomDialogue.thoughtIcon
                      : null
                  }
                  sizeClass="w-36 h-36 sm:w-40 sm:h-40"
                  onClick={() => {
                    sfx.correct();
                    setRoomOverrideLine(null);
                    setRoomTempAnim('happy');
                    setShowRoomBubble(true);
                    audioService.playDialogue({
                      arabic: activeRoomDialogue.arabic,
                      rate: 1.0,
                    });
                    setTimeout(() => setRoomTempAnim(null), 2000);
                  }}
                />
              </div>

              {/* اليمين: السوق */}
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setShopInitialCategory('head');
                  setActiveTab('shop');
                }}
                className="absolute right-0 bottom-12 cozy-card w-[74px] py-2 px-1 flex flex-col items-center gap-0.5 cursor-pointer active:translate-y-0.5 transition"
              >
                <span className="w-3.5 h-3.5 rounded-full bg-[#ef4444] border-2 border-[#fff9ee] absolute -top-1 -right-1 shadow-sm" />
                <ShopAwningIcon className="w-9 h-9" />
                <span className="font-arabic font-extrabold text-xs text-[#3d2314]">
                  السوق
                </span>
              </button>
            </div>
          </main>
        )}

        {activeTab !== 'home' && (
          <div className="relative z-20 flex-1 min-h-0 flex flex-col pt-[72px] pb-[88px] px-2">
            {activeTab === 'decor' && (
              <ShopModal
                gameState={gameState}
                initialCategory="window"
                lockToFurniture
                onBuyItem={handleBuyItem}
                onEquipItem={handleEquipItem}
                onClose={() => setActiveTab('home')}
              />
            )}

            {activeTab === 'shop' && (
              <ShopModal
                gameState={gameState}
                initialCategory={shopInitialCategory}
                onBuyItem={handleBuyItem}
                onEquipItem={handleEquipItem}
                onClose={() => setActiveTab('home')}
              />
            )}

            {activeTab === 'chat' && (
              <FreeChatModal
                gameState={gameState}
                initialQuestion={chatInitialQuestion}
                onRewardChatTurn={handleRewardChatTurn}
                onClose={() => {
                  setChatInitialQuestion('');
                  setActiveTab('home');
                }}
              />
            )}

            {activeTab === 'pet' && (
              <div className="flex-1 min-h-0 flex flex-col cozy-card overflow-hidden">
                <div className="grid grid-cols-3 gap-1.5 p-2 bg-[#f5dfc0] border-b-2 border-[#dfc19a] shrink-0" dir="rtl">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setPetSubTab('care');
                    }}
                    className={`cozy-btn font-arabic py-1.5 text-xs ${
                      petSubTab === 'care' ? 'cozy-btn-yellow' : ''
                    }`}
                  >
                    🍲 أكل
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setPetSubTab('switch');
                    }}
                    className={`cozy-btn font-arabic py-1.5 text-xs ${
                      petSubTab === 'switch' ? 'cozy-btn-yellow' : ''
                    }`}
                  >
                    🐾 اختار
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setChatInitialQuestion('');
                      setPetSubTab('chat');
                    }}
                    className={`cozy-btn font-arabic py-1.5 text-xs ${
                      petSubTab === 'chat' ? 'cozy-btn-yellow' : ''
                    }`}
                  >
                    💬 اسألني
                  </button>
                </div>

                {petSubTab === 'care' && (
                  <FeedPanel
                    gameState={gameState}
                    activeRoomDialogue={activeRoomDialogue}
                    activeRoomAnim={activeRoomAnim}
                    onFeedPet={handleFeedPet}
                    onOpenFoodShop={() => {
                      setShopInitialCategory('food');
                      setActiveTab('shop');
                    }}
                    onOpenChat={() => setPetSubTab('chat')}
                    onOpenPetSwitch={() => setPetSubTab('switch')}
                    onAskAboutText={(txt) => openTutorChatWith(txt)}
                  />
                )}

                {petSubTab === 'switch' && (
                  <PetSelectorPanel
                    gameState={gameState}
                    onSelectPet={handleSwitchPet}
                    onClose={() => setActiveTab('home')}
                  />
                )}

                {petSubTab === 'chat' && (
                  <FreeChatModal
                    gameState={gameState}
                    initialQuestion={chatInitialQuestion}
                    onRewardChatTurn={handleRewardChatTurn}
                    onClose={() => setActiveTab('home')}
                    embedded
                  />
                )}
              </div>
            )}

            {activeTab === 'inventory' && (
              <WardrobeModal
                gameState={gameState}
                onEquipItem={handleEquipItem}
                onOpenShop={(cat) => {
                  setShopInitialCategory(cat || 'head');
                  setActiveTab('shop');
                }}
                onOpenPetSwitch={() => {
                  setPetSubTab('switch');
                  setActiveTab('pet');
                }}
                onClose={() => setActiveTab('home')}
              />
            )}

            {activeTab === 'missions' && (
              <MissionsModal
                gameState={gameState}
                onUpdateVisualAids={handleUpdateVisualAids}
                onMissionComplete={handleMissionComplete}
                onLearnVocab={handleLearnVocabWords}
                onAskAboutText={(txt) => openTutorChatWith(txt)}
                onClose={() => setActiveTab('home')}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsModal
                gameState={gameState}
                onUpdateState={(patch) =>
                  setGameState((prev) => ({
                    ...prev,
                    ...patch,
                  }))
                }
                onResetGame={handleResetGame}
                onClose={() => setActiveTab('home')}
              />
            )}
          </div>
        )}

        {/* الشريط السفلي: البيت • زينة • صحبي • دولابي */}
        <nav className="absolute bottom-2.5 inset-x-2.5 z-30 select-none">
          <div className="bg-gradient-to-b from-[#fff9ed] to-[#f2dec0] border-[3px] border-[#c49766] rounded-[26px] shadow-[0_5px_0_#9d7145,0_10px_22px_rgba(45,22,8,0.28)] grid grid-cols-4 px-1.5 py-1 items-end">
            {dockTabs.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setActiveTab(id);
                  }}
                  className={`relative flex flex-col items-center justify-center transition-all cursor-pointer ${
                    isActive
                      ? '-mt-4 py-2 px-1 rounded-[20px] bg-gradient-to-b from-[#ffe47a] to-[#ffc436] border-[3px] border-[#ffffff] outline outline-2 outline-[#d18617] shadow-[0_4px_0_#b56f0c]'
                      : 'py-1.5 px-1 rounded-2xl hover:bg-[#ebd3b0]/45'
                  }`}
                >
                  {isActive && (
                    <svg
                      viewBox="0 0 28 20"
                      className="w-5 h-4 absolute -top-4 left-1 pointer-events-none"
                    >
                      <line x1="6" y1="15" x2="2" y2="6" stroke="#ffd24c" strokeWidth="3.5" strokeLinecap="round" />
                      <line x1="15" y1="13" x2="16" y2="3" stroke="#ffd24c" strokeWidth="3.5" strokeLinecap="round" />
                    </svg>
                  )}
                  <Icon className="w-8 h-8" />
                  <span
                    className={`font-arabic text-xs mt-0.5 leading-none ${
                      isActive ? 'font-extrabold text-[#3d2314]' : 'font-bold text-[#5a3720]'
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
      {isDebugMode && (
        <DebugCalibrationPanel
          petId={gameState.petId}
          onSelectPet={(id) =>
            setGameState((prev) => ({
              ...prev,
              petId: id,
            }))
          }
          equipped={gameState.equipped}
          onEquipPreview={(slot, itemId) =>
            setGameState((prev) => ({
              ...prev,
              equipped: {
                ...prev.equipped,
                [slot]: itemId,
              },
            }))
          }
          debugOverrides={debugOverrides}
          onChangeOverride={(pId, itemId, val) =>
            setDebugOverrides((prev) => ({
              ...prev,
              [pId]: {
                ...(prev[pId] || {}),
                [itemId]: val,
              },
            }))
          }
          onResetOverrides={() => setDebugOverrides({})}
        />
      )}
    </div>
  );
}
