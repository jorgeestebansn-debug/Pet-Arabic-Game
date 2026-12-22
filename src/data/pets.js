import PET_ANCHORS from './petAnchors.json';

/**
 * Datos de las 9 mascotas en Árabe Egipcio Coloquial (العامية المصرية)
 */
export const PETS = [
  {
    id: 'fox',
    nameArM: 'ثعلب',
    nameArF: 'ثعلبة',
    defaultNameM: 'سمسم',
    defaultNameF: 'لوزة',
    personalityAr: 'فضولي وبيحب القعدة ع القهوة وشرب الشاي بالنعناع في القاهرة.',
  },
  {
    id: 'rabbit',
    nameArM: 'أرنب',
    nameArF: 'أرنبة',
    defaultNameM: 'بندق',
    defaultNameF: 'بطة',
    personalityAr: 'لطيف وبيحب النط والكلام الحلو من الصبح بدري.',
  },
  {
    id: 'cat',
    nameArM: 'قط',
    nameArF: 'قطة',
    defaultNameM: 'مشمش',
    defaultNameF: 'بسبوسة',
    personalityAr: 'ملك شوارع الزمالك والمعادي، شياكة وأصالة مصرية.',
  },
  {
    id: 'panda',
    nameArM: 'باندا',
    nameArF: 'باندا',
    defaultNameM: 'كوكو',
    defaultNameF: 'نونو',
    personalityAr: 'هادي وبيحب النوم والأكل، عمره ما يقول لأ لطبق كشري.',
  },
  {
    id: 'deer',
    nameArM: 'غزال',
    nameArF: 'غزالة',
    defaultNameM: 'فارس',
    defaultNameF: 'جميلة',
    personalityAr: 'أنيق ومؤدب، وبيحب التمشية جنب النيل وقت الغروب.',
  },
  {
    id: 'bluebird',
    nameArM: 'عصفور',
    nameArF: 'عصفورة',
    defaultNameM: 'توتو',
    defaultNameF: 'زينة',
    personalityAr: 'بيغني من الصبح وحافظ أمثال وكلام مصري كتير.',
  },
  {
    id: 'squirrel',
    nameArM: 'سنجاب',
    nameArF: 'سنجابة',
    defaultNameM: 'فستق',
    defaultNameF: 'قشطة',
    personalityAr: 'نشيط جداً وبيحب يجمع الجنيهات والحلويات الشرقية.',
  },
  {
    id: 'penguin',
    nameArM: 'بطريق',
    nameArF: 'بطريقة',
    defaultNameM: 'شيكو',
    defaultNameF: 'لولي',
    personalityAr: 'دايماً بيطلب عصير مانجة ساقع عشان حر القاهرة.',
  },
  {
    id: 'raccoon',
    nameArM: 'راكون',
    nameArF: 'راكونة',
    defaultNameM: 'زيكو',
    defaultNameF: 'توتة',
    personalityAr: 'شاطر أوي في الفصال في خان الخليلي وعارف كل الحركات.',
  },
];

PETS.forEach((pet) => {
  const a = PET_ANCHORS[pet.id];
  pet.sprite = `/assets/pets/${pet.id}.png?v=2`;
  pet.bodyGroup = a.bodyGroup;
  pet.anchors = {
    ...a,
    headOffset: { x: a.head.cx, y: a.head.y, rotate: a.head.tilt, scale: a.head.scale },
    eyesOffset: { x: a.eyes.cx, y: a.eyes.y },
    neckOffset: { x: a.neck.cx, y: a.neck.y },
    torsoOffset: { x: a.torso.cx, y: a.torso.y },
    torsoScale: { x: a.torso.w / 40, y: a.torso.h / 28 },
  };
});

export function getPetById(petId) {
  return PETS.find((p) => p.id === petId) || PETS[0];
}

export function getVariantKey(petGender = 'm', userGender = 'm') {
  const pg = petGender === 'f' ? 'f' : 'm';
  const ug = userGender === 'f' ? 'f' : 'm';
  return `pet_${pg}_user_${ug}`;
}

export const ROOM_STATUS_LINES = {
  hungry: {
    pet_m_user_m: {
      arabic: 'أنا جعان أوي! ممكن ناكل كشري أو طعمية؟',
      thoughtIcon: '🍲',
    },
    pet_m_user_f: {
      arabic: 'أنا جعان أوي يا صاحبتي! ممكن تأكليني؟',
      thoughtIcon: '🍲',
    },
    pet_f_user_m: {
      arabic: 'أنا جعانة أوي! ممكن ناكل حاجة حلوة؟',
      thoughtIcon: '🍲',
    },
    pet_f_user_f: {
      arabic: 'أنا جعانة أوي يا قمر! يلا ناكل سوا؟',
      thoughtIcon: '🍲',
    },
  },
  bored: {
    pet_m_user_m: {
      arabic: 'أنا زهقان شوية، تيجي نتكلم مصري سوا؟',
      thoughtIcon: '💬',
    },
    pet_m_user_f: {
      arabic: 'أنا زهقان شوية، تيجي نلعب وندردش سوا؟',
      thoughtIcon: '💬',
    },
    pet_f_user_m: {
      arabic: 'أنا زهقانة، ممكن نتكلم شوية؟',
      thoughtIcon: '💬',
    },
    pet_f_user_f: {
      arabic: 'أنا زهقانة أوي، تيجي نحكي سوا؟',
      thoughtIcon: '💬',
    },
  },
  sleepy: {
    pet_m_user_m: {
      arabic: 'أنا نعسان وتعبان شوية... محتاج عصير أو شاي!',
      thoughtIcon: '💤',
    },
    pet_m_user_f: {
      arabic: 'أنا نعسان خالص... اشربي معايا حاجة تفوقني!',
      thoughtIcon: '💤',
    },
    pet_f_user_m: {
      arabic: 'أنا نعسانة شوية... ممكن عصير مانجة ساقع؟',
      thoughtIcon: '💤',
    },
    pet_f_user_f: {
      arabic: 'أنا نعسانة أوي... يلا نشرب شاي بالنعناع؟',
      thoughtIcon: '💤',
    },
  },
  happy: {
    pet_m_user_m: {
      arabic: 'إزيك النهاردة؟ أنا مبسوط أوي إني معاك يا صاحبي!',
      thoughtIcon: '✨',
    },
    pet_m_user_f: {
      arabic: 'إزيك النهاردة؟ أنا مبسوط أوي إني معاكي!',
      thoughtIcon: '✨',
    },
    pet_f_user_m: {
      arabic: 'يا صباح الفل! أنا مبسوطة أوي معاك النهاردة!',
      thoughtIcon: '✨',
    },
    pet_f_user_f: {
      arabic: 'يا أهلاً! إزيك؟ أنا مبسوطة أوي إني معاكي يا قمر!',
      thoughtIcon: '✨',
    },
  },
};

export const PET_REACTIONS = {
  buy: {
    pet_m_user_m: { arabic: 'يا سلام! شكراً أوي يا جدع، حاجة تحفة!' },
    pet_m_user_f: { arabic: 'يا سلام! شكراً أوي، ذوقك حلو أوي!' },
    pet_f_user_m: { arabic: 'الله! فرحانة أوي، شكراً ليك!' },
    pet_f_user_f: { arabic: 'الله! فرحانة أوي، شكراً ليكي يا حبيبتي!' },
  },
  equip: {
    pet_m_user_m: { arabic: 'حلو أوي! عاجبني، شكلي شيك صح؟' },
    pet_m_user_f: { arabic: 'حلو أوي! عاجبني، إيه رأيك فيا دلوقتي؟' },
    pet_f_user_m: { arabic: 'حلوة أوي عليا! أنا كدة أمورة خالص!' },
    pet_f_user_f: { arabic: 'تحفة عليا! عاجبني أوي، إيه رأيك؟' },
  },
  eat: {
    pet_m_user_m: { arabic: 'مممم! طعمه خطير! تسلم إيدك يا معلم!' },
    pet_m_user_f: { arabic: 'مممم! الأكل ده يجنن! تسلم إيديكي!' },
    pet_f_user_m: { arabic: 'يا سلام! شبعت وبقيت مبسوطة أوي، تسلم إيدك!' },
    pet_f_user_f: { arabic: 'مممم! حلو أوي أوي! تسلم إيديكي يا قمر!' },
  },
  decorate: {
    pet_m_user_m: { arabic: 'الله! الأوضة بقت تحفة ودافية أوي يا معلم!' },
    pet_m_user_f: { arabic: 'الله! الأوضة بقت جميلة أوي، ذوقك يجنن!' },
    pet_f_user_m: { arabic: 'يا سلام! الأوضة نورت وبقت حلوة أوي!' },
    pet_f_user_f: { arabic: 'يا سلام! الأوضة بقت تحفة يا قمر، فرحانة بيها أوي!' },
  },
};
