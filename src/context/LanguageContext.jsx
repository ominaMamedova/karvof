'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { getTranslation } from '@/lib/translations';

const LanguageContext = createContext(undefined);

export const languages = [
  { code: 'uz', label: "o'zbek", flag: '🇺🇿' },
  { code: 'ru', label: 'русский', flag: '🇷🇺' },
  { code: 'en', label: 'english', flag: '🇺🇸' },
];

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState('uz');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLang = localStorage.getItem('karvo_lang') || 'uz';
      setTimeout(() => {
        if (savedLang !== language) {
          setLanguage(savedLang);
        }
        setIsLoaded(true);
      }, 0);
      document.cookie = `karvo_lang=${savedLang}; path=/; max-age=31536000`;
    }
  }, [language]);

  const changeLanguage = (newLang) => {
    setLanguage(newLang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('karvo_lang', newLang);
      document.cookie = `karvo_lang=${newLang}; path=/; max-age=31536000`;
      window.location.reload();
    }
  };

  const t = (key) => {
    return getTranslation(language, key);
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        changeLanguage,
        languages,
        isLoaded,
        t
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    return {
      language: 'uz',
      changeLanguage: () => {},
      languages,
      isLoaded: false
    };
  }
  return context;
}
