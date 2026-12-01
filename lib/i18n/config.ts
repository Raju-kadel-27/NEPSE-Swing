export const LOCALES = ["en", "ne"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export const isLocale = (v: string | undefined): v is Locale => !!v && (LOCALES as readonly string[]).includes(v);

// English stays at the bare path; Nepali gets a /ne prefix ("/stock/NABIL?h=1w" -> "/ne/stock/NABIL?h=1w", "/" -> "/ne").
export function localePath(lang: Locale, path: string): string {
  if (lang === DEFAULT_LOCALE) return path;
  if (path === "/" || path.startsWith("/?") || path.startsWith("/#")) return `/${lang}${path.slice(1)}`;
  return `/${lang}${path}`;
}

// The same page in the other language, from the current pathname.
export function switchLocalePath(pathname: string, to: Locale): string {
  const bare = pathname.replace(/^\/ne(?=\/|$)/, "") || "/";
  return localePath(to, bare);
}
