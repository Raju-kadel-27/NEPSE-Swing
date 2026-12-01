import type { MetadataRoute } from "next";
import { getMeta } from "@/lib/data";
import { localePath } from "@/lib/i18n/config";
import { stockHref } from "@/lib/horizon";
import { SITE_URL } from "@/lib/site";

const PAGES: { path: string; changeFrequency: "daily" | "weekly" | "monthly"; priority: number }[] = [
  { path: "/", changeFrequency: "daily", priority: 1 },
  { path: "/stocks", changeFrequency: "daily", priority: 0.9 },
  { path: "/check", changeFrequency: "monthly", priority: 0.9 },
  { path: "/risks", changeFrequency: "monthly", priority: 0.8 },
  { path: "/learn", changeFrequency: "monthly", priority: 0.8 },
  { path: "/track-record", changeFrequency: "weekly", priority: 0.6 },
  { path: "/methodology", changeFrequency: "monthly", priority: 0.5 },
  { path: "/about", changeFrequency: "monthly", priority: 0.4 },
];

const url = (path: string) => SITE_URL + (path === "/" ? "" : path);

// One entry per page and language, each listing its English and Nepali versions.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { symbols, asOf, isDemo } = await getMeta();
  const lastModified = new Date(asOf + "T00:00:00Z");
  const stocks = isDemo ? [] : symbols.map((s) => ({ path: stockHref(s), changeFrequency: "daily" as const, priority: 0.7 }));
  return [...PAGES, ...stocks].flatMap((p) => {
    const languages = { en: url(p.path), ne: url(localePath("ne", p.path)) };
    return (["en", "ne"] as const).map((lang) => ({ url: languages[lang], lastModified, changeFrequency: p.changeFrequency, priority: p.priority, alternates: { languages } }));
  });
}
