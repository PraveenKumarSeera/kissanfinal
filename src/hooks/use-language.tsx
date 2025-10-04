"use client";

import React, { createContext, useContext, useState, useEffect, useMemo, type ReactNode } from 'react';
import en from '@/messages/en.json';
import hi from '@/messages/hi.json';

const translations: Record<string, any> = { en, hi };

type LanguageContextType = {
  language: string;
  setLanguage: (language: string) => void;
  t: (key: string, ...args: (string | number)[]) => string;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState('hi');

  useEffect(() => {
    const storedLanguage = localStorage.getItem('language');
    if (storedLanguage && translations[storedLanguage]) {
      setLanguage(storedLanguage);
    }
  }, []);

  const handleSetLanguage = (lang: string) => {
    if (translations[lang]) {
      setLanguage(lang);
      localStorage.setItem('language', lang);
    }
  };

  const t = (key: string, ...args: (string | number)[]): string => {
    const keys = key.split('.');
    let result = translations[language];
    for (const k of keys) {
      result = result?.[k];
      if (result === undefined) {
        // Fallback to English if translation is missing
        let fallback = translations['en'];
        for (const fk of keys) {
          fallback = fallback?.[fk];
        }
        if (fallback === undefined) {
          return key;
        }
        result = fallback;
        break;
      }
    }

    if (typeof result === 'string') {
        return result.replace(/{(\d+)}/g, (match, index) => {
            return typeof args[index] !== 'undefined' ? String(args[index]) : match;
        });
    }

    return String(result || key);
  };

  const value = useMemo(() => ({
    language,
    setLanguage: handleSetLanguage,
    t,
  }), [language]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
