import React, { createContext, useContext } from 'react';

const LanguageContext = createContext({
  nativeLang: 'es',
  showTranslit: true,
  showTranslation: true,
});

export function LanguageProvider({ settings, children }) {
  const value = {
    nativeLang: settings?.studyLanguage || 'es',
    showTranslit: settings?.showTranslit ?? true,
    showTranslation: settings?.showTranslation ?? true,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
