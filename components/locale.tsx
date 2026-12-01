"use client";

import { createContext, useContext } from "react";
import { DEFAULT_LOCALE, type Locale, localePath } from "@/lib/i18n/config";

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

export function LocaleProvider({ lang, children }: { lang: Locale; children: React.ReactNode }) {
  return <LocaleContext.Provider value={lang}>{children}</LocaleContext.Provider>;
}

export const useLang = () => useContext(LocaleContext);

// Messages for the current language, from a messages() pair.
export const useMessages = <T,>(m: Record<Locale, T>): T => m[useContext(LocaleContext)];

// Prefixes an internal path for the current language.
export function useLocalePath() {
  const lang = useContext(LocaleContext);
  return (path: string) => localePath(lang, path);
}
