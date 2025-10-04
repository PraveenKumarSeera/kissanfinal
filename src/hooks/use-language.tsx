"use client";

import React, { createContext, useContext, useState, useEffect, useMemo, type ReactNode } from 'react';
import en from '@/messages/en.json';
import hi from '@/messages/hi.json';
import bn from '@/messages/bn.json';
import ta from '@/messages/ta.json';
import te from '@/messages/te.json';
import mr from '@/messages/mr.json';
import gu from '@/messages/gu.json';
import kn from '@/messages/kn.json';
import ml from '@/messages/ml.json';

const translations: Record<string, any> = { en, hi, bn, ta, te, mr, gu, kn, ml };

type LanguageContextType = {
  language: string;
  setLanguage: (language: string) => void;
  t: (key: string, ...args: (string | number)[]) => string;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState('hi');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const storedLanguage = localStorage.getItem('language');
    if (storedLanguage && translations[storedLanguage]) {
      setLanguage(storedLanguage);
    }
  }, []);

  const handleSetLanguage = (lang: string) => {
    if (translations[lang]) {
      setLanguage(lang);
      if (typeof window !== 'undefined') {
        localStorage.setItem('language', lang);
      }
    }
  };

  const t = (key: string, ...args: (string | number)[]): string => {
    const effectiveLanguage = isMounted ? language : 'hi';
    const keys = key.split('.');
    let result = translations[effectiveLanguage];
    for (const k of keys) {
      result = result?.[k];
      if (result === undefined) {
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
  }), [language, isMounted]);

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
