import type { MetadataRoute } from "next";
import { getMeta } from "@/lib/data";
import { stockHref } from "@/lib/horizon";
import { SITE_URL } from "@/lib/site";

const PAGES: { path: string; changeFrequency: "daily" | "weekly" | "monthly"; priority: number }[] = [
  { path: "", changeFrequency: "daily", priority: 1 },
  { path: "/check", changeFrequency: "monthly", priority: 0.9 },
  { path: "/risks", changeFrequency: "monthly", priority: 0.8 },
  { path: "/learn", changeFrequency: "monthly", priority: 0.8 },
  { path: "/track-record", changeFrequency: "weekly", priority: 0.6 },
  { path: "/methodology", changeFrequency: "monthly", priority: 0.5 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { symbols, asOf, isDemo } = await getMeta();
  const lastModified = new Date(asOf + "T00:00:00Z");
  const stocks = isDemo ? [] : symbols.map((s) => ({ url: SITE_URL + stockHref(s), lastModified, changeFrequency: "daily" as const, priority: 0.7 }));
  return [...PAGES.map((p) => ({ url: SITE_URL + p.path, lastModified, changeFrequency: p.changeFrequency, priority: p.priority })), ...stocks];
}
