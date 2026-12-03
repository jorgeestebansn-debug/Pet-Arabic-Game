export const FRIENDSHIP_LEVELS = [
  { level: 0, minPoints: 0, titleM: 'غريب', titleF: 'غريبة' },
  { level: 1, minPoints: 20, titleM: 'معرفة', titleF: 'معرفة' },
  { level: 2, minPoints: 50, titleM: 'زميل', titleF: 'زميلة' },
  { level: 3, minPoints: 90, titleM: 'صاحب', titleF: 'صاحبة' },
  { level: 4, minPoints: 140, titleM: 'صاحب غالي', titleF: 'صاحبة غالية' },
  { level: 5, minPoints: 200, titleM: 'أقرب صاحب', titleF: 'أقرب صاحبة' },
];

export const NEIGHBORS = [
  {
    id: 'cat',
    speciesId: 'cat',
    nameAr: 'القط',
    gender: 'm',
    locationId: 'ahwa',
    locationNameAr: 'القهوة',
    locationIcon: '☕',
    unlockLevel: 1,
    personalityAr: 'حكيم وعارف كل حكايات الحي. بيحب الشاي بالنعناع.',
    topicAr: 'التحيات والأحوال',
    rewards: [
      { level: 1, labelAr: '٣٠ جنيه + سر القهوة' },
      { level: 2, labelAr: 'طرابيزة شاي للبيت' },
      { level: 3, labelAr: 'طربوش مصري أصلي' },
      { level: 4, labelAr: 'مهمة مشتركة مع الباندا' },
      { level: 5, labelAr: 'فانوس ذهبي + زيارة في بيتك' },
    ],
  },
  {
    id: 'rabbit',
    speciesId: 'rabbit',
    nameAr: 'الأرنبة',
    gender: 'f',
    locationId: 'florist',
    locationNameAr: 'محل الورد',
    locationIcon: '🌸',
    unlockLevel: 1,
    personalityAr: 'لطيفة وبتنسى حاجاتها دايماً وسط الورد.',
    topicAr: 'الألوان والحاجات اللي بتحبها',
    rewards: [
      { level: 1, labelAr: '٣٠ جنيه + سر الورد' },
      { level: 2, labelAr: 'زرعة جميلة للبيت' },
      { level: 3, labelAr: 'توكة نجمة صفرا' },
      { level: 4, labelAr: 'مهمة مشتركة مع العصفورة' },
      { level: 5, labelAr: 'هدية خاصة + زيارة في بيتك' },
    ],
  },
  {
    id: 'raccoon',
    speciesId: 'raccoon',
    nameAr: 'الراكون',
    gender: 'm',
    locationId: 'souq',
    locationNameAr: 'السوق',
    locationIcon: '🛍️',
    unlockLevel: 2,
    personalityAr: 'تاجر شاطر وبيحب الفصال في الأسعار.',
    topicAr: 'الأرقام والأسعار والهدوم',
    rewards: [
      { level: 1, labelAr: '٤٠ جنيه + سر التجارة' },
      { level: 2, labelAr: 'سجادة كليم للبيت' },
      { level: 3, labelAr: 'خصم ٢٠٪ دايم في السوق' },
      { level: 4, labelAr: 'مهمة مشتركة مع الغزال' },
      { level: 5, labelAr: 'تاج ذهبي + زيارة في بيتك' },
    ],
  },
  {
    id: 'penguin',
    speciesId: 'penguin',
    nameAr: 'البطريق',
    gender: 'm',
    locationId: 'park',
    locationNameAr: 'الجنينة',
    locationIcon: '🌳',
    unlockLevel: 2,
    personalityAr: 'لسه ناقل زيك وبيشتكي من الحر في القاهرة.',
    topicAr: 'الكلام اليومي والنفي (مش)',
    rewards: [
      { level: 1, labelAr: '٣٥ جنيه + حكاية السفر' },
      { level: 2, labelAr: 'شال أزرق دافي' },
      { level: 3, labelAr: 'نضارة شمس' },
      { level: 4, labelAr: 'مهمة مشتركة مع القط' },
      { level: 5, labelAr: 'هدية خاصة + زيارة في بيتك' },
    ],
  },
  {
    id: 'panda',
    speciesId: 'panda',
    nameAr: 'الباندا',
    gender: 'm',
    locationId: 'bakery',
    locationNameAr: 'الفرن',
    locationIcon: '🥖',
    unlockLevel: 3,
    personalityAr: 'شيف شاطر بيدوّر على وصفة جدته السرية.',
    topicAr: 'الأكل والمكونات (عايز/عايزة)',
    rewards: [
      { level: 1, labelAr: '٤٠ جنيه + سر العجينة' },
      { level: 2, labelAr: 'أكل مصري مجاني' },
      { level: 3, labelAr: 'سويتر أخضر' },
      { level: 4, labelAr: 'مهمة مشتركة مع الراكون' },
      { level: 5, labelAr: 'هدية خاصة + زيارة في بيتك' },
    ],
  },
  {
    id: 'bluebird',
    speciesId: 'bluebird',
    nameAr: 'العصفورة',
    gender: 'f',
    locationId: 'post',
    locationNameAr: 'البوسطة',
    locationIcon: '✉️',
    unlockLevel: 3,
    personalityAr: 'نشيطة جداً وبتوصل رسايل الجيران كل يوم.',
    topicAr: 'الروتين اليومي والمواعيد',
    rewards: [
      { level: 1, labelAr: '٣٥ جنيه + سر البوسطة' },
      { level: 2, labelAr: 'ساعة حيط للبيت' },
      { level: 3, labelAr: 'أجنحة ملاك' },
      { level: 4, labelAr: 'مهمة مشتركة مع السنجابة' },
      { level: 5, labelAr: 'هدية خاصة + زيارة في بيتك' },
    ],
  },
  {
    id: 'deer',
    speciesId: 'deer',
    nameAr: 'الغزال',
    gender: 'm',
    locationId: 'midan',
    locationNameAr: 'الميدان',
    locationIcon: '🚌',
    unlockLevel: 4,
    personalityAr: 'مسافر على طول وبيحكي عن كل حتة زارها.',
    topicAr: 'الاتجاهات والأماكن والمستقبل',
    rewards: [
      { level: 1, labelAr: '٤٥ جنيه + سر السفر' },
      { level: 2, labelAr: 'شباك القاهرة' },
      { level: 3, labelAr: 'شنطة سفر خضرا' },
      { level: 4, labelAr: 'مهمة مشتركة مع البطريق' },
      { level: 5, labelAr: 'هدية خاصة + زيارة في بيتك' },
    ],
  },
  {
    id: 'squirrel',
    speciesId: 'squirrel',
    nameAr: 'السنجابة',
    gender: 'f',
    locationId: 'library',
    locationNameAr: 'المكتبة',
    locationIcon: '📚',
    unlockLevel: 5,
    personalityAr: 'بتجمع يوميات الحي القديمة وبتحب القراية.',
    topicAr: 'الماضي والحكايات (إمبارح)',
    rewards: [
      { level: 1, labelAr: '٥٠ جنيه + سر المكتبة' },
      { level: 2, labelAr: 'رف كتب للبيت' },
      { level: 3, labelAr: 'نضارة مدورة' },
      { level: 4, labelAr: 'مهمة مشتركة مع الأرنبة' },
      { level: 5, labelAr: 'هدية أسطورية + زيارة في بيتك' },
    ],
  },
];

export function getFriendshipLevelFromPoints(points = 0) {
  let lvl = 0;
  for (const f of FRIENDSHIP_LEVELS) {
    if (points >= f.minPoints) lvl = f.level;
  }
  return lvl;
}

export function getFriendshipTitle(level = 0, gender = 'm') {
  const entry = FRIENDSHIP_LEVELS.find((f) => f.level === level) || FRIENDSHIP_LEVELS[0];
  return gender === 'f' ? entry.titleF : entry.titleM;
}

export function getActiveNeighbors(playerPetId = 'fox') {
  return NEIGHBORS.filter((n) => n.speciesId !== playerPetId);
}
