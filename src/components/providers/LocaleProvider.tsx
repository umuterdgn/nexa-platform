"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import {
  TRANSLATIONS,
  SUPPORTED_LOCALES,
  type NexaLocale,
  type NexaDictionary,
} from "@/lib/i18n/translations";

interface LocaleContextValue {
  locale: NexaLocale;
  dict: NexaDictionary;
  setLocale: (next: NexaLocale) => void;
}

const STORAGE_KEY = "nexa_locale";

const LocaleContext = createContext<LocaleContextValue>({
  locale: "tr",
  dict: TRANSLATIONS.tr,
  setLocale: () => {},
});

function detectSystemLocale(): NexaLocale {
  if (typeof navigator === "undefined") return "tr";
  const candidates =
    Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language || "tr"];

  for (const lang of candidates) {
    const base = String(lang || "").toLowerCase().split("-")[0];
    if (SUPPORTED_LOCALES.includes(base as NexaLocale)) {
      return base as NexaLocale;
    }
  }
  return "tr";
}

function applyLocaleToDocument(locale: NexaLocale) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = locale;
  document.documentElement.dir = TRANSLATIONS[locale].dir;
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<NexaLocale>("tr");

  useEffect(() => {
    let resolved: NexaLocale = "tr";
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as NexaLocale | null;
      if (saved && SUPPORTED_LOCALES.includes(saved)) {
        resolved = saved;
      } else {
        resolved = detectSystemLocale();
      }
    } catch {
      resolved = detectSystemLocale();
    }
    setLocaleState(resolved);
    applyLocaleToDocument(resolved);
  }, []);

  const setLocale = useCallback((next: NexaLocale) => {
    setLocaleState(next);
    applyLocaleToDocument(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
      document.cookie = `nexa_locale=${next}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // ignore storage errors
    }
  }, []);

  return (
    <LocaleContext.Provider
      value={{
        locale,
        dict: TRANSLATIONS[locale],
        setLocale,
      }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}
