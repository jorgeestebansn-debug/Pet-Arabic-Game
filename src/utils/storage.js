import { DEFAULT_INITIAL_HABITS } from '../data/suggestedHabits';

const STORAGE_KEY = 'masripets_save_v1';

export const XP_PER_LEVEL = [0, 100, 240, 420, 650]; // Nivel 1..5 base, luego +200 XP por nivel hasta 40

export function getTodayDateStr() {
  return new Date().toISOString().slice(0, 10);
}

export function getXpThresholdForLevel(level = 1) {
  if (level <= 1) return 0;
  if (level <= XP_PER_LEVEL.length) return XP_PER_LEVEL[level - 1];
  return XP_PER_LEVEL[XP_PER_LEVEL.length - 1] + (level - XP_PER_LEVEL.length) * 200;
}

export function calculateLevelFromXp(xp = 0) {
  let lvl = 1;
  for (let i = 1; i <= 40; i += 1) {
    if (xp >= getXpThresholdForLevel(i)) {
      lvl = i;
    } else {
      break;
    }
  }
  return Math.min(40, lvl);
}

export function getLevelProgress(xp = 0) {
  const level = calculateLevelFromXp(xp);
  if (level >= 5) {
    return { level: 5, current: xp - XP_PER_LEVEL[4], needed: 300, percent: 100 };
  }
  const base = XP_PER_LEVEL[level - 1];
  const next = XP_PER_LEVEL[level];
  const current = Math.max(0, xp - base);
  const needed = next - base;
  return {
    level,
    current,
    needed,
    percent: Math.min(100, Math.round((current / needed) * 100)),
  };
}

export const DEFAULT_EQUIPPED_ROOM = {
  ceilingLamp: null,
  window: null,
  wallDecor: null,
  furnitureLeft: null,
  furnitureRight: null,
  rug: null,
};

export const SAVE_SCHEMA = 2;

export const DEFAULT_GAME_STATE = {
  schema: SAVE_SCHEMA,
  adopted: false,
  petId: 'fox',
  petName: 'سمسم',
  userGender: 'm', // 'm' (Masculino) | 'f' (Femenino)
  petGender: 'm', // 'm' (Walad / Niño) | 'f' (Bent / Niña)
  xp: 0,
  level: 1,
  coins: 140, // Saldo inicial en Libras Egipcias (Geneh / جنيه)
  stats: {
    hunger: 78,
    happiness: 82,
    energy: 85,
  },
  ownedItems: [],
  foodInventory: {
    aish_baladi: 2,
    tameya: 1,
    shay_nana: 1,
  },
  equipped: {
    head: null,
    eyes: null,
    neck: null,
    torso: null,
    legs: null,
    feet: null,
    back: null,
    extra: null,
  },
  // La habitación empieza 100% vacía para decorarla comprando ventanas, muebles, alfombras, etc.
  equippedRoom: { ...DEFAULT_EQUIPPED_ROOM },
  completedMissions: [],
  learnedVocab: [],
  ownedBooks: [],
  completedReadings: [],
  savedVocabulary: [],
  neighborFriendship: {},
  neighborMemory: {},
  completedChapters: [],
  activeRoomId: 'p1_1',
  ownedBackgrounds: ['bg_blank_white', 'bg_cozy_wood'],
  houseRooms: [
    { id: 'p1_1', floor: 1, col: 1, nameAr: 'الصالة', backgroundId: 'bg_cozy_wood', placedItems: [] },
  ],
  habits: DEFAULT_INITIAL_HABITS,
  dailyEnergy: 0,
  dailyEnergyGoal: 60,
  lastHabitResetDate: getTodayDateStr(),
  dailyBonusClaimedDate: null,
  lastDailyWordDate: null,
  activeTimer: null,
  visualAids: {
    showArabic: true,
    showTranslit: true,
    showSpanishDefault: false,
    fineEarMode: false,
  },
  settings: {
    sfxEnabled: true,
    voiceMuted: false,
    studyLanguage: 'es', // 'es' (Español/Árabe) | 'en' (English/Arabic)
    llmProvider: 'gemini',
    llmApiKey: '',
    llmModel: 'gemini-2.5-flash',
  },
  lastUpdatedAt: Date.now(),
};

export function loadGameState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_GAME_STATE };
    const parsed = JSON.parse(raw);

    const elapsedMinutes = Math.max(0, (Date.now() - (parsed.lastUpdatedAt || Date.now())) / 60000);
    const decay = Math.min(25, Math.floor(elapsedMinutes / 15));

    const mergedStats = {
      hunger: Math.max(20, (parsed.stats?.hunger ?? 78) - decay),
      happiness: Math.max(20, (parsed.stats?.happiness ?? 82) - Math.floor(decay * 0.8)),
      energy: Math.max(25, (parsed.stats?.energy ?? 85) - Math.floor(decay * 0.6)),
    };

    const xp = parsed.xp ?? 0;

    // Migración v2: nuevo catálogo de 30+ prendas con ajuste por especie.
    // - La mascota activa pasa a ser el zorrito.
    // - Se descartan las prendas del catálogo anterior (se reembolsan 100 monedas).
    let migrated = parsed;
    if ((parsed.schema ?? 1) < SAVE_SCHEMA) {
      const keepOwned = (parsed.ownedItems || []).filter((id) => id === 'tarboush');
      const wasPandaDefault = ['Nono', 'Koko', 'Semsem', 'نونو', 'كوكو'].includes(parsed.petName);
      const foxDefaultName = parsed.petGender === 'f' ? 'لوزة' : 'سمسم';
      migrated = {
        ...parsed,
        schema: SAVE_SCHEMA,
        petId: 'fox',
        petName: wasPandaDefault ? foxDefaultName : parsed.petName,
        coins: (parsed.coins ?? 0) + 100,
        ownedItems: keepOwned.concat((parsed.ownedItems || []).filter((id) => /^(win_|lamp_|wall_|furn_|deco_|rug_)/.test(id))),
        equipped: { ...DEFAULT_GAME_STATE.equipped, head: keepOwned.includes('tarboush') && parsed.equipped?.head === 'tarboush' ? 'tarboush' : null },
      };
    }

    const todayStr = getTodayDateStr();
    const rawHabits = Array.isArray(migrated.habits) && migrated.habits.length > 0
      ? migrated.habits
      : DEFAULT_INITIAL_HABITS;
    const needsDailyReset = (migrated.lastHabitResetDate || todayStr) !== todayStr;
    const normalizedHabits = needsDailyReset
      ? rawHabits.map((h) => ({
          ...h,
          completedToday: h.isDaily === false ? h.completedToday : false,
        }))
      : rawHabits;

    return {
      ...DEFAULT_GAME_STATE,
      ...migrated,
      level: Math.max(parsed.level ?? 1, calculateLevelFromXp(xp)),
      stats: mergedStats,
      equipped: {
        ...DEFAULT_GAME_STATE.equipped,
        ...(migrated.equipped || {}),
      },
      equippedRoom: {
        ...DEFAULT_EQUIPPED_ROOM,
        ...(migrated.equippedRoom || {}),
      },
      foodInventory: {
        ...(migrated.foodInventory || DEFAULT_GAME_STATE.foodInventory),
      },
      learnedVocab: Array.isArray(migrated.learnedVocab) ? migrated.learnedVocab : [],
      habits: normalizedHabits,
      dailyEnergy: needsDailyReset ? 0 : (migrated.dailyEnergy ?? 0),
      lastHabitResetDate: todayStr,
      activeTimer: migrated.activeTimer || null,
      visualAids: {
        ...DEFAULT_GAME_STATE.visualAids,
        ...(migrated.visualAids || {}),
      },
      settings: {
        ...DEFAULT_GAME_STATE.settings,
        ...(migrated.settings || {}),
      },
      lastUpdatedAt: Date.now(),
    };
  } catch {
    return { ...DEFAULT_GAME_STATE };
  }
}

export function saveGameState(state) {
  try {
    const toSave = {
      ...state,
      lastUpdatedAt: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetGameState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return { ...DEFAULT_GAME_STATE, lastUpdatedAt: Date.now() };
}
