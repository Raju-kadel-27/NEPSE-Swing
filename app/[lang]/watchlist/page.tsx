import { Star } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { WatchlistView } from "@/components/watchlist-view";
import { backtestFor } from "@/lib/backtest/results";
import { getMeta, getPicks } from "@/lib/data";
import { longDate } from "@/lib/format";
import { DEFAULT_HORIZON } from "@/lib/horizon";
import { watch } from "@/lib/i18n/messages/watch";
import { pageMeta } from "@/lib/i18n/meta";
import { getLang } from "@/lib/i18n/server";
import { buySymbols, watchRows } from "@/lib/watchlist";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  // Each visitor's list lives in their browser, so there is nothing here for search engines.
  return { ...pageMeta(lang, "/watchlist", watch[lang].meta), robots: { index: false } };
}

export default async function WatchlistPage() {
  const lang = await getLang();
  const t = watch[lang];
  return (
    <div className="space-y-6">
      <PageHeader icon={Star} eyebrow={t.eyebrow} title={t.title}>
        <p>{t.intro}</p>
        <p className="text-xs">{t.private}</p>
      </PageHeader>
      <Suspense fallback={<Skeleton className="h-40 w-full rounded-2xl" />}>
        <WatchlistData />
      </Suspense>
    </div>
  );
}

// Every stock as a small row, so the client can show whichever ones this visitor watches.
async function WatchlistData() {
  const [picks, { asOf }, lang] = await Promise.all([getPicks(DEFAULT_HORIZON), getMeta(), getLang()]);
  const { bySymbol } = backtestFor(DEFAULT_HORIZON);
  return <WatchlistView rows={watchRows(picks, bySymbol)} buyNow={buySymbols(picks, bySymbol)} asOf={asOf} updated={watch[lang].updated(longDate(asOf))} />;
}
