import type { Locale } from "./config";

// Pairs English and Nepali messages; typing Nepali as the English shape makes a missing key a type error.
export const messages = <T,>(en: T, ne: NoInfer<T>) => ({ en, ne }) as Record<Locale, T>;
