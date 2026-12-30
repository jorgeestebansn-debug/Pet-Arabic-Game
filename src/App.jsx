import React, { useEffect, useMemo, useState } from 'react';
import {
  PET_REACTIONS,
  ROOM_STATUS_LINES,
  getPetById,
  getVariantKey,
} from './data/pets';
import {
  calculateLevelFromXp,
  getTodayDateStr,
  loadGameState,
  resetGameState,
  saveGameState,
} from './utils/storage';
import { isRoomDecorCategory } from './data/shopItems';
import {
  FIRST_FLOOR_ROOM_IDS,
  ROOMS_CONFIG,
  createDefaultFirstFloorRooms,
  getCompatibleSlotsForItem,
} from './data/roomsConfig';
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
import RoomDialogueBubbles from './components/RoomDialogueBubbles';
import DailyWordCard from './components/DailyWordCard';
import SavedVocabModal from './components/SavedVocabModal';
import NeighborhoodModal from './components/NeighborhoodModal';
import RpgDialogueScene from './components/RpgDialogueScene';
import LevelUpModal from './components/LevelUpModal';
import SceneTransition from './components/SceneTransition';
import HouseScene from './components/HouseScene';
import { LanguageProvider } from './context/LanguageContext';
import ArabicText from './components/common/ArabicText';
import FocusTimerOverlay from './components/FocusTimerOverlay';
import SupermarketScene from './components/SupermarketScene';
import FurnitureStoreScene from './components/FurnitureStoreScene';
import LibraryScene from './components/locations/LibraryScene';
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
  const [missionsInitialSubTab, setMissionsInitialSubTab] = useState('habits');
  const [petSubTab, setPetSubTab] = useState('care'); // 'care' | 'switch' | 'chat'
  const [chatInitialQuestion, setChatInitialQuestion] = useState('');

  const [showRoomBubble, setShowRoomBubble] = useState(false);
  const [roomOverrideLine, setRoomOverrideLine] = useState(null);
  const [roomTempAnim, setRoomTempAnim] = useState(null);
  const [levelUpBanner, setLevelUpBanner] = useState(null);
  const [currentScene, setCurrentScene] = useState('house'); // 'house' | 'neighborhood' | 'dialogue'
  const [transitionTarget, setTransitionTarget] = useState(null);
  const [transitionText, setTransitionText] = useState('');
  const [houseRoomType, setHouseRoomType] = useState('home'); // 'home' | 'kitchen'
  const [activeStory, setActiveStory] = useState(null); // { neighbor, chapter }
  const [debugOverrides, setDebugOverrides] = useState({});
  const [pressedSideBtn, setPressedSideBtn] = useState(null);

  const switchSceneWithTransition = (target, customText = '') => {
    if (transitionTarget) return;
    setTransitionText(customText);
    setTransitionTarget(target);
    setTimeout(() => {
      setCurrentScene(target);
      if (target === 'house') {
        setActiveTab('home');
      }
      setTransitionTarget(null);
      setTransitionText('');
    }, 900);
  };
  const [marketInitialFloor, setMarketInitialFloor] = useState('fruits');
  const [seenVocabCount, setSeenVocabCount] = useState(
    () => (gameState.savedVocabulary || []).length
  );
  const isDebugMode =
    typeof window !== 'undefined' && window.location.search.includes('debug=true');
  const isLocalTestUser =
    typeof window !== 'undefined' &&
    (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost') &&
    !window.location.search.includes('devcoins=0');

  useEffect(() => {
    if (isLocalTestUser && gameState.coins < 999999) {
      setGameState((prev) => ({ ...prev, coins: 999999 }));
    }
  }, [isLocalTestUser, gameState.coins]);

  const [bedStates, setBedStates] = useState(() => {
    try {
      const raw = window.localStorage.getItem('bedStates');
      const parsed = raw ? JSON.parse(raw) : gameState.bedStates || {};
      const cleaned = {};
      for (const [k, v] of Object.entries(parsed || {})) {
        cleaned[k] = v === 'sleeping' ? 'messy' : v;
      }
      return cleaned;
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      const toSave = {};
      for (const [k, v] of Object.entries(bedStates)) {
        toSave[k] = v === 'sleeping' ? 'messy' : v;
      }
      window.localStorage.setItem('bedStates', JSON.stringify(toSave));
    } catch {
      // ignore storage quota errors
    }
  }, [bedStates]);

  const handleSetBedState = (bedKey, nextState) => {
    setBedStates((prev) => ({ ...prev, [bedKey]: nextState }));
    if (nextState !== 'sleeping') {
      setGameState((prev) => ({
        ...prev,
        bedStates: { ...(prev.bedStates || {}), [bedKey]: nextState },
      }));
    }
  };

  const handleBedRestComplete = (bedKey) => {
    handleSetBedState(bedKey, 'messy');
    setGameState((prev) => ({
      ...prev,
      bedStates: { ...(prev.bedStates || {}), [bedKey]: 'messy' },
      stats: {
        ...prev.stats,
        energy: Math.min(100, (prev.stats?.energy ?? 60) + 25),
        happiness: Math.min(100, (prev.stats?.happiness ?? 70) + 8),
      },
    }));
  };

  const handleMakeBedComplete = (bedKey) => {
    handleSetBedState(bedKey, 'neat');
    const today = new Date().toISOString().slice(0, 10);
    let awardedXp = false;
    try {
      const lastDate = window.localStorage.getItem('lastMakeBedDate');
      if (lastDate !== today) {
        window.localStorage.setItem('lastMakeBedDate', today);
        awardedXp = true;
      }
    } catch {
      // ignore
    }
    if (awardedXp) {
      setGameState((prev) =>
        applyXpAndCoins(prev, 0, 5, {
          bedStates: { ...(prev.bedStates || {}), [bedKey]: 'neat' },
        })
      );
    }
    return { awardedXp };
  };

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

  const assignDecorToFirstFloorRooms = (prev, item, toggleIfSame = false) => {
    const rooms = prev.houseRooms?.length ? prev.houseRooms : createDefaultFirstFloorRooms();
    const compat = getCompatibleSlotsForItem(item);
    if (!compat.length) return rooms;
    const preferredRoomId = FIRST_FLOOR_ROOM_IDS.includes(prev.activeRoomId)
      ? prev.activeRoomId
      : 'bedroom';
    const order = [
      preferredRoomId,
      ...FIRST_FLOOR_ROOM_IDS.filter((id) => id !== preferredRoomId),
    ];
    for (const rId of order) {
      const cfg = ROOMS_CONFIG[rId];
      const matchSlot = cfg?.slots.find((s) => compat.includes(s.id));
      if (matchSlot) {
        return rooms.map((r) => {
          if (r.id !== rId) return r;
          const prevVal = r.slots?.[matchSlot.id] || null;
          return {
            ...r,
            slots: {
              ...(r.slots || {}),
              [matchSlot.id]: toggleIfSame && prevVal === item.id ? null : item.id,
            },
          };
        });
      }
    }
    return rooms;
  };

  const handleEquipRoomSlot = (roomId, slotId, itemId) => {
    setGameState((prev) => {
      const rooms = prev.houseRooms?.length ? prev.houseRooms : createDefaultFirstFloorRooms();
      return {
        ...prev,
        houseRooms: rooms.map((r) =>
          r.id === roomId
            ? {
                ...r,
                slots: {
                  ...(r.slots || {}),
                  [slotId]: itemId || null,
                },
              }
            : r
        ),
      };
    });
    if (itemId) {
      triggerTemporaryReaction('decorate', 'happy');
    }
  };

  const handleQuickBuyAndEquip = (roomId, slotId, item) => {
    if (!item || gameState.coins < item.price) return;
    setGameState((prev) => {
      if (prev.coins < item.price) return prev;
      const rooms = prev.houseRooms?.length ? prev.houseRooms : createDefaultFirstFloorRooms();
      return {
        ...prev,
        coins: prev.coins - item.price,
        ownedItems: Array.from(new Set([...(prev.ownedItems || []), item.id])),
        equippedRoom: {
          ...(prev.equippedRoom || {}),
          [item.category]: item.id,
        },
        houseRooms: rooms.map((r) =>
          r.id === roomId
            ? {
                ...r,
                slots: {
                  ...(r.slots || {}),
                  [slotId]: item.id,
                },
              }
            : r
        ),
        stats: {
          ...prev.stats,
          happiness: Math.min(100, (prev.stats?.happiness ?? 70) + 10),
        },
      };
    });
    triggerTemporaryReaction('decorate', 'happy');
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
        houseRooms: assignDecorToFirstFloorRooms(prev, item, false),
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
          houseRooms: assignDecorToFirstFloorRooms(prev, item, true),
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

  const handleCompleteHabit = (habit, ratio = 1.0) => {
    const xpGain = Math.max(5, Math.round((habit.xpReward || 15) * ratio));
    const coinGain = Math.max(3, Math.round((habit.coinReward || 8) * ratio));
    const energyGain = Math.max(5, Math.round((habit.energyReward || 10) * ratio));

    setGameState((prev) => {
      const updatedHabits = (prev.habits || []).map((h) =>
        h.id === habit.id
          ? { ...h, completedToday: true, streak: (h.streak || 0) + 1 }
          : h
      );
      return applyXpAndCoins(prev, coinGain, xpGain, {
        habits: updatedHabits,
        dailyEnergy: (prev.dailyEnergy || 0) + energyGain,
        activeTimer: null,
        stats: {
          ...prev.stats,
          happiness: Math.min(100, (prev.stats?.happiness ?? 80) + 8),
        },
      });
    });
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

  const VocabBookIcon = ({ className = 'w-7 h-7' }) => (
    <span className={`${className} flex items-center justify-center text-2xl leading-none`}>
      📘
    </span>
  );

  const savedVocabCount = (gameState.savedVocabulary || []).length;
  const unreadVocabCount = Math.max(0, savedVocabCount - seenVocabCount);

  const dockTabs = [
    { id: 'home', label: 'البيت', translit: 'El-beit', es: 'Casa', en: 'Home', Icon: HouseIcon },
    { id: 'decor', label: 'زينة', translit: 'Zeena', es: 'Decor', en: 'Decor', Icon: SproutIcon },
    { id: 'vocab', label: 'كلماتي', translit: 'Kelmati', es: 'Palabras', en: 'Words', Icon: VocabBookIcon, badge: savedVocabCount },
    { id: 'pet', label: 'صحبي', translit: 'Sahbi', es: 'Mascota', en: 'Pet', Icon: PawIcon },
    { id: 'inventory', label: 'دولابي', translit: 'Dolabi', es: 'Armario', en: 'Closet', Icon: ChestIcon },
  ];

  return (
    <LanguageProvider settings={gameState.settings}>
    <div className="phone-shell-outer">
      <div className="phone-frame">
        <SceneTransition targetScene={transitionTarget} petId={gameState.petId} customText={transitionText} />

        {currentScene === 'neighborhood' && (
          <NeighborhoodModal
            gameState={gameState}
            onStartStory={(neighbor, chapter) => {
              setActiveStory({ neighbor, chapter });
              switchSceneWithTransition('dialogue', `داخلين ${neighbor.locationNameAr}...`);
            }}
            onOpenMarket={() =>
              switchSceneWithTransition('market', 'داخلين السوق...')
            }
            onOpenLibrary={() =>
              switchSceneWithTransition('library', 'داخلين المكتبة...')
            }
            onClose={() => switchSceneWithTransition('house')}
          />
        )}

        {currentScene === 'library' && (
          <>
            <HudBar
              gameState={gameState}
              petSpecies={petSpecies}
              onOpenSettings={() => {
                setCurrentScene('house');
                setActiveTab('settings');
              }}
              onToggleVoiceMute={() => {
                sfx.click();
                setGameState((prev) => ({
                  ...prev,
                  settings: {
                    ...prev.settings,
                    voiceMuted: !prev.settings?.voiceMuted,
                  },
                }));
              }}
              onOpenAvatar={() => {
                setCurrentScene('house');
                setPetSubTab('switch');
                setActiveTab('pet');
              }}
            />
            <LibraryScene
              gameState={gameState}
              onBuyBook={(book) => {
                if (!book || gameState.coins < (book.price || 0)) return false;
                setGameState((prev) => {
                  const prevOwned = prev.ownedBooks || [];
                  if (prevOwned.includes(book.id)) return prev;
                  return applyXpAndCoins(prev, -(book.price || 0), 10, {
                    ownedBooks: [...prevOwned, book.id],
                  });
                });
                return true;
              }}
              onSaveVocabWord={(wordObj) => {
                setGameState((prev) => {
                  const list = prev.savedVocabulary || [];
                  if (list.some((w) => w.id === wordObj.id || w.ar === wordObj.ar)) {
                    return prev;
                  }
                  return {
                    ...prev,
                    savedVocabulary: [wordObj, ...list],
                  };
                });
              }}
              onRemoveVocabWord={(wordId) => {
                setGameState((prev) => ({
                  ...prev,
                  savedVocabulary: (prev.savedVocabulary || []).filter(
                    (w) => w.id !== wordId && w.ar !== wordId
                  ),
                }));
              }}
              onCompleteReading={(text) => {
                setGameState((prev) => {
                  const prevDone = prev.completedReadings || [];
                  const isFirstTime = !prevDone.includes(text.id);
                  if (!isFirstTime) return prev;
                  return applyXpAndCoins(
                    prev,
                    text.coinReward || 15,
                    text.xpReward || 20,
                    {
                      completedReadings: [...prevDone, text.id],
                    }
                  );
                });
              }}
              onGoHome={() => switchSceneWithTransition('house')}
            />
          </>
        )}

        {currentScene === 'market' && (
          <>
            <HudBar
              gameState={gameState}
              petSpecies={petSpecies}
              onOpenSettings={() => {
                setCurrentScene('house');
                setActiveTab('settings');
              }}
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
              onOpenShop={() => {}}
              onOpenPetCare={() => {
                setCurrentScene('house');
                setPetSubTab('switch');
                setActiveTab('pet');
              }}
            />
            <SupermarketScene
              gameState={gameState}
              initialFloorId={marketInitialFloor}
              onBuyFurniture={(item) => {
                if (gameState.coins < item.price) return;
                setGameState((prev) => {
                  if (item.category === 'food') {
                    return applyXpAndCoins(prev, -item.price, 15, {
                      foodInventory: {
                        ...(prev.foodInventory || {}),
                        [item.id]: (prev.foodInventory?.[item.id] || 0) + 1,
                      },
                    });
                  }
                  const alreadyOwned = (prev.ownedItems || []).includes(item.id);
                  return applyXpAndCoins(prev, -item.price, 20, {
                    ownedItems: alreadyOwned
                      ? prev.ownedItems
                      : [...(prev.ownedItems || []), item.id],
                  });
                });
              }}
              onBuyBackground={(bg) => {
                if (gameState.coins < bg.price) return;
                setGameState((prev) => {
                  const owned = Array.from(
                    new Set([...(prev.ownedBackgrounds || ['bg_cozy_wood']), bg.id])
                  );
                  const rooms = (prev.houseRooms || []).map((r) =>
                    r.id === (prev.activeRoomId || 'bedroom')
                      ? { ...r, backgroundId: bg.id }
                      : r
                  );
                  return applyXpAndCoins(prev, -bg.price, 15, {
                    ownedBackgrounds: owned,
                    houseRooms: rooms,
                  });
                });
              }}
              onApplyBackground={(bgId) => {
                setGameState((prev) => ({
                  ...prev,
                  houseRooms: (prev.houseRooms || []).map((r) =>
                    r.id === (prev.activeRoomId || 'bedroom')
                      ? { ...r, backgroundId: bgId }
                      : r
                  ),
                }));
              }}
              onGoNeighborhood={() => switchSceneWithTransition('neighborhood')}
              onGoHome={() => switchSceneWithTransition('house')}
            />
          </>
        )}

        {currentScene === 'dialogue' && activeStory && (
          <RpgDialogueScene
            gameState={gameState}
            neighbor={activeStory.neighbor}
            chapter={activeStory.chapter}
            onCompleteChapter={({
              neighborId,
              chapterId,
              friendshipGain,
              xpGain,
              coinsGain,
              memoryUpdates,
            }) => {
              setGameState((prev) => {
                const prevPts = prev.neighborFriendship?.[neighborId]?.points || 0;
                return applyXpAndCoins(prev, coinsGain, xpGain, {
                  completedChapters: Array.from(
                    new Set([...(prev.completedChapters || []), chapterId])
                  ),
                  neighborFriendship: {
                    ...(prev.neighborFriendship || {}),
                    [neighborId]: { points: prevPts + friendshipGain },
                  },
                  neighborMemory: {
                    ...(prev.neighborMemory || {}),
                    ...(memoryUpdates || {}),
                  },
                });
              });
              setActiveStory(null);
              setCurrentScene('neighborhood');
            }}
            onClose={() => {
              setActiveStory(null);
              setCurrentScene('neighborhood');
            }}
          />
        )}

        {currentScene === 'house' && (
          <>
            <HouseScene
              gameState={gameState}
              bedStates={bedStates}
              onSetBedState={handleSetBedState}
              onBedRestComplete={handleBedRestComplete}
              onMakeBedComplete={handleMakeBedComplete}
              activeRoomAnim={activeRoomAnim}
              roomMood={roomMood}
              debugOverrides={isDebugMode ? debugOverrides : null}
              isEditMode={activeTab === 'inventory' || activeTab === 'decor'}
              editInitialTab={activeTab === 'inventory' ? 'clothes' : 'furniture'}
              showVocabOverlay={activeTab === 'home'}
              onCloseEditMode={() => setActiveTab('home')}
              onEquipRoomSlot={handleEquipRoomSlot}
              onQuickBuyAndEquip={handleQuickBuyAndEquip}
              onApplyBackground={(roomId, bgId) => {
                setGameState((prev) => ({
                  ...prev,
                  houseRooms: (prev.houseRooms || []).map((r) =>
                    r.id === roomId ? { ...r, backgroundId: bgId } : r
                  ),
                }));
              }}
              onEquipClothing={(item) => handleEquipItem(item)}
              onSelectRoom={(roomId) =>
                setGameState((prev) => ({ ...prev, activeRoomId: roomId }))
              }
              onPetTap={() => {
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
          <LevelUpModal
            level={levelUpBanner}
            userGender={gameState.userGender}
            onClose={() => setLevelUpBanner(null)}
          />
        )}

        {gameState.activeTimer && (
          <FocusTimerOverlay
            gameState={gameState}
            activeTimer={gameState.activeTimer}
            onUpdateTimer={(nextTimer) =>
              setGameState((prev) => ({ ...prev, activeTimer: nextTimer }))
            }
            onCompleteTimer={(habit, ratio) => handleCompleteHabit(habit, ratio)}
            onCancelTimer={() =>
              setGameState((prev) => ({ ...prev, activeTimer: null }))
            }
          />
        )}

        {activeTab === 'home' && (
          <>
            {/* Menú 5 (Capa 15): Cartel colgante de Palabra del Día (superior izquierda) */}
            <DailyWordCard
              gameState={gameState}
              onSaveVocabWord={(wordObj) => {
                setGameState((prev) => {
                  const list = prev.savedVocabulary || [];
                  if (list.some((w) => w.id === wordObj.id || w.ar === wordObj.ar)) {
                    return prev;
                  }
                  return {
                    ...prev,
                    savedVocabulary: [wordObj, ...list],
                  };
                });
              }}
              onClaimDailyWordReward={(dateKey) => {
                setGameState((prev) => {
                  if (prev.lastDailyWordDate === dateKey) return prev;
                  return applyXpAndCoins(prev, 5, 10, {
                    lastDailyWordDate: dateKey,
                  });
                });
              }}
            />

            {/* Menú 4 (Capa 18): Botones flotantes laterales — SOLO 3 botones (المهام، الحي a la izquierda; عادات a la derecha) */}
            <div
              style={{ left: '2%', bottom: '15%', width: '16.5%' }}
              className="absolute z-[18] flex flex-col gap-2 items-center pointer-events-auto select-none"
            >
              <button
                type="button"
                onPointerDown={() => setPressedSideBtn('missions')}
                onPointerUp={() => setPressedSideBtn(null)}
                onPointerLeave={() => setPressedSideBtn(null)}
                onPointerCancel={() => setPressedSideBtn(null)}
                onClick={() => {
                  sfx.click();
                  setPressedSideBtn(null);
                  setMissionsInitialSubTab('missions');
                  setActiveTab('missions');
                }}
                className="ui-press relative w-full cursor-pointer bg-transparent border-0 p-0 flex flex-col items-center drop-shadow-[0_4px_8px_rgba(45,22,8,0.28)]"
                title="المهام • Missions"
              >
                <img
                  src={
                    pressedSideBtn === 'missions'
                      ? '/assets/ui/cozy_hud/side_missions_pressed.png'
                      : '/assets/ui/cozy_hud/side_missions_normal.png'
                  }
                  alt="المهام"
                  draggable={false}
                  className="w-full h-auto block object-contain pointer-events-none select-none"
                />
                <span className="-mt-1 px-1.5 py-[1px] rounded-full bg-[#FFF6E0]/95 border border-[#c49766] shadow-sm leading-none pointer-events-none">
                  <ArabicText
                    translit="El-mahamm"
                    es="Misiones"
                    en="Missions"
                    variant="nav"
                  />
                </span>
              </button>

              <button
                type="button"
                onPointerDown={() => setPressedSideBtn('town')}
                onPointerUp={() => setPressedSideBtn(null)}
                onPointerLeave={() => setPressedSideBtn(null)}
                onPointerCancel={() => setPressedSideBtn(null)}
                onClick={() => {
                  sfx.click();
                  setPressedSideBtn(null);
                  switchSceneWithTransition('neighborhood');
                }}
                className="ui-press relative w-full cursor-pointer bg-transparent border-0 p-0 flex flex-col items-center drop-shadow-[0_4px_8px_rgba(45,22,8,0.28)]"
                title="الحي • Town"
              >
                <img
                  src={
                    pressedSideBtn === 'town'
                      ? '/assets/ui/cozy_hud/side_town_pressed.png'
                      : '/assets/ui/cozy_hud/side_town_normal.png'
                  }
                  alt="الحي"
                  draggable={false}
                  className="w-full h-auto block object-contain pointer-events-none select-none"
                />
                <span className="-mt-1 px-1.5 py-[1px] rounded-full bg-[#FFF6E0]/95 border border-[#c49766] shadow-sm leading-none pointer-events-none">
                  <ArabicText
                    translit="El-hayy"
                    es="Barrio"
                    en="Town"
                    variant="nav"
                  />
                </span>
              </button>
            </div>

            <button
              type="button"
              onPointerDown={() => setPressedSideBtn('habits')}
              onPointerUp={() => setPressedSideBtn(null)}
              onPointerLeave={() => setPressedSideBtn(null)}
              onPointerCancel={() => setPressedSideBtn(null)}
              onClick={() => {
                sfx.click();
                setPressedSideBtn(null);
                setMissionsInitialSubTab('habits');
                setActiveTab('missions');
              }}
              style={{ right: '2%', bottom: '15.5%', width: '16.5%' }}
              className={`ui-press absolute z-[18] pointer-events-auto cursor-pointer bg-transparent border-0 p-0 flex flex-col items-center select-none drop-shadow-[0_4px_8px_rgba(45,22,8,0.28)] ${
                (gameState.habits || []).some((h) => !h.completedToday)
                  ? 'idle-wiggle'
                  : ''
              }`}
              title="عادات • Habits"
            >
              <img
                src={
                  pressedSideBtn === 'habits'
                    ? '/assets/ui/cozy_hud/side_habits_pressed.png'
                    : '/assets/ui/cozy_hud/side_habits_normal.png'
                }
                alt="عادات"
                draggable={false}
                className="w-full h-auto block object-contain pointer-events-none select-none"
              />
              <span className="-mt-1 px-1.5 py-[1px] rounded-full bg-[#FFF6E0]/95 border border-[#c49766] shadow-sm leading-none pointer-events-none">
                <ArabicText
                  translit="Adat"
                  es="Hábitos"
                  en="Habits"
                  variant="nav"
                />
              </span>
            </button>
          </>
        )}

        {activeTab !== 'home' && activeTab !== 'inventory' && activeTab !== 'decor' && (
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
                onBuyBackground={(bg) => {
                  if (gameState.coins < bg.price) return;
                  setGameState((prev) => ({
                    ...prev,
                    coins: prev.coins - bg.price,
                    ownedBackgrounds: Array.from(
                      new Set([...(prev.ownedBackgrounds || ['bg_cozy_wood']), bg.id])
                    ),
                  }));
                }}
                onApplyBackground={(bgId) => {
                  setGameState((prev) => {
                    const rooms = prev.houseRooms?.length
                      ? prev.houseRooms
                      : createDefaultFirstFloorRooms();
                    const targetId = prev.activeRoomId || 'bedroom';
                    const updated = rooms.map((r) =>
                      r.id === targetId ? { ...r, backgroundId: bgId } : r
                    );
                    return { ...prev, houseRooms: updated };
                  });
                  setActiveTab('home');
                }}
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
                      setMarketInitialFloor('egyptian_market');
                      switchSceneWithTransition('market', 'داخلين السوق المصري...');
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

            {activeTab === 'neighborhood' && !activeStory && (
              <NeighborhoodModal
                gameState={gameState}
                onStartStory={(neighbor, chapter) =>
                  setActiveStory({ neighbor, chapter })
                }
                onClose={() => setActiveTab('home')}
              />
            )}

            {activeTab === 'neighborhood' && activeStory && (
              <RpgDialogueScene
                gameState={gameState}
                neighbor={activeStory.neighbor}
                chapter={activeStory.chapter}
                onCompleteChapter={({
                  neighborId,
                  chapterId,
                  friendshipGain,
                  xpGain,
                  coinsGain,
                  memoryUpdates,
                }) => {
                  setGameState((prev) => {
                    const prevPts = prev.neighborFriendship?.[neighborId]?.points || 0;
                    return applyXpAndCoins(prev, coinsGain, xpGain, {
                      completedChapters: Array.from(
                        new Set([...(prev.completedChapters || []), chapterId])
                      ),
                      neighborFriendship: {
                        ...(prev.neighborFriendship || {}),
                        [neighborId]: { points: prevPts + friendshipGain },
                      },
                      neighborMemory: {
                        ...(prev.neighborMemory || {}),
                        ...(memoryUpdates || {}),
                      },
                    });
                  });
                  setActiveStory(null);
                }}
                onClose={() => setActiveStory(null)}
              />
            )}

            {activeTab === 'missions' && (
              <MissionsModal
                gameState={gameState}
                initialSubTab={missionsInitialSubTab}
                onUpdateVisualAids={handleUpdateVisualAids}
                onMissionComplete={handleMissionComplete}
                onLearnVocab={handleLearnVocabWords}
                onCompleteHabit={(habit) => handleCompleteHabit(habit, 1.0)}
                onStartTimer={(habit) => {
                  const durationMs = (habit.durationMinutes || 25) * 60 * 1000;
                  setGameState((prev) => ({
                    ...prev,
                    activeTimer: {
                      habit,
                      targetEndTime: Date.now() + durationMs,
                      paused: false,
                      remainingMs: durationMs,
                    },
                  }));
                }}
                onAddHabit={(newHabit) => {
                  setGameState((prev) => ({
                    ...prev,
                    habits: [newHabit, ...(prev.habits || [])],
                  }));
                }}
                onDeleteHabit={(habitId) => {
                  setGameState((prev) => ({
                    ...prev,
                    habits: (prev.habits || []).filter((h) => h.id !== habitId),
                  }));
                }}
                onClaimDailyBonus={() => {
                  const todayStr = getTodayDateStr();
                  setGameState((prev) =>
                    applyXpAndCoins(prev, 25, 35, {
                      dailyBonusClaimedDate: todayStr,
                    })
                  );
                }}
                onAskAboutText={(txt) => openTutorChatWith(txt)}
                onClose={() => setActiveTab('home')}
              />
            )}

            {activeTab === 'vocab' && (
              <SavedVocabModal
                gameState={gameState}
                onSaveWord={(wordObj) => {
                  setGameState((prev) => {
                    const list = prev.savedVocabulary || [];
                    if (list.some((w) => w.id === wordObj.id || w.ar === wordObj.ar)) {
                      return prev;
                    }
                    return {
                      ...prev,
                      savedVocabulary: [wordObj, ...list],
                    };
                  });
                }}
                onToggleMastery={(wordId) => {
                  setGameState((prev) => ({
                    ...prev,
                    savedVocabulary: (prev.savedVocabulary || []).map((w) =>
                      w.id === wordId || w.ar === wordId
                        ? { ...w, mastery: (w.mastery || 0) >= 2 ? 0 : 2 }
                        : w
                    ),
                  }));
                }}
                onRemoveWord={(wordId) => {
                  setGameState((prev) => ({
                    ...prev,
                    savedVocabulary: (prev.savedVocabulary || []).filter(
                      (w) => w.id !== wordId && w.ar !== wordId
                    ),
                  }));
                }}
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

        {/* Menú 1 (Capas 20 y 25): Barra inferior completa anclada al borde inferior */}
        {activeTab !== 'inventory' && activeTab !== 'decor' && (
          <nav className="absolute bottom-0 left-0 right-0 h-24 z-[25] select-none pointer-events-auto">
            {/* Capa 20: Fondo de tela/papel cosido beige a todo lo ancho */}
            <img
              src="/assets/ui/cozy_hud/nav_bar_bg.png"
              alt=""
              draggable={false}
              className="absolute inset-0 w-full h-full object-fill pointer-events-none select-none drop-shadow-[0_-4px_10px_rgba(45,22,8,0.22)]"
            />

            {/* Capa 25: 5 pestañas centradas estrictamente dentro del marco punteado */}
            <div className="relative z-[25] w-full h-full box-border flex items-center justify-around px-3 pt-2.5 pb-4">
              {[
                { id: 'home', spriteKey: 'home', ar: 'البيت', es: 'Casa', en: 'Home', title: 'البيت • Home' },
                { id: 'decor', spriteKey: 'decor', ar: 'زينة', es: 'Decor', en: 'Decor', title: 'زينة • Decor' },
                { id: 'vocab', spriteKey: 'words', ar: 'كلماتي', es: 'Palabras', en: 'Words', title: 'كلماتي • Words', badge: unreadVocabCount },
                { id: 'pet', spriteKey: 'pet', ar: 'صاحبي', es: 'Mascota', en: 'Pet', title: 'صاحبي • Pet' },
                { id: 'inventory', spriteKey: 'closet', ar: 'دولابي', es: 'Armario', en: 'Closet', title: 'دولابي • Closet' },
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                const spriteSrc = isActive
                  ? `/assets/ui/cozy_hud/nav_${tab.spriteKey}_active.png`
                  : `/assets/ui/cozy_hud/nav_${tab.spriteKey}_inactive.png`;
                const labelText =
                  gameState.settings?.studyLanguage === 'en' ? tab.en : tab.es;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      sfx.click();
                      if (tab.id === 'vocab') {
                        setSeenVocabCount(savedVocabCount);
                      }
                      setActiveTab(tab.id);
                    }}
                    title={tab.title}
                    aria-label={tab.title}
                    className={`ui-press relative flex-1 min-w-0 h-full flex flex-col items-center justify-center gap-0.5 p-0 bg-transparent border-0 cursor-pointer transition-transform duration-150 ${
                      tab.badge > 0 && !isActive ? 'idle-wiggle' : ''
                    }`}
                  >
                    {tab.badge > 0 && (
                      <span className="min-w-4 h-4 px-1 rounded-full bg-[#e53935] border border-[#fff9ee] text-[9px] font-black text-white flex items-center justify-center absolute top-0 right-1.5 shadow-sm z-30 pointer-events-none">
                        {tab.badge > 99 ? '99+' : tab.badge}
                      </span>
                    )}
                    <img
                      src={spriteSrc}
                      alt={tab.ar}
                      draggable={false}
                      className={`h-12 w-auto max-w-full object-contain pointer-events-none select-none transition-transform duration-150 ${
                        isActive
                          ? 'scale-105 origin-top drop-shadow-[0_3px_6px_rgba(92,50,18,0.28)]'
                          : ''
                      }`}
                    />
                    <span
                      dir="ltr"
                      className="text-[10.5px] font-semibold text-[#4A2C16] leading-none tracking-tight whitespace-nowrap pointer-events-none"
                    >
                      {labelText}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
          </>
        )}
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
    </LanguageProvider>
  );
}
