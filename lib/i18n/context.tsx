"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import en from "@/locales/en.json";
import km from "@/locales/km.json";

export type Locale = "en" | "km";

type Dictionaries = {
  en: typeof en;
  km: typeof km;
};

const dictionaries: Dictionaries = { en, km };

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, replacements?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = "app_locale";
const COOKIE_KEY = "NEXT_LOCALE";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Determine initial locale from localStorage, cookies, or navigator
    let initialLocale: Locale = "en";

    try {
      const stored = localStorage.getItem(STORAGE_KEY) as Locale | null;
      if (stored === "en" || stored === "km") {
        initialLocale = stored;
      } else {
        const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE_KEY}=([^;]*)`));
        const cookieVal = match ? decodeURIComponent(match[1]) : null;
        if (cookieVal === "en" || cookieVal === "km") {
          initialLocale = cookieVal as Locale;
        } else if (typeof navigator !== "undefined" && navigator.language?.startsWith("km")) {
          initialLocale = "km";
        }
      }
    } catch {
      // Fallback to default
    }

    setLocaleState(initialLocale);
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("lang", initialLocale);
    }
    setMounted(true);
  }, []);

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("lang", newLocale);
    }
    try {
      localStorage.setItem(STORAGE_KEY, newLocale);
      document.cookie = `${COOKIE_KEY}=${newLocale}; path=/; max-age=31536000; SameSite=Lax`;
    } catch (e) {
      console.error("Failed to persist locale choice", e);
    }
  };

  const t = (key: string, replacements?: Record<string, string | number>): string => {
    const dict = dictionaries[locale] || dictionaries.en;
    const fallbackDict = dictionaries.en;

    const keys = key.split(".");
    
    // Attempt to traverse active locale dictionary
    let value: any = dict;
    for (const k of keys) {
      if (value && typeof value === "object" && k in value) {
        value = value[k];
      } else {
        value = undefined;
        break;
      }
    }

    // Fallback to English dictionary if not found in active locale
    if (value === undefined) {
      value = fallbackDict;
      for (const k of keys) {
        if (value && typeof value === "object" && k in value) {
          value = value[k];
        } else {
          value = key; // Ultimate fallback: return key string
          break;
        }
      }
    }

    if (typeof value !== "string") {
      return key;
    }

    // Handle replacements like {{year}} or {{title}}
    if (replacements) {
      return Object.entries(replacements).reduce((acc, [param, val]) => {
        return acc.replace(new RegExp(`{{\\s*${param}\\s*}}`, "g"), String(val));
      }, value);
    }

    return value;
  };

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t }}>
      <div className={locale === "km" ? "font-sans-khmer" : ""}>
        {children}
      </div>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
