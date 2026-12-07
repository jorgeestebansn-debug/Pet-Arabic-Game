export const DICTIONARY_CATEGORIES = [
  { id: 'all', icon: '📚', ar: 'الكل', translit: 'El-kol', es: 'Todo', en: 'All' },
  { id: 'expressions', icon: '💬', ar: 'تعبيرات يومية', translit: "Ta'beerat yawmeyya", es: 'Expresiones', en: 'Expressions' },
  { id: 'verbs', icon: '🏃', ar: 'أفعال', translit: "Af'al", es: 'Verbos', en: 'Verbs' },
  { id: 'food', icon: '🍲', ar: 'أكل وشرب', translit: 'Akl w shorb', es: 'Comida', en: 'Food & Drink' },
  { id: 'home', icon: '🏠', ar: 'البيت', translit: 'El-beit', es: 'Casa', en: 'Home' },
  { id: 'people', icon: '👥', ar: 'ناس وجسم', translit: 'Nas w gesm', es: 'Personas y cuerpo', en: 'People & Body' },
  { id: 'places', icon: '🚕', ar: 'أماكن وشارع', translit: "Amaken w share'", es: 'Lugares y calle', en: 'Places & Street' },
  { id: 'adjectives', icon: '✨', ar: 'صفات', translit: 'Sefat', es: 'Adjetivos', en: 'Adjectives' },
  { id: 'time_numbers', icon: '⏰', ar: 'وقت وأرقام', translit: "Wa't w arqam", es: 'Tiempo y números', en: 'Time & Numbers' },
  { id: 'general', icon: '🧩', ar: 'متنوع', translit: "Motanawwe'", es: 'General', en: 'General' },
];

export const DICTIONARY_CATEGORY_MAP = Object.fromEntries(
  DICTIONARY_CATEGORIES.map((c) => [c.id, c])
);
