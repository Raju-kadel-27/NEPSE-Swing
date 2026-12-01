import type { Metadata } from "next";
import { ArrowDown, CalendarDays, ChevronDown, CircleDollarSign, CircleHelp, Crosshair, Landmark, Lightbulb, ListChecks, Megaphone, ShieldCheck, Target, TrendingDown } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { HorizonPicker } from "@/components/horizon-picker";
import { MarketHealthCard } from "@/components/market-health-card";
import { MarketStrip } from "@/components/market-strip";
import { OddsCard } from "@/components/odds-card";
import { PicksExplorer } from "@/components/picks/picks-explorer";
import { ZoneAlerts } from "@/components/picks/zone-alerts";
import { TipCheckForm } from "@/components/tip-check-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { backtestFor, weakHistory } from "@/lib/backtest/results";
import { getMarketOverview, getMeta, getPicks, getSparklines, getZoneChanges } from "@/lib/data";
import { longDate } from "@/lib/format";
import { type Horizon, parseHorizon } from "@/lib/horizon";
import { type Locale, localePath } from "@/lib/i18n/config";
import { common } from "@/lib/i18n/messages/common";
import { home } from "@/lib/i18n/messages/home";
import { pageMeta } from "@/lib/i18n/meta";
import { getLang } from "@/lib/i18n/server";
import { simple } from "@/lib/i18n/messages/simple";
import { shortDay, tradeWindow } from "@/lib/market";
import { marketHealth } from "@/lib/market-health";
import { isBuyableToday, isPreferredPrice, PREFERRED_MAX_PRICE } from "@/lib/scoring";
import { BEAR_MIN_SCORE } from "@/lib/scoring/entry";
import { TIGHT_RATE } from "@/lib/scoring/money";

const steps = (h: Horizon, lang: Locale) => {
  const s = home[lang].steps;
  return [
    { icon: ListChecks, ...s.pick },
    { icon: CircleDollarSign, ...s.range },
    { icon: ShieldCheck, title: s.exits.title, text: s.exits.text(common[lang].horizonLabel[h.key]) },
  ];
};

function StocksSkeleton() {
  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <Skeleton className="h-4 w-64" />
        <Skeleton className="h-9 w-full max-w-xl" />
      </div>
      <Skeleton className="h-28 w-full rounded-2xl" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-80 rounded-2xl" />)}
      </div>
    </div>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return pageMeta(lang, "/stocks", { title: simple[lang].tabs.stocks });
}

// The full list with every tool: hold period, market details, odds and filters. searchParams stream in behind a skeleton.
export default function StocksPage(props: PageProps<"/[lang]/stocks">) {
  return (
    <Suspense fallback={<StocksSkeleton />}>
      <StocksView searchParams={props.searchParams} />
    </Suspense>
  );
}

async function StocksView({ searchParams }: { searchParams: PageProps<"/[lang]/stocks">["searchParams"] }) {
  const horizon = parseHorizon((await searchParams).h);
  const [ds, picks, overview, zone, sparks, lang] = await Promise.all([getMeta(), getPicks(horizon.key), getMarketOverview(), getZoneChanges(horizon.key), getSparklines(), getLang()]);
  const t = home[lang];
  const adj = common[lang].horizonAdj[horizon.key];
  const market = overview.last;
  const buyAnyPrice = picks.filter(isBuyableToday).length;
  const buyToday = picks.filter((p) => isBuyableToday(p) && isPreferredPrice(p)).length;
  const { buyDate } = tradeWindow(ds.asOf);
  const bt = backtestFor(horizon.key);
  const bySymbol = bt.bySymbol;
  const health = marketHealth({ market, money: overview.money, up: overview.up, down: overview.down, byRegime: bt.byRegime, byMoney: bt.byMoney, lang });
  const tipOptions = picks.map((p) => ({ symbol: p.symbol, name: p.name })).sort((a, b) => a.symbol.localeCompare(b.symbol));
  const weak = picks.filter((p) => weakHistory(bySymbol[p.symbol])).map((p) => p.symbol);

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl border bg-card">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_90%_at_0%_0%,color-mix(in_oklch,var(--primary)_14%,transparent),transparent),radial-gradient(40%_70%_at_100%_100%,color-mix(in_oklch,var(--success)_10%,transparent),transparent)]" />
        <div className="relative grid gap-6 p-5 sm:p-7 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-10 lg:p-8">
          <div className="space-y-4">
            <p className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full border bg-background/70 py-1 pr-3 pl-2.5 text-xs font-medium backdrop-blur">
              <CalendarDays className="size-3.5 text-primary" />
              <span>{t.buyWindow(shortDay(buyDate))}</span>
              <span className="text-muted-foreground">{t.fromClose(longDate(ds.asOf))}</span>
            </p>
            <h1 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-[2.6rem] lg:leading-[1.1]">
              {buyToday > 0
                ? <>{t.hero(buyToday).pre}<span className="bg-gradient-to-r from-primary to-success bg-clip-text text-transparent tabular-nums">{buyToday}</span>{t.hero(buyToday).post}</>
                : <>{t.heroNone}</>}
            </h1>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{t.heroScope(adj, PREFERRED_MAX_PRICE)}</span>
              {buyAnyPrice > buyToday && <span className="tabular-nums">· {t.heroAll(buyAnyPrice)}</span>}
              <Link href={`${localePath(lang, "/methodology")}#price-filter`} className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline">
                <CircleHelp className="size-3.5" /> {t.heroWhy(PREFERRED_MAX_PRICE)}
              </Link>
            </p>
            <p className="max-w-xl text-sm text-muted-foreground sm:text-base">
              {t.intro}
            </p>
            <ul className="flex flex-wrap gap-2 text-xs font-medium">
              {[
                { icon: Crosshair, label: t.features.buy, tone: "text-primary" },
                { icon: ShieldCheck, label: t.features.stop, tone: "text-destructive" },
                { icon: Target, label: t.features.target, tone: "text-success" },
              ].map((f) => (
                <li key={f.label} className="inline-flex items-center gap-1.5 rounded-lg border bg-background/70 px-2.5 py-1.5 backdrop-blur">
                  <f.icon className={`size-3.5 ${f.tone}`} /> {f.label}
                </li>
              ))}
            </ul>
            <a href="#picks" className={buttonVariants({ size: "lg", className: "h-11 w-full gap-2 px-5 text-base sm:w-auto" })}>
              {buyToday > 0 ? t.heroCta(buyToday) : t.heroCtaNone} <ArrowDown className="size-4" />
            </a>
          </div>
          <div className="space-y-2.5 rounded-2xl border bg-background/80 p-4 shadow-sm backdrop-blur lg:w-[22rem]">
            <HorizonPicker current={horizon} basePath="/stocks" lang={lang} className="sm:flex-col sm:items-start sm:gap-2.5 [&>nav]:w-full" />
            <p className="text-sm text-muted-foreground">
              {t.pickerNote} <span className="inline-flex items-center gap-1"><span className="size-1.5 rounded-full bg-destructive" /> {common[lang].horizonPicker.lost}</span>
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <MarketHealthCard health={health} horizonAdj={adj} lang={lang} />
        <section aria-label={t.tip.aria} className="flex flex-col gap-3 rounded-2xl border bg-card p-4 sm:p-5">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{t.tip.eyebrow}</p>
          <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight"><Megaphone className="size-4 text-primary" /> {t.tip.title}</h2>
          <p className="text-sm text-muted-foreground">{t.tip.text}</p>
          <TipCheckForm options={tipOptions} lang={lang} className="mt-auto" />
          <p className="text-sm text-muted-foreground">{t.tip.newHere} <Link href={localePath(lang, "/learn")} className="font-medium text-primary underline-offset-4 hover:underline">{t.tip.lessons}</Link></p>
        </section>
      </div>

      <MarketStrip {...overview} checked={picks.length} lang={lang} />

      <OddsCard horizon={horizon} lang={lang} />

      {overview.money?.tight && (
        <Alert className="border-destructive/40 bg-destructive/5">
          <Landmark className="text-destructive" />
          <AlertTitle>{t.tightTitle}</AlertTitle>
          <AlertDescription>{t.tightText(overview.money.rate, TIGHT_RATE)}</AlertDescription>
        </Alert>
      )}

      {market?.regime === "bear" && (
        <Alert className="border-destructive/40 bg-destructive/5">
          <TrendingDown className="text-destructive" />
          <AlertTitle>{t.bearTitle}</AlertTitle>
          <AlertDescription>{t.bearText(Math.round(market.breadth * 100), BEAR_MIN_SCORE)}</AlertDescription>
        </Alert>
      )}

      <ZoneAlerts entered={zone.entered} near={zone.near} picks={picks} horizon={horizon} lang={lang} />

      <section id="picks" className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-tight">{t.picks}</h2>
          <details className="group w-full rounded-xl border bg-card text-sm open:pb-1 sm:w-auto sm:min-w-80">
            <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
              <Lightbulb className="size-4 text-primary" /> {t.howTo}
              <ChevronDown className="ml-auto size-4 transition-transform group-open:rotate-180" />
            </summary>
            <ol className="space-y-3 px-3 pt-1 pb-2">
              {steps(horizon, lang).map((st, i) => (
                <li key={st.title} className="flex gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><st.icon className="size-3.5" /></span>
                  <div>
                    <p className="font-medium">{i + 1}. {st.title}</p>
                    <p className="text-sm text-muted-foreground">{st.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </details>
        </div>
        <PicksExplorer key={horizon.key} picks={picks} horizon={horizon} sparks={sparks} weak={weak} />
      </section>
    </div>
  );
}
