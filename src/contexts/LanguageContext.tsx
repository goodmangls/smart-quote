import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { LANGUAGE_TAGS, Language, isLanguage, translations } from '../i18n/translations';

// Language auto-detection removed — English default for global partners
// Admin can switch via language selector in header

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  // A simple translation function
  t: (key: keyof (typeof translations)['en']) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Fixed-language screens hold a lock on the document language while mounted.
// A list (not a plain setter) because child effects run before the provider's
// own effect, which would otherwise overwrite it. Returns the release function.
const DocumentLanguageLockContext = createContext<(lang: Language) => () => void>(() => () => {});

type TranslationKey = keyof (typeof translations)['en'];

// One lookup for every provider: the chosen language, then English, then the key.
const translate = (language: Language, key: TranslationKey): string =>
  translations[language][key] ?? translations.en[key] ?? key;

// Domains that should always initialize in English regardless of saved preference.
// Global-facing marketing/partner domains default to English for international visitors.
// Users can still manually switch via the language selector; the selection is saved,
// but each new visit re-initializes to English.
const ENGLISH_ONLY_HOSTS = ['bridgelogis.com'];

function isEnglishOnlyHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return ENGLISH_ONLY_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    // bridgelogis.com (and subdomains) always defaults to English on each visit.
    if (isEnglishOnlyHost()) return 'en';

    // Other domains (vercel.app, localhost, etc.) respect the user's saved preference.
    // Guarded for the build-time prerender (no localStorage under Node).
    if (typeof localStorage === 'undefined') return 'en';
    // A language no longer offered (ja, cn before 2026-12-17) falls back to English.
    const saved = localStorage.getItem('smartQuoteLanguage');
    return isLanguage(saved) ? saved : 'en';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('smartQuoteLanguage', lang);
  };

  const t = (key: TranslationKey): string => translate(language, key);

  const [locks, setLocks] = useState<{ lang: Language }[]>([]);
  const lockDocumentLanguage = useCallback((lang: Language) => {
    const lock = { lang };
    setLocks((held) => [...held, lock]);
    return () => setLocks((held) => held.filter((other) => other !== lock));
  }, []);
  const documentLanguage = locks.at(-1)?.lang ?? language;

  // WCAG 3.1.1: keep <html lang> in step with what is on screen.
  useEffect(() => {
    document.documentElement.lang = LANGUAGE_TAGS[documentLanguage];
  }, [documentLanguage]);

  return (
    <DocumentLanguageLockContext.Provider value={lockDocumentLanguage}>
      <LanguageContext.Provider value={{ language, setLanguage, t }}>
        {children}
      </LanguageContext.Provider>
    </DocumentLanguageLockContext.Provider>
  );
};

/** Renders its children in one language whatever language is selected, without
 *  changing the saved preference. /resources is Korean because its articles are. */
export const FixedLanguage: React.FC<{ language: Language; children: React.ReactNode }> = ({
  language,
  children,
}) => {
  const outer = useContext(LanguageContext);
  const lockDocumentLanguage = useContext(DocumentLanguageLockContext);
  useEffect(() => lockDocumentLanguage(language), [lockDocumentLanguage, language]);
  const value: LanguageContextType = {
    language,
    setLanguage: outer?.setLanguage ?? (() => {}),
    t: (key) => translate(language, key),
  };
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

/**
 * Renders its children in English whatever language is selected. Used for the
 * sign-in screens (/login, /signup, /auth/verify): they are the first thing an
 * overseas partner sees, and there is no language switch before sign-in.
 *
 * The saved preference is left alone — an admin who chose Korean gets Korean
 * again once signed in. setLanguage still reaches the outer provider.
 */
export const EnglishOnly: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <FixedLanguage language='en'>{children}</FixedLanguage>
);

// eslint-disable-next-line react-refresh/only-export-components
export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
