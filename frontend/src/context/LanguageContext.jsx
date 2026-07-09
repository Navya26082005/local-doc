import React, { createContext, useContext, useState } from 'react';
import { en } from '../translations/en';
import { te } from '../translations/te';
import { ta } from '../translations/ta';

const LanguageContext = createContext(null);

const translations = { en, te, ta };

export const LanguageProvider = ({ children }) => {
  // Read saved locale or default to english
  const [locale, setLocale] = useState(() => {
    return localStorage.getItem('localdoc_locale') || 'en';
  });

  const changeLanguage = (newLocale) => {
    if (translations[newLocale]) {
      setLocale(newLocale);
      localStorage.setItem('localdoc_locale', newLocale);
    }
  };

  // Translation function helper
  const t = (key) => {
    const dictionary = translations[locale] || translations['en'];
    return dictionary[key] || translations['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ locale, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
};
