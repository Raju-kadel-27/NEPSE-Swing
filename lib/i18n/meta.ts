import type { Metadata } from "next";
import { SITE_NAME } from "../site";
import { type Locale, localePath } from "./config";

// Canonical URL, hreflang links and Open Graph basics for a page in one language; path is the English path.
export function pageMeta(lang: Locale, path: string, m: { title?: string; description?: string; ogTitle?: string } = {}): Metadata {
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: localePath(lang, path), languages: { en: path, ne: localePath("ne", path), "x-default": path } },
    openGraph: { type: "website", siteName: SITE_NAME, locale: lang === "ne" ? "ne_NP" : "en_US", url: localePath(lang, path), title: m.ogTitle ?? m.title, description: m.description },
  };
}
