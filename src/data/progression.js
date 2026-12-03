export const LEVEL_PROGRESSION = [
  {
    level: 1,
    rankM: 'جديد في الحي',
    rankF: 'جديدة في الحي',
    bonusCoins: 0,
    unlockLocations: ['home', 'ahwa', 'florist'],
    unlockTextAr: 'بيتك + القهوة + محل الورد',
  },
  {
    level: 2,
    rankM: 'جار لطيف',
    rankF: 'جارة لطيفة',
    bonusCoins: 40,
    unlockLocations: ['souq', 'park'],
    unlockTextAr: 'السوق + الجنينة + هدوم جديدة',
  },
  {
    level: 3,
    rankM: 'وش مألوف',
    rankF: 'وش مألوف',
    bonusCoins: 60,
    unlockLocations: ['bakery', 'post'],
    unlockTextAr: 'الفرن + البوسطة + زينة حيطان جديدة',
  },
  {
    level: 4,
    rankM: 'صاحب الكل',
    rankF: 'صاحبة الكل',
    bonusCoins: 85,
    unlockLocations: ['midan'],
    unlockTextAr: 'الميدان + هدوم نادرة',
  },
  {
    level: 5,
    rankM: 'ابن البلد',
    rankF: 'بنت البلد',
    bonusCoins: 120,
    unlockLocations: ['library'],
    unlockTextAr: 'المكتبة + زيارات مفاجئة من الجيران في بيتك',
  },
];

export function getRankForLevel(level = 1, userGender = 'm') {
  const entry =
    LEVEL_PROGRESSION.find((l) => l.level === level) ||
    LEVEL_PROGRESSION[LEVEL_PROGRESSION.length - 1];
  return userGender === 'f' ? entry.rankF : entry.rankM;
}

export function getLevelInfo(level = 1) {
  return (
    LEVEL_PROGRESSION.find((l) => l.level === level) ||
    LEVEL_PROGRESSION[LEVEL_PROGRESSION.length - 1]
  );
}

export function isLocationUnlocked(locationId, playerLevel = 1) {
  for (const lvl of LEVEL_PROGRESSION) {
    if (lvl.level <= playerLevel && lvl.unlockLocations.includes(locationId)) {
      return true;
    }
  }
  return false;
}

export const LEVEL_UNLOCKS = [
  {
    level: 1,
    rankAr: 'جديد في الحي',
    unlocks: [
      { type: 'room_slot', id: 'p1_1', labelEs: 'Sala inicial', labelAr: 'الصالة' },
      { type: 'neighborhood_zone', id: 'ahwa', labelEs: 'La Cafetería', labelAr: 'القهوة' },
    ],
  },
  {
    level: 2,
    rankAr: 'جار لطيف',
    unlocks: [
      { type: 'room_slot', id: 'p1_2', labelEs: 'Cuarto 2 en Piso 1', labelAr: 'أوضة ٢ (الدور الأول)' },
      { type: 'neighborhood_zone', id: 'souq', labelEs: 'El Mercado', labelAr: 'السوق' },
    ],
  },
  {
    level: 5,
    rankAr: 'وش مألوف',
    unlocks: [
      { type: 'room_slot', id: 'p1_3', labelEs: 'Cuarto 3 en Piso 1', labelAr: 'أوضة ٣ (الدور الأول)' },
      { type: 'feature', id: 'neighbor_visits', labelEs: 'Visitas de vecinos', labelAr: 'زيارات الجيران' },
    ],
  },
  {
    level: 10,
    rankAr: 'صاحب الكل',
    unlocks: [
      { type: 'room_slot', id: 'p2_1', labelEs: 'Piso 2 - Cuarto 4', labelAr: 'الدور التاني - أوضة ٤' },
    ],
  },
  {
    level: 20,
    rankAr: 'نجم الحارة',
    unlocks: [
      { type: 'room_slot', id: 'p2_3', labelEs: 'Piso 2 completo', labelAr: 'الدور التاني كامل' },
    ],
  },
  {
    level: 40,
    rankAr: 'أسطورة الحي',
    unlocks: [
      { type: 'room_slot', id: 'p3_3', labelEs: 'Mansión de 3 pisos', labelAr: 'البيت كله ٣ أدوار' },
      { type: 'ability', id: 'master_egyptian', labelEs: 'Maestro del Árabe Egipcio', labelAr: 'أستاذ العامية المصرية' },
    ],
  },
];

export function getRequiredLevelForLocation(locationId) {
  for (const lvl of LEVEL_PROGRESSION) {
    if (lvl.unlockLocations.includes(locationId)) {
      return lvl.level;
    }
  }
  return 1;
}
