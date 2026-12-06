import React from 'react';
import { useLanguage } from '../../context/LanguageContext';

const VARIANT_STYLES = {
  nav: {
    wrap: 'flex flex-col items-center text-center leading-tight gap-0 max-w-full',
    ar: 'font-arabic font-extrabold text-[11px] text-[#3d2314] leading-tight truncate max-w-full',
    translit: 'text-[8.5px] font-semibold text-[#8a4f24] leading-tight truncate max-w-full',
    native: 'text-[8.5px] font-bold text-[#5c3920] leading-tight truncate max-w-full',
  },
  tab: {
    wrap: 'flex flex-col items-center text-center leading-tight gap-0 max-w-full',
    ar: 'font-arabic font-extrabold text-[11px] text-[#3d2314] leading-tight truncate max-w-full',
    translit: 'text-[8.5px] font-semibold text-[#8a4f24] leading-tight truncate max-w-full',
    native: 'text-[8.5px] font-bold text-[#5c3920] leading-tight truncate max-w-full',
  },
  button: {
    wrap: 'flex flex-col items-center text-center leading-tight gap-0.5 max-w-full',
    ar: 'font-arabic font-extrabold text-xs text-[#3d2314] leading-tight',
    translit: 'text-[9px] font-semibold text-[#8a4f24] leading-tight',
    native: 'text-[9px] font-bold text-[#5c3920] leading-tight',
  },
  header: {
    wrap: 'flex flex-col leading-tight gap-0.5',
    ar: 'font-arabic font-extrabold text-sm text-[#3d2314] leading-tight',
    translit: 'text-[10px] font-semibold text-[#8a4f24] leading-tight',
    native: 'text-[10px] font-bold text-[#5c3920] leading-tight',
  },
  card: {
    wrap: 'flex flex-col leading-snug gap-0.5',
    ar: 'font-arabic font-extrabold text-sm text-[#3d2314] leading-snug',
    translit: 'text-[11px] font-semibold text-[#8a4f24] leading-tight',
    native: 'text-[11px] font-bold text-[#5c3920] leading-tight',
  },
  dialog: {
    wrap: 'flex flex-col leading-snug gap-0.5',
    ar: 'font-arabic font-extrabold text-sm text-[#3d2314] leading-snug',
    translit: 'text-[11px] font-semibold text-[#8a4f24] leading-tight',
    native: 'text-xs font-bold text-[#5c3920] leading-tight',
  },
};

export default function ArabicText({
  ar = '',
  translit = '',
  es = '',
  en = '',
  variant = 'card',
  className = '',
}) {
  const { nativeLang, showTranslit, showTranslation } = useLanguage();
  const styles = VARIANT_STYLES[variant] || VARIANT_STYLES.card;
  const translation = nativeLang === 'en' ? en || es : es || en;

  return (
    <span className={`${styles.wrap} ${className}`}>
      {ar && (
        <span className={styles.ar} dir="rtl">
          {ar}
        </span>
      )}
      {showTranslit && translit && (
        <span className={styles.translit} dir="ltr">
          {translit}
        </span>
      )}
      {showTranslation && translation && (
        <span className={styles.native} dir="ltr">
          {translation}
        </span>
      )}
    </span>
  );
}
