import { lang as rootLang } from "next/root-params";
import { DEFAULT_LOCALE, isLocale, type Locale } from "./config";

// Current language from the /[lang] root segment; works in any Server Component without props.
export async function getLang(): Promise<Locale> {
  const l = await rootLang();
  return isLocale(l) ? l : DEFAULT_LOCALE;
}
