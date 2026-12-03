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

export function getRequiredLevelForLocation(locationId) {
  for (const lvl of LEVEL_PROGRESSION) {
    if (lvl.unlockLocations.includes(locationId)) {
      return lvl.level;
    }
  }
  return 1;
}
