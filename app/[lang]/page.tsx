import { ArrowRight, CircleAlert, Megaphone, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { AmountPicker } from "@/components/amount";
import { SimplePickCard } from "@/components/simple-pick-card";
import { TipCheckForm } from "@/components/tip-check-form";
import { TodayLight } from "@/components/today-light";
import { Skeleton } from "@/components/ui/skeleton";
import { backtestFor, oddsFor } from "@/lib/backtest/results";
import { getMarketOverview, getPicks } from "@/lib/data";
import { signedPct } from "@/lib/format";
import { DEFAULT_HORIZON, HORIZONS } from "@/lib/horizon";
import { localePath } from "@/lib/i18n/config";
import { common } from "@/lib/i18n/messages/common";
import { learn, type LessonId } from "@/lib/i18n/messages/learn";
import { simple } from "@/lib/i18n/messages/simple";
import { getLang } from "@/lib/i18n/server";
import { marketHealth } from "@/lib/market-health";
import { plainReasons, topPicks } from "@/lib/report-card";
import { isBuyableToday } from "@/lib/scoring";

const LESSONS: LessonId[] = ["tips", "stop-loss", "t3", "pumps"];

function HomeSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-64 w-full rounded-3xl" />
      <Skeleton className="h-24 w-full rounded-2xl" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-96 rounded-2xl" />)}
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeView />
    </Suspense>
  );
}

// The beginner home: is today a good day, which few stocks are worth a look, and check a tip. Fixed at the default hold.
async function HomeView() {
  const horizon = HORIZONS[DEFAULT_HORIZON];
  const [picks, overview, lang] = await Promise.all([getPicks(horizon.key), getMarketOverview(), getLang()]);
  const t = simple[lang];
  const bt = backtestFor(horizon.key);
  const health = marketHealth({ market: overview.last, money: overview.money, up: overview.up, down: overview.down, byRegime: bt.byRegime, byMoney: bt.byMoney, lang });
  const top = topPicks(picks, bt.bySymbol).map((p) => ({ p, reasons: plainReasons(p, bt.bySymbol[p.symbol], lang) }));
  const buyable = picks.filter(isBuyableToday).length;
  const tipOptions = picks.map((p) => ({ symbol: p.symbol, name: p.name })).sort((a, b) => a.symbol.localeCompare(b.symbol));
  const red = health.light === "red";
  const lessons = learn[lang].lessons({ adj: common[lang].horizonAdj[horizon.key], wins: Math.round(oddsFor(horizon.key).winRate * 10), median: signedPct(oddsFor(horizon.key).medianNetPct, 1) });
  const stocksHref = localePath(lang, "/stocks");

  return (
    <div className="space-y-8 sm:space-y-10">
      <TodayLight health={health} lang={lang} />

      <section aria-labelledby="amount-h" className="animate-rise space-y-3 [animation-delay:100ms]">
        <h2 id="amount-h" className="text-lg font-semibold tracking-tight">{t.amount.title}</h2>
        <AmountPicker className="max-w-2xl" />
        <p className="text-sm text-muted-foreground">{t.amount.note}</p>
      </section>

      <section aria-labelledby="picks-h" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="picks-h" className="text-xl font-bold tracking-tight sm:text-2xl">{red || top.length === 0 ? t.picks.seeList : t.picks.title(top.length)}</h2>
          {!red && top.length > 0 && (
            <Link href={stocksHref} className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
              {t.picks.seeAll(buyable)} <ArrowRight className="size-4" />
            </Link>
          )}
        </div>

        {red || top.length === 0 ? (
          <div className="animate-rise space-y-2 rounded-2xl border bg-card p-5 sm:p-6">
            <p className="text-lg font-semibold">{red ? t.picks.redTitle : t.picks.noneTitle}</p>
            <p className="max-w-2xl text-muted-foreground">{red ? t.picks.redText : t.picks.noneText}</p>
            <Link href={stocksHref} className="inline-flex items-center gap-1 pt-1 text-sm font-semibold text-primary hover:underline">
              {t.picks.showAnyway} <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {top.map(({ p, reasons }, i) => <SimplePickCard key={p.symbol} p={p} reasons={reasons} horizon={horizon} index={i} />)}
          </div>
        )}

        <p className="flex items-start gap-2.5 rounded-2xl border border-dashed p-4 text-sm leading-relaxed text-muted-foreground">
          <CircleAlert className="mt-0.5 size-4 shrink-0 text-warning" />
          <span>
            {t.picks.honest}{" "}
            <Link href={localePath(lang, "/risks")} className="font-semibold text-primary hover:underline">{t.picks.why}</Link>
          </span>
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="tip-h" className="flex flex-col gap-3 rounded-3xl bg-foreground p-5 text-background sm:p-7 dark:bg-card dark:text-foreground dark:ring-1 dark:ring-border">
          <h2 id="tip-h" className="flex items-center gap-2 text-xl font-bold tracking-tight sm:text-2xl">
            <Megaphone className="size-5 shrink-0" /> {t.tip.title}
          </h2>
          <p className="max-w-xl text-background/75 dark:text-muted-foreground">{t.tip.text}</p>
          <TipCheckForm options={tipOptions} lang={lang} className="mt-1 max-w-xl [&_input]:text-foreground" />
        </section>

        <section aria-labelledby="learn-h" className="space-y-3">
          <h2 id="learn-h" className="text-lg font-semibold tracking-tight">{t.lessons}</h2>
          <div className="grid gap-2">
            {LESSONS.map((id) => (
              <Link key={id} href={localePath(lang, `/learn#${id}`)} className="flex min-h-12 items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 transition-colors hover:border-primary/40 hover:bg-accent">
                <span className="font-medium">{lessons[id].title}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{t.minRead}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section aria-labelledby="trust-h" className="flex flex-col gap-3 rounded-2xl border bg-card p-5 sm:flex-row sm:items-start sm:gap-5">
        <ShieldCheck className="size-8 shrink-0 text-success" />
        <div className="space-y-1.5">
          <h2 id="trust-h" className="font-semibold">{t.trust.title}</h2>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            {t.trust.points.map((x) => <li key={x}>{x}</li>)}
            <li>
              {t.trust.record}{" "}
              <Link href={localePath(lang, "/track-record")} className="font-semibold text-primary hover:underline">{t.trust.recordLink}</Link>
              {" · "}
              <Link href={localePath(lang, "/about")} className="font-semibold text-primary hover:underline">{t.trust.about}</Link>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
